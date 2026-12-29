const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");
const restartLevelBtn = document.getElementById("restartLevelBtn");
const resetBtn = document.getElementById("resetBtn");
const levelEl = document.getElementById("level");
const scoreEl = document.getElementById("score");
const timerEl = document.getElementById("timer");
const statusEl = document.getElementById("status");
const positionEl = document.getElementById("position");

const CANVAS_CONFIG = {
  width: 800,
  height: 500,
  aspectRatio: 800 / 500,
  dpr: 1,
};

const WORLD_CONFIG = {
  width: 2400,
  height: CANVAS_CONFIG.height,
  groundY: CANVAS_CONFIG.height - 60,
  startPoint: { x: 60, y: CANVAS_CONFIG.height - 60 },
};

const gameState = {
  isRunning: false,
  elapsedTime: 0,
  timeLimit: 90,
  timeRemaining: 90,
  timeUp: false,
  lastTimestamp: 0,
  rafId: null,
  score: 0,
  currentLevel: 1,
  levelScoreBreakdown: null,
  camera: { x: 0, y: 0 },
  respawnPoint: { x: 60, y: 400 },
  levelComplete: false,
};

const exitPortal = {
  x: 2280,
  y: WORLD_CONFIG.groundY - 82,
  width: 52,
  height: 82,
  activated: false,
};

function drawExitPortal(context) {
  const cx = exitPortal.x + exitPortal.width / 2;
  const cy = exitPortal.y + exitPortal.height / 2;
  const pulse = Math.sin(gameState.elapsedTime * 4) * 3;

  context.save();

  // Outer glow
  context.shadowColor = exitPortal.activated
    ? "rgba(52, 211, 153, 0.9)"
    : "rgba(167, 139, 250, 0.75)";
  context.shadowBlur = exitPortal.activated ? 28 : 18;

  // Outer ring
  context.strokeStyle = exitPortal.activated ? "#34d399" : "#a78bfa";
  context.lineWidth = 5;
  context.beginPath();
  context.ellipse(
    cx,
    cy,
    exitPortal.width / 2 + pulse * 0.4,
    exitPortal.height / 2 + pulse * 0.4,
    0,
    0,
    Math.PI * 2
  );
  context.stroke();

  // Inner core
  const grad = context.createRadialGradient(cx, cy, 4, cx, cy, exitPortal.height / 2);
  if (exitPortal.activated) {
    grad.addColorStop(0, "rgba(209, 250, 229, 0.95)");
    grad.addColorStop(0.6, "rgba(16, 185, 129, 0.75)");
    grad.addColorStop(1, "rgba(6, 78, 59, 0.2)");
  } else {
    grad.addColorStop(0, "rgba(237, 233, 254, 0.85)");
    grad.addColorStop(0.6, "rgba(139, 92, 246, 0.55)");
    grad.addColorStop(1, "rgba(46, 16, 101, 0.15)");
  }
  context.fillStyle = grad;
  context.beginPath();
  context.ellipse(cx, cy, exitPortal.width / 2 - 4, exitPortal.height / 2 - 4, 0, 0, Math.PI * 2);
  context.fill();

  // Label
  context.shadowBlur = 0;
  context.fillStyle = exitPortal.activated ? "#6ee7b7" : "#ddd6fe";
  context.font = "700 11px system-ui, -apple-system, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "bottom";
  context.fillText(exitPortal.activated ? "CLEAR!" : "EXIT", cx, exitPortal.y - 8);

  context.restore();
}

function checkExitPortal() {
  if (exitPortal.activated) return;

  const entered =
    player.x + player.width > exitPortal.x + 8 &&
    player.x < exitPortal.x + exitPortal.width - 8 &&
    player.y + player.height > exitPortal.y + 8 &&
    player.y < exitPortal.y + exitPortal.height;

  if (entered) {
    exitPortal.activated = true;
    gameState.levelComplete = true;

    // Calculate level completion score breakdown
    const baseBonus = 500;
    const timeBonus = Math.max(0, Math.round(300 - gameState.elapsedTime * 5));
    const checkpointBonus = checkpoints.filter((cp) => cp.active).length * 100;
    const totalLevelScore = baseBonus + timeBonus + checkpointBonus;

    gameState.score += totalLevelScore;
    gameState.levelScoreBreakdown = {
      baseBonus,
      timeBonus,
      checkpointBonus,
      totalLevelScore,
    };

    gameState.isRunning = false;
    if (gameState.rafId !== null) {
      cancelAnimationFrame(gameState.rafId);
      gameState.rafId = null;
    }
    if (startBtn) {
      startBtn.textContent = gameState.currentLevel === 1 ? "Next Level" : "Play Again";
    }
  }
}

const checkpoints = [
  { id: "cp1", x: 780, y: WORLD_CONFIG.groundY, active: false },
  { id: "cp2", x: 1560, y: WORLD_CONFIG.groundY, active: false },
];

const hazards = [
  { x: 420, y: WORLD_CONFIG.groundY - 18, width: 48, height: 18 },
  { x: 990, y: WORLD_CONFIG.groundY - 18, width: 56, height: 18 },
  { x: 1680, y: WORLD_CONFIG.groundY - 18, width: 52, height: 18 },
];

function drawCheckpoints(context) {
  checkpoints.forEach((cp) => {
    const poleTop = cp.y - 62;
    context.save();

    // Base pad
    context.fillStyle = cp.active ? "#34d399" : "#64748b";
    context.beginPath();
    context.roundRect(cp.x - 14, cp.y - 5, 28, 6, 3);
    context.fill();

    // Pole
    context.strokeStyle = cp.active ? "#a7f3d0" : "#94a3b8";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(cp.x, cp.y - 4);
    context.lineTo(cp.x, poleTop);
    context.stroke();

    // Diamond beacon
    context.fillStyle = cp.active ? "#10b981" : "#475569";
    if (cp.active) {
      context.shadowColor = "rgba(16, 185, 129, 0.7)";
      context.shadowBlur = 12;
    }
    context.beginPath();
    context.moveTo(cp.x, poleTop - 10);
    context.lineTo(cp.x + 10, poleTop);
    context.lineTo(cp.x, poleTop + 10);
    context.lineTo(cp.x - 10, poleTop);
    context.closePath();
    context.fill();

    context.restore();
  });
}

