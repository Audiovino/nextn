
"use client";

import React, { useReducer, useEffect, useMemo, useCallback, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Swords, Crown, User, Shield, AlertTriangle } from 'lucide-react';

// --- Tipos de Datos y Constantes ---
type Suit = 'espada' | 'basto' | 'oro' | 'copa';
type CardType = { id: string; value: number; suit: Suit; strength: number; };
type Player = { id: string; name: string; isHuman: boolean; team: 0 | 1; position: 'bottom' | 'left' | 'top' | 'right'; cards: CardType[]; };
type Teams = { 0: { name: 'Nosotros', score: number }; 1: { name: 'Ellos', score: number } };
type Canto = { type: 'truco' | 'retruco' | 'vale-cuatro' | 'envido' | 'real-envido' | 'falta-envido'; cantadoPor: string; respondedor: string; puntos: number; aceptado: boolean; } | null;
type GameState = {
  players: Player[];
  teams: Teams;
  dealerIndex: number;
  manoIndex: number;
  currentTurnIndex: number;
  round: number; // 1, 2, or 3
  cardsOnTable: Array<{ playerId: string; card: CardType }>;
  roundWinners: Array<{ team: 0 | 1 | 'tie'; playerIndex: number | null }>;
  handWinner: 0 | 1 | null;
  activeCanto: Canto;
  gameMessage: string;
  gameState: 'waiting_for_play' | 'waiting_for_response' | 'round_end' | 'hand_end' | 'game_over';
  isEnvidoAllowed: boolean;
};

type Action = 
    | { type: 'DEAL_NEW_HAND' }
    | { type: 'PLAY_CARD'; playerIndex: number; card: CardType }
    | { type: 'EVALUATE_ROUND' }
    | { type: 'CANTA'; cantoType: Canto['type']; playerIndex: number }
    | { type: 'RESPONSE_CANTO'; response: 'quiero' | 'no-quiero' | 'retruco' | 'vale-cuatro' | 'envido' | 'real-envido' | 'falta-envido' }
    | { type: 'SET_GAME_MESSAGE'; message: string };

const cardStrengths: { [key: string]: { strength: number, value: number, suit: Suit} } = {
  '1-espada': { strength: 14, value: 1, suit: 'espada' }, '1-basto': { strength: 13, value: 1, suit: 'basto' }, '7-espada': { strength: 12, value: 7, suit: 'espada' }, '7-oro': { strength: 11, value: 7, suit: 'oro' },
  '3-espada': { strength: 10, value: 3, suit: 'espada' }, '3-basto': { strength: 10, value: 3, suit: 'basto' }, '3-oro': { strength: 10, value: 3, suit: 'oro' }, '3-copa': { strength: 10, value: 3, suit: 'copa' },
  '2-espada': { strength: 9, value: 2, suit: 'espada' }, '2-basto': { strength: 9, value: 2, suit: 'basto' }, '2-oro': { strength: 9, value: 2, suit: 'oro' }, '2-copa': { strength: 9, value: 2, suit: 'copa' },
  '1-oro': { strength: 8, value: 1, suit: 'oro' }, '1-copa': { strength: 8, value: 1, suit: 'copa' },
  '12-espada': { strength: 7, value: 12, suit: 'espada' }, '12-basto': { strength: 7, value: 12, suit: 'basto' }, '12-oro': { strength: 7, value: 12, suit: 'oro' }, '12-copa': { strength: 7, value: 12, suit: 'copa' },
  '11-espada': { strength: 6, value: 11, suit: 'espada' }, '11-basto': { strength: 6, value: 11, suit: 'basto' }, '11-oro': { strength: 6, value: 11, suit: 'oro' }, '11-copa': { strength: 6, value: 11, suit: 'copa' },
  '10-espada': { strength: 5, value: 10, suit: 'espada' }, '10-basto': { strength: 5, value: 10, suit: 'basto' }, '10-oro': { strength: 5, value: 10, suit: 'oro' }, '10-copa': { strength: 5, value: 10, suit: 'copa' },
  '7-basto': { strength: 4, value: 7, suit: 'basto' }, '7-copa': { strength: 4, value: 7, suit: 'copa' },
  '6-espada': { strength: 3, value: 6, suit: 'espada' }, '6-basto': { strength: 3, value: 6, suit: 'basto' }, '6-oro': { strength: 3, value: 6, suit: 'oro' }, '6-copa': { strength: 3, value: 6, suit: 'copa' },
  '5-espada': { strength: 2, value: 5, suit: 'espada' }, '5-basto': { strength: 2, value: 5, suit: 'basto' }, '5-oro': { strength: 2, value: 5, suit: 'oro' }, '5-copa': { strength: 2, value: 5, suit: 'copa' },
  '4-espada': { strength: 1, value: 4, suit: 'espada' }, '4-basto': { strength: 1, value: 4, suit: 'basto' }, '4-oro': { strength: 1, suit: 'oro' }, '4-copa': { strength: 1, value: 4, suit: 'copa' },
};
const createDeck = (): CardType[] => Object.entries(cardStrengths).map(([id, data]) => ({ id, ...data }));

