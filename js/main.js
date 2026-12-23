import { UIManager } from './ui.js';
import { Game, GameState } from './game.js';

const canvas = document.getElementById('game-canvas');
const overlay = document.getElementById('ui-overlay');

window.addEventListener('DOMContentLoaded', () => {
  let game;
  const ui = new UIManager(overlay, {
    onPlay: () => {
      ui.clear();
      game.setState(GameState.PLAYING);
    },
    onLevelSelect: () => console.log('Level Select'),
    onSettings: () => console.log('Settings'),
  });

  game = new Game(canvas, ui);
  game.start();
});
