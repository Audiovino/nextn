
"use client";

import React, { useReducer, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Crown, User, Shield, AlertTriangle } from 'lucide-react';

// --- Tipos de Datos y Constantes ---
type Suit = 'espada' | 'basto' | 'oro' | 'copa';
type CardValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10 | 11 | 12;
type CardType = { id: string; value: CardValue; suit: Suit; strength: number; };
type Player = { id: string; name: string; isHuman: boolean; team: 0 | 1; position: 'bottom' | 'left' | 'top' | 'right'; cards: CardType[]; };
type Teams = { 0: { name: 'Nosotros', score: number }; 1: { name: 'Ellos', score: number } };
type Canto = { type: 'truco' | 'retruco' | 'vale-cuatro' | 'envido' | 'real-envido' | 'falta-envido'; cantadoPor: string; respondedor: string; puntos: number; aceptado: boolean; } | null;

type GameState = {
  players: Player[];
  teams: Teams;
  dealerIndex: number;
  manoIndex: number;
  currentTurnIndex: number;
  round: number;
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

const cardStrengths: { [key: string]: { strength: number, value: CardValue, suit: Suit} } = {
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
  '4-espada': { strength: 1, value: 4, suit: 'espada' }, '4-basto': { strength: 1, value: 4, suit: 'basto' }, '4-oro': { strength: 1, value: 4, suit: 'oro' }, '4-copa': { strength: 1, value: 4, suit: 'copa' },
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
      if (playerIndex !== state.currentTurnIndex) return state; 

      const newPlayers = [...state.players];
      newPlayers[playerIndex].cards = newPlayers[playerIndex].cards.filter(c => c.id !== card.id);
      
      const newCardsOnTable = [...state.cardsOnTable, { playerId: newPlayers[playerIndex].id, card }];
      
      const isRoundComplete = newCardsOnTable.length > 0 && newCardsOnTable.length % state.players.length === 0;

      return {
        ...state,
        players: newPlayers,
        cardsOnTable: newCardsOnTable,
        currentTurnIndex: isRoundComplete ? state.currentTurnIndex : (state.currentTurnIndex + 1) % 4,
        gameState: isRoundComplete ? 'round_end' : 'waiting_for_play',
        isEnvidoAllowed: state.round > 1 ? false : state.isEnvidoAllowed,
        gameMessage: `${newPlayers[playerIndex].name} jugó ${card.value} de ${card.suit}.`
      };
    }

    case 'EVALUATE_ROUND': {
        if (state.gameState !== 'round_end') return state;
        
        const roundStartIndex = (state.round - 1) * state.players.length;
        const currentRoundCards = state.cardsOnTable.slice(roundStartIndex, roundStartIndex + state.players.length);
        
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

        const winsTeam0 = newRoundWinners.filter(w => w.team === 0).length;
        const winsTeam1 = newRoundWinners.filter(w => w.team === 1).length;
        
        let handWinner: 0 | 1 | null = null;
        
        if (winsTeam0 === 2) handWinner = 0;
        else if (winsTeam1 === 2) handWinner = 1;
        else if (newRoundWinners.length === 3) {
            if (winsTeam0 > winsTeam1) handWinner = 0;
            else if (winsTeam1 > winsTeam0) handWinner = 1;
            else handWinner = state.players[state.manoIndex].team;
        } else if (newRoundWinners.length === 2 && newRoundWinners[0].team === 'tie') {
             if (newRoundWinners[1].team !== 'tie') handWinner = newRoundWinners[1].team as 0 | 1;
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

        const nextTurnPlayerIndex = isTie ? state.manoIndex : roundWinner.playerIndex!;
        return {
            ...state,
            roundWinners: newRoundWinners,
            round: state.round + 1,
            currentTurnIndex: nextTurnPlayerIndex,
            gameState: 'waiting_for_play',
            gameMessage: isTie ? `Ronda Parda. Juega ${state.players[state.manoIndex].name}.` : `Gana la ronda ${state.players[roundWinner.playerIndex!].name}.`,
        };
    }
    
    case 'CANTA': {
        if(state.activeCanto) return state;
        const { cantoType, playerIndex } = action;
        const player = state.players[playerIndex];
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
            const points = state.activeCanto.type.includes('envido') ? 1 : (state.activeCanto.puntos - 1 || 1);
            newTeams[winnerTeam].score += points;
            return {
                ...state,
                teams: newTeams,
                activeCanto: null,
                gameState: state.activeCanto.type.includes('envido') ? 'waiting_for_play' : 'hand_end',
                gameMessage: `No se quiso. ${points} punto(s) para ${state.teams[winnerTeam].name}`
            }
        }
        
        if (response === 'quiero') {
           if (state.activeCanto.type.includes('envido')) {
             return {
                ...state,
                activeCanto: null,
                gameState: 'waiting_for_play',
                gameMessage: `¡Envido querido! Se juegan los puntos.`
             }
           }
           return {
                ...state,
                gameState: 'waiting_for_play',
                activeCanto: {...state.activeCanto, aceptado: true},
                gameMessage: `¡Quiero! El ${state.activeCanto.type} vale ${state.activeCanto.puntos} puntos.`
            }
        }
        return state;
    }

    default:
      return state;
  }
};


