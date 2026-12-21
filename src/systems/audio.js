// All sounds are synthesized with Web Audio, so the MVP ships no audio files.
// Materials follow the design doc: cloth, wood, plastic, glass, paper, metal.
import { save } from './save.js';

let ctx = null;
let master = null;
let musicGain = null;
let musicTimer = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', vol = 0.18, when = 0, slide = null, attack = 0.005, out = null } = {}) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out || master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, { freq = 1200, q = 1, vol = 0.2, when = 0, type = 'bandpass' } = {}) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

const vary = (x, pct = 0.08) => x * (1 + (Math.random() * 2 - 1) * pct);
const on = () => save.settings.sound;

const MATERIALS = {
  cloth: () => noise(0.12, { freq: vary(500), q: 0.7, vol: 0.35, type: 'lowpass' }),
  wood: () => { tone(vary(220), 0.09, { type: 'triangle', vol: 0.25 }); noise(0.05, { freq: vary(900), q: 2, vol: 0.15 }); },
  plastic: () => { tone(vary(520), 0.07, { type: 'square', vol: 0.06 }); noise(0.05, { freq: vary(2200), q: 3, vol: 0.12 }); },
  glass: () => { tone(vary(1600), 0.25, { vol: 0.1 }); tone(vary(2400), 0.18, { vol: 0.05 }); },
  paper: () => noise(0.1, { freq: vary(3000), q: 0.8, vol: 0.22, type: 'highpass' }),
  metal: () => { tone(vary(880), 0.22, { type: 'triangle', vol: 0.1 }); tone(vary(1320), 0.16, { vol: 0.05 }); },
};

export const sfx = {
  unlock() { ac(); },
  pick() { if (on()) tone(vary(700), 0.06, { type: 'triangle', vol: 0.1, slide: 900 }); },
  drop(material = 'plastic', combo = 0) {
    if (!on()) return;
    (MATERIALS[material] || MATERIALS.plastic)();
    const step = Math.min(combo, 8);
    tone(523 * Math.pow(2, step / 12), 0.16, { vol: 0.07, when: 0.04 });
  },
  wrong() { if (on()) { tone(330, 0.12, { vol: 0.12, slide: 260 }); tone(262, 0.16, { vol: 0.1, when: 0.1, slide: 220 }); } },
  lid() { if (on()) { noise(0.12, { freq: 300, q: 0.8, vol: 0.4, type: 'lowpass' }); tone(784, 0.2, { vol: 0.08, when: 0.08 }); tone(1046, 0.25, { vol: 0.08, when: 0.16 }); } },
  star(i = 0) { if (on()) tone([784, 988, 1175][i] || 1175, 0.3, { type: 'triangle', vol: 0.14 }); },
  jingle() { if (on()) [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, { type: 'triangle', vol: 0.12, when: i * 0.11 })); },
  tap() { if (on()) tone(600, 0.05, { type: 'triangle', vol: 0.08 }); },
  meow() { if (on()) { tone(vary(700, 0.1), 0.35, { type: 'sawtooth', vol: 0.03, slide: 520, attack: 0.05 }); tone(vary(1400, 0.1), 0.3, { vol: 0.03, slide: 1000, attack: 0.05 }); } },
  squeak() { if (on()) tone(vary(1800, 0.15), 0.05, { vol: 0.03, slide: 2200 }); },
  pop() { if (on()) { tone(400, 0.08, { vol: 0.15, slide: 900 }); noise(0.05, { freq: 1500, vol: 0.1 }); } },
  whoosh() { if (on()) noise(0.25, { freq: 800, q: 0.5, vol: 0.15 }); },
};

// Soft generated lo-fi loop: pentatonic notes over a gentle pad.
const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
export const music = {
  start(bright = false) {
    this.stop();
    if (!save.settings.music) return;
    const c = ac();
    if (!c) return;
    musicGain = c.createGain();
    musicGain.gain.value = 0.5;
    musicGain.connect(master);
    let step = 0;
    const chords = bright ? [[0, 2, 4], [1, 3, 5], [0, 2, 5], [2, 4, 5]] : [[0, 2, 4], [3, 5, 1], [2, 4, 0], [1, 3, 5]];
    const tick = () => {
      const chord = chords[Math.floor(step / 8) % chords.length];
      if (step % 8 === 0) chord.forEach((n) => tone(SCALE[n] / 2, 3.2, { vol: 0.025, attack: 0.6, out: musicGain }));
      if (Math.random() < 0.55) {
        const n = chord[Math.floor(Math.random() * chord.length)];
        tone(SCALE[n] * (Math.random() < 0.3 ? 2 : 1), 0.6, { type: 'triangle', vol: 0.03, attack: 0.02, out: musicGain });
      }
      step++;
    };
    musicTimer = setInterval(tick, 420);
    tick();
  },
  stop() {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
    if (musicGain) {
      try { musicGain.disconnect(); } catch (_) { /* already gone */ }
      musicGain = null;
    }
  },
  duck(on) {
    if (musicGain && ctx) musicGain.gain.setTargetAtTime(on ? 0.25 : 0.5, ctx.currentTime, 0.1);
  },
};
