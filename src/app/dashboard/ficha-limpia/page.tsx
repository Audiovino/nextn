
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Download, Link as LinkIcon, Loader2, FileText, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

export default function FichaLimpiaPage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const handleClean = async () => {
    if (!url.trim()) {
      toast({
        variant: "destructive",
        title: "URL inválida",
        description: "Por favor ingresa una URL válida.",
      });
      return;
    }

    try {
      new URL(url);
    } catch {
      toast({
        variant: "destructive",
        title: "URL inválida",
        description: "Por favor ingresa una URL válida.",
      });
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch('/api/clean-ficha', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: url.trim() })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al procesar la página');
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      const fileExtension = response.headers.get('Content-Type')?.includes('pdf') ? 'pdf' : 'html';
      link.download = `ficha-limpia-${Date.now()}.${fileExtension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      window.URL.revokeObjectURL(downloadUrl);
      
      toast({
        title: "¡Éxito!",
        description: `Tu ficha limpia se ha generado y descargado como .${fileExtension}`,
      });
      
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
      toast({
        variant: "destructive",
        title: "Error al generar el archivo",
        description: errorMessage,
      });
    } finally {
      setLoading(false);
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
                disabled={loading}
                className="pl-10"
                />
            </div>
            <Button onClick={handleClean} disabled={loading || !url.trim()} className="shrink-0">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Procesando...
                </>
              ) : (
                 <>
                  <Download className="w-4 h-4 mr-2" />
                  Limpiar y Generar Archivo
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
      
        <Card>
           <CardContent className="p-6">
             <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium mb-2 text-card-foreground">¿Cómo funciona?</p>
                  <ul className="space-y-1 list-disc list-inside">
                    <li>Introduce la URL completa de la publicación.</li>
                    <li>El sistema intenta generar un PDF limpio. Si falla, te dará un archivo HTML.</li>
                    <li>Se eliminan logos, formularios de contacto y datos del agente.</li>
                    <li>Compatible con los principales portales inmobiliarios de Argentina.</li>
                  </ul>
                </div>
              </div>
           </CardContent>
        </Card>
    </div>
  );
}
