
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function DashboardRedirector() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (!user) {
                router.replace('/login');
                return;
            }

            const userRole = localStorage.getItem('userRole');
            if (userRole === 'asesor') {
                router.replace('/asesores');
            } else if (userRole === 'encargado') {
                router.replace('/dashboard/manager');
            } else {
                // Fallback if role is not set, maybe default to asesor or login
                console.warn("User authenticated but no role found. Defaulting to asesor panel.");
                router.replace('/asesores');
            }
        });

        return () => unsubscribe();
    }, [router]);

    return (
        <div className="flex h-screen items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Cargando panel...</span>
        </div>
    );
}
