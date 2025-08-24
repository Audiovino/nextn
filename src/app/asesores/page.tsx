"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Building, MessageCircle, Search } from "lucide-react";
import { useSimpleAuth } from "@/hooks/useSimpleAuth";

export default function AsesorDashboard() {
  const { user, loading, userRole, authChecked } = useSimpleAuth();
  const router = useRouter();
  
  React.useEffect(() => {
    console.log("🔍 AsesorDashboard - Estado:", {
      loading,
      authChecked,
      user: !!user,
      userRole
    });

    if (loading || !authChecked) {
      return;
    }

    if (!user) {
      console.log("🔍 Sin usuario, redirigiendo a login");
      router.push('/login');
      return;
    }
    
    if (userRole !== 'asesor') {
      console.log("🔍 Usuario no es asesor, rol actual:", userRole);
      if (userRole === 'encargado') {
        router.push('/dashboard/manager');
      } else {
        router.push('/login');
      }
      return;
    }

    console.log("✅ Usuario asesor autenticado correctamente");
  }, [user, userRole, loading, authChecked, router]);
  
  if (loading || !authChecked || !user || userRole !== 'asesor') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="ml-2">Verificando información...</p>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Panel de Asesor</CardTitle>
            <CardDescription>
              ¡Bienvenido/a al panel de asesores! Aquí puedes gestionar tus propiedades y clientes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Button className="h-20 flex-col gap-2">
                <Building className="h-6 w-6" />
                Buscar Propiedades
              </Button>
              <Button variant="outline" className="h-20 flex-col gap-2">
                <MessageCircle className="h-6 w-6" />
                Mis Chats
              </Button>
              <Button variant="outline" className="h-20 flex-col gap-2">
                <Search className="h-6 w-6" />
                Oportunidades
              </Button>
            </div>
            
            <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-800">
                <strong>✅ ¡Dashboard funcionando!</strong> 
              </p>
              <p className="text-xs text-green-600 mt-1">
                Tu rol: <strong>{userRole}</strong> | Usuario: <strong>{user?.email}</strong>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
