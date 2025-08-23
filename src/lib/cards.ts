
// src/lib/cards.ts

// This file contains direct public URLs to the card images in Firebase Storage.
// IMPORTANT: For these links to work, the Firebase Storage security rules must allow public read access.
// The URLs have been updated to match the real structure in the user's bucket (e.g., /BASTOS/1.png).

const BASE_URL = "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o";

export const allCards = [
  // BASTOS
  { id: "1b", name: "1 de bastos", image: `${BASE_URL}/BASTOS%2F1.png?alt=media` },
  { id: "2b", name: "2 de bastos", image: `${BASE_URL}/BASTOS%2F2.png?alt=media` },
  { id: "3b", name: "3 de bastos", image: `${BASE_URL}/BASTOS%2F3.png?alt=media` },
  { id: "4b", name: "4 de bastos", image: `${BASE_URL}/BASTOS%2F4.png?alt=media` },
  { id: "5b", name: "5 de bastos", image: `${BASE_URL}/BASTOS%2F5.png?alt=media` },
  { id: "6b", name: "6 de bastos", image: `${BASE_URL}/BASTOS%2F6.png?alt=media` },
  { id: "7b", name: "7 de bastos", image: `${BASE_URL}/BASTOS%2F7.png?alt=media` },
  { id: "10b", name: "10 de bastos", image: `${BASE_URL}/BASTOS%2F10.png?alt=media` },
  { id: "11b", name: "11 de bastos", image: `${BASE_URL}/BASTOS%2F11.png?alt=media` },
  { id: "12b", name: "12 de bastos", image: `${BASE_URL}/BASTOS%2F12.png?alt=media` },

  // COPAS (Note: User storage has 'COPA')
  { id: "1c", name: "1 de copa", image: `${BASE_URL}/COPA%2F1.png?alt=media` },
  { id: "2c", name: "2 de copa", image: `${BASE_URL}/COPA%2F2.png?alt=media` },
  { id: "3c", name: "3 de copa", image: `${BASE_URL}/COPA%2F3.png?alt=media` },
  { id: "4c", name: "4 de copa", image: `${BASE_URL}/COPA%2F4.png?alt=media` },
  { id: "5c", name: "5 de copa", image: `${BASE_URL}/COPA%2F5.png?alt=media` },
  { id: "6c", name: "6 de copa", image: `${BASE_URL}/COPA%2F6.png?alt=media` },
  { id: "7c", name: "7 de copa", image: `${BASE_URL}/COPA%2F7.png?alt=media` },
  { id: "10c", name: "10 de copa", image: `${BASE_URL}/COPA%2F10.png?alt=media` },
  { id: "11c", name: "11 de copa", image: `${BASE_URL}/COPA%2F11.png?alt=media` },
  { id: "12c", name: "12 de copa", image: `${BASE_URL}/COPA%2F12.png?alt=media` },

  // ESPADAS (Note: User storage has 'ESPADA')
  { id: "1e", name: "1 de espada", image: `${BASE_URL}/ESPADA%2F1.png?alt=media` },
  { id: "2e", name: "2 de espada", image: `${BASE_URL}/ESPADA%2F2.png?alt=media` },
  { id: "3e", name: "3 de espada", image: `${BASE_URL}/ESPADA%2F3.png?alt=media` },
  { id: "4e", name: "4 de espada", image: `${BASE_URL}/ESPADA%2F4.png?alt=media` },
  { id: "5e", name: "5 de espada", image: `${BASE_URL}/ESPADA%2F5.png?alt=media` },
  { id: "6e", name: "6 de espada", image: `${BASE_URL}/ESPADA%2F6.png?alt=media` },
  { id: "7e", name: "7 de espada", image: `${BASE_URL}/ESPADA%2F7.png?alt=media` },
  { id: "10e", name: "10 de espada", image: `${BASE_URL}/ESPADA%2F10.png?alt=media` },
  { id: "11e", name: "11 de espada", image: `${BASE_URL}/ESPADA%2F11.png?alt=media` },
  { id: "12e", name: "12 de espada", image: `${BASE_URL}/ESPADA%2F12.png?alt=media` },

  // OROS (Note: User storage has 'ORO')
  { id: "1o", name: "1 de oro", image: `${BASE_URL}/ORO%2F1.png?alt=media` },
  { id: "2o", name: "2 de oro", image: `${BASE_URL}/ORO%2F2.png?alt=media` },
  { id: "3o", name: "3 de oro", image: `${BASE_URL}/ORO%2F3.png?alt=media` },
  { id: "4o", name: "4 de oro", image: `${BASE_URL}/ORO%2F4.png?alt=media` },
  { id: "5o", name: "5 de oro", image: `${BASE_URL}/ORO%2F5.png?alt=media` },
  { id: "6o", name: "6 de oro", image: `${BASE_URL}/ORO%2F6.png?alt=media` },
  { id: "7o", name: "7 de oro", image: `${BASE_URL}/ORO%2F7.png?alt=media` },
  { id: "10o", name: "10 de oro", image: `${BASE_URL}/ORO%2F10.png?alt=media` },
  { id: "11o", name: "11 de oro", image: `${BASE_URL}/ORO%2F11.png?alt=media` },
  { id: "12o", name: "12 de oro", image: `${BASE_URL}/ORO%2F12.png?alt=media` },
];
