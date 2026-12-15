// art.js — shared drawing helpers for the three hand-drawn scenes.
// Every scene is painted with plain canvas paths: no images, no fonts
// beyond the system stack, nothing loaded over the network.

/** Deterministic pseudo-random generator so both panels match exactly. */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Rounded rectangle path. */
export function rr(ctx, x, y, w, h, r) {
  const q = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + q, y);
  ctx.arcTo(x + w, y, x + w, y + h, q);
  ctx.arcTo(x + w, y + h, x, y + h, q);
  ctx.arcTo(x, y + h, x, y, q);
  ctx.arcTo(x, y, x + w, y, q);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

/** Vertical gradient fill for a rectangle. */
export function vgrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [t, c] of stops) g.addColorStop(t, c);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** A soft radial glow (lantern light, moon halo, lamp shine). */
export function glow(ctx, x, y, r, color, alpha = 0.35) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One leaf: a pointed oval rotated by `ang`, with a centre vein. */
export function leaf(ctx, x, y, len, wid, ang, fill, vein) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(wid, -len * 0.45, 0, -len);
  ctx.quadraticCurveTo(-wid, -len * 0.45, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  if (vein) line(ctx, 0, -4, 0, -len + 5, vein, 1.6);
  ctx.restore();
}

/** A simple five-petal flower with a bright centre. */
export function flower(ctx, x, y, r, petal, centre) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72,
      r * 0.62, r * 0.42, petal, a);
  }
  circle(ctx, x, y, r * 0.42, centre);
}

/** A hanging paper lantern with ribs and a tassel. */
export function lantern(ctx, x, y, r, body, rib) {
  glow(ctx, x, y, r * 3.1, body, 0.30);
  ellipse(ctx, x, y, r, r * 0.82, body);
  ctx.save();
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.4;
  for (const t of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(t) * r + 1.5, r * 0.82, 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.55;
    ctx.stroke();
  }
  ctx.restore();
  rr(ctx, x - r * 0.34, y - r * 0.98, r * 0.68, r * 0.22, 2);
  ctx.fillStyle = '#5b3a22'; ctx.fill();
  line(ctx, x, y + r * 0.82, x, y + r * 1.35, '#c94f3d', 2.4);
  circle(ctx, x, y + r * 1.42, r * 0.13, '#e8b34b');
}

/** A sitting cat silhouette with ears, tail and closed happy eyes. */
export function cat(ctx, x, y, s, fur, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // tail curled around the side
  ctx.beginPath();
  ctx.arc(16, 4, 13, Math.PI * 0.15, Math.PI * 1.25);
  ctx.strokeStyle = fur; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
  ellipse(ctx, 0, 0, 17, 15, fur);                 // body
  circle(ctx, -3, -19, 12.5, fur);                  // head
  poly(ctx, [[-14, -26], [-12, -38], [-5, -29]], fur);  // ears
  poly(ctx, [[2, -29], [8, -38], [9, -25]], fur);
  if (opts.bow) {                                   // a little bow on one ear
    poly(ctx, [[6, -34], [16, -39], [15, -29]], '#e4577a');
    poly(ctx, [[6, -34], [-2, -40], [-1, -29]], '#e4577a');
    circle(ctx, 6, -34, 3, '#c93a5e');
  }
  if (opts.stripes) {
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2.6;
    for (const dx of [-9, -2, 5]) {
      ctx.beginPath(); ctx.moveTo(dx, -8); ctx.lineTo(dx + 2, 6); ctx.stroke();
    }
  }
  // closed eyes + nose
  ctx.strokeStyle = 'rgba(30,20,16,0.85)'; ctx.lineWidth = 1.8;
  for (const dx of [-8, 3]) {
    ctx.beginPath(); ctx.arc(dx, -20, 3.2, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  }
  poly(ctx, [[-4.4, -15.5], [-1.2, -15.5], [-2.8, -13.2]], '#d96a7e');
  if (opts.collar) {
    ctx.beginPath(); ctx.arc(-3, -11, 9.5, Math.PI * 0.25, Math.PI * 0.8);
    ctx.strokeStyle = opts.collar; ctx.lineWidth = 3.4; ctx.stroke();
    circle(ctx, -3, -2.5, 3, '#f2c94c');
  }
  ctx.restore();
}

/** A butterfly with two-tone wings. */
export function butterfly(ctx, x, y, s, wing, spot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ellipse(ctx, -8, -5, 9, 6, wing, -0.6);
  ellipse(ctx, 8, -5, 9, 6, wing, 0.6);
  ellipse(ctx, -6.5, 5, 6.5, 4.6, wing, 0.55);
  ellipse(ctx, 6.5, 5, 6.5, 4.6, wing, -0.55);
  circle(ctx, -9, -6, 2.4, spot);
  circle(ctx, 9, -6, 2.4, spot);
  ellipse(ctx, 0, 0, 2.2, 8, '#33241d');
  line(ctx, 0, -8, -5, -14, '#33241d', 1.4);
  line(ctx, 0, -8, 5, -14, '#33241d', 1.4);
  ctx.restore();
}

/** A bird in profile: body, wing, beak, tail, eye. */
export function bird(ctx, x, y, s, body, wing, beak = '#e8a33d') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  poly(ctx, [[-13, 2], [-25, -5], [-22, 7], [-12, 8]], wing);   // tail
  ellipse(ctx, 0, 0, 15, 10.5, body, -0.25);                      // body
  circle(ctx, 12, -8, 7.5, body);                                 // head
  poly(ctx, [[18, -10], [27, -7], [18, -4]], beak);              // beak
  ellipse(ctx, -2, 0, 9.5, 5.5, wing, -0.5);                      // wing
  circle(ctx, 14, -10, 1.7, '#1d1712');                           // eye
  line(ctx, 2, 10, 2, 16, '#6b4a2f', 1.8);
  line(ctx, 8, 9, 8, 15, '#6b4a2f', 1.8);
  ctx.restore();
}

/** A clay flower pot with a rim and a saucer. */
export function pot(ctx, x, y, w, h, clay = '#b45a36', rim = '#c96a41') {
  poly(ctx, [[x - w / 2, y], [x + w / 2, y], [x + w * 0.36, y + h], [x - w * 0.36, y + h]], clay);
  rr(ctx, x - w / 2 - 3, y - 9, w + 6, 12, 3);
  ctx.fillStyle = rim; ctx.fill();
  ellipse(ctx, x, y + h + 4, w * 0.46, 5, 'rgba(0,0,0,0.20)');
}

/** A stack of books with coloured spines. */
export function books(ctx, x, y, colors, w = 54) {
  let cy = y;
  colors.forEach((c, i) => {
    const bw = w - i * 5, bh = 11;
    rr(ctx, x - bw / 2, cy - bh, bw, bh, 2.5);
    ctx.fillStyle = c; ctx.fill();
    rr(ctx, x - bw / 2 + 4, cy - bh + 2.5, bw - 12, 2.2, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
    cy -= bh + 1.5;
  });
  return cy;
}

/** Text with a soft shadow, centred. */
export function label(ctx, text, x, y, size, fill, weight = 700, font = 'Georgia, serif') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 1.5;
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}
