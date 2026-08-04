// Memory Match Arena Component
window.MemoryGameComponent = {
  render(container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:12px; width:100%; max-width:400px; margin:0 auto; padding:16px; background:rgba(15,23,42,0.8); border-radius:18px; border:1px solid rgba(255,255,255,0.1);">
        <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
          <h3 style="color:#818cf8; font-weight:800;">🃏 MEMORY MATCH</h3>
          <span style="font-weight:800; color:#38bdf8;">Matches: <span id="mem-matches">0</span> / 6</span>
        </div>
        <div id="mem-board" style="display:grid; grid-template-columns:repeat(4, 1fr); gap:10px; width:100%; aspect-ratio:1;"></div>
        <button id="mem-reset" class="btn btn-primary" style="width:100%;">Restart Game</button>
      </div>
    `;

    const icons = ['🚀', '👾', '⚡', '💎', '🔥', '🔮'];
    let cards = [...icons, ...icons].sort(() => Math.random() - 0.5);
    let flipped = [];
    let matchedCount = 0;
    const boardEl = document.getElementById('mem-board');
    const matchesEl = document.getElementById('mem-matches');

    function renderBoard() {
      boardEl.innerHTML = '';
      cards.forEach((icon, idx) => {
        const card = document.createElement('div');
        card.dataset.idx = idx;
        card.style.cssText = `
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 2rem;
          cursor: pointer;
          transition: transform 0.3s;
        `;
        card.innerText = '❓';
        card.addEventListener('click', () => handleFlip(card, icon, idx));
        boardEl.appendChild(card);
      });
    }

    function handleFlip(cardEl, icon, idx) {
      if (flipped.length === 2 || cardEl.innerText !== '❓') return;

      cardEl.innerText = icon;
      sounds.playPop(500);
      flipped.push({ cardEl, icon, idx });

      if (flipped.length === 2) {
        if (flipped[0].icon === flipped[1].icon) {
          matchedCount++;
          matchesEl.innerText = matchedCount;
          sounds.playVictory();
          flipped = [];
          if (matchedCount === 6) {
            setTimeout(() => alert('🎉 Congratulations! Memory Cleared!'), 200);
          }
        } else {
          setTimeout(() => {
            flipped[0].cardEl.innerText = '❓';
            flipped[1].cardEl.innerText = '❓';
            flipped = [];
          }, 800);
        }
      }
    }

    document.getElementById('mem-reset').addEventListener('click', () => {
      cards = [...icons, ...icons].sort(() => Math.random() - 0.5);
      flipped = [];
      matchedCount = 0;
      matchesEl.innerText = 0;
      renderBoard();
    });

    renderBoard();
  }
};