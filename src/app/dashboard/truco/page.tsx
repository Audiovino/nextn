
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
type GameState = {
  players: Player[];
  teams: Teams;
  currentTurn: number;
  dealer: number;
  mano: number;
  round: number;
  cardsOnTable: Array<{ playerId: string; card: CardType }>;
  gameMessage: string;
  roundWinner: Array<number | null>;
  handWinner: number | null;
  envido: { cantado: boolean; responded: boolean; type: string; points: number; singer: string | null; winner: number | null };
  truco: { cantado: boolean; responded: boolean; level: number; points: number; singer: string | null; winner: number | null };
  actionButtons: { type: 'truco' | 'envido' | 'general' | null; options: string[] };
};
type Action = 
    | { type: 'SET_GAME_STATE', payload: Partial<GameState> }
    | { type: 'PLAY_CARD', payload: { card: CardType, playerId: string } }
    | { type: 'NEW_HAND' }
    | { type: 'UPDATE_MESSAGE', payload: string }
    | { type: 'CANTA_TRUCO', payload: { playerId: string } }
    | { type: 'RESPONDE_TRUCO', payload: { response: 'quiero' | 'no-quiero' | 'retruco' } }
    | { type: 'CANTA_ENVIDO', payload: { playerId: string; type: string } }
    | { type: 'RESPONDE_ENVIDO', payload: { response: 'quiero' | 'no-quiero' } };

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

