// ------------ Main Game Loop ------------
(function(){
  let lastTime = 0;
  
  function gameLoop(timestamp) {
    // Check pause state at the very beginning
    if (window.GameState.paused) {
      // Continue the animation loop even when paused, but don't update game state
      window.GameState.setAnimationId(requestAnimationFrame(gameLoop));
      return;
    }
    
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;
    
    if (window.GameState.gameOver) {
      cancelAnimationFrame(window.GameState.animationId);
      window.UI.addHighscore(window.GameState.score);
      const result = window.GameLogic.checkGameOver(timestamp);
      window.UI.showGameOverOverlay(result.touched);
      return;
    }

    // Clear and draw background
    window.Rendering.drawBackground();
    window.Rendering.drawGround();
    
    // Update game state
    window.Scoring.updateTimer();
    window.PowerUpSystem.updateSlowMotion();
    window.Scoring.updateCombo();
    window.ParticleSystem.updateParticles(deltaTime);
    window.PowerUpSystem.updatePowerUps(deltaTime);
    
    // Update and draw balls
    for (const ball of window.GameState.balls) {
      window.Physics.updateBall(ball, deltaTime);
    }
    
    // Draw everything
    window.ParticleSystem.drawParticles();
    window.PowerUpSystem.drawPowerUps();
    
    for (const ball of window.GameState.balls) {
      window.Rendering.drawBall(ball, timestamp);
    }
    
    // Update scoring
    for (const ball of window.GameState.balls) {
      window.Scoring.updateScoreForBall(ball);
    }
    
    window.Rendering.drawMouseCursor();
    
    // Check game over
    const result = window.GameLogic.checkGameOver(timestamp);
    if (result.over) {
      window.GameState.setGameOver(true);
    }
    
    window.GameState.setAnimationId(requestAnimationFrame(gameLoop));
  }

  // Export game loop
  window.GameLoop = {
    gameLoop
  };
})();