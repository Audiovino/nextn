
"use client"

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { BarChart, CheckCircle, Gamepad, GraduationCap, Medal, Shield, Trophy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// --- Mock Data ---
const allMatches = [
  // Fecha 6 (24/08/2025)
  { id: 'f6_1', fecha: 6, zone: 'Zona A', homeTeam: 'Barracas Central', awayTeam: 'Defensa y Justicia', date: '24/08/2025' },
  { id: 'f6_2', fecha: 6, zone: 'Zona A', homeTeam: 'Belgrano', awayTeam: 'Central Córdoba', date: '24/08/2025' },
  { id: 'f6_3', fecha: 6, zone: 'Zona A', homeTeam: 'Estudiantes', awayTeam: 'Aldosivi', date: '24/08/2025' },
  { id: 'f6_4', fecha: 6, zone: 'Zona A', homeTeam: 'Boca', awayTeam: 'Banfield', date: '24/08/2025' },
  { id: 'f6_5', fecha: 6, zone: 'Zona A', homeTeam: 'Tigre', awayTeam: 'Independiente Rivadavia', date: '24/08/2025' },
  { id: 'f6_6', fecha: 6, zone: 'Zona A', homeTeam: 'Argentinos', awayTeam: 'Racing', date: '24/08/2025' },
  { id: 'f6_7', fecha: 6, zone: 'Zona A', homeTeam: 'Unión', awayTeam: 'Huracán', date: '24/08/2025' },
  { id: 'f6_8', fecha: 6, zone: 'Zona B', homeTeam: 'Deportivo Riestra', awayTeam: 'Sarmiento', date: '24/08/2025' },
  { id: 'f6_9', fecha: 6, zone: 'Zona B', homeTeam: 'Atlético Tucumán', awayTeam: 'Talleres', date: '24/08/2025' },
  { id: 'f6_10', fecha: 6, zone: 'Zona B', homeTeam: 'San Martín (SJ)', awayTeam: 'Gimnasia', date: '24/08/2025' },
  { id: 'f6_11', fecha: 6, zone: 'Zona B', homeTeam: 'Lanús', awayTeam: 'River', date: '24/08/2025' },
  { id: 'f6_12', fecha: 6, zone: 'Zona B', homeTeam: 'Godoy Cruz', awayTeam: 'Vélez', date: '24/08/2025' },
  { id: 'f6_13', fecha: 6, zone: 'Zona B', homeTeam: 'Independiente', awayTeam: 'Platense', date: '24/08/2025' },
  { id: 'f6_14', fecha: 6, zone: 'Zona B', homeTeam: 'San Lorenzo', awayTeam: 'Instituto', date: '24/08/2025' },
  { id: 'f6_15', fecha: 6, zone: 'Interzonal', homeTeam: 'Rosario Central', awayTeam: 'Newell’s', date: '24/08/2025' },
  // Fecha 7 (31/08/2025)
  { id: 'f7_1', fecha: 7, zone: 'Zona A', homeTeam: 'Racing', awayTeam: 'Unión', date: '31/08/2025' },
  { id: 'f7_2', fecha: 7, zone: 'Zona A', homeTeam: 'Independiente Rivadavia', awayTeam: 'Argentinos', date: '31/08/2025' },
  { id: 'f7_3', fecha: 7, zone: 'Zona A', homeTeam: 'Banfield', awayTeam: 'Tigre', date: '31/08/2025' },
  { id: 'f7_4', fecha: 7, zone: 'Zona A', homeTeam: 'Aldosivi', awayTeam: 'Boca', date: '31/08/2025' },
  { id: 'f7_5', fecha: 7, zone: 'Zona A', homeTeam: 'Central Córdoba', awayTeam: 'Estudiantes', date: '31/08/2025' },
  { id: 'f7_6', fecha: 7, zone: 'Zona A', homeTeam: 'Defensa y Justicia', awayTeam: 'Belgrano', date: '31/08/2025' },
  { id: 'f7_7', fecha: 7, zone: 'Zona A', homeTeam: 'Newell’s', awayTeam: 'Barracas Central', date: '31/08/2025' },
  { id: 'f7_8', fecha: 7, zone: 'Zona B', homeTeam: 'Instituto', awayTeam: 'Independiente', date: '31/08/2025' },
  { id: 'f7_9', fecha: 7, zone: 'Zona B', homeTeam: 'Platense', awayTeam: 'Godoy Cruz', date: '31/08/2025' },
  { id: 'f7_10', fecha: 7, zone: 'Zona B', homeTeam: 'Vélez', awayTeam: 'Lanús', date: '31/08/2025' },
  { id: 'f7_11', fecha: 7, zone: 'Zona B', homeTeam: 'River', awayTeam: 'San Martín (SJ)', date: '31/08/2025' },
  { id: 'f7_12', fecha: 7, zone: 'Zona B', homeTeam: 'Gimnasia', awayTeam: 'Atlético Tucumán', date: '31/08/2025' },
  { id: 'f7_13', fecha: 7, zone: 'Zona B', homeTeam: 'Talleres', awayTeam: 'Deportivo Riestra', date: '31/08/2025' },
  { id: 'f7_14', fecha: 7, zone: 'Zona B', homeTeam: 'Sarmiento', awayTeam: 'Rosario Central', date: '31/08/2025' },
  { id: 'f7_15', fecha: 7, zone: 'Interzonal', homeTeam: 'San Lorenzo', awayTeam: 'Huracán', date: '31/08/2025' },
  // Fecha 8 (14/09/2025)
  { id: 'f8_1', fecha: 8, zone: 'Interzonal', homeTeam: 'Independiente', awayTeam: 'Banfield', date: '14/09/2025' },
  { id: 'f8_2', fecha: 8, zone: 'Interzonal', homeTeam: 'Estudiantes', awayTeam: 'River', date: '14/09/2025' },
  { id: 'f8_3', fecha: 8, zone: 'Interzonal', homeTeam: 'Huracán', awayTeam: 'Vélez', date: '14/09/2025' },
  { id: 'f8_4', fecha: 8, zone: 'Interzonal', homeTeam: 'Godoy Cruz', awayTeam: 'Barracas Central', date: '14/09/2025' },
  { id: 'f8_5', fecha: 8, zone: 'Interzonal', homeTeam: 'Lanús', awayTeam: 'Independiente Rivadavia', date: '14/09/2025' },
  { id: 'f8_6', fecha: 8, zone: 'Interzonal', homeTeam: 'Newell’s', awayTeam: 'Atlético Tucumán', date: '14/09/2025' },
  { id: 'f8_7', fecha: 8, zone: 'Interzonal', homeTeam: 'Instituto', awayTeam: 'Argentinos', date: '14/09/2025' },
  { id: 'f8_8', fecha: 8, zone: 'Interzonal', homeTeam: 'Defensa y Justicia', awayTeam: 'Platense', date: '14/09/2025' },
  { id: 'f8_9', fecha: 8, zone: 'Interzonal', homeTeam: 'Gimnasia', awayTeam: 'Unión', date: '14/09/2025' },
  { id: 'f8_10', fecha: 8, zone: 'Interzonal', homeTeam: 'Tigre', awayTeam: 'Talleres', date: '14/09/2025' },
  { id: 'f8_11', fecha: 8, zone: 'Interzonal', homeTeam: 'Deportivo Riestra', awayTeam: 'Central Córdoba', date: '14/09/2025' },
  { id: 'f8_12', fecha: 8, zone: 'Interzonal', homeTeam: 'Racing', awayTeam: 'San Lorenzo', date: '14/09/2025' },
  { id: 'f8_13', fecha: 8, zone: 'Interzonal', homeTeam: 'Belgrano', awayTeam: 'San Martín (SJ)', date: '14/09/2025' },
  { id: 'f8_14', fecha: 8, zone: 'Interzonal', homeTeam: 'Rosario Central', awayTeam: 'Boca', date: '14/09/2025' },
  { id: 'f8_15', fecha: 8, zone: 'Interzonal', homeTeam: 'Sarmiento', awayTeam: 'Aldosivi', date: '14/09/2025' },
].map(m => ({ ...m, homeShort: m.homeTeam.substring(0, 3).toUpperCase(), awayShort: m.awayTeam.substring(0, 3).toUpperCase() }));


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
    { value: "river", label: "River" },
    { value: "boca", label: "Boca" },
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

const teamNameMapping: { [key: string]: string } = {
    'Boca': 'Boca Juniors',
    'River': 'River Plate',
    'Independiente Rivadavia': 'Ind. Rivadavia',
    'Defensa y Justicia': 'Defensa y J...',
    'Central Córdoba': 'Central Cór...'
};

const getTeamDisplayName = (teamName: string) => teamNameMapping[teamName] || teamName;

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
    const isDisabled = false; // Aquí puedes añadir lógica para deshabilitar si el partido ya empezó

    return (
        <div className="bg-slate-200/90 rounded-lg p-3 text-slate-800 border border-slate-300/70 space-y-2">
            <div className="grid grid-cols-3 items-center gap-2 text-center">
                <div className="flex flex-col items-center justify-center">
                    <div className="font-bold text-lg text-blue-700">{match.homeShort}</div>
                    <div className="text-xs text-slate-500 truncate w-20">{getTeamDisplayName(match.homeTeam)}</div>
                </div>
                <div className="text-xl font-bold text-slate-400">VS</div>
                <div className="flex flex-col items-center justify-center">
                    <div className="font-bold text-lg text-red-700">{match.awayShort}</div>
                    <div className="text-xs text-slate-500 truncate w-20">{getTeamDisplayName(match.awayTeam)}</div>
                </div>
            </div>
             <div className="flex items-center justify-center gap-2">
                <Input
                    type="number"
                    className={cn(
                        "w-16 h-10 text-center text-lg font-bold rounded-md bg-white border-slate-300 placeholder-slate-400 focus:ring-2 focus:ring-yellow-500",
                         isSaved && "border-green-500/80"
                    )}
                    placeholder="-"
                    min="0"
                    max="99"
                    value={prediction?.home ?? ''}
                    onChange={(e) => onPredictionChange(match.id, 'home', e.target.value)}
                    disabled={isDisabled}
                />
                <span className="text-slate-500 font-bold">-</span>
                <Input
                    type="number"
                    className={cn(
                        "w-16 h-10 text-center text-lg font-bold rounded-md bg-white border-slate-300 placeholder-slate-400 focus:ring-2 focus:ring-yellow-500",
                        isSaved && "border-green-500/80"
                    )}
                    placeholder="-"
                    min="0"
                    max="99"
                    value={prediction?.away ?? ''}
                    onChange={(e) => onPredictionChange(match.id, 'away', e.target.value)}
                    disabled={isDisabled}
                />
                 <Button onClick={() => onSavePrediction(match.id)} disabled={isDisabled} size="sm" variant="outline" className="h-10 text-xs bg-white border-slate-300 text-slate-600 hover:bg-slate-50 flex-shrink-0 px-3">
                    <CheckCircle className="mr-1 h-4 w-4"/>
                    Guardar
                </Button>
            </div>
            <div className="text-center pt-1">
                <span className="text-xs font-semibold bg-slate-600 text-white px-2 py-1 rounded-full">PROGRAMADO</span>
            </div>
        </div>
    );
};

