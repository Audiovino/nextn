
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, LogOut, User, Building } from "lucide-react";
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import Link from "next/link";

export default function AsesoresDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
            }
            // The layout handles redirection if not logged in.
            setLoading(false);
        });
        return () => unsubscribe();
    }, [router]);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            localStorage.removeItem('userRole');
            router.push('/login');
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <Loader2 className="h-8 w-8 animate-spin text-gray-800" />
                <span className="ml-2 text-gray-800">Verificando...</span>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 text-gray-900">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold">
                            Panel de Asesor
                        </h1>
                        <p className="text-gray-600 mt-1">
                            Bienvenido/a, {user?.displayName || user?.email}
                        </p>
                    </div>
                    <Button 
                        variant="outline" 
                        onClick={handleLogout}
                        className="flex items-center gap-2 bg-gray-800 text-white hover:bg-gray-700 border-gray-700"
                    >
                        <LogOut className="h-4 w-4" />
                        Cerrar Sesión
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-gray-900 text-white border-gray-800">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Mi Perfil
                            </CardTitle>
                            <CardDescription className="text-gray-400">
                                Gestiona tu información personal
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button asChild className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                                <Link href="/dashboard/settings">Editar Perfil</Link>
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="bg-gray-900 text-white border-gray-800">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building className="h-5 w-5" />
                                Propiedades
                            </CardTitle>
                            <CardDescription className="text-gray-400">
                                Administra tus propiedades
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button asChild className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                               <Link href="/dashboard/manager">Ver Propiedades</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <div className="mt-6">
                    <Card className="bg-gray-900 text-white border-gray-800">
                        <CardHeader>
                            <CardTitle>Estadísticas</CardTitle>
                            <CardDescription className="text-gray-400">
                                Resumen de tu actividad
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <span>Propiedades activas:</span>
                                    <span className="font-semibold">0</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Consultas recibidas:</span>
                                    <span className="font-semibold">0</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
