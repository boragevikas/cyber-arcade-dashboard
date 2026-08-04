// Tic Tac Toe Glow Game Component
window.TicTacToeGameComponent = {
  render(container) {
    container.innerHTML = `
      <div style="display:flex; flex-direction:column; align-items:center; gap:16px; width:100%; max-width:420px; margin:0 auto; padding:20px; background:rgba(15,23,42,0.8); border-radius:18px; border:1px solid rgba(255,255,255,0.1);">
        <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
          <h3 style="color:#38bdf8; font-weight:800;">❌ TIC TAC TOE GLOW</h3>
          <select id="ttt-mode" style="background:#0f172a; color:#fff; padding:6px 12px; border-radius:8px; border:1px solid rgba(255,255,255,0.1);">
            <option value="AI">vs AI Bot</option>
            <option value="2P">2 Players</option>
          </select>
        </div>
        <div id="ttt-status" style="font-weight:700; font-size:1.1rem; color:#f8fafc;">Player X's Turn</div>
        <div id="ttt-board" style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; width:100%; aspect-ratio:1;"></div>
        <button id="ttt-restart" class="btn btn-primary" style="width:100%;">Restart Game</button>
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
          border-radius: 12px;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 2.5rem;
          font-weight: 900;
          color: ${val === 'X' ? '#38bdf8' : '#f43f5e'};
          text-shadow: 0 0 15px ${val === 'X' ? 'rgba(56,189,248,0.6)' : 'rgba(244,63,94,0.6)'};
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
        statusEl.innerText = `🎉 Player ${currentPlayer} Wins!`;
        sounds.playVictory();
        isGameOver = true;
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

    document.getElementById('ttt-restart').addEventListener('click', () => {
      board = ['', '', '', '', '', '', '', '', ''];
      currentPlayer = 'X';
      isGameOver = false;
      statusEl.innerText = `Player X's Turn`;
      renderBoard();
    });

    renderBoard();
  }
};