
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Bot, DoorOpen, Plus, Zap, ArrowLeft, Gamepad, LogOut, ChevronLeft } from 'lucide-react';
import Image from 'next/image';

const LoadingScreen = () => (
    <div className="text-center py-8 text-slate-600">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p>Verificando sesión...</p>
    </div>
);

const LoginScreen = ({ onLogin }: { onLogin: (user: any) => void }) => {

    const simulateGoogleLogin = () => {
        const mockUser = {
            id: 'user_' + Date.now(),
            name: 'Encargado Demo',
            email: 'encargado@demo.com',
            picture: 'https://placehold.co/40x40/667eea/white.png?text=E',
            role: 'encargado'
        };
        onLogin(mockUser);
    };

    return (
        <div className="text-center">
            <div className="text-4xl font-bold text-purple-600 mb-2">🃏 EncaTruco</div>
            <p className="text-slate-600 mb-8">Juego de Truco Argentino Online</p>
            <Button onClick={simulateGoogleLogin} className="w-full h-12 rounded-full bg-[#4285F4] hover:bg-[#357AE8] text-white text-base font-medium shadow-lg transition-transform hover:scale-105">
                 <svg className="mr-2" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Iniciar sesión con Google
            </Button>
        </div>
    );
};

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
        
        <div onClick={onEnterLobby} className="group p-5 mb-4 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
            <h3 className="text-xl font-bold flex items-center gap-2"><Gamepad /> EncaTruco</h3>
            <p className="text-sm opacity-90">Juego de Truco Argentino - 2vs2 con equipos</p>
        </div>
        <div className="group p-5 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-white opacity-60 cursor-not-allowed">
            <h3 className="text-xl font-bold flex items-center gap-2"><Gamepad /> Otros Juegos</h3>
            <p className="text-sm opacity-90">Próximamente más juegos disponibles</p>
        </div>
    </div>
);