// --- Componentes de UI ---

const SuitIcon = ({ suit, className }: { suit: Suit; className?: string }) => {
    const commonClasses = "h-4 w-4 md:h-5 md:w-5 fill-current";
    const suitPaths = {
        oro: <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z" />,
        copa: <path d="M18 3H6c-1.1 0-2 .9-2 2v8c0 2.76 2.24 5 5 5h6c2.76 0 5-2.24 5-5V5c0-1.1-.9-2-2-2zM9 13.5c-1.1 0-2-.9-2-2V5h2v6.5c0 .55.45 1 1 1s1-.45 1-1V5h2v6.5c0 1.1-.9 2-2 2H9z" />,
        espada: <path d="M12 2L2 7l10 15 10-15L12 2zm-1 11H9v-2h2v2zm2 0h-2v-2h2v2z" />,
        basto: <path d="M19.49 5.51a.996.996 0 0 0-1.41 0L12 11.59 5.92 5.51a.996.996 0 1 0-1.41 1.41L10.59 13 4.5 19.08a.996.996 0 1 0 1.41 1.41L12 14.41l6.09 6.09a.996.996 0 1 0 1.41-1.41L13.41 13l6.08-6.08c.39-.39.39-1.03 0-1.41z" />
    }
    const suitColors = {
        oro: "text-yellow-400",
        copa: "text-red-500",
        espada: "text-blue-500",
        basto: "text-green-600"
    }

    return (
        <svg viewBox="0 0 24 24" className={cn(commonClasses, suitColors[suit], className)}>
            {suitPaths[suit]}
        </svg>
    )
};


