
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc, updateDoc, collection, getDoc, arrayUnion, writeBatch, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, onAuthStateChanged, type User, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { Card as UICard, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { LogIn, Users, Swords, Crown, UserPlus, Gamepad2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from './ui/input';
import { TrucoCard } from './TrucoCard';
import { GameBoard } from './GameBoard';
import { getTrucoDeck, shuffleDeck, dealCards, getCardValue, type TrucoCard as CardType, type Player, type GameState, type Chant } from '@/lib/truco-logic';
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
const auth = getAuth(app);


// --- Main Game Component ---
export function TrucoGame() {
    const [view, setView] = useState<'loading' | 'login' | 'lobby' | 'mesa'>('loading');
    const [user, setUser] = useState<User | null>(null);
    const [gameRooms, setGameRooms] = useState<any[]>([]);
    const [currentRoom, setCurrentRoom] = useState<GameState | null>(null);
    const { toast } = useToast();
    
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                setView('lobby');
            } else {
                setUser(null);
                setView('login');
            }
        });
        return () => unsubscribe();
    }, []);
    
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
        if (!currentRoom?.id) return;
        const roomRef = doc(db, 'trucoRooms', currentRoom.id);
        const unsubscribe = onSnapshot(roomRef, (docSnap) => {
            if (docSnap.exists()) {
                setCurrentRoom({ id: docSnap.id, ...docSnap.data() } as GameState);
            } else {
                // La sala fue eliminada
                setCurrentRoom(null);
                setView('lobby');
                toast({ title: "La sala fue cerrada" });
            }
        });
        return () => unsubscribe();
    }, [currentRoom?.id, toast]);


    const handleGoogleLogin = async () => {
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: "Error de Login", description: "No se pudo iniciar sesión con Google." });
        }
    };
    
    const handleCreateRoom = async () => {
        if (!user) return;
        const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
        const newPlayer: Player = { uid: user.uid, name: user.displayName || 'Jugador', team: 'A', hand: [], isReady: false };
        
        const newRoom: GameState = {
            id: roomId,
            hostId: user.uid,
            players: [newPlayer],
            score: { A: 0, B: 0 },
            status: 'waiting',
            table: [],
            createdAt: serverTimestamp(),
            currentTurn: 0,
            roundWinner: null,
            chants: [],
        };
        await setDoc(doc(db, 'trucoRooms', roomId), newRoom);
        setCurrentRoom(newRoom);
        setView('mesa');
    };
    
    const handleJoinRoom = async (roomId: string) => {
        if (!user) return;
        const roomRef = doc(db, 'trucoRooms', roomId);
        const roomSnap = await getDoc(roomRef);

        if (roomSnap.exists()) {
            const roomData = roomSnap.data() as GameState;
            
            if (roomData.players.length >= 4) {
                 toast({ variant: 'destructive', title: "Sala llena" });
                 return;
            }
             if (roomData.players.some(p => p.uid === user.uid)) {
                // El jugador ya está en la sala, así que solo entra
                setCurrentRoom(roomData as GameState);
                setView('mesa');
                return;
            }

            const teamA_count = roomData.players.filter(p => p.team === 'A').length;
            const team = teamA_count < 2 ? 'A' : 'B';
            const newPlayer: Player = { uid: user.uid, name: user.displayName || 'Jugador', team, hand: [], isReady: false };

            await updateDoc(roomRef, { players: arrayUnion(newPlayer) });
            const updatedRoomSnap = await getDoc(roomRef);
            setCurrentRoom(updatedRoomSnap.data() as GameState);
            setView('mesa');
        }
    };

    if (view === 'loading') {
        return <p className="text-center text-muted-foreground">Cargando EncaTruco...</p>;
    }
    
    if (view === 'login') {
        return (
            <UICard>
                <CardHeader>
                    <CardTitle>Bienvenido a EncaTruco</CardTitle>
                    <CardDescription>Para jugar, necesitás iniciar sesión.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleGoogleLogin} className="w-full">
                        <LogIn className="mr-2" /> Iniciar Sesión con Google
                    </Button>
                </CardContent>
            </UICard>
        );
    }
    
    if (view === 'mesa' && currentRoom) {
       return <GameBoard gameState={currentRoom} user={user!} onExit={() => { setView('lobby'); setCurrentRoom(null);}} />;
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">¡Hola, {user?.displayName}!</h3>
                <Button onClick={handleCreateRoom}>
                    <UserPlus className="mr-2 h-4 w-4"/> Crear Sala
                </Button>
            </div>
            <UICard>
                <CardHeader>
                    <CardTitle>Salas Disponibles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    {gameRooms.length > 0 ? gameRooms.map(room => (
                        <div key={room.id} className="flex justify-between items-center p-3 border rounded-lg bg-background/50">
                            <div>
                                <p className="font-semibold">Sala de {room.players[0]?.name}</p>
                                <p className="text-sm text-muted-foreground">{room.players.length}/4 jugadores</p>
                            </div>
                            <Button size="sm" onClick={() => handleJoinRoom(room.id)}>
                                Unirse
                            </Button>
                        </div>
                    )) : <p className="text-muted-foreground text-center py-4">No hay salas abiertas. ¡Creá la primera!</p>}
                </CardContent>
            </UICard>
        </div>
    );
}
