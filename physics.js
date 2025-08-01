// ------------ Physics and Ball System ------------
(function(){
  // Physics Configuration - FIXED for screen-bounded bouncing
  const gravity = 0.8;        
  const damping = 0.75;       // Reduced to lose energy faster
  const stopThreshold = 1.5;  // Increased to stop sooner
  const squashDuration = 200;
  const maxBounceHeight = 5.0; // Limit bounce to 500% of screen height

  // ------------ Ball System ------------
  function createBall(initialX) {
    const colors = ['#ff4444', '#44ff44', '#4444ff', '#ffff44', '#ff44ff', '#44ffff'];
    return {
      x: initialX,
      y: 100,
      radius: 20,
      vy: 2, // Start with small downward velocity instead of 0
      vx: 0,
      prevMouseSide: null,
      crossingFrom: null,
      isStopped: false,
      squashStart: null,
      hitAnimStart: null,
      color: colors[Math.floor(Math.random() * colors.length)],
      trail: []
    };
  }
  
  function initBalls() {
    const { canvas } = window.GameState;
    const difficulty = window.GameState.difficulty; // Get current difficulty
    
    window.GameState.balls = [];
    window.GameState.powerUps = [];
    window.GameState.particles = [];
    
    let count = 1;
    if (difficulty === 'easy') count = 1;
    else if (difficulty === 'medium') count = 2;
    else if (difficulty === 'hard') count = 3;
    else if (difficulty === 'insane') count = 4;
    
    for (let i = 0; i < count; i++) {
      const x = canvas.width * ((i + 1) / (count + 1));
      const ball = createBall(x);
      const baseSpeed = 1 + count * 0.3;
      const dir = Math.random() < 0.5 ? -1 : 1;
      ball.vx = dir * (Math.random() * baseSpeed * 0.3 + 0.3);
      window.GameState.balls.push(ball);
    }
    
    window.GameState.setScore(0);
    window.GameState.setCombo(0);
    window.GameState.setComboTimer(0);
    window.GameState.setGameOver(false);
    window.GameState.setPaused(false);
    window.GameState.setGameStartTime(Date.now());
    window.GameState.setSlowMotion(false, 0);
    window.GameState.setLastCrossingTime(0);
    window.GameState.setAllBallsStoppedTime(0);
    
    // Show timer for timed mode
    window.GameElements.timerDisplay.style.display = 'block';
    
    // Hide overlays
    window.GameElements.gameOverOverlay.style.display = 'none';
    window.GameElements.pauseOverlay.style.display = 'none';
    window.GameElements.comboDisplay.style.display = 'none';
    window.GameElements.powerUpDisplay.style.display = 'none';
    
    // Show controls/info
    window.GameElements.controls.style.display = 'flex';
    window.GameElements.infoDiv.style.display = 'block';
    
    // Update displays
    window.GameElements.levelBtn.textContent = `Level: ${window.Utils.capitalize(difficulty)}`;
    window.Scoring.updateScoreDisplay();
    window.Utils.saveSettings();
  }

  // ------------ Physics Engine ------------
  function updateBall(ball, deltaTime) {
    if (ball.isStopped) return;
    
    const { canvas, slowMotion } = window.GameState;
    const timeMultiplier = slowMotion ? 0.3 : 1.0;
    const adjustedDelta = deltaTime * timeMultiplier;
    const frameRate = 60;
    const deltaMultiplier = adjustedDelta / (1000 / frameRate);
    
    // Apply gravity
    ball.vy += gravity * deltaMultiplier;
    
    // Update position
    ball.y += ball.vy * deltaMultiplier;
    ball.x += ball.vx * deltaMultiplier;

    // FIXED: Limit maximum bounce height to stay within screen
    const maxY = canvas.height * (1 - maxBounceHeight);
    if (ball.y < maxY) {
      ball.y = maxY;
      // Reverse velocity when hitting ceiling
      if (ball.vy < 0) {
        ball.vy = -ball.vy * 0.5; // Lose energy when hitting ceiling
      }
    }

    // Update trail
    ball.trail.push({x: ball.x, y: ball.y, time: Date.now()});
    ball.trail = ball.trail.filter(point => Date.now() - point.time < 300);

    const groundY = canvas.height - 50;

    // Bounce off floor - FIXED for proper stopping
    if (ball.y + ball.radius >= groundY) {
      ball.y = groundY - ball.radius;
      ball.squashStart = Date.now();
      
      // Calculate bounce velocity with energy loss
      ball.vy = -Math.abs(ball.vy) * damping;
      
      window.Audio.playBounceSound();
      
      // Create bounce particles
      for (let i = 0; i < 3; i++) {
        window.GameState.particles.push(window.ParticleSystem.createParticle(ball.x, groundY, ball.color, 2, 400));
      }
      
      // Spawn power-up occasionally
      if (Math.random() < 0.08 && window.GameState.powerUps.length < 2) {
        window.GameState.powerUps.push(window.PowerUpSystem.createPowerUp(
          Math.random() * (canvas.width - 100) + 50,
          Math.random() * (canvas.height - 200) + 100
        ));
      }
      
      // FIXED: Stop ball immediately when bounce is too small
      if (Math.abs(ball.vy) < stopThreshold) {
        ball.vy = 0;
        ball.vx = 0;
        ball.isStopped = true;
      }
    }
    
    // Bounce off walls with damping
    if (ball.x - ball.radius <= 0) {
      ball.x = ball.radius;
      ball.vx = -ball.vx * damping;
      window.Audio.playBounceSound();
    } else if (ball.x + ball.radius >= canvas.width) {
      ball.x = canvas.width - ball.radius;
      ball.vx = -ball.vx * damping;
      window.Audio.playBounceSound();
    }
  }

  // Export physics functions
  window.Physics = {
    createBall,
    initBalls,
    updateBall
  };
})();