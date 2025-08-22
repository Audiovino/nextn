
"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';


const TrucoApp = () => {
  const { user, loading } = useAuth();
  const [gameState, setGameState] = useState('lobby');
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center">
        <div className="bg-black/30 backdrop-blur-md rounded-2xl p-8 border border-yellow-400/30">
          <div className="flex items-center space-x-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
            <span className="text-white text-lg">Cargando Juego Truco...</span>
          </div>
        </div>
      </div>
    );
  }

  // Since this page is within a protected layout, user should exist.
  // If not, the layout's auth check would have redirected.
  if (!user) {
     return (
        <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center">
            <div className="bg-black/30 backdrop-blur-md rounded-2xl p-8 border border-yellow-400/30">
              <h2 className="text-white text-lg">Usuario no encontrado. Redirigiendo...</h2>
            </div>
        </div>
     );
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

    const handleLogout = async () => {
        await logout();
        router.push('/login');
    }

    return (
      <div className="bg-black/30 backdrop-blur-md border-b border-yellow-400/30 p-2 md:p-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 md:w-8 md:h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xs md:text-sm">🃏</span>
            </div>
            <div>
              <h1 className="text-sm md:text-lg font-bold text-white">Juego Truco</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="text-right hidden md:block">
              <div className="text-white font-medium text-sm">{user.displayName || user.email}</div>
              <div className="text-slate-300 text-xs">EncaProp Player</div>
            </div>
            <div className="w-6 h-6 md:w-8 md:h-8 bg-yellow-500/20 rounded-full flex items-center justify-center border border-yellow-400/30">
              <span className="text-yellow-300 text-xs md:text-sm">👤</span>
            </div>
            <button 
              onClick={handleLogout}
              className="bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-400/30 px-2 py-1 rounded-lg transition-all text-xs"
            >
              Salir
            </button>
          </div>
        </div>
      </div>
    );
};

const GameLobby = ({ onStartGame }: { onStartGame: () => void }) => (
  <div className="p-4 md:p-6 max-w-4xl mx-auto">
    <div className="text-center mb-6 md:mb-8">
      <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
        <span className="text-3xl md:text-4xl">🃏</span>
      </div>
      <h2 className="text-3xl md:text-4xl font-bold text-white mb-2 md:mb-4">Juego Truco</h2>
      <p className="text-yellow-300 text-base md:text-lg">Juego tradicional argentino para 4 jugadores</p>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8 max-w-2xl mx-auto">
      <button 
        onClick={onStartGame}
        className="bg-black/30 backdrop-blur-md rounded-2xl p-6 border border-yellow-400/30 hover:border-yellow-400/60 transition-all duration-300 group cursor-pointer"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
            <span className="text-3xl">🆕</span>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Crear Nueva Sala</h3>
          <p className="text-slate-300 text-sm mb-4">Invita amigos y configura tu partida</p>
        </div>
      </button>
      
      <button 
        onClick={onStartGame}
        className="bg-black/30 backdrop-blur-md rounded-2xl p-6 border border-yellow-400/30 hover:border-yellow-400/60 transition-all duration-300 group cursor-pointer"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
            <span className="text-3xl">🔗</span>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Unirse a Sala</h3>
          <p className="text-slate-300 text-sm mb-4">Usa un código de invitación</p>
        </div>
      </button>
      
      <button 
        onClick={onStartGame}
        className="bg-black/30 backdrop-blur-md rounded-2xl p-6 border border-yellow-400/30 hover:border-yellow-400/60 transition-all duration-300 group cursor-pointer md:col-span-2"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
            <span className="text-3xl">🤖</span>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Jugar con IA</h3>
          <p className="text-slate-300 text-sm mb-4">Practica contra bots inteligentes</p>
        </div>
      </button>
      
      <div className="bg-black/30 backdrop-blur-md rounded-2xl p-6 border border-yellow-400/30 md:col-span-2">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">📖</span>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Reglas del Juego</h3>
          <div className="text-slate-300 text-sm space-y-2 text-left max-w-2xl mx-auto">
            <p>• <strong>Objetivo:</strong> Llegar a 30 puntos antes que el equipo contrario</p>
            <p>• <strong>Envido:</strong> Se juega solo en la primera ronda de cada mano</p>
            <p>• <strong>Truco:</strong> Se puede cantar en cualquier momento durante la mano</p>
            <p>• <strong>Equipos:</strong> Jugadores 1 y 3 vs Jugadores 2 y 4</p>
            <p>• <strong>Manos:</strong> Máximo 3 rondas por mano, gana quien gane 2 rondas</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const MiniChat = ({ user, chatMessages, onSendMessage }: { user: any, chatMessages: any[], onSendMessage: (message: string) => void }) => {
  const [message, setMessage] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {isOpen && (
        <div className="bg-black/30 backdrop-blur-md rounded-2xl p-4 border border-yellow-400/30 w-80 mb-2">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-white font-semibold text-sm">Chat</h4>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white text-sm"
            >
              ✕
            </button>
          </div>
          
          <div className="h-32 overflow-y-auto mb-3 space-y-1">
            {chatMessages.map((msg, index) => (
              <div key={index} className="text-xs">
                <span className="text-yellow-300 font-semibold">{msg.player}:</span>
                <span className="text-white ml-1">{msg.message}</span>
              </div>
            ))}
          </div>
          
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escribe un mensaje..."
              className="flex-1 px-3 py-2 bg-black/20 border border-yellow-400/30 rounded-lg text-white text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-yellow-400"
              maxLength={100}
            />
            <button
              onClick={handleSend}
              className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-2 rounded-lg text-xs transition-all"
            >
              Enviar
            </button>
          </div>
        </div>
      )}
      
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-yellow-600 hover:bg-yellow-700 text-white p-3 rounded-full shadow-lg transition-all"
      >
        💬
      </button>
    </div>
  );
};

