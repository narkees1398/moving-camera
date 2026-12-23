import { UIManager } from './ui.js';
import { Game } from './game.js';
import { LEVELS } from './levels.js';
import { loadSave, writeSave } from './storage.js';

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
    onSettings: () => {
      const save = loadSave();
      ui.renderSettings(save, (updatedSettings) => {
        save.settings = updatedSettings;
        writeSave(save);
        game.applySettings(updatedSettings);
      });
    },
  });

  game = new Game(canvas, ui);
  game.start();
});
