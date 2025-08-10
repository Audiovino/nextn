'use client';

import { useEffect } from 'react';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { HomeButton } from '@/components/HomeButton';
import { AuthProvider } from '@/context/AuthContext';


export default function RootLayout({ children }: { children: React.ReactNode; }) {
  useEffect(() => {
    // Limpiar atributos de extensiones del navegador
    const cleanBrowserExtensions = () => {
      const html = document.documentElement;
      
      // Remover atributos de Language Tool y otras extensiones
      html.removeAttribute('data-lt-installed');
      html.removeAttribute('data-grammarly-shadow-root');
      html.removeAttribute('data-new-gr-c-s-check-loaded');
      html.removeAttribute('data-gr-ext-installed');
      
      // También limpiar el body
      const body = document.body;
      if (body) {
        body.removeAttribute('data-lt-installed');
        body.removeAttribute('data-grammarly-shadow-root');
      }
    };

    // Ejecutar inmediatamente
    cleanBrowserExtensions();

    // Observar cambios en el DOM
    const observer = new MutationObserver(() => {
      cleanBrowserExtensions();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-lt-installed', 'data-grammarly-shadow-root']
    });

    // Cleanup
    return () => observer.disconnect();
  }, []);

  return (
    <html lang="es" suppressHydrationWarning={true}>
      <head>
        <title>EncaProp</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#673AB7" />
      </head>
      <body 
        className="font-body antialiased"
        suppressHydrationWarning={true}
      >
        <AuthProvider>
          {children}
          <Toaster />
          <HomeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
