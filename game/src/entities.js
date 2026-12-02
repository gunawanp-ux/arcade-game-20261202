// Emberfall — Lantern Keeper: falling things and the sparks they leave behind.
// One file, one job: what drops from the sky, how it moves, and its particles.

import { DROP_TABLE, FALL_BASE, FALL_PER_WAVE, FALL_SPREAD, VIEW_WIDTH } from './config.js';
import { pickWeighted, range } from './random.js';

export const ITEM_RADIUS = {
  ember: 13,
  sunshard: 17,
  cinder: 15,
  frost: 14,
  heart: 14,
};

export function makeItem(rng, wave, kind) {
  const chosen = kind ?? pickWeighted(rng, DROP_TABLE);
  const speed = FALL_BASE + FALL_PER_WAVE * wave + range(rng, -FALL_SPREAD / 2, FALL_SPREAD);
  return {
    kind: chosen,
    x: range(rng, 30, VIEW_WIDTH - 30),
    y: -30 - rng() * 60,
    vy: speed,
    swayPhase: rng() * Math.PI * 2,
    swayAmp: chosen === 'sunshard' ? 46 : range(rng, 8, 30),
    swaySpeed: range(rng, 0.8, 1.8),
    spin: range(rng, -2.2, 2.2),
    angle: rng() * Math.PI * 2,
    r: ITEM_RADIUS[chosen],
    value: chosen === 'sunshard' ? 50 : 10,
    caught: false,
    missed: false,
  };
}

export function updateItem(item, dt, slowFactor, time) {
  item.y += item.vy * slowFactor * dt;
  item.x += Math.sin(time * item.swaySpeed + item.swayPhase) * item.swayAmp * dt;
  item.angle += item.spin * dt;
  if (item.x < item.r) item.x = item.r;
  if (item.x > VIEW_WIDTH - item.r) item.x = VIEW_WIDTH - item.r;
}

export function makeParticles(x, y, color, count, speed, life, size) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.65);
    out.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - speed * 0.25,
      life: life * (0.6 + Math.random() * 0.4),
      maxLife: life,
      size: size * (0.6 + Math.random() * 0.8),
      color,
    });
  }
  return out;
}

export function updateParticles(list, dt) {
  for (const p of list) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;
  }
  return list.filter((p) => p.life > 0);
}

export function makePopup(x, y, text, color) {
  return { x, y, text, color, life: 1.1, maxLife: 1.1 };
}

export function updatePopups(list, dt) {
  for (const p of list) {
    p.y -= 42 * dt;
    p.life -= dt;
  }
  return list.filter((p) => p.life > 0);
}
