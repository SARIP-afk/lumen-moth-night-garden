// Every pixel of Lumen Moth: a night garden painted on canvas — moonlit sky,
// glowing flowers, drifting spores — and the HUD the bounty asks for: the score
// at the top, lives counted in a corner, the wave number, and a game over that
// shows the final score. The playfield is 1280x720 logical; the canvas is
// scaled to the window, letterboxed, so the picture never stretches.

import { FIELD, MOTH, PALETTE, FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let stars = null;
  let flowers = null;
  let grassBlades = null;
  let mushrooms = null;

  function buildScenery(seed) {
    let s = seed >>> 0;
    const rnd = () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    stars = [];
    for (let i = 0; i < 110; i++) {
      stars.push({ x: rnd() * FIELD.width, y: rnd() * 420, r: rnd() * 1.6 + 0.4, tw: rnd() * Math.PI * 2 });
    }
    flowers = [];
    for (let i = 0; i < 26; i++) {
      flowers.push({
        x: 30 + rnd() * (FIELD.width - 60),
        y: FIELD.groundY - 8 - rnd() * 26,
        h: 34 + rnd() * 66,
        color: rnd() < 0.5 ? PALETTE.flower : PALETTE.flowerPink,
        phase: rnd() * Math.PI * 2,
      });
    }
    grassBlades = [];
    for (let i = 0; i < 130; i++) {
      grassBlades.push({ x: rnd() * FIELD.width, h: 14 + rnd() * 30, lean: rnd() * 14 - 7, tone: i % 2 });
    }
    mushrooms = [];
    for (let i = 0; i < 7; i++) {
      mushrooms.push({ x: 60 + rnd() * (FIELD.width - 120), s: 0.7 + rnd() * 0.9 });
    }
  }
  buildScenery(20261201);

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const scale = Math.min(w / FIELD.width, h / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale);
    canvas.height = Math.round(FIELD.height * scale);
    canvas.style.width = `${canvas.width}px`;
    canvas.style.height = `${canvas.height}px`;
  }
  resize();
  window.addEventListener('resize', resize);

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBackground(time) {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    for (const s of stars) {
      const a = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.7 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#dfe6ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // The moon, high on the right, with a soft halo.
    const mx = 1050;
    const my = 108;
    const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 150);
    halo.addColorStop(0, 'rgba(245, 238, 218, 0.5)');
    halo.addColorStop(1, 'rgba(245, 238, 218, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(mx - 150, my - 150, 300, 300);
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(mx, my, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(190, 175, 130, 0.5)';
    ctx.beginPath();
    ctx.arc(mx - 18, my - 14, 8, 0, Math.PI * 2);
    ctx.arc(mx + 16, my + 14, 11, 0, Math.PI * 2);
    ctx.arc(mx + 22, my - 22, 5, 0, Math.PI * 2);
    ctx.arc(mx - 4, my + 24, 6, 0, Math.PI * 2);
    ctx.fill();

    // Distant flower silhouettes, swaying.
    for (const f of flowers) {
      const sway = Math.sin(time * 0.9 + f.phase) * 5;
      ctx.strokeStyle = '#241a44';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y + 30);
      ctx.quadraticCurveTo(f.x + sway, f.y - f.h / 2, f.x + sway * 1.6, f.y - f.h);
      ctx.stroke();
      ctx.fillStyle = f.color;
      ctx.globalAlpha = 0.85;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 + f.phase;
        ctx.beginPath();
        ctx.arc(f.x + sway * 1.6 + Math.cos(a) * 9, f.y - f.h + Math.sin(a) * 9, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.arc(f.x + sway * 1.6, f.y - f.h, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground and grass.
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    for (const b of grassBlades) {
      ctx.strokeStyle = b.tone === 0 ? PALETTE.grass : PALETTE.grassTip;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x, FIELD.height);
      ctx.quadraticCurveTo(b.x + b.lean / 2, FIELD.height - b.h / 2, b.x + b.lean, FIELD.height - b.h);
      ctx.stroke();
    }
    for (const m of mushrooms) {
      ctx.fillStyle = '#3a2b5e';
      ctx.fillRect(m.x - 3 * m.s, FIELD.groundY + 26 - 16 * m.s, 6 * m.s, 16 * m.s);
      ctx.fillStyle = '#ff8fb0';
      ctx.beginPath();
      ctx.arc(m.x, FIELD.groundY + 26 - 16 * m.s, 13 * m.s, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(m.x - 5 * m.s, FIELD.groundY + 20 - 16 * m.s, 2.2 * m.s, 0, Math.PI * 2);
      ctx.arc(m.x + 4 * m.s, FIELD.groundY + 24 - 16 * m.s, 1.8 * m.s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawWeb(w, time) {
    ctx.save();
    ctx.translate(w.x, w.y);
    ctx.strokeStyle = 'rgba(201, 212, 255, 0.5)';
    ctx.lineWidth = 1.5;
    const pulse = 1 + Math.sin(time * 2 + w.pulse) * 0.05;
    for (let ring = 1; ring <= 3; ring++) {
      ctx.beginPath();
      ctx.arc(0, 0, (w.radius / 3) * ring * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
      ctx.lineTo(Math.cos(a) * w.radius * pulse, Math.sin(a) * w.radius * pulse);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawOrb(o, time) {
    const color = o.kind === 'brightdew' ? PALETTE.brightdew : o.kind === 'firefly' ? PALETTE.firefly : PALETTE.orb;
    const flicker = o.kind === 'firefly' ? 0.75 + 0.25 * Math.sin(time * 9 + o.sway) : 1;
    const glow = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, o.radius * 3.2);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.55 * flicker;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.radius * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.orbCore;
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.radius, 0, Math.PI * 2);
    ctx.stroke();
    if (o.kind === 'firefly') {
      ctx.fillStyle = '#fff7cc';
      ctx.font = `bold 11px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('+150', o.x, o.y - o.radius - 8);
    }
  }

  function drawPickup(p, time) {
    const bob = Math.sin(time * 2 + p.phase) * 5;
    const y = p.y + bob;
    const glow = ctx.createRadialGradient(p.x, y, 1, p.x, y, 34);
    const color = p.kind === 'shield' ? PALETTE.shield : PALETTE.heart;
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (p.kind === 'shield') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, y, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(p.x, y + 10);
      ctx.bezierCurveTo(p.x - 16, y - 4, p.x - 9, y - 16, p.x, y - 6);
      ctx.bezierCurveTo(p.x + 9, y - 16, p.x + 16, y - 4, p.x, y + 10);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(p.kind === 'shield' ? 'SHIELD' : '+1 LIFE', p.x, y + 30);
  }

  function drawBat(b) {
    const flap = Math.sin(b.flap) * 0.9;
    const facing = b.vx >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(facing, 1);
    ctx.fillStyle = PALETTE.batWing;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * (0.5 + flap * 0.45));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * 26, -16, side * 40, -4);
      ctx.quadraticCurveTo(side * 26, 4, 0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.bat;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(-4, -16);
    ctx.lineTo(0, -8);
    ctx.moveTo(8, -8);
    ctx.lineTo(4, -16);
    ctx.lineTo(0, -8);
    ctx.fill();
    ctx.fillStyle = PALETTE.batEye;
    ctx.beginPath();
    ctx.arc(7, -3, 2.6, 0, Math.PI * 2);
    ctx.arc(12, -3, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMoth(m, time) {
    const facing = m.vx >= -4 ? 1 : -1;
    const flap = Math.sin(m.flap) * 0.85;
    const blink = m.invuln > 0 && Math.floor(time * 12) % 2 === 0;
    ctx.save();
    ctx.translate(m.x, m.y);
    if (blink) ctx.globalAlpha = 0.35;
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 64);
    glow.addColorStop(0, 'rgba(255, 224, 102, 0.55)');
    glow.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.scale(facing, 1);
    // Wings, swept upward like a resting moth's.
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * (0.15 + flap * 0.45));
      const grad = ctx.createLinearGradient(0, 0, side * 36, -24);
      grad.addColorStop(0, PALETTE.mothWing);
      grad.addColorStop(1, PALETTE.mothWingEdge);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * 30, -32, side * 38, -14);
      ctx.quadraticCurveTo(side * 26, 2, 0, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(side * 22, -14, 4, 0, Math.PI * 2);
      ctx.fill();
      // Smaller lower wing.
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(side * 24, 2, side * 26, 12);
      ctx.quadraticCurveTo(side * 14, 14, 0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Body and head.
    ctx.fillStyle = '#5a3d1e';
    ctx.beginPath();
    ctx.ellipse(6, 0, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.mothBody;
    ctx.beginPath();
    ctx.arc(16, -1, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a10';
    ctx.beginPath();
    ctx.arc(18, -3, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // Antennae.
    ctx.strokeStyle = '#5a3d1e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(20, -5);
    ctx.quadraticCurveTo(28, -14, 32, -12);
    ctx.moveTo(20, -4);
    ctx.quadraticCurveTo(30, -8, 34, -4);
    ctx.stroke();
    ctx.restore();

    // Shield ring and pulse cooldown ring, drawn unflipped.
    if (m.shield) {
      ctx.strokeStyle = 'rgba(142, 241, 255, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 30 + Math.sin(time * 3) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (m.pulseCd > 0) {
      const frac = 1 - m.pulseCd / MOTH.pulseCooldown;
      ctx.strokeStyle = 'rgba(142, 241, 255, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 24, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(142, 241, 255, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(m.x, m.y, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawTexts(state) {
    ctx.textAlign = 'center';
    for (const t of state.texts) {
      ctx.globalAlpha = Math.max(0, Math.min(1, t.life / t.maxLife));
      ctx.font = `bold 18px ${FONT}`;
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawWingIcon(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = PALETTE.mothWing;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(14, -14, 16, -2);
    ctx.quadraticCurveTo(10, 4, 0, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.mothWing;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-14, -14, -16, -2);
    ctx.quadraticCurveTo(-10, 4, 0, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3d1e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHud(state, screen) {
    const top = 46;
    // Score, top centre.
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 34px ${FONT}`;
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 6;
    ctx.fillText(String(state.score).padStart(6, '0'), FIELD.width / 2, top);
    ctx.shadowBlur = 0;
    ctx.font = `bold 12px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    try { ctx.letterSpacing = '6px'; } catch { /* older canvas: plain text */ }
    ctx.fillText('SCORE', FIELD.width / 2, top + 20);
    try { ctx.letterSpacing = '0px'; } catch { /* older canvas */ }

    // Lives, top left, as wing icons.
    ctx.textAlign = 'left';
    ctx.font = `bold 12px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('LIVES', 28, 30);
    for (let i = 0; i < state.lives; i++) {
      drawWingIcon(44 + i * 30, 52, 1);
    }
    if (state.lives === 0) {
      ctx.fillStyle = PALETTE.danger;
      ctx.font = `bold 15px ${FONT}`;
      ctx.fillText('—', 40, 56);
    }

    // Wave, top right.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillText(`WAVE ${state.wave}`, FIELD.width - 28, top);
    ctx.font = `bold 12px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    const remain = state.waveState === 'banner' ? 0 : Math.max(0, Math.ceil(state.waveTime));
    ctx.fillText(state.waveState === 'banner' ? 'CLEAR!' : `0:${String(remain).padStart(2, '0')}`, FIELD.width - 28, top + 20);

    // Chain multiplier bar under the score.
    if (state.chain > 1) {
      const mult = 1 + Math.min(state.chain, 28) / 4;
      const w = 190;
      const x = FIELD.width / 2 - w / 2;
      const y = top + 34;
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      roundRect(x, y, w, 8, 4);
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      roundRect(x, y, w * (state.chainTime / 3.5), 8, 4);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = `bold 17px ${FONT}`;
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(`CHAIN x${mult.toFixed(2).replace(/\.?0+$/, '')}  ·  ${state.chain} in a row`, FIELD.width / 2, y + 28);
    }

    if (screen === SCREEN_PLAY && state.waveState === 'banner') {
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `bold 44px ${FONT}`;
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 10;
      ctx.fillText(state.bannerText, FIELD.width / 2, FIELD.height / 2 - 20);
      ctx.shadowBlur = 0;
      ctx.font = `bold 16px ${FONT}`;
      ctx.fillStyle = PALETTE.text;
      ctx.fillText('The garden glows brighter…', FIELD.width / 2, FIELD.height / 2 + 14);
    }
  }

  function drawPanel(x, y, w, h) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 217, 77, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(8, 6, 22, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawPanel(FIELD.width / 2 - 330, 108, 660, 400);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 64px ${FONT}`;
    ctx.shadowColor = 'rgba(255, 217, 77, 0.5)';
    ctx.shadowBlur = 18;
    ctx.fillText('LUMEN MOTH', FIELD.width / 2, 178);
    ctx.shadowBlur = 0;
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText('— NIGHT GARDEN —', FIELD.width / 2, 214);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `17px ${FONT}`;
    ctx.fillText('Gather the pollen light. Chain it into a golden streak.', FIELD.width / 2, 258);
    ctx.fillText('Dodge the bats. Mind the spider webs. Spend your pulse wisely.', FIELD.width / 2, 284);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText('WASD / ARROWS — fly      ·      MOUSE — hold to steer', FIELD.width / 2, 330);
    ctx.fillText('SPACE / CLICK — light pulse      ·      P — pause      ·      M — mute', FIELD.width / 2, 356);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 26px ${FONT}`;
    const blink = Math.floor(state.time * 2) % 2 === 0;
    if (blink) ctx.fillText('PRESS SPACE OR CLICK TO PLAY', FIELD.width / 2, 414);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${FONT}`;
    ctx.fillText(`BEST  ${String(best).padStart(6, '0')}      ·      3 LIVES      ·      WAVES GET FASTER`, FIELD.width / 2, 462);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(8, 6, 22, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawPanel(FIELD.width / 2 - 220, FIELD.height / 2 - 90, 440, 180);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 40px ${FONT}`;
    ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2 - 8);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `17px ${FONT}`;
    ctx.fillText('Press P or click to keep flying', FIELD.width / 2, FIELD.height / 2 + 32);
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(8, 6, 22, 0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawPanel(FIELD.width / 2 - 330, 130, 660, 380);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `bold 52px ${FONT}`;
    ctx.fillText("NIGHT'S END", FIELD.width / 2, 200);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `17px ${FONT}`;
    ctx.fillText('The moth rests among the flowers. The garden keeps its light.', FIELD.width / 2, 236);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 13px ${FONT}`;
    try { ctx.letterSpacing = '4px'; } catch { /* older canvas */ }
    ctx.fillText('FINAL SCORE', FIELD.width / 2, 296);
    try { ctx.letterSpacing = '0px'; } catch { /* older canvas */ }
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `bold 64px ${FONT}`;
    ctx.fillText(String(state.score).padStart(6, '0'), FIELD.width / 2, 366);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 18px ${FONT}`;
    const isBest = state.score >= best && state.score > 0;
    ctx.fillText(isBest ? `NEW BEST!  ·  WAVE ${state.wave} REACHED` : `BEST  ${String(best).padStart(6, '0')}  ·  WAVE ${state.wave} REACHED`, FIELD.width / 2, 410);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `16px ${FONT}`;
    const blink = Math.floor(state.time * 2) % 2 === 0;
    if (blink) ctx.fillText('PRESS SPACE OR CLICK TO FLY AGAIN', FIELD.width / 2, 462);
  }

  function draw(state, screen, best) {
    const scaleX = canvas.width / FIELD.width;
    const scaleY = canvas.height / FIELD.height;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }
    drawBackground(state.time);
    for (const w of state.webs) drawWeb(w, state.time);
    for (const o of state.orbs) drawOrb(o, state.time);
    for (const p of state.pickups) drawPickup(p, state.time);
    for (const b of state.bats) drawBat(b);
    drawMoth(state.moth, state.time);
    drawParticles(state);
    drawTexts(state);
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255, 60, 80, ${state.flash * 0.35})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    // Vignette.
    const vg = ctx.createRadialGradient(
      FIELD.width / 2, FIELD.height / 2, FIELD.height * 0.42,
      FIELD.width / 2, FIELD.height / 2, FIELD.height * 0.85,
    );
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(4, 2, 14, 0.5)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    drawHud(state, screen);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return { draw };
}
