
"use client";

import React, { useState, useEffect, useCallback, useMemo, useReducer } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

// --- Types ---
type CardType = { id: string; value: number; suit: string; strength: number; played: boolean };
type Player = { id: string; name: string; isHuman: boolean; team: 0 | 1; position: 'A' | 'B' | 'C' | 'D'; cards: CardType[]; envidoPoints: number; };
type Teams = { 0: { name: 'Nosotros', score: number, members: string[] }; 1: { name: 'Ellos', score: number, members: string[] } };
type Canto = { type: 'truco' | 'retruco' | 'vale-cuatro' | 'envido' | 'real-envido' | 'falta-envido'; cantadoPor: string; puntos: number } | null;
type GameState = {
  players: Player[];
  teams: Teams;
  currentTurn: number; // index of player
  dealer: number;
  mano: number;
  round: number;
  cardsOnTable: Array<{ playerId: string; card: CardType }>;
  gameMessage: string;
  roundWinners: Array<number | null>; // team index or null for tie
  handWinner: number | null;
  activeCanto: Canto;
  gameState: 'waiting_for_play' | 'waiting_for_response' | 'round_end' | 'hand_end' | 'game_over';
  lastCantoResponse: 'quiero' | 'no-quiero' | null;
};
type Action = 
    | { type: 'SET_GAME_STATE', payload: Partial<GameState> }
    | { type: 'PLAY_CARD', payload: { card: CardType, playerIndex: number } }
    | { type: 'EVALUATE_ROUND' }
    | { type: 'START_NEW_HAND' }
    | { type: 'UPDATE_MESSAGE', payload: string }
    | { type: 'PLAYER_CANTA_TRUCO', payload: { playerIndex: number } }
    | { type: 'BOT_RESPONDE_TRUCO', payload: { response: 'quiero' | 'no-quiero' | 'retruco' } }
    | { type: 'PLAYER_RESPONDE_TRUCO', payload: { response: 'quiero' | 'no-quiero' | 'retruco'} };


// --- Constants ---
const suits = ['espada', 'basto', 'oro', 'copa'];
const numbers = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
const cardStrengths: { [key: string]: number } = {
  '1-espada': 14, '1-basto': 13, '7-espada': 12, '7-oro': 11,
  '3-espada': 10, '3-basto': 10, '3-oro': 10, '3-copa': 10,
  '2-espada': 9, '2-basto': 9, '2-oro': 9, '2-copa': 9,
  '1-oro': 8, '1-copa': 8,
  '12-espada': 7, '12-basto': 7, '12-oro': 7, '12-copa': 7,
  '11-espada': 6, '11-basto': 6, '11-oro': 6, '11-copa': 6,
  '10-espada': 5, '10-basto': 5, '10-oro': 5, '10-copa': 5,
  '7-basto': 4, '7-copa': 4,
  '6-espada': 3, '6-basto': 3, '6-oro': 3, '6-copa': 3,
  '5-espada': 2, '5-basto': 2, '5-oro': 2, '5-copa': 2,
  '4-espada': 1, '4-basto': 1, '4-oro': 1, '4-copa': 1,
};

const TRUCO_POINTS = {
    'truco': 2,
    'retruco': 3,
    'vale-cuatro': 4,
};

