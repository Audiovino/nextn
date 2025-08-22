
"use client";

import React, { useReducer, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Swords, Crown, User, Shield, AlertTriangle } from 'lucide-react';

// --- Tipos de Datos ---
type Suit = 'espada' | 'basto' | 'oro' | 'copa';
type CardType = { id: string; value: number; suit: Suit; strength: number; };
type Player = { id: string; name: string; isHuman: boolean; team: 0 | 1; position: 'bottom' | 'left' | 'top' | 'right'; cards: CardType[]; };
type Teams = { 0: { name: 'Nosotros', score: number }; 1: { name: 'Ellos', score: number } };
type Canto = { type: 'truco' | 'retruco' | 'vale-cuatro'; cantadoPor: string; respondedor: string; puntos: number; aceptado: boolean; } | null;
type GameState = {
  players: Player[];
  teams: Teams;
  dealerIndex: number;
  manoIndex: number;
  currentTurnIndex: number;
  round: number;
  cardsOnTable: Array<{ playerId: string; card: CardType }>;
  roundWinners: Array<{ team: 0 | 1; playerIndex: number } | { team: 'tie' }>;
  handWinner: 0 | 1 | 'tie' | null;
  activeCanto: Canto;
  gameMessage: string;
  gameState: 'waiting_for_play' | 'waiting_for_response' | 'round_end' | 'hand_end' | 'game_over';
};
type Action = 
    | { type: 'DEAL_NEW_HAND' }
    | { type: 'PLAY_CARD'; playerIndex: number; card: CardType }
    | { type: 'EVALUATE_ROUND' }
    | { type: 'CANTA_TRUCO'; playerIndex: number }
    | { type: 'RESPONSE_TRUCO'; response: 'quiero' | 'no-quiero' | 'retruco' }
    | { type: 'SET_GAME_MESSAGE'; message: string };

