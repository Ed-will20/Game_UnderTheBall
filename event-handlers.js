// ------------ Input and Event Handling ------------
(function(){
  
  // ------------ Input Handling ------------
  function updatePointerPos(e) {
    const { canvas } = window.GameState;
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    window.GameState.setMousePos(clientX - rect.left, clientY - rect.top);
    e.preventDefault();
  }

  // ------------ Event Handlers ------------
  function setupEventListeners() {
    const { canvas } = window.GameState;
    const { 
      levelBtn, pauseBtn, highscoreBtn, quitBtn, 
      startBtn, showHSBtnMenu, highscoreClose,
      levelSelect
    } = window.GameElements;

    // Mouse/touch input
    canvas.addEventListener('mousemove', updatePointerPos);
    canvas.addEventListener('touchmove', updatePointerPos, { passive: false });

    // Level button - FIXED to use current state
    levelBtn.addEventListener('click', () => {
      const levels = ['easy', 'medium', 'hard', 'insane'];
      const currentIndex = levels.indexOf(window.GameState.difficulty);
      const newDifficulty = levels[(currentIndex + 1) % levels.length];
      window.GameState.setDifficulty(newDifficulty);
      levelBtn.textContent = `Level: ${window.Utils.capitalize(newDifficulty)}`;
      window.Physics.initBalls();
      cancelAnimationFrame(window.GameState.animationId);
      requestAnimationFrame(window.GameLoop.gameLoop);
    });
    
    // Pause button (FIXED)
    pauseBtn.addEventListener('click', () => {
      if (!window.GameState.gameOver) {
        const newPausedState = !window.GameState.paused;
        window.GameState.setPaused(newPausedState);
        
        if (newPausedState) {
          window.GameElements.pauseOverlay.style.display = 'block';
          pauseBtn.innerHTML = '▶️ Resume';
        } else {
          window.GameElements.pauseOverlay.style.display = 'none';
          pauseBtn.innerHTML = '⏸️ Pause';
          // Resume the game loop if it was stopped
          if (!window.GameState.animationId) {
            requestAnimationFrame(window.GameLoop.gameLoop);
          }
        }
      }
    });
    
    highscoreBtn.addEventListener('click', window.UI.showHighscores);
    
    quitBtn.addEventListener('click', () => {
      cancelAnimationFrame(window.GameState.animationId);
      window.GameState.setGameOver(true);
      window.UI.showQuitMessage();
    });

    // Menu screen listeners
    startBtn.addEventListener('click', () => {
      window.GameState.setDifficulty(levelSelect.value);
      window.GameElements.menuOverlay.style.display = 'none';
      window.Physics.initBalls();
      requestAnimationFrame(window.GameLoop.gameLoop);
    });
    
    showHSBtnMenu.addEventListener('click', window.UI.showHighscores);
    
    highscoreClose.addEventListener('click', () => {
      window.GameElements.highscoreModal.style.display = 'none';
    });

    // Canvas click during game over
    canvas.addEventListener('click', () => {
      if (window.GameState.gameOver) {
        cancelAnimationFrame(window.GameState.animationId);
        window.Physics.initBalls();
        requestAnimationFrame(window.GameLoop.gameLoop);
      }
    });
    
    // Keyboard controls
    document.addEventListener('keydown', (e) => {
      switch(e.code) {
        case 'Space':
          e.preventDefault();
          if (!window.GameState.gameOver) {
            pauseBtn.click();
          }
          break;
        case 'KeyR':
          if (window.GameState.gameOver) {
            window.Physics.initBalls();
            requestAnimationFrame(window.GameLoop.gameLoop);
          }
          break;
        case 'Escape':
          if (!window.GameElements.menuOverlay.style.display || window.GameElements.menuOverlay.style.display === 'none') {
            quitBtn.click();
          }
          break;
      }
    });
    
    // Prevent context menu
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  // Export event handler functions
  window.EventHandlers = {
    setupEventListeners
  };
})();