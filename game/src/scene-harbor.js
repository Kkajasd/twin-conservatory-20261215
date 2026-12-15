// scene-harbor.js — Scene 3: "Harbour at Dusk", the hardest set.
// Same contract as scenes 1-2: draw(ctx, F) with F the active mutations.

import { seeded, rr, circle, ellipse, line, poly, vgrad, glow, leaf, flower, lantern, cat, label } from './art.js';

export const DIFFS = [
  { id: 'beam', x: 196, y: 132, r: 44, label: 'the lighthouse beam switched off' },
  { id: 'stripes', x: 92, y: 262, r: 40, label: 'the lighthouse was repainted' },
  { id: 'gull', x: 438, y: 112, r: 34, label: 'a gull flew away' },
  { id: 'flag', x: 312, y: 177, r: 32, label: 'the mast flag is gone' },
  { id: 'sail', x: 290, y: 292, r: 46, label: 'the mainsail changed colour' },
  { id: 'window', x: 533, y: 296, r: 32, label: 'the cottage window went dark' },
  { id: 'hull', x: 148, y: 430, r: 42, label: 'the little boat was repainted' },
  { id: 'buoy', x: 522, y: 402, r: 34, label: 'the buoy drifted off' },
  { id: 'ring', x: 448, y: 450, r: 36, label: 'the life ring changed colour' },
  { id: 'scarf', x: 354, y: 498, r: 38, label: 'the harbour cat swapped its scarf' },
  { id: 'crab', x: 196, y: 510, r: 34, label: 'the crab scuttled away' },
  { id: 'lantern', x: 538, y: 466, r: 36, label: 'the dock lantern changed colour' },
];

function skySea(ctx, F) {
  vgrad(ctx, 0, 0, 580, 330, [[0, '#3b3a6e'], [0.45, '#9a5b8f'], [0.78, '#e8846b'], [1, '#f7b267']]);
  const rnd = seeded(61);
  for (let i = 0; i < 46; i++) {
    ctx.globalAlpha = 0.25 + rnd() * 0.7;
    circle(ctx, rnd() * 580, rnd() * 130, rnd() * 1.5 + 0.5, '#fff3e0');
  }
  ctx.globalAlpha = 1;
  glow(ctx, 330, 318, 150, '#ffd98a', 0.65);
  circle(ctx, 330, 322, 34, '#ffe9b8');
  // clouds in bands
  for (const [x, y, w, c] of [[120, 84, 150, 'rgba(90,64,110,0.75)'], [420, 60, 180, 'rgba(80,58,104,0.8)'],
    [250, 150, 200, 'rgba(196,110,110,0.55)'], [500, 168, 130, 'rgba(196,110,110,0.5)'], [80, 196, 120, 'rgba(220,140,110,0.45)']]) {
    ellipse(ctx, x, y, w / 2, 13, c);
    ellipse(ctx, x - w / 4, y + 8, w / 3, 10, c);
    ellipse(ctx, x + w / 4, y + 7, w / 3.4, 9, c);
  }
  // gulls; one is a difference
  const gull = (x, y, s) => {
    ctx.save();
    ctx.strokeStyle = 'rgba(40,34,58,0.9)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 14 * s, y);
    ctx.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y);
    ctx.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 14 * s, y);
    ctx.stroke();
    ctx.restore();
  };
  gull(150, 120, 1);
  gull(196, 96, 0.8);
  gull(392, 138, 0.9);
  if (!F.has('gull')) gull(438, 112, 1.05);
  gull(486, 146, 0.75);
  // sea
  vgrad(ctx, 0, 330, 580, 150, [[0, '#e8906b'], [0.25, '#8a5f83'], [0.6, '#3f4a7a'], [1, '#2c3560']]);
  // sun path glitter
  const r2 = seeded(77);
  for (let i = 0; i < 70; i++) {
    const y = 336 + r2() * 128;
    const spread = 26 + (y - 330) * 0.55;
    const x = 330 + (r2() - 0.5) * 2 * spread;
    line(ctx, x - 6 - r2() * 12, y, x + 6 + r2() * 12, y, 'rgba(255,217,138,0.55)', 2.4);
  }
  for (let i = 0; i < 42; i++) {
    const x = r2() * 580, y = 340 + r2() * 130;
    line(ctx, x, y, x + 14 + r2() * 22, y, 'rgba(200,215,245,0.30)', 2);
  }
  // distant headland
  poly(ctx, [[400, 332], [480, 296], [580, 318], [580, 336], [400, 336]], '#4a3a63');
  poly(ctx, [[0, 334], [60, 310], [130, 334]], '#54406b');
}

