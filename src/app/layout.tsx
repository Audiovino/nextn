import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import Link from 'next/link';
import { Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'EncaProp',
  description: 'Conectando encargados y asesores inmobiliarios.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#212936" />
      </head>
      <body className="font-body antialiased">
        <div className="relative min-h-screen">
          <Image
            src="https://archive.org/download/fire-shot-capture-129-my-virtual-showroom-tu-apartamento-en-el-mejor-proyecto-ww/dreamina-2025-07-07-9841-video%20de%20vista%20aerea%20acercandose%20lentamn....jpeg"
            alt="Cityscape background"
            layout="fill"
            objectFit="cover"
            className="fixed inset-0 z-0"
          />
          <div className="fixed inset-0 bg-black/60 z-0"/>
          <div className="relative z-10">
            {children}
          </div>
        </div>
        <Toaster />
        <Link href="/" passHref>
          <Button
            variant="default"
            size="icon"
            className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl bg-accent hover:bg-accent/90 text-accent-foreground z-50"
          >
            <Home className="h-7 w-7" />
            <span className="sr-only">Volver al Inicio</span>
          </Button>
        </Link>
      </body>
    </html>
  );
}
