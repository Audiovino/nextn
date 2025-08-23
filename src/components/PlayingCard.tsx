
// src/components/PlayingCard.tsx
import React from "react";

type Props = {
  src: string; // URL pública de Firebase Storage
  alt?: string;
  width?: number;  // ancho deseado en px (opcional)
};

export default function PlayingCard({ src, alt = "Carta", width = 88 }: Props) {
  return (
    <div
      className="relative aspect-[5/7] select-none"
      style={{ width }} // 88px de ancho por defecto (alto se calcula por el aspect)
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        // object-contain = NO recorta; ajusta con barras laterales si hace falta
      />
    </div>
  );
}