function updateHazards(dt) {
  for (const hazard of hazards) {
    if (!hazard.moving) continue;
    const wave = Math.sin(gameState.elapsedTime * (hazard.speed || 2.0) + (hazard.phase || 0));
    hazard.x = hazard.baseX + wave * (hazard.moveX || 0);
    hazard.y = hazard.baseY + wave * (hazard.moveY || 0);
  }
}

function drawHazards(context) {
  hazards.forEach((hazard) => {
    if (hazard.moving) {
      const cx = hazard.x + hazard.width / 2;
      const cy = hazard.y + hazard.height / 2;
      const radius = Math.min(hazard.width, hazard.height) / 2;

      context.save();
      context.translate(cx, cy);
      context.rotate(gameState.elapsedTime * 5);

      context.shadowColor = "rgba(244, 63, 94, 0.7)";
      context.shadowBlur = 12;

      // Rotating saw teeth
      context.fillStyle = "#e11d48";
      context.strokeStyle = "#fda4af";
      context.lineWidth = 1.5;
      context.beginPath();
      const teeth = 8;
      for (let i = 0; i < teeth * 2; i++) {
        const angle = (i * Math.PI) / teeth;
        const r = i % 2 === 0 ? radius : radius * 0.62;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      }
      context.closePath();
      context.fill();
      context.stroke();

      // Inner core
      context.shadowBlur = 0;
      context.fillStyle = "#4c0519";
      context.beginPath();
      context.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
      context.fill();

      context.restore();
      return;
    }

    const spikeCount = Math.max(2, Math.floor(hazard.width / 16));
    const spikeWidth = hazard.width / spikeCount;

    context.save();
    context.fillStyle = "#f43f5e";
    context.strokeStyle = "#fda4af";
    context.lineWidth = 1;

    for (let i = 0; i < spikeCount; i++) {
      const sx = hazard.x + i * spikeWidth;
      context.beginPath();
      context.moveTo(sx, hazard.y + hazard.height);
      context.lineTo(sx + spikeWidth / 2, hazard.y);
      context.lineTo(sx + spikeWidth, hazard.y + hazard.height);
      context.closePath();
      context.fill();
      context.stroke();
    }
    context.restore();
  });
}

function checkCheckpointsAndHazards() {
  // Activate checkpoints when player reaches them
  for (const cp of checkpoints) {
    if (!cp.active && player.x + player.width > cp.x - 14 && player.x < cp.x + 14) {
      cp.active = true;
      gameState.respawnPoint = {
        x: cp.x - player.width / 2,
        y: cp.y - player.height,
      };
    }
  }

  // Low-risk hazard check: respawn at latest checkpoint
  for (const hazard of hazards) {
    const hit =
      player.x + player.width > hazard.x + 4 &&
      player.x < hazard.x + hazard.width - 4 &&
      player.y + player.height > hazard.y + 4 &&
      player.y < hazard.y + hazard.height;

    if (hit) {
      player.x = gameState.respawnPoint.x;
      player.y = gameState.respawnPoint.y;
      player.vy = 0;
      player.isGrounded = true;
      break;
    }
  }
}

function drawBackground(context) {
  const { width, height } = CANVAS_CONFIG;
  const isLevel2 = gameState.currentLevel === 2;

  // Sky gradient (Level 2 uses a deeper dusk/magenta-indigo palette)
  const sky = context.createLinearGradient(0, 0, 0, height);
  if (isLevel2) {
    sky.addColorStop(0, "#1a0b2e");
    sky.addColorStop(0.6, "#2d1441");
    sky.addColorStop(1, "#3b1d54");
  } else {
    sky.addColorStop(0, "#0b132b");
    sky.addColorStop(0.65, "#111c36");
    sky.addColorStop(1, "#1b2a4a");
  }
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  // Distant parallax stars
  context.fillStyle = isLevel2
    ? "rgba(251, 207, 232, 0.4)"
    : "rgba(226, 232, 240, 0.35)";
  const starParallax = camera.x * 0.1;
  for (let i = 0; i < 36; i++) {
    const sx = ((i * 97 - starParallax) % width + width) % width;
    const sy = (i * 53) % (WORLD_CONFIG.groundY - 110) + 18;
    const r = (i % 3) === 0 ? 1.8 : 1.1;
    context.beginPath();
    context.arc(sx, sy, r, 0, Math.PI * 2);
    context.fill();
  }

  // Soft far hills (slow parallax)
  const hillOffset = -(camera.x * 0.25);
  context.fillStyle = isLevel2 ? "#251138" : "#162442";
  context.beginPath();
  context.moveTo(0, WORLD_CONFIG.groundY);
  for (let x = -200; x <= width + 240; x += 120) {
    const h = 75 + Math.sin((x - hillOffset) * 0.008) * 38;
    context.lineTo(x, WORLD_CONFIG.groundY - h);
  }
  context.lineTo(width, WORLD_CONFIG.groundY);
  context.closePath();
  context.fill();

  // Closer hills (medium parallax)
  const nearOffset = -(camera.x * 0.45);
  context.fillStyle = isLevel2 ? "#32184a" : "#1b2e52";
  context.beginPath();
  context.moveTo(0, WORLD_CONFIG.groundY);
  for (let x = -200; x <= width + 240; x += 100) {
    const h = 38 + Math.sin((x - nearOffset) * 0.012 + 1.5) * 22;
    context.lineTo(x, WORLD_CONFIG.groundY - h);
  }
  context.lineTo(width, WORLD_CONFIG.groundY);
  context.closePath();
  context.fill();
}

