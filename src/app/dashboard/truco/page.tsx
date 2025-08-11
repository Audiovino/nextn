
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, addDoc, getDoc, doc, serverTimestamp, onSnapshot, query, where, orderBy, limit } from "firebase/firestore";
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import { Swords, LogIn, PlusCircle } from 'lucide-react';

export default function TrucoLobby() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [roomIdInput, setRoomIdInput] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [isJoining, setIsJoining] = useState(false);
    const [salas, setSalas] = useState<any[]>([]);

    useEffect(() => {
        if (loading || !user) return;

        const q = query(
            collection(db, "salas_truco"), 
            where('estado', '==', 'esperando'),
            orderBy('createdAt', 'desc'),
            limit(20)
        );

        const unsubSalas = onSnapshot(q, (snap) => {
          const arr: any[] = [];
          snap.forEach((doc) => {
             arr.push({ id: doc.id, ...doc.data() })
          });
          setSalas(arr);
        });

        return () => unsubSalas();
    }, [user, loading]);

    const handleCreateRoom = async () => {
        if (!user) {
            toast({
                variant: "destructive",
                title: "No estás autenticado",
                description: "Por favor, inicia sesión para crear una sala."
            });
            return;
        }

        setIsCreating(true);
        try {
            const newRoom = {
                hostId: user.uid,
                jugadores: [{
                    id: user.uid,
                    nombre: user.email?.split('@')[0] || `Jugador1`,
                }],
                estado: "esperando",
                createdAt: serverTimestamp(),
                nombre: `Partida ${new Date().toLocaleTimeString()}`
            };
            const docRef = await addDoc(collection(db, "salas_truco"), newRoom);
            toast({
                title: "Sala de Truco creada",
                description: `Redirigiendo a la sala...`
            });
            router.push(`/dashboard/truco/${docRef.id}`);
        } catch (error: any) {
            console.error("Error creating Truco room: ", error);
            let description = "No se pudo crear la sala de Truco. Inténtalo de nuevo.";
            if (error.code === 'permission-denied') {
                description = "Error de permisos. Asegúrate de que las reglas de la base de datos permitan la creación de salas.";
            }
            toast({
                variant: "destructive",
                title: "Error al crear sala",
                description: description
            });
        } finally {
            setIsCreating(false);
        }
    };

    const handleJoinRoom = async (roomId: string) => {
        if (!user) {
            toast({ variant: "destructive", title: "Debes iniciar sesión para unirte." });
            return;
        }
        if (!roomId.trim()) {
            toast({
                variant: "destructive",
                title: "ID de sala inválido",
                description: "Por favor, ingresa un ID de sala para unirte."
            });
            return;
        }

        setIsJoining(true);
        try {
            const roomDocRef = doc(db, "salas_truco", roomId);
            const docSnap = await getDoc(roomDocRef);

            if (docSnap.exists()) {
                const roomData = docSnap.data();
                const yaEnSala = roomData.jugadores.some((j: any) => j.id === user.uid);

                if (!yaEnSala && roomData.jugadores.length >= 4) {
                   toast({ variant: "destructive", title: "Sala llena", description: "Esta sala ya tiene 4 jugadores." });
                   setIsJoining(false);
                   return;
                }
                router.push(`/dashboard/truco/${roomId}`);
            } else {
                toast({
                    variant: "destructive",
                    title: "Sala no encontrada",
                    description: "No se encontró ninguna sala con ese ID. Verifica que sea correcto.",
                });
            }
        } catch (error) {
            console.error("Error joining room:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Ocurrió un error al intentar unirse a la sala.",
            });
        } finally {
            setIsJoining(false);
        }
    };

    if (loading) {
        return (
          <div className="flex items-center justify-center h-full">
            <p>Cargando...</p>
          </div>
        )
    }

    return (
        <div className="flex flex-col gap-6">
            <Card className="w-full">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Swords />
                        Salas de Juego Truco
                    </CardTitle>
                    <CardDescription>
                        Creá una sala nueva para jugar con tus colegas o unite a una existente.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button 
                        onClick={handleCreateRoom} 
                        className="w-full"
                        disabled={isCreating || isJoining}
                    >
                        <PlusCircle className="mr-2 h-4 w-4" />
                        {isCreating ? "Creando sala..." : "Crear Sala Nueva"}
                    </Button>
                    
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground">
                                O
                            </span>
                        </div>
                    </div>

                    <div className="space-y-2">
                         <div className="flex items-center gap-2">
                            <Input 
                                type="text"
                                value={roomIdInput}
                                onChange={(e) => setRoomIdInput(e.target.value)}
                                placeholder="Ingresá el ID de la sala"
                                disabled={isJoining || isCreating}
                            />
                            <Button 
                                onClick={() => handleJoinRoom(roomIdInput)}
                                disabled={isJoining || isCreating || !roomIdInput}
                            >
                                <LogIn className="h-4 w-4 mr-2" />
                                {isJoining ? "Uniéndote..." : "Unirse"}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Salas Disponibles</CardTitle>
                </CardHeader>
                <CardContent>
                    {salas.length > 0 ? (
                        <ul className="space-y-2">
                            {salas.map((sala) => (
                                <li key={sala.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
                                    <div>
                                        <p className="font-semibold">{sala.nombre || `Sala ${sala.id}`}</p>
                                        <p className="text-sm text-muted-foreground">
                                            Jugadores: {sala.jugadores?.length || 0}/4
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            Estado: {sala.estado}
                                        </p>
                                    </div>
                                    <Button
                                        size="sm"
                                        onClick={() => handleJoinRoom(sala.id)}
                                        disabled={isJoining}
                                    >
                                        Unirse
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-muted-foreground text-center">No hay salas esperando jugadores. ¡Creá una!</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
