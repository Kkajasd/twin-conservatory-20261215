// scene-market.js — Scene 2: "Lantern Row Night Market".
// Same contract as scene 1: draw(ctx, F) with F the active mutations.

import { seeded, rr, circle, ellipse, line, poly, vgrad, glow, leaf, flower, lantern, cat, label } from './art.js';

export const DIFFS = [
  { id: 'moon', x: 502, y: 72, r: 38, label: 'the moon filled in' },
  { id: 'window', x: 66, y: 98, r: 34, label: 'a window light went out' },
  { id: 'flag', x: 214, y: 118, r: 34, label: 'a bunting flag is missing' },
  { id: 'awning', x: 128, y: 214, r: 42, label: 'the fruit stall awning changed colour' },
  { id: 'sign', x: 292, y: 152, r: 42, label: 'the noodle sign was repainted' },
  { id: 'oranges', x: 128, y: 352, r: 36, label: 'the top orange rolled away' },
  { id: 'price', x: 222, y: 322, r: 32, label: 'the price tag went up' },
  { id: 'fish', x: 446, y: 252, r: 36, label: 'a dried fish is missing' },
  { id: 'jar', x: 356, y: 366, r: 34, label: 'the pickle jar changed colour' },
  { id: 'cat', x: 470, y: 424, r: 40, label: 'the market cat slipped away' },
  { id: 'basket', x: 520, y: 462, r: 38, label: 'the bicycle basket lost its flowers' },
];

function skyAndRoofs(ctx, F) {
  vgrad(ctx, 0, 0, 580, 560, [[0, '#141b3d'], [0.42, '#2b2a55'], [0.68, '#57406e'], [1, '#3a2b4a']]);
  const rnd = seeded(97);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 580, y = rnd() * 210, r = rnd() * 1.7 + 0.5;
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    circle(ctx, x, y, r, '#fff8e1');
  }
  ctx.globalAlpha = 1;
  // the moon: crescent on the left, full on the right
  glow(ctx, 502, 72, 74, '#ffe9b8', 0.5);
  circle(ctx, 502, 72, 30, '#f7e8bd');
  if (!F.has('moon')) circle(ctx, 518, 62, 26, '#1d2148');
  else {
    circle(ctx, 492, 62, 6, 'rgba(196,164,110,0.55)');
    circle(ctx, 512, 84, 4.4, 'rgba(196,164,110,0.5)');
    circle(ctx, 516, 58, 3.4, 'rgba(196,164,110,0.45)');
  }
  // rooftops
  poly(ctx, [[0, 196], [70, 150], [150, 196], [230, 158], [320, 198], [410, 152], [500, 196], [580, 160], [580, 300], [0, 300]], '#232046');
  for (const x of [58, 212, 398, 512]) {
    rr(ctx, x, 128, 10, 34, 3); ctx.fillStyle = '#1b1838'; ctx.fill();
    circle(ctx, x + 5, 122, 7, 'rgba(220,220,235,0.35)');
    circle(ctx, x + 12, 110, 9, 'rgba(220,220,235,0.25)');
  }
  // lit windows in the back buildings; one goes dark
  const wins = [[36, 224], [96, 238], [176, 222], [252, 240], [338, 226], [420, 242], [496, 224], [66, 98], [140, 110], [452, 104]];
  wins.forEach(([x, y], i) => {
    const dark = F.has('window') && x === 66 && y === 98;
    rr(ctx, x - 11, y - 14, 22, 28, 3);
    ctx.fillStyle = dark ? '#191636' : (i % 3 === 0 ? '#ffd98a' : '#ffca6a');
    ctx.fill();
    line(ctx, x, y - 14, x, y + 14, 'rgba(60,40,30,0.7)', 2.4);
    line(ctx, x - 11, y, x + 11, y, 'rgba(60,40,30,0.7)', 2.4);
    if (!dark) glow(ctx, x, y, 30, '#ffca6a', 0.28);
  });
  // a tiny silhouette cat in one high window (same in both panels)
  cat(ctx, 452, 112, 0.42, '#2b2140');
}

function bunting(ctx, F) {
  const spans = [[10, 84, 290, 150, 570, 78]];
  const cols = ['#e4572e', '#ffd23f', '#2ec4b6', '#ef6f9c', '#8e6cc8', '#ff9e6d'];
  for (const [x1, y1, cx, cy, x2, y2] of spans) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.strokeStyle = 'rgba(240,230,210,0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 13; i++) {
      if (F.has('flag') && i === 5) continue; // the missing flag
      const t = (i + 0.5) / 13;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
      poly(ctx, [[x - 13, y], [x + 13, y + 2], [x, y + 30]], cols[i % cols.length]);
    }
  }
  // second string of round bulbs lower down
  ctx.beginPath();
  ctx.moveTo(6, 168);
  ctx.quadraticCurveTo(290, 226, 574, 160);
  ctx.strokeStyle = 'rgba(240,230,210,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 1; i < 16; i++) {
    const t = i / 16;
    const x = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 290 + t * t * 574;
    const y = (1 - t) * (1 - t) * 168 + 2 * (1 - t) * t * 226 + t * t * 160;
    glow(ctx, x, y + 8, 18, '#ffd98a', 0.55);
    circle(ctx, x, y + 8, 4.6, '#ffe3a3');
  }
}