function lighthouse(ctx, F) {
  // rocks
  poly(ctx, [[18, 402], [52, 356], [104, 348], [150, 378], [168, 404]], '#4a4055');
  poly(ctx, [[40, 402], [76, 366], [122, 380], [140, 404]], '#5a4d68');
  ellipse(ctx, 92, 406, 86, 10, 'rgba(255,255,255,0.25)');
  // tower with bands; the band colour is a difference
  const band = F.has('stripes') ? '#1d8a80' : '#c94f3d';
  const tower = [[68, 356], [76, 196], [108, 196], [116, 356]];
  poly(ctx, tower, '#fdf6e3');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(68, 356); ctx.lineTo(76, 196); ctx.lineTo(108, 196); ctx.lineTo(116, 356);
  ctx.closePath(); ctx.clip();
  for (const y of [216, 262, 308]) {
    ctx.fillStyle = band;
    ctx.fillRect(60, y, 64, 24);
  }
  ctx.fillStyle = 'rgba(90,60,80,0.20)';
  ctx.fillRect(96, 196, 22, 160);
  ctx.restore();
  // door and windows
  rr(ctx, 84, 318, 16, 38, 7); ctx.fillStyle = '#4a3226'; ctx.fill();
  circle(ctx, 97, 338, 2, '#ffd98a');
  for (const y of [238, 284]) {
    rr(ctx, 86, y, 12, 16, 5); ctx.fillStyle = '#ffd98a'; ctx.fill();
    glow(ctx, 92, y + 8, 20, '#ffd98a', 0.35);
  }
  // gallery, lamp room, roof
  rr(ctx, 66, 184, 52, 12, 4); ctx.fillStyle = '#33302a'; ctx.fill();
  rr(ctx, 76, 152, 32, 34, 4); ctx.fillStyle = '#ffe9b8'; ctx.fill();
  for (const x of [84, 92, 100]) line(ctx, x, 152, x, 186, '#33302a', 2.6);
  poly(ctx, [[70, 154], [92, 124], [114, 154]], '#33302a');
  circle(ctx, 92, 120, 4.4, '#c94f3d');
  glow(ctx, 92, 168, 52, '#ffe9b8', 0.55);
  // the beam sweeping out to sea; a difference
  if (!F.has('beam')) {
    const g = ctx.createLinearGradient(108, 168, 330, 108);
    g.addColorStop(0, 'rgba(255,240,190,0.55)');
    g.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = g;
    poly(ctx, [[106, 156], [336, 92], [330, 150], [106, 182]], null);
    ctx.fill();
  }
  // keeper's cottage beside the tower
  rr(ctx, 126, 330, 56, 40, 3); ctx.fillStyle = '#e8dcc8'; ctx.fill();
  poly(ctx, [[120, 332], [154, 308], [188, 332]], '#8a4a3a');
  rr(ctx, 146, 344, 15, 26, 3); ctx.fillStyle = '#5b4030'; ctx.fill();
  rr(ctx, 164, 340, 12, 13, 2); ctx.fillStyle = '#ffd98a'; ctx.fill();
}

