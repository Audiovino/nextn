
export type TrucoCard = {
  suit: 'espada' | 'basto' | 'oro' | 'copa';
  number: number;
  value: number; // For envido points
  rank: number; // For truco hierarchy
};

export type Player = {
  uid: string;
  name: string;
  team: 'A' | 'B';
  hand: TrucoCard[];
};

export type GameState = {
    id: string;
    hostId: string;
    players: Player[];
    score: { A: number; B: number };
    status: 'waiting' | 'playing' | 'round_end' | 'game_end';
    turn: string; // uid of the current player
    table: { playerUid: string, card: TrucoCard }[];
    lastChant: { type: string, caller: string } | null;
    createdAt: any; // Firestore.FieldValue
};

const cardRanks: Record<string, number> = {
  'espada_1': 14,
  'basto_1': 13,
  'espada_7': 12,
  'oro_7': 11,
  'espada_3': 10, 'basto_3': 10, 'oro_3': 10, 'copa_3': 10,
  'espada_2': 9, 'basto_2': 9, 'oro_2': 9, 'copa_2': 9,
  'oro_1': 8, 'copa_1': 8,
  'espada_12': 7, 'basto_12': 7, 'oro_12': 7, 'copa_12': 7,
  'espada_11': 6, 'basto_11': 6, 'oro_11': 6, 'copa_11': 6,
  'espada_10': 5, 'basto_10': 5, 'oro_10': 5, 'copa_10': 5,
  'basto_7': 4, 'copa_7': 4,
  'espada_6': 3, 'basto_6': 3, 'oro_6': 3, 'copa_6': 3,
  'espada_5': 2, 'basto_5': 2, 'oro_5': 2, 'copa_5': 2,
  'espada_4': 1, 'basto_4': 1, 'oro_4': 1, 'copa_4': 1,
};

export function getCardValue(card: TrucoCard): number {
  return cardRanks[`${card.suit}_${card.number}`] || 0;
}

export function getTrucoDeck(): TrucoCard[] {
  const suits: ('espada' | 'basto' | 'oro' | 'copa')[] = ['espada', 'basto', 'oro', 'copa'];
  const numbers = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
  const deck: TrucoCard[] = [];

  for (const suit of suits) {
    for (const number of numbers) {
      deck.push({
        suit,
        number,
        value: number < 10 ? number : 0,
        rank: cardRanks[`${suit}_${number}`] || 0,
      });
    }
  }
  return deck;
}

export function shuffleDeck(deck: TrucoCard[]): TrucoCard[] {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function dealCards(players: Player[]): Record<string, TrucoCard[]> {
  const deck = shuffleDeck(getTrucoDeck());
  const hands: Record<string, TrucoCard[]> = {};
  
  for (const player of players) {
    hands[player.uid] = [];
  }

  for (let i = 0; i < 3; i++) {
    for (const player of players) {
      const card = deck.pop();
      if (card) {
        hands[player.uid].push(card);
      }
    }
  }

  return hands;
}
