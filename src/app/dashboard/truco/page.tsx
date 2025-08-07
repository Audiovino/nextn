
"use client";

import React, { useEffect, useCallback } from 'react';

// This component directly implements the self-contained Truco demo HTML provided by the user.
// It bypasses any login or lobby screen to provide an immediate playable experience.

export default function TrucoPage() {

  const setupGame = useCallback(() => {
    const palos = ["oro", "copa", "espada", "basto"];
    const valores = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
    const nombres: {[key: number]: string} = { 1: "AS", 10: "SOTA", 11: "CAB", 12: "REY" };

    const players = [
      { name: "Tú", hand: [] as any[], team: 0, isHuman: true },
      { name: "Bot 1", hand: [] as any[], team: 1, isHuman: false },
      { name: "Bot 2", hand: [] as any[], team: 0, isHuman: false },
      { name: "Bot 3", hand: [] as any[], team: 1, isHuman: false },
    ];

    let deck: any[] = [];
    let currentPlayer = 0;
    let playedThisRound: any[] = [];
    let round = 1;

    function createDeck() {
      const d = [];
      for (const p of palos) {
        for (const v of valores) {
          d.push({ palo: p, valor: v });
        }
      }
      return d.sort(() => Math.random() - 0.5);
    }

    function deal() {
      deck = createDeck();
      for (let i = 0; i < 4; i++) {
        players[i].hand = [];
        for (let j = 0; j < 3; j++) {
          const card = deck.pop();
          if (card) {
            players[i].hand.push(card);
          }
        }
      }
    }

    function renderHands() {
      players.forEach((player, index) => {
        const handEl = document.getElementById(`hand-${index}`);
        if (!handEl) return;
        handEl.innerHTML = "";
        player.hand.forEach((card, i) => {
          const div = document.createElement("div");
          div.className = "card";
          if (player.isHuman) {
            div.textContent = `${nombres[card.valor] || card.valor} ${card.palo[0].toUpperCase()}`;
            div.onclick = () => playCard(index, i);
          } else {
            div.classList.add("back");
          }
          handEl.appendChild(div);
        });
      });
    }

    function playCard(playerIndex: number, cardIndex: number) {
      if (playerIndex !== 0 || currentPlayer !== 0) return; // Only human can play on their turn
      const card = players[playerIndex].hand.splice(cardIndex, 1)[0];
      playedThisRound.push({ playerIndex, card });
      renderHands();
      renderPlayedCards();
      nextTurn();
    }

    function nextTurn() {
      if (playedThisRound.length === 4) {
        endRound();
        return;
      }
      currentPlayer = (currentPlayer + 1) % 4;
      showMessage(`Turno de ${players[currentPlayer].name}`);
      if (!players[currentPlayer].isHuman) {
        setTimeout(() => {
          const hand = players[currentPlayer].hand;
          if (hand.length > 0) {
            const cardIndex = Math.floor(Math.random() * hand.length);
            const card = hand.splice(cardIndex, 1)[0];
            playedThisRound.push({ playerIndex: currentPlayer, card });
            renderHands();
            renderPlayedCards();
            nextTurn();
          }
        }, 1200);
      }
    }

    function renderPlayedCards() {
      const container = document.getElementById("played-cards");
      if (!container) return;
      container.innerHTML = "";
      playedThisRound.forEach(({ playerIndex, card }) => {
        const div = document.createElement("div");
        div.className = "card played";
        div.textContent = `${nombres[card.valor] || card.valor} ${card.palo[0].toUpperCase()}`;
        // Position cards based on player, slightly overlapping
        const offsets = [
          { top: '65%', left: '50%' }, // Bottom (Human)
          { top: '50%', left: '35%' }, // Left (Bot 1)
          { top: '35%', left: '50%' }, // Top (Bot 2)
          { top: '50%', left: '65%' }, // Right (Bot 3)
        ];
        div.style.top = offsets[playerIndex].top;
        div.style.left = offsets[playerIndex].left;
        container.appendChild(div);
      });
    }

    function endRound() {
      showMessage(`Ronda ${round} terminada`);
      setTimeout(() => {
        playedThisRound = [];
        round++;
        const playedCardsEl = document.getElementById("played-cards");
        if(playedCardsEl) playedCardsEl.innerHTML = "";
        
        if (players.every(p => p.hand.length === 0)) {
            showMessage("Nueva mano...");
            setTimeout(() => {
                deal();
                renderHands();
                currentPlayer = 0;
            }, 1000);
        } else {
             renderHands();
             currentPlayer = 0; // Or determine winner
        }
      }, 2000);
    }

    function showMessage(msg: string) {
      const el = document.getElementById("message");
      if (!el) return;
      el.textContent = msg;
      setTimeout(() => {
          if (el.textContent === msg) el.textContent = "";
      }, 2500);
    }

    // Button event listeners
    const btnEnvido = document.getElementById("btn-envido");
    const btnTruco = document.getElementById("btn-truco");
    if(btnEnvido) btnEnvido.onclick = () => showMessage("Cantaste Envido!");
    if(btnTruco) btnTruco.onclick = () => showMessage("TRUCO!");
    
    // Initialize
    deal();
    renderHands();
    showMessage("¡A jugar! Es tu turno.");
  }, []);

  useEffect(() => {
    setupGame();
  }, [setupGame]);

  return (
    <>
      <style jsx global>{`
        .truco-game-container * {
          box-sizing: border-box;
        }
        .truco-game-container {
          margin: 0;
          font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #0f172a, #1e293b);
          color: white;
          width: 100%;
          height: calc(100vh - 120px);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius);
        }
        #game-container {
          position: relative;
          width: 90vmin;
          aspect-ratio: 1 / 1;
          max-width: 600px;
          background: #111827;
          border-radius: 24px;
          display: grid;
          grid-template-areas:
            ". top ."
            "left center right"
            ". bottom .";
          grid-template-columns: 1fr 2fr 1fr;
          grid-template-rows: 1fr 2fr 1fr;
          gap: 8px;
          padding: 16px;
          border: 1px solid hsl(var(--border));
        }
        .player-area {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .player-area.top { grid-area: top; }
        .player-area.left { grid-area: left; }
        .player-area.right { grid-area: right; }
        .player-area.bottom { grid-area: bottom; }
        .hand {
          display: flex;
          gap: 4px;
        }
        .card {
          width: 8vw;
          max-width: 54px;
          aspect-ratio: 2 / 3;
          background: white;
          border-radius: 6px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-size: clamp(10px, 2.5vw, 16px);
          font-weight: bold;
          color: black;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
          transform-origin: center;
          transition: transform 0.2s;
          cursor: pointer;
        }
        .player-area.bottom .card:hover {
            transform: translateY(-10px) scale(1.05);
        }
        .card.back {
          background: #7c2d12;
          color: transparent;
          position: relative;
          cursor: default;
        }
        .card.back::after {
          content: "🃏";
          color: white;
          font-size: clamp(20px, 4vw, 32px);
        }
        .card.played {
          position: absolute;
          transform: translate(-50%, -50%);
          cursor: default;
        }
        #controls {
          margin-top: 16px;
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: center;
        }
        #controls button {
          padding: 8px 16px;
          border: none;
          border-radius: 8px;
          background: #059669;
          color: white;
          font-weight: bold;
          cursor: pointer;
        }
        #controls button:disabled {
          background: #374151;
          cursor: not-allowed;
        }
        #message {
          position: absolute;
          top: 12px;
          left: 50%;
          transform: translateX(-50%);
          background: #00000099;
          padding: 8px 16px;
          border-radius: 12px;
          font-size: 14px;
          text-align: center;
          z-index: 10;
        }
      `}</style>
      <div className="truco-game-container">
        <div id="game-container">
          <div id="message"></div>
          <div className="player-area top">
            <div className="hand" id="hand-2"></div>
          </div>
          <div className="player-area left">
            <div className="hand" id="hand-1"></div>
          </div>
          <div className="player-area right">
            <div className="hand" id="hand-3"></div>
          </div>
          <div className="player-area bottom">
            <div className="hand" id="hand-0"></div>
          </div>
          <div id="played-cards"></div>
        </div>
        <div id="controls">
          <button id="btn-envido">Envido</button>
          <button id="btn-real-envido" disabled>Real Envido</button>
          <button id="btn-falta-envido" disabled>Falta Envido</button>
          <button id="btn-truco">Truco</button>
        </div>
      </div>
    </>
  );
}
