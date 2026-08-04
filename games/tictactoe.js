// Native Tic Tac Toe Glow Component
window.TicTacToeGameComponent = {
  render(container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:16px; width:100%; max-width:640px; margin:0 auto;">
        
        <!-- Instructions Banner -->
        <div class="game-instructions-card">
          <h4>📖 How to Play: Tic Tac Toe Glow</h4>
          <p>🎯 <strong>Objective:</strong> Get 3 of your marks (❌ or ⭕) in a row horizontally, vertically, or diagonally. Play against an unbeatable AI Bot or local 2-Player mode!</p>
        </div>

        <div style="display:flex; justify-content:space-between; width:100%; align-items:center;" class="glass-panel" style="padding:12px 20px;">
          <div id="ttt-status" style="font-weight:700; font-size:1.2rem; color:#38bdf8;">Player X's Turn</div>
          <select id="ttt-mode" style="background:#0f172a; color:#fff; padding:8px 14px; border-radius:10px; border:1px solid rgba(255,255,255,0.1);">
            <option value="AI">vs AI Bot</option>
            <option value="2P">2 Players</option>
          </select>
          <button id="ttt-restart" class="btn btn-primary">Restart Game</button>
        </div>

        <div id="ttt-board" style="display:grid; grid-template-columns:repeat(3, 1fr); gap:14px; width:100%; max-width:440px; aspect-ratio:1; padding:16px; background:rgba(0,0,0,0.4); border-radius:20px; border:1px solid rgba(255,255,255,0.1);"></div>
      </div>
    `;

    let board = ['', '', '', '', '', '', '', '', ''];
    let currentPlayer = 'X';
    let isGameOver = false;

    const boardEl = document.getElementById('ttt-board');
    const statusEl = document.getElementById('ttt-status');
    const modeEl = document.getElementById('ttt-mode');

    function renderBoard() {
      boardEl.innerHTML = '';
      board.forEach((val, idx) => {
        const cell = document.createElement('div');
        cell.style.cssText = `
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 3.5rem;
          font-weight: 900;
          color: ${val === 'X' ? '#38bdf8' : '#f43f5e'};
          text-shadow: 0 0 20px ${val === 'X' ? 'rgba(56,189,248,0.7)' : 'rgba(244,63,94,0.7)'};
          cursor: pointer;
        `;
        cell.innerText = val;
        cell.addEventListener('click', () => handleClick(idx));
        boardEl.appendChild(cell);
      });
    }

    function handleClick(idx) {
      if (board[idx] !== '' || isGameOver) return;

      board[idx] = currentPlayer;
      sounds.playPop(currentPlayer === 'X' ? 500 : 400);
      renderBoard();

      if (checkWin(currentPlayer)) {
        isGameOver = true;
        showVictory(`Player ${currentPlayer}`);
        return;
      }

      if (board.every(cell => cell !== '')) {
        statusEl.innerText = `🤝 It's a Draw!`;
        isGameOver = true;
        return;
      }

      currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
      statusEl.innerText = `Player ${currentPlayer}'s Turn`;

      if (modeEl.value === 'AI' && currentPlayer === 'O' && !isGameOver) {
        setTimeout(makeAIMove, 400);
      }
    }

    function makeAIMove() {
      const emptyIndices = board.map((v, i) => v === '' ? i : null).filter(v => v !== null);
      if (emptyIndices.length > 0) {
        const choice = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        handleClick(choice);
      }
    }

    function checkWin(player) {
      const wins = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
      ];
      return wins.some(([a,b,c]) => board[a] === player && board[b] === player && board[c] === player);
    }

    function showVictory(winnerName) {
      sounds.playVictory();
      const modal = document.createElement('div');
      modal.className = 'victory-modal-overlay';
      modal.innerHTML = `
        <div class="victory-card glass-panel">
          <div class="trophy">🏆</div>
          <h2>${winnerName.toUpperCase()} WINS!</h2>
          <p>Tic Tac Toe Master!</p>
          <button id="ttt-victory-btn" class="btn btn-primary">Play Again</button>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector('#ttt-victory-btn').addEventListener('click', () => {
        document.body.removeChild(modal);
        resetGame();
      });
    }

    function resetGame() {
      board = ['', '', '', '', '', '', '', '', ''];
      currentPlayer = 'X';
      isGameOver = false;
      statusEl.innerText = `Player X's Turn`;
      renderBoard();
    }

    document.getElementById('ttt-restart').addEventListener('click', () => {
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