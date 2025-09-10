
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSimpleAuth } from '@/hooks/useSimpleAuth';
import { Loader2 } from 'lucide-react';

// Esta página ahora actúa como un enrutador principal del dashboard.
export default function DashboardRedirector() {
    const { user, userRole, loading, authChecked } = useSimpleAuth();
    const router = useRouter();

    useEffect(() => {
        if (loading || !authChecked) {
            // Aún estamos verificando, no hagas nada.
            return;
        }

        if (!user) {
            // Si no hay usuario, se va al login.
            router.replace('/login');
            return;
        }

        // Si hay usuario, redirige según su rol.
        if (userRole === 'asesor') {
            router.replace('/asesores');
        } else if (userRole === 'encargado') {
            router.replace('/dashboard/manager');
        } else {
            // Si por alguna razón no hay rol, se va a la página principal.
            router.replace('/');
        }
    }, [user, userRole, loading, authChecked, router]);

    // Muestra un loader mientras se determina la redirección.
    return (
        <div className="flex h-screen items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Cargando panel...</span>
        </div>
    );
}
