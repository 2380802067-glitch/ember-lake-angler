// Ember Lake Angler — boot, input and the simulation loop.
// Screens: title -> play. Play phases: idle -> charging -> flying -> waiting -> bite
// -> reeling -> catchcard -> idle. Panels (shop / journal / help) overlay play.
// ?seed=N fixes the RNG. ?shot=title|bite|reel|catch stages a scene for screenshots.
import { W, H, WATER_Y, SPECIES, SHOP, phaseName } from './data.js';
import { createState, currentQuest, toast, say, burst } from './state.js';
import { draw, rodTip } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const s = createState(seed);
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function paint() {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a1420';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  draw(ctx, s);
}

function announce(msg) { if (status) status.textContent = msg; }

// ------------------------------------------------------------------ helpers
function pickSpecies() {
  const phase = phaseName(s.hour).toLowerCase(); // dawn|day|dusk|night
  const lure = s.upgrades.lure;
  const distFrac = Math.max(0, Math.min(1, (s.bobber.x - 420) / 760));
  let total = 0;
  const weights = SPECIES.map((sp) => {
    let w = [26, 15, 7.5, 3.2, 1.1][sp.rarity];
    if (sp.time === phase) w *= 3.2;
    else if (sp.time === 'any') w *= 1.15;
    else w *= 0.16;
    w *= 1 + lure * sp.rarity * 0.55;                       // better lures stir rarer fish
    w *= 0.55 + distFrac * (0.4 + sp.depth);                // far/deep casts favour deep fish
    if (s.weather === 'rain') w *= 1 + sp.rarity * 0.22;    // rain wakes the big ones
    total += w;
    return w;
  });
  let roll = s.rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

function biteDelay() {
  const phase = phaseName(s.hour);
  let base = 2.2 + s.rng() * 4.2;
  if (phase === 'Dawn' || phase === 'Dusk') base *= 0.62;
  if (phase === 'Night') base *= 0.85;
  if (s.weather === 'rain') base *= 0.7;
  base *= 1 - s.upgrades.lure * 0.14;
  return Math.max(0.9, base);
}

function startCast() {
  const tip = rodTip(s);
  const a = (s.angle * Math.PI) / 180;
  const speed = 330 + s.power * (430 + s.upgrades.rod * 55);
  s.bobber.x = tip.x; s.bobber.y = tip.y;
  s.bobber.vx = Math.cos(a) * speed + s.wind * 55;
  s.bobber.vy = -Math.sin(a) * speed;
  s.bobber.landed = false;
  s.phase = 'flying';
  s.castT = 0;
  s.stats.casts++;
  sfx.cast();
}

function landBobber() {
  s.bobber.landed = true;
  s.bobber.y = WATER_Y + 2;
  s.castDist = Math.max(0, Math.round((s.bobber.x - 360) / 9));
  s.phase = 'waiting';
  s.waitTimer = biteDelay();
  s.nibbleTimer = 0.8 + s.rng() * 1.6;
  burst(s, s.bobber.x, WATER_Y, 22, 'rgba(220,242,255,0.95)', 150, 460, 3);
  s.splashes.push({ x: s.bobber.x, life: 0.6 });
  sfx.splash();
  say(s, s.castDist > 72 ? `Long cast — ${s.castDist}m! Deep water…` : `Cast ${s.castDist}m out.`, 1.8);
  // nearby shadows drift toward the bobber
  for (const f of s.fish) f.interested = Math.max(0, 1 - Math.abs(f.x - s.bobber.x) / 520);
}

function triggerBite() {
  s.phase = 'bite';
  s.biteWindow = 0.78 + s.upgrades.line * 0.16;
  s.biteTimer = s.biteWindow;
  s.biteAt = s.t;
  burst(s, s.bobber.x, WATER_Y, 16, 'rgba(220,242,255,0.95)', 120, 420, 2.6);
  sfx.bite();
  announce('Bite! Hook now!');
}

function hookFish() {
  const reaction = s.t - (s.biteAt ?? s.t);
  const perfect = reaction <= 0.28;
  const sp = pickSpecies();
  const sizeRoll = Math.pow(s.rng(), 1.35);
  const kg = sp.minKg + sizeRoll * (sp.maxKg - sp.minKg);
  s.hooked = {
    sp, kg, perfect,
    x: s.bobber.x, y: WATER_Y + 34 + sp.depth * 90,
    dist: Math.max(18, (s.bobber.x - 360) / 9),
    stamina: 0.55 + sp.fight * 0.85 + sizeRoll * 0.35,
    tension: 26, surge: 0, surgeTimer: 1.1 + s.rng() * 1.4,
    reelClickT: 0,
  };
  s.phase = 'reeling';
  s.stats.hooks++;
  if (perfect) {
    s.combo++;
    s.bestCombo = Math.max(s.bestCombo, s.combo);
    s.stats.perfects++;
    s.flash = 0.7;
    toast(s, `✨ PERFECT HOOK! Combo x${s.combo}`, '#ffd23a');
  } else {
    s.combo = 0;
  }
  burst(s, s.bobber.x, WATER_Y, 30, 'rgba(220,242,255,0.95)', 190, 480, 3.2);
  s.shake = 0.5;
  sfx.hook(perfect);
  sfx.splash(true);
  announce(`Hooked a ${sp.name}! Reel it in.`);
}

function loseFish(reason) {
  if (reason === 'snap') {
    s.stats.snaps++;
    toast(s, '💥 The line snapped!', '#ff8a7a');
    say(s, 'Too much tension — ease off during surges.', 2.6);
    sfx.snap();
    s.shake = 0.9;
  } else {
    s.stats.escaped++;
    toast(s, '🐟 It slipped the hook…', '#bcd8f2');
    sfx.escape();
  }
  s.combo = 0;
  s.hooked = null;
  s.phase = 'idle';
  s.power = 0;
}

function landFish() {
  const hk = s.hooked;
  const boatBonus = 1 + s.upgrades.boat * 0.15;
  const sizeFrac = (hk.kg - hk.sp.minKg) / Math.max(0.01, hk.sp.maxKg - hk.sp.minKg);
  let value = Math.round(hk.sp.value * (0.55 + sizeFrac * 1.15) * boatBonus);
  if (hk.perfect) value = Math.round(value * (1.25 + Math.min(4, s.combo) * 0.08));
  const rec = s.journal[hk.sp.id];
  const isNew = !rec;
  const isRecord = !!rec && hk.kg > rec.bestKg;
  s.journal[hk.sp.id] = {
    count: (rec?.count ?? 0) + 1,
    bestKg: Math.max(rec?.bestKg ?? 0, hk.kg),
  };
  s.coins += value;
  s.score += value * (hk.sp.rarity + 1) + (hk.perfect ? 60 : 0);
  s.totalCaught++;
  s.lastCatch = { sp: hk.sp, kg: hk.kg, value, perfect: hk.perfect, isNew, isRecord };
  s.hooked = null;
  s.phase = 'catchcard';
  s.flash = hk.sp.rarity >= 3 ? 0.9 : 0.4;
  burst(s, 430, WATER_Y - 30, 46, '#ffd23a', 220, 380, 3.4);
  burst(s, 430, WATER_Y - 30, 30, 'rgba(220,242,255,0.95)', 260, 500, 3);
  sfx.catchJingle(hk.sp.rarity);
  sfx.coin();
  announce(`Caught a ${hk.sp.name}, ${hk.kg.toFixed(2)} kilograms, sold for ${value} coins.`);
  updateQuest(hk);
}

function updateQuest(hk) {
  const q = currentQuest(s);
  if (!q) return;
  const phase = phaseName(s.hour);
  let gained = 0;
  if (q.kind === 'any') gained = 1;
  else if (q.kind === 'bass' && hk.sp.id === 'bass') gained = 1;
  else if (q.kind === 'rarity2' && hk.sp.rarity >= 2) gained = 1;
  else if (q.kind === 'rarity3' && hk.sp.rarity >= 3) gained = 1;
  else if (q.kind === 'rarity4' && hk.sp.rarity >= 4) gained = 1;
  else if (q.kind === 'dark' && (phase === 'Dusk' || phase === 'Night')) gained = 1;
  else if (q.kind === 'total15') gained = 1;
  if (!gained) return;
  s.questProgress += gained;
  if (s.questProgress >= q.need) {
    s.coins += q.reward;
    toast(s, `⭐ Quest complete! +${q.reward}¢`, '#ffd23a');
    sfx.quest();
    s.questIdx++;
    s.questProgress = s.questIdx < 7 && currentQuest(s)?.kind === 'total15' ? s.totalCaught : 0;
    const next = currentQuest(s);
    if (next) setTimeout(() => toast(s, `⭐ New quest: ${next.text}`, '#ffe9b0'), 900);
  }
}

function buy(index) {
  const item = SHOP[index];
  if (!item) return;
  const lvl = s.upgrades[item.id];
  if (lvl >= 3) { toast(s, `${item.name} is already max level.`, '#bcd8f2'); return; }
  const price = item.prices[lvl + 1];
  if (s.coins < price) {
    toast(s, `Need ${price}¢ for ${item.name} Lv${lvl + 1} — you have ${s.coins}¢.`, '#ff8a7a');
    sfx.escape();
    return;
  }
  s.coins -= price;
  s.upgrades[item.id]++;
  toast(s, `${item.icon} ${item.name} upgraded to Lv${lvl + 1}!`, '#7fd08a');
  sfx.buy();
}

// ------------------------------------------------------------------ update
function update(dt) {
  s.t += dt;
  s.flash = Math.max(0, s.flash - dt * 1.8);
  s.shake = Math.max(0, s.shake - dt * 2.4);
  if (s.messageTimer > 0) s.messageTimer -= dt;
  for (const tst of s.toasts) tst.life -= dt;
  s.toasts = s.toasts.filter((t) => t.life > 0);
  for (const p of s.particles) {
    p.life -= dt;
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  s.particles = s.particles.filter((p) => p.life > 0);

  // ambient fish swim; interested ones gather under the bobber
  for (const f of s.fish) {
    let target = null;
    if ((s.phase === 'waiting' || s.phase === 'bite') && f.interested > 0.25) target = s.bobber.x;
    if (target !== null) {
      const dx = target - f.x;
      f.dir = dx >= 0 ? 1 : -1;
      f.x += Math.max(-1, Math.min(1, dx / 60)) * (26 + f.interested * 40) * dt;
      f.depth += ((0.22 + f.sp.depth * 0.4) - f.depth) * dt * 0.7;
    } else {
      f.x += f.dir * f.speed * dt;
      if (f.x > 1230) f.dir = -1;
      if (f.x < 390) f.dir = 1;
      if (s.rng() < dt * 0.05) f.dir *= -1;
    }
  }

  if (s.screen !== 'play' || s.paused || s.panel) return;

  // clock + weather
  s.hour = (s.hour + dt / 20) % 24;             // 1 game hour per 20 s
  s.weatherTimer -= dt;
  if (s.weatherTimer <= 0) {
    s.weatherTimer = 38 + s.rng() * 30;
    const roll = s.rng();
    s.weather = roll < 0.55 ? 'calm' : roll < 0.8 ? 'rain' : 'wind';
    s.wind = s.weather === 'wind' ? (s.rng() < 0.5 ? -1 : 1) * (0.5 + s.rng() * 0.8) : 0;
    if (s.weather === 'rain') toast(s, '🌧 Rain rolls in — fish are waking up!', '#bcd8f2');
    else if (s.weather === 'wind') toast(s, `💨 Wind picks up ${s.wind > 0 ? '→' : '←'} — mind your cast!`, '#bcd8f2');
    else toast(s, '☀ The lake calms.', '#ffe9b0');
  }

  const held = s.chargeHeld;
  switch (s.phase) {
    case 'idle':
      s.rodBend *= 0.9;
      break;
    case 'charging': {
      s.power += s.powerDir * dt * 0.85;
      if (s.power >= 1) { s.power = 1; s.powerDir = -1; }
      if (s.power <= 0) { s.power = 0; s.powerDir = 1; }
      break;
    }
    case 'flying': {
      s.castT += dt;
      s.bobber.vy += 620 * dt;
      s.bobber.vx += s.wind * 130 * dt;
      s.bobber.x += s.bobber.vx * dt;
      s.bobber.y += s.bobber.vy * dt;
      if (s.bobber.x > 1246) { s.bobber.x = 1246; s.bobber.vx = 0; }
      if (s.bobber.y >= WATER_Y + 2 && s.bobber.vy > 0) {
        if (s.bobber.x < 392) { // plopped by the dock
          say(s, 'Too soft — hold longer for more power.', 2);
          s.phase = 'idle'; s.power = 0;
          burst(s, s.bobber.x, WATER_Y, 12, 'rgba(220,242,255,0.9)', 100, 420, 2.6);
          sfx.splash();
        } else landBobber();
      }
      break;
    }
    case 'waiting': {
      s.bobber.y = WATER_Y + 2 + Math.sin(s.t * 2.6) * 2.4;
      s.waitTimer -= dt;
      s.nibbleTimer -= dt;
      if (s.nibbleTimer <= 0 && s.waitTimer > 0.7) {
        s.nibbleTimer = 1 + s.rng() * 2.2;
        s.bobber.y += 5;
        burst(s, s.bobber.x, WATER_Y, 6, 'rgba(220,242,255,0.85)', 70, 380, 2.2);
        sfx.nibble();
      }
      if (s.waitTimer <= 0) triggerBite();
      break;
    }
    case 'bite': {
      s.bobber.y = WATER_Y + 7 + Math.sin(s.t * 14) * 2;
      s.biteTimer -= dt;
      if (s.biteTimer <= 0) {
        toast(s, 'Too slow — it got away!', '#ff8a7a');
        s.combo = 0;
        s.phase = 'idle';
        s.power = 0;
        sfx.escape();
      }
      break;
    }
    case 'reeling': {
      const hk = s.hooked;
      hk.surgeTimer -= dt;
      if (hk.surgeTimer <= 0) {
        hk.surge = 0.65 + s.rng() * 0.6;
        hk.surgeTimer = 1.6 + s.rng() * 2.0;
        if (hk.surge > 0.85) { sfx.surge(); burst(s, hk.x, WATER_Y, 18, 'rgba(220,242,255,0.9)', 160, 460, 3); }
      }
      hk.surge = Math.max(0, hk.surge - dt * 0.85);
      const rodPower = 1 + s.upgrades.rod * 0.22;
      const lineCap = 100 + s.upgrades.line * 14;
      if (held) {
        hk.tension += (9 + hk.sp.fight * 19 + hk.surge * 34) * dt / (1 + s.upgrades.line * 0.16);
        hk.dist -= (10 * rodPower) * dt * (hk.tension > 82 ? 0.45 : 1);
        hk.stamina -= dt * (0.065 + hk.sp.fight * 0.05) * rodPower;
        hk.reelClickT -= dt;
        if (hk.reelClickT <= 0) { hk.reelClickT = 0.09; sfx.reelClick(); }
      } else {
        hk.tension -= 44 * dt;
        hk.dist += (1.6 + hk.surge * 5.5) * dt;      // it runs while you rest
        hk.stamina -= dt * 0.012;
      }
      hk.tension = Math.max(4, hk.tension);
      s.rodBend = Math.min(1, hk.tension / 100);
      // fish position follows distance, thrashing near the surface
      const targetX = 392 + hk.dist * 9;
      hk.x += (targetX - hk.x) * Math.min(1, dt * 3.2);
      hk.y = WATER_Y + 30 + hk.sp.depth * 80 - hk.surge * 34 + Math.sin(s.t * 5.2) * 7;
      if (hk.surge > 0.5 && s.rng() < dt * 14) {
        burst(s, hk.x, WATER_Y, 3, 'rgba(220,242,255,0.9)', 150, 460, 2.6);
      }
      if (hk.tension >= lineCap) loseFish('snap');
      else if (hk.dist <= 2.2 || hk.stamina <= 0) landFish();
      else if (hk.dist > 104) loseFish('escape');
      break;
    }
    default:
      break;
  }
}

// ------------------------------------------------------------------ input
function press() {
  if (s.screen === 'title') {
    s.screen = 'play';
    sfx.ui();
    announce('Fishing. Hold to charge your cast.');
    return;
  }
  if (s.panel || s.paused) return;
  if (s.phase === 'idle') {
    s.phase = 'charging';
    s.power = 0;
    s.powerDir = 1;
    s.chargeHeld = true;
  } else if (s.phase === 'bite') {
    s.chargeHeld = true;
    hookFish();
  } else if (s.phase === 'reeling') {
    s.chargeHeld = true;
  } else if (s.phase === 'catchcard') {
    s.phase = 'idle';
    s.power = 0;
    sfx.ui();
  }
}

function release() {
  if (s.phase === 'charging' && s.chargeHeld) {
    s.chargeHeld = false;
    startCast();
    return;
  }
  s.chargeHeld = false;
}

function togglePanel(name) {
  if (s.screen !== 'play' || s.phase === 'catchcard') return;
  s.panel = s.panel === name ? null : name;
  s.chargeHeld = false;
  sfx.ui();
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) {
    if (e.code === 'Space') e.preventDefault();
    return;
  }
  switch (e.code) {
    case 'Space': e.preventDefault(); press(); break;
    case 'ArrowLeft': case 'KeyA': s.angle = Math.max(24, s.angle - 3); break;
    case 'ArrowRight': case 'KeyD': s.angle = Math.min(72, s.angle + 3); break;
    case 'KeyB': togglePanel('shop'); break;
    case 'KeyJ': togglePanel('journal'); break;
    case 'KeyH': togglePanel('help'); break;
    case 'KeyP': if (s.screen === 'play') { s.paused = !s.paused; sfx.ui(); } break;
    case 'KeyM': setMuted(!isMuted()); toast(s, isMuted() ? '🔇 Sound off' : '🔊 Sound on', '#bcd8f2'); break;
    case 'Escape': s.panel = null; s.paused = false; break;
    case 'Digit1': case 'Digit2': case 'Digit3': case 'Digit4':
      if (s.panel === 'shop') buy(Number(e.code.slice(-1)) - 1);
      break;
    default: break;
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') release();
});

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  return {
    x: (e.clientX - rect.left - (rect.width - W * scale) / 2) / scale,
    y: (e.clientY - rect.top - (rect.height - H * scale) / 2) / scale,
  };
}

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  canvas.setPointerCapture?.(e.pointerId);
  const p = canvasPos(e);
  if (s.panel === 'shop') {
    // shop rows: py=92, rows start 204, each 98 tall
    const row = Math.floor((p.y - 204) / 98);
    if (row >= 0 && row < 4 && p.x > W / 2 - 440 && p.x < W / 2 + 440) buy(row);
    return;
  }
  if (s.panel) { s.panel = null; return; }
  // top-right HUD buttons
  if (s.screen === 'play' && p.y > 12 && p.y < 62) {
    const idx = Math.floor((p.x - (W - 18 - 4 * 118)) / 118);
    if (idx >= 0 && idx < 4) {
      if (idx === 3) { s.paused = !s.paused; sfx.ui(); }
      else togglePanel(['shop', 'journal', 'help'][idx]);
      return;
    }
  }
  press();
});
canvas.addEventListener('pointerup', (e) => { e.preventDefault(); release(); });
canvas.addEventListener('pointercancel', () => release());

