(function(){
  // ------------ Setup & Globals ------------
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // DOM elements
  const menuOverlay = document.getElementById('menuOverlay');
  const levelSelect = document.getElementById('levelSelect');
  const startBtn = document.getElementById('startBtn');
  const showHSBtnMenu = document.getElementById('showHSBtnMenu');

  const controls = document.getElementById('controls');
  const levelBtn = document.getElementById('levelBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const highscoreBtn = document.getElementById('highscoreBtn');
  const quitBtn = document.getElementById('quitBtn');
  const infoDiv = document.getElementById('info');
  const highscoreModal = document.getElementById('highscoreModal');
  const highscoreList = document.getElementById('highscoreList');
  const highscoreClose = highscoreModal.querySelector('button.close');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const scoreDisplay = document.getElementById('scoreDisplay');
  const timerDisplay = document.getElementById('timerDisplay');
  const comboDisplay = document.getElementById('comboDisplay');
  const powerUpDisplay = document.getElementById('powerUpDisplay');

  // ------------ Game State ------------
  let difficulty = 'easy';
  let gameMode = 'timed'; // Only timed mode now
  let balls = [];
  let powerUps = [];
  let particles = [];
  let score = 0;
  let combo = 0;
  let comboTimer = 0;
  let gameOver = false;
  let animationId = null;
  let mouseX = canvas.width / 2; // Initialize mouse position
  let mouseY = canvas.height / 2;
  let paused = false;
  let gameStartTime = 0;
  let gameDuration = 60000;
  let slowMotion = false;
  let slowMotionEnd = 0;
  let lastCrossingTime = 0;
  let allBallsStoppedTime = 0; // Track when all balls stopped
  let ballsStoppedGracePeriod = 2000; // 2 second grace period

  // Storage keys
  const HS_KEY = 'handUnderBallHighscores';
  const SET_KEY = 'handUnderBallSettings';

  // Expose globals for other modules
  window.GameState = {
    canvas, ctx, 
    get difficulty() { return difficulty; },
    get gameMode() { return gameMode; },
    get balls() { return balls; },
    get powerUps() { return powerUps; },
    get particles() { return particles; },
    get score() { return score; },
    get combo() { return combo; },
    get comboTimer() { return comboTimer; },
    get gameOver() { return gameOver; },
    get animationId() { return animationId; },
    get mouseX() { return mouseX; },
    get mouseY() { return mouseY; },
    get paused() { return paused; },
    get gameStartTime() { return gameStartTime; },
    get gameDuration() { return gameDuration; },
    get slowMotion() { return slowMotion; },
    get slowMotionEnd() { return slowMotionEnd; },
    get lastCrossingTime() { return lastCrossingTime; },
    get allBallsStoppedTime() { return allBallsStoppedTime; },
    get ballsStoppedGracePeriod() { return ballsStoppedGracePeriod; },
    balls, powerUps, particles, // Direct access for mutation
    HS_KEY, SET_KEY,
    // Setters
    setDifficulty: (val) => difficulty = val,
    setScore: (val) => score = val,
    setCombo: (val) => combo = val,
    setComboTimer: (val) => comboTimer = val,
    setGameOver: (val) => gameOver = val,
    setAnimationId: (val) => animationId = val,
    setMousePos: (x, y) => { mouseX = x; mouseY = y; },
    setPaused: (val) => paused = val,
    setGameStartTime: (val) => gameStartTime = val,
    setSlowMotion: (val, end) => { slowMotion = val; slowMotionEnd = end; },
    setLastCrossingTime: (val) => lastCrossingTime = val,
    setAllBallsStoppedTime: (val) => allBallsStoppedTime = val
  };

  window.GameElements = {
    menuOverlay, levelSelect, startBtn, showHSBtnMenu,
    controls, levelBtn, pauseBtn, highscoreBtn, quitBtn,
    infoDiv, highscoreModal, highscoreList, highscoreClose,
    gameOverOverlay, pauseOverlay, scoreDisplay, timerDisplay,
    comboDisplay, powerUpDisplay
  };

  // ------------ Settings Management ------------
  function loadSettings() {
    try {
      const json = localStorage.getItem(SET_KEY);
      if (json) {
        const obj = JSON.parse(json);
        if (obj.level) {
          difficulty = obj.level;
          levelSelect.value = difficulty;
          levelBtn.textContent = `Level: ${capitalize(difficulty)}`;
        }
      }
    } catch {}
  }
  
  function saveSettings() {
    const obj = { level: difficulty, mode: gameMode };
    localStorage.setItem(SET_KEY, JSON.stringify(obj));
  }

  // ------------ Utilities ------------
  function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  // ------------ Initialization ------------
  function init() {
    loadSettings();
    window.EventHandlers.setupEventListeners();
    menuOverlay.style.display = 'flex';
  }

  // Expose utility functions
  window.Utils = { capitalize, loadSettings, saveSettings };

  // Start the game when all modules are loaded
  document.addEventListener('DOMContentLoaded', () => {
    // Small delay to ensure all scripts are loaded
    setTimeout(init, 100);
  });
})();