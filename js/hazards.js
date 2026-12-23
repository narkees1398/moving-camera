import { aabbOverlap } from './collision.js';

export class Hazard {
  constructor(cfg) {
    this.baseX = cfg.x;
    this.baseY = cfg.y;
    this.x = cfg.x;
    this.y = cfg.y;
    this.w = cfg.w || 32;
    this.h = cfg.h || 16;
    this.type = cfg.type || 'spikes'; // spikes, moving, laser, rotating
    this.moveX = cfg.moveX || 0;
    this.moveY = cfg.moveY || 0;
    this.speed = cfg.speed || 2;
    this.timer = cfg.phase || 0;
    this.active = true;
    this.laserInterval = cfg.laserInterval || 2.0;
  }

  reset() {
    this.x = this.baseX;
    this.y = this.baseY;
    this.timer = 0;
    this.active = true;
  }

  update(dt) {
    this.timer += dt;
    if (this.type === 'moving' || this.type === 'rotating') {
      const s = Math.sin(this.timer * this.speed);
      this.x = this.baseX + this.moveX * s;
      this.y = this.baseY + this.moveY * s;
    } else if (this.type === 'laser') {
      const cycle = this.laserInterval * 2;
      this.active = (this.timer % cycle) < this.laserInterval;
    }
  }

  hitsPlayer(player) {
    if (!this.active) return false;
    return aabbOverlap(player, this);
  }

  render(ctx) {
    ctx.save();
    if (this.type === 'spikes') {
      ctx.fillStyle = '#ff2a55';
      ctx.shadowColor = '#ff2a55';
      ctx.shadowBlur = 8;
      const count = Math.max(1, Math.floor(this.w / 14));
      const step = this.w / count;
      for (let i = 0; i < count; i++) {
        ctx.beginPath();
        ctx.moveTo(this.x + i * step, this.y + this.h);
        ctx.lineTo(this.x + i * step + step / 2, this.y);
        ctx.lineTo(this.x + (i + 1) * step, this.y + this.h);
        ctx.closePath();
        ctx.fill();
      }
    } else if (this.type === 'laser') {
      if (this.active) {
        ctx.fillStyle = '#ff0044';
        ctx.shadowColor = '#ff0044';
        ctx.shadowBlur = 14;
        ctx.fillRect(this.x, this.y, this.w, this.h);
      } else {
        ctx.strokeStyle = 'rgba(255, 0, 68, 0.35)';
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(this.x, this.y, this.w, this.h);
      }
    } else {
      ctx.fillStyle = '#ff3b6b';
      ctx.shadowColor = '#ff3b6b';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(this.x + this.w / 2, this.y + this.h / 2, Math.min(this.w, this.h) / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
