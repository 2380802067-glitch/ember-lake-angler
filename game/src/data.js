// Ember Lake Angler — static data: fish species, shop upgrades, quests, day palettes.
// Pure data + tiny helpers, no DOM, so the screenshot renderer can import it too.

export const W = 1280;
export const H = 720;
export const WATER_Y = 438;          // surface line
export const DOCK_X = 268;           // angler stands here
export const DECK_Y = 428;

// rarity: 0 common … 4 legendary. depth: preferred band 0 (surface) … 1 (deep).
// fight: 0..1 how hard it pulls. time: 'any' | 'dawn' | 'day' | 'dusk' | 'night'.
// pattern: 'plain' | 'stripes' | 'spots' | 'band' | 'rainbow' | 'koi'
export const SPECIES = [
  { id:'bluegill', name:'Bluegill',        rarity:0, minKg:0.1, maxKg:0.6,  value:6,   depth:0.25, fight:0.15, time:'day',   pattern:'band',    body:'#5b8a72', belly:'#d9e6b8', fin:'#3d6350', len:64 },
  { id:'perch',    name:'Yellow Perch',    rarity:0, minKg:0.2, maxKg:1.1,  value:9,   depth:0.4,  fight:0.2,  time:'day',   pattern:'stripes', body:'#c9a227', belly:'#f2e3ac', fin:'#b3541e', len:78 },
  { id:'crappie',  name:'Black Crappie',   rarity:0, minKg:0.3, maxKg:1.4,  value:12,  depth:0.5,  fight:0.25, time:'dusk',  pattern:'spots',   body:'#7d8b74', belly:'#e8ecd9', fin:'#55634e', len:84 },
  { id:'trout',    name:'Rainbow Trout',   rarity:1, minKg:0.4, maxKg:2.6,  value:22,  depth:0.35, fight:0.45, time:'dawn',  pattern:'rainbow', body:'#7fa3a1', belly:'#f4e9d8', fin:'#c96f8a', len:104 },
  { id:'bass',     name:'Largemouth Bass', rarity:1, minKg:0.5, maxKg:4.2,  value:28,  depth:0.45, fight:0.55, time:'any',   pattern:'band',    body:'#5f7d3a', belly:'#eef0d2', fin:'#42591f', len:118 },
  { id:'carp',     name:'Common Carp',     rarity:1, minKg:1.0, maxKg:7.5,  value:26,  depth:0.8,  fight:0.5,  time:'day',   pattern:'spots',   body:'#a87f3d', belly:'#e8d9ae', fin:'#7d5a24', len:126 },
  { id:'walleye',  name:'Walleye',         rarity:2, minKg:0.8, maxKg:5.0,  value:48,  depth:0.7,  fight:0.6,  time:'dusk',  pattern:'spots',   body:'#8a7a3a', belly:'#f0e8c8', fin:'#5e5224', len:122 },
  { id:'catfish',  name:'Channel Catfish', rarity:2, minKg:1.2, maxKg:9.0,  value:55,  depth:0.9,  fight:0.7,  time:'night', pattern:'plain',   body:'#5d6b7a', belly:'#d7dde2', fin:'#3e4a56', len:134 },
  { id:'pike',     name:'Northern Pike',   rarity:2, minKg:1.0, maxKg:8.0,  value:62,  depth:0.4,  fight:0.75, time:'dawn',  pattern:'spots',   body:'#6b7f35', belly:'#e6ebc4', fin:'#a33f2a', len:146 },
  { id:'salmon',   name:'Sockeye Salmon',  rarity:3, minKg:1.5, maxKg:6.5,  value:110, depth:0.55, fight:0.8,  time:'dawn',  pattern:'plain',   body:'#b04a3a', belly:'#f2d7c4', fin:'#6e7f3a', len:138 },
  { id:'sturgeon', name:'Lake Sturgeon',   rarity:3, minKg:4.0, maxKg:28.0, value:170, depth:0.95, fight:0.9,  time:'night', pattern:'band',    body:'#6e6257', belly:'#ddd3c2', fin:'#4c4238', len:168 },
  { id:'moonfish', name:'Moonfish',        rarity:3, minKg:0.3, maxKg:1.2,  value:150, depth:0.3,  fight:0.5,  time:'night', pattern:'spots',   body:'#9db8d9', belly:'#f4f8ff', fin:'#c9d9f2', len:82 },
  { id:'emberkoi', name:'Ember Koi',       rarity:4, minKg:1.0, maxKg:5.5,  value:320, depth:0.5,  fight:0.85, time:'dusk',  pattern:'koi',     body:'#e8e2d4', belly:'#fffaf0', fin:'#e06a2c', len:130 },
  { id:'goldenkoi',name:'Golden Koi',      rarity:4, minKg:1.5, maxKg:8.0,  value:750, depth:0.6,  fight:0.95, time:'any',   pattern:'koi',     body:'#e8b93a', belly:'#fff3c4', fin:'#c98f1a', len:142 },
];

