
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import type { User } from 'firebase/auth';
import { Loader2, User as UserIcon, Swords, Shield } from 'lucide-react';
import { allCards } from '@/lib/cards';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { Button } from '@/components/ui/button';

// --- Tipos ---
type Card = {
  id: string;
  name: string;
  image: string;
};

type Player = {
  id: string;
  name: string;
  isBot: boolean;
};

type GameState = {
  players: Player[];
  playerOrder: string[];
  hands: { [key: string]: Card[] };
  scores: {
    nosotros: number;
    ellos: number;
  };
  status: 'waiting' | 'playing' | 'ended';
  // ... otros estados del juego
};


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

// --- Componente: Mesa de Juego ---
function TrucoGameTable({ game, user }: { game: GameState; user: User }) {
  if (!user) return <div>Inicia sesión para jugar.</div>;

  const getPlayer = (position: 'bottom' | 'top' | 'left' | 'right') => {
      const userIndex = game.playerOrder?.indexOf(user.uid);
      if (userIndex === -1 || !game.playerOrder) return null;

      const getIndex = (offset: number) => (userIndex + offset + 4) % 4;

      switch(position) {
          case 'bottom': return game.players.find(p => p.id === game.playerOrder[getIndex(0)]);
          case 'right': return game.players.find(p => p.id === game.playerOrder[getIndex(1)]);
          case 'top': return game.players.find(p => p.id === game.playerOrder[getIndex(2)]);
          case 'left': return game.players.find(p => p.id === game.playerOrder[getIndex(3)]);
          default: return null;
      }
  }

  const playerBottom = getPlayer('bottom');
  const playerTop = getPlayer('top');
  const playerLeft = getPlayer('left');
  const playerRight = getPlayer('right');

  const playerHand = game.hands?.[user.uid] || [];

  return (
      <div className="w-full h-full flex flex-col bg-green-800/50 rounded-2xl border-4 border-yellow-600/50 p-4 relative text-white">
          {/* Marcador */}
          <div className="absolute top-2 left-2 bg-black/40 p-2 rounded-lg text-sm z-10">
              <p>NOSOTROS: {game.scores.nosotros}</p>
              <p>ELLOS: {game.scores.ellos}</p>
          </div>

          {/* Oponentes y Compañero */}
          {[playerLeft, playerTop, playerRight].map((player, index) => (
             <div key={player?.id || index} className={cn(
                 "absolute flex flex-col items-center gap-1",
                 index === 0 && "top-1/2 left-2 -translate-y-1/2", // left
                 index === 1 && "top-2 left-1/2 -translate-x-1/2",  // top
                 index === 2 && "top-1/2 right-2 -translate-y-1/2" // right
             )}>
                <UserIcon className="w-6 h-6"/>
                <span className="text-xs font-bold">{player?.name || 'Esperando...'}</span>
                <div className="flex gap-1 mt-1">
                    <PlayingCard cardId={null} isFaceDown={true} className="w-8 h-12 md:w-10 md:h-14"/>
                    <PlayingCard cardId={null} isFaceDown={true} className="w-8 h-12 md:w-10 md:h-14"/>
                    <PlayingCard cardId={null} isFaceDown={true} className="w-8 h-12 md:w-10 md:h-14"/>
                </div>
            </div>
          ))}

          {/* Mesa central */}
          <div className="flex-grow flex items-center justify-center">
              <div className="w-64 h-40 md:w-96 md:h-56 bg-green-900/70 rounded-full border-2 border-yellow-600/30 flex items-center justify-center">
                 {/* Aquí irán las cartas jugadas */}
              </div>
          </div>

          {/* Mano del jugador y acciones */}
          <div className="flex flex-col items-center gap-4">
               <div className="text-center">
                    <UserIcon className="w-6 h-6 mx-auto"/>
                    <span className="text-sm font-bold">{playerBottom?.name}</span>
               </div>
              <div className="flex items-center justify-center gap-2">
                 {playerHand.length > 0 ? playerHand.map((card, index) => (
                    <PlayingCard key={index} cardId={card.id} />
                 )) : [0,1,2].map(i => <PlayingCard key={i} cardId={null} isFaceDown={true} />)}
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


// --- Componente: Página de la Sala ---
export default function TrucoRoomPage() {
  const params = useParams();
  const roomId = params.id as string;
  const [game, setGame] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(auth.currentUser);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!roomId) return;

    const gameRef = doc(db, 'salas', roomId);
    const unsubscribe = onSnapshot(
      gameRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setGame({ id: docSnap.id, ...docSnap.data() } as GameState);
          setError(null);
        } else {
          setError('La sala no existe o ha sido eliminada.');
          setGame(null);
        }
        setLoading(false);
      },
      (err) => {
        console.error('Error al escuchar la sala:', err);
        setError('No se pudo conectar a la sala.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [roomId]);

  if (loading || !user) {
    return (
      <div className="flex h-full w-full items-center justify-center text-white">
        <Loader2 className="mr-2 h-8 w-8 animate-spin" />
        Buscando la sala y verificando usuario...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full w-full items-center justify-center text-red-400">
        <p>{error}</p>
      </div>
    );
  }

  if (!game) {
    return (
       <div className="flex h-full w-full items-center justify-center text-white">
          <p>No se encontró la información de la partida.</p>
       </div>
    );
  }
  
  if (game.status === 'waiting' && game.players.length < 4) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center text-white">
        <Loader2 className="mr-2 h-8 w-8 animate-spin" />
        <p className="mt-4">Esperando a que se unan {4 - game.players.length} jugadores más...</p>
        <p className="text-sm text-slate-400 mt-2">ID de la sala: {roomId}</p>
      </div>
    )
  }

  return (
    <div className="p-1 md:p-4 h-full w-full">
        <TrucoGameTable game={game} user={user} />
    </div>
  );
}
