// Ember Lake Angler — tiny WebAudio synth: no audio files, everything is generated.
let ctx = null;
let muted = false;

export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function ac() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, filterFreq, gain = 0.14, delay = 0, sweepTo = null) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(filterFreq, t0);
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noise(0.32, 500, 0.1, 0, 2400); },
  splash(big = false) { noise(big ? 0.5 : 0.3, big ? 700 : 1100, big ? 0.22 : 0.13, 0, 300); },
  nibble() { tone(880, 0.07, 'sine', 0.05); },
  bite() { tone(1180, 0.12, 'square', 0.06); tone(1560, 0.16, 'square', 0.06, null, 0.09); },
  hook(perfect) {
    tone(perfect ? 990 : 660, 0.14, 'triangle', 0.14, perfect ? 1480 : 880);
    if (perfect) tone(1980, 0.2, 'sine', 0.1, null, 0.1);
  },
  reelClick() { noise(0.03, 3200, 0.035); },
  surge() { tone(180, 0.3, 'sawtooth', 0.05, 110); },
  snap() { noise(0.18, 2600, 0.2, 0, 500); tone(1400, 0.22, 'sawtooth', 0.07, 220); },
  escape() { tone(520, 0.35, 'sine', 0.09, 240); },
  coin() { tone(1320, 0.09, 'square', 0.05); tone(1760, 0.16, 'square', 0.05, null, 0.07); },
  catchJingle(rarity) {
    const base = [523, 587, 659, 784, 880][rarity] || 523;
    [0, 4, 7, 12].forEach((semi, i) => {
      tone(base * Math.pow(2, semi / 12), 0.34, 'triangle', 0.13, null, i * 0.11);
    });
    if (rarity >= 3) [16, 19, 24].forEach((semi, i) => {
      tone(base * Math.pow(2, semi / 12), 0.5, 'sine', 0.1, null, 0.46 + i * 0.13);
    });
  },
  buy() { sfx.coin(); tone(880, 0.2, 'triangle', 0.1, 1320, 0.12); },
  quest() { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.3, 'triangle', 0.11, null, i * 0.1)); },
  ui() { tone(740, 0.06, 'sine', 0.05); },
};
