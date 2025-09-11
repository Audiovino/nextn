'use client';

import React, { useEffect } from 'react';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { HomeButton } from '@/components/HomeButton';
import { AuthProvider } from '@/hooks/useSimpleAuth';


export default function RootLayout({ children }: { children: React.ReactNode; }) {
  useEffect(() => {
    // Este script se ejecuta en el cliente para limpiar atributos no deseados
    // que algunas extensiones de navegador inyectan en el DOM.
    const attributesToRemove = [
      'data-lt-installed',
      'data-grammarly-shadow-root',
      'data-new-gr-c-s-check-loaded',
      'data-gr-ext-installed',
      'rtrvr-listeners' // El atributo específico del error de hidratación
    ];

    const cleanBrowserExtensions = () => {
      const html = document.documentElement;

      // Función para remover atributos de un elemento
      const removeAttributes = (element: Element) => {
        attributesToRemove.forEach(attr => {
          if (element.hasAttribute(attr)) {
            element.removeAttribute(attr);
          }
        });
      };

      // Limpia el elemento <html> y el <body>
      removeAttributes(html);
      if(document.body) {
        removeAttributes(document.body);
      }
     

      // Limpia todos los elementos hijos
      const allElements = document.querySelectorAll('*');
      allElements.forEach(removeAttributes);
    };

    // Ejecuta la limpieza tan pronto como sea posible
    cleanBrowserExtensions();

    // Utiliza un MutationObserver para vigilar cambios y volver a limpiar.
    // Esto es crucial para manejar elementos que se añaden dinámicamente.
    const observer = new MutationObserver((mutations) => {
      let shouldClean = false;
      for (const mutation of mutations) {
          if (mutation.type === 'attributes' || mutation.type === 'childList') {
              shouldClean = true;
              break;
          }
      }
      if (shouldClean) {
          cleanBrowserExtensions();
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: attributesToRemove
    });

    // Limpieza al desmontar el componente
    return () => observer.disconnect();
  }, []);

  return (
    <html lang="es" suppressHydrationWarning>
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
        suppressHydrationWarning
      >
        <AuthProvider>
          {children}
        </AuthProvider>
        <Toaster />
        <HomeButton />
      </body>
    </html>
  );
}
