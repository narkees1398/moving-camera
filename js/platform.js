export class Platform {
  constructor(cfg) {
    this.id = cfg.id || null;
    this.baseX = cfg.x;
    this.baseY = cfg.y;
    this.x = cfg.x;
    this.y = cfg.y;
    this.w = cfg.w;
    this.h = cfg.h;
    this.type = cfg.type || 'static'; // static, sliding, rotating, disappearing, temporary, collapsing, bounce, checkpoint
    this.dx = 0;
    this.dy = 0;

    // Camera-driven target offsets
    this.targetX = cfg.targetX !== undefined ? cfg.targetX : cfg.x;
    this.targetY = cfg.targetY !== undefined ? cfg.targetY : cfg.y;
    this.cameraParallaxX = cfg.cameraParallaxX || 0;
    this.cameraParallaxY = cfg.cameraParallaxY || 0;
    this.cameraActivated = false;
    this.cameraShiftProgress = 0;

    // Rotating
    this.angle = cfg.angle || 0;
    this.targetAngle = cfg.targetAngle !== undefined ? cfg.targetAngle : this.angle;

    // Disappearing / Temporary / Collapsing
    this.solid = cfg.solid !== undefined ? cfg.solid : true;
    this.visible = cfg.visible !== undefined ? cfg.visible : true;
    this.timer = 0;
    this.duration = cfg.duration || 2.0;
    this.collapseDelay = cfg.collapseDelay || 0.6;
    this.collapsing = false;
    this.collapsed = false;
    this.requiresZoom = cfg.requiresZoom || null; // 'in' | 'out' | null
    this.bounceForce = cfg.bounceForce || 680;
    this.activated = false; // for checkpoint
  }

  reset() {
    this.x = this.baseX;
    this.y = this.baseY;
    this.dx = 0;
    this.dy = 0;
    this.cameraActivated = false;
    this.cameraShiftProgress = 0;
    this.angle = 0;
    this.solid = true;
    this.visible = true;
    this.timer = 0;
    this.collapsing = false;
    this.collapsed = false;
  }

  update(dt, camera) {
    const prevX = this.x;
    const prevY = this.y;

    if (this.type === 'sliding' || this.type === 'moving') {
      const targetProgress = this.cameraActivated ? 1 : 0;
      this.cameraShiftProgress += (targetProgress - this.cameraShiftProgress) * Math.min(1, dt * 6);
      this.x = this.baseX + (this.targetX - this.baseX) * this.cameraShiftProgress;
      this.y = this.baseY + (this.targetY - this.baseY) * this.cameraShiftProgress;
    }

    if (camera && (this.cameraParallaxX !== 0 || this.cameraParallaxY !== 0)) {
      this.x = this.baseX + camera.x * this.cameraParallaxX;
      this.y = this.baseY + camera.y * this.cameraParallaxY;
    }

    if (this.type === 'rotating') {
      const targetA = this.cameraActivated ? this.targetAngle : 0;
      this.angle += (targetA - this.angle) * Math.min(1, dt * 6);
    }

    if (this.type === 'disappearing') {
      this.timer += dt;
      const cycle = this.duration * 2;
      const phase = this.timer % cycle;
      this.solid = phase < this.duration;
      this.visible = this.solid;
    }

    if (this.type === 'collapsing' && this.collapsing && !this.collapsed) {
      this.timer += dt;
      if (this.timer >= this.collapseDelay) {
        this.collapsed = true;
        this.solid = false;
        this.visible = false;
      }
    }

    if (this.requiresZoom && camera) {
      const isZoomedIn = camera.zoom > 1.15;
      const isZoomedOut = camera.zoom < 0.88;
      if (this.requiresZoom === 'in') {
        this.solid = isZoomedIn;
        this.visible = isZoomedIn;
      } else if (this.requiresZoom === 'out') {
        this.solid = isZoomedOut;
        this.visible = isZoomedOut;
      }
    }

    this.dx = this.x - prevX;
    this.dy = this.y - prevY;
  }

  triggerCollapse() {
    if (this.type === 'collapsing' && !this.collapsing && !this.collapsed) {
      this.collapsing = true;
      this.timer = 0;
    }
  }

  render(ctx) {
    if (!this.visible) return;
    ctx.save();

    const colors = {
      static: { fill: '#121b36', stroke: '#00f0ff' },
      sliding: { fill: '#1c1538', stroke: '#b829ff' },
      moving: { fill: '#1c1538', stroke: '#b829ff' },
      rotating: { fill: '#1f1635', stroke: '#ff2a85' },
      disappearing: { fill: '#102833', stroke: '#00ffd5' },
      temporary: { fill: '#102833', stroke: '#00ffd5' },
      collapsing: { fill: '#2c171c', stroke: '#ff6b35' },
      bounce: { fill: '#142e24', stroke: '#00ff88' },
      checkpoint: { fill: '#162838', stroke: this.activated ? '#00ff88' : '#ffd166' },
    };
    const style = colors[this.type] || colors.static;

    if (this.type === 'collapsing' && this.collapsing) {
      ctx.globalAlpha = Math.max(0.25, 1 - this.timer / this.collapseDelay);
    }

    if (this.type === 'sliding' && (this.targetX !== this.baseX || this.targetY !== this.baseY)) {
      ctx.save();
      ctx.strokeStyle = 'rgba(184, 41, 255, 0.25)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(this.baseX + this.w / 2, this.baseY + this.h / 2);
      ctx.lineTo(this.targetX + this.w / 2, this.targetY + this.h / 2);
      ctx.stroke();
      ctx.restore();
    }

    if (this.type === 'rotating' && this.angle !== 0) {
      const cx = this.x + this.w / 2;
      const cy = this.y + this.h / 2;
      ctx.translate(cx, cy);
      ctx.rotate(this.angle);
      ctx.fillStyle = style.fill;
      ctx.strokeStyle = style.stroke;
      ctx.lineWidth = 2;
      ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
      ctx.strokeRect(-this.w / 2, -this.h / 2, this.w, this.h);
    } else {
      ctx.fillStyle = style.fill;
      ctx.strokeStyle = style.stroke;
      ctx.lineWidth = 2;
      ctx.fillRect(this.x, this.y, this.w, this.h);
      ctx.strokeRect(this.x, this.y, this.w, this.h);
    }

    ctx.restore();
  }
}
