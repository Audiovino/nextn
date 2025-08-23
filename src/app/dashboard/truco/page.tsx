
"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Swords, Users, Bot, VenetianMask, Loader2, User, Heart, Shield } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { createRoom, createAiRoom } from '@/lib/truco-logic';
import { useAuth } from '@/context/AuthContext';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { allCards } from '@/lib/cards';
import { cn } from '@/lib/utils';
import Image from 'next/image';

// --- Sub-componente: Carta ---
const PlayingCard = ({ cardId, isFaceDown = false, onClick, className }: { cardId: string | null, isFaceDown?: boolean, onClick?: () => void, className?: string }) => {
    const card = cardId ? allCards.find(c => c.id === cardId) : null;
    const cardImageUrl = card ? card.image : 'https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/REVERSO.png?alt=media';
    
    return (
        <div className={cn("w-16 h-24 md:w-20 md:h-28 rounded-md shadow-lg transform transition-transform hover:scale-105 cursor-pointer relative overflow-hidden bg-white", className)} onClick={onClick}>
            <Image 
              src={isFaceDown ? 'https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/REVERSO.png?alt=media' : cardImageUrl}
              alt={card ? card.name : "Carta boca abajo"}
              fill
              style={{ objectFit: 'cover' }}
              sizes="(max-width: 768px) 64px, 80px"
              priority={!!card}
            />
        </div>
    )
}

// --- Sub-componente: Mesa de Juego ---
function TrucoGame({ gameId, user }) {
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!gameId) return;
    const unsub = onSnapshot(doc(db, "trucoRooms", gameId), (doc) => {
      if (doc.exists()) {
        setGame({ id: doc.id, ...doc.data() });
      }
      setLoading(false);
    });
    return () => unsub();
  }, [gameId]);
  
  if (loading || !game) {
    return <div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin" /> Cargando partida...</div>
  }

  const getPlayer = (position: 'bottom' | 'top' | 'left' | 'right') => {
      const userIndex = game.playerOrder.indexOf(user.uid);
      if (userIndex === -1) return null; // Fallback

      switch(position) {
          case 'bottom': return game.players.find(p => p.id === game.playerOrder[userIndex]);
          case 'top': return game.players.find(p => p.id === game.playerOrder[(userIndex + 2) % 4]);
          case 'left': return game.players.find(p => p.id === game.playerOrder[(userIndex + 3) % 4]);
          case 'right': return game.players.find(p => p.id === game.playerOrder[(userIndex + 1) % 4]);
          default: return null;
      }
  }

  const playerBottom = getPlayer('bottom');
  const playerTop = getPlayer('top');
  const playerLeft = getPlayer('left');
  const playerRight = getPlayer('right');

  const playerHand = game.hands[user.uid] || [];

  return (
      <div className="w-full h-full flex flex-col bg-green-800/50 rounded-2xl border-4 border-yellow-600/50 p-4 relative text-white">
          {/* Marcador */}
          <div className="absolute top-2 left-2 bg-black/40 p-2 rounded-lg text-sm">
              <p>NOSOTROS: {game.scores.nosotros}</p>
              <p>ELLOS: {game.scores.ellos}</p>
          </div>

          {/* Oponentes y Compañero */}
          <div className="absolute top-1/2 left-2 -translate-y-1/2 flex flex-col items-center gap-1">
              <User className="w-6 h-6"/>
              <span className="text-xs font-bold">{playerLeft?.name}</span>
          </div>
           <div className="absolute top-2 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
              <User className="w-6 h-6"/>
              <span className="text-xs font-bold">{playerTop?.name}</span>
          </div>
          <div className="absolute top-1/2 right-2 -translate-y-1/2 flex flex-col items-center gap-1">
              <User className="w-6 h-6"/>
              <span className="text-xs font-bold">{playerRight?.name}</span>
          </div>

          {/* Mesa central */}
          <div className="flex-grow flex items-center justify-center">
              <div className="w-64 h-40 md:w-96 md:h-56 bg-green-900/70 rounded-full border-2 border-yellow-600/30 flex items-center justify-center">
                 {/* Aquí irán las cartas jugadas */}
              </div>
          </div>

          {/* Mano del jugador y acciones */}
          <div className="flex flex-col items-center gap-4">
              <div className="flex items-center justify-center gap-2">
                 {playerHand.map((card, index) => (
                    <PlayingCard key={index} cardId={card.id} />
                 ))}
              </div>
              <div className="flex gap-2">
                  <Button variant="secondary" className="bg-blue-600 hover:bg-blue-700"><Shield className="mr-2"/> ENVIDO</Button>
                  <Button variant="secondary" className="bg-red-600 hover:bg-red-700"><Swords className="mr-2"/> TRUCO</Button>
                  <Button variant="outline" className="text-white border-white/40 hover:bg-white/10 hover:text-white">IRSE AL MAZO</Button>
              </div>
          </div>
      </div>
  );
}


