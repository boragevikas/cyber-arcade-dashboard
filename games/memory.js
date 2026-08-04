// Native Memory Match Component
window.MemoryGameComponent = {
  render(container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:16px; width:100%; max-width:640px; margin:0 auto;">
        
        <!-- Instructions Banner -->
        <div class="game-instructions-card">
          <h4>📖 How to Play: Memory Match Arena</h4>
          <p>🎯 <strong>Objective:</strong> Click on cards to flip them over. Find all matching icon pairs in as few moves as possible!</p>
        </div>

        <div style="display:flex; justify-content:space-between; width:100%; align-items:center;" class="glass-panel" style="padding:12px 20px;">
          <h3 style="color:#818cf8; font-weight:800;">🃏 MEMORY MATCH</h3>
          <span style="font-weight:800; font-size:1.2rem; color:#38bdf8;">Matches: <span id="mem-matches">0</span> / 6</span>
          <button id="mem-reset" class="btn btn-primary">Restart Game</button>
        </div>

        <div id="mem-board" style="display:grid; grid-template-columns:repeat(4, 1fr); gap:14px; width:100%; max-width:480px; aspect-ratio:1;"></div>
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
          border-radius: 14px;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 2.4rem;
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
            showVictory();
          }
        } else {
          setTimeout(() => {
            if (flipped[0]) flipped[0].cardEl.innerText = '❓';
            if (flipped[1]) flipped[1].cardEl.innerText = '❓';
            flipped = [];
          }, 800);
        }
      }
    }

    function showVictory() {
      sounds.playVictory();
      const modal = document.createElement('div');
      modal.className = 'victory-modal-overlay';
      modal.innerHTML = `
        <div class="victory-card glass-panel">
          <div class="trophy">🏆</div>
          <h2>CONGRATULATIONS!</h2>
          <p>All Memory Cards Matched!</p>
          <button id="mem-modal-again" class="btn btn-primary">Play Again</button>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector('#mem-modal-again').addEventListener('click', () => {
        document.body.removeChild(modal);
        resetGame();
      });
    }

    function resetGame() {
      cards = [...icons, ...icons].sort(() => Math.random() - 0.5);
      flipped = [];
      matchedCount = 0;
      matchesEl.innerText = 0;
      renderBoard();
    }

    document.getElementById('mem-reset').addEventListener('click', () => {
      sounds.playClick();
      resetGame();
    });

    renderBoard();
  },

  destroy() {
    const modal = document.querySelector('.victory-modal-overlay');
    if (modal) modal.remove();
  }
};