// Tiny synthesized sound effects (WebAudio, no audio files, no network).
// The context is created lazily on the first player gesture so the game stays
// silent in a headless screenshot run. M toggles the mute.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') void ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.14;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted || !ensure()) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, low) {
    if (muted || !ensure()) return;
    const t0 = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    /** Pitch climbs with the chain, so a long streak sounds like a climb. */
    collect(chain) {
      const step = Math.min(chain, 24);
      tone(520 * Math.pow(2, step / 12), 0.12, 'sine', 0.5);
      tone(1040 * Math.pow(2, step / 12), 0.08, 'triangle', 0.25);
    },
    firefly() {
      tone(880, 0.1, 'sine', 0.5, 1760);
      tone(1320, 0.16, 'sine', 0.35, 1980);
    },
    pulse() {
      tone(220, 0.28, 'sine', 0.5, 880);
      noise(0.2, 0.2, 2400);
    },
    hit() {
      tone(180, 0.3, 'sawtooth', 0.5, 60);
      noise(0.25, 0.4, 900);
    },
    shieldBreak() {
      tone(660, 0.15, 'triangle', 0.45, 220);
      noise(0.15, 0.25, 3200);
    },
    pickup() {
      tone(660, 0.09, 'sine', 0.45);
      setTimeout(() => tone(990, 0.12, 'sine', 0.45), 70);
    },
    waveClear() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.4), i * 90));
    },
    gameOver() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.4), i * 160));
    },
  };
}