function drawStartPoint(context) {
  const { x, y } = WORLD_CONFIG.startPoint;
  const poleTop = y - 78;

  context.save();

  // Spawn pad
  context.fillStyle = "#34d399";
  context.beginPath();
  context.roundRect(x - 16, y - 5, 72, 6, 3);
  context.fill();

  // Flag pole
  context.strokeStyle = "#cbd5e1";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(x, y - 4);
  context.lineTo(x, poleTop);
  context.stroke();

  // Banner flag
  context.fillStyle = "#10b981";
  context.beginPath();
  context.moveTo(x, poleTop);
  context.lineTo(x + 42, poleTop + 13);
  context.lineTo(x, poleTop + 26);
  context.closePath();
  context.fill();

  // Label
  context.fillStyle = "#a7f3d0";
  context.font = "700 11px system-ui, -apple-system, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "bottom";
  context.fillText("START", x + 20, poleTop - 6);

  context.restore();
}

const platforms = [
  // Starting area
  { x: 100, y: 340, baseX: 100, baseY: 340, width: 150, height: 18 },
  {
    x: 310, y: 270, baseX: 310, baseY: 270, width: 180, height: 18,
    shiftX: 55, shiftY: 0, phase: 0, dynamic: true,
    zoneOffsets: { overview: { x: 40, y: -30 } },
  },
  {
    x: 560, y: 210, baseX: 560, baseY: 210, width: 140, height: 18,
    shiftX: 0, shiftY: 40, phase: 1.2, dynamic: true,
    zoneOffsets: { overview: { x: 120, y: 60 } },
  },
  { x: 520, y: 340, baseX: 520, baseY: 340, width: 190, height: 18 },
  { x: 170, y: 180, baseX: 170, baseY: 180, width: 110, height: 18 },
  // Mid world
  {
    x: 820, y: 320, baseX: 820, baseY: 320, width: 170, height: 18,
    shiftX: 70, shiftY: -20, phase: 0.6, dynamic: true,
    zoneOffsets: { overview: { x: -40, y: -50 }, "mid-lookahead": { x: 80, y: -40 } },
  },
  {
    x: 1050, y: 250, baseX: 1050, baseY: 250, width: 160, height: 18,
    shiftX: -50, shiftY: 35, phase: 2.0, dynamic: true,
    zoneOffsets: { "mid-lookahead": { x: 60, y: 40 } },
  },
  { x: 1280, y: 190, baseX: 1280, baseY: 190, width: 150, height: 18 },
  {
    x: 1460, y: 310, baseX: 1460, baseY: 310, width: 200, height: 18,
    shiftX: 60, shiftY: 0, phase: 1.5, dynamic: true,
    zoneOffsets: { "mid-lookahead": { x: -30, y: -65 } },
  },
  // Far world
  {
    x: 1740, y: 260, baseX: 1740, baseY: 260, width: 160, height: 18,
    shiftX: 0, shiftY: -45, phase: 0.8, dynamic: true,
    zoneOffsets: { "finish-vista": { x: 50, y: -50 } },
  },
  {
    x: 1960, y: 200, baseX: 1960, baseY: 200, width: 140, height: 18,
    shiftX: -45, shiftY: 25, phase: 2.4, dynamic: true,
    zoneOffsets: { "finish-vista": { x: 40, y: 70 } },
  },
  { x: 2140, y: 320, baseX: 2140, baseY: 320, width: 180, height: 18 },
];

function updatePlatforms(dt) {
  const maxCamX = Math.max(1, WORLD_CONFIG.width - CANVAS_CONFIG.width);
  const camProgress = camera.x / maxCamX;
  const smooth = 1 - Math.exp(-8 * dt);
  const activeZoneId = camera.activeZone ? camera.activeZone.id : null;

  for (const platform of platforms) {
    if (!platform.dynamic) continue;

    const prevX = platform.x;
    const prevY = platform.y;

    let targetX;
    let targetY;

    const zoneOffset = activeZoneId && platform.zoneOffsets && platform.zoneOffsets[activeZoneId];
    if (zoneOffset) {
      // Rearrange into a new path layout when the linked camera trigger is active
      targetX = platform.baseX + zoneOffset.x;
      targetY = platform.baseY + zoneOffset.y;
    } else {
      const wave = Math.sin(camProgress * Math.PI * 4 + (platform.phase || 0));
      targetX = platform.baseX + wave * (platform.shiftX || 0);
      targetY = platform.baseY + wave * (platform.shiftY || 0);
    }

    platform.x += (targetX - platform.x) * smooth;
    platform.y += (targetY - platform.y) * smooth;

    platform.dx = platform.x - prevX;
    platform.dy = platform.y - prevY;

    // Rotating stage geometry
    if (platform.rotateAmp) {
      const rotSpeed = platform.rotateSpeed || 1.6;
      platform.angle =
        Math.sin(gameState.elapsedTime * rotSpeed + (platform.phase || 0)) *
        platform.rotateAmp;
    } else {
      platform.angle = 0;
    }
  }
}

function resetPlatforms() {
  for (const platform of platforms) {
    platform.x = platform.baseX;
    platform.y = platform.baseY;
    platform.dx = 0;
    platform.dy = 0;
    platform.angle = 0;
  }
}

