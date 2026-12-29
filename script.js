const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const CANVAS_CONFIG = {
  width: 800,
  height: 500,
  aspectRatio: 800 / 500,
  dpr: 1,
};

function configureCanvas() {
  const wrapper = canvas.parentElement;
  const maxWidth = wrapper ? wrapper.clientWidth : window.innerWidth;
  const displayWidth = Math.min(maxWidth, CANVAS_CONFIG.width);
  const displayHeight = displayWidth / CANVAS_CONFIG.aspectRatio;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  CANVAS_CONFIG.dpr = dpr;

  // CSS display size
  canvas.style.width = `${displayWidth}px`;
  canvas.style.height = `${displayHeight}px`;

  // Internal drawing buffer size scaled by DPR for crisp rendering
  canvas.width = Math.round(CANVAS_CONFIG.width * dpr);
  canvas.height = Math.round(CANVAS_CONFIG.height * dpr);

  // Reset and scale context so drawing uses logical 800x500 coordinates
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function renderInitialFrame() {
  const { width, height } = CANVAS_CONFIG;

  // Background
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

  // Center indicator text
  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`Canvas ready (${width} × ${height})`, width / 2, height / 2);
}

function init() {
  configureCanvas();
  renderInitialFrame();

  window.addEventListener("resize", () => {
    configureCanvas();
    renderInitialFrame();
  });
}

document.addEventListener("DOMContentLoaded", init);
