// Neon Brick Breaker Component
window.BrickBreakerComponent = {
  render(container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:12px; width:100%; max-width:440px; margin:0 auto; padding:16px; background:rgba(15,23,42,0.8); border-radius:18px; border:1px solid rgba(255,255,255,0.1);">
        <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
          <h3 style="color:#f43f5e; font-weight:800;">🧱 NEON BRICK BREAKER</h3>
          <span style="font-weight:800; color:#38bdf8;">Score: <span id="bb-score">0</span></span>
        </div>
        <canvas id="bb-canvas" width="380" height="340" style="background:#030712; border-radius:12px; border:2px solid rgba(255,255,255,0.1); width:100%; aspect-ratio:38/34;"></canvas>
        <button id="bb-start" class="btn btn-primary" style="width:100%;">Start / Restart</button>
      </div>
    `;

    const canvas = document.getElementById('bb-canvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('bb-score');

    let paddleX = 150;
    let ballX = 190, ballY = 280, ballVX = 3, ballVY = -3;
    let score = 0;
    let animLoop = null;

    const brickRows = 4, brickCols = 6;
    const brickW = 56, brickH = 18, brickPadding = 6;
    let bricks = [];

    function initBricks() {
      bricks = [];
      for (let r = 0; r < brickRows; r++) {
        bricks[r] = [];
        for (let c = 0; c < brickCols; c++) {
          bricks[r][c] = { x: c * (brickW + brickPadding) + 12, y: r * (brickH + brickPadding) + 30, status: 1 };
        }
      }
    }

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      paddleX = e.clientX - rect.left - 35;
    });

    function update() {
      ballX += ballVX;
      ballY += ballVY;

      if (ballX <= 0 || ballX >= canvas.width) ballVX = -ballVX;
      if (ballY <= 0) ballVY = -ballVY;

      // Paddle collision
      if (ballY >= canvas.height - 30 && ballX >= paddleX && ballX <= paddleX + 70) {
        ballVY = -Math.abs(ballVY);
        sounds.playBounce();
      }

      // Brick collision
      for (let r = 0; r < brickRows; r++) {
        for (let c = 0; c < brickCols; c++) {
          const b = bricks[r][c];
          if (b.status === 1) {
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

      if (ballY > canvas.height) {
        cancelAnimationFrame(animLoop);
        sounds.playGameOver();
        alert('Game Over! Final Score: ' + score);
        return;
      }

      draw();
      animLoop = requestAnimationFrame(update);
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Paddle
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(paddleX, canvas.height - 20, 70, 10);

      // Ball
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ballX, ballY, 6, 0, Math.PI * 2);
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

    document.getElementById('bb-start').addEventListener('click', () => {
      paddleX = 150; ballX = 190; ballY = 280; ballVX = 3; ballVY = -3;
      score = 0; scoreEl.innerText = 0;
      initBricks();
      cancelAnimationFrame(animLoop);
      update();
    });

    initBricks();
    draw();
  }
};