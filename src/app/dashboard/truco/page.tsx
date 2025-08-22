
"use client";

import React, { useState, useEffect, useCallback, useMemo, useReducer } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

// --- TYPES AND INITIAL STATE ---
type Player = {
  id: number;
  name: string;
  isBot: boolean;
  team: 'A' | 'B';
  cards: any[];
  playedCards: any[];
  envidoPoints: number;
};

type GameState = {
  players: Player[];
  teams: {
    A: { points: number; name: string };
    B: { points: number; name: string };
  };
  currentTurn: number;
  hand: number;
  round: number;
  firstPlayerOfRound: number;
  handDealer: number;
  gameMessage: string;
  handWinner: 'A' | 'B' | null;
  gameFinished: boolean;
  isShuffling: boolean;
  // More specific state fields
  currentRoundCards: any[];
  completedRounds: any[];
  envidoState: { active: boolean; points: number; waitingFor: 'A' | 'B' | null, canCant: boolean };
  trucoState: { level: number; points: number; accepted: boolean; turnToRespond: 'A' | 'B' | null, lastCaller: 'A' | 'B' | null };
};

type Action =
  | { type: 'START_NEW_HAND'; payload: Partial<GameState> }
  | { type: 'START_NEW_GAME' }
  | { type: 'PLAY_CARD'; payload: { card: any; playerId: number } }
  | { type: 'ADVANCE_TURN' }
  | { type: 'EVALUATE_ROUND'; payload: { winnerId: number; isTie: boolean; roundCards: any[] } }
  | { type: 'EVALUATE_HAND'; payload: { winnerTeam: 'A' | 'B'; message: string } }
  | { type: 'START_SHUFFLE' }
  | { type: 'SET_GAME_MESSAGE'; payload: string }
  | { type: 'CANTE_ENVIDO'; payload: { callingTeam: 'A' | 'B' } }
  | { type: 'ACCEPT_ENVIDO'; payload: { winnerTeam: 'A' | 'B', points: number, message: string } }
  | { type: 'REJECT_ENVIDO'; payload: { winnerTeam: 'A' | 'B', message: string } }
  | { type: 'CANTE_TRUCO'; payload: { callingTeam: 'A' | 'B', level: number, points: number } }
  | { type: 'ACCEPT_TRUCO' }
  | { type: 'REJECT_TRUCO'; payload: { winnerTeam: 'A' | 'B' } }
  | { type: 'SHOW_GAME_OVER' };

const suits: any = { oro: { symbol: '🪙' }, copa: { symbol: '🏆' }, espada: { symbol: '⚔️' }, basto: { symbol: '🍀' } };
const cardNames: any = { 1: 'AS', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 10: 'SOTA', 11: 'CAB', 12: 'REY' };

const getTrucoCardValue = (card: any) => {
    const { value, suit } = card;
    if (value === 1 && suit === 'espada') return 14; if (value === 1 && suit === 'basto') return 13;
    if (value === 7 && suit === 'espada') return 12; if (value === 7 && suit === 'oro') return 11;
    if (value === 3) return 10; if (value === 2) return 9; if (value === 1) return 8;
    if (value === 12) return 7; if (value === 11) return 6; if (value === 10) return 5;
    if (value === 7) return 4; if (value === 6) return 3; if (value === 5) return 2;
    if (value === 4) return 1; return 0;
};

const calculateEnvido = (cards: any[]) => {
    const sameSuitPairs: any = {};
    cards.forEach(card => {
      if (!sameSuitPairs[card.suit]) sameSuitPairs[card.suit] = [];
      sameSuitPairs[card.suit].push(card.value > 7 ? 0 : card.value);
    });
    let maxEnvido = 0;
    Object.values(sameSuitPairs).forEach((suitCards: any) => {
      if (suitCards.length >= 2) {
        const sortedCards = suitCards.sort((a: number, b: number) => b - a);
        const envidoValue = 20 + sortedCards[0] + sortedCards[1];
        maxEnvido = Math.max(maxEnvido, envidoValue);
      } else if (suitCards.length === 1) { maxEnvido = Math.max(maxEnvido, suitCards[0]); }
    });
    return maxEnvido;
};
  
