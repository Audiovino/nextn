'use client';

import React, { useEffect } from 'react';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { HomeButton } from '@/components/HomeButton';
import { AuthProvider } from '@/context/AuthContext';

export default function RootLayout({ children }: { children: React.ReactNode; }) {
  useEffect(() => {
    const attributesToRemove = [
      'data-lt-installed',
      'data-grammarly-shadow-root',
      'data-new-gr-c-s-check-loaded',
      'data-gr-ext-installed',
      'rtrvr-listeners'
    ];

    const cleanBrowserExtensions = () => {
      const html = document.documentElement;
      const removeAttributes = (element: Element) => {
        attributesToRemove.forEach(attr => {
          if (element.hasAttribute(attr)) {
            element.removeAttribute(attr);
          }
        });
      };

      removeAttributes(html);
      if(document.body) {
        removeAttributes(document.body);
      }
     
      const allElements = document.querySelectorAll('*');
      allElements.forEach(removeAttributes);
    };

    cleanBrowserExtensions();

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
            <Toaster />
            <HomeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
