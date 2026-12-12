// Tiny WebAudio synth: card snaps, hits, coins. No audio files.
let ctx = null;
let enabled = true;
export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0) {
  if (!enabled) return;
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, c.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(vol, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start(); o.stop(c.currentTime + dur);
}
export const sfx = {
  card: () => { tone(520, 0.09, 'triangle', 0.14, 260); },
  hit: () => { tone(160, 0.16, 'sawtooth', 0.2, -90); },
  block: () => { tone(300, 0.12, 'square', 0.1, -60); },
  burn: () => { tone(220, 0.22, 'sawtooth', 0.12, 160); },
  coin: () => { tone(880, 0.1, 'sine', 0.14); setTimeout(() => tone(1320, 0.14, 'sine', 0.12), 70); },
  heal: () => { tone(440, 0.2, 'sine', 0.12, 220); },
  win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.15), i * 110)); },
  lose: () => { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.26, 'triangle', 0.14), i * 140)); },
  click: () => { tone(700, 0.06, 'triangle', 0.1); },
};
