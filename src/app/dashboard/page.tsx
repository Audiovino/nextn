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
                // If no user, redirect to login, Firebase auth is the source of truth.
                router.replace('/login');
                return;
            }

            // User is logged in, now check role from localStorage
            const userRole = localStorage.getItem('userRole');
            console.log(`Redirector: Role found in localStorage is '${userRole}'`);

            if (userRole === 'encargado') {
                router.replace('/dashboard/manager');
            } else if (userRole === 'asesor') {
                router.replace('/dashboard/asesores');
            } else {
                // Default to asesor dashboard if role is missing or invalid, but log it.
                console.warn("No valid role found in localStorage, defaulting to asesor panel.");
                router.replace('/dashboard/asesores');
            }
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, [router]);

    return (
        <div className="flex h-screen items-center justify-center bg-background text-foreground">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Cargando panel...</span>
        </div>
    );
}
