"use client";

import React, { useState, useEffect } from 'react';
import { getAuth, type User } from 'firebase/auth';
import { TrucoGame } from '@/components/truco-game';
import { auth } from '@/lib/firebase'; // Importa la instancia de auth centralizada

export default function TrucoPage() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // onAuthStateChanged devuelve una función para darse de baja (unsubscribe)
        const unsubscribe = auth.onAuthStateChanged(firebaseUser => {
            setUser(firebaseUser);
            setLoading(false);
        });

        // Limpia el listener cuando el componente se desmonta
        return () => unsubscribe();
    }, []);

    if (loading) {
        return <div className="text-center text-muted-foreground py-10">Cargando EncaTruco...</div>;
    }

    return (
        <div className="space-y-6">
            <TrucoGame user={user} />
        </div>
    );
}