function sailboat(ctx, F) {
  const x = 292, waterY = 428;
  // reflection
  ellipse(ctx, x, waterY + 16, 74, 9, 'rgba(255,217,138,0.28)');
  // mast and rigging
  line(ctx, x, 168, x, 402, '#5b4030', 5);
  line(ctx, x, 176, x - 78, 400, 'rgba(50,40,60,0.75)', 2);
  line(ctx, x, 176, x + 86, 398, 'rgba(50,40,60,0.75)', 2);
  // the little flag at the masthead; a difference
  if (!F.has('flag')) {
    poly(ctx, [[x, 168], [x + 34, 176], [x, 186]], '#e4572e');
    circle(ctx, x + 12, 177, 3.4, '#ffd23f');
  }
  // mainsail; its colour is a difference
  const sail = F.has('sail') ? '#f2b544' : '#fdf6e3';
  poly(ctx, [[x + 6, 182], [x + 6, 392], [x + 88, 392]], sail);
  poly(ctx, [[x + 6, 182], [x + 6, 392], [x + 40, 392]], 'rgba(200,170,140,0.35)');
  ctx.save();
  ctx.strokeStyle = 'rgba(150,120,95,0.55)';
  ctx.lineWidth = 2;
  for (const t of [0.28, 0.52, 0.76]) {
    const y = 182 + t * 210;
    line(ctx, x + 6, y, x + 6 + 82 * t, y, 'rgba(150,120,95,0.55)', 2);
  }
  ctx.restore();
  circle(ctx, x + 34, 320, 15, 'rgba(201,79,61,0.85)');
  label(ctx, '7', x + 34, 321, 19, '#fdf6e3', 800, 'Georgia, serif');
  // jib
  poly(ctx, [[x - 6, 196], [x - 6, 392], [x - 76, 392]], '#f7e8bd');
  poly(ctx, [[x - 6, 196], [x - 6, 392], [x - 34, 392]], 'rgba(200,170,140,0.30)');
  // hull
  poly(ctx, [[x - 92, 398], [x + 100, 398], [x + 72, 432], [x - 58, 432]], '#7a3b2e');
  poly(ctx, [[x - 92, 398], [x + 100, 398], [x + 94, 410], [x - 84, 410]], '#2ec4b6');
  label(ctx, 'WANDERER', x + 4, 422, 13, '#ffe9b8', 800, 'Georgia, serif');
  // lantern at the stern and a figure at the tiller
  line(ctx, x - 84, 398, x - 84, 372, '#5b4030', 3.4);
  lantern(ctx, x - 84, 386, 11, '#ffb703', '#d18a26');
  circle(ctx, x - 52, 372, 10, '#e8b48c');
  poly(ctx, [[x - 64, 382], [x - 40, 382], [x - 44, 402], [x - 60, 402]], '#2f6b9c');
  ellipse(ctx, x - 52, 360, 15, 5, '#e8a33d');
  rr(ctx, x - 60, 346, 16, 14, 5); ctx.fillStyle = '#e8a33d'; ctx.fill();
}

function fishingBoat(ctx, F) {
  const x = 148, y = 438;
  ellipse(ctx, x, y + 26, 72, 8, 'rgba(255,217,138,0.22)');
  line(ctx, x - 6, y - 66, x - 6, y - 6, '#5b4030', 4);
  poly(ctx, [[x - 2, y - 62], [x - 2, y - 14], [x + 40, y - 14]], '#e8dcc8');
  // hull colour is a difference
  poly(ctx, [[x - 66, y - 12], [x + 70, y - 12], [x + 48, y + 20], [x - 44, y + 20]],
    F.has('hull') ? '#c94f3d' : '#1d8a80');
  poly(ctx, [[x - 66, y - 12], [x + 70, y - 12], [x + 64, y], [x - 58, y]], '#fdf6e3');
  label(ctx, 'MINNOW', x + 2, y + 10, 11, '#fdf6e3', 800, 'Georgia, serif');
  // crates of fish and a net draped over the side
  rr(ctx, x - 46, y - 30, 34, 18, 3); ctx.fillStyle = '#8a5a3b'; ctx.fill();
  ellipse(ctx, x - 36, y - 32, 11, 4.6, '#b8c4cc', -0.3);
  ellipse(ctx, x - 20, y - 33, 11, 4.6, '#9fb4c0', 0.25);
  ctx.save();
  ctx.strokeStyle = 'rgba(240,235,215,0.65)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    line(ctx, x + 22 + i * 9, y - 12, x + 16 + i * 9, y + 22, 'rgba(240,235,215,0.65)', 1.6);
    line(ctx, x + 16, y - 4 + i * 7, x + 62, y - 8 + i * 7, 'rgba(240,235,215,0.5)', 1.4);
  }
  ctx.restore();
  circle(ctx, x + 44, y - 26, 8, '#e4572e');
  circle(ctx, x + 58, y - 20, 7, '#ffd23f');
}

