
"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { BenefitsSection } from '@/components/BenefitsSection';
import { Menu, X } from 'lucide-react';
import { RolesSection } from '@/components/RolesSection';
import { InfoBlocks } from '@/components/InfoBlocks';
import { TestimonialsSection } from '@/components/TestimonialsSection';

const HomePage: React.FC = () => {
  const [isMounted, setIsMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Detectar scroll para efectos del header
  useEffect(() => {
    if (!isMounted) return;
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMounted]);

  // Intersection Observer para animaciones del hero
  useEffect(() => {
    if (!isMounted) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsHeroVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    
    const currentHeroRef = heroRef.current;
    if (currentHeroRef) {
      observer.observe(currentHeroRef);
    }
    
    return () => {
        if (currentHeroRef) {
            observer.unobserve(currentHeroRef);
        }
    };
  }, [isMounted]);

  // Cerrar menú móvil al hacer scroll
  useEffect(() => {
    if (!isMounted) return;
    const handleScroll = () => {
      if (isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMobileMenuOpen, isMounted]);

  const navLinks = [
    { href: "#como-funciona", text: "Cómo funciona" },
    { href: "#asesores", text: "ASESORES Y ENCARGADOS" },
    { href: "/faq", text: "Preguntas" },
    { href: "/legal", text: "Legal" },
  ];

  if (!isMounted) {
    return null; // O un esqueleto de carga
  }

  return (
    <div className="flex flex-col min-h-screen bg-hero bg-cover bg-center bg-no-repeat bg-fixed text-white">
      {/* Header Sticky Mejorado */}
      <header 
        className={`header-sticky ${isScrolled ? 'header-scrolled' : 'header-default'}`}
      >
        <div className="nav-container">
          <nav className="nav-content">
            {/* Logo */}
            <Link href="/" className="transition-all duration-200">
                <Image src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/Captura_de_pantalla_2025-07-26_211521-removebg-preview.png?alt=media&token=8a061b1f-c64f-40f5-95ad-7b24531b1da7" alt="Encaprop Logo" width={160} height={36} className="object-contain" />
            </Link>

            {/* Navegación Desktop */}
            <div className="hidden md:flex items-center space-x-6">
              {navLinks.map(link => (
                <Link key={link.href} href={link.href} className="nav-link">
                    {link.text}
                </Link>
              ))}
              <Button asChild variant="outline" className="text-white border-white/40 hover:bg-white/10 hover:text-white">
                <Link href="/login">Ingresar</Link>
              </Button>
              <Button asChild className="btn-primary">
                <Link href="/register">Crear Cuenta</Link>
              </Button>
            </div>

            {/* Botón Menú Móvil */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-md text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white"
                aria-label={isMobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </nav>

          {/* Menú Móvil */}
          <div 
            className={`mobile-menu ${isMobileMenuOpen ? 'open' : 'closed'}`}
          >
            <nav className="mobile-menu-content">
              {navLinks.map(link => (
                 <Link key={link.href} href={link.href} className="mobile-menu-link" onClick={() => setIsMobileMenuOpen(false)}>
                    {link.text}
                 </Link>
              ))}
              <div className="pt-4 space-y-2">
                <Button asChild variant="outline" className="w-full text-white border-white/40 hover:bg-white/10 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>
                    <Link href="/login">Ingresar</Link>
                </Button>
                <Button asChild className="w-full btn-primary" onClick={() => setIsMobileMenuOpen(false)}>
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
        className="flex-grow flex items-center"
      >
        <div className="container mx-auto px-4 py-16 md:py-20 max-w-7xl">
          <div 
            className={`max-w-4xl mx-auto text-center text-white fade-in ${isHeroVisible ? 'visible' : ''}`}
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
               Conectando Oportunidades Inmobiliarias
            </h1>
            <p className="text-lg md:text-xl lg:text-2xl mb-8 text-slate-200 opacity-90 leading-relaxed max-w-3xl mx-auto">
              La plataforma que une a encargados de edificios con asesores de forma simple, privada y eficiente.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button asChild size="lg" className="btn btn-primary will-change-transform">
                    <Link href="/register?role=asesor">Soy Asesor</Link>
                </Button>
                 <Button asChild size="lg" className="btn btn-secondary">
                    <Link href="/register?role=encargado">¿Eres Encargado?</Link>
                </Button>
            </div>
          </div>
        </div>

        {/* Indicador de scroll */}
        <div className="scroll-indicator">
          <div className="scroll-indicator-inner">
            <div className="scroll-indicator-dot"></div>
          </div>
        </div>
      </div>

      {/* Contenido principal con mejor espaciado */}
      <main className="main-container">
        <section id="como-funciona" className="content-section">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6">
                ¿Cómo funciona?
              </h2>
              <p className="text-xl text-slate-200 max-w-3xl mx-auto">
                Un ecosistema diseñado para la confianza y la oportunidad.
              </p>
            </div>

            <InfoBlocks />
            
             <BenefitsSection />
          </div>
        </section>

        <RolesSection />

        <TestimonialsSection />

      </main>

      {/* Footer mejorado */}
      <footer className="footer">
        <div className="footer-container">
             <div className="flex justify-center mb-4">
                 <Image src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/Captura_de_pantalla_2025-07-26_211521-removebg-preview.png?alt=media&token=8a061b1f-c64f-40f5-95ad-7b24531b1da7" alt="Encaprop Logo" width={180} height={40} className="object-contain" />
            </div>
            <p className="footer-text">
              &copy; {new Date().getFullYear()} EncaProp. Todos los derechos reservados.
            </p>
            <div className="footer-links">
              <Link href="/faq" className="footer-link">
                Preguntas
              </Link>
              <Link href="/legal" className="footer-link">
                Legal
              </Link>
            </div>
          </div>
      </footer>
    </div>
  );
};

export default HomePage;
