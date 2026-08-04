// Native Neon Brick Breaker Component
window.BrickBreakerComponent = {
  animLoopId: null,

  render(container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:16px; width:100%; max-width:680px; margin:0 auto;">
        
        <!-- Instructions Banner -->
        <div class="game-instructions-card">
          <h4>📖 How to Play: Neon Brick Breaker</h4>
          <p>🎯 <strong>Objective:</strong> Move your paddle using your mouse cursor to bounce the energy ball and smash all the neon bricks at the top!</p>
          <p>🎮 <strong>Controls:</strong> Move your mouse left and right across the game screen.</p>
        </div>

        <div style="display:flex; justify-content:space-between; width:100%; align-items:center;" class="glass-panel" style="padding:12px 20px;">
          <h3 style="color:#f43f5e; font-weight:800;">🧱 NEON BRICK BREAKER</h3>
          <span style="font-weight:800; font-size:1.3rem; color:#38bdf8;">Score: <span id="bb-score">0</span></span>
          <button id="bb-start" class="btn btn-primary">Start / Restart</button>
        </div>

        <canvas id="bb-canvas" width="600" height="420" style="background:#030712; border-radius:16px; border:2px solid rgba(255,255,255,0.1); width:100%; aspect-ratio:10/7;"></canvas>
      </div>
    `;

    const canvas = document.getElementById('bb-canvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('bb-score');

    let paddleX = 250;
    let ballX = 300, ballY = 360, ballVX = 4, ballVY = -4;
    let score = 0;

    const brickRows = 4, brickCols = 8;
    const brickW = 66, brickH = 22, brickPadding = 6;
    let bricks = [];

    const self = this;

    function initBricks() {
      bricks = [];
      for (let r = 0; r < brickRows; r++) {
        bricks[r] = [];
        for (let c = 0; c < brickCols; c++) {
          bricks[r][c] = { x: c * (brickW + brickPadding) + 14, y: r * (brickH + brickPadding) + 40, status: 1 };
        }
      }
    }

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      paddleX = (e.clientX - rect.left) * (canvas.width / rect.width) - 45;
    });

    function update() {
      ballX += ballVX;
      ballY += ballVY;

      if (ballX <= 0 || ballX >= canvas.width) ballVX = -ballVX;
      if (ballY <= 0) ballVY = -ballVY;

      // Paddle collision
      if (ballY >= canvas.height - 30 && ballX >= paddleX && ballX <= paddleX + 90) {
        ballVY = -Math.abs(ballVY);
        sounds.playBounce();
      }

      // Brick collision
      let activeBricks = 0;
      for (let r = 0; r < brickRows; r++) {
        for (let c = 0; c < brickCols; c++) {
          const b = bricks[r][c];
          if (b.status === 1) {
            activeBricks++;
            if (ballX > b.x && ballX < b.x + brickW && ballY > b.y && ballY < b.y + brickH) {
              ballVY = -ballVY;
              b.status = 0;
              score += 20;
              scoreEl.innerText = score;
              sounds.playPop(700);
            }
          }
        }
      }

      if (activeBricks === 0) {
        cancelAnimationFrame(self.animLoopId);
        showVictory(true, score);
        return;
      }

      if (ballY > canvas.height) {
        cancelAnimationFrame(self.animLoopId);
        sounds.playGameOver();
        showVictory(false, score);
        return;
      }

      draw();
      self.animLoopId = requestAnimationFrame(update);
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Paddle
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.fillRect(paddleX, canvas.height - 20, 90, 12);

      // Ball
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#fff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(ballX, ballY, 7, 0, Math.PI * 2);
      ctx.fill();

      // Bricks
      const colors = ['#f43f5e', '#eab308', '#22c55e', '#818cf8'];
      for (let r = 0; r < brickRows; r++) {
        for (let c = 0; c < brickCols; c++) {
          const b = bricks[r][c];
          if (b.status === 1) {
            ctx.fillStyle = colors[r % colors.length];
            ctx.fillRect(b.x, b.y, brickW, brickH);
          }
        }
      }
    }

    function showVictory(isWin, finalScore) {
      if (isWin) sounds.playVictory();
      const modal = document.createElement('div');
      modal.className = 'victory-modal-overlay';
      modal.innerHTML = `
        <div class="victory-card glass-panel">
          <div class="trophy">${isWin ? '🏆' : '💥'}</div>
          <h2>${isWin ? 'STAGE CLEARED!' : 'GAME OVER!'}</h2>
          <p>Final Score: <strong>${finalScore}</strong></p>
          <button id="bb-again-btn" class="btn btn-primary">Play Again</button>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector('#bb-again-btn').addEventListener('click', () => {
        document.body.removeChild(modal);
        startGame();
      });
    }

    function startGame() {
      paddleX = 250; ballX = 300; ballY = 360; ballVX = 4; ballVY = -4;
      score = 0; scoreEl.innerText = 0;
      initBricks();
      cancelAnimationFrame(self.animLoopId);
      update();
    }

    document.getElementById('bb-start').addEventListener('click', () => {
      sounds.playClick();
      startGame();
    });

    initBricks();
    draw();
  },

  destroy() {
    if (this.animLoopId) cancelAnimationFrame(this.animLoopId);
    const modal = document.querySelector('.victory-modal-overlay');
    if (modal) modal.remove();
  }
};