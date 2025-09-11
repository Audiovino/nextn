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
            if (userRole === 'encargado') {
                router.replace('/dashboard/manager');
            } else {
                // Default to asesor if role is 'asesor' or not set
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