const generateDeck = () => {
    const deck = [];
    const suitKeys = Object.keys(suits);
    const values = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
    for (let suit of suitKeys) {
        for (let value of values) {
            deck.push({ id: `${value}-${suit}`, value, suit, name: cardNames[value] });
        }
    }
    return deck.sort(() => Math.random() - 0.5);
};

const getNextPlayerId = (currentPlayerId: number) => (currentPlayerId === 4 ? 1 : currentPlayerId + 1);

// --- REDUCER ---
const gameReducer = (state: GameState, action: Action): GameState => {
  switch (action.type) {
    case 'START_NEW_GAME':
        const initialHandState = prepareNewHand(4, true);
        return {
            ...initialHandState,
            teams: { A: { points: 0, name: 'Nosotros' }, B: { points: 0, name: 'Ellos' } },
        };

    case 'START_NEW_HAND':
      return { ...state, ...action.payload };

    case 'PLAY_CARD':
      const { card, playerId } = action.payload;
      return {
        ...state,
        players: state.players.map(p => p.id === playerId ? { ...p, cards: p.cards.filter(c => c.id !== card.id) } : p),
        currentRoundCards: [...state.currentRoundCards, { ...card, playerId }],
      };
    
    case 'ADVANCE_TURN':
      const nextPlayerId = getNextPlayerId(state.currentTurn);
      const nextPlayer = state.players.find(p => p.id === nextPlayerId);
      return {
        ...state,
        currentTurn: nextPlayerId,
        gameMessage: `Turno de ${nextPlayer?.name || 'Indefinido'}`,
      };

    case 'EVALUATE_ROUND':
        const { winnerId, isTie, roundCards } = action.payload;
        const winnerPlayer = state.players.find(p => p.id === winnerId);
        const gameMessage = isTie ? '🤝 Ronda empatada' : `🏆 ${winnerPlayer?.name || ''} ganó la ronda`;
        const nextTurn = isTie ? state.firstPlayerOfRound : winnerId;
        return {
            ...state,
            completedRounds: [...state.completedRounds, { cards: roundCards, winner: winnerId, isTie, roundNumber: state.round }],
            currentTurn: nextTurn,
            round: state.round + 1,
            firstPlayerOfRound: nextTurn,
            gameMessage: gameMessage,
        };

    case 'EVALUATE_HAND':
        const { winnerTeam, message } = action.payload;
        const pointsToAdd = state.trucoState.points;
        const newPoints = state.teams[winnerTeam].points + pointsToAdd;
        const gameFinished = newPoints >= 30;
        return {
            ...state,
            teams: { ...state.teams, [winnerTeam]: { ...state.teams[winnerTeam], points: newPoints } },
            handWinner: winnerTeam,
            gameMessage: `${message}! (+${pointsToAdd} puntos)`,
            gameFinished: gameFinished,
        };
    
    case 'SHOW_GAME_OVER':
        const winningTeamName = state.teams.A.points >= 30 ? 'Nosotros' : 'Ellos';
        return {
            ...state,
            gameFinished: true,
            gameMessage: `🎉 ¡Juego terminado! Ganó el equipo ${winningTeamName}`
        }

    case 'START_SHUFFLE':
        return { ...state, isShuffling: true, gameMessage: '🃏 Mezclando cartas...' };

    case 'SET_GAME_MESSAGE':
        return { ...state, gameMessage: action.payload };

    case 'CANTE_ENVIDO':
      return {
          ...state,
          envidoState: { ...state.envidoState, active: true, points: 2, waitingFor: action.payload.callingTeam === 'A' ? 'B' : 'A', canCant: false },
          gameMessage: 'Envido cantado - Esperando respuesta'
      };

    case 'ACCEPT_ENVIDO':
        const { winnerTeam: envidoWinner, points: envidoPoints, message: envidoMessage } = action.payload;
        return {
            ...state,
            teams: { ...state.teams, [envidoWinner]: { ...state.teams[envidoWinner], points: state.teams[envidoWinner].points + envidoPoints } },
            envidoState: { ...state.envidoState, active: false, waitingFor: null },
            gameMessage: envidoMessage
        };

    case 'REJECT_ENVIDO':
        const { winnerTeam: envidoRejectWinner, message: envidoRejectMessage } = action.payload;
        return {
            ...state,
            teams: { ...state.teams, [envidoRejectWinner]: { ...state.teams[envidoRejectWinner], points: state.teams[envidoRejectWinner].points + 1 } },
            envidoState: { ...state.envidoState, active: false, waitingFor: null },
            gameMessage: envidoRejectMessage,
        };

    case 'CANTE_TRUCO':
      const { callingTeam, level, points } = action.payload;
      return {
          ...state,
          trucoState: { ...state.trucoState, level, points, accepted: false, lastCaller: callingTeam, turnToRespond: callingTeam === 'A' ? 'B' : 'A' },
          gameMessage: 'Truco cantado - Esperando respuesta'
      };

    case 'ACCEPT_TRUCO':
        return {
            ...state,
            trucoState: { ...state.trucoState, accepted: true, turnToRespond: null },
            gameMessage: '¡Truco querido!'
        };
    
    case 'REJECT_TRUCO':
      const { winnerTeam: trucoRejectWinner } = action.payload;
      const pointsToWin = state.trucoState.points - 1;
      return {
          ...state,
          teams: { ...state.teams, [trucoRejectWinner]: { ...state.teams[trucoRejectWinner], points: state.teams[trucoRejectWinner].points + pointsToWin } },
          handWinner: trucoRejectWinner, // La mano termina
          gameMessage: `Truco no querido. +${pointsToWin} para ${trucoRejectWinner === 'A' ? 'Nosotros' : 'Ellos'}`,
      };

    default:
      return state;
  }
};

