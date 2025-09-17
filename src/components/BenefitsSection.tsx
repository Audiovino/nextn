
"use client";

import * as React from "react";
import { EyeOff, Search, MessageSquare, UserPlus, ShieldCheck, Gem } from "lucide-react";

const benefits = [
  {
    icon: EyeOff,
    title: "Avisos Discretos",
    description: "Los encargados publican oportunidades sin exponer a los vecinos. Confidencialidad total.",
  },
  {
    icon: Search,
    title: "Búsqueda Inteligente",
    description: "Los asesores encuentran oportunidades reales en sus zonas de interés. Cero humo.",
  },
  {
    icon: MessageSquare,
    title: "Chat Ultra-liviano",
    description: "Comunicación P2P sin intermediarios cuando ambos están online. Máxima eficiencia.",
  },
  {
    icon: UserPlus,
    title: "Invitaciones Fáciles",
    description: "Compartí la plataforma con colegas usando un simple código QR o enlace directo.",
  },
  {
    icon: ShieldCheck,
    title: "Seguridad Legal",
    description: "Nos alineamos con las normativas para proteger a todos los usuarios. Operá con tranquilidad.",
  },
  {
    icon: Gem,
    title: "Gratis y simple",
    description: "Un servicio gratuito que recompensa la gestión proactiva.",
  },
];

const BenefitCard = ({ icon: Icon, title, description }: typeof benefits[0]) => (
  <div className="group perspective-1000 w-full h-48">
    <div className="relative transform-style-3d w-full h-full transition-transform duration-700 group-hover:[transform:rotateY(180deg)]">
      {/* Front */}
      <div className="backface-hidden absolute w-full h-full flex flex-col items-center justify-center p-6 bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl shadow-lg text-white">
        <Icon className="h-10 w-10 mb-4 text-primary" />
        <h3 className="text-xl font-bold text-center">{title}</h3>
      </div>
      {/* Back */}
      <div className="backface-hidden absolute w-full h-full [transform:rotateY(180deg)] flex flex-col items-center justify-center p-6 bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl shadow-lg text-white">
        <p className="text-center text-slate-200">{description}</p>
      </div>
    </div>
  </div>
);

export function BenefitsSection() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {benefits.map((benefit, index) => (
        <BenefitCard key={index} {...benefit} />
      ))}
    </div>
  );
}
