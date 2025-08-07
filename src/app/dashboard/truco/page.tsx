
"use client";

import React, { useState, useEffect } from 'react';
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc, updateDoc, collection, getDocs, writeBatch, deleteDoc, serverTimestamp, getDoc, arrayUnion, collectionGroup, query, where, getDocsFromCache } from 'firebase/firestore';
import { getAuth, onAuthStateChanged, type User } from "firebase/auth";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Users } from 'lucide-react';

// --- Configuración de Firebase ---
const firebaseConfig = {
  apiKey: "AIzaSyDm4us4-QmtyCOCmpIyhtjN7CktM1i35PM",
  authDomain: "encaprop-49e68.firebaseapp.com",
  projectId: "encaprop",
  storageBucket: "encaprop.appspot.com",
  messagingSenderId: "798701196232",
  appId: "1:798701196232:web:40e310b1878a10f18be6fd"
};

let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}
const db = getFirestore(app);
const auth = getAuth(app);


// --- Componente Principal ---
export default function TrucoPage() {
    const [user, setUser] = useState<User | null>(null);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);
    const [rooms, setRooms] = useState<any[]>([]);
    const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
    const { toast } = useToast();
    
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setIsLoadingAuth(false);
            if (currentUser) {
                loadRooms();
            }
        });
        return () => unsubscribe();
    }, []);

    const loadRooms = () => {
        const roomsCollection = collection(db, 'rooms');
        const unsubscribe = onSnapshot(roomsCollection, (snapshot) => {
            const roomsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setRooms(roomsData);
        });
        return unsubscribe;
    };

    const handleCreateRoom = async () => {
        if (!user) {
            toast({ variant: "destructive", title: "Error", description: "Debes iniciar sesión para crear una sala." });
            return;
        }
        const roomName = `Sala de ${user.displayName || user.email?.split('@')[0]}`;
        try {
            const newRoomRef = doc(collection(db, 'rooms'));
            await setDoc(newRoomRef, {
                name: roomName,
                players: [{ uid: user.uid, name: user.displayName || 'Jugador' }],
                status: 'waiting',
                createdAt: serverTimestamp(),
                hostId: user.uid
            });
            toast({ title: "¡Éxito!", description: `Sala "${roomName}" creada.` });
            setCurrentRoomId(newRoomRef.id);
        } catch (error) {
            console.error("Error creating room:", error);
            toast({ variant: "destructive", title: "Error", description: "No se pudo crear la sala." });
        }
    };
    
    const handleJoinRoom = async (roomId: string) => {
        if (!user) {
            toast({ variant: "destructive", title: "Error", description: "Debes iniciar sesión para unirte." });
            return;
        }

        const roomRef = doc(db, 'rooms', roomId);
        const roomSnap = await getDoc(roomRef);

        if (roomSnap.exists()) {
            const roomData = roomSnap.data();
            if (roomData.players.some((p: any) => p.uid === user.uid)) {
                 toast({ variant: "destructive", title: "Ya estás en la sala" });
                 setCurrentRoomId(roomId); 
                 return;
            }
            if (roomData.players.length >= 4) {
                 toast({ variant: "destructive", title: "Sala llena", description: "No puedes unirte, la sala está completa." });
                 return;
            }
            
            await updateDoc(roomRef, {
                players: arrayUnion({ uid: user.uid, name: user.displayName || 'Jugador' })
            });
            toast({ title: "¡Éxito!", description: "Te has unido a la sala." });
            setCurrentRoomId(roomId);
        }
    };

    if (currentRoomId) {
        // Here you would render the GameBoard component, passing roomId and user
        // For now, let's just show a placeholder
        return (
            <div>
                <h2>Sala de Juego: {currentRoomId}</h2>
                <Button onClick={() => setCurrentRoomId(null)}>Salir de la sala</Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Salas de Truco</CardTitle>
                    <CardDescription>Crea una sala nueva o únete a una partida existente.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleCreateRoom} disabled={isLoadingAuth}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Crear Sala
                    </Button>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {rooms.length > 0 ? rooms.map(room => (
                    <Card key={room.id} className="flex flex-col">
                        <CardHeader>
                            <CardTitle className="text-lg">{room.name}</CardTitle>
                            <CardDescription>
                                {room.status === 'waiting' ? 'Esperando jugadores...' : 'En partida'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                             <div className="flex items-center text-sm text-muted-foreground">
                                <Users className="mr-2 h-4 w-4" />
                                <span>{room.players.length} / 4 jugadores</span>
                             </div>
                             <ul className="text-xs list-disc list-inside mt-2 pl-2">
                                {room.players.map((p: any) => <li key={p.uid}>{p.name}</li>)}
                             </ul>
                        </CardContent>
                        <div className="p-4 pt-0">
                           <Button 
                             className="w-full" 
                             onClick={() => handleJoinRoom(room.id)} 
                             disabled={isLoadingAuth || room.status !== 'waiting' || room.players.length >= 4}
                           >
                             Unirse a la Sala
                           </Button>
                        </div>
                    </Card>
                )) : (
                     <p className="text-muted-foreground col-span-full text-center py-8">
                        {isLoadingAuth ? 'Cargando salas...' : 'No hay salas disponibles. ¡Crea la primera!'}
                    </p>
                )}
            </div>
        </div>
    );
}
