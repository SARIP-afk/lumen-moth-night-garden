// Screenshot staging: ?shot=start|play|chaos|end (with &seed=N) paints one
// fixed scene instead of running the loop, so the screenshots are real renders
// of the game's own code, deterministic for a seed. Each scene is staged to
// show what the bounty asks for: the score at the top, lives in a corner, a
// wave number, and a game over with the final score.

import { FIELD } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

export function stageShot(name, world) {
  const s = world.state;
  world.reset();
  if (name === 'start') {
    s.score = 0;
    s.lives = 3;
    s.wave = 1;
    s.waveTime = 26;
    s.chain = 0;
    s.moth.x = FIELD.width / 2;
    s.moth.y = FIELD.height * 0.81;
    s.orbs = [];
    const spots = [
      [300, 300], [430, 210], [560, 330], [720, 200], [860, 300], [990, 220], [380, 430], [900, 440],
    ];
    for (const [x, y] of spots) world.spawnOrb('pollen', x, y);
    world.spawnOrb('brightdew', 640, 150);
    world.spawnOrb('brightdew', 240, 180);
    world.burst(640, 380, '#aef7c8', 10, 90);
    return { screen: SCREEN_TITLE, best: 1240 };
  }
  if (name === 'play') {
    s.score = 1240;
    s.lives = 3;
    s.wave = 2;
    s.waveTime = 17;
    s.chain = 9;
    s.chainTime = 2.6;
    s.moth.x = 640;
    s.moth.y = 380;
    s.moth.vx = 120;
    s.moth.shield = false;
    s.orbs = [];
    const spots = [
      [420, 250, 'pollen'], [500, 180, 'pollen'], [700, 240, 'brightdew'], [820, 330, 'pollen'],
      [560, 470, 'pollen'], [940, 200, 'pollen'], [300, 380, 'brightdew'], [1060, 420, 'pollen'],
      [760, 520, 'pollen'], [240, 260, 'pollen'],
    ];
    for (const [x, y, kind] of spots) world.spawnOrb(kind, x, y);
    world.spawnOrb('firefly', 980, 300);
    s.bats = [];
    world.spawnBat(180, 200, 210);
    world.spawnBat(1100, 320, -230);
    world.spawnBat(980, 130, -190);
    world.spawnBat(60, 460, 240);
    world.addWeb(950, 480);
    world.addPickup('shield', 520, 300);
    world.burst(700, 240, '#7dd7ff', 12, 140);
    world.addText(700, 210, '+50', '#7dd7ff');
    return { screen: SCREEN_PLAY, best: 1240 };
  }
  if (name === 'chaos') {
    s.score = 4860;
    s.lives = 2;
    s.wave = 5;
    s.waveTime = 9;
    s.chain = 21;
    s.chainTime = 3.1;
    s.moth.x = 600;
    s.moth.y = 340;
    s.moth.vx = -160;
    s.moth.shield = true;
    s.moth.pulseCd = 0;
    s.orbs = [];
    const spots = [
      [380, 200, 'pollen'], [470, 300, 'brightdew'], [700, 180, 'pollen'], [830, 260, 'pollen'],
      [920, 380, 'brightdew'], [520, 480, 'pollen'], [760, 470, 'pollen'], [1040, 240, 'pollen'],
      [300, 420, 'pollen'], [660, 560, 'brightdew'], [880, 540, 'pollen'], [240, 180, 'pollen'],
    ];
    for (const [x, y, kind] of spots) world.spawnOrb(kind, x, y);
    world.spawnOrb('firefly', 1080, 360);
    s.bats = [];
    world.spawnBat(150, 160, 300);
    world.spawnBat(1150, 220, -320);
    world.spawnBat(1020, 120, -280);
    world.spawnBat(90, 380, 300);
    world.spawnBat(700, 120, 260);
    world.spawnBat(1180, 480, -300);
    world.spawnBat(420, 120, 290);
    world.addWeb(300, 500);
    world.addWeb(1000, 500);
    world.addPickup('heart', 860, 200);
    world.burst(470, 300, '#aef7c8', 16, 160);
    world.burst(920, 380, '#7dd7ff', 12, 140);
    world.addText(470, 268, '+100', '#aef7c8');
    world.addText(920, 348, '+150', '#7dd7ff');
    return { screen: SCREEN_PLAY, best: 4860 };
  }
  // end: the game-over screen with the final score.
  s.score = 5320;
  s.lives = 0;
  s.wave = 6;
  s.waveTime = 0;
  s.chain = 0;
  s.moth.x = FIELD.width / 2;
  s.moth.y = FIELD.groundY - 40;
  s.moth.vx = 0;
  s.moth.vy = 0;
  s.orbs = [];
  world.spawnOrb('pollen', 300, 240);
  world.spawnOrb('brightdew', 980, 200);
  world.spawnOrb('pollen', 700, 160);
  s.bats = [];
  world.spawnBat(200, 180, 190);
  world.spawnBat(1100, 260, -200);
  world.addWeb(900, 500);
  return { screen: SCREEN_OVER, best: 5320 };
}
