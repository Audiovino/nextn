
"use client";

import React, { useState, useEffect, useRef } from 'react';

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
  const [gameData, setGameData] = useState({
    teams: [
      { id: 1, name: 'Nosotros', players: [1, 3], points: 0, envidoPoints: 0, color: 'blue' },
      { id: 2, name: 'Ellos', players: [2, 4], points: 0, envidoPoints: 0, color: 'red' }
    ],
    players: [
      { id: 1, name: 'Tú', position: 'bottom', cards: [], originalCards: [], isBot: false, teamId: 1, envidoPoints: 0 },
      { id: 2, name: 'Ana', position: 'top', cards: [], originalCards: [], isBot: true, teamId: 2, envidoPoints: 0 },
      { id: 3, name: 'Pedro', position: 'right', cards: [], originalCards: [], isBot: true, teamId: 1, envidoPoints: 0 },
      { id: 4, name: 'Luis', position: 'left', cards: [], originalCards: [], isBot: true, teamId: 2, envidoPoints: 0 }
    ],
    currentTurn: 1,
    handNumber: 1,
    trickNumber: 1,
    playedCards: [], // Cartas de la baza actual
    allPlayedCards: [], // Todas las cartas jugadas en la mano
    trump: { suit: 'oro', symbol: '🪙' },
    gameMessage: 'Tu turno - Selecciona una carta',
    chatMessages: [
      { id: 1, player: 'Sistema', message: '¡Juego iniciado! 2vs2', time: '14:30' },
      { id: 2, player: 'Pedro', message: '¡Vamos equipo!', time: '14:31' }
    ],
    showChat: false,
    // Estados de envido
    envidoState: {
      active: false,
      caller: null,
      accepted: false,
      points: 2, // Envido = 2 puntos
      responses: [], // Respuestas de cada jugador
      finished: false
    },
    // Estados de truco
    trucoState: {
      active: false,
      caller: null,
      level: 0, // 0=ninguno, 1=truco, 2=retruco, 3=vale4
      points: 1, // Puntos en juego
      accepted: false,
      finished: false
    },
    phase: 'playing' // 'envido' | 'truco' | 'playing'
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
          envidoValue: value <= 7 ? value : 0, // Para cálculo de envido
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
      if (suitGroups[suit].length >= 2) {
        const sorted = suitGroups[suit].sort((a, b) => b - a);
        maxEnvido = Math.max(maxEnvido, 20 + sorted[0] + sorted[1]);
      } else if (suitGroups[suit].length === 1) {
        maxEnvido = Math.max(maxEnvido, suitGroups[suit][0]);
      }
    }
    
    return maxEnvido;
  };

  useEffect(() => {
    const deck = generateDeck();
    const updatedPlayers = gameData.players.map((player, index) => {
      const playerCards = deck.slice(index * 3, (index + 1) * 3);
      return {
        ...player,
        cards: playerCards,
        originalCards: [...playerCards],
        envidoPoints: calculateEnvido(playerCards)
      };
    });
    
    setGameData(prev => ({ ...prev, players: updatedPlayers }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const resolveEnvido = () => {
    let bestScore = -1;
    let winner: any = null;

    gameData.players.forEach(p => {
        if (p.envidoPoints > bestScore) {
            bestScore = p.envidoPoints;
            winner = p;
        }
    });

    const winningTeam = winner ? gameData.teams.find(t => t.id === winner.teamId) : null;
    
    if (winningTeam) {
        addChatMessage('Sistema', `${winningTeam.name} ganan el envido con ${bestScore} puntos.`);
        setGameData(prev => ({
            ...prev,
            teams: prev.teams.map(t => 
                t.id === winningTeam.id 
                ? { ...t, points: t.points + prev.envidoState.points } 
                : t
            ),
            gameMessage: `¡Envido querido! ${winningTeam.name} ganan con ${bestScore}.`,
            envidoState: { ...prev.envidoState, finished: true },
            phase: 'playing'
        }));
    }
  };

  const cantarEnvido = () => {
    if (gameData.envidoState.active) return;
    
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
    if (!gameData.envidoState.active) return;
    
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
    if (!gameData.envidoState.active) return;
    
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

    if (gameData.trucoState.level >= level) return;

    setGameData(prev => ({
      ...prev,
      trucoState: {
        ...prev.trucoState,
        active: true,
        caller: 1,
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
        const winnerTeamId = gameData.players.find(p => p.id === gameData.trucoState.caller)?.teamId;
        const winnerTeam = gameData.teams.find(t => t.id === winnerTeamId);

        addChatMessage('Sistema', `${winnerTeam?.name} ganan ${pointsAwarded} punto/s.`)
        setGameData(prev => ({
            ...prev,
            teams: prev.teams.map(t => t.id === winnerTeamId ? { ...t, points: t.points + pointsAwarded } : t),
            trucoState: { ...prev.trucoState, finished: true },
            gameMessage: `No quisieron. ${winnerTeam?.name} ganan ${pointsAwarded} punto/s.`
        }));
        setTimeout(newHand, 2000);
    } else if (gameData.envidoState.active && !gameData.envidoState.finished) {
        const winnerTeamId = gameData.players.find(p => p.id === gameData.envidoState.caller)?.teamId;
        const winnerTeam = gameData.teams.find(t => t.id === winnerTeamId);
        addChatMessage('Sistema', `${winnerTeam?.name} gana 1 punto.`)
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
    if (!currentPlayer || currentPlayer.id !== 1 || gameData.phase !== 'playing') return;

    const card = currentPlayer.cards.find(c => c.id === cardId);
    if (!card || card.played) return;

    const updatedPlayers = gameData.players.map(player => 
      player.id === currentPlayer.id 
        ? { ...player, cards: player.cards.map(c => c.id === cardId ? { ...c, played: true } : c) }
        : player
    );

    const newPlayedCards = [...gameData.playedCards, { ...card, playerId: currentPlayer.id }];
    const newAllPlayedCards = [...gameData.allPlayedCards, { ...card, playerId: currentPlayer.id }];

    setGameData(prev => ({
      ...prev,
      players: updatedPlayers,
      playedCards: newPlayedCards,
      allPlayedCards: newAllPlayedCards,
      currentTurn: (prev.currentTurn % 4) + 1,
      gameMessage: 'Esperando otros jugadores...'
    }));

    setTimeout(() => {
      simulateBotPlays(newPlayedCards, newAllPlayedCards, updatedPlayers);
    }, 1000);
  };

  const simulateBotPlays = (currentPlayedCards: any[], allPlayed: any[], currentPlayers: any[]) => {
    let playedCards = [...currentPlayedCards];
    let players = [...currentPlayers];
    let turn = (gameData.currentTurn % 4) + 1;

    const playLoop = () => {
        if (playedCards.length >= 4) {
            evaluateTrick(playedCards, allPlayed, players);
            return;
        }

        const currentPlayer = players.find(p => p.id === turn);
        if (currentPlayer && currentPlayer.isBot) {
            const availableCards = currentPlayer.cards.filter(c => !c.played);
            if (availableCards.length > 0) {
                const randomCard = availableCards[Math.floor(Math.random() * availableCards.length)];
                playedCards.push({ ...randomCard, playerId: currentPlayer.id });
                
                players = players.map(player => 
                    player.id === currentPlayer.id 
                    ? { ...player, cards: player.cards.map(c => c.id === randomCard.id ? { ...c, played: true } : c) }
                    : player
                );

                setGameData(prev => ({
                    ...prev,
                    players,
                    playedCards,
                    gameMessage: `${currentPlayer.name} jugó ${randomCard.display}`
                }));
            }
        }
        
        turn = (turn % 4) + 1;

        if (turn === 1 && playedCards.length < 4) {
          // It's player's turn now
          setGameData(prev => ({ ...prev, currentTurn: 1, gameMessage: 'Tu turno - Selecciona una carta' }));
        } else if (playedCards.length < 4) {
          setTimeout(playLoop, 1500);
        } else {
           evaluateTrick(playedCards, allPlayed, players);
        }
    };
    
    playLoop();
  };

  const evaluateTrick = (playedCards: any[], allPlayed: any[], players: any[]) => {
    const winner = playedCards.reduce((prev, current) => 
      (cardRanks[`${current.value}${current.suit}`] || 0) > (cardRanks[`${prev.value}${prev.suit}`] || 0) ? current : prev
    );
    
    const winnerPlayer = players.find(p => p.id === winner.playerId);
    const winnerTeam = gameData.teams.find(team => team.players.includes(winner.playerId));

    setGameData(prev => ({
      ...prev,
      players,
      playedCards: [],
      currentTurn: winner.playerId,
      trickNumber: prev.trickNumber + 1,
      gameMessage: `🏆 ${winnerPlayer?.name} (${winnerTeam?.name}) ganó la baza. Turno de ${winnerPlayer?.name}`
    }));

    if (allPlayed.length >= 12) {
      setTimeout(newHand, 2000);
    } else {
      setTimeout(() => {
        const nextPlayer = players.find(p => p.id === winner.playerId);
        setGameData(prev => ({
          ...prev,
          gameMessage: `Baza ${prev.trickNumber} - Turno de ${nextPlayer?.name}`,
          phase: 'playing'
        }));
        if(nextPlayer?.isBot) {
            simulateBotPlays([], allPlayed, players);
        }
      }, 2000);
    }
  };

  const newHand = () => {
    const deck = generateDeck();
    const updatedPlayers = gameData.players.map((player, index) => {
      const playerCards = deck.slice(index * 3, (index + 1) * 3);
      return {
        ...player,
        cards: playerCards,
        originalCards: [...playerCards],
        played: false,
        envidoPoints: calculateEnvido(playerCards)
      };
    });
    
    const lastWinnerTeam = gameData.teams.find(t => t.players.includes(gameData.currentTurn));
    const pointsWon = gameData.trucoState.accepted ? gameData.trucoState.points : 0;
    
    setGameData(prev => ({
      ...prev,
      teams: prev.teams.map(t => t.id === lastWinnerTeam?.id ? { ...t, points: t.points + pointsWon } : t),
      players: updatedPlayers,
      handNumber: prev.handNumber + 1,
      trickNumber: 1,
      allPlayedCards: [],
      playedCards: [],
      envidoState: { active: false, caller: null, accepted: false, points: 2, responses: [], finished: false },
      trucoState: { active: false, caller: null, level: 0, points: 1, accepted: false, finished: false },
      phase: 'playing',
      gameMessage: `Nueva mano ${prev.handNumber + 1} - Tu turno`
    }));
  };

  const getPlayerByPosition = (position: string) => {
    return gameData.players.find(p => p.position === position);
  };

  const getPlayedCardForPlayer = (playerId: number) => {
    return gameData.playedCards.find(card => card.playerId === playerId);
  };

  const getPlayerTeam = (playerId: number) => {
    return gameData.teams.find(team => team.players.includes(playerId));
  };

  const CardComponent = ({ card, isBack = false, isPlayable = false, onClick, isPlayed = false }: {card: any, isBack?: boolean, isPlayable?: boolean, onClick?: () => void, isPlayed?: boolean}) => (
    <div 
      className={`
        relative w-10 h-14 rounded border-2 cursor-pointer transition-all duration-300 text-xs
        ${isBack 
          ? 'bg-gradient-to-br from-red-900 to-red-700 border-red-600' 
          : `bg-gradient-to-br from-white to-gray-50 border-gray-400 shadow-lg`
        }
        ${isPlayed ? 'opacity-50 scale-95' : ''}
        ${isPlayable && !isPlayed ? 'hover:scale-105 hover:shadow-xl hover:border-yellow-400' : ''}
        ${gameData.currentTurn === 1 && isPlayable && !isPlayed ? 'ring-1 ring-yellow-400' : ''}
      `}
      onClick={!isPlayed ? onClick : undefined}
    >
      {isBack ? (
        <div className="flex items-center justify-center h-full">
          <span className="text-red-100 text-xs">🃏</span>
        </div>
      ) : (
        <div className="h-full flex flex-col justify-between p-0.5" style={{ color: suits[card.suit as keyof typeof suits]?.color }}>
          <div className="text-[8px] font-bold leading-none">{card.name}</div>
          <div className="text-center flex-1 flex items-center justify-center">
            <div className="text-sm">{suits[card.suit as keyof typeof suits]?.symbol}</div>
          </div>
          <div className="text-[8px] font-bold transform rotate-180 self-end leading-none">{card.name}</div>
          {isPlayed && (
            <div className="absolute inset-0 bg-black/20 rounded flex items-center justify-center">
              <span className="text-white text-xs">✓</span>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const PlayerSection = ({ player, position }: { player: any, position: string }) => {
    if (!player) return null;
    const playedCard = getPlayedCardForPlayer(player.id);
    const team = getPlayerTeam(player.id);
    if (!team) return null;
    
    return (
      <div className={`
        flex items-center gap-2 p-2 rounded-lg text-xs
        ${team.color === 'blue' ? 'bg-blue-900/30 border border-blue-700' : 'bg-red-900/30 border border-red-700'}
        ${gameData.currentTurn === player.id ? 'ring-1 ring-yellow-400' : ''}
      `}>
        <div className="flex-1">
          <div className="flex items-center gap-1 mb-1">
            <span className="text-xs font-bold">{player.name}</span>
            {gameData.currentTurn === player.id && <span className="text-yellow-400 text-xs">👑</span>}
            <span className={`text-xs px-1 rounded ${team.color === 'blue' ? 'bg-blue-600' : 'bg-red-600'}`}>
              {team.name}
            </span>
            {gameData.envidoState.active && (
              <span className="text-xs bg-yellow-600 px-1 rounded">
                {player.envidoPoints}
              </span>
            )}
          </div>
          
          <div className="flex gap-1">
            {player.isBot ? (
              player.originalCards.map((_: any, i: number) => (
                <CardComponent key={i} card={{}} isBack={true} />
              ))
            ) : (
              player.cards.map((card: any) => (
                <CardComponent 
                  key={card.id} 
                  card={card} 
                  isPlayable={gameData.currentTurn === player.id}
                  isPlayed={card.played}
                  onClick={() => playCard(card.id)}
                />
              ))
            )}
          </div>
          
          {playedCard && (
            <div className="mt-1">
              <div className="text-[10px] text-slate-400 mb-1">Jugó:</div>
              <CardComponent card={playedCard} />
            </div>
          )}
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
          fixed inset-0 bg-black/50 z-50 
          ${show ? 'block' : 'hidden'}
        `}>
          <div className="absolute bottom-0 left-0 right-0 bg-slate-800 h-2/3 rounded-t-xl flex flex-col">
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


  return (
    <div className="h-screen bg-gradient-to-br from-green-900 to-green-800 overflow-hidden">
      {/* Header del juego */}
      <div className="bg-green-800 p-3 border-b border-green-700">
        <div className="flex justify-between items-center mb-2">
          <div className="text-sm">
            Triunfo: <span className="font-bold">{gameData.trump.symbol} {gameData.trump.suit}</span>
          </div>
          <div className="text-sm font-bold">Mano {gameData.handNumber} - Baza {gameData.trickNumber}</div>
        </div>
        
        {/* Marcador por equipos */}
        <div className="flex justify-center gap-4 mb-2">
          {gameData.teams.map(team => (
            <div key={team.id} className={`
              px-3 py-1 rounded text-sm font-bold
              ${team.color === 'blue' ? 'bg-blue-600' : 'bg-red-600'}
            `}>
              {team.name}: {team.points} pts
            </div>
          ))}
        </div>
        
        {/* Estados de envido y truco */}
        <div className="flex justify-center gap-2 mb-2">
          {gameData.envidoState.active && !gameData.envidoState.finished && (
            <span className="bg-yellow-600 px-2 py-1 rounded text-xs">
              Envido: {gameData.envidoState.points} pts
            </span>
          )}
          {gameData.trucoState.active && !gameData.trucoState.finished &&(
            <span className="bg-red-600 px-2 py-1 rounded text-xs">
              {gameData.trucoState.level === 1 && 'Truco'}
              {gameData.trucoState.level === 2 && 'Retruco'}
              {gameData.trucoState.level === 3 && 'Vale Cuatro'}
            </span>
          )}
        </div>
      </div>

      {/* Mensaje de juego */}
      <div className="text-center py-2 text-sm bg-black/20">
        {gameData.gameMessage}
      </div>

      {/* Mesa de juego */}
      <div className="flex-1 p-2 flex flex-col">
        {/* Jugador de arriba */}
        <div className="flex justify-center mb-2">
          <PlayerSection player={getPlayerByPosition('top')} position="top" />
        </div>
        
        <div className="flex-1 flex justify-between items-center">
          {/* Jugador de la izquierda */}
          <PlayerSection player={getPlayerByPosition('left')} position="left" />
          
          {/* Centro (mesa) */}
          <div className="w-48 h-32 bg-green-900/50 rounded-lg border border-green-700 flex items-center justify-center">
            {/* Aquí se pueden mostrar las cartas jugadas en el centro */}
          </div>
          
          {/* Jugador de la derecha */}
          <PlayerSection player={getPlayerByPosition('right')} position="right" />
        </div>
        
        {/* Jugador de abajo (tú) */}
        <div className="flex justify-center mt-2">
          <PlayerSection player={getPlayerByPosition('bottom')} position="bottom" />
        </div>
      </div>

      {/* Acciones del jugador */}
       <div className="p-3 bg-slate-800/50 border-t border-slate-700 flex justify-around items-center flex-wrap gap-2">
        <button className="bg-blue-600 hover:bg-blue-700 p-2 rounded-lg text-xs" onClick={() => cantarTruco(1)} disabled={gameData.trucoState.level >= 1}>TRUCO</button>
        <button className="bg-blue-700 hover:bg-blue-800 p-2 rounded-lg text-xs" onClick={() => cantarTruco(2)} disabled={gameData.trucoState.level >= 2}>RETRUCO</button>
        <button className="bg-blue-800 hover:bg-blue-900 p-2 rounded-lg text-xs" onClick={() => cantarTruco(3)} disabled={gameData.trucoState.level >= 3}>VALE 4</button>
        <button className="bg-yellow-500 hover:bg-yellow-600 p-2 rounded-lg text-xs" onClick={cantarEnvido} disabled={gameData.trickNumber > 1 || gameData.envidoState.active}>ENVIDO</button>
        <button className="bg-yellow-600 hover:bg-yellow-700 p-2 rounded-lg text-xs" onClick={cantarRealEnvido} disabled={gameData.trickNumber > 1 || !gameData.envidoState.active}>R.ENVIDO</button>
        <button className="bg-orange-500 hover:bg-orange-600 p-2 rounded-lg text-xs" onClick={cantarFaltaEnvido} disabled={gameData.trickNumber > 1 || !gameData.envidoState.active}>F.ENVIDO</button>
        <button className="bg-red-600 hover:bg-red-700 p-2 rounded-lg text-xs" onClick={handleNoQuiero}>NO QUIERO</button>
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

