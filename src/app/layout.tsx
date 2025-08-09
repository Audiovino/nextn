
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import Link from 'next/link';
import { Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HomeButton } from '@/components/HomeButton';

export const metadata: Metadata = {
  title: 'Encaprop - Conectando Oportunidades Inmobiliarias',
  description: 'Plataforma para asesores inmobiliarios que buscan propietarios para captar oportunidades en venta. Conectamos edificios, encargados y profesionales del rubro.',
  keywords: 'mercado inmobiliario, captar propiedades, asesores inmobiliarios, vender propiedad, desarrolladores, encargados de edificio',
  verification: {
    google: 'AQUI_TU_CODIGO_DE_VERIFICACION',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="google-site-verification" content="AQUI_TU_CODIGO_DE_VERIFICACION" />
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
        {children}
        <Toaster />
        <HomeButton />
      </body>
    </html>
  );
}
