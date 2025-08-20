
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Download, Link as LinkIcon, Loader2, FileText } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function FichaLimpiaPage() {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleClean = async () => {
    if (!url) {
      toast({
        variant: 'destructive',
        title: 'URL Requerida',
        description: 'Por favor, ingresá una URL para procesar.',
      });
      return;
    }
     if (!user) {
      toast({
        variant: 'destructive',
        title: 'Error de Autenticación',
        description: 'No se pudo verificar tu identidad. Por favor, iniciá sesión de nuevo.',
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/clean', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Falló la generación del PDF');
      }
      
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.setAttribute('download', 'ficha-limpia.pdf');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: '¡PDF Generado!',
        description: 'Tu ficha limpia está lista y se está descargando.',
      });

    } catch (err: any) {
      console.error('Error generating PDF:', err);
      toast({
        variant: 'destructive',
        title: 'Error al generar el PDF',
        description: err.message || 'Ocurrió un problema al procesar la URL. Intenta de nuevo.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return <div className="text-center p-8">Verificando sesión...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText /> Ficha Limpia
          </CardTitle>
          <CardDescription>
            Pegá el link de una publicación (Zonaprop, Argenprop, etc.) y obtené un PDF limpio, sin logos ni datos de contacto, listo para compartir con tus clientes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-grow">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                id="url"
                type="url"
                placeholder="https://www.zonaprop.com.ar/..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={isLoading}
                className="pl-10"
                />
            </div>
            <Button onClick={handleClean} disabled={isLoading} className="shrink-0">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Procesando...
                </>
              ) : (
                'Limpiar y Generar PDF'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
