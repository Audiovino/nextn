
"use client";

import React, { useReducer, useEffect, useMemo, useCallback, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Computer, Loader2, LogIn, Plus, Swords, User, Users } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

// --- Tipos de Datos y Constantes ---
type Suit = 'oros' | 'copas' | 'espadas' | 'bastos';
const SUITS: Suit[] = ['oros', 'copas', 'espadas', 'bastos'];
const VALUES = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];

type CardType = {
  id: string;
  value: number;
  suit: Suit;
  strength: number;
};

type Player = {
  id: string;
  name: string;
  isHuman: boolean;
  team: 0 | 1;
  position: 'bottom' | 'left' | 'top' | 'right';
  cards: CardType[];
};

type Teams = {
  0: { name: 'Nosotros', score: number };
  1: { name: 'Ellos', score: number }
};

type Canto = {
  type: 'truco' | 'retruco' | 'vale-cuatro' | 'envido' | 'real-envido' | 'falta-envido';
  cantadoPor: string;
  respondedor: string;
  puntos: number;
  aceptado: boolean;
} | null;

type GameState = {
  players: Player[];
  teams: Teams;
  dealerIndex: number;
  manoIndex: number;
  currentTurnIndex: number;
  round: number;
  cardsOnTable: { [round: number]: { [playerId: string]: CardType } };
  roundWinners: Array<{ team: 0 | 1 | 'tie', playerIndex: number | null }>;
  handWinner: 0 | 1 | null;
  activeCanto: Canto;
  gameMessage: string;
  gameState: 'waiting_for_play' | 'waiting_for_response' | 'round_end' | 'hand_end' | 'game_over';
  isEnvidoAllowed: boolean;
};

type Action =
  | { type: 'DEAL_NEW_HAND' }
  | { type: 'PLAY_CARD'; playerIndex: number; card: CardType }
  | { type: 'EVALUATE_ROUND' }
  | { type: 'CANTA'; cantoType: NonNullable<Canto>['type']; playerIndex: number }
  | { type: 'RESPONSE_CANTO'; response: 'quiero' | 'no-quiero' }
  | { type: 'SET_GAME_MESSAGE'; message: string };

const cardStrengths: { [key: string]: number } = {
  '1-espadas': 14, '1-bastos': 13, '7-espadas': 12, '7-oros': 11,
  '3-espadas': 10, '3-bastos': 10, '3-oros': 10, '3-copas': 10,
  '2-espadas': 9, '2-bastos': 9, '2-oros': 9, '2-copas': 9,
  '1-oros': 8, '1-copas': 8,
  '12-espadas': 7, '12-bastos': 7, '12-oros': 7, '12-copas': 7,
  '11-espadas': 6, '11-bastos': 6, '11-oros': 6, '11-copas': 6,
  '10-espadas': 5, '10-bastos': 5, '10-oros': 5, '10-copas': 5,
  '7-bastos': 4, '7-copas': 4,
  '6-espadas': 3, '6-bastos': 3, '6-oros': 3, '6-copas': 3,
  '5-espadas': 2, '5-bastos': 2, '5-oros': 2, '5-copas': 2,
  '4-espadas': 1, '4-bastos': 1, '4-oros': 1, '4-copas': 1,
};

const createDeck = (): CardType[] => {
    return SUITS.flatMap(suit =>
        VALUES.map(value => {
            const id = `${value}-${suit}`;
            return { id, value, suit, strength: cardStrengths[id] || 0 };
        })
    );
};