const cameraTriggerZones = [
  {
    id: "overview",
    label: "1. Overview Pan",
    hint: "Camera panned ahead — watch the platforms shift!",
    x: 620,
    y: 120,
    width: 140,
    height: WORLD_CONFIG.groundY - 120,
    targetX: 820,
    targetY: 0,
    active: false,
  },
  {
    id: "mid-lookahead",
    label: "2. Mid Lookahead",
    hint: "Zone active — a new path opened above!",
    x: 1320,
    y: 120,
    width: 150,
    height: WORLD_CONFIG.groundY - 120,
    targetX: 1500,
    targetY: 0,
    active: false,
  },
  {
    id: "finish-vista",
    label: "3. Finish Vista",
    hint: "Final vista — ride the shifted path to the end!",
    x: 1920,
    y: 120,
    width: 160,
    height: WORLD_CONFIG.groundY - 120,
    targetX: WORLD_CONFIG.width - CANVAS_CONFIG.width,
    targetY: 0,
    active: false,
  },
];

function drawTriggerZones(context) {
  cameraTriggerZones.forEach((zone) => {
    context.save();
    context.fillStyle = zone.active
      ? "rgba(250, 204, 21, 0.16)"
      : "rgba(56, 189, 248, 0.08)";
    context.strokeStyle = zone.active
      ? "rgba(250, 204, 21, 0.85)"
      : "rgba(56, 189, 248, 0.45)";
    context.lineWidth = 2;
    context.setLineDash([8, 6]);
    context.fillRect(zone.x, zone.y, zone.width, zone.height);
    context.strokeRect(zone.x, zone.y, zone.width, zone.height);

    // Label
    context.setLineDash([]);
    context.fillStyle = zone.active ? "#fde047" : "#7dd3fc";
    context.font = "600 12px system-ui, -apple-system, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "bottom";
    context.fillText(zone.label, zone.x + zone.width / 2, zone.y - 6);
    context.restore();
  });
}

