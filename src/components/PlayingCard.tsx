// src/components/PlayingCard.tsx
"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { getCardUrl } from "@/lib/truco-helpers";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

type Props = {
  suit: string;
  value: number;
  isPlayable?: boolean;
};

export default function PlayingCard({ suit, value, isPlayable = false }: Props) {
  const { authChecked, user } = useAuth(); // Usar el contexto de autenticación
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Solo intentar cargar si la autenticación ya fue verificada y hay un usuario
    if (!authChecked || !user) {
      return;
    }

    let isMounted = true;
    const fetchUrl = async () => {
      try {
        const cardUrl = await getCardUrl(suit, value);
        if (isMounted) {
          setUrl(cardUrl);
        }
      } catch (err) {
        console.error(`Error fetching card URL for ${value} of ${suit}:`, err);
        if (isMounted) {
            setError("No se pudo cargar la imagen.");
        }
      }
    };

    fetchUrl();
    return () => { isMounted = false; };
  }, [suit, value, authChecked, user]); // Añadir dependencias de autenticación
  
  const CardPlaceholder = ({ message }: { message?: string }) => (
    <div className="relative w-20 h-28 md:w-24 md:h-32 flex items-center justify-center bg-slate-700 border-2 border-slate-500 rounded-lg text-xs text-center text-white p-1">
      {message || "Cargando..."}
    </div>
  );
  
  if (error) {
    return <CardPlaceholder message={error} />;
  }

  if (!url) {
    return <CardPlaceholder />;
  }

  return (
    <div
      className={cn(
        'relative w-20 h-28 md:w-24 md:h-32',
        isPlayable && 'cursor-pointer hover:-translate-y-2 hover:border-yellow-400 transition-transform duration-200'
      )}
    >
      <Image
        src={url}
        alt={`${value} de ${suit}`}
        fill
        sizes="(max-width: 768px) 80px, 96px"
        style={{ objectFit: "contain" }}
        className="rounded-md"
        priority
      />
    </div>
  );
}