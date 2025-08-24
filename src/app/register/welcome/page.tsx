
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function WelcomePage() {
  const { user, loading, completeOnboarding, onboardingComplete, authChecked } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && authChecked) {
      if (!user) {
        // Si no hay usuario, volver al login
        router.push('/login');
      } else if (onboardingComplete) {
        // Si ya completó el onboarding, ir al panel
        router.push('/dashboard/manager');
      } else {
        // Pre-rellenar el nombre si está disponible
        setName(user.displayName || '');
      }
    }
  }, [user, loading, authChecked, onboardingComplete, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Por favor, completá tu nombre y la dirección del edificio.',
      });
      return;
    }
    
    setIsSubmitting(true);
    try {
      await completeOnboarding({ name, address });
      toast({
        title: '¡Bienvenido/a!',
        description: 'Tu perfil ha sido configurado correctamente.',
      });
      router.push('/dashboard/manager');
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo guardar tu información. Por favor, intentá de nuevo.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !authChecked || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-hero bg-cover bg-center text-white">
      <Card className="w-full max-w-md bg-black/20 backdrop-blur-sm border border-white/10">
        <CardHeader>
          <CardTitle className="text-2xl">¡Bienvenido/a a EncaProp!</CardTitle>
          <CardDescription>
            Solo un paso más. Confirmanos tus datos para empezar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Tu Nombre</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ingresá tu nombre"
                required
                className="bg-slate-800/50 border-slate-600 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Dirección del Edificio que Administrás</Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ej: Av. Corrientes 1234"
                required
                className="bg-slate-800/50 border-slate-600 text-white"
              />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Finalizar Registro y Entrar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
