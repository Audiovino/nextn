'use client';

import { useEffect } from 'react';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { HomeButton } from '@/components/HomeButton';
import { AuthProvider } from '@/context/AuthContext';


export default function RootLayout({ children }: { children: React.ReactNode; }) {
  useEffect(() => {
    const cleanBrowserExtensions = () => {
      const html = document.documentElement;
      const attributesToRemove = [
        'data-lt-installed', 
        'data-grammarly-shadow-root',
        'data-new-gr-c-s-check-loaded',
        'data-gr-ext-installed'
      ];
      
      attributesToRemove.forEach(attr => {
          if (html.hasAttribute(attr)) html.removeAttribute(attr);
      });
      
      const rogueElements = document.querySelectorAll('[rtrvr-listeners]');
      rogueElements.forEach(el => el.removeAttribute('rtrvr-listeners'));
    };

    // Run cleanup immediately on mount
    cleanBrowserExtensions();

    // Set up a MutationObserver to watch for attributes being added and remove them.
    const observer = new MutationObserver((mutations) => {
        let shouldClean = false;
        for (const mutation of mutations) {
            if (mutation.type === 'attributes') {
                if (mutation.attributeName === 'rtrvr-listeners' || 
                    mutation.attributeName?.startsWith('data-gr') ||
                    mutation.attributeName === 'data-lt-installed') {
                    shouldClean = true;
                    break;
                }
            }
             if (mutation.type === 'childList') {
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
    });

    // Disconnect the observer when the component unmounts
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