// --- Constantes del Juego ---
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
        gameMessage: `Reparte ${state.players[newDealerIndex].name}. Es mano ${state.players[newManoIndex].name}.`,
      };
    }

    case 'PLAY_CARD': {
      const { playerIndex, card } = action;
      if (playerIndex !== state.currentTurnIndex) return state;

      const newPlayers = [...state.players];
      newPlayers[playerIndex].cards = newPlayers[playerIndex].cards.filter(c => c.id !== card.id);
      
      const newCardsOnTable = [...state.cardsOnTable, { playerId: newPlayers[playerIndex].id, card }];
      const nextTurnIndex = (state.currentTurnIndex + 1) % 4;
      
      const isRoundComplete = newCardsOnTable.length % 4 === 0;

      return {
        ...state,
        players: newPlayers,
        cardsOnTable: newCardsOnTable,
        currentTurnIndex: nextTurnIndex,
        gameState: isRoundComplete ? 'round_end' : 'waiting_for_play',
        gameMessage: `${newPlayers[playerIndex].name} jugó ${card.id}.`
      };
    }

    case 'EVALUATE_ROUND': {
        const roundStartIndex = (state.round - 1) * 4;
        const currentRoundCards = state.cardsOnTable.slice(roundStartIndex);
        if (currentRoundCards.length !== 4) return state;

        let highestCardPlay = currentRoundCards[0];
        let winnerIndex = state.players.findIndex(p => p.id === highestCardPlay.playerId);
        let isTie = false;

        for (let i = 1; i < currentRoundCards.length; i++) {
            const currentPlay = currentRoundCards[i];
            if (currentPlay.card.strength > highestCardPlay.card.strength) {
                highestCardPlay = currentPlay;
                winnerIndex = state.players.findIndex(p => p.id === currentPlay.playerId);
                isTie = false;
            } else if (currentPlay.card.strength === highestCardPlay.card.strength) {
                isTie = true;
            }
        }
        
        const roundWinner = isTie ? { team: 'tie' } : { team: state.players[winnerIndex].team, playerIndex: winnerIndex };
        const newRoundWinners = [...state.roundWinners, roundWinner];

        // Lógica de fin de mano
        const winsTeam0 = newRoundWinners.filter(w => 'team' in w && w.team === 0).length;
        const winsTeam1 = newRoundWinners.filter(w => 'team' in w && w.team === 1).length;

        let handWinner: 0 | 1 | 'tie' | null = null;

        if (winsTeam0 >= 2) handWinner = 0;
        else if (winsTeam1 >= 2) handWinner = 1;
        else if (newRoundWinners.length === 3) { // Si se jugaron las 3 rondas
             if (winsTeam0 > winsTeam1) handWinner = 0;
             else if (winsTeam1 > winsTeam0) handWinner = 1;
             else handWinner = state.players[state.manoIndex].team;
        } else if (newRoundWinners.length === 2 && newRoundWinners[0].team === 'tie') {
            if(winsTeam0 > winsTeam1) handWinner = 0;
            if(winsTeam1 > winsTeam0) handWinner = 1;
        } else if (newRoundWinners.length === 1 && newRoundWinners[0].team === 'tie') {
            // sigue el juego
        } else if (newRoundWinners.every(w => w.team === 'tie')) {
             handWinner = state.players[state.manoIndex].team;
        }

        if (handWinner !== null && handWinner !== 'tie') {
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

        return {
            ...state,
            roundWinners: newRoundWinners,
            round: state.round + 1,
            currentTurnIndex: isTie ? state.manoIndex : winnerIndex,
            gameState: 'waiting_for_play',
            gameMessage: isTie ? `Ronda Parda. Empieza el mano.` : `Gana ronda ${state.players[winnerIndex].name}.`,
        };
    }
    
    case 'CANTA_TRUCO': {
        if(state.activeCanto) return state; // No se puede cantar sobre otro canto
        const { playerIndex } = action;
        const player = state.players[playerIndex];
        const opponentTeam = player.team === 0 ? 1 : 0;
        const nextPlayerFromOpponentTeam = state.players.findIndex((p, idx) => p.team === opponentTeam && idx > playerIndex) ?? state.players.findIndex(p => p.team === opponentTeam);

        return {
            ...state,
            gameState: 'waiting_for_response',
            activeCanto: {
                type: 'truco',
                cantadoPor: player.id,
                respondedor: state.players[nextPlayerFromOpponentTeam].id,
                puntos: 2,
                aceptado: false
            },
            gameMessage: `${player.name} cantó TRUCO. Responde ${state.players[nextPlayerFromOpponentTeam].name}`
        }
    }

    case 'RESPONSE_TRUCO': {
        const { response } = action;
        if(!state.activeCanto) return state;

        const cantoOwnerIndex = state.players.findIndex(p => p.id === state.activeCanto!.cantadoPor);
        const cantoOwner = state.players[cantoOwnerIndex];
        const winnerTeam = cantoOwner.team;
        
        if(response === 'no-quiero'){
            const newTeams = {...state.teams};
            newTeams[winnerTeam].score += 1;
            return {
                ...state,
                teams: newTeams,
                gameState: 'hand_end',
                gameMessage: `No se quiso el truco. 1 punto para ${state.teams[winnerTeam].name}`
            }
        }
        
        // si quiero
        return {
            ...state,
            gameState: 'waiting_for_play',
            activeCanto: {...state.activeCanto, aceptado: true},
            gameMessage: `¡Quiero! El truco vale ${state.activeCanto.puntos} puntos.`
        }
    }

    case 'SET_GAME_MESSAGE':
        return {...state, gameMessage: action.message };

    default:
      return state;
  }
};

// --- Componentes de UI ---
const CardDisplay = ({ card, isPlayable, onPlay, isFaceDown }: { card: CardType, isPlayable?: boolean, onPlay?: () => void, isFaceDown?: boolean }) => {
    const suitSymbols: Record<Suit, string> = { 'oro': '♦', 'copa': '♥', 'espada': '♠', 'basto': '♣' };
    const suitColors: Record<Suit, string> = { 'oro': 'text-blue-600', 'copa': 'text-red-600', 'espada': 'text-black', 'basto': 'text-black' };

    const Comp = isPlayable ? 'button' : 'div';
  
    if(isFaceDown) {
        return <div className="w-16 h-24 bg-blue-800 border-2 border-blue-900 rounded-lg shadow-md" />;
    }

    return (
      <Comp 
        onClick={onPlay} 
        disabled={!isPlayable}
        className={cn(
          "w-16 h-24 bg-white rounded-lg shadow-md flex flex-col justify-between p-1 relative text-black font-bold border-2 border-slate-300",
          isPlayable && "cursor-pointer hover:border-yellow-400 hover:-translate-y-2 transition-transform duration-150"
        )}
      >
        <div className="flex justify-start text-lg leading-none">
          <span>{card.value}</span>
          <span className={suitColors[card.suit]}>{suitSymbols[card.suit]}</span>
        </div>
        <div className="flex justify-center text-2xl">
           <span className={suitColors[card.suit]}>{suitSymbols[card.suit]}</span>
        </div>
        <div className="flex justify-end text-lg leading-none transform rotate-180">
          <span>{card.value}</span>
          <span className={suitColors[card.suit]}>{suitSymbols[card.suit]}</span>
        </div>
      </Comp>
    );
};