// --- Reducer (Lógica del Juego) ---
const gameReducer = (state: GameState, action: Action): GameState => {
  switch (action.type) {
    case 'DEAL_NEW_HAND': {
      const deck = createDeck().sort(() => Math.random() - 0.5);
      const newPlayers = state.players.map(p => ({ ...p, cards: deck.splice(0, 3) }));
      const newDealerIndex = (state.dealerIndex + 1) % 4;
      const newManoIndex = (newDealerIndex + 1) % 4;
      return {
        ...state,
        players: newPlayers,
        dealerIndex: newDealerIndex,
        manoIndex: newManoIndex,
        currentTurnIndex: newManoIndex,
        round: 1,
        cardsOnTable: { 1: {}, 2: {}, 3: {} },
        roundWinners: [],
        handWinner: null,
        activeCanto: null,
        gameState: 'waiting_for_play',
        isEnvidoAllowed: true,
        gameMessage: `Nueva mano. Reparte ${state.players[newDealerIndex].name}. Juega ${state.players[newManoIndex].name}.`,
      };
    }

    case 'PLAY_CARD': {
        const { playerIndex, card } = action;
        if (playerIndex !== state.currentTurnIndex) return state;

        const newPlayers = [...state.players];
        newPlayers[playerIndex].cards = newPlayers[playerIndex].cards.filter(c => c.id !== card.id);

        const newCardsOnTable = { ...state.cardsOnTable };
        newCardsOnTable[state.round][newPlayers[playerIndex].id] = card;

        const playedCardsThisRound = Object.keys(newCardsOnTable[state.round]).length;
        const isRoundComplete = playedCardsThisRound === state.players.length;

        return {
            ...state,
            players: newPlayers,
            cardsOnTable: newCardsOnTable,
            currentTurnIndex: isRoundComplete ? state.currentTurnIndex : (state.currentTurnIndex + 1) % 4,
            gameState: isRoundComplete ? 'round_end' : 'waiting_for_play',
            isEnvidoAllowed: false,
            gameMessage: `${newPlayers[playerIndex].name} jugó ${card.value} de ${card.suit}.`,
        };
    }
    
    case 'EVALUATE_ROUND': {
        if (state.gameState !== 'round_end') return state;
        const currentRoundCards = state.cardsOnTable[state.round];
        if (!currentRoundCards || Object.keys(currentRoundCards).length < state.players.length) return state;

        let highestPlay = { card: { strength: -1 }, playerIndex: -1 };
        let isTie = false;

        Object.entries(currentRoundCards).forEach(([playerId, card]) => {
            const playerIndex = state.players.findIndex(p => p.id === playerId);
            if (card.strength > highestPlay.card.strength) {
                highestPlay = { card, playerIndex };
                isTie = false;
            } else if (card.strength === highestPlay.card.strength) {
                isTie = true;
            }
        });

        const roundWinnerTeam = isTie ? 'tie' : state.players[highestPlay.playerIndex].team;
        const newRoundWinners = [...state.roundWinners, { team: roundWinnerTeam, playerIndex: isTie ? null : highestPlay.playerIndex }];

        const winsTeam0 = newRoundWinners.filter(w => w.team === 0).length;
        const winsTeam1 = newRoundWinners.filter(w => w.team === 1).length;
        
        let handWinner: 0 | 1 | null = null;
        if (winsTeam0 >= 2 || (winsTeam0 === 1 && newRoundWinners.some(w => w.team === 'tie'))) handWinner = 0;
        else if (winsTeam1 >= 2 || (winsTeam1 === 1 && newRoundWinners.some(w => w.team === 'tie'))) handWinner = 1;
        else if (newRoundWinners.length === 3) {
            if (winsTeam0 > winsTeam1) handWinner = 0;
            else if (winsTeam1 > winsTeam0) handWinner = 1;
            else handWinner = state.players[state.manoIndex].team;
        }

        if (handWinner !== null) {
            const points = state.activeCanto ? state.activeCanto.puntos : 1;
            const newTeams = { ...state.teams };
            newTeams[handWinner].score += points;
            
             if (newTeams[handWinner].score >= 15) {
                return {
                    ...state,
                    teams: newTeams,
                    handWinner,
                    roundWinners: newRoundWinners,
                    gameState: 'game_over',
                    gameMessage: `¡Juego para ${newTeams[handWinner].name}! Ganaron la partida.`
                };
            }
            
            return {
                ...state,
                teams: newTeams,
                handWinner,
                roundWinners: newRoundWinners,
                gameState: 'hand_end',
                gameMessage: `Mano para ${newTeams[handWinner].name}! Ganan ${points} punto(s).`
            };
        }

        const nextTurnPlayerIndex = isTie ? state.manoIndex : highestPlay.playerIndex;
        return {
            ...state,
            roundWinners: newRoundWinners,
            round: state.round + 1,
            currentTurnIndex: nextTurnPlayerIndex,
            gameState: 'waiting_for_play',
            gameMessage: isTie ? `Ronda Parda. Habla ${state.players[nextTurnPlayerIndex].name}.` : `Gana la ronda ${state.players[highestPlay.playerIndex].name}.`,
        };
    }
    
    case 'CANTA': {
        if (state.activeCanto) return state;
        const { cantoType, playerIndex } = action;
        const player = state.players[playerIndex];
        let responderIndex = (playerIndex + 1) % 4;
        while (state.players[responderIndex].team === player.team) {
            responderIndex = (responderIndex + 1) % 4;
        }

        const puntosMap: { [key: string]: number } = { truco: 2, retruco: 3, 'vale-cuatro': 4, envido: 2, 'real-envido': 3, 'falta-envido': 5 };

        return {
            ...state,
            gameState: 'waiting_for_response',
            activeCanto: { type: cantoType, cantadoPor: player.id, respondedor: state.players[responderIndex].id, puntos: puntosMap[cantoType], aceptado: false },
            gameMessage: `${player.name} cantó ${cantoType.replace('-', ' ').toUpperCase()}. Responde ${state.players[responderIndex].name}.`
        };
    }

    case 'RESPONSE_CANTO': {
        const { response } = action;
        if (!state.activeCanto) return state;
        const cantoOwnerIndex = state.players.findIndex(p => p.id === state.activeCanto!.cantadoPor);
        const winnerTeam = state.players[cantoOwnerIndex].team;

        if (response === 'no-quiero') {
            const newTeams = { ...state.teams };
            const points = state.activeCanto.type.includes('envido') ? 1 : (state.activeCanto.puntos - 1 || 1);
            newTeams[winnerTeam].score += points;
            return {
                ...state,
                teams: newTeams,
                activeCanto: null,
                gameState: state.activeCanto.type.includes('envido') ? 'waiting_for_play' : 'hand_end',
                gameMessage: `No se quiso. ${points} punto(s) para ${state.teams[winnerTeam].name}`
            };
        }

        if (response === 'quiero') {
            if (state.activeCanto.type.includes('envido')) {
                // Aqui iria la logica de comparar los tantos
                return { ...state, activeCanto: null, gameState: 'waiting_for_play', gameMessage: `¡Envido querido! Se juegan los puntos.` };
            }
            return {
                ...state,
                gameState: 'waiting_for_play',
                activeCanto: { ...state.activeCanto, aceptado: true },
                gameMessage: `¡Quiero! El ${state.activeCanto.type} vale ${state.activeCanto.puntos} puntos.`
            };
        }
        return state;
    }


    default:
      return state;
  }
};


