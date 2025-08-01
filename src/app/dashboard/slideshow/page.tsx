"use client";

import React from 'react';
import { Slideshow } from '@/components/Slideshow';

export default function SlideshowPage() {
  return (
    <div className="space-y-6">
      <div className="text-center">
          <h1 className="text-3xl font-bold">Guía Rápida de Uso</h1>
          <p className="text-muted-foreground mt-2">Un resumen visual para que aproveches al máximo la plataforma.</p>
      </div>
      <Slideshow />
    </div>
  );
}
