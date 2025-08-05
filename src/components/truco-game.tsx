
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc, updateDoc, collection, getDocs, writeBatch, deleteDoc, serverTimestamp, getDoc, arrayUnion } from 'firebase/firestore';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { Card as UICard, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { LogIn, Users, Swords, Crown, UserPlus, Gamepad2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from './ui/input';
import { getTrucoDeck, shuffleDeck, dealCards, getCardValue, type TrucoCard as CardType, type Player, type GameState } from '@/lib/truco-logic';
import Link from 'next/link';

// --- Firebase Config ---
const firebaseConfig = {
  apiKey: "AIzaSyDm4us4-QmtyCOCmpIyhtjN7CktM1i35PM",
  authDomain: "encaprop-49e68.firebaseapp.com",
  projectId: "encaprop",
  storageBucket: "encaprop.appspot.com",
  messagingSenderId: "798701196232",
  appId: "1:798701196232:web:40e310b1878a10f18be6fd"
};

let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}
const db = getFirestore(app);


// --- Components ---
const TrucoCard = ({ card, onPlay, isPlayable }: { card: CardType, onPlay: () => void, isPlayable: boolean }) => {
    const suitSymbols: Record<string, string> = { 'espada': '🗡️', 'basto': '♣️', 'oro': '🟡', 'copa': '🍷' };
    
    return (
        <div 
            onClick={isPlayable ? onPlay : undefined}
            className={cn(
                "w-24 h-36 bg-white rounded-lg shadow-lg flex flex-col justify-between items-center p-2 border-2 transition-all duration-200 transform",
                isPlayable ? "cursor-pointer hover:scale-105 hover:-translate-y-2 border-primary" : "opacity-80 bg-gray-200"
            )}
        >
            <span className="text-xl font-bold text-black self-start">{card.number}</span>
            <span className="text-4xl">{suitSymbols[card.suit]}</span>
            <span className="text-xl font-bold text-black self-end transform rotate-180">{card.number}</span>
        </div>
    );
};

const GameBoard = ({ gameState, user, onPlayCard }: { gameState: GameState, user: { uid: string }, onPlayCard: (card: CardType) => void }) => {
    const me = gameState.players.find(p => p.uid === user.uid);
    const teamAPlayers = gameState.players.filter(p => p.team === 'A');
    const teamBPlayers = gameState.players.filter(p => p.team === 'B');

    return (
        <div className="w-full h-[600px] bg-green-800/50 border-4 border-yellow-700 rounded-lg p-4 flex flex-col justify-between relative">
            {/* Opponent's Hand (Top) */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-4">
                 {teamBPlayers.map(player => (
                    <div key={player.uid} className="text-center">
                        <p className="text-white font-bold">{player.name}</p>
                        <div className="flex">
                        {player.hand.map((_, index) => (
                           <div key={index} className="w-16 h-24 bg-blue-900 border-2 border-blue-400 rounded-md mx-1"></div>
                        ))}
                        </div>
                    </div>
                 ))}
            </div>
            
            {/* Table Center */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-80 h-48 bg-green-700/80 rounded-full flex items-center justify-center gap-4">
                    {gameState.table.map(({ card }, index) => (
                       <TrucoCard key={index} card={card} onPlay={() => {}} isPlayable={false} />
                    ))}
                </div>
            </div>

             {/* My Team's Hand (Bottom) */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4">
                 {teamAPlayers.map(player => (
                     <div key={player.uid} className="text-center">
                        <p className="text-white font-bold">{player.name}</p>
                        {player.uid === user.uid ? (
                             <div className="flex justify-center items-center gap-2">
                                {me?.hand?.map((card, index) => (
                                    <TrucoCard 
                                        key={index}
                                        card={card}
                                        onPlay={() => onPlayCard(card)}
                                        isPlayable={gameState.turn === user.uid}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="flex">
                            {player.hand.map((_, index) => (
                               <div key={index} className="w-16 h-24 bg-blue-900 border-2 border-blue-400 rounded-md mx-1"></div>
                            ))}
                            </div>
                        )}
                    </div>
                 ))}
            </div>
        </div>
    );
}

// --- Main Game Component ---
export function TrucoGame() {
    const [view, setView] = useState<'loading' | 'lobby' | 'mesa' | 'needs_login'>('loading');
    const [user, setUser] = useState<{ uid: string; name: string } | null>(null);
    const [gameRooms, setGameRooms] = useState<any[]>([]);
    const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
    const [currentRoom, setCurrentRoom] = useState<GameState | null>(null);
    const { toast } = useToast();
    
    useEffect(() => {
        if (typeof window !== "undefined") {
            const userRole = localStorage.getItem('userRole');
            const userEmail = "usuario@demo.com"; // Simulated email
            if (userRole && userEmail) {
                const uid = userEmail.split('@')[0].replace('.', '_');
                const name = userRole.charAt(0).toUpperCase() + userRole.slice(1);
                setUser({ uid, name });
                setView('lobby');
            } else {
                setView('needs_login');
            }
        }
    }, []);
    
    // Subscribe to game rooms list
    useEffect(() => {
        if (view !== 'lobby') return;
        const unsub = onSnapshot(collection(db, 'trucoRooms'), (snap) => {
            const rooms: any[] = [];
            snap.forEach(doc => {
                rooms.push({ id: doc.id, ...doc.data() });
            });
            setGameRooms(rooms);
        });
        return () => unsub();
    }, [view]);

    // Subscribe to current room state
    useEffect(() => {
        if (!currentRoomId) {
            setCurrentRoom(null);
            return;
        };

        const unsub = onSnapshot(doc(db, 'trucoRooms', currentRoomId), (doc) => {
            if (doc.exists()) {
                setCurrentRoom({ id: doc.id, ...doc.data() } as GameState);
                setView('mesa');
            } else {
                setCurrentRoomId(null);
                setCurrentRoom(null);
                setView('lobby');
                toast({ title: "La sala fue cerrada." });
            }
        });
        return () => unsub();
    }, [currentRoomId, toast]);

    const handleCreateRoom = async () => {
        if (!user) return;
        const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
        const newPlayer: Player = { uid: user.uid, name: user.name, team: 'A', hand: [] };
        
        const newRoom: GameState = {
            id: roomId,
            hostId: user.uid,
            players: [newPlayer],
            score: { A: 0, B: 0 },
            status: 'waiting',
            turn: user.uid,
            table: [],
            createdAt: serverTimestamp(),
            lastChant: null,
        };
        await setDoc(doc(db, 'trucoRooms', roomId), newRoom);
        setCurrentRoomId(roomId);
    };

    const handleJoinRoom = async (roomId: string) => {
        if (!user) return;
        const roomRef = doc(db, 'trucoRooms', roomId);
        const roomSnap = await getDoc(roomRef);

        if (roomSnap.exists()) {
            const roomData = roomSnap.data() as GameState;
            const isAlreadyInRoom = roomData.players.some(p => p.uid === user.uid);

            if (roomData.players.length >= 4) {
                 toast({ variant: 'destructive', title: "No se puede unir", description: "La sala está llena." });
                 return;
            }
             if (isAlreadyInRoom) {
                 toast({ variant: 'destructive', title: "Ya estás en la sala", description: "No puedes unirte a una sala en la que ya estás." });
                 return;
            }

            const team = roomData.players.length % 2 === 0 ? 'A' : 'B';
            const newPlayer: Player = { uid: user.uid, name: user.name, team, hand: [] };
            await updateDoc(roomRef, { players: arrayUnion(newPlayer) });
            setCurrentRoomId(roomId);
            setView('mesa');

        }
    };
    
    const handleStartGame = async () => {
        if (!currentRoomId || !currentRoom || !user || currentRoom.hostId !== user.uid) return;
        if (currentRoom.players.length < 2) {
             toast({ variant: 'destructive', title: "Faltan jugadores", description: "Se necesitan al menos 2 jugadores para empezar." });
             return;
        }
        
        const hands = dealCards(currentRoom.players);
        const updatedPlayers = currentRoom.players.map(p => ({
            ...p,
            hand: hands[p.uid]
        }));
        
        await updateDoc(doc(db, 'trucoRooms', currentRoomId), {
            status: 'playing',
            players: updatedPlayers,
            turn: currentRoom.players[0].uid,
            table: []
        });
    };

    const handlePlayCard = async (card: CardType) => {
        if (!currentRoom || !user || currentRoom.turn !== user.uid) return;

        const playerIndex = currentRoom.players.findIndex(p => p.uid === user.uid);
        if (playerIndex === -1) return;

        const me = currentRoom.players[playerIndex];

        const newHand = me.hand.filter(c => c.suit !== card.suit || c.number !== card.number);
        const newTable = [...currentRoom.table, { playerUid: user.uid, card }];
        
        const updatedPlayers = [...currentRoom.players];
        updatedPlayers[playerIndex].hand = newHand;

        const nextPlayerIndex = (playerIndex + 1) % currentRoom.players.length;
        
        await updateDoc(doc(db, 'trucoRooms', currentRoom.id), {
            players: updatedPlayers,
            table: newTable,
            turn: currentRoom.players[nextPlayerIndex].uid
        });
    };

    if (view === 'loading') return <p>Cargando EncaTruco...</p>;
    if (view === 'needs_login') return <Alert><LogIn className="h-4 w-4" /><AlertTitle>Se requiere iniciar sesión</AlertTitle><AlertDescription>Para jugar, primero necesitás <Button variant="link" asChild><Link href="/login">iniciar sesión</Link></Button>.</AlertDescription></Alert>;

    if (view === 'lobby') {
        return (
            <div className="space-y-4">
                <Button onClick={handleCreateRoom} className="w-full"><UserPlus className="mr-2"/> Crear Sala</Button>
                <UICard>
                    <CardHeader><CardTitle>Salas Disponibles</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                        {gameRooms.length > 0 ? gameRooms.map(room => (
                            <div key={room.id} className="flex justify-between items-center p-2 border rounded-md">
                                <div>
                                    <p className="font-semibold">Sala de {room.players[0]?.name}</p>
                                    <p className="text-sm text-muted-foreground">{room.players.length}/4 jugadores</p>
                                </div>
                                <Button size="sm" onClick={() => handleJoinRoom(room.id)} disabled={room.status !== 'waiting' || room.players.length >= 4}>Unirse</Button>
                            </div>
                        )) : <p className="text-muted-foreground text-center">No hay salas abiertas. ¡Creá una!</p>}
                    </CardContent>
                </UICard>
            </div>
        );
    }
    
    if (view === 'mesa' && currentRoom && user) {
         return (
            <UICard>
                <CardHeader>
                    <CardTitle>Sala de Truco: {currentRoom.id}</CardTitle>
                    <CardDescription className="text-lg font-bold">
                        Equipo A: {currentRoom.score.A} vs Equipo B: {currentRoom.score.B}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     {currentRoom.status === 'playing' ? (
                       <GameBoard gameState={currentRoom} user={user} onPlayCard={handlePlayCard} />
                    ) : (
                         <div className="text-center space-y-4">
                             <h4 className="font-semibold">Esperando para empezar...</h4>
                             <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <h5 className="font-bold">Equipo A</h5>
                                    <ul className="list-disc list-inside">
                                        {currentRoom.players.filter(p=>p.team === 'A').map(p => <li key={p.uid}>{p.name}</li>)}
                                    </ul>
                                </div>
                                 <div>
                                    <h5 className="font-bold">Equipo B</h5>
                                    <ul className="list-disc list-inside">
                                        {currentRoom.players.filter(p=>p.team === 'B').map(p => <li key={p.uid}>{p.name}</li>)}
                                    </ul>
                                </div>
                             </div>
                             {user?.uid === currentRoom.hostId && (
                                <Button onClick={handleStartGame} className="w-full mt-4" disabled={currentRoom.players.length < 2}>
                                    <Gamepad2 className="mr-2" />
                                    Empezar Juego
                                </Button>
                            )}
                         </div>
                    )}
                </CardContent>
            </UICard>
        );
    }
    
    return (
        <div className="text-center">
            <p>Cargando sala...</p>
        </div>
    );
}
