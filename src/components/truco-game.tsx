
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

const TrucoCard = ({ card, onPlay, isPlayable }: { card: CardType, onPlay: () => void, isPlayable: boolean }) => {
    const suitSymbols: Record<string, string> = { 'espada': '🗡️', 'basto': '♣️', 'oro': '🟡', 'copa': '🍷' };
    
    return (
        <div 
            onClick={isPlayable ? onPlay : undefined}
            className={cn(
                "w-24 h-36 bg-white rounded-lg shadow-lg flex flex-col justify-between items-center p-2 border-2 transition-all duration-200 transform text-black",
                isPlayable ? "cursor-pointer hover:scale-105 hover:-translate-y-2 border-primary" : "opacity-80 bg-gray-200"
            )}
        >
            <span className="text-xl font-bold self-start">{card.number}</span>
            <span className="text-4xl">{suitSymbols[card.suit]}</span>
            <span className="text-xl font-bold self-end transform rotate-180">{card.number}</span>
        </div>
    );
};


const GameBoard = ({ gameState, user, onPlayCard }: { gameState: GameState, user: { uid: string, name: string }, onPlayCard: (card: CardType) => void }) => {
    const me = gameState.players.find(p => p.uid === user.uid);
    const myTeam = me?.team;
    const opponents = gameState.players.filter(p => p.team !== myTeam);
    const teammates = gameState.players.filter(p => p.team === myTeam && p.uid !== user.uid);

    return (
        <div className="w-full min-h-[600px] bg-green-800/80 border-4 border-yellow-700 rounded-lg p-4 flex flex-col justify-between relative">
            
            {/* Opponents */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-8">
                {opponents.map(player => (
                    <div key={player.uid} className="text-center">
                        <p className="text-white font-bold">{player.name}</p>
                        <div className="flex">
                            {Array(player.hand?.length || 0).fill(0).map((_, index) => (
                                <div key={index} className="w-16 h-24 bg-blue-900 border-2 border-blue-400 rounded-md mx-1"></div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Teammates */}
             {teammates.map(player => (
                <div key={player.uid} className="absolute left-4 top-1/2 -translate-y-1/2 text-center">
                    <p className="text-white font-bold">{player.name}</p>
                    <div className="flex flex-col">
                        {Array(player.hand?.length || 0).fill(0).map((_, index) => (
                            <div key={index} className="w-16 h-24 bg-blue-900 border-2 border-blue-400 rounded-md my-1"></div>
                        ))}
                    </div>
                </div>
            ))}
            
            {/* Table Center */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-96 h-56 bg-green-700/80 rounded-full flex items-center justify-center gap-4 p-4">
                    {gameState.table.map(({ playerUid, card }, index) => (
                       <div key={index}>
                           <TrucoCard card={card} onPlay={() => {}} isPlayable={false} />
                       </div>
                    ))}
                </div>
            </div>

            {/* My Hand */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center">
                <p className="text-white font-bold">{me?.name}</p>
                 <div className="flex justify-center items-end gap-2 mt-2">
                    {me?.hand?.map((card, index) => (
                        <TrucoCard 
                            key={index}
                            card={card}
                            onPlay={() => onPlayCard(card)}
                            isPlayable={gameState.turn === user.uid}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};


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
            const userEmail = "usuario@demo.com"; 
            if (userRole && userEmail) {
                const uid = userEmail.split('@')[0].replace(/[.@]/g, '_');
                const name = userRole.charAt(0).toUpperCase() + userRole.slice(1);
                setUser({ uid, name });
                setView('lobby');
            } else {
                setView('needs_login');
            }
        }
    }, []);
    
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

    useEffect(() => {
        if (!currentRoomId) {
            setCurrentRoom(null);
            return;
        };

        const unsub = onSnapshot(doc(db, 'trucoRooms', currentRoomId), (doc) => {
            if (doc.exists()) {
                setCurrentRoom({ id: doc.id, ...doc.data() } as GameState);
            } else {
                setCurrentRoomId(null);
                setCurrentRoom(null);
                setView('lobby');
                toast({ title: "La sala fue cerrada por el anfitrión." });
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
        setView('mesa');
    };

    const handleEnterRoom = (roomId: string) => {
        setCurrentRoomId(roomId);
        setView('mesa');
    }

    const handleJoinRoom = async (roomId: string) => {
        if (!user) return;
        const roomRef = doc(db, 'trucoRooms', roomId);
        const roomSnap = await getDoc(roomRef);

        if (roomSnap.exists()) {
            const roomData = roomSnap.data() as GameState;
            
            const isAlreadyInRoom = roomData.players.some(p => p.uid === user.uid);

            if (isAlreadyInRoom) {
                 toast({ 
                    variant: 'destructive', 
                    title: "Ya estás en la sala", 
                    description: "No puedes unirte a la misma sala dos veces." 
                });
                 return;
            }

            if (roomData.players.length >= 4) {
                 toast({ variant: 'destructive', title: "Sala llena", description: "Esta sala ya tiene 4 jugadores." });
                 return;
            }

            const teamA_count = roomData.players.filter(p => p.team === 'A').length;
            const team = teamA_count < 2 ? 'A' : 'B';
            const newPlayer: Player = { uid: user.uid, name: user.name, team, hand: [] };

            await updateDoc(roomRef, { players: arrayUnion(newPlayer) });
            setCurrentRoomId(roomId);
            setView('mesa');

        } else {
             toast({ variant: 'destructive', title: "Error", description: "La sala no existe o fue eliminada." });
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
            hand: hands[p.uid] || []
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

    if (view === 'loading') {
        return <p className="text-center text-muted-foreground">Cargando EncaTruco...</p>;
    }
    
    if (view === 'needs_login') {
        return (
            <Alert>
                <LogIn className="h-4 w-4" />
                <AlertTitle>Se requiere iniciar sesión</AlertTitle>
                <AlertDescription>
                    Para poder jugar, primero necesitás <Button variant="link" asChild><Link href="/login">iniciar sesión</Link></Button> en la plataforma.
                </AlertDescription>
            </Alert>
        );
    }

    if (view === 'lobby') {
        return (
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-center">¡Hola, {user?.name}!</h3>
                <Button onClick={handleCreateRoom} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                    <UserPlus className="mr-2 h-4 w-4"/> Crear Sala
                </Button>
                <UICard>
                    <CardHeader>
                        <CardTitle>Salas Disponibles</CardTitle>
                        <CardDescription>Unite a una partida existente.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {gameRooms.length > 0 ? gameRooms.map(room => {
                            const isHost = room.hostId === user?.uid;
                            return (
                                <div key={room.id} className="flex justify-between items-center p-3 border rounded-lg bg-background/50">
                                    <div>
                                        <p className="font-semibold">Sala de {room.players[0]?.name}</p>
                                        <p className="text-sm text-muted-foreground">{room.players.length}/4 jugadores</p>
                                    </div>
                                    <Button size="sm" onClick={() => isHost ? handleEnterRoom(room.id) : handleJoinRoom(room.id)} disabled={!isHost && (room.status !== 'waiting' || room.players.length >= 4)}>
                                        {isHost ? "Entrar" : "Unirse"}
                                    </Button>
                                </div>
                            )
                        }) : <p className="text-muted-foreground text-center py-4">No hay salas abiertas. ¡Creá la primera!</p>}
                    </CardContent>
                </UICard>
            </div>
        );
    }
    
    if (view === 'mesa' && currentRoom && user) {
        if (currentRoom.status === 'playing') {
            return <GameBoard gameState={currentRoom} user={user} onPlayCard={handlePlayCard} />;
        }
        
        // Waiting view
        return (
            <UICard className="text-center">
                <CardHeader>
                    <CardTitle>Sala de Espera: {currentRoom.id}</CardTitle>
                    <CardDescription>Esperando a que el anfitrión inicie el juego.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="grid grid-cols-2 gap-4 text-left">
                        <div>
                            <h5 className="font-bold flex items-center gap-2"><Users className="text-primary"/>Equipo A</h5>
                            <ul className="list-disc list-inside mt-2 text-muted-foreground">
                                {currentRoom.players.filter(p=>p.team === 'A').map(p => <li key={p.uid}>{p.name}</li>)}
                                {Array(2 - currentRoom.players.filter(p=>p.team === 'A').length).fill(0).map((_,i) => <li key={`empty-a-${i}`}>Esperando...</li>)}
                            </ul>
                        </div>
                         <div>
                            <h5 className="font-bold flex items-center gap-2"><Users className="text-primary"/>Equipo B</h5>
                             <ul className="list-disc list-inside mt-2 text-muted-foreground">
                                {currentRoom.players.filter(p=>p.team === 'B').map(p => <li key={p.uid}>{p.name}</li>)}
                                 {Array(2 - currentRoom.players.filter(p=>p.team === 'B').length).fill(0).map((_,i) => <li key={`empty-b-${i}`}>Esperando...</li>)}
                            </ul>
                        </div>
                     </div>
                     {user?.uid === currentRoom.hostId && (
                        <Button onClick={handleStartGame} className="w-full mt-4" disabled={currentRoom.players.length < 2}>
                            <Gamepad2 className="mr-2" />
                            Empezar Juego ({currentRoom.players.length}/2)
                        </Button>
                    )}
                </CardContent>
            </UICard>
        );
    }
    
    return (
        <div className="text-center p-8">
            <p className="text-muted-foreground">Cargando sala...</p>
        </div>
    );
}