const CardDisplay = React.memo(({ card, isPlayable, onPlay, isFaceDown, className }: { card?: CardType, isPlayable?: boolean, onPlay?: () => void, isFaceDown?: boolean, className?: string }) => {
    const Comp = isPlayable ? 'button' : 'div';
    
    if (isFaceDown) {
        return <div className={cn("w-14 h-20 md:w-20 md:h-28 bg-blue-800 border-2 border-blue-900 rounded-lg shadow-md", className)} />;
    }
    
    if (!card) return <div className={cn("w-14 h-20 md:w-20 md:h-28", className)} />;

    const getCardDisplayValue = (value: CardValue) => {
        if (value === 10) return 'SOTA';
        if (value === 11) return 'CAB';
        if (value === 12) return 'REY';
        if (value === 1) return 'AS';
        return value;
    }

    const displayValue = getCardDisplayValue(card.value);

    return (
      <Comp 
        onClick={onPlay} 
        disabled={!isPlayable}
        className={cn(
          "w-14 h-20 md:w-20 md:h-28 bg-white rounded-lg shadow-lg flex flex-col justify-between p-1.5 relative text-gray-800 font-bold border-2 border-slate-300",
          isPlayable && "cursor-pointer hover:border-yellow-400 hover:-translate-y-2 transition-transform duration-150",
          className
        )}
      >
        <div className="flex justify-start text-base md:text-xl leading-none items-center">
          <span className='w-full text-left'>{displayValue}</span>
        </div>
        <div className="flex justify-center">
           <SuitIcon suit={card.suit} />
        </div>
        <div className="flex justify-end text-base md:text-xl leading-none items-center transform rotate-180">
          <span className='w-full text-left'>{displayValue}</span>
        </div>
      </Comp>
    );
});
CardDisplay.displayName = 'CardDisplay';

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
    if(state.currentTurnIndex === playerIndex && state.gameState === 'waiting_for_play') {
        dispatch({type: 'PLAY_CARD', playerIndex, card});
    }
  }
  
  const humanPlayerIndex = state.players.findIndex(p => p.isHuman);
  const isMyTurn = state.currentTurnIndex === humanPlayerIndex;

  const getPlayerByPosition = (position: 'top' | 'left' | 'right' | 'bottom') => {
      return state.players.find(p => p.position === position);
  }

  const getPlayedCardForPlayerInCurrentRound = (player: Player | undefined) => {
    if (!player) return undefined;
    const roundStartIndex = (state.round - 1) * state.players.length;
    const cardsOnTableThisRound = state.cardsOnTable.slice(roundStartIndex);
    return cardsOnTableThisRound.find(c => c.playerId === player.id)?.card;
  }
  
  const PlayerComponent = ({ position }: { position: Player['position']}) => {
    const player = getPlayerByPosition(position);
    if (!player) return null;

    const isTurn = state.players[state.currentTurnIndex]?.id === player.id;

    return (
        <div className={cn("flex flex-col items-center justify-center space-y-1", isTurn && "scale-105 transition-transform")}>
            <span className={cn("text-xs md:text-sm font-semibold text-white/80 px-2 py-1 rounded", isTurn && "bg-yellow-400/30 shadow-lg text-white")}>{player.name}</span>
             <div className="flex justify-center items-center gap-1">
                {player.isHuman 
                  ? player.cards.map(card => <CardDisplay key={card.id} card={card} isPlayable={isMyTurn} onPlay={() => handlePlayCard(card)} />)
                  : Array.from({length: player.cards.length}).map((_, i) => <CardDisplay key={i} isFaceDown />)
                }
            </div>
        </div>
    );
  }
  
  return (
    <div className="w-full h-[calc(100vh-10rem)] bg-[#0f3d23] text-white font-sans flex flex-col p-1 md:p-2 gap-2 overflow-auto">
        {/* Header */}
        <div className="bg-black/20 p-2 rounded-lg flex flex-col md:flex-row justify-between items-center text-xs md:text-sm gap-2">
            <div className="font-bold">
                <span>Nosotros: {state.teams[0].score}</span>
                <span className='mx-2'>-</span>
                <span>Ellos: {state.teams[1].score}</span>
            </div>
             <div className="bg-yellow-500/90 text-black font-bold p-2 rounded text-center order-first w-full md:order-none md:w-auto text-shadow shadow-lg">
                {state.gameMessage}
             </div>
            <Button size="sm" variant="destructive" onClick={() => router.push('/dashboard')}>Salir</Button>
        </div>

        {/* Game Table */}
        <div className="flex-grow bg-green-700/60 rounded-lg relative border-2 border-yellow-800/50 p-4 flex flex-col">
            <div className="relative flex-1 grid grid-cols-3 grid-rows-3">
                {/* Top Player */}
                <div className="col-start-2 row-start-1 flex justify-center items-start pt-2">
                    <PlayerComponent position="top" />
                </div>
                {/* Left Player */}
                <div className="col-start-1 row-start-2 flex justify-start items-center pl-2">
                    <PlayerComponent position="left" />
                </div>
                {/* Right Player */}
                <div className="col-start-3 row-start-2 flex justify-end items-center pr-2">
                    <PlayerComponent position="right" />
                </div>

                {/* Mesa (Center) */}
                <div className="col-start-2 row-start-2 flex items-center justify-center">
                    <div className="w-48 h-48 md:w-64 md:h-64 bg-black/20 rounded-full border-2 border-yellow-700/50 flex items-center justify-center gap-2 md:gap-4 p-2 relative">
                        <CardDisplay card={getPlayedCardForPlayerInCurrentRound(getPlayerByPosition('top'))} className="absolute -top-10" />
                        <CardDisplay card={getPlayedCardForPlayerInCurrentRound(getPlayerByPosition('left'))} className="absolute -left-10" />
                        <CardDisplay card={getPlayedCardForPlayerInCurrentRound(getPlayerByPosition('bottom'))} className="absolute -bottom-10" />
                        <CardDisplay card={getPlayedCardForPlayerInCurrentRound(getPlayerByPosition('right'))} className="absolute -right-10" />
                    </div>
                </div>

                 {/* Bottom Player (You) */}
                <div className="col-start-2 row-start-3 flex justify-center items-end pb-2">
                     <PlayerComponent position="bottom" />
                </div>
            </div>
        </div>

        {/* Human Player Action Area */}
        <div className="bg-black/20 p-2 rounded-md flex justify-center items-center">
            <div className="flex justify-center gap-2 mt-2 flex-wrap">
                <Button size="sm" disabled={!isMyTurn || state.gameState === 'waiting_for_response' || !!state.activeCanto?.type.startsWith('truco')} onClick={() => dispatch({type: 'CANTA', cantoType: 'truco', playerIndex: humanPlayerIndex })}>Truco</Button>
                <Button size="sm" variant="secondary" disabled={!isMyTurn || !state.isEnvidoAllowed || state.gameState === 'waiting_for_response'} onClick={() => dispatch({type: 'CANTA', cantoType: 'envido', playerIndex: humanPlayerIndex })}>Envido</Button>
                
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
