"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, LogOut, User, Building } from "lucide-react";
import { useSimpleAuth } from "@/hooks/useSimpleAuth";

export default function AsesoresDashboard() {
    const router = useRouter();
    const { user, loading, authChecked, logout } = useSimpleAuth();
    const [userRole, setUserRole] = React.useState<string | null>(null);

    React.useEffect(() => {
        const role = localStorage.getItem("userRole");
        setUserRole(role);
    }, []);

    React.useEffect(() => {
        if (loading || !authChecked) {
            return;
        }

        if (!user) {
            router.push('/register');
            return;
        }
        
        const role = localStorage.getItem("userRole");
        
        if (role && role !== 'asesor') {
            console.log("🚫 Usuario no es asesor, redirigiendo una sola vez...");
            if (role === 'encargado') {
                router.replace('/dashboard/manager'); // 🔥 replace en vez de push
            } else {
                router.replace('/register');
            }
            return;
        }

        console.log("✅ Usuario asesor autenticado correctamente");
    }, [user, loading, authChecked, router]); // 🔥 Removed userRole dependency

    const handleLogout = async () => {
        try {
            localStorage.removeItem("userRole");
            await logout();
            router.push('/');
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    };

    if (loading || !authChecked) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="ml-2">Cargando...</span>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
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

                {/* Dashboard Content */}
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