const prepareNewHand = (currentDealer: number, isFirstHand = false) => {
    const deck = generateDeck();
    const nextDealer = isFirstHand ? 4 : getNextPlayerId(currentDealer);
    const nextFirstToPlay = getNextPlayerId(nextDealer);
    
    const players = [
        { id: 1, name: 'Tú', isBot: false, team: 'A' },
        { id: 2, name: 'Ana', isBot: true, team: 'B' },
        { id: 3, name: 'Carlos', isBot: true, team: 'A' },
        { id: 4, name: 'María', isBot: true, team: 'B' }
    ].map(p => {
        const playerCards = deck.splice(0,3);
        return { ...p, cards: playerCards, playedCards: [], envidoPoints: calculateEnvido(playerCards) };
    });

    const firstPlayer = players.find(p => p.id === nextFirstToPlay);
    
    return {
      players,
      hand: isFirstHand ? 1 : 0, // Placeholder, will be updated
      round: 1,
      currentTurn: nextFirstToPlay,
      firstPlayerOfRound: nextFirstToPlay,
      handDealer: nextDealer,
      gameMessage: `Turno de ${firstPlayer?.name || 'Indefinido'}`,
      isShuffling: false,
      gameFinished: false,
      handWinner: null,
      currentRoundCards: [],
      completedRounds: [],
      envidoState: { active: false, points: 0, waitingFor: null, canCant: true },
      trucoState: { level: 0, points: 1, accepted: false, turnToRespond: null, lastCaller: null },
    };
};

const initialState: GameState = {
    ...prepareNewHand(4, true),
    hand: 1,
    teams: { A: { points: 0, name: 'Nosotros' }, B: { points: 0, name: 'Ellos' } },
};


