
"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Swords, Users, Bot, VenetianMask, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { createRoom, createAiRoom } from '@/lib/truco-logic';
import { auth } from '@/lib/firebase';
import type { User } from 'firebase/auth';


// --- Componente principal: Lobby ---
export default function TrucoLobbyPage() {
  const [isLoading, setIsLoading] = useState<null | 'create' | 'join' | 'ai'>(null);
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(auth.currentUser);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(setUser);
    return () => unsubscribe();
  }, []);
  
  if (!user) {
     return <div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin" /> Verificando usuario...</div>
  }

  const handleCreateRoom = async () => {
    setIsLoading('create');
    try {
      const newRoomId = await createRoom(user.uid, user.displayName || 'Jugador');
      toast({ title: "Sala creada", description: `¡Sala ${newRoomId} creada! Ingresando...` });
      router.push(`/dashboard/truco/${newRoomId}`);
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: "Error", description: "No se pudo crear la sala." });
    } finally {
      setIsLoading(null);
    }
  };

  const handlePlayAI = async () => {
    setIsLoading('ai');
    try {
      const newRoomId = await createAiRoom(user.uid, user.displayName || 'Jugador');
      toast({ title: "Sala vs. IA creada", description: "¡Mucha suerte! Ingresando..." });
      router.push(`/dashboard/truco/${newRoomId}`);
    } catch (error) {
       console.error(error);
       toast({ variant: 'destructive', title: "Error", description: "No se pudo crear la sala contra la IA." });
    } finally {
        setIsLoading(null);
    }
  };

  const handleJoinRoom = () => {
      // TODO: implementar lógica para unirse a sala con ID
      toast({title: "Función no implementada", description: "La función para unirse a una sala con ID estará disponible próximamente."})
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