function getActiveTriggerZone(target) {
  for (const zone of cameraTriggerZones) {
    const inside =
      target.x + target.width > zone.x &&
      target.x < zone.x + zone.width &&
      target.y + target.height > zone.y &&
      target.y < zone.y + zone.height;
    zone.active = inside;
    if (inside) {
      // Mark remaining zones inactive
      for (const other of cameraTriggerZones) {
        if (other !== zone) other.active = false;
      }
      return zone;
    }
  }
  return null;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const camera = {
  x: 0,
  y: 0,
  width: CANVAS_CONFIG.width,
  height: CANVAS_CONFIG.height,
  smoothing: 8, // higher = snappier follow
  activeZone: null,
  transition: {
    active: false,
    fromX: 0,
    fromY: 0,
    toX: 0,
    toY: 0,
    elapsed: 0,
    duration: 0.75, // seconds
  },

  startTransition(targetX, targetY, duration = 0.75) {
    const maxX = Math.max(0, WORLD_CONFIG.width - this.width);
    const maxY = Math.max(0, WORLD_CONFIG.height - this.height);
    this.transition.active = true;
    this.transition.fromX = this.x;
    this.transition.fromY = this.y;
    this.transition.toX = Math.max(0, Math.min(maxX, targetX));
    this.transition.toY = Math.max(0, Math.min(maxY, targetY));
    this.transition.elapsed = 0;
    this.transition.duration = duration;
  },

  moveTo(targetX, targetY, dt) {
    const factor = 1 - Math.exp(-this.smoothing * dt);
    this.x += (targetX - this.x) * factor;
    this.y += (targetY - this.y) * factor;
    this.clamp();
  },

  follow(target, dt) {
    const prevZone = this.activeZone;
    const zone = getActiveTriggerZone(target);
    this.activeZone = zone;

    // Trigger an eased animation whenever entering or exiting a zone
    if (zone !== prevZone) {
      if (zone) {
        this.startTransition(zone.targetX, zone.targetY, 0.8);
      } else {
        const returnX = target.x + target.width / 2 - this.width / 2;
        const returnY = target.y + target.height / 2 - this.height / 2;
        this.startTransition(returnX, returnY, 0.6);
      }
    }

    if (this.transition.active) {
      this.transition.elapsed += dt;
      const progress = Math.min(1, this.transition.elapsed / this.transition.duration);
      const eased = easeInOutCubic(progress);

      this.x = this.transition.fromX + (this.transition.toX - this.transition.fromX) * eased;
      this.y = this.transition.fromY + (this.transition.toY - this.transition.fromY) * eased;
      this.clamp();

      if (progress >= 1) {
        this.transition.active = false;
      }
      return;
    }

    if (zone) {
      let zoneTargetX = zone.targetX;
      let zoneTargetY = zone.targetY;

      if (zone.pattern === "oscillate") {
        const amp = zone.amplitude || 90;
        const speed = zone.oscSpeed || 1.8;
        zoneTargetX += Math.sin(gameState.elapsedTime * speed) * amp;
      } else if (zone.pattern === "lookahead") {
        const offsetX = zone.lookaheadX || 220;
        zoneTargetX = target.x + target.width / 2 - this.width / 2 + offsetX;
      }

      this.moveTo(zoneTargetX, zoneTargetY, dt);
      return;
    }

    const targetX = target.x + target.width / 2 - this.width / 2;
    const targetY = target.y + target.height / 2 - this.height / 2;
    this.moveTo(targetX, targetY, dt);
  },

  clamp() {
    const maxX = Math.max(0, WORLD_CONFIG.width - this.width);
    const maxY = Math.max(0, WORLD_CONFIG.height - this.height);
    this.x = Math.max(0, Math.min(maxX, this.x));
    this.y = Math.max(0, Math.min(maxY, this.y));
  },

  apply(context) {
    context.translate(-Math.round(this.x), -Math.round(this.y));
  },

  reset() {
    this.x = 0;
    this.y = 0;
    this.activeZone = null;
    this.transition.active = false;
    this.transition.elapsed = 0;
    for (const zone of cameraTriggerZones) {
      zone.active = false;
    }
  },
};

function drawPlatforms(context) {
  platforms.forEach((platform) => {
    context.save();

    const cx = platform.x + platform.width / 2;
    const cy = platform.y + platform.height / 2;
    const drawX = -platform.width / 2;
    const drawY = -platform.height / 2;

    context.translate(cx, cy);
    if (platform.angle) {
      context.rotate(platform.angle);
    }

    // Platform body (subtle purple tint for camera-linked dynamic platforms)
    context.fillStyle = platform.dynamic ? "#3b3556" : "#334155";
    context.beginPath();
    context.roundRect(drawX, drawY, platform.width, platform.height, 6);
    context.fill();

    // Top highlight edge (gold tint for rotating platforms)
    context.fillStyle = platform.rotateAmp
      ? "#fbbf24"
      : platform.dynamic
      ? "#a78bfa"
      : "#38bdf8";
    context.beginPath();
    context.roundRect(drawX, drawY, platform.width, 4, [6, 6, 0, 0]);
    context.fill();

    // Subtle border
    context.strokeStyle = platform.rotateAmp
      ? "rgba(251, 191, 36, 0.55)"
      : platform.dynamic
      ? "rgba(167, 139, 250, 0.45)"
      : "rgba(148, 163, 184, 0.3)";
    context.lineWidth = 1;
    context.beginPath();
    context.roundRect(drawX, drawY, platform.width, platform.height, 6);
    context.stroke();

    context.restore();
  });
}

const player = {
  x: WORLD_CONFIG.startPoint.x,
  y: WORLD_CONFIG.groundY - 40,
  width: 40,
  height: 40,
  speed: 260, // pixels per second
  vy: 0,
  jumpForce: -520, // negative is upward
  gravity: 1350, // pixels per second squared
  isGrounded: true,
  color: "#38bdf8",
  outlineColor: "#e0f2fe",
  glowColor: "rgba(56, 189, 248, 0.45)",

  reset() {
    this.x = WORLD_CONFIG.startPoint.x;
    this.y = WORLD_CONFIG.groundY - this.height;
    this.vy = 0;
    this.isGrounded = true;
  },

  draw(context) {
    const { x, y, width, height, color, outlineColor, glowColor } = this;
    const radius = 10;

    context.save();

    // Soft glow
    context.shadowColor = glowColor;
    context.shadowBlur = 16;

    // Rounded body
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.fill();

    // Outline
    context.shadowBlur = 0;
    context.strokeStyle = outlineColor;
    context.lineWidth = 2;
    context.stroke();

    // Eyes / face detail so direction & character are clear
    context.fillStyle = "#082f49";
    const eyeY = y + height * 0.36;
    context.beginPath();
    context.arc(x + width * 0.33, eyeY, 3.2, 0, Math.PI * 2);
    context.arc(x + width * 0.67, eyeY, 3.2, 0, Math.PI * 2);
    context.fill();

    // Small visor shine
    context.fillStyle = "rgba(255, 255, 255, 0.25)";
    context.beginPath();
    context.roundRect(x + 6, y + 5, width - 12, 6, 3);
    context.fill();

    context.restore();
  },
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

const keys = {
  left: false,
  right: false,
  jump: false,
};

function restartCurrentLevel() {
  if (gameState.currentLevel === 2) {
    if (gameState.rafId !== null) {
      cancelAnimationFrame(gameState.rafId);
      gameState.rafId = null;
    }
    loadLevel2();
  } else {
    resetGame();
  }
}

function handleKeyChange(event, isPressed) {
  if (isPressed && !event.repeat) {
    if (event.code === "KeyP") {
      startGame();
      return;
    }
    if (event.code === "KeyR") {
      restartCurrentLevel();
      return;
    }
  }

  switch (event.code) {
    case "ArrowLeft":
    case "KeyA":
      keys.left = isPressed;
      if (isPressed && event.code === "ArrowLeft") event.preventDefault();
      break;
    case "ArrowRight":
    case "KeyD":
      keys.right = isPressed;
      if (isPressed && event.code === "ArrowRight") event.preventDefault();
      break;
    case "ArrowUp":
    case "KeyW":
    case "Space":
      keys.jump = isPressed;
      if (isPressed && (event.code === "ArrowUp" || event.code === "Space")) {
        event.preventDefault();
      }
      break;
  }
}

function update(dt) {
  gameState.elapsedTime += dt;

  // Countdown timer update
  gameState.timeRemaining = Math.max(0, gameState.timeRemaining - dt);
  if (gameState.timeRemaining <= 0 && !gameState.levelComplete) {
    gameState.timeUp = true;
    gameState.isRunning = false;
    if (gameState.rafId !== null) {
      cancelAnimationFrame(gameState.rafId);
      gameState.rafId = null;
    }
    if (startBtn) startBtn.textContent = "Retry";
    return;
  }

  // Horizontal player movement
  let moveX = 0;
  if (keys.left) moveX -= 1;
  if (keys.right) moveX += 1;

  if (moveX !== 0) {
    player.x += moveX * player.speed * dt;
    // Clamp player within the full world bounds
    const maxX = WORLD_CONFIG.width - player.width;
    player.x = Math.max(0, Math.min(maxX, player.x));
  }

  // Jump trigger when grounded
  if (keys.jump && player.isGrounded) {
    player.vy = player.jumpForce;
    player.isGrounded = false;
  }

  // Apply gravity and vertical movement
  const prevBottom = player.y + player.height;
  player.vy += player.gravity * dt;
  player.y += player.vy * dt;
  player.isGrounded = false;

  // Player-platform collision detection (landing on top)
  if (player.vy >= 0) {
    for (const platform of platforms) {
      const overlapsX =
        player.x + player.width > platform.x &&
        player.x < platform.x + platform.width;
      const crossedTop =
        prevBottom <= platform.y &&
        player.y + player.height >= platform.y;

      if (overlapsX && crossedTop) {
        player.y = platform.y - player.height;
        player.vy = 0;
        player.isGrounded = true;
        // Carry the player along if standing on a moving/rearranging platform
        if (platform.dx) player.x += platform.dx;
        if (platform.dy) player.y += platform.dy;
        break;
      }
    }
  }

  // Ground collision
  const groundTop = WORLD_CONFIG.groundY - player.height;
  if (player.y >= groundTop) {
    player.y = groundTop;
    player.vy = 0;
    player.isGrounded = true;
  }

  // Checkpoints and low-risk hazards
  updateHazards(dt);
  checkCheckpointsAndHazards();

  // Exit portal check
  checkExitPortal();

  // Update camera to follow player within world bounds
  camera.follow(player, dt);
  gameState.camera.x = camera.x;
  gameState.camera.y = camera.y;

  // Update dynamic platforms linked to camera movement
  updatePlatforms(dt);
}

function render() {
  const { width, height } = CANVAS_CONFIG;

  // Simple parallax background (screen space)
  drawBackground(ctx);

  // Enter camera / world space
  ctx.save();
  camera.apply(ctx);

  // Subtle world-space reference grid (only draw visible range)
  const gridSize = 50;
  const startX = Math.floor(camera.x / gridSize) * gridSize;
  const endX = Math.min(WORLD_CONFIG.width, camera.x + width + gridSize);
  ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = startX; x <= endX; x += gridSize) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0; y <= height; y += gridSize) {
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
  }
  ctx.stroke();

  // Draw ground surface across the world
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, WORLD_CONFIG.groundY, WORLD_CONFIG.width, height - WORLD_CONFIG.groundY);
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(0, WORLD_CONFIG.groundY, WORLD_CONFIG.width, 3);

  // Draw Level 1 start point marker
  drawStartPoint(ctx);

  // Draw checkpoints and low-risk hazards
  drawCheckpoints(ctx);
  drawHazards(ctx);

  // Draw Level 1 exit portal
  drawExitPortal(ctx);

  // Draw camera trigger zones
  drawTriggerZones(ctx);

  // Draw static platforms
  drawPlatforms(ctx);

  // Draw player character
  player.draw(ctx);

  // Exit camera / world space
  ctx.restore();

  const status = gameState.isRunning ? "Running" : "Paused";
  const zoneText = camera.activeZone ? ` · ${camera.activeZone.label}` : "";
  const label = `${status} — ${gameState.elapsedTime.toFixed(1)}s${zoneText}`;
  ctx.font = "600 13px system-ui, -apple-system, sans-serif";
  const badgeWidth = Math.max(140, ctx.measureText(label).width + 24);
  ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
  ctx.beginPath();
  ctx.roundRect(12, 12, badgeWidth, 28, 6);
  ctx.fill();
  ctx.fillStyle = camera.activeZone ? "#fde047" : "#e2e8f0";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 22, 26);

  // Tutorial hint banner when inside a camera challenge trigger zone
  if (camera.activeZone && camera.activeZone.hint) {
    ctx.font = "600 14px system-ui, -apple-system, sans-serif";
    const hintText = camera.activeZone.hint;
    const hintWidth = ctx.measureText(hintText).width + 32;
    const hintX = (width - hintWidth) / 2;
    const hintY = height - 44;

    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.beginPath();
    ctx.roundRect(hintX, hintY, hintWidth, 30, 8);
    ctx.fill();

    ctx.strokeStyle = "rgba(250, 204, 21, 0.6)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#fde047";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(hintText, width / 2, hintY + 15);
  }

  // Level 1 Complete overlay
  if (gameState.levelComplete) {
    ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#34d399";
    ctx.font = "700 32px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Level 1 Complete!", width / 2, height / 2 - 22);

  // Level Complete / Victory overlay with score breakdown
  if (gameState.levelComplete) {
    const isFinalVictory = gameState.currentLevel === 2;
    ctx.fillStyle = isFinalVictory
      ? "rgba(6, 78, 59, 0.84)"
      : "rgba(2, 6, 23, 0.78)";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = isFinalVictory ? "#6ee7b7" : "#34d399";
    ctx.font = "700 34px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      isFinalVictory ? "Victory! You Won!" : `Level ${gameState.currentLevel} Complete!`,
      width / 2,
      height / 2 - 58
    );

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "500 16px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `Time: ${gameState.elapsedTime.toFixed(1)}s  ·  Final Score: ${gameState.score}`,
      width / 2,
      height / 2 - 22
    );

    if (gameState.levelScoreBreakdown) {
      const { baseBonus, timeBonus, checkpointBonus } = gameState.levelScoreBreakdown;
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "400 14px system-ui, -apple-system, sans-serif";
      ctx.fillText(
        `Base +${baseBonus}  ·  Time Bonus +${timeBonus}  ·  Checkpoints +${checkpointBonus}`,
        width / 2,
        height / 2 + 12
      );
    }

    ctx.fillStyle = "#38bdf8";
    ctx.font = "600 14px system-ui, -apple-system, sans-serif";
    const nextPrompt = isFinalVictory
      ? "Click Play Again or Reset to start over"
      : "Click Next Level to enter Level 2";
    ctx.fillText(nextPrompt, width / 2, height / 2 + 48);
  }

  // Game Over (Time's Up) overlay
  if (gameState.timeUp) {
    const progressPct = Math.min(
      100,
      Math.max(0, Math.round((player.x / exitPortal.x) * 100))
    );
    ctx.fillStyle = "rgba(30, 8, 18, 0.85)";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#f43f5e";
    ctx.font = "700 34px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Game Over — Time's Up!", width / 2, height / 2 - 36);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "500 16px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `Level ${gameState.currentLevel}  ·  Progress: ${progressPct}%  ·  Score: ${gameState.score}`,
      width / 2,
      height / 2 + 4
    );

    ctx.fillStyle = "#38bdf8";
    ctx.font = "600 14px system-ui, -apple-system, sans-serif";
    ctx.fillText("Click Retry or Reset to try again", width / 2, height / 2 + 42);
  }

  // Sync HUD
  if (levelEl) levelEl.textContent = `Level: ${gameState.currentLevel}`;
  if (scoreEl) scoreEl.textContent = `Score: ${gameState.score}`;
  if (statusEl) {
    let hudStatus = "Ready";
    let statusColor = "#94a3b8";
    if (gameState.levelComplete) {
      hudStatus = "Complete";
      statusColor = "#34d399";
    } else if (gameState.timeUp) {
      hudStatus = "Time's Up";
      statusColor = "#fb7185";
    } else if (gameState.isRunning) {
      hudStatus = "Playing";
      statusColor = "#38bdf8";
    } else if (gameState.elapsedTime > 0) {
      hudStatus = "Paused";
      statusColor = "#fde047";
    }
    statusEl.textContent = hudStatus;
    statusEl.style.color = statusColor;
  }
  if (timerEl) {
    const secs = Math.ceil(gameState.timeRemaining);
    timerEl.textContent = `Time: ${secs}s`;
    if (secs <= 10) {
      timerEl.style.color = "#fb7185";
      timerEl.style.borderColor = "rgba(244, 63, 94, 0.6)";
    } else if (secs <= 20) {
      timerEl.style.color = "#fde047";
      timerEl.style.borderColor = "rgba(250, 204, 21, 0.5)";
    } else {
      timerEl.style.color = "#e2e8f0";
      timerEl.style.borderColor = "rgba(148, 163, 184, 0.2)";
    }
  }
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