// --- MAIN COMPONENT ---
const TrucoApp = () => {
  const { user, loading } = useAuth();
  const [gameState, setGameState] = useState('lobby');
  
  if (loading) {
    return <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center text-white">Cargando...</div>;
  }
  if (!user) {
     return <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center text-white">Usuario no encontrado.</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900">
      <Header user={user} />
      {gameState === 'lobby' ? (
        <GameLobby onStartGame={() => setGameState('game')} />
      ) : (
        <TrucoGame onBackToLobby={() => setGameState('lobby')} user={user} />
      )}
    </div>
  );
};

const Header = ({ user }: { user: any }) => {
    const { logout } = useAuth();
    const router = useRouter();

    const handleLogout = async () => { await logout(); router.push('/login'); }

    return (
      <div className="bg-black/30 backdrop-blur-md border-b border-yellow-400/30 p-2 md:p-4">
        <div className="flex justify-between items-center">
          <h1 className="text-sm md:text-lg font-bold text-white">Juego Truco</h1>
          <div className="flex items-center gap-2">
            <div className="text-right hidden md:block">
              <div className="text-white font-medium text-sm">{user.displayName || user.email}</div>
            </div>
            <button onClick={handleLogout} className="bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-400/30 px-2 py-1 rounded-lg transition-all text-xs">Salir</button>
          </div>
        </div>
      </div>
    );
};

const GameLobby = ({ onStartGame }: { onStartGame: () => void }) => (
  <div className="p-4 md:p-6 max-w-4xl mx-auto text-center">
    <h2 className="text-3xl md:text-4xl font-bold text-white mb-2 md:mb-4">Juego Truco</h2>
    <p className="text-yellow-300 text-base md:text-lg mb-8">Juego tradicional argentino para 4 jugadores</p>
    <button onClick={onStartGame} className="bg-black/30 backdrop-blur-md rounded-2xl p-6 border border-yellow-400/30 hover:border-yellow-400/60 transition-all duration-300 group cursor-pointer">
        <h3 className="text-xl font-bold text-white mb-2">Crear Nueva Sala</h3>
        <p className="text-slate-300 text-sm mb-4">Invita amigos y configura tu partida</p>
    </button>
  </div>
);

