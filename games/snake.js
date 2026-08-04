// Cyber Snake 2077 Game Component
window.SnakeGameComponent = {
  render(container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:12px; width:100%; max-width:440px; margin:0 auto; padding:16px; background:rgba(15,23,42,0.8); border-radius:18px; border:1px solid rgba(255,255,255,0.1);">
        <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
          <h3 style="color:#22c55e; font-weight:800;">🐍 CYBER SNAKE 2077</h3>
          <span style="font-weight:800; color:#38bdf8;">Score: <span id="snake-score">0</span></span>
        </div>
        <canvas id="snake-canvas" width="380" height="380" style="background:#030712; border-radius:12px; border:2px solid rgba(255,255,255,0.1); width:100%; aspect-ratio:1;"></canvas>
        <button id="snake-start-btn" class="btn btn-primary" style="width:100%;">Start / Restart</button>
      </div>
    `;

    const canvas = document.getElementById('snake-canvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('snake-score');
    
    const gridSize = 19;
    const tileSize = canvas.width / gridSize;
    
    let snake = [{x: 9, y: 9}];
    let food = {x: 5, y: 5};
    let dx = 1, dy = 0;
    let score = 0;
    let gameLoop = null;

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
        clearInterval(gameLoop);
        sounds.playGameOver();
        alert('Game Over! Final Score: ' + score);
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
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(food.x * tileSize + tileSize/2, food.y * tileSize + tileSize/2, tileSize/2 - 2, 0, Math.PI * 2);
      ctx.fill();

      // Draw Snake
      snake.forEach((segment, idx) => {
        ctx.fillStyle = idx === 0 ? '#22c55e' : '#4ade80';
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = idx === 0 ? 12 : 4;
        ctx.fillRect(segment.x * tileSize + 1, segment.y * tileSize + 1, tileSize - 2, tileSize - 2);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' && dy === 0) { dx = 0; dy = -1; }
      if (e.key === 'ArrowDown' && dy === 0) { dx = 0; dy = 1; }
      if (e.key === 'ArrowLeft' && dx === 0) { dx = -1; dy = 0; }
      if (e.key === 'ArrowRight' && dx === 0) { dx = 1; dy = 0; }
    });

    document.getElementById('snake-start-btn').addEventListener('click', () => {
      snake = [{x: 9, y: 9}];
      dx = 1; dy = 0;
      score = 0;
      scoreEl.innerText = score;
      spawnFood();
      clearInterval(gameLoop);
      gameLoop = setInterval(update, 120);
    });

    draw();
  }
};