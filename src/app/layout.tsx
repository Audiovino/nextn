'use client';

import { useEffect } from 'react';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { HomeButton } from '@/components/HomeButton';
import { AuthProvider } from '@/context/AuthContext';


export default function RootLayout({ children }: { children: React.ReactNode; }) {
  useEffect(() => {
    // Limpiar atributos de extensiones del navegador que causan errores de hidratación
    const cleanBrowserExtensions = () => {
      const html = document.documentElement;
      
      // Lista de atributos a eliminar
      const attributesToRemove = [
        'data-lt-installed', 
        'data-grammarly-shadow-root',
        'data-new-gr-c-s-check-loaded',
        'data-gr-ext-installed'
      ];
      
      attributesToRemove.forEach(attr => {
          if (html.hasAttribute(attr)) html.removeAttribute(attr);
      });

      // Específicamente para el error 'rtrvr-listeners'
      const rogueElements = document.querySelectorAll('[rtrvr-listeners]');
      rogueElements.forEach(el => el.removeAttribute('rtrvr-listeners'));
    };

    // Ejecutar inmediatamente al cargar el script
    cleanBrowserExtensions();

    // Observar cambios en el DOM para volver a limpiar si es necesario
    const observer = new MutationObserver(() => {
      cleanBrowserExtensions();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ['data-lt-installed', 'data-grammarly-shadow-root', 'rtrvr-listeners']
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
