// ------------ Particle System ------------
(function(){
  function createParticle(x, y, color='#fff', size=3, life=1000) {
    return {
      x, y,
      vx: (Math.random() - 0.5) * 200,
      vy: (Math.random() - 0.5) * 200,
      color,
      size,
      life,
      maxLife: life,
      gravity: 100
    };
  }
  
  function updateParticles(deltaTime) {
    const particles = window.GameState.particles;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * deltaTime / 1000;
      p.y += p.vy * deltaTime / 1000;
      p.vy += p.gravity * deltaTime / 1000;
      p.life -= deltaTime;
      
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    }
  }
  
  function drawParticles() {
    const { ctx } = window.GameState;
    window.GameState.particles.forEach(p => {
      const alpha = p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // Export particle system functions
  window.ParticleSystem = {
    createParticle,
    updateParticles,
    drawParticles
  };
})();