const TrucoGame = ({ onBackToLobby, user }: { onBackToLobby: () => void, user: any }) => {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [chatMessages, setChatMessages] = useState([{ player: 'Sistema', message: '¡Bienvenidos al juego!' }]);

  // --- BOT LOGIC ---
  useEffect(() => {
    const currentPlayer = state.players.find(p => p.id === state.currentTurn);
    if (currentPlayer?.isBot && !state.gameFinished && !state.isShuffling && !state.envidoState.active && !state.trucoState.turnToRespond) {
      const timeoutId = setTimeout(() => {
        // Simple bot logic: play first card
        const cardToPlay = currentPlayer.cards[0];
        if (cardToPlay) {
          dispatch({ type: 'PLAY_CARD', payload: { card: cardToPlay, playerId: currentPlayer.id } });
        }
      }, 1500 + Math.random() * 1500);
      return () => clearTimeout(timeoutId);
    }
  }, [state.currentTurn, state.gameFinished, state.isShuffling, state.players, state.envidoState.active, state.trucoState.turnToRespond]);
  
  // --- ROUND/HAND EVALUATION LOGIC ---
  useEffect(() => {
    if (state.currentRoundCards.length === 4) {
      // Evaluate Round
      let roundCards = state.currentRoundCards;
      const maxValue = Math.max(...roundCards.map(card => getTrucoCardValue(card)));
      const winningCards = roundCards.filter(card => getTrucoCardValue(card) === maxValue);
      let winnerId;
      let isTie = false;

      if (winningCards.length === 1) {
        winnerId = winningCards[0].playerId;
      } else {
        isTie = true;
        winnerId = state.firstPlayerOfRound;
      }
      
      dispatch({ type: 'EVALUATE_ROUND', payload: { winnerId, isTie, roundCards } });
    }
  }, [state.currentRoundCards, state.firstPlayerOfRound, state.players]);

  useEffect(() => {
    const checkHandEnd = () => {
        if(state.handWinner) return; // Hand already decided
        const roundWinners = state.completedRounds.map(r => state.players.find(p => p.id === r.winner)?.team);
        const teamAWins = roundWinners.filter(t => t === 'A').length;
        const teamBWins = roundWinners.filter(t => t === 'B').length;
        let handWinnerTeam: 'A' | 'B' | null = null;

        if (teamAWins >= 2) handWinnerTeam = 'A';
        else if (teamBWins >= 2) handWinnerTeam = 'B';
        else if (state.round > 3) {
             const firstRoundWinnerTeam = state.players.find(p => p.id === state.completedRounds[0].winner)?.team;
             if(firstRoundWinnerTeam) handWinnerTeam = firstRoundWinnerTeam;
        }

        if (handWinnerTeam) {
            dispatch({ type: 'EVALUATE_HAND', payload: { winnerTeam: handWinnerTeam, message: `Mano ganada por ${handWinnerTeam === 'A' ? 'Nosotros' : 'Ellos'}` } });
        } else if (state.round > 1 && !state.handWinner) {
             const nextPlayer = state.players.find(p => p.id === state.currentTurn);
             dispatch({type: 'SET_GAME_MESSAGE', payload: `Turno de ${nextPlayer?.name}`});
        }
    };
    
    if (state.completedRounds.length > 0) {
      checkHandEnd();
    }
  }, [state.completedRounds, state.players, state.round]);

  // --- GAME FLOW LOGIC ---
  useEffect(() => {
    if (state.currentRoundCards.length === 4 || state.handWinner) {
      const timeoutId = setTimeout(() => {
        if (state.handWinner) {
          if (state.gameFinished) {
            dispatch({ type: 'SHOW_GAME_OVER' });
          } else {
            // Start new hand
            dispatch({ type: 'START_SHUFFLE' });
            setTimeout(() => {
              const newHandState = prepareNewHand(state.handDealer);
              dispatch({
                type: 'START_NEW_HAND',
                payload: { ...newHandState, hand: state.hand + 1 },
              });
            }, 3000);
          }
        } else {
          // Proceed to next turn within the hand
          dispatch({ type: 'ADVANCE_TURN' });
        }
      }, 3000);
      return () => clearTimeout(timeoutId);
    }
  }, [state.currentRoundCards, state.handWinner, state.gameFinished, state.hand, state.handDealer]);


  // --- PLAYER ACTIONS ---
  const handlePlayCard = (cardId: string) => {
    const player = state.players.find(p => p.id === state.currentTurn);
    if (!player || player.isBot || state.isShuffling) return;
    const card = player.cards.find(c => c.id === cardId);
    if(card) {
      dispatch({ type: 'PLAY_CARD', payload: { card, playerId: player.id } });
    }
  };

  const handleCanteTruco = () => {
      const player = state.players.find(p=>p.id === state.currentTurn);
      if(!player) return;
      dispatch({ type: 'CANTE_TRUCO', payload: {callingTeam: player.team, level: 1, points: 2 } });
  }

  const handleTrucoResponse = (response: 'quiero' | 'no-quiero') => {
      if(response === 'quiero'){
          dispatch({type: 'ACCEPT_TRUCO'});
      } else {
          if(state.trucoState.lastCaller){
             dispatch({type: 'REJECT_TRUCO', payload: { winnerTeam: state.trucoState.lastCaller }});
          }
      }
  }

  // --- RENDER ---
  const getPlayerByPosition = (position: string) => {
    const mapping = { bottom: 1, left: 2, top: 3, right: 4 };
    return state.players.find(p => p.id === mapping[position]);
  };

  const CardComponent = ({ card, isPlayable, onClick }: { card: any, isPlayable: boolean, onClick?: () => void }) => (
      <div onClick={onClick} className={`w-16 h-22 md:w-20 md:h-28 rounded-lg border-2 bg-white p-1 text-gray-800 transition-all ${isPlayable ? 'cursor-pointer hover:scale-105' : ''}`}>
          <div>{card.name}</div>
          <div className="text-center">{suits[card.suit]?.symbol}</div>
      </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex flex-col">
       <div className="bg-black/30 p-3 flex justify-between items-center text-white">
          <button onClick={onBackToLobby}>← Lobby</button>
          <span>M{state.hand} R{state.round > 3 ? 3 : state.round}</span>
          <div>
              <span>Nosotros: {state.teams.A.points}</span> | <span>Ellos: {state.teams.B.points}</span>
          </div>
       </div>
       <div className="p-3 text-center text-white bg-yellow-600">{state.gameMessage}</div>

       <div className="flex-1 p-3 space-y-3 overflow-y-auto">
          {/* Top Player */}
          {getPlayerByPosition('top') && <PlayerSection player={getPlayerByPosition('top')!} isCurrentTurn={state.currentTurn === 3}/>}
          
          <div className="grid grid-cols-2 gap-3">
             {getPlayerByPosition('left') && <PlayerSection player={getPlayerByPosition('left')!} isCurrentTurn={state.currentTurn === 2}/>}
             {getPlayerByPosition('right') && <PlayerSection player={getPlayerByPosition('right')!} isCurrentTurn={state.currentTurn === 4}/>}
          </div>

          <div className="bg-black/30 rounded-xl p-4 border border-yellow-400/30 text-center text-white">
              Mesa
              <div className="flex justify-center gap-3 min-h-[100px] items-center">
                  {state.currentRoundCards.map((card, i) => <CardComponent key={i} card={card} isPlayable={false} />)}
              </div>
          </div>
        
          <div className="flex justify-center gap-2">
            {state.trucoState.turnToRespond === 'A' && (
                <>
                    <button onClick={() => handleTrucoResponse('quiero')} className='bg-green-500 p-2 rounded text-white'>Quiero</button>
                    <button onClick={() => handleTrucoResponse('no-quiero')} className='bg-red-500 p-2 rounded text-white'>No Quiero</button>
                </>
            )}
            {state.currentTurn === 1 && state.trucoState.level === 0 && (
                <button onClick={handleCanteTruco} className='bg-blue-500 p-2 rounded text-white'>Truco</button>
            )}
          </div>
          
          {/* Bottom Player (Human) */}
          {getPlayerByPosition('bottom') && <PlayerSection player={getPlayerByPosition('bottom')!} isCurrentTurn={state.currentTurn === 1} onCardClick={handlePlayCard} />}
       </div>
    </div>
  );
};

const PlayerSection = ({ player, isCurrentTurn, onCardClick }: { player: Player, isCurrentTurn: boolean, onCardClick?: (cardId: string) => void }) => (
    <div className={`bg-black/30 rounded-xl p-3 border ${isCurrentTurn ? 'border-yellow-400' : 'border-transparent'}`}>
        <p className="text-white">{player.name}</p>
        <div className="flex gap-2">
            {player.cards.map((card, i) => (
                <div key={i}>
                    {player.isBot ? (
                         <div className="w-16 h-22 md:w-20 md:h-28 rounded-lg bg-red-800 border-2 border-red-500" />
                    ) : (
                        <div onClick={() => onCardClick?.(card.id)} className={`w-16 h-22 md:w-20 md:h-28 rounded-lg border-2 bg-white p-1 text-gray-800 transition-all ${isCurrentTurn ? 'cursor-pointer hover:scale-105' : ''}`}>
                            <div>{card.name}</div>
                            <div className="text-center">{suits[card.suit]?.symbol}</div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    </div>
);


export default TrucoApp;

    