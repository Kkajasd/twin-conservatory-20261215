// main.js — The Twin Conservatory: a spot-the-difference hunt in three
// hand-drawn scenes. Click either picture where they differ; keyboard
// players steer a reticle with the arrow keys and mark with Enter.

import { DIFFS as D1, drawConservatory } from './scene-conservatory.js';
import { DIFFS as D2, drawMarket } from './scene-market.js';
import { DIFFS as D3, drawHarbor } from './scene-harbor.js';
import { rr, circle, ellipse, line, glow, label } from './art.js';
import { playFound, playMiss, playHint, playWin, playClick, toggleMute, isMuted } from './audio.js';

const W = 1280, H = 800;
const PANEL_W = 580, PANEL_H = 560, PANEL_Y = 142;
const PANEL_X = [36, 664];

const SCENES = [
  { name: 'The Twin Conservatory', sub: 'golden hour', draw: drawConservatory, diffs: D1, par: 180 },
  { name: 'Lantern Row Night Market', sub: 'steam & string lights', draw: drawMarket, diffs: D2, par: 240 },
  { name: 'Harbour at Dusk', sub: 'last light', draw: drawHarbor, diffs: D3, par: 300 },
];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  scene: 0,
  unlocked: 1,
  found: new Set(),
  order: [],
  mistakes: 0,
  hints: 0,
  streak: 0,
  bestStreak: 0,
  score: 0,
  time: 0,
  phase: 'playing', // playing | won | paused
  message: 'Click either picture where the twins differ.',
  hintId: null,
  hintUntil: 0,
  mouse: null,
  reticle: { panel: 0, x: 290, y: 280, active: false },
  bursts: [],
  misses: [],
  panels: [null, null],
  stars: 0,
  totalScore: 0,
  startedAt: performance.now(),
};

function renderPanels() {
  const scene = SCENES[state.scene];
  state.panels = [new Set(), new Set(scene.diffs.map((d) => d.id))].map((flags) => {
    const c = document.createElement('canvas');
    c.width = PANEL_W;
    c.height = PANEL_H;
    scene.draw(c.getContext('2d'), flags);
    return c;
  });
}