// ------------------------------------------------------------------ shots
function stageShot(name) {
  s.screen = name === 'title' ? 'title' : 'play';
  s.t = 12.4;
  if (name === 'title') { s.hour = 7.15; s.phase = 'charging'; s.power = 0.62; }
  if (name === 'bite') {
    s.hour = 18.6; s.weather = 'rain';
    s.coins = 342; s.score = 1280; s.combo = 2; s.totalCaught = 9;
    s.upgrades = { rod: 1, line: 1, lure: 1, boat: 1 };
    s.phase = 'bite';
    s.bobber = { x: 892, y: WATER_Y + 6, vx: 0, vy: 0, landed: true, bob: 0 };
    s.biteWindow = 0.95; s.biteTimer = 0.62;
    s.journal = { perch: { count: 3, bestKg: 0.9 }, bass: { count: 2, bestKg: 2.4 }, trout: { count: 1, bestKg: 1.8 } };
    s.questIdx = 1; s.questProgress = 1;
  }
  if (name === 'reel') {
    s.hour = 10.4; s.weather = 'calm';
    s.coins = 518; s.score = 2940; s.combo = 3; s.totalCaught = 14;
    s.upgrades = { rod: 2, line: 2, lure: 2, boat: 1 };
    s.phase = 'reeling';
    const sp = SPECIES.find((f) => f.id === 'pike');
    s.hooked = { sp, kg: 5.8, perfect: true, x: 806, y: WATER_Y + 26, dist: 46, stamina: 0.42, tension: 74, surge: 0.8, surgeTimer: 1, reelClickT: 0 };
    s.rodBend = 0.74;
    s.questIdx = 2; s.questProgress = 0;
  }
  if (name === 'catch') {
    s.hour = 19.1;
    s.coins = 906; s.score = 5120; s.combo = 3; s.totalCaught = 18;
    s.upgrades = { rod: 2, line: 2, lure: 2, boat: 2 };
    s.phase = 'catchcard';
    const sp = SPECIES.find((f) => f.id === 'emberkoi');
    s.lastCatch = { sp, kg: 3.42, value: 486, perfect: true, isNew: true, isRecord: false };
    s.questIdx = 4; s.questProgress = 0;
  }
  paint();
  window.__shotReady = true;
}

const shot = params.get('shot');
if (shot) {
  stageShot(shot);
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!s.paused) update(dt);
    else { s.t += dt; }
    paint();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
