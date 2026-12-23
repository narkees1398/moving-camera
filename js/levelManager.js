import { LEVELS } from './levels.js';
import { Platform } from './platform.js';
import { CameraTrigger } from './cameraTrigger.js';
import { Hazard } from './hazards.js';
import { Collectible, ExitPortal } from './collectibles.js';

export class LevelManager {
  constructor() {
    this.levels = LEVELS;
  }

  getCount() {
    return this.levels.length;
  }

  getLevelData(index) {
    return this.levels[index] || null;
  }

  buildLevel(index) {
    const data = this.getLevelData(index);
    if (!data) return null;
    return {
      data,
      platforms: data.platforms.map((p) => new Platform(p)),
      triggers: data.triggers.map((t) => new CameraTrigger(t)),
      hazards: data.hazards.map((h) => new Hazard(h)),
      collectibles: data.collectibles.map((c) => new Collectible(c)),
      portal: new ExitPortal(data.portal.x, data.portal.y, data.portal.requiredCrystals || 0),
    };
  }
}
