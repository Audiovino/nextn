// src/lib/cards.ts

const BASE_URL =
  "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o";

export const allCards = [
  // ======================
  // BASTOS
  // ======================
  { id: "1b", name: "1 de bastos", image: `${BASE_URL}/BASTOS%2F1.png?alt=media` },
  { id: "2b", name: "2 de bastos", image: `${BASE_URL}/BASTOS%2F2.png?alt=media` },
  { id: "3b", name: "3 de bastos", image: `${BASE_URL}/BASTOS%2F3.png?alt=media` },
  { id: "4b", name: "4 de bastos", image: `${BASE_URL}/BASTOS%2F4.png?alt=media` },
  { id: "5b", name: "5 de bastos", image: `${BASE_URL}/BASTOS%2F5.png?alt=media` },
  { id: "6b", name: "6 de bastos", image: `${BASE_URL}/BASTOS%2F6.png?alt=media` },
  { id: "7b", name: "7 de bastos", image: `${BASE_URL}/BASTOS%2F7.png?alt=media` },
  { id: "8b", name: "8 de bastos", image: `${BASE_URL}/BASTOS%2F8.png?alt=media` },
  { id: "9b", name: "9 de bastos", image: `${BASE_URL}/BASTOS%2F9.png?alt=media` },
  { id: "10b", name: "10 de bastos", image: `${BASE_URL}/BASTOS%2F10.png?alt=media` },
  { id: "11b", name: "11 de bastos", image: `${BASE_URL}/BASTOS%2F11.png?alt=media` },
  { id: "12b", name: "12 de bastos", image: `${BASE_URL}/BASTOS%2F12.png?alt=media` },

  // ======================
  // COPAS
  // ======================
  { id: "1c", name: "1 de copas", image: `${BASE_URL}/COPAS%2F1.png?alt=media` },
  { id: "2c", name: "2 de copas", image: `${BASE_URL}/COPAS%2F2.png?alt=media` },
  { id: "3c", name: "3 de copas", image: `${BASE_URL}/COPAS%2F3.png?alt=media` },
  { id: "4c", name: "4 de copas", image: `${BASE_URL}/COPAS%2F4.png?alt=media` },
  { id: "5c", name: "5 de copas", image: `${BASE_URL}/COPAS%2F5.png?alt=media` },
  { id: "6c", name: "6 de copas", image: `${BASE_URL}/COPAS%2F6.png?alt=media` },
  { id: "7c", name: "7 de copas", image: `${BASE_URL}/COPAS%2F7.png?alt=media` },
  { id: "8c", name: "8 de copas", image: `${BASE_URL}/COPAS%2F8.png?alt=media` },
  { id: "9c", name: "9 de copas", image: `${BASE_URL}/COPAS%2F9.png?alt=media` },
  { id: "10c", name: "10 de copas", image: `${BASE_URL}/COPAS%2F10.png?alt=media` },
  { id: "11c", name: "11 de copas", image: `${BASE_URL}/COPAS%2F11.png?alt=media` },
  { id: "12c", name: "12 de copas", image: `${BASE_URL}/COPAS%2F12.png?alt=media` },

  // ======================
  // ESPADAS
  // ======================
  { id: "1e", name: "1 de espadas", image: `${BASE_URL}/ESPADAS%2F1.png?alt=media` },
  { id: "2e", name: "2 de espadas", image: `${BASE_URL}/ESPADAS%2F2.png?alt=media` },
  { id: "3e", name: "3 de espadas", image: `${BASE_URL}/ESPADAS%2F3.png?alt=media` },
  { id: "4e", name: "4 de espadas", image: `${BASE_URL}/ESPADAS%2F4.png?alt=media` },
  { id: "5e", name: "5 de espadas", image: `${BASE_URL}/ESPADAS%2F5.png?alt=media` },
  { id: "6e", name: "6 de espadas", image: `${BASE_URL}/ESPADAS%2F6.png?alt=media` },
  { id: "7e", name: "7 de espadas", image: `${BASE_URL}/ESPADAS%2F7.png?alt=media` },
  { id: "8e", name: "8 de espadas", image: `${BASE_URL}/ESPADAS%2F8.png?alt=media` },
  { id: "9e", name: "9 de espadas", image: `${BASE_URL}/ESPADAS%2F9.png?alt=media` },
  { id: "10e", name: "10 de espadas", image: `${BASE_URL}/ESPADAS%2F10.png?alt=media` },
  { id: "11e", name: "11 de espadas", image: `${BASE_URL}/ESPADAS%2F11.png?alt=media` },
  { id: "12e", name: "12 de espadas", image: `${BASE_URL}/ESPADAS%2F12.png?alt=media` },

  // ======================
  // OROS
  // ======================
  { id: "1o", name: "1 de oros", image: `${BASE_URL}/OROS%2F1.png?alt=media` },
  { id: "2o", name: "2 de oros", image: `${BASE_URL}/OROS%2F2.png?alt=media` },
  { id: "3o", name: "3 de oros", image: `${BASE_URL}/OROS%2F3.png?alt=media` },
  { id: "4o", name: "4 de oros", image: `${BASE_URL}/OROS%2F4.png?alt=media` },
  { id: "5o", name: "5 de oros", image: `${BASE_URL}/OROS%2F5.png?alt=media` },
  { id: "6o", name: "6 de oros", image: `${BASE_URL}/OROS%2F6.png?alt=media` },
  { id: "7o", name: "7 de oros", image: `${BASE_URL}/OROS%2F7.png?alt=media` },
  { id: "8o", name: "8 de oros", image: `${BASE_URL}/OROS%2F8.png?alt=media` },
  { id: "9o", name: "9 de oros", image: `${BASE_URL}/OROS%2F9.png?alt=media` },
  { id: "10o", name: "10 de oros", image: `${BASE_URL}/OROS%2F10.png?alt=media` },
  { id: "11o", name: "11 de oros", image: `${BASE_URL}/OROS%2F11.png?alt=media` },
  { id: "12o", name: "12 de oros", image: `${BASE_URL}/OROS%2F12.png?alt=media` },
];