const LEVEL_1_DATA = {
  platforms: platforms.map((p) => ({
    ...p,
    zoneOffsets: p.zoneOffsets ? JSON.parse(JSON.stringify(p.zoneOffsets)) : undefined,
  })),
  hazards: hazards.map((h) => ({ ...h })),
  checkpoints: checkpoints.map((c) => ({ ...c })),
  triggerZones: cameraTriggerZones.map((z) => ({ ...z })),
};

const LEVEL_2_DATA = {
  platforms: [
    // Opening ascent
    { x: 140, y: 340, baseX: 140, baseY: 340, width: 110, height: 18 },
    {
      x: 310, y: 270, baseX: 310, baseY: 270, width: 115, height: 18,
      shiftX: 85, shiftY: -25, phase: 0, dynamic: true,
      zoneOffsets: { "l2-shift": { x: 55, y: -45 } },
    },
    {
      x: 500, y: 210, baseX: 500, baseY: 210, width: 110, height: 18,
      shiftX: -45, shiftY: 55, phase: 1.4, dynamic: true,
      rotateAmp: 0.14, rotateSpeed: 1.8,
      zoneOffsets: { "l2-shift": { x: 95, y: 40 } },
    },
    { x: 690, y: 300, baseX: 690, baseY: 300, width: 120, height: 18 },
    // Mid gauntlet
    {
      x: 890, y: 230, baseX: 890, baseY: 230, width: 125, height: 18,
      shiftX: 90, shiftY: 30, phase: 0.7, dynamic: true,
      zoneOffsets: { "l2-gauntlet": { x: -50, y: -40 } },
    },
    {
      x: 1100, y: 175, baseX: 1100, baseY: 175, width: 115, height: 18,
      shiftX: -65, shiftY: 45, phase: 2.1, dynamic: true,
      rotateAmp: 0.16, rotateSpeed: 2.0,
      zoneOffsets: { "l2-gauntlet": { x: 80, y: 55 } },
    },
    { x: 1290, y: 280, baseX: 1290, baseY: 280, width: 130, height: 18 },
    {
      x: 1490, y: 215, baseX: 1490, baseY: 215, width: 120, height: 18,
      shiftX: 75, shiftY: -40, phase: 1.0, dynamic: true,
      zoneOffsets: { "l2-gauntlet": { x: -35, y: -55 } },
    },
    // Final ridge
    {
      x: 1700, y: 290, baseX: 1700, baseY: 290, width: 120, height: 18,
      shiftX: 0, shiftY: -65, phase: 0.5, dynamic: true,
      rotateAmp: 0.12, rotateSpeed: 1.5,
      zoneOffsets: { "l2-summit": { x: 65, y: -60 } },
    },
    {
      x: 1900, y: 210, baseX: 1900, baseY: 210, width: 115, height: 18,
      shiftX: -60, shiftY: 40, phase: 1.9, dynamic: true,
      zoneOffsets: { "l2-summit": { x: 45, y: 65 } },
    },
    { x: 2090, y: 270, baseX: 2090, baseY: 270, width: 120, height: 18 },
  ],
  hazards: [
    // Static spike pits (dangerous ground gaps)
    { x: 280, y: WORLD_CONFIG.groundY - 18, width: 80, height: 18 },
    { x: 540, y: WORLD_CONFIG.groundY - 18, width: 96, height: 18 },
    { x: 860, y: WORLD_CONFIG.groundY - 18, width: 96, height: 18 },
    { x: 1140, y: WORLD_CONFIG.groundY - 18, width: 112, height: 18 },
    { x: 1470, y: WORLD_CONFIG.groundY - 18, width: 96, height: 18 },
    { x: 1740, y: WORLD_CONFIG.groundY - 18, width: 112, height: 18 },
    { x: 2000, y: WORLD_CONFIG.groundY - 18, width: 80, height: 18 },
    // Moving saw/blade obstacles
    {
      x: 420, y: 210, baseX: 420, baseY: 210, width: 28, height: 28,
      moving: true, moveX: 0, moveY: 75, speed: 2.2, phase: 0,
    },
    {
      x: 1000, y: 180, baseX: 1000, baseY: 180, width: 30, height: 30,
      moving: true, moveX: 65, moveY: 0, speed: 2.5, phase: 1.1,
    },
    {
      x: 1620, y: 220, baseX: 1620, baseY: 220, width: 30, height: 30,
      moving: true, moveX: 0, moveY: 85, speed: 2.6, phase: 0.5,
    },
  ],
  checkpoints: [
    { id: "l2-cp1", x: 740, y: WORLD_CONFIG.groundY, active: false },
    { id: "l2-cp2", x: 1350, y: WORLD_CONFIG.groundY, active: false },
  ],
  triggerZones: [
    {
      id: "l2-shift",
      label: "L2: Oscillate Gate",
      hint: "Oscillating camera — time your jump across the shifting ridge!",
      pattern: "oscillate",
      amplitude: 95,
      oscSpeed: 1.9,
      x: 520,
      y: 110,
      width: 140,
      height: WORLD_CONFIG.groundY - 110,
      targetX: 720,
      targetY: 0,
      active: false,
    },
    {
      id: "l2-gauntlet",
      label: "L2: Lookahead Zone",
      hint: "Lookahead active — camera leads forward to reveal hazards!",
      pattern: "lookahead",
      lookaheadX: 220,
      x: 1190,
      y: 110,
      width: 150,
      height: WORLD_CONFIG.groundY - 110,
      targetX: 1410,
      targetY: 0,
      active: false,
    },
    {
      id: "l2-summit",
      label: "L2: Summit Pan",
      hint: "Final vista — exit portal is straight ahead!",
      pattern: "pan",
      x: 1830,
      y: 110,
      width: 150,
      height: WORLD_CONFIG.groundY - 110,
      targetX: WORLD_CONFIG.width - CANVAS_CONFIG.width,
      targetY: 0,
      active: false,
    },
  ],
};

