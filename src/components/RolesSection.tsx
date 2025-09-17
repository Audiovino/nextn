
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import Image from 'next/image';
import { Check } from "lucide-react";

const FeatureItem = ({ children }: { children: React.ReactNode }) => (
  <li className="flex items-start gap-3">
    <Check className="h-5 w-5 text-primary mt-1 shrink-0" />
    <span className="text-slate-200">{children}</span>
  </li>
);

export function RolesSection() {
  return (
    <section id="asesores" className="py-16 md:py-24 scroll-mt-20">
      <div className="container mx-auto px-4 space-y-16">

        {/* BLOQUE PARA ENCARGADOS */}
        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
          <div className="order-2 md:order-1">
            <div className="p-8 rounded-2xl bg-black/20 backdrop-blur-sm border border-white/10">
              <h2 className="text-3xl font-bold text-white mb-4">Para Encargados</h2>
              <p className="text-slate-200 mb-6">
                Conviértete en una fuente de información valiosa y generá una red de contactos en el mundo inmobiliario. Ayudá a tus vecinos y a la vez creá nuevas oportunidades.
              </p>
              <ul className="space-y-4 mb-8">
                <FeatureItem>
                  <strong>Totalmente Anónimo:</strong> Nunca compartís datos de los vecinos. Solo informás de una posible oportunidad en el edificio.
                </FeatureItem>
                <FeatureItem>
                  <strong>Fácil y Rápido:</strong> Con un par de clics, anotás una charla. "Alguien quiere vender", y listo. Sin complicaciones.
                </FeatureItem>
                <FeatureItem>
                  <strong>Control Total:</strong> Vos decidís con qué asesor hablar y cuándo. La comunicación empieza y termina contigo.
                </FeatureItem>
              </ul>
              <Button asChild size="lg" className="w-full sm:w-auto btn-primary">
                <Link href="/register?role=encargado">Regístrate como Encargado</Link>
              </Button>
            </div>
          </div>
          <div className="order-1 md:order-2 mx-auto">
            <Image 
              src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/dreamina-2025-07-23-4103-A%20smiling%20male%20building%20superintendent%20f....jpeg?alt=media&token=07eee17e-3e66-4189-8f14-f7c2f96b8a4f" 
              alt="Encargado de edificio sonriendo" 
              width={600} 
              height={400} 
              className="rounded-2xl shadow-2xl object-cover"
              data-ai-hint="smiling doorman"
            />
          </div>
        </div>

        {/* BLOQUE PARA ASESORES */}
        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
          <div className="mx-auto">
             <Image 
              src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/dreamina-2025-07-23-5643-A%20professional%20real%20estate%20agent%20from%20Bu....jpeg?alt=media&token=c6340647-3d57-4cd9-8992-a12f6b804b6f" 
              alt="Asesor inmobiliario hablando por teléfono" 
              width={600} 
              height={400} 
              className="rounded-2xl shadow-2xl object-cover"
              data-ai-hint="realtor phone"
            />
          </div>
           <div >
            <div className="p-8 rounded-2xl bg-black/20 backdrop-blur-sm border border-white/10">
              <h2 className="text-3xl font-bold text-white mb-4">Para Asesores</h2>
              <p className="text-slate-200 mb-6">
                Accedé a una fuente de oportunidades que nadie más tiene. Enterate primero de posibles ventas o compras, directamente de la fuente más confiable: el encargado.
              </p>
              <ul className="space-y-4 mb-8">
                <FeatureItem>
                  <strong>Datos de Primera Mano:</strong> Olvidate de los portales saturados. Acá la información es fresca y directa.
                </FeatureItem>
                <FeatureItem>
                  <strong>Contacto Directo y Privado:</strong> Chateá directamente con el encargado para obtener más detalles. Sin intermediarios.
                </FeatureItem>
                 <FeatureItem>
                  <strong>Creá tu Propia Red:</strong> Construí relaciones de confianza con los encargados de tus zonas de interés.
                </FeatureItem>
              </ul>
              <Button asChild size="lg" className="w-full sm:w-auto btn-primary">
                <Link href="/register?role=asesor">Regístrate como Asesor</Link>
              </Button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
