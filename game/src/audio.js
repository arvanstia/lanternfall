// Tiny synthesized sound effects: no audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  card:   () => tone(520, 0.08, 'triangle', 0.05, 240),
  hit:    () => tone(160, 0.14, 'square', 0.07, -90),
  block:  () => tone(300, 0.1, 'sine', 0.06, 60),
  burn:   () => tone(220, 0.2, 'sawtooth', 0.04, 180),
  heal:   () => { tone(523, 0.14, 'sine', 0.05); setTimeout(() => tone(784, 0.18, 'sine', 0.05), 90); },
  coin:   () => { tone(988, 0.08, 'square', 0.04); setTimeout(() => tone(1319, 0.14, 'square', 0.04), 70); },
  hurt:   () => tone(110, 0.2, 'sawtooth', 0.08, -50),
  win:    () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.06), i * 110)),
  lose:   () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.06), i * 150)),
  click:  () => tone(700, 0.05, 'triangle', 0.035),
};