const TrucoGame = ({ onBackToLobby, user }: { onBackToLobby: () => void, user: any }) => {
  const [gameData, setGameData] = useState<any>({
    players: [
      { id: 1, name: 'Tú', position: 'bottom', cards: [], playedCards: [], isBot: false, team: 'A', envidoPoints: 0 },
      { id: 2, name: 'Ana', position: 'left', cards: [], playedCards: [], isBot: true, team: 'B', envidoPoints: 0 },
      { id: 3, name: 'Carlos', position: 'top', cards: [], playedCards: [], isBot: true, team: 'A', envidoPoints: 0 },
      { id: 4, name: 'María', position: 'right', cards: [], playedCards: [], isBot: true, team: 'B', envidoPoints: 0 }
    ],
    teams: {
      A: { points: 0, name: 'Nosotros' },
      B: { points: 0, name: 'Ellos' }
    },
    currentTurn: 1,
    hand: 1,
    round: 1,
    trump: { suit: 'oro', symbol: '🪙' },
    gameMessage: 'Tu turno',
    currentRoundCards: [],
    completedRounds: [],
    envidoState: {
      active: false,
      currentBid: null,
      waitingFor: null,
      points: 0,
      declaredPoints: {},
      canCant: true
    },
    trucoState: {
      active: false,
      level: 0,
      waitingFor: null,
      points: 1,
      canCant: true,
      lastCaller: null,
      accepted: false,
      turnToRespond: null,
    },
    handWinner: null,
    roundWinner: null,
    firstPlayerOfRound: 1,
    gameFinished: false,
    isShuffling: false,
    handDealer: 4, // El jugador 1 empieza siendo mano
    isWaitingForBotAction: false,
    showRoundResult: false,
    showHandResult: false,
    showGameResult: false
  });

  const [chatMessages, setChatMessages] = useState([
    { player: 'Sistema', message: '¡Bienvenidos al juego!' }
  ]);

  const suits: any = {
    oro: { symbol: '🪙', color: '#D4AF37', name: 'oro' },
    copa: { symbol: '🏆', color: '#DC2626', name: 'copa' },
    espada: { symbol: '⚔️', color: '#1F2937', name: 'espada' },
    basto: { symbol: '🍀', color: '#059669', name: 'basto' }
  };

  const cardNames: any = {
    1: 'AS', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7',
    10: 'SOTA', 11: 'CAB', 12: 'REY'
  };

  const getTrucoCardValue = (card: any) => {
    const { value, suit } = card;
    if (value === 1 && suit === 'espada') return 14;
    if (value === 1 && suit === 'basto') return 13;
    if (value === 7 && suit === 'espada') return 12;
    if (value === 7 && suit === 'oro') return 11;
    if (value === 3) return 10;
    if (value === 2) return 9;
    if (value === 1) return 8;
    if (value === 12) return 7;
    if (value === 11) return 6;
    if (value === 10) return 5;
    if (value === 7) return 4;
    if (value === 6) return 3;
    if (value === 5) return 2;
    if (value === 4) return 1;
    return 0;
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
      } else if (suitCards.length === 1) {
        maxEnvido = Math.max(maxEnvido, suitCards[0]);
      }
    });

    return maxEnvido;
  };

  const generateDeck = () => {
    const deck = [];
    const suitKeys = Object.keys(suits);
    const values = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
    
    for (let suit of suitKeys) {
      for (let value of values) {
        deck.push({
          id: `${value}-${suit}`,
          value,
          suit,
          name: cardNames[value],
          display: `${cardNames[value]} ${suits[suit].symbol}`
        });
      }
    }
    return deck.sort(() => Math.random() - 0.5);
  };

  const addChatMessage = (player: string, message: string) => {
    setChatMessages(prev => [...prev, { player, message }].slice(-20));
  };

  const getNextPlayer = (currentPlayerId: number) => {
    return currentPlayerId === 4 ? 1 : currentPlayerId + 1;
  };

  useEffect(() => {
    startNewHand(true); // First hand
  }, []);

  const getBotEnvidoResponse = (botTeam: string, currentBid: string, envidoPoints: number) => {
    const teamEnvidoPoints = Math.max(...gameData.players.filter((p: any) => p.team === botTeam).map((p: any) => p.envidoPoints));
    
    if (currentBid === 'envido') {
      if (teamEnvidoPoints >= 28) return Math.random() > 0.3 ? 'real_envido' : 'quiero';
      if (teamEnvidoPoints >= 25) return Math.random() > 0.5 ? 'quiero' : 'no_quiero';
      return Math.random() > 0.7 ? 'quiero' : 'no_quiero';
    }
    
    if (currentBid === 'real_envido') {
      if (teamEnvidoPoints >= 30) return Math.random() > 0.4 ? 'falta_envido' : 'quiero';
      if (teamEnvidoPoints >= 27) return Math.random() > 0.6 ? 'quiero' : 'no_quiero';
      return Math.random() > 0.8 ? 'quiero' : 'no_quiero';
    }
    
    if (currentBid === 'falta_envido') {
      if (teamEnvidoPoints >= 32) return 'quiero';
      return Math.random() > 0.9 ? 'quiero' : 'no_quiero';
    }
    
    return 'no_quiero';
  };

  const getBotTrucoResponse = (botTeam: string, currentLevel: number) => {
    const teamCards = gameData.players.filter((p: any) => p.team === botTeam && p.cards.length > 0).flatMap((p: any) => p.cards);
    const strongCards = teamCards.filter((card: any) => getTrucoCardValue(card) >= 10).length;
    
    if (currentLevel === 1) { // Opponent is responding to TRUCO
      if (strongCards >= 2) return Math.random() > 0.3 ? 'retruco' : 'quiero';
      if (strongCards >= 1) return Math.random() > 0.5 ? 'quiero' : 'no_quiero';
      return Math.random() > 0.7 ? 'quiero' : 'no_quiero';
    }
    
    if (currentLevel === 2) { // Opponent is responding to RETRUCO
      if (strongCards >= 2) return Math.random() > 0.4 ? 'vale4' : 'quiero';
      if (strongCards >= 1) return Math.random() > 0.6 ? 'quiero' : 'no_quiero';
      return Math.random() > 0.8 ? 'quiero' : 'no_quiero';
    }
    
    if (currentLevel === 3) { // Opponent is responding to VALE CUATRO
      if (strongCards >= 3) return 'quiero';
      return Math.random() > 0.9 ? 'quiero' : 'no_quiero';
    }
    
    return 'no_quiero';
  };

  useEffect(() => {
    const { active, waitingFor } = gameData.envidoState;
    if (active && waitingFor && gameData.players.find(p => p.team === waitingFor)?.some(p => p.isBot)) {
        const timeoutId = setTimeout(() => {
            const response = getBotEnvidoResponse(waitingFor, gameData.envidoState.currentBid, gameData.envidoState.points);
            handleEnvidoResponse(response);
        }, 2000 + Math.random() * 2000);
        return () => clearTimeout(timeoutId);
    }
  }, [gameData.envidoState.active, gameData.envidoState.waitingFor]);

  useEffect(() => {
    const { active, waitingFor, level } = gameData.trucoState;
     if (active && waitingFor && gameData.players.some(p => p.team === waitingFor && p.isBot)) {
        const timeoutId = setTimeout(() => {
            const response = getBotTrucoResponse(waitingFor, level);
            handleTrucoResponse(response);
        }, 2000 + Math.random() * 2000);
        return () => clearTimeout(timeoutId);
    }
  }, [gameData.trucoState.active, gameData.trucoState.waitingFor]);

  useEffect(() => {
    const currentPlayer = gameData.players.find((p: any) => p.id === gameData.currentTurn);
    const shouldBotAct =
      currentPlayer?.isBot &&
      !gameData.envidoState.active &&
      !gameData.trucoState.active &&
      !gameData.gameFinished &&
      !gameData.isShuffling &&
      !gameData.isWaitingForBotAction &&
      !gameData.showRoundResult &&
      !gameData.showHandResult &&
      !gameData.showGameResult &&
      currentPlayer.cards.length > 0;

    if (shouldBotAct) {
      setGameData((prev: any) => ({ ...prev, isWaitingForBotAction: true }));

      const timeoutId = setTimeout(() => {
        const shouldSingEnvido =
          gameData.round === 1 &&
          gameData.envidoState.canCant &&
          Math.random() > 0.8;
        const shouldSingTruco =
          gameData.trucoState.canCant &&
          gameData.trucoState.level === 0 &&
          Math.random() > 0.9;

        if (shouldSingEnvido) {
          handleBotEnvido();
        } else if (shouldSingTruco) {
          handleBotTruco();
        } else {
          const randomCard =
            currentPlayer.cards[Math.floor(Math.random() * currentPlayer.cards.length)];
          playBotCard(randomCard);
        }
      }, 2000 + Math.random() * 3000);

      return () => clearTimeout(timeoutId);
    }
  }, [
    gameData.currentTurn,
    gameData.envidoState.active,
    gameData.trucoState.active,
    gameData.isWaitingForBotAction,
    gameData.showRoundResult,
    gameData.showHandResult,
    gameData.showGameResult,
    gameData.round,
  ]);

  const handleBotEnvido = () => {
    const currentPlayer = gameData.players.find((p: any) => p.id === gameData.currentTurn);
    const waitingTeam = currentPlayer.team === 'A' ? 'B' : 'A';
    
    addChatMessage(currentPlayer.name, '¡Envido!');
    
    setGameData((prev: any) => ({
      ...prev,
      envidoState: {
        active: true,
        currentBid: 'envido',
        waitingFor: waitingTeam,
        points: 2,
        declaredPoints: {},
        canCant: false
      },
      gameMessage: `${currentPlayer.name} cantó Envido - Esperando respuesta`,
      isWaitingForBotAction: false
    }));
  };

  const handleBotTruco = () => {
    const currentPlayer = gameData.players.find((p: any) => p.id === gameData.currentTurn);
    const waitingTeam = currentPlayer.team === 'A' ? 'B' : 'A';
    
    addChatMessage(currentPlayer.name, '¡Truco!');
    
    setGameData((prev: any) => ({
      ...prev,
      trucoState: {
        active: true,
        level: 1,
        waitingFor: waitingTeam,
        points: 2,
        canCant: false,
        lastCaller: currentPlayer.team,
        accepted: false,
        turnToRespond: waitingTeam,
      },
      gameMessage: `${currentPlayer.name} cantó Truco - Esperando respuesta`,
      isWaitingForBotAction: false
    }));
  };

  const playBotCard = (card: any) => {
    const currentPlayer = gameData.players.find((p: any) => p.id === gameData.currentTurn);
    
    const updatedPlayers = gameData.players.map((player: any) => 
      player.id === currentPlayer.id 
        ? { 
            ...player, 
            cards: player.cards.filter((c: any) => c.id !== card.id)
          }
        : player
    );

    const newRoundCards = [...gameData.currentRoundCards, { ...card, playerId: currentPlayer.id }];
    const nextPlayerId = getNextPlayer(gameData.currentTurn);
    const nextPlayer = updatedPlayers.find((p: any) => p.id === nextPlayerId);

    setGameData((prev: any) => ({
      ...prev,
      players: updatedPlayers,
      currentRoundCards: newRoundCards,
      currentTurn: nextPlayerId,
      gameMessage: `Turno de ${nextPlayer.name}`,
      isWaitingForBotAction: false
    }));

    if (newRoundCards.length === 4) {
      setTimeout(() => {
        evaluateRound(newRoundCards, updatedPlayers);
      }, 2000);
    }
  };

  const playCard = (cardId: string) => {
    if (gameData.currentTurn !== 1 || 
        gameData.envidoState.active || 
        gameData.trucoState.active ||
        gameData.gameFinished || 
        gameData.isShuffling ||
        gameData.isWaitingForBotAction ||
        gameData.showRoundResult ||
        gameData.showHandResult ||
        gameData.showGameResult) return;
    
    const currentPlayer = gameData.players.find((p: any) => p.id === gameData.currentTurn);
    if (currentPlayer?.isBot) return;

    const card = currentPlayer.cards.find((c: any) => c.id === cardId);
    if (!card) return;

    const updatedPlayers = gameData.players.map((player: any) => 
      player.id === currentPlayer.id 
        ? { 
            ...player, 
            cards: player.cards.filter((c: any) => c.id !== cardId)
          }
        : player
    );

    const newRoundCards = [...gameData.currentRoundCards, { ...card, playerId: currentPlayer.id }];
    const nextPlayerId = getNextPlayer(gameData.currentTurn);
    const nextPlayer = updatedPlayers.find((p: any) => p.id === nextPlayerId);

    setGameData((prev: any) => ({
      ...prev,
      players: updatedPlayers,
      currentRoundCards: newRoundCards,
      currentTurn: nextPlayerId,
      gameMessage: `Turno de ${nextPlayer.name}`
    }));

    if (newRoundCards.length === 4) {
      setTimeout(() => {
        evaluateRound(newRoundCards, updatedPlayers);
      }, 2000);
    }
  };

  const evaluateRound = (roundCards: any[], players: any[]) => {
    const maxValue = Math.max(...roundCards.map(card => getTrucoCardValue(card)));
    const winningCards = roundCards.filter(card => getTrucoCardValue(card) === maxValue);

    let winnerId;
    let isTie = false;

    if (winningCards.length === 1) {
      winnerId = winningCards[0].playerId;
    } else {
      isTie = true;
      const firstPlayerOfRound = gameData.firstPlayerOfRound;
      // This logic is tricky. In case of a tie, the winner is the one who played earlier among the tied cards.
      // We need to check the order of play.
      const winningPlayerIdsInOrder = roundCards.filter(c => winningCards.some(wc => wc.id === c.id)).map(c => c.playerId);
      const winnerByHandOrder = gameData.players.map(p => p.id)
        .sort((a,b) => {
            const indexA = (a - gameData.handDealer + 4) % 4;
            const indexB = (b - gameData.handDealer + 4) % 4;
            return indexA - indexB;
        })
        .find(playerId => winningPlayerIdsInOrder.includes(playerId));

      winnerId = winnerByHandOrder;
      isTie = false;
    }
    
    const winnerPlayer = players.find(p => p.id === winnerId);

    const newCompletedRounds = [...gameData.completedRounds, { 
      cards: roundCards, 
      winner: winnerId,
      isTie: isTie,
      roundNumber: gameData.round
    }];

    let gameMessage;
    if (isTie) {
      gameMessage = '🤝 Ronda empatada';
    } else if (winnerPlayer) {
      gameMessage = `🏆 ${winnerPlayer.name} ganó la ronda`;
    }

    let nextTurn;
    if (isTie) {
      nextTurn = gameData.firstPlayerOfRound;
    } else {
      nextTurn = winnerId;
    }

    setGameData((prev: any) => ({
      ...prev,
      players,
      completedRounds: newCompletedRounds,
      currentTurn: nextTurn,
      round: prev.round + 1,
      roundWinner: winnerId,
      gameMessage: gameMessage,
      showRoundResult: true,
      isWaitingForBotAction: false,
      firstPlayerOfRound: nextTurn
    }));

    setTimeout(() => {
      const nextPlayer = players.find(p => p.id === nextTurn);
      setGameData((prev: any) => ({ 
          ...prev, 
          showRoundResult: false, 
          currentRoundCards: [],
          gameMessage: `Turno de ${nextPlayer.name}` 
      }));
      setTimeout(() => {
        checkHandEnd(newCompletedRounds, players);
      }, 1000);
    }, 3000);
  };

  const checkHandEnd = (completedRounds: any[], players: any[]) => {
    const teamAWins = completedRounds.filter(round => {
      if (round.isTie) return false;
      const winnerPlayer = players.find(p => p.id === round.winner);
      return winnerPlayer?.team === 'A';
    }).length;

    const teamBWins = completedRounds.filter(round => {
      if (round.isTie) return false;
      const winnerPlayer = players.find(p => p.id === round.winner);
      return winnerPlayer?.team === 'B';
    }).length;

    if (teamAWins === 2) {
      evaluateHand(completedRounds, players, 'A', 'Mano ganada por equipo Nosotros (2 rondas ganadas)');
      return;
    }
    
    if (teamBWins === 2) {
      evaluateHand(completedRounds, players, 'B', 'Mano ganada por equipo Ellos (2 rondas ganadas)');
      return;
    }

    if (completedRounds.length === 2) {
      if (teamAWins === 1 && teamBWins === 0 && completedRounds.some(r=>r.isTie)) {
        evaluateHand(completedRounds, players, 'A', 'Mano ganada por equipo Nosotros (1 ronda ganada, 1 empate)');
        return;
      }
      
      if (teamBWins === 1 && teamAWins === 0 && completedRounds.some(r=>r.isTie)) {
        evaluateHand(completedRounds, players, 'B', 'Mano ganada por equipo Ellos (1 ronda ganada, 1 empate)');
        return;
      }
      
      if (teamAWins === 1 && teamBWins === 1) {
        const nextPlayer = gameData.players.find((p: any) => p.id === gameData.currentTurn);
        setGameData((prev: any) => ({
          ...prev,
          gameMessage: `Empate 1-1. Turno de ${nextPlayer?.name}`,
          roundWinner: null
        }));
        return;
      }
      
      const nextPlayer = gameData.players.find((p: any) => p.id === gameData.currentTurn);
      setGameData((prev: any) => ({
        ...prev,
        gameMessage: `Dos empates. Turno de ${nextPlayer?.name}`,
        roundWinner: null
      }));
      return;
    }

    if (completedRounds.length === 3) {
      evaluateHandFinal(completedRounds, players);
      return;
    }

    const nextPlayer = gameData.players.find((p: any) => p.id === gameData.currentTurn);
    setGameData((prev: any) => ({
      ...prev,
      gameMessage: `Turno de ${nextPlayer?.name}`,
      roundWinner: null
    }));
  };

  const evaluateHandFinal = (completedRounds: any[], players: any[]) => {
    const teamAWins = completedRounds.filter(round => {
      if (round.isTie) return false;
      const winnerPlayer = players.find(p => p.id === round.winner);
      return winnerPlayer.team === 'A';
    }).length;

    const teamBWins = completedRounds.filter(round => {
      if (round.isTie) return false;
      const winnerPlayer = players.find(p => p.id === round.winner);
      return winnerPlayer.team === 'B';
    }).length;

    let handWinnerTeam = null;
    let message = '';

    if (teamAWins > teamBWins) {
      handWinnerTeam = 'A';
      message = 'Mano ganada por equipo Nosotros';
    } else if (teamBWins > teamAWins) {
      handWinnerTeam = 'B';
      message = 'Mano ganada por equipo Ellos';
    } else {
      const firstRound = completedRounds[0];
      if (firstRound.isTie) {
        const startingPlayer = gameData.players.find((p: any) => p.id === gameData.handDealer);
        handWinnerTeam = startingPlayer.team;
        message = 'Mano empatada - Gana quien empezó la mano';
      } else {
        const firstWinner = players.find(p => p.id === firstRound.winner);
        handWinnerTeam = firstWinner.team;
        message = 'Mano decidida por la primera ronda';
      }
    }

    evaluateHand(completedRounds, players, handWinnerTeam, message);
  };

  const evaluateHand = (completedRounds: any[], players: any[], handWinnerTeam: string, message: string) => {
    const pointsToAdd = gameData.trucoState.points;
    const newTeamPoints = gameData.teams[handWinnerTeam].points + pointsToAdd;

    setGameData((prev: any) => ({
      ...prev,
      teams: {
        ...prev.teams,
        [handWinnerTeam]: {
          ...prev.teams[handWinnerTeam],
          points: newTeamPoints
        }
      },
      handWinner: handWinnerTeam,
      gameMessage: `${message}! (+${pointsToAdd} puntos)`,
      gameFinished: newTeamPoints >= 30,
      showHandResult: true
    }));

    setTimeout(() => {
      setGameData((prev: any) => ({ ...prev, showHandResult: false }));
      
      if (newTeamPoints >= 30) {
        setGameData((prev: any) => ({
          ...prev,
          gameMessage: `🎉 ¡Juego terminado! Ganó el equipo ${handWinnerTeam === 'A' ? 'Nosotros' : 'Ellos'}`,
          showGameResult: true
        }));
      } else {
        setTimeout(() => {
          startShufflingAnimation();
        }, 2000);
      }
    }, 4000);
  };

  const startShufflingAnimation = () => {
    setGameData((prev: any) => ({
      ...prev,
      isShuffling: true,
      gameMessage: '🃏 Mezclando cartas...'
    }));

    setTimeout(() => {
      startNewHand();
    }, 3000);
  };

  const startNewHand = (isFirstHand = false) => {
    const deck = generateDeck();
    
    const nextDealer = isFirstHand ? 4 : (gameData.handDealer % 4) + 1;
    const nextFirstToPlay = (nextDealer % 4) + 1;
    
    const resetPlayers = gameData.players.map((player: any, index: number) => {
      const playerCards = deck.slice(index * 3, (index + 1) * 3);
      return {
        ...player,
        cards: playerCards,
        playedCards: [],
        envidoPoints: calculateEnvido(playerCards)
      };
    });

    const firstPlayerName = resetPlayers.find((p: any) => p.id === nextFirstToPlay)?.name;

    setGameData((prev: any) => ({
      ...prev,
      players: resetPlayers,
      hand: prev.hand + (isFirstHand ? 0 : 1),
      round: 1,
      currentRoundCards: [],
      completedRounds: [],
      envidoState: { active: false, currentBid: null, waitingFor: null, points: 0, declaredPoints: {}, canCant: true },
      trucoState: { active: false, level: 0, waitingFor: null, points: 1, canCant: true, lastCaller: null, accepted: false, turnToRespond: null },
      handWinner: null,
      roundWinner: null,
      currentTurn: nextFirstToPlay,
      firstPlayerOfRound: nextFirstToPlay,
      handDealer: nextDealer,
      isShuffling: false,
      isWaitingForBotAction: false,
      showRoundResult: false,
      showHandResult: false,
      showGameResult: false,
      gameMessage: `Turno de ${firstPlayerName}`
    }));
  };

  const startNewGame = () => {
    setGameData((prev: any) => ({
      ...prev,
      teams: {
        A: { points: 0, name: 'Nosotros' },
        B: { points: 0, name: 'Ellos' }
      },
      hand: 0,
      gameFinished: false,
    }));
    startNewHand(true);
  };

  const handleEnvido = () => {
    if (!gameData.envidoState.canCant || gameData.round > 1) return;
    
    const currentPlayer = gameData.players.find((p: any) => p.id === gameData.currentTurn);
    const waitingTeam = currentPlayer.team === 'A' ? 'B' : 'A';
    
    addChatMessage(currentPlayer.name, '¡Envido!');
    
    setGameData((prev: any) => ({
      ...prev,
      envidoState: {
        active: true,
        currentBid: 'envido',
        waitingFor: waitingTeam,
        points: 2,
        declaredPoints: {},
        canCant: false
      },
      gameMessage: 'Envido cantado - Esperando respuesta'
    }));
  };

  const handleRealEnvido = () => {
    if (!gameData.envidoState.active) return;
    
    addChatMessage('Tú', '¡Real Envido!');
    
    setGameData((prev: any) => ({
      ...prev,
      envidoState: {
        ...prev.envidoState,
        currentBid: 'real_envido',
        points: 5,
        waitingFor: prev.envidoState.waitingFor === 'A' ? 'B' : 'A'
      },
      gameMessage: 'Real Envido cantado - Esperando respuesta'
    }));
  };

  const handleFaltaEnvido = () => {
    if (!gameData.envidoState.active) return;
    
    const pointsToWin = Math.max(30 - gameData.teams.A.points, 30 - gameData.teams.B.points);
    
    addChatMessage('Tú', '¡Falta Envido!');
    
    setGameData((prev: any) => ({
      ...prev,
      envidoState: {
        ...prev.envidoState,
        currentBid: 'falta_envido',
        points: pointsToWin,
        waitingFor: prev.envidoState.waitingFor === 'A' ? 'B' : 'A'
      },
      gameMessage: 'Falta Envido cantado - Esperando respuesta'
    }));
  };

  const handleEnvidoResponse = (response: string) => {
    const respondingPlayer = gameData.players.find((p: any) => p.team === gameData.envidoState.waitingFor && p.isBot);
    const currentPlayer = gameData.players.find(p => p.id === gameData.currentTurn);

    let winnerTeam: 'A' | 'B';
    let pointsToAdd = 0;
    let message = '';
    
    if (response === 'quiero') {
      if (respondingPlayer) addChatMessage(respondingPlayer.name, 'Quiero');
      
      const playerTeamA = gameData.players.filter((p: any) => p.team === 'A');
      const playerTeamB = gameData.players.filter((p: any) => p.team === 'B');
      
      const maxA = Math.max(...playerTeamA.map((p: any) => p.envidoPoints));
      const maxB = Math.max(...playerTeamB.map((p: any) => p.envidoPoints));
      
      winnerTeam = maxA > maxB ? 'A' : 'B';
      pointsToAdd = gameData.envidoState.points;
      message = `Envido ganado por equipo ${winnerTeam === 'A' ? 'Nosotros' : 'Ellos'} (${winnerTeam === 'A' ? maxA : maxB} puntos) +${pointsToAdd}`;

    } else if (response === 'real_envido') {
      handleRealEnvido();
      return;
    } else if (response === 'falta_envido') {
      handleFaltaEnvido();
      return;
    } else { // No quiero
      if (respondingPlayer) addChatMessage(respondingPlayer.name, 'No quiero');
      
      winnerTeam = gameData.envidoState.waitingFor === 'A' ? 'B' : 'A';
      pointsToAdd = 1;
      message = `Envido no querido. +${pointsToAdd} para el equipo ${winnerTeam === 'A' ? 'Nosotros' : 'Ellos'}`;
    }

    setGameData((prev: any) => ({
        ...prev,
        teams: {
            ...prev.teams,
            [winnerTeam]: {
                ...prev.teams[winnerTeam],
                points: prev.teams[winnerTeam].points + pointsToAdd
            }
        },
        envidoState: { active: false, currentBid: null, waitingFor: null, points: 0, declaredPoints: {}, canCant: false },
        gameMessage: `${message}. Turno de ${currentPlayer.name}`
    }));
  };

  const handleTruco = () => {
    if (gameData.trucoState.accepted) return;
    if (gameData.trucoState.level > 0 && gameData.trucoState.turnToRespond !== 'A') return;
    
    const currentPlayer = gameData.players.find((p: any) => p.id === gameData.currentTurn);
    const waitingTeam = currentPlayer.team === 'A' ? 'B' : 'A';
    
    addChatMessage(currentPlayer.name, '¡Truco!');
    
    setGameData((prev: any) => ({
      ...prev,
      trucoState: {
        ...prev.trucoState,
        active: true,
        level: 1,
        waitingFor: waitingTeam,
        points: 2,
        lastCaller: currentPlayer.team,
        turnToRespond: waitingTeam,
      },
      gameMessage: 'Truco cantado - Esperando respuesta'
    }));
  };

  const handleRetruco = () => {
    if (!gameData.trucoState.accepted || gameData.trucoState.turnToRespond !== 'A' || gameData.trucoState.level !== 1) return;
    
    const callerTeam = 'A';
    const waitingTeam = 'B';
    
    addChatMessage('Tú', '¡Retruco!');
    
    setGameData((prev: any) => ({
      ...prev,
      trucoState: {
        ...prev.trucoState,
        active: true,
        accepted: false,
        level: 2,
        points: 3,
        waitingFor: waitingTeam,
        lastCaller: callerTeam,
        turnToRespond: waitingTeam,
      },
      gameMessage: 'Retruco cantado - Esperando respuesta'
    }));
  };

  const handleValeCuatro = () => {
    if (!gameData.trucoState.accepted || gameData.trucoState.turnToRespond !== 'A' || gameData.trucoState.level !== 2) return;
    
    const callerTeam = 'A';
    const waitingTeam = 'B';
    
    addChatMessage('Tú', '¡Vale Cuatro!');
    
    setGameData((prev: any) => ({
      ...prev,
      trucoState: {
        ...prev.trucoState,
        active: true,
        accepted: false,
        level: 3,
        points: 4,
        waitingFor: waitingTeam,
        lastCaller: callerTeam,
        turnToRespond: waitingTeam,
      },
      gameMessage: 'Vale Cuatro cantado - Esperando respuesta'
    }));
  };

  const handleTrucoResponse = (response: string) => {
    const respondingPlayer = gameData.players.find((p: any) => p.team === gameData.trucoState.waitingFor && p.isBot);
    const currentPlayer = gameData.players.find(p => p.id === gameData.currentTurn);
    
    if (response === 'quiero') {
      if (respondingPlayer) addChatMessage(respondingPlayer.name, 'Quiero');
      
      setGameData((prev: any) => ({
        ...prev,
        trucoState: { 
            ...prev.trucoState, 
            active: false,
            accepted: true,
            turnToRespond: prev.trucoState.lastCaller === 'A' ? 'B' : 'A',
        },
        gameMessage: `${prev.trucoState.level === 1 ? 'Truco' : prev.trucoState.level === 2 ? 'Retruco' : 'Vale Cuatro'} aceptado. Turno de ${currentPlayer.name}`
      }));
    } else if (response === 'retruco') {
      handleRetruco();
    } else if (response === 'vale4') {
      handleValeCuatro();
    } else { // No quiero
      if (respondingPlayer) addChatMessage(respondingPlayer.name, 'No quiero');
      
      const winnerTeam = gameData.trucoState.waitingFor === 'A' ? 'B' : 'A';
      const pointsToAdd = gameData.trucoState.level === 0 ? 1 : gameData.trucoState.level === 1 ? 1 : gameData.trucoState.points - 1;
      
      const newPoints = gameData.teams[winnerTeam].points + pointsToAdd;

      setGameData((prev: any) => ({
        ...prev,
        teams: {
          ...prev.teams,
          [winnerTeam]: {
            ...prev.teams[winnerTeam],
            points: newPoints
          }
        },
        trucoState: { active: false, level: 0, waitingFor: null, points: 1, canCant: true, lastCaller: null, accepted: false, turnToRespond: null },
        gameMessage: `${prev.trucoState.level === 1 ? 'Truco' : prev.trucoState.level === 2 ? 'Retruco' : 'Vale Cuatro'} no querido +${pointsToAdd}`,
        gameFinished: newPoints >= 30,
        showHandResult: true
      }));

      setTimeout(() => {
        setGameData((prev: any) => ({ ...prev, showHandResult: false }));
        if (newPoints < 30) {
            setTimeout(() => {
                startShufflingAnimation();
            }, 2000);
        } else {
             setGameData((prev: any) => ({
                ...prev,
                gameMessage: `🎉 ¡Juego terminado! Ganó el equipo ${winnerTeam === 'A' ? 'Nosotros' : 'Ellos'}`,
                showGameResult: true
            }));
        }
      }, 4000);
    }
  };

  const getPlayerByPosition = (position: string) => {
    return gameData.players.find((p: any) => p.position === position);
  };

  const CardComponent = ({ card, isBack = false, isPlayable = false, onClick, size = 'normal' }: { card: any, isBack?: boolean, isPlayable?: boolean, onClick?: () => void, size?: string }) => {
    const sizeClasses = size === 'small' 
      ? 'w-12 h-16 md:w-14 md:h-20' 
      : 'w-16 h-22 md:w-20 md:h-28';
    
    return (
      <div 
        className={`
          relative ${sizeClasses} rounded-lg border-2 cursor-pointer transition-all duration-300 shadow-lg
          ${isBack 
            ? 'bg-gradient-to-br from-red-800 to-red-600 border-red-500' 
            : 'bg-gradient-to-br from-white to-gray-50 border-gray-300'
          }
          ${isPlayable ? 'hover:scale-105 hover:shadow-2xl hover:border-yellow-400 hover:-translate-y-2' : ''}
          ${gameData.currentTurn === 1 && isPlayable ? 'ring-2 ring-yellow-400 ring-opacity-60' : ''}
          ${gameData.isShuffling ? 'animate-pulse' : ''}
        `}
        onClick={onClick}
      >
        {isBack ? (
          <div className="flex items-center justify-center h-full text-sm md:text-base">
            <span className="text-red-100">🃏</span>
          </div>
        ) : (
          <div className="h-full flex flex-col justify-between p-1 text-gray-800">
            <div className="text-xs md:text-sm font-bold">{card.name}</div>
            <div className="text-center flex-1 flex items-center justify-center">
              <div className="text-lg md:text-2xl">{suits[card.suit] && suits[card.suit].symbol}</div>
            </div>
            <div className="text-xs md:text-sm font-bold transform rotate-180 self-end">{card.name}</div>
          </div>
        )}
      </div>
    );
  };

  const ShufflingAnimation = () => {
    if (!gameData.isShuffling) return null;
    
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-black/30 backdrop-blur-md rounded-2xl p-8 border border-yellow-400/30 text-center">
          <div className="flex justify-center gap-2 mb-4">
            {[...Array(5)].map((_, i) => (
              <div 
                key={i}
                className="w-16 h-22 md:w-20 md:h-28 bg-gradient-to-br from-red-800 to-red-600 border-2 border-red-500 rounded-lg flex items-center justify-center animate-bounce"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <span className="text-red-100 text-lg">🃏</span>
              </div>
            ))}
          </div>
          <h3 className="text-white text-xl font-bold mb-2">Mezclando cartas...</h3>
          <p className="text-yellow-300">Preparando nueva mano</p>
        </div>
      </div>
    );
  };

  const RoundResultModal = () => {
    if (!gameData.showRoundResult) return null;
    
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-black/30 backdrop-blur-md rounded-2xl p-8 border border-yellow-400/30 text-center max-w-md mx-4">
          <div className="text-6xl mb-4">
            {gameData.roundWinner ? '🏆' : '🤝'}
          </div>
          <h3 className="text-white text-2xl font-bold mb-4">
            {gameData.gameMessage}
          </h3>
          <div className="text-yellow-300 text-lg">
            Ronda {gameData.round - 1} completada
          </div>
        </div>
      </div>
    );
  };

  const HandResultModal = () => {
    if (!gameData.showHandResult) return null;
    
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-black/30 backdrop-blur-md rounded-2xl p-8 border border-yellow-400/30 text-center max-w-md mx-4">
          <div className="text-6xl mb-4">
            {gameData.handWinner === 'A' ? '🎉' : '😔'}
          </div>
          <h3 className="text-white text-2xl font-bold mb-4">
            {gameData.gameMessage}
          </h3>
          <div className="text-yellow-300 text-lg mb-4">
            Mano {gameData.hand} finalizada
          </div>
          <div className="flex justify-center gap-4">
            <div className="bg-blue-600 px-4 py-2 rounded-lg text-center">
              <div className="text-white font-bold text-xl">{gameData.teams.A.points}</div>
              <div className="text-blue-200 text-sm">Nosotros</div>
            </div>
            <div className="text-white font-bold text-2xl self-center">VS</div>
            <div className="bg-red-600 px-4 py-2 rounded-lg text-center">
              <div className="text-white font-bold text-xl">{gameData.teams.B.points}</div>
              <div className="text-red-200 text-sm">Ellos</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const GameResultModal = () => {
    if (!gameData.showGameResult) return null;
    
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-black/30 backdrop-blur-md rounded-2xl p-8 border border-yellow-400/30 text-center max-w-md mx-4">
          <div className="text-8xl mb-6">
            {gameData.handWinner === 'A' ? '🎉' : '😔'}
          </div>
          <h3 className="text-white text-3xl font-bold mb-4">
            ¡Juego Terminado!
          </h3>
          <div className="text-yellow-300 text-xl mb-6">
            Ganó el equipo {gameData.handWinner === 'A' ? 'Nosotros' : 'Ellos'}
          </div>
          <div className="flex justify-center gap-4 mb-6">
            <div className="bg-blue-600 px-6 py-3 rounded-lg text-center">
              <div className="text-white font-bold text-2xl">{gameData.teams.A.points}</div>
              <div className="text-blue-200">Nosotros</div>
            </div>
            <div className="text-white font-bold text-3xl self-center">VS</div>
            <div className="bg-red-600 px-6 py-3 rounded-lg text-center">
              <div className="text-white font-bold text-2xl">{gameData.teams.B.points}</div>
              <div className="text-red-200">Ellos</div>
            </div>
          </div>
          <div className="flex gap-3 justify-center">
            <button 
              onClick={startNewGame}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-lg transition-all font-semibold text-lg"
            >
              Nueva Partida
            </button>
            <button 
              onClick={onBackToLobby}
              className="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white px-6 py-3 rounded-lg transition-all font-semibold text-lg"
            >
              Volver al Lobby
            </button>
          </div>
        </div>
      </div>
    );
  };

  const ActionButtons = () => {
    const currentPlayer = gameData.players.find((p: any) => p.id === gameData.currentTurn);
    const isPlayerTurn = currentPlayer && !currentPlayer.isBot;
    const playerTeam = 'A';

    if (gameData.gameFinished && !gameData.showGameResult) {
      return (
        <div className="bg-black/30 backdrop-blur-md rounded-xl p-3 border border-yellow-400/30">
          <div className="text-center">
            <h4 className="text-white font-semibold mb-2">🎉 ¡Juego Terminado!</h4>
            <div className="flex gap-2 justify-center">
              <button 
                onClick={startNewGame}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-lg transition-all font-semibold text-sm"
              >
                Nueva Partida
              </button>
              <button 
                onClick={onBackToLobby}
                className="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white px-4 py-2 rounded-lg transition-all font-semibold text-sm"
              >
                Volver al Lobby
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (gameData.envidoState.active && gameData.envidoState.waitingFor === playerTeam) {
      return (
        <div className="bg-black/30 backdrop-blur-md rounded-xl p-3 border border-yellow-400/30">
          <h4 className="text-white font-semibold mb-2 text-center text-sm">
            Responder al {gameData.envidoState.currentBid === 'envido' ? 'Envido' : gameData.envidoState.currentBid === 'real_envido' ? 'Real Envido' : 'Falta Envido'}:
          </h4>
          <div className="flex gap-1 flex-wrap justify-center">
            <button 
              onClick={() => {
                addChatMessage('Tú', 'Quiero');
                handleEnvidoResponse('quiero');
              }}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg transition-all text-xs font-semibold min-w-[70px]"
            >
              Quiero
            </button>
            <button 
              onClick={() => {
                addChatMessage('Tú', 'No quiero');
                handleEnvidoResponse('no_quiero');
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg transition-all text-xs font-semibold min-w-[70px]"
            >
              No Quiero
            </button>
            {gameData.envidoState.currentBid === 'envido' && (
              <button 
                onClick={handleRealEnvido}
                className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg transition-all text-xs font-semibold min-w-[70px]"
              >
                Real Envido
              </button>
            )}
            {(gameData.envidoState.currentBid === 'envido' || gameData.envidoState.currentBid === 'real_envido') && (
              <button 
                onClick={handleFaltaEnvido}
                className="bg-orange-600 hover:bg-orange-700 text-white px-3 py-2 rounded-lg transition-all text-xs font-semibold min-w-[70px]"
              >
                Falta Envido
              </button>
            )}
          </div>
        </div>
      );
    }

    if (gameData.trucoState.active && gameData.trucoState.waitingFor === playerTeam) {
      return (
        <div className="bg-black/30 backdrop-blur-md rounded-xl p-3 border border-yellow-400/30">
          <h4 className="text-white font-semibold mb-2 text-center text-sm">
            Responder al {gameData.trucoState.level === 1 ? 'Truco' : gameData.trucoState.level === 2 ? 'Retruco' : 'Vale Cuatro'}:
          </h4>
          <div className="flex gap-1 flex-wrap justify-center">
            <button 
              onClick={() => {
                addChatMessage('Tú', 'Quiero');
                handleTrucoResponse('quiero');
              }}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg transition-all text-xs font-semibold min-w-[70px]"
            >
              Quiero
            </button>
            <button 
              onClick={() => {
                addChatMessage('Tú', 'No quiero');
                handleTrucoResponse('no_quiero');
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg transition-all text-xs font-semibold min-w-[70px]"
            >
              No Quiero
            </button>
            {gameData.trucoState.level === 1 && (
              <button 
                onClick={handleRetruco}
                className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-2 rounded-lg transition-all text-xs font-semibold min-w-[70px]"
              >
                Retruco
              </button>
            )}
            {gameData.trucoState.level === 2 && (
              <button 
                onClick={handleValeCuatro}
                className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg transition-all text-xs font-semibold min-w-[70px]"
              >
                Vale Cuatro
              </button>
            )}
          </div>
        </div>
      );
    }
    
    // Player can raise the bet
    if (gameData.trucoState.accepted && gameData.trucoState.turnToRespond === playerTeam) {
         return (
            <div className="bg-black/30 backdrop-blur-md rounded-xl p-3 border border-yellow-400/30">
                <h4 className="text-white font-semibold mb-2 text-center text-sm">
                    Subir apuesta:
                </h4>
                <div className="flex gap-1 flex-wrap justify-center">
                   {gameData.trucoState.level === 1 && (
                      <button 
                        onClick={handleRetruco}
                        className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-2 rounded-lg transition-all text-xs font-semibold min-w-[70px]"
                      >
                        Retruco
                      </button>
                    )}
                    {gameData.trucoState.level === 2 && (
                      <button 
                        onClick={handleValeCuatro}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg transition-all text-xs font-semibold min-w-[70px]"
                      >
                        Vale Cuatro
                      </button>
                    )}
                </div>
            </div>
         )
    }

    return null;
  };

  const PlayerSection = ({ player, position }: { player: any, position: string }) => {
    const isCurrentTurn = gameData.currentTurn === player.id;
    const isDealer = gameData.handDealer === player.id;
    
    return (
      <div className={`
        bg-black/30 backdrop-blur-md rounded-xl p-3 border transition-all
        ${position === 'bottom' ? 'border-blue-400/50 bg-blue-500/10' : 'border-yellow-400/30'}
        ${isCurrentTurn ? 'ring-2 ring-yellow-400/60 shadow-lg' : ''}
      `}>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center relative">
            <span className="text-white text-sm font-bold">{player.name[0]}</span>
            {isDealer && <span className="absolute -top-1 -right-1 text-xs bg-orange-500 rounded-full h-4 w-4 flex items-center justify-center">D</span>}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-1">
              <span className="text-white font-semibold text-sm">{player.name}</span>
              {isCurrentTurn && <span className="text-yellow-400 text-sm">👑</span>}
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className={`text-xs px-2 py-1 rounded-full ${player.team === 'A' ? 'bg-blue-600' : 'bg-red-600'} text-white`}>
                {player.team}
              </span>
            </div>
            {!player.isBot && (
              <div className="text-sm text-slate-300">
                Envido: {player.envidoPoints} pts
              </div>
            )}
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap justify-center">
            {player.isBot ? (
              player.cards.map((_: any, i: number) => (
                <CardComponent key={`hand-${i}`} card={{}} isBack={true} size="small" />
              ))
            ) : (
              player.cards.map((card: any) => (
                <CardComponent 
                  key={card.id} 
                  card={card} 
                  isPlayable={isCurrentTurn && 
                             !gameData.envidoState.active && 
                             !gameData.trucoState.active && 
                             !gameData.gameFinished && 
                             !gameData.isShuffling &&
                             !gameData.showRoundResult &&
                             !gameData.showHandResult &&
                             !gameData.showGameResult}
                  onClick={() => playCard(card.id)}
                  size="small"
                />
              ))
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex flex-col">
      <ShufflingAnimation />
      <RoundResultModal />
      <HandResultModal />
      <GameResultModal />
      <MiniChat 
        user={user} 
        chatMessages={chatMessages} 
        onSendMessage={(message) => addChatMessage(user.name, message)} 
      />
      
      <div className="bg-black/30 backdrop-blur-md p-3 border-b border-yellow-400/30 flex-shrink-0">
        <div className="flex justify-between items-center mb-3">
          <button 
            onClick={onBackToLobby}
            className="text-white bg-black/20 hover:bg-black/30 px-3 py-2 rounded-lg transition-all border border-yellow-400/30 text-sm"
          >
            ← Lobby
          </button>
          
          <div className="flex items-center gap-3">
            <div className="bg-black/20 px-3 py-2 rounded-lg border border-yellow-400/30">
              <span className="text-white font-semibold text-sm">M{gameData.hand} R{gameData.round > 3 ? 3 : gameData.round}</span>
            </div>
            <div className="bg-black/20 px-3 py-2 rounded-lg border border-yellow-400/30">
              <span className="text-white font-semibold text-lg">{gameData.trump.symbol}</span>
            </div>
          </div>
          
          <div className="flex gap-3">
            <div className="bg-blue-600 px-3 py-2 rounded-lg text-center">
              <div className="text-white font-bold text-lg">{gameData.teams.A.points}</div>
              <div className="text-blue-200 text-xs">Nosotros</div>
            </div>
            <div className="text-white font-bold text-lg self-center">VS</div>
            <div className="bg-red-600 px-3 py-2 rounded-lg text-center">
              <div className="text-white font-bold text-lg">{gameData.teams.B.points}</div>
              <div className="text-red-200 text-xs">Ellos</div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="bg-gradient-to-r from-yellow-600 to-orange-700 px-4 py-2 rounded-lg">
            <span className="text-white text-sm font-medium">{gameData.gameMessage}</span>
          </div>
          
          <div className="flex gap-2">
            {gameData.currentTurn === 1 && 
             !gameData.trucoState.accepted &&
             !gameData.envidoState.active && 
             !gameData.trucoState.active && 
             !gameData.isShuffling && 
             !gameData.showRoundResult && 
             !gameData.showHandResult && 
             !gameData.showGameResult && 
             !gameData.gameFinished && (
              <>
                {gameData.round === 1 && gameData.envidoState.canCant && (
                  <button 
                    onClick={handleEnvido}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-all text-sm font-semibold"
                  >
                    Envido
                  </button>
                )}
                {gameData.trucoState.canCant && gameData.trucoState.level === 0 && (
                  <button 
                    onClick={handleTruco}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg transition-all text-sm font-semibold"
                  >
                    Truco
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 p-3 space-y-3 overflow-y-auto">
        <PlayerSection player={getPlayerByPosition('top')} position="top" />
        
        <div className="grid grid-cols-2 gap-3">
          <PlayerSection player={getPlayerByPosition('left')} position="left" />
          <PlayerSection player={getPlayerByPosition('right')} position="right" />
        </div>
        
        <div className="bg-black/30 backdrop-blur-md rounded-xl p-4 border border-yellow-400/30">
            <div className="text-center text-white mb-3 font-semibold text-lg">Mesa</div>
            <div className="flex justify-center gap-3 flex-wrap min-h-[100px] items-center">
              {gameData.currentRoundCards.map((card, i) => (
                <div key={i} className="text-center">
                  <CardComponent card={card} />
                  <div className="text-sm text-slate-300 mt-2">
                    {gameData.players.find(p => p.id === card.playerId)?.name}
                  </div>
                </div>
              ))}
            </div>
          </div>

        {gameData.completedRounds.length > 0 && (
          <div className="bg-black/20 backdrop-blur-md rounded-xl p-4 border border-yellow-400/20">
            <h4 className="text-white font-semibold mb-3 text-lg">Todas las Rondas:</h4>
            <div className="space-y-4">
              {gameData.completedRounds.map((round, roundIndex) => (
                <div key={roundIndex} className="bg-black/30 rounded-lg p-4 border border-yellow-400/20">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-bold">{roundIndex + 1}</span>
                      </div>
                      <div className="text-white font-semibold">Ronda {roundIndex + 1}</div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      round.isTie 
                        ? 'bg-gray-600 text-gray-200' 
                        : 'bg-green-600 text-green-100'
                    }`}>
                      {round.isTie ? '🤝 Empate' : `🏆 ${gameData.players.find(p => p.id === round.winner)?.name}`}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-2">
                    {round.cards.map((card, cardIndex) => (
                      <div key={cardIndex} className="text-center">
                        <CardComponent card={card} size="small" />
                        <div className="text-xs text-slate-300 mt-1">
                          {gameData.players.find(p => p.id === card.playerId)?.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <ActionButtons />
        
        <PlayerSection player={getPlayerByPosition('bottom')} position="bottom" />
      </div>
    </div>
  );
};

export default TrucoApp;
