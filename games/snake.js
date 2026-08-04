// Native Cyber Snake 2077 Component
window.SnakeGameComponent = {
  gameInterval: null,

  render(container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:16px; width:100%; max-width:680px; margin:0 auto;">
        
        <!-- Instructions Banner -->
        <div class="game-instructions-card">
          <h4>📖 How to Play: Cyber Snake 2077</h4>
          <p>🎯 <strong>Objective:</strong> Guide the neon cyber snake to eat food pellets 🔴 and grow. Avoid hitting the grid walls or your own tail!</p>
          <p>🎮 <strong>Controls:</strong> Use Arrow Keys (⬆ ⬇ ⬅ ➡) on your keyboard to turn.</p>
        </div>

        <div style="display:flex; justify-content:space-between; width:100%; align-items:center;" class="glass-panel" style="padding:12px 20px;">
          <h3 style="color:#22c55e; font-weight:800;">🐍 CYBER SNAKE</h3>
          <span style="font-weight:800; font-size:1.2rem; color:#38bdf8;">Score: <span id="snake-score">0</span></span>
          <button id="snake-start-btn" class="btn btn-primary">Start / Restart</button>
        </div>

        <canvas id="snake-canvas" width="500" height="500" style="background:#030712; border-radius:16px; border:2px solid rgba(255,255,255,0.1); width:100%; max-width:500px; aspect-ratio:1;"></canvas>
      </div>
    `;

    const canvas = document.getElementById('snake-canvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('snake-score');
    
    const gridSize = 20;
    const tileSize = canvas.width / gridSize;
    
    let snake = [{x: 10, y: 10}];
    let food = {x: 5, y: 5};
    let dx = 1, dy = 0;
    let score = 0;

    const self = this;

    function spawnFood() {
      food = {
        x: Math.floor(Math.random() * gridSize),
        y: Math.floor(Math.random() * gridSize)
      };
    }

    function update() {
      const head = {x: snake[0].x + dx, y: snake[0].y + dy};

      if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize ||
          snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        clearInterval(self.gameInterval);
        sounds.playGameOver();
        showGameOver(score);
        return;
      }

      snake.unshift(head);

      if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreEl.innerText = score;
        sounds.playPop(600);
        spawnFood();
      } else {
        snake.pop();
      }

      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Food
      ctx.fillStyle = '#f43f5e';
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(food.x * tileSize + tileSize/2, food.y * tileSize + tileSize/2, tileSize/2 - 2, 0, Math.PI * 2);
      ctx.fill();

      // Draw Snake
      snake.forEach((segment, idx) => {
        ctx.fillStyle = idx === 0 ? '#22c55e' : '#4ade80';
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = idx === 0 ? 14 : 4;
        ctx.fillRect(segment.x * tileSize + 1, segment.y * tileSize + 1, tileSize - 2, tileSize - 2);
      });
    }

    function showGameOver(finalScore) {
      const modal = document.createElement('div');
      modal.className = 'victory-modal-overlay';
      modal.innerHTML = `
        <div class="victory-card glass-panel">
          <div class="trophy">💥</div>
          <h2>GAME OVER!</h2>
          <p>Final Score: <strong>${finalScore}</strong></p>
          <button id="snake-modal-again" class="btn btn-primary">Play Again</button>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector('#snake-modal-again').addEventListener('click', () => {
        document.body.removeChild(modal);
        startGame();
      });
    }

    this.keydownHandler = (e) => {
      if (e.key === 'ArrowUp' && dy === 0) { dx = 0; dy = -1; }
      if (e.key === 'ArrowDown' && dy === 0) { dx = 0; dy = 1; }
      if (e.key === 'ArrowLeft' && dx === 0) { dx = -1; dy = 0; }
      if (e.key === 'ArrowRight' && dx === 0) { dx = 1; dy = 0; }
    };

    document.addEventListener('keydown', this.keydownHandler);

    function startGame() {
      snake = [{x: 10, y: 10}];
      dx = 1; dy = 0;
      score = 0;
      scoreEl.innerText = score;
      spawnFood();
      clearInterval(self.gameInterval);
      self.gameInterval = setInterval(update, 110);
    }

    document.getElementById('snake-start-btn').addEventListener('click', () => {
      sounds.playClick();
      startGame();
    });

    draw();
  },

  destroy() {
    if (this.gameInterval) clearInterval(this.gameInterval);
    if (this.keydownHandler) document.removeEventListener('keydown', this.keydownHandler);
    const modal = document.querySelector('.victory-modal-overlay');
    if (modal) modal.remove();
  }
};