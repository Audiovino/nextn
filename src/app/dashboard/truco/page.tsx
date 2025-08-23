
"use client";

import React, { useReducer, useEffect, useMemo, useCallback, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Crown, User, Shield, AlertTriangle, Loader2, Users, Computer, Plus, LogIn } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

// --- Tipos de Datos y Constantes ---
type Suit = 'oros' | 'copas' | 'espadas' | 'bastos';
type CardValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10 | 11 | 12;

type CardType = {
  id: string;
  value: CardValue;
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
  round: number; // 1, 2, or 3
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


const cardStrengths: { [key: string]: { strength: number, value: CardValue, suit: Suit } } = {
  '1-espadas': { strength: 14, value: 1, suit: 'espadas' }, '1-bastos': { strength: 13, value: 1, suit: 'bastos' },
  '7-espadas': { strength: 12, value: 7, suit: 'espadas' }, '7-oros': { strength: 11, value: 7, suit: 'oros' },
  '3-espadas': { strength: 10, value: 3, suit: 'espadas' }, '3-bastos': { strength: 10, value: 3, suit: 'bastos' }, '3-oros': { strength: 10, value: 3, suit: 'oros' }, '3-copas': { strength: 10, value: 3, suit: 'copas' },
  '2-espadas': { strength: 9, value: 2, suit: 'espadas' }, '2-bastos': { strength: 9, value: 2, suit: 'bastos' }, '2-oros': { strength: 9, value: 2, suit: 'oros' }, '2-copas': { strength: 9, value: 2, suit: 'copas' },
  '1-oros': { strength: 8, value: 1, suit: 'oros' }, '1-copas': { strength: 8, value: 1, suit: 'copas' },
  '12-espadas': { strength: 7, value: 12, suit: 'espadas' }, '12-bastos': { strength: 7, value: 12, suit: 'bastos' }, '12-oros': { strength: 7, value: 12, suit: 'oros' }, '12-copas': { strength: 7, value: 12, suit: 'copas' },
  '11-espadas': { strength: 6, value: 11, suit: 'espadas' }, '11-bastos': { strength: 6, value: 11, suit: 'bastos' }, '11-oros': { strength: 6, value: 11, suit: 'oros' }, '11-copas': { strength: 6, value: 11, suit: 'copas' },
  '10-espadas': { strength: 5, value: 10, suit: 'espadas' }, '10-bastos': { strength: 5, value: 10, suit: 'bastos' }, '10-oros': { strength: 5, value: 10, suit: 'oros' }, '10-copas': { strength: 5, value: 10, suit: 'copas' },
  '7-bastos': { strength: 4, value: 7, suit: 'bastos' }, '7-copas': { strength: 4, value: 7, suit: 'copas' },
  '6-espadas': { strength: 3, value: 6, suit: 'espadas' }, '6-bastos': { strength: 3, value: 6, suit: 'bastos' }, '6-oros': { strength: 3, value: 6, suit: 'oros' }, '6-copas': { strength: 3, value: 6, suit: 'copas' },
  '5-espadas': { strength: 2, value: 5, suit: 'espadas' }, '5-bastos': { strength: 2, value: 5, suit: 'bastos' }, '5-oros': { strength: 2, value: 5, suit: 'oros' }, '5-copas': { strength: 2, value: 5, suit: 'copas' },
  '4-espadas': { strength: 1, value: 4, suit: 'espadas' }, '4-bastos': { strength: 1, value: 4, suit: 'bastos' }, '4-oros': { strength: 1, value: 4, suit: 'oros' }, '4-copas': { strength: 1, value: 4, suit: 'copas' },
};
const createDeck = (): CardType[] => Object.entries(cardStrengths).map(([id, data]) => ({ id, ...data }));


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

        // Lógica para determinar el ganador de la mano
        const winsTeam0 = newRoundWinners.filter(w => w.team === 0).length;
        const winsTeam1 = newRoundWinners.filter(w => w.team === 1).length;
        const ties = newRoundWinners.filter(w => w.team === 'tie').length;
        
        let handWinner: 0 | 1 | null = null;
        if (winsTeam0 >= 2 || (winsTeam0 === 1 && ties >= 1)) handWinner = 0;
        else if (winsTeam1 >= 2 || (winsTeam1 === 1 && ties >= 1)) handWinner = 1;
        else if (newRoundWinners.length === 2 && newRoundWinners[0].team === 'tie' && newRoundWinners[1].team !== 'tie') handWinner = newRoundWinners[1].team as 0 | 1;
        else if (newRoundWinners.length === 3) {
            if (winsTeam0 > winsTeam1) handWinner = 0;
            else if (winsTeam1 > winsTeam0) handWinner = 1;
            else handWinner = state.players[state.manoIndex].team; // Gana el mano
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
        if (state.activeCanto) return state; // Ya hay un canto activo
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
const CardDisplay = React.memo(({ card, isPlayable, onPlay, isFaceDown, className }: { card?: CardType, isPlayable?: boolean, onPlay?: () => void, isFaceDown?: boolean, className?: string }) => {
    const Comp = isPlayable ? 'button' : 'div';
    
    if (isFaceDown) {
        // Muestra el reverso de la carta
        const backImageUrl = "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2Freverso.png?alt=media&token=1c6b1c8f-3d4f-4f8e-9a2f-3b8c9b2e1b1d";
        return (
            <div className={cn("w-20 h-28 md:w-24 md:h-36 bg-slate-400 rounded-lg shadow-md", className)}>
                 <Image
                    src={backImageUrl}
                    alt="Reverso de la carta"
                    width={96}
                    height={144}
                    className="w-full h-full object-cover rounded-lg"
                    unoptimized
                />
            </div>
        );
    }
    
    if (!card) return <div className={cn("w-20 h-28 md:w-24 md:h-36", className)} />;

    // Construye la URL de la imagen de la carta desde Firebase Storage
    const getCardImageUrl = (card: CardType) => {
        const baseUrl = "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2F";
        const token = "ca339965-9839-4456-912f-4a378e974252"; // Un token genérico puede funcionar si las reglas son públicas
        const cardPath = `${card.suit}%2F${card.suit}_${card.value}.png`;
        return `${baseUrl}${cardPath}?alt=media&token=${token}`;
    };

    const imageUrl = getCardImageUrl(card);

    return (
      <Comp 
        onClick={onPlay} 
        disabled={!isPlayable}
        className={cn(
          "w-20 h-28 md:w-24 md:h-36 bg-white rounded-lg shadow-lg relative text-gray-800 font-bold border-2 border-slate-300 overflow-hidden",
          isPlayable && "cursor-pointer hover:border-yellow-400 hover:-translate-y-2 transition-transform duration-150",
          className
        )}
      >
        <Image
            src={imageUrl}
            alt={`${card.value} de ${card.suit}`}
            width={96}
            height={144}
            className="w-full h-full object-contain"
            unoptimized
        />
      </Comp>
    );
});
CardDisplay.displayName = 'CardDisplay';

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

    const getPlayerByPosition = (position: Player['position']) => state.players.find(p => p.position === position);
    const getPlayedCardForRound = (player: Player | undefined, round: number) => {
        if (!player || !state.cardsOnTable[round]) return undefined;
        return state.cardsOnTable[round][player.id];
    }
  
  return (
    <div className="w-full h-full bg-[#0f3d23] text-white font-sans flex flex-col p-1 md:p-2 gap-2 overflow-hidden">
        {/* Header */}
        <div className="bg-black/20 p-2 rounded-lg flex flex-col md:flex-row justify-between items-center text-xs md:text-sm gap-2">
            <div className="font-bold text-lg">
                <span>Nosotros: {state.teams[0].score}</span>
                <span className='mx-2'>-</span>
                <span>Ellos: {state.teams[1].score}</span>
            </div>
             <div className="bg-yellow-500/90 text-black font-bold p-2 rounded text-center order-first w-full md:order-none md:w-auto text-shadow shadow-lg truncate">
                {state.gameMessage}
             </div>
            <Button size="sm" variant="destructive" onClick={onExit}>Salir</Button>
        </div>

        {/* Game Table */}
        <div className="flex-grow bg-green-800/80 rounded-lg relative border-4 border-yellow-900/70 p-1 md:p-4 flex flex-col items-center justify-between">
            {/* Opponents */}
            <div className="w-full flex justify-around items-start">
                {getPlayerByPosition('left') && 
                    <PlayerDisplay player={getPlayerByPosition('left')!} state={state} />
                }
                 {getPlayerByPosition('top') && 
                    <PlayerDisplay player={getPlayerByPosition('top')!} state={state} />
                }
                 {getPlayerByPosition('right') && 
                    <PlayerDisplay player={getPlayerByPosition('right')!} state={state} />
                }
            </div>

            {/* Table Center */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="w-4/5 h-3/5 bg-green-900/50 rounded-full border-2 border-yellow-800/50 flex items-center justify-center gap-2 md:gap-4">
                     <CardDisplay card={getPlayedCardForRound(getPlayerByPosition('left'), state.round)} />
                     <div className="flex flex-col gap-2">
                        <CardDisplay card={getPlayedCardForRound(getPlayerByPosition('top'), state.round)} />
                        <CardDisplay card={getPlayedCardForRound(getPlayerByPosition('bottom'), state.round)} />
                     </div>
                     <CardDisplay card={getPlayedCardForRound(getPlayerByPosition('right'), state.round)} />
                 </div>
            </div>

            {/* Human Player */}
            {getPlayerByPosition('bottom') && 
                <PlayerDisplay player={getPlayerByPosition('bottom')!} state={state} onCardPlay={handlePlayCard} />
            }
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

const PlayerDisplay = ({ player, state, onCardPlay }: { player: Player, state: GameState, onCardPlay?: (card: CardType) => void}) => {
    const isMyTurn = state.currentTurnIndex === state.players.findIndex(p => p.id === player.id);
    const isHuman = player.position === 'bottom';

    return (
        <div className="flex flex-col items-center gap-1 md:gap-2">
            <div className={cn("bg-black/40 px-3 py-1 text-xs md:text-sm rounded-full", isMyTurn && "ring-2 ring-yellow-400")}>{player.name}</div>
            <div className="flex gap-1 md:gap-2 justify-center">
                {player.cards.map((card, i) => (
                    <CardDisplay 
                        key={card.id || i} 
                        card={card} 
                        isPlayable={isHuman && isMyTurn} 
                        isFaceDown={!isHuman}
                        onPlay={onCardPlay ? () => onCardPlay(card) : undefined}
                    />
                ))}
            </div>
        </div>
    )
}

// --- Componente Principal ---
export default function TrucoApp() {
  const { user, loading, authChecked } = useAuth();
  const router = useRouter();
  const [appState, setAppState] = useState<'lobby' | 'playing'>('lobby');

  const initialPlayers: Player[] = useMemo(() => ([
    { id: user?.uid || 'player1', name: 'Tú', isHuman: true, team: 0, position: 'bottom', cards: [] },
    { id: 'bot1', name: 'Carlos', isHuman: false, team: 1, position: 'left', cards: [] },
    { id: 'bot2', name: 'Ana', isHuman: false, team: 0, position: 'top', cards: [] },
    { id: 'bot3', name: 'María', isHuman: false, team: 1, position: 'right', cards: [] },
  ]), [user]);
  
  const initialState: GameState = {
    players: initialPlayers,
    teams: { 0: { name: 'Nosotros', score: 0 }, 1: { name: 'Ellos', score: 0 } },
    dealerIndex: 3, manoIndex: 0, currentTurnIndex: 0, round: 0,
    cardsOnTable: { 1: {}, 2: {}, 3: {} },
    roundWinners: [], handWinner: null, activeCanto: null,
    gameState: 'hand_end', isEnvidoAllowed: true,
    gameMessage: "Iniciando partida...",
  };

  const [state, dispatch] = useReducer(gameReducer, initialState);
  
  useEffect(() => {
    if (!loading && authChecked && !user) {
        router.push('/login');
    }
  }, [user, loading, authChecked, router]);

  useEffect(() => {
    if (appState === 'playing') {
        dispatch({ type: 'DEAL_NEW_HAND' });
    }
  }, [appState]);

  if (loading || !authChecked) {
      return (
          <div className="flex h-full w-full items-center justify-center bg-[#0f3d23]">
              <Loader2 className="h-8 w-8 animate-spin text-white" />
              <p className="ml-2 text-white">Verificando sesión...</p>
          </div>
      );
  }

  if (!user) {
      return null; // Redirección manejada en el useEffect
  }
  
  if (appState === 'lobby') {
    return (
        <div className="flex items-center justify-center h-full">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Lobby de Truco</CardTitle>
                    <CardDescription>Elegí una opción para empezar a jugar.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button className="w-full" onClick={() => { /* Lógica para crear sala */ }}>
                        <Plus className="mr-2 h-4 w-4" /> Crear Sala Multijugador
                    </Button>
                    <div className="flex items-center gap-2">
                        <Input placeholder="Código de la sala" className="flex-1" />
                        <Button variant="outline">
                            <LogIn className="mr-2 h-4 w-4" /> Unirse
                        </Button>
                    </div>
                    <Button variant="secondary" className="w-full" onClick={() => setAppState('playing')}>
                        <Computer className="mr-2 h-4 w-4" /> Jugar contra la Máquina
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
  }

  return <GameTable state={state} dispatch={dispatch} onExit={() => setAppState('lobby')} />;
};

    