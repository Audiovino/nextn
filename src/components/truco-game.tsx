
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc, updateDoc, collection, getDoc, arrayUnion, writeBatch, deleteDoc } from 'firebase/firestore';
import { Button } from './ui/button';
import { useToast } from '@/hooks/use-toast';
import { Card as UICard, CardContent } from './ui/card';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { LogIn, Users, Swords, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';

// --- Firebase Config (move to a shared lib in a real app) ---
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

// --- Game Types ---
type Player = { uid: string; name: string; team: 'A' | 'B' };
type Card = { suit: 'espada' | 'basto' | 'oro' | 'copa'; number: number };
type GameState = {
  id: string;
  players: Player[];
  score: { A: number; B: number };
  status: 'waiting' | 'playing' | 'round_end' | 'game_end';
  turn: string; // uid of the current player
  hands: Record<string, Card[]>;
  table: { uid: string; card: Card }[];
  currentSing: { type: 'truco' | null; caller: string | null };
};

// --- Helper Functions ---
const SUITS = ['espada', 'basto', 'oro', 'copa'] as const;
const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
const createDeck = () => SUITS.flatMap(suit => NUMBERS.map(number => ({ suit, number } as Card)));
const shuffleDeck = (deck: Card[]) => {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};

// --- Components ---
const TrucoCard = ({ card, faceUp }: { card: Card; faceUp: boolean }) => {
  const suitSymbols = { espada: '🗡️', basto: '♣️', oro: '🟡', copa: '🍷' };
  return (
    <div className={cn("w-20 h-28 bg-white rounded-lg shadow-md flex flex-col justify-center items-center p-2 border-2 transition-transform duration-300", faceUp ? "border-primary" : "border-gray-400 bg-gray-200")}>
      {faceUp ? (
        <>
          <span className="text-2xl font-bold text-black">{card.number}</span>
          <span className="text-3xl">{suitSymbols[card.suit]}</span>
        </>
      ) : (
        <div className="w-full h-full bg-blue-500 rounded-md flex items-center justify-center">
            <Crown className="text-white/50 h-10 w-10"/>
        </div>
      )}
    </div>
  );
};

// --- Main Game Component ---
export function TrucoGame() {
  const [view, setView] = useState<'loading' | 'lobby' | 'mesa' | 'needs_login'>('loading');
  const [user, setUser] = useState<{ uid: string; name: string } | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<{ uid: string; name: string }[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<string | null>(null);
  const [currentSalaId, setCurrentSalaId] = useState<string | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const userRole = localStorage.getItem('userRole');
      const userEmail = "usuario@demo.com";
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
  
  // Simulate online users list (in real app, use Presence)
  useEffect(() => {
    if (user) {
        const otherUsers = [
            { uid: 'encargado_2', name: 'Encargado 2' },
            { uid: 'encargado_3', name: 'Encargado 3' },
            { uid: 'encargado_4', name: 'Encargado 4' },
        ].filter(u => u.uid !== user.uid);
        setOnlineUsers([user, ...otherUsers]);
    }
  }, [user]);

  const handleCreateSala = async () => {
    if (!user || !selectedPartner) {
        toast({variant: "destructive", title: "Error", description: "Seleccioná un compañero para crear una sala."});
        return;
    }
    const partner = onlineUsers.find(u => u.uid === selectedPartner);
    if (!partner) return;
    
    const newSalaId = user.uid + "_" + Date.now();
    const batch = writeBatch(db);

    const player1: Player = { uid: user.uid, name: user.name, team: 'A' };
    const player2: Player = { uid: partner.uid, name: partner.name, team: 'A' };

    const initialGameState: GameState = {
      id: newSalaId,
      players: [player1, player2],
      score: { A: 0, B: 0 },
      status: 'waiting',
      turn: '',
      hands: {},
      table: [],
      currentSing: { type: null, caller: null },
    };

    const salaRef = doc(db, 'salasTruco', newSalaId);
    batch.set(salaRef, initialGameState);
    
    await batch.commit();
    
    toast({ title: "Sala creada", description: `Esperando a otros dos jugadores.` });
    handleJoinSala(newSalaId);
  };
  
  const handleJoinSala = async (salaId: string) => {
    if (!user) return;

    const salaRef = doc(db, 'salasTruco', salaId);
    const salaSnap = await getDoc(salaRef);
    if (!salaSnap.exists()) {
        toast({variant: "destructive", title: "Error", description: "La sala no existe."});
        return;
    }

    const currentPlayers = salaSnap.data().players as Player[];
    const isPlayerInSala = currentPlayers.some(p => p.uid === user.uid);

    if (currentPlayers.length >= 4 && !isPlayerInSala) {
        toast({variant: "destructive", title: "Sala llena"});
        return;
    }

    if (!isPlayerInSala) {
        const newPlayer: Player = { uid: user.uid, name: user.name, team: 'B' };
        await updateDoc(salaRef, { players: arrayUnion(newPlayer) });
    }
    
    setCurrentSalaId(salaId);
    setView('mesa');
  }

  // Real-time listener for game state
  useEffect(() => {
    if (!currentSalaId) return;
    const unsub = onSnapshot(doc(db, 'salasTruco', currentSalaId), (doc) => {
        if (doc.exists()) {
            const data = doc.data() as GameState;
            setGameState(data);
             // When 4 players join, start the game
            if (data.players.length === 4 && data.status === 'waiting') {
                const deck = shuffleDeck(createDeck());
                const hands: Record<string, Card[]> = {};
                data.players.forEach(p => {
                    hands[p.uid] = deck.splice(0, 3);
                });
                
                updateDoc(doc.ref, {
                    status: 'playing',
                    turn: data.players[0].uid,
                    hands: hands
                });
            }
        } else {
            toast({variant: "destructive", title: "La sala fue cerrada."});
            setCurrentSalaId(null);
            setGameState(null);
            setView('lobby');
        }
    });

    return () => unsub();
  }, [currentSalaId, toast]);

  const handleLeaveSala = async () => {
    if (!currentSalaId || !gameState) return;
    // If user is the host, delete the room
    if (gameState.players.length > 0 && gameState.players[0].uid === user?.uid) {
        await deleteDoc(doc(db, "salasTruco", currentSalaId));
    } else {
        // Just remove the player from the room
        const updatedPlayers = gameState.players.filter(p => p.uid !== user?.uid);
        await updateDoc(doc(db, 'salasTruco', currentSalaId), { players: updatedPlayers });
    }
    setView('lobby');
    setCurrentSalaId(null);
    setGameState(null);
  };
  
  const handlePlayCard = (card: Card) => {
    if (!user || !gameState || gameState.turn !== user.uid) return;
     // Basic turn logic: find next player
    const currentPlayerIndex = gameState.players.findIndex(p => p.uid === user.uid);
    const nextPlayerIndex = (currentPlayerIndex + 1) % gameState.players.length;
    const nextPlayerUid = gameState.players[nextPlayerIndex].uid;

    const newHand = gameState.hands[user.uid].filter(c => c !== card);
    
    updateDoc(doc(db, 'salasTruco', currentSalaId!), {
      [`hands.${user.uid}`]: newHand,
      table: arrayUnion({ uid: user.uid, card: card }),
      turn: nextPlayerUid
    });
  }

  // --- Render logic ---
  if (view === 'loading') return <div className="text-center text-muted-foreground">Cargando juego...</div>;
  if (view === 'needs_login') return <Alert><LogIn className="h-4 w-4" /><AlertTitle>Se requiere iniciar sesión</AlertTitle><AlertDescription className="flex flex-col items-start gap-4"><p>Para poder jugar a EncaTruco, primero necesitás iniciar sesión.</p><Button asChild><Link href="/login">Ir a Iniciar Sesión</Link></Button></AlertDescription></Alert>;

  if (view === 'lobby') {
    return (
      <div className="space-y-4">
        <div className="text-center">
            <h3 className="text-lg font-semibold">Hola, {user?.name}</h3>
            <p className="text-muted-foreground text-sm">Elegí un compañero para empezar.</p>
        </div>
        <UICard>
          <CardContent className="p-4">
            <h4 className="font-semibold mb-2 flex items-center gap-2"><Users className="h-5 w-5"/> Encargados en línea</h4>
            <div className="space-y-2">
                {onlineUsers.filter(u => u.uid !== user?.uid).map(u => (
                    <div key={u.uid} onClick={() => setSelectedPartner(u.uid)} className={cn("p-2 rounded-md border flex justify-between items-center cursor-pointer", selectedPartner === u.uid ? "bg-primary/20 border-primary" : "border-border")}>
                        <span>{u.name}</span>
                        {selectedPartner === u.uid && <Check className="h-5 w-5 text-primary"/>}
                    </div>
                ))}
            </div>
          </CardContent>
        </UICard>
         <Button onClick={handleCreateSala} disabled={!selectedPartner} className="w-full"><Swords className="mr-2 h-4 w-4"/>Crear Sala 2v2</Button>
      </div>
    );
  }

  if (view === 'mesa' && gameState) {
    const teamA = gameState.players.filter(p => p.team === 'A');
    const teamB = gameState.players.filter(p => p.team === 'B');
    const myHand = user ? gameState.hands[user.uid] || [] : [];
    
    return (
      <div className="space-y-4">
        <div className="text-center font-bold text-lg bg-black/20 p-2 rounded-md">
            Equipo A: {gameState.score.A} – Equipo B: {gameState.score.B}
        </div>
        <UICard className="min-h-[300px]">
            <CardContent className="p-2 md:p-4 flex flex-col justify-between h-full">
                {/* Opponents */}
                <div className="text-center">
                    <h4 className="text-sm font-semibold text-muted-foreground">Equipo B</h4>
                    <div className="flex justify-center items-center gap-2">
                        {teamB.map(p => <div key={p.uid} className="text-center text-xs"><p>{p.name}</p><div className="flex gap-1 mt-1">{[...Array(3)].map((_, i) => <TrucoCard key={i} card={{suit:'copa', number:1}} faceUp={false}/>)}</div></div>)}
                    </div>
                </div>
                {/* Table */}
                <div className="h-32 my-2 flex justify-center items-center gap-4 bg-black/10 rounded-lg">
                    {gameState.table.map(({uid, card}, i) => <div key={i}><TrucoCard card={card} faceUp={true}/><p className="text-xs text-center mt-1">{gameState.players.find(p=>p.uid === uid)?.name}</p></div>)}
                </div>
                {/* My Team */}
                 <div className="text-center">
                    <h4 className="text-sm font-semibold text-muted-foreground">Equipo A</h4>
                    <div className="flex justify-center items-center gap-2">
                       {teamA.map(p => (
                            <div key={p.uid} className="text-center text-xs">
                                <p>{p.name} {p.uid === gameState.turn && "←"}</p>
                                <div className="flex gap-1 mt-1">
                                {p.uid === user?.uid ? 
                                    myHand.map((card, i) => <div key={i} onClick={() => handlePlayCard(card)} className="cursor-pointer hover:scale-110"><TrucoCard card={card} faceUp={true}/></div>) :
                                    [...Array(gameState.hands[p.uid]?.length || 3)].map((_, i) => <TrucoCard key={i} card={{suit:'copa', number:1}} faceUp={false}/>)
                                }
                                </div>
                            </div>
                       ))}
                    </div>
                </div>
            </CardContent>
        </UICard>
        <div className="flex gap-2">
           <Button variant="secondary" onClick={() => {}} disabled={gameState.turn !== user?.uid}>Quiero</Button>
           <Button variant="destructive" onClick={() => {}} disabled={gameState.turn !== user?.uid}>No quiero</Button>
           <Button onClick={() => {}} disabled={gameState.turn !== user?.uid}>Truco</Button>
        </div>
        <Button variant="outline" size="sm" onClick={handleLeaveSala}>Salir de la mesa</Button>
      </div>
    );
  }
  return null;
}
