// ------------ UI and Game Over Screens ------------
(function(){
  
  // ------------ Highscore System ------------
  function getHighscores() {
    const json = localStorage.getItem(window.GameState.HS_KEY);
    if (json) {
      try {
        const arr = JSON.parse(json);
        if (Array.isArray(arr)) return arr;
      } catch{}
    }
    return [];
  }
  
  function saveHighscores(arr) {
    localStorage.setItem(window.GameState.HS_KEY, JSON.stringify(arr));
  }
  
  function addHighscore(newScore) {
    let arr = getHighscores();
    const entry = {
      score: newScore,
      difficulty: window.GameState.difficulty,
      mode: window.GameState.gameMode,
      date: new Date().toLocaleDateString()
    };
    arr.push(entry);
    arr.sort((a,b) => b.score - a.score);
    if (arr.length > 10) arr = arr.slice(0, 10);
    saveHighscores(arr);
  }
  
  function showHighscores() {
    const arr = getHighscores();
    window.GameElements.highscoreList.innerHTML = '';
    if (arr.length === 0) {
      const li = document.createElement('li');
      li.textContent = '(No high scores yet)';
      window.GameElements.highscoreList.appendChild(li);
    } else {
      arr.forEach((entry, idx) => {
        const li = document.createElement('li');
        li.innerHTML = `${idx+1}. <strong>${entry.score || entry}</strong> 
                       ${entry.difficulty ? `(${entry.difficulty}, ${entry.mode})` : ''} 
                       ${entry.date ? `- ${entry.date}` : ''}`;
        window.GameElements.highscoreList.appendChild(li);
      });
    }
    window.GameElements.highscoreModal.style.display = 'block';
  }

  // ------------ Game Over Screens ------------
  function showGameOverOverlay(touchedBall=false) {
    const { gameOverOverlay } = window.GameElements;
    gameOverOverlay.style.display = 'block';
    gameOverOverlay.style.pointerEvents = 'auto';
    gameOverOverlay.style.animation = 'fadeInOverlay 0.5s forwards';
    window.Audio.playGameOverSound();

    const msgDiv = document.createElement('div');
    msgDiv.style.cssText = `
      position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
      color: #fff; text-align: center; font-size: 32px; font-family: inherit;
      background: rgba(0,0,0,0.8); padding: 40px; border-radius: 15px;
      backdrop-filter: blur(10px);
    `;

    const title = document.createElement('div');
    title.style.fontSize = '36px';
    title.style.marginBottom = '20px';
    title.textContent = touchedBall ? '💥 Ball Hit!' : '⏹️ Game Over!';
    msgDiv.appendChild(title);

    const reason = document.createElement('div');
    reason.style.fontSize = '20px';
    reason.style.marginBottom = '15px';
    reason.style.color = '#ffaaaa';
    reason.textContent = touchedBall ? 'You touched a ball!' : 
                        'All balls stopped bouncing!';
    msgDiv.appendChild(reason);

    const scoreDiv = document.createElement('div');
    scoreDiv.style.fontSize = '28px';
    scoreDiv.style.margin = '20px 0';
    scoreDiv.style.color = '#ffff88';
    scoreDiv.textContent = `Final Score: ${window.GameState.score}`;
    msgDiv.appendChild(scoreDiv);

    if (window.GameState.combo > 1) {
      const comboDiv = document.createElement('div');
      comboDiv.style.fontSize = '18px';
      comboDiv.style.color = '#88ffff';
      comboDiv.textContent = `Best Combo: x${window.GameState.combo}`;
      msgDiv.appendChild(comboDiv);
    }

    const btn = document.createElement('button');
    btn.textContent = '🔄 Play Again';
    btn.style.cssText = `
      margin-top: 20px; padding: 12px 24px; font-size: 18px;
      border: none; border-radius: 25px; background: #667eea;
      color: white; cursor: pointer; transition: all 0.3s ease;
    `;
    btn.addEventListener('mouseover', () => btn.style.background = '#764ba2');
    btn.addEventListener('mouseout', () => btn.style.background = '#667eea');
    btn.addEventListener('click', () => {
      gameOverOverlay.style.display = 'none';
      window.Physics.initBalls();
      requestAnimationFrame(window.GameLoop.gameLoop);
    });
    msgDiv.appendChild(btn);
    gameOverOverlay.innerHTML = '';
    gameOverOverlay.appendChild(msgDiv);
  }
  
  function showQuitMessage() {
    const { gameOverOverlay, controls, infoDiv, timerDisplay, menuOverlay } = window.GameElements;
    gameOverOverlay.style.display = 'block';
    gameOverOverlay.style.pointerEvents = 'auto';
    gameOverOverlay.style.background = 'rgba(0,0,0,0.8)';
    
    const div = document.createElement('div');
    div.style.cssText = `
      position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
      color: #fff; font-size: 32px; font-family: inherit; text-align: center;
      background: rgba(0,0,0,0.8); padding: 40px; border-radius: 15px;
      backdrop-filter: blur(10px);
    `;
    
    const title = document.createElement('div');
    title.style.marginBottom = '30px';
    title.textContent = '👋 Game Quit';
    div.appendChild(title);
    
    const buttonContainer = document.createElement('div');
    buttonContainer.style.display = 'flex';
    buttonContainer.style.gap = '15px';
    buttonContainer.style.justifyContent = 'center';
    
    // Main Menu button
    const menuBtn = document.createElement('button');
    menuBtn.textContent = '🏠 Main Menu';
    menuBtn.style.cssText = `
      padding: 12px 24px; font-size: 18px;
      border: none; border-radius: 25px; background: #764ba2;
      color: white; cursor: pointer; transition: all 0.3s ease;
    `;
    menuBtn.addEventListener('mouseover', () => menuBtn.style.background = '#667eea');
    menuBtn.addEventListener('mouseout', () => menuBtn.style.background = '#764ba2');
    menuBtn.addEventListener('click', () => {
      gameOverOverlay.style.display = 'none';
      controls.style.display = 'none';
      infoDiv.style.display = 'none';
      timerDisplay.style.display = 'none';
      menuOverlay.style.display = 'flex';
      window.GameState.setGameOver(false);
    });
    
    // Play Again button  
    const playBtn = document.createElement('button');
    playBtn.textContent = '🔄 Play Again';
    playBtn.style.cssText = `
      padding: 12px 24px; font-size: 18px;
      border: none; border-radius: 25px; background: #667eea;
      color: white; cursor: pointer; transition: all 0.3s ease;
    `;
    playBtn.addEventListener('mouseover', () => playBtn.style.background = '#764ba2');
    playBtn.addEventListener('mouseout', () => playBtn.style.background = '#667eea');
    playBtn.addEventListener('click', () => {
      gameOverOverlay.style.display = 'none';
      window.Physics.initBalls();
      requestAnimationFrame(window.GameLoop.gameLoop);
    });
    
    buttonContainer.appendChild(menuBtn);
    buttonContainer.appendChild(playBtn);
    div.appendChild(buttonContainer);
    
    gameOverOverlay.innerHTML = '';
    gameOverOverlay.appendChild(div);
  }

  // Export UI functions
  window.UI = {
    getHighscores,
    addHighscore,
    showHighscores,
    showGameOverOverlay,
    showQuitMessage
  };
})();