const LobbyScreen = ({ onBack, onPlay }: { onBack: () => void, onPlay: () => void }) => {
    const lobbyOptions = [
        { title: "Crear Sala", description: "Crea una nueva sala de juego", icon: Plus, action: onPlay },
        { title: "Unirse a Sala", description: "Únete a una sala existente", icon: DoorOpen, action: () => alert('Funcionalidad en desarrollo') },
        { title: "Juego Rápido", description: "Búsqueda automática de partida", icon: Zap, action: onPlay },
        { title: "Demo con Bots", description: "Practica contra la IA", icon: Bot, action: onPlay },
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
};

const TrucoGameScreen = ({ onBackToLobby }: { onBackToLobby: () => void }) => {
    return (
        <div className="bg-[#0b5d26] text-white font-sans h-[calc(100vh-2rem)] w-full max-w-md mx-auto rounded-2xl overflow-hidden flex flex-col">
            <header className="bg-[#146c2e] p-4 border-b-2 border-white flex justify-between items-center shrink-0">
                <Button onClick={onBackToLobby} size="sm" className="bg-slate-500 hover:bg-slate-600 rounded-full">
                    <ChevronLeft className="h-4 w-4 mr-1" /> Lobby
                </Button>
                <div className="text-center">
                    <div className="text-lg font-bold">🃏 EncaTruco</div>
                    <div className="text-sm">Mano 1 - Baza 1</div>
                </div>
                <div className="flex gap-2">
                    <div className="bg-blue-500 px-2 py-1 rounded-lg text-xs">Nosotros: 0</div>
                    <div className="bg-red-500 px-2 py-1 rounded-lg text-xs">Ellos: 0</div>
                </div>
            </header>
            <main className="flex-grow relative p-2">
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-24 bg-black/10 border-2 border-dashed border-white rounded-lg flex items-center justify-center">
                    Mesa
                </div>

                <div className="absolute top-2 left-1/2 -translate-x-1/2 flex flex-col items-center">
                    <div className="font-bold text-red-300">Ana (Ellos)</div>
                     <div className="flex gap-1 mt-1">
                        {[...Array(3)].map((_, i) => <div key={i} className="w-8 h-12 bg-yellow-900 border border-yellow-950 rounded-md"></div>)}
                    </div>
                </div>
                
                <div className="absolute top-1/2 left-2 -translate-y-1/2 flex flex-col items-center">
                    <div className="font-bold text-red-300">Luis (Ellos)</div>
                     <div className="flex gap-1 mt-1">
                        {[...Array(3)].map((_, i) => <div key={i} className="w-8 h-12 bg-yellow-900 border border-yellow-950 rounded-md"></div>)}
                    </div>
                </div>
                
                <div className="absolute top-1/2 right-2 -translate-y-1/2 flex flex-col items-center">
                    <div className="font-bold text-cyan-300">Pedro (Nosotros)</div>
                    <div className="flex gap-1 mt-1">
                        {[...Array(3)].map((_, i) => <div key={i} className="w-8 h-12 bg-yellow-900 border border-yellow-950 rounded-md"></div>)}
                    </div>
                </div>
                
                 <div className="absolute bottom-24 left-1/2 -translate-x-1/2 text-center bg-black/70 px-4 py-2 rounded-full text-sm">
                    Es tu turno - Selecciona una carta
                </div>

                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-center">
                    <div className="font-bold text-cyan-300 mb-2">Tú (Nosotros)</div>
                     <div className="flex gap-2">
                        <div className="w-14 h-20 bg-white border-2 border-slate-800 rounded-md flex flex-col justify-between items-center p-1 text-black font-bold cursor-pointer transition-transform hover:scale-110"><span>7</span><span className="text-red-600">♥</span><span className="rotate-180">7</span></div>
                        <div className="w-14 h-20 bg-white border-2 border-slate-800 rounded-md flex flex-col justify-between items-center p-1 text-black font-bold cursor-pointer transition-transform hover:scale-110"><span>A</span><span>♠</span><span className="rotate-180">A</span></div>
                        <div className="w-14 h-20 bg-white border-2 border-slate-800 rounded-md flex flex-col justify-between items-center p-1 text-black font-bold cursor-pointer transition-transform hover:scale-110"><span>5</span><span className="text-yellow-500">♦</span><span className="rotate-180">5</span></div>
                    </div>
                </div>

                 <div className="absolute top-1/2 -translate-y-1/2 right-2 flex flex-col gap-2">
                    <Button size="sm" className="bg-yellow-500 hover:bg-yellow-600">Envido</Button>
                    <Button size="sm" className="bg-red-500 hover:bg-red-600">Truco</Button>
                    <Button size="sm" className="bg-green-500 hover:bg-green-600">Quiero</Button>
                 </div>
            </main>
        </div>
    );
};


export default function TrucoPage() {
    const [view, setView] = useState('loading'); // loading, login, dashboard, lobby, game
    const [user, setUser] = useState(null);

    useEffect(() => {
        // Check for existing session in localStorage
        const savedUser = localStorage.getItem('encatruco_user');
        const sessionExpiry = localStorage.getItem('encatruco_session_expiry');

        if (savedUser && sessionExpiry && Date.now() < parseInt(sessionExpiry)) {
            setUser(JSON.parse(savedUser));
            setTimeout(() => setView('dashboard'), 1000); // Simulate verification
        } else {
            localStorage.removeItem('encatruco_user');
            localStorage.removeItem('encatruco_session_expiry');
            setTimeout(() => setView('login'), 1000);
        }
    }, []);

    const handleLogin = (loggedInUser: any) => {
        setUser(loggedInUser);
        const expiryTime = Date.now() + (7 * 24 * 60 * 60 * 1000); // 7 days
        localStorage.setItem('encatruco_user', JSON.stringify(loggedInUser));
        localStorage.setItem('encatruco_session_expiry', expiryTime.toString());
        setView('dashboard');
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('encatruco_user');
        localStorage.removeItem('encatruco_session_expiry');
        setView('login');
    };
    
    const renderContent = () => {
        switch (view) {
            case 'loading':
                return <LoadingScreen />;
            case 'login':
                return <LoginScreen onLogin={handleLogin} />;
            case 'dashboard':
                return user ? <DashboardScreen user={user} onLogout={handleLogout} onEnterLobby={() => setView('lobby')} /> : <LoadingScreen/>;
            case 'lobby':
                 return <LobbyScreen onBack={() => setView('dashboard')} onPlay={() => setView('game')} />;
            case 'game':
                return <TrucoGameScreen onBackToLobby={() => setView('lobby')} />;
            default:
                return <LoginScreen onLogin={handleLogin} />;
        }
    }

    return (
        <div className="min-h-full flex items-center justify-center bg-gradient-to-br from-purple-800 via-slate-900 to-purple-800 p-4">
             <div className="w-full max-w-md bg-slate-50/95 text-slate-800 rounded-2xl shadow-2xl backdrop-blur-lg p-6 transition-all duration-500">
                {renderContent()}
            </div>
        </div>
    );
}
