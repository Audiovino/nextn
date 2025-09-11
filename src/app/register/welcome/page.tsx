'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { onAuthStateChanged, updateProfile, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function WelcomePage() {
  const router = useRouter();
  const { toast } = useToast();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.push('/login');
        return;
      }
      
      setUser(currentUser);
      const onboardingDataRaw = localStorage.getItem('onboardingData');
      if (onboardingDataRaw) {
          const data = JSON.parse(onboardingDataRaw);
          setName(data.name || currentUser.displayName || '');
          setAddress(data.address || '');
      } else {
          // If there's no onboarding data, maybe they are already onboarded
          // or they landed here by mistake.
           const existingBuilding = localStorage.getItem(`building_info_${currentUser.uid}`);
           if (existingBuilding) {
               router.replace('/dashboard/manager');
           } else {
               setName(currentUser.displayName || '');
           }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        toast({ variant: 'destructive', title: 'Error', description: 'No estás autenticado.' });
        return;
    }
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
      await updateProfile(user, { displayName: name });
      localStorage.setItem(`building_info_${user.uid}`, JSON.stringify({ address: address }));
      localStorage.removeItem('onboardingData');
      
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

  if (loading) {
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
