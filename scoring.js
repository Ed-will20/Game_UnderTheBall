// ------------ Scoring System ------------
(function(){
  const comboTimeWindow = 3000;

  // ------------ Scoring System (FIXED with height restriction) ------------
  function updateScoreForBall(ball) {
    if (ball.isStopped) return;
    
    const { mouseX, mouseY, canvas } = window.GameState;
    const playableHeight = canvas.height * 0.6; // Only score in lower 60% of screen
    
    // FIXED: Only allow scoring when mouse is in the lower playable area
    if (mouseY <= canvas.height - playableHeight) {
      return; // Don't process scoring if mouse is in upper area
    }
    
    const threshold = ball.radius + 10;
    let currentSide;
    
    // Determine which side of the ball the mouse is on
    if (mouseX < ball.x - threshold) {
      currentSide = 'left';
    } else if (mouseX > ball.x + threshold) {
      currentSide = 'right';
    } else {
      currentSide = 'center';
    }
    
    // Only process scoring when mouse is NOT in the center zone
    if (currentSide !== 'center') {
      // Check if we just completed a crossing
      if (ball.prevMouseSide === 'left' && currentSide === 'right') {
        scorePoint(ball);
      } else if (ball.prevMouseSide === 'right' && currentSide === 'left') {
        scorePoint(ball);
      }
      
      // Update the previous side only when not in center
      ball.prevMouseSide = currentSide;
    }
  }
  
  function scorePoint(ball) {
    const now = Date.now();
    
    // Check for combo
    if (now - window.GameState.lastCrossingTime < comboTimeWindow) {
      window.GameState.setCombo(window.GameState.combo + 1);
      window.GameState.setComboTimer(now + 2000);
    } else {
      window.GameState.setCombo(1);
    }
    
    window.GameState.setLastCrossingTime(now);
    
    const basePoints = 1;
    const comboMultiplier = Math.min(window.GameState.combo, 10);
    const pointsEarned = basePoints * comboMultiplier;
    
    window.GameState.setScore(window.GameState.score + pointsEarned);
    updateScoreDisplay();
    
    if (window.GameState.combo > 1) {
      window.Audio.playComboSound();
      window.GameElements.comboDisplay.textContent = `Combo x${window.GameState.combo}!`;
      window.GameElements.comboDisplay.style.display = 'block';
      window.GameElements.comboDisplay.style.color = window.GameState.combo > 5 ? '#ff0000' : '#ffff00';
    } else {
      window.Audio.playScoreSound();
    }
    
    // Create score particles
    for (let i = 0; i < 2; i++) {
      window.GameState.particles.push(window.ParticleSystem.createParticle(ball.x, ball.y, '#ffff00', 3, 600));
    }
  }

  function updateScoreDisplay() {
    window.GameElements.scoreDisplay.textContent = `Score: ${window.GameState.score}`;
  }
  
  function updateTimer() {
    const elapsed = Date.now() - window.GameState.gameStartTime;
    const remaining = Math.max(0, window.GameState.gameDuration - elapsed);
    const seconds = Math.ceil(remaining / 1000);
    window.GameElements.timerDisplay.textContent = `Time: ${seconds}s`;
    
    if (remaining <= 0) {
      window.GameState.setGameOver(true);
    }
  }
  
  function updateCombo() {
    if (window.GameState.combo > 1 && Date.now() > window.GameState.comboTimer) {
      window.GameElements.comboDisplay.style.display = 'none';
      window.GameState.setCombo(0);
    }
  }

  // Export scoring functions
  window.Scoring = {
    updateScoreForBall,
    updateScoreDisplay,
    updateTimer,
    updateCombo
  };
})();