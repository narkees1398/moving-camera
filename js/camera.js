export class Camera {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;

    this.zoom = 1;
    this.targetZoom = 1;

    this.rotation = 0; // radians
    this.targetRotation = 0;

    this.transitionSpeed = 5.5;
    this.isTransitioning = false;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.stateLabel = 'STANDARD';
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.zoom = 1;
    this.targetZoom = 1;
    this.rotation = 0;
    this.targetRotation = 0;
    this.isTransitioning = false;
    this.shakeTimer = 0;
    this.stateLabel = 'STANDARD';
  }

  shake(intensity = 6, duration = 0.25) {
    this.shakeIntensity = intensity;
    this.shakeTimer = duration;
  }

  setTarget({ x, y, zoom, rotation, label }) {
    if (x !== undefined) this.targetX = x;
    if (y !== undefined) this.targetY = y;
    if (zoom !== undefined) this.targetZoom = zoom;
    if (rotation !== undefined) this.targetRotation = rotation;
    if (label) this.stateLabel = label;
    this.isTransitioning = true;
  }

  update(dt) {
    const lerp = Math.min(1, dt * this.transitionSpeed);
    this.x += (this.targetX - this.x) * lerp;
    this.y += (this.targetY - this.y) * lerp;
    this.zoom += (this.targetZoom - this.zoom) * lerp;
    this.rotation += (this.targetRotation - this.rotation) * lerp;

    const settled =
      Math.abs(this.targetX - this.x) < 0.8 &&
      Math.abs(this.targetY - this.y) < 0.8 &&
      Math.abs(this.targetZoom - this.zoom) < 0.01 &&
      Math.abs(this.targetRotation - this.rotation) < 0.01;

    if (settled) {
      this.x = this.targetX;
      this.y = this.targetY;
      this.zoom = this.targetZoom;
      this.rotation = this.targetRotation;
      this.isTransitioning = false;
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
  }

  applyTransform(ctx) {
    ctx.save();
    const cx = this.width / 2;
    const cy = this.height / 2;

    let sx = 0;
    let sy = 0;
    if (this.shakeTimer > 0) {
      sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
    }

    ctx.translate(cx + sx, cy + sy);
    ctx.rotate(this.rotation);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-cx - this.x, -cy - this.y);
  }

  restoreTransform(ctx) {
    ctx.restore();
  }
}