const PlayerDisplay = ({ player, isTurn, isMano, isDealer }: { player: Player, isTurn: boolean, isMano: boolean, isDealer: boolean }) => {
    const isBottom = player.position === 'bottom';
    return (
        <div className={cn("flex flex-col items-center gap-2 transition-all duration-300", isTurn && "scale-110")}>
            <div className={cn("bg-black/40 p-2 rounded-lg border-2 w-fit", isTurn ? "border-yellow-400 shadow-yellow-500/50 shadow-lg" : "border-transparent")}>
                <div className="flex items-center gap-2">
                    <div className={cn("w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm", player.team === 0 ? "bg-blue-500" : "bg-red-500")}>
                        <User size={14} />
                    </div>
                    <p className="font-semibold text-sm text-white">{player.name}</p>
                    {isMano && <Crown size={14} className="text-yellow-400" />}
                    {isDealer && <Shield size={14} className="text-slate-400" />}
                </div>
            </div>
            <div className="flex justify-center gap-2 min-h-[96px] items-center">
                {player.cards.map((card) => (
                    <CardDisplay key={card.id} card={card} isFaceDown={!player.isHuman} />
                ))}
            </div>
        </div>
    );
};

const HumanPlayerHand = ({ player, isTurn, onCardPlay }: { player: Player, isTurn: boolean, onCardPlay: (card: CardType) => void }) => {
    return (
        <div className={cn("flex flex-col items-center gap-2 transition-all duration-300", isTurn && "scale-110")}>
             <div className={cn("bg-black/40 p-2 rounded-lg border-2 w-fit", isTurn ? "border-yellow-400 shadow-yellow-500/50 shadow-lg" : "border-transparent")}>
                <div className="flex items-center gap-2">
                    <div className={cn("w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm", player.team === 0 ? "bg-blue-500" : "bg-red-500")}>
                         <User size={14} />
                    </div>
                    <p className="font-semibold text-sm text-white">{player.name}</p>
                </div>
            </div>
            <div className="flex justify-center gap-2 min-h-[96px] items-end">
                {player.cards.map((card) => (
                    <CardDisplay key={card.id} card={card} isPlayable={isTurn} onPlay={() => onCardPlay(card)} />
                ))}
            </div>
        </div>
    );
}

const GameTable = ({ children }: { children: React.ReactNode }) => (
    <div className="flex-grow w-full max-w-5xl mx-auto p-4 relative grid grid-cols-[1fr_2fr_1fr] grid-rows-[1fr_2fr_1fr] gap-4">
        {children}
    </div>
);

