
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { InfoBlocks } from '@/components/InfoBlocks';

const HomePage: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  // Detectar scroll para efectos del header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Intersection Observer para animaciones del hero
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsHeroVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    
    if (heroRef.current) {
      observer.observe(heroRef.current);
    }
    
    return () => {
        if (heroRef.current) {
            observer.unobserve(heroRef.current);
        }
    };
  }, []);

  // Cerrar menú móvil al hacer scroll
  useEffect(() => {
    const handleScroll = () => {
      if (isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMobileMenuOpen]);

  const navLinks = [
    { href: "#como-funciona", text: "Cómo funciona" },
    { href: "#asesores", text: "Asesores" },
    { href: "/faq", text: "Preguntas" },
    { href: "/legal", text: "Legal" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-slate-800">
      {/* Header Sticky Mejorado */}
      <header 
        className={`sticky top-0 z-50 transition-all duration-300 ${
          isScrolled 
            ? 'bg-slate-900/95 backdrop-blur-md border-b border-slate-700/50 shadow-lg' 
            : 'bg-transparent'
        }`}
      >
        <div className="container mx-auto px-4 md:px-8">
          <nav className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link href="/" className="transition-all duration-200">
                <Image src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/Captura_de_pantalla_2025-07-26_211521-removebg-preview.png?alt=media&token=8a061b1f-c64f-40f5-95ad-7b24531b1da7" alt="Encaprop Logo" width={160} height={36} className="object-contain" />
            </Link>

            {/* Navegación Desktop */}
            <div className="hidden md:flex items-center space-x-6">
              {navLinks.map(link => (
                <Link key={link.href} href={link.href} className="text-white hover:text-primary transition-colors duration-200 font-medium">
                    {link.text}
                </Link>
              ))}
              <Button asChild variant="outline" className="text-white border-white/40 hover:bg-white/10 hover:text-white">
                <Link href="/login">Ingresar</Link>
              </Button>
              <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Link href="/register">Crear Cuenta</Link>
              </Button>
            </div>

            {/* Botón Menú Móvil */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-md text-white hover:bg-slate-700/50 transition-colors duration-200"
                aria-label={isMobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </nav>

          {/* Menú Móvil */}
          <div 
            className={`md:hidden overflow-hidden transition-all duration-300 bg-slate-900/98 ${
              isMobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            }`}
          >
            <nav className="px-2 py-4 space-y-2 border-t border-slate-700/30">
              {navLinks.map(link => (
                 <Link key={link.href} href={link.href} className="block py-3 px-4 text-white hover:bg-slate-700/30 rounded-lg transition-colors duration-200" onClick={() => setIsMobileMenuOpen(false)}>
                    {link.text}
                 </Link>
              ))}
              <div className="pt-4 space-y-2">
                <Button asChild variant="outline" className="w-full text-white border-white/40 hover:bg-white/10 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
                    <Link href="/login">Ingresar</Link>
                </Button>
                <Button asChild className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" onClick={() => setIsMobileMenuOpen(false)}>
                    <Link href="/register">Crear Cuenta</Link>
                </Button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Sección Hero con Fondo Responsivo Optimizado */}
      <div 
        ref={heroRef}
        className="hero-section text-white min-h-screen flex items-center relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-hero bg-cover bg-center bg-no-repeat"></div>
        {/* Overlay con gradiente para mejor legibilidad */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80"></div>
        
        {/* Patrón decorativo */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-500/20 to-purple-600/20"></div>
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        </div>

        <div className="container mx-auto px-4 py-20 md:py-32 max-w-7xl relative z-10">
          <div 
            className={`max-w-4xl mx-auto text-center transition-all duration-1000 ${
              isHeroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight text-shadow">
               Conectando Oportunidades Inmobiliarias
            </h1>
            <p className="text-xl md:text-2xl lg:text-3xl mb-8 opacity-90 leading-relaxed max-w-3xl mx-auto text-shadow-sm">
              La plataforma que une a encargados de edificios con asesores de forma simple, privada y eficiente.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 px-8 rounded-xl text-lg transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl">
                    <Link href="/register?role=asesor">Soy Asesor</Link>
                </Button>
                 <Button asChild size="lg" variant="outline" className="border-2 border-white/30 hover:border-white/60 text-white font-bold py-4 px-8 rounded-xl text-lg transition-all duration-200 backdrop-blur-sm hover:bg-white/10">
                    <Link href="/register?role=encargado">Soy Encargado</Link>
                </Button>
            </div>
          </div>
        </div>

        {/* Indicador de scroll */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/60 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* Contenido principal con mejor espaciado */}
      <main className="flex-1 bg-slate-100">
        <section id="como-funciona" className="py-16 md:py-24 px-4 md:px-8">
          <div className="container mx-auto max-w-7xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
                ¿Cómo funciona?
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Un ecosistema diseñado para la confianza y la oportunidad.
              </p>
            </div>
            
             <InfoBlocks />
          </div>
        </section>
      </main>

      {/* Footer mejorado */}
      <footer className="bg-slate-900 text-white py-12 px-4 md:px-8">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center">
             <div className="flex justify-center mb-4">
                 <Image src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/Captura_de_pantalla_2025-07-26_211521-removebg-preview.png?alt=media&token=8a061b1f-c64f-40f5-95ad-7b24531b1da7" alt="Encaprop Logo" width={180} height={40} className="object-contain" />
            </div>
            <p className="text-gray-400 mb-6">
              &copy; {new Date().getFullYear()} EncaProp. Todos los derechos reservados.
            </p>
            <div className="flex justify-center space-x-6">
              <Link href="/faq" className="text-gray-400 hover:text-white transition-colors duration-200">
                Preguntas
              </Link>
              <Link href="/legal" className="text-gray-400 hover:text-white transition-colors duration-200">
                Legal
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
