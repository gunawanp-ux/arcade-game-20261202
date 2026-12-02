// Emberfall — Lantern Keeper: staged scenes for the entry's screenshots.
// One file, one job: put the game into a fixed, readable state per ?shot= kind.
// The scenes are built from the game's own entities and rendered by its own renderer,
// so every screenshot is a real render of the game's code, frozen in place.

import { mulberry32 } from './random.js';

function placeItems(world, specs) {
  world.items = specs.map((spec) => ({
    kind: spec.kind,
    x: spec.x,
    y: spec.y,
    vy: 180,
    swayPhase: 0,
    swayAmp: 0,
    swaySpeed: 1,
    spin: 0.8,
    angle: spec.angle ?? 0.4,
    r: spec.kind === 'sunshard' ? 17 : spec.kind === 'cinder' ? 15 : 13,
    value: spec.kind === 'sunshard' ? 50 : 10,
    caught: false,
    missed: false,
  }));
}

export function stageShot(world, kind, seed) {
  world.rng = mulberry32(seed || 7);
  world.frozen = true;
  world.time = 3.2;
  if (kind === 'start') {
    world.state = 'title';
    world.best = 1250;
    world.items = [];
    return;
  }
  if (kind === 'end') {
    world.state = 'gameover';
    world.score = 2840;
    world.wave = 4;
    world.lives = 0;
    world.best = 2840;
    world.deathCause = 'A cinder burst in your lantern.';
    world.items = [];
    return;
  }
  // 'play': a busy mid-wave scene with score, lives, combo and wave all visible.
  // The layout varies with the seed so different play shots are genuinely different.
  world.state = 'playing';
  if ((seed || 7) % 2 === 0) {
    world.score = 4210;
    world.wave = 5;
    world.lives = 2;
    world.combo = 19;
    world.multiplier = 3;
    world.best = 5120;
    world.keeperX = 300;
    world.keeperFace = -1;
    world.keeperVX = -160;
    world.slowTimer = 3.2;
    placeItems(world, [
      { kind: 'ember', x: 700, y: 140 },
      { kind: 'sunshard', x: 820, y: 220, angle: 0.8 },
      { kind: 'cinder', x: 120, y: 180, angle: 0.4 },
      { kind: 'ember', x: 240, y: 260 },
      { kind: 'ember', x: 420, y: 180 },
      { kind: 'frost', x: 580, y: 300, angle: 0.3 },
      { kind: 'ember', x: 880, y: 380 },
      { kind: 'cinder', x: 340, y: 420, angle: 1.4 },
      { kind: 'ember', x: 500, y: 460 },
      { kind: 'heart', x: 150, y: 420, angle: 0 },
      { kind: 'ember', x: 760, y: 480 },
      { kind: 'ember', x: 60, y: 320 },
    ]);
    world.popups = [
      { x: 300, y: 480, text: '+30 x3', color: '#ffc93c', life: 1.1, maxLife: 1.1 },
      { x: 820, y: 200, text: '+150 x3 SUNSHARD', color: '#ffc93c', life: 1.1, maxLife: 1.1 },
    ];
    world.particles = [
      { x: 300, y: 520, vx: -40, vy: -70, life: 0.5, maxLife: 0.5, size: 3, color: '#ffdf6b' },
      { x: 310, y: 515, vx: 30, vy: -90, life: 0.4, maxLife: 0.5, size: 3, color: '#ffc93c' },
      { x: 290, y: 525, vx: -10, vy: -50, life: 0.45, maxLife: 0.5, size: 2.5, color: '#fff3c4' },
    ];
    return;
  }
  world.score = 1730;
  world.wave = 3;
  world.lives = 3;
  world.combo = 11;
  world.multiplier = 2;
  world.best = 2840;
  world.keeperX = 470;
  world.keeperFace = 1;
  world.keeperVX = 120;
  placeItems(world, [
    { kind: 'ember', x: 120, y: 150 },
    { kind: 'ember', x: 250, y: 210 },
    { kind: 'sunshard', x: 420, y: 130, angle: 0.5 },
    { kind: 'ember', x: 560, y: 260 },
    { kind: 'cinder', x: 690, y: 170, angle: 0.2 },
    { kind: 'ember', x: 800, y: 300 },
    { kind: 'frost', x: 180, y: 340, angle: 0.9 },
    { kind: 'ember', x: 350, y: 400 },
    { kind: 'cinder', x: 520, y: 430, angle: 1.1 },
    { kind: 'ember', x: 660, y: 470 },
    { kind: 'heart', x: 880, y: 200, angle: 0 },
    { kind: 'ember', x: 90, y: 460 },
  ]);
  world.popups = [
    { x: 470, y: 480, text: '+20 x2', color: '#ffc93c', life: 1.1, maxLife: 1.1 },
    { x: 420, y: 110, text: '+100 x2 SUNSHARD', color: '#ffc93c', life: 1.1, maxLife: 1.1 },
  ];
  world.particles = [
    { x: 470, y: 520, vx: 40, vy: -60, life: 0.5, maxLife: 0.5, size: 3, color: '#ffdf6b' },
    { x: 480, y: 515, vx: -30, vy: -80, life: 0.4, maxLife: 0.5, size: 3, color: '#ffc93c' },
    { x: 460, y: 525, vx: 10, vy: -40, life: 0.45, maxLife: 0.5, size: 2.5, color: '#fff3c4' },
  ];
}
