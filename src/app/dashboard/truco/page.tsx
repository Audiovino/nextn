
"use client";

import React, { useState, useEffect } from 'react';

const TrucoApp = () => {
  const [user, setUser] = useState<{name: string, email: string, company: string, avatar: string} | null>(null);
  const [gameState, setGameState] = useState('lobby');
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const checkExistingSession = () => {
      try {
        const existingUser = JSON.parse(localStorage.getItem('encaprop_user') || 'null');
        if (existingUser) {
          setUser(existingUser);
        }
      } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        localStorage.removeItem('encaprop_user');
      }
      setIsLoading(false);
    };
    
    setTimeout(checkExistingSession, 800);
  }, []);

  const handleLogin = (userData: {name: string, email: string, company: string, avatar: string}) => {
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
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
          <div className="flex items-center space-x-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
            <span className="text-white text-lg">Verificando sesión...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      <Header user={user} onLogout={handleLogout} />
      {gameState === 'lobby' ? (
        <GameLobby onStartGame={() => setGameState('game')} />
      ) : (
        <TrucoGame onBackToLobby={() => setGameState('lobby')} />
      )}
    </div>
  );
};

const LoginScreen = ({ onLogin }: {onLogin: (userData: any) => void}) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    company: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userData = {
      name: formData.email.split('@')[0],
      email: formData.email,
      company: formData.company,
      avatar: "👤"
    };
    onLogin(userData);
  };

  const handleGoogleLogin = () => {
    const userData = {
      name: "Usuario Demo",
      email: "demo@encaprop.com",
      company: "EncaProp S.A.",
      avatar: "👤"
    };
    onLogin(userData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width=%2260%22%20height=%2260%22%20viewBox=%220%200%2060%2060%22%20xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg%20fill=%22none%22%20fill-rule=%22evenodd%22%3E%3Cg%20fill=%22%239C92AC%22%20fill-opacity=%220.1%22%3E%3Ccircle%20cx=%2260%22%20cy=%2260%22%20r=%2250%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>
      
      <div className="relative bg-white/10 backdrop-blur-xl rounded-3xl p-8 w-full max-w-md border border-white/20 shadow-2xl">
        <div className="text-center mb-8">
          <div className="inline-block p-3 bg-blue-500/20 rounded-full mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">EP</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">EncaProp</h1>
          <p className="text-slate-300 text-lg">
            {isRegistering ? 'Crear cuenta' : 'Iniciar Sesión'}
          </p>
          <p className="text-sm text-slate-400 mt-2">
            {isRegistering ? 'Ingresá tus datos para empezar a conectar.' : 'Accedé a tu cuenta para continuar.'}
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
            <input 
              type="email" 
              placeholder="tu@email.com"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full p-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Contraseña</label>
            <input 
              type="password" 
              placeholder="Mínimo 8 caracteres, 1 número y 1 símbolo."
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full p-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
              required
            />
          </div>
          
          {isRegistering && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Inmobiliaria / Red Asociada</label>
              <input 
                type="text" 
                placeholder="Ej: MegaCasas S.A."
                value={formData.company}
                onChange={(e) => setFormData({...formData, company: e.target.value})}
                className="w-full p-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
                required
              />
            </div>
          )}
          
          {isRegistering && (
            <div className="flex items-center">
              <input type="checkbox" id="terms" className="mr-3 rounded" required />
              <label htmlFor="terms" className="text-sm text-slate-300">
                Acepto los <span className="text-blue-400 underline cursor-pointer">términos y condiciones</span>
              </label>
            </div>
          )}
          
          <button 
            type="submit"
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-4 rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg"
          >
            {isRegistering ? 'Crear cuenta' : 'Ingresar'}
          </button>
        </form>
        
        <button 
          onClick={handleGoogleLogin}
          className="w-full bg-white/10 hover:bg-white/20 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-3 border border-white/20 transition-all duration-200 transform hover:scale-[1.02] mb-6"
        >
          <div className="w-5 h-5 bg-white rounded-sm flex items-center justify-center">
            <span className="text-blue-600 font-bold text-xs">G</span>
          </div>
          Registrarse con Google
        </button>
        
        <p className="text-center text-sm text-slate-400">
          {isRegistering ? '¿Ya tenés una cuenta?' : '¿No tenés una cuenta?'} 
          <button 
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-blue-400 hover:text-blue-300 ml-1 underline"
          >
            {isRegistering ? 'Ingresar' : 'Crear cuenta'}
          </button>
        </p>
      </div>
    </div>
  );
};

