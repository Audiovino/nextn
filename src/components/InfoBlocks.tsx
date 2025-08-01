"use client";

import * as React from "react";
import Link from 'next/link';
import { Video } from "lucide-react";

const InfoCard = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl shadow-lg p-8 h-full flex flex-col">
    <h3 className="text-2xl font-bold text-white mb-4">{title}</h3>
    <div className="space-y-3 text-white flex-grow">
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
        <p className="text-sm italic text-slate-300">
          *EncaProp no intermedia ni sustituye a las inmobiliarias.
        </p>
      </InfoCard>
      <InfoCard title="¿Qué hace el Conserje?">
        <>
          <p>
            Toca "Publicar aviso", elige piso alto / medio / bajo y listo: <strong>sin nombre, sin precio, sin drama.</strong>
          </p>
          <p className="text-sm italic text-slate-300">
            Se borra automáticamente a los 7 días si no pasa nada.
          </p>
          <div className="mt-4 pt-4 border-t border-white/10">
             <a 
              href="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/V%C3%ADdeo%20sin%20t%C3%ADtulo%20%E2%80%90%20Hecho%20con%20Clipchamp.mp4?alt=media&token=eca737f8-db4c-4ed5-bf54-bfd3c123de8d"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:text-primary/80 transition-colors flex items-center gap-2"
            >
              <Video className="h-5 w-5" />
              Accede al Video Tutorial para Encargado
            </a>
          </div>
        </>
      </InfoCard>
    </div>
  );
}
