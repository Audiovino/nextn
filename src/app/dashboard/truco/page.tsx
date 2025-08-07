
"use client";

import React from 'react';
import { TrucoGame } from '@/components/truco-game';

export default function TrucoPage() {
    // El componente TrucoGame ahora maneja su propio estado de autenticación internamente
    // para evitar problemas de sincronización con la carga inicial.
    return (
        <div className="space-y-6">
            <TrucoGame />
        </div>
    );
}
