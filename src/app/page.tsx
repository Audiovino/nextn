
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Users, Search, MessageSquare, QrCode, ShieldCheck, Menu, X, ArrowRight, Check } from 'lucide-react';
import { useState, useEffect } from 'react';

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="group perspective-1000">
      <Card className="transform-style-3d bg-slate-900/60 border-slate-700/50 shadow-lg rounded-xl h-full transition-transform duration-700 group-hover:[transform:rotateY(180deg)]">
        <div className="backface-hidden w-full h-full p-6 flex flex-col items-center justify-center text-center">
          <div className="p-3 mb-4 bg-accent/10 rounded-full text-accent">
            {icon}
          </div>
          <h3 className="text-xl font-bold text-white mb-2 text-shadow">{title}</h3>
          <p className="text-slate-300 text-base text-shadow">{description}</p>
        </div>
        <div className="absolute top-0 left-0 w-full h-full backface-hidden [transform:rotateY(180deg)] p-6 flex flex-col items-center justify-center text-center bg-accent rounded-xl">
          <h3 className="text-xl font-bold text-accent-foreground mb-2">{title}</h3>
          <p className="text-accent-foreground/90 text-base">{description}</p>
        </div>
      </Card>
    </div>
  );
}

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [rolEdificio, setRolEdificio] = useState('encargado');

  useEffect(() => {
    // Detect user language on client side to avoid hydration mismatch
    if (typeof window !== 'undefined' && navigator.language) {
      const lang = navigator.language.toLowerCase();
      if (lang === 'es-mx' || lang === 'es-es') {
        setRolEdificio('conserje');
      }
    }
  }, []);

  const navLinks = [
    { href: "#como-funciona", text: "Cómo funciona" },
    { href: "#ahorro", text: "Ahorro" },
    { href: "#encargados", text: "Encargados" },
    { href: "#asesores", text: "Asesores" },
    { href: "/faq", text: "Preguntas" },
  ];

  return (
    <div className="text-white bg-cover bg-center bg-no-repeat bg-fixed" style={{backgroundImage: "url('https://archive.org/download/fire-shot-capture-129-my-virtual-showroom-tu-apartamento-en-el-mejor-proyecto-ww/dreamina-2025-07-07-9841-video%20de%20vista%20aerea%20acercandose%20lentamn....jpeg')"}}>
      <div className="flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 py-2 px-4 md:px-8 bg-slate-900/80 backdrop-blur-sm">
          <div className="container mx-auto flex justify-between items-center">
            <Link href="/" className="flex items-center gap-2 group">
              <Image
                src="https://archive.org/download/logoenca-removebg-preview/LOGOENCA-removebg-preview.png"
                alt="EncaProp Logo"
                width={256}
                height={80}
                className="h-20 w-auto"
              />
            </Link>
            <nav className="hidden md:flex items-center gap-4">
              {navLinks.map(link => (
                <Link 
                  key={link.href} 
                  href={link.href} 
                  className="text-base font-medium text-white bg-black/20 px-4 py-2 rounded-lg border border-white/10 shadow-md hover:shadow-lg hover:bg-black/30 hover:scale-105 transition-all duration-300"
                >
                  {link.text}
                </Link>
              ))}
            </nav>
            <div className="hidden md:flex items-center gap-2">
              <Button variant="outline" className="text-white bg-white/10 hover:bg-white/20 border-white/20" asChild>
                <Link href="/login">Ingresar</Link>
              </Button>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-transform duration-300 hover:scale-105" asChild>
                <Link href="/register">Crear Cuenta</Link>
              </Button>
            </div>
            <div className="md:hidden">
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(true)}>
                <Menu className="h-6 w-6 text-white" />
              </Button>
            </div>
          </div>
          {mobileMenuOpen && (
            <div className="absolute top-0 inset-x-0 p-2 transition transform origin-top-right md:hidden z-30">
              <div className="rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 bg-slate-900 divide-y-2 divide-slate-800">
                <div className="pt-5 pb-6 px-5">
                  <div className="flex items-center justify-between">
                     <Link href="/" className="flex items-center gap-2 group">
                       <Image
                          src="https://archive.org/download/logoenca-removebg-preview/LOGOENCA-removebg-preview.png"
                          alt="EncaProp Logo"
                          width={256}
                          height={80}
                          className="h-20 w-auto"
                        />
                    </Link>
                    <div className="-mr-2">
                      <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                        <X className="h-6 w-6 text-white" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-6">
                    <nav className="grid gap-y-4">
                      {navLinks.map(link => (
                          <Link key={link.href} href={link.href} className="flex items-center p-3 text-base font-medium text-white rounded-md hover:bg-slate-800" onClick={() => setMobileMenuOpen(false)}>
                              {link.text}
                          </Link>
                      ))}
                      <hr className="border-slate-800" />
                      <Link href="/login" className="flex items-center p-3 text-base font-medium text-white rounded-md hover:bg-slate-800" onClick={() => setMobileMenuOpen(false)}>Ingresar</Link>
                      <Link href="/register" className="flex items-center p-3 text-base font-medium text-white rounded-md hover:bg-slate-800" onClick={() => setMobileMenuOpen(false)}>Crear Cuenta</Link>
                    </nav>
                  </div>
                </div>
              </div>
            </div>
          )}
        </header>

        <main className="flex-grow">
          <section id="inicio" className="relative flex items-center justify-center text-center py-10 md:py-16 px-4 scroll-mt-20">
             <div className="relative z-10 flex flex-col items-center max-w-[90%]">
                <h1 className="sr-only">EncaProp</h1>
                <Image
                    src="https://archive.org/download/logoenca-removebg-preview/LOGOENCA-removebg-preview.png"
                    alt="EncaProp Logo"
                    width={2560}
                    height={800}
                    className="w-auto h-auto max-w-full"
                    priority
                />
                 <h2 className="text-2xl md:text-3xl font-bold text-white uppercase tracking-wider text-shadow mt-4 mb-2">
                    TU CONEXIÓN DIRECTA
                 </h2>
                <div className="flex items-center justify-center mb-8">
                     <Image
                        src="https://archive.org/download/logoenca-removebg-preview/LOGOENCA-removebg-preview.png"
                        alt="EncaProp Logo"
                        width={256}
                        height={80}
                        className="h-20 w-auto mr-4"
                      />
                    <p className="text-lg md:text-xl text-slate-200 max-w-2xl mx-auto text-shadow">
                        La plataforma que une a encargados de edificios con asesores inmobiliarios de forma simple, privada y eficiente.
                    </p>
                </div>
              <div className="flex gap-4">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-transform duration-300 hover:scale-105" asChild>
                  <Link href="/register">Soy Asesor</Link>
                </Button>
                <Button size="lg" variant="outline" className="border-white text-white bg-white/10 hover:bg-white/20 transition-all duration-300 hover:scale-105" asChild>
                  <Link href="/register">Soy Encargado</Link>
                </Button>
              </div>
            </div>
          </section>
          
          <section id="como-funciona" className="py-24 pt-12 scroll-mt-20">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12 bg-slate-900/60 backdrop-blur-sm p-8 rounded-xl">
                <h2 className="text-3xl md:text-4xl font-bold text-shadow">¿Cómo funciona?</h2>
                <p className="text-slate-300 mt-2 text-shadow">Un ecosistema diseñado para la confianza y la oportunidad.</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <FeatureCard icon={<Users size={32} />} title="Avisos Discretos" description="Los encargados registran oportunidades sin exponer a los vecinos. Confidencialidad total." />
                <FeatureCard icon={<Search size={32} />} title="Búsqueda Inteligente" description="Los asesores encuentran oportunidades reales en sus zonas de interés. Cero humo." />
                <FeatureCard icon={<MessageSquare size={32} />} title="Chat Ultra-liviano" description="Comunicación P2P sin intermediarios cuando ambos están online. Máxima eficiencia." />
                <FeatureCard icon={<QrCode size={32} />} title="Invitaciones Fáciles" description="Compartí la plataforma con colegas usando un simple código QR o un enlace directo." />
                <FeatureCard icon={<ShieldCheck size={32} />} title="Seguridad Legal" description="Nos alineamos con las normativas para proteger a todos los usuarios. Operá con tranquilidad." />
                 <FeatureCard icon={<Check size={32} />} title="Gratis y simple" description="Un servicio gratuito que recompensa la gestión proactiva." />
              </div>
            </div>
          </section>
          
           <section id="ahorro" className="py-24 pt-12 scroll-mt-20">
             <div className="relative z-10 max-w-7xl mx-auto px-6 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* BLOQUE ASESOR */}
                    <div className="bg-slate-900/60 backdrop-blur-sm p-8 rounded-2xl shadow-lg text-white space-y-4 flex flex-col">
                        <h2 className="text-2xl font-bold flex items-center gap-2 text-shadow">
                        🧳 Para el asesor/agente/corredor
                        </h2>
                        <ul className="space-y-4 text-base flex-grow leading-relaxed text-shadow">
                            <li className="flex items-start gap-2">
                                <span className="text-green-400 mt-1">✔</span> Sin salir a tocar puertas: ahorrás meses de trabajo.
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-green-400 mt-1">✔</span> Sin gastar lo que cuesta un mes de publicidad.
                            </li>
                        </ul>
                         <p className="text-base text-white/80 italic leading-relaxed text-shadow">Acceso gratuito por tiempo limitado durante la beta.</p>
                        <Button asChild className="block bg-[#2ECC71] hover:bg-[#2ECC71]/90 text-white font-semibold py-3 px-7 rounded-xl text-center mt-2">
                            <Link href="/register">Empezar gratis</Link>
                        </Button>
                    </div>

                    {/* BLOQUE ENCARGADO / CONSERJE */}
                    <div className="bg-slate-900/60 backdrop-blur-sm p-8 rounded-2xl shadow-lg text-white space-y-4 flex flex-col">
                        <h2 className="text-2xl font-bold flex items-center gap-2 text-shadow">
                        🏢 Para el {rolEdificio}: 100% gratis
                        </h2>
                        <ul className="space-y-4 text-base flex-grow leading-relaxed text-shadow">
                            <li className="flex items-start gap-2"><span className="text-green-400 mt-1">✔</span> No pagás nada.</li>
                            <li className="flex items-start gap-2"><span className="text-green-400 mt-1">✔</span> Solo compartís la unidad (o la dejás "sin especificar") y listo.</li>
                        </ul>
                        <p className="text-base text-white/80 italic leading-relaxed text-shadow">En segundos, ayudás a alguien a encontrar lo que busca.</p>
                        <Button asChild variant="outline" className="block bg-white/10 border-2 border-white hover:bg-white/20 text-white font-semibold py-3 px-6 rounded-xl text-center mt-2">
                            <Link href="/register">Sumarme sin costo</Link>
                        </Button>
                    </div>
                </div>
            </div>
          </section>

          <section id="encargados" className="py-24 pt-12 scroll-mt-20">
            <div className="container mx-auto px-4">
              <div className="grid md:grid-cols-2 gap-12 items-center bg-slate-900/60 backdrop-blur-sm p-8 rounded-xl">
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-4 text-shadow">Para Encargados</h2>
                  <p className="text-slate-300 mb-6 text-shadow">Conviértete en una fuente de información valiosa y generá una red de contactos en el mundo inmobiliario. Ayudá a tus vecinos y a la vez creá nuevas oportunidades.</p>
                  <ul className="space-y-4 text-slate-300 text-shadow">
                    <li className="flex items-start gap-3"><Check className="h-6 w-6 text-primary mt-1 shrink-0" /><span><strong className="text-white">Totalmente Anónimo:</strong> Nunca compartís datos de los vecinos. Solo informás de una posible oportunidad en el edificio.</span></li>
                    <li className="flex items-start gap-3"><Check className="h-6 w-6 text-primary mt-1 shrink-0" /><span><strong className="text-white">Fácil y Rápido:</strong> Con un par de clics, anotás una charla. "Alguien quiere vender", y listo. Sin complicaciones.</span></li>
                    <li className="flex items-start gap-3"><Check className="h-6 w-6 text-primary mt-1 shrink-0" /><span><strong className="text-white">Control Total:</strong> Vos decidís con qué asesor hablar y cuándo. La comunicación empieza y termina contigo.</span></li>
                  </ul>
                  <Button asChild className="mt-8 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-transform duration-300 hover:scale-105">
                    <Link href="/register">Registrate como Encargado <ArrowRight className="ml-2 h-4 w-4" /></Link>
                  </Button>
                </div>
                <div className="flex items-center justify-center">
                  <Image src="https://archive.org/services/img/dreamina-2025-07-23-4103-a-smiling-male-building-superintendent-f..." data-ai-hint="building superintendent" alt="Encargado de edificio sonriendo" width={600} height={400} className="rounded-xl shadow-2xl" />
                </div>
              </div>
            </div>
          </section>

          <section id="asesores" className="py-24 pt-12 scroll-mt-20">
            <div className="container mx-auto px-4">
              <div className="grid md:grid-cols-2 gap-12 items-center bg-slate-900/60 backdrop-blur-sm p-8 rounded-xl">
                <div className="order-last md:order-first flex items-center justify-center">
                  <Image src="https://archive.org/download/dreamina-2025-07-23-5643-a-professional-real-estate-agent-from-bu.../dreamina-2025-07-23-5643-A%20professional%20real%20estate%20agent%20from%20Bu....jpeg" data-ai-hint="real estate agent" alt="Asesora inmobiliaria profesional" width={600} height={400} className="rounded-xl shadow-2xl" />
                </div>
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-4 text-shadow">Para Asesores</h2>
                  <p className="text-slate-300 mb-6 text-shadow">Accedé a una fuente de oportunidades que nadie más tiene. Enterate primero de posibles ventas o compras, directamente de la fuente más confiable: el encargado.</p>
                  <ul className="space-y-4 text-slate-300 text-shadow">
                    <li className="flex items-start gap-3"><Check className="h-6 w-6 text-primary mt-1 shrink-0" /><span><strong className="text-white">Datos de Primera Mano:</strong> Olvidate de los portales saturados. Acá la información es fresca y directa.</span></li>
                    <li className="flex items-start gap-3"><Check className="h-6 w-6 text-primary mt-1 shrink-0" /><span><strong className="text-white">Contacto Directo y Privado:</strong> Chateá directamente con el encargado para obtener más detalles. Sin intermediarios.</span></li>
                    <li className="flex items-start gap-3"><Check className="h-6 w-6 text-primary mt-1 shrink-0" /><span><strong className="text-white">Creá tu Propia Red:</strong> Construí relaciones de confianza con los encargados de tus zonas de interés.</span></li>
                  </ul>
                  <Button asChild className="mt-8 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-transform duration-300 hover:scale-105">
                    <Link href="/register">Registrate como Asesor <ArrowRight className="ml-2 h-4 w-4" /></Link>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-slate-800/50 py-8 bg-slate-900/60 backdrop-blur-sm">
          <div className="container mx-auto px-4 text-center text-slate-400 text-shadow">
            <p>&copy; 2024 EncaProp. Todos los derechos reservados.</p>
            <div className="flex justify-center gap-4 mt-4">
              <Link href="/faq" className="hover:text-primary">Preguntas Frecuentes</Link>
              <span className="text-slate-600">|</span>
              <Link href="/legal" className="hover:text-primary">Términos y Privacidad</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
