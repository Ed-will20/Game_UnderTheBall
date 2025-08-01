// ------------ Game Logic and Collision Detection ------------
(function(){
  
  function checkGameOver(now) {
    const { balls, mouseX, mouseY, canvas } = window.GameState;
    
    // Check ball collision with mouse - ONLY in lower 60% of screen
    let touched = false;
    const playableHeight = canvas.height * 0.6; // Only check collisions in lower 60%
    
    if (mouseY > canvas.height - playableHeight) { // Only check if mouse is in lower area
      for (const ball of balls) {
        if (!ball.isStopped) {
          const dx = mouseX - ball.x;
          const dy = mouseY - ball.y;
          if (dx*dx + dy*dy <= ball.radius*ball.radius) {
            window.GameState.setGameOver(true);
            touched = true;
            ball.hitAnimStart = now;
            break;
          }
        }
      }
    }
    
    if (touched) return { over: true, touched: true };
    
    // FIXED: Check if all balls stopped - NO grace period, immediate game over
    const allStopped = balls.every(b => b.isStopped);
    if (allStopped) {
      window.GameState.setGameOver(true);
      return { over: true, touched: false };
    }
    
    return { over: false };
  }

  // Export game logic functions
  window.GameLogic = {
    checkGameOver
  };
})();