// --- Game Logic Reducer ---
const gameReducer = (state: GameState, action: Action): GameState => {
  switch (action.type) {
    case 'SET_GAME_STATE':
        return { ...state, ...action.payload };
    
    case 'PLAY_CARD': {
        const { card, playerIndex } = action.payload;
        if (state.currentTurn !== playerIndex) return state; // Not your turn

        const newPlayers = [...state.players];
        const player = newPlayers[playerIndex];
        const cardInHand = player.cards.find(c => c.id === card.id && !c.played);

        if (!cardInHand) return state; // Card not in hand or already played

        cardInHand.played = true;
        const newCardsOnTable = [...state.cardsOnTable, { playerId: player.id, card }];
        const nextTurn = (state.currentTurn + 1) % 4;

        return { 
            ...state, 
            players: newPlayers, 
            cardsOnTable: newCardsOnTable,
            currentTurn: nextTurn,
            gameMessage: `${player.name} jugó ${card.id}. Turno de ${newPlayers[nextTurn].name}.`,
            gameState: newCardsOnTable.length === 4 ? 'round_end' : 'waiting_for_play'
        };
    }
    
    case 'EVALUATE_ROUND': {
        const roundCards = state.cardsOnTable.slice(-4);
        if (roundCards.length < 4) return state;

        let highestCard = roundCards[0];
        let winnerIndex = state.players.findIndex(p => p.id === highestCard.playerId);
        let isTie = false;

        for (let i = 1; i < roundCards.length; i++) {
            const currentCard = roundCards[i];
            if (currentCard.card.strength > highestCard.card.strength) {
                highestCard = currentCard;
                winnerIndex = state.players.findIndex(p => p.id === currentCard.playerId);
                isTie = false;
            } else if (currentCard.card.strength === highestCard.card.strength) {
                isTie = true;
            }
        }
        
        const winnerPlayer = state.players[winnerIndex];
        const winnerTeam = isTie ? null : winnerPlayer.team;

        const newRoundWinners = [...state.roundWinners, winnerTeam];
        
        // Hand winner logic
        const winsTeam0 = newRoundWinners.filter(w => w === 0).length;
        const winsTeam1 = newRoundWinners.filter(w => w === 1).length;

        let handWinner = null;
        if(winsTeam0 >= 2) handWinner = 0;
        if(winsTeam1 >= 2) handWinner = 1;
        if(newRoundWinners[0] === null && winsTeam0 > winsTeam1) handWinner = 0;
        if(newRoundWinners[0] === null && winsTeam1 > winsTeam0) handWinner = 1;
        if(newRoundWinners[0] === null && newRoundWinners[1] === null && newRoundWinners.length === 3) handWinner = state.players[state.mano].team;


        if(handWinner !== null) {
            const trucoPoints = state.activeCanto ? state.activeCanto.puntos : 1;
            const newTeams = { ...state.teams };
            newTeams[handWinner as 0 | 1].score += trucoPoints;

            return {
                ...state,
                teams: newTeams,
                handWinner,
                gameMessage: `Mano para ${newTeams[handWinner as 0|1].name}! Ganan ${trucoPoints} puntos.`,
                gameState: 'hand_end'
            }
        }

        if (state.round >= 3) {
            // Empate general, gana el mano
            const manoTeam = state.players[state.mano].team;
             const trucoPoints = state.activeCanto ? state.activeCanto.puntos : 1;
            const newTeams = { ...state.teams };
            newTeams[manoTeam as 0 | 1].score += trucoPoints;
            return {
                ...state,
                teams: newTeams,
                handWinner: manoTeam,
                gameMessage: `Mano parda! Gana el mano: ${newTeams[manoTeam as 0|1].name}!`,
                gameState: 'hand_end'
            }
        }
        
        const nextRoundStarter = isTie ? state.mano : winnerIndex;
        
        return {
            ...state,
            roundWinners: newRoundWinners,
            round: state.round + 1,
            currentTurn: nextRoundStarter,
            cardsOnTable: [],
            gameMessage: isTie ? `Ronda Parda. Empieza el mano.` : `Gana ronda ${winnerPlayer.name}.`,
            gameState: 'waiting_for_play'
        }
    }

     case 'START_NEW_HAND': {
        const deck = suits.flatMap(suit => numbers.map(value => ({
            id: `${value}-${suit}`,
            value,
            suit,
            strength: cardStrengths[`${value}-${suit}`],
            played: false,
        }))).sort(() => Math.random() - 0.5);

        const newPlayers = state.players.map(p => ({
            ...p,
            cards: deck.splice(0, 3)
        }));
        
        const newDealer = (state.dealer + 1) % 4;
        const newMano = (newDealer + 1) % 4;

        return {
            ...state,
            players: newPlayers,
            dealer: newDealer,
            mano: newMano,
            currentTurn: newMano,
            round: 1,
            cardsOnTable: [],
            roundWinners: [],
            handWinner: null,
            activeCanto: null,
            lastCantoResponse: null,
            gameState: 'waiting_for_play',
            gameMessage: `Nueva mano. Reparte ${state.players[newDealer].name}. Es mano ${state.players[newMano].name}.`
        };
    }

    case 'PLAYER_CANTA_TRUCO': {
        if(state.activeCanto) return state; // Ya hay un canto
        return {
            ...state,
            gameState: 'waiting_for_response',
            activeCanto: { type: 'truco', cantadoPor: state.players[action.payload.playerIndex].id, puntos: 2 },
            gameMessage: `¡TRUCO! Esperando respuesta...`
        }
    }

    case 'BOT_RESPONDE_TRUCO': {
        const { response } = action.payload;
        if (!state.activeCanto) return state;
        
        const cantoOwner = state.players.find(p => p.id === state.activeCanto!.cantadoPor);
        if (!cantoOwner) return state;
        
        const newTeams = {...state.teams};

        if(response === 'no-quiero') {
            const winnerTeam = cantoOwner.team;
            newTeams[winnerTeam].score += 1; // 1 punto por no querer
            return {
                ...state,
                teams: newTeams,
                gameMessage: "¡No quiero! Punto para " + state.teams[winnerTeam].name,
                gameState: 'hand_end'
            }
        }

        // Si es 'quiero'
        return {
            ...state,
            gameState: 'waiting_for_play',
            gameMessage: '¡Quiero!',
            lastCantoResponse: 'quiero'
        }
    }
    
    default:
        return state;
  }
};

