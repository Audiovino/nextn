
"use client";

import * as React from "react";

const InfoCard = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl shadow-lg p-8 h-full">
    <h3 className="text-2xl font-bold text-white mb-4">{title}</h3>
    <div className="space-y-3 text-slate-200">
      {children}
    </div>
  </div>
);

export function InfoBlocks() {
  return (
    <div className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-8">
      <InfoCard title="¿Cómo funciona para Asesor?">
        <p>
          EncaProp es solo el <strong>primer contacto</strong>. La exclusiva y la gestión siguen siendo tuyas. El encargado no firma nada ni habla de precios.
        </p>
        <p className="text-sm italic">
          *EncaProp no intermedia ni sustituye a las inmobiliarias.
        </p>
      </InfoCard>
      <InfoCard title="¿Qué hace el Conserje?">
        <p>
          Toca "Publicar aviso", elige piso alto / medio / bajo y listo: <strong>sin nombre, sin precio, sin drama.</strong>
        </p>
         <p className="text-sm italic">
          Se borra automáticamente a los 7 días si no pasa nada.
        </p>
      </InfoCard>
    </div>
  );
}