// --- Componente principal: Lobby / Sala de Juego ---
function TrucoPageContent() {
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<null | 'create' | 'join' | 'ai'>(null);
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  
  if (!user) {
     return <div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin" /> Verificando usuario...</div>
  }

  const handleCreateRoom = async () => {
    setIsLoading('create');
    try {
      const newRoomId = await createRoom(user.uid, user.displayName || 'Jugador');
      toast({ title: "Sala creada", description: `¡Sala ${newRoomId} creada! Ingresando...` });
      setActiveGameId(newRoomId);
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: "Error", description: "No se pudo crear la sala." });
      setIsLoading(null);
    }
  };

  const handlePlayAI = async () => {
    setIsLoading('ai');
    try {
      const newRoomId = await createAiRoom(user.uid, user.displayName || 'Jugador');
      toast({ title: "Sala vs. IA creada", description: "¡Mucha suerte! Ingresando..." });
      setActiveGameId(newRoomId);
    } catch (error) {
       console.error(error);
      toast({ variant: 'destructive', title: "Error", description: "No se pudo crear la sala contra la IA." });
      setIsLoading(null);
    }
  };

  const handleJoinRoom = () => {
      // TODO: implementar lógica para unirse a sala con ID
      toast({title: "Función no implementada", description: "La función para unirse a una sala con ID estará disponible próximamente."})
  }

  // Si hay un juego activo, muestra la mesa, si no, el lobby.
  if (activeGameId) {
      return <TrucoGame gameId={activeGameId} user={user} />
  }

  return (
    <div className="flex justify-center items-start pt-10 min-h-full">
        <Card className="w-full max-w-lg bg-black/30 backdrop-blur-md border border-yellow-400/30 text-white">
            <CardHeader className="text-center">
                <div className="mx-auto bg-yellow-500/20 p-3 rounded-full w-fit mb-4 border border-yellow-400/50">
                    <VenetianMask className="h-10 w-10 text-yellow-300" />
                </div>
                <CardTitle className="text-2xl font-bold">Lobby de Truco</CardTitle>
                <CardDescription className="text-slate-300">
                    ¿Listo para una partida? Desafía a tus colegas o a la máquina.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-6">
                <Button
                    onClick={handleCreateRoom}
                    disabled={!!isLoading}
                    className="w-full py-6 text-base bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-3"
                >
                    {isLoading === 'create' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Users className="h-5 w-5" />}
                    Crear Sala Multijugador
                </Button>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                     <Input
                        type="text"
                        placeholder="Ingresar ID de sala..."
                        disabled={true}
                        className="flex-grow bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400"
                    />
                    <Button
                        onClick={handleJoinRoom}
                        variant="outline"
                        disabled={true}
                        className="w-full sm:w-auto shrink-0 text-white border-white/40 hover:bg-white/10 hover:text-white"
                    >
                         {isLoading === 'join' ? <Loader2 className="h-5 w-5 animate-spin" /> : "Unirse"}
                    </Button>
                </div>
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-700" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-slate-400 backdrop-blur-sm">
                      O
                    </span>
                  </div>
                </div>

                <Button
                    onClick={handlePlayAI}
                    variant="secondary"
                    disabled={!!isLoading}
                    className="w-full py-6 text-base bg-emerald-600/80 hover:bg-emerald-600/90 text-white flex items-center justify-center gap-3"
                >
                    {isLoading === 'ai' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Bot className="h-5 w-5" />}
                    Jugar contra la Máquina
                </Button>
            </CardContent>
        </Card>
    </div>
  );
}

export default function TrucoPage() {
    return <TrucoPageContent />;
}
