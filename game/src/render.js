// Ember Lake Angler — all canvas painting. draw(ctx, state) is pure: it reads state and
// paints a 1280x720 logical scene. The browser loop and the screenshot renderer share it.
import { W, H, WATER_Y, DOCK_X, DECK_Y, SPECIES, SHOP, RARITY_NAMES, RARITY_COLORS, paletteFor, phaseName, fmtClock } from './data.js';
import { currentQuest } from './state.js';

const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 600, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function shadowText(ctx, str, x, y, size, color, align = 'center', weight = 800) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

// ---------------------------------------------------------------- fish art
export function drawFish(ctx, x, y, len, dir, sp, opts = {}) {
  const { silhouette = false, alpha = 1, wiggle = 0, glow = false } = opts;
  const hgt = len * (sp.id === 'pike' ? 0.24 : sp.id === 'moonfish' ? 0.52 : 0.34);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  ctx.rotate(Math.sin(wiggle) * 0.06);
  if (glow) { ctx.shadowColor = '#ffcf5a'; ctx.shadowBlur = 26; }
  const body = silhouette ? 'rgba(10,26,40,0.72)' : sp.body;
  const belly = silhouette ? body : sp.belly;
  const fin = silhouette ? body : sp.fin;
  const wag = Math.sin(wiggle * 2.2) * len * 0.05;

  // tail
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.62, -hgt * 0.75 + wag, -len * 0.66, -hgt * 0.85 + wag);
  ctx.quadraticCurveTo(-len * 0.56, 0, -len * 0.66, hgt * 0.85 + wag);
  ctx.quadraticCurveTo(-len * 0.62, hgt * 0.75 + wag, -len * 0.42, 0);
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.95, len * 0.2, -hgt * 0.4);
  ctx.quadraticCurveTo(0, -hgt * 0.3, -len * 0.18, -hgt * 0.42);
  ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  g.addColorStop(0, body);
  g.addColorStop(0.62, body);
  g.addColorStop(1, belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.1, -hgt * 0.58, len * 0.28, -hgt * 0.34);
  ctx.quadraticCurveTo(len * 0.5, -hgt * 0.12, len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.5, hgt * 0.14, len * 0.26, hgt * 0.36);
  ctx.quadraticCurveTo(-len * 0.1, hgt * 0.58, -len * 0.46, 0);
  ctx.fill();
  ctx.shadowBlur = 0;

  if (!silhouette) {
    ctx.save();
    ctx.clip(); // patterns stay inside the body
    if (sp.pattern === 'stripes') {
      ctx.fillStyle = 'rgba(40,50,30,0.55)';
      for (let i = 0; i < 5; i++) {
        const sx = -len * 0.3 + i * len * 0.15;
        ctx.beginPath();
        ctx.moveTo(sx, -hgt * 0.55);
        ctx.lineTo(sx + len * 0.055, -hgt * 0.55);
        ctx.lineTo(sx - len * 0.02, hgt * 0.3);
        ctx.lineTo(sx - len * 0.075, hgt * 0.3);
        ctx.fill();
      }
    } else if (sp.pattern === 'spots') {
      ctx.fillStyle = 'rgba(255,250,230,0.5)';
      for (let i = 0; i < 16; i++) {
        const px = -len * 0.38 + ((i * 37) % 80) / 100 * len * 0.85;
        const py = -hgt * 0.34 + ((i * 53) % 60) / 100 * hgt * 0.8;
        ctx.beginPath(); ctx.arc(px, py, len * 0.022, 0, 7); ctx.fill();
      }
    } else if (sp.pattern === 'band') {
      ctx.fillStyle = 'rgba(30,45,35,0.45)';
      ctx.beginPath();
      ctx.ellipse(-len * 0.02, 0, len * 0.42, hgt * 0.16, 0, 0, 7);
      ctx.fill();
    } else if (sp.pattern === 'rainbow') {
      const rg = ctx.createLinearGradient(-len / 2, 0, len / 2, 0);
      rg.addColorStop(0, 'rgba(90,160,90,0)');
      rg.addColorStop(0.5, 'rgba(230,90,130,0.75)');
      rg.addColorStop(1, 'rgba(90,160,90,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(-len / 2, -hgt * 0.13, len, hgt * 0.26);
      ctx.fillStyle = 'rgba(40,50,50,0.5)';
      for (let i = 0; i < 18; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.4 + ((i * 29) % 85) / 100 * len * 0.9, -hgt * 0.36 + ((i * 41) % 55) / 100 * hgt * 0.7, len * 0.014, 0, 7);
        ctx.fill();
      }
    } else if (sp.pattern === 'koi') {
      ctx.fillStyle = sp.id === 'goldenkoi' ? 'rgba(255,250,220,0.65)' : 'rgba(224,106,44,0.85)';
      const blobs = [[-0.28, -0.12, 0.16], [-0.02, 0.1, 0.13], [0.22, -0.16, 0.11], [0.05, -0.28, 0.09]];
      for (const [bx, by, br] of blobs) {
        ctx.beginPath();
        ctx.ellipse(bx * len, by * hgt * 1.6, br * len, br * len * 0.62, 0.4, 0, 7);
        ctx.fill();
      }
    }
    // scale sheen
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.ellipse(len * 0.05, -hgt * 0.26, len * 0.34, hgt * 0.16, -0.08, 0, 7);
    ctx.fill();
    ctx.restore();
    // gill + pectoral fin
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = Math.max(1.4, len * 0.016);
    ctx.beginPath();
    ctx.arc(len * 0.24, 0, hgt * 0.34, -1.15, 1.15);
    ctx.stroke();
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(len * 0.14, hgt * 0.16);
    ctx.quadraticCurveTo(len * 0.02, hgt * 0.62, -len * 0.1, hgt * 0.58);
    ctx.quadraticCurveTo(len * 0.02, hgt * 0.3, len * 0.14, hgt * 0.16);
    ctx.fill();
    // eye + mouth
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.13, len * 0.045, 0, 7); ctx.fill();
    ctx.fillStyle = '#16202a';
    ctx.beginPath(); ctx.arc(len * 0.375, -hgt * 0.13, len * 0.026, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(len * 0.385, -hgt * 0.17, len * 0.01, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = Math.max(1.2, len * 0.013);
    ctx.beginPath();
    ctx.arc(len * 0.47, hgt * 0.05, len * 0.035, 0.4, 2.2);
    ctx.stroke();
    if (sp.id === 'catfish') { // whiskers
      ctx.strokeStyle = 'rgba(230,238,244,0.85)';
      ctx.lineWidth = 2;
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.48, hgt * 0.06);
        ctx.quadraticCurveTo(len * 0.62, hgt * 0.06 + sgn * hgt * 0.22, len * 0.7, hgt * 0.02 + sgn * hgt * 0.4);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- scenery
function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2.4 * s, y - 14 * s, 4.8 * s, 14 * s);
  for (let i = 0; i < 3; i++) {
    const wdt = (30 - i * 7) * s;
    const top = y - (26 + i * 20) * s;
    ctx.beginPath();
    ctx.moveTo(x - wdt / 2, top + 24 * s);
    ctx.lineTo(x, top);
    ctx.lineTo(x + wdt / 2, top + 24 * s);
    ctx.closePath();
    ctx.fill();
  }
}

