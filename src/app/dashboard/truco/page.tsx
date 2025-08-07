"use client";

import React from 'react';
import { TrucoGame } from '@/components/truco-game';
import { getAuth, type User } from 'firebase/auth';

// --- Componente Principal ---
export default function TrucoPage() {
    // Es importante obtener el estado actual del usuario aquí para pasarlo al componente.
    const auth = getAuth();
    const currentUser = auth.currentUser;

    return (
        <div className="space-y-6">
            <TrucoGame user={currentUser} />
        </div>
    );
}
