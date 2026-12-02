export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 668;
export const BASKET_Y = 636;
export const BASKET_WIDTH = 136;
export const BASKET_HEIGHT = 26;
export const BASKET_SPEED = 620;
export const DASH_COOLDOWN = 1.2;
export const DASH_TIME = 0.22;
export const DASH_WIDTH_BONUS = 64;
export const MAX_LIVES = 3;
export const COMBO_MAX = 5;
export const SCORE_STAR = 10;
export const SCORE_GOLD = 50;
export const SCORE_ROCK_SMASH = 25;
export const WAVE_CLEAR_BONUS = 100;
export const FALL_MIN = 140;
export const FALL_MAX = 260;
export const INVULN_TIME = 1.6;
export const SPAWN_START = 0.95;
export const SPAWN_MIN = 0.34;
export const SPAWN_STEP = 0.055;
export const ITEM_RADIUS = 20;
export const ROCK_RADIUS = 24;
export const GOLD_RADIUS = 18;

export function waveTarget(wave) {
  return 8 + 2 * wave;
}

export function waveFallSpeed(wave) {
  return 1 + (wave - 1) * 0.09;
}

export function waveDanger(wave) {
  return Math.min(0.42, 0.24 + (wave - 1) * 0.03);
}

export const COLOR = {
  skyTop: '#0b1030',
  skyMid: '#1b2a5e',
  skyLow: '#3a2a63',
  ground: '#1d3a24',
  groundTop: '#2c5a34',
  moon: '#f5eeda',
  moonGlow: 'rgba(245, 238, 218, 0.25)',
  star: '#ffe066',
  starFace: '#7a4d00',
  gold: '#ffd23e',
  goldGlow: 'rgba(255, 210, 62, 0.45)',
  rot: '#8a6d3b',
  rotDark: '#5d4423',
  rock: '#9a8f85',
  rockDark: '#6e625a',
  basket: '#c98f4e',
  basketDark: '#8a5a28',
  basketRim: '#e8b878',
  drone: '#dfe8f2',
  droneDark: '#7d8ea3',
  hat: '#e9c46a',
  hatBand: '#b5651d',
  hud: '#ffffff',
  hudDim: 'rgba(255, 255, 255, 0.65)',
  heart: '#ff5d73',
  heartEmpty: 'rgba(255, 255, 255, 0.25)',
  danger: '#ff6b4a',
  safe: '#7dffa8',
  banner: '#ffe066',
  panel: 'rgba(8, 12, 32, 0.82)',
  panelEdge: 'rgba(255, 224, 102, 0.55)',
  dashFull: '#7dffa8',
  dashEmpty: 'rgba(255, 255, 255, 0.25)',
  text: '#ffffff',
  subtext: '#c9d4ff'
};