function startScene(index, keepScore = true) {
  state.scene = index;
  state.found = new Set();
  state.order = [];
  state.mistakes = 0;
  state.hints = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.time = 0;
  state.phase = 'playing';
  state.hintId = null;
  state.bursts = [];
  state.misses = [];
  state.message = `${SCENES[index].name} — find ${SCENES[index].diffs.length} differences.`;
  if (!keepScore) { state.score = 0; state.totalScore = 0; }
  renderPanels();
  announce(state.message);
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function remaining() {
  return SCENES[state.scene].diffs.length - state.found.size;
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Mark a point (panel-local coords). Returns true on a find. */
function mark(x, y) {
  if (state.phase !== 'playing') return false;
  const scene = SCENES[state.scene];
  const hit = scene.diffs.find((d) =>
    !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 8);
  if (hit) {
    state.found.add(hit.id);
    state.order.push(hit.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.message = `Found — ${hit.label}. +${gained}${state.streak > 1 ? ` · streak ×${state.streak}` : ''}`;
    state.bursts.push({ x: hit.x, y: hit.y, t: 0 });
    if (state.hintId === hit.id) state.hintId = null;
    playFound(state.streak);
    announce(`${state.message} ${remaining()} to go.`);
    if (remaining() === 0) winScene();
    return true;
  }
  state.mistakes += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - 40);
  state.time += 5;
  state.misses.push({ x, y, t: 0 });
  state.message = 'Not there — the twins agree at that spot. −40, +5s.';
  playMiss();
  announce(state.message);
  return false;
}

function winScene() {
  const scene = SCENES[state.scene];
  const timeBonus = Math.max(0, Math.round((scene.par - state.time) * 2));
  state.score += timeBonus;
  state.totalScore += state.score;
  state.stars = state.mistakes === 0 && state.hints === 0 ? 3
    : state.mistakes <= 3 ? 2 : 1;
  state.phase = 'won';
  state.unlocked = Math.min(SCENES.length, Math.max(state.unlocked, state.scene + 2));
  state.message = `Scene complete in ${fmtTime(state.time)}! Time bonus +${timeBonus}.`;
  playWin();
  announce(state.message);
}

function useHint() {
  if (state.phase !== 'playing' || remaining() === 0) return;
  const left = SCENES[state.scene].diffs.filter((d) => !state.found.has(d.id));
  const pick = left[Math.floor(Math.random() * left.length)];
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2600;
  state.hints += 1;
  state.score = Math.max(0, state.score - 75);
  state.message = 'The hint ring pulses around one difference. −75.';
  playHint();
  announce(state.message);
}

// ---------- drawing ----------

function drawBackdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#17251f');
  g.addColorStop(0.55, '#1e332a');
  g.addColorStop(1, '#14211b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // faint leaf silhouettes in the corners
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#9fd8ae';
  for (const [x, y, r, a] of [[30, 30, 90, 0.7], [1250, 40, 110, -0.7], [40, 780, 100, 2.4], [1240, 770, 90, -2.4]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.42, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function pill(x, y, w, h, fill) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawHud(now) {
  const scene = SCENES[state.scene];
  // title block
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '800 25px Georgia, serif';
  ctx.fillStyle = '#f4e9cf';
  ctx.fillText('THE TWIN CONSERVATORY', 36, 34);
  ctx.font = '600 14.5px Verdana, sans-serif';
  ctx.fillStyle = '#a8c8b2';
  ctx.fillText(`${scene.name} · ${scene.sub}`, 36, 62);
  ctx.restore();
  // scene tabs
  SCENES.forEach((s, i) => {
    const x = 36 + i * 118, y = 86, w = 110, h = 34;
    const active = i === state.scene;
    const locked = i >= state.unlocked;
    pill(x, y, w, h, active ? '#e8b34b' : 'rgba(255,255,255,0.10)');
    label(ctx, locked ? `🔒 ${i + 1}` : `${i + 1} · ${['Glasshouse', 'Market', 'Harbour'][i]}`,
      x + w / 2, y + h / 2 + 1, 14.5, active ? '#3a2a12' : locked ? '#7d9484' : '#dcead9', 700, 'Verdana, sans-serif');
  });
  // the counter — the heart of the HUD
  const found = state.found.size, total = scene.diffs.length, left = total - found;
  pill(430, 16, 420, 64, 'rgba(10,20,15,0.72)');
  ctx.save();
  rr(ctx, 430, 16, 420, 64, 32);
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
  label(ctx, `${found} FOUND`, 540, 49, 30, '#ffd98a', 800, 'Verdana, sans-serif');
  label(ctx, '·', 640, 49, 30, '#a8c8b2', 800, 'Verdana, sans-serif');
  label(ctx, left === 0 ? 'ALL FOUND!' : `${left} TO GO`, 742, 49, 30,
    left === 0 ? '#8fe3a8' : '#ffffff', 800, 'Verdana, sans-serif');
  // progress dots under the counter
  const dotGap = 26, dotX0 = 640 - ((total - 1) * dotGap) / 2;
  for (let i = 0; i < total; i++) {
    const x = dotX0 + i * dotGap, y = 100;
    if (i < found) {
      glow(ctx, x, y, 13, '#ffd166', 0.55);
      circle(ctx, x, y, 8, '#ffd166');
      label(ctx, '✓', x, y + 1, 11, '#5a3d10', 800, 'Verdana, sans-serif');
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(220,234,217,0.65)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      label(ctx, '?', x, y + 1, 11, 'rgba(220,234,217,0.8)', 700, 'Verdana, sans-serif');
    }
  }
  // timer, score, streak
  pill(884, 16, 168, 64, 'rgba(10,20,15,0.72)');
  label(ctx, '⏱ ' + fmtTime(state.time), 968, 38, 24, '#ffffff', 800, 'Verdana, sans-serif');
  label(ctx, `par ${fmtTime(scene.par)} · ✗ ${state.mistakes}`, 968, 64, 13.5, '#a8c8b2', 600, 'Verdana, sans-serif');
  pill(1066, 16, 178, 64, 'rgba(10,20,15,0.72)');
  label(ctx, `★ ${state.score}`, 1155, 38, 24, '#ffd98a', 800, 'Verdana, sans-serif');
  label(ctx, state.streak > 1 ? `streak ×${state.streak} 🔥` : `hints used ${state.hints}`,
    1155, 64, 13.5, '#a8c8b2', 600, 'Verdana, sans-serif');
  // action buttons
  const buttons = [
    { id: 'hint', text: '💡 Hint (H)', x: 884 },
    { id: 'pause', text: state.phase === 'paused' ? '▶ Resume' : '⏸ Pause (P)', x: 1012 },
    { id: 'sound', text: isMuted() ? '🔇 Muted (M)' : '🔊 Sound (M)', x: 1140 },
  ];
  for (const b of buttons) {
    pill(b.x, 88, 120, 34, 'rgba(255,255,255,0.10)');
    label(ctx, b.text, b.x + 60, 106, 14, '#dcead9', 700, 'Verdana, sans-serif');
  }
  void now;
}

function drawMarker(x, y, r, n, pulse) {
  for (const px of PANEL_X) {
    const cx = px + x, cy = PANEL_Y + y;
    glow(ctx, cx, cy, r + 16, '#ffd166', 0.4 + pulse * 0.15);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // number badge at the ring's shoulder
    const bx = cx + r * 0.72, by = cy - r * 0.72;
    circle(ctx, bx, by, 13, '#c94f3d');
    ctx.beginPath();
    ctx.arc(bx, by, 13, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    label(ctx, String(n), bx, by + 1, 14, '#ffffff', 800, 'Verdana, sans-serif');
  }
}

function drawPanels(now) {
  const scene = SCENES[state.scene];
  PANEL_X.forEach((px, i) => {
    // frame with a soft shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    rr(ctx, px - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 18);
    ctx.fillStyle = '#0e1a14';
    ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, px, PANEL_Y, PANEL_W, PANEL_H, 12);
    ctx.clip();
    ctx.drawImage(state.panels[i], px, PANEL_Y);
    ctx.restore();
    rr(ctx, px - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 18);
    ctx.strokeStyle = '#e8b34b';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // panel tag
    pill(px + 14, PANEL_Y + 12, 118, 28, 'rgba(10,20,15,0.78)');
    label(ctx, i === 0 ? 'ORIGINAL' : 'THE TWIN', px + 73, PANEL_Y + 27, 14, '#ffd98a', 800, 'Verdana, sans-serif');
  });
  // found markers on both panels, numbered in find order
  const pulse = shot ? 0.5 : (Math.sin(now / 380) + 1) / 2;
  state.order.forEach((id, i) => {
    const d = scene.diffs.find((v) => v.id === id);
    drawMarker(d.x, d.y, d.r * 0.94, i + 1, pulse);
  });
  // hint ring
  if (state.hintId && (shot || now < state.hintUntil)) {
    const d = scene.diffs.find((v) => v.id === state.hintId);
    if (d) {
      const rrPulse = d.r + 12 + Math.sin(now / 160) * 7;
      for (const px of PANEL_X) {
        ctx.beginPath();
        ctx.arc(px + d.x, PANEL_Y + d.y, rrPulse, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(126,231,255,0.95)';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.stroke();
        ctx.setLineDash([]);
        glow(ctx, px + d.x, PANEL_Y + d.y, rrPulse + 18, '#7ee7ff', 0.30);
      }
      label(ctx, '💡', PANEL_X[1] + d.x, PANEL_Y + d.y - rrPulse - 16, 24, '#ffffff', 700, 'Verdana, sans-serif');
    }
  }
  // mistake crosses
  for (const m of state.misses) {
    const a = Math.max(0, 1 - m.t / 0.8);
    for (const px of PANEL_X) {
      const cx = px + m.x, cy = PANEL_Y + m.y;
      ctx.save();
      ctx.globalAlpha = a;
      line(ctx, cx - 13, cy - 13, cx + 13, cy + 13, '#ff5d5d', 5);
      line(ctx, cx + 13, cy - 13, cx - 13, cy + 13, '#ff5d5d', 5);
      ctx.restore();
    }
  }
  // find bursts
  for (const b of state.bursts) {
    for (const px of PANEL_X) {
      const cx = px + b.x, cy = PANEL_Y + b.y;
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const dist = 14 + b.t * 74;
        const a = Math.max(0, 1 - b.t / 0.85);
        ctx.save();
        ctx.globalAlpha = a;
        circle(ctx, cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist - b.t * 22,
          3.6 - b.t * 2, i % 2 ? '#ffd166' : '#8fe3a8');
        ctx.restore();
      }
    }
  }
  // mirrored hover reticle: a ring here, a ghost ring on the twin
  const hover = state.reticle.active ? state.reticle : state.mouse;
  if (hover && state.phase === 'playing') {
    PANEL_X.forEach((px, i) => {
      const cx = px + hover.x, cy = PANEL_Y + hover.y;
      const mine = state.reticle.active ? i === state.reticle.panel : i === hover.panel;
      ctx.beginPath();
      ctx.arc(cx, cy, 21, 0, Math.PI * 2);
      ctx.strokeStyle = mine ? 'rgba(255,255,255,0.95)' : 'rgba(255,209,102,0.75)';
      ctx.lineWidth = mine ? 2.6 : 2;
      ctx.setLineDash(mine ? [] : [6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (mine) {
        line(ctx, cx - 27, cy, cx - 15, cy, 'rgba(255,255,255,0.9)', 2.4);
        line(ctx, cx + 15, cy, cx + 27, cy, 'rgba(255,255,255,0.9)', 2.4);
        line(ctx, cx, cy - 27, cx, cy - 15, 'rgba(255,255,255,0.9)', 2.4);
        line(ctx, cx, cy + 15, cx, cy + 27, 'rgba(255,255,255,0.9)', 2.4);
        circle(ctx, cx, cy, 2.4, '#ffffff');
      }
    });
  }
}

function drawFooter() {
  label(ctx, state.message, 640, 732, 19, '#f4e9cf', 700, 'Verdana, sans-serif');
  label(ctx,
    'Click either picture · Arrows + Enter to mark · Tab switches panel · H hint · P pause · R restart · 1–3 scenes',
    640, 766, 14.5, '#8fb09a', 600, 'Verdana, sans-serif');
}

function drawOverlay() {
  if (state.phase === 'paused') {
    ctx.fillStyle = 'rgba(8,16,12,0.72)';
    ctx.fillRect(0, 0, W, H);
    label(ctx, '⏸ Paused', 640, 380, 44, '#f4e9cf', 800);
    label(ctx, 'Press P or click Resume to keep hunting.', 640, 428, 18, '#a8c8b2', 600, 'Verdana, sans-serif');
    return;
  }
  if (state.phase !== 'won') return;
  const scene = SCENES[state.scene];
  ctx.fillStyle = 'rgba(8,16,12,0.58)';
  ctx.fillRect(0, 0, W, H);
  const x = 390, y = 218, w = 500, h = 330;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  rr(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#1e332a';
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 24);
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 3;
  ctx.stroke();
  label(ctx, '🎉 Scene complete!', 640, y + 52, 34, '#ffd98a', 800);
  label(ctx, scene.name, 640, y + 88, 17, '#a8c8b2', 600, 'Verdana, sans-serif');
  for (let i = 0; i < 3; i++) {
    const sx = 640 + (i - 1) * 64;
    label(ctx, i < state.stars ? '★' : '☆', sx, y + 140, 52,
      i < state.stars ? '#ffd166' : '#5a7263', 800, 'Verdana, sans-serif');
  }
  label(ctx, `Time ${fmtTime(state.time)} · Mistakes ${state.mistakes} · Hints ${state.hints} · Best streak ×${state.bestStreak}`,
    640, y + 192, 16.5, '#dcead9', 600, 'Verdana, sans-serif');
  label(ctx, `Scene score ★ ${state.score}   ·   Total ★ ${state.totalScore}`,
    640, y + 224, 19, '#ffd98a', 800, 'Verdana, sans-serif');
  const last = state.scene >= SCENES.length - 1;
  pill(490, y + 256, 300, 48, '#e8b34b');
  label(ctx, last ? '↺ Play again (Enter)' : `Next scene: ${SCENES[state.scene + 1].name.split(' ').slice(-2).join(' ')} →`,
    640, y + 281, 18, '#3a2a12', 800, 'Verdana, sans-serif');
}

function draw(now) {
  drawBackdrop();
  drawHud(now);
  drawPanels(now);
  drawFooter();
  drawOverlay();
}

// ---------- input ----------

function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}

function panelAt(x, y) {
  for (let i = 0; i < 2; i++) {
    if (x >= PANEL_X[i] && x <= PANEL_X[i] + PANEL_W && y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
      return { panel: i, x: x - PANEL_X[i], y: y - PANEL_Y };
    }
  }
  return null;
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toGame(ev);
  const hit = panelAt(p.x, p.y);
  state.mouse = hit;
  if (hit) state.reticle.active = false;
  canvas.style.cursor = hit ? 'crosshair' : 'default';
});

canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev);
  // scene tabs
  for (let i = 0; i < 3; i++) {
    const x = 36 + i * 118;
    if (p.x >= x && p.x <= x + 110 && p.y >= 86 && p.y <= 120) {
      if (i < state.unlocked && i !== state.scene) { playClick(); startScene(i); }
      return;
    }
  }
  // action buttons
  if (p.y >= 88 && p.y <= 122) {
    if (p.x >= 884 && p.x <= 1004) { useHint(); return; }
    if (p.x >= 1012 && p.x <= 1132) { togglePause(); return; }
    if (p.x >= 1140 && p.x <= 1260) { toggleMute(); playClick(); return; }
  }
  if (state.phase === 'won') {
    if (p.x >= 490 && p.x <= 790 && p.y >= 474 && p.y <= 522) nextScene();
    return;
  }
  if (state.phase === 'paused') { togglePause(); return; }
  const hit = panelAt(p.x, p.y);
  if (hit) mark(hit.x, hit.y);
});

function togglePause() {
  if (state.phase === 'playing') state.phase = 'paused';
  else if (state.phase === 'paused') state.phase = 'playing';
  playClick();
}

function nextScene() {
  playClick();
  if (state.scene >= SCENES.length - 1) startScene(0, false);
  else startScene(state.scene + 1);
}

window.addEventListener('keydown', (ev) => {
  const key = ev.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) ev.preventDefault();
  if (state.phase === 'won' && (key === 'Enter' || key === ' ')) { nextScene(); return; }
  const step = ev.shiftKey ? 52 : 18;
  const r = state.reticle;
  switch (key) {
    case 'ArrowLeft': r.x = Math.max(8, r.x - step); r.active = true; break;
    case 'ArrowRight': r.x = Math.min(PANEL_W - 8, r.x + step); r.active = true; break;
    case 'ArrowUp': r.y = Math.max(8, r.y - step); r.active = true; break;
    case 'ArrowDown': r.y = Math.min(PANEL_H - 8, r.y + step); r.active = true; break;
    case 'Tab': ev.preventDefault(); r.panel = 1 - r.panel; r.active = true; break;
    case 'Enter': case ' ': if (r.active) mark(r.x, r.y); break;
    case 'h': case 'H': useHint(); break;
    case 'p': case 'P': togglePause(); break;
    case 'm': case 'M': toggleMute(); break;
    case 'r': case 'R': startScene(state.scene); break;
    case '1': case '2': case '3': {
      const i = Number(key) - 1;
      if (i < state.unlocked && i !== state.scene) startScene(i);
      break;
    }
    default: break;
  }
});

// ---------- sizing + loop ----------

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = Math.round(W * scale * (window.devicePixelRatio || 1));
  canvas.height = Math.round(H * scale * (window.devicePixelRatio || 1));
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    if (state.phase === 'playing') state.time += dt;
    for (const b of state.bursts) b.t += dt;
    for (const m of state.misses) m.t += dt;
    state.bursts = state.bursts.filter((b) => b.t < 0.9);
    state.misses = state.misses.filter((m) => m.t < 0.85);
    if (state.hintId && now > state.hintUntil) state.hintId = null;
  }
  draw(now);
  requestAnimationFrame(frame);
}