// --- Componentes de UI ---
const getCardImageUrl = (card: CardType) => {
    // CORRECCIÓN: Apunta a los archivos .png en lugar de .svg y corrige el nombre del archivo
    const baseUrl = "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o";
    const cardPath = `cartas%2F${card.suit}%2F${card.suit}_${card.value}.png`;
    return `${baseUrl}%2F${cardPath}?alt=media&token=ca339965-9839-4456-912f-4a378e974252`;
};

const CardDisplay = ({ card, onPlay, isPlayable }: { card?: CardType; onPlay?: (card: CardType) => void; isPlayable?: boolean; }) => {
    const content = card ? (
      <Image
        src={getCardImageUrl(card)}
        alt={`${card.value} de ${card.suit}`}
        fill
        sizes="(max-width: 768px) 80px, 96px"
        style={{ objectFit: 'contain' }}
      />
    ) : null;
  
    return (
      <div
        onClick={() => card && onPlay && onPlay(card)}
        className={cn(
          'relative w-20 h-28 md:w-24 md:h-32 bg-white/10 rounded-lg border-2 border-white/20 shadow-lg p-1', // Añadido padding
          onPlay && isPlayable && 'cursor-pointer hover:-translate-y-2 hover:border-yellow-400 transition-transform duration-200'
        )}
      >
        {content}
      </div>
    );
};

const CardPlaceholder = () => (
    <div className='w-20 h-28 md:w-24 md:h-32 bg-black/20 rounded-lg border-2 border-white/10'></div>
);