const calculateEnvido = (cards: CardType[]): number => {
    const envidoValues: { [key: number]: number } = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 10: 0, 11: 0, 12: 0 };
    const suitsCount: { [key: string]: CardType[] } = {};

    cards.forEach(card => {
        if (!suitsCount[card.suit]) {
            suitsCount[card.suit] = [];
        }
        suitsCount[card.suit].push(card);
    });

    let maxEnvido = 0;
    for (const suit in suitsCount) {
        if (suitsCount[suit].length >= 2) {
            const sortedCards = suitsCount[suit].sort((a, b) => b.value - a.value);
            const envidoPoints = 20 + envidoValues[sortedCards[0].value] + envidoValues[sortedCards[1].value];
            if (envidoPoints > maxEnvido) {
                maxEnvido = envidoPoints;
            }
        }
    }
    if (maxEnvido === 0) { // No pairs
        maxEnvido = Math.max(...cards.map(c => envidoValues[c.value]));
    }
    return maxEnvido;
};


// --- Main Component ---
const TrucoApp = () => {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const initialPlayer = useMemo(() => ([
    { id: user?.uid || 'player1', name: 'Tú', isHuman: true, team: 0, position: 'A', cards: [], envidoPoints: 0 },
    { id: 'bot1', name: 'Ana', isHuman: false, team: 1, position: 'B', cards: [], envidoPoints: 0 },
    { id: 'bot2', name: 'María', isHuman: false, team: 0, position: 'C', cards: [], envidoPoints: 0 },
    { id: 'bot3', name: 'Carlos', isHuman: false, team: 1, position: 'D', cards: [], envidoPoints: 0 },
  ] as Player[]), [user]);

  const initialState: GameState = {
    players: initialPlayer,
    teams: {
        0: { name: 'Nosotros', score: 0, members: [initialPlayer[0].id, initialPlayer[2].id] },
        1: { name: 'Ellos', score: 0, members: [initialPlayer[1].id, initialPlayer[3].id] }
    },
    currentTurn: 0,
    dealer: 3,
    mano: 0,
    round: 1,
    cardsOnTable: [],
    gameMessage: "Esperando para iniciar...",
    roundWinners: [],
    handWinner: null,
    activeCanto: null,
    gameState: 'hand_end',
    lastCantoResponse: null,
  };

  const [state, dispatch] = useReducer(gameReducer, initialState);
  
  const humanPlayerIndex = useMemo(() => state.players.findIndex(p => p.isHuman), [state.players]);

  const handlePlayCard = (card: CardType) => {
      if (state.players[state.currentTurn].isHuman) {
          dispatch({ type: 'PLAY_CARD', payload: { card, playerIndex: state.currentTurn } });
      }
  };
  
  // --- Game Flow Effects ---

  // -> Effect for Round End
  useEffect(() => {
    if(state.gameState === 'round_end') {
        const timeoutId = setTimeout(() => {
            dispatch({ type: 'EVALUATE_ROUND' });
        }, 2000);
        return () => clearTimeout(timeoutId);
    }
  }, [state.gameState]);

  // -> Effect for Hand End
  useEffect(() => {
    if(state.gameState === 'hand_end') {
        const timeoutId = setTimeout(() => {
            dispatch({ type: 'START_NEW_HAND' });
        }, 3000);
        return () => clearTimeout(timeoutId);
    }
  }, [state.gameState]);

  // -> Effect for Bot Play
  useEffect(() => {
    const currentPlayer = state.players[state.currentTurn];
    if (state.gameState === 'waiting_for_play' && currentPlayer && !currentPlayer.isHuman) {
      const timeoutId = setTimeout(() => {
        const playableCards = currentPlayer.cards.filter(c => !c.played);
        if (playableCards.length > 0) {
          // Simple bot logic: play highest card
          const cardToPlay = playableCards.reduce((prev, current) => (prev.strength > current.strength) ? prev : current);
          dispatch({ type: 'PLAY_CARD', payload: { card: cardToPlay, playerIndex: state.currentTurn } });
        }
      }, 1500);
      return () => clearTimeout(timeoutId);
    }
  }, [state.currentTurn, state.gameState, state.players]);
  
  // -> Effect for Bot Response to Canto
  useEffect(() => {
      if(state.gameState === 'waiting_for_response' && !state.players[state.currentTurn].isHuman) {
          const timeoutId = setTimeout(() => {
              // Bot decides to accept or reject
              const decision: 'quiero' | 'no-quiero' = Math.random() > 0.3 ? 'quiero' : 'no-quiero';
              dispatch({ type: 'BOT_RESPONDE_TRUCO', payload: { response: decision } });
          }, 1500);
          return () => clearTimeout(timeoutId);
      }
  }, [state.gameState, state.currentTurn, state.players])


  if (loading) {
    return <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center text-white">Cargando...</div>;
  }
  if (!user) {
     router.push('/login');
     return null;
  }

  const getPlayerPosition = (index: number) => {
    const userIndex = state.players.findIndex(p => p.isHuman);
    const positions = ['bottom', 'left', 'top', 'right'];
    const posIndex = (index - userIndex + 4) % 4;
    return positions[posIndex];
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 p-2 md:p-4 font-sans relative flex flex-col text-white">
      {/* Header */}
      <header className="flex justify-between items-center bg-black/30 backdrop-blur-sm p-2 rounded-lg mb-2">
        <h1 className="text-lg font-bold">Juego Truco</h1>
        <Button variant="destructive" size="sm" onClick={() => router.push('/dashboard')}>Salir</Button>
      </header>

      {/* Game Info Bar */}
      <div className="flex justify-between items-center bg-black/30 backdrop-blur-sm p-2 rounded-lg mb-4">
        <div className="flex items-center gap-2">
          <div className="bg-slate-700 px-3 py-1 rounded-md text-sm">Mano {state.round}</div>
        </div>
        <div className="flex items-center gap-2 font-bold">
          <div className="bg-blue-600 px-4 py-2 rounded-lg text-center">
            <p>Nosotros</p>
            <p className="text-2xl">{state.teams[0].score}</p>
          </div>
          <span className="text-xl">VS</span>
          <div className="bg-red-600 px-4 py-2 rounded-lg text-center">
            <p>Ellos</p>
            <p className="text-2xl">{state.teams[1].score}</p>
          </div>
        </div>
      </div>

       {/* Game Message */}
      <div className="text-center bg-orange-500/80 text-white font-bold py-2 px-4 rounded-lg mb-4 h-12 flex items-center justify-center">
        {state.gameMessage}
      </div>

      {/* Game Table */}
      <div className="flex-grow relative grid grid-cols-3 grid-rows-3 gap-2">
        {state.players.map((player, index) => (
          <div key={player.id} className={cn("absolute", {
              'bottom-0 left-1/2 -translate-x-1/2 w-1/3': getPlayerPosition(index) === 'bottom',
              'top-1/2 -translate-y-1/2 left-0 w-1/4': getPlayerPosition(index) === 'left',
              'top-0 left-1/2 -translate-x-1/2 w-1/3': getPlayerPosition(index) === 'top',
              'top-1/2 -translate-y-1/2 right-0 w-1/4': getPlayerPosition(index) === 'right',
          })}>
             <PlayerDisplay player={player} isTurn={state.currentTurn === index} onCardPlay={handlePlayCard}/>
          </div>
        ))}
        {/* Table Center */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-2/3 h-1/2 bg-green-950/50 rounded-full flex items-center justify-center gap-2 p-4">
                {state.cardsOnTable.map(({card}, i) => (
                    <CardDisplay key={i} card={card} isSmall={true} />
                ))}
            </div>
        </div>
      </div>
      
       {/* Action Buttons */}
       <footer className="bg-black/30 backdrop-blur-sm p-2 rounded-lg mt-4 flex justify-center gap-2">
            {state.gameState === 'waiting_for_play' && state.currentTurn === humanPlayerIndex && (
                 <>
                    <Button onClick={() => dispatch({ type: 'PLAYER_CANTA_TRUCO', payload: {playerIndex: humanPlayerIndex} })} disabled={!!state.activeCanto}>Truco</Button>
                    <Button disabled={state.round !== 1}>Envido</Button>
                    <Button>Irse al Mazo</Button>
                </>
            )}
             {state.gameState === 'waiting_for_response' && state.currentTurn === humanPlayerIndex && (
                 <>
                    <Button>Quiero</Button>
                    <Button>No Quiero</Button>
                </>
            )}
       </footer>
    </div>
  );
};

// --- Sub-components ---
const PlayerDisplay = ({ player, isTurn, onCardPlay }: { player: Player, isTurn: boolean, onCardPlay?: (card: CardType) => void }) => {
    return (
        <div className={cn("bg-black/40 p-2 rounded-lg border-2", isTurn ? "border-yellow-400 shadow-yellow-500/50 shadow-lg" : "border-transparent")}>
            <div className="flex items-center gap-2 mb-2">
                <div className={cn("w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm", player.team === 0 ? "bg-blue-500" : "bg-red-500")}>
                    {player.name.charAt(0)}
                </div>
                <p className="font-semibold text-sm">{player.name}</p>
            </div>
            <div className="flex justify-center gap-1 min-h-[96px]">
                {player.cards.map((card, i) => (
                    <CardDisplay 
                        key={i} 
                        card={card} 
                        isPlayable={player.isHuman && isTurn && onCardPlay !== undefined}
                        onPlay={() => onCardPlay && onCardPlay(card)}
                    />
                ))}
            </div>
        </div>
    )
}

const CardDisplay = ({ card, isPlayable, onPlay, isSmall = false }: { card: CardType, isPlayable?: boolean, onPlay?: () => void, isSmall?: boolean }) => {
  const cardContent = (
    <>
      <span className={cn("absolute top-1 left-1", isSmall ? "text-[8px]" : "text-sm")}>{card.value}</span>
      <div className={cn("absolute inset-0 flex items-center justify-center", isSmall ? "text-lg" : "text-2xl")}>
        {card.suit === 'oro' && '💰'}
        {card.suit === 'copa' && '🍷'}
        {card.suit === 'espada' && '⚔️'}
        {card.suit === 'basto' && '🌲'}
      </div>
      <span className={cn("absolute bottom-1 right-1 transform rotate-180", isSmall ? "text-[8px]" : "text-sm")}>{card.value}</span>
    </>
  );

  if (card.played) {
    return (
      <div className={cn("bg-slate-700 rounded-md relative text-slate-500", isSmall ? "w-10 h-16" : "w-12 h-20")}>
        {cardContent}
      </div>
    );
  }

  if (!onPlay) { // Cards for bots or already played
     return (
       <div className={cn("bg-slate-800 border-slate-600 border rounded-md relative", isSmall ? "w-10 h-16" : "w-12 h-20")}>
       </div>
     );
  }

  return (
    <button 
      onClick={onPlay} 
      disabled={!isPlayable}
      className={cn(
        "bg-white rounded-md relative text-black shadow-md",
        isSmall ? "w-10 h-16" : "w-12 h-20",
        isPlayable && "cursor-pointer hover:bg-yellow-200 hover:-translate-y-2 transition-transform duration-150"
      )}
    >
      {cardContent}
    </button>
  );
};


export default TrucoApp;

    