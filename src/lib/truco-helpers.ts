
// src/lib/truco-helpers.ts
import { getDownloadURL, ref } from "firebase/storage";
import { storage } from "./firebase";

// Cache para evitar llamadas repetidas a Firebase Storage
const urlCache = new Map<string, string>();

export async function getCardUrl(suit: string, value: number): Promise<string> {
    const cardId = `${suit}-${value}`;
    if (urlCache.has(cardId)) {
        return urlCache.get(cardId)!;
    }

    try {
        // ej: "cartas/OROS/oros_1.png"
        const path = `cartas/${suit.toUpperCase()}/${suit.toLowerCase()}_${value}.png`;
        const storageRef = ref(storage, path);
        const downloadUrl = await getDownloadURL(storageRef);
        urlCache.set(cardId, downloadUrl);
        return downloadUrl;
    } catch (error) {
        console.error(`Failed to get download URL for ${path}`, error);
        // Devolvemos una URL de placeholder o lanzamos un error
        throw new Error(`Image not found for ${value} of ${suit}`);
    }
}

    