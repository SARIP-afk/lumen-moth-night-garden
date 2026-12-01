// The night garden's rules: a glowmoth gathers pollen, chains it into a
// multiplier, dodges bats and sticky webs, and survives one wave after another.
// Everything advances in fixed 1/60 s steps; the renderer only paints state.

import { BAT, CHAIN_WINDOW, FIELD, LIVES_MAX, LIVES_START, MOTH, ORB, PICKUP, WAVE, WEB } from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_COLLECT = 4;
export const EVENT_PULSE = 8;
export const EVENT_WAVECLEAR = 16;
export const EVENT_PICKUP = 32;
export const EVENT_SHIELDBREAK = 64;

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      score: 0,
      lives: LIVES_START,
      wave: 1,
      waveTime: WAVE.seconds,
      waveState: 'play',
      bannerTime: 0,
      bannerText: '',
      chain: 0,
      chainTime: 0,
      time: 0,
      shake: 0,
      flash: 0,
      moth: {
        x: FIELD.width / 2,
        y: FIELD.height * 0.55,
        vx: 0,
        vy: 0,
        invuln: 0,
        shield: false,
        pulseCd: 0,
        flap: 0,
      },
      orbs: [],
      bats: [],
      webs: [],
      pickups: [],
      particles: [],
      texts: [],
      orbTimer: 0.4,
      batTimer: 3,
      pickupTimer: 14,
      fireflyTimer: 18,
      webCount: 0,
    };
  }

  function multiplier() {
    return 1 + Math.min(state.chain, 28) / 4;
  }

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const a = random.range(0, Math.PI * 2);
      const v = random.range(speed * 0.3, speed);
      state.particles.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 30,
        life: random.range(0.35, 0.8),
        maxLife: 0.8,
        color,
        size: random.range(2, 5),
      });
    }
    if (state.particles.length > 220) state.particles.splice(0, state.particles.length - 220);
  }

  function addText(x, y, text, color) {
    state.texts.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
    if (state.texts.length > 24) state.texts.shift();
  }

  function spawnOrb(kind, x, y) {
    const def = ORB[kind] ?? ORB.pollen;
    state.orbs.push({
      kind,
      x: x ?? random.range(50, FIELD.width - 50),
      y: y ?? -20,
      vx: random.range(-14, 14),
      vy: kind === 'firefly' ? random.range(30, 60) : random.range(34, 66),
      sway: random.range(0, Math.PI * 2),
      swaySpeed: random.range(0.8, 1.6),
      value: def.value,
      radius: def.radius,
      life: kind === 'firefly' ? 6 : 14,
    });
  }

  function spawnBat(x, y, vx) {
    const fromLeft = x === undefined;
    const speed = Math.min(BAT.baseSpeed + BAT.speedPerWave * (state.wave - 1), BAT.maxSpeed);
    state.bats.push({
      x: fromLeft ? -30 : x,
      y: y ?? random.range(90, FIELD.groundY - 120),
      vx: vx ?? (fromLeft ? speed * random.range(0.9, 1.25) : -speed * random.range(0.9, 1.25)),
      baseVy: random.range(20, 60),
      phase: random.range(0, Math.PI * 2),
      flap: random.range(0, Math.PI * 2),
      radius: BAT.radius,
    });
  }

  function addWeb(x, y) {
    state.webs.push({ x, y, radius: WEB.radius, pulse: random.range(0, Math.PI * 2) });
  }

  function addPickup(kind, x, y) {
    state.pickups.push({
      kind,
      x: x ?? random.range(80, FIELD.width - 80),
      y: y ?? random.range(120, 420),
      phase: random.range(0, Math.PI * 2),
      life: 12,
    });
  }

  function placeWebs() {
    state.webs = [];
    const count = Math.min(state.wave - 1, 3);
    for (let i = 0; i < count; i++) {
      addWeb(random.range(160, FIELD.width - 160), random.range(160, FIELD.groundY - 160));
    }
    state.webCount = count;
  }

  function startWave(n) {
    state.wave = n;
    state.waveTime = WAVE.seconds;
    state.waveState = 'play';
    state.bannerTime = 0;
    state.batTimer = 2.2;
    state.orbTimer = 0.3;
    placeWebs();
  }

  function reset() {
    const keep = state;
    const fresh = freshState();
    Object.assign(keep, fresh);
    keep.moth = fresh.moth;
    // A few pollen lights are already drifting when the game starts.
    for (let i = 0; i < 6; i++) spawnOrb('pollen', random.range(60, FIELD.width - 60), random.range(80, 480));
    spawnOrb('brightdew', random.range(200, FIELD.width - 200), random.range(100, 300));
  }

  function collectOrb(orb, index) {
    const gained = Math.round(orb.value * multiplier());
    state.score += gained;
    state.chain += 1;
    state.chainTime = CHAIN_WINDOW;
    addText(orb.x, orb.y - 14, `+${gained}`, orb.kind === 'firefly' ? '#ffd94d' : '#aef7c8');
    burst(orb.x, orb.y, orb.kind === 'brightdew' ? '#7dd7ff' : orb.kind === 'firefly' ? '#ffd94d' : '#aef7c8', orb.kind === 'firefly' ? 18 : 8, 130);
    state.orbs.splice(index, 1);
    return orb.kind === 'firefly' ? EVENT_COLLECT : EVENT_COLLECT;
  }

  function doPulse() {
    const m = state.moth;
    if (m.pulseCd > 0) return 0;
    m.pulseCd = MOTH.pulseCooldown;
    burst(m.x, m.y, '#8ef1ff', 26, 320);
    let events = EVENT_PULSE;
    for (let i = state.orbs.length - 1; i >= 0; i--) {
      const o = state.orbs[i];
      if (Math.hypot(o.x - m.x, o.y - m.y) <= MOTH.pulseRadius + o.radius) {
        events |= collectOrb(o, i);
      }
    }
    for (const b of state.bats) {
      const dx = b.x - m.x;
      const dy = b.y - m.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < MOTH.pulseRadius + 40) {
        const push = 420 * (1 - d / (MOTH.pulseRadius + 40)) + 160;
        b.vx += (dx / d) * push;
        b.vy = (dy / d) * push - 60;
        burst(b.x, b.y, '#c9d4ff', 5, 120);
      }
    }
    return events;
  }

  function hitMoth(bat) {
    const m = state.moth;
    if (m.invuln > 0) return 0;
    if (m.shield) {
      m.shield = false;
      m.invuln = MOTH.invulnerable;
      burst(m.x, m.y, '#8ef1ff', 22, 260);
      bat.vx = -bat.vx * 1.4;
      bat.vy = -260;
      return EVENT_SHIELDBREAK;
    }
    state.lives -= 1;
    state.chain = 0;
    state.chainTime = 0;
    state.shake = 14;
    state.flash = 0.55;
    m.invuln = MOTH.invulnerable;
    burst(m.x, m.y, '#ff5d6c', 26, 300);
    bat.vx = -bat.vx * 1.2;
    bat.vy = -220;
    if (state.lives <= 0) return EVENT_HIT | EVENT_OVER;
    return EVENT_HIT;
  }

  function stepWave(dt) {
    if (state.waveState === 'banner') {
      state.bannerTime -= dt;
      if (state.bannerTime <= 0) startWave(state.wave + 1);
      return 0;
    }
    state.waveTime -= dt;
    if (state.waveTime <= 0) {
      const bonus = 50 * state.wave + state.lives * 25;
      state.score += bonus;
      state.waveState = 'banner';
      state.bannerTime = 3;
      state.bannerText = `WAVE ${state.wave} CLEAR  +${bonus}`;
      state.bats = [];
      burst(FIELD.width / 2, FIELD.height / 2, '#ffd94d', 40, 380);
      return EVENT_WAVECLEAR;
    }
    return 0;
  }

  function step(dt, dir, attract) {
    let events = 0;
    state.time += dt;
    const m = state.moth;
    m.flap += dt * (attract ? 7 : 11 + Math.hypot(m.vx, m.vy) / 60);
    if (m.invuln > 0) m.invuln -= dt;
    if (m.pulseCd > 0) m.pulseCd -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 40);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 1.4);
    if (state.chainTime > 0) {
      state.chainTime -= dt;
      if (state.chainTime <= 0) state.chain = 0;
    }

    if (attract) {
      // Title screen: the moth hovers below the title panel, where it can be
      // seen, while pollen drifts and nothing hunts.
      m.x = FIELD.width / 2 + Math.sin(state.time * 0.7) * 160;
      m.y = FIELD.height * 0.81 + Math.sin(state.time * 1.3) * 18;
      m.vx = Math.cos(state.time * 0.7) * 90;
      m.vy = Math.cos(state.time * 1.3) * 30;
      state.orbTimer -= dt;
      if (state.orbTimer <= 0 && state.orbs.length < 9) {
        state.orbTimer = 0.9;
        spawnOrb(random.next() < 0.25 ? 'brightdew' : 'pollen');
      }
    } else {
      // Steering: keys accelerate, a held pointer pulls toward the cursor.
      if (dir.pointer) {
        const dx = dir.x - m.x;
        const dy = dir.y - m.y;
        const d = Math.hypot(dx, dy);
        if (d > 12) {
          m.vx += (dx / d) * MOTH.accel * dt;
          m.vy += (dy / d) * MOTH.accel * dt;
        } else {
          m.vx *= 0.9;
          m.vy *= 0.9;
        }
      } else {
        m.vx += dir.x * MOTH.accel * dt;
        m.vy += dir.y * MOTH.accel * dt;
      }
      // Webs drag the moth down to a crawl while it is inside one.
      let inWeb = false;
      for (const w of state.webs) {
        if (Math.hypot(m.x - w.x, m.y - w.y) < w.radius) inWeb = true;
      }
      const max = MOTH.maxSpeed * (inWeb ? WEB.slow : 1);
      const speed = Math.hypot(m.vx, m.vy);
      if (speed > max) {
        m.vx = (m.vx / speed) * max;
        m.vy = (m.vy / speed) * max;
      }
      m.vx *= Math.pow(MOTH.drag, dt * 60);
      m.vy *= Math.pow(MOTH.drag, dt * 60);
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.x = Math.max(24, Math.min(FIELD.width - 24, m.x));
      m.y = Math.max(56, Math.min(FIELD.groundY - 14, m.y));

      events |= stepWave(dt);

      // Spawning.
      state.orbTimer -= dt;
      if (state.orbTimer <= 0) {
        state.orbTimer = Math.max(0.34, 0.85 - state.wave * 0.045) * random.range(0.8, 1.25);
        spawnOrb(random.next() < 0.16 ? 'brightdew' : 'pollen');
      }
      state.batTimer -= dt;
      if (state.batTimer <= 0) {
        const interval = Math.max(BAT.minInterval, BAT.spawnInterval * Math.pow(BAT.intervalScale, state.wave - 1));
        state.batTimer = interval * random.range(0.85, 1.2);
        spawnBat();
        if (state.wave >= 4 && random.next() < 0.35) spawnBat();
      }
      state.fireflyTimer -= dt;
      if (state.fireflyTimer <= 0) {
        state.fireflyTimer = random.range(14, 22);
        spawnOrb('firefly');
      }
      state.pickupTimer -= dt;
      if (state.pickupTimer <= 0) {
        state.pickupTimer = random.range(13, 19);
        if (!m.shield && random.next() < 0.55) addPickup('shield');
        else if (state.lives < LIVES_MAX && state.wave >= PICKUP.heartWaveMin) addPickup('heart');
        else addPickup('shield');
      }
    }

    // Orbs drift and sway; the moth gathers them.
    for (let i = state.orbs.length - 1; i >= 0; i--) {
      const o = state.orbs[i];
      o.sway += dt * o.swaySpeed;
      o.x += o.vx * dt + Math.sin(o.sway) * 14 * dt;
      o.y += o.vy * dt;
      o.life -= dt;
      if (o.life <= 0 || o.y > FIELD.groundY + 30) {
        state.orbs.splice(i, 1);
        continue;
      }
      if (!attract && Math.hypot(o.x - m.x, o.y - m.y) < o.radius + MOTH.radius) {
        events |= collectOrb(o, i);
      }
    }

    // Bats fly their sine path; a touch costs a life.
    for (let i = state.bats.length - 1; i >= 0; i--) {
      const b = state.bats[i];
      b.phase += dt * 2.2;
      b.flap += dt * 14;
      b.x += b.vx * dt;
      b.y += (b.baseVy + Math.sin(b.phase) * 90) * dt + (b.vy ?? 0) * dt;
      b.vy = (b.vy ?? 0) * 0.92;
      if (b.x < -60 || b.x > FIELD.width + 60 || b.y < -40 || b.y > FIELD.groundY + 80) {
        state.bats.splice(i, 1);
        continue;
      }
      if (!attract && m.invuln <= 0 && Math.hypot(b.x - m.x, b.y - m.y) < b.radius + MOTH.radius - 4) {
        events |= hitMoth(b);
        if (events & EVENT_OVER) return events;
      }
    }

    // Pickups bob; the moth takes them on touch.
    for (let i = state.pickups.length - 1; i >= 0; i--) {
      const p = state.pickups[i];
      p.phase += dt * 2;
      p.life -= dt;
      if (p.life <= 0) {
        state.pickups.splice(i, 1);
        continue;
      }
      if (!attract && Math.hypot(p.x - m.x, p.y - m.y) < 26 + MOTH.radius) {
        if (p.kind === 'shield') {
          m.shield = true;
          addText(p.x, p.y - 18, 'SHIELD!', '#8ef1ff');
        } else {
          state.lives = Math.min(LIVES_MAX, state.lives + 1);
          addText(p.x, p.y - 18, '+1 LIFE', '#ff5d8f');
        }
        burst(p.x, p.y, p.kind === 'shield' ? '#8ef1ff' : '#ff5d8f', 14, 180);
        state.pickups.splice(i, 1);
        events |= EVENT_PICKUP;
      }
    }

    // Particles and floating texts fade.
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 60 * dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.texts.length - 1; i >= 0; i--) {
      const t = state.texts[i];
      t.life -= dt;
      t.y -= 34 * dt;
      if (t.life <= 0) state.texts.splice(i, 1);
    }
    return events;
  }

  return {
    state,
    reset,
    step,
    multiplier,
    doPulse,
    spawnOrb,
    spawnBat,
    addWeb,
    addPickup,
    burst,
    addText,
    startWave,
  };
}
