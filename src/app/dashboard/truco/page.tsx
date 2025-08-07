"use client";

import React from 'react';
import type { User } from 'firebase/auth';
import { TrucoGame } from '@/components/truco-game';
import { auth } from '@/lib/firebase';

export default function TrucoPage() {
    // Se obtiene el usuario directamente de la instancia de auth ya inicializada.
    // Esto evita la recarga y la necesidad de onAuthStateChanged aquí.
    const currentUser: User | null = auth.currentUser;

    return (
        <div className="space-y-6">
            {/* 
              Se pasa el usuario actual como una prop. 
              El componente TrucoGame se encargará de mostrar el login si es null, 
              o el lobby si ya está autenticado.
            */}
            <TrucoGame user={currentUser} />
        </div>
    );
}