function drawSky(ctx, s, pal) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, pal.skyTop);
  g.addColorStop(0.55, pal.skyMid);
  g.addColorStop(1, pal.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WATER_Y + 2);

  if (pal.dark > 0.25) {
    for (const st of s.stars) {
      const a = (pal.dark - 0.2) * (0.55 + 0.45 * Math.sin(s.t * 1.7 + st.tw));
      ctx.fillStyle = `rgba(255,255,255,${Math.max(0, a).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 7); ctx.fill();
    }
  }

  // sun / moon travelling an arc
  const dayT = (s.hour - 6) / 12;                       // 0 at 06:00, 1 at 18:00
  const isDay = dayT >= -0.06 && dayT <= 1.06;
  const arcT = isDay ? Math.max(0, Math.min(1, dayT)) : (((s.hour + 6) % 24) / 12);
  const sx = 130 + arcT * (W - 260);
  const sy = WATER_Y - 46 - Math.sin(arcT * Math.PI) * 300;
  const glowR = isDay ? 150 : 84;
  const gg = ctx.createRadialGradient(sx, sy, 4, sx, sy, glowR);
  gg.addColorStop(0, isDay ? 'rgba(255,214,140,0.85)' : 'rgba(210,222,248,0.5)');
  gg.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = gg;
  ctx.fillRect(sx - glowR, sy - glowR, glowR * 2, glowR * 2);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sx, sy, isDay ? 34 : 25, 0, 7); ctx.fill();
  if (!isDay) { // crescent shadow + craters
    ctx.fillStyle = pal.skyMid;
    ctx.beginPath(); ctx.arc(sx + 11, sy - 6, 21, 0, 7); ctx.fill();
  }
  s._sunX = sx; s._sunY = sy; s._isDay = isDay;

  // clouds
  for (const c of s.clouds) {
    const cx = ((c.x + s.t * c.v) % (W + 260)) - 130;
    ctx.save();
    ctx.translate(cx, c.y);
    ctx.scale(c.s, c.s * 0.62);
    ctx.fillStyle = pal.dark > 0.5 ? 'rgba(40,48,80,0.75)' : 'rgba(255,252,248,0.88)';
    for (const [ox, oy, r] of [[0, 0, 34], [30, 6, 26], [-32, 8, 24], [8, -14, 24]]) {
      ctx.beginPath(); ctx.arc(ox, oy, r, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  // birds (daytime)
  if (pal.dark < 0.45) {
    ctx.strokeStyle = 'rgba(30,40,55,0.75)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (const b of s.birds) {
      const bx = ((b.x + s.t * b.v) % (W + 120)) - 60;
      const by = b.y + Math.sin(s.t * 0.9 + b.phase) * 7;
      const flap = Math.sin(s.t * 7 + b.phase) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
      ctx.stroke();
    }
  }
}

function drawMountains(ctx, s, pal) {
  const far = pal.dark > 0.5 ? '#232c52' : '#7d94b8';
  const near = pal.dark > 0.5 ? '#182242' : '#4d6d8f';
  const ridge = (base, amp, seed, color, snow) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, WATER_Y);
    const peaks = [];
    for (let x = 0; x <= W; x += 80) {
      const y = base - (Math.sin(x * 0.004 + seed) * 0.5 + 0.5) * amp - Math.sin(x * 0.013 + seed * 2) * amp * 0.22;
      peaks.push([x, y]);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, WATER_Y);
    ctx.closePath();
    ctx.fill();
    if (snow) {
      ctx.fillStyle = pal.dark > 0.5 ? 'rgba(220,228,248,0.8)' : 'rgba(255,255,255,0.92)';
      for (let i = 1; i < peaks.length - 1; i++) {
        const [x, y] = peaks[i];
        if (y < peaks[i - 1][1] && y < peaks[i + 1][1] && y < base - amp * 0.55) {
          ctx.beginPath();
          ctx.moveTo(x - 26, y + 30);
          ctx.lineTo(x, y);
          ctx.lineTo(x + 26, y + 30);
          ctx.lineTo(x + 9, y + 20);
          ctx.lineTo(x, y + 27);
          ctx.lineTo(x - 10, y + 19);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  };
  ridge(WATER_Y - 96, 210, 1.7, far, true);
  ridge(WATER_Y - 40, 130, 4.2, near, false);

  // pine shore line
  const shore = pal.dark > 0.5 ? '#0e1c2c' : '#23483a';
  ctx.fillStyle = shore;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, WATER_Y - 16 - Math.sin(x * 0.01 + 2) * 9);
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 34; i++) {
    const x = 14 + i * 38 + Math.sin(i * 12.9898) * 9;
    const sc = 0.75 + ((i * 37) % 10) / 14;
    pine(ctx, x, WATER_Y - 12 - Math.sin(x * 0.01 + 2) * 9, sc, shore);
  }
}

function drawWater(ctx, s, pal) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, pal.water);
  g.addColorStop(0.35, pal.water);
  g.addColorStop(1, pal.deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // sun glitter path
  if (s._sunX !== undefined) {
    ctx.save();
    for (let i = 0; i < 46; i++) {
      const yy = WATER_Y + 6 + i * 5.6;
      const spread = 16 + i * 2.6;
      const xx = s._sunX + Math.sin(i * 12.9 + s.t * 2.1) * spread * 0.55;
      const wdt = 12 + ((i * 29) % 34) * (0.6 + i / 46);
      ctx.fillStyle = s._isDay
        ? `rgba(255,205,130,${(0.34 * pal.glow * (1 - i / 52)).toFixed(3)})`
        : `rgba(205,220,250,${(0.3 * (1 - i / 52)).toFixed(3)})`;
      rr(ctx, xx - wdt / 2, yy, wdt, 2.6, 1.3);
      ctx.fill();
    }
    ctx.restore();
  }

  // light rays under the surface
  if (pal.dark < 0.6) {
    ctx.save();
    ctx.globalAlpha = 0.07 * (1 - pal.dark);
    ctx.fillStyle = '#fff6d8';
    for (let i = 0; i < 5; i++) {
      const x = 480 + i * 170 + Math.sin(s.t * 0.4 + i) * 18;
      ctx.beginPath();
      ctx.moveTo(x, WATER_Y);
      ctx.lineTo(x + 52, WATER_Y);
      ctx.lineTo(x + 150, H);
      ctx.lineTo(x + 30, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // lake bed: rocks + weed
  ctx.fillStyle = pal.dark > 0.5 ? '#0a1a28' : '#173d52';
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 60) ctx.lineTo(x, H - 22 - Math.sin(x * 0.008 + 1) * 13);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 16; i++) {
    const x = 360 + i * 58 + Math.sin(i * 7.3) * 16;
    const sway = Math.sin(s.t * 1.3 + i * 1.7) * 7;
    ctx.strokeStyle = pal.dark > 0.5 ? 'rgba(30,80,70,0.8)' : 'rgba(46,130,96,0.75)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath();
      ctx.moveTo(x + b * 7, H - 26);
      ctx.quadraticCurveTo(x + b * 9 + sway * 0.4, H - 66, x + b * 12 + sway, H - 96 - ((i * 13) % 34));
      ctx.stroke();
    }
  }
  for (let i = 0; i < 9; i++) {
    const x = 420 + i * 102 + Math.sin(i * 5.1) * 22;
    ctx.fillStyle = pal.dark > 0.5 ? '#12293c' : '#26506b';
    ctx.beginPath();
    ctx.ellipse(x, H - 30, 30 + (i % 3) * 9, 13, 0, Math.PI, 0);
    ctx.fill();
  }

  // surface ripples
  ctx.lineCap = 'round';
  for (const r of s.ripples) {
    const a = 0.1 + 0.13 * (0.5 + 0.5 * Math.sin(s.t * 1.6 + r.phase));
    ctx.strokeStyle = `rgba(230,246,255,${a.toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r.x - r.w / 2, r.y + Math.sin(s.t * 2 + r.phase) * 1.6);
    ctx.quadraticCurveTo(r.x, r.y - 3, r.x + r.w / 2, r.y + Math.sin(s.t * 2 + r.phase) * 1.6);
    ctx.stroke();
  }
  // bright surface line
  ctx.strokeStyle = 'rgba(240,250,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = WATER_Y + Math.sin(x * 0.045 + s.t * 2.4) * 1.7;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawDockAndAngler(ctx, s, pal) {
  // boat (once bought) bobbing beside the dock
  if (s.upgrades.boat > 0) {
    const by = WATER_Y + 14 + Math.sin(s.t * 1.4) * 3;
    ctx.save();
    ctx.translate(120, by);
    ctx.rotate(Math.sin(s.t * 1.4 + 1) * 0.02);
    ctx.fillStyle = ['#7a4a2c', '#8a5a34', '#5d7a9e', '#b3541e'][s.upgrades.boat];
    ctx.beginPath();
    ctx.moveTo(-86, -16); ctx.lineTo(92, -16); ctx.lineTo(66, 16); ctx.lineTo(-58, 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(-86, -20, 178, 6);
    if (s.upgrades.boat >= 2) { // sail
      ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(6, -18); ctx.lineTo(6, -118); ctx.stroke();
      ctx.fillStyle = 'rgba(255,250,238,0.95)';
      ctx.beginPath();
      ctx.moveTo(10, -114); ctx.lineTo(10, -26); ctx.lineTo(64, -26);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e06a2c';
      ctx.beginPath();
      ctx.moveTo(6, -118); ctx.lineTo(34, -110); ctx.lineTo(6, -102);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // dock
  const wood = pal.dark > 0.5 ? '#4a3826' : '#8a6238';
  const woodDark = pal.dark > 0.5 ? '#382a1c' : '#6e4c28';
  ctx.fillStyle = woodDark;
  for (const px of [46, 150, 252, 336]) ctx.fillRect(px, DECK_Y + 8, 15, 118);
  ctx.fillStyle = wood;
  for (let i = 0; i < 9; i++) {
    ctx.fillRect(18 + i * 39, DECK_Y, 36, 11);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(18, DECK_Y + 9, 348, 3);
  // lantern post
  ctx.fillStyle = woodDark;
  ctx.fillRect(356, DECK_Y - 96, 7, 96);
  const lampGlow = 0.35 + pal.dark * 0.65;
  const lg = ctx.createRadialGradient(360, DECK_Y - 104, 2, 360, DECK_Y - 104, 62);
  lg.addColorStop(0, `rgba(255,190,90,${(0.75 * lampGlow).toFixed(3)})`);
  lg.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(298, DECK_Y - 166, 124, 124);
  ctx.fillStyle = '#2c2c34';
  rr(ctx, 348, DECK_Y - 118, 24, 28, 4); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  rr(ctx, 352, DECK_Y - 114, 16, 20, 3); ctx.fill();
  // bucket + tackle box
  ctx.fillStyle = '#b3541e';
  ctx.beginPath();
  ctx.moveTo(196, DECK_Y); ctx.lineTo(202, DECK_Y - 26); ctx.lineTo(230, DECK_Y - 26); ctx.lineTo(236, DECK_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3f6d5a';
  rr(ctx, 120, DECK_Y - 22, 52, 22, 4); ctx.fill();
  ctx.fillStyle = '#2e5244';
  rr(ctx, 120, DECK_Y - 22, 52, 8, 4); ctx.fill();

  // angler
  const ax = DOCK_X, ay = DECK_Y;
  const lean = s.phase === 'charging' ? -0.1 - s.power * 0.12
    : s.phase === 'reeling' ? -0.16
    : s.phase === 'flying' ? 0.14 : Math.sin(s.t * 1.1) * 0.015;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(lean);
  // legs / boots
  ctx.strokeStyle = '#3a4a5e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-2, -52); ctx.lineTo(-13, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -52); ctx.lineTo(17, -6); ctx.stroke();
  ctx.fillStyle = '#2c2c34';
  rr(ctx, -26, -9, 24, 9, 4); ctx.fill();
  rr(ctx, 6, -9, 26, 9, 4); ctx.fill();
  // coat
  const coat = ctx.createLinearGradient(0, -118, 0, -46);
  coat.addColorStop(0, '#d97b36');
  coat.addColorStop(1, '#b3541e');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, -46);
  ctx.quadraticCurveTo(-21, -96, -11, -112);
  ctx.lineTo(13, -112);
  ctx.quadraticCurveTo(21, -92, 18, -46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a3f14';
  ctx.fillRect(-18, -58, 37, 7); // belt
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-3, -58, 9, 7);
  // head + hat
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(2, -126, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#5d7a3a';
  ctx.beginPath(); ctx.ellipse(2, -136, 27, 7, -0.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(2, -137, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e06a2c';
  ctx.fillRect(-13, -141, 30, 5);
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath(); ctx.arc(10, -125, 2.1, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(120,70,40,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(9, -118, 5, 0.3, 2.4); ctx.stroke();
  // arms to rod grip
  const grip = rodGrip(s);
  ctx.strokeStyle = '#c96a2e';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(8, -102); ctx.lineTo(grip.x - ax - 12, grip.y - ay + 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -96); ctx.lineTo(grip.x - ax + 4, grip.y - ay + 2); ctx.stroke();
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(grip.x - ax + 4, grip.y - ay + 2, 6, 0, 7); ctx.fill();
  ctx.restore();

  drawRod(ctx, s);
}

export function rodGrip(s) {
  return { x: DOCK_X + 34, y: DECK_Y - 92 };
}

export function rodTip(s) {
  const g = rodGrip(s);
  const len = 196 + s.upgrades.rod * 14;
  let ang;
  if (s.phase === 'charging') ang = -0.5 - s.power * 0.75;         // pulled back
  else if (s.phase === 'flying') ang = -1.15 + Math.min(1, s.castT * 4) * 0.55;
  else if (s.phase === 'reeling') ang = -0.72 - s.rodBend * 0.35;
  else ang = -0.62 + Math.sin(s.t * 1.1) * 0.02;
  const bend = s.phase === 'reeling' ? s.rodBend * 46 : s.phase === 'charging' ? s.power * 26 : 6;
  return {
    x: g.x + Math.cos(ang) * len,
    y: g.y + Math.sin(ang) * len + bend * 0.55,
    grip: g, ang, len, bend,
  };
}

function drawRod(ctx, s) {
  const tip = rodTip(s);
  const g = tip.grip;
  const midX = g.x + Math.cos(tip.ang) * tip.len * 0.55;
  const midY = g.y + Math.sin(tip.ang) * tip.len * 0.55 + tip.bend * 0.22;
  ctx.strokeStyle = ['#8a6238', '#3a3f4a', '#7a3a1e', '#c9a227'][s.upgrades.rod];
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(g.x - 16, g.y + 12);
  ctx.quadraticCurveTo(midX, midY, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath(); ctx.arc(g.x + 2, g.y + 13, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#c9ccd4';
  ctx.beginPath(); ctx.arc(g.x + 2, g.y + 13, 4.5, 0, 7); ctx.fill();

  // line
  const b = s.bobber;
  ctx.strokeStyle = 'rgba(245,250,255,0.85)';
  ctx.lineWidth = 1.6;
  if (s.phase === 'flying' || s.phase === 'waiting' || s.phase === 'bite') {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = s.phase === 'flying' ? 26 : 54;
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) + sag, b.x, b.y);
    ctx.stroke();
  } else if (s.phase === 'reeling' && s.hooked) {
    const fx = s.hooked.x, fy = s.hooked.y;
    ctx.strokeStyle = s.hooked.tension > 78 ? 'rgba(255,90,70,0.95)' : 'rgba(245,250,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + fx) / 2, (tip.y + fy) / 2 - 14 - s.hooked.tension * 0.25, fx, fy);
    ctx.stroke();
  } else if (s.phase === 'idle' || s.phase === 'charging') {
    // dangling lure
    const lx = tip.x + Math.sin(s.t * 2.2) * 5;
    const ly = tip.y + 44;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.fillStyle = '#e8b93a';
    ctx.beginPath(); ctx.ellipse(lx, ly + 7, 4, 8, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#d94f3a';
    ctx.beginPath(); ctx.arc(lx, ly + 1, 3.4, 0, 7); ctx.fill();
  }
}

function drawBobberAndFish(ctx, s) {
  // ambient fish shadows
  for (const f of s.fish) {
    const y = WATER_Y + 42 + f.depth * (H - WATER_Y - 110) + Math.sin(s.t * 1.4 + f.phase) * 6;
    drawFish(ctx, f.x, y, f.sp.len * (0.72 + f.depth * 0.3), f.dir, f.sp,
      { silhouette: true, alpha: 0.5 + f.depth * 0.3, wiggle: s.t * 3 + f.phase });
  }
  // hooked fish, in colour, fighting near the surface
  if (s.phase === 'reeling' && s.hooked) {
    const hk = s.hooked;
    drawFish(ctx, hk.x, hk.y, hk.sp.len * 1.12, -1, hk.sp,
      { wiggle: s.t * (5 + hk.surge * 6), glow: hk.sp.rarity >= 4 });
    // splash ring where it thrashes
    if (hk.y < WATER_Y + 46) {
      ctx.strokeStyle = 'rgba(240,250,255,0.65)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(hk.x, WATER_Y + 4, 44 + Math.sin(s.t * 9) * 8, 8, 0, 0, 7);
      ctx.stroke();
    }
  }
  // bobber
  const b = s.bobber;
  if (['flying', 'waiting', 'bite'].includes(s.phase)) {
    if (b.landed) {
      const ring = (s.t * 0.9) % 1;
      ctx.strokeStyle = `rgba(240,250,255,${(0.55 * (1 - ring)).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(b.x, WATER_Y + 4, 12 + ring * 40, 3.4 + ring * 9, 0, 0, 7);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(Math.sin(s.t * 3) * 0.14);
    ctx.fillStyle = '#f4f6f8';
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#d94f3a';
    ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, 0); ctx.fill();
    ctx.fillRect(-1.6, -17, 3.2, 9);
    ctx.fillStyle = '#ffd23a';
    ctx.beginPath(); ctx.arc(0, -18, 3.6, 0, 7); ctx.fill();
    ctx.restore();
    if (s.phase === 'bite') {
      const pulse = 1 + Math.sin(s.t * 16) * 0.16;
      ctx.save();
      ctx.translate(b.x, b.y - 58);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ffcf3a';
      ctx.strokeStyle = '#8a4a00';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill(); ctx.stroke();
      text(ctx, '!', 0, 1, 30, '#7a2e00', 'center', 900);
      ctx.restore();
      // shrinking hook-window ring
      const frac = Math.max(0, s.biteTimer / s.biteWindow);
      ctx.strokeStyle = frac > 0.45 ? '#7fd08a' : '#ff5a46';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(b.x, b.y - 58, 29, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawWeather(ctx, s) {
  if (s.weather === 'rain') {
    ctx.strokeStyle = 'rgba(190,220,250,0.5)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = ((i * 97 + s.t * 260) % (W + 80)) - 40;
      const y = ((i * 61 + s.t * 620) % H);
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 17);
    }
    ctx.stroke();
    for (let i = 0; i < 22; i++) {
      const x = 360 + ((i * 131 + Math.floor(s.t * 3) * 47) % 880);
      const ph = (s.t * 2.2 + i * 0.37) % 1;
      ctx.strokeStyle = `rgba(220,240,255,${(0.4 * (1 - ph)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(x, WATER_Y + 8 + (i % 5) * 9, 4 + ph * 13, 1.6 + ph * 3.4, 0, 0, 7);
      ctx.stroke();
    }
  }
  if (s.weather === 'wind') {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const y = 120 + i * 36;
      const x = ((i * 211 + s.t * (190 + s.wind * 160)) % (W + 320)) - 160;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 52, y - 9, x + 112, y);
      ctx.stroke();
    }
  }
}

function drawParticles(ctx, s) {
  for (const p of s.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
    ctx.restore();
  }
}

// ---------------------------------------------------------------- HUD / panels
function pill(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,20,32,0.62)';
  rr(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function drawHUD(ctx, s) {
  pill(ctx, 18, 16, 168, 42);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(42, 37, 12, 0, 7); ctx.fill();
  ctx.fillStyle = '#c98f1a';
  ctx.beginPath(); ctx.arc(42, 37, 8.5, 0, 7); ctx.fill();
  text(ctx, '¢', 42, 38, 14, '#7a5200', 'center', 900);
  text(ctx, `${s.coins}`, 62, 38, 22, '#ffe9b0', 'left', 800);

  pill(ctx, 198, 16, 232, 42);
  const wIcon = s.weather === 'rain' ? '🌧 Rain' : s.weather === 'wind' ? `💨 Wind ${s.wind > 0 ? '→' : '←'}` : '☀ Calm';
  text(ctx, `${phaseName(s.hour)} ${fmtClock(s.hour)}`, 216, 38, 19, '#eaf4ff', 'left', 700);
  text(ctx, wIcon, 420, 38, 16, '#bcd8f2', 'right', 600);

  pill(ctx, 442, 16, 196, 42);
  text(ctx, `Score ${s.score}`, 460, 38, 19, '#eaf4ff', 'left', 700);
  if (s.combo > 1) text(ctx, `🔥x${s.combo}`, 628, 38, 18, '#ffb02e', 'right', 800);

  // quest tracker
  const q = currentQuest(s);
  if (q) {
    pill(ctx, 18, 68, 378, 40);
    text(ctx, '⭐', 40, 89, 17, '#ffd23a', 'center');
    text(ctx, `${q.text}  (${Math.min(s.questProgress, q.need)}/${q.need})  +${q.reward}¢`, 58, 89, 15.5, '#ffe9b0', 'left', 600);
  }

  // buttons hint, top right
  const btns = [['B', 'Shop'], ['J', 'Journal'], ['H', 'Help'], ['P', 'Pause']];
  btns.forEach(([k, label], i) => {
    const x = W - 18 - (4 - i) * 118;
    pill(ctx, x, 16, 108, 42);
    text(ctx, `${k} · ${label}`, x + 54, 38, 16, '#eaf4ff', 'center', 700);
  });

  // day progress arc, bottom right
  pill(ctx, W - 196, H - 58, 178, 42);
  text(ctx, `🐟 ${s.totalCaught} caught`, W - 107, H - 36, 17, '#eaf4ff', 'center', 700);

  // toasts
  s.toasts.forEach((tst, i) => {
    const a = Math.min(1, tst.life / 0.6);
    ctx.save();
    ctx.globalAlpha = a;
    pill(ctx, W / 2 - 190, 118 + i * 46, 380, 40);
    text(ctx, tst.text, W / 2, 139 + i * 46, 18, tst.color, 'center', 800);
    ctx.restore();
  });

  if (s.messageTimer > 0 && s.message) {
    shadowText(ctx, s.message, W / 2, H - 44, 24, '#ffffff');
  }
}

function meter(ctx, x, y, w, h, frac, color, label, dangerAt = -1) {
  ctx.fillStyle = 'rgba(10,20,32,0.68)';
  rr(ctx, x - 6, y - 30, w + 12, h + 42, 12);
  ctx.fill();
  text(ctx, label, x + w / 2, y - 15, 16, '#eaf4ff', 'center', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
  const f = Math.max(0, Math.min(1, frac));
  ctx.fillStyle = dangerAt >= 0 && f >= dangerAt ? '#ff5a46' : color;
  if (f > 0.01) { rr(ctx, x, y, Math.max(h, w * f), h, h / 2); ctx.fill(); }
  if (dangerAt >= 0) {
    ctx.fillStyle = 'rgba(255,90,70,0.5)';
    ctx.fillRect(x + w * dangerAt, y - 3, 2.5, h + 6);
  }
}

function drawPhaseUI(ctx, s) {
  if (s.screen !== 'play' || s.panel) return;
  if (s.phase === 'idle') {
    shadowText(ctx, 'Hold SPACE / press & hold to charge your cast  ·  ← → aim', W / 2, H - 96, 21, '#ffffff');
    // aim arc preview
    const tip = rodTip(s);
    ctx.save();
    ctx.setLineDash([3, 9]);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    const a = (s.angle * Math.PI) / 180;
    for (let i = 0; i <= 22; i++) {
      const tt = i / 22 * 1.5;
      const px = tip.x + Math.cos(a) * 520 * tt;
      const py = tip.y - Math.sin(a) * 520 * tt + 0.5 * 620 * tt * tt;
      if (py > WATER_Y) break;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
    text(ctx, `Aim ${Math.round(s.angle)}°`, tip.x + 66, tip.y - 66, 16, '#ffffff', 'left', 700);
  }
  if (s.phase === 'charging') {
    meter(ctx, W / 2 - 210, H - 74, 420, 22, s.power,
      s.power > 0.86 ? '#ff8a3a' : '#7fd08a', `CAST POWER ${Math.round(s.power * 100)}% — release to throw!`, 0.92);
  }
  if (s.phase === 'waiting') {
    shadowText(ctx, 'Waiting for a bite… watch the shadows gather', W / 2, H - 44, 20, 'rgba(255,255,255,0.92)');
  }
  if (s.phase === 'bite') {
    shadowText(ctx, 'BITE! Press SPACE / tap NOW!', W / 2, 196, 34, '#ffd23a');
  }
  if (s.phase === 'reeling' && s.hooked) {
    const hk = s.hooked;
    meter(ctx, W / 2 - 230, H - 138, 460, 20, hk.tension / 100, '#ffb02e',
      `LINE TENSION ${Math.round(hk.tension)}%${hk.surge > 0.4 ? ' — IT SURGES! Ease off!' : ' — hold to reel'}`, 0.8);
    meter(ctx, W / 2 - 230, H - 82, 460, 16, 1 - hk.stamina, '#5ab0e8',
      `${hk.sp.name} stamina — ${Math.max(0, Math.round(hk.stamina * 100))}% left · ${Math.max(0, Math.round(hk.dist))}m out`);
  }
}

function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(8,16,30,0.34)';
  ctx.fillRect(0, 0, W, H);
  shadowText(ctx, '🎣', W / 2, 128, 54, '#ffffff');
  shadowText(ctx, 'EMBER LAKE ANGLER', W / 2, 196, 76, '#fff3d8');
  shadowText(ctx, 'Cast at dawn. Fight the surge. Land the Golden Koi.', W / 2, 252, 25, '#ffe0ae');
  // species parade
  const parade = [SPECIES[3], SPECIES[4], SPECIES[8], SPECIES[12], SPECIES[13]];
  parade.forEach((sp, i) => {
    const x = W / 2 - 300 + i * 150;
    const y = 330 + Math.sin(s.t * 2 + i * 1.3) * 7;
    ctx.fillStyle = 'rgba(10,24,40,0.55)';
    ctx.beginPath(); ctx.arc(x, y, 56, 0, 7); ctx.fill();
    ctx.strokeStyle = RARITY_COLORS[sp.rarity];
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, 56, 0, 7); ctx.stroke();
    drawFish(ctx, x, y - 6, 92, 1, sp, { wiggle: s.t * 3 + i, glow: sp.rarity >= 4 });
    text(ctx, sp.name.replace('Largemouth ', '').replace('Northern ', ''), x, y + 38, 13.5, '#eaf4ff', 'center', 700);
  });
  const pulse = 0.82 + Math.sin(s.t * 3.2) * 0.18;
  ctx.save();
  ctx.globalAlpha = pulse;
  pill(ctx, W / 2 - 230, 452, 460, 58);
  text(ctx, 'Press SPACE or tap to start fishing', W / 2, 482, 24, '#ffe9b0', 'center', 800);
  ctx.restore();
  text(ctx, 'Hold to charge · release to cast · hook on the ! · reel against the tension', W / 2, 548, 18, 'rgba(255,255,255,0.9)', 'center', 600);
  text(ctx, '14 species · day & night · rain & wind · shop upgrades · quests · journal', W / 2, 580, 17, 'rgba(255,255,255,0.75)', 'center', 600);
  if (s.phase === 'charging') {
    meter(ctx, W / 2 - 210, H - 74, 420, 22, s.power,
      s.power > 0.86 ? '#ff8a3a' : '#7fd08a', `CAST POWER ${Math.round(s.power * 100)}% — release to throw!`, 0.92);
  }
}

function drawCatchCard(ctx, s) {
  const c = s.lastCatch;
  if (!c) return;
  if (!s.panel) {
    ctx.fillStyle = 'rgba(8,16,30,0.45)';
    ctx.fillRect(0, 0, W, H);
  }
  const cw = 560, ch = 430, cx = W / 2 - cw / 2, cy = 118;
  if (s.panel) { // layered over a panel: shrink + offset so both stay readable
    ctx.save();
    ctx.translate(W / 2 + 205, H / 2 + 26);
    ctx.scale(0.8, 0.8);
    ctx.translate(-W / 2, -H / 2);
  }
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  const g = ctx.createLinearGradient(0, cy, 0, cy + ch);
  g.addColorStop(0, '#fdf6e3');
  g.addColorStop(1, '#f2dfba');
  ctx.fillStyle = g;
  rr(ctx, cx, cy, cw, ch, 22);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = RARITY_COLORS[c.sp.rarity];
  ctx.lineWidth = 5;
  rr(ctx, cx + 3, cy + 3, cw - 6, ch - 6, 20);
  ctx.stroke();

  shadowText(ctx, c.perfect ? '✨ PERFECT HOOK! ✨' : '🎉 CAUGHT!', W / 2, cy + 42, 30, '#8a4a00');
  // water tank for the fish portrait
  const tg = ctx.createLinearGradient(0, cy + 74, 0, cy + 244);
  tg.addColorStop(0, '#3a8ab0');
  tg.addColorStop(1, '#17506e');
  ctx.fillStyle = tg;
  rr(ctx, cx + 36, cy + 74, cw - 72, 170, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(cx + 110 + i * 118, cy + 96 + (i % 2) * 22, 26, 5, 0, 0, 7);
    ctx.stroke();
  }
  drawFish(ctx, W / 2, cy + 162, Math.min(330, c.sp.len * 2.1), 1, c.sp,
    { wiggle: s.t * 4, glow: c.sp.rarity >= 4 });
  shadowText(ctx, c.sp.name, W / 2, cy + 282, 38, '#3a2c14');
  // rarity stars
  const stars = '★'.repeat(c.sp.rarity + 1) + '☆'.repeat(4 - c.sp.rarity);
  text(ctx, `${stars}  ${RARITY_NAMES[c.sp.rarity]}`, W / 2, cy + 318, 20, RARITY_COLORS[c.sp.rarity] === '#b8c4b0' ? '#7a8a70' : '#b3741a', 'center', 800);
  const badges = [];
  if (c.isNew) badges.push('NEW SPECIES!');
  if (c.isRecord) badges.push('NEW RECORD!');
  if (badges.length) text(ctx, badges.join('   '), W / 2, cy + 346, 17, '#d94f3a', 'center', 900);
  text(ctx, `Weight ${c.kg.toFixed(2)} kg`, cx + 120, cy + 384, 21, '#5a4632', 'center', 700);
  text(ctx, `Sold for ${c.value}¢`, W / 2 + 130, cy + 384, 21, '#8a6a00', 'center', 800);
  text(ctx, 'Press SPACE / tap to keep fishing', W / 2, cy + ch + 36, 19, '#ffffff', 'center', 700);
  if (s.panel) ctx.restore();
}

function drawShop(ctx, s) {
  ctx.fillStyle = 'rgba(8,16,30,0.62)';
  ctx.fillRect(0, 0, W, H);
  const pw = 880, ph = 520, px = W / 2 - pw / 2, py = 92;
  ctx.fillStyle = '#fdf6e3';
  rr(ctx, px, py, pw, ph, 22); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  rr(ctx, px + 3, py + 3, pw - 6, ph - 6, 20); ctx.stroke();
  shadowText(ctx, '🛖 Tackle Shop', W / 2, py + 46, 36, '#8a4a00');
  text(ctx, `You have ${s.coins}¢ — press 1–4 or tap a row to buy · B / Esc to close`, W / 2, py + 84, 17, '#7a6248', 'center', 600);
  SHOP.forEach((item, i) => {
    const lvl = s.upgrades[item.id];
    const y = py + 112 + i * 98;
    ctx.fillStyle = i % 2 ? 'rgba(180,140,80,0.13)' : 'rgba(180,140,80,0.05)';
    rr(ctx, px + 30, y, pw - 60, 86, 14); ctx.fill();
    text(ctx, item.icon, px + 78, y + 43, 40, '#3a2c14', 'center');
    text(ctx, `${i + 1}. ${item.name}`, px + 122, y + 26, 23, '#3a2c14', 'left', 800);
    text(ctx, item.desc[lvl], px + 122, y + 56, 16.5, '#7a6248', 'left', 600);
    // level pips
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < lvl ? '#e8a33a' : 'rgba(120,90,50,0.25)';
      ctx.beginPath(); ctx.arc(px + 430 + p * 26, y + 28, 9, 0, 7); ctx.fill();
    }
    text(ctx, `Lv ${lvl}/3`, px + 430, y + 58, 15, '#7a6248', 'left', 700);
    if (lvl >= 3) {
      text(ctx, 'MAX', px + pw - 110, y + 43, 22, '#5a9e4a', 'center', 900);
    } else {
      const price = item.prices[lvl + 1];
      const afford = s.coins >= price;
      ctx.fillStyle = afford ? '#5a9e4a' : 'rgba(120,120,120,0.5)';
      rr(ctx, px + pw - 190, y + 18, 130, 50, 12); ctx.fill();
      text(ctx, `Buy ${price}¢`, px + pw - 125, y + 44, 20, '#ffffff', 'center', 800);
      text(ctx, item.desc[lvl + 1], px + pw - 125, y + 78, 12.5, '#9a8266', 'center', 600);
    }
  });
}

function drawJournal(ctx, s) {
  ctx.fillStyle = 'rgba(8,16,30,0.62)';
  ctx.fillRect(0, 0, W, H);
  const pw = 940, ph = 560, px = W / 2 - pw / 2, py = 72;
  ctx.fillStyle = '#fdf6e3';
  rr(ctx, px, py, pw, ph, 22); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  rr(ctx, px + 3, py + 3, pw - 6, ph - 6, 20); ctx.stroke();
  const found = Object.keys(s.journal).length;
  shadowText(ctx, `📖 Angler's Journal — ${found}/${SPECIES.length} species`, W / 2, py + 44, 32, '#8a4a00');
  SPECIES.forEach((sp, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = px + 34 + col * (pw / 2 - 20);
    const y = py + 84 + row * 66;
    const rec = s.journal[sp.id];
    ctx.fillStyle = rec ? 'rgba(180,140,80,0.12)' : 'rgba(120,120,120,0.08)';
    rr(ctx, x, y, pw / 2 - 52, 56, 12); ctx.fill();
    if (rec) {
      drawFish(ctx, x + 62, y + 28, 92, 1, sp, { wiggle: s.t * 2 + i });
      text(ctx, sp.name, x + 126, y + 19, 18, '#3a2c14', 'left', 800);
      text(ctx, `${'★'.repeat(sp.rarity + 1)}  caught ×${rec.count} · best ${rec.bestKg.toFixed(2)} kg`,
        x + 126, y + 41, 14.5, '#7a6248', 'left', 600);
    } else {
      drawFish(ctx, x + 62, y + 28, 92, 1, sp, { silhouette: true, alpha: 0.55, wiggle: s.t * 2 + i });
      text(ctx, '???', x + 126, y + 19, 18, '#9a8a72', 'left', 800);
      text(ctx, `${RARITY_NAMES[sp.rarity]} · bites at ${sp.time}`, x + 126, y + 41, 14.5, '#9a8a72', 'left', 600);
    }
  });
  text(ctx, 'J / Esc to close', W / 2, py + ph - 22, 16, '#7a6248', 'center', 600);
}

function drawHelp(ctx, s) {
  ctx.fillStyle = 'rgba(8,16,30,0.62)';
  ctx.fillRect(0, 0, W, H);
  const pw = 760, ph = 540, px = W / 2 - pw / 2, py = 84;
  ctx.fillStyle = '#fdf6e3';
  rr(ctx, px, py, pw, ph, 22); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  rr(ctx, px + 3, py + 3, pw - 6, ph - 6, 20); ctx.stroke();
  shadowText(ctx, '🎣 How to fish', W / 2, py + 48, 36, '#8a4a00');
  const lines = [
    ['Aim', '← → or A / D set the cast angle. Wind pushes the bobber!'],
    ['Cast', 'Hold SPACE (or press & hold) to charge power, release to throw.'],
    ['Bite', 'Shadows gather under the bobber. On the ! — hook fast!'],
    ['Perfect hook', 'React in a blink for combo bonuses and extra coins.'],
    ['Reel', 'Hold to reel. Tension climbs; ease off during surges or the line snaps.'],
    ['Sell & upgrade', 'Every catch sells for coins. Buy rod, line, lure and boat (B).'],
    ['Journal', '14 species to discover (J). Dawn, dusk and night bite differently.'],
    ['Weather', 'Rain wakes the fish; wind bends your cast. Watch the sky.'],
    ['Quests', 'Follow the ⭐ quest for bonus coins, all the way to a Legendary.'],
  ];
  lines.forEach(([k, v], i) => {
    const y = py + 104 + i * 46;
    text(ctx, k, px + 44, y, 19, '#8a4a00', 'left', 800);
    text(ctx, v, px + 196, y, 17.5, '#4a3a26', 'left', 600);
  });
  text(ctx, 'H / Esc to close · P pauses · M mutes', W / 2, py + ph - 28, 16, '#7a6248', 'center', 600);
}

export function draw(ctx, s) {
  const pal = paletteFor(s.hour);
  ctx.save();
  if (s.shake > 0) {
    ctx.translate((s.rng() - 0.5) * s.shake * 14, (s.rng() - 0.5) * s.shake * 10);
  }
  drawSky(ctx, s, pal);
  drawMountains(ctx, s, pal);
  drawWater(ctx, s, pal);
  drawBobberAndFish(ctx, s);
  drawDockAndAngler(ctx, s, pal);
  drawWeather(ctx, s);
  drawParticles(ctx, s);
  if (pal.dark > 0.05) { // gentle night vignette, lantern keeps the dock warm
    ctx.fillStyle = `rgba(6,10,26,${(pal.dark * 0.16).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();

  if (s.screen === 'title') {
    drawTitle(ctx, s);
  } else {
    drawHUD(ctx, s);
    drawPhaseUI(ctx, s);
    if (s.panel === 'shop') drawShop(ctx, s);
    if (s.panel === 'journal') drawJournal(ctx, s);
    if (s.panel === 'help') drawHelp(ctx, s);
    if (s.phase === 'catchcard') drawCatchCard(ctx, s);
    if (s.paused && !s.panel) {
      ctx.fillStyle = 'rgba(8,16,30,0.5)';
      ctx.fillRect(0, 0, W, H);
      shadowText(ctx, '⏸ Paused', W / 2, H / 2 - 20, 52, '#ffffff');
      text(ctx, 'Press P to resume', W / 2, H / 2 + 34, 20, '#eaf4ff', 'center', 600);
    }
  }
  if (s.flash > 0) {
    ctx.fillStyle = `rgba(255,244,200,${(s.flash * 0.5).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
}
