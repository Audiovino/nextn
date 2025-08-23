"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Swords, Users, Bot, VenetianMask } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';

// Componente para el Lobby
function TrucoLobby() {
  const [roomId, setRoomId] = useState('');

  const handleCreateRoom = () => {
    // Lógica para crear una sala (p.ej. con Firebase)
    alert("Funcionalidad 'Crear Sala' no implementada todavía.");
  };

  const handleJoinRoom = () => {
    if (!roomId) {
      alert("Por favor, ingresa un ID de sala.");
      return;
    }
    // Lógica para unirse a una sala
    alert(`Intentando unirse a la sala: ${roomId}`);
  };

  const handlePlayAI = () => {
    // Lógica para iniciar una partida contra la IA
    alert("Funcionalidad 'Jugar contra la Máquina' no implementada todavía.");
  };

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
                    className="w-full py-6 text-base bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-3"
                >
                    <Users className="h-5 w-5" />
                    Crear Sala Multijugador
                </Button>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                     <Input
                        type="text"
                        placeholder="Ingresar ID de sala..."
                        value={roomId}
                        onChange={(e) => setRoomId(e.target.value)}
                        className="flex-grow bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400"
                    />
                    <Button
                        onClick={handleJoinRoom}
                        variant="outline"
                        className="w-full sm:w-auto shrink-0 text-white border-white/40 hover:bg-white/10 hover:text-white"
                    >
                        Unirse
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
                    className="w-full py-6 text-base bg-emerald-600/80 hover:bg-emerald-600/90 text-white flex items-center justify-center gap-3"
                >
                    <Bot className="h-5 w-5" />
                    Jugar contra la Máquina
                </Button>
            </CardContent>
        </Card>
    </div>
  );
}

export default function TrucoPage() {
    return <TrucoLobby />;
}
