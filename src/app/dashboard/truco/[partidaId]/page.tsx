
"use client";

import React, { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import {
  doc,
  onSnapshot,
  updateDoc,
  arrayUnion,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Swords, User, Users, Hourglass, Bot, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function TrucoSala() {
  const params = useParams();
  const partidaId = params.partidaId as string;
  const router = useRouter();
  const { user: authUser, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [partida, setPartida] = useState<any>(null);
  const [loadingSala, setLoadingSala] = useState(true);

  // Efecto para unirse a la sala si es necesario
  useEffect(() => {
    const unirseASalaSiNecesario = async () => {
      if (!authUser || !partidaId || !partida) return;

      const estaEnSala = partida.jugadores?.some((j: any) => j.id === authUser.uid);
      
      if (!estaEnSala && partida.jugadores?.length < 4) {
        const nuevoJugador = {
          id: authUser.uid,
          nombre: authUser.email?.split('@')[0] || `Jugador${partida.jugadores.length + 1}`,
        };
        try {
          const partidaRef = doc(db, "salas_truco", partidaId);
          await updateDoc(partidaRef, {
            jugadores: arrayUnion(nuevoJugador),
          });
          toast({ title: `¡Te has unido a la sala ${partidaId}!` });
        } catch (e) {
          console.error("Error al unirse a la sala: ", e);
          toast({ variant: "destructive", title: "Error", description: "No se pudo unir a la sala." });
        }
      }
    };
    
    if (partida) {
      unirseASalaSiNecesario();
    }
  }, [partida, authUser, partidaId, toast]);


  // Efecto para escuchar cambios en la partida
  useEffect(() => {
    if (authLoading || !partidaId) {
        return;
    }
     if (!authUser) {
        router.push("/login");
        return;
    }

    const partidaDocRef = doc(db, "salas_truco", partidaId);

    const unsubscribe = onSnapshot(partidaDocRef, (docSnap) => {
        if (!docSnap.exists()) {
            toast({ variant: "destructive", title: "Error", description: "Esta sala ya no existe." });
            router.push("/dashboard/truco");
            return;
        }
        setPartida(docSnap.data());
        setLoadingSala(false);
    });

    return () => unsubscribe();
  }, [partidaId, authUser, authLoading, router, toast]);

   const completarConBots = async () => {
    if (!partida || partida.jugadores.length >= 4) return;

    const botsParaAnadir = 4 - partida.jugadores.length;
    const nuevosBots = [];
    for (let i = 0; i < botsParaAnadir; i++) {
        nuevosBots.push({
            id: `bot_${Date.now()}_${i}`,
            nombre: `Bot ${partida.jugadores.length + i + 1}`,
            esBot: true
        });
    }

    try {
        const partidaRef = doc(db, "salas_truco", partidaId);
        await updateDoc(partidaRef, {
            jugadores: arrayUnion(...nuevosBots)
        });
        toast({ title: `${botsParaAnadir} bots añadidos.` });
    } catch (error) {
        console.error("Error al añadir bots:", error);
        toast({ variant: "destructive", title: "Error", description: "No se pudieron añadir los bots." });
    }
  };

  const iniciarPartida = async () => {
    if (!partida || partida.jugadores.length !== 4) {
        toast({ variant: "destructive", title: "Faltan jugadores", description: "Se necesitan 4 jugadores para empezar."});
        return;
    }

    const suits = ['espada', 'basto', 'oro', 'copa'];
    const numbers = ['1', '2', '3', '4', '5', '6', '7', '10', '11', '12'];
    const deck = suits.flatMap(suit => numbers.map(num => ({ number: num, suit: suit })));
    deck.sort(() => Math.random() - 0.5);

    const manos: { [key: string]: any[] } = {};
    partida.jugadores.forEach((jugador: any) => {
        manos[jugador.id] = deck.splice(0, 3);
    });
    
    try {
        const partidaRef = doc(db, "salas_truco", partidaId);
        await updateDoc(partidaRef, {
            estado: 'en_juego',
            manos: manos,
            turno: partida.jugadores[0].id,
            rondaActual: 1,
            puntaje: { equipo1: 0, equipo2: 0 },
            cartasEnMesa: [],
        });
        toast({ title: "¡Partida iniciada!", description: "Se han repartido las cartas."});
    } catch (error) {
        console.error("Error al iniciar la partida:", error);
        toast({ variant: "destructive", title: "Error", description: "No se pudo iniciar la partida." });
    }
  }
  
  if (authLoading || loadingSala) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-white">
        <Hourglass className="animate-spin mr-2 h-8 w-8" />
        <p className="mt-2 text-lg">Cargando sala...</p>
      </div>
    );
  }

  if (partida?.estado === 'en_juego') {
    // Aca ira la interfaz del juego
    return (
        <div className="p-4 md:p-6 space-y-6">
            <Card>
                 <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Swords /> Partida de Truco - {partidaId}</CardTitle>
                    <CardDescription>¡A jugar!</CardDescription>
                </CardHeader>
                <CardContent>
                    <pre>{JSON.stringify(partida, null, 2)}</pre>
                </CardContent>
            </Card>
        </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2"><Swords /> Sala de Espera</CardTitle>
                    <p className="text-sm text-muted-foreground">ID: {partidaId}</p>
                </div>
                 <CardDescription>Esperando a que se unan todos los jugadores para empezar la partida.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="p-4 rounded-lg bg-background/50">
                    <h3 className="font-semibold mb-3 flex items-center gap-2"><Users /> Jugadores ({partida?.jugadores?.length || 0}/4)</h3>
                    <ul className="space-y-2">
                        {partida?.jugadores?.map((jugador: any, index: number) => (
                             <li key={jugador.id} className="flex items-center gap-3 p-2 rounded-md bg-muted/40">
                                <span className="font-bold text-primary">{index + 1}.</span>
                                {jugador.esBot ? <Bot className="h-5 w-5 text-green-400" /> : <User className="h-5 w-5" />}
                                <span className="font-medium">{jugador.nombre}</span>
                                {partida.hostId === jugador.id && <span className="text-xs text-amber-400 ml-auto">(Anfitrión)</span>}
                            </li>
                        ))}
                        {[...Array(4 - (partida?.jugadores?.length || 0))].map((_, i) => (
                             <li key={`empty-${i}`} className="flex items-center gap-3 p-2 rounded-md bg-muted/20 animate-pulse">
                                <span className="font-bold text-muted-foreground">{ (partida?.jugadores?.length || 0) + i + 1}.</span>
                                <Hourglass className="h-5 w-5 text-muted-foreground" />
                                <span className="font-medium text-muted-foreground">Esperando jugador...</span>
                            </li>
                        ))}
                    </ul>
                </div>
                
                 {authUser?.uid === partida?.hostId && (
                     <div className="flex flex-col sm:flex-row gap-2">
                        <Button 
                            onClick={completarConBots} 
                            disabled={partida?.jugadores?.length >= 4}
                            className="flex-1"
                            variant="outline"
                        >
                            <Bot className="mr-2 h-4 w-4" /> Completar con Bots
                        </Button>
                        <Button 
                            onClick={iniciarPartida}
                            disabled={partida?.jugadores?.length !== 4}
                            className="flex-1"
                        >
                            <Play className="mr-2 h-4 w-4" /> Iniciar Partida
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    </div>
  );
}
