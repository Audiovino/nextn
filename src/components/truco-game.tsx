
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc, updateDoc, collection, getDoc, arrayUnion, writeBatch, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, onAuthStateChanged, type User, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { Card as UICard, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { LogIn, Users, Swords, Crown, UserPlus, Gamepad2, Home, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from './ui/input';
import { TrucoCard } from './TrucoCard';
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

// --- Firebase Initialization ---
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}
const db = getFirestore(app);
const auth = getAuth(app);


// --- Main Game Component ---
export function TrucoGame({ user: initialUser }: { user: User | null }) {
    const [view, setView] = useState<'loading' | 'login' | 'lobby' | 'mesa'>('loading');
    const [user, setUser] = useState<User | null>(initialUser);
    const [gameRooms, setGameRooms] = useState<any[]>([]);
    const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
    const [currentRoom, setCurrentRoom] = useState<GameState | null>(null);
    const { toast } = useToast();
    
    useEffect(() => {
        if (user) {
            setView('lobby');
        } else {
            setView('login');
        }
    }, [user]);
    
    useEffect(() => {
        if (view !== 'lobby') return;
        const q = collection(db, 'trucoRooms');
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const rooms = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setGameRooms(rooms);
        });
        return () => unsubscribe();
    }, [view]);

     useEffect(() => {
        if (!currentRoomId) return;
        const roomRef = doc(db, 'trucoRooms', currentRoomId);
        const unsubscribe = onSnapshot(roomRef, (docSnap) => {
            if (docSnap.exists()) {
                setCurrentRoom({ id: docSnap.id, ...docSnap.data() } as GameState);
            } else {
                setCurrentRoom(null);
                setCurrentRoomId(null);
                setView('lobby');
                toast({ title: "La sala fue cerrada por el anfitrión" });
            }
        });
        return () => unsubscribe();
    }, [currentRoomId, toast]);


    const handleGoogleLogin = async () => {
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            setUser(result.user);
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: "Error de Login", description: "No se pudo iniciar sesión con Google." });
        }
    };
    
    const handleCreateRoom = async () => {
        if (!user) {
             toast({ variant: 'destructive', title: "Error", description: "Debes iniciar sesión para crear una sala." });
             return;
        }
        const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
        const newPlayer: Player = { uid: user.uid, name: user.displayName || 'Jugador', team: 'A', hand: [] };
        
        const newRoom: GameState = {
            id: roomId,
            hostId: user.uid,
            players: [newPlayer],
            score: { A: 0, B: 0 },
            status: 'waiting',
            table: [],
            turn: user.uid, // The host starts
            lastChant: null,
            createdAt: serverTimestamp(),
        };
        const roomDocRef = doc(db, 'trucoRooms', roomId);
        await setDoc(roomDocRef, newRoom);
        setCurrentRoomId(roomId);
        setView('mesa');
    };
    
    const handleJoinRoom = async (roomId: string) => {
        if (!user) {
            toast({ variant: 'destructive', title: "Error", description: "Debes iniciar sesión para unirte." });
            return;
        }

        const roomRef = doc(db, 'trucoRooms', roomId);
        const roomSnap = await getDoc(roomRef);

        if (roomSnap.exists()) {
            const roomData = roomSnap.data() as GameState;

            if (roomData.players.some(p => p.uid === user.uid)) {
                 toast({ title: "Ya estás en esta sala.", description: "Reingresando a la partida..." });
                 setCurrentRoomId(roomId);
                 setView('mesa');
                 return;
            }

            if (roomData.players.length >= 4) {
                 toast({ variant: 'destructive', title: "Sala llena" });
                 return;
            }

            const teamA_count = roomData.players.filter(p => p.team === 'A').length;
            const team = teamA_count < 2 ? 'A' : 'B';
            const newPlayer: Player = { uid: user.uid, name: user.displayName || 'Jugador', team, hand: [] };

            await updateDoc(roomRef, { players: arrayUnion(newPlayer) });
            setCurrentRoomId(roomId);
            setView('mesa');
        } else {
            toast({ variant: 'destructive', title: "Error", description: "La sala ya no existe." });
        }
    };

    if (view === 'loading') {
        return <p className="text-center text-muted-foreground py-10">Cargando EncaTruco...</p>;
    }
    
    if (view === 'login') {
        return (
            <UICard className="max-w-md mx-auto">
                <CardHeader className="text-center">
                    <Gamepad2 className="mx-auto h-12 w-12 mb-2" />
                    <CardTitle>Bienvenido a EncaTruco</CardTitle>
                    <CardDescription>Para jugar, necesitás iniciar sesión con tu cuenta de Google.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <Button onClick={handleGoogleLogin} className="w-full">
                        <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 177.2 56.4L351.3 128C322.7 100.2 288.7 84 248 84c-80.9 0-146.5 65.5-146.5 146.5S167.1 397.4 248 397.4c84.3 0 117.8-65.2 122.9-97.4H248v-83.8h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path></svg>
                        Iniciar Sesión con Google
                    </Button>
                     <Button variant="outline" asChild>
                        <Link href="/dashboard">
                            <Home className="mr-2 h-4 w-4" /> Volver al Panel
                        </Link>
                    </Button>
                </CardContent>
            </UICard>
        );
    }
    
    if (view === 'mesa' && currentRoom) {
       // Placeholder for the actual game board
       return (
            <div>
                <h2>Mesa de Juego: {currentRoom.id}</h2>
                <p>Host: {currentRoom.hostId}</p>
                <p>Jugadores:</p>
                <ul>
                    {currentRoom.players.map(p => (
                        <li key={p.uid}>{p.name} (Equipo {p.team})</li>
                    ))}
                </ul>
                <Button onClick={() => { setCurrentRoomId(null); setView('lobby'); }}>Salir de la sala</Button>
            </div>
       );
    }

    return (
        <div className="space-y-4">
            <UICard>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Salas de Truco</CardTitle>
                            <CardDescription>¡Hola, {user?.displayName}! Creá una sala o unite a una partida.</CardDescription>
                        </div>
                        <Button onClick={handleCreateRoom}>
                            <PlusCircle className="mr-2 h-4 w-4"/> Crear Sala
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-2">
                    {gameRooms.length > 0 ? gameRooms.map(room => (
                        <div key={room.id} className="flex justify-between items-center p-3 border rounded-lg bg-background/50">
                            <div>
                                <p className="font-semibold flex items-center gap-2">
                                    <Crown className="h-4 w-4 text-yellow-500"/>
                                    Sala de {room.players[0]?.name}
                                </p>
                                <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                    <Users className="h-4 w-4" />
                                    {room.players.length}/4 jugadores
                                </p>
                            </div>
                            {user && room.hostId === user.uid ? (
                                <Button size="sm" onClick={() => { setCurrentRoomId(room.id); setView('mesa'); }}>Entrar</Button>
                            ) : (
                                <Button size="sm" onClick={() => handleJoinRoom(room.id)} disabled={room.players.length >= 4 && !room.players.some((p: Player) => p.uid === user?.uid)}>
                                    Unirse
                                </Button>
                            )}
                        </div>
                    )) : (
                        <div className="text-center py-8 text-muted-foreground">
                            <p>No hay salas abiertas en este momento.</p>
                            <p className="text-sm">¡Sé el primero en crear una!</p>
                        </div>
                    )}
                </CardContent>
            </UICard>
        </div>
    );
}
