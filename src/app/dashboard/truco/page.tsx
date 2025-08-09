
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Gamepad, PlusCircle, Users, Bot, CircleUserRound, LogOut, ArrowLeft, Building, Dice5, Zap, DoorOpen, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

// --- Mock User Data ---
const mockUser = {
    id: 'user_12345',
    name: 'Encargado Demo',
    email: 'encargado@demo.com',
    picture: 'https://placehold.co/40x40.png',
    role: 'encargado'
};

// --- Main Page Component ---
export default function TrucoPage() {
    const [view, setView] = useState('loading'); // 'loading', 'login', 'dashboard', 'lobby'
    const [currentUser, setCurrentUser] = useState<any>(null);

    const showDashboard = useCallback((user: any) => {
        setCurrentUser(user);
        const expiryTime = Date.now() + (7 * 24 * 60 * 60 * 1000); // 7 days
        localStorage.setItem('encatruco_user', JSON.stringify(user));
        localStorage.setItem('encatruco_session_expiry', expiryTime.toString());
        setView('dashboard');
    }, []);
    
    const showLogin = () => {
        localStorage.removeItem('encatruco_user');
        localStorage.removeItem('encatruco_session_expiry');
        setCurrentUser(null);
        setView('login');
    };

    useEffect(() => {
        const savedUser = localStorage.getItem('encatruco_user');
        const sessionExpiry = localStorage.getItem('encatruco_session_expiry');

        if (savedUser && sessionExpiry && Date.now() < parseInt(sessionExpiry)) {
            setTimeout(() => showDashboard(JSON.parse(savedUser)), 1000);
        } else {
            setTimeout(showLogin, 1000);
        }
    }, [showDashboard]);

    const handleGoogleLogin = () => {
        showDashboard(mockUser);
    };

    const handleLogout = () => {
        showLogin();
    };

    const renderContent = () => {
        switch (view) {
            case 'loading':
                return <LoadingScreen />;
            case 'login':
                return <LoginScreen onGoogleLogin={handleGoogleLogin} />;
            case 'dashboard':
                return <DashboardScreen user={currentUser} onLogout={handleLogout} onEnterLobby={() => setView('lobby')} />;
            case 'lobby':
                return <LobbyScreen onBack={() => setView('dashboard')} />;
            default:
                return <LoginScreen onGoogleLogin={handleGoogleLogin} />;
        }
    };

    return (
        <div className="min-h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
            <div className="max-w-md w-full bg-slate-50/95 text-slate-800 rounded-2xl shadow-2xl backdrop-blur-lg p-6 transition-all duration-500">
                {renderContent()}
            </div>
        </div>
    );
}


// --- Screen Components ---

const LoadingScreen = () => (
    <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-slate-600">Verificando sesión...</p>
    </div>
);

const LoginScreen = ({ onGoogleLogin }: { onGoogleLogin: () => void }) => (
    <div className="text-center">
        <h1 className="text-4xl font-bold text-purple-700 mb-2">🃏 EncaTruco</h1>
        <p className="text-slate-500 mb-8">Juego de Truco Argentino Online</p>
        <Button onClick={onGoogleLogin} className="w-full bg-[#4285F4] hover:bg-[#357ae8] text-white rounded-full text-base h-12 shadow-lg">
            <svg className="mr-3" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Iniciar sesión con Google
        </Button>
    </div>
);

const DashboardScreen = ({ user, onLogout, onEnterLobby }: { user: any, onLogout: () => void, onEnterLobby: () => void }) => (
    <div>
        <header className="flex justify-between items-center pb-4 mb-6 border-b-2 border-slate-200">
            <div className="flex items-center gap-3">
                <Image src={user.picture} alt="Avatar" width={40} height={40} className="rounded-full border-2 border-purple-600" />
                <span className="font-semibold text-slate-700">{user.name}</span>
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
            <h3 className="text-xl font-bold flex items-center gap-2"><Dice5 /> Otros Juegos</h3>
            <p className="text-sm opacity-90">Próximamente más juegos disponibles</p>
        </div>
    </div>
);


const LobbyScreen = ({ onBack }: { onBack: () => void }) => {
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
            <p className="text-slate-500">Selecciona una opción para jugar</p>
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