// --- Game Logic Reducer ---
const gameReducer = (state: GameState, action: Action): GameState => {
  switch (action.type) {
    case 'SET_GAME_STATE':
        return { ...state, ...action.payload };
    case 'PLAY_CARD': {
        const { card, playerId } = action.payload;
        const newPlayers = state.players.map(p => {
            if (p.id === playerId) {
                const newCards = p.cards.map(c => c.id === card.id ? { ...c, played: true } : c);
                return { ...p, cards: newCards };
            }
            return p;
        });
        const newCardsOnTable = [...state.cardsOnTable, { playerId, card }];
        return { ...state, players: newPlayers, cardsOnTable: newCardsOnTable };
    }
    case 'CANTA_TRUCO': {
        return { 
            ...state, 
            truco: { ...state.truco, cantado: true, singer: action.payload.playerId },
            actionButtons: { type: 'truco', options: ['quiero', 'no-quiero', 'retruco'] },
            gameMessage: `${state.players.find(p => p.id === action.payload.playerId)?.name} cantó TRUCO. Esperando respuesta...`
        };
    }
    case 'RESPONDE_TRUCO': {
        if (action.payload.response === 'no-quiero') {
            const winnerTeam = state.players.find(p => p.id === state.truco.singer)?.team === 0 ? 1 : 0;
            const newTeams = { ...state.teams };
            newTeams[winnerTeam as 0 | 1].score += state.truco.points - 1; // 1 punto por no querer
             return { 
                ...state, 
                teams: newTeams,
                gameMessage: "Truco no querido.",
                actionButtons: { type: null, options: [] },
                // Aquí debería empezar una nueva mano
            };
        }
        // Lógica para 'quiero' y 'retruco'
        const nextTurn = (state.players.findIndex(p => p.id === state.truco.singer) + 1) % 4;
        return {
            ...state,
            truco: { ...state.truco, responded: true, level: state.truco.level + 1 },
            actionButtons: { type: 'general', options: [] },
            gameMessage: `¡QUIERO! Turno de ${state.players[nextTurn]?.name}`,
            currentTurn: nextTurn,
        };
    }
     case 'NEW_HAND': {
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
        
        // Calcular envido para cada jugador
        newPlayers.forEach(player => {
            player.envidoPoints = calculateEnvido(player.cards);
        });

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
            roundWinner: [],
            handWinner: null,
            envido: { cantado: false, responded: false, type: '', points: 0, singer: null, winner: null },
            truco: { cantado: false, responded: false, level: 1, points: 2, singer: null, winner: null },
            actionButtons: { type: 'general', options: ['envido', 'truco'] },
            gameMessage: `Nueva mano. Reparte ${state.players[newDealer].name}. Es mano ${state.players[newMano].name}.`
        };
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
    roundWinner: [],
    handWinner: null,
    envido: { cantado: false, responded: false, type: '', points: 0, singer: null, winner: null },
    truco: { cantado: false, responded: false, level: 1, points: 2, singer: null, winner: null },
    actionButtons: { type: null, options: [] },
  };

  const [state, dispatch] = useReducer(gameReducer, initialState);
  
  const playCard = useCallback((card: CardType, playerId: string) => {
    dispatch({ type: 'PLAY_CARD', payload: { card, playerId } });
    
    const newCardsOnTable = [...state.cardsOnTable, { playerId, card }];
    if (newCardsOnTable.length === 4) {
      // End of round logic
      checkRoundWinner(newCardsOnTable);
    } else {
      advanceTurn();
    }
  }, [state.cardsOnTable]);

  const advanceTurn = () => {
      const nextTurn = (state.currentTurn + 1) % 4;
      dispatch({ type: 'SET_GAME_STATE', payload: { currentTurn: nextTurn }});
  }

  const checkRoundWinner = (cardsOnTable: any[]) => {
    // Simplified: highest strength wins
    let winner = cardsOnTable.reduce((prev, current) => (prev.card.strength > current.card.strength) ? prev : current);
    const winnerPlayer = state.players.find(p => p.id === winner.playerId);
    if (!winnerPlayer) return;

    const winnerTeam = winnerPlayer.team;
    const newRoundWinners = [...state.roundWinner, winnerTeam];
    
    dispatch({ type: 'SET_GAME_STATE', payload: { 
      roundWinner: newRoundWinners,
      gameMessage: `Ronda ${state.round} para equipo ${state.teams[winnerTeam].name}.`,
      cardsOnTable: [],
      round: state.round + 1,
      currentTurn: (state.mano + 1) % 4 // Start next round with next player
    }});

    checkHandEnd(newRoundWinners);
  }

  const checkHandEnd = (roundWinners: Array<number | null>) => {
    const winsTeam0 = roundWinners.filter(w => w === 0).length;
    const winsTeam1 = roundWinners.filter(w => w === 1).length;
    let handWinner = null;
    
    if(winsTeam0 >= 2) handWinner = 0;
    if(winsTeam1 >= 2) handWinner = 1;
    
    // Empate en primera
    if(roundWinners[0] === null && winsTeam0 >= 1) handWinner = 0;
    if(roundWinners[0] === null && winsTeam1 >= 1) handWinner = 1;


    if (handWinner !== null) {
      const newTeams = { ...state.teams };
      newTeams[handWinner as 0 | 1].score += state.truco.points;
      
      dispatch({ type: 'SET_GAME_STATE', payload: { handWinner, teams: newTeams, gameMessage: `Mano para equipo ${state.teams[handWinner].name}!` } });
      setTimeout(() => startNewHand(), 3000);
    } else if (state.round > 3) {
      // Empate general
      dispatch({ type: 'SET_GAME_STATE', payload: { gameMessage: "Mano parda." } });
      setTimeout(() => startNewHand(), 3000);
    }
  }

  const startNewHand = useCallback(() => {
    dispatch({ type: 'NEW_HAND' });
  }, []);

  useEffect(() => {
    startNewHand();
  }, [startNewHand]);


  // Bot logic
  useEffect(() => {
    const currentPlayer = state.players[state.currentTurn];
    if (currentPlayer && !currentPlayer.isHuman) {
      const timeoutId = setTimeout(() => {
        const playableCards = currentPlayer.cards.filter(c => !c.played);
        if (playableCards.length > 0) {
          // Simple bot logic: play highest card
          const cardToPlay = playableCards.reduce((prev, current) => (prev.strength > current.strength) ? prev : current);
          playCard(cardToPlay, currentPlayer.id);
        }
      }, 1500);
      return () => clearTimeout(timeoutId);
    }
  }, [state.currentTurn, state.players, playCard]);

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
  const currentPlayer = state.players[state.currentTurn];
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 p-2 md:p-4 font-sans relative flex flex-col text-white">
      {/* Header */}
      <header className="flex justify-between items-center bg-black/30 backdrop-blur-sm p-2 rounded-lg mb-2">
        <h1 className="text-lg font-bold">Juego Truco</h1>
        <div className="text-right">
            <p className="font-semibold">{user.displayName || user.email}</p>
            <p className="text-xs text-slate-300">EncaProp Player</p>
        </div>
        <Button variant="destructive" size="sm" onClick={() => router.push('/dashboard')}>Salir</Button>
      </header>

      {/* Game Info Bar */}
      <div className="flex justify-between items-center bg-black/30 backdrop-blur-sm p-2 rounded-lg mb-4">
        <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard')}>← Lobby</Button>
        <div className="flex items-center gap-2">
          <div className="bg-slate-700 px-3 py-1 rounded-md text-sm">M{state.teams[0].score + state.teams[1].score + 1} R{state.round}</div>
          <div className="bg-yellow-600 p-2 rounded-full"><span className="text-xs">💰</span></div>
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
      <div className="text-center bg-orange-500/80 text-white font-bold py-2 px-4 rounded-lg mb-4">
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
             <PlayerDisplay player={player} isTurn={state.currentTurn === index} onCardPlay={playCard}/>
          </div>
        ))}
        {/* Table Center */}
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-1/2 h-1/2 bg-green-950/50 rounded-full flex items-center justify-center gap-2 p-4">
                {state.cardsOnTable.map(({card, playerId}, i) => (
                    <CardDisplay key={i} card={card} isSmall={true} />
                ))}
            </div>
        </div>
      </div>
      
       {/* Action Buttons */}
       <footer className="bg-black/30 backdrop-blur-sm p-2 rounded-lg mt-4 flex justify-center gap-2">
            {state.actionButtons.type === 'general' && (
                 <>
                    <Button>Envido</Button>
                    <Button onClick={() => dispatch({ type: 'CANTA_TRUCO', payload: { playerId: user!.uid! } })}>Truco</Button>
                    <Button>Irse al Mazo</Button>
                </>
            )}
            {state.actionButtons.type === 'truco' && (
                <>
                    <Button onClick={() => dispatch({ type: 'RESPONDE_TRUCO', payload: { response: 'quiero' } })}>Quiero</Button>
                    <Button onClick={() => dispatch({ type: 'RESPONDE_TRUCO', payload: { response: 'no-quiero' } })}>No Quiero</Button>
                    <Button onClick={() => dispatch({ type: 'RESPONDE_TRUCO', payload: { response: 'retruco' } })}>Retruco</Button>
                </>
            )}
       </footer>
    </div>
  );
};