// --- Lógica del Juego (Reducer) ---
const gameReducer = (state: GameState, action: Action): GameState => {
  switch (action.type) {
    case 'DEAL_NEW_HAND': {
      const deck = createDeck().sort(() => Math.random() - 0.5);
      const newPlayers = state.players.map(p => ({ ...p, cards: deck.splice(0, 3) }));
      const newDealerIndex = (state.dealerIndex + 1) % 4;
      const newManoIndex = (newDealerIndex + 1) % 4;
      return {
        ...state,
        players: newPlayers,
        dealerIndex: newDealerIndex,
        manoIndex: newManoIndex,
        currentTurnIndex: newManoIndex,
        round: 1,
        cardsOnTable: [],
        roundWinners: [],
        handWinner: null,
        activeCanto: null,
        gameState: 'waiting_for_play',
        isEnvidoAllowed: true,
        gameMessage: `Nueva mano. Reparte ${state.players[newDealerIndex].name}. Juega ${state.players[newManoIndex].name}.`,
      };
    }
    
    case 'PLAY_CARD': {
      const { playerIndex, card } = action;
      if (playerIndex !== state.currentTurnIndex) return state; // Jugada fuera de turno

      const newPlayers = [...state.players];
      newPlayers[playerIndex].cards = newPlayers[playerIndex].cards.filter(c => c.id !== card.id);
      
      const newCardsOnTable = [...state.cardsOnTable, { playerId: newPlayers[playerIndex].id, card }];
      const nextTurnIndex = (state.currentTurnIndex + 1) % 4;
      
      const isRoundComplete = (newCardsOnTable.length % 4 === 0) || (newCardsOnTable.length >= state.players.length);

      return {
        ...state,
        players: newPlayers,
        cardsOnTable: newCardsOnTable,
        currentTurnIndex: nextTurnIndex,
        gameState: isRoundComplete ? 'round_end' : 'waiting_for_play',
        isEnvidoAllowed: false, // Ya no se puede cantar envido
        gameMessage: `${newPlayers[playerIndex].name} jugó ${card.value} de ${card.suit}.`
      };
    }

    case 'EVALUATE_ROUND': {
        if (state.gameState !== 'round_end') return state;
        
        const roundStartIndex = (state.round - 1) * 4;
        const currentRoundCards = state.cardsOnTable.slice(roundStartIndex, roundStartIndex + 4);
        
        if (currentRoundCards.length === 0) return state;

        let highestPlay = { card: { strength: -1 }, playerIndex: -1, team: -1 };
        let isTie = false;
        
        currentRoundCards.forEach((play) => {
            const playerIndex = state.players.findIndex(p => p.id === play.playerId);
            if (play.card.strength > highestPlay.card.strength) {
                highestPlay = { card: play.card, playerIndex, team: state.players[playerIndex].team as 0 | 1 };
                isTie = false;
            } else if (play.card.strength === highestPlay.card.strength) {
                isTie = true;
            }
        });

        const roundWinner = isTie 
            ? { team: 'tie', playerIndex: null }
            : { team: highestPlay.team as 0 | 1, playerIndex: highestPlay.playerIndex };

        const newRoundWinners = [...state.roundWinners, roundWinner];

        // Lógica de fin de mano
        const winsTeam0 = newRoundWinners.filter(w => w.team === 0).length;
        const winsTeam1 = newRoundWinners.filter(w => w.team === 1).length;
        const ties = newRoundWinners.filter(w => w.team === 'tie').length;

        let handWinner: 0 | 1 | null = null;
        
        if (newRoundWinners[0]?.team !== 'tie' && winsTeam0 === 2) handWinner = 0;
        else if (newRoundWinners[0]?.team !== 'tie' && winsTeam1 === 2) handWinner = 1;
        else if (newRoundWinners.length === 3) {
            if (winsTeam0 > winsTeam1) handWinner = 0;
            else if (winsTeam1 > winsTeam0) handWinner = 1;
            else handWinner = state.players[state.manoIndex].team; // Gana el mano en caso de triple empate o 1-1 y parda
        } else if (ties === 1 && (winsTeam0 === 1 || winsTeam1 === 1)) {
             // Si la primera es parda, el que gana la segunda gana la mano.
             if (newRoundWinners[0].team === 'tie') {
                if (winsTeam0 > winsTeam1) handWinner = 0;
                if (winsTeam1 > winsTeam0) handWinner = 1;
             }
        }
        
        if (handWinner !== null) {
             const points = state.activeCanto ? state.activeCanto.puntos : 1;
             const newTeams = { ...state.teams };
             newTeams[handWinner].score += points;
             return {
                 ...state,
                 teams: newTeams,
                 handWinner,
                 roundWinners: newRoundWinners,
                 gameState: 'hand_end',
                 gameMessage: `Mano para ${newTeams[handWinner].name}! Ganan ${points} punto(s).`
             }
        }

        // Si no terminó la mano, se sigue
        return {
            ...state,
            roundWinners: newRoundWinners,
            round: state.round + 1,
            currentTurnIndex: isTie ? state.manoIndex : roundWinner.playerIndex!,
            gameState: 'waiting_for_play',
            gameMessage: isTie ? `Ronda Parda. Empieza ${state.players[state.manoIndex].name}.` : `Gana la ronda ${state.players[roundWinner.playerIndex!].name}.`,
        };
    }
    
    case 'CANTA': {
        if(state.activeCanto) return state; // No se puede cantar sobre otro canto
        const { cantoType, playerIndex } = action;
        const player = state.players[playerIndex];
        // Encontrar siguiente oponente
        let responderIndex = (playerIndex + 1) % 4;
        while(state.players[responderIndex].team === player.team) {
            responderIndex = (responderIndex + 1) % 4;
        }

        const puntosMap = { truco: 2, retruco: 3, 'vale-cuatro': 4, envido: 2, 'real-envido': 3, 'falta-envido': 5 };

        return {
            ...state,
            gameState: 'waiting_for_response',
            activeCanto: {
                type: cantoType,
                cantadoPor: player.id,
                respondedor: state.players[responderIndex].id,
                puntos: puntosMap[cantoType],
                aceptado: false
            },
            gameMessage: `${player.name} cantó ${cantoType.toUpperCase()}. Responde ${state.players[responderIndex].name}`
        }
    }

    case 'RESPONSE_CANTO': {
        const { response } = action;
        if(!state.activeCanto) return state;
        const cantoOwnerIndex = state.players.findIndex(p => p.id === state.activeCanto!.cantadoPor);
        const winnerTeam = state.players[cantoOwnerIndex].team;

        if(response === 'no-quiero'){
            const newTeams = {...state.teams};
            const points = state.activeCanto.type.includes('envido') ? 1 : state.activeCanto.puntos - 1;
            newTeams[winnerTeam].score += points;
            return {
                ...state,
                teams: newTeams,
                activeCanto: null,
                gameState: state.activeCanto.type.includes('envido') ? 'waiting_for_play' : 'hand_end', // Si se rechaza envido, el juego sigue. Si se rechaza truco, termina.
                gameMessage: `No se quiso. ${points} punto(s) para ${state.teams[winnerTeam].name}`
            }
        }
        
        if (response === 'quiero') {
           if (state.activeCanto.type.includes('envido')) {
             // TODO: Lógica para calcular y pagar puntos de envido
             return {
                ...state,
                activeCanto: null, // El envido se resuelve y desaparece
                gameState: 'waiting_for_play',
                gameMessage: `¡Envido querido! Se juegan los puntos.`
             }
           }
           // Si es truco y se quiere, solo se actualiza
           return {
                ...state,
                gameState: 'waiting_for_play',
                activeCanto: {...state.activeCanto, aceptado: true},
                gameMessage: `¡Quiero! El ${state.activeCanto.type} vale ${state.activeCanto.puntos} puntos.`
            }
        }
        return state; // Por ahora no manejamos re-cantos
    }

    default:
      return state;
  }
};


