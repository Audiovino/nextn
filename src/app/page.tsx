"use client";

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Building, Users, Search, MessageSquare, QrCode, ShieldCheck } from 'lucide-react';

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="group perspective-1000">
      <Card className="transform-style-3d bg-slate-800/50 border-slate-700/50 shadow-lg rounded-xl h-full transition-transform duration-700 group-hover:[transform:rotateY(180deg)]">
        <div className="backface-hidden w-full h-full p-6 flex flex-col items-center justify-center text-center">
          <div className="p-3 mb-4 bg-accent/10 rounded-full text-accent">
            {icon}
          </div>
          <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
          <p className="text-slate-400 text-sm">{description}</p>
        </div>
        <div className="absolute top-0 left-0 w-full h-full backface-hidden [transform:rotateY(180deg)] p-6 flex flex-col items-center justify-center text-center bg-accent rounded-xl">
          <h3 className="text-xl font-bold text-accent-foreground mb-2">{title}</h3>
          <p className="text-accent-foreground/90 text-sm">{description}</p>
        </div>
      </Card>
    </div>
  );
}

export default function Home() {
  return (
    <div className="bg-slate-900 text-white min-h-screen overflow-x-hidden">
      <header className="absolute top-0 left-0 right-0 z-20 py-4 px-4 md:px-8 bg-transparent">
        <div className="container mx-auto flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 group">
            <Building className="h-7 w-7 text-accent transition-transform duration-300 group-hover:scale-110" />
            <span className="text-xl font-bold text-white">Conexión Directa</span>
          </Link>
          <div className="hidden md:flex items-center gap-2">
            <Button variant="ghost" className="text-white hover:bg-white/10" asChild>
              <Link href="/login">Ingresar</Link>
            </Button>
            <Button className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg shadow-accent/20 transition-transform duration-300 hover:scale-105" asChild>
              <Link href="/register">Crear Cuenta</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="relative h-[100vh] flex items-center justify-center text-center py-20 px-4">
          <div className="absolute inset-0 bg-grid-slate-700/[0.05] bg-[bottom_1px_center] [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]"></div>
          <Image
            src="https://placehold.co/1600x900"
            alt="Modern building facade"
            data-ai-hint="modern apartment building"
            layout="fill"
            objectFit="cover"
            className="absolute inset-0 z-0 opacity-10"
          />
          <div className="relative z-10 flex flex-col items-center">
            <h1 className="text-4xl md:text-7xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
              Conexión Directa
            </h1>
            <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto mb-8">
              La plataforma que une a encargados de edificios con asesores inmobiliarios de forma simple, privada y eficiente.
            </p>
            <div className="flex gap-4">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg shadow-accent/20 transition-transform duration-300 hover:scale-105" asChild>
                <Link href="/register">Soy Asesor</Link>
              </Button>
              <Button size="lg" variant="outline" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground transition-all duration-300 hover:scale-105" asChild>
                <Link href="/register">Soy Encargado</Link>
              </Button>
            </div>
          </div>
        </section>
        
        <section className="py-24 bg-slate-900">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold">¿Cómo funciona?</h2>
              <p className="text-slate-400 mt-2">Un ecosistema diseñado para la confianza y la oportunidad.</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <FeatureCard icon={<Users size={32} />} title="Avisos Discretos" description="Los encargados registran oportunidades sin exponer a los vecinos. Confidencialidad total." />
              <FeatureCard icon={<Search size={32} />} title="Búsqueda Inteligente" description="Los asesores encuentran oportunidades reales en sus zonas de interés. Cero humo." />
              <FeatureCard icon={<MessageSquare size={32} />} title="Chat Ultra-liviano" description="Comunicación P2P sin intermediarios cuando ambos están online. Máxima eficiencia." />
              <FeatureCard icon={<QrCode size={32} />} title="Invitaciones Fáciles" description="Compartí la plataforma con colegas usando un simple código QR o un enlace directo." />
              <FeatureCard icon={<ShieldCheck size={32} />} title="Seguridad Legal" description="Nos alineamos con las normativas para proteger a todos los usuarios. Operá con tranquilidad." />
              <FeatureCard icon={<Building size={32} />} title="Sin Matrícula Obligatoria" description="Facilitamos el acceso a asesores colaboradores, pidiendo solo el respaldo de su inmobiliaria." />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 border-t border-slate-800 py-8">
        <div className="container mx-auto px-4 text-center text-slate-400">
          <p>&copy; {new Date().getFullYear()} Conexión Directa. Todos los derechos reservados.</p>
          <div className="flex justify-center gap-4 mt-4">
            <Link href="/faq" className="hover:text-accent">Preguntas Frecuentes</Link>
            <span className="text-slate-600">|</span>
            <Link href="/tos" className="hover:text-accent">Términos de Servicio</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
