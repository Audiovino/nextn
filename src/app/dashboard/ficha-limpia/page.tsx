
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { cleanFicha } from '@/ai/flows/cleanFicha';
import { Download, Link as LinkIcon, Loader2, FileText } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import type { CleanFichaInput } from '@/ai/schemas/cleanFichaSchemas';


export default function FichaLimpiaPage() {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleGeneratePdf = async () => {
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
            title: 'No Autenticado',
            description: 'Debes iniciar sesión para usar esta herramienta.',
        });
        return;
    }

    setIsLoading(true);
    setResultUrl(null);

    try {
      const result = await cleanFicha({ url, uid: user.uid });
      if (result.downloadUrl) {
        setResultUrl(result.downloadUrl);
        toast({
          title: '¡PDF Generado!',
          description: 'Tu ficha limpia está lista para descargar.',
        });
      } else {
        throw new Error('La función no devolvió una URL de descarga.');
      }
    } catch (error: any) {
      console.error("Error generating PDF: ", error);
      toast({
        variant: 'destructive',
        title: 'Error al generar el PDF',
        description: error.message || 'Ocurrió un problema al procesar la URL. Intenta de nuevo.',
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
            <Button onClick={handleGeneratePdf} disabled={isLoading} className="shrink-0">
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
          {resultUrl && (
            <div className="mt-4 p-4 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center">
              <Button asChild>
                <a href={resultUrl} target="_blank" download="ficha-limpia.pdf">
                  <Download className="mr-2 h-4 w-4" />
                  Descargar PDF
                </a>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
