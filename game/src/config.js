// Emberfall — Lantern Keeper: tuning and constants.
// One file, one job: every number the game balances on lives here.

export const VIEW_WIDTH = 960;
export const VIEW_HEIGHT = 640;
export const GROUND_Y = 596;
export const KEEPER_Y = 552;
export const KEEPER_WIDTH = 92;
export const KEEPER_HEIGHT = 64;
export const KEEPER_SPEED = 520;
export const KEEPER_ACCEL = 3400;

export const START_LIVES = 3;
export const MAX_LIVES = 5;

export const EMBER_POINTS = 10;
export const SUNSHARD_POINTS = 50;
export const WAVE_CLEAR_BONUS = 100;
export const COMBO_STEP = 8;
export const COMBO_MAX = 5;

// Fall speed grows with the wave: base + per-wave, plus a small random spread.
export const FALL_BASE = 150;
export const FALL_PER_WAVE = 22;
export const FALL_SPREAD = 60;

// How many items a wave drops, and how fast they come.
export function waveItemCount(wave) {
  return 14 + wave * 4;
}
export function waveSpawnInterval(wave) {
  return Math.max(0.34, 0.95 - wave * 0.07);
}

// Drop chances. They must add up to 1.
export const DROP_TABLE = [
  { kind: 'ember', weight: 0.62 },
  { kind: 'cinder', weight: 0.2 },
  { kind: 'sunshard', weight: 0.08 },
  { kind: 'frost', weight: 0.06 },
  { kind: 'heart', weight: 0.04 },
];

export const SLOW_DURATION = 5;
export const SLOW_FACTOR = 0.55;

export const COLORS = {
  skyTop: '#0b1026',
  skyMid: '#1b2350',
  skyBottom: '#3a2b5e',
  hillFar: '#241a3d',
  hillNear: '#171029',
  ground: '#100a1e',
  gold: '#ffc93c',
  goldDeep: '#ff9f1c',
  emberGlow: '#ffdf6b',
  sunCore: '#fff3c4',
  cinder: '#3a2b33',
  cinderHot: '#ff4d2e',
  frost: '#7fe7ff',
  heart: '#ff6b9d',
  keeperCloak: '#2e6f8e',
  keeperCloakDark: '#1d4a63',
  keeperSkin: '#ffd9a8',
  lanternGlass: '#ffe9a3',
  hudText: '#ffe9a3',
  hudDim: '#b9a8d8',
  danger: '#ff5a4e',
};
