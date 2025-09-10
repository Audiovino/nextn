
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSimpleAuth } from '@/hooks/useSimpleAuth';
import { Loader2 } from 'lucide-react';

// This page now acts as a central router for the dashboard.
export default function DashboardRedirector() {
    const { user, userRole, loading, authChecked } = useSimpleAuth();
    const router = useRouter();

    useEffect(() => {
        if (loading || !authChecked) {
            // Still verifying auth state, do nothing.
            return;
        }

        if (!user) {
            // If no user is found after checks, send to login.
            router.replace('/login');
            return;
        }

        // If user is authenticated, redirect based on their role.
        if (userRole === 'asesor') {
            router.replace('/asesores');
        } else if (userRole === 'encargado') {
            router.replace('/dashboard/manager');
        } else {
            // If there's a user but no role for some reason, default to login.
            // This is a safe fallback.
            console.warn("User authenticated but no role found. Redirecting to login.");
            router.replace('/login');
        }
    }, [user, userRole, loading, authChecked, router]);

    // Show a loading spinner while the redirection logic is processed.
    return (
        <div className="flex h-screen items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Cargando panel...</span>
        </div>
    );
}
