
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Bot, DoorOpen, Plus, Zap, ArrowLeft, Gamepad, LogOut } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

const LoadingScreen = () => (
    <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-slate-600">Verificando sesión...</p>
    </div>
);

const NotLoggedInScreen = () => {
    const router = useRouter();
    return (
        <div className="text-center py-8">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Acceso Requerido</h2>
            <p className="text-slate-600 mb-6">Debes iniciar sesión para poder jugar.</p>
            <Button onClick={() => router.push('/login')}>
                Ir a Iniciar Sesión
            </Button>
        </div>
    );
};


const LobbyScreen = ({ onBack, user }: { onBack: () => void, user: any }) => {
    const lobbyOptions = [
        { title: "Crear Sala", description: "Crea una nueva sala de juego", icon: Plus, action: () => alert('Funcionalidad para crear sala en desarrollo.') },
        { title: "Unirse a Sala", description: "Únete a una sala existente", icon: DoorOpen, action: () => alert('Funcionalidad para unirse a sala en desarrollo.') },
        { title: "Juego Rápido", description: "Búsqueda automática de partida", icon: Zap, action: () => alert('Funcionalidad de juego rápido en desarrollo.') },
        { title: "Demo con Bots", description: "Practica contra la IA", icon: Bot, action: () => alert('Redirigiendo al juego de demostración... (Funcionalidad en desarrollo)') },
    ];
    
    return (
    <div>
        <Button onClick={onBack} variant="ghost" size="sm" className="mb-4 text-slate-600 hover:text-slate-900">
            <ArrowLeft className="mr-2 h-4 w-4" /> Volver al Panel
        </Button>
        <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-purple-700">🃏 EncaTruco Lobby</h1>
            <p className="text-slate-500">¡Hola, {user.displayName || user.email}!</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {lobbyOptions.map(opt => (
                 <div 
                    key={opt.title}
                    onClick={opt.action}
                    className="group text-center p-6 bg-white rounded-2xl border-2 border-purple-200 cursor-pointer transition-all duration-300 hover:border-purple-600 hover:bg-purple-50 hover:-translate-y-1 hover:shadow-lg"
                 >
                    <opt.icon className="h-8 w-8 text-purple-600 mx-auto mb-3 transition-transform duration-300 group-hover:scale-110" />
                    <h3 className="text-lg font-bold text-slate-800">{opt.title}</h3>
                    <p className="text-sm text-slate-500">{opt.description}</p>
                 </div>
            ))}
        </div>
    </div>
    );
}

const DashboardScreen = ({ user, onEnterLobby, onLogout }: { user: any, onEnterLobby: () => void, onLogout: () => void }) => (
    <div>
        <header className="flex justify-between items-center pb-4 mb-6 border-b-2 border-slate-200">
            <div className="flex items-center gap-3">
                 <Image src={user.photoURL || `https://placehold.co/40x40.png`} alt="Avatar" width={40} height={40} className="rounded-full border-2 border-purple-600" />
                <span className="font-semibold text-slate-700">{user.displayName || user.email}</span>
            </div>
            <Button onClick={onLogout} variant="destructive" size="sm" className="rounded-full">
                <LogOut className="mr-2 h-4 w-4"/> Salir
            </Button>
        </header>

        <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">Panel de Encargado</h2>
        
        <div 
            onClick={onEnterLobby}
            className="group p-5 mb-4 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
        >
            <h3 className="text-xl font-bold flex items-center gap-2"><Gamepad /> EncaTruco</h3>
            <p className="text-sm opacity-90">Juego de Truco Argentino - 2vs2 con equipos</p>
        </div>
        <div className="group p-5 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-white opacity-60 cursor-not-allowed">
            <h3 className="text-xl font-bold flex items-center gap-2"><Gamepad /> Otros Juegos</h3>
            <p className="text-sm opacity-90">Próximamente más juegos disponibles</p>
        </div>
    </div>
);


function TrucoPageContent() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [view, setView] = useState('dashboard'); // 'dashboard', 'lobby'

    const handleLogout = () => {
        // This should be handled by a proper logout function in AuthContext
        router.push('/login'); 
    };

    if (loading) {
        return <LoadingScreen />;
    }

    if (!user) {
        return <NotLoggedInScreen />;
    }

    const renderContent = () => {
        switch (view) {
            case 'dashboard':
                return <DashboardScreen user={user} onLogout={handleLogout} onEnterLobby={() => setView('lobby')} />;
            case 'lobby':
                return <LobbyScreen user={user} onBack={() => setView('dashboard')} />;
            default:
                return <DashboardScreen user={user} onLogout={handleLogout} onEnterLobby={() => setView('lobby')} />;
        }
    };

    return (
         <div className="max-w-md w-full bg-slate-50/95 text-slate-800 rounded-2xl shadow-2xl backdrop-blur-lg p-6 transition-all duration-500">
            {renderContent()}
        </div>
    );
}


export default function TrucoPage() {
    return (
        <div className="min-h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
            <TrucoPageContent />
        </div>
    );
}