// --- Sub-components ---
const PlayerDisplay = ({ player, isTurn, onCardPlay }: { player: Player, isTurn: boolean, onCardPlay: (card: CardType, playerId: string) => void }) => {
    return (
        <div className={cn("bg-black/40 p-2 rounded-lg border-2", isTurn ? "border-yellow-400" : "border-transparent")}>
            <div className="flex items-center gap-2 mb-2">
                <div className={cn("w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm", player.team === 0 ? "bg-blue-500" : "bg-red-500")}>
                    {player.name.charAt(0)}
                </div>
                <p className="font-semibold text-sm">{player.name}</p>
                 <div className={cn("w-4 h-4 rounded-full text-xs flex items-center justify-center", player.position === 'A' || player.position === 'C' ? 'bg-blue-800' : 'bg-red-800')}>{player.position}</div>
            </div>
            {player.isHuman && <p className="text-xs text-yellow-300 mb-1">Envido: {player.envidoPoints} pts</p>}
            <div className="flex justify-center gap-1">
                {player.cards.map((card, i) => (
                    <CardDisplay 
                        key={i} 
                        card={card} 
                        isPlayable={player.isHuman && isTurn}
                        onPlay={() => onCardPlay(card, player.id)}
                    />
                ))}
            </div>
        </div>
    )
}

const CardDisplay = ({ card, isPlayable, onPlay, isSmall = false }: { card: CardType, isPlayable?: boolean, onPlay?: () => void, isSmall?: boolean }) => {
  const cardContent = (
    <>
      <span className="absolute top-1 left-1 text-sm">{card.value}</span>
      <div className="absolute inset-0 flex items-center justify-center text-2xl">
        {card.suit === 'oro' && '💰'}
        {card.suit === 'copa' && '🍷'}
        {card.suit === 'espada' && '⚔️'}
        {card.suit === 'basto' && '🌲'}
      </div>
      <span className="absolute bottom-1 right-1 text-sm transform rotate-180">{card.value}</span>
    </>
  );

  if (card.played) {
    return (
      <div className={cn("bg-slate-700 rounded-md relative text-slate-500", isSmall ? "w-8 h-12" : "w-12 h-20")}>
        {cardContent}
      </div>
    );
  }

  return (
    <button 
      onClick={onPlay} 
      disabled={!isPlayable}
      className={cn(
        "bg-white rounded-md relative text-black shadow-md",
        isSmall ? "w-8 h-12" : "w-12 h-20",
        isPlayable && "cursor-pointer hover:bg-yellow-200 hover:-translate-y-2 transition-transform"
      )}
    >
      {cardContent}
    </button>
  );
};


export default TrucoApp;

    