// src/components/PlayingCard.tsx
"use client";
import React from "react";
import { cardUrls } from "@/lib/cards";

type Props = {
  suit: 'OROS' | 'COPAS' | 'ESPADAS' | 'BASTOS';
  value: number;
  isPlayable?: boolean;
};

const PlayingCard = ({ suit, value, isPlayable = false }: Props) => {
    const cardKey = `${value}-${suit}`;
    const url = cardUrls[cardKey];

    if (!url) {
        return (
            <div className="relative w-20 h-28 md:w-24 md:h-32 flex items-center justify-center bg-red-200 border-2 border-red-500 rounded-lg text-xs text-center text-red-800 p-1">
                Error: URL no encontrada para {cardKey}
            </div>
        );
    }
    
    return (
        <div className={`relative w-20 h-28 md:w-24 md:h-32 ${isPlayable ? 'cursor-pointer hover:-translate-y-2 transition-transform duration-200' : ''}`}>
            <img src={url} alt={`${value} de ${suit}`} className="w-full h-full object-contain rounded-md" />
        </div>
    );
};

export default PlayingCard;
