
"use client";

import * as React from "react";
import { Users, Building, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Gustavo, Encargado",
    location: "Calle Oro, Palermo",
    quote: "Información al instante.",
    story: "Escuché que un vecino quería vender y lo publiqué acá. A los minutos, el asesor Carlos ya me estaba contactando. La comunicación fue directa y sin vueltas. Mi vecino quedó muy contento con la rapidez.",
    icon: Building
  },
  {
    name: "Gerardo, Asesor",
    location: "Av. Santa Fe 3500",
    quote: "Justo lo que buscaba.",
    story: "Tenía un cliente buscando específicamente en un edificio de Av. Santa Fe. Vi que el encargado Daniel había dejado un aviso. Lo contacté y cerramos la operación en una semana. Increíblemente eficiente.",
    icon: Users
  },
];

const TestimonialCard = ({ name, location, quote, story, icon: Icon }: typeof testimonials[0]) => (
  <div className="bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl shadow-lg p-8 h-full flex flex-col">
    <Quote className="h-8 w-8 text-primary mb-4" />
    <blockquote className="text-xl font-semibold text-white mb-4 flex-grow">
      "{quote}"
    </blockquote>
    <p className="text-slate-200 mb-6">{story}</p>
    <div className="flex items-center gap-3 mt-auto pt-4 border-t border-white/10">
      <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary/20 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="font-bold text-white">{name}</p>
        <p className="text-sm text-slate-400">{location}</p>
      </div>
    </div>
  </div>
);

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-16 md:py-24 bg-transparent">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6">
            Historias de Conexión
          </h2>
          <p className="text-xl text-slate-200 max-w-3xl mx-auto">
            Así es como EncaProp crea oportunidades reales todos los días.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard key={index} {...testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
}
