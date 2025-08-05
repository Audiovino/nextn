
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc, updateDoc, collection, getDoc, arrayUnion, type Unsubscribe, type DocumentData } from 'firebase/firestore';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from './ui/card';
import { List, ListItem } from './ui/list'; // Assuming a List component exists for simplicity

// --- Firebase Config (move to a shared lib in a real app) ---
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

// --- Component ---
export function TrucoGame() {
  const [view, setView] = useState<'login' | 'lobby' | 'mesa'>('login');
  const [clave, setClave] = useState('');
  const [user, setUser] = useState<{ uid: string; name: string } | null>(null);
  const [salas, setSalas] = useState<DocumentData[]>([]);
  const [currentSala, setCurrentSala] = useState<DocumentData | null>(null);
  const [currentSalaId, setCurrentSalaId] = useState<string | null>(null);
  
  const { toast } = useToast();

  const handleLogin = () => {
    if (clave.trim().length < 4) {
      toast({ variant: "destructive", title: "Clave inválida", description: "La clave debe tener al menos 4 caracteres." });
      return;
    }
    const name = 'Encargado ' + clave.slice(-3);
    const uid = clave;
    setUser({ uid, name });
    setView('lobby');
    toast({ title: `¡Hola, ${name}!`, description: "Bienvenido al lobby de EncaTruco." });
  };

  const handleCrearSala = async () => {
    if (!user) return;
    const id = Date.now().toString();
    try {
      await setDoc(doc(db, 'salasTruco', id), {
        id,
        jugadores: [user.uid],
        nombres: [user.name],
        puntos: { A: 0, B: 0 },
        mensajes: []
      });
      toast({ title: "Sala creada", description: `Te uniste a la sala ${id}.` });
      handleUnirse(id);
    } catch (error) {
      console.error("Error creando sala:", error);
      toast({ variant: "destructive", title: "Error", description: "No se pudo crear la sala." });
    }
  };
  
  const handleUnirse = useCallback(async (id: string) => {
    if (!user) return;
    const ref = doc(db, 'salasTruco', id);
    try {
      const salaDoc = await getDoc(ref);
      if (!salaDoc.exists()) {
        toast({ variant: "destructive", title: "Error", description: "La sala no existe." });
        return;
      }
      const sala = salaDoc.data();
      if (sala.jugadores.length >= 4) {
        toast({ variant: "destructive", title: "Sala llena", description: "Esta sala ya tiene 4 jugadores." });
        return;
      }
      if (!sala.jugadores.includes(user.uid)) {
        await updateDoc(ref, {
          jugadores: arrayUnion(user.uid),
          nombres: arrayUnion(user.name)
        });
      }
      setCurrentSalaId(id);
      setView('mesa');
    } catch (error) {
       console.error("Error al unirse a la sala:", error);
       toast({ variant: "destructive", title: "Error", description: "No se pudo unir a la sala." });
    }
  }, [user, toast]);

  useEffect(() => {
    if (view !== 'lobby') return;

    const unsub = onSnapshot(collection(db, 'salasTruco'), snap => {
      const salasData: DocumentData[] = [];
      snap.forEach(d => {
        salasData.push(d.data());
      });
      setSalas(salasData);
    });
    
    return () => unsub();
  }, [view]);

  useEffect(() => {
    let unsub: Unsubscribe | undefined;
    if (view === 'mesa' && currentSalaId) {
      unsub = onSnapshot(doc(db, 'salasTruco', currentSalaId), (docSnap) => {
        if (docSnap.exists()) {
          setCurrentSala(docSnap.data());
        } else {
          setView('lobby');
          setCurrentSalaId(null);
          toast({ title: "La sala fue cerrada.", variant: "destructive" });
        }
      });
    }
    return () => {
      if (unsub) unsub();
    };
  }, [view, currentSalaId, toast]);

  if (view === 'login') {
    return (
      <div className="space-y-4">
        <Input 
          value={clave} 
          onChange={(e) => setClave(e.target.value)} 
          placeholder="Ingresá tu clave de encargado" 
          onKeyUp={(e) => e.key === 'Enter' && handleLogin()}
        />
        <Button onClick={handleLogin} className="w-full">Entrar</Button>
      </div>
    );
  }

  if (view === 'lobby') {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Hola, {user?.name}</h3>
          <Button onClick={handleCrearSala}>Crear Sala 2v2</Button>
        </div>
        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold mb-2">Salas Disponibles</h4>
            {salas.length === 0 ? (
              <p className="text-muted-foreground text-sm">No hay salas activas. ¡Creá la primera!</p>
            ) : (
                <ul className="space-y-2">
                    {salas.map(sala => (
                    <li key={sala.id} className="flex justify-between items-center p-2 rounded-md border">
                        <span>Sala de {sala.nombres[0]} ({sala.jugadores.length}/4)</span>
                        <Button size="sm" onClick={() => handleUnirse(sala.id)} disabled={sala.jugadores.length >= 4}>
                            Unirse
                        </Button>
                    </li>
                    ))}
                </ul>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (view === 'mesa' && currentSala) {
    return (
      <div className="space-y-4">
        <div className="text-center font-bold text-lg">
            Equipo A: {currentSala.puntos.A} – Equipo B: {currentSala.puntos.B}
        </div>
        <div className="text-sm">Jugadores: {currentSala.nombres.join(', ')}</div>
        <Card className="min-h-[150px]">
            <CardContent className="p-4 flex flex-wrap justify-center items-center gap-2">
                <p className="text-muted-foreground">Área de juego. Lógica de cartas no implementada.</p>
            </CardContent>
        </Card>
        <div className="flex gap-2">
            <Input placeholder="Chat no implementado" disabled/>
            <Button disabled>Enviar</Button>
        </div>
        <Button variant="outline" onClick={() => setView('lobby')}>Salir de la mesa</Button>
      </div>
    );
  }

  return null;
}
