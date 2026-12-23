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
  {
    id: 2,
    name: 'THE ROTATING DIMENSION',
    difficulty: 'Easy-Medium',
    theme: { top: '#0b0818', bottom: '#1b1136', grid: 'rgba(184, 41, 255, 0.08)' },
    objective: 'Use rotating platforms and vertical camera shifts to collect 2 crystals.',
    spawn: { x: 50, y: 420 },
    portal: { x: 850, y: 90, requiredCrystals: 2 },
    platforms: [
      { id: 'l2_p1', x: 20, y: 480, w: 180, h: 26, type: 'static' },
      { id: 'l2_rot1', x: 230, y: 420, w: 120, h: 22, type: 'rotating', targetAngle: -0.35 },
      { id: 'l2_cp', x: 390, y: 350, w: 150, h: 24, type: 'checkpoint' },
      { id: 'l2_v1', x: 580, y: 350, w: 120, h: 22, type: 'sliding', targetX: 580, targetY: 220 },
      { id: 'l2_rot2', x: 720, y: 180, w: 110, h: 22, type: 'rotating', targetAngle: 0.25 },
      { id: 'l2_end', x: 820, y: 150, w: 120, h: 24, type: 'static' },
    ],
    triggers: [
      { id: 'l2_t1', x: 130, y: 424, action: { camX: 40, camY: -30, label: 'ROTATE LAB', targetPlatforms: ['l2_rot1'] } },
      { id: 'l2_t2', x: 450, y: 294, action: { camX: 90, camY: -90, label: 'VERTICAL UP', targetPlatforms: ['l2_v1'] } },
      { id: 'l2_t3', x: 620, y: 164, action: { camX: 120, camY: -110, label: 'ALIGN EXIT', targetPlatforms: ['l2_rot2'] } },
    ],
    hazards: [
      { x: 280, y: 380, w: 22, h: 22, type: 'moving', moveX: 60, moveY: 0, speed: 2.5 },
      { x: 500, y: 495, w: 140, h: 16, type: 'spikes' },
    ],
    collectibles: [
      { id: 'l2_c1', x: 280, y: 350, type: 'coin' },
      { id: 'l2_cr1', x: 430, y: 300, type: 'crystal' },
      { id: 'l2_cr2', x: 630, y: 140, type: 'crystal' },
      { id: 'l2_hid', x: 60, y: 320, type: 'hidden' },
    ],
  },
];
