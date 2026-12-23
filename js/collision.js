export function aabbOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function resolvePlayerPlatforms(player, platforms) {
  player.grounded = false;
  player.ridingPlatform = null;

  for (const plat of platforms) {
    if (!plat.solid) continue;

    // Carry player if riding a moving/sliding platform
    if (
      player.x + player.w > plat.x &&
      player.x < plat.x + plat.w &&
      Math.abs((player.y + player.h) - plat.y) < 6 &&
      player.gravityDir === 1
    ) {
      player.x += plat.dx;
      player.y += plat.dy;
    }

    if (!aabbOverlap(player, plat)) continue;

    const overlapLeft = (player.x + player.w) - plat.x;
    const overlapRight = (plat.x + plat.w) - player.x;
    const overlapTop = (player.y + player.h) - plat.y;
    const overlapBottom = (plat.y + plat.h) - player.y;

    const minOverlapX = Math.min(overlapLeft, overlapRight);
    const minOverlapY = Math.min(overlapTop, overlapBottom);

    if (minOverlapY <= minOverlapX) {
      if (overlapTop < overlapBottom) {
        player.y = plat.y - player.h;
        if (player.gravityDir === 1) {
          if (plat.type === 'bounce') {
            player.vy = -plat.bounceForce;
            player.grounded = false;
          } else {
            player.vy = 0;
            player.grounded = true;
            player.ridingPlatform = plat;
            plat.triggerCollapse();
          }
        } else {
          player.vy = 0;
        }
      } else {
        player.y = plat.y + plat.h;
        if (player.gravityDir === -1) {
          player.vy = 0;
          player.grounded = true;
          player.ridingPlatform = plat;
          plat.triggerCollapse();
        } else {
          player.vy = 0;
        }
      }
    } else {
      if (overlapLeft < overlapRight) {
        player.x = plat.x - player.w;
      } else {
        player.x = plat.x + plat.w;
      }
      player.vx = 0;
    }
  }
}
