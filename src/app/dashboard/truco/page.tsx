
"use client";

import React, { useState, useEffect, useCallback, useMemo, useReducer } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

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
        <GameLobby onStartGame={() => { alert("El juego comenzará próximamente."); }} />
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


export default TrucoApp;
