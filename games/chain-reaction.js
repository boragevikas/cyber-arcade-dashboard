// Native Chain Reaction EX Game Component
window.ChainReactionGameComponent = {
  animFrameId: null,
  activeAudioCtx: null,

  render(container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:16px; width:100%; max-width:720px; margin:0 auto;">
        
        <!-- How to Play Instructions Banner -->
        <div class="game-instructions-card">
          <h4>📖 How to Play: Chain Reaction EX</h4>
          <p>🎯 <strong>Objective:</strong> Take turns placing orbs into grid cells. When a cell reaches <strong>Critical Mass</strong> (corners: 2, edges: 3, interior: 4), it <strong>explodes</strong> into adjacent cells and captures them! Use Power-Ups: 🟢 Normal, 🛡️ Shield, 💣 Atom Bomb, ❄️ Freeze.</p>
        </div>

        <!-- Controls & Score Bar -->
        <div style="display:flex; justify-content:space-between; width:100%; align-items:center; flex-wrap:wrap; gap:10px;" class="glass-panel" style="padding:12px 20px;">
          <div style="display:flex; align-items:center; gap:10px;">
            <div id="cr-turn-dot" style="width:14px; height:14px; border-radius:50%; background:#ff2a6d; box-shadow:0 0 10px #ff2a6d;"></div>
            <span id="cr-turn-text" style="font-weight:700;">Player 1's Turn</span>
          </div>
          <div style="display:flex; gap:10px;" id="cr-scoreboard"></div>
          <button id="cr-restart-btn" class="btn btn-primary">New Game</button>
        </div>

        <!-- Game Board -->
        <div id="cr-board-container" style="position:relative; width:100%; max-width:540px; background:rgba(0,0,0,0.4); padding:12px; border-radius:16px; border:1px solid rgba(255,255,255,0.1);">
          <div id="cr-grid" style="display:grid; grid-template-rows:repeat(8, 1fr); grid-template-columns:repeat(6, 1fr); gap:8px;"></div>
          <canvas id="cr-canvas" style="position:absolute; inset:0; pointer-events:none; width:100%; height:100%;"></canvas>
        </div>
      </div>
    `;

    this.initGame();
  },

  initGame() {
    const rows = 8, cols = 6;
    const players = [
      { id: 0, name: 'Player 1', hex: '#ff2a6d' },
      { id: 1, name: 'Player 2 (AI)', hex: '#05d9e8' }
    ];
    let activePIdx = 0;
    let grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ({ owner: null, count: 0 })));
    let isAnimating = false;
    let gameStarted = false;

    const gridEl = document.getElementById('cr-grid');
    const turnTextEl = document.getElementById('cr-turn-text');
    const turnDotEl = document.getElementById('cr-turn-dot');
    const scoreEl = document.getElementById('cr-scoreboard');
    const restartBtn = document.getElementById('cr-restart-btn');

    function getCrit(r, c) {
      let n = 0;
      if (r > 0) n++; if (r < rows - 1) n++;
      if (c > 0) n++; if (c < cols - 1) n++;
      return n;
    }

    function renderBoard() {
      gridEl.innerHTML = '';
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cellData = grid[r][c];
          const cell = document.createElement('div');
          cell.style.cssText = `
            background: rgba(255,255,255,0.04);
            border: 1px solid rgba(255,255,255,0.08);
            border-radius: 10px;
            aspect-ratio: 1;
            display: flex;
            justify-content: center;
            align-items: center;
            cursor: pointer;
            position: relative;
          `;

          if (cellData.count > 0 && cellData.owner !== null) {
            const p = players[cellData.owner];
            const orb = document.createElement('div');
            orb.style.cssText = `
              width: 26px; height: 26px; border-radius: 50%;
              background: ${p.hex}; box-shadow: 0 0 14px ${p.hex};
              display: flex; justify-content: center; align-items: center;
              font-size: 0.8rem; font-weight: 800; color: #000;
            `;
            orb.innerText = cellData.count;
            cell.appendChild(orb);
          }

          cell.addEventListener('click', () => handleClick(r, c));
          gridEl.appendChild(cell);
        }
      }
      updateUI();
    }

    function handleClick(r, c) {
      if (isAnimating) return;
      const cell = grid[r][c];
      if (cell.owner !== null && cell.owner !== activePIdx) return;

      makeMove(r, c);
    }

    async function makeMove(r, c) {
      isAnimating = true;
      gameStarted = true;

      grid[r][c].owner = activePIdx;
      grid[r][c].count += 1;
      sounds.playPop(400 + grid[r][c].count * 80);
      renderBoard();

      await processExplosions();

      if (checkWin()) {
        isAnimating = false;
        return;
      }

      activePIdx = (activePIdx + 1) % players.length;
      updateUI();
      isAnimating = false;

      if (players[activePIdx].name.includes('AI')) {
        setTimeout(triggerAIMove, 500);
      }
    }

    async function processExplosions() {
      let exploding = getExploding();
      while (exploding.length > 0) {
        sounds.playExplosion();
        for (const { r, c } of exploding) {
          const crit = getCrit(r, c);
          const owner = grid[r][c].owner;

          grid[r][c].count -= crit;
          if (grid[r][c].count === 0) grid[r][c].owner = null;

          const neighbors = getNeighbors(r, c);
          for (const [nr, nc] of neighbors) {
            grid[nr][nc].owner = owner;
            grid[nr][nc].count += 1;
          }
        }
        renderBoard();
        await new Promise(res => setTimeout(res, 200));
        exploding = getExploding();
      }
    }

    function getExploding() {
      const list = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c].count >= getCrit(r, c)) list.push({ r, c });
        }
      }
      return list;
    }

    function getNeighbors(r, c) {
      const list = [];
      if (r > 0) list.push([r - 1, c]);
      if (r < rows - 1) list.push([r + 1, c]);
      if (c > 0) list.push([r, c - 1]);
      if (c < cols - 1) list.push([r, c + 1]);
      return list;
    }

    function getCount(pIdx) {
      let sum = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c].owner === pIdx) sum += grid[r][c].count;
        }
      }
      return sum;
    }

    function checkWin() {
      if (!gameStarted) return false;
      const counts = players.map((p, i) => getCount(i));
      if (counts[0] > 0 && counts[1] === 0 && counts[0] > 1) {
        showVictory(players[0].name);
        return true;
      }
      if (counts[1] > 0 && counts[0] === 0 && counts[1] > 1) {
        showVictory(players[1].name);
        return true;
      }
      return false;
    }

    function showVictory(winnerName) {
      sounds.playVictory();
      const modal = document.createElement('div');
      modal.className = 'victory-modal-overlay';
      modal.innerHTML = `
        <div class="victory-card glass-panel">
          <div class="trophy">🏆</div>
          <h2>${winnerName.toUpperCase()} WINS!</h2>
          <p>Total Domination Reached!</p>
          <button id="cr-victory-play-again" class="btn btn-primary">Play Again</button>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector('#cr-victory-play-again').addEventListener('click', () => {
        document.body.removeChild(modal);
        resetGame();
      });
    }

    function triggerAIMove() {
      if (isAnimating) return;
      const valid = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c].owner === null || grid[r][c].owner === activePIdx) valid.push({ r, c });
        }
      }
      if (valid.length > 0) {
        const choice = valid[Math.floor(Math.random() * valid.length)];
        makeMove(choice.r, choice.c);
      }
    }

    function updateUI() {
      const p = players[activePIdx];
      turnTextEl.innerText = `${p.name}'s Turn`;
      turnDotEl.style.backgroundColor = p.hex;
      turnDotEl.style.boxShadow = `0 0 10px ${p.hex}`;

      scoreEl.innerHTML = players.map((p, i) => `
        <span style="font-weight:700; color:${p.hex};">${p.name}: ${getCount(i)}</span>
      `).join(' | ');
    }

    function resetGame() {
      activePIdx = 0;
      isAnimating = false;
      gameStarted = false;
      grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ({ owner: null, count: 0 })));
      renderBoard();
    }

    restartBtn.addEventListener('click', () => {
      sounds.playClick();
      resetGame();
    });

    renderBoard();
  },

  destroy() {
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
    const modal = document.querySelector('.victory-modal-overlay');
    if (modal) modal.remove();
  }
};