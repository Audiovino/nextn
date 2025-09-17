'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Download, Link as LinkIcon, Loader2, FileText, AlertCircle, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function FichaLimpiaPage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleClean = async () => {
    // This function is disabled
  };
  
  return (
    <div className="max-w-2xl mx-auto space-y-6">
       <Card className="border-amber-500/50 bg-amber-500/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-amber-400">
            <AlertTriangle /> Mantenimiento
          </CardTitle>
          <CardDescription className="text-amber-300/80">
            Esta herramienta se encuentra temporalmente deshabilitada por mantenimiento. Disculpe las molestias.
          </CardDescription>
        </CardHeader>
        <CardContent>
             <Button variant="outline" asChild>
                <Link href="/dashboard">Volver al Panel</Link>
            </Button>
        </CardContent>
      </Card>

      <Card className="opacity-50 pointer-events-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText /> Ficha Limpia
          </CardTitle>
          <CardDescription>
            Pegá el link de una publicación (Zonaprop, Argenprop, etc.) y obtené un archivo HTML limpio, sin logos ni datos de contacto, listo para compartir o imprimir como PDF.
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
                disabled={true}
                className="pl-10"
                />
            </div>
            <Button onClick={handleClean} disabled={true} className="shrink-0">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Procesando...
                </>
              ) : (
                 <>
                  <Download className="w-4 h-4 mr-2" />
                  Limpiar y Descargar HTML
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
      
        <Card className="opacity-50 pointer-events-none">
           <CardContent className="p-6">
             <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium mb-2 text-card-foreground">¿Cómo funciona?</p>
                  <ul className="space-y-1 list-disc list-inside">
                    <li>Introduce la URL completa de la publicación.</li>
                    <li>El sistema genera un archivo HTML sin logos, formularios de contacto ni datos del agente.</li>
                    <li>Puedes abrir el archivo HTML en tu navegador e imprimirlo como PDF (Ctrl+P o Cmd+P).</li>
                    <li>Compatible con los principales portales inmobiliarios de Argentina.</li>
                  </ul>
                </div>
              </div>
           </CardContent>
        </Card>
    </div>
  );
}
