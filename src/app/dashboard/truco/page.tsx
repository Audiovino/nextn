
"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';

// This is a dictionary for card ranks. It is incomplete and should be completed.
const cardRanks: Record<string, number> = {
    '1espada': 14, '1basto': 13, '7espada': 12, '7oro': 11,
    '3espada': 10, '3basto': 10, '3oro': 10, '3copa': 10,
    '2espada': 9, '2basto': 9, '2oro': 9, '2copa': 9,
    '1oro': 8, '1copa': 8,
    '12espada': 7, '12basto': 7, '12oro': 7, '12copa': 7,
    '11espada': 6, '11basto': 6, '11oro': 6, '11copa': 6,
    '10espada': 5, '10basto': 5, '10oro': 5, '10copa': 5,
    '7basto': 4, '7copa': 4,
    '6espada': 3, '6basto': 3, '6oro': 3, '6copa': 3,
    '5espada': 2, '5basto': 2, '5oro': 2, '5copa': 2,
    '4espada': 1, '4basto': 1, '4oro': 1, '4copa': 1,
};


const TrucoApp = () => {
  const [user, setUser] = useState<{name: string} | null>(null);
  const [gameState, setGameState] = useState('lobby'); // 'lobby' | 'game'
  const [isLoading, setIsLoading] = useState(true);
  
  // Simular verificación de sesión existente
  useEffect(() => {
    const checkExistingSession = () => {
      const existingUser = localStorage.getItem('encaprop_user');
      if (existingUser) {
        setUser(JSON.parse(existingUser));
      }
      setIsLoading(false);
    };
    
    setTimeout(checkExistingSession, 500);
  }, []);

  const handleGoogleLogin = () => {
    const userData = {
      name: "Usuario Demo",
      email: "demo@encaprop.com",
      avatar: "👤"
    };
    setUser(userData);
    localStorage.setItem('encaprop_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setGameState('lobby');
    localStorage.removeItem('encaprop_user');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="text-white text-xl">Verificando sesión...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLogin={handleGoogleLogin} />;
  }

  return (
    <div className="h-screen bg-slate-900 text-white">
      <Header user={user} onLogout={handleLogout} />
      {gameState === 'lobby' ? (
        <GameLobby onStartGame={() => setGameState('game')} />
      ) : (
        <TrucoGame />
      )}
    </div>
  );
};

const LoginScreen = ({ onLogin }: { onLogin: () => void }) => (
  <div className="h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 px-4">
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8 w-full max-w-md border border-white/20">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">EncaProp</h1>
        <p className="text-slate-300">Iniciar Sesión</p>
        <p className="text-sm text-slate-400 mt-2">Accedé a tu cuenta para continuar.</p>
      </div>
      
      <div className="space-y-4 mb-6">
        <input 
          type="email" 
          placeholder="tu@email.com"
          className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-slate-400"
        />
        <input 
          type="password" 
          placeholder="Contraseña"
          className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-slate-400"
        />
      </div>
      
      <button 
        onClick={onLogin}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg mb-4 transition-colors"
      >
        Ingresar
      </button>
      
      <button 
        onClick={onLogin}
        className="w-full bg-white/10 hover:bg-white/20 text-white py-3 rounded-lg flex items-center justify-center gap-2 border border-white/20 transition-colors"
      >
        <span>G</span> Continuar con Google
      </button>
      
      <p className="text-center text-sm text-slate-400 mt-4">
        ¿No tenés una cuenta? <span className="text-blue-400 cursor-pointer">Crear cuenta</span>
      </p>
    </div>
  </div>
);

const Header = ({ user, onLogout }: { user: { name: string }, onLogout: () => void }) => (
  <div className="bg-slate-800 p-4 flex justify-between items-center border-b border-slate-700">
    <div className="flex items-center gap-3">
      <h1 className="text-xl font-bold">EncaProp</h1>
      <span className="bg-blue-600 px-2 py-1 rounded text-xs">EncaTruco</span>
    </div>
    <div className="flex items-center gap-3">
      <span className="text-sm">{user.name}</span>
      <button 
        onClick={onLogout}
        className="text-xs bg-red-600 hover:bg-red-700 px-2 py-1 rounded transition-colors"
      >
        Salir
      </button>
    </div>
  </div>
);

const GameLobby = ({ onStartGame }: { onStartGame: () => void }) => (
  <div className="p-4 space-y-6">
    <div className="bg-green-800 rounded-xl p-6 text-center">
      <h2 className="text-2xl font-bold mb-4">Sala de Truco</h2>
      <p className="text-green-100 mb-6">¡Bienvenido! Ya estás conectado.</p>
      
      <div className="space-y-4">
        <button 
          onClick={onStartGame}
          className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 px-6 rounded-lg transition-colors"
        >
          🎯 Crear Sala de Juego
        </button>
        
        <button 
          onClick={onStartGame}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
        >
          🔍 Unirse a Sala
        </button>
        
        <button 
          onClick={onStartGame}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
        >
          🤖 Demo 2vs2 con Bots
        </button>
      </div>
      
      <p className="text-xs text-green-200 mt-4">
        Modalidad: 2 contra 2 por equipos
      </p>
    </div>
  </div>
);

const TrucoGame = () => {
  const [gameData, setGameData] = useState(() => {
    const initialState = {
      teams: [
        { id: 1, name: 'Nosotros', players: [1, 3], points: 0, tricksWon: 0, color: 'blue' },
        { id: 2, name: 'Ellos', players: [2, 4], points: 0, tricksWon: 0, color: 'red' }
      ],
      players: [
        { id: 1, name: 'Tú', position: 'bottom', cards: [], originalCards: [], isBot: false, teamId: 1, envidoPoints: 0, hasPlayedCard: false },
        { id: 2, name: 'Ana', position: 'top', cards: [], originalCards: [], isBot: true, teamId: 2, envidoPoints: 0, hasPlayedCard: false },
        { id: 3, name: 'Pedro', position: 'right', cards: [], originalCards: [], isBot: true, teamId: 1, envidoPoints: 0, hasPlayedCard: false },
        { id: 4, name: 'Luis', position: 'left', cards: [], originalCards: [], isBot: true, teamId: 2, envidoPoints: 0, hasPlayedCard: false }
      ],
      currentTurn: 1,
      handDealer: 4, // Quien reparte la mano
      trickNumber: 1,
      trickWinner: null as number | null,
      playedCards: [] as any[], // Cartas de la baza actual
      handHistory: [] as any[], // Historial de bazas de la mano
      gameMessage: 'Tu turno - Selecciona una carta',
      chatMessages: [
        { id: 1, player: 'Sistema', message: '¡Juego iniciado! 2vs2', time: '14:30' },
        { id: 2, player: 'Pedro', message: '¡Vamos equipo!', time: '14:31' }
      ],
      showChat: false,
      envidoState: {
        active: false,
        caller: null as number | null,
        accepted: false,
        points: 2,
        responses: [] as any[],
        finished: false
      },
      trucoState: {
        active: false,
        caller: null as number | null,
        responder: null as number | null,
        level: 0,
        points: 1,
        accepted: false,
        finished: false
      },
      phase: 'playing' // 'envido' | 'truco' | 'playing'
    };
    return initialState;
  });

  const suits = {
    oro: { symbol: '🪙', color: '#D4AF37', name: 'oro' },
    copa: { symbol: '🏆', color: '#DC2626', name: 'copa' },
    espada: { symbol: '⚔️', color: '#1F2937', name: 'espada' },
    basto: { symbol: '🍀', color: '#059669', name: 'basto' }
  };

  const cardNames: {[key: number]: string} = {
    1: 'AS', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7',
    10: 'SOTA', 11: 'CAB', 12: 'REY'
  };

  const generateDeck = () => {
    const deck: any[] = [];
    const suitKeys = Object.keys(suits);
    const values = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
    
    for (let suit of suitKeys) {
      for (let value of values) {
        deck.push({
          id: `${value}-${suit}`,
          value,
          suit,
          name: cardNames[value],
          display: `${cardNames[value]} ${suits[suit as keyof typeof suits].symbol}`,
          envidoValue: value <= 7 ? value : 0,
          played: false
        });
      }
    }
    return deck.sort(() => Math.random() - 0.5);
  };

  const calculateEnvido = (cards: any[]) => {
    const suitGroups: {[key: string]: number[]} = {};
    cards.forEach(card => {
      if (!suitGroups[card.suit]) suitGroups[card.suit] = [];
      suitGroups[card.suit].push(card.envidoValue);
    });

    let maxEnvido = 0;
    for (let suit in suitGroups) {
      const group = suitGroups[suit];
      if (group.length >= 2) {
        const sorted = group.sort((a, b) => b - a);
        maxEnvido = Math.max(maxEnvido, 20 + sorted[0] + sorted[1]);
      }
    }
    // If no pairs of suits, find the highest card
    if (maxEnvido === 0 && cards.length > 0) {
        maxEnvido = Math.max(...cards.map(c => c.envidoValue));
    }
    return maxEnvido;
  };

  const addChatMessage = (player: string, message: string) => {
     setGameData(prev => ({
      ...prev,
      chatMessages: [...prev.chatMessages, {
          id: Date.now(),
          player,
          message,
          time: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
      }]
    }));
  };

  const resolveEnvido = useCallback(() => {
    setGameData(prev => {
        let bestScore = -1;
        let winner: any = null;

        prev.players.forEach(p => {
            if (p.envidoPoints > bestScore) {
                bestScore = p.envidoPoints;
                winner = p;
            }
        });

        const winningTeam = winner ? prev.teams.find(t => t.id === winner.teamId) : null;
        
        if (winningTeam) {
            addChatMessage('Sistema', `${winningTeam.name} ganan el envido con ${bestScore} puntos.`);
            return {
                ...prev,
                teams: prev.teams.map(t => 
                    t.id === winningTeam.id 
                    ? { ...t, points: t.points + prev.envidoState.points } 
                    : t
                ),
                gameMessage: `¡Envido querido! ${winningTeam.name} ganan con ${bestScore}.`,
                envidoState: { ...prev.envidoState, finished: true },
                phase: 'playing'
            }
        }
        return {...prev, phase: 'playing' };
    });
  }, []);

  const evaluateTrick = useCallback(() => {
    setGameData(prev => {
        const winnerCard = prev.playedCards.reduce((p, c) => 
            (cardRanks[`${c.value}${c.suit}`] || 0) > (cardRanks[`${p.value}${p.suit}`] || 0) ? c : p
        );
        const winnerPlayer = prev.players.find(p => p.id === winnerCard.playerId);
        if (!winnerPlayer) return prev;
        
        const winnerTeam = prev.teams.find(team => team.id === winnerPlayer.teamId);
        if (!winnerTeam) return prev;

        const updatedTeams = prev.teams.map(t => 
            t.id === winnerTeam.id ? {...t, tricksWon: t.tricksWon + 1} : t
        );
        
        const newHandHistory = [...prev.handHistory, { trick: prev.trickNumber, playedCards: prev.playedCards, winner: winnerPlayer }];

        const team1Tricks = updatedTeams.find(t => t.id === 1)?.tricksWon ?? 0;
        const team2Tricks = updatedTeams.find(t => t.id === 2)?.tricksWon ?? 0;
        const isHandOver = team1Tricks >= 2 || team2Tricks >= 2 || prev.trickNumber >= 3;
        
        let newState = {
            ...prev,
            teams: updatedTeams,
            handHistory: newHandHistory,
            gameMessage: `🏆 ${winnerPlayer.name} (${winnerTeam.name}) ganó la baza ${prev.trickNumber}.`
        };

        if (isHandOver) {
            const handWinner = team1Tricks > team2Tricks ? prev.teams.find(t => t.id === 1) : prev.teams.find(t => t.id === 2);
            if (handWinner) {
                const pointsWon = prev.trucoState.accepted ? prev.trucoState.points : 1;
                addChatMessage("Sistema", `${handWinner.name} ganan la mano y ${pointsWon} punto/s.`);
                
                const finalTeams = updatedTeams.map(t => 
                    t.id === handWinner.id ? { ...t, points: t.points + pointsWon } : t
                );
                
                setTimeout(() => newHand(finalTeams), 3000); // Pause before new hand
                
                return {
                    ...newState,
                    teams: finalTeams,
                    gameMessage: `${handWinner.name} ganan la mano.`
                };
            }
        } else {
             // Hand is not over, continue to next trick after a delay
             setTimeout(() => {
                setGameData(current => ({
                    ...current,
                    playedCards: [],
                    trickWinner: winnerPlayer.id,
                    currentTurn: winnerPlayer.id,
                    trickNumber: current.trickNumber + 1,
                    gameMessage: `Turno de ${winnerPlayer.name}.`
                }));
            }, 3000);
        }
        return newState;
    });
  }, []);

  const simulateBotPlays = useCallback((turn: number, currentPlayers: any[], currentPlayedCards: any[]) => {
      let activeTurn = turn;
      let players = [...currentPlayers];
      let playedCards = [...currentPlayedCards];

      const playLoop = () => {
          if (playedCards.length >= 4) {
              evaluateTrick();
              return;
          }
          
          const currentPlayer = players.find(p => p.id === activeTurn);
          if (currentPlayer && currentPlayer.isBot) {
              const availableCards = currentPlayer.cards.filter(c => !c.played);
              if (availableCards.length > 0) {
                  const cardToPlay = availableCards.reduce((a, b) => (cardRanks[`${a.value}${a.suit}`] || 0) > (cardRanks[`${b.value}${b.suit}`] || 0) ? a : b);
                  
                  const newPlayedCards = [...playedCards, { ...cardToPlay, playerId: currentPlayer.id }];
                  const updatedPlayers = players.map(player => 
                      player.id === currentPlayer.id 
                      ? { ...player, hasPlayedCard: true, cards: player.cards.map(c => c.id === cardToPlay.id ? { ...c, played: true } : c) }
                      : player
                  );
                  
                  setGameData(prev => ({
                      ...prev,
                      players: updatedPlayers,
                      playedCards: newPlayedCards,
                      gameMessage: `${currentPlayer.name} jugó ${cardToPlay.display}`
                  }));
                  
                  activeTurn = (activeTurn % 4) + 1;
                  playedCards = newPlayedCards;
                  players = updatedPlayers;

                  if (playedCards.length < 4) {
                      setTimeout(playLoop, 1500); // Wait before next bot plays
                  } else {
                      evaluateTrick();
                  }
              }
          } else if (playedCards.length < 4) {
              // It's user's turn now
              setGameData(prev => ({ ...prev, currentTurn: activeTurn, gameMessage: 'Tu turno - Selecciona una carta' }));
          } else { // playedCards.length >= 4
               evaluateTrick();
          }
      };
      
      playLoop();
  }, [evaluateTrick]);
  
  const newHand = useCallback((currentTeams?: any) => {
    setGameData(prev => {
        const deck = generateDeck();
        const nextDealer = (prev.handDealer % 4) + 1;
        const firstToPlay = (nextDealer % 4) + 1;

        const updatedPlayers = prev.players.map((player, index) => {
            const playerCards = deck.slice(index * 3, (index + 1) * 3);
            return {
                ...player,
                cards: playerCards,
                originalCards: [...playerCards],
                envidoPoints: calculateEnvido(playerCards),
                hasPlayedCard: false,
            };
        });
        
        const newState = {
            ...prev,
            players: updatedPlayers,
            teams: (currentTeams || prev.teams).map(t => ({...t, tricksWon: 0})),
            trickNumber: 1,
            trickWinner: null,
            handHistory: [],
            playedCards: [],
            envidoState: { active: false, caller: null, accepted: false, points: 2, responses: [], finished: false },
            trucoState: { active: false, caller: null, responder: null, level: 0, points: 1, accepted: false, finished: false },
            phase: 'playing',
            handDealer: nextDealer,
            currentTurn: firstToPlay, 
            gameMessage: `Nueva mano. Reparte ${updatedPlayers.find(p=>p.id === nextDealer)?.name}. Empieza ${updatedPlayers.find(p=>p.id === firstToPlay)?.name}.`
        };

        const startingPlayer = newState.players.find(p => p.id === newState.currentTurn);
        if (startingPlayer && startingPlayer.isBot) {
            setTimeout(() => simulateBotPlays(newState.currentTurn, newState.players, newState.playedCards), 1500);
        }

        return newState;
    });
  }, [simulateBotPlays]);

  useEffect(() => {
    newHand();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  useEffect(() => {
      if (gameData.playedCards.length === 4) {
        evaluateTrick();
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameData.playedCards]);

  const cantarEnvido = () => {
    const player = gameData.players.find(p => p.id === 1);
    if (!player || player.hasPlayedCard || gameData.trickNumber > 1 || gameData.envidoState.active) return;
    
    setGameData(prev => ({
      ...prev,
      envidoState: {
        active: true,
        caller: 1,
        accepted: false,
        points: 2,
        responses: [],
        finished: false
      },
      phase: 'envido',
      gameMessage: 'Envido cantado - Esperando respuestas...'
    }));

    setTimeout(() => {
        setGameData(prev => ({
            ...prev,
            envidoState: { ...prev.envidoState, accepted: true },
        }));
        setTimeout(resolveEnvido, 500);
    }, 2000);
  };

  const cantarRealEnvido = () => {
    if (!gameData.envidoState.active || gameData.trickNumber > 1) return;
    
    setGameData(prev => ({
      ...prev,
      envidoState: {
        ...prev.envidoState,
        points: prev.envidoState.points + 3
      },
      gameMessage: 'Real Envido! - Esperando respuestas...'
    }));
  };

  const cantarFaltaEnvido = () => {
    if (!gameData.envidoState.active || gameData.trickNumber > 1) return;
    
    const opponentTeam = gameData.teams.find(t => t.id !== 1);
    const pointsToWin = 30 - (opponentTeam?.points ?? 0);

    setGameData(prev => ({
      ...prev,
      envidoState: {
        ...prev.envidoState,
        points: pointsToWin
      },
      gameMessage: 'Falta Envido! - Esperando respuestas...'
    }));
  };

  const cantarTruco = (level: number) => {
    const levels: any = { 1: 'Truco', 2: 'Retruco', 3: 'Vale Cuatro' };
    const points: any = { 1: 2, 2: 3, 3: 4 };

    const currentPlayer = gameData.players.find(p => p.id === gameData.currentTurn);
    if (!currentPlayer || gameData.trucoState.level >= level || (gameData.trucoState.responder && gameData.trucoState.responder !== currentPlayer.teamId)) return;

    const opponentTeamId = currentPlayer.teamId === 1 ? 2 : 1;

    setGameData(prev => ({
      ...prev,
      trucoState: {
        ...prev.trucoState,
        active: true,
        caller: currentPlayer.teamId,
        responder: opponentTeamId,
        level: level,
        points: points[level],
        accepted: false
      },
      phase: 'truco',
      gameMessage: `${levels[level]} cantado - Esperando respuestas...`
    }));

    setTimeout(() => {
        setGameData(prev => ({
          ...prev,
          trucoState: { ...prev.trucoState, accepted: true },
          phase: 'playing',
          gameMessage: '¡Quiero! Se juega por ' + points[level] + ' puntos'
        }));
    }, 2000);
  };

  const handleNoQuiero = () => {
    if (gameData.trucoState.active && !gameData.trucoState.finished) {
        const pointsAwarded = gameData.trucoState.level > 1 ? gameData.trucoState.points - 1 : 1;
        const winnerTeamId = gameData.trucoState.caller;
        const winnerTeam = gameData.teams.find(t => t.id === winnerTeamId);

        addChatMessage('Sistema', `${winnerTeam?.name} ganan ${pointsAwarded} punto/s.`);
        const finalTeams = gameData.teams.map(t => t.id === winnerTeamId ? { ...t, points: t.points + pointsAwarded } : t);
        setGameData(prev => ({
            ...prev,
            teams: finalTeams,
            trucoState: { ...prev.trucoState, finished: true },
            gameMessage: `No quisieron. ${winnerTeam?.name} ganan ${pointsAwarded} punto/s.`
        }));
        setTimeout(() => newHand(finalTeams), 2000);
    } else if (gameData.envidoState.active && !gameData.envidoState.finished) {
        const winnerTeamId = gameData.envidoState.caller;
        const winnerTeam = gameData.teams.find(t => t.id === winnerTeamId);
        addChatMessage('Sistema', `${winnerTeam?.name} gana 1 punto.`);
        setGameData(prev => ({
            ...prev,
            teams: prev.teams.map(t => t.id === winnerTeamId ? { ...t, points: t.points + 1 } : t),
            envidoState: { ...prev.envidoState, finished: true },
            phase: 'playing',
            gameMessage: 'No quisieron el envido. Continúa el juego.'
        }));
    }
  };

  const playCard = (cardId: string) => {
    const currentPlayer = gameData.players.find(p => p.id === gameData.currentTurn);
    if (!currentPlayer || currentPlayer.id !== 1) return;

    const card = currentPlayer.cards.find(c => c.id === cardId);
    if (!card || card.played) return;

    const updatedPlayers = gameData.players.map(player => 
      player.id === currentPlayer.id 
        ? { ...player, hasPlayedCard: true, cards: player.cards.map(c => c.id === cardId ? { ...c, played: true } : c) }
        : player
    );

    const newPlayedCards = [...gameData.playedCards, { ...card, playerId: currentPlayer.id }];
    
    const nextTurn = (gameData.currentTurn % 4) + 1;

    setGameData(prev => ({
      ...prev,
      players: updatedPlayers,
      playedCards: newPlayedCards,
      currentTurn: nextTurn,
      gameMessage: 'Esperando otros jugadores...'
    }));

    setTimeout(() => {
      simulateBotPlays(nextTurn, updatedPlayers, newPlayedCards);
    }, 1000);
  };

  const getPlayerByPosition = (position: string) => {
    return gameData.players.find(p => p.position === position);
  };

  const getPlayedCardForPlayerOnTable = (playerId: number) => {
    return gameData.playedCards.find(card => card.playerId === playerId);
  };

  const getPlayerTeam = (playerId: number) => {
    return gameData.teams.find(team => team.players.includes(playerId));
  };

  const CardComponent = ({ card, isBack = false, isPlayable = false, onClick, isPlayed = false }: {card: any, isBack?: boolean, isPlayable?: boolean, onClick?: () => void, isPlayed?: boolean}) => (
    <div 
      className={`
        relative w-16 h-24 rounded-lg border-2 cursor-pointer transition-all duration-300 text-sm
        ${isBack 
          ? 'bg-gradient-to-br from-red-900 to-red-700 border-red-600' 
          : `bg-gradient-to-br from-white to-gray-200 border-gray-400 shadow-lg text-black`
        }
        ${isPlayed ? 'opacity-40' : ''}
        ${isPlayable && !isPlayed ? 'hover:scale-105 hover:shadow-xl hover:border-yellow-400' : ''}
        ${gameData.currentTurn === 1 && isPlayable && !isPlayed ? 'ring-2 ring-yellow-400' : ''}
      `}
      onClick={!isPlayed ? onClick : undefined}
    >
      {isBack ? (
        <div className="flex items-center justify-center h-full">
          <span className="text-red-100 text-2xl">🃏</span>
        </div>
      ) : (
        <div className="h-full flex flex-col justify-between p-1" style={{ color: suits[card.suit as keyof typeof suits]?.color }}>
          <div className="font-bold">{card.name}</div>
          <div className="text-center text-3xl flex-1 flex items-center justify-center">
            {suits[card.suit as keyof typeof suits]?.symbol}
          </div>
          <div className="font-bold transform rotate-180 self-end">{card.name}</div>
           {isPlayed && (
            <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
              <span className="text-white text-4xl font-bold">✓</span>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const PlayerArea = ({ player }: { player: any }) => {
    if (!player) return null;
    const team = getPlayerTeam(player.id);
    if (!team) return null;
    
    return (
      <div className={`flex flex-col items-center gap-2 p-2 rounded-lg text-xs
        ${gameData.currentTurn === player.id ? 'ring-2 ring-yellow-400' : ''}
      `}>
          <div className="flex items-center gap-2 text-center">
            <span className="text-sm font-bold">{player.name}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${team.color === 'blue' ? 'bg-blue-600' : 'bg-red-600'}`}>
              {team.name}
            </span>
          </div>
          <div className="flex gap-2">
            {player.cards.map((card: any) => (
                <CardComponent 
                  key={card.id} 
                  card={card}
                  isBack={player.isBot}
                  isPlayable={gameData.currentTurn === player.id && !player.isBot}
                  isPlayed={card.played}
                  onClick={() => playCard(card.id)}
                />
              ))}
          </div>
      </div>
    );
  };
  
  const ChatPanel = ({ show, onClose, messages, onSendMessage }: { show: boolean, onClose: () => void, messages: any[], onSendMessage: (player: string, message: string) => void }) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleSend = () => {
        if (inputRef.current && inputRef.current.value.trim()) {
            onSendMessage('Tú', inputRef.current.value);
            inputRef.current.value = '';
        }
    };
    
    return (
        <div className={`
          fixed inset-0 bg-black/50 z-50 transition-opacity
          ${show ? 'opacity-100' : 'opacity-0 pointer-events-none'}
        `}>
          <div className={`absolute bottom-0 left-0 right-0 bg-slate-800 h-2/3 rounded-t-xl flex flex-col transition-transform duration-300 ${show ? 'translate-y-0' : 'translate-y-full'}`}>
            <div className="p-4 border-b border-slate-700 flex justify-between items-center">
              <h3 className="font-bold">Chat del Juego</h3>
              <button 
                onClick={onClose}
                className="text-red-400 hover:text-red-300"
              >
                ✕
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              {messages.map(msg => (
                <div key={msg.id} className="mb-3">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-bold text-white">{msg.player}</span>
                    <span>{msg.time}</span>
                  </div>
                  <div className="text-sm text-slate-200 mt-1">{msg.message}</div>
                </div>
              ))}
            </div>
            
            <div className="p-4 border-t border-slate-700">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Escribe un mensaje..."
                  className="flex-1 bg-slate-700 text-white rounded px-3 py-2 text-sm"
                />
                <button 
                  onClick={handleSend}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm"
                >
                  Enviar
                </button>
              </div>
            </div>
          </div>
        </div>
    );
  };

  const TableCenter = () => {
      const pBottom = getPlayedCardForPlayerOnTable(1);
      const pLeft = getPlayedCardForPlayerOnTable(4);
      const pTop = getPlayedCardForPlayerOnTable(2);
      const pRight = getPlayedCardForPlayerOnTable(3);

      return (
        <div className="relative w-64 h-48 bg-green-900/70 rounded-full border-4 border-yellow-800 shadow-inner">
            {pBottom && <div className="absolute bottom-[-2rem] left-1/2 -translate-x-1/2"><CardComponent card={pBottom} /></div>}
            {pLeft && <div className="absolute left-[-2rem] top-1/2 -translate-y-1/2"><CardComponent card={pLeft} /></div>}
            {pTop && <div className="absolute top-[-2rem] left-1/2 -translate-x-1/2"><CardComponent card={pTop} /></div>}
            {pRight && <div className="absolute right-[-2rem] top-1/2 -translate-y-1/2"><CardComponent card={pRight} /></div>}
        </div>
      )
  }

  const currentPlayer = gameData.players.find(p => p.id === gameData.currentTurn);
  const canShoutTruco = !gameData.trucoState.caller || (gameData.trucoState.responder === currentPlayer?.teamId);
  const player = gameData.players.find(p => p.id === 1);
  const canChantEnvido = player ? !player.hasPlayedCard && gameData.trickNumber === 1 && !gameData.envidoState.active : false;

  return (
    <div className="h-screen bg-gradient-to-br from-green-900 to-green-800 flex flex-col overflow-hidden">
      {/* Header del juego */}
      <div className="bg-green-800/50 p-3 border-b border-green-700 shadow-md">
        <div className="flex justify-between items-center mb-2">
            <div className="flex justify-center gap-4 w-full">
            {gameData.teams.map(team => (
                <div key={team.id} className={`
                px-4 py-1 rounded-lg text-base font-bold text-white shadow-lg
                ${team.color === 'blue' ? 'bg-blue-600' : 'bg-red-600'}
                `}>
                {team.name}: {team.points}
                </div>
            ))}
            </div>
        </div>
      </div>

       {/* Mesa de juego */}
       <div className="flex-1 flex flex-col justify-between items-center p-4">
            {/* Jugador de arriba (Compañero) */}
            <PlayerArea player={getPlayerByPosition('top')} />
            
            <div className="flex w-full justify-between items-center">
                {/* Jugador de la izquierda (Oponente) */}
                <PlayerArea player={getPlayerByPosition('left')} />
                
                {/* Centro (mesa) */}
                <TableCenter />
                
                {/* Jugador de la derecha (Oponente) */}
                <PlayerArea player={getPlayerByPosition('right')} />
            </div>
            
             {/* Mensaje de juego */}
            <div className="text-center py-2 px-4 rounded-lg my-2 text-sm bg-black/30 w-full max-w-md">
                {gameData.gameMessage}
            </div>
            
            {/* Jugador de abajo (Tú) */}
            <PlayerArea player={getPlayerByPosition('bottom')} />
        </div>


      {/* Acciones del jugador */}
       <div className="p-3 bg-slate-800/50 border-t border-slate-700 flex justify-center items-center flex-wrap gap-2">
        <button className="bg-blue-600 hover:bg-blue-700 p-2 rounded-lg text-xs disabled:bg-gray-500" onClick={() => cantarTruco(1)} disabled={!canShoutTruco || gameData.trucoState.level >= 1}>TRUCO</button>
        <button className="bg-blue-700 hover:bg-blue-800 p-2 rounded-lg text-xs disabled:bg-gray-500" onClick={() => cantarTruco(2)} disabled={!canShoutTruco || gameData.trucoState.level >= 2}>RETRUCO</button>
        <button className="bg-blue-800 hover:bg-blue-900 p-2 rounded-lg text-xs disabled:bg-gray-500" onClick={() => cantarTruco(3)} disabled={!canShoutTruco || gameData.trucoState.level >= 3}>VALE 4</button>
        <button className="bg-yellow-500 hover:bg-yellow-600 p-2 rounded-lg text-xs disabled:bg-gray-500" onClick={cantarEnvido} disabled={!canChantEnvido}>ENVIDO</button>
        <button className="bg-yellow-600 hover:bg-yellow-700 p-2 rounded-lg text-xs disabled:bg-gray-500" onClick={cantarRealEnvido} disabled={!gameData.envidoState.active || !canChantEnvido}>R.ENVIDO</button>
        <button className="bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-xs disabled:bg-gray-500" onClick={cantarFaltaEnvido} disabled={!gameData.envidoState.active || !canChantEnvido}>F.ENVIDO</button>
        <button className="bg-red-600 hover:bg-red-700 p-2 rounded-lg text-xs disabled:bg-gray-500" onClick={handleNoQuiero} disabled={!gameData.trucoState.active && !gameData.envidoState.active}>NO QUIERO</button>
        <button 
          onClick={() => setGameData(prev => ({...prev, showChat: true}))}
          className="bg-purple-600 hover:bg-purple-700 p-2 rounded-lg text-xs"
        >
          CHAT
        </button>
      </div>

      {/* Panel de Chat (modal) */}
       <ChatPanel 
            show={gameData.showChat} 
            onClose={() => setGameData(prev => ({ ...prev, showChat: false }))}
            messages={gameData.chatMessages}
            onSendMessage={addChatMessage}
        />
    </div>
  );
};


export default TrucoApp;
