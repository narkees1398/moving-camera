export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 28;
    this.h = 38;
    this.vx = 0;
    this.vy = 0;

    this.speed = 270;
    this.jumpForce = 490;
    this.gravity = 1350;
    this.gravityDir = 1; // 1 = normal, -1 = inverted

    this.grounded = false;
    this.facing = 1;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.animTimer = 0;
    this.dead = false;
    this.respawnTimer = 0;
    this.ridingPlatform = null;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.dead = false;
    this.respawnTimer = 0;
    this.ridingPlatform = null;
  }

  update(dt, input) {
    if (this.dead) {
      this.respawnTimer -= dt;
      return;
    }

    this.animTimer += dt;

    // Horizontal input
    let moveDir = 0;
    if (input.isDown('ArrowLeft') || input.isDown('KeyA')) moveDir -= 1;
    if (input.isDown('ArrowRight') || input.isDown('KeyD')) moveDir += 1;

    if (moveDir !== 0) {
      this.facing = moveDir;
      this.vx = moveDir * this.speed;
    } else {
      this.vx *= Math.pow(0.001, dt);
      if (Math.abs(this.vx) < 5) this.vx = 0;
    }

    // Coyote time & jump buffer
    if (this.grounded) {
      this.coyoteTimer = 0.1;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (input.wasPressed('Space') || input.wasPressed('KeyW') || input.wasPressed('ArrowUp')) {
      this.jumpBufferTimer = 0.1;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Execute jump
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = -this.jumpForce * this.gravityDir;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
    }

    // Variable jump height
    const jumpHeld = input.isDown('Space') || input.isDown('KeyW') || input.isDown('ArrowUp');
    if (!jumpHeld && this.vy * this.gravityDir < -120) {
      this.vy *= Math.pow(0.15, dt * 8);
    }

    // Apply gravity
    this.vy += this.gravity * this.gravityDir * dt;
    const maxFall = 780;
    if (this.vy * this.gravityDir > maxFall) {
      this.vy = maxFall * this.gravityDir;
    }

    // Integrate position (collision handled externally)
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  render(ctx) {
    if (this.dead) return;
    ctx.save();
    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;
    ctx.translate(cx, cy);
    if (this.gravityDir === -1) ctx.scale(1, -1);

    // Subtle run bob
    const bob = this.grounded && Math.abs(this.vx) > 20 ? Math.sin(this.animTimer * 18) * 2 : 0;

    // Body glow
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 12;

    // Torso
    ctx.fillStyle = '#0e1b38';
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-this.w / 2, -this.h / 2 + bob, this.w, this.h, 6);
    ctx.fill();
    ctx.stroke();

    // Visor
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#00f0ff';
    const visorX = this.facing === 1 ? 2 : -12;
    ctx.fillRect(visorX, -this.h / 2 + 8 + bob, 10, 6);

    ctx.restore();
  }
}
