import { InputHandler } from './input.js';
import { Player } from './player.js';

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
    this.player = new Player(100, 300);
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

  update(dt) {
    this.bgTime += dt;
    if (this.state === GameState.PLAYING) {
      if (this.input.wasPressed('Escape') || this.input.wasPressed('KeyP')) {
        this.setState(GameState.PAUSED);
      } else {
        this.player.update(dt, this.input);
        if (this.player.y + this.player.h > 480) {
          this.player.y = 480 - this.player.h;
          this.player.vy = 0;
          this.player.grounded = true;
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

    // Subtle animated neon grid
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
      this.player.render(this.ctx);
    }
  }
}
