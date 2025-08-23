// src/lib/truco-logic.ts
import { db } from './firebase';
import { doc, setDoc, serverTimestamp, collection, addDoc } from 'firebase/firestore';
import { allCards } from './cards';

type Player = {
  id: string;
  name: string;
  isBot: boolean;
};

type GameState = {
  players: Player[];
  playerOrder: string[];
  hands: { [key: string]: any[] };
  turn: string;
  dealer: string;
  scores: {
    nosotros: number;
    ellos: number;
  };
  currentRound: number;
  roundHistory: any[];
  envido: {
    active: boolean;
    cantadoPor: string | null;
    puntos: number;
    responses: any;
  };
  truco: {
    level: 'truco' | 'retruco' | 'vale4' | null;
    cantadoPor: string | null;
    responses: any;
  };
  status: 'waiting' | 'playing' | 'ended';
  createdAt: any;
};

function shuffle(array: any[]) {
  let currentIndex = array.length, randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex]];
  }
  return array;
}

export async function createRoom(userId: string, userName: string): Promise<string> {
  const newRoomRef = doc(collection(db, "trucoRooms"));
  
  const initialPlayer: Player = { id: userId, name: userName, isBot: false };

  const initialState: Partial<GameState> = {
    players: [initialPlayer],
    status: 'waiting',
    createdAt: serverTimestamp(),
    scores: { nosotros: 0, ellos: 0 },
  };

  await setDoc(newRoomRef, initialState);

  return newRoomRef.id;
}


export async function createAiRoom(userId: string, userName: string): Promise<string> {
  const newRoomRef = doc(collection(db, "trucoRooms"));
  
  const players: Player[] = [
    { id: userId, name: userName, isBot: false }, // Player
    { id: 'bot2', name: 'Bot Compañero', isBot: true },
    { id: 'bot1', name: 'Bot Oponente 1', isBot: true },
    { id: 'bot3', name: 'Bot Oponente 2', isBot: true },
  ];

  const playerOrder = [userId, 'bot1', 'bot2', 'bot3'];
  const dealer = playerOrder[playerOrder.length - 1];
  
  const deck = shuffle([...allCards.filter(c => !['8','9'].some(n => c.id.includes(n)))]);
  const hands = {
      [userId]: deck.splice(0, 3),
      'bot1': deck.splice(0, 3),
      'bot2': deck.splice(0, 3),
      'bot3': deck.splice(0, 3),
  }

  const initialState: GameState = {
    players,
    playerOrder,
    hands,
    turn: playerOrder[0], // Starts with the player
    dealer,
    scores: { nosotros: 0, ellos: 0 },
    currentRound: 0,
    roundHistory: [],
    envido: { active: false, cantadoPor: null, puntos: 0, responses: {} },
    truco: { level: null, cantadoPor: null, responses: {} },
    status: 'playing',
    createdAt: serverTimestamp(),
  };

  await setDoc(newRoomRef, initialState);

  return newRoomRef.id;
}
