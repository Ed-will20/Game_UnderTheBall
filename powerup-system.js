// ------------ Power-up System ------------
(function(){
  function createPowerUp(x, y) {
    const types = ['slowmo', 'multiball', 'shield'];
    const type = types[Math.floor(Math.random() * types.length)];
    return {
      x, y,
      type,
      radius: 15,
      collected: false,
      pulsePhase: 0
    };
  }
  
  function updatePowerUps(deltaTime) {
    const { powerUps, mouseX, mouseY } = window.GameState;
    
    powerUps.forEach(pu => {
      pu.pulsePhase += deltaTime * 0.005;
    });
    
    // Check collection
    powerUps.forEach(pu => {
      if (!pu.collected) {
        const dx = mouseX - pu.x;
        const dy = mouseY - pu.y;
        if (dx*dx + dy*dy <= pu.radius*pu.radius) {
          pu.collected = true;
          collectPowerUp(pu);
        }
      }
    });
    
    // Remove collected power-ups
    for (let i = powerUps.length - 1; i >= 0; i--) {
      if (powerUps[i].collected) {
        powerUps.splice(i, 1);
      }
    }
  }
  
  function collectPowerUp(powerUp) {
    window.Audio.playPowerUpSound();
    
    // Create particles
    for (let i = 0; i < 10; i++) {
      window.GameState.particles.push(window.ParticleSystem.createParticle(powerUp.x, powerUp.y, '#00ff00', 4, 800));
    }
    
    switch (powerUp.type) {
      case 'slowmo':
        window.GameState.setSlowMotion(true, Date.now() + 5000);
        window.GameElements.powerUpDisplay.textContent = 'Slow Motion Active!';
        window.GameElements.powerUpDisplay.style.display = 'block';
        setTimeout(() => window.GameElements.powerUpDisplay.style.display = 'none', 5000);
        break;
      case 'multiball':
        if (window.GameState.balls.length < 6) {
          const newBall = window.Physics.createBall(Math.random() * window.GameState.canvas.width);
          newBall.vx = (Math.random() - 0.5) * 4;
          window.GameState.balls.push(newBall);
        }
        break;
      case 'shield':
        // Implement shield logic as needed
        break;
    }
  }
  
  function drawPowerUps() {
    const { ctx } = window.GameState;
    window.GameState.powerUps.forEach(pu => {
      if (!pu.collected) {
        const pulse = 1 + 0.3 * Math.sin(pu.pulsePhase);
        ctx.save();
        ctx.translate(pu.x, pu.y);
        ctx.scale(pulse, pulse);
        
        ctx.fillStyle = pu.type === 'slowmo' ? '#00ffff' : 
                       pu.type === 'multiball' ? '#ff00ff' : '#ffff00';
        ctx.beginPath();
        ctx.arc(0, 0, pu.radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#000';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const symbol = pu.type === 'slowmo' ? '⏰' : 
                      pu.type === 'multiball' ? '⚡' : '🛡️';
        ctx.fillText(symbol, 0, 0);
        ctx.restore();
      }
    });
  }

  function updateSlowMotion() {
    if (window.GameState.slowMotion && Date.now() > window.GameState.slowMotionEnd) {
      window.GameState.setSlowMotion(false, 0);
      window.GameElements.powerUpDisplay.style.display = 'none';
    }
  }

  // Export power-up system functions
  window.PowerUpSystem = {
    createPowerUp,
    updatePowerUps,
    drawPowerUps,
    updateSlowMotion
  };
})();