function awning(ctx, x, y, w, stripe, cream = '#fdf3e0') {
  const n = 7, sw = w / n;
  for (let i = 0; i < n; i++) {
    poly(ctx, [[x + i * sw, y], [x + (i + 1) * sw, y],
      [x + (i + 1) * sw + 8, y + 34], [x + i * sw + 8, y + 34]],
      i % 2 ? cream : stripe);
    ctx.beginPath();
    ctx.arc(x + i * sw + sw / 2 + 8, y + 34, sw / 2, 0, Math.PI);
    ctx.fillStyle = i % 2 ? cream : stripe;
    ctx.fill();
  }
}

function fruitStall(ctx, F) {
  // posts and counter
  for (const x of [34, 216]) { rr(ctx, x, 236, 9, 210, 3); ctx.fillStyle = '#5b4030'; ctx.fill(); }
  awning(ctx, 22, 196, 210, F.has('awning') ? '#2f6b9c' : '#c94f3d');
  rr(ctx, 26, 392, 202, 20, 4); ctx.fillStyle = '#7a4a2e'; ctx.fill();
  rr(ctx, 34, 412, 186, 62, 4); ctx.fillStyle = '#66402a'; ctx.fill();
  for (const y of [430, 450]) line(ctx, 36, y, 218, y, 'rgba(40,24,14,0.55)', 3);
  label(ctx, 'FRUIT', 128, 428, 19, '#ffd98a', 800, 'Georgia, serif');
  // crates of produce
  const crate = (x, y, fruit, r = 11) => {
    rr(ctx, x - 40, y, 80, 30, 4); ctx.fillStyle = '#8a5a3b'; ctx.fill();
    line(ctx, x - 40, y + 15, x + 40, y + 15, 'rgba(70,42,24,0.6)', 3);
    for (let i = 0; i < 5; i++) {
      circle(ctx, x - 28 + i * 14, y - 4, r, fruit);
      circle(ctx, x - 31 + i * 14, y - 8, 3, 'rgba(255,255,255,0.55)');
    }
    for (let i = 0; i < 4; i++) {
      circle(ctx, x - 21 + i * 14, y - 17, r, fruit);
      circle(ctx, x - 24 + i * 14, y - 21, 3, 'rgba(255,255,255,0.55)');
    }
  };
  crate(72, 392, '#e4577a');            // apples
  crate(190, 392, '#8e6cc8');           // plums
  // the orange pyramid; its top orange is a difference
  rr(ctx, 92, 362, 76, 30, 4); ctx.fillStyle = '#8a5a3b'; ctx.fill();
  for (let i = 0; i < 4; i++) circle(ctx, 104 + i * 17, 358, 11, '#f2994a');
  for (let i = 0; i < 3; i++) circle(ctx, 112 + i * 17, 342, 11, '#f5a65b');
  if (!F.has('oranges')) {
    circle(ctx, 128, 326, 11, '#ffb703');
    leaf(ctx, 128, 318, 13, 5, 0.5, '#3f9159');
  }
  // hanging scale and price tag
  line(ctx, 222, 252, 222, 292, '#c9c9c9', 2.4);
  ctx.beginPath(); ctx.arc(222, 306, 20, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 4; ctx.stroke();
  circle(ctx, 214, 298, 8, '#f2994a');
  circle(ctx, 230, 298, 8, '#ffb703');
  rr(ctx, 204, 312, 36, 24, 4); ctx.fillStyle = '#fdf6e3'; ctx.fill();
  label(ctx, F.has('price') ? '5' : '3', 222, 324, 17, '#c94f3d', 800, 'Georgia, serif');
  lantern(ctx, 48, 272, 17, '#e4572e', '#b83a1c');
}

function noodleCart(ctx, F) {
  // sign board; its paint colour is a difference
  rr(ctx, 238, 128, 112, 46, 9);
  ctx.fillStyle = F.has('sign') ? '#6d3b8e' : '#147d74';
  ctx.fill();
  rr(ctx, 244, 134, 100, 34, 6);
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.4; ctx.stroke();
  label(ctx, 'NOODLES', 294, 152, 20, '#ffe9b8', 800, 'Georgia, serif');
  line(ctx, 258, 128, 258, 106, '#c9c9c9', 2.4);
  line(ctx, 330, 128, 330, 106, '#c9c9c9', 2.4);
  // cart body
  for (const x of [252, 336]) { rr(ctx, x, 250, 8, 196, 3); ctx.fillStyle = '#5b4030'; ctx.fill(); }
  awning(ctx, 240, 212, 120, '#2ec4b6');
  rr(ctx, 244, 392, 108, 18, 4); ctx.fillStyle = '#7a4a2e'; ctx.fill();
  rr(ctx, 252, 410, 92, 58, 4); ctx.fillStyle = '#4e6e5d'; ctx.fill();
  label(ctx, 'HOT', 298, 438, 17, '#ffe9b8', 800, 'Georgia, serif');
  // big steaming pot
  ellipse(ctx, 298, 392, 40, 10, 'rgba(0,0,0,0.25)');
  poly(ctx, [[264, 356], [332, 356], [324, 392], [272, 392]], '#9aa5ad');
  ellipse(ctx, 298, 356, 34, 9, '#c7d0d6');
  ellipse(ctx, 298, 355, 28, 7, '#e8b34b');
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 3;
  for (const dx of [-16, 0, 16]) {
    ctx.beginPath();
    ctx.moveTo(298 + dx, 344);
    ctx.bezierCurveTo(290 + dx, 328, 306 + dx, 320, 298 + dx, 302);
    ctx.stroke();
  }
  ctx.restore();
  // bowls on the counter, chopsticks up
  for (const x of [262, 336]) {
    poly(ctx, [[x - 15, 384], [x + 15, 384], [x + 9, 396], [x - 9, 396]], '#fdfdf8');
    ellipse(ctx, x, 384, 15, 4, '#e8b34b');
    line(ctx, x + 2, 382, x + 16, 364, '#8a5a3b', 2.6);
    line(ctx, x + 6, 383, x + 20, 367, '#8a5a3b', 2.6);
  }
  // stools in front
  for (const x of [266, 330]) {
    ellipse(ctx, x, 486, 19, 7, '#c94f3d');
    line(ctx, x - 12, 490, x - 14, 516, '#5b4030', 5);
    line(ctx, x + 12, 490, x + 14, 516, '#5b4030', 5);
  }
  lantern(ctx, 252, 282, 15, '#ffd23f', '#d9a441');
  lantern(ctx, 346, 282, 15, '#ef6f9c', '#c44a74');
}

function teaStall(ctx, F) {
  for (const x of [382, 548]) { rr(ctx, x, 240, 9, 206, 3); ctx.fillStyle = '#5b4030'; ctx.fill(); }
  awning(ctx, 370, 200, 196, '#6d3b8e');
  rr(ctx, 374, 392, 188, 20, 4); ctx.fillStyle = '#7a4a2e'; ctx.fill();
  rr(ctx, 382, 412, 172, 62, 4); ctx.fillStyle = '#553a63'; ctx.fill();
  label(ctx, 'TEA & SPICE', 468, 438, 18, '#ffd98a', 800, 'Georgia, serif');
  // jars of spice in a row; one jar's contents change colour
  const jars = [[398, '#e4572e'], [430, '#e8a33d'], [462, '#c94f3d'], [494, '#8e6cc8'], [526, '#3f9159']];
  jars.forEach(([x, c], i) => {
    rr(ctx, x - 13, 352, 26, 40, 6);
    ctx.fillStyle = 'rgba(230,240,245,0.88)'; ctx.fill();
    rr(ctx, x - 10, 362, 20, 27, 4);
    ctx.fillStyle = c; ctx.fill();
    rr(ctx, x - 14, 345, 28, 9, 3); ctx.fillStyle = '#8a5a3b'; ctx.fill();
    if (i === 2) { /* the chilli jar sits centre */ }
  });
  // the big pickle jar on the side shelf
  rr(ctx, 336, 392, 44, 10, 3); ctx.fillStyle = '#7a4a2e'; ctx.fill();
  rr(ctx, 340, 342, 32, 52, 9);
  ctx.fillStyle = 'rgba(230,240,245,0.9)'; ctx.fill();
  rr(ctx, 344, 354, 24, 37, 6);
  ctx.fillStyle = F.has('jar') ? '#9b5de5' : '#57a05e';
  ctx.fill();
  for (const [x, y] of [[350, 366], [360, 378], [350, 386]]) {
    ellipse(ctx, x, y, 4.6, 8, F.has('jar') ? '#7b3fc9' : '#2f7047', 0.4);
  }
  rr(ctx, 338, 334, 36, 10, 3); ctx.fillStyle = '#c94f3d'; ctx.fill();
  // dried fish hanging from the awning; one is a difference
  const fish = (x, y) => {
    line(ctx, x, 238, x, y - 16, '#c9c9c9', 2);
    ellipse(ctx, x, y, 9, 20, '#b8c4cc');
    poly(ctx, [[x - 8, y - 18], [x + 8, y - 18], [x, y - 30]], '#8fa5b3');
    circle(ctx, x - 3, y + 12, 2.2, '#33414d');
    ctx.beginPath(); ctx.arc(x, y + 2, 6, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = 'rgba(70,90,105,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  };
  fish(410, 272);
  if (!F.has('fish')) fish(446, 272);
  fish(482, 272);
  lantern(ctx, 540, 278, 16, '#2ec4b6', '#1d8a80');
}

function cratesCatAndBike(ctx, F) {
  // stacked crates the cat sleeps on
  for (const [x, y] of [[436, 452], [496, 452], [466, 416]]) {
    rr(ctx, x - 30, y, 60, 36, 4); ctx.fillStyle = '#7a5638'; ctx.fill();
    line(ctx, x - 30, y + 12, x + 30, y + 12, 'rgba(50,32,18,0.55)', 3);
    line(ctx, x - 30, y + 24, x + 30, y + 24, 'rgba(50,32,18,0.55)', 3);
  }
  if (!F.has('cat')) cat(ctx, 470, 400, 1.12, '#e8a35c', { collar: '#c94f3d', stripes: true });
  // bicycle leaning at the right edge
  ctx.save();
  ctx.strokeStyle = '#d96a7e';
  ctx.lineWidth = 4.6;
  for (const x of [486, 552]) {
    ctx.beginPath(); ctx.arc(x, 510, 27, 0, Math.PI * 2);
    ctx.strokeStyle = '#2b2b33'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, 510, 23, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(200,205,215,0.75)'; ctx.lineWidth = 1.6; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI;
      line(ctx, x - Math.cos(a) * 23, 510 - Math.sin(a) * 23,
        x + Math.cos(a) * 23, 510 + Math.sin(a) * 23, 'rgba(200,205,215,0.55)', 1.4);
    }
  }
  ctx.strokeStyle = '#d96a7e'; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(486, 510); ctx.lineTo(516, 462); ctx.lineTo(552, 510);
  ctx.moveTo(516, 462); ctx.lineTo(540, 458); ctx.lineTo(552, 510);
  ctx.moveTo(486, 510); ctx.lineTo(512, 510); ctx.lineTo(516, 462);
  ctx.stroke();
  line(ctx, 506, 458, 524, 458, '#33302a', 6);       // saddle
  line(ctx, 540, 458, 546, 442, '#c9c9c9', 4);       // stem
  ctx.beginPath(); ctx.arc(546, 440, 9, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#c9c9c9'; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
  // the basket and its flowers
  poly(ctx, [[534, 452], [572, 452], [566, 484], [540, 484]], '#a8743f');
  for (const y of [462, 472]) line(ctx, 536, y, 570, y, 'rgba(80,50,24,0.6)', 2.6);
  if (!F.has('basket')) {
    flower(ctx, 544, 444, 10, '#ef6f9c', '#ffe08a');
    flower(ctx, 558, 440, 11, '#ffd23f', '#e07b39');
    flower(ctx, 568, 448, 8, '#ffffff', '#ffd23f');
    leaf(ctx, 550, 452, 16, 6, -0.7, '#3f9159');
    leaf(ctx, 562, 452, 15, 6, 0.7, '#2f7047');
  }
}

function cobbles(ctx) {
  vgrad(ctx, 0, 474, 580, 86, [[0, '#4a3a5e'], [1, '#2e2440']]);
  const rnd = seeded(53);
  for (let row = 0; row < 4; row++) {
    const y = 486 + row * 20;
    for (let i = 0; i < 11; i++) {
      const x = 26 + i * 54 + (row % 2) * 26 + rnd() * 8;
      ellipse(ctx, x, y, 24, 8.5, row % 2 ? '#55436b' : '#4e3d63');
      ellipse(ctx, x - 6, y - 3, 9, 3, 'rgba(255,220,160,0.16)');
    }
  }
  // lantern light pooling on the stones
  glow(ctx, 128, 512, 110, '#ffb703', 0.20);
  glow(ctx, 298, 516, 100, '#ffca6a', 0.18);
  glow(ctx, 470, 512, 110, '#ef6f9c', 0.16);
}

export function drawMarket(ctx, F) {
  skyAndRoofs(ctx, F);
  bunting(ctx, F);
  cobbles(ctx);
  fruitStall(ctx, F);
  noodleCart(ctx, F);
  teaStall(ctx, F);
  cratesCatAndBike(ctx, F);
  lantern(ctx, 292, 268, 19, '#e4572e', '#b83a1c');
  line(ctx, 292, 226, 292, 248, '#c9c9c9', 2.4);
  const g = ctx.createRadialGradient(290, 260, 230, 290, 280, 470);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,8,32,0.30)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 580, 560);
}
