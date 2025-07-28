
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import Link from 'next/link';

export function InfoBlocks() {
  return (
    <section id="ahorro" className="py-10 scroll-mt-20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* BLOQUE PARA ASESORES */}
          <div className="bg-black/20 backdrop-blur-sm border border-white/10 p-6 rounded-2xl shadow-lg text-white space-y-4 flex flex-col">
              <h2 className="text-xl font-bold flex items-center gap-2 text-shadow">
                ¿Cómo funciona para Asesor?
              </h2>
              <div className="space-y-3 text-base flex-grow leading-relaxed text-slate-300">
                  <p>EncaProp es solo el <strong>primer contacto</strong>. La exclusiva y la gestión siguen siendo <strong>tuyas</strong>. El encargado no firma nada ni habla de precios.</p>
                  <p className="text-sm text-white/80 italic leading-relaxed text-shadow">*EncaProp no intermedia ni sustituye a las inmobiliarias.</p>
              </div>
          </div>


          {/* BLOQUE PARA ENCARGADOS */}
          <div className="bg-black/20 backdrop-blur-sm border border-white/10 p-6 rounded-2xl shadow-lg text-white space-y-4 flex flex-col">
              <h2 className="text-xl font-bold flex items-center gap-2 text-shadow">
                ¿Qué hace el Conserje?
              </h2>
              <div className="space-y-3 text-base flex-grow leading-relaxed text-slate-300">
                  <p>Toca “<strong>Publicar aviso</strong>”, elige piso alto / medio / bajo y listo: <strong>sin nombre, sin precio, sin drama</strong>.</p>
                  <p className="text-sm text-white/80 italic leading-relaxed text-shadow">Se borra automáticamente a los 7 días si no pasa nada.</p>
              </div>
          </div>
        </div>
      </div>
    </section>
  );
}