const PlayerDisplay = ({ player, state, onCardPlay, position }: { player: Player; state: GameState; onCardPlay?: (card: CardType) => void; position: 'top' | 'bottom' | 'left' | 'right' }) => {
    const isMyTurn = state.currentTurnIndex === state.players.findIndex(p => p.id === player.id);
    const isHuman = player.position === 'bottom';
    
    return (
        <div className={cn("absolute flex flex-col items-center gap-1 transition-transform", 
            position === 'bottom' && "bottom-4",
            position === 'top' && "top-4",
            position === 'left' && "left-4 top-1/2 -translate-y-1/2",
            position === 'right' && "right-4 top-1/2 -translate-y-1/2"
        )}>
            <div className={cn("flex gap-1", position === 'left' || position === 'right' ? 'flex-col' : 'flex-row')}>
                {Array.from({length: 3}).map((_, i) => 
                    player.cards[i] ? (
                        <CardDisplay 
                            key={player.cards[i].id} 
                            card={player.cards[i]} 
                            onPlay={onCardPlay}
                            isPlayable={isMyTurn && isHuman && state.gameState === 'waiting_for_play'}
                        />
                    ) : <CardPlaceholder key={i} />
                )}
            </div>
            <div className={cn("mt-1 px-3 py-0.5 rounded-full text-sm font-semibold", isMyTurn ? "bg-yellow-400 text-black" : "bg-black/50 text-white")}>
                {player.name}
            </div>
        </div>
    );
};

const TableCenter = ({ state }: { state: GameState }) => {
    const getPlayedCard = (position: Player['position']) => {
        const player = state.players.find(p => p.position === position);
        if (!player) return undefined;
        return state.cardsOnTable[state.round]?.[player.id];
    }

    return (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[60%] h-[75%] bg-green-900/60 rounded-[50%] border-4 border-yellow-900/50 flex items-center justify-center shadow-2xl">
                 <div className="w-full h-full relative">
                    <div className="absolute top-4 left-1/2 -translate-x-1/2">
                        {getPlayedCard('top') ? <CardDisplay card={getPlayedCard('top')} /> : <CardPlaceholder />}
                    </div>
                     <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                        {getPlayedCard('bottom') ? <CardDisplay card={getPlayedCard('bottom')} /> : <CardPlaceholder />}
                    </div>
                     <div className="absolute left-4 top-1/2 -translate-y-1/2">
                        {getPlayedCard('left') ? <CardDisplay card={getPlayedCard('left')} /> : <CardPlaceholder />}
                    </div>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        {getPlayedCard('right') ? <CardDisplay card={getPlayedCard('right')} /> : <CardPlaceholder />}
                    </div>
                 </div>
            </div>
        </div>
    )
}

