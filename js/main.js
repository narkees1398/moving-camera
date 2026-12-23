import { UIManager } from './ui.js';
import { Game } from './game.js';
import { LEVELS } from './levels.js';
import { loadSave } from './storage.js';

const canvas = document.getElementById('game-canvas');
const overlay = document.getElementById('ui-overlay');

window.addEventListener('DOMContentLoaded', () => {
  let game;
  const ui = new UIManager(overlay, {
    onPlay: () => {
      ui.clear();
      const save = loadSave();
      game.loadLevel(Math.max(0, save.unlockedLevel - 1));
    },
    onLevelSelect: () => {
      ui.renderLevelSelect(LEVELS, loadSave());
    },
    onSelectLevel: (idx) => {
      ui.clear();
      game.loadLevel(idx);
    },
    onSettings: () => console.log('Settings'),
  });

  game = new Game(canvas, ui);
  game.start();
});
