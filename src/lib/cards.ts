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

const BUCKET_URL = "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o";

const cardMap: Record<string, string> = {};

const SUITS = ["oros", "copas", "espadas", "bastos"];
const VALUES = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];

SUITS.forEach(suit => {
    const folderName = suit.toUpperCase();
    VALUES.forEach(value => {
        const fileName = `${suit}_${value}.png`;
        const fullPath = `cartas%2F${folderName}%2F${fileName}`;
        cardMap[`${value}-${folderName}`] = `${BUCKET_URL}/${fullPath}?alt=media`;
    });
});

export const cardUrls = cardMap;