// ---------- screenshot staging (?shot=1..4, deterministic) ----------

function stageShot(n) {
  state.unlocked = 3;
  const stage = (scene, ids, time, score, streak, message, mouse) => {
    startScene(scene);
    state.unlocked = 3;
    for (const id of ids) { state.found.add(id); state.order.push(id); }
    state.time = time;
    state.score = score;
    state.streak = streak;
    state.bestStreak = Math.max(streak, ids.length - 1);
    state.message = message;
    state.mouse = mouse;
  };
  if (n === '1') {
    stage(0, ['lantern', 'flower', 'bow', 'lily', 'can'], 74, 640, 3,
      'Found — the cat is wearing a bow. +150 · streak ×3',
      { panel: 0, x: 290, y: 128 });
  } else if (n === '2') {
    stage(1, ['moon', 'awning', 'oranges', 'fish', 'cat'], 96, 590, 2,
      'The hint ring pulses around one difference. −75.',
      { panel: 1, x: 356, y: 366 });
    state.hints = 1;
    state.hintId = 'sign';
    state.hintUntil = Infinity;
  } else if (n === '3') {
    stage(2, ['stripes', 'sail', 'flag', 'hull', 'ring', 'crab', 'lantern'], 121, 940, 4,
      'Found — the mainsail changed colour. +175 · streak ×4',
      { panel: 0, x: 438, y: 112 });
    state.mistakes = 1;
  } else if (n === '4') {
    stage(0, D1.map((d) => d.id), 158, 1420, 6,
      'Scene complete in 2:38! Time bonus +44.', null);
    state.phase = 'won';
    state.stars = 3;
    state.totalScore = 1420;
    state.bestStreak = 10;
  }
}

if (shot) stageShot(shot);
else startScene(0, false);
requestAnimationFrame(frame);