// --- Componentes de UI ---

const SuitIcon = ({ suit, ...props }: { suit: Suit, className?: string }) => {
    const commonClass = "fill-current";
    switch (suit) {
        case 'espada': 
            return (
                <svg {...props} className={cn(commonClass, props.className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L7 10l-5 2 5 2-2 8h14l-2-8 5-2-5-2z"/>
                </svg>
            );
        case 'basto': 
            return (
                 <svg {...props} className={cn(commonClass, props.className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15.34 6.2A4.5 4.5 0 0012 4.5a4.5 4.5 0 00-3.5 2.1L3 12l5.5 5.5a4.5 4.5 0 106-6.4L9 12l6.34-5.8z"/>
                    <path d="M8.5 16.5a4.5 4.5 0 106-6.4L9 12"/>
                </svg>
            );
        case 'oro': 
            return (
                <svg {...props} className={cn(commonClass, props.className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2.5L16.5 7.5L12 12.5L7.5 7.5L12 2.5Z" />
                    <path d="M12 12.5L16.5 17.5L12 22.5L7.5 17.5L12 12.5Z"/>
                </svg>
            );
        case 'copa': 
            return (
                <svg {...props} className={cn(commonClass, props.className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                     <path d="M12 4.33C10 2.33 7 2.33 5 4.33S2.33 8.33 4.33 10.33L12 18l7.67-7.67C21.67 8.33 22 6.33 20 4.33S14 2.33 12 4.33z"/>
                    <path d="M8 14h8"/>
                </svg>
            );
        default: return null;
    }
};

const CardDisplay = ({ card, isPlayable, onPlay, isFaceDown }: { card?: CardType, isPlayable?: boolean, onPlay?: () => void, isFaceDown?: boolean }) => {
    const Comp = isPlayable ? 'button' : 'div';
    
    if (isFaceDown) {
        return <div className="w-16 h-24 bg-red-700 border-2 border-red-900 rounded-lg shadow-md" />;
    }
    
    if (!card) return <div className="w-16 h-24" />;

    return (
      <Comp 
        onClick={onPlay} 
        disabled={!isPlayable}
        className={cn(
          "w-16 h-24 bg-white rounded-lg shadow-md flex flex-col justify-between p-1 relative text-black font-bold border-2 border-slate-300",
          isPlayable && "cursor-pointer hover:border-yellow-400 hover:-translate-y-2 transition-transform duration-150"
        )}
      >
        <div className="flex justify-start text-lg leading-none items-center">
          <span>{card.value}</span>
          <SuitIcon suit={card.suit} className="h-4 w-4 fill-current" />
        </div>
        <div className="flex justify-center text-3xl">
           <SuitIcon suit={card.suit} className="h-8 w-8 fill-current" />
        </div>
        <div className="flex justify-end text-lg leading-none items-center transform rotate-180">
          <span>{card.value}</span>
          <SuitIcon suit={card.suit} className="h-4 w-4 fill-current" />
        </div>
      </Comp>
    );
};

// --- Componente Principal ---
export default function TrucoApp() {
  const { user } = useAuth();
  const router = useRouter();

  const initialPlayers: Player[] = useMemo(() => ([
    { id: user?.uid || 'player1', name: 'Tú', isHuman: true, team: 0, position: 'bottom', cards: [] },
    { id: 'bot1', name: 'Carlos', isHuman: false, team: 1, position: 'left', cards: [] },
    { id: 'bot2', name: 'Ana', isHuman: false, team: 0, position: 'top', cards: [] },
    { id: 'bot3', name: 'María', isHuman: false, team: 1, position: 'right', cards: [] },
  ]), [user]);
  
  const initialState: GameState = {
    players: initialPlayers,
    teams: { 0: { name: 'Nosotros', score: 0 }, 1: { name: 'Ellos', score: 0 } },
    dealerIndex: 3,
    manoIndex: 0,
    currentTurnIndex: 0,
    round: 0,
    cardsOnTable: [],
    roundWinners: [],
    handWinner: null,
    activeCanto: null,
    gameState: 'hand_end',
    isEnvidoAllowed: true,
    gameMessage: "Iniciando partida...",
  };

  const [state, dispatch] = useReducer(gameReducer, initialState);
  
  useEffect(() => {
    if (state.gameState === 'hand_end') {
      const timeoutId = setTimeout(() => dispatch({ type: 'DEAL_NEW_HAND' }), 3000);
      return () => clearTimeout(timeoutId);
    }
  }, [state.gameState]);

  useEffect(() => {
    if (state.gameState === 'round_end') {
        const timeoutId = setTimeout(() => dispatch({ type: 'EVALUATE_ROUND' }), 2000);
        return () => clearTimeout(timeoutId);
    }
    
    const currentPlayer = state.players[state.currentTurnIndex];
    if (state.gameState === 'waiting_for_play' && !currentPlayer.isHuman) {
      const timeoutId = setTimeout(() => {
        const cardToPlay = currentPlayer.cards[0];
        if(cardToPlay) {
            dispatch({ type: 'PLAY_CARD', playerIndex: state.currentTurnIndex, card: cardToPlay });
        }
      }, 1500);
      return () => clearTimeout(timeoutId);
    }

  }, [state.gameState, state.currentTurnIndex, state.players]);
  
  const handlePlayCard = (card: CardType) => {
    const playerIndex = state.players.findIndex(p => p.isHuman);
    if(state.currentTurnIndex === playerIndex) {
        dispatch({type: 'PLAY_CARD', playerIndex, card});
    }
  }
  
  const humanPlayerIndex = state.players.findIndex(p => p.isHuman);
  const isMyTurn = state.currentTurnIndex === humanPlayerIndex;

  const getPlayerByPosition = (position: 'top' | 'left' | 'right' | 'bottom') => {
      return state.players.find(p => p.position === position);
  }

  const getPlayedCardByPosition = (position: 'top' | 'left' | 'right' | 'bottom') => {
      const player = getPlayerByPosition(position);
      const roundStartIndex = (state.round - 1) * 4;
      const roundCards = state.cardsOnTable.slice(roundStartIndex);
      return roundCards.find(c => c.playerId === player?.id);
  }

  return (
    <div className="w-full h-[calc(100vh-10rem)] bg-[#0f5423] text-white font-sans flex flex-col p-2 gap-2">
        {/* Header */}
        <div className="bg-black/20 p-2 rounded-md flex justify-between items-center text-sm">
            <span>Marcador: Nosotros: {state.teams[0].score} - Ellos: {state.teams[1].score}</span>
             <span className="bg-yellow-600 text-black font-bold p-1 rounded animate-pulse">{state.gameMessage}</span>
            <Button size="sm" variant="destructive" onClick={() => router.push('/dashboard')}>Salir</Button>
        </div>

        {/* Game Table */}
        <div className="flex-grow grid grid-cols-5 grid-rows-3 gap-2">
            {/* Top Player */}
            <div className={cn("col-start-3 row-start-1 flex flex-col items-center justify-center p-2 rounded-md border-2", state.currentTurnIndex === 2 ? 'border-yellow-400' : 'border-transparent')}>
                <span className="text-xs">{getPlayerByPosition('top')?.name}</span>
                <div className="flex gap-1 mt-1">
                    {getPlayerByPosition('top')?.cards.map((c, i) => <CardDisplay key={i} isFaceDown />)}
                </div>
            </div>

            {/* Left Player */}
             <div className={cn("col-start-1 row-start-2 flex flex-col items-center justify-center p-2 rounded-md border-2", state.currentTurnIndex === 1 ? 'border-yellow-400' : 'border-transparent')}>
                <span className="text-xs">{getPlayerByPosition('left')?.name}</span>
                 <div className="flex gap-1 mt-1">
                    {getPlayerByPosition('left')?.cards.map((c, i) => <CardDisplay key={i} isFaceDown />)}
                </div>
            </div>

            {/* Right Player */}
            <div className={cn("col-start-5 row-start-2 flex flex-col items-center justify-center p-2 rounded-md border-2", state.currentTurnIndex === 3 ? 'border-yellow-400' : 'border-transparent')}>
                <span className="text-xs">{getPlayerByPosition('right')?.name}</span>
                <div className="flex gap-1 mt-1">
                    {getPlayerByPosition('right')?.cards.map((c, i) => <CardDisplay key={i} isFaceDown />)}
                </div>
            </div>

            {/* Mesa (Center) */}
            <div className="col-start-2 col-span-3 row-start-2 bg-black/20 rounded-md flex items-center justify-center gap-4 p-2">
                 <div className="flex flex-col items-center">
                    <CardDisplay card={getPlayedCardByPosition('top')?.card} />
                    <span className="text-xs mt-1">{getPlayerByPosition('top')?.name}</span>
                </div>
                 <div className="flex items-center gap-8">
                     <div className="flex flex-col items-center">
                        <CardDisplay card={getPlayedCardByPosition('left')?.card} />
                        <span className="text-xs mt-1">{getPlayerByPosition('left')?.name}</span>
                    </div>
                     <div className="flex flex-col items-center">
                        <CardDisplay card={getPlayedCardByPosition('right')?.card} />
                        <span className="text-xs mt-1">{getPlayerByPosition('right')?.name}</span>
                    </div>
                </div>
                 <div className="flex flex-col items-center">
                    <CardDisplay card={getPlayedCardByPosition('bottom')?.card} />
                    <span className="text-xs mt-1">{getPlayerByPosition('bottom')?.name}</span>
                </div>
            </div>
        </div>

        {/* Human Player Area */}
        <div className="bg-black/20 p-2 rounded-md flex flex-col items-center">
            {/* Player Hand */}
             <div className={cn("p-2 rounded-md border-2 mb-2", isMyTurn ? 'border-yellow-400' : 'border-transparent')}>
                <span className="text-sm font-bold">{getPlayerByPosition('bottom')?.name}</span>
                <div className="flex justify-center gap-2 mt-2">
                    {getPlayerByPosition('bottom')?.cards.map(card => (
                        <CardDisplay key={card.id} card={card} isPlayable={isMyTurn} onPlay={() => handlePlayCard(card)} />
                    ))}
                </div>
            </div>
             {/* Action Buttons */}
            <div className="flex justify-center gap-2">
                <Button size="sm" disabled={!isMyTurn || state.gameState === 'waiting_for_response'} onClick={() => dispatch({type: 'CANTA', cantoType: 'truco', playerIndex: humanPlayerIndex })}>Truco</Button>
                <Button size="sm" variant="secondary" disabled={!isMyTurn || !state.isEnvidoAllowed} onClick={() => dispatch({type: 'CANTA', cantoType: 'envido', playerIndex: humanPlayerIndex })}>Envido</Button>
                <Button size="sm" variant="secondary" disabled={!isMyTurn || !state.isEnvidoAllowed}>Real Envido</Button>
                <Button size="sm" variant="secondary" disabled={!isMyTurn || !state.isEnvidoAllowed}>Falta Envido</Button>
                <Button size="sm" variant="destructive" disabled={!isMyTurn}>Irse al Mazo</Button>
                
                 {state.gameState === 'waiting_for_response' && state.players.find(p => p.id === state.activeCanto?.respondedor)?.isHuman && (
                     <>
                        <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => dispatch({type: 'RESPONSE_CANTO', response: 'quiero'})}>Quiero</Button>
                        <Button size="sm" variant="destructive" onClick={() => dispatch({type: 'RESPONSE_CANTO', response: 'no-quiero'})}>No Quiero</Button>
                     </>
                 )}
            </div>
        </div>
    </div>
  );
};
