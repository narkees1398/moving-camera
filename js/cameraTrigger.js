import { aabbOverlap } from './collision.js';

export class CameraTrigger {
  constructor(cfg) {
    this.id = cfg.id;
    this.x = cfg.x;
    this.y = cfg.y;
    this.w = cfg.w || 42;
    this.h = cfg.h || 56;
    this.action = cfg.action || {}; // { camX, camY, zoom, rotation, gravityDir, label, targetPlatforms: [] }
    this.activated = false;
    this.repeatable = cfg.repeatable !== undefined ? cfg.repeatable : true;
    this.cooldown = 0;
    this.pulse = 0;
    this.hint = cfg.hint || 'E';
  }

  reset() {
    this.activated = false;
    this.cooldown = 0;
  }

  update(dt, player, input, camera, platforms) {
    this.pulse += dt * 4;
    if (this.cooldown > 0) this.cooldown = Math.max(0, this.cooldown - dt);

    const overlapping = aabbOverlap(player, this);
    if (overlapping && input.wasPressed('KeyE') && this.cooldown <= 0 && !camera.isTransitioning) {
      if (!this.repeatable && this.activated) return false;

      this.activated = !this.activated;
      this.cooldown = 0.45;

      // Apply camera transformation
      if (this.activated) {
        camera.setTarget({
          x: this.action.camX !== undefined ? this.action.camX : camera.targetX,
          y: this.action.camY !== undefined ? this.action.camY : camera.targetY,
          zoom: this.action.zoom !== undefined ? this.action.zoom : camera.targetZoom,
          rotation: this.action.rotation !== undefined ? this.action.rotation : camera.targetRotation,
          label: this.action.label || 'SHIFTED',
        });
        if (this.action.gravityDir !== undefined) {
          player.gravityDir = this.action.gravityDir;
        }
      } else {
        camera.setTarget({
          x: 0,
          y: 0,
          zoom: 1,
          rotation: 0,
          label: 'STANDARD',
        });
        if (this.action.gravityDir !== undefined) {
          player.gravityDir = 1;
        }
      }

      // Transform linked platforms
      if (this.action.targetPlatforms && platforms) {
        for (const p of platforms) {
          if (this.action.targetPlatforms.includes(p.id)) {
            p.cameraActivated = this.activated;
          }
        }
      }

      camera.shake(4, 0.18);
      return true;
    }
    return false;
  }

  render(ctx, player) {
    ctx.save();
    const glow = 0.5 + 0.5 * Math.sin(this.pulse);
    const color = this.activated ? '#b829ff' : '#00f0ff';

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10 + glow * 8;
    ctx.fillStyle = this.activated ? 'rgba(184, 41, 255, 0.18)' : 'rgba(0, 240, 255, 0.14)';
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.strokeRect(this.x, this.y, this.w, this.h);

    // Camera icon inside trigger
    ctx.shadowBlur = 0;
    ctx.fillStyle = color;
    ctx.fillRect(this.x + 11, this.y + 20, 20, 14);
    ctx.beginPath();
    ctx.arc(this.x + 21, this.y + 27, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#070913';
    ctx.fill();

    // Prompt when player is nearby
    if (player && aabbOverlap(player, this)) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`[${this.hint}] SHIFT`, this.x + this.w / 2, this.y - 8);
    }

    ctx.restore();
  }
}
