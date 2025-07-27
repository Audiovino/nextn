
"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Users, Search, MessageSquare, QrCode, ShieldCheck, Check, ArrowRight, Menu, X, ChevronDown } from 'lucide-react';
import { InfoBlocks } from '@/components/InfoBlocks';
import React, { useState, useEffect } from 'react';

function FeatureCard({ icon, title, description, linkText, linkHref }: { icon: React.ReactNode, title: string, description: string, linkText: string, linkHref: string }) {
  return (
    <div className="service-card will-change-transform">
      <div className="service-card-icon">{icon}</div>
      <h3 className="service-card-title">{title}</h3>
      <p className="service-card-description">{description}</p>
      <Link href={linkHref} className="service-card-link focus-visible">
        {linkText}
      </Link>
    </div>
  );
}

export default function HomePage() {
  const [isClient, setIsClient] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setIsClient(true);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: "#como-funciona", text: "Cómo funciona" },
    { href: "#asesores", text: "Asesores" },
    { href: "/faq", text: "Preguntas" },
    { href: "/legal", text: "Legal" },
  ];

  const featureCards = [
    {
      icon: <Users size={28} />,
      title: "Avisos Discretos",
      description: "Los encargados registran oportunidades sin exponer a los vecinos. Confidencialidad total.",
      linkText: "Saber más",
      linkHref: "#encargados"
    },
    {
      icon: <Search size={28} />,
      title: "Búsqueda Inteligente",
      description: "Los asesores encuentran oportunidades reales en sus zonas de interés. Cero humo.",
      linkText: "Descubrir",
      linkHref: "#asesores"
    },
    {
      icon: <MessageSquare size={28} />,
      title: "Chat Ultra-liviano",
      description: "Comunicación P2P sin intermediarios cuando ambos están online. Máxima eficiencia.",
      linkText: "Ver funcionamiento",
      linkHref: "#como-funciona"
    },
    {
      icon: <QrCode size={28} />,
      title: "Invitaciones Fáciles",
      description: "Compartí la plataforma con colegas usando un simple código QR o un enlace directo.",
      linkText: "Invitar ahora",
      linkHref: "/register"
    },
    {
      icon: <ShieldCheck size={28} />,
      title: "Seguridad Legal",
      description: "Nos alineamos con las normativas para proteger a todos los usuarios. Operá con tranquilidad.",
      linkText: "Leer términos",
      linkHref: "/legal"
    },
    {
      icon: <Check size={28} />,
      title: "Gratis y Simple",
      description: "Un servicio gratuito que recompensa la gestión proactiva y la creación de redes.",
      linkText: "Crear cuenta",
      linkHref: "/register"
    },
  ];

  return (
    <>
      <style jsx global>{`
        /* HomePage.css - Estilos optimizados para HomePage.tsx */

        /* ===== VARIABLES CSS ===== */
        :root {
          /* Colores principales */
          --color-primary: #2563eb;
          --color-primary-hover: #1d4ed8;
          --color-secondary: #8b5cf6;
          --color-background: #f8fafc;
          --color-surface: #ffffff;
          
          /* Colores del header */
          --header-bg: rgba(15, 23, 42, 0.95);
          --header-bg-scrolled: rgba(15, 23, 42, 0.98);
          --header-border: rgba(51, 65, 85, 0.5);
          
          /* Espaciado */
          --spacing-xs: 0.25rem;
          --spacing-sm: 0.5rem;
          --spacing-md: 1rem;
          --spacing-lg: 1.5rem;
          --spacing-xl: 2rem;
          --spacing-2xl: 3rem;
          
          /* Transiciones */
          --transition-fast: 0.15s ease;
          --transition-normal: 0.3s ease;
          --transition-slow: 0.5s ease;
          
          /* Sombras */
          --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
          --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }

        /* ===== RESET Y BASE ===== */
        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
            'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
            sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          line-height: 1.6;
          background-color: var(--color-background);
        }

        /* ===== SECCIÓN HERO RESPONSIVA ===== */
        .hero-section {
          /* Fondo base con color sólido para fallback */
          background-color: #1e293b;
          
          /* Gradiente base */
          background: linear-gradient(135deg, #1e293b 0%, #334155 50%, #1e293b 100%);
          
          /* Propiedades de posicionamiento */
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          overflow: hidden;
          padding: 0 var(--spacing-md);
        }

        /* Overlay para mejor legibilidad del texto */
        .hero-section::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(
            135deg,
            rgba(30, 41, 59, 0.8) 0%,
            rgba(51, 65, 85, 0.7) 50%,
            rgba(30, 41, 59, 0.8) 100%
          );
          z-index: 1;
        }

        /* Contenido del hero por encima del overlay */
        .hero-section > * {
          position: relative;
          z-index: 2;
        }

        /* Patrones decorativos animados */
        .hero-section::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: 
            radial-gradient(circle at 25% 25%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 75% 75%, rgba(139, 92, 246, 0.1) 0%, transparent 50%);
          animation: float 20s ease-in-out infinite;
          z-index: 1;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(1deg); }
        }

        /* ===== HEADER OPTIMIZADO ===== */
        .header-sticky {
          position: sticky;
          top: 0;
          z-index: 50;
          transition: all var(--transition-normal);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }

        .header-default {
          background-color: transparent;
        }

        .header-scrolled {
          background-color: var(--header-bg-scrolled);
          border-bottom: 1px solid var(--header-border);
          box-shadow: var(--shadow-lg);
        }

        /* Fallback para navegadores sin soporte de backdrop-filter */
        @supports not (backdrop-filter: blur(12px)) {
          .header-sticky.header-scrolled {
            background-color: rgba(15, 23, 42, 0.98);
          }
        }

        /* Navegación responsiva */
        .nav-container {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 var(--spacing-md);
        }

        @media (min-width: 768px) {
          .nav-container {
            padding: 0 var(--spacing-xl);
          }
        }

        .nav-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 4rem;
          transition: height var(--transition-normal);
        }

        @media (min-width: 768px) {
          .nav-content {
            height: 5rem;
          }
        }

        /* Enlaces de navegación */
        .nav-link {
          color: white;
          text-decoration: none;
          font-weight: 500;
          padding: var(--spacing-sm) var(--spacing-md);
          border-radius: 0.5rem;
          transition: all var(--transition-fast);
          min-height: 44px;
          display: flex;
          align-items: center;
        }

        .nav-link:hover,
        .nav-link:focus {
          color: #60a5fa;
          background-color: rgba(51, 65, 85, 0.3);
          outline: none;
        }

        .nav-link.focus-visible:focus {
          box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.5);
        }
        
        .desktop-nav { display: none; }
        @media (min-width: 1024px) {
            .desktop-nav { display: flex; align-items: center; gap: var(--spacing-sm); }
        }

        /* Botón del menú móvil */
        .mobile-menu-button {
          padding: var(--spacing-sm);
          border-radius: 0.375rem;
          color: white;
          background: none;
          border: none;
          cursor: pointer;
          transition: background-color var(--transition-fast);
          min-height: 44px;
          min-width: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        @media (min-width: 1024px) {
            .mobile-menu-button { display: none; }
        }

        .mobile-menu-button:hover {
          background-color: rgba(51, 65, 85, 0.5);
        }

        /* Menú móvil */
        .mobile-menu {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background-color: var(--header-bg-scrolled);
          overflow: hidden;
          transition: all var(--transition-normal);
          border-top: 1px solid rgba(51, 65, 85, 0.3);
        }

        .mobile-menu.open {
          max-height: 500px; /* Aumentado para dar espacio a los botones */
          opacity: 1;
          padding-bottom: var(--spacing-md);
        }

        .mobile-menu.closed {
          max-height: 0;
          opacity: 0;
          padding-bottom: 0;
        }

        .mobile-menu-content {
          padding: var(--spacing-md);
          display: flex;
          flex-direction: column;
          gap: var(--spacing-sm);
        }
        
        .mobile-menu-content .btn {
            width: 100%;
            margin-top: var(--spacing-sm);
        }

        .mobile-menu-link {
          display: block;
          padding: var(--spacing-md);
          color: white;
          text-decoration: none;
          border-radius: 0.5rem;
          transition: background-color var(--transition-fast);
          min-height: 44px;
        }

        .mobile-menu-link:hover {
          background-color: rgba(51, 65, 85, 0.3);
        }

        /* ===== CONTENIDO PRINCIPAL ===== */
        .main-container {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background-color: var(--color-background);
        }

        .content-section {
          padding: 4rem var(--spacing-md);
        }

        @media (min-width: 768px) {
          .content-section {
            padding: 6rem var(--spacing-xl);
          }
        }

        .content-container {
          max-width: 1280px;
          margin: 0 auto;
        }

        /* ===== TARJETAS DE SERVICIOS ===== */
        .service-card {
          background: var(--color-surface);
          padding: var(--spacing-xl);
          border-radius: 1rem;
          box-shadow: var(--shadow-md);
          border: 1px solid rgba(0, 0, 0, 0.05);
          transition: all var(--transition-normal);
          transform: translateY(0);
        }

        .service-card:hover {
          box-shadow: var(--shadow-xl);
          transform: translateY(-0.5rem);
        }

        .service-card-icon {
          width: 4rem;
          height: 4rem;
          background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
          border-radius: 0.75rem;
          margin-bottom: var(--spacing-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .service-card-title {
          font-size: 1.5rem;
          font-weight: 600;
          margin-bottom: var(--spacing-md);
          color: #111827;
        }

        .service-card-description {
          color: #6b7280;
          line-height: 1.6;
          margin-bottom: var(--spacing-lg);
        }

        .service-card-link {
          color: var(--color-primary);
          font-weight: 600;
          text-decoration: none;
          transition: color var(--transition-fast);
        }

        .service-card-link:hover {
          color: var(--color-primary-hover);
        }

        /* ===== BOTONES ===== */
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: var(--spacing-md) var(--spacing-xl);
          border-radius: 0.75rem;
          font-weight: 600;
          font-size: 1.125rem;
          text-decoration: none;
          border: none;
          cursor: pointer;
          transition: all var(--transition-normal);
          min-height: 44px;
        }

        .btn-primary {
          background-color: var(--color-primary);
          color: white;
          box-shadow: var(--shadow-md);
        }

        .btn-primary:hover {
          background-color: var(--color-primary-hover);
          transform: scale(1.05);
          box-shadow: var(--shadow-lg);
        }

        .btn-secondary {
          background: transparent;
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.3);
          backdrop-filter: blur(4px);
        }

        .btn-secondary:hover {
          border-color: rgba(255, 255, 255, 0.6);
          background-color: rgba(255, 255, 255, 0.1);
        }

        /* ===== ANIMACIONES ===== */
        .fade-in {
          opacity: 0;
          transform: translateY(2rem);
          transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }

        .fade-in.visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* Indicador de scroll */
        .scroll-indicator {
          position: absolute;
          bottom: 2rem;
          left: 50%;
          transform: translateX(-50%);
          animation: bounce 2s infinite;
          z-index: 3;
        }

        .scroll-indicator-inner {
          width: 1.5rem;
          height: 2.5rem;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 1.25rem;
          display: flex;
          justify-content: center;
          padding-top: 0.5rem;
        }

        .scroll-indicator-dot {
          width: 0.25rem;
          height: 0.75rem;
          background-color: rgba(255, 255, 255, 0.6);
          border-radius: 0.125rem;
          animation: pulse 2s infinite;
        }

        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-10px);
          }
          60% {
            transform: translateY(-5px);
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 0.6;
          }
          50% {
            opacity: 1;
          }
        }

        /* ===== GRID RESPONSIVO ===== */
        .services-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--spacing-xl);
        }

        @media (min-width: 768px) {
          .services-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (min-width: 1024px) {
          .services-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        /* ===== FOOTER ===== */
        .footer {
          background-color: #0f172a;
          color: white;
          padding: var(--spacing-2xl) var(--spacing-md);
        }

        .footer-container {
          max-width: 1280px;
          margin: 0 auto;
          text-align: center;
        }

        .footer-logo {
          font-size: 1.5rem;
          font-weight: bold;
          margin-bottom: var(--spacing-md);
          background: linear-gradient(135deg, #60a5fa, #a855f7);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .footer-text {
          color: #9ca3af;
          margin-bottom: var(--spacing-lg);
        }

        .footer-links {
          display: flex;
          justify-content: center;
          gap: var(--spacing-lg);
          flex-wrap: wrap;
        }

        .footer-link {
          color: #9ca3af;
          text-decoration: none;
          transition: color var(--transition-fast);
        }

        .footer-link:hover {
          color: white;
        }

        /* ===== OPTIMIZACIONES DE RENDIMIENTO ===== */
        .will-change-transform {
          will-change: transform;
        }

        .will-change-opacity {
          will-change: opacity;
        }

        /* Reducir motion para usuarios que lo prefieren */
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
          
          .scroll-indicator {
            animation: none;
          }
          
          .hero-section::after {
            animation: none;
          }
        }

        /* ===== MEJORAS DE ACCESIBILIDAD ===== */
        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }

        /* Focus visible para navegación por teclado */
        .focus-visible:focus-visible {
          outline: 2px solid #60a5fa;
          outline-offset: 2px;
          border-radius: 0.25rem;
        }

      `}</style>
      <div className="main-container">
        <header className={`header-sticky ${isScrolled ? 'header-scrolled' : 'header-default'}`}>
          <div className="nav-container">
            <div className="nav-content">
              <Link href="/" className="focus-visible">
                <Image src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/Captura_de_pantalla_2025-07-26_211521-removebg-preview.png?alt=media&token=8a061b1f-c64f-40f5-95ad-7b24531b1da7" alt="Encaprop Logo" width={160} height={36} className="object-contain" />
              </Link>
              <nav className="desktop-nav">
                {navLinks.map(link => (
                  <Link key={link.href} href={link.href} className="nav-link focus-visible">
                    {link.text}
                  </Link>
                ))}
                 <Link href="/login" className="btn btn-secondary" style={{marginLeft: '1rem', borderWidth: '1px'}}>Ingresar</Link>
                 <Link href="/register" className="btn btn-primary">Crear Cuenta</Link>
              </nav>
              <button className="mobile-menu-button focus-visible" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-expanded={mobileMenuOpen} aria-controls="mobile-menu">
                <span className="sr-only">Abrir menú</span>
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
          {isClient && (
            <div id="mobile-menu" className={`mobile-menu ${mobileMenuOpen ? 'open' : 'closed'}`}>
              <div className="mobile-menu-content">
                {navLinks.map(link => (
                    <Link key={link.href} href={link.href} className="mobile-menu-link focus-visible" onClick={() => setMobileMenuOpen(false)}>
                      {link.text}
                    </Link>
                  ))}
                <div style={{borderTop: '1px solid var(--header-border)', margin: 'var(--spacing-sm) 0'}} />
                <Link href="/login" className="btn btn-secondary" onClick={() => setMobileMenuOpen(false)}>Ingresar</Link>
                <Link href="/register" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>Crear Cuenta</Link>
              </div>
            </div>
          )}
        </header>

        <main className="flex-grow">
          <section id="inicio" className="hero-section">
            <div className="content-container">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 will-change-transform fade-in visible">
                Conectando Oportunidades Inmobiliarias
              </h1>
              <p className="text-lg md:text-xl text-slate-300 max-w-3xl mx-auto mb-8 will-change-opacity fade-in visible" style={{animationDelay: '0.2s'}}>
                La plataforma que une a encargados de edificios con asesores de forma simple, privada y eficiente.
              </p>
              <div className="flex gap-4 justify-center flex-wrap will-change-transform fade-in visible" style={{animationDelay: '0.4s'}}>
                <Link href="/register?role=asesor" className="btn btn-primary focus-visible">Soy Asesor</Link>
                <Link href="/register?role=encargado" className="btn btn-secondary focus-visible">Soy Encargado</Link>
              </div>
              <div className="scroll-indicator">
                  <div className="scroll-indicator-inner">
                      <div className="scroll-indicator-dot"></div>
                  </div>
              </div>
            </div>
          </section>

          <section id="como-funciona" className="content-section">
              <div className="content-container text-center">
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">¿Cómo funciona?</h2>
                  <p className="text-lg text-slate-600 max-w-3xl mx-auto mb-12">Un ecosistema diseñado para la confianza y la oportunidad.</p>
                  <div className="services-grid">
                      {featureCards.map((feature, index) => (
                          <FeatureCard 
                              key={index}
                              icon={feature.icon}
                              title={feature.title}
                              description={feature.description}
                              linkText={feature.linkText}
                              linkHref={feature.linkHref}
                          />
                      ))}
                  </div>
              </div>
          </section>
          
          <section id="asesores" className="content-section bg-white">
            <div className="content-container">
               <InfoBlocks />
            </div>
          </section>

        </main>

        <footer className="footer">
          <div className="footer-container">
            <div className="footer-logo">EncaProp</div>
            <p className="footer-text">&copy; {new Date().getFullYear()} EncaProp. Todos los derechos reservados.</p>
            <div className="footer-links">
              <Link href="/faq" className="footer-link focus-visible">Preguntas Frecuentes</Link>
              <Link href="/legal" className="footer-link focus-visible">Términos y Privacidad</Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

    