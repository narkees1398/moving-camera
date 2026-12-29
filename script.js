const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const scoreEl = document.getElementById("score");
const positionEl = document.getElementById("position");

const CANVAS_CONFIG = {
  width: 800,
  height: 500,
  aspectRatio: 800 / 500,
  dpr: 1,
};

const gameState = {
  isRunning: false,
  elapsedTime: 0,
  lastTimestamp: 0,
  rafId: null,
  score: 0,
  camera: { x: 0, y: 0 },
};

function configureCanvas() {
  const wrapper = canvas.parentElement;
  const maxWidth = wrapper ? wrapper.clientWidth : window.innerWidth;
  const displayWidth = Math.min(maxWidth, CANVAS_CONFIG.width);
  const displayHeight = displayWidth / CANVAS_CONFIG.aspectRatio;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  CANVAS_CONFIG.dpr = dpr;

  canvas.style.width = `${displayWidth}px`;
  canvas.style.height = `${displayHeight}px`;

  canvas.width = Math.round(CANVAS_CONFIG.width * dpr);
  canvas.height = Math.round(CANVAS_CONFIG.height * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function update(dt) {
  gameState.elapsedTime += dt;
}

function render() {
  const { width, height } = CANVAS_CONFIG;

  // Clear background
  ctx.fillStyle = "#0b1220";
  ctx.fillRect(0, 0, width, height);

  // Subtle reference grid
  const gridSize = 50;
  ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= width; x += gridSize) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0; y <= height; y += gridSize) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // Status text
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 18px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const status = gameState.isRunning ? "Running" : "Paused";
  ctx.fillText(
    `${status} — ${gameState.elapsedTime.toFixed(1)}s`,
    width / 2,
    height / 2
  );

  // Sync HUD
  if (scoreEl) scoreEl.textContent = `Score: ${gameState.score}`;
  if (positionEl) {
    positionEl.textContent = `Camera: (${Math.round(gameState.camera.x)}, ${Math.round(gameState.camera.y)})`;
  }
}

function gameLoop(timestamp) {
  if (!gameState.isRunning) return;

  if (!gameState.lastTimestamp) {
    gameState.lastTimestamp = timestamp;
  }

  // Delta time in seconds, clamped to prevent jumps after tab switch
  const dt = Math.min((timestamp - gameState.lastTimestamp) / 1000, 0.05);
  gameState.lastTimestamp = timestamp;

  update(dt);
  render();

  gameState.rafId = requestAnimationFrame(gameLoop);
}

function startGame() {
  if (gameState.isRunning) {
    // Pause
    gameState.isRunning = false;
    if (gameState.rafId !== null) {
      cancelAnimationFrame(gameState.rafId);
      gameState.rafId = null;
    }
    if (startBtn) startBtn.textContent = "Resume";
    render();
    return;
  }

  gameState.isRunning = true;
  gameState.lastTimestamp = 0;
  if (startBtn) startBtn.textContent = "Pause";
  gameState.rafId = requestAnimationFrame(gameLoop);
}

function resetGame() {
  gameState.isRunning = false;
  if (gameState.rafId !== null) {
    cancelAnimationFrame(gameState.rafId);
    gameState.rafId = null;
  }

  gameState.elapsedTime = 0;
  gameState.lastTimestamp = 0;
  gameState.score = 0;
  gameState.camera.x = 0;
  gameState.camera.y = 0;

  if (startBtn) startBtn.textContent = "Start";
  render();
}

function init() {
  configureCanvas();
  render();

  if (startBtn) startBtn.addEventListener("click", startGame);
  if (resetBtn) resetBtn.addEventListener("click", resetGame);

  window.addEventListener("resize", () => {
    configureCanvas();
    render();
  });
}

document.addEventListener("DOMContentLoaded", init);
