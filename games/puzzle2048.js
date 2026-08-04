// 2048 Cyber Fusion Game Component
window.Puzzle2048Component = {
  render(container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:12px; width:100%; max-width:400px; margin:0 auto; padding:16px; background:rgba(15,23,42,0.8); border-radius:18px; border:1px solid rgba(255,255,255,0.1);">
        <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
          <h3 style="color:#eab308; font-weight:800;">🧩 2048 FUSION</h3>
          <span style="font-weight:800; color:#38bdf8;">Score: <span id="p2048-score">0</span></span>
        </div>
        <div id="p2048-board" style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; width:100%; aspect-ratio:1; background:#030712; padding:8px; border-radius:12px;"></div>
        <button id="p2048-reset" class="btn btn-primary" style="width:100%;">New Game</button>
      </div>
    `;

    let grid = Array(16).fill(0);
    let score = 0;
    const boardEl = document.getElementById('p2048-board');
    const scoreEl = document.getElementById('p2048-score');

    function spawnTile() {
      const empty = grid.map((v, i) => v === 0 ? i : null).filter(v => v !== null);
      if (empty.length > 0) {
        const idx = empty[Math.floor(Math.random() * empty.length)];
        grid[idx] = Math.random() < 0.9 ? 2 : 4;
      }
    }

    function render() {
      boardEl.innerHTML = '';
      grid.forEach(val => {
        const cell = document.createElement('div');
        cell.style.cssText = `
          background: ${val > 0 ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.03)'};
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 8px;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 1.5rem;
          font-weight: 800;
          color: ${val > 0 ? '#38bdf8' : 'transparent'};
        `;
        cell.innerText = val > 0 ? val : '';
        boardEl.appendChild(cell);
      });
      scoreEl.innerText = score;
    }

    document.getElementById('p2048-reset').addEventListener('click', () => {
      grid = Array(16).fill(0);
      score = 0;
      spawnTile();
      spawnTile();
      render();
    });

    grid = Array(16).fill(0);
    spawnTile();
    spawnTile();
    render();
  }
};