const Header = ({ user, onLogout }: { user: any, onLogout: () => void }) => (
  <div className="bg-black/20 backdrop-blur-md border-b border-white/10 p-4">
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold">EP</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">EncaProp</h1>
            <span className="text-xs text-blue-300">Gaming Platform</span>
          </div>
        </div>
        <div className="bg-green-500/20 border border-green-400/30 px-3 py-1 rounded-full">
          <span className="text-green-300 text-sm font-medium">🎮 EncaTruco</span>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="text-white font-medium text-sm">{user.name}</div>
          <div className="text-slate-300 text-xs">{user.company}</div>
        </div>
        <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-400/30">
          <span className="text-blue-300">👤</span>
        </div>
        <button 
          onClick={onLogout}
          className="bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-400/30 px-3 py-2 rounded-lg transition-all text-sm"
        >
          Salir
        </button>
      </div>
    </div>
  </div>
);

const GameLobby = ({ onStartGame }: { onStartGame: () => void }) => (
  <div className="p-6 max-w-4xl mx-auto">
    <div className="text-center mb-8">
      <h2 className="text-4xl font-bold text-white mb-4">Sala de Truco</h2>
      <p className="text-slate-300 text-lg">¡Bienvenido! Elegí tu modalidad de juego.</p>
    </div>
    
    <div className="grid md:grid-cols-3 gap-6 mb-8">
      {/* Crear Sala */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:border-yellow-400/50 transition-all duration-300 group cursor-pointer">
        <div className="text-center">
          <div className="w-16 h-16 bg-yellow-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
            <span className="text-3xl">🎯</span>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Crear Sala</h3>
          <p className="text-slate-300 text-sm mb-4">Invita amigos y configura tu partida personalizada</p>
          <button 
            onClick={onStartGame}
            className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black font-bold py-3 rounded-xl transition-all"
          >
            Crear Sala
          </button>
        </div>
      </div>
      
      {/* Unirse a Sala */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:border-blue-400/50 transition-all duration-300 group cursor-pointer">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
            <span className="text-3xl">🔍</span>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Unirse a Sala</h3>
          <p className="text-slate-300 text-sm mb-4">Busca salas disponibles o usa un código de invitación</p>
          <button 
            onClick={onStartGame}
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-3 rounded-xl transition-all"
          >
            Buscar Salas
          </button>
        </div>
      </div>
      
      {/* Jugar con IA */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:border-purple-400/50 transition-all duration-300 group cursor-pointer">
        <div className="text-center">
          <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
            <span className="text-3xl">🤖</span>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Jugar con IA</h3>
          <p className="text-slate-300 text-sm mb-4">Practica contra bots inteligentes en modo demo</p>
          <button 
            onClick={onStartGame}
            className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-bold py-3 rounded-xl transition-all"
          >
            Iniciar Demo
          </button>
        </div>
      </div>
    </div>
    
    {/* Estadísticas */}
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
      <h3 className="text-xl font-bold text-white mb-4">Estadísticas</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-400">12</div>
          <div className="text-sm text-slate-300">Partidas Jugadas</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-400">8</div>
          <div className="text-sm text-slate-300">Victorias</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-400">67%</div>
          <div className="text-sm text-slate-300">Win Rate</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-400">1,250</div>
          <div className="text-sm text-slate-300">Puntos</div>
        </div>
      </div>
    </div>
  </div>
);

type CardType = { id: string; value: number; suit: string; name: string; display: string; };
type PlayerType = { id: number; name: string; position: string; cards: CardType[]; isBot: boolean; points: number; status: string; };

const TrucoGame = ({ onBackToLobby }: { onBackToLobby: () => void }) => {
  const [gameData, setGameData] = useState<{
    players: PlayerType[];
    currentTurn: number;
    round: number;
    playedCards: (CardType & { playerId: number })[];
    trump: { suit: string; symbol: string; };
    gameMessage: string;
    gameScore: { team1: number; team2: number; };
  }>({
    players: [
      { id: 1, name: 'Tú', position: 'bottom', cards: [], isBot: false, points: 0, status: 'online' },
      { id: 2, name: 'Ana', position: 'top', cards: [], isBot: true, points: 0, status: 'online' },
      { id: 3, name: 'Carlos', position: 'right', cards: [], isBot: true, points: 0, status: 'online' },
      { id: 4, name: 'María', position: 'left', cards: [], isBot: true, points: 0, status: 'online' }
    ],
    currentTurn: 1,
    round: 1,
    playedCards: [],
    trump: { suit: 'oro', symbol: '🪙' },
    gameMessage: 'Tu turno - Selecciona una carta',
    gameScore: { team1: 0, team2: 0 }
  });

  const suits: {[key: string]: { symbol: string, color: string, name: string }} = {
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
    const deck: CardType[] = [];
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

  useEffect(() => {
    const deck = generateDeck();
    const updatedPlayers = gameData.players.map((player, index) => ({
      ...player,
      cards: deck.slice(index * 3, (index + 1) * 3)
    }));
    
    setGameData(prev => ({ ...prev, players: updatedPlayers }));
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playCard = (cardId: string) => {
    const currentPlayer = gameData.players.find(p => p.id === gameData.currentTurn);
    if (!currentPlayer || currentPlayer.isBot) return;

    const card = currentPlayer.cards.find(c => c.id === cardId);
    if (!card) return;

    const newPlayedCards = [...gameData.playedCards, { ...card, playerId: currentPlayer.id }];
    const updatedPlayers = gameData.players.map(player => 
      player.id === currentPlayer.id 
        ? { ...player, cards: player.cards.filter(c => c.id !== cardId) }
        : player
    );

    setGameData(prev => ({
      ...prev,
      players: updatedPlayers,
      playedCards: newPlayedCards,
      currentTurn: prev.currentTurn === 4 ? 1 : prev.currentTurn + 1,
      gameMessage: 'Esperando otros jugadores...'
    }));

    setTimeout(() => {
      simulateBotPlays(newPlayedCards, updatedPlayers);
    }, 1000);
  };

  const simulateBotPlays = (currentPlayedCards: (CardType & { playerId: number })[], currentPlayers: PlayerType[]) => {
    let playedCards = [...currentPlayedCards];
    let players = [...currentPlayers];
    let turn = gameData.currentTurn === 4 ? 1 : gameData.currentTurn + 1;

    const interval = setInterval(() => {
      if (playedCards.length >= 4) {
        clearInterval(interval);
        evaluateRound(playedCards, players);
        return;
      }

      const currentPlayer = players.find(p => p.id === turn);
      if (currentPlayer && currentPlayer.isBot && currentPlayer.cards.length > 0) {
        const randomCard = currentPlayer.cards[Math.floor(Math.random() * currentPlayer.cards.length)];
        playedCards.push({ ...randomCard, playerId: currentPlayer.id });
        
        players = players.map(player => 
          player.id === currentPlayer.id 
            ? { ...player, cards: player.cards.filter(c => c.id !== randomCard.id) }
            : player
        );

        setGameData(prev => ({
          ...prev,
          players,
          playedCards,
          currentTurn: turn === 4 ? 1 : turn + 1,
          gameMessage: `${currentPlayer.name} jugó ${randomCard.display}`
        }));
      }

      turn = turn === 4 ? 1 : turn + 1;
      if (turn > 4) turn = 1;

    }, 1500);
  };

  const evaluateRound = (playedCards: (CardType & { playerId: number })[], players: PlayerType[]) => {
    const winner = playedCards.reduce((prev, current) => 
      current.value > prev.value ? current : prev
    );
    
    const winnerPlayer = players.find(p => p.id === winner.playerId);
    if (!winnerPlayer) return;

    const updatedPlayers = players.map(player => 
      player.id === winner.playerId 
        ? { ...player, points: player.points + 1 }
        : player
    );

    setGameData(prev => ({
      ...prev,
      players: updatedPlayers,
      playedCards: [],
      currentTurn: winner.playerId,
      round: prev.round + 1,
      gameMessage: `🏆 ${winnerPlayer.name} ganó la ronda`
    }));

    setTimeout(() => {
      setGameData(prev => ({
        ...prev,
        gameMessage: 'Nueva ronda - Tu turno'
      }));
    }, 2000);
  };

  const getPlayerByPosition = (position: string) => {
    return gameData.players.find(p => p.position === position);
  };

  const getPlayedCardForPlayer = (playerId: number) => {
    return gameData.playedCards.find(card => card.playerId === playerId);
  };

  const CardComponent = ({ card, isBack = false, isPlayable = false, onClick }: { card: Partial<CardType>, isBack?: boolean, isPlayable?: boolean, onClick?: () => void }) => (
    <div 
      className={`
        relative w-14 h-20 rounded-xl border-2 cursor-pointer transition-all duration-300 shadow-lg
        ${isBack 
          ? 'bg-gradient-to-br from-red-800 to-red-600 border-red-500' 
          : `bg-gradient-to-br from-white to-gray-50 border-gray-300`
        }
        ${isPlayable ? 'hover:scale-105 hover:shadow-2xl hover:border-yellow-400 hover:-translate-y-2' : ''}
        ${gameData.currentTurn === 1 && isPlayable ? 'ring-2 ring-yellow-400 ring-opacity-60' : ''}
      `}
      onClick={onClick}
    >
      {isBack ? (
        <div className="flex items-center justify-center h-full text-lg">
          <span className="text-red-100">🃏</span>
        </div>
      ) : (
        <div className="h-full flex flex-col justify-between p-2 text-gray-800">
          <div className="text-sm font-bold">{card.name}</div>
          <div className="text-center flex-1 flex items-center justify-center">
            <div className="text-2xl">{card.suit ? suits[card.suit]?.symbol : ''}</div>
          </div>
          <div className="text-sm font-bold transform rotate-180 self-end">{card.name}</div>
        </div>
      )}
    </div>
  );

  const PlayerSection = ({ player, position }: { player?: PlayerType, position: string }) => {
    if (!player) return null;
    const playedCard = getPlayedCardForPlayer(player.id);
    
    return (
      <div className={`
        bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 transition-all
        ${position === 'bottom' ? 'border-blue-400/50 bg-blue-500/10' : ''}
        ${gameData.currentTurn === player.id ? 'ring-2 ring-yellow-400/60 shadow-lg' : ''}
      `}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-bold">{player.name[0]}</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-white font-semibold">{player.name}</span>
              {gameData.currentTurn === player.id && <span className="text-yellow-400">👑</span>}
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs bg-blue-600 px-2 py-1 rounded-full text-white">{player.points} pts</span>
            </div>
          </div>
        </div>
        
        <div className="flex gap-2 mb-3 min-h-[5.5rem] items-center">
          {player.isBot ? (
            player.cards.map((_, i) => (
              <CardComponent key={i} card={{}} isBack={true} />
            ))
          ) : (
            player.cards.map(card => (
              <CardComponent 
                key={card.id} 
                card={card} 
                isPlayable={gameData.currentTurn === player.id}
                onClick={() => playCard(card.id)}
              />
            ))
          )}
        </div>
        
        {playedCard && (
          <div className="bg-black/20 rounded-lg p-2">
            <div className="text-xs text-slate-300 mb-2">Carta jugada:</div>
            <CardComponent card={playedCard} />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900">
      {/* Header del juego */}
      <div className="bg-black/20 backdrop-blur-md p-4 border-b border-white/10">
        <div className="flex justify-between items-center">
          <button 
            onClick={onBackToLobby}
            className="text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-all border border-white/20"
          >
            ← Volver al Lobby
          </button>
          
          <div className="flex items-center gap-6">
            <div className="bg-white/10 px-4 py-2 rounded-lg border border-white/20">
              <span className="text-white font-semibold">Triunfo: {gameData.trump.symbol}</span>
            </div>
            <div className="bg-white/10 px-4 py-2 rounded-lg border border-white/20">
              <span className="text-white font-semibold">Ronda {gameData.round}</span>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-green-600 to-green-700 px-4 py-2 rounded-lg">
            <span className="text-white text-sm font-medium">{gameData.gameMessage}</span>
          </div>
        </div>
      </div>

      {/* Mesa de juego */}
      <div className="p-4 space-y-4">
        {/* Jugador Norte */}
        <PlayerSection player={getPlayerByPosition('top')} position="top" />
        
        {/* Jugadores Este y Oeste */}
        <div className="grid grid-cols-2 gap-4">
          <PlayerSection player={getPlayerByPosition('left')} position="left" />
          <PlayerSection player={getPlayerByPosition('right')} position="right" />
        </div>
        
        {/* Centro - Cartas jugadas */}
        {gameData.playedCards.length > 0 && (
          <div className="bg-black/30 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <div className="text-center text-white mb-4 font-semibold">Mesa de Juego</div>
            <div className="flex justify-center gap-4 flex-wrap">
              {gameData.playedCards.map((card, i) => (
                <div key={i} className="text-center">
                  <CardComponent card={card} />
                  <div className="text-xs text-slate-300 mt-2">
                    {gameData.players.find(p => p.id === card.playerId)?.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Jugador Usuario (abajo) */}
        <PlayerSection player={getPlayerByPosition('bottom')} position="bottom" />
      </div>
    </div>
  );
};

export default TrucoApp;
