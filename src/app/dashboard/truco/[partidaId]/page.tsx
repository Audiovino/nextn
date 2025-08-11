
"use client";

import React, { useEffect, useState, useCallback } from "react";
import { db } from "@/lib/firebase";
import {
  doc,
  onSnapshot,
  updateDoc,
  arrayUnion,
  getDoc,
} from "firebase/firestore";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Swords, User, Users, Hourglass, Bot, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TIEMPO_MEZCLADO_MS = 2000;

const cartasIniciales = [
  "1_espada", "2_espada", "3_espada", "4_espada", "5_espada", "6_espada", "7_espada", "10_espada", "11_espada", "12_espada",
  "1_basto", "2_basto", "3_basto", "4_basto", "5_basto", "6_basto", "7_basto", "10_basto", "11_basto", "12_basto",
  "1_copa", "2_copa", "3_copa", "4_copa", "5_copa", "6_copa", "7_copa", "10_copa", "11_copa", "12_copa",
  "1_oro", "2_oro", "3_oro", "4_oro", "5_oro", "6_oro", "7_oro", "10_oro", "11_oro", "12_oro",
];

function mezclarCartas(array: string[]) {
  const copia = [...array];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export default function TrucoSala() {
  const params = useParams();
  const partidaId = params.partidaId as string;
  const router = useRouter();
  const { user: authUser, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [partida, setPartida] = useState<any>(null);
  const [loadingSala, setLoadingSala] = useState(true);
  const [cartasMano, setCartasMano] = useState<string[]>([]);

  const unirseASalaSiNecesario = useCallback(async () => {
    if (!authUser || !partidaId) return;

    const partidaDocRef = doc(db, "partidas", partidaId);
    const partidaSnap = await getDoc(partidaDocRef);

    if (!partidaSnap.exists()) {
      toast({ variant: "destructive", title: "Error", description: "Esta sala ya no existe." });
      router.push("/dashboard/truco");
      return;
    }

    const partidaData = partidaSnap.data();
    const estaEnSala = partidaData.jugadores.some((j: any) => j.id === authUser.uid);

    if (!estaEnSala && partidaData.jugadores.length < 4) {
      const parejaAsignada = partidaData.jugadores.length < 2 ? 1 : 2;
      const nuevoJugador = {
        id: authUser.uid,
        nombre: authUser.email?.split('@')[0] || `Jugador${partidaData.jugadores.length + 1}`,
        pareja: parejaAsignada,
        esBot: false,
      };
      await updateDoc(partidaDocRef, {
        jugadores: arrayUnion(nuevoJugador),
      });
      toast({ title: "¡Te has unido a la sala!" });
    }
  }, [authUser, partidaId, router, toast]);
  
  useEffect(() => {
    if (authLoading) return;
    if (!authUser) {
      router.push('/login');
      return;
    }
    
    unirseASalaSiNecesario();

    const partidaDoc = doc(db, "partidas", partidaId);
    const unsubscribe = onSnapshot(partidaDoc, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setPartida(data);
        setCartasMano(data.cartasRepartidas?.[authUser.uid] || []);
      } else {
        toast({ variant: "destructive", title: "Error", description: "Esta sala ya no existe." });
        router.push("/dashboard/truco");
      }
      setLoadingSala(false);
    });

    return () => unsubscribe();
  }, [partidaId, authUser, authLoading, router, toast, unirseASalaSiNecesario]);

  async function completarConBots() {
    if (!partida) return;
    const partidaDoc = doc(db, "partidas", partidaId);
    const jugadoresActuales = partida.jugadores.length;
    const botsNecesarios = 4 - jugadoresActuales;

    if (botsNecesarios <= 0) {
      toast({ title: "La sala ya está llena." });
      return;
    }

    let nuevosBots = [];
    for (let i = 0; i < botsNecesarios; i++) {
        const numeroJugador = jugadoresActuales + i + 1;
        const parejaAsignada = numeroJugador < 3 ? 1 : 2;
        nuevosBots.push({
            id: `bot_${i}`,
            nombre: `Bot ${i+1}`,
            pareja: parejaAsignada,
            esBot: true
        });
    }

    await updateDoc(partidaDoc, {
        jugadores: arrayUnion(...nuevosBots)
    });
    toast({ title: `${botsNecesarios} bots añadidos a la partida.`});
  }

  async function iniciarPartida() {
    if (!partida || partida.jugadores.length < 4 || partida.estadoPartida === "jugando") return;
    
    const partidaDoc = doc(db, "partidas", partidaId);
    
    // Barajar y repartir cartas
    const mazoBarajado = mezclarCartas(cartasIniciales);
    const cartasPorJugador = 3;
    const nuevasCartasRepartidas: { [key: string]: string[] } = {};
    partida.jugadores.forEach((jugador: any, i: number) => {
      nuevasCartasRepartidas[jugador.id] = mazoBarajado.slice(
        i * cartasPorJugador,
        (i + 1) * cartasPorJugador
      );
    });

    const nuevaMano = (partida.manoActual || 0) + 1;
    const indiceInicio = nuevaMano % partida.jugadores.length;
    const jugadorInicio = partida.jugadores[indiceInicio]?.id || null;

    await updateDoc(partidaDoc, {
      estadoPartida: "jugando",
      cartasMesa: [],
      rondaActual: 1,
      turnoActual: jugadorInicio,
      manoActual: nuevaMano,
      cartasRepartidas: nuevasCartasRepartidas,
    });
    toast({ title: "¡Partida iniciada!" });
  }

  const renderCartasMano = () => {
    if (partida?.estadoPartida !== "jugando" || !cartasMano.length) {
      return <p className="text-muted-foreground">Esperando que repartan...</p>;
    }
    return cartasMano.map((carta) => (
      <img
        key={carta}
        src={`/cartas/${carta}.png`}
        alt={carta}
        className="w-20 rounded-lg shadow-md cursor-pointer transform hover:scale-105 transition-transform"
      />
    ));
  };
  
  if (authLoading || loadingSala) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Hourglass className="animate-spin mr-2" />
        Cargando sala...
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2"><Swords /> Sala de Truco</CardTitle>
                    <p className="text-sm text-muted-foreground">ID: {partidaId}</p>
                </div>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
                    <div className="text-center">
                        <p className="text-sm text-muted-foreground">Estado</p>
                        <p className="font-bold text-lg capitalize">{partida?.estadoPartida}</p>
                    </div>
                     <div className="text-center">
                        <p className="text-sm text-muted-foreground">Turno de</p>
                        <p className="font-bold text-lg truncate">{partida?.jugadores.find((j:any) => j.id === partida.turnoActual)?.nombre || 'N/A'}</p>
                    </div>
                     <div className="text-center">
                        <p className="text-sm text-muted-foreground">Ronda</p>
                        <p className="font-bold text-lg">{partida?.rondaActual}</p>
                    </div>
                    <div className="flex flex-col gap-2">
                        <Button
                            onClick={iniciarPartida}
                            disabled={partida?.estadoPartida === "jugando" || partida?.jugadores.length < 4}
                            className="w-full"
                        >
                            <Play className="mr-2 h-4 w-4" />
                            Iniciar Partida
                        </Button>
                         <Button
                            onClick={completarConBots}
                            disabled={partida?.estadoPartida === "jugando" || partida?.jugadores.length >= 4}
                            variant="outline"
                            className="w-full"
                        >
                            <Bot className="mr-2 h-4 w-4" />
                            Completar con Bots
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Users /> Jugadores ({partida?.jugadores?.length || 0}/4)</CardTitle></CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, index) => {
                    const jugador = partida?.jugadores[index];
                    return (
                         <div key={jugador?.id || index} className={`p-3 rounded-lg flex items-center gap-2 ${jugador?.id === authUser?.uid ? 'bg-primary/20' : 'bg-muted/50'}`}>
                           {jugador ? (
                            <>
                              {jugador.esBot ? <Bot className="h-5 w-5 text-muted-foreground" /> : <User className="h-5 w-5 text-muted-foreground" />}
                              <div className="min-w-0">
                                <p className="font-semibold truncate">{jugador.nombre} {jugador.id === authUser?.uid && "(Tú)"}</p>
                                <p className="text-sm text-muted-foreground">Pareja {jugador.pareja}</p>
                              </div>
                            </>
                           ) : (
                             <div className="flex items-center gap-2 opacity-50">
                                <Hourglass className="h-5 w-5"/>
                                <p>Esperando...</p>
                            </div>
                           )}
                        </div>
                    );
                })}
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader><CardTitle>Mesa</CardTitle></CardHeader>
            <CardContent className="min-h-[100px]">
                {/* Lógica para renderizar cartas en la mesa */}
            </CardContent>
        </Card>
        
        <Card className="sticky bottom-4">
            <CardHeader><CardTitle>Tu Mano</CardTitle></CardHeader>
            <CardContent className="flex justify-center items-center min-h-[120px] gap-4">
                {renderCartasMano()}
            </CardContent>
        </Card>
    </div>
  );
}
