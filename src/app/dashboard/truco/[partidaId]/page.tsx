
"use client";

import React, { useEffect, useState } from "react";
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

export default function TrucoSala() {
  const params = useParams();
  const partidaId = params.partidaId as string;
  const router = useRouter();
  const { user: authUser, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [partida, setPartida] = useState<any>(null);
  const [loadingSala, setLoadingSala] = useState(true);

  useEffect(() => {
    if (authLoading || !partidaId) {
        return;
    }
     if (!authUser) {
        router.push("/login");
        return;
    }

    const partidaDocRef = doc(db, "partidas", partidaId);

    const unsubscribe = onSnapshot(partidaDocRef, async (docSnap) => {
        if (!docSnap.exists()) {
            toast({ variant: "destructive", title: "Error", description: "Esta sala ya no existe." });
            router.push("/dashboard/truco");
            return;
        }

        const partidaData = docSnap.data();
        setPartida(partidaData);
        setLoadingSala(false);

        const estaEnSala = partidaData.jugadores?.some((j: any) => j.id === authUser.uid);
        if (!estaEnSala && partidaData.jugadores?.length < 4) {
            const nuevoJugador = {
                id: authUser.uid,
                nombre: authUser.email?.split('@')[0] || `Jugador${partidaData.jugadores.length + 1}`,
            };
            try {
                await updateDoc(partidaDocRef, {
                    jugadores: arrayUnion(nuevoJugador),
                });
                toast({ title: `¡Te has unido a la sala ${partidaId}!` });
            } catch(e) {
                console.error("Error al unirse a la sala: ", e);
                 toast({ variant: "destructive", title: "Error", description: "No se pudo unir a la sala."});
            }
        }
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
        const partidaRef = doc(db, "partidas", partidaId);
        await updateDoc(partidaRef, {
            jugadores: arrayUnion(...nuevosBots)
        });
        toast({ title: `${botsParaAnadir} bots añadidos.` });
    } catch (error) {
        console.error("Error al añadir bots:", error);
        toast({ variant: "destructive", title: "Error", description: "No se pudieron añadir los bots." });
    }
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
                <pre>{JSON.stringify(partida, null, 2)}</pre>
                 {partida?.jugadores?.length < 4 && (
                    <Button onClick={completarConBots} className="mt-4">
                        <Bot className="mr-2 h-4 w-4" /> Completar con Bots
                    </Button>
                )}
            </CardContent>
        </Card>
    </div>
  );
}