// --- Componente Principal ---
export default function TrucoApp() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const initialPlayers: Player[] = useMemo(() => ([
    { id: user?.uid || 'player1', name: 'Tú', isHuman: true, team: 0, position: 'bottom', cards: [] },
    { id: 'bot1', name: 'Ana', isHuman: false, team: 1, position: 'left', cards: [] },
    { id: 'bot2', name: 'Compañero', isHuman: false, team: 0, position: 'top', cards: [] },
    { id: 'bot3', name: 'Carlos', isHuman: false, team: 1, position: 'right', cards: [] },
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
    gameMessage: "Iniciando partida...",
  };

  const [state, dispatch] = useReducer(gameReducer, initialState);
  
  // Efecto para repartir la primera mano
  useEffect(() => {
    dispatch({ type: 'DEAL_NEW_HAND' });
  }, []);

  // Efecto para manejar turnos de bots y fin de ronda
  useEffect(() => {
    if (state.gameState === 'round_end') {
        const timeoutId = setTimeout(() => dispatch({ type: 'EVALUATE_ROUND' }), 2000);
        return () => clearTimeout(timeoutId);
    }
    
    if (state.gameState === 'hand_end' && state.round > 0) {
        const timeoutId = setTimeout(() => dispatch({ type: 'DEAL_NEW_HAND' }), 3000);
        return () => clearTimeout(timeoutId);
    }
    
    const currentPlayer = state.players[state.currentTurnIndex];
    if (state.gameState === 'waiting_for_play' && !currentPlayer.isHuman) {
      const timeoutId = setTimeout(() => {
        const cardToPlay = currentPlayer.cards[0]; // Lógica de IA simple
        if(cardToPlay) {
            dispatch({ type: 'PLAY_CARD', playerIndex: state.currentTurnIndex, card: cardToPlay });
        }
      }, 1500);
      return () => clearTimeout(timeoutId);
    }
    
    if(state.gameState === 'waiting_for_response' && !state.players.find(p=> p.id === state.activeCanto?.respondedor)?.isHuman){
        const timeoutId = setTimeout(() => {
            dispatch({type: 'RESPONSE_TRUCO', response: 'quiero'}); // IA siempre quiere por ahora
        }, 1500);
        return () => clearTimeout(timeoutId);
    }

  }, [state.gameState, state.currentTurnIndex, state.activeCanto, state.round, state.players]);

  if (loading) {
    return <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center text-white">Cargando...</div>;
  }
  if (!user) {
     router.push('/login');
     return null;
  }
  
  const humanPlayer = state.players.find(p => p.isHuman);
  const humanTurn = humanPlayer ? state.currentTurnIndex === state.players.indexOf(humanPlayer) : false;
  const isHumanWaitingResponse = state.gameState === 'waiting_for_response' && state.activeCanto?.respondedor === humanPlayer?.id;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 p-2 md:p-4 font-sans flex flex-col text-white overflow-hidden">
      {/* Header */}
      <header className="flex justify-between items-center bg-black/30 backdrop-blur-sm p-2 rounded-lg mb-2 w-full max-w-5xl mx-auto">
        <h1 className="text-lg font-bold flex items-center gap-2"><Swords size={20}/>Juego Truco</h1>
        <div className="flex items-center gap-4 font-bold text-lg">
          <div className="bg-blue-600 px-4 py-1 rounded-lg text-center">
            <p className="text-xs">Nosotros</p>
            <p>{state.teams[0].score}</p>
          </div>
          <div className="bg-red-600 px-4 py-1 rounded-lg text-center">
            <p className="text-xs">Ellos</p>
            <p>{state.teams[1].score}</p>
          </div>
        </div>
        <Button variant="destructive" size="sm" onClick={() => router.push('/dashboard')}>Salir</Button>
      </header>

      {/* Game Table */}
      <GameTable>
         {/* Top Player */}
         <div className="row-start-1 col-start-2 flex justify-center items-start">
            <PlayerDisplay player={state.players[2]} isTurn={state.currentTurnIndex === 2} isMano={state.manoIndex === 2} isDealer={state.dealerIndex === 2} />
         </div>
         {/* Left Player */}
         <div className="row-start-2 col-start-1 flex justify-start items-center">
            <PlayerDisplay player={state.players[1]} isTurn={state.currentTurnIndex === 1} isMano={state.manoIndex === 1} isDealer={state.dealerIndex === 1} />
         </div>
          {/* Right Player */}
         <div className="row-start-2 col-start-3 flex justify-end items-center">
            <PlayerDisplay player={state.players[3]} isTurn={state.currentTurnIndex === 3} isMano={state.manoIndex === 3} isDealer={state.dealerIndex === 3} />
         </div>
        
         {/* Table Center (Played Cards & Message) */}
        <div className="row-start-2 col-start-2 flex flex-col items-center justify-center gap-4">
            <div className="flex items-center justify-center gap-2 min-h-[100px]">
                {state.cardsOnTable.slice((state.round-1)*4).map(({card}, i) => (
                    <CardDisplay key={i} card={card} />
                ))}
            </div>
             <div className="text-center bg-black/40 text-white font-semibold py-2 px-4 rounded-lg h-12 flex items-center justify-center shadow-lg w-full max-w-md">
                <p>{state.gameMessage}</p>
            </div>
        </div>

        {/* Bottom Player (Human) */}
        <div className="row-start-3 col-start-2 flex justify-center items-end">
            {humanPlayer && <HumanPlayerHand player={humanPlayer} isTurn={humanTurn} onCardPlay={(card) => dispatch({type: 'PLAY_CARD', playerIndex: state.players.indexOf(humanPlayer), card})} />}
        </div>
      </GameTable>
      
       {/* Action Bar */}
       <footer className="bg-black/30 backdrop-blur-sm p-2 rounded-lg mt-2 flex justify-center items-center gap-2 w-full max-w-5xl mx-auto min-h-[60px]">
           {humanTurn && state.gameState === 'waiting_for_play' && (
                <Button onClick={() => dispatch({ type: 'CANTA_TRUCO', playerIndex: state.players.findIndex(p => p.isHuman) })} disabled={!!state.activeCanto}>Truco</Button>
           )}
            {isHumanWaitingResponse && (
                 <>
                    <Button onClick={()=> dispatch({type: 'RESPONSE_TRUCO', response: 'quiero'})} className="bg-green-600 hover:bg-green-700">Quiero</Button>
                    <Button onClick={()=> dispatch({type: 'RESPONSE_TRUCO', response: 'no-quiero'})} variant="destructive">No Quiero</Button>
                    {state.activeCanto?.type === 'truco' && <Button className="bg-purple-600 hover:bg-purple-700">Retruco</Button>}
                </>
            )}
            {!humanTurn && !isHumanWaitingResponse && <p className="text-sm text-slate-400">Esperando turno del oponente...</p>}
       </footer>
    </div>
  );
};