function shoreCottages(ctx, F) {
  poly(ctx, [[436, 360], [580, 330], [580, 420], [470, 420]], '#4a4055');
  const cottage = (x, y, w, h, wall, roof, lit) => {
    rr(ctx, x, y, w, h, 3); ctx.fillStyle = wall; ctx.fill();
    poly(ctx, [[x - 6, y + 2], [x + w / 2, y - 26], [x + w + 6, y + 2]], roof);
    rr(ctx, x + w / 2 - 8, y + h - 30, 16, 30, 3); ctx.fillStyle = '#5b4030'; ctx.fill();
    for (const dx of [10, w - 24]) {
      rr(ctx, x + dx, y + 14, 14, 16, 2);
      ctx.fillStyle = lit ? '#ffd98a' : '#2c2a4a';
      ctx.fill();
      if (lit) glow(ctx, x + dx + 7, y + 22, 22, '#ffd98a', 0.3);
    }
  };
  cottage(452, 292, 62, 62, '#e8dcc8', '#8a4a3a', true);
  // the right cottage's window goes dark
  rr(ctx, 522, 272, 54, 56, 3); ctx.fillStyle = '#d9c8e8'; ctx.fill();
  poly(ctx, [[516, 274], [549, 248], [582, 274]], '#5a4a7a');
  rr(ctx, 542, 298, 15, 30, 3); ctx.fillStyle = '#5b4030'; ctx.fill();
  rr(ctx, 558, 252, 12, 24, 3); ctx.fillStyle = '#6d5a8e'; ctx.fill(); // chimney
  circle(ctx, 564, 244, 6, 'rgba(240,230,240,0.5)');
  circle(ctx, 572, 234, 8, 'rgba(240,230,240,0.35)');
  rr(ctx, 526, 288, 15, 17, 2);
  ctx.fillStyle = F.has('window') ? '#2c2a4a' : '#ffd98a';
  ctx.fill();
  if (!F.has('window')) glow(ctx, 533, 296, 26, '#ffd98a', 0.4);
  line(ctx, 533, 288, 533, 305, 'rgba(60,40,30,0.7)', 2.2);
  // washing line between the cottages
  ctx.beginPath();
  ctx.moveTo(466, 300);
  ctx.quadraticCurveTo(496, 316, 526, 302);
  ctx.strokeStyle = 'rgba(240,235,215,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  rr(ctx, 478, 306, 16, 20, 2); ctx.fillStyle = '#fdf6e3'; ctx.fill();
  rr(ctx, 498, 308, 14, 17, 2); ctx.fillStyle = '#ef6f9c'; ctx.fill();
}

