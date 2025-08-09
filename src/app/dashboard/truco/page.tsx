
"use client";

import React, { useState, useEffect } from 'react';
import { onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { playCard, endHand } from '@/lib/truco-logic';
import type { User } from "firebase/auth";
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Gamepad, PlusCircle, Users } from 'lucide-react';

// --- Components ---

const CardComponent = ({ card, onClick, isPlayable, isPlayed }: { card: string, onClick: () => void, isPlayable: boolean, isPlayed: boolean }) => (
    <div
        className={`
            w-16 h-24 rounded-lg border-2 bg-white text-black flex flex-col justify-center items-center p-1
            cursor-pointer transition-all duration-200 shadow-md relative
            ${isPlayable && !isPlayed ? 'border-yellow-400 hover:scale-105 hover:shadow-xl' : 'border-gray-400'}
            ${isPlayed ? 'opacity-50' : ''}
        `}
        onClick={onClick}
    >
        <span className="text-sm font-bold">{card}</span>
        {isPlayed && <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-2xl">✔️</div>}
    </div>
);

const PlayerHand = ({ name, cards, onCardPlay, isMyTurn }: { name: string, cards: { value: string, played: boolean }[], onCardPlay: (card: string) => void, isMyTurn: boolean }) => {
    return (
        <div className="bg-green-800/50 p-3 rounded-lg border border-green-600">
            <h3 className="font-bold text-center mb-2">{name}</h3>
            <div className="flex gap-2 justify-center min-h-[104px]">
                {(cards || []).map(card => (
                    <CardComponent
                        key={card.value}
                        card={card.value}
                        isPlayable={isMyTurn}
                        isPlayed={card.played}
                        onClick={() => {
                            if (isMyTurn && !card.played) {
                                onCardPlay(card.value);
                            }
                        }}
                    />
                ))}
            </div>
        </div>
    );
};


const TrucoTable = ({ user, salaId, onExit }: { user: User, salaId: string, onExit: () => void }) => {
    const [gameState, setGameState] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!salaId) return;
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
    }, [salaId]);

    const handleRestartHand = () => {
        endHand(salaId);
    }
    
    const handlePlayCard = (card: string) => {
        if (!gameState) return;
        const myPlayerId = 'jugador1';
        if (gameState.turn === myPlayerId) {
             playCard('jugador1', card, salaId);
        } else {
            console.log("No es tu turno.");
        }
    }

    if (error) {
         return (
            <div className="text-center p-10 text-red-400">
                <p>{error}</p>
                 <Button onClick={handleRestartHand} className="mt-4 bg-yellow-500 text-black font-bold py-2 px-4 rounded">
                    Reiniciar Mano
                </Button>
            </div>
        );
    }
    if (!gameState) {
        return (
            <div className="text-center p-10">
                <p>Cargando partida desde la sala: <span className="font-bold">{salaId}</span>...</p>
                 <Button onClick={handleRestartHand} className="mt-4 bg-yellow-500 text-black font-bold py-2 px-4 rounded">
                    Crear / Reiniciar Mano
                </Button>
            </div>
        );
    }

    const { currentRound = 0, jugadas = {}, cartas = {}, scores = {nosotros: 0, ellos: 0}, handWinner, message, turn } = gameState;
    const myPlayerId = 'jugador1'; 
    const isMyTurn = turn === myPlayerId;
    const myCards = cartas[myPlayerId]?.map((cardValue: string) => ({
        value: cardValue,
        played: jugadas[myPlayerId]?.includes(cardValue) ?? false
    })) || [];


    return (
        <div className="p-4 space-y-4">
             <div className="flex justify-between items-center mb-4">
                <h1 className="text-xl font-bold">EncaProp - Truco (Sala: {salaId})</h1>
                 <div className="text-center font-bold text-xl bg-black/30 px-4 py-2 rounded-lg">
                    <p>Nosotros: {scores.nosotros} | Ellos: {scores.ellos}</p>
                 </div>
                <span className="text-sm">¡Bienvenido, {user.displayName || myPlayerId}!</span>
            </div>
             <div className="text-center min-h-[50px] bg-black/20 p-2 rounded">
                 <h2 className="text-xl font-bold">Ronda Actual: {currentRound + 1}</h2>
                 {message && <p className="text-yellow-300">{message}</p>}
                 {handWinner && <p className="text-green-400 font-bold text-lg">🎉 ¡{handWinner} ganó la mano! 🎉</p>}
            </div>

            {/* Tapete de juego */}
            <div className="grid grid-cols-2 gap-4 text-center items-center bg-green-900/50 p-4 rounded-lg min-h-[120px]">
                {['jugador1', 'jugador2', 'jugador3', 'jugador4'].map(jugadorId => (
                    <div key={jugadorId}>
                        <h4 className="font-semibold">{jugadorId === 'jugador1' ? 'Tú' : `Bot ${jugadorId.charAt(jugadorId.length -1)}`}</h4>
                        <div className="h-24 w-16 mx-auto bg-white/10 rounded flex items-center justify-center text-xs">
                            {jugadas[jugadorId]?.[currentRound]}
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <PlayerHand
                    name={`Tú (${user?.displayName || 'Jugador 1'})`}
                    cards={myCards}
                    onCardPlay={handlePlayCard}
                    isMyTurn={isMyTurn}
                />
                {/* Placeholder for other players hands for layout purposes */}
                 <div className="bg-green-800/50 p-3 rounded-lg border border-green-600 opacity-50">
                    <h3 className="font-bold text-center mb-2">Bot 2</h3>
                     <div className="flex gap-2 justify-center min-h-[104px]">
                         <div className="w-16 h-24 rounded-lg bg-blue-900 border-2 border-slate-500"></div>
                         <div className="w-16 h-24 rounded-lg bg-blue-900 border-2 border-slate-500"></div>
                         <div className="w-16 h-24 rounded-lg bg-blue-900 border-2 border-slate-500"></div>
                    </div>
                 </div>
            </div>

             <div className="text-center mt-6 space-x-4">
                 <Button onClick={() => console.log("Cantar Envido")} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50" disabled={!isMyTurn}>Envido</Button>
                 <Button onClick={() => console.log("Cantar Truco")} className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50" disabled={!isMyTurn}>Truco</Button>
                 <Button onClick={handleRestartHand} className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 px-4 rounded">
                    Reiniciar Mano
                </Button>
                 <Button onClick={onExit} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">
                    Salir de la Sala
                </Button>
            </div>
        </div>
    );
};

const TrucoLobby = ({ onJoinSala, onCreateSala, user }: { onJoinSala: (id: string) => void, onCreateSala: () => void, user: User }) => {
    const [joinSalaId, setJoinSalaId] = useState('');

    return (
        <Card className="max-w-md mx-auto">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Gamepad /> EncaTruco Lobby</CardTitle>
                <CardDescription>¡Bienvenido, {user.displayName || user.email}! Creá una nueva sala o unite a una existente.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Button className="w-full" onClick={onCreateSala}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Crear Sala Nueva
                </Button>
                <div className="flex w-full items-center space-x-2">
                    <Input 
                        type="text" 
                        placeholder="ID de la sala" 
                        value={joinSalaId} 
                        onChange={(e) => setJoinSalaId(e.target.value)}
                    />
                    <Button type="submit" onClick={() => onJoinSala(joinSalaId)} disabled={!joinSalaId}>
                        <Users className="mr-2 h-4 w-4" /> Unirse
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

const TrucoPageContent = () => {
  const { user, loading } = useAuth();
  const [salaId, setSalaId] = useState<string | null>(null);

  const handleCreateSala = () => {
    const newSalaId = Math.random().toString(36).substring(2, 8);
    endHand(newSalaId); // Initialize the game state for the new room
    setSalaId(newSalaId);
  };

  const handleJoinSala = async (id: string) => {
    if (!id) return;
    const partidaRef = doc(db, 'partidas', id);
    // You might want to check if the room exists before joining
    const partidaSnap = await getDoc(partidaRef);
    if(partidaSnap.exists()) {
        setSalaId(id);
    } else {
        alert("La sala no existe. Verificá el ID.");
    }
  };

  const handleExitSala = () => {
      setSalaId(null);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-white text-xl">Verificando sesión...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="max-w-md mx-auto text-center">
            <CardHeader>
                <CardTitle>¡Bienvenido a EncaTruco!</CardTitle>
                <CardDescription>Debes iniciar sesión para poder jugar.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button asChild>
                    <a href="/login">Ir a Iniciar Sesión</a>
                </Button>
            </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-full">
        <div className="bg-green-800 rounded-xl p-6 text-center max-w-4xl mx-auto">
            {salaId ? (
                <TrucoTable user={user} salaId={salaId} onExit={handleExitSala} />
            ) : (
                <TrucoLobby user={user} onJoinSala={handleJoinSala} onCreateSala={handleCreateSala} />
            )}
        </div>
    </div>
  );
};


export default function TrucoPage() {
    return (
      <div className="h-full bg-slate-900 text-white p-4">
        <TrucoPageContent />
      </div>
    );
}
