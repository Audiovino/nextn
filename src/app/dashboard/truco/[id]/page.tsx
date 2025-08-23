'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { doc, onSnapshot, getFirestore } from 'firebase/firestore';
import { app } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';

const db = getFirestore(app);

export default function TrucoRoomPage() {
  const params = useParams();
  const roomId = params.id as string;
  const [game, setGame] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) return;

    const gameRef = doc(db, 'trucoRooms', roomId);
    const unsubscribe = onSnapshot(
      gameRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setGame({ id: docSnap.id, ...docSnap.data() });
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

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center text-white">
        <Loader2 className="mr-2 h-8 w-8 animate-spin" />
        Buscando la sala...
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

  return (
    <div className="p-4 text-white">
      <h1 className="text-2xl font-bold mb-4">Sala de Truco: {game.id}</h1>
      
      <div className="bg-black/20 p-4 rounded-lg">
        <h2 className="text-xl mb-2">Jugadores:</h2>
        <ul className="space-y-1">
          {game.players.map((player: any, index: number) => (
            <li key={index} className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${player.isBot ? 'bg-sky-500' : 'bg-green-500'}`}></span>
              {player.name} {player.isBot && '(Bot)'}
            </li>
          ))}
        </ul>
        {game.status === 'waiting' && game.players.length < 4 && (
             <div className="mt-4 text-center text-yellow-300">
                <p>Esperando a que se unan {4 - game.players.length} jugadores más...</p>
             </div>
        )}
      </div>

       <div className="mt-6 bg-black/20 p-4 rounded-lg">
        <h2 className="text-xl mb-2">Estado:</h2>
         <p className="capitalize">{game.status}</p>
      </div>

    </div>
  );
}
