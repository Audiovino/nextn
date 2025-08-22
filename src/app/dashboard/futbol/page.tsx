
"use client"

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { BarChart, CheckCircle, Gamepad, GraduationCap, Medal, Trophy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// --- Mock Data for Friday, August 22, 2025 ---
const initialMatches = [
    { id: 'match_1', homeTeam: 'Vélez Sarsfield', awayTeam: 'Huracán', homeShort: 'VEL', awayShort: 'HUR', date: '22/08/2025', time: '19:00', stadium: 'Estadio José Amalfitani', status: 'finished', result: { home: 2, away: 1}, liveScore: null },
    { id: 'match_2', homeTeam: 'Boca Juniors', awayTeam: 'Racing Club', homeShort: 'BOC', awayShort: 'RAC', date: '22/08/2025', time: '21:15', stadium: 'Estadio La Bombonera', status: 'live', result: null, liveScore: { home: 1, away: 1} },
    { id: 'match_3', homeTeam: 'Independiente', awayTeam: 'Rosario Central', homeShort: 'IND', awayShort: 'ROS', date: '22/08/2025', time: '21:15', stadium: 'Estadio Libertadores de América', status: 'scheduled', result: null },
    { id: 'match_4', homeTeam: 'River Plate', awayTeam: 'San Lorenzo', homeShort: 'RIV', awayShort: 'SLO', date: '22/08/2025', time: '23:00', stadium: 'Estadio Mâs Monumental', status: 'scheduled', result: null }
];

const rankingData = [
    { position: 1, name: 'María González', points: 1456, exactResults: 31, successRate: 78, lastFive: [12, 5, 12, 5, 0] },
    { position: 2, name: 'Carlos Martínez', points: 1389, exactResults: 29, successRate: 75, lastFive: [5, 12, 0, 5, 12] },
    { position: 3, name: 'Ana Rodríguez', points: 1334, exactResults: 28, successRate: 74, lastFive: [12, 0, 5, 12, 5] },
    { position: 4, name: 'Luis Fernández', points: 1298, exactResults: 26, successRate: 72, lastFive: [5, 5, 12, 0, 5] },
    { position: 5, name: 'Patricia López', points: 1276, exactResults: 25, successRate: 71, lastFive: [0, 12, 5, 5, 12] },
    { position: 6, name: 'Roberto Silva', points: 1265, exactResults: 24, successRate: 70, lastFive: [12, 5, 0, 12, 5] },
    { position: 7, name: 'Juan Pérez (Tú)', points: 1247, exactResults: 23, successRate: 67, lastFive: [5, 0, 12, 5, 0], isUser: true },
    { position: 8, name: 'Sofia Jiménez', points: 1198, exactResults: 22, successRate: 65, lastFive: [0, 5, 5, 12, 5] },
    { position: 9, name: 'Miguel Torres', points: 1156, exactResults: 21, successRate: 63, lastFive: [5, 12, 0, 5, 0] },
    { position: 10, name: 'Carmen Ruiz', points: 1089, exactResults: 19, successRate: 61, lastFive: [12, 0, 5, 0, 5] }
];

const teamOptions = [
    { value: "river", label: "River Plate" },
    { value: "boca", label: "Boca Juniors" },
    { value: "racing", label: "Racing" },
    { value: "estudiantes", label: "Estudiantes" },
    { value: "velez", label: "Vélez" },
    { value: "talleres", label: "Talleres" },
    { value: "san-lorenzo", label: "San Lorenzo" },
    { value: "independiente", label: "Independiente" }
];

const pointsSystem = [
    { points: 12, title: "RESULTADO EXACTO", description: "Marcador completo correcto", color: "from-green-500 to-emerald-500" },
    { points: 5, title: "GANADOR", description: "Resultado correcto sin marcador exacto", color: "from-yellow-400 to-amber-500" },
    { points: 2, title: "GOLES PARCIAL", description: "Goles correctos de un equipo", color: "from-orange-400 to-red-500" },
    { points: 5, title: "PENALES", description: "Ganador por penales correcto", color: "from-rose-400 to-fuchsia-500" }
];

// --- Sub-components ---
const SectionButton = ({ sectionId, currentSection, setSection, icon: Icon, children }: { sectionId: string, currentSection: string, setSection: (section: string) => void, icon: React.ElementType, children: React.ReactNode }) => (
    <Button
        variant="ghost"
        onClick={() => setSection(sectionId)}
        className={cn(
            "flex-1 text-white hover:bg-yellow-400/20 hover:text-yellow-200",
            currentSection === sectionId ? "bg-yellow-500/30 border-yellow-400/60 text-white" : "bg-black/20"
        )}
    >
        <Icon className="mr-2 h-4 w-4" />
        {children}
    </Button>
);

const MatchCardComponent = ({ match, prediction, onPredictionChange, onSavePrediction }: { match: any, prediction: any, onPredictionChange: (matchId: string, team: 'home' | 'away', value: string) => void, onSavePrediction: (matchId: string) => void }) => {
    const isSaved = !!prediction?.saved;
    const isLive = match.status === 'live';
    const isFinished = match.status === 'finished';
    const isDisabled = isLive || isFinished;

    return (
        <div className="bg-black/30 backdrop-blur-md rounded-2xl p-4 border border-yellow-400/30 space-y-4">
            <div className="flex items-center justify-between">
                <div className="text-center flex-1">
                    <div className="font-bold text-blue-400 text-lg">{match.homeShort}</div>
                    <div className="text-xs text-slate-300 truncate">{match.homeTeam}</div>
                </div>
                <div className="text-xl font-bold text-slate-400 mx-4">VS</div>
                <div className="text-center flex-1">
                    <div className="font-bold text-red-400 text-lg">{match.awayShort}</div>
                    <div className="text-xs text-slate-300 truncate">{match.awayTeam}</div>
                </div>
            </div>
            <div className="flex items-center justify-center space-x-2">
                <Input
                    type="number"
                    className={cn(
                        "w-16 h-12 text-center text-lg font-bold rounded-xl bg-black/20 border-yellow-400/30 text-white placeholder-slate-400 focus:ring-1 focus:ring-yellow-400",
                        isSaved && "border-green-500/50 text-green-400"
                    )}
                    placeholder="0"
                    min="0"
                    max="9"
                    value={prediction?.home ?? ''}
                    onChange={(e) => onPredictionChange(match.id, 'home', e.target.value)}
                    disabled={isDisabled}
                />
                <span className="text-slate-400 font-bold text-xl">-</span>
                <Input
                    type="number"
                    className={cn(
                        "w-16 h-12 text-center text-lg font-bold rounded-xl bg-black/20 border-yellow-400/30 text-white placeholder-slate-400 focus:ring-1 focus:ring-yellow-400",
                        isSaved && "border-green-500/50 text-green-400"
                    )}
                    placeholder="0"
                    min="0"
                    max="9"
                    value={prediction?.away ?? ''}
                    onChange={(e) => onPredictionChange(match.id, 'away', e.target.value)}
                    disabled={isDisabled}
                />
                <Button onClick={() => onSavePrediction(match.id)} disabled={isDisabled} variant="ghost" className="bg-yellow-600/30 hover:bg-yellow-600/40 text-white">
                    <CheckCircle className="mr-2 h-4 w-4"/>
                    {isSaved ? 'Actualizar' : 'Guardar'}
                </Button>
            </div>
            <div className="flex items-center justify-between text-xs">
                <div className="text-slate-400 truncate">
                    {match.date} {match.time} - {match.stadium}
                </div>
                <div className={cn(
                    "text-white px-2 py-1 rounded-full font-bold text-[10px]",
                    { 'bg-red-600 animate-pulse': isLive, 'bg-green-600': isFinished, 'bg-slate-600': match.status === 'scheduled'}
                )}>
                    {isLive ? `EN VIVO ${match.liveScore.home}-${match.liveScore.away}` : isFinished ? `FINALIZADO ${match.result.home}-${match.result.away}` : "PROGRAMADO"}
                </div>
            </div>
        </div>
    );
};

// --- Main Component ---
export default function FutbolPage() {
    const [currentSection, setSection] = useState('jugar');
    const [predictions, setPredictions] = useState<{ [key: string]: { home: string | number; away: string | number; saved?: boolean } }>({});
    const [podium, setPodium] = useState<{ [key: number]: string }>({});
    const { toast } = useToast();

    // Load data from localStorage on mount
    useEffect(() => {
        try {
            const savedPredictions = localStorage.getItem('futbol_predictions');
            const savedPodium = localStorage.getItem('futbol_podium');
            if (savedPredictions) setPredictions(JSON.parse(savedPredictions));
            if (savedPodium) setPodium(JSON.parse(savedPodium));
        } catch (error) {
            console.error("Failed to parse data from localStorage", error);
            localStorage.removeItem('futbol_predictions');
            localStorage.removeItem('futbol_podium');
        }
    }, []);

    const handlePredictionChange = useCallback((matchId: string, team: 'home' | 'away', value: string) => {
        const numericValue = value === '' ? '' : parseInt(value, 10);
        if (numericValue !== '' && (isNaN(numericValue) || numericValue < 0 || numericValue > 9)) return;

        setPredictions(prev => ({
            ...prev,
            [matchId]: {
                ...(prev[matchId] || { home: '', away: '' }),
                [team]: numericValue,
                saved: false // Mark as unsaved when changed
            }
        }));
    }, []);

    const handleSavePrediction = useCallback((matchId: string) => {
        const prediction = predictions[matchId];
        if (prediction?.home === '' || prediction?.away === '' || prediction?.home === undefined || prediction?.away === undefined) {
            toast({ variant: "destructive", title: "Error", description: "Debes ingresar ambos resultados." });
            return;
        }

        const updatedPredictions = {
            ...predictions,
            [matchId]: { ...prediction, saved: true }
        };

        setPredictions(updatedPredictions);
        localStorage.setItem('futbol_predictions', JSON.stringify(updatedPredictions));
        toast({ title: "¡Guardado!", description: `Tu pronóstico para el partido fue guardado.` });
    }, [predictions, toast]);


    const handlePodiumChange = (position: number, team: string) => {
        setPodium(prev => ({...prev, [position]: team}));
    }

    const handleSavePodium = () => {
        const selectedTeams = Object.values(podium);
        if (selectedTeams.length < 4) {
            toast({ variant: "destructive", title: "Error", description: "Debes completar las 4 posiciones del podio." });
            return;
        }
        if (new Set(selectedTeams).size !== selectedTeams.length) {
            toast({ variant: "destructive", title: "Error", description: "No puedes seleccionar el mismo equipo dos veces." });
            return;
        }
        localStorage.setItem('futbol_podium', JSON.stringify(podium));
        toast({ title: "¡Podio Guardado!", description: "Tu predicción del podio ha sido guardada." });
    };
    
    const userStats = rankingData.find(p => p.isUser);

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 p-4 md:p-6 space-y-6">
            <div className="bg-black/30 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-yellow-400/30">
                <CardHeader className="p-0 mb-4">
                    <CardTitle className="text-white text-2xl">EncaFutbol 2025</CardTitle>
                    <CardDescription className="text-yellow-300">El juego de pronósticos de la Liga Profesional Argentina.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="flex flex-col sm:flex-row gap-2">
                        <SectionButton sectionId="tutorial" currentSection={currentSection} setSection={setSection} icon={GraduationCap}>Tutorial</SectionButton>
                        <SectionButton sectionId="jugar" currentSection={currentSection} setSection={setSection} icon={Gamepad}>Jugar</SectionButton>
                        <SectionButton sectionId="ranking" currentSection={currentSection} setSection={setSection} icon={Trophy}>Ranking</SectionButton>
                        <SectionButton sectionId="podio" currentSection={currentSection} setSection={setSection} icon={Medal}>Podio</SectionButton>
                        <SectionButton sectionId="estadisticas" currentSection={currentSection} setSection={setSection} icon={BarChart}>Mis Stats</SectionButton>
                    </div>
                </CardContent>
            </div>

            {currentSection === 'tutorial' && (
                <div className="bg-black/30 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-yellow-400/30">
                    <CardHeader className="p-0 mb-4">
                        <CardTitle className="text-white">Sistema de Puntuación</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {pointsSystem.map(p => (
                            <div key={p.title} className={cn('p-4 rounded-lg text-white shadow-lg bg-gradient-to-br', p.color)}>
                                <div className="text-3xl font-bold">{p.points}</div>
                                <div className="font-semibold">{p.title}</div>
                                <div className="text-xs opacity-90">{p.description}</div>
                            </div>
                        ))}
                    </CardContent>
                </div>
            )}

            {currentSection === 'jugar' && (
                <div className="space-y-4">
                    <div className="text-center p-4 rounded-lg bg-black/30 border border-yellow-400/30">
                        <h3 className="text-xl font-bold text-white">Fecha 7 - Torneo Clausura 2025</h3>
                        <p className="text-sm text-yellow-300">Viernes 22 de Agosto 2025</p>
                    </div>
                    {initialMatches.map(match => (
                        <MatchCardComponent
                            key={match.id}
                            match={match}
                            prediction={predictions[match.id]}
                            onPredictionChange={handlePredictionChange}
                            onSavePrediction={handleSavePrediction}
                        />
                    ))}
                </div>
            )}
            
            {currentSection === 'ranking' && (
                <div className="bg-black/30 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-yellow-400/30">
                    <CardHeader className="p-0 mb-4">
                        <CardTitle className="text-white">Ranking General</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-white">
                                <thead className="border-b border-yellow-400/30">
                                    <tr className="text-left text-yellow-300">
                                        <th className="p-2">#</th>
                                        <th className="p-2">Jugador</th>
                                        <th className="p-2 text-center">Puntos</th>
                                        <th className="p-2 text-center hidden sm:table-cell">Exactos</th>
                                        <th className="p-2 text-center hidden sm:table-cell">% Acierto</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rankingData.map(player => (
                                        <tr key={player.position} className={cn("border-b border-yellow-400/20", player.isUser && "bg-yellow-500/10")}>
                                            <td className="p-2 font-bold">{player.position}°</td>
                                            <td className="p-2">{player.name}</td>
                                            <td className="p-2 text-center font-semibold">{player.points.toLocaleString()}</td>
                                            <td className="p-2 text-center hidden sm:table-cell text-slate-300">{player.exactResults}</td>
                                            <td className="p-2 text-center hidden sm:table-cell text-slate-300">{player.successRate}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </div>
            )}

            {currentSection === 'podio' && (
                <div className="bg-black/30 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-yellow-400/30">
                    <CardHeader className="p-0 mb-4">
                        <CardTitle className="text-white">Predicción del Podio Final</CardTitle>
                        <CardDescription className="text-yellow-300">Predice cómo terminará la Liga Profesional 2025. Puedes cambiar tu predicción hasta la fecha 20 del torneo.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 space-y-4">
                        {([1, 2, 3, 4] as const).map(pos => (
                            <div key={pos} className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-black/20 border border-yellow-400/30 flex items-center justify-center font-bold text-white">{pos}°</div>
                                <Select onValueChange={(val) => handlePodiumChange(pos, val)} value={podium[pos] || ''}>
                                    <SelectTrigger className="bg-black/20 border-yellow-400/30 text-white">
                                        <SelectValue placeholder={`Selecciona el ${pos}° puesto`} />
                                    </SelectTrigger>
                                    <SelectContent className="bg-black/80 backdrop-blur-md border-yellow-400/30 text-white">
                                        {teamOptions.map(opt => (
                                            <SelectItem key={opt.value} value={opt.value} className="focus:bg-yellow-500/20">{opt.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        ))}
                        <Button className="w-full bg-yellow-600 hover:bg-yellow-700 text-black font-bold" onClick={handleSavePodium}>Guardar Predicción del Podio</Button>
                    </CardContent>
                </div>
            )}
            
            {currentSection === 'estadisticas' && userStats && (
                 <div className="bg-black/30 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-yellow-400/30">
                     <CardHeader className="p-0 mb-4">
                        <CardTitle className="text-white">Mis Estadísticas</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="p-4 bg-black/20 border border-yellow-400/20 rounded-lg text-center">
                            <div className="text-3xl font-bold text-yellow-300">{userStats.points.toLocaleString()}</div>
                            <div className="text-sm text-slate-300">Puntos Totales</div>
                        </div>
                         <div className="p-4 bg-black/20 border border-yellow-400/20 rounded-lg text-center">
                            <div className="text-3xl font-bold text-yellow-300">{userStats.exactResults}</div>
                            <div className="text-sm text-slate-300">Resultados Exactos</div>
                        </div>
                         <div className="p-4 bg-black/20 border border-yellow-400/20 rounded-lg text-center">
                            <div className="text-3xl font-bold text-yellow-300">{userStats.position}°</div>
                            <div className="text-sm text-slate-300">Posición Actual</div>
                        </div>
                         <div className="p-4 bg-black/20 border border-yellow-400/20 rounded-lg text-center">
                            <div className="text-3xl font-bold text-yellow-300">{userStats.successRate}%</div>
                            <div className="text-sm text-slate-300">% de Aciertos</div>
                        </div>
                    </CardContent>
                 </div>
            )}
        </div>
    );
}

    