// Tiny WebAudio synth: no audio files, every blip is generated.
// The context is created lazily on the first user gesture.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A bright two-note chime; pitch climbs with the current streak.
export function playFind(streak) {
  const base = 660 * Math.pow(1.059, Math.min(streak, 8));
  tone(base, 0, 0.16, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.24, 'sine', 0.16);
  tone(base * 2, 0.14, 0.3, 'triangle', 0.1);
}

export function playWrong() {
  tone(180, 0, 0.22, 'sawtooth', 0.07, 110);
  tone(120, 0.05, 0.24, 'square', 0.045, 84);
}

export function playHint() {
  tone(1180, 0, 0.14, 'triangle', 0.12);
  tone(1180, 0.18, 0.14, 'triangle', 0.12);
  tone(1560, 0.36, 0.22, 'triangle', 0.12);
}

export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.16));
  tone(1568, 0.58, 0.55, 'sine', 0.14);
}

export function playTick() {
  tone(990, 0, 0.05, 'square', 0.03);
}
