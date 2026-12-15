// scene-conservatory.js — Scene 1: "The Twin Conservatory" at golden hour.
// draw(ctx, F) paints the panel; F is the set of mutation names active in
// the right-hand panel (empty for the left), so the two pictures differ in
// exactly the places listed in DIFFS and nowhere else.

import { seeded, rr, circle, ellipse, line, poly, vgrad, glow, leaf, flower, lantern, cat, butterfly, bird, pot, books } from './art.js';

export const DIFFS = [
  { id: 'lantern', x: 185, y: 86, r: 34, label: 'the hanging lantern changed colour' },
  { id: 'clock', x: 290, y: 128, r: 40, label: 'the conservatory clock tells a different time' },
  { id: 'bird', x: 208, y: 178, r: 34, label: 'one bird flew off the branch' },
  { id: 'flower', x: 88, y: 362, r: 34, label: 'the big bloom changed colour' },
  { id: 'butterfly', x: 498, y: 288, r: 34, label: 'a butterfly vanished' },
  { id: 'bow', x: 486, y: 388, r: 36, label: 'the cat is wearing a bow' },
  { id: 'cup', x: 410, y: 446, r: 32, label: 'a teacup went missing' },
  { id: 'books', x: 72, y: 458, r: 36, label: 'the book stack lost its top book' },
  { id: 'lily', x: 248, y: 494, r: 34, label: 'the water lily closed up' },
  { id: 'can', x: 526, y: 508, r: 36, label: 'the watering can was repainted' },
];

function glasshouse(ctx) {
  // sunset sky seen through the glass
  vgrad(ctx, 0, 0, 580, 560, [[0, '#7fb6c9'], [0.34, '#cfe3d8'], [0.55, '#f7d9a8'], [0.72, '#f2b98a'], [1, '#e89a72']]);
  glow(ctx, 290, 330, 210, '#ffe9b8', 0.55);
  circle(ctx, 290, 330, 46, '#fff3cf');
  // distant hills and tree line
  poly(ctx, [[0, 330], [90, 272], [190, 316], [300, 262], [420, 314], [510, 278], [580, 322], [580, 400], [0, 400]], '#7fa98b');
  poly(ctx, [[0, 366], [120, 322], [260, 358], [400, 320], [580, 362], [580, 420], [0, 420]], '#5d8a6d');
  const rnd = seeded(41);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 580, y = 330 + rnd() * 62, r = 12 + rnd() * 20;
    circle(ctx, x, y, r, i % 2 ? '#4e7d5e' : '#64916f');
  }
  // arched glass roof: ribs and panes
  ctx.save();
  ctx.strokeStyle = 'rgba(38,74,66,0.85)';
  for (const [rx, ry, w] of [[290, 470, 560], [290, 470, 470], [290, 470, 378], [290, 470, 284]]) {
    ctx.lineWidth = w === 560 ? 7 : 3.4;
    ctx.beginPath();
    ctx.ellipse(rx, ry, w / 2, 452, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    line(ctx, 290 + Math.cos(a) * 96, 470 + Math.sin(a) * 150,
      290 + Math.cos(a) * 280, 470 + Math.sin(a) * 452, 'rgba(38,74,66,0.65)', 3);
  }
  ctx.restore();
  // glass sheen
  poly(ctx, [[70, 60], [190, 20], [120, 330], [36, 330]], 'rgba(255,255,255,0.13)');
  poly(ctx, [[430, 30], [500, 66], [540, 320], [486, 320]], 'rgba(255,255,255,0.10)');
  // side pillars
  for (const x of [8, 556]) {
    rr(ctx, x, 150, 16, 330, 5); ctx.fillStyle = '#2e5a4e'; ctx.fill();
    rr(ctx, x - 3, 140, 22, 16, 4); ctx.fillStyle = '#3a6e5f'; ctx.fill();
  }
}

