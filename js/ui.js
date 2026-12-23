export class UIManager {
  constructor(overlayEl, callbacks = {}) {
    this.overlay = overlayEl;
    this.callbacks = callbacks;
    this.currentScreen = 'MENU';
    this.renderMainMenu();
  }

  clear() {
    this.overlay.innerHTML = '';
  }

  renderMainMenu() {
    this.currentScreen = 'MENU';
    this.clear();
    const screen = document.createElement('div');
    screen.className = 'ui-screen menu-screen';
    screen.innerHTML = `
      <div class="menu-card">
        <div class="game-badge">G0539 // MOVING CAMERA</div>
        <h1 class="game-title">SHIFTED <span>REALITY</span></h1>
        <p class="game-subtitle">Manipulate the camera. Reshape the world.</p>
        <div class="menu-buttons">
          <button class="btn btn-primary" data-action="play">PLAY</button>
          <button class="btn" data-action="levels">LEVEL SELECT</button>
          <button class="btn" data-action="howto">HOW TO PLAY</button>
          <button class="btn" data-action="settings">SETTINGS</button>
          <button class="btn" data-action="credits">CREDITS</button>
        </div>
      </div>
    `;
    this.overlay.appendChild(screen);
    this.bindMenuActions(screen);
  }

  renderHowToPlay() {
    this.currentScreen = 'HOWTO';
    this.clear();
    const screen = document.createElement('div');
    screen.className = 'ui-screen modal-screen';
    screen.innerHTML = `
      <div class="panel-card">
        <h2>HOW TO PLAY</h2>
        <div class="controls-grid">
          <div><kbd>A</kbd> / <kbd>D</kbd> or <kbd>←</kbd> <kbd>→</kbd></div><div>Move Left / Right</div>
          <div><kbd>W</kbd> / <kbd>Space</kbd> / <kbd>↑</kbd></div><div>Jump (Hold for higher)</div>
          <div><kbd>E</kbd></div><div>Activate Camera Trigger</div>
          <div><kbd>R</kbd></div><div>Restart Level</div>
          <div><kbd>P</kbd> / <kbd>Esc</kbd></div><div>Pause Game</div>
        </div>
        <p class="info-text">
          Step into glowing <strong>Camera Trigger Zones</strong> and press <kbd>E</kbd> to shift, rotate, or zoom the camera.
          Camera transformations physically move platforms, open new routes, and alter gravity!
        </p>
        <button class="btn btn-primary" data-action="back">BACK TO MENU</button>
      </div>
    `;
    this.overlay.appendChild(screen);
    screen.querySelector('[data-action="back"]').addEventListener('click', () => this.renderMainMenu());
  }

  renderCredits() {
    this.currentScreen = 'CREDITS';
    this.clear();
    const screen = document.createElement('div');
    screen.className = 'ui-screen modal-screen';
    screen.innerHTML = `
      <div class="panel-card">
        <h2>CREDITS</h2>
        <p class="info-text"><strong>SHIFTED REALITY</strong> — A 2D Moving Camera Puzzle-Platformer.</p>
        <p class="info-text">Built with HTML5 Canvas, CSS3, and Modular Vanilla JavaScript.</p>
        <button class="btn btn-primary" data-action="back">BACK TO MENU</button>
      </div>
    `;
    this.overlay.appendChild(screen);
    screen.querySelector('[data-action="back"]').addEventListener('click', () => this.renderMainMenu());
  }

  renderLevelSelect(levels, saveData) {
    this.currentScreen = 'LEVEL_SELECT';
    this.clear();
    const screen = document.createElement('div');
    screen.className = 'ui-screen modal-screen';
    const cardsHtml = levels
      .map((lvl, idx) => {
        const unlocked = lvl.id <= saveData.unlockedLevel;
        const completed = saveData.completedLevels.includes(lvl.id);
        const best = saveData.bestScores[lvl.id] || 0;
        return `
          <button class="level-card ${unlocked ? '' : 'locked'}" data-level="${idx}" ${unlocked ? '' : 'disabled'}>
            <div class="lvl-num">LEVEL ${lvl.id}</div>
            <div class="lvl-name">${lvl.name}</div>
            <div class="lvl-meta">${lvl.difficulty} • ${completed ? '✓ Cleared' : unlocked ? 'Unlocked' : '🔒 Locked'}</div>
            <div class="lvl-score">Best: ${best}</div>
          </button>
        `;
      })
      .join('');

    screen.innerHTML = `
      <div class="panel-card wide-card">
        <h2>SELECT LEVEL</h2>
        <div class="levels-grid">${cardsHtml}</div>
        <button class="btn" data-action="back">BACK TO MENU</button>
      </div>
    `;
    this.overlay.appendChild(screen);
    screen.querySelectorAll('.level-card:not(.locked)').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.level);
        if (this.callbacks.onSelectLevel) this.callbacks.onSelectLevel(idx);
      });
    });
    screen.querySelector('[data-action="back"]').addEventListener('click', () => this.renderMainMenu());
  }

  renderSettings(saveData, onSaveSettings) {
    this.currentScreen = 'SETTINGS';
    this.clear();
    const s = saveData.settings;
    const screen = document.createElement('div');
    screen.className = 'ui-screen modal-screen';
    screen.innerHTML = `
      <div class="panel-card">
        <h2>SETTINGS</h2>
        <div class="controls-grid">
          <label for="vol-range">Master Volume</label>
          <input id="vol-range" type="range" min="0" max="1" step="0.1" value="${s.masterVolume}" />
          <label for="sfx-toggle">Sound Effects</label>
          <input id="sfx-toggle" type="checkbox" ${s.sfxEnabled ? 'checked' : ''} />
          <label for="shake-toggle">Screen Shake</label>
          <input id="shake-toggle" type="checkbox" ${s.screenShake ? 'checked' : ''} />
          <label for="part-toggle">Particle Effects</label>
          <input id="part-toggle" type="checkbox" ${s.particles ? 'checked' : ''} />
        </div>
        <button class="btn btn-primary" data-action="save">SAVE & BACK</button>
      </div>
    `;
    this.overlay.appendChild(screen);
    screen.querySelector('[data-action="save"]').addEventListener('click', () => {
      const updated = {
        masterVolume: Number(screen.querySelector('#vol-range').value),
        sfxEnabled: screen.querySelector('#sfx-toggle').checked,
        screenShake: screen.querySelector('#shake-toggle').checked,
        particles: screen.querySelector('#part-toggle').checked,
      };
      if (onSaveSettings) onSaveSettings(updated);
      this.renderMainMenu();
    });
  }

  renderPauseMenu({ onResume, onRestart, onMenu }) {
    this.currentScreen = 'PAUSED';
    this.clear();
    const screen = document.createElement('div');
    screen.className = 'ui-screen modal-screen';
    screen.innerHTML = `
      <div class="panel-card">
        <h2>PAUSED</h2>
        <div class="menu-buttons">
          <button class="btn btn-primary" data-action="resume">RESUME</button>
          <button class="btn" data-action="restart">RESTART LEVEL</button>
          <button class="btn" data-action="menu">MAIN MENU</button>
        </div>
      </div>
    `;
    this.overlay.appendChild(screen);
    screen.querySelector('[data-action="resume"]').addEventListener('click', onResume);
    screen.querySelector('[data-action="restart"]').addEventListener('click', onRestart);
    screen.querySelector('[data-action="menu"]').addEventListener('click', onMenu);
  }

  renderVictoryScreen({ score, deaths, onPlayAgain, onMenu }) {
    this.currentScreen = 'VICTORY';
    this.clear();
    const screen = document.createElement('div');
    screen.className = 'ui-screen modal-screen';
    screen.innerHTML = `
      <div class="panel-card">
        <div class="game-badge">REALITY RESTORED</div>
        <h2 class="game-title">VICTORY!</h2>
        <p class="info-text">You conquered all 6 levels of <strong>SHIFTED REALITY</strong>.</p>
        <p class="info-text">Final Score: <strong>${score}</strong> • Total Deaths: <strong>${deaths}</strong></p>
        <div class="menu-buttons">
          <button class="btn btn-primary" data-action="again">PLAY AGAIN</button>
          <button class="btn" data-action="menu">MAIN MENU</button>
        </div>
      </div>
    `;
    this.overlay.appendChild(screen);
    screen.querySelector('[data-action="again"]').addEventListener('click', onPlayAgain);
    screen.querySelector('[data-action="menu"]').addEventListener('click', onMenu);
  }

  bindMenuActions(container) {
    container.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        if (action === 'play' && this.callbacks.onPlay) this.callbacks.onPlay();
        else if (action === 'levels' && this.callbacks.onLevelSelect) this.callbacks.onLevelSelect();
        else if (action === 'howto') this.renderHowToPlay();
        else if (action === 'settings' && this.callbacks.onSettings) this.callbacks.onSettings();
        else if (action === 'credits') this.renderCredits();
      });
    });
  }
}
