// Tiny WebAudio sound kit: every blip is synthesized, no audio files.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freqFrom, freqTo, seconds, type = 'sine', gainPeak = 0.16, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

export const sfx = {
  cast() { tone(900, 240, 0.32, 'triangle', 0.1); },
  splash() { tone(420, 90, 0.22, 'sine', 0.18); tone(700, 180, 0.14, 'triangle', 0.08, 0.03); },
  bite() { tone(1180, 1180, 0.12, 'square', 0.07); tone(1560, 1560, 0.16, 'square', 0.07, 0.11); },
  hook() { tone(300, 720, 0.16, 'triangle', 0.16); },
  reelClick() { tone(1900, 1500, 0.03, 'square', 0.03); },
  strain() { tone(140, 110, 0.12, 'sawtooth', 0.05); },
  escape() { tone(620, 160, 0.4, 'triangle', 0.14); },
  caught() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.15, i * 0.09)); },
  coin() { tone(1568, 1568, 0.09, 'square', 0.06); tone(2093, 2093, 0.22, 'square', 0.06, 0.08); },
  shop() { [392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.24, 'sine', 0.14, i * 0.12)); },
};
