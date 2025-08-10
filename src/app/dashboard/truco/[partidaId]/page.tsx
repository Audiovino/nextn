
"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { db } from "@/lib/firebase";
import {
  doc,
  onSnapshot,
  updateDoc,
  getDoc,
  arrayUnion,
} from "firebase/firestore";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Swords, User, Users, Hourglass, LogIn } from "lucide-react";

const TIEMPO_MEZCLADO_MS = 2000;

const cartasIniciales = [
  "1_espada", "2_espada", "3_espada", "4_espada", "5_espada", "6_espada", "7_espada",
  "10_espada", "11_espada", "12_espada",
  "1_basto", "2_basto", "3_basto", "4_basto", "5_basto", "6_basto", "7_basto",
  "10_basto", "11_basto", "12_basto",
  "1_copa", "2_copa", "3_copa", "4_copa", "5_copa", "6_copa", "7_copa",
  "10_copa", "11_copa", "12_copa",
  "1_oro", "2_oro", "3_oro", "4_oro", "5_oro", "6_oro", "7_oro",
  "10_oro", "11_oro", "12_oro",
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

  const [partida, setPartida] = useState<any>(null);
  const [loadingSala, setLoadingSala] = useState(true);
  const [cartasMano, setCartasMano] = useState<string[]>([]);
  const shuffleTimeout = useRef<NodeJS.Timeout | null>(null);
  
  const unirseSala = useCallback(async () => {
    if (!authUser || !partidaId || !partida) return;
    
    const estaEnSala = partida.jugadores.some((j: any) => j.id === authUser.uid);
    if (estaEnSala) return;

    if (partida.jugadores.length >= 4) {
      alert("Sala llena");
      router.push("/dashboard/truco");
      return;
    }
    
    const parejaAsignada = partida.jugadores.length % 2 === 0 ? 1 : 2;
    const nuevoJugador = {
      id: authUser.uid,
      nombre: authUser.email?.split('@')[0] || `Jugador${partida.jugadores.length + 1}`,
      pareja: parejaAsignada,
    };
    
    const partidaDoc = doc(db, "partidas", partidaId);
    await updateDoc(partidaDoc, {
      jugadores: arrayUnion(nuevoJugador),
    });

  }, [authUser, partidaId, partida, router]);

  useEffect(() => {
    if (authLoading || !partidaId || !authUser) return;

    setLoadingSala(true);
    const partidaDoc = doc(db, "partidas", partidaId);

    const unsubscribe = onSnapshot(partidaDoc, (docSnap) => {
      if (!docSnap.exists()) {
        alert("La sala no existe");
        router.push("/dashboard/truco");
        return;
      }
      const data = docSnap.data();
      setPartida(data);
      setCartasMano(data.cartasRepartidas?.[authUser.uid] || []);
      setLoadingSala(false);
    });

    return () => {
      unsubscribe();
      if (shuffleTimeout.current) clearTimeout(shuffleTimeout.current);
    };
  }, [partidaId, authUser, authLoading, router]);


  async function iniciarPartida() {
    if (!partida || partida.estadoPartida === "jugando" || partida.estadoPartida === "mezclando") return;
    
    const partidaDoc = doc(db, "partidas", partidaId);
    await updateDoc(partidaDoc, {
      estadoPartida: "mezclando",
      cartasMesa: [],
      rondaActual: 1,
      puntajes: { pareja1: 0, pareja2: 0 },
      turnoActual: null,
      cartasRepartidas: {},
    });

    shuffleTimeout.current = setTimeout(async () => {
      const partidaSnap = await getDoc(partidaDoc);
      if (!partidaSnap.exists()) return;
      const data = partidaSnap.data();
      const jugadoresSala = data.jugadores || [];
      const mazoBarajado = mezclarCartas(cartasIniciales);
      const cartasPorJugador = 3;
      const nuevasCartasRepartidas: { [key: string]: string[] } = {};
      
      jugadoresSala.forEach((jugador: any, i: number) => {
        nuevasCartasRepartidas[jugador.id] = mazoBarajado.slice(
          i * cartasPorJugador,
          (i + 1) * cartasPorJugador
        );
      });

      const nuevaMano = (data.manoActual || 0) + 1;
      const indiceInicio = nuevaMano % jugadoresSala.length;
      const jugadorInicio = jugadoresSala[indiceInicio]?.id || null;
      
      await updateDoc(partidaDoc, {
        estadoPartida: "jugando",
        manoActual: nuevaMano,
        turnoActual: jugadorInicio,
        cartasRepartidas: nuevasCartasRepartidas,
      });
    }, TIEMPO_MEZCLADO_MS);
  }

  const renderCartasMano = () => {
    if (!cartasMano.length) return <p className="text-muted-foreground">Esperando que repartan...</p>;
    return cartasMano.map((carta) => (
      <img
        key={carta}
        src={`/cartas/${carta}.png`}
        alt={carta}
        // onClick={() => jugarCarta(carta)}
        className="w-20 rounded-lg shadow-md cursor-pointer transform hover:scale-105 transition-transform"
      />
    ));
  };
  
  const renderCartasMesa = () => {
    return [1, 2, 3].map((ronda) => (
      <div key={`ronda-${ronda}`} className="mb-4">
        <h4 className="font-semibold text-slate-300 mb-2">Ronda {ronda}</h4>
        <div className="flex gap-4">
        {partida?.cartasMesa
          .filter((c: any) => c.ronda === ronda)
          .map((c: any, i: number) => (
            <div key={`${c.carta}-${i}`} title={`Jugador: ${c.jugador}`} className="text-center">
              <img src={`/cartas/${c.carta}.png`} alt={c.carta} className="w-16 rounded-md shadow-sm" />
              <p className="text-xs text-slate-400 mt-1">{partida.jugadores.find((j:any) => j.id === c.jugador)?.nombre}</p>
            </div>
          ))}
        </div>
      </div>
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
  
  const estaEnSala = partida?.jugadores.some((j: any) => j.id === authUser?.uid);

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
                <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                    <div className="text-center">
                        <p className="text-sm text-muted-foreground">Estado</p>
                        <p className="font-bold text-lg capitalize">{partida?.estadoPartida}</p>
                    </div>
                     <div className="text-center">
                        <p className="text-sm text-muted-foreground">Turno de</p>
                        <p className="font-bold text-lg">{partida?.jugadores.find((j:any) => j.id === partida.turnoActual)?.nombre || 'N/A'}</p>
                    </div>
                     <div className="text-center">
                        <p className="text-sm text-muted-foreground">Ronda</p>
                        <p className="font-bold text-lg">{partida?.rondaActual}</p>
                    </div>
                    {estaEnSala ? (
                        <Button
                            onClick={iniciarPartida}
                            disabled={
                            partida?.estadoPartida === "mezclando" || partida?.estadoPartida === "jugando" || partida?.jugadores.length < 4
                            }
                        >
                            {partida?.estadoPartida === "mezclando" ? "Mezclando..." : "Iniciar Partida"}
                        </Button>
                    ) : (
                        <Button onClick={unirseSala} disabled={partida?.jugadores.length >= 4}>
                            <LogIn className="mr-2 h-4 w-4" /> Unirse a la Sala
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Users /> Jugadores</CardTitle></CardHeader>
            <CardContent>
                <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {partida?.jugadores.map((j: any) => (
                    <li key={j.id} className={`p-3 rounded-lg ${j.id === authUser?.uid ? 'bg-primary/20' : 'bg-muted/50'}`}>
                        <p className="font-semibold">{j.nombre} {j.id === authUser?.uid && "(Tú)"}</p>
                        <p className="text-sm text-muted-foreground">Pareja {j.pareja}</p>
                    </li>
                ))}
                </ul>
            </CardContent>
        </Card>

        <Card>
            <CardHeader><CardTitle className="flex items-center gap-2">Mesa</CardTitle></CardHeader>
            <CardContent>
                {renderCartasMesa()}
            </CardContent>
        </Card>
        
        <Card className="sticky bottom-4">
            <CardHeader><CardTitle>Tu Mano</CardTitle></CardHeader>
            <CardContent className="flex justify-center items-center min-h-[100px] gap-4">
                {renderCartasMano()}
            </CardContent>
        </Card>
    </div>
  );
}
