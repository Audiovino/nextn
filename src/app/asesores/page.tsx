
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, LogOut, User, Building } from "lucide-react";
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function AsesoresDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            if (currentUser) {
                const role = localStorage.getItem('userRole');
                if (role !== 'asesor') {
                    router.replace('/dashboard/manager');
                } else {
                    setUser(currentUser);
                }
            } else {
                router.replace("/login");
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, [router]);


    const handleLogout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    };

    if (loading || !user) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="ml-2">Verificando...</span>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Panel de Asesor
                        </h1>
                        <p className="text-gray-600 mt-1">
                            Bienvenido/a, {user.displayName || user.email}
                        </p>
                    </div>
                    <Button 
                        variant="outline" 
                        onClick={handleLogout}
                        className="flex items-center gap-2"
                    >
                        <LogOut className="h-4 w-4" />
                        Cerrar Sesión
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Mi Perfil
                            </CardTitle>
                            <CardDescription>
                                Gestiona tu información personal
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button className="w-full">
                                Editar Perfil
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building className="h-5 w-5" />
                                Propiedades
                            </CardTitle>
                            <CardDescription>
                                Administra tus propiedades
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button className="w-full">
                                Ver Propiedades
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Estadísticas</CardTitle>
                            <CardDescription>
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
