// Emberfall — Lantern Keeper: the rules of the game.
// One file, one job: states, waves, catching, scoring, lives, game over.

import {
  COLORS,
  COMBO_MAX,
  COMBO_STEP,
  EMBER_POINTS,
  GROUND_Y,
  KEEPER_HEIGHT,
  KEEPER_SPEED,
  KEEPER_WIDTH,
  KEEPER_Y,
  MAX_LIVES,
  SLOW_DURATION,
  SLOW_FACTOR,
  START_LIVES,
  SUNSHARD_POINTS,
  VIEW_WIDTH,
  WAVE_CLEAR_BONUS,
  waveItemCount,
  waveSpawnInterval,
} from './config.js';
import { makeItem, makeParticles, makePopup, updateItem, updateParticles, updatePopups } from './entities.js';
import { mulberry32 } from './random.js';
import { SoundFX } from './audio.js';

export const BEST_KEY = 'emberfall-best-score';

export function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Best score is a nicety; a blocked store must never break the game.
  }
}

export class World {
  constructor() {
    this.rng = mulberry32((Date.now() % 2147483647) || 7);
    this.sfx = new SoundFX();
    this.state = 'title'; // title | playing | paused | waveclear | gameover
    this.score = 0;
    this.best = loadBest();
    this.lives = START_LIVES;
    this.wave = 1;
    this.combo = 0;
    this.multiplier = 1;
    this.keeperX = VIEW_WIDTH / 2;
    this.keeperVX = 0;
    this.keeperFace = 1;
    this.items = [];
    this.particles = [];
    this.popups = [];
    this.spawned = 0;
    this.spawnTimer = 0;
    this.slowTimer = 0;
    this.time = 0;
    this.waveClearTimer = 0;
    this.shake = 0;
    this.flash = 0;
    this.flashColor = COLORS.danger;
    this.deathCause = '';
    this.stars = [];
    for (let i = 0; i < 90; i++) {
      this.stars.push({
        x: this.rng() * VIEW_WIDTH,
        y: this.rng() * 420,
        r: 0.6 + this.rng() * 1.6,
        tw: this.rng() * Math.PI * 2,
      });
    }
    this.fireflies = [];
    for (let i = 0; i < 14; i++) {
      this.fireflies.push({
        x: this.rng() * VIEW_WIDTH,
        y: 300 + this.rng() * 260,
        phase: this.rng() * Math.PI * 2,
        speed: 0.4 + this.rng() * 0.9,
      });
    }
  }

  startGame() {
    this.score = 0;
    this.lives = START_LIVES;
    this.wave = 1;
    this.combo = 0;
    this.multiplier = 1;
    this.keeperX = VIEW_WIDTH / 2;
    this.keeperVX = 0;
    this.items = [];
    this.particles = [];
    this.popups = [];
    this.spawned = 0;
    this.spawnTimer = 0.4;
    this.slowTimer = 0;
    this.shake = 0;
    this.flash = 0;
    this.deathCause = '';
    this.state = 'playing';
    this.sfx.ensure();
    this.sfx.start();
  }

  startWave() {
    this.spawned = 0;
    this.spawnTimer = 0.5;
    this.state = 'playing';
  }

  slowFactor() {
    return this.slowTimer > 0 ? SLOW_FACTOR : 1;
  }

  addScore(base, x, y, label) {
    const gained = base * this.multiplier;
    this.score += gained;
    this.popups.push(makePopup(x, y, `+${gained}${label ? ' ' + label : ''}`, COLORS.gold));
    return gained;
  }

  bumpCombo() {
    this.combo += 1;
    this.multiplier = Math.min(COMBO_MAX, 1 + Math.floor(this.combo / COMBO_STEP));
  }

  breakCombo() {
    this.combo = 0;
    this.multiplier = 1;
  }

  loseLife(cause) {
    this.lives -= 1;
    this.breakCombo();
    this.shake = 14;
    this.flash = 0.55;
    this.flashColor = COLORS.danger;
    this.deathCause = cause;
    this.sfx.hitCinder();
    if (this.lives <= 0) {
      this.lives = 0;
      this.state = 'gameover';
      if (this.score > this.best) {
        this.best = this.score;
        saveBest(this.best);
      }
      this.sfx.gameOver();
    }
  }