function dock(ctx, F) {
  // plank dock across the foreground
  poly(ctx, [[0, 470], [580, 452], [580, 560], [0, 560]], '#6e4f36');
  for (let i = 0; i < 9; i++) {
    const y = 476 + i * 11;
    line(ctx, 0, y + 8, 580, y - 10, 'rgba(46,30,18,0.55)', 2.6);
  }
  for (let i = 0; i < 12; i++) {
    const x = 24 + i * 50;
    line(ctx, x, 466 - x * 0.03, x - 14, 560, 'rgba(46,30,18,0.35)', 2);
  }
  ellipse(ctx, 300, 512, 240, 30, 'rgba(255,190,120,0.14)');
  // mooring posts with rope
  for (const x of [66, 262, 452]) {
    rr(ctx, x, 446, 14, 52, 5); ctx.fillStyle = '#4a3626'; ctx.fill();
    ellipse(ctx, x + 7, 447, 8, 3.6, '#6e5138');
  }
  ctx.beginPath();
  ctx.moveTo(80, 462);
  ctx.quadraticCurveTo(170, 486, 262, 460);
  ctx.quadraticCurveTo(360, 484, 452, 458);
  ctx.strokeStyle = '#c9b18a';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  // barrels and crates
  const barrel = (x, y) => {
    rr(ctx, x - 19, y - 44, 38, 46, 9); ctx.fillStyle = '#8a5a3b'; ctx.fill();
    for (const dy of [-36, -20, -6]) line(ctx, x - 19, y + dy, x + 19, y + dy, '#4a3626', 3.4);
    ellipse(ctx, x, y - 44, 19, 5.4, '#a8743f');
  };
  barrel(104, 522);
  barrel(146, 530);
  rr(ctx, 300, 500, 66, 44, 4); ctx.fillStyle = '#7a5638'; ctx.fill();
  line(ctx, 300, 514, 366, 514, 'rgba(50,32,18,0.55)', 3);
  line(ctx, 300, 530, 366, 530, 'rgba(50,32,18,0.55)', 3);
  // the harbour cat on the crate, scarf colour is a difference
  cat(ctx, 354, 486, 1.05, '#8a7a68', { stripes: true });
  ctx.save();
  ctx.beginPath();
  ctx.arc(351, 474, 11, Math.PI * 0.15, Math.PI * 0.9);
  ctx.strokeStyle = F.has('scarf') ? '#2ec4b6' : '#e4572e';
  ctx.lineWidth = 6;
  ctx.stroke();
  line(ctx, 362, 480, 368, 498, F.has('scarf') ? '#2ec4b6' : '#e4572e', 6);
  ctx.restore();
  // bucket of fish
  poly(ctx, [[404, 506], [436, 506], [430, 540], [410, 540]], '#7a8b99');
  ellipse(ctx, 420, 506, 16, 4.6, '#5f7180');
  poly(ctx, [[414, 504], [406, 488], [420, 492]], '#b8c4cc');
  poly(ctx, [[426, 504], [434, 490], [420, 494]], '#9fb4c0');
  // life ring on its post; segment colour is a difference
  line(ctx, 448, 470, 448, 540, '#4a3626', 7);
  circle(ctx, 448, 450, 24, '#fdf6e3');
  ctx.save();
  ctx.strokeStyle = F.has('ring') ? '#2f6b9c' : '#e4572e';
  ctx.lineWidth = 11;
  for (const a of [0.4, 1.97, 3.54, 5.11]) {
    ctx.beginPath();
    ctx.arc(448, 450, 18.5, a, a + 0.85);
    ctx.stroke();
  }
  ctx.restore();
  circle(ctx, 448, 450, 11, '#6e4f36');
  // dock lantern post; lantern colour is a difference
  line(ctx, 538, 540, 538, 452, '#33302a', 6);
  line(ctx, 538, 452, 520, 442, '#33302a', 5);
  lantern(ctx, 538, 470, 16, F.has('lantern') ? '#ef6f9c' : '#ffb703', F.has('lantern') ? '#c44a74' : '#d18a26');
  // coiled rope
  ctx.save();
  ctx.strokeStyle = '#c9b18a';
  for (const r of [20, 14, 8]) {
    ctx.beginPath();
    ctx.ellipse(238, 532, r, r * 0.42, 0, 0, Math.PI * 2);
    ctx.lineWidth = 3.4;
    ctx.stroke();
  }
  ctx.restore();
  // the crab; a difference
  if (!F.has('crab')) {
    const x = 196, y = 512;
    ellipse(ctx, x, y, 17, 11, '#e4572e');
    circle(ctx, x - 22, y - 8, 8, '#e4572e');
    circle(ctx, x + 22, y - 8, 8, '#e4572e');
    poly(ctx, [[x - 26, y - 14], [x - 16, y - 12], [x - 24, y - 4]], '#fdf6e3');
    poly(ctx, [[x + 26, y - 14], [x + 16, y - 12], [x + 24, y - 4]], '#fdf6e3');
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        line(ctx, x + s * 14, y + 4 + i * 3, x + s * (26 + i * 4), y + 12 + i * 4, '#c94f3d', 3.4);
      }
      line(ctx, x + s * 5, y - 10, x + s * 7, y - 18, '#c94f3d', 2.6);
      circle(ctx, x + s * 7, y - 19, 3, '#33302a');
    }
  }
  // starfish and shells scattered on the planks
  flower(ctx, 70, 540, 10, '#ff9e6d', '#e07b39');
  ellipse(ctx, 492, 536, 9, 6, '#f7c8d8', 0.4);
  ellipse(ctx, 512, 546, 7, 5, '#fdf6e3', -0.3);
}

function buoy(ctx, F) {
  if (F.has('buoy')) return;
  const x = 522, y = 402;
  ellipse(ctx, x, y + 22, 26, 6, 'rgba(255,255,255,0.35)');
  poly(ctx, [[x - 16, y + 18], [x + 16, y + 18], [x + 9, y - 14], [x - 9, y - 14]], '#e4572e');
  poly(ctx, [[x - 13, y + 4], [x + 13, y + 4], [x + 11, y - 6], [x - 11, y - 6]], '#fdf6e3');
  line(ctx, x, y - 14, x, y - 30, '#8a3325', 4);
  glow(ctx, x, y - 34, 26, '#ffd98a', 0.6);
  circle(ctx, x, y - 34, 6, '#ffe9b8');
  // a seal's head bobbing nearby (same in both)
  ellipse(ctx, 468, 424, 13, 10, '#7a8b99');
  circle(ctx, 463, 420, 2, '#26303a');
  circle(ctx, 473, 420, 2, '#26303a');
  ellipse(ctx, 468, 427, 5, 3.6, '#c7d0d6');
  ellipse(ctx, 468, 434, 18, 4, 'rgba(255,255,255,0.3)');
}

export function drawHarbor(ctx, F) {
  skySea(ctx, F);
  lighthouse(ctx, F);
  shoreCottages(ctx, F);
  sailboat(ctx, F);
  fishingBoat(ctx, F);
  buoy(ctx, F);
  dock(ctx, F);
  const g = ctx.createRadialGradient(290, 260, 230, 290, 280, 470);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(30,20,50,0.26)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 580, 560);
}
