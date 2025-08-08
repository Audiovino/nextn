
"use client";

import React, { useEffect, useCallback } from 'react';

export default function TrucoPage() {
  
  useEffect(() => {
    // --- Constantes y configuración del juego ---
    const suits = ['espada', 'oro', 'copa', 'basto'];
    const suitSymbols: { [key: string]: string } = { 'espada': '⚔️', 'oro': '🪙', 'copa': '🏆', 'basto': '🍀' };
    const suitColors: { [key: string]: string } = {
        'espada': 'card-espada',
        'oro': 'card-oro',
        'copa': 'card-copa',
        'basto': 'card-basto'
    };
    const cardValues: { [key: string]: number } = {
        '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7,
        '10': 0, '11': 0, '12': 0 // For envido, figures are 0
    };
    const cardNames: { [key: string]: string } = {
        '1': 'AS', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7',
        '10': 'SOTA', '11': 'CAB', '12': 'REY'
    };
    
    const cardHierarchy: { [key: string]: number } = {
        '1espada': 14, '1basto': 13, '7espada': 12, '7oro': 11,
        '3copa': 10, '3oro': 10, '3espada': 10, '3basto': 10,
        '2copa': 9, '2oro': 9, '2espada': 9, '2basto': 9,
        '1copa': 8, '1oro': 8,
        '12espada': 7, '12basto': 7, '12copa': 7, '12oro': 7,
        '11espada': 6, '11basto': 6, '11copa': 6, '11oro': 6,
        '10espada': 5, '10basto': 5, '10copa': 5, '10oro': 5,
        '7basto': 4, '7copa': 4,
        '6espada': 3, '6basto': 3, '6copa': 3, '6oro': 3,
        '5espada': 2, '5basto': 2, '5copa': 2, '5oro': 2,
        '4espada': 1, '4basto': 1, '4copa': 1, '4oro': 1
    };
    
    let players = [
        { id: 0, name: 'Tú', hand: [] as any[], score: 0, isHuman: true, team: 0 },
        { id: 1, name: 'Bot 1', hand: [] as any[], score: 0, isHuman: false, team: 1 },
        { id: 2, name: 'Compañero', hand: [] as any[], score: 0, isHuman: false, team: 0 },
        { id: 3, name: 'Bot 3', hand: [] as any[], score: 0, isHuman: false, team: 1 }
    ];
    
    let manoStarter = 0;
    let currentPlayerIndex = 0;
    let roundNumber = 0; // 0, 1, 2
    let playedCardsThisRound: any[] = [];
    let roundWinners: ('tie' | number)[] = [];
    let gameScore = [0, 0];
    let messageQueue: string[] = [];
    let messageTimer: NodeJS.Timeout | null = null;
    let gamePaused = false;


    // --- Elementos del DOM ---
    const getEl = (id: string) => document.getElementById(id);
    const queryElAll = (selector: string) => document.querySelectorAll(selector);

    const messageBox = getEl('message-box');
    const scoreTeam0El = getEl('score-team-0');
    const scoreTeam1El = getEl('score-team-1');
    const playerElements = queryElAll('.player');
    const actionButtons = {
        envido: getEl('btn-envido'),
        truco: getEl('btn-truco'),
        quiero: getEl('btn-quiero'),
        noQuiero: getEl('btn-no-quiero'),
    };
    
    const showMessage = (msg: string, duration = 2500) => {
        if (messageBox) {
            messageBox.textContent = msg;
            messageBox.style.opacity = '1';
            setTimeout(() => {
                if (messageBox.textContent === msg) {
                    messageBox.style.opacity = '0';
                }
            }, duration);
        }
    };

    const updateScores = () => {
        if(scoreTeam0El) scoreTeam0El.textContent = gameScore[0].toString();
        if(scoreTeam1El) scoreTeam1El.textContent = gameScore[1].toString();
    };

    const updateCurrentPlayerUI = () => {
        playerElements.forEach((el, index) => {
            if (index === currentPlayerIndex) {
                el.classList.add('current-turn');
            } else {
                el.classList.remove('current-turn');
            }
        });
    };
    
    const createCardElement = (card: any, isFaceUp = true) => {
        const cardEl = document.createElement('div');
        cardEl.className = `card ${isFaceUp ? suitColors[card.suit] : 'card-back'}`;
        if (isFaceUp) {
            const cornerTopLeft = document.createElement('div');
            cornerTopLeft.className = 'card-corner top-left';
            cornerTopLeft.innerHTML = `<span>${card.name}</span><br/><span>${suitSymbols[card.suit]}</span>`;

            const cornerBottomRight = document.createElement('div');
            cornerBottomRight.className = 'card-corner bottom-right';
            cornerBottomRight.innerHTML = `<span>${card.name}</span><br/><span>${suitSymbols[card.suit]}</span>`;

            const center = document.createElement('div');
            center.className = 'card-center';
            center.innerHTML = `<span class="suit">${suitSymbols[card.suit]}</span>`;
            
            cardEl.appendChild(cornerTopLeft);
            cardEl.appendChild(center);
            cardEl.appendChild(cornerBottomRight);
        } else {
             cardEl.innerHTML = '🃏';
        }
        return cardEl;
    };
    
    const renderHands = () => {
        players.forEach((player, index) => {
            const handEl = document.querySelector(`#player-${index} .hand`);
            if (handEl) {
                handEl.innerHTML = '';
                player.hand.forEach(card => {
                    const cardEl = createCardElement(card, player.isHuman);
                    if (player.isHuman) {
                        cardEl.classList.add('my-card');
                        cardEl.onclick = () => {
                             if(currentPlayerIndex === index && !gamePaused) {
                                playCard(index, card);
                             }
                        };
                    }
                    handEl.appendChild(cardEl);
                });
            }
        });
    };

    const playCard = (playerIndex: number, card: any) => {
        const hand = players[playerIndex].hand;
        const cardInHandIndex = hand.findIndex(c => c.value === card.value && c.suit === card.suit);
        
        if (cardInHandIndex === -1) return;

        hand.splice(cardInHandIndex, 1);
        playedCardsThisRound.push({ playerIndex, card });

        renderHands();
        
        const playedCardEl = getEl(`played-card-${playerIndex}`);
        if(playedCardEl) {
            playedCardEl.innerHTML = '';
            playedCardEl.appendChild(createCardElement(card, true));
        }

        // Advance turn
        currentPlayerIndex = (currentPlayerIndex + 1) % 4;
        updateCurrentPlayerUI();

        if (playedCardsThisRound.length === 4) {
            evaluateRound();
        } else if (!players[currentPlayerIndex].isHuman) {
            setTimeout(botPlay, 1200);
        }
    };
    
    const botPlay = () => {
        if(players[currentPlayerIndex].isHuman || gamePaused) return;

        const hand = players[currentPlayerIndex].hand;
        if(hand.length > 0) {
            // Simple bot logic: play highest rank card available
            const cardToPlay = hand.sort((a,b) => b.rank - a.rank)[0];
            playCard(currentPlayerIndex, cardToPlay);
        }
    };

    const evaluateRound = () => {
        gamePaused = true;
        let highCardRank = -1;
        let winnerIndex = -1;
        let isTie = false;

        playedCardsThisRound.forEach(({ playerIndex, card }) => {
            const rank = card.rank;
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
            showMessage(`Ronda ${roundNumber + 1} es parda.`);
        } else {
            const winnerTeam = players[winnerIndex].team;
            roundWinners.push(winnerTeam);
            showMessage(`Equipo ${winnerTeam === 0 ? 'Nosotros' : 'Ellos'} gana la ronda ${roundNumber + 1}.`);
            currentPlayerIndex = winnerIndex; // Winner starts next round
        }

        roundNumber++;
        playedCardsThisRound = [];
        
        setTimeout(() => {
            // Clear played cards from UI after showing them
            queryElAll('.played-card').forEach(el => el.innerHTML = '');
            checkManoWinner();
        }, 2500);
    };

    const checkManoWinner = () => {
        const team0Wins = roundWinners.filter(w => w === 0).length;
        const team1Wins = roundWinners.filter(w => w === 1).length;

        let manoWinnerTeam: number | null = null;

        if (team0Wins >= 2) manoWinnerTeam = 0;
        else if (team1Wins >= 2) manoWinnerTeam = 1;
        else if (roundNumber >= 3 || (team0Wins + team1Wins + roundWinners.filter(w => w === 'tie').length) >= 3) {
            // If first round is a tie, winner of second wins the hand
            if(roundWinners[0] === 'tie') {
                manoWinnerTeam = roundWinners[1] !== 'tie' ? roundWinners[1] : players[manoStarter].team;
            } else {
                 manoWinnerTeam = roundWinners[0] as number;
            }
        }
        
        if (manoWinnerTeam !== null) {
            endMano(manoWinnerTeam);
        } else {
            // Start next round
            gamePaused = false;
            updateCurrentPlayerUI();
            if (!players[currentPlayerIndex].isHuman) {
                setTimeout(botPlay, 1200);
            }
        }
    };
    
    const endMano = (winnerTeam: number) => {
        const pointsWon = 1; // For now, just 1 point for the hand
        gameScore[winnerTeam] += pointsWon;
        updateScores();
        showMessage(`Equipo ${winnerTeam === 0 ? 'Nosotros' : 'Ellos'} gana la mano! (+${pointsWon} punto)`, 3000);
        
        setTimeout(() => {
            if (gameScore[0] >= 15 || gameScore[1] >= 15) {
                const winner = gameScore[0] > gameScore[1] ? 'Nosotros' : 'Ellos';
                showMessage(`¡JUEGO TERMINADO! Gana el equipo "${winner}"`, 10000);
                // Could restart game here
            } else {
                startNewMano();
            }
        }, 3000);
    };

    const createDeck = () => {
        const deck: any[] = [];
        for (const suit of suits) {
            for (const value in cardValues) {
                const rank = cardHierarchy[`${value}${suit}`];
                if (rank !== undefined) {
                    deck.push({
                        value: value,
                        suit: suit,
                        name: cardNames[value] || value,
                        rank: rank
                    });
                }
            }
        }
        return deck;
    };
    
    const shuffleDeck = (deck: any[]) => {
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        return deck;
    };

    const dealCards = () => {
        const deck = shuffleDeck(createDeck());
        players.forEach(p => {
            p.hand = deck.splice(0, 3);
        });
    };
    
    const startNewMano = () => {
        roundNumber = 0;
        roundWinners = [];
        playedCardsThisRound = [];
        
        manoStarter = (manoStarter + 1) % 4;
        currentPlayerIndex = manoStarter;
        
        dealCards();
        
        renderHands();
        gamePaused = false;
        updateCurrentPlayerUI();

        showMessage("Nueva mano...");

        if (!players[currentPlayerIndex].isHuman) {
            setTimeout(botPlay, 1200);
        }
    };

    const startGame = () => {
        gameScore = [0, 0];
        updateScores();
        showMessage('¡Empieza el juego de Truco! Se juega a 15 puntos.');
        startNewMano();
    };

    // Initialize game
    startGame();

  }, []);

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap');
        
        .truco-container * {
            box-sizing: border-box;
        }

        .truco-container {
            font-family: 'Inter', sans-serif;
            background: linear-gradient(135deg, #2c5237, #1c3620);
            color: #f0f0f0;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: calc(100vh - 120px);
            margin: 0;
            padding: 1rem;
            overflow: hidden;
            border-radius: var(--radius);
        }

        #game-container {
            width: 100%;
            max-width: 650px;
            position: relative;
            aspect-ratio: 1 / 1;
            padding-bottom: 50px;
        }

        #game-board {
            width: 100%;
            height: 100%;
            border-radius: 50%;
            background: rgba(0, 0, 0, 0.4);
            border: 8px solid #f0e68c;
            position: relative;
            box-shadow: 0 0 20px rgba(0, 0, 0, 0.8), inset 0 0 10px rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .player {
            position: absolute;
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
            gap: 10px;
            transition: all 0.3s ease;
        }
        
        #player-0 { bottom: -20px; left: 50%; transform: translateX(-50%); flex-direction: column-reverse; }
        #player-1 { top: 50%; left: -20px; transform: translateY(-50%); flex-direction: row-reverse; }
        #player-2 { top: -20px; left: 50%; transform: translateX(-50%); }
        #player-3 { top: 50%; right: -20px; transform: translateY(-50%); flex-direction: row; }

        .player-info {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 2px;
            background: rgba(0, 0, 0, 0.5);
            padding: 5px 10px;
            border-radius: 10px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
            transition: all 0.3s ease;
        }
        
        .player.current-turn .player-info {
            background: rgba(255, 215, 0, 0.3);
            box-shadow: 0 0 15px #ffd700;
            border-color: #ffd700;
        }
        
        .hand {
            display: flex;
            gap: 5px;
            min-height: calc(8vw * 1.5);
             max-height: 98px;
        }
        #player-1 .hand, #player-3 .hand {
            flex-direction: column;
        }

        .card {
            width: 8vw;
            height: calc(8vw * 1.5);
            max-width: 65px;
            max-height: 97.5px;
            background: #fff;
            border-radius: 8px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
            position: relative;
            transition: transform 0.2s, box-shadow 0.2s;
            overflow: hidden;
            border: 1px solid rgba(0,0,0,0.1);
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            align-items: center;
            padding: 5px;
            text-align: center;
        }

        .card.my-card { cursor: pointer; }
        .card.my-card:hover {
            transform: translateY(-10px) scale(1.1);
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.4);
            z-index: 10;
        }

        .card-back {
            background: linear-gradient(45deg, #8b0000, #b22222, #8b0000);
            background-size: 200% 200%;
            animation: moveGradient 5s ease infinite;
            border: 2px solid #f0e68c;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
            color: #f0e68c;
            text-shadow: 0 0 5px rgba(0,0,0,0.5);
        }

        @keyframes moveGradient {
            0% {background-position: 0% 50%;}
            50% {background-position: 100% 50%;}
            100% {background-position: 0% 50%;}
        }
        
        .card-corner {
            position: absolute;
            font-size: 0.6em;
            font-weight: bold;
            line-height: 1;
        }
        .card-corner.top-left { top: 5px; left: 5px; }
        .card-corner.bottom-right { bottom: 5px; right: 5px; transform: rotate(180deg); }

        .card-center {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-size: 1em;
            font-weight: bold;
            line-height: 1.2;
            flex-grow: 1;
        }
        
        .card .value { font-size: 1em; }
        .card .suit { font-size: 1.5em; }
        .card-oro { border-color: #D4AF37; color: #D4AF37; }
        .card-copa { border-color: #DC2626; color: #DC2626; }
        .card-espada { border-color: #4b5563; color: #111827; }
        .card-basto { border-color: #059669; color: #059669; }

        .played-card {
            width: 7vw;
            height: calc(7vw * 1.5);
            max-width: 55px;
            max-height: 82.5px;
            position: absolute;
            transform-origin: center;
            z-index: 5;
        }
        
        #played-card-0 { bottom: 25%; left: 50%; transform: translateX(-50%);}
        #played-card-1 { top: 50%; left: 25%; transform: translateY(-50%);}
        #played-card-2 { top: 25%; left: 50%; transform: translateX(-50%);}
        #played-card-3 { top: 50%; right: 25%; transform: translateY(-50%);}

        .table-center {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
        }

        #message-box {
            background: rgba(0, 0, 0, 0.7);
            padding: 10px 20px;
            border-radius: 20px;
            text-align: center;
            font-size: 1em;
            font-weight: bold;
            min-height: 50px;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: fadeIn 0.5s ease;
            max-width: 80%;
            transition: opacity 0.3s;
            opacity: 0;
        }
        
        .score-board {
            display: flex;
            gap: 20px;
            background: rgba(0, 0, 0, 0.5);
            padding: 10px 20px;
            border-radius: 10px;
        }
        .score-team {
            display: flex;
            flex-direction: column;
            align-items: center;
        }
        .score-points {
            font-size: 1.5em;
            font-weight: bold;
            color: #ffd700;
        }
        
        #actions-container {
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            gap: 15px;
            z-index: 20;
            justify-content: center;
            padding: 10px 0;
        }
        
        .action-btn {
            background-color: #ffd700;
            color: #1c3620;
            font-weight: bold;
            padding: 10px 20px;
            border: none;
            border-radius: 25px;
            cursor: pointer;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
            transition: transform 0.2s, box-shadow 0.2s;
            min-width: 120px;
        }
        .action-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 8px rgba(0, 0, 0, 0.4);
        }
        .action-btn:active {
            transform: translateY(0);
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
        }
        
        .hidden {
            display: none;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 600px) {
            .truco-container { padding: 0.5rem; }
            .card { width: 15vw; height: calc(15vw * 1.5); max-width: 55px; max-height: 82.5px; }
            .played-card { width: 12vw; height: calc(12vw * 1.5); max-width: 45px; max-height: 67.5px; }
            .hand { gap: 3px; min-height: 83px; }
            .player-info { padding: 5px; }
            .player-name, .player-score { font-size: 0.8em; }
            #message-box { font-size: 0.8em; padding: 8px 15px; }
            .score-points { font-size: 1.2em; }
            #actions-container { gap: 10px; bottom: 5px;}
            .action-btn { padding: 8px 15px; font-size: 0.9em; min-width: 90px; }
        }
      `}</style>
      <div className="truco-container">
        <div id="game-container">
            <div id="game-board">
                {/* Jugador 2 (arriba) */}
                <div id="player-2" className="player">
                    <div className="player-info">
                        <span className="player-name">Compañero</span>
                    </div>
                    <div className="hand"></div>
                </div>

                {/* Jugador 1 (izquierda) */}
                <div id="player-1" className="player">
                     <div className="player-info">
                        <span className="player-name">Bot 1</span>
                    </div>
                    <div className="hand"></div>
                </div>

                {/* Centro de la mesa */}
                <div className="table-center">
                    <div className="score-board">
                        <div className="score-team">
                            <span>Nosotros</span>
                            <span id="score-team-0" className="score-points">0</span>
                        </div>
                        <div className="score-team">
                            <span>Ellos</span>
                            <span id="score-team-1" className="score-points">0</span>
                        </div>
                    </div>
                    <div id="message-box"></div>
                </div>

                {/* Jugador 3 (derecha) */}
                <div id="player-3" className="player">
                    <div className="player-info">
                        <span className="player-name">Bot 3</span>
                    </div>
                    <div className="hand"></div>
                </div>
                
                {/* Cartas Jugadas */}
                <div id="played-card-0" className="played-card"></div>
                <div id="played-card-1" className="played-card"></div>
                <div id="played-card-2" className="played-card"></div>
                <div id="played-card-3" className="played-card"></div>
                
                {/* Jugador 0 (abajo - el usuario) */}
                <div id="player-0" className="player">
                    <div className="hand my-hand"></div>
                    <div className="player-info">
                        <span className="player-name">Tú</span>
                    </div>
                </div>
            </div>
        </div>
        
        {/* Botones de acciones */}
        <div id="actions-container">
            <button id="btn-envido" className="action-btn">Envido</button>
            <button id="btn-truco" className="action-btn">Truco</button>
            <button id="btn-quiero" className="action-btn response-btn hidden">Quiero</button>
            <button id="btn-no-quiero" className="action-btn response-btn no-quiero hidden">No Quiero</button>
        </div>
      </div>
    </>
  );
}
