// ------------ Rendering Engine ------------
(function(){
  const squashDuration = 200;

  function drawBall(ball, now) {
    const { ctx } = window.GameState;
    
    // Draw trail
    if (ball.trail.length > 1) {
      ctx.strokeStyle = ball.color + '40';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ball.trail[0].x, ball.trail[0].y);
      for (let i = 1; i < ball.trail.length; i++) {
        const alpha = i / ball.trail.length;
        ctx.globalAlpha = alpha * 0.3;
        ctx.lineTo(ball.trail[i].x, ball.trail[i].y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    
    // Compute squash effect
    let scaleX = 1, scaleY = 1;
    if (ball.squashStart !== null) {
      const elapsed = now - ball.squashStart;
      if (elapsed <= squashDuration) {
        const p = elapsed / squashDuration;
        const squashFactor = Math.sin((1 - p) * Math.PI);
        scaleX = 1 + 0.2 * squashFactor;
        scaleY = 1 - 0.2 * squashFactor;
      } else {
        ball.squashStart = null;
      }
    }
    
    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.scale(scaleX, scaleY);
    
    // Collision feedback animation
    if (ball.hitAnimStart !== null) {
      const elapsed = now - ball.hitAnimStart;
      const dur = 300;
      if (elapsed <= dur) {
        const p = elapsed / dur;
        const pulse = 1 + 0.3 * Math.sin(p * Math.PI * 4);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = `rgba(255,0,0,${1 - p})`;
      } else {
        ball.hitAnimStart = null;
      }
    }
    
    // Draw ball with gradient
    const gradient = ctx.createRadialGradient(-5, -5, 0, 0, 0, ball.radius);
    gradient.addColorStop(0, ball.color + 'ff');
    gradient.addColorStop(0.7, ball.color + 'cc');
    gradient.addColorStop(1, ball.color + '88');
    
    ctx.beginPath();
    ctx.arc(0, 0, ball.radius, 0, Math.PI*2);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Add highlight
    ctx.beginPath();
    ctx.arc(-ball.radius * 0.3, -ball.radius * 0.3, ball.radius * 0.3, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fill();
    
    ctx.restore();
  }

  function drawMouseCursor() {
    const { ctx, mouseX, mouseY, canvas } = window.GameState;
    const playableHeight = canvas.height * 0.6;
    
    // FIXED: Only show cursor in lower playable area, make it dimmed in upper area
    const inPlayableArea = mouseY > canvas.height - playableHeight;
    const alpha = inPlayableArea ? 0.8 : 0.3; // Dimmed cursor in upper area
    
    const gradient = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 15);
    gradient.addColorStop(0, `rgba(255,255,255,${alpha})`);
    gradient.addColorStop(0.5, `rgba(0,150,255,${alpha * 0.75})`);
    gradient.addColorStop(1, 'rgba(0,150,255,0)');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(mouseX, mouseY, 15, 0, Math.PI*2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(mouseX, mouseY, 8, 0, Math.PI*2);
    ctx.fillStyle = `rgba(0,150,255,${alpha})`;
    ctx.fill();
  }

  function drawGround() {
    const { ctx, canvas } = window.GameState;
    const groundY = canvas.height - 50;
    
    const gradient = ctx.createLinearGradient(0, groundY, 0, canvas.height);
    gradient.addColorStop(0, '#444');
    gradient.addColorStop(1, '#222');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, groundY, canvas.width, 50);
    
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(canvas.width, groundY);
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawBackground() {
    const { ctx, canvas } = window.GameState;
    const time = Date.now() * 0.001;
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    
    const r1 = Math.sin(time * 0.5) * 30 + 100;
    const g1 = Math.sin(time * 0.7) * 30 + 150;
    const b1 = Math.sin(time * 0.3) * 30 + 200;
    
    const r2 = Math.sin(time * 0.4) * 30 + 120;
    const g2 = Math.sin(time * 0.6) * 30 + 100;
    const b2 = Math.sin(time * 0.8) * 30 + 180;
    
    gradient.addColorStop(0, `rgb(${r1|0},${g1|0},${b1|0})`);
    gradient.addColorStop(1, `rgb(${r2|0},${g2|0},${b2|0})`);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // ADDED: Draw subtle line to show playable area boundary
    const playableHeight = canvas.height * 0.6;
    const boundaryY = canvas.height - playableHeight;
    
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(0, boundaryY);
    ctx.lineTo(canvas.width, boundaryY);
    ctx.stroke();
    ctx.setLineDash([]); // Reset line dash
  }

  // Export rendering functions
  window.Rendering = {
    drawBall,
    drawMouseCursor,
    drawGround,
    drawBackground
  };
})();