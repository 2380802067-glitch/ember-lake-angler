// Ember Lake Angler — game state factory + seeded RNG. No DOM.
import { SPECIES, QUESTS } from './data.js';

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createState(seed = 1234567) {
  const rng = mulberry(seed);
  const fish = [];
  for (let i = 0; i < 9; i++) {
    const sp = SPECIES[Math.floor(rng() * 8)]; // ambient shadows: commoner species
    fish.push({
      sp, x: 420 + rng() * 780, depth: 0.15 + rng() * 0.75,
      dir: rng() < 0.5 ? -1 : 1, speed: 14 + rng() * 30,
      phase: rng() * Math.PI * 2, interested: 0,
    });
  }
  const clouds = [];
  for (let i = 0; i < 7; i++) clouds.push({ x: rng() * 1400 - 60, y: 36 + rng() * 150, s: 0.6 + rng() * 1.1, v: 4 + rng() * 8 });
  const birds = [];
  for (let i = 0; i < 5; i++) birds.push({ x: rng() * 1280, y: 70 + rng() * 110, v: 22 + rng() * 18, phase: rng() * 6 });
  const stars = [];
  for (let i = 0; i < 110; i++) stars.push({ x: rng() * 1280, y: rng() * 330, r: 0.6 + rng() * 1.5, tw: rng() * 6 });
  const ripples = [];
  for (let i = 0; i < 26; i++) ripples.push({ x: 330 + rng() * 920, y: 446 + rng() * 60, w: 14 + rng() * 44, phase: rng() * 6 });

  return {
    rng, t: 0,
    screen: 'title',        // title | play
    phase: 'idle',          // idle | charging | flying | waiting | bite | reeling | catchcard
    panel: null,            // null | shop | journal | help
    paused: false,
    hour: 6.4,              // start at dawn
    weather: 'calm',        // calm | rain | wind
    wind: 0, weatherTimer: 40,
    coins: 60, score: 0, combo: 0, bestCombo: 0, totalCaught: 0,
    upgrades: { rod: 0, line: 0, lure: 0, boat: 0 },
    angle: 46, power: 0, powerDir: 1, chargeHeld: false,
    bobber: { x: 0, y: 0, vx: 0, vy: 0, landed: false, bob: 0 },
    castDist: 0, waitTimer: 0, nibbleTimer: 0, biteTimer: 0, biteWindow: 0.9,
    hooked: null,           // {sp, kg, value, dist, stamina, tension, surge, surgeTimer, perfect}
    lastCatch: null,        // {sp, kg, value, perfect, isNew, isRecord}
    journal: {},            // id -> {count, bestKg}
    questIdx: 0, questProgress: 0, questDone: false,
    fish, clouds, birds, stars, ripples,
    particles: [], toasts: [], splashes: [],
    message: '', messageTimer: 0,
    rodBend: 0, shake: 0, flash: 0,
    stats: { casts: 0, hooks: 0, perfects: 0, snaps: 0, escaped: 0 },
  };
}

export function currentQuest(s) {
  return s.questIdx < QUESTS.length ? QUESTS[s.questIdx] : null;
}

export function toast(s, text, color = '#ffe9b0') {
  s.toasts.push({ text, color, life: 2.6 });
  if (s.toasts.length > 4) s.toasts.shift();
}

export function say(s, text, secs = 2.4) {
  s.message = text;
  s.messageTimer = secs;
}

export function burst(s, x, y, n, color, speed = 130, gravity = 420, size = 3) {
  for (let i = 0; i < n; i++) {
    const a = s.rng() * Math.PI * 2;
    const v = speed * (0.3 + s.rng() * 0.9);
    s.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.55,
      life: 0.5 + s.rng() * 0.7, maxLife: 1.2, color, size: size * (0.5 + s.rng()),
      gravity,
    });
  }
}
