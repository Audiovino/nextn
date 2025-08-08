
"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from "@/context/AuthContext";
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { playCard, endHand } from '@/lib/truco-logic';

const salaId = 'sala123'; // Static sala ID for this demo

// --- Components ---

const CardComponent = ({ card, onClick, isPlayable }: { card: string, onClick: () => void, isPlayable: boolean }) => (
    <div
        className={`
            w-16 h-24 rounded-lg border-2 bg-white text-black flex flex-col justify-center items-center p-1
            cursor-pointer transition-all duration-200 shadow-md
            ${isPlayable ? 'border-yellow-400 hover:scale-105 hover:shadow-xl' : 'border-gray-400 opacity-80'}
        `}
        onClick={onClick}
    >
        <span className="text-sm font-bold">{card}</span>
    </div>
);

const PlayerHand = ({ name, cards, playedCards, onCardPlay, isMyTurn }: { name: string, cards: string[], playedCards: string[], onCardPlay: (card: string) => void, isMyTurn: boolean }) => {
    const availableCards = cards.filter(c => !playedCards.includes(c));
    return (
        <div className="bg-green-800/50 p-3 rounded-lg border border-green-600">
            <h3 className="font-bold text-center mb-2">{name}</h3>
            <div className="flex gap-2 justify-center">
                {availableCards.map(card => (
                    <CardComponent
                        key={card}
                        card={card}
                        isPlayable={isMyTurn}
                        onClick={() => {
                            if (isMyTurn) {
                                onCardPlay(card);
                            }
                        }}
                    />
                ))}
            </div>
            {playedCards.length > 0 && (
                <div className="mt-2 text-center text-xs text-slate-400">
                    Jugadas: {playedCards.join(', ')}
                </div>
            )}
        </div>
    );
};

const TrucoTable = () => {
    const { user, loading } = useAuth();
    const [gameState, setGameState] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (loading || !user) return;

        const partidaRef = doc(db, 'partidas', salaId);
        const unsubscribe = onSnapshot(partidaRef, (docSnap) => {
            if (docSnap.exists()) {
                setGameState(docSnap.data());
                setError(null);
            } else {
                setError("La sala de juego no existe o no se pudo cargar. Intenta reiniciar la mano.");
                setGameState(null);
            }
        }, (err) => {
            console.error("Error al escuchar la partida:", err);
            setError("Error de conexión con la sala.");
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, [user, loading]);

    if (loading) {
        return <div className="text-center p-10">Cargando...</div>;
    }
    if (!user) {
        return <div className="text-center p-10">Debes iniciar sesión para jugar.</div>;
    }
    if (error) {
         return (
            <div className="text-center p-10 text-red-400">
                <p>{error}</p>
                 <button onClick={() => endHand()} className="mt-4 bg-yellow-500 text-black font-bold py-2 px-4 rounded">
                    Reiniciar Mano
                </button>
            </div>
        );
    }
    if (!gameState) {
        return (
            <div className="text-center p-10">
                <p>Esperando datos de la partida...</p>
                 <button onClick={() => endHand()} className="mt-4 bg-yellow-500 text-black font-bold py-2 px-4 rounded">
                    Crear / Reiniciar Mano
                </button>
            </div>
        );
    }

    const { currentRound, jugadas = {}, cartas = {} } = gameState;
    const myPlayerId = 'jugador1'; // Static ID for demo
    const isMyTurn = true; // Simplified for demo, in real game this would be checked

    return (
        <div className="p-4 space-y-4">
            <div className="text-center">
                <h2 className="text-2xl font-bold">Ronda Actual: {currentRound + 1}</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.keys(cartas).map(playerId => (
                    <PlayerHand
                        key={playerId}
                        name={playerId === myPlayerId ? 'Tú (Jugador 1)' : playerId}
                        cards={cartas[playerId] || []}
                        playedCards={jugadas[playerId] || []}
                        onCardPlay={(card) => playCard(playerId, card)}
                        isMyTurn={playerId === myPlayerId && isMyTurn}
                    />
                ))}
            </div>
             <div className="text-center mt-6">
                 <button onClick={() => endHand()} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">
                    Terminar y Reiniciar Mano
                </button>
            </div>
        </div>
    );
};


const TrucoLobbyPage = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="text-white text-xl">Verificando sesión...</div>
      </div>
    );
  }

  if (!user) {
     return (
        <div className="flex items-center justify-center h-screen bg-slate-900 text-white">
            <div className="text-center">
                <h2 className="text-2xl mb-4">¡Bienvenido a EncaTruco!</h2>
                <p>Debes iniciar sesión para poder jugar.</p>
                 <p className="text-sm text-slate-400 mt-2"> (Regresa al panel y usa la cuenta de Google)</p>
            </div>
        </div>
    );
  }

  return (
    <div className="h-full bg-slate-900 text-white p-4">
        <div className="bg-green-800 rounded-xl p-6 text-center max-w-4xl mx-auto">
             <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-bold">EncaProp - Truco</h1>
                <span className="text-sm">¡Bienvenido, {user.displayName || 'jugador'}!</span>
            </div>
            <TrucoTable />
        </div>
    </div>
  );
};


export default function TrucoPage() {
    // AuthProvider should be wrapping this component in the layout
    return <TrucoLobbyPage />;
}