const groupMatchesByZone = (matches: any[]) => {
    return matches.reduce((acc, match) => {
        const zone = match.zone;
        if (!acc[zone]) {
            acc[zone] = [];
        }
        acc[zone].push(match);
        return acc;
    }, {});
};


// --- Main Component ---
export default function FutbolPage() {
    const [currentSection, setSection] = useState('jugar');
    const [selectedFecha, setSelectedFecha] = useState('6');
    const [predictions, setPredictions] = useState<{ [key: string]: { home: string | number; away: string | number; saved?: boolean } }>({});
    const [podium, setPodium] = useState<{ [key: number]: string }>({});
    const { toast } = useToast();

    // Load data from localStorage on mount
    useEffect(() => {
        try {
            const savedPredictions = localStorage.getItem('futbol_predictions_v2');
            const savedPodium = localStorage.getItem('futbol_podium_v2');
            if (savedPredictions) setPredictions(JSON.parse(savedPredictions));
            if (savedPodium) setPodium(JSON.parse(savedPodium));
        } catch (error) {
            console.error("Failed to parse data from localStorage", error);
            localStorage.removeItem('futbol_predictions_v2');
            localStorage.removeItem('futbol_podium_v2');
        }
    }, []);

    const handlePredictionChange = useCallback((matchId: string, team: 'home' | 'away', value: string) => {
        const numericValue = value === '' ? '' : parseInt(value, 10);
        if (numericValue !== '' && (isNaN(numericValue) || numericValue < 0 || numericValue > 99)) return;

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
        localStorage.setItem('futbol_predictions_v2', JSON.stringify(updatedPredictions));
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
        localStorage.setItem('futbol_podium_v2', JSON.stringify(podium));
        toast({ title: "¡Podio Guardado!", description: "Tu predicción del podio ha sido guardada." });
    };
    
    const userStats = rankingData.find(p => p.isUser);
    
    const fechas = useMemo(() => Array.from(new Set(allMatches.map(m => m.fecha))), []);
    const currentMatches = useMemo(() => allMatches.filter(m => m.fecha.toString() === selectedFecha), [selectedFecha]);
    const groupedMatches = useMemo(() => groupMatchesByZone(currentMatches), [currentMatches]);
    const zones = useMemo(() => Object.keys(groupedMatches), [groupedMatches]);
    
    const selectedFechaData = allMatches.find(m => m.fecha.toString() === selectedFecha);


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
                        <h3 className="text-xl font-bold text-white">Torneo Clausura 2025</h3>
                        <div className="flex items-center justify-center gap-4 mt-2">
                            <Select value={selectedFecha} onValueChange={setSelectedFecha}>
                                <SelectTrigger className="w-full sm:w-[280px] bg-black/20 border-yellow-400/30 text-white mx-auto">
                                    <SelectValue placeholder="Seleccionar fecha" />
                                </SelectTrigger>
                                <SelectContent className="bg-black/80 backdrop-blur-md border-yellow-400/30 text-white">
                                    {fechas.map(fechaNum => (
                                        <SelectItem key={fechaNum} value={fechaNum.toString()} className="focus:bg-yellow-500/20">
                                            Fecha {fechaNum} ({allMatches.find(m => m.fecha === fechaNum)?.date})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    {zones.map(zone => (
                        <div key={zone}>
                            <h4 className="text-lg font-semibold text-yellow-300 mb-2 pl-2 border-l-4 border-yellow-400">{zone}</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {groupedMatches[zone].map((match: any) => (
                                    <MatchCardComponent
                                        key={match.id}
                                        match={match}
                                        prediction={predictions[match.id]}
                                        onPredictionChange={handlePredictionChange}
                                        onSavePrediction={handleSavePrediction}
                                    />
                                ))}
                            </div>
                        </div>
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

    