function applyLevelEnvironment(levelNumber) {
  const source = levelNumber === 2 ? LEVEL_2_DATA : LEVEL_1_DATA;

  platforms.length = 0;
  source.platforms.forEach((p) =>
    platforms.push({
      ...p,
      zoneOffsets: p.zoneOffsets ? JSON.parse(JSON.stringify(p.zoneOffsets)) : undefined,
    })
  );

  hazards.length = 0;
  source.hazards.forEach((h) => hazards.push({ ...h }));

  checkpoints.length = 0;
  source.checkpoints.forEach((c) => checkpoints.push({ ...c, active: false }));

  cameraTriggerZones.length = 0;
  source.triggerZones.forEach((z) => cameraTriggerZones.push({ ...z, active: false }));
}

function loadLevel2() {
  gameState.currentLevel = 2;
  applyLevelEnvironment(2);
  gameState.elapsedTime = 0;
  gameState.timeLimit = 75;
  gameState.timeRemaining = 75;
  gameState.timeUp = false;
  gameState.lastTimestamp = 0;
  gameState.levelComplete = false;
  gameState.levelScoreBreakdown = null;
  exitPortal.activated = false;

  gameState.respawnPoint = {
    x: WORLD_CONFIG.startPoint.x,
    y: WORLD_CONFIG.groundY - player.height,
  };
  for (const cp of checkpoints) {
    cp.active = false;
  }

  // Slightly faster camera & player feel for Level 2
  player.speed = 290;
  camera.reset();
  resetPlatforms();
  gameState.camera.x = 0;
  gameState.camera.y = 0;
  player.reset();

  gameState.isRunning = true;
  if (startBtn) startBtn.textContent = "Pause";
  gameState.rafId = requestAnimationFrame(gameLoop);
}

