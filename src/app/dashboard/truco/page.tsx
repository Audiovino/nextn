
"use client";

import React from 'react';
import { TrucoGame } from '@/components/truco-game';

// --- Componente Principal ---
export default function TrucoPage() {
    return (
        <div className="space-y-6">
            <TrucoGame />
        </div>
    );
}
