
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
    let roundWinners: ('tie' | number | null)[] = [];
    let gameScore = [0, 0];
    let gamePaused = false;


    // --- Elementos del DOM ---
    const getEl = (id: string) => document.getElementById(id);
    const queryElAll = (selector: string) => document.querySelectorAll(selector);

    const messageBox = getEl('message-box');
    const scoreTeam0El = getEl('score-team-0');
    const scoreTeam1El = getEl('score-team-1');
    const playerElements = queryElAll('.player-area');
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

    const getCardSpritePosition = (card: any) => {
        const suitOrder: { [key: string]: number } = { 'oro': 0, 'copa': 1, 'espada': 2, 'basto': 3 };
        const valueOrder: { [key: string]: number } = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6, '10': 7, '11': 8, '12': 9 };
        
        const cardValue = card.value.toString();
        if (valueOrder[cardValue] === undefined || suitOrder[card.suit] === undefined) {
            return '0px 0px';
        }

        const xPos = valueOrder[cardValue] * -65;
        const yPos = suitOrder[card.suit] * -97.5; 
        
        return `${xPos}px ${yPos}px`;
    }
    
    const createCardElement = (card: any, isFaceUp = true) => {
        const cardEl = document.createElement('div');
        cardEl.className = 'card';
        if (isFaceUp) {
           cardEl.style.backgroundPosition = getCardSpritePosition(card);
        } else {
            cardEl.classList.add('card-back');
        }
        return cardEl;
    };
    
    const dealCards = () => {
        const deck = shuffleDeck(createDeck());
        players.forEach(p => {
            p.hand = deck.splice(0, 3);
        });
    };
    
    const updateScores = () => {
        if(scoreTeam0El) scoreTeam0El.textContent = gameScore[0].toString();
        if(scoreTeam1El) scoreTeam1El.textContent = gameScore[1].toString();
    };

    const updateCurrentPlayerUI = () => {
        playerElements.forEach((el, index) => {
            const playerId = parseInt(el.id.split('-')[1]);
             if (playerId === currentPlayerIndex) {
                el.classList.add('current-turn');
            } else {
                el.classList.remove('current-turn');
            }
        });
    };
    
    const renderHands = () => {
        players.forEach((player, index) => {
            const handEl = document.querySelector(`#player-area-${index} .hand`);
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

    const renderPlayedCards = () => {
        queryElAll('.played-card-slot').forEach(slot => {
            slot.innerHTML = '';
        });
        
        playedCardsThisRound.forEach(({ playerIndex, card }) => {
            const playedCardSlot = getEl(`played-card-${playerIndex}`);
            if (playedCardSlot) {
                playedCardSlot.innerHTML = '';
                playedCardSlot.appendChild(createCardElement(card, true));
            }
        });
    };

    const playCard = (playerIndex: number, card: any) => {
        if (playerIndex !== currentPlayerIndex || gamePaused) return;

        const hand = players[playerIndex].hand;
        const cardInHandIndex = hand.findIndex(c => c.value === card.value && c.suit === card.suit);
        
        if (cardInHandIndex === -1) return;

        hand.splice(cardInHandIndex, 1);
        playedCardsThisRound.push({ playerIndex, card });

        renderHands();
        renderPlayedCards();
        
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
            roundWinners[roundNumber] = 'tie';
            showMessage(`Ronda ${roundNumber + 1} es parda.`);
        } else {
            const winnerTeam = players[winnerIndex].team;
            roundWinners[roundNumber] = winnerTeam;
            showMessage(`Equipo ${winnerTeam === 0 ? 'Nosotros' : 'Ellos'} gana la ronda ${roundNumber + 1}.`);
            currentPlayerIndex = winnerIndex;
        }
        
        setTimeout(() => {
            roundNumber++;
            checkManoWinner();
        }, 2500);
    };

    const checkManoWinner = () => {
        const team0Wins = roundWinners.filter(w => w === 0).length;
        const team1Wins = roundWinners.filter(w => w === 1).length;

        let manoWinnerTeam: number | null = null;
        let finished = false;

        if (team0Wins >= 2) {
            manoWinnerTeam = 0;
            finished = true;
        } else if (team1Wins >= 2) {
            manoWinnerTeam = 1;
            finished = true;
        } else if (roundWinners.filter(w => w !== null).length >= 3) {
            if (roundWinners[0] === 'tie') {
                 manoWinnerTeam = roundWinners[1] !== 'tie' ? (roundWinners[1] as number) : players[manoStarter].team;
            } else if (team0Wins > team1Wins) {
                manoWinnerTeam = 0;
            } else if (team1Wins > team0Wins) {
                manoWinnerTeam = 1;
            } else {
                manoWinnerTeam = players[manoStarter].team;
            }
            finished = true;
        }
        
        if (finished) {
            endMano(manoWinnerTeam as number);
        } else {
            gamePaused = false;
            playedCardsThisRound = [];
            renderPlayedCards();
            updateCurrentPlayerUI();
            if (!players[currentPlayerIndex].isHuman) {
                setTimeout(botPlay, 1200);
            }
        }
    };
    
    const endMano = (winnerTeam: number) => {
        const pointsWon = 1; 
        gameScore[winnerTeam] += pointsWon;
        updateScores();
        showMessage(`Equipo ${winnerTeam === 0 ? 'Nosotros' : 'Ellos'} gana la mano! (+${pointsWon} punto)`, 3000);
        
        setTimeout(() => {
            if (gameScore[0] >= 15 || gameScore[1] >= 15) {
                const winner = gameScore[0] >= 15 ? 'Nosotros' : 'Ellos';
                showMessage(`¡JUEGO TERMINADO! Gana el equipo "${winner}"`, 10000);
            } else {
                startNewMano();
            }
        }, 3000);
    };

    const startNewMano = () => {
        roundNumber = 0;
        roundWinners = [null, null, null];
        playedCardsThisRound = [];
        
        manoStarter = (manoStarter + 1) % 4;
        currentPlayerIndex = manoStarter;
        
        dealCards();
        
        renderHands();
        renderPlayedCards();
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

    startGame();

  }, []);

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap');
        
        .truco-container {
            font-family: 'Inter', sans-serif;
            background: linear-gradient(135deg, #2c5237, #1e3a24);
            color: #f0f0f0;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 100%;
            height: calc(100vh - 8rem);
            min-height: 500px;
            margin: 0;
            padding: 1rem;
            overflow: hidden;
            border-radius: var(--radius);
        }

        #game-board {
            width: 100%;
            height: 100%;
            max-width: 90vmin;
            max-height: 90vmin;
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            align-items: center;
        }

        .top-row, .bottom-row {
            width: 100%;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        .middle-row {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-grow: 1;
        }

        .player-area {
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
            gap: 8px;
            transition: all 0.3s ease;
            padding: 8px;
            border-radius: 12px;
            min-width: 80px;
            flex-shrink: 1;
        }
        
        .player-area.current-turn {
            background: rgba(255, 215, 0, 0.2);
            box-shadow: 0 0 15px rgba(255, 215, 0, 0.5);
        }

        #player-area-1 .hand, #player-area-3 .hand {
            display: flex;
            flex-direction: column;
            gap: 5px;
        }
        #player-area-0 .hand { flex-direction: row; }
        #player-area-2 .hand { flex-direction: row; }


        .player-info {
            font-weight: bold;
            font-size: 0.7rem;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
        }

        .hand {
            display: flex;
            gap: 5px;
            min-height: 80px;
            align-items: center;
        }
        
        .card {
            width: 50px;
            height: 75px;
            background-color: #fff;
            background-image: url('https://i.ibb.co/L065VjL/cards-esp.png');
            background-size: calc(10 * 65px) calc(4 * 97.5px);
            background-repeat: no-repeat;
            transform: scale(0.77);
            transform-origin: top left;
            border-radius: 8px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
            transition: transform 0.2s, box-shadow 0.2s;
            border: 1px solid rgba(0,0,0,0.2);
        }

        .card.my-card { cursor: pointer; }
        .card.my-card:hover {
            transform: translateY(-10px) scale(0.85);
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.4);
            z-index: 10;
        }

        .card-back {
             background-image: url('https://i.ibb.co/L065VjL/cards-esp.png');
             background-position: -585px -292.5px; /* Position of the back of the card in the sprite */
        }
        
        .table-center-area {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 1rem;
            flex-grow: 1;
            min-width: 150px;
        }
        
        .played-cards-grid {
            position: relative;
            width: 150px;
            height: 200px;
            background: rgba(0, 0, 0, 0.4);
            border-radius: 24px;
            border: 4px solid #f0e68c;
        }

        .played-card-slot {
            position: absolute;
            transform: translate(-50%, -50%);
        }
        
        .played-card-slot .card {
             width: 50px;
             height: 75px;
        }

        #played-card-0 { top: 75%; left: 50%; }
        #played-card-1 { top: 50%; left: 25%; }
        #played-card-2 { top: 25%; left: 50%; }
        #played-card-3 { top: 50%; left: 75%; }
        
        #message-box {
            position: absolute;
            bottom: -50px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.7);
            padding: 8px 16px;
            border-radius: 20px;
            text-align: center;
            font-size: 0.9em;
            font-weight: bold;
            min-height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: opacity 0.3s;
            opacity: 0;
            z-index: 50;
        }
        
        .score-board {
            display: flex;
            flex-direction: column;
            gap: 8px;
            background: rgba(0, 0, 0, 0.5);
            padding: 8px 12px;
            border-radius: 10px;
            font-size: 0.9em;
        }
        .score-team {
            display: flex;
            justify-content: space-between;
            gap: 1rem;
        }
        .score-points {
            font-size: 1.1em;
            font-weight: bold;
            color: #ffd700;
        }
        
        #actions-container {
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            gap: 10px;
            z-index: 20;
            justify-content: center;
            padding: 10px 0;
            width: 100%;
        }
        
        .action-btn {
            background-color: #ffd700;
            color: #1c3620;
            font-weight: bold;
            padding: 8px 16px;
            border: none;
            border-radius: 25px;
            cursor: pointer;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
            transition: transform 0.2s, box-shadow 0.2s;
            font-size: 0.9em;
        }
        .action-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 8px rgba(0, 0, 0, 0.4);
        }
        
        .hidden {
            display: none !important;
        }
      `}</style>
      <div id="game-container" className="truco-container">
        <div id="game-board">
            <div className="top-row">
                 <div id="player-area-2" className="player-area">
                    <div className="player-info">Compañero</div>
                    <div className="hand"></div>
                </div>
            </div>

            <div className="middle-row">
                <div id="player-area-1" className="player-area">
                    <div className="player-info">Bot 1</div>
                    <div className="hand"></div>
                </div>
                
                <div className="table-center-area">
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
                    <div className="played-cards-grid">
                        <div id="played-card-0" className="played-card-slot"></div>
                        <div id="played-card-1" className="played-card-slot"></div>
                        <div id="played-card-2" className="played-card-slot"></div>
                        <div id="played-card-3" className="played-card-slot"></div>
                         <div id="message-box"></div>
                    </div>
                </div>

                <div id="player-area-3" className="player-area">
                    <div className="player-info">Bot 3</div>
                    <div className="hand"></div>
                </div>
            </div>

            <div className="bottom-row">
                <div id="player-area-0" className="player-area">
                    <div className="hand my-hand"></div>
                    <div className="player-info">Tú</div>
                </div>
            </div>
        </div>
      </div>
        
      <div id="actions-container">
          <button id="btn-envido" className="action-btn">Envido</button>
          <button id="btn-truco" className="action-btn">Truco</button>
          <button id="btn-quiero" className="action-btn response-btn hidden">Quiero</button>
          <button id="btn-no-quiero" className="action-btn response-btn no-quiero hidden">No Quiero</button>
      </div>
    </>
  );
}
