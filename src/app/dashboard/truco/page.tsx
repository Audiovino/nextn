
"use client";

import React, { useState, useEffect } from 'react';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, User } from "firebase/auth";
import { getDatabase, ref, onValue, set, push, update, off } from "firebase/database";
import { app } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const auth = getAuth(app);
const db = getDatabase(app);

// --- Helper Functions ---
function generateDeck() {
    const suits = ["Espada", "Basto", "Oro", "Copa"];
    const values = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
    let deck = [];
    for (const suit of suits) {
        for (const value of values) {
            deck.push(`${value} de ${suit}`);
        }
    }
    // Fisher-Yates shuffle
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
}


// --- Main Component ---
export default function TrucoPage() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
    const [roomData, setRoomData] = useState<any>(null);
    const [roomIdInput, setRoomIdInput] = useState('');

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, user => {
            setCurrentUser(user);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (!currentRoomId) {
            setRoomData(null);
            return;
        }

        const roomRef = ref(db, `rooms/${currentRoomId}`);
        const listener = onValue(roomRef, snapshot => {
            const data = snapshot.val();
            if (data) {
                setRoomData(data);
            } else {
                // Room was deleted or doesn't exist
                setCurrentRoomId(null);
                setRoomData(null);
                alert("La sala ya no existe.");
            }
        });

        // Cleanup listener on component unmount or when leaving room
        return () => off(roomRef, 'value', listener);

    }, [currentRoomId]);

    const handleLogin = async () => {
        try {
            const provider = new GoogleAuthProvider();
            await signInWithPopup(auth, provider);
        } catch (error) {
            console.error("Error during Google sign-in:", error);
        }
    };

    const handleLogout = async () => {
        if(currentRoomId && currentUser) {
            // Remove player from room on logout
            const playerRef = ref(db, `rooms/${currentRoomId}/players/${currentUser.uid}`);
            remove(playerRef);
        }
        await signOut(auth);
        setCurrentRoomId(null);
    };

    const handleCreateRoom = () => {
        if (!currentUser) return;
        const newRoomRef = push(ref(db, "rooms"));
        const newRoomId = newRoomRef.key;
        if (!newRoomId) return;

        set(newRoomRef, {
            players: { [currentUser.uid]: currentUser.displayName },
            gameState: "waiting",
            deck: [],
            currentTurn: null,
            hands: {}
        }).then(() => {
            setCurrentRoomId(newRoomId);
        });
    };

    const handleJoinRoom = () => {
        if (!currentUser || !roomIdInput) return;
        
        const roomRef = ref(db, `rooms/${roomIdInput}`);
        onValue(roomRef, (snapshot) => {
            if (snapshot.exists()) {
                const playerRef = ref(db, `rooms/${roomIdInput}/players/${currentUser.uid}`);
                set(playerRef, currentUser.displayName);
                setCurrentRoomId(roomIdInput);
            } else {
                alert("No se encontró ninguna sala con ese ID.");
            }
        }, { onlyOnce: true });
    };
    
    const handleLeaveRoom = () => {
        if (!currentUser || !currentRoomId) return;
        const playerRef = ref(db, `rooms/${currentRoomId}/players/${currentUser.uid}`);
        remove(playerRef);
        setCurrentRoomId(null);
    };

    const handleDealCards = () => {
        if (!currentRoomId || !roomData?.players) return;

        const playerIds = Object.keys(roomData.players);
        // Only allow dealing if there are players
        if(playerIds.length === 0) return;

        const deck = generateDeck();
        const hands: { [key: string]: string[] } = {};

        playerIds.forEach(playerId => {
            hands[playerId] = deck.splice(0, 3);
        });

        update(ref(db, `rooms/${currentRoomId}`), {
            deck,
            hands,
            gameState: "playing"
        });
    };

    // --- Render Logic ---
    if (!currentUser) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white">
                <Card className="text-center">
                    <CardHeader>
                        <CardTitle>Iniciar Sesión en EncaTruco</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={handleLogin}>Login con Google</Button>
                    </CardContent>
                </Card>
            </div>
        );
    }
    
    const myHand = (currentUser && currentRoomId && roomData?.hands) ? roomData.hands[currentUser.uid] : [];

    return (
        <div className="min-h-screen bg-slate-900 text-white p-4">
            <header className="flex justify-between items-center mb-6">
                <p>Hola, {currentUser.displayName}</p>
                <Button onClick={handleLogout} variant="destructive">Salir</Button>
            </header>

            {!currentRoomId ? (
                <Card>
                    <CardHeader><CardTitle>Salas de Juego</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <Button onClick={handleCreateRoom} className="w-full">Crear Sala Nueva</Button>
                        <div className="flex items-center gap-2">
                            <Input 
                                type="text"
                                value={roomIdInput}
                                onChange={(e) => setRoomIdInput(e.target.value)}
                                placeholder="ID de Sala para unirse"
                            />
                            <Button onClick={handleJoinRoom}>Unirse</Button>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle>Sala: {currentRoomId}</CardTitle>
                            <Button onClick={handleLeaveRoom} variant="secondary">Salir de la Sala</Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div>
                            <h3 className="font-bold mb-2">Jugadores:</h3>
                            <ul className="list-disc list-inside mb-4">
                                {roomData?.players && Object.values(roomData.players).map((name: any, index: number) => (
                                    <li key={index}>{name}</li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <Button onClick={handleDealCards} className="mb-4">Repartir Cartas</Button>
                            <h3 className="font-bold mb-2">Tu Mano:</h3>
                            <div className="flex gap-2">
                                {myHand && myHand.length > 0 ? (
                                    myHand.map((card: string, index: number) => (
                                       <div key={index} className="border border-white p-2 rounded bg-slate-700 min-w-[80px] text-center">
                                            {card}
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-muted-foreground">Esperando que repartan las cartas...</p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