function floor(ctx) {
  vgrad(ctx, 0, 452, 580, 108, [[0, '#c97e56'], [1, '#a85a3a']]);
  ctx.save();
  ctx.strokeStyle = 'rgba(90,44,26,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    line(ctx, 290 + (i - 5) * 34, 452, 290 + (i - 5) * 118, 560, 'rgba(90,44,26,0.45)', 2);
  }
  for (const y of [472, 496, 526]) line(ctx, 0, y, 580, y, 'rgba(90,44,26,0.4)', 2);
  ctx.restore();
  ellipse(ctx, 290, 528, 196, 24, 'rgba(255,220,170,0.20)');
}

function hangingVines(ctx) {
  const rnd = seeded(7);
  for (const [x0, len] of [[36, 150], [84, 104], [500, 128], [546, 168], [452, 84]]) {
    let x = x0;
    for (let y = 6; y < len; y += 17) {
      x += Math.sin(y * 0.05 + x0) * 3.2;
      leaf(ctx, x, y, 26, 9, (rnd() - 0.5) * 1.7, y % 34 < 17 ? '#3f7d52' : '#57955f', 'rgba(255,255,255,0.25)');
    }
  }
}

function stringLights(ctx) {
  const spans = [[24, 132, 290, 196, 556, 126]];
  for (const [x1, y1, cx, cy, x2, y2] of spans) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.strokeStyle = 'rgba(60,40,26,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
    const cols = ['#ffd166', '#ff8fa3', '#8ecae6', '#b8e986', '#ffb703'];
    for (let i = 1; i < 14; i++) {
      const t = i / 14;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
      glow(ctx, x, y + 9, 17, cols[i % 5], 0.5);
      circle(ctx, x, y + 9, 5, cols[i % 5]);
      line(ctx, x, y, x, y + 5, 'rgba(60,40,26,0.9)', 2);
    }
  }
}

function clock(ctx, F) {
  line(ctx, 290, 44, 290, 92, '#2e5a4e', 5);
  circle(ctx, 290, 128, 38, '#2e5a4e');
  circle(ctx, 290, 128, 32, '#fdf6e3');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 290 + Math.cos(a) * 26, 128 + Math.sin(a) * 26, i % 3 === 0 ? 2.8 : 1.6, '#8a6d3b');
  }
  // left panel: ten past ten; right panel: twenty-five to four
  const [ha, ma] = F.has('clock') ? [3.72, 7] : [10.17, 2];
  const hang = (ha / 12) * Math.PI * 2 - Math.PI / 2;
  const mang = (ma / 60) * Math.PI * 2 - Math.PI / 2;
  line(ctx, 290, 128, 290 + Math.cos(hang) * 17, 128 + Math.sin(hang) * 17, '#33302a', 4.4);
  line(ctx, 290, 128, 290 + Math.cos(mang) * 25, 128 + Math.sin(mang) * 25, '#33302a', 3);
  circle(ctx, 290, 128, 3.6, '#c94f3d');
}

function branchAndBirds(ctx, F) {
  ctx.beginPath();
  ctx.moveTo(-6, 226);
  ctx.quadraticCurveTo(110, 196, 238, 186);
  ctx.strokeStyle = '#5b4030';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.stroke();
  const rnd = seeded(19);
  for (let i = 0; i < 15; i++) {
    const t = rnd();
    const x = t * 238, y = 226 - t * 40 + (rnd() - 0.5) * 16;
    leaf(ctx, x, y, 24 + rnd() * 14, 8, -0.6 - rnd(), i % 2 ? '#47855a' : '#5da068', 'rgba(255,255,255,0.22)');
  }
  bird(ctx, 112, 192, 0.92, '#e4577a', '#b83a5e');
  bird(ctx, 160, 184, 0.85, '#4a90c4', '#2f6b9c');
  if (!F.has('bird')) bird(ctx, 208, 178, 0.8, '#f2b544', '#d18a26');
  // tiny blossoms along the branch
  for (const [x, y] of [[52, 210], [92, 200], [138, 196], [186, 188], [226, 182]]) {
    flower(ctx, x, y, 7, '#f7c8d8', '#e88ca0');
  }
}

