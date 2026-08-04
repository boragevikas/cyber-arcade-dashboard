// Cyber Arcade Dashboard Controller
class CyberArcadeDashboard {
  constructor() {
    this.games = [
      {
        id: 'chain-reaction',
        title: 'Chain Reaction EX',
        category: 'strategy',
        icon: '⚡',
        description: 'Strategic cell explosion game with Shields, Atom Bombs, and Freeze power-ups!',
        players: '2 - 8 Players',
        launch: () => window.ChainReactionGameComponent.render(this.viewportEl),
        destroy: () => window.ChainReactionGameComponent.destroy && window.ChainReactionGameComponent.destroy()
      },
      {
        id: 'tictactoe',
        title: 'Tic Tac Toe Glow',
        category: 'strategy',
        icon: '❌',
        description: 'Classic 3x3 and 5x5 Tic Tac Toe with Neon Glow and Unbeatable AI Bot!',
        players: '1 - 2 Players',
        launch: () => window.TicTacToeGameComponent.render(this.viewportEl),
        destroy: () => window.TicTacToeGameComponent.destroy && window.TicTacToeGameComponent.destroy()
      },
      {
        id: 'snake',
        title: 'Cyber Snake 2077',
        category: 'arcade',
        icon: '🐍',
        description: 'Classic snake arcade game with speed boosts, portal warps, and neon particle trails!',
        players: '1 Player',
        launch: () => window.SnakeGameComponent.render(this.viewportEl),
        destroy: () => window.SnakeGameComponent.destroy && window.SnakeGameComponent.destroy()
      },
      {
        id: 'puzzle2048',
        title: '2048 Cyber Fusion',
        category: 'puzzle',
        icon: '🧩',
        description: 'Slide and combine matching tiles to reach the elusive 2048 neon tile!',
        players: '1 Player',
        launch: () => window.Puzzle2048Component.render(this.viewportEl),
        destroy: () => window.Puzzle2048Component.destroy && window.Puzzle2048Component.destroy()
      },
      {
        id: 'memory',
        title: 'Memory Match Arena',
        category: 'puzzle',
        icon: '🃏',
        description: 'Flip and match card pairs in as few moves as possible before time runs out!',
        players: '1 Player',
        launch: () => window.MemoryGameComponent.render(this.viewportEl),
        destroy: () => window.MemoryGameComponent.destroy && window.MemoryGameComponent.destroy()
      },
      {
        id: 'pong',
        title: 'Cyber Pong Arcade',
        category: 'arcade',
        icon: '🏓',
        description: 'Fast-paced retro table tennis against an adaptive AI paddle bot!',
        players: '1 Player vs AI',
        launch: () => window.PongGameComponent.render(this.viewportEl),
        destroy: () => window.PongGameComponent.destroy && window.PongGameComponent.destroy()
      },
      {
        id: 'brick-breaker',
        title: 'Neon Brick Breaker',
        category: 'arcade',
        icon: '🧱',
        description: 'Smash neon bricks with your paddle and collect multi-ball power-ups!',
        players: '1 Player',
        launch: () => window.BrickBreakerComponent.render(this.viewportEl),
        destroy: () => window.BrickBreakerComponent.destroy && window.BrickBreakerComponent.destroy()
      }
    ];

    this.activeCategory = 'all';
    this.searchQuery = '';
    this.activeGameId = null;

    // DOM References
    this.gridEl = document.getElementById('game-grid');
    this.stageModalEl = document.getElementById('game-stage-modal');
    this.viewportEl = document.getElementById('game-viewport');
    this.stageTitleEl = document.getElementById('active-game-title');

    this.init();
  }

  init() {
    this.bindEvents();
    this.renderCatalogue();
  }

  bindEvents() {
    // Category Filter Tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        sounds.playClick();
        document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        this.activeCategory = e.target.dataset.category;
        this.renderCatalogue();
      });
    });

    // Search Input
    document.getElementById('game-search-input').addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this.renderCatalogue();
    });

    // Sound Toggle
    document.getElementById('global-sound-btn').addEventListener('click', (e) => {
      sounds.enabled = !sounds.enabled;
      e.target.textContent = sounds.enabled ? '🔊' : '🔇';
    });

    // Stage Close & Back Buttons
    document.getElementById('back-to-hub-btn').addEventListener('click', () => this.closeStage());
    document.getElementById('stage-close-btn').addEventListener('click', () => this.closeStage());

    // Fullscreen Toggle
    document.getElementById('stage-fullscreen-btn').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        this.stageModalEl.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });
  }

  renderCatalogue() {
    this.gridEl.innerHTML = '';

    const filteredGames = this.games.filter(game => {
      const matchesCategory = this.activeCategory === 'all' || game.category === this.activeCategory;
      const matchesSearch = game.title.toLowerCase().includes(this.searchQuery) ||
                            game.description.toLowerCase().includes(this.searchQuery);
      return matchesCategory && matchesSearch;
    });

    if (filteredGames.length === 0) {
      this.gridEl.innerHTML = `<div class="no-results" style="grid-column: 1/-1; text-align:center; padding:40px; color:var(--text-muted);">
        <h4>No games found</h4>
        <p>Try searching for a different keyword or category.</p>
      </div>`;
      return;
    }

    filteredGames.forEach(game => {
      const card = document.createElement('div');
      card.className = 'game-card';
      card.innerHTML = `
        <div class="card-top">
          <div class="card-icon">${game.icon}</div>
          <span class="category-tag">${game.category}</span>
        </div>
        <div class="card-info">
          <h4>${game.title}</h4>
          <p>${game.description}</p>
        </div>
        <div class="card-bottom">
          <span class="players-badge">👤 ${game.players}</span>
          <button class="btn btn-primary play-btn" data-id="${game.id}">Play Now</button>
        </div>
      `;

      card.querySelector('.play-btn').addEventListener('click', () => {
        sounds.playClick();
        this.openGame(game.id);
      });

      this.gridEl.appendChild(card);
    });
  }

  openGame(gameId) {
    this.closeCurrentActiveGame();

    const game = this.games.find(g => g.id === gameId);
    if (!game) return;

    this.activeGameId = gameId;
    this.stageTitleEl.textContent = game.title;
    this.viewportEl.innerHTML = '';

    // Launch Game Component
    game.launch();
    this.stageModalEl.classList.remove('hidden');
  }

  closeCurrentActiveGame() {
    if (this.activeGameId) {
      const activeGame = this.games.find(g => g.id === this.activeGameId);
      if (activeGame && activeGame.destroy) {
        activeGame.destroy();
      }
    }
    this.viewportEl.innerHTML = '';
    this.activeGameId = null;
  }

  closeStage() {
    sounds.playClick();
    this.closeCurrentActiveGame();
    this.stageModalEl.classList.add('hidden');

    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }
}

// Instantiate Dashboard on DOM load
window.addEventListener('DOMContentLoaded', () => {
  window.arcadeDashboard = new CyberArcadeDashboard();
});