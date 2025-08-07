
"use client";

import React from 'react';
import { type User } from 'firebase/auth';
import { TrucoGame } from '@/components/truco-game';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function TrucoPage() {
    const { user, loading } = useAuth();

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
    
    // Pasamos el usuario (o null) al componente del juego.
    // El componente TrucoGame se encargará de la lógica de mostrar
    // el botón de login o el lobby.
    return (
        <div className="space-y-6">
            <TrucoGame user={user} />
        </div>
    );
}
