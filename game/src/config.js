// LUMEN MOTH — tuning numbers and colours in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 648 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const MOTH = {
  radius: 15,
  accel: 2600,
  maxSpeed: 430,
  drag: 0.86,
  invulnerable: 1.6,
  pulseRadius: 175,
  pulseCooldown: 3.5,
};

export const LIVES_START = 3;
export const LIVES_MAX = 4;

/** One wave lasts this long; the clear bonus is paid when it ends. */
export const WAVE = { seconds: 26, max: 12 };

export const ORB = {
  pollen: { value: 10, radius: 9 },
  brightdew: { value: 25, radius: 12 },
  firefly: { value: 150, radius: 11 },
};

/** Chain: each orb caught within CHAIN_WINDOW seconds of the last one raises the
 *  chain; the multiplier is 1 + min(chain, 28) / 4, so x1 up to x8. */
export const CHAIN_WINDOW = 3.5;

export const BAT = {
  radius: 17,
  baseSpeed: 150,
  speedPerWave: 16,
  maxSpeed: 330,
  spawnInterval: 2.6,
  intervalScale: 0.88,
  minInterval: 0.9,
};

export const WEB = { radius: 62, slow: 0.45 };

export const PICKUP = {
  shieldSeconds: 0,
  heartWaveMin: 3,
};

export const PALETTE = {
  skyTop: '#0b1026',
  skyMid: '#1a1440',
  skyLow: '#2c1a4d',
  moon: '#f5eeda',
  moonGlow: '#e8d9a0',
  ground: '#120d24',
  grass: '#1e3a2a',
  grassTip: '#3f7a4e',
  flower: '#7a5cff',
  flowerPink: '#ff7ad9',
  mothBody: '#ffe9a8',
  mothWing: '#ffd94d',
  mothWingEdge: '#ff9d00',
  mothGlow: '#ffe066',
  orb: '#aef7c8',
  orbCore: '#eafff0',
  brightdew: '#7dd7ff',
  firefly: '#ffd94d',
  bat: '#241a33',
  batWing: '#17102a',
  batEye: '#ff4d6d',
  web: '#c9d4ff',
  shield: '#8ef1ff',
  heart: '#ff5d8f',
  panel: 'rgba(10, 8, 28, 0.72)',
  text: '#f4f1ff',
  muted: '#a9a3d1',
  gold: '#ffd94d',
  danger: '#ff5d6c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'lumen-moth.best';
