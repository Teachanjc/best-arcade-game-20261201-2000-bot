import {
  BASKET_WIDTH, BASKET_Y, COMBO_MAX, DASH_COOLDOWN, DASH_TIME, DASH_WIDTH_BONUS,
  FALL_MAX, FALL_MIN, GOLD_RADIUS, GROUND_Y, INVULN_TIME, ITEM_RADIUS, MAX_LIVES,
  ROCK_RADIUS, SCORE_GOLD, SCORE_ROCK_SMASH, SCORE_STAR, SPAWN_MIN, SPAWN_START,
  SPAWN_STEP, VIEW_WIDTH, WAVE_CLEAR_BONUS, waveDanger, waveFallSpeed, waveTarget
} from './config.js';
import { chance, range } from './random.js';

export function createWorld(rng) {
  const world = {
    score: 0,
    combo: 0,
    bestCombo: 0,
    lives: MAX_LIVES,
    wave: 1,
    caughtInWave: 0,
    items: [],
    particles: [],
    floats: [],
    basketX: VIEW_WIDTH / 2,
    dashTimer: 0,
    dashCooldown: 0,
    invuln: 0,
    shake: 0,
    spawnTimer: 0.6,
    bannerText: '',
    bannerTimer: 0,
    bannerSub: '',
    over: false,
    running: false,
    time: 0
  };

  function spawnParticle(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2;
      const v = range(rng, speed * 0.3, speed);
      world.particles.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 40,
        life: range(rng, 0.35, 0.7),
        maxLife: 0.7,
        size: range(rng, 3, 7),
        color
      });
    }
  }

  function addFloat(x, y, text, color) {
    world.floats.push({ x, y, text, color, life: 1 });
  }

  function pickKind() {
    const danger = waveDanger(world.wave);
    const roll = rng();
    if (roll < 0.08) return 'gold';
    if (roll < 0.08 + danger * 0.45) return 'rot';
    if (roll < 0.08 + danger) return 'rock';
    return 'star';
  }

  function spawnItem() {
    const kind = pickKind();
    const speed = range(rng, FALL_MIN, FALL_MAX) * waveFallSpeed(world.wave);
    const item = {
      kind,
      x: range(rng, 50, VIEW_WIDTH - 50),
      y: -30,
      vx: range(rng, -28, 28),
      vy: speed,
      spin: range(rng, -1.4, 1.4),
      angle: range(rng, 0, Math.PI * 2),
      radius: kind === 'gold' ? GOLD_RADIUS : kind === 'rock' ? ROCK_RADIUS : ITEM_RADIUS,
      wobble: range(rng, 0, Math.PI * 2),
      wobbleSpeed: range(rng, 1, 3)
    };
    world.items.push(item);
  }

  function basketHalfWidth() {
    return (BASKET_WIDTH + (world.dashTimer > 0 ? DASH_WIDTH_BONUS : 0)) / 2;
  }

  function hurt(audio) {
    if (world.invuln > 0 || world.over) return;
    world.lives -= 1;
    world.combo = 0;
    world.invuln = INVULN_TIME;
    world.shake = 0.45;
    spawnParticle(world.basketX, BASKET_Y, '#ff6b4a', 22, 260);
    addFloat(world.basketX, BASKET_Y - 60, 'OUCH!', '#ff6b4a');
    audio.playHurt();
    if (world.lives <= 0) {
      world.over = true;
      world.running = false;
      audio.stopMusic();
      audio.playGameOver();
    }
  }

  function catchItem(item, audio) {
    const before = world.combo;
    world.combo = Math.min(COMBO_MAX, world.combo + 1);
    if (world.combo > world.bestCombo) world.bestCombo = world.combo;
    let gain = 0;
    let color = '#ffe066';
    if (item.kind === 'star') {
      gain = SCORE_STAR * world.combo;
      spawnParticle(item.x, item.y, '#ffe066', 10, 160);
    } else if (item.kind === 'gold') {
      gain = SCORE_GOLD * world.combo;
      color = '#ffd23e';
      spawnParticle(item.x, item.y, '#ffd23e', 18, 220);
    }
    world.score += gain;
    addFloat(item.x, item.y - 24, '+' + gain, color);
    if (world.combo > before && world.combo > 1) audio.playComboUp(world.combo);
    else audio.playCatch(world.combo);
    world.caughtInWave += 1;
    if (world.caughtInWave >= waveTarget(world.wave)) {
      world.score += WAVE_CLEAR_BONUS;
      world.wave += 1;
      world.caughtInWave = 0;
      world.bannerText = 'WAVE ' + world.wave;
      world.bannerSub = 'WAVE CLEAR  +' + WAVE_CLEAR_BONUS;
      world.bannerTimer = 1.8;
      audio.playWaveClear();
    }
  }

  function smashRock(item, audio) {
    world.score += SCORE_ROCK_SMASH;
    spawnParticle(item.x, item.y, '#9a8f85', 20, 240);
    addFloat(item.x, item.y - 24, '+' + SCORE_ROCK_SMASH + ' SMASH!', '#7dffa8');
    audio.playSmash();
  }

  world.reset = function reset() {
    world.score = 0;
    world.combo = 0;
    world.bestCombo = 0;
    world.lives = MAX_LIVES;
    world.wave = 1;
    world.caughtInWave = 0;
    world.items = [];
    world.particles = [];
    world.floats = [];
    world.basketX = VIEW_WIDTH / 2;
    world.dashTimer = 0;
    world.dashCooldown = 0;
    world.invuln = 0;
    world.shake = 0;
    world.spawnTimer = 0.6;
    world.bannerText = '';
    world.bannerTimer = 0;
    world.bannerSub = '';
    world.over = false;
    world.running = true;
    world.time = 0;
  };

  world.update = function update(dt, input, audio) {
    if (world.bannerTimer > 0) world.bannerTimer -= dt;
    if (world.invuln > 0) world.invuln -= dt;
    if (world.shake > 0) world.shake -= dt;
    if (world.dashCooldown > 0) world.dashCooldown -= dt;
    if (world.dashTimer > 0) world.dashTimer -= dt;

    const left = input.isHeld('ArrowLeft') || input.isHeld('KeyA');
    const right = input.isHeld('ArrowRight') || input.isHeld('KeyD');
    const speed = 620;
    if (left) world.basketX -= speed * dt;
    if (right) world.basketX += speed * dt;
    const px = input.pointerX();
    if (px !== null && !left && !right) {
      const diff = px - world.basketX;
      const step = Math.max(-speed * dt, Math.min(speed * dt, diff));
      world.basketX += step;
    }
    world.basketX = Math.max(BASKET_WIDTH / 2, Math.min(VIEW_WIDTH - BASKET_WIDTH / 2, world.basketX));

    const wantDash = input.wasPressed('Space') || input.wasClicked();
    if (wantDash && world.dashCooldown <= 0 && world.running) {
      world.dashTimer = DASH_TIME;
      world.dashCooldown = DASH_COOLDOWN;
      audio.playDash();
    }

    if (world.running) {
      world.spawnTimer -= dt;
      const interval = Math.max(SPAWN_MIN, SPAWN_START - (world.wave - 1) * SPAWN_STEP);
      if (world.spawnTimer <= 0) {
        spawnItem();
        if (world.wave >= 3 && chance(rng, 0.3)) spawnItem();
        world.spawnTimer = interval * range(rng, 0.75, 1.25);
      }
    }

    const half = basketHalfWidth();
    for (let i = world.items.length - 1; i >= 0; i--) {
      const item = world.items[i];
      item.wobble += item.wobbleSpeed * dt;
      item.angle += item.spin * dt;
      item.y += item.vy * dt;
      item.x += item.vx * dt + Math.sin(item.wobble) * 22 * dt;
      if (item.x < 20) { item.x = 20; item.vx = Math.abs(item.vx); }
      if (item.x > VIEW_WIDTH - 20) { item.x = VIEW_WIDTH - 20; item.vx = -Math.abs(item.vx); }

      const inBasketBand = item.y + item.radius >= BASKET_Y - 8 && item.y - item.radius <= BASKET_Y + 26;
      const inBasketX = Math.abs(item.x - world.basketX) <= half + item.radius * 0.6;
      if (inBasketBand && inBasketX && world.running) {
        if (item.kind === 'rock') {
          if (world.dashTimer > 0) {
            smashRock(item, audio);
            world.items.splice(i, 1);
          } else {
            hurt(audio);
            world.items.splice(i, 1);
          }
        } else if (item.kind === 'rot') {
          hurt(audio);
          spawnParticle(item.x, item.y, '#8a6d3b', 14, 180);
          world.items.splice(i, 1);
        } else {
          catchItem(item, audio);
          world.items.splice(i, 1);
        }
        continue;
      }
      if (item.y - item.radius > GROUND_Y + 30) {
        if ((item.kind === 'star' || item.kind === 'gold') && world.running) {
          world.combo = 0;
          addFloat(item.x, GROUND_Y - 30, 'MISS', 'rgba(255,255,255,0.7)');
        }
        if (item.kind === 'rock') spawnParticle(item.x, GROUND_Y, '#6e625a', 8, 120);
        world.items.splice(i, 1);
      }
    }

    for (let i = world.particles.length - 1; i >= 0; i--) {
      const p = world.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      if (p.life <= 0) world.particles.splice(i, 1);
    }
    for (let i = world.floats.length - 1; i >= 0; i--) {
      const f = world.floats[i];
      f.life -= dt * 0.9;
      f.y -= 46 * dt;
      if (f.life <= 0) world.floats.splice(i, 1);
    }
  };

  world.stagePlay = function stagePlay(score, combo, wave, count) {
    world.reset();
    world.score = score;
    world.combo = combo;
    world.wave = wave;
    world.caughtInWave = count;
    world.basketX = 640;
    world.items = [];
    const kinds = ['star', 'star', 'gold', 'star', 'rock', 'star', 'rot', 'star', 'star', 'gold', 'rock', 'star'];
    const xs = [180, 320, 470, 560, 700, 820, 940, 1060, 1140, 240, 880, 620];
    const ys = [120, 210, 90, 300, 170, 250, 130, 330, 200, 380, 420, 470];
    for (let i = 0; i < kinds.length; i++) {
      const kind = kinds[i];
      world.items.push({
        kind,
        x: xs[i],
        y: ys[i],
        vx: 0,
        vy: 0,
        spin: 0,
        angle: i * 0.7,
        radius: kind === 'gold' ? GOLD_RADIUS : kind === 'rock' ? ROCK_RADIUS : ITEM_RADIUS,
        wobble: i,
        wobbleSpeed: 0
      });
    }
    world.running = true;
  };

  world.stageGameOver = function stageGameOver(score, wave) {
    world.reset();
    world.score = score;
    world.wave = wave;
    world.lives = 0;
    world.over = true;
    world.running = false;
    world.items = [];
  };

  return world;
}
