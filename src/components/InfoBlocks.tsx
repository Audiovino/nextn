
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import Link from 'next/link';

export function InfoBlocks() {
  return (
    <div className="container mx-auto px-4 py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* BLOQUE PARA ASESORES */}
        <section id="asesores-claridad" className="bg-slate-900/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg text-white">
          <h2 className="text-xl md:text-2xl font-bold mb-4 text-shadow">¿Cómo funciona para Asesor?</h2>
          <ul className="space-y-3 list-disc list-inside text-slate-300">
            <li>EncaProp es solo el <strong>primer contacto</strong>.</li>
            <li>La exclusiva y la gestión siguen siendo <strong>tuyas</strong>.</li>
            <li>El encargado no firma nada ni habla de precios.</li>
          </ul>
          <small className="block mt-4 text-xs text-slate-400">*EncaProp no intermedia ni sustituye a las inmobiliarias.</small>
        </section>

        {/* BLOQUE PARA ENCARGADOS */}
        <section id="encargados-claridad" className="bg-slate-900/60 backdrop-blur-sm p-6 rounded-2xl shadow-lg text-white">
          <h2 className="text-xl md:text-2xl font-bold mb-4 text-shadow">¿Qué hace el Conserje?</h2>
          <ol className="space-y-3 list-decimal list-inside text-slate-300">
            <li>Toca “<strong>Publicar aviso</strong>”.</li>
            <li>Elije piso alto / medio / bajo.</li>
            <li>Listo: <strong>sin nombre, sin precio, sin drama</strong>.</li>
          </ol>
          <small className="block mt-4 text-xs text-slate-400">Se borra automáticamente a los 7 días si no pasa nada.</small>
        </section>
      </div>
    </div>
  );
}
