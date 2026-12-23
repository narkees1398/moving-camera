// SHIFTED REALITY - Entry Point
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

function init() {
  ctx.fillStyle = '#070913';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#00f0ff';
  ctx.font = 'bold 28px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SHIFTED REALITY', canvas.width / 2, canvas.height / 2 - 10);

  ctx.fillStyle = '#8fa3c7';
  ctx.font = '16px Segoe UI, sans-serif';
  ctx.fillText('Initializing engine...', canvas.width / 2, canvas.height / 2 + 24);
}

window.addEventListener('DOMContentLoaded', init);