function startGame() {
  if (gameState.timeUp) {
    if (gameState.currentLevel === 2) {
      loadLevel2();
    } else {
      resetGame();
    }
    return;
  }

  if (gameState.levelComplete) {
    if (gameState.currentLevel === 1) {
      loadLevel2();
    } else {
      resetGame();
    }
    return;
  }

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
  gameState.timeLimit = 90;
  gameState.timeRemaining = 90;
  gameState.timeUp = false;
  gameState.lastTimestamp = 0;
  gameState.score = 0;
  gameState.currentLevel = 1;
  applyLevelEnvironment(1);
  gameState.levelScoreBreakdown = null;
  gameState.levelComplete = false;
  exitPortal.activated = false;
  player.speed = 260;
  gameState.respawnPoint = {
    x: WORLD_CONFIG.startPoint.x,
    y: WORLD_CONFIG.groundY - player.height,
  };
  for (const cp of checkpoints) {
    cp.active = false;
  }
  camera.reset();
  resetPlatforms();
  gameState.camera.x = 0;
  gameState.camera.y = 0;
  player.reset();

  if (startBtn) startBtn.textContent = "Start";
  render();
}

function init() {
  configureCanvas();
  render();

  if (startBtn) startBtn.addEventListener("click", startGame);
  if (restartLevelBtn) restartLevelBtn.addEventListener("click", restartCurrentLevel);
  if (resetBtn) resetBtn.addEventListener("click", resetGame);

  window.addEventListener("keydown", (event) => handleKeyChange(event, true));
  window.addEventListener("keyup", (event) => handleKeyChange(event, false));
  window.addEventListener("blur", () => {
    keys.left = false;
    keys.right = false;
    keys.jump = false;
  });

  window.addEventListener("resize", () => {
    configureCanvas();
    render();
  });
}

document.addEventListener("DOMContentLoaded", init);
