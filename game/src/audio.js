// audio.js — tiny WebAudio synth: no audio files, every sound is made
// from oscillators so the game stays a handful of static files.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slide = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A bright two-note chime; pitch climbs with the find streak. */
export function playFound(streak = 0) {
  const base = 660 * Math.pow(1.059, Math.min(streak, 8));
  tone(base, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.34, 'sine', 0.16, 0.07);
  tone(base * 2, 0.4, 'triangle', 0.07, 0.14);
}

/** A soft wooden thud for a wrong click. */
export function playMiss() {
  tone(150, 0.18, 'triangle', 0.16, 0, -70);
  tone(96, 0.22, 'sine', 0.12, 0.02, -30);
}

/** A gentle harp gliss for the hint. */
export function playHint() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, i * 0.06));
}

/** A little fanfare arpeggio when a scene is complete. */
export function playWin() {
  [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
    tone(f, 0.42, 'triangle', 0.14, i * 0.11));
  tone(262, 0.9, 'sine', 0.08, 0.1);
}

/** UI click. */
export function playClick() {
  tone(880, 0.07, 'triangle', 0.06);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
