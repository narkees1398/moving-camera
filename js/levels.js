export const LEVELS = [
  {
    id: 1,
    name: 'THE FIRST SHIFT',
    difficulty: 'Easy',
    theme: { top: '#070914', bottom: '#0e1730', grid: 'rgba(0, 240, 255, 0.07)' },
    objective: 'Activate camera triggers [E] to slide platforms and reach the portal.',
    spawn: { x: 60, y: 400 },
    portal: { x: 860, y: 170, requiredCrystals: 1 },
    platforms: [
      { id: 'l1_start', x: 20, y: 460, w: 220, h: 30, type: 'static' },
      { id: 'l1_slide1', x: 260, y: 460, w: 140, h: 24, type: 'sliding', targetX: 290, targetY: 390 },
      { id: 'l1_mid', x: 450, y: 390, w: 170, h: 26, type: 'checkpoint' },
      { id: 'l1_slide2', x: 650, y: 390, w: 130, h: 24, type: 'sliding', targetX: 650, targetY: 250 },
      { id: 'l1_end', x: 800, y: 230, w: 140, h: 26, type: 'static' },
    ],
    triggers: [
      {
        id: 'l1_t1',
        x: 170,
        y: 404,
        action: { camX: 60, camY: -20, label: 'SHIFT RIGHT', targetPlatforms: ['l1_slide1'] },
      },
      {
        id: 'l1_t2',
        x: 540,
        y: 334,
        action: { camX: 120, camY: -60, label: 'ELEVATE', targetPlatforms: ['l1_slide2'] },
      },
    ],
    hazards: [
      { x: 310, y: 495, w: 120, h: 16, type: 'spikes' },
    ],
    collectibles: [
      { id: 'l1_c1', x: 340, y: 350, type: 'coin' },
      { id: 'l1_c2', x: 500, y: 350, type: 'coin' },
      { id: 'l1_cr1', x: 705, y: 210, type: 'crystal' },
    ],
  },
];
