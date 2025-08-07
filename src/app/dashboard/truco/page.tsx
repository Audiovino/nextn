
"use client";

import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { TrucoGame } from '@/components/truco-game';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function TrucoPage() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // onAuthStateChanged is the recommended way to get the current user.
        // It handles the case where the component loads before auth is initialized.
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            setUser(firebaseUser);
            setLoading(false);
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, []);

    if (loading) {
        return (
            <Card className="max-w-md mx-auto">
                <CardHeader className="text-center">
                    <Loader2 className="mx-auto h-12 w-12 animate-spin" />
                    <CardTitle>Cargando Partida...</CardTitle>
                    <CardDescription>Verificando tu sesión.</CardDescription>
                </CardHeader>
            </Card>
        );
    }
    
    // Pass the authenticated user to the game component.
    // The TrucoGame component will handle the logic for login or showing the lobby.
    return (
        <div className="space-y-6">
            <TrucoGame user={user} />
        </div>
    );
}
