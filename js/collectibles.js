import { aabbOverlap } from './collision.js';

export class Collectible {
  constructor(cfg) {
    this.id = cfg.id;
    this.x = cfg.x;
    this.y = cfg.y;
    this.w = 20;
    this.h = 20;
    this.type = cfg.type || 'coin'; // coin (+10), crystal (+50), hidden (+100)
    this.collected = false;
    this.bobTimer = Math.random() * Math.PI * 2;
  }

  get points() {
    if (this.type === 'crystal') return 50;
    if (this.type === 'hidden') return 100;
    return 10;
  }

  update(dt) {
    this.bobTimer += dt * 4;
  }

  checkCollect(player) {
    if (this.collected) return false;
    if (aabbOverlap(player, this)) {
      this.collected = true;
      return true;
    }
    return false;
  }

  render(ctx) {
    if (this.collected) return;
    ctx.save();
    const cy = this.y + this.h / 2 + Math.sin(this.bobTimer) * 3;
    const cx = this.x + this.w / 2;

    if (this.type === 'coin') {
      ctx.fillStyle = '#ffd166';
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'crystal') {
      ctx.fillStyle = '#00f0ff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 11);
      ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx, cy + 11);
      ctx.lineTo(cx - 8, cy);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#b829ff';
      ctx.shadowColor = '#b829ff';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export class ExitPortal {
  constructor(x, y, requiredCrystals = 0) {
    this.x = x;
    this.y = y;
    this.w = 44;
    this.h = 60;
    this.requiredCrystals = requiredCrystals;
    this.pulse = 0;
  }

  update(dt) {
    this.pulse += dt * 3;
  }

  isUnlocked(collectedCrystals) {
    return collectedCrystals >= this.requiredCrystals;
  }

  checkReached(player, collectedCrystals) {
    if (!this.isUnlocked(collectedCrystals)) return false;
    return aabbOverlap(player, this);
  }

  render(ctx, collectedCrystals) {
    ctx.save();
    const unlocked = this.isUnlocked(collectedCrystals);
    const color = unlocked ? '#00ff88' : '#6c7a99';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.shadowColor = color;
    ctx.shadowBlur = unlocked ? 18 : 4;
    ctx.beginPath();
    ctx.ellipse(this.x + this.w / 2, this.y + this.h / 2, this.w / 2, this.h / 2, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = unlocked ? 'rgba(0, 255, 136, 0.22)' : 'rgba(108, 122, 153, 0.12)';
    ctx.fill();
    ctx.restore();
  }
}
