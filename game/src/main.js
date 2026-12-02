import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { makeRandom } from './random.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const seed = parseInt(params.get('seed') || '20261202', 10) || 20261202;
const scene = params.get('scene') || '';
const rng = makeRandom(seed);
const world = createWorld(rng);
const input = createInput(canvas);
const audio = createAudio();
const renderer = createRenderer(canvas, seed);
const BEST_KEY = 'starfall-harvest-best';

let state = 'title';
let paused = false;
let frozen = false;
let highScore = 0;
try {
  highScore = parseInt(window.localStorage.getItem(BEST_KEY) || '0', 10) || 0;
} catch (err) {
  highScore = 0;
}

function saveBest() {
  if (world.score > highScore) {
    highScore = world.score;
    try {
      window.localStorage.setItem(BEST_KEY, String(highScore));
    } catch (err) {
      highScore = world.score;
    }
  }
}

function startGame() {
  audio.unlock();
  audio.startMusic();
  world.reset();
  state = 'play';
  paused = false;
}

function backToTitle() {
  state = 'title';
  paused = false;
  world.reset();
  world.running = false;
  world.over = false;
}

function applyScene() {
  if (scene === 'title') {
    frozen = true;
    world.time = 0.2;
    state = 'title';
  } else if (scene === 'play') {
    frozen = true;
    world.stagePlay(120, 3, 1, 4);
    state = 'play';
  } else if (scene === 'wave') {
    frozen = true;
    world.stagePlay(1240, 5, 4, 6);
    world.bannerText = 'WAVE 4';
    world.bannerSub = 'DANGER RISING — DASH TO SMASH ROCKS';
    world.bannerTimer = 9999;
    state = 'play';
  } else if (scene === 'gameover') {
    frozen = true;
    world.stageGameOver(1870, 5);
    world.bestCombo = 5;
    highScore = 1870;
    state = 'gameover';
  }
}

applyScene();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, Math.max(0, (now - last) / 1000));
  last = now;
  if (!frozen) {
    world.time += dt;
    if (input.wasPressed('KeyM')) audio.toggleMute();
    if (state === 'title') {
      if (input.wasPressed('Enter') || input.wasClicked()) startGame();
    } else if (state === 'play') {
      if (input.wasPressed('KeyP')) paused = !paused;
      if (!paused) {
        world.update(dt, input, audio);
        if (world.over) {
          state = 'gameover';
          saveBest();
        }
      }
    } else if (state === 'gameover') {
      if (input.wasPressed('KeyR') || input.wasClicked()) startGame();
    }
    if (input.wasPressed('Escape') && state === 'gameover') backToTitle();
  }
  renderer.draw(world, state, paused, highScore);
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__game = {
  get state() {
    return state;
  },
  get paused() {
    return paused;
  },
  world,
  start: startGame,
  debug: {
    spawn(kind, x, y) {
      world.items.push({
        kind, x, y: y === undefined ? -30 : y,
        vx: 0, vy: 200, spin: 0, angle: 0,
        radius: 20, wobble: 0, wobbleSpeed: 0
      });
    },
    setLives(n) {
      world.lives = n;
    },
    setScore(n) {
      world.score = n;
    },
    state() {
      return {
        state, paused,
        score: world.score,
        combo: world.combo,
        lives: world.lives,
        wave: world.wave,
        caughtInWave: world.caughtInWave,
        items: world.items.length,
        over: world.over,
        highScore
      };
    }
  }
};
