// Emberfall — Lantern Keeper: everything the player sees.
// One file, one job: draw the night, the keeper, the falling things, the HUD, the screens.

import { COLORS, GROUND_Y, KEEPER_HEIGHT, KEEPER_WIDTH, KEEPER_Y, MAX_LIVES, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

export function drawBackground(ctx, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(0.55, COLORS.skyMid);
  sky.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  // Moon.
  ctx.save();
  ctx.shadowColor = '#ffe9a3';
  ctx.shadowBlur = 40;
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(822, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#e8d9a0';
  ctx.beginPath();
  ctx.arc(812, 84, 7, 0, Math.PI * 2);
  ctx.arc(834, 100, 5, 0, Math.PI * 2);
  ctx.arc(826, 78, 4, 0, Math.PI * 2);
  ctx.fill();

  // Stars, gently twinkling.
  for (const star of world.stars) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(world.time * 0.9 + star.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Far hills, near hills, ground.
  ctx.fillStyle = COLORS.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(180, 400, 360, 462);
  ctx.quadraticCurveTo(560, 520, 740, 458);
  ctx.quadraticCurveTo(880, 420, VIEW_WIDTH, 466);
  ctx.lineTo(VIEW_WIDTH, VIEW_HEIGHT);
  ctx.lineTo(0, VIEW_HEIGHT);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = COLORS.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.quadraticCurveTo(240, 492, 480, 536);
  ctx.quadraticCurveTo(720, 576, VIEW_WIDTH, 528);
  ctx.lineTo(VIEW_WIDTH, VIEW_HEIGHT);
  ctx.lineTo(0, VIEW_HEIGHT);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = '#2c2145';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 3);

  // Drifting fireflies.
  for (const fly of world.fireflies) {
    const fx = fly.x + Math.sin(world.time * fly.speed + fly.phase) * 26;
    const fy = fly.y + Math.cos(world.time * fly.speed * 0.7 + fly.phase) * 12;
    const glow = 0.25 + 0.55 * Math.abs(Math.sin(world.time * 1.4 + fly.phase));
    ctx.save();
    ctx.globalAlpha = glow;
    ctx.shadowColor = COLORS.emberGlow;
    ctx.shadowBlur = 12;
    ctx.fillStyle = COLORS.emberGlow;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export function drawLanternIcon(ctx, x, y, scale, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#1d4a63';
  ctx.fillRect(-2, -14, 4, 4);
  ctx.fillStyle = lit ? COLORS.lanternGlass : '#5a5470';
  ctx.beginPath();
  ctx.moveTo(-8, -10);
  ctx.lineTo(8, -10);
  ctx.lineTo(6, 8);
  ctx.lineTo(-6, 8);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.shadowColor = COLORS.lanternGlass;
    ctx.shadowBlur = 10;
    ctx.fillStyle = COLORS.lanternGlass;
    ctx.beginPath();
    ctx.arc(0, -1, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#1d4a63';
  ctx.fillRect(-8, 8, 16, 3);
  ctx.restore();
}

export function drawKeeper(ctx, world) {
  const x = world.keeperX;
  const y = KEEPER_Y;
  const tilt = Math.max(-0.14, Math.min(0.14, world.keeperVX * 0.00022));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  // Warm light pooling under the keeper.
  ctx.save();
  ctx.globalAlpha = 0.5;
  const pool = ctx.createRadialGradient(0, 26, 4, 0, 26, 74);
  pool.addColorStop(0, 'rgba(255, 201, 60, 0.35)');
  pool.addColorStop(1, 'rgba(255, 201, 60, 0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(0, 26, 74, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Cloak.
  ctx.fillStyle = COLORS.keeperCloak;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.quadraticCurveTo(30, -18, 34, 22);
  ctx.lineTo(20, 30);
  ctx.lineTo(-20, 30);
  ctx.lineTo(-34, 22);
  ctx.quadraticCurveTo(-30, -18, 0, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.keeperCloakDark;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.quadraticCurveTo(14, -10, 12, 30);
  ctx.lineTo(-12, 30);
  ctx.quadraticCurveTo(-14, -10, 0, -30);
  ctx.closePath();
  ctx.fill();

  // Hood and face.
  ctx.fillStyle = COLORS.keeperCloak;
  ctx.beginPath();
  ctx.arc(0, -26, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.keeperSkin;
  ctx.beginPath();
  ctx.arc(world.keeperFace * 3, -24, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a3d';
  ctx.beginPath();
  ctx.arc(world.keeperFace * 5 - 2.5, -26, 1.6, 0, Math.PI * 2);
  ctx.arc(world.keeperFace * 5 + 3.5, -26, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // The lantern, held out to the side, glowing.
  const lx = world.keeperFace * 34;
  ctx.strokeStyle = '#1d4a63';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(world.keeperFace * 12, -6);
  ctx.lineTo(lx, -14);
  ctx.stroke();
  ctx.save();
  ctx.translate(lx, -2);
  ctx.shadowColor = COLORS.lanternGlass;
  ctx.shadowBlur = 22;
  ctx.fillStyle = COLORS.lanternGlass;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#1d4a63';
  ctx.fillRect(lx - 8, -14, 16, 4);
  ctx.fillRect(lx - 8, 6, 16, 3);
  ctx.restore();
}

export function drawItem(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  if (item.kind === 'ember') {
    ctx.shadowColor = COLORS.emberGlow;
    ctx.shadowBlur = 16;
    const g = ctx.createRadialGradient(-3, -4, 1, 0, 0, item.r + 2);
    g.addColorStop(0, COLORS.sunCore);
    g.addColorStop(0.55, COLORS.gold);
    g.addColorStop(1, COLORS.goldDeep);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, item.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(-4, -5, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'sunshard') {
    ctx.rotate(item.angle);
    ctx.shadowColor = '#ff9f1c';
    ctx.shadowBlur = 22;
    ctx.fillStyle = COLORS.sunCore;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? item.r + 6 : item.r - 5;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = COLORS.goldDeep;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'cinder') {
    ctx.shadowColor = COLORS.cinderHot;
    ctx.shadowBlur = 10;
    ctx.fillStyle = COLORS.cinder;
    ctx.beginPath();
    ctx.arc(0, 0, item.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = COLORS.cinderHot;
    ctx.beginPath();
    ctx.arc(-4, -4, 3.4, 0, Math.PI * 2);
    ctx.arc(5, 3, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9b8a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -item.r);
    ctx.quadraticCurveTo(6, -item.r - 8, 10, -item.r - 6);
    ctx.stroke();
    ctx.fillStyle = Math.sin(item.angle * 6) > 0 ? '#fff3c4' : COLORS.cinderHot;
    ctx.beginPath();
    ctx.arc(10, -item.r - 6, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'frost') {
    ctx.rotate(item.angle);
    ctx.strokeStyle = COLORS.frost;
    ctx.lineWidth = 2.4;
    ctx.shadowColor = COLORS.frost;
    ctx.shadowBlur = 12;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * item.r, Math.sin(a) * item.r);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * item.r * 0.55, Math.sin(a) * item.r * 0.55);
      ctx.lineTo(Math.cos(a - 0.5) * item.r * 0.8, Math.sin(a - 0.5) * item.r * 0.8);
      ctx.moveTo(Math.cos(a) * item.r * 0.55, Math.sin(a) * item.r * 0.55);
      ctx.lineTo(Math.cos(a + 0.5) * item.r * 0.8, Math.sin(a + 0.5) * item.r * 0.8);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#eafcff';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'heart') {
    ctx.shadowColor = COLORS.heart;
    ctx.shadowBlur = 14;
    ctx.fillStyle = COLORS.heart;
    const s = item.r / 14;
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.bezierCurveTo(-13, 0, -12, -11, -5, -11);
    ctx.bezierCurveTo(-1, -11, 0, -7, 0, -5);
    ctx.bezierCurveTo(0, -7, 1, -11, 5, -11);
    ctx.bezierCurveTo(12, -11, 13, 0, 0, 11);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawPopups(ctx, world) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px "Trebuchet MS", Verdana, sans-serif';
  for (const p of world.popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
}

function padScore(score) {
  return String(score).padStart(6, '0');
}

export function drawHud(ctx, world) {
  // Top bar.
  ctx.fillStyle = 'rgba(11, 16, 38, 0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 64);
  ctx.fillStyle = 'rgba(255, 233, 163, 0.25)';
  ctx.fillRect(0, 64, VIEW_WIDTH, 2);

  // Lives: lantern icons, top-left.
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = COLORS.hudDim;
  ctx.fillText('LANTERNS', 18, 22);
  for (let i = 0; i < MAX_LIVES; i++) {
    drawLanternIcon(ctx, 30 + i * 30, 44, 1, i < world.lives);
  }

  // Score, top-center.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('SCORE', VIEW_WIDTH / 2, 22);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(padScore(world.score), VIEW_WIDTH / 2, 52);
  if (world.multiplier > 1) {
    ctx.fillStyle = COLORS.goldDeep;
    ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`COMBO x${world.multiplier}  (${world.combo})`, VIEW_WIDTH / 2, 76);
  }

  // Wave, top-right. Best score under it.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('WAVE', VIEW_WIDTH - 18, 22);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(String(world.wave), VIEW_WIDTH - 18, 52);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '12px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`BEST ${padScore(Math.max(world.best, world.score))}`, VIEW_WIDTH - 18, 76);

  // Frost slow timer.
  if (world.slowTimer > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.frost;
    ctx.font = 'bold 14px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`FROST ${world.slowTimer.toFixed(1)}s`, 18, 96);
  }
}

function overlay(ctx, alpha) {
  ctx.fillStyle = `rgba(8, 8, 24, ${alpha})`;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(16, 20, 48, 0.92)';
  ctx.strokeStyle = 'rgba(255, 201, 60, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();
}

export function drawTitle(ctx, world) {
  overlay(ctx, 0.45);
  ctx.textAlign = 'center';
  ctx.save();
  ctx.shadowColor = COLORS.gold;
  ctx.shadowBlur = 30;
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 74px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('EMBERFALL', VIEW_WIDTH / 2, 218);
  ctx.restore();
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('— A LANTERN KEEPER’S ARCADE —', VIEW_WIDTH / 2, 256);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '17px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Catch the falling embers in your lantern. Dodge the cinders.', VIEW_WIDTH / 2, 306);
  ctx.fillText('Sunshards are worth 50. Frost slows the sky. Hearts relight a lantern.', VIEW_WIDTH / 2, 332);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('← → or A / D to move  •  mouse steers too  •  P pauses  •  M mutes', VIEW_WIDTH / 2, 384);
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO PLAY', VIEW_WIDTH / 2, 448);
  if (world.best > 0) {
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = '16px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`BEST SCORE  ${padScore(world.best)}`, VIEW_WIDTH / 2, 486);
  }
}

export function drawPaused(ctx) {
  overlay(ctx, 0.55);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 44px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('PAUSED', VIEW_WIDTH / 2, 300);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Press P or click to keep playing', VIEW_WIDTH / 2, 340);
}

export function drawWaveClear(ctx, world) {
  ctx.textAlign = 'center';
  ctx.save();
  ctx.shadowColor = COLORS.gold;
  ctx.shadowBlur = 24;
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 46px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`WAVE ${world.wave} CLEAR!`, VIEW_WIDTH / 2, 250);
  ctx.restore();
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`BONUS +${100 * world.wave}   •   WAVE ${world.wave + 1} INCOMING`, VIEW_WIDTH / 2, 292);
}

export function drawGameOver(ctx, world) {
  overlay(ctx, 0.62);
  panel(ctx, 230, 128, 500, 384);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.danger;
  ctx.font = 'bold 52px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('GAME OVER', VIEW_WIDTH / 2, 198);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(world.deathCause || 'The last lantern went dark.', VIEW_WIDTH / 2, 232);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW_WIDTH / 2, 282);
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 54px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(padScore(world.score), VIEW_WIDTH / 2, 340);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`WAVE ${world.wave}   •   BEST ${padScore(world.best)}`, VIEW_WIDTH / 2, 378);
  if (world.score >= world.best && world.score > 0) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('★ NEW BEST SCORE ★', VIEW_WIDTH / 2, 410);
  }
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', VIEW_WIDTH / 2, 468);
}

export function render(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawBackground(ctx, world);
  for (const item of world.items) drawItem(ctx, item);
  if (world.state !== 'title') drawKeeper(ctx, world);
  drawParticles(ctx, world);
  drawPopups(ctx, world);
  if (world.state !== 'title') drawHud(ctx, world);
  if (world.state === 'title') drawTitle(ctx, world);
  if (world.state === 'paused') drawPaused(ctx);
  if (world.state === 'waveclear') drawWaveClear(ctx, world);
  if (world.state === 'gameover') drawGameOver(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = world.flashColor;
    ctx.globalAlpha = world.flash * 0.35;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