  catchItem(item) {
    const cx = item.x;
    const cy = KEEPER_Y - 10;
    if (item.kind === 'cinder') {
      this.particles.push(...makeParticles(cx, cy, COLORS.cinderHot, 26, 260, 0.7, 4));
      this.popups.push(makePopup(cx, cy - 20, 'CINDER!', COLORS.danger));
      this.loseLife('A cinder burst in your lantern.');
      return;
    }
    if (item.kind === 'ember') {
      this.bumpCombo();
      this.addScore(EMBER_POINTS, cx, cy - 24, this.multiplier > 1 ? `x${this.multiplier}` : '');
      this.particles.push(...makeParticles(cx, cy, COLORS.emberGlow, 14, 180, 0.5, 3));
      this.sfx.catchEmber(this.combo);
      return;
    }
    if (item.kind === 'sunshard') {
      this.bumpCombo();
      this.addScore(SUNSHARD_POINTS, cx, cy - 24, `x${this.multiplier} SUNSHARD`);
      this.particles.push(...makeParticles(cx, cy, COLORS.sunCore, 30, 300, 0.8, 4));
      this.sfx.catchSunshard();
      return;
    }
    if (item.kind === 'frost') {
      this.slowTimer = SLOW_DURATION;
      this.popups.push(makePopup(cx, cy - 24, 'FROST — TIME SLOWS', COLORS.frost));
      this.particles.push(...makeParticles(cx, cy, COLORS.frost, 22, 200, 0.7, 3));
      this.sfx.catchFrost();
      return;
    }
    if (item.kind === 'heart') {
      if (this.lives < MAX_LIVES) {
        this.lives += 1;
        this.popups.push(makePopup(cx, cy - 24, '+1 LANTERN', COLORS.heart));
      } else {
        this.addScore(25, cx, cy - 24, 'FULL LANTERNS');
      }
      this.particles.push(...makeParticles(cx, cy, COLORS.heart, 18, 200, 0.7, 3));
      this.sfx.catchHeart();
    }
  }

  updateKeeper(input, dt) {
    const axis = input.axis();
    if (axis !== 0) {
      this.keeperVX += axis * 3400 * dt;
      this.keeperFace = axis;
      input.mouseActive = false;
    } else if (input.mouseActive && input.mouseX !== null) {
      const target = input.mouseX;
      const diff = target - this.keeperX;
      this.keeperVX = Math.max(-KEEPER_SPEED * 1.6, Math.min(KEEPER_SPEED * 1.6, diff * 10));
      if (Math.abs(diff) > 2) this.keeperFace = diff > 0 ? 1 : -1;
    } else {
      this.keeperVX *= Math.pow(0.0001, dt);
      if (Math.abs(this.keeperVX) < 4) this.keeperVX = 0;
    }
    this.keeperVX = Math.max(-KEEPER_SPEED, Math.min(KEEPER_SPEED, this.keeperVX));
    this.keeperX += this.keeperVX * dt;
    const half = KEEPER_WIDTH / 2;
    if (this.keeperX < half) {
      this.keeperX = half;
      this.keeperVX = 0;
    }
    if (this.keeperX > VIEW_WIDTH - half) {
      this.keeperX = VIEW_WIDTH - half;
      this.keeperVX = 0;
    }
  }

  updatePlaying(input, dt) {
    this.time += dt;
    if (this.slowTimer > 0) this.slowTimer -= dt;
    this.updateKeeper(input, dt);

    const total = waveItemCount(this.wave);
    if (this.spawned < total) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.items.push(makeItem(this.rng, this.wave));
        this.spawned += 1;
        this.spawnTimer = waveSpawnInterval(this.wave);
      }
    }

    const slow = this.slowFactor();
    const catchTop = KEEPER_Y - KEEPER_HEIGHT / 2 - 6;
    const catchBottom = KEEPER_Y + KEEPER_HEIGHT / 2;
    for (const item of this.items) {
      updateItem(item, dt, slow, this.time);
      if (item.caught || item.missed) continue;
      const inCatchBand = item.y + item.r >= catchTop && item.y - item.r <= catchBottom;
      const inCatchLane = Math.abs(item.x - this.keeperX) < KEEPER_WIDTH / 2 + item.r * 0.6;
      if (inCatchBand && inCatchLane) {
        item.caught = true;
        this.catchItem(item);
        continue;
      }
      if (item.y - item.r > GROUND_Y) {
        item.missed = true;
        if (item.kind === 'ember' || item.kind === 'sunshard') this.breakCombo();
        this.particles.push(...makeParticles(item.x, GROUND_Y, '#8a7bb0', 6, 90, 0.4, 2));
      }
    }
    this.items = this.items.filter((item) => !item.caught && !item.missed);

    if (this.spawned >= total && this.items.length === 0 && this.state === 'playing') {
      this.state = 'waveclear';
      this.waveClearTimer = 2.2;
      const bonus = WAVE_CLEAR_BONUS * this.wave;
      this.score += bonus;
      this.popups.push(makePopup(VIEW_WIDTH / 2, 240, `WAVE ${this.wave} CLEAR  +${bonus}`, COLORS.gold));
      this.sfx.waveClear();
    }
  }

  update(dt, input) {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.4);
    this.particles = updateParticles(this.particles, dt);
    this.popups = updatePopups(this.popups, dt);

    if (this.state === 'playing') {
      this.updatePlaying(input, dt);
      return;
    }
    if (this.state === 'waveclear') {
      this.time += dt;
      this.waveClearTimer -= dt;
      if (this.waveClearTimer <= 0) {
        this.wave += 1;
        this.startWave();
      }
    }
  }
}
