import { InputHandler } from './input.js';
import { Player } from './player.js';
import { Camera } from './camera.js';
import { resolvePlayerPlatforms, aabbOverlap } from './collision.js';
import { LevelManager } from './levelManager.js';
import { AudioManager } from './audio.js';
import { ParticleSystem } from './particles.js';
import { loadSave, writeSave } from './storage.js';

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
    const save = loadSave();
    this.audio = new AudioManager(save.settings);
    this.particles = new ParticleSystem();
    this.particles.enabled = save.settings.particles;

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

  applySettings(settings) {
    this.audio.volume = settings.masterVolume;
    this.audio.enabled = settings.sfxEnabled;
    this.particles.enabled = settings.particles;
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
        this.ui.renderPauseMenu({
          onResume: () => { this.ui.clear(); this.setState(GameState.PLAYING); },
          onRestart: () => { this.ui.clear(); this.loadLevel(this.currentLevelIndex); },
          onMenu: () => { this.setState(GameState.MENU); this.ui.renderMainMenu(); },
        });
        return;
      }
      if (this.input.wasPressed('KeyR')) {
        this.loadLevel(this.currentLevelIndex);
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
        this.audio.playWin();
        this.score += 250;
        if (this.deaths === 0) this.score += 200;
        const save = loadSave();
        const lvlId = this.currentLevelData.id;
        if (!save.completedLevels.includes(lvlId)) save.completedLevels.push(lvlId);
        save.bestScores[lvlId] = Math.max(save.bestScores[lvlId] || 0, this.score);
        if (lvlId + 1 > save.unlockedLevel && lvlId + 1 <= this.levelManager.getCount()) {
          save.unlockedLevel = lvlId + 1;
        }
        writeSave(save);

        if (this.currentLevelIndex + 1 < this.levelManager.getCount()) {
          this.loadLevel(this.currentLevelIndex + 1);
        } else {
          this.setState(GameState.VICTORY);
          this.ui.renderVictoryScreen({
            score: this.score,
            deaths: this.deaths,
            onPlayAgain: () => { this.ui.clear(); this.score = 0; this.loadLevel(0); },
            onMenu: () => { this.setState(GameState.MENU); this.ui.renderMainMenu(); },
          });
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
      this.particles.render(this.ctx);
      this.camera.restoreTransform(this.ctx);

      // In-game HUD
      if (this.currentLevelData) {
        this.ctx.fillStyle = 'rgba(7, 9, 19, 0.72)';
        this.ctx.fillRect(10, 10, this.canvas.width - 20, 36);
        this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
        this.ctx.strokeRect(10, 10, this.canvas.width - 20, 36);
        this.ctx.fillStyle = '#e8f1ff';
        this.ctx.font = 'bold 13px Segoe UI, sans-serif';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(
          `LVL ${this.currentLevelData.id}: ${this.currentLevelData.name}   |   SCORE: ${this.score}   |   CRYSTALS: ${this.crystalsCollected}/${this.portal ? this.portal.requiredCrystals : 0}   |   DEATHS: ${this.deaths}   |   CAM: ${this.camera.stateLabel}`,
          22,
          33
        );
      }
    }
  }
}
