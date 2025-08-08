
// trucoGameLogicFirebase.ts

import { db } from './firebase'; // Asegurate de tener tu config de Firebase aquí
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

const salaId = 'sala123'; // Cambiar según el ID dinámico de la partida

// JUGADORES y ESTADO
const jugadores = ["jugador1", "jugador2", "jugador3", "jugador4"];
const totalRounds = 3;

// JUEGA UNA CARTA
export async function playCard(jugador: string, carta: string) {
  const partidaRef = doc(db, 'partidas', salaId);
  const partidaSnap = await getDoc(partidaRef);

  if (!partidaSnap.exists()) {
      console.error("❌ Sala no encontrada. Creando una nueva...");
      await endHand(); // Crea una nueva mano si no existe la sala
      return;
  }


  let data = partidaSnap.data();
  let currentRound = data.currentRound ?? 0;
  let jugadas = data.jugadas ?? {};

  if (!jugadas[jugador]) jugadas[jugador] = [];

  // Si ya jugó en esta ronda, no hace nada
  if (jugadas[jugador].length > currentRound) {
      console.warn(`${jugador} ya jugó en la ronda ${currentRound + 1}`);
      return;
  };

  // Agrega la carta
  jugadas[jugador].push(carta);

  await updateDoc(partidaRef, {
    jugadas,
  });

  // Verifica si todos jugaron esta ronda
  if (todosJugaronEstaRonda(jugadas, currentRound)) {
    if (currentRound < totalRounds - 1) {
      console.log(`✅ Fin de la ronda ${currentRound + 1}`);
      setTimeout(async () => {
        await updateDoc(partidaRef, {
          currentRound: currentRound + 1
        });
        console.log(`➡️ Pasando a ronda ${currentRound + 2}`);
      }, 2000); // Pausa de 2s antes de la siguiente ronda
    } else {
        // Si es la última ronda, termina la mano
        console.log("✅ Fin de la última ronda.");
        endHand();
    }
  }
}

// FUNCIONES AUXILIARES

function todosJugaronEstaRonda(jugadas: Record<string, string[]>, ronda: number): boolean {
  return jugadores.every(j =>
    jugadas[j] && jugadas[j].length === ronda + 1
  );
}

export async function endHand() {
  console.log("...Calculando puntos y reiniciando mano...");
  const partidaRef = doc(db, 'partidas', salaId);
  
  // Simular lógica de puntaje, luego reiniciar
  setTimeout(async () => {
    let nuevasCartas = repartirCartasSimuladas();

    let nuevoEstado = {
      currentRound: 0,
      jugadas: {
        jugador1: [],
        jugador2: [],
        jugador3: [],
        jugador4: []
      },
      cartas: nuevasCartas
    };

    await setDoc(partidaRef, nuevoEstado);
    console.log("🃏 Mano reiniciada y nuevas cartas repartidas");
  }, 2000); // Pausa de 2s antes de reiniciar
}

function repartirCartasSimuladas(): Record<string, string[]> {
  // Lógica de reparto simulada y simplificada
   const suits = ['espadas', 'bastos', 'oros', 'copas'];
   const numbers = ['1', '2', '3', '4', '5', '6', '7', '10', '11', '12'];
   const deck = suits.flatMap(suit => numbers.map(num => `${num} de ${suit}`));
   deck.sort(() => Math.random() - 0.5); // Mezclar

   const hands: Record<string, string[]> = {};
   jugadores.forEach(jugador => {
       hands[jugador] = deck.splice(0, 3);
   });

  return hands;
}
