import { InputHandler } from './input.js';
import { Player } from './player.js';
import { Camera } from './camera.js';
import { resolvePlayerPlatforms, aabbOverlap } from './collision.js';
import { LevelManager } from './levelManager.js';

export const GameState = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  VICTORY: 'VICTORY',
};

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ui = ui;
    this.input = new InputHandler();
    this.state = GameState.MENU;

    this.camera = new Camera(canvas.width, canvas.height);
    this.player = new Player(80, 380);
    this.levelManager = new LevelManager();
    this.currentLevelData = null;

    this.platforms = [];
    this.triggers = [];
    this.hazards = [];
    this.collectibles = [];
    this.portal = null;

    this.spawnPoint = { x: 80, y: 380 };
    this.checkpointState = null;

    this.score = 0;
    this.deaths = 0;
    this.crystalsCollected = 0;
    this.coinsCollected = 0;
    this.levelTimer = 0;
    this.currentLevelIndex = 0;

    this.lastTime = 0;
    this.bgTime = 0;
    this.rafId = null;
  }

  start() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
      this.update(dt);
      this.render();
      this.input.endFrame();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  setState(newState) {
    this.state = newState;
  }

  loadLevel(index) {
    const built = this.levelManager.buildLevel(index);
    if (!built) return;
    this.currentLevelIndex = index;
    this.currentLevelData = built.data;
    this.platforms = built.platforms;
    this.triggers = built.triggers;
    this.hazards = built.hazards;
    this.collectibles = built.collectibles;
    this.portal = built.portal;
    this.spawnPoint = { ...built.data.spawn };
    this.checkpointState = null;
    this.crystalsCollected = 0;
    this.coinsCollected = 0;
    this.levelTimer = 0;
    this.deaths = 0;
    this.camera.reset();
    this.player.gravityDir = 1;
    this.player.reset(this.spawnPoint.x, this.spawnPoint.y);
    this.setState(GameState.PLAYING);
  }

  killPlayer() {
    if (this.player.dead) return;
    this.player.dead = true;
    this.player.respawnTimer = 0.55;
    this.deaths += 1;
    this.camera.shake(8, 0.25);
  }

  respawnPlayer() {
    this.player.reset(this.spawnPoint.x, this.spawnPoint.y);
    if (this.checkpointState) {
      this.camera.setTarget(this.checkpointState.camera);
      this.player.gravityDir = this.checkpointState.gravityDir || 1;
    } else {
      this.camera.reset();
      this.player.gravityDir = 1;
      this.platforms.forEach((p) => p.reset());
      this.triggers.forEach((t) => t.reset());
    }
    this.hazards.forEach((h) => h.reset());
  }

  update(dt) {
    this.bgTime += dt;

    if (this.state === GameState.PLAYING) {
      if (this.input.wasPressed('Escape') || this.input.wasPressed('KeyP')) {
        this.setState(GameState.PAUSED);
        return;
      }

      this.levelTimer += dt;

      if (this.player.dead) {
        this.player.update(dt, this.input);
        if (this.player.respawnTimer <= 0) {
          this.respawnPlayer();
        }
        return;
      }

      this.camera.update(dt);
      this.platforms.forEach((p) => p.update(dt, this.camera));
      this.triggers.forEach((t) => t.update(dt, this.player, this.input, this.camera, this.platforms));
      this.hazards.forEach((h) => h.update(dt));
      this.collectibles.forEach((c) => c.update(dt));
      if (this.portal) this.portal.update(dt);

      this.player.update(dt, this.input);
      resolvePlayerPlatforms(this.player, this.platforms);

      // Checkpoints
      for (const p of this.platforms) {
        if (p.type === 'checkpoint' && !p.activated && aabbOverlap(this.player, { x: p.x, y: p.y - 20, w: p.w, h: p.h + 20 })) {
          p.activated = true;
          this.spawnPoint = { x: p.x + p.w / 2 - this.player.w / 2, y: p.y - this.player.h - 4 };
          this.checkpointState = {
            camera: {
              x: this.camera.targetX,
              y: this.camera.targetY,
              zoom: this.camera.targetZoom,
              rotation: this.camera.targetRotation,
              label: this.camera.stateLabel,
            },
            gravityDir: this.player.gravityDir,
          };
        }
      }

      // Collectibles
      for (const c of this.collectibles) {
        if (c.checkCollect(this.player)) {
          this.score += c.points;
          if (c.type === 'crystal') this.crystalsCollected += 1;
          else if (c.type === 'coin') this.coinsCollected += 1;
        }
      }

      // Hazards & Out of bounds
      if (this.player.y > 760 || this.player.y < -360) {
        this.killPlayer();
      } else {
        for (const h of this.hazards) {
          if (h.hitsPlayer(this.player)) {
            this.killPlayer();
            break;
          }
        }
      }

      // Exit portal
      if (this.portal && this.portal.checkReached(this.player, this.crystalsCollected)) {
        this.score += 250;
        if (this.deaths === 0) this.score += 200;
        if (this.currentLevelIndex + 1 < this.levelManager.getCount()) {
          this.loadLevel(this.currentLevelIndex + 1);
        } else {
          this.setState(GameState.VICTORY);
        }
      }
    } else if (this.state === GameState.PAUSED) {
      if (this.input.wasPressed('Escape') || this.input.wasPressed('KeyP')) {
        this.setState(GameState.PLAYING);
      }
    }
  }

  renderBackground() {
    const { width, height } = this.canvas;
    const grad = this.ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#070914');
    grad.addColorStop(1, '#0e1730');
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, width, height);

    this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.07)';
    this.ctx.lineWidth = 1;
    const offset = (this.bgTime * 18) % 48;
    for (let x = -48 + offset; x < width; x += 48) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, height);
      this.ctx.stroke();
    }
    for (let y = 0; y < height; y += 48) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(width, y);
      this.ctx.stroke();
    }
  }

  render() {
    this.renderBackground();
    if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
      this.camera.applyTransform(this.ctx);
      this.platforms.forEach((p) => p.render(this.ctx));
      this.triggers.forEach((t) => t.render(this.ctx, this.player));
      this.hazards.forEach((h) => h.render(this.ctx));
      this.collectibles.forEach((c) => c.render(this.ctx));
      if (this.portal) this.portal.render(this.ctx, this.crystalsCollected);
      this.player.render(this.ctx);
      this.camera.restoreTransform(this.ctx);
    }
  }
}
