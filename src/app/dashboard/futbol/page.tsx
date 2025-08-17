
"use client"

import { useEffect } from 'react';
import Head from 'next/head';

export default function FutbolPage() {
  useEffect(() => {
    // Logic to handle mobile nav, section switching, and data loading
    let currentSection = 'tutorial';
    let mobileNavOpen = false;
    let userData = {
        predictions: {},
        podiumPrediction: {},
        totalPoints: 0,
        exactResults: 0,
        totalPredictions: 0,
        position: null
    };

    const currentMatches = [
        { id: 'match_1', homeTeam: 'Defensa y Justicia', awayTeam: "Newell's Old Boys", homeShort: 'DYJ', awayShort: 'NOB', time: '14:00', stadium: 'Estadio Norberto Tomaghello', status: 'live', result: null },
        { id: 'match_2', homeTeam: 'Gimnasia La Plata', awayTeam: 'Lanús', homeShort: 'GLP', awayShort: 'LAN', time: '14:00', stadium: 'Estadio Juan Carmelo Zerillo', status: 'live', result: null },
        { id: 'match_3', homeTeam: 'Central Córdoba', awayTeam: 'Barracas Central', homeShort: 'CTR', awayShort: 'BAR', time: '16:15', stadium: 'Estadio Único Madre de Ciudades', status: 'live', result: null },
        { id: 'match_4', homeTeam: 'Banfield', awayTeam: 'Estudiantes', homeShort: 'BAN', awayShort: 'EST', time: '21:15', stadium: 'Estadio Florencio Sola', status: 'scheduled', result: null }
    ];

    const rankingData = [
        { position: 1, name: 'María González', points: 1456, exactResults: 31, successRate: 78, lastFive: [12, 5, 12, 5, 0] },
        { position: 2, name: 'Carlos Martínez', points: 1389, exactResults: 29, successRate: 75, lastFive: [5, 12, 0, 5, 12] },
        { position: 3, name: 'Ana Rodríguez', points: 1334, exactResults: 28, successRate: 74, lastFive: [12, 0, 5, 12, 5] },
        { position: 4, name: 'Luis Fernández', points: 1298, exactResults: 26, successRate: 72, lastFive: [5, 5, 12, 0, 5] },
        { position: 5, name: 'Patricia López', points: 1276, exactResults: 25, successRate: 71, lastFive: [0, 12, 5, 5, 12] },
        { position: 6, name: 'Roberto Silva', points: 1265, exactResults: 24, successRate: 70, lastFive: [12, 5, 0, 12, 5] },
        { position: 7, name: 'Juan Pérez (Tú)', points: 1247, exactResults: 23, successRate: 67, lastFive: [5, 0, 12, 5, 0], isUser: true },
        { position: 8, name: 'Sofia Jiménez', points: 1198, exactResults: 22, successRate: 65, lastFive: [0, 5, 5, 12, 5] },
        { position: 9, name: 'Miguel Torres', points: 1156, exactResults: 21, successRate: 63, lastFive: [5, 12, 0, 5, 0] },
        { position: 10, name: 'Carmen Ruiz', points: 1089, exactResults: 19, successRate: 61, lastFive: [12, 0, 5, 0, 5] }
    ];

    const toggleMobileNav = () => {
        mobileNavOpen = !mobileNavOpen;
        const mobileNav = document.querySelector('.mobile-nav');
        const hamburger = document.querySelector('.hamburger');
        if (mobileNavOpen) {
            mobileNav?.classList.add('active');
            hamburger?.classList.add('active');
            document.body.style.overflow = 'hidden';
        } else {
            mobileNav?.classList.remove('active');
            hamburger?.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    };
    window.toggleMobileNav = toggleMobileNav

    const showSection = (sectionId) => {
        document.querySelectorAll('.section-content').forEach(section => section.classList.add('hidden'));
        document.getElementById(sectionId)?.classList.remove('hidden');
        document.querySelectorAll('.nav-button').forEach(button => button.classList.remove('active'));
        document.querySelector(`.nav-button[onclick="showSection('${sectionId}')"]`)?.classList.add('active');
        if (mobileNavOpen) toggleMobileNav();
    };
    window.showSection = showSection

    const createMatchCard = (match) => {
        const div = document.createElement('div');
        div.className = 'match-card bg-white rounded-lg p-4 sm:p-6 border-l-4 border-purple-500';
        const statusClass = { 'live': 'match-status-live', 'scheduled': 'match-status-scheduled', 'finished': 'match-status-finished' };
        const statusText = { 'live': '🔴 EN VIVO', 'scheduled': '⏰ PROGRAMADO', 'finished': '✅ FINALIZADO' };
        const prediction = userData.predictions[match.id];
        const isPredictionSaved = prediction !== undefined;
        div.innerHTML = `
            <div class="flex flex-col space-y-4">
                <div class="flex items-center justify-between">
                    <div class="text-center min-w-0 flex-1">
                        <div class="font-bold text-blue-800 text-base sm:text-lg">${match.homeShort}</div>
                        <div class="text-xs sm:text-sm text-gray-600 truncate">${match.homeTeam}</div>
                    </div>
                    <div class="text-lg sm:text-2xl font-bold text-gray-400 mx-4">VS</div>
                    <div class="text-center min-w-0 flex-1">
                        <div class="font-bold text-red-800 text-base sm:text-lg">${match.awayShort}</div>
                        <div class="text-xs sm:text-sm text-gray-600 truncate">${match.awayTeam}</div>
                    </div>
                </div>
                <div class="flex items-center justify-center space-x-3">
                    <input type="number" class="prediction-input ${isPredictionSaved ? 'saved-prediction' : ''}" placeholder="0" min="0" max="9" data-match="${match.id}" data-team="home" value="${prediction ? prediction.home : ''}" ${match.status === 'live' ? 'disabled' : ''}>
                    <span class="text-gray-400 font-bold text-xl">-</span>
                    <input type="number" class="prediction-input ${isPredictionSaved ? 'saved-prediction' : ''}" placeholder="0" min="0" max="9" data-match="${match.id}" data-team="away" value="${prediction ? prediction.away : ''}" ${match.status === 'live' ? 'disabled' : ''}>
                    <button class="btn-primary text-white px-4 py-2 rounded-lg text-sm font-semibold ml-3" onclick="savePrediction('${match.id}')" ${match.status === 'live' ? 'disabled' : ''}>
                        <i class="fas fa-save mr-1"></i>
                        <span class="hidden sm:inline">${isPredictionSaved ? 'Actualizar' : 'Guardar'}</span>
                        <span class="sm:hidden">💾</span>
                    </button>
                </div>
                <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs sm:text-sm space-y-2 sm:space-y-0">
                    <div class="text-gray-500 truncate">
                        <i class="fas fa-stadium mr-1"></i> ${match.time} - ${match.stadium}
                    </div>
                    <div class="${statusClass[match.status]} text-white px-3 py-1 rounded-full text-xs font-bold">
                        ${statusText[match.status]}
                    </div>
                </div>
            </div>
        `;
        return div;
    };

    const renderCurrentMatches = () => {
        const container = document.getElementById('current-matches');
        if(!container) return;
        container.innerHTML = '';
        currentMatches.forEach(match => container.appendChild(createMatchCard(match)));
    };

    const saveUserData = () => localStorage.setItem('encafutbol_userdata', JSON.stringify(userData));

    const loadUserData = () => {
        const saved = localStorage.getItem('encafutbol_userdata');
        if (saved) userData = { ...userData, ...JSON.parse(saved) };
    };

    const updateSavedPredictions = () => {
        const container = document.getElementById('saved-predictions');
        if(!container) return;
        const predictions = Object.keys(userData.predictions);
        if (predictions.length === 0) {
            container.innerHTML = 'No tienes predicciones guardadas aún. ¡Haz tu primer pronóstico!';
            return;
        }
        let html = '<div class="grid sm:grid-cols-2 gap-3 sm:gap-4">';
        predictions.forEach(matchId => {
            const match = currentMatches.find(m => m.id === matchId);
            const prediction = userData.predictions[matchId];
            if (match) {
                html += `<div class="bg-white rounded-lg p-3 sm:p-4 border-l-4 border-green-500">
                    <div class="font-semibold text-gray-800 text-sm sm:text-base">${match.homeTeam} vs ${match.awayTeam}</div>
                    <div class="text-lg font-bold text-green-600">${prediction.home} - ${prediction.away}</div>
                    <div class="text-xs text-gray-500">Guardado: ${new Date(prediction.timestamp).toLocaleString()}</div>
                </div>`;
            }
        });
        html += '</div>';
        container.innerHTML = html;
    };
    
    window.savePrediction = (matchId) => {
        const homeInput = document.querySelector(`input[data-match="${matchId}"][data-team="home"]`) as HTMLInputElement;
        const awayInput = document.querySelector(`input[data-match="${matchId}"][data-team="away"]`) as HTMLInputElement;
        if(!homeInput || !awayInput) return;
        const homeGoals = parseInt(homeInput.value) || 0;
        const awayGoals = parseInt(awayInput.value) || 0;
        userData.predictions[matchId] = { home: homeGoals, away: awayGoals, timestamp: new Date().toISOString() };
        homeInput.classList.add('saved-prediction');
        awayInput.classList.add('saved-prediction');
        saveUserData();
        showNotification('¡Predicción guardada exitosamente!', 'success');
        const button = homeInput.closest('.match-card')?.querySelector('button');
        if(button) button.innerHTML = '<i class="fas fa-check mr-1"></i><span class="hidden sm:inline">Actualizar</span><span class="sm:hidden">✓</span>';
        updateSavedPredictions();
    };

    const renderRanking = () => {
        const tbody = document.getElementById('ranking-body');
        if(!tbody) return;
        tbody.innerHTML = '';
        rankingData.forEach(player => {
            const row = document.createElement('tr');
            row.className = player.isUser ? 'bg-blue-50 border-l-4 border-blue-500' : '';
            const lastFiveHtml = player.lastFive.map(points => {
                const color = points === 12 ? 'bg-green-500' : points === 5 ? 'bg-yellow-500' : points === 2 ? 'bg-orange-500' : 'bg-red-500';
                return `<span class="${color} text-white text-xs px-1 sm:px-2 py-1 rounded mr-1">${points}</span>`;
            }).join('');
            row.innerHTML = `
                <td class="p-2 sm:p-4 font-bold ${player.position <= 3 ? 'text-yellow-600' : player.isUser ? 'text-blue-600' : ''}">${player.position}°</td>
                <td class="p-2 sm:p-4 ${player.isUser ? 'font-bold text-blue-800' : ''}">${player.isUser ? '<i class="fas fa-user mr-2"></i>' : ''}${player.name}</td>
                <td class="p-2 sm:p-4 text-center font-bold">${player.points.toLocaleString()}</td>
                <td class="p-2 sm:p-4 text-center hidden sm:table-cell">${player.exactResults}</td>
                <td class="p-2 sm:p-4 text-center hidden sm:table-cell">${player.successRate}%</td>
                <td class="p-2 sm:p-4 text-center hidden lg:table-cell">${lastFiveHtml}</td>
            `;
            tbody.appendChild(row);
        });
    };

    const updatePodiumDisplay = () => {
        const container = document.getElementById('current-podium-prediction');
        if(!container) return;
        const podium = userData.podiumPrediction;
        if (Object.keys(podium).length === 0) {
            container.innerHTML = 'Aún no has hecho tu predicción del podio final.';
            return;
        }
        const teamNames = { 'river': 'River Plate', 'boca': 'Boca Juniors', 'racing': 'Racing', 'estudiantes': 'Estudiantes', 'velez': 'Vélez', 'talleres': 'Talleres', 'san-lorenzo': 'San Lorenzo', 'independiente': 'Independiente' };
        let html = '<div class="space-y-2">';
        for (let i = 1; i <= 4; i++) {
            const team = podium[i];
            if (team) {
                const emoji = i === 1 ? '🥇' : i === 2 ? '🥈' : i === 3 ? '🥉' : '4️⃣';
                html += `<div class="flex items-center space-x-2"><span>${emoji}</span><span class="font-semibold text-sm sm:text-base">${teamNames[team]}</span></div>`;
            }
        }
        html += '</div>';
        container.innerHTML = html;
    };
    
    window.savePodiumPrediction = () => {
        const selects = document.querySelectorAll('.podio-select');
        const podium = {};
        let isValid = true;
        const selectedTeams = [];
        selects.forEach(select => {
            const position = (select as HTMLElement).dataset.position;
            const team = (select as HTMLSelectElement).value;
            if (!team) {
                isValid = false;
                return;
            }
            if (selectedTeams.includes(team)) {
                showNotification('No puedes seleccionar el mismo equipo en múltiples posiciones', 'error');
                isValid = false;
                return;
            }
            selectedTeams.push(team);
            podium[position] = team;
        });
        if (!isValid) {
            if (selectedTeams.length !== selects.length) {
                showNotification('Debes completar todas las posiciones del podio', 'error');
            }
            return;
        }
        userData.podiumPrediction = podium;
        saveUserData();
        updatePodiumDisplay();
        showNotification('¡Predicción del podio guardada exitosamente!', 'success');
    };

    const loadPodiumPrediction = () => {
        const podium = userData.podiumPrediction;
        Object.keys(podium).forEach(position => {
            const select = document.querySelector(`.podio-select[data-position="${position}"]`) as HTMLSelectElement;
            if (select) select.value = podium[position];
        });
        updatePodiumDisplay();
    };

    const updateUserStats = () => {
        const userRanking = rankingData.find(player => player.isUser);
        if (userRanking) {
            document.getElementById('total-points').textContent = userRanking.points.toLocaleString();
            document.getElementById('exact-results').textContent = userRanking.exactResults.toString();
            document.getElementById('current-position').textContent = userRanking.position + '°';
            document.getElementById('success-rate').textContent = userRanking.successRate + '%';
        }
    };

    const showNotification = (message, type = 'info') => {
        const notification = document.createElement('div');
        notification.className = `notification px-4 sm:px-6 py-3 sm:py-4 rounded-lg text-white font-semibold shadow-lg ${type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500'}`;
        notification.innerHTML = `<div class="flex items-center space-x-2"><i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i><span class="text-sm sm:text-base">${message}</span></div>`;
        document.body.appendChild(notification);
        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => document.body.contains(notification) && document.body.removeChild(notification), 300);
        }, 3000);
    };

    const updateLiveScores = () => {
        currentMatches.forEach(match => {
            if (match.status === 'live' && match.liveScore) {
                const matchCard = document.querySelector(`input[data-match="${match.id}"]`);
                if (matchCard) {
                    const statusDiv = matchCard.closest('.match-card').querySelector('[class*="match-status"]');
                    if (statusDiv) statusDiv.innerHTML = `🔴 EN VIVO ${match.liveScore.home}-${match.liveScore.away}`;
                }
            }
        });
    };

    const intervalId = setInterval(() => {
        const liveMatches = currentMatches.filter(match => match.status === 'live');
        liveMatches.forEach(match => {
            if (Math.random() < 0.1) {
                if (!match.liveScore) match.liveScore = { home: 0, away: 0 };
                if (Math.random() < 0.5) match.liveScore.home += 1; else match.liveScore.away += 1;
                if (currentSection === 'jugar') updateLiveScores();
            }
        });
    }, 5000);
    
    document.addEventListener('click', function(e) {
        const mobileNav = document.querySelector('.mobile-nav');
        const hamburger = document.querySelector('.hamburger');
        if (mobileNavOpen && !mobileNav.contains(e.target) && !hamburger.contains(e.target)) {
            toggleMobileNav();
        }
    });

    loadUserData();
    renderCurrentMatches();
    renderRanking();
    updateUserStats();
    loadPodiumPrediction();

    return () => {
      clearInterval(intervalId);
      // cleanup event listeners and global functions
      window.toggleMobileNav = undefined;
      window.showSection = undefined;
      window.savePrediction = undefined;
      window.savePodiumPrediction = undefined;
    };
  }, []);

  return (
    <>
      <Head>
        <title>EncaFutbol - Juego de Pronósticos Liga Argentina 2025</title>
        <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" />
      </Head>
      <div dangerouslySetInnerHTML={{ __html: `
        <style>
          body { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
          .card-hover { transition: all 0.3s ease; }
          .card-hover:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); }
          .gradient-text { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
          .btn-primary { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); transition: all 0.3s ease; }
          .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4); }
          .pulse-animation { animation: pulse 2s infinite; }
          @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
          .team-card { background: linear-gradient(45deg, #f8fafc, #e2e8f0); border-left: 4px solid #667eea; }
          .points-card { background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%); }
          .points-card-yellow { background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); }
          .points-card-orange { background: linear-gradient(135deg, #fb923c 0%, #ea580c 100%); }
          .points-card-red { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); }
          .nav-button { transition: all 0.3s ease; cursor: pointer; touch-action: manipulation; }
          .nav-button:hover { background: rgba(255, 255, 255, 0.2); }
          .nav-button.active { background: rgba(255, 255, 255, 0.3); border-bottom: 3px solid white; }
          .match-card { transition: all 0.3s ease; }
          .match-card:hover { transform: translateY(-1px); box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); }
          .prediction-input { width: 48px; height: 48px; text-align: center; border: 2px solid #e5e7eb; border-radius: 12px; font-weight: bold; font-size: 18px; touch-action: manipulation; }
          .prediction-input:focus { border-color: #667eea; outline: none; box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1); }
          .saved-prediction { border-color: #22c55e; background-color: #f0fdf4; }
          .match-status-live { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); animation: pulse 2s infinite; }
          .match-status-scheduled { background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%); }
          .match-status-finished { background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); }
          .ranking-podium { background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); }
          .ranking-silver { background: linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%); }
          .ranking-bronze { background: linear-gradient(135deg, #fb923c 0%, #ea580c 100%); }
          @media (max-width: 768px) {
            .mobile-nav { position: fixed; top: 0; left: 0; right: 0; z-index: 50; transform: translateY(-100%); transition: transform 0.3s ease; }
            .mobile-nav.active { transform: translateY(0); }
            .prediction-input { width: 44px; height: 44px; font-size: 16px; }
            .match-card { margin-bottom: 1rem; }
            .hamburger { cursor: pointer; z-index: 60; }
            .hamburger span { display: block; width: 25px; height: 3px; background: white; margin: 5px 0; transition: 0.3s; }
            .hamburger.active span:nth-child(1) { transform: rotate(-45deg) translate(-5px, 6px); }
            .hamburger.active span:nth-child(2) { opacity: 0; }
            .hamburger.active span:nth-child(3) { transform: rotate(45deg) translate(-5px, -6px); }
            .table-responsive { font-size: 12px; }
            .table-responsive th, .table-responsive td { padding: 8px 4px; }
          }
          @media (max-width: 640px) {
            .prediction-input { width: 40px; height: 40px; font-size: 14px; }
            .points-card { padding: 1rem; }
            .points-card .text-4xl { font-size: 2rem; }
          }
          .notification { position: fixed; top: 20px; right: 20px; z-index: 100; transform: translateX(100%); transition: transform 0.3s ease; }
          .notification.show { transform: translateX(0); }
          @media (max-width: 640px) { .notification { top: 10px; right: 10px; left: 10px; right: 10px; } }
        </style>
        <div class="min-h-screen">
          <div class="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white bg-opacity-20 backdrop-blur-sm">
              <div class="flex items-center justify-between p-4">
                  <div class="flex items-center">
                      <div class="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center mr-3">
                          <i class="fas fa-futbol text-purple-600 text-lg"></i>
                      </div>
                      <h1 class="text-xl font-bold text-white">EncaFutbol</h1>
                  </div>
                  <div class="hamburger" onclick="toggleMobileNav()">
                      <span></span><span></span><span></span>
                  </div>
              </div>
          </div>
          <nav class="mobile-nav lg:hidden bg-white bg-opacity-95 backdrop-blur-sm">
              <div class="pt-20 pb-6 px-6">
                  <div class="space-y-2">
                      <button class="nav-button-mobile w-full text-left px-4 py-3 rounded-xl text-gray-800 font-semibold flex items-center" onclick="showSection('tutorial')"><i class="fas fa-graduation-cap mr-3 w-5"></i>Tutorial</button>
                      <button class="nav-button-mobile w-full text-left px-4 py-3 rounded-xl text-gray-800 font-semibold flex items-center" onclick="showSection('jugar')"><i class="fas fa-gamepad mr-3 w-5"></i>Jugar</button>
                      <button class="nav-button-mobile w-full text-left px-4 py-3 rounded-xl text-gray-800 font-semibold flex items-center" onclick="showSection('ranking')"><i class="fas fa-trophy mr-3 w-5"></i>Ranking</button>
                      <button class="nav-button-mobile w-full text-left px-4 py-3 rounded-xl text-gray-800 font-semibold flex items-center" onclick="showSection('podio')"><i class="fas fa-medal mr-3 w-5"></i>Podio Final</button>
                      <button class="nav-button-mobile w-full text-left px-4 py-3 rounded-xl text-gray-800 font-semibold flex items-center" onclick="showSection('estadisticas')"><i class="fas fa-chart-line mr-3 w-5"></i>Mis Stats</button>
                  </div>
              </div>
          </nav>
          <div class="container mx-auto px-4 sm:px-6 py-4 sm:py-8 max-w-6xl pt-20 lg:pt-8">
              <header class="text-center mb-6 sm:mb-8 hidden lg:block">
                  <div class="inline-flex items-center justify-center w-16 sm:w-20 h-16 sm:h-20 bg-white rounded-full shadow-lg mb-4 sm:mb-6 pulse-animation"><i class="fas fa-futbol text-3xl sm:text-4xl text-purple-600"></i></div>
                  <h1 class="text-3xl sm:text-5xl font-bold text-white mb-4">EncaFutbol 2025</h1>
                  <p class="text-lg sm:text-xl text-white opacity-90 max-w-2xl mx-auto px-4">El juego de pronósticos más emocionante de la Liga Profesional Argentina</p>
              </header>
              <nav class="mb-6 sm:mb-8 hidden lg:block">
                  <div class="bg-white bg-opacity-20 rounded-2xl p-2 backdrop-blur-sm">
                      <div class="flex flex-wrap justify-center space-x-1 sm:space-x-2">
                          <button class="nav-button active px-3 sm:px-6 py-2 sm:py-3 rounded-xl text-white font-semibold text-sm sm:text-base" onclick="showSection('tutorial')"><i class="fas fa-graduation-cap mr-1 sm:mr-2"></i>Tutorial</button>
                          <button class="nav-button px-3 sm:px-6 py-2 sm:py-3 rounded-xl text-white font-semibold text-sm sm:text-base" onclick="showSection('jugar')"><i class="fas fa-gamepad mr-1 sm:mr-2"></i>Jugar</button>
                          <button class="nav-button px-3 sm:px-6 py-2 sm:py-3 rounded-xl text-white font-semibold text-sm sm:text-base" onclick="showSection('ranking')"><i class="fas fa-trophy mr-1 sm:mr-2"></i>Ranking</button>
                          <button class="nav-button px-3 sm:px-6 py-2 sm:py-3 rounded-xl text-white font-semibold text-sm sm:text-base" onclick="showSection('podio')"><i class="fas fa-medal mr-1 sm:mr-2"></i>Podio Final</button>
                          <button class="nav-button px-3 sm:px-6 py-2 sm:py-3 rounded-xl text-white font-semibold text-sm sm:text-base" onclick="showSection('estadisticas')"><i class="fas fa-chart-line mr-1 sm:mr-2"></i>Mis Stats</button>
                      </div>
                  </div>
              </nav>
              <section id="tutorial" class="section-content">
                  <div class="bg-white rounded-2xl shadow-xl p-4 sm:p-8 card-hover mb-6 sm:mb-8">
                      <div class="flex items-center mb-4 sm:mb-6"><div class="w-10 sm:w-12 h-10 sm:h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mr-3 sm:mr-4"><i class="fas fa-question text-white text-lg sm:text-xl"></i></div><h2 class="text-2xl sm:text-3xl font-bold gradient-text">¿Qué es EncaFutbol?</h2></div>
                      <div class="grid lg:grid-cols-2 gap-6 sm:gap-8">
                          <div>
                              <p class="text-gray-700 text-base sm:text-lg leading-relaxed mb-4">EncaFutbol es un emocionante juego de pronósticos donde puedes demostrar tus conocimientos futbolísticos prediciendo los resultados de la Liga Profesional Argentina 2025.</p>
                              <p class="text-gray-700 text-base sm:text-lg leading-relaxed mb-4">Compite con otros fanáticos del fútbol, escala posiciones en el ranking y conviértete en el mejor pronosticador. ¡Todo por el honor y la pasión por el fútbol argentino!</p>
                          </div>
                          <div class="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-4 sm:p-6">
                              <h3 class="text-lg sm:text-xl font-bold text-gray-800 mb-4"><i class="fas fa-star text-yellow-500 mr-2"></i>Características Principales</h3>
                              <ul class="space-y-3 text-gray-700 text-sm sm:text-base">
                                  <li class="flex items-start"><i class="fas fa-check-circle text-green-500 mr-3 mt-1"></i><span>Pronósticos de todos los partidos de la fecha</span></li>
                                  <li class="flex items-start"><i class="fas fa-check-circle text-green-500 mr-3 mt-1"></i><span>Sistema de puntuación detallado</span></li>
                                  <li class="flex items-start"><i class="fas fa-check-circle text-green-500 mr-3 mt-1"></i><span>Ranking competitivo en tiempo real</span></li>
                                  <li class="flex items-start"><i class="fas fa-check-circle text-green-500 mr-3 mt-1"></i><span>Predicción especial del podio final</span></li>
                              </ul>
                          </div>
                      </div>
                  </div>
                  <div class="bg-white rounded-2xl shadow-xl p-4 sm:p-8 card-hover mb-6 sm:mb-8">
                      <div class="flex items-center mb-6 sm:mb-8"><div class="w-10 sm:w-12 h-10 sm:h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center mr-3 sm:mr-4"><i class="fas fa-calculator text-white text-lg sm:text-xl"></i></div><h2 class="text-2xl sm:text-3xl font-bold gradient-text">Sistema de Puntuación</h2></div>
                      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
                          <div class="points-card rounded-xl p-3 sm:p-6 text-white text-center card-hover"><div class="text-2xl sm:text-4xl font-bold mb-1 sm:mb-2">12</div><div class="text-xs sm:text-sm font-semibold mb-1 sm:mb-2">RESULTADO EXACTO</div><div class="text-xs opacity-90 hidden sm:block">Marcador completo correcto</div></div>
                          <div class="points-card-yellow rounded-xl p-3 sm:p-6 text-white text-center card-hover"><div class="text-2xl sm:text-4xl font-bold mb-1 sm:mb-2">5</div><div class="text-xs sm:text-sm font-semibold mb-1 sm:mb-2">GANADOR</div><div class="text-xs opacity-90 hidden sm:block">Resultado correcto sin marcador exacto</div></div>
                          <div class="points-card-orange rounded-xl p-3 sm:p-6 text-white text-center card-hover"><div class="text-2xl sm:text-4xl font-bold mb-1 sm:mb-2">2</div><div class="text-xs sm:text-sm font-semibold mb-1 sm:mb-2">GOLES PARCIAL</div><div class="text-xs opacity-90 hidden sm:block">Goles correctos de un equipo</div></div>
                          <div class="points-card-red rounded-xl p-3 sm:p-6 text-white text-center card-hover"><div class="text-2xl sm:text-4xl font-bold mb-1 sm:mb-2">5</div><div class="text-xs sm:text-sm font-semibold mb-1 sm:mb-2">PENALES</div><div class="text-xs opacity-90 hidden sm:block">Ganador por penales correcto</div></div>
                      </div>
                      <div class="bg-gray-50 rounded-xl p-4 sm:p-6">
                          <h3 class="text-lg sm:text-xl font-bold text-gray-800 mb-4"><i class="fas fa-lightbulb text-yellow-500 mr-2"></i>Ejemplos Prácticos de Puntuación</h3>
                          <div class="grid lg:grid-cols-2 gap-4 sm:gap-6">
                              <div class="bg-white rounded-lg p-3 sm:p-4 border-l-4 border-green-500"><h4 class="font-bold text-gray-800 mb-2 text-sm sm:text-base">Ejemplo 1: Resultado Exacto</h4><div class="text-xs sm:text-sm text-gray-600 mb-2">Partido: River Plate 2-1 Boca Juniors</div><div class="text-xs sm:text-sm text-gray-600 mb-2">Tu pronóstico: River Plate 2-1 Boca Juniors</div><div class="text-green-600 font-bold text-xs sm:text-sm">✓ 12 puntos - ¡Resultado exacto!</div></div>
                              <div class="bg-white rounded-lg p-3 sm:p-4 border-l-4 border-yellow-500"><h4 class="font-bold text-gray-800 mb-2 text-sm sm:text-base">Ejemplo 2: Solo Ganador</h4><div class="text-xs sm:text-sm text-gray-600 mb-2">Partido: Racing 3-0 Independiente</div><div class="text-xs sm:text-sm text-gray-600 mb-2">Tu pronóstico: Racing 1-0 Independiente</div><div class="text-yellow-600 font-bold text-xs sm:text-sm">✓ 5 puntos - Ganador correcto</div></div>
                              <div class="bg-white rounded-lg p-3 sm:p-4 border-l-4 border-orange-500"><h4 class="font-bold text-gray-800 mb-2 text-sm sm:text-base">Ejemplo 3: Goles Parciales</h4><div class="text-xs sm:text-sm text-gray-600 mb-2">Partido: San Lorenzo 1-2 Estudiantes</div><div class="text-xs sm:text-sm text-gray-600 mb-2">Tu pronóstico: San Lorenzo 1-0 Estudiantes</div><div class="text-orange-600 font-bold text-xs sm:text-sm">✓ 2 puntos - Goles de San Lorenzo</div></div>
                              <div class="bg-white rounded-lg p-3 sm:p-4 border-l-4 border-red-500"><h4 class="font-bold text-gray-800 mb-2 text-sm sm:text-base">Ejemplo 4: Sin Aciertos</h4><div class="text-xs sm:text-sm text-gray-600 mb-2">Partido: Huracán 0-2 Vélez</div><div class="text-xs sm:text-sm text-gray-600 mb-2">Tu pronóstico: Huracán 2-1 Vélez</div><div class="text-red-600 font-bold text-xs sm:text-sm">✗ 0 puntos - Sin aciertos</div></div>
                          </div>
                      </div>
                  </div>
                  <div class="bg-white rounded-2xl shadow-xl p-4 sm:p-8 card-hover">
                      <div class="flex items-center mb-6 sm:mb-8"><div class="w-10 sm:w-12 h-10 sm:h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center mr-3 sm:mr-4"><i class="fas fa-lightbulb text-white text-lg sm:text-xl"></i></div><h2 class="text-2xl sm:text-3xl font-bold gradient-text">Consejos para Mejorar</h2></div>
                      <div class="grid lg:grid-cols-2 gap-6 sm:gap-8">
                          <div class="space-y-4 sm:space-y-6">
                              <div class="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-3 sm:p-4"><h3 class="font-bold text-gray-800 mb-2 text-sm sm:text-base"><i class="fas fa-chart-bar text-blue-500 mr-2"></i>Analiza las Estadísticas</h3><p class="text-gray-600 text-xs sm:text-sm">Revisa el rendimiento reciente de los equipos, goleadores, y partidos como local/visitante.</p></div>
                              <div class="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-3 sm:p-4"><h3 class="font-bold text-gray-800 mb-2 text-sm sm:text-base"><i class="fas fa-users text-green-500 mr-2"></i>Considera las Bajas</h3><p class="text-gray-600 text-xs sm:text-sm">Lesiones, suspensiones y convocatorias a selección pueden cambiar el resultado esperado.</p></div>
                              <div class="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-3 sm:p-4"><h3 class="font-bold text-gray-800 mb-2 text-sm sm:text-base"><i class="fas fa-clock text-yellow-500 mr-2"></i>Timing de los Pronósticos</h3><p class="text-gray-600 text-xs sm:text-sm">Haz tus pronósticos cerca del cierre para tener la información más actualizada.</p></div>
                          </div>
                          <div class="space-y-4 sm:space-y-6">
                              <div class="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-3 sm:p-4"><h3 class="font-bold text-gray-800 mb-2 text-sm sm:text-base"><i class="fas fa-balance-scale text-purple-500 mr-2"></i>Equilibra Riesgo y Seguridad</h3><p class="text-gray-600 text-xs sm:text-sm">Mezcla pronósticos conservadores con algunos arriesgados para maximizar puntos.</p></div>
                              <div class="bg-gradient-to-r from-red-50 to-pink-50 rounded-lg p-3 sm:p-4"><h3 class="font-bold text-gray-800 mb-2 text-sm sm:text-base"><i class="fas fa-eye text-red-500 mr-2"></i>Observa Patrones</h3><p class="text-gray-600 text-xs sm:text-sm">Algunos equipos tienden a empatar más, otros a hacer muchos goles. Usa estos patrones.</p></div>
                              <div class="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-3 sm:p-4"><h3 class="font-bold text-gray-800 mb-2 text-sm sm:text-base"><i class="fas fa-trophy text-indigo-500 mr-2"></i>Apuesta por Exactos Estratégicos</h3><p class="text-gray-600 text-xs sm:text-sm">Los 12 puntos del resultado exacto pueden cambiar tu posición significativamente.</p></div>
                          </div>
                      </div>
                  </div>
              </section>
              <section id="jugar" class="section-content hidden">
                  <div class="bg-white rounded-2xl shadow-xl p-4 sm:p-8 mb-6 sm:mb-8">
                      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8">
                          <div class="flex items-center mb-4 sm:mb-0"><div class="w-10 sm:w-12 h-10 sm:h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mr-3 sm:mr-4"><i class="fas fa-gamepad text-white text-lg sm:text-xl"></i></div><h2 class="text-2xl sm:text-3xl font-bold gradient-text">Hacer Pronósticos</h2></div>
                          <div class="text-left sm:text-right"><div class="text-xs sm:text-sm text-gray-600">Fecha Actual</div><div class="text-base sm:text-lg font-bold text-gray-800">Domingo 17 de Agosto 2025</div></div>
                      </div>
                      <div class="mb-6 sm:mb-8">
                          <div class="bg-gradient-to-r from-purple-100 to-blue-100 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
                              <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                                  <h3 class="text-xl sm:text-2xl font-bold text-gray-800 mb-3 sm:mb-0"><i class="fas fa-calendar-day text-purple-600 mr-2"></i>Fecha 6 - Torneo Clausura 2025</h3>
                                  <div class="text-left sm:text-center"><div class="bg-red-500 text-white px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-bold pulse-animation inline-block"><i class="fas fa-clock mr-1"></i>¡JUGÁNDOSE AHORA!</div></div>
                              </div>
                          </div>
                          <div class="space-y-3 sm:space-y-4" id="current-matches"></div>
                      </div>
                      <div class="mb-6 sm:mb-8">
                          <h3 class="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6"><i class="fas fa-calendar-alt text-blue-600 mr-2"></i>Próximas Fechas</h3>
                          <div class="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-4 sm:p-6 mb-4">
                              <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4"><h4 class="text-lg sm:text-xl font-bold text-gray-800 mb-2 sm:mb-0">Fecha 7 - Próximo Fin de Semana</h4><span class="bg-blue-500 text-white px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm">Sáb 23 y Dom 24 Ago</span></div>
                              <div class="grid sm:grid-cols-2 gap-2 sm:gap-4 text-xs sm:text-sm text-gray-700"><div>• River Plate vs Gimnasia (LP)</div><div>• Boca Juniors vs Racing</div><div>• Estudiantes vs Vélez</div><div>• Talleres vs San Lorenzo</div></div>
                          </div>
                          <div class="bg-gradient-to-r from-green-50 to-yellow-50 rounded-xl p-4 sm:p-6">
                              <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4"><h4 class="text-lg sm:text-xl font-bold text-gray-800 mb-2 sm:mb-0">Fecha 8 - ¡Superclásico!</h4><span class="bg-red-500 text-white px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm">Dom 31 Ago</span></div>
                              <div class="grid sm:grid-cols-2 gap-2 sm:gap-4 text-xs sm:text-sm text-gray-700"><div class="font-bold text-red-600">• River Plate vs Boca Juniors 🔥</div><div>• Independiente vs Banfield</div><div>• Racing vs Unión</div><div>• Estudiantes vs River (Prórroga)</div></div>
                          </div>
                      </div>
                      <div class="bg-gray-50 rounded-xl p-4 sm:p-6">
                          <h3 class="text-lg sm:text-xl font-bold text-gray-800 mb-4"><i class="fas fa-save text-green-500 mr-2"></i>Mis Predicciones Guardadas</h3>
                          <div id="saved-predictions" class="text-gray-600 text-sm sm:text-base">No tienes predicciones guardadas aún. ¡Haz tu primer pronóstico!</div>
                      </div>
                  </div>
              </section>
              <section id="ranking" class="section-content hidden">
                  <div class="bg-white rounded-2xl shadow-xl p-4 sm:p-8 mb-6 sm:mb-8">
                      <div class="flex items-center mb-6 sm:mb-8"><div class="w-10 sm:w-12 h-10 sm:h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mr-3 sm:mr-4"><i class="fas fa-trophy text-white text-lg sm:text-xl"></i></div><h2 class="text-2xl sm:text-3xl font-bold gradient-text">Ranking General</h2></div>
                      <div class="grid grid-cols-3 lg:grid-cols-3 gap-3 sm:gap-6 mb-6 sm:mb-8">
                          <div class="text-center order-2 lg:order-1"><div class="ranking-silver rounded-full w-16 sm:w-24 h-16 sm:h-24 flex items-center justify-center mx-auto mb-2 sm:mb-3"><i class="fas fa-medal text-gray-600 text-xl sm:text-3xl"></i></div><div class="text-lg sm:text-2xl font-bold text-gray-700">2°</div><div class="font-bold text-gray-800 text-sm sm:text-base">Carlos Martínez</div><div class="text-gray-600 text-xs sm:text-base">1,389 pts</div><div class="text-xs text-gray-500 hidden sm:block">29 exactos</div></div>
                          <div class="text-center order-1 lg:order-2"><div class="ranking-podium rounded-full w-20 sm:w-28 h-20 sm:h-28 flex items-center justify-center mx-auto mb-2 sm:mb-3"><i class="fas fa-crown text-yellow-600 text-2xl sm:text-4xl"></i></div><div class="text-2xl sm:text-3xl font-bold text-yellow-600">1°</div><div class="font-bold text-gray-800 text-sm sm:text-lg">María González</div><div class="text-gray-600 font-bold text-sm sm:text-base">1,456 pts</div><div class="text-xs text-gray-500 hidden sm:block">31 exactos</div></div>
                          <div class="text-center order-3"><div class="ranking-bronze rounded-full w-16 sm:w-24 h-16 sm:h-24 flex items-center justify-center mx-auto mb-2 sm:mb-3"><i class="fas fa-medal text-orange-600 text-xl sm:text-3xl"></i></div><div class="text-lg sm:text-2xl font-bold text-orange-600">3°</div><div class="font-bold text-gray-800 text-sm sm:text-base">Ana Rodríguez</div><div class="text-gray-600 text-xs sm:text-base">1,334 pts</div><div class="text-xs text-gray-500 hidden sm:block">28 exactos</div></div>
                      </div>
                      <div class="overflow-x-auto rounded-xl">
                          <table class="w-full text-xs sm:text-sm table-responsive" id="ranking-table">
                              <thead class="bg-gradient-to-r from-purple-600 to-blue-600 text-white"><tr><th class="text-left p-2 sm:p-4 font-semibold">#</th><th class="text-left p-2 sm:p-4 font-semibold">Jugador</th><th class="text-center p-2 sm:p-4 font-semibold">Puntos</th><th class="text-center p-2 sm:p-4 font-semibold hidden sm:table-cell">Exactos</th><th class="text-center p-2 sm:p-4 font-semibold hidden sm:table-cell">% Aciertos</th><th class="text-center p-2 sm:p-4 font-semibold hidden lg:table-cell">Últimos 5</th></tr></thead>
                              <tbody class="divide-y divide-gray-200" id="ranking-body"></tbody>
                          </table>
                      </div>
                  </div>
              </section>
              <section id="podio" class="section-content hidden">
                  <div class="bg-white rounded-2xl shadow-xl p-4 sm:p-8">
                      <div class="flex items-center mb-6 sm:mb-8"><div class="w-10 sm:w-12 h-10 sm:h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center mr-3 sm:mr-4"><i class="fas fa-medal text-white text-lg sm:text-xl"></i></div><h2 class="text-2xl sm:text-3xl font-bold gradient-text">Predicción del Podio Final</h2></div>
                      <div class="grid lg:grid-cols-2 gap-6 sm:gap-8">
                          <div>
                              <p class="text-gray-700 text-base sm:text-lg leading-relaxed mb-4 sm:mb-6">Predice cómo terminará la Liga Profesional 2025. Puedes cambiar tu predicción hasta la fecha 20 del torneo.</p>
                              <div class="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                                  <div class="flex items-center space-x-3"><div class="w-8 sm:w-10 h-8 sm:h-10 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base">1°</div><select class="podio-select flex-1 p-2 sm:p-3 border-2 border-gray-300 rounded-lg font-semibold text-sm sm:text-base" data-position="1"><option value="">Selecciona el Campeón</option><option value="river">River Plate</option><option value="boca">Boca Juniors</option><option value="racing">Racing</option><option value="estudiantes">Estudiantes</option><option value="velez">Vélez</option><option value="talleres">Talleres</option><option value="san-lorenzo">San Lorenzo</option><option value="independiente">Independiente</option></select></div>
                                  <div class="flex items-center space-x-3"><div class="w-8 sm:w-10 h-8 sm:h-10 bg-gray-400 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base">2°</div><select class="podio-select flex-1 p-2 sm:p-3 border-2 border-gray-300 rounded-lg font-semibold text-sm sm:text-base" data-position="2"><option value="">Selecciona el Subcampeón</option><option value="river">River Plate</option><option value="boca">Boca Juniors</option><option value="racing">Racing</option><option value="estudiantes">Estudiantes</option><option value="velez">Vélez</option><option value="talleres">Talleres</option><option value="san-lorenzo">San Lorenzo</option><option value="independiente">Independiente</option></select></div>
                                  <div class="flex items-center space-x-3"><div class="w-8 sm:w-10 h-8 sm:h-10 bg-orange-600 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base">3°</div><select class="podio-select flex-1 p-2 sm:p-3 border-2 border-gray-300 rounded-lg font-semibold text-sm sm:text-base" data-position="3"><option value="">Selecciona el 3er Puesto</option><option value="river">River Plate</option><option value="boca">Boca Juniors</option><option value="racing">Racing</option><option value="estudiantes">Estudiantes</option><option value="velez">Vélez</option><option value="talleres">Talleres</option><option value="san-lorenzo">San Lorenzo</option><option value="independiente">Independiente</option></select></div>
                                  <div class="flex items-center space-x-3"><div class="w-8 sm:w-10 h-8 sm:h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base">4°</div><select class="podio-select flex-1 p-2 sm:p-3 border-2 border-gray-300 rounded-lg font-semibold text-sm sm:text-base" data-position="4"><option value="">Selecciona el 4to Puesto</option><option value="river">River Plate</option><option value="boca">Boca Juniors</option><option value="racing">Racing</option><option value="estudiantes">Estudiantes</option><option value="velez">Vélez</option><option value="talleres">Talleres</option><option value="san-lorenzo">San Lorenzo</option><option value="independiente">Independiente</option></select></div>
                              </div>
                              <button class="btn-primary text-white px-6 sm:px-8 py-3 rounded-lg font-semibold w-full text-sm sm:text-base" onclick="savePodiumPrediction()"><i class="fas fa-save mr-2"></i>Guardar Predicción del Podio</button>
                          </div>
                          <div class="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 sm:p-6">
                              <h3 class="text-lg sm:text-xl font-bold text-gray-800 mb-4"><i class="fas fa-trophy text-yellow-500 mr-2"></i>Puntos Extra del Podio</h3>
                              <ul class="space-y-3 text-gray-700 mb-4 sm:mb-6 text-sm sm:text-base">
                                  <li class="flex items-center"><i class="fas fa-star text-yellow-500 mr-3"></i><strong>50 puntos</strong> por cada posición exacta</li>
                                  <li class="flex items-center"><i class="fas fa-star text-yellow-400 mr-3"></i><strong>25 puntos</strong> por equipo en podio (posición incorrecta)</li>
                                  <li class="flex items-center"><i class="fas fa-star text-yellow-300 mr-3"></i><strong>100 puntos extra</strong> por podio completo correcto</li>
                              </ul>
                              <div class="bg-white rounded-lg border-l-4 border-yellow-500 p-3 sm:p-4"><div class="text-sm font-bold text-gray-800 mb-1"><i class="fas fa-lightbulb text-yellow-500 mr-1"></i>Tu Predicción Actual</div><div id="current-podium-prediction" class="text-sm text-gray-600">Aún no has hecho tu predicción del podio final.</div></div>
                          </div>
                      </div>
                  </div>
              </section>
              <section id="estadisticas" class="section-content hidden">
                  <div class="bg-white rounded-2xl shadow-xl p-4 sm:p-8">
                      <div class="flex items-center mb-6 sm:mb-8"><div class="w-10 sm:w-12 h-10 sm:h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg flex items-center justify-center mr-3 sm:mr-4"><i class="fas fa-chart-line text-white text-lg sm:text-xl"></i></div><h2 class="text-2xl sm:text-3xl font-bold gradient-text">Mis Estadísticas</h2></div>
                      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
                          <div class="text-center"><div class="bg-gradient-to-r from-blue-500 to-purple-500 rounded-full w-16 sm:w-20 h-16 sm:h-20 flex items-center justify-center mx-auto mb-2 sm:mb-3"><i class="fas fa-trophy text-white text-lg sm:text-2xl"></i></div><div class="text-2xl sm:text-3xl font-bold gradient-text" id="total-points">0</div><div class="text-gray-600 text-xs sm:text-sm">Puntos Totales</div></div>
                          <div class="text-center"><div class="bg-gradient-to-r from-green-500 to-blue-500 rounded-full w-16 sm:w-20 h-16 sm:h-20 flex items-center justify-center mx-auto mb-2 sm:mb-3"><i class="fas fa-bullseye text-white text-lg sm:text-2xl"></i></div><div class="text-2xl sm:text-3xl font-bold gradient-text" id="exact-results">0</div><div class="text-gray-600 text-xs sm:text-sm">Resultados Exactos</div></div>
                          <div class="text-center"><div class="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full w-16 sm:w-20 h-16 sm:h-20 flex items-center justify-center mx-auto mb-2 sm:mb-3"><i class="fas fa-medal text-white text-lg sm:text-2xl"></i></div><div class="text-2xl sm:text-3xl font-bold gradient-text" id="current-position">-</div><div class="text-gray-600 text-xs sm:text-sm">Posición Actual</div></div>
                          <div class="text-center"><div class="bg-gradient-to-r from-pink-500 to-red-500 rounded-full w-16 sm:w-20 h-16 sm:h-20 flex items-center justify-center mx-auto mb-2 sm:mb-3"><i class="fas fa-percentage text-white text-lg sm:text-2xl"></i></div><div class="text-2xl sm:text-3xl font-bold gradient-text" id="success-rate">0%</div><div class="text-gray-600 text-xs sm:text-sm">% Aciertos</div></div>
                      </div>
                      <div class="bg-gray-50 rounded-xl p-4 sm:p-6">
                          <h3 class="text-lg sm:text-xl font-bold text-gray-800 mb-4"><i class="fas fa-history text-blue-500 mr-2"></i>Historial de Pronósticos</h3>
                          <div id="predictions-history" class="space-y-3"><div class="text-gray-600 text-center py-6 sm:py-8"><i class="fas fa-chart-line text-3xl sm:text-4xl text-gray-300 mb-3"></i><p class="text-sm sm:text-base">Haz tus primeros pronósticos para ver tu historial aquí</p></div></div>
                      </div>
                  </div>
              </section>
          </div>
        </div>
      ` }} />
    </>
  );
}
