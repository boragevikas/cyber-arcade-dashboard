// Native Cyber Pong Component
window.PongGameComponent = {
  animLoopId: null,

  render(container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:16px; width:100%; max-width:680px; margin:0 auto;">
        
        <!-- Instructions Banner -->
        <div class="game-instructions-card">
          <h4>📖 How to Play: Cyber Pong Arcade</h4>
          <p>🎯 <strong>Objective:</strong> Move your blue paddle (left) up and down with your mouse cursor to bounce the cyber puck past the red AI paddle!</p>
          <p>🎮 <strong>Controls:</strong> Move your mouse over the canvas area to align your paddle.</p>
        </div>

        <div style="display:flex; justify-content:space-between; width:100%; align-items:center;" class="glass-panel" style="padding:12px 20px;">
          <h3 style="color:#38bdf8; font-weight:800;">🏓 CYBER PONG</h3>
          <span style="font-weight:800; font-size:1.3rem; color:#38bdf8;"><span id="pong-p1">0</span> : <span id="pong-ai">0</span></span>
          <button id="pong-start" class="btn btn-primary">Start / Restart</button>
        </div>

        <canvas id="pong-canvas" width="600" height="400" style="background:#030712; border-radius:16px; border:2px solid rgba(255,255,255,0.1); width:100%; aspect-ratio:3/2;"></canvas>
      </div>
    `;

    const canvas = document.getElementById('pong-canvas');
    const ctx = canvas.getContext('2d');
    const p1ScoreEl = document.getElementById('pong-p1');
    const aiScoreEl = document.getElementById('pong-ai');

    let p1Y = 170, aiY = 170;
    let ballX = 300, ballY = 200, ballVX = 5, ballVY = 4;
    let p1Score = 0, aiScore = 0;

    const self = this;

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      p1Y = (e.clientY - rect.top) * (canvas.height / rect.height) - 35;
    });

    function update() {
      ballX += ballVX;
      ballY += ballVY;

      // AI paddle movement
      aiY += (ballY - (aiY + 35)) * 0.09;

      // Bounce top/bottom
      if (ballY <= 0 || ballY >= canvas.height) ballVY = -ballVY;

      // Bounce Paddle P1
      if (ballX <= 25 && ballY >= p1Y && ballY <= p1Y + 70) {
        ballVX = Math.abs(ballVX) + 0.3;
        sounds.playBounce();
      }

      // Bounce Paddle AI
      if (ballX >= canvas.width - 25 && ballY >= aiY && ballY <= aiY + 70) {
        ballVX = -Math.abs(ballVX) - 0.3;
        sounds.playBounce();
      }

      // Score logic
      if (ballX < 0) {
        aiScore++;
        aiScoreEl.innerText = aiScore;
        resetBall();
        if (aiScore >= 5) showVictory('AI Bot');
      }
      if (ballX > canvas.width) {
        p1Score++;
        p1ScoreEl.innerText = p1Score;
        resetBall();
        if (p1Score >= 5) showVictory('Player 1');
      }

      draw();
      self.animLoopId = requestAnimationFrame(update);
    }

    function resetBall() {
      ballX = 300; ballY = 200;
      ballVX = (Math.random() < 0.5 ? 1 : -1) * 5;
      ballVY = (Math.random() < 0.5 ? 1 : -1) * 4;
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(14, p1Y, 12, 70);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(canvas.width - 26, aiY, 12, 70);

      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#fff';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(ballX, ballY, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    function showVictory(winner) {
      cancelAnimationFrame(self.animLoopId);
      sounds.playVictory();
      const modal = document.createElement('div');
      modal.className = 'victory-modal-overlay';
      modal.innerHTML = `
        <div class="victory-card glass-panel">
          <div class="trophy">🏆</div>
          <h2>${winner.toUpperCase()} WINS!</h2>
          <p>Score: ${p1Score} - ${aiScore}</p>
          <button id="pong-again-btn" class="btn btn-primary">Play Again</button>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector('#pong-again-btn').addEventListener('click', () => {
        document.body.removeChild(modal);
        p1Score = 0; aiScore = 0;
        p1ScoreEl.innerText = 0; aiScoreEl.innerText = 0;
        resetBall();
        update();
      });
    }

    document.getElementById('pong-start').addEventListener('click', () => {
      sounds.playClick();
      p1Score = 0; aiScore = 0;
      p1ScoreEl.innerText = 0; aiScoreEl.innerText = 0;
      resetBall();
      cancelAnimationFrame(self.animLoopId);
      update();
    });

    draw();
  },

  destroy() {
    if (this.animLoopId) cancelAnimationFrame(this.animLoopId);
    const modal = document.querySelector('.victory-modal-overlay');
    if (modal) modal.remove();
  }
};