
'use client';

import { useEffect } from 'react';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { HomeButton } from '@/components/HomeButton';
import { AuthProvider } from '@/context/AuthContext';


export default function RootLayout({ children }: { children: React.ReactNode; }) {
  useEffect(() => {
    const cleanBrowserExtensions = () => {
      // Atributos comunes añadidos por extensiones
      const attributesToRemove = [
        'data-lt-installed',
        'data-grammarly-shadow-root',
        'data-new-gr-c-s-check-loaded',
        'data-gr-ext-installed',
        'rtrvr-listeners' // El atributo específico del error
      ];

      // Limpia el elemento <html>
      const html = document.documentElement;
      attributesToRemove.forEach(attr => {
        if (html.hasAttribute(attr)) {
            html.removeAttribute(attr);
        }
      });
      
      // Limpia CUALQUIER elemento dentro del body que tenga los atributos
      document.body.querySelectorAll('*').forEach(el => {
        attributesToRemove.forEach(attr => {
            if (el.hasAttribute(attr)) {
                el.removeAttribute(attr);
            }
        })
      });
    };

    // Ejecuta la limpieza inicial
    cleanBrowserExtensions();

    // Observador para cambios futuros (más robusto)
    const observer = new MutationObserver((mutations) => {
        cleanBrowserExtensions();
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
    });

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
