
"use client";

import React, { useEffect, useCallback, useState } from 'react';

export default function TrucoPage() {
  const [scores, setScores] = useState({ team0: 0, team1: 0 });
  const [message, setMessage] = useState("¡A jugar! Es tu turno.");
  const [mano, setMano] = useState(1);

  const setupGame = useCallback(() => {
    const palos = ["oro", "copa", "espada", "basto"];
    const valores = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
    const nombres: { [key: number]: string } = { 1: "AS", 10: "SOTA", 11: "CAB", 12: "REY" };
    const cardRanks: Record<string, number> = {
        'espada_1': 14, 'basto_1': 13, 'espada_7': 12, 'oro_7': 11,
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

    const players = [
      { name: "Tú", hand: [] as any[], team: 0, isHuman: true },
      { name: "Bot 1", hand: [] as any[], team: 1, isHuman: false },
      { name: "Compañero", hand: [] as any[], team: 0, isHuman: false },
      { name: "Bot 3", hand: [] as any[], team: 1, isHuman: false },
    ];

    let deck: any[] = [];
    let currentPlayerIndex = 0;
    let manoStarter = 0;
    let round = 1;
    let playedThisRound: any[] = [];
    let roundWinners: (number | 'tie')[] = [];
    
    function showMessage(msg: string, duration = 2500) {
        setMessage(msg);
        if(duration > 0) {
            setTimeout(() => {
                setMessage(current => current === msg ? "" : current);
            }, duration);
        }
    }
    
    function updateScore(team: number, points: number) {
        setScores(prev => {
            const newScores = { ...prev };
            if (team === 0) newScores.team0 += points;
            else newScores.team1 += points;

            if (newScores.team0 >= 30) {
                 showMessage(`¡Equipo A (Tú) GANA LA PARTIDA!`, 10000);
            } else if (newScores.team1 >= 30) {
                 showMessage(`¡Equipo B GANA LA PARTIDA!`, 10000);
            }
            return newScores;
        });
    }

    function createDeck() {
      return palos.flatMap(p => valores.map(v => ({ palo: p, valor: v }))).sort(() => Math.random() - 0.5);
    }

    function deal() {
      deck = createDeck();
      for (let i = 0; i < 4; i++) {
        players[i].hand = deck.splice(0, 3);
      }
      renderAll();
    }

    function renderAll() {
        renderHands();
        renderPlayedCards();
    }

    function getCardSpritePosition(card: any) {
        const paloMap: { [key: string]: number } = { 'oro': 0, 'copa': 1, 'espada': 2, 'basto': 3 };
        const valorMap: { [key: number]: number } = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 10: 7, 11: 8, 12: 9 };
        const x = valorMap[card.valor] * 135;
        const y = paloMap[card.palo] * 210;
        return `-${x}px -${y}px`;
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
                    div.style.backgroundPosition = getCardSpritePosition(card);
                    div.onclick = () => playCard(index, i);
                } else {
                    div.classList.add("back");
                }
                handEl.appendChild(div);
            });
        });
    }
    
    function renderPlayedCards() {
      const container = document.getElementById("played-cards");
      if (!container) return;
      container.innerHTML = "";
      playedThisRound.slice(-4 * round).forEach(({ playerIndex, card }) => {
        const div = document.createElement("div");
        div.className = "card played";
        div.style.backgroundPosition = getCardSpritePosition(card);
        
        // Positioning based on player index
        const offsets = [
          { top: '65%', left: '50%', zIndex: 4 }, // Player 0 (bottom)
          { top: '50%', left: '35%', zIndex: 2 }, // Player 1 (left)
          { top: '35%', left: '50%', zIndex: 1 }, // Player 2 (top)
          { top: '50%', left: '65%', zIndex: 3 }, // Player 3 (right)
        ];
        div.style.top = offsets[playerIndex].top;
        div.style.left = offsets[playerIndex].left;
        div.style.zIndex = `${offsets[playerIndex].zIndex}`;
        
        container.appendChild(div);
      });
    }

    function playCard(playerIndex: number, cardIndex: number) {
      if (playerIndex !== currentPlayerIndex) return;
      const card = players[playerIndex].hand.splice(cardIndex, 1)[0];
      playedThisRound.push({ playerIndex, card });
      renderAll();
      nextTurn();
    }
    
    function botPlay(playerIndex: number) {
        if (players[playerIndex].hand.length > 0) {
            // Dumb bot: plays a random card
            const cardIndex = Math.floor(Math.random() * players[playerIndex].hand.length);
            const card = players[playerIndex].hand.splice(cardIndex, 1)[0];
            playedThisRound.push({ playerIndex, card });
            renderAll();
            nextTurn();
        }
    }

    function nextTurn() {
      // Check if 4 cards have been played for the current round
      if ((playedThisRound.length % 4 === 0) && playedThisRound.length > 0) {
        evaluateRound();
        return;
      }
      currentPlayerIndex = (currentPlayerIndex + 1) % 4;
      showMessage(`Turno de ${players[currentPlayerIndex].name}`);
      if (!players[currentPlayerIndex].isHuman) {
        setTimeout(() => botPlay(currentPlayerIndex), 1200);
      } else {
         showMessage(`Es tu turno`);
      }
    }
    
    function getCardRank(card: any) {
        return cardRanks[`${card.palo}_${card.valor}`] || 0;
    }

    function evaluateRound() {
        let highCardRank = -1;
        let winnerIndex = -1;
        let isTie = false;

        const roundStartIndex = (round - 1) * 4;
        const lastFourPlayed = playedThisRound.slice(roundStartIndex, roundStartIndex + 4);
        
        lastFourPlayed.forEach(({playerIndex, card}) => {
            const rank = getCardRank(card);
            if (rank > highCardRank) {
                highCardRank = rank;
                winnerIndex = playerIndex;
                isTie = false;
            } else if (rank === highCardRank) {
                const currentWinnerTeam = players[winnerIndex].team;
                if (players[playerIndex].team !== currentWinnerTeam) {
                    isTie = true;
                }
            }
        });
        
        if (isTie) {
            roundWinners.push('tie');
            showMessage(`Ronda ${round} es parda.`);
        } else {
            roundWinners.push(players[winnerIndex].team);
            showMessage(`Equipo ${players[winnerIndex].team === 0 ? 'A (Tú)' : 'B'} gana la ronda ${round}.`);
        }
        
        // Set next turn starter
        if(isTie) {
            // On a tie, the starter of the round starts the next one.
            // Find who started this round to set the next one.
             const roundStarterIndex = lastFourPlayed[0].playerIndex;
             currentPlayerIndex = roundStarterIndex;
        } else {
            currentPlayerIndex = winnerIndex; // Winner starts next round
        }

        round++;
        checkManoWinner();
    }

    function checkManoWinner() {
        const team0Wins = roundWinners.filter(w => w === 0).length;
        const team1Wins = roundWinners.filter(w => w === 1).length;
        const ties = roundWinners.filter(w => w === 'tie').length;

        let manoWinner = -1;

        if (team0Wins >= 2) manoWinner = 0;
        else if (team1Wins >= 2) manoWinner = 1;
        else if (round > 3 || (team0Wins + team1Wins + ties) >= 3) {
            if (roundWinners[0] === 'tie') {
                manoWinner = roundWinners[1] !== 'tie' ? (roundWinners[1] as number) : (manoStarter % 2);
            } else {
                 manoWinner = roundWinners[0] as number;
            }
        }
        
        if (manoWinner !== -1) {
            endMano(manoWinner);
        } else {
            // Start next round after a delay
            setTimeout(() => {
                 showMessage(`Comienza la ronda ${round}`);
                 if (!players[currentPlayerIndex].isHuman) {
                    setTimeout(() => botPlay(currentPlayerIndex), 1200);
                 } else {
                    showMessage(`Es tu turno`);
                 }
            }, 2000);
        }
    }
    
    function endMano(winnerTeam: number) {
        showMessage(`Equipo ${winnerTeam === 0 ? 'A (Tú)' : 'B'} gana la mano! (+1 punto)`, 3000);
        updateScore(winnerTeam, 1);
        
        setTimeout(() => {
            // Reset for next hand
            round = 1;
            roundWinners = [];
            playedThisRound = [];
            manoStarter = (manoStarter + 1) % 4;
            currentPlayerIndex = manoStarter;
            
            const playedCardsEl = document.getElementById("played-cards");
            if(playedCardsEl) playedCardsEl.innerHTML = "";

            setMano(m => m + 1);
            showMessage("Nueva mano...");
            deal();
            setTimeout(() => {
                showMessage(`Turno de ${players[currentPlayerIndex].name}`);
                if(!players[currentPlayerIndex].isHuman) {
                   setTimeout(() => botPlay(currentPlayerIndex), 1200);
                } else {
                   showMessage(`Es tu turno`);
                }
            }, 1000);
        }, 3000);
    }

    // Button event listeners
    const btnEnvido = document.getElementById("btn-envido");
    const btnTruco = document.getElementById("btn-truco");
    if(btnEnvido) btnEnvido.onclick = () => showMessage("Cantaste Envido!");
    if(btnTruco) btnTruco.onclick = () => showMessage("TRUCO!");
    
    // Initialize
    deal();
    showMessage(`Turno de ${players[currentPlayerIndex].name}`);
    if (!players[currentPlayerIndex].isHuman) {
        setTimeout(() => botPlay(currentPlayerIndex), 1200);
    } else {
         showMessage(`Es tu turno`);
    }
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
          min-height: calc(100vh - 120px);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius);
          padding: 1rem;
        }
        #game-container {
          position: relative;
          width: 100%;
          max-width: 600px;
          aspect-ratio: 1 / 1;
          background: #111827;
          border-radius: 24px;
          display: grid;
          grid-template-areas:
            "top top top"
            "left center right"
            "bottom bottom bottom";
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
        .player-name {
            font-size: 0.75rem;
            font-weight: 500;
            padding: 2px 8px;
            background: rgba(0,0,0,0.3);
            border-radius: 99px;
        }
        .player-area.top { grid-area: top; }
        .player-area.left { grid-area: left; }
        .player-area.right { grid-area: right; }
        .player-area.bottom { grid-area: bottom; }
        .hand {
          display: flex;
          gap: 8px;
          justify-content: center;
          min-height: 105px; /* Card height + hover effect */
        }
        .card {
          width: 70px;
          height: 105px;
          background-color: white;
          background-image: url(https://www.gran-truco.com/images/truco/cartas/v1/sprite.webp);
          border-radius: 8px;
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.5);
          transform-origin: center;
          transition: all 0.2s ease-in-out;
          border: 1px solid #aaa;
        }
        .player-area.bottom .card {
          cursor: pointer;
        }
        .player-area.bottom .card:hover {
            transform: translateY(-12px) scale(1.08);
        }
        .card.back {
          background-image: none;
          background: linear-gradient(145deg, #a6634a, #7c2d12);
          cursor: default;
          border: 1px solid #c0843e;
        }
        .card.played {
          position: absolute;
          cursor: default;
          box-shadow: 0 6px 12px rgba(0,0,0,0.6);
          transform: translate(-50%, -50%);
        }
        #game-center-area {
            grid-area: center;
            position: relative;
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
          transition: background-color 0.2s;
        }
        #controls button:hover {
            background: #047857;
        }
        #controls button:disabled {
          background: #374151;
          cursor: not-allowed;
        }
        #message {
          position: absolute;
          top: 16px;
          left: 50%;
          transform: translateX(-50%);
          background: #000000A0;
          padding: 8px 20px;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 500;
          text-align: center;
          z-index: 100;
          transition: opacity 0.3s;
          min-height: 40px;
        }
        #score-board {
            position: absolute;
            top: 16px;
            left: 16px;
            background: #000000A0;
            padding: 8px 16px;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 500;
            z-index: 100;
        }
      `}</style>
      <div className="truco-game-container">
        <div id="game-container">
          <div id="message">{message}</div>
          <div id="score-board">
            <div>Mano: {mano}</div>
            <div>Equipo A (Tú): {scores.team0}</div>
            <div>Equipo B: {scores.team1}</div>
          </div>
          <div className="player-area top">
            <div className="hand" id="hand-2"></div>
            <div className="player-name">Compañero</div>
          </div>
          <div className="player-area left">
             <div className="hand" id="hand-1"></div>
             <div className="player-name">Bot 1</div>
          </div>
           <div className="player-area right">
             <div className="hand" id="hand-3"></div>
             <div className="player-name">Bot 3</div>
          </div>
          <div className="player-area bottom">
            <div className="player-name">Tú</div>
            <div className="hand" id="hand-0"></div>
          </div>
          <div id="game-center-area">
            <div id="played-cards"></div>
          </div>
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

    