const GameTable = ({ state, dispatch, onExit }: { state: GameState, dispatch: React.Dispatch<Action>, onExit: () => void }) => {
    useEffect(() => {
        if (state.gameState === 'hand_end') {
            const timeoutId = setTimeout(() => dispatch({ type: 'DEAL_NEW_HAND' }), 3000);
            return () => clearTimeout(timeoutId);
        }
    }, [state.gameState, dispatch]);

    useEffect(() => {
        if (state.gameState === 'round_end') {
            const timeoutId = setTimeout(() => dispatch({ type: 'EVALUATE_ROUND' }), 2000);
            return () => clearTimeout(timeoutId);
        }

        const currentPlayer = state.players[state.currentTurnIndex];
        if (state.gameState === 'waiting_for_play' && !currentPlayer?.isHuman) {
            const timeoutId = setTimeout(() => {
                const cardToPlay = currentPlayer.cards[0];
                if(cardToPlay) {
                    dispatch({ type: 'PLAY_CARD', playerIndex: state.currentTurnIndex, card: cardToPlay });
                }
            }, 1500);
            return () => clearTimeout(timeoutId);
        }
        if(state.gameState === 'waiting_for_response' && !state.players.find(p => p.id === state.activeCanto?.respondedor)?.isHuman) {
            const timeoutId = setTimeout(() => {
                dispatch({type: 'RESPONSE_CANTO', response: 'quiero'})
            }, 1200);
            return () => clearTimeout(timeoutId);
        }
    }, [state.gameState, state.currentTurnIndex, state.players, state.activeCanto, dispatch]);

    const handlePlayCard = (card: CardType) => {
        const playerIndex = state.players.findIndex(p => p.isHuman);
        if(state.currentTurnIndex === playerIndex && state.gameState === 'waiting_for_play') {
            dispatch({type: 'PLAY_CARD', playerIndex, card});
        }
    }

    const humanPlayerIndex = state.players.findIndex(p => p.isHuman);
    const isMyTurn = state.currentTurnIndex === humanPlayerIndex;
  
  return (
    <div className="w-full h-full bg-[#0f3d23] text-white font-sans flex flex-col p-1 md:p-2 gap-2 overflow-hidden">
        {/* Header */}
        <div className="bg-black/20 p-2 rounded-lg flex flex-col md:flex-row justify-between items-center text-xs md:text-sm gap-2">
            <div className="font-bold text-lg flex items-center gap-4">
               <div><span className="text-blue-300">Nosotros: </span>{state.teams[0].score}</div>
               <div><span className="text-red-300">Ellos: </span>{state.teams[1].score}</div>
            </div>
             <div className="bg-yellow-500/90 text-black font-bold p-2 rounded text-center order-first w-full md:order-none md:w-auto text-shadow shadow-lg truncate">
                {state.gameMessage}
             </div>
            <Button size="sm" variant="destructive" onClick={onExit}>Salir</Button>
        </div>

        {/* Game Table */}
        <div className="flex-grow bg-green-800/80 rounded-lg relative border-4 border-yellow-900/70 p-1 md:p-4">
            <PlayerDisplay player={state.players.find(p => p.position === 'top')!} state={state} position="top" />
            <PlayerDisplay player={state.players.find(p => p.position === 'left')!} state={state} position="left" />
            <PlayerDisplay player={state.players.find(p => p.position === 'right')!} state={state} position="right" />
            
            <TableCenter state={state} />

            <PlayerDisplay 
                player={state.players.find(p => p.position === 'bottom')!} 
                state={state} 
                position="bottom" 
                onCardPlay={handlePlayCard} 
            />
        </div>

        {/* Action Area */}
        <div className="bg-black/20 p-2 rounded-md flex justify-center items-center gap-2 flex-wrap sticky bottom-0">
            {state.gameState === 'waiting_for_play' && isMyTurn && (
                <>
                    <Button size="sm" disabled={!!state.activeCanto?.type.startsWith('truco')} onClick={() => dispatch({ type: 'CANTA', cantoType: 'truco', playerIndex: humanPlayerIndex })}>Truco</Button>
                    <Button size="sm" variant="secondary" disabled={!state.isEnvidoAllowed} onClick={() => dispatch({ type: 'CANTA', cantoType: 'envido', playerIndex: humanPlayerIndex })}>Envido</Button>
                </>
            )}
             {state.gameState === 'waiting_for_response' && state.players.find(p => p.id === state.activeCanto?.respondedor)?.isHuman && (
                 <>
                    <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => dispatch({ type: 'RESPONSE_CANTO', response: 'quiero' })}>Quiero</Button>
                    <Button size="sm" variant="destructive" onClick={() => dispatch({ type: 'RESPONSE_CANTO', response: 'no-quiero' })}>No Quiero</Button>
                 </>
             )}
        </div>
        
        <Dialog open={state.gameState === 'game_over'}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Fin de la Partida</DialogTitle>
                    <DialogDescription>
                        {state.gameMessage}
                    </DialogDescription>
                </DialogHeader>
                 <DialogFooter>
                    <Button onClick={() => dispatch({type: 'DEAL_NEW_HAND'})}>Jugar de Nuevo</Button>
                 </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}