export const RARITY_NAMES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLORS = ['#b8c4b0', '#7fd08a', '#5ab0e8', '#c07fe8', '#ffb02e'];

export const SHOP = [
  { id:'rod',  icon:'🎣', name:'Rod',  desc:['Bamboo rod','Carbon rod: +cast, +reel','Ember rod: ++cast, ++reel','Master rod: max control'],
    prices:[0, 120, 350, 800] },
  { id:'line', icon:'🧵', name:'Line', desc:['Twine line','Braided line: wider hook window','Fluoro line: tension headroom','Dragon line: near-unbreakable'],
    prices:[0, 100, 300, 700] },
  { id:'lure', icon:'🪱', name:'Lure', desc:['Bread crumbs','Worms: faster bites','Shiny spoon: rarer fish','Glow lure: legends stir'],
    prices:[0, 90, 280, 650] },
  { id:'boat', icon:'⛵', name:'Boat', desc:['Fish from the dock','Rowboat: +15% coin value','Sailboat: +30% coin value','Ember yacht: +50% coin value'],
    prices:[0, 250, 600, 1400] },
];

export const QUESTS = [
  { text:'Catch 3 fish',            kind:'any',     need:3,  reward:40 },
  { text:'Catch 2 Largemouth Bass', kind:'bass',    need:2,  reward:90 },
  { text:'Land a Rare (or better) fish', kind:'rarity2', need:1, reward:120 },
  { text:'Catch 5 fish at dusk or night', kind:'dark', need:5, reward:160 },
  { text:'Land an Epic (or better) fish', kind:'rarity3', need:1, reward:300 },
  { text:'Catch 15 fish in total',  kind:'total15', need:15, reward:350 },
  { text:'Land a Legendary fish',   kind:'rarity4', need:1, reward:1000 },
];

// Sky / water palettes keyed by hour; paletteFor() interpolates between neighbours.
const KEYS = [
  { h:0,  skyTop:'#0b1026', skyMid:'#16204a', skyBot:'#2a3560', water:'#12283f', deep:'#081726', sun:'#e8ecf5', glow:0.25, dark:1 },
  { h:5,  skyTop:'#1c2447', skyMid:'#4a3a63', skyBot:'#c96f4a', water:'#1d3a52', deep:'#0d2033', sun:'#ffb37a', glow:0.7,  dark:0.55 },
  { h:7,  skyTop:'#5a86b8', skyMid:'#e8a06a', skyBot:'#ffd9a0', water:'#2a5a72', deep:'#14344a', sun:'#ffd9a0', glow:1,    dark:0.12 },
  { h:10, skyTop:'#3a7bd5', skyMid:'#7ab8e8', skyBot:'#cfeaf5', water:'#2a7a9e', deep:'#17506e', sun:'#fff3c4', glow:0.9,  dark:0 },
  { h:15, skyTop:'#3570c4', skyMid:'#6aa8e0', skyBot:'#d8eef2', water:'#287294', deep:'#154a66', sun:'#fff0b8', glow:0.9,  dark:0 },
  { h:18, skyTop:'#4a5a9e', skyMid:'#e07a4a', skyBot:'#ffb37a', water:'#2a4a68', deep:'#122c44', sun:'#ff9a4a', glow:1,    dark:0.2 },
  { h:20, skyTop:'#141c3d', skyMid:'#3a2f5e', skyBot:'#8a4a5e', water:'#16283f', deep:'#0a1826', sun:'#e8ecf5', glow:0.4,  dark:0.8 },
  { h:24, skyTop:'#0b1026', skyMid:'#16204a', skyBot:'#2a3560', water:'#12283f', deep:'#081726', sun:'#e8ecf5', glow:0.25, dark:1 },
];

function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mix(a, b, t) {
  const A = hexRgb(a), B = hexRgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function paletteFor(hour) {
  const h = ((hour % 24) + 24) % 24;
  let a = KEYS[0], b = KEYS[KEYS.length - 1];
  for (let i = 0; i < KEYS.length - 1; i++) {
    if (h >= KEYS[i].h && h <= KEYS[i + 1].h) { a = KEYS[i]; b = KEYS[i + 1]; break; }
  }
  const t = b.h === a.h ? 0 : (h - a.h) / (b.h - a.h);
  const out = {};
  for (const k of ['skyTop', 'skyMid', 'skyBot', 'water', 'deep', 'sun']) out[k] = mix(a[k], b[k], t);
  out.glow = a.glow + (b.glow - a.glow) * t;
  out.dark = a.dark + (b.dark - a.dark) * t;
  return out;
}

export function phaseName(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 5 && h < 8) return 'Dawn';
  if (h >= 8 && h < 17) return 'Day';
  if (h >= 17 && h < 20) return 'Dusk';
  return 'Night';
}

export function fmtClock(hour) {
  const h = Math.floor(((hour % 24) + 24) % 24);
  const m = Math.floor((((hour % 24) + 24) % 24 - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
