// src/lib/cards.ts

// This file contains direct public URLs to the card images in Firebase Storage.
// IMPORTANT: For these links to work, the Firebase Storage security rules must allow public read access.
//
// Example rule for public read:
// rules_version = '2';
// service firebase.storage {
//   match /b/{bucket}/o {
//     match /cartas/{allPaths=**} { // Or match /{allPaths=**}
//       allow read;
//     }
//   }
// }

export const cards = [
  // BASTOS
  { id: "1b", name: "1 de bastos", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FBASTOS%2Fbastos_1.png?alt=media" },
  { id: "2b", name: "2 de bastos", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FBASTOS%2Fbastos_2.png?alt=media" },
  { id: "3b", name: "3 de bastos", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FBASTOS%2Fbastos_3.png?alt=media" },
  { id: "4b", name: "4 de bastos", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FBASTOS%2Fbastos_4.png?alt=media" },
  { id: "5b", name: "5 de bastos", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FBASTOS%2Fbastos_5.png?alt=media" },
  { id: "6b", name: "6 de bastos", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FBASTOS%2Fbastos_6.png?alt=media" },
  { id: "7b", name: "7 de bastos", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FBASTOS%2Fbastos_7.png?alt=media" },
  { id: "10b", name: "10 de bastos", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FBASTOS%2Fbastos_10.png?alt=media" },
  { id: "11b", name: "11 de bastos", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FBASTOS%2Fbastos_11.png?alt=media" },
  { id: "12b", name: "12 de bastos", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FBASTOS%2Fbastos_12.png?alt=media" },

  // COPAS
  { id: "1c", name: "1 de copas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FCOPAS%2Fcopas_1.png?alt=media" },
  { id: "2c", name: "2 de copas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FCOPAS%2Fcopas_2.png?alt=media" },
  { id: "3c", name: "3 de copas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FCOPAS%2Fcopas_3.png?alt=media" },
  { id: "4c", name: "4 de copas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FCOPAS%2Fcopas_4.png?alt=media" },
  { id: "5c", name: "5 de copas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FCOPAS%2Fcopas_5.png?alt=media" },
  { id: "6c", name: "6 de copas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FCOPAS%2Fcopas_6.png?alt=media" },
  { id: "7c", name: "7 de copas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FCOPAS%2Fcopas_7.png?alt=media" },
  { id: "10c", name: "10 de copas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FCOPAS%2Fcopas_10.png?alt=media" },
  { id: "11c", name: "11 de copas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FCOPAS%2Fcopas_11.png?alt=media" },
  { id: "12c", name: "12 de copas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FCOPAS%2Fcopas_12.png?alt=media" },

  // ESPADAS
  { id: "1e", name: "1 de espadas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FESPADAS%2Fespadas_1.png?alt=media" },
  { id: "2e", name: "2 de espadas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FESPADAS%2Fespadas_2.png?alt=media" },
  { id: "3e", name: "3 de espadas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FESPADAS%2Fespadas_3.png?alt=media" },
  { id: "4e", name: "4 de espadas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FESPADAS%2Fespadas_4.png?alt=media" },
  { id: "5e", name: "5 de espadas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FESPADAS%2Fespadas_5.png?alt=media" },
  { id: "6e", name: "6 de espadas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FESPADAS%2Fespadas_6.png?alt=media" },
  { id: "7e", name: "7 de espadas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FESPADAS%2Fespadas_7.png?alt=media" },
  { id: "10e", name: "10 de espadas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FESPADAS%2Fespadas_10.png?alt=media" },
  { id: "11e", name: "11 de espadas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FESPADAS%2Fespadas_11.png?alt=media" },
  { id: "12e", name: "12 de espadas", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FESPADAS%2Fespadas_12.png?alt=media" },

  // OROS
  { id: "1o", name: "1 de oros", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FOROS%2Foros_1.png?alt=media" },
  { id: "2o", name: "2 de oros", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FOROS%2Foros_2.png?alt=media" },
  { id: "3o", name: "3 de oros", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FOROS%2Foros_3.png?alt=media" },
  { id: "4o", name: "4 de oros", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FOROS%2Foros_4.png?alt=media" },
  { id: "5o", name: "5 de oros", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FOROS%2Foros_5.png?alt=media" },
  { id: "6o", name: "6 de oros", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FOROS%2Foros_6.png?alt=media" },
  { id: "7o", name: "7 de oros", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FOROS%2Foros_7.png?alt=media" },
  { id: "10o", name: "10 de oros", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FOROS%2Foros_10.png?alt=media" },
  { id: "11o", name: "11 de oros", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FOROS%2Foros_11.png?alt=media" },
  { id: "12o", name: "12 de oros", image: "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/cartas%2FOROS%2Foros_12.png?alt=media" },
];