function monstera(ctx, F) {
  pot(ctx, 84, 452, 76, 58);
  const rnd = seeded(23);
  for (let i = 0; i < 9; i++) {
    const a = -1.15 + i * 0.28;
    const len = 96 + rnd() * 52;
    const tx = 84 + Math.sin(a) * len * 0.72;
    const ty = 452 - Math.cos(a) * len;
    line(ctx, 84, 452, tx, ty, '#35684a', 3.4);
    leaf(ctx, tx, ty + 26, 58, 24, a, i % 2 ? '#2f7a4d' : '#3f9159', 'rgba(255,255,255,0.28)');
  }
  // the big bloom that changes colour
  flower(ctx, 88, 362, 21, F.has('flower') ? '#ffd23f' : '#ef6f9c', F.has('flower') ? '#e07b39' : '#ffe08a');
  flower(ctx, 40, 402, 12, '#f4a6c0', '#ffe08a');
  flower(ctx, 132, 396, 11, '#c39bd3', '#ffe08a');
}

function fernAndPots(ctx) {
  pot(ctx, 540, 470, 58, 44, '#9c6b4f', '#b07d5c');
  for (let i = 0; i < 8; i++) {
    const a = -1.2 + i * 0.34;
    leaf(ctx, 540, 472, 74, 10, a, i % 2 ? '#3c8a56' : '#2f7047', 'rgba(255,255,255,0.2)');
  }
  pot(ctx, 168, 492, 52, 40, '#7a8b99', '#93a5b3');
  for (let i = 0; i < 7; i++) {
    leaf(ctx, 168, 494, 56, 9, -1.1 + i * 0.36, i % 2 ? '#57a05e' : '#41824e');
  }
  flower(ctx, 146, 452, 10, '#ff9e6d', '#fff1b8');
  flower(ctx, 190, 446, 9, '#ef6f9c', '#ffe08a');
}

