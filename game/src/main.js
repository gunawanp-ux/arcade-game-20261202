// Emberfall — Lantern Keeper: entry point.
// One file, one job: boot the canvas, run the loop, and turn input into state changes.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { Input } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { World } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const world = new World();
const input = new Input(canvas);
input.onFirstGesture = () => world.sfx.ensure();

const params = new URLSearchParams(window.location.search);
const shotKind = params.get('shot');
if (shotKind) {
  const seed = Number(params.get('seed')) || 7;
  stageShot(world, shotKind, seed);
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function handleKeys() {
  if (input.wasPressed('m') || input.wasPressed('M')) {
    const muted = world.sfx.toggleMute();
    announce(muted ? 'Sound muted.' : 'Sound on.');
  }
  if (world.state === 'title') {
    if (input.wasPressed('Enter') || input.wasPressed(' ') || input.wasClicked()) {
      world.startGame();
      announce('Game started. Catch embers, dodge cinders.');
    }
    return;
  }
  if (world.state === 'gameover') {
    if (input.wasPressed('r') || input.wasPressed('R') || input.wasPressed('Enter') || input.wasClicked()) {
      world.startGame();
      announce('Game started. Catch embers, dodge cinders.');
    }
    return;
  }
  if (input.wasPressed('p') || input.wasPressed('P') || input.wasPressed('Escape')) {
    if (world.state === 'playing') {
      world.state = 'paused';
      announce('Paused.');
    } else if (world.state === 'paused') {
      world.state = 'playing';
      announce('Resumed.');
    }
    return;
  }
  if (world.state === 'paused' && input.wasClicked()) {
    world.state = 'playing';
    announce('Resumed.');
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, Math.max(0, (now - last) / 1000));
  last = now;
  handleKeys();
  if (!world.frozen) world.update(dt, input);
  input.clearPressed();
  render(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Play-test hook: the browser console (and automated checks) can drive and inspect the game.
window.__emberfall = { world, input };
