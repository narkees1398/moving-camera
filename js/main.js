import { UIManager } from './ui.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('ui-overlay');

function drawMenuBackdrop() {
  ctx.fillStyle = '#070913';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  drawMenuBackdrop();
  new UIManager(overlay, {
    onPlay: () => console.log('Play clicked'),
    onLevelSelect: () => console.log('Level Select clicked'),
    onSettings: () => console.log('Settings clicked'),
  });
});