function fountain(ctx, F) {
  ellipse(ctx, 290, 540, 118, 15, 'rgba(0,0,0,0.22)');
  // basin
  poly(ctx, [[196, 498], [384, 498], [362, 540], [218, 540]], '#8fa8a0');
  poly(ctx, [[196, 498], [384, 498], [376, 514], [204, 514]], '#a7bfb6');
  ellipse(ctx, 290, 498, 94, 15, '#b9d9d2');
  ellipse(ctx, 290, 497, 84, 12, '#7fc4bd');
  // pedestal and upper bowl
  rr(ctx, 280, 448, 20, 48, 5); ctx.fillStyle = '#8fa8a0'; ctx.fill();
  poly(ctx, [[238, 448], [342, 448], [322, 470], [258, 470]], '#a7bfb6');
  ellipse(ctx, 290, 448, 52, 9, '#8fd0c8');
  circle(ctx, 290, 432, 11, '#a7bfb6');
  // falling water arcs
  ctx.save();
  ctx.strokeStyle = 'rgba(220,245,248,0.9)';
  ctx.lineWidth = 3;
  for (const dx of [-38, -20, 0, 20, 38]) {
    ctx.beginPath();
    ctx.moveTo(290 + dx * 0.25, 436);
    ctx.quadraticCurveTo(290 + dx * 1.5, 452, 290 + dx * 1.9, 496);
    ctx.stroke();
  }
  ctx.restore();
  for (const [x, y] of [[238, 500], [290, 504], [342, 500]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 17, 4.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // lily pads; the pink lily bloom is a difference
  ellipse(ctx, 248, 500, 17, 6, '#3f9159');
  ellipse(ctx, 330, 494, 14, 5, '#357a4b');
  if (!F.has('lily')) flower(ctx, 248, 494, 11, '#f7a8c4', '#ffe08a');
  // a goldfish gliding under the surface
  ellipse(ctx, 306, 500, 11, 4.4, '#f2994a', 0.15);
  poly(ctx, [[316, 500], [324, 495], [324, 505]], '#e07b39');
}

function teaTable(ctx, F) {
  ellipse(ctx, 384, 540, 62, 10, 'rgba(0,0,0,0.20)');
  line(ctx, 384, 470, 384, 534, '#5b4030', 7);
  line(ctx, 358, 536, 410, 536, '#5b4030', 6);
  ellipse(ctx, 384, 466, 58, 13, '#8a5a3b');
  ellipse(ctx, 384, 462, 58, 13, '#a06a42');
  // teapot
  ellipse(ctx, 360, 444, 19, 15, '#c94f3d');
  poly(ctx, [[344, 440], [330, 430], [342, 450]], '#c94f3d');
  ctx.beginPath();
  ctx.arc(380, 444, 10, -1.1, 1.1);
  ctx.strokeStyle = '#a53e2f'; ctx.lineWidth = 4; ctx.stroke();
  circle(ctx, 360, 428, 5, '#8a3325');
  // steam curls
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.4;
  for (const dx of [-5, 4]) {
    ctx.beginPath();
    ctx.moveTo(360 + dx, 420);
    ctx.bezierCurveTo(354 + dx, 408, 366 + dx, 402, 360 + dx, 390);
    ctx.stroke();
  }
  ctx.restore();
  // the teacup that goes missing, plus a plate of biscuits
  if (!F.has('cup')) {
    ellipse(ctx, 410, 458, 13, 3.6, '#e8eef2');
    poly(ctx, [[400, 446], [420, 446], [416, 457], [404, 457]], '#fdfdf8');
    ellipse(ctx, 410, 446, 10, 3, '#b06a35');
    ctx.beginPath(); ctx.arc(422, 451, 5, -1.2, 1.2);
    ctx.strokeStyle = '#dfe6ea'; ctx.lineWidth = 2.6; ctx.stroke();
  }
  ellipse(ctx, 386, 460, 15, 4, '#e8eef2');
  circle(ctx, 381, 455, 6, '#d9a05b');
  circle(ctx, 391, 454, 6, '#c98d47');
  circle(ctx, 381, 453, 1.4, '#7a4a22');
  circle(ctx, 392, 452, 1.4, '#7a4a22');
}

function benchAndCat(ctx, F) {
  // slatted garden bench
  for (let i = 0; i < 3; i++) {
    rr(ctx, 432, 396 + i * 15, 124, 10, 4);
    ctx.fillStyle = i % 2 ? '#7a4a2e' : '#8a5a3b'; ctx.fill();
  }
  rr(ctx, 428, 446, 132, 12, 5); ctx.fillStyle = '#8a5a3b'; ctx.fill();
  for (const x of [440, 540]) { rr(ctx, x, 458, 9, 62, 3); ctx.fillStyle = '#4a3a30'; ctx.fill(); }
  // cushion
  rr(ctx, 438, 430, 58, 17, 8); ctx.fillStyle = '#d96a7e'; ctx.fill();
  rr(ctx, 446, 435, 42, 4, 2); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
  cat(ctx, 478, 424, 1.18, '#e8e2d6', { bow: F.has('bow'), collar: '#c94f3d', stripes: true });
  // a ball of yarn by the bench
  circle(ctx, 446, 522, 13, '#7fb3d5');
  ctx.save();
  ctx.strokeStyle = 'rgba(46,90,120,0.7)'; ctx.lineWidth = 1.8;
  for (const a of [0.4, 1.2, 2.1]) {
    ctx.beginPath(); ctx.ellipse(446, 522, 12, 5, a, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(458, 530);
  ctx.quadraticCurveTo(486, 544, 508, 534);
  ctx.strokeStyle = '#7fb3d5'; ctx.lineWidth = 2.4; ctx.stroke();
}

function bookCrate(ctx, F) {
  rr(ctx, 26, 500, 92, 46, 5); ctx.fillStyle = '#8a5a3b'; ctx.fill();
  for (const y of [512, 528]) line(ctx, 28, y, 116, y, 'rgba(70,42,24,0.6)', 3);
  const stack = ['#2f6b9c', '#c94f3d', '#3f9159', '#e8a33d'];
  books(ctx, 72, 502, F.has('books') ? stack.slice(0, 3) : stack, 58);
  // reading glasses resting on the crate
  ctx.save();
  ctx.strokeStyle = '#33302a'; ctx.lineWidth = 2;
  circle(ctx, 98, 496, 7); ctx.stroke();
  circle(ctx, 114, 496, 7); ctx.stroke();
  line(ctx, 105, 496, 107, 496, '#33302a', 2);
  ctx.restore();
}

function wateringCan(ctx, F) {
  const body = F.has('can') ? '#8e6cc8' : '#3f9159';
  const dark = F.has('can') ? '#6f4fa8' : '#2f7047';
  ellipse(ctx, 526, 542, 36, 7, 'rgba(0,0,0,0.20)');
  rr(ctx, 504, 496, 46, 42, 9); ctx.fillStyle = body; ctx.fill();
  ellipse(ctx, 527, 496, 23, 6, dark);
  poly(ctx, [[506, 506], [474, 484], [468, 494], [504, 522]], body);       // spout
  ellipse(ctx, 470, 488, 9, 6, dark, -0.7);                                  // rose head
  ctx.beginPath(); ctx.arc(552, 512, 15, -1.25, 1.25);
  ctx.strokeStyle = dark; ctx.lineWidth = 6; ctx.stroke();                  // handle
  circle(ctx, 527, 518, 8, 'rgba(255,255,255,0.35)');
  flower(ctx, 527, 518, 6, '#ffffff', '#ffd23f');
}

function flowerBeds(ctx) {
  const rnd = seeded(31);
  const cols = ['#ef6f9c', '#ffd23f', '#ff9e6d', '#c39bd3', '#ffffff', '#ff8fa3'];
  for (const [x0, x1] of [[8, 180], [400, 572]]) {
    ellipse(ctx, (x0 + x1) / 2, 552, (x1 - x0) / 2, 16, '#2f7047');
    for (let i = 0; i < 22; i++) {
      const x = x0 + rnd() * (x1 - x0);
      const y = 536 + rnd() * 20;
      leaf(ctx, x, y + 6, 15, 5, (rnd() - 0.5) * 1.4, '#3f9159');
      flower(ctx, x, y, 5.5 + rnd() * 3, cols[i % cols.length], '#fff3b0');
    }
  }
}

export function drawConservatory(ctx, F) {
  glasshouse(ctx);
  floor(ctx);
  hangingVines(ctx);
  stringLights(ctx);
  // hanging lanterns; the second one changes colour
  line(ctx, 105, 30, 105, 88, '#5b4030', 2.4);
  lantern(ctx, 105, 112, 21, '#ffb703', '#d18a26');
  line(ctx, 185, 18, 185, 60, '#5b4030', 2.4);
  lantern(ctx, 185, 86, 24, F.has('lantern') ? '#2ec4b6' : '#e4572e', F.has('lantern') ? '#1d8a80' : '#b83a1c');
  line(ctx, 398, 14, 398, 48, '#5b4030', 2.4);
  lantern(ctx, 398, 70, 18, '#ffd166', '#d9a441');
  line(ctx, 478, 26, 478, 72, '#5b4030', 2.4);
  lantern(ctx, 478, 96, 20, '#ef6f9c', '#c44a74');
  clock(ctx, F);
  branchAndBirds(ctx, F);
  monstera(ctx, F);
  fernAndPots(ctx);
  fountain(ctx, F);
  teaTable(ctx, F);
  benchAndCat(ctx, F);
  bookCrate(ctx, F);
  wateringCan(ctx, F);
  butterfly(ctx, 148, 300, 1.05, '#8e6cc8', '#ffd23f');
  if (!F.has('butterfly')) butterfly(ctx, 498, 288, 1.15, '#ff9e6d', '#7a2e1d');
  butterfly(ctx, 330, 250, 0.8, '#4a90c4', '#ffffff');
  flowerBeds(ctx);
  // warm vignette so the panel feels like late-afternoon glass
  const g = ctx.createRadialGradient(290, 270, 240, 290, 280, 460);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(74,36,18,0.20)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 580, 560);
}
