import {
  BASKET_HEIGHT, BASKET_WIDTH, BASKET_Y, COLOR, DASH_COOLDOWN, GROUND_Y,
  MAX_LIVES, VIEW_HEIGHT, VIEW_WIDTH, waveTarget
} from './config.js';
import { makeRandom, range } from './random.js';

function starPath(ctx, x, y, r, points, innerRatio, rotation) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * innerRatio;
    const a = rotation + (i * Math.PI) / points - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawSmile(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x - r * 0.32, y - r * 0.08, r * 0.09, 0, Math.PI * 2);
  ctx.arc(x + r * 0.32, y - r * 0.08, r * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, r * 0.09);
  ctx.beginPath();
  ctx.arc(x, y + r * 0.05, r * 0.34, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 5);
  ctx.closePath();
  ctx.fillStyle = filled ? COLOR.heart : COLOR.heartEmpty;
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas, seed) {
  const ctx = canvas.getContext('2d');
  const rng = makeRandom(seed);
  const skyStars = [];
  for (let i = 0; i < 110; i++) {
    skyStars.push({
      x: rng() * VIEW_WIDTH,
      y: rng() * 420,
      r: range(rng, 0.8, 2.4),
      tw: range(rng, 0.5, 2.5),
      ph: rng() * Math.PI * 2
    });
  }
  const clouds = [];
  for (let i = 0; i < 7; i++) {
    clouds.push({
      x: rng() * VIEW_WIDTH,
      y: range(rng, 60, 300),
      s: range(rng, 0.7, 1.5),
      v: range(rng, 6, 16)
    });
  }
  const fireflies = [];
  for (let i = 0; i < 26; i++) {
    fireflies.push({
      x: rng() * VIEW_WIDTH,
      y: range(rng, 480, 660),
      r: range(rng, 1.5, 3),
      ph: rng() * Math.PI * 2,
      sp: range(rng, 0.4, 1.2)
    });
  }
  const hills = [];
  for (let i = 0; i <= 12; i++) {
    hills.push({ x: i * 110, y: GROUND_Y + Math.sin(i * 1.7) * 14 });
  }

  function drawBackground(time) {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    g.addColorStop(0, COLOR.skyTop);
    g.addColorStop(0.55, COLOR.skyMid);
    g.addColorStop(1, COLOR.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = COLOR.moonGlow;
    ctx.beginPath();
    ctx.arc(1090, 96, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = COLOR.moon;
    ctx.beginPath();
    ctx.arc(1090, 96, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(180, 170, 140, 0.5)';
    ctx.beginPath();
    ctx.arc(1072, 82, 9, 0, Math.PI * 2);
    ctx.arc(1106, 108, 12, 0, Math.PI * 2);
    ctx.arc(1098, 74, 6, 0, Math.PI * 2);
    ctx.fill();

    for (const s of skyStars) {
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * s.tw + s.ph));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = 'rgba(200, 210, 255, 0.10)';
    for (const c of clouds) {
      const cx = ((c.x + time * c.v) % (VIEW_WIDTH + 240)) - 120;
      ctx.beginPath();
      ctx.ellipse(cx, c.y, 70 * c.s, 20 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 44 * c.s, c.y + 8, 48 * c.s, 15 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 48 * c.s, c.y + 9, 42 * c.s, 13 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = COLOR.ground;
    ctx.beginPath();
    ctx.moveTo(0, VIEW_HEIGHT);
    ctx.lineTo(0, GROUND_Y + 20);
    for (const h of hills) ctx.lineTo(h.x, h.y);
    ctx.lineTo(VIEW_WIDTH, GROUND_Y + 20);
    ctx.lineTo(VIEW_WIDTH, VIEW_HEIGHT);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLOR.groundTop;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + 18);
    for (const h of hills) ctx.lineTo(h.x, h.y + 6);
    ctx.lineTo(VIEW_WIDTH, GROUND_Y + 18);
    ctx.lineTo(VIEW_WIDTH, GROUND_Y + 30);
    ctx.lineTo(0, GROUND_Y + 30);
    ctx.closePath();
    ctx.fill();

    for (const f of fireflies) {
      const a = 0.25 + 0.75 * Math.abs(Math.sin(time * f.sp + f.ph));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#b8ff9e';
      ctx.beginPath();
      ctx.arc(f.x + Math.sin(time * 0.7 + f.ph) * 12, f.y + Math.cos(time * 0.5 + f.ph) * 8, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawStarFruit(item) {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(item.angle * 0.4);
    ctx.shadowColor = 'rgba(255, 224, 102, 0.7)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = COLOR.star;
    starPath(ctx, 0, 0, item.radius, 5, 0.48, 0);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(122, 77, 0, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawSmile(ctx, 0, 0, item.radius, COLOR.starFace);
    ctx.restore();
  }

  function drawGoldComet(item) {
    ctx.save();
    ctx.translate(item.x, item.y);
    const grad = ctx.createLinearGradient(0, -item.radius * 3, 0, 0);
    grad.addColorStop(0, 'rgba(255, 210, 62, 0)');
    grad.addColorStop(1, COLOR.goldGlow);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-8, -item.radius * 3);
    ctx.lineTo(8, -item.radius * 3);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.rotate(item.angle * 0.3);
    ctx.shadowColor = COLOR.goldGlow;
    ctx.shadowBlur = 18;
    ctx.fillStyle = COLOR.gold;
    starPath(ctx, 0, 0, item.radius, 5, 0.48, 0);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(122, 77, 0, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawSmile(ctx, 0, 0, item.radius, '#7a4d00');
    ctx.restore();
  }

  function drawRotFruit(item) {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(item.angle * 0.25);
    ctx.fillStyle = COLOR.rot;
    starPath(ctx, 0, 0, item.radius, 5, 0.55, 0);
    ctx.fill();
    ctx.strokeStyle = COLOR.rotDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = COLOR.rotDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-7, -4);
    ctx.lineTo(-2, 1);
    ctx.moveTo(-2, -4);
    ctx.lineTo(-7, 1);
    ctx.moveTo(3, -4);
    ctx.lineTo(8, 1);
    ctx.moveTo(8, -4);
    ctx.lineTo(3, 1);
    ctx.beginPath();
    ctx.arc(0, 8, 5, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#4a7c59';
    ctx.beginPath();
    ctx.arc(-item.radius * 0.7, -item.radius * 0.7, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRock(item) {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(item.angle);
    ctx.fillStyle = COLOR.rock;
    ctx.beginPath();
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = item.radius * (0.78 + 0.22 * Math.sin(i * 2.7 + 1.3));
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = COLOR.rockDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = COLOR.rockDark;
    ctx.beginPath();
    ctx.arc(-6, -4, 4, 0, Math.PI * 2);
    ctx.arc(7, 6, 3, 0, Math.PI * 2);
    ctx.arc(2, -9, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLOR.danger;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.lineTo(8, -14);
    ctx.moveTo(0, -20);
    ctx.lineTo(0, -8);
    ctx.stroke();
    ctx.restore();
  }

  function drawItem(item) {
    if (item.kind === 'star') drawStarFruit(item);
    else if (item.kind === 'gold') drawGoldComet(item);
    else if (item.kind === 'rot') drawRotFruit(item);
    else drawRock(item);
  }

  function drawPipAndBasket(world, time) {
    const x = world.basketX;
    const bob = Math.sin(time * 3) * 3;
    const dashing = world.dashTimer > 0;
    const half = (BASKET_WIDTH + (dashing ? 64 : 0)) / 2;
    const blink = world.invuln > 0 && Math.floor(time * 12) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.45;
    if (world.shake > 0) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);

    const droneY = BASKET_Y - 52 + bob;
    ctx.strokeStyle = '#8a94a6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 26, droneY);
    ctx.lineTo(x - half + 8, BASKET_Y - 6);
    ctx.moveTo(x + 26, droneY);
    ctx.lineTo(x + half - 8, BASKET_Y - 6);
    ctx.stroke();

    ctx.fillStyle = COLOR.drone;
    ctx.beginPath();
    ctx.ellipse(x, droneY, 30, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLOR.droneDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#2b3a55';
    ctx.beginPath();
    ctx.arc(x, droneY - 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9fd8ff';
    ctx.beginPath();
    ctx.arc(x - 2, droneY - 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    const rotor = Math.sin(time * 40) * 0.5 + 0.5;
    ctx.strokeStyle = 'rgba(223, 232, 242, ' + (0.4 + rotor * 0.5) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 34, droneY - 20);
    ctx.lineTo(x + 34, droneY - 20);
    ctx.stroke();
    ctx.fillStyle = COLOR.hat;
    ctx.beginPath();
    ctx.ellipse(x, droneY - 16, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, droneY - 20, 20, 9, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = COLOR.hatBand;
    ctx.fillRect(x - 20, droneY - 19, 40, 4);

    if (dashing) {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#7dffa8';
      ctx.beginPath();
      ctx.ellipse(x, BASKET_Y + 4, half + 10, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = blink ? 0.45 : 1;
    }

    ctx.fillStyle = COLOR.basket;
    ctx.beginPath();
    ctx.moveTo(x - half, BASKET_Y - 4);
    ctx.lineTo(x + half, BASKET_Y - 4);
    ctx.lineTo(x + half - 12, BASKET_Y + BASKET_HEIGHT);
    ctx.lineTo(x - half + 12, BASKET_Y + BASKET_HEIGHT);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = COLOR.basketDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(138, 90, 40, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - half + 10, BASKET_Y + 6);
    ctx.lineTo(x + half - 10, BASKET_Y + 6);
    ctx.moveTo(x - half + 14, BASKET_Y + 15);
    ctx.lineTo(x + half - 14, BASKET_Y + 15);
    ctx.stroke();
    ctx.fillStyle = COLOR.basketRim;
    ctx.fillRect(x - half, BASKET_Y - 8, half * 2, 6);
    ctx.restore();
  }

  function drawParticles(world) {
    for (const p of world.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawFloats(world) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px Trebuchet MS, sans-serif';
    for (const f of world.floats) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawHud(world) {
    ctx.textAlign = 'center';
    ctx.fillStyle = COLOR.hud;
    ctx.font = 'bold 44px Trebuchet MS, sans-serif';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 8;
    ctx.fillText(String(world.score).padStart(6, '0'), VIEW_WIDTH / 2, 56);
    ctx.shadowBlur = 0;
    ctx.font = 'bold 22px Trebuchet MS, sans-serif';
    ctx.fillStyle = world.combo >= 3 ? COLOR.gold : COLOR.hudDim;
    if (world.combo > 1) ctx.fillText('COMBO x' + world.combo, VIEW_WIDTH / 2, 88);

    ctx.textAlign = 'left';
    ctx.fillStyle = COLOR.hud;
    ctx.font = 'bold 30px Trebuchet MS, sans-serif';
    ctx.fillText('WAVE ' + world.wave, 28, 52);
    ctx.font = '18px Trebuchet MS, sans-serif';
    ctx.fillStyle = COLOR.hudDim;
    ctx.fillText('catch ' + world.caughtInWave + ' / ' + waveTarget(world.wave), 28, 80);

    for (let i = 0; i < MAX_LIVES; i++) {
      drawHeart(ctx, VIEW_WIDTH - 40 - i * 40, 44, 30, i < world.lives);
    }

    const barW = 180;
    const barX = (VIEW_WIDTH - barW) / 2;
    const barY = VIEW_HEIGHT - 26;
    const frac = 1 - Math.max(0, world.dashCooldown) / DASH_COOLDOWN;
    ctx.fillStyle = COLOR.dashEmpty;
    ctx.fillRect(barX, barY, barW, 8);
    ctx.fillStyle = frac >= 1 ? COLOR.dashFull : COLOR.hudDim;
    ctx.fillRect(barX, barY, barW * frac, 8);
    ctx.font = '14px Trebuchet MS, sans-serif';
    ctx.fillStyle = COLOR.hudDim;
    ctx.textAlign = 'center';
    ctx.fillText(frac >= 1 ? 'DASH READY  [SPACE]' : 'DASH...', VIEW_WIDTH / 2, barY - 6);
  }

  function drawBanner(world) {
    if (world.bannerTimer <= 0) return;
    const a = Math.min(1, world.bannerTimer);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.fillStyle = COLOR.banner;
    ctx.font = 'bold 56px Trebuchet MS, sans-serif';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 12;
    ctx.fillText(world.bannerText, VIEW_WIDTH / 2, 300);
    ctx.font = 'bold 26px Trebuchet MS, sans-serif';
    ctx.fillStyle = COLOR.text;
    ctx.fillText(world.bannerSub, VIEW_WIDTH / 2, 340);
    ctx.restore();
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = COLOR.panel;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = COLOR.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawTitle(world, highScore) {
    ctx.fillStyle = 'rgba(8, 12, 32, 0.45)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    panel(290, 96, 700, 500);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLOR.banner;
    ctx.font = 'bold 64px Trebuchet MS, sans-serif';
    ctx.fillText('STARFALL', 640, 190);
    ctx.fillText('HARVEST', 640, 258);
    ctx.fillStyle = COLOR.subtext;
    ctx.font = '20px Trebuchet MS, sans-serif';
    ctx.fillText('Pip the sky-farmer drone catches falling starfruit.', 640, 302);
    ctx.fillText('Dodge rotten fruit and meteors. Dash through rocks to smash them!', 640, 332);
    ctx.fillStyle = COLOR.text;
    ctx.font = 'bold 20px Trebuchet MS, sans-serif';
    ctx.fillText('MOVE  ← →  or  A D  or MOUSE', 640, 392);
    ctx.fillText('DASH  SPACE  or  CLICK', 640, 424);
    ctx.fillText('PAUSE  P      MUTE  M', 640, 456);
    ctx.fillStyle = COLOR.gold;
    ctx.font = 'bold 22px Trebuchet MS, sans-serif';
    ctx.fillText('BEST  ' + String(highScore).padStart(6, '0'), 640, 506);
    const blink = Math.floor(world.time * 2) % 2 === 0;
    if (blink) {
      ctx.fillStyle = COLOR.text;
      ctx.font = 'bold 26px Trebuchet MS, sans-serif';
      ctx.fillText('PRESS ENTER OR CLICK TO START', 640, 556);
    }
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(8, 12, 32, 0.55)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLOR.text;
    ctx.font = 'bold 52px Trebuchet MS, sans-serif';
    ctx.fillText('PAUSED', VIEW_WIDTH / 2, 360);
    ctx.font = '22px Trebuchet MS, sans-serif';
    ctx.fillStyle = COLOR.subtext;
    ctx.fillText('Press P to keep playing', VIEW_WIDTH / 2, 400);
  }

  function drawGameOver(world, highScore) {
    ctx.fillStyle = 'rgba(8, 12, 32, 0.6)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    panel(340, 130, 600, 440);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLOR.danger;
    ctx.font = 'bold 58px Trebuchet MS, sans-serif';
    ctx.fillText('GAME OVER', 640, 220);
    ctx.fillStyle = COLOR.subtext;
    ctx.font = '20px Trebuchet MS, sans-serif';
    ctx.fillText('The harvest is over, but the sky keeps falling.', 640, 262);
    ctx.fillStyle = COLOR.text;
    ctx.font = 'bold 26px Trebuchet MS, sans-serif';
    ctx.fillText('FINAL SCORE', 640, 330);
    ctx.fillStyle = COLOR.banner;
    ctx.font = 'bold 64px Trebuchet MS, sans-serif';
    ctx.fillText(String(world.score).padStart(6, '0'), 640, 400);
    ctx.fillStyle = COLOR.text;
    ctx.font = 'bold 22px Trebuchet MS, sans-serif';
    ctx.fillText('WAVE REACHED  ' + world.wave + '    BEST COMBO  x' + world.bestCombo, 640, 448);
    ctx.fillStyle = COLOR.gold;
    ctx.fillText('BEST  ' + String(highScore).padStart(6, '0'), 640, 484);
    const blink = Math.floor(world.time * 2) % 2 === 0;
    if (blink) {
      ctx.fillStyle = COLOR.text;
      ctx.font = 'bold 24px Trebuchet MS, sans-serif';
      ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', 640, 536);
    }
  }

  return {
    draw(world, state, paused, highScore) {
      const t = world.time;
      ctx.save();
      if (world.shake > 0) {
        ctx.translate((Math.random() - 0.5) * world.shake * 18, (Math.random() - 0.5) * world.shake * 18);
      }
      drawBackground(t);
      for (const item of world.items) drawItem(item);
      drawPipAndBasket(world, t);
      drawParticles(world);
      drawFloats(world);
      if (state !== 'title') drawHud(world);
      drawBanner(world);
      ctx.restore();
      if (state === 'title') drawTitle(world, highScore);
      else if (paused) drawPaused();
      else if (state === 'gameover') drawGameOver(world, highScore);
    }
  };
}