// --- Componente Principal ---
export default function TrucoApp() {
  const { user, loading, authChecked } = useAuth();
  const router = useRouter();
  const [appState, setAppState] = useState<'lobby' | 'playing'>('lobby');

  const initialPlayers: Player[] = useMemo(() => {
    const humanPlayer = { id: user?.uid || 'player1', name: 'Tú', isHuman: true, team: 0, position: 'bottom' as const, cards: [] };
    const bot1 = { id: 'bot1', name: 'Carlos', isHuman: false, team: 1, position: 'left' as const, cards: [] };
    const bot2 = { id: 'bot2', name: 'Ana', isHuman: false, team: 0, position: 'top' as const, cards: [] };
    const bot3 = { id: 'bot3', name: 'María', isHuman: false, team: 1, position: 'right' as const, cards: [] };

    // This ensures the order is always the same for rendering
    return [humanPlayer, bot1, bot2, bot3].sort((a,b) => {
        const posOrder = {bottom: 0, left: 1, top: 2, right: 3};
        return posOrder[a.position] - posOrder[b.position];
    })
  }, [user]);
  
  const initialState: GameState = useMemo(() => ({
    players: initialPlayers,
    teams: { 0: { name: 'Nosotros', score: 0 }, 1: { name: 'Ellos', score: 0 } },
    dealerIndex: 3, manoIndex: 0, currentTurnIndex: 0, round: 0,
    cardsOnTable: { 1: {}, 2: {}, 3: {} },
    roundWinners: [], handWinner: null, activeCanto: null,
    gameState: 'hand_end', isEnvidoAllowed: true,
    gameMessage: "Iniciando partida...",
  }), [initialPlayers]);

  const [state, dispatch] = useReducer(gameReducer, initialState);
  
  useEffect(() => {
    if (!loading && authChecked && !user) {
        router.push('/login');
    }
  }, [user, loading, authChecked, router]);

  useEffect(() => {
    if (appState === 'playing') {
        // Reinicia el estado del juego al entrar a 'playing'
        const initialHandState = gameReducer(initialState, { type: 'DEAL_NEW_HAND'});
        dispatch({ type: 'DEAL_NEW_HAND' });
    }
  }, [appState, initialState]);

  if (loading || !authChecked) {
      return (
          <div className="flex h-full w-full items-center justify-center bg-background">
              <Loader2 className="h-8 w-8 animate-spin" />
              <p className="ml-2">Verificando sesión...</p>
          </div>
      );
  }

  if (!user) {
      return null;
  }
  
  if (appState === 'lobby') {
    return (
        <div className="flex items-center justify-center h-full p-4 bg-gradient-to-br from-slate-900 via-slate-800 to-gray-900">
            <Card className="w-full max-w-md bg-slate-800/50 border-slate-700/80 text-white backdrop-blur-sm shadow-2xl">
                <CardHeader className="text-center">
                    <div className="flex justify-center items-center gap-2 mb-2">
                        <Image src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2Foros%2Foros_1.png?alt=media&token=ca339965-9839-4456-912f-4a378e974252" width={24} height={32} alt="Carta de As de Oros" />
                        <Image src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2Fespadas%2Fespadas_1.png?alt=media&token=ca339965-9839-4456-912f-4a378e974252" width={24} height={32} alt="Carta de As de Espadas" />
                    </div>
                    <CardTitle className="flex items-center justify-center gap-2 text-white text-2xl"><Swords /> Lobby de Truco</CardTitle>
                    <CardDescription className="text-slate-300">¿Listo para una partida? Desafía a tus colegas o a la máquina.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-6 flex items-center gap-2">
                        <Users className="h-5 w-5" /> Crear Sala Multijugador
                    </Button>
                    <div className="flex items-center gap-2">
                        <Input placeholder="Código de la sala" className="flex-1 bg-slate-900/70 border-slate-600 text-white placeholder-slate-400" />
                        <Button variant="outline" className="bg-white/10 border-slate-600 hover:bg-white/20">
                            <LogIn className="mr-2 h-4 w-4" /> Unirse
                        </Button>
                    </div>
                     <div className="relative my-2">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-slate-700" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-slate-800/80 px-2 text-slate-400 backdrop-blur-sm">
                          O
                        </span>
                      </div>
                    </div>
                    <Button variant="secondary" className="w-full bg-green-600 hover:bg-green-700 text-white text-lg py-6 flex items-center gap-2" onClick={() => setAppState('playing')}>
                        <Computer className="h-5 w-5" /> Jugar contra la Máquina
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
  }

  return <GameTable state={state} dispatch={dispatch} onExit={() => setAppState('lobby')} />;
};

    