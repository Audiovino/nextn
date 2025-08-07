
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { type User, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, setDoc, updateDoc, collection, getDoc, arrayUnion, writeBatch, deleteDoc, serverTimestamp, DocumentData } from 'firebase/firestore';

import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Crown, PlusCircle, Gamepad2, Home, Users, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { auth, db } from '@/lib/firebase';
import { getTrucoDeck, shuffleDeck, dealCards, getCardValue, type TrucoCard as CardType, type Player, type GameState } from '@/lib/truco-logic';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Card as UICard } from './ui/card';


function TrucoCard({ card, onPlay, isPlayable }: { card: CardType, onPlay: () => void, isPlayable: boolean }) {
    const suitSymbol = {
        'espada': '⚔️',
        'basto': '♣️',
        'oro': '🪙',
        'copa': '🍷'
    };

    return (
        <button
            onClick={onPlay}
            disabled={!isPlayable}
            className="w-20 h-28 bg-white border-2 border-slate-300 rounded-lg shadow-md flex flex-col justify-between items-center p-2 text-black hover:border-primary hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
            <span className="text-xl font-bold self-start">{card.number}</span>
            <span className="text-3xl">{suitSymbol[card.suit]}</span>
            <span className="text-xl font-bold self-end transform rotate-180">{card.number}</span>
        </button>
    );
}


function GameBoard({ room, user }: { room: GameState, user: User }) {
    const { toast } = useToast();
    const isMyTurn = room.turn === user.uid;

    const handlePlayCard = async (cardToPlay: CardType) => {
        if (!isMyTurn) {
            toast({ variant: 'destructive', title: "No es tu turno" });
            return;
        }

        const playerIndex = room.players.findIndex(p => p.uid === user.uid);
        const nextPlayerIndex = (playerIndex + 1) % room.players.length;
        const nextPlayerUid = room.players[nextPlayerIndex].uid;

        const newHand = room.players[playerIndex].hand.filter(c => !(c.suit === cardToPlay.suit && c.number === cardToPlay.number));

        const batch = writeBatch(db);
        const roomRef = doc(db, 'trucoRooms', room.id);

        batch.update(roomRef, {
            table: arrayUnion({ playerUid: user.uid, card: cardToPlay }),
            turn: nextPlayerUid,
            [`players.${playerIndex}.hand`]: newHand
        });

        await batch.commit();
    };
    
    // Auto-play for bots
    useEffect(() => {
        const currentPlayer = room.players.find(p => p.uid === room.turn);
        if (currentPlayer && currentPlayer.name.startsWith("Bot ") && currentPlayer.hand.length > 0) {
            const cardToPlay = currentPlayer.hand[0]; // Simple logic: play the first card
            
            const nextPlayerIndex = (room.players.findIndex(p => p.uid === currentPlayer.uid) + 1) % room.players.length;
            const nextPlayerUid = room.players[nextPlayerIndex].uid;
            
            const newHand = currentPlayer.hand.slice(1);

            const roomRef = doc(db, 'trucoRooms', room.id);
            updateDoc(roomRef, {
                table: arrayUnion({ playerUid: currentPlayer.uid, card: cardToPlay }),
                turn: nextPlayerUid,
                [`players.${room.players.indexOf(currentPlayer)}.hand`]: newHand
            });
        }
    }, [room.turn, room.players, room.id]);


    const me = room.players.find(p => p.uid === user.uid);
    const myTeam = me?.team;
    const partner = room.players.find(p => p.team === myTeam && p.uid !== user.uid);
    const opponents = room.players.filter(p => p.team !== myTeam);

    return (
        <UICard className="w-full max-w-4xl mx-auto bg-green-800/50 border-green-600">
            <CardHeader className="text-center">
                <CardTitle>Partida de Truco</CardTitle>
                <div className="flex justify-around text-xl font-bold">
                    <span>Equipo A: {room.score.A}</span>
                    <span>Equipo B: {room.score.B}</span>
                </div>
            </CardHeader>
            <CardContent>
                <div className="aspect-video bg-green-700 rounded-lg p-4 relative grid grid-cols-3 grid-rows-3 gap-4">
                    {/* Partner (Top) */}
                    <div className="col-start-2 flex flex-col items-center justify-center">
                       {partner && <Avatar><AvatarFallback>{partner.name.charAt(0)}</AvatarFallback></Avatar>}
                       <p className="text-xs text-center mt-1">{partner?.name}</p>
                    </div>

                    {/* Opponent 1 (Left) */}
                    <div className="row-start-2 flex flex-col items-center justify-center">
                         {opponents[0] && <Avatar><AvatarFallback>{opponents[0].name.charAt(0)}</AvatarFallback></Avatar>}
                         <p className="text-xs text-center mt-1">{opponents[0]?.name}</p>
                    </div>

                    {/* Table (Center) */}
                    <div className="row-start-2 col-start-2 bg-green-900/50 rounded-full flex items-center justify-center gap-2">
                        {room.table.slice(-4).map((play, index) => (
                           <div key={index} className="w-12 h-16 bg-white rounded text-black flex flex-col items-center justify-center text-xs p-1">
                               <span>{play.card.number}</span>
                               <span>{play.card.suit.charAt(0)}</span>
                           </div>
                        ))}
                    </div>

                    {/* Opponent 2 (Right) */}
                     <div className="row-start-2 col-start-3 flex flex-col items-center justify-center">
                         {opponents[1] && <Avatar><AvatarFallback>{opponents[1].name.charAt(0)}</AvatarFallback></Avatar>}
                         <p className="text-xs text-center mt-1">{opponents[1]?.name}</p>
                    </div>

                    {/* Player (Bottom) */}
                    <div className="col-span-3 row-start-3 flex flex-col items-center justify-center">
                        <div className="flex gap-2">
                            {me?.hand.map((card, index) => (
                                <TrucoCard key={index} card={card} onPlay={() => handlePlayCard(card)} isPlayable={isMyTurn} />
                            ))}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                            <Avatar><AvatarImage src={user.photoURL || ''} /><AvatarFallback>{me?.name.charAt(0)}</AvatarFallback></Avatar>
                            <p className="text-sm font-semibold">{me?.name}</p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </UICard>
    );
}

// --- Main Game Component ---
export function TrucoGame() {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [view, setView] = useState<'lobby' | 'mesa'>('lobby');
    const [gameRooms, setGameRooms] = useState<GameState[]>([]);
    const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
    const [currentRoom, setCurrentRoom] = useState<GameState | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            setUser(firebaseUser);
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (!user) return;
        const q = collection(db, 'trucoRooms');
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const rooms = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GameState));
            setGameRooms(rooms);
        });
        return () => unsubscribe();
    }, [user]);

     useEffect(() => {
        if (!currentRoomId) {
            setCurrentRoom(null);
            return;
        };
        const roomRef = doc(db, 'trucoRooms', currentRoomId);
        const unsubscribe = onSnapshot(roomRef, (docSnap) => {
            if (docSnap.exists()) {
                const roomData = { id: docSnap.id, ...docSnap.data() } as GameState;
                setCurrentRoom(roomData);
                if (roomData.status === 'playing') {
                    setView('mesa');
                }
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
            await signInWithPopup(auth, provider);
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
            turn: user.uid,
            lastChant: null,
            createdAt: serverTimestamp(),
        };
        const roomDocRef = doc(db, 'trucoRooms', roomId);
        await setDoc(roomDocRef, newRoom);
        setCurrentRoomId(roomId);
    };

    const handleStartGame = async (room: GameState) => {
        if (!user || user.uid !== room.hostId) return;

        const currentPlayers = room.players;
        const botsToAdd = 4 - currentPlayers.length;
        
        for (let i = 0; i < botsToAdd; i++) {
            const team = currentPlayers.filter(p => p.team === 'A').length < 2 ? 'A' : 'B';
            currentPlayers.push({
                uid: `bot_${i}_${Date.now()}`,
                name: `Bot ${i + 1}`,
                team: team,
                hand: []
            });
        }
        
        const hands = dealCards(currentPlayers);
        
        currentPlayers.forEach((p, index) => {
           const playerInGame = currentPlayers[index];
           if(playerInGame) {
             playerInGame.hand = hands[playerInGame.uid] || [];
           }
        });

        await updateDoc(doc(db, 'trucoRooms', room.id), {
            players: currentPlayers,
            status: 'playing'
        });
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
                 toast({ title: "Ya estás en esta sala." });
                 setCurrentRoomId(roomId);
                 return;
            }
            const team = roomData.players.filter(p => p.team === 'A').length < 2 ? 'A' : 'B';
            const newPlayer: Player = { uid: user.uid, name: user.displayName || 'Jugador', team, hand: [] };
            await updateDoc(roomRef, { players: arrayUnion(newPlayer) });
            setCurrentRoomId(roomId);
        }
    };

    if (isLoading) {
        return (
             <Card className="max-w-md mx-auto">
                 <CardHeader className="text-center">
                    <Loader2 className="mx-auto h-12 w-12 animate-spin" />
                    <CardTitle>Cargando...</CardTitle>
                    <CardDescription>Verificando tu sesión.</CardDescription>
                </CardHeader>
            </Card>
        );
    }
    
     if (!user) {
        return (
            <Card className="max-w-md mx-auto">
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
            </Card>
        );
    }
    
    if (view === 'mesa' && currentRoom) {
       return <GameBoard room={currentRoom} user={user} />;
    }

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Salas de Truco</CardTitle>
                            <CardDescription>¡Hola, {user.displayName}! Creá una sala o unite a una partida.</CardDescription>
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
                             <div className="flex gap-2">
                               {user && room.hostId === user.uid && room.status === 'waiting' && (
                                   <Button size="sm" variant="secondary" onClick={() => handleStartGame(room)}>Empezar ahora (con bots)</Button>
                               )}
                                <Button size="sm" onClick={() => handleJoinRoom(room.id)} disabled={room.status !== 'waiting' || (room.players.length >= 4 && !room.players.some(p => p.uid === user?.uid))}>
                                    {room.players.some(p => p.uid === user?.uid) ? 'Entrar' : 'Unirse'}
                                </Button>
                            </div>
                        </div>
                    )) : (
                        <div className="text-center py-8 text-muted-foreground">
                            <p>No hay salas abiertas en este momento.</p>
                            <p className="text-sm">¡Sé el primero en crear una!</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
