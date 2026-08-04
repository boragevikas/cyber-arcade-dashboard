// Cyber Pong Arcade Component
window.PongGameComponent = {
  render(container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:12px; width:100%; max-width:440px; margin:0 auto; padding:16px; background:rgba(15,23,42,0.8); border-radius:18px; border:1px solid rgba(255,255,255,0.1);">
        <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
          <h3 style="color:#38bdf8; font-weight:800;">🏓 CYBER PONG</h3>
          <span style="font-weight:800; color:#38bdf8;"><span id="pong-p1">0</span> : <span id="pong-ai">0</span></span>
        </div>
        <canvas id="pong-canvas" width="400" height="300" style="background:#030712; border-radius:12px; border:2px solid rgba(255,255,255,0.1); width:100%; aspect-ratio:4/3;"></canvas>
        <button id="pong-start" class="btn btn-primary" style="width:100%;">Start / Restart</button>
      </div>
    `;

    const canvas = document.getElementById('pong-canvas');
    const ctx = canvas.getContext('2d');
    const p1ScoreEl = document.getElementById('pong-p1');
    const aiScoreEl = document.getElementById('pong-ai');

    let p1Y = 120, aiY = 120;
    let ballX = 200, ballY = 150, ballVX = 4, ballVY = 3;
    let p1Score = 0, aiScore = 0;
    let animLoop = null;

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      p1Y = e.clientY - rect.top - 30;
    });

    function update() {
      ballX += ballVX;
      ballY += ballVY;

      // AI movement
      aiY += (ballY - (aiY + 30)) * 0.08;

      // Bounce top/bottom
      if (ballY <= 0 || ballY >= canvas.height) ballVY = -ballVY;

      // Bounce Paddle P1
      if (ballX <= 20 && ballY >= p1Y && ballY <= p1Y + 60) {
        ballVX = Math.abs(ballVX) + 0.2;
        sounds.playBounce();
      }

      // Bounce Paddle AI
      if (ballX >= canvas.width - 20 && ballY >= aiY && ballY <= aiY + 60) {
        ballVX = -Math.abs(ballVX) - 0.2;
        sounds.playBounce();
      }

      // Score
      if (ballX < 0) {
        aiScore++;
        aiScoreEl.innerText = aiScore;
        resetBall();
      }
      if (ballX > canvas.width) {
        p1Score++;
        p1ScoreEl.innerText = p1Score;
        resetBall();
      }

      draw();
      animLoop = requestAnimationFrame(update);
    }

    function resetBall() {
      ballX = 200; ballY = 150;
      ballVX = (Math.random() < 0.5 ? 1 : -1) * 4;
      ballVY = (Math.random() < 0.5 ? 1 : -1) * 3;
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(10, p1Y, 10, 60);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(canvas.width - 20, aiY, 10, 60);

      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ballX, ballY, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    document.getElementById('pong-start').addEventListener('click', () => {
      p1Score = 0; aiScore = 0;
      p1ScoreEl.innerText = 0; aiScoreEl.innerText = 0;
      resetBall();
      cancelAnimationFrame(animLoop);
      update();
    });

    draw();
  }
};