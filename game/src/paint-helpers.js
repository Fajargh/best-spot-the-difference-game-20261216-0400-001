// Shared drawing primitives for the three hand-painted canvas scenes.
// Every scene is drawn twice from the same code: once plain (the original)
// and once with a set of difference ids switched on (the twin).

export const W = 600;
export const H = 450;

// Deterministic little RNG so both panels scatter stars/pebbles identically.
export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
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

// A five-pointed star centred on (x, y).
export function star(ctx, x, y, r, fill, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// Scattered pin-prick stars in the top `depth` pixels.
export function starField(ctx, seed, count, depth, colors = ['#ffffff', '#ffe9b0', '#bcd8ff']) {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const x = rng() * W;
    const y = rng() * depth;
    const r = 0.8 + rng() * 1.9;
    circle(ctx, x, y, r, colors[i % colors.length]);
    if (rng() > 0.86) star(ctx, x, y, r * 3.2, 'rgba(255,240,200,0.85)');
  }
}

// A hanging paper lantern with ribs, tassel and a warm glow.
export function lantern(ctx, x, y, r, body, rib) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 2.6);
  glow.addColorStop(0, 'rgba(255,205,110,0.5)');
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  ellipse(ctx, x, y, r * 0.82, r, body);
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.6;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * 0.82 * Math.cos(k * 1.4)), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, x - r * 0.34, y - r - 5, r * 0.68, 6, '#5b3a1e');
  rect(ctx, x - r * 0.34, y + r - 1, r * 0.68, 6, '#5b3a1e');
  line(ctx, x, y + r + 5, x, y + r + 16, '#e4572e', 3);
  circle(ctx, x, y + r + 19, 3.5, '#ffd166');
}

// A wooden crate with cross braces and an optional painted mark.
export function crate(ctx, x, y, size, wood = '#a9743f', mark = null) {
  rect(ctx, x, y, size, size, wood);
  ctx.strokeStyle = 'rgba(70,42,16,0.85)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
  line(ctx, x + 3, y + 3, x + size - 3, y + size - 3, 'rgba(70,42,16,0.55)', 3);
  line(ctx, x + size - 3, y + 3, x + 3, y + size - 3, 'rgba(70,42,16,0.55)', 3);
  if (mark === 'star') star(ctx, x + size / 2, y + size / 2, size * 0.2, '#ffe9b0');
  if (mark === 'fish') {
    ellipse(ctx, x + size / 2, y + size / 2, size * 0.24, size * 0.12, '#bcd8ff');
    poly(ctx, [[x + size * 0.72, y + size / 2], [x + size * 0.88, y + size * 0.36], [x + size * 0.88, y + size * 0.64]], '#bcd8ff');
    circle(ctx, x + size * 0.4, y + size * 0.46, 2.4, '#12314f');
  }
}

// A clay jar / amphora with a patterned band.
export function jar(ctx, x, y, h, body, band) {
  const w = h * 0.62;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.28, y - h);
  ctx.bezierCurveTo(x - w * 0.62, y - h * 0.72, x - w * 0.55, y - h * 0.2, x - w * 0.34, y);
  ctx.lineTo(x + w * 0.34, y);
  ctx.bezierCurveTo(x + w * 0.55, y - h * 0.2, x + w * 0.62, y - h * 0.72, x + w * 0.28, y - h);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  rect(ctx, x - w * 0.34, y - h - 7, w * 0.68, 9, band);
  ctx.save();
  ctx.clip();
  rect(ctx, x - w / 2, y - h * 0.58, w, h * 0.16, band);
  for (let i = -2; i <= 2; i++) star(ctx, x + i * w * 0.2, y - h * 0.5, 4.5, '#fff3d6');
  ctx.restore();
  ellipse(ctx, x - w * 0.2, y - h * 0.78, w * 0.1, h * 0.16, 'rgba(255,255,255,0.35)', 0.4);
}

// A sitting cat silhouette with tail, ears and glowing eyes.
export function cat(ctx, x, y, s, fur = '#2b2440') {
  ellipse(ctx, x, y - s * 0.32, s * 0.42, s * 0.36, fur);            // body
  circle(ctx, x + s * 0.1, y - s * 0.82, s * 0.3, fur);              // head
  poly(ctx, [[x - s * 0.14, y - s * 1.02], [x - s * 0.08, y - s * 1.3], [x + s * 0.1, y - s * 1.06]], fur);
  poly(ctx, [[x + s * 0.16, y - s * 1.06], [x + s * 0.34, y - s * 1.3], [x + s * 0.38, y - s * 1.0]], fur);
  ctx.beginPath();                                                    // tail curl
  ctx.arc(x - s * 0.45, y - s * 0.18, s * 0.3, Math.PI * 0.4, Math.PI * 1.5);
  ctx.strokeStyle = fur;
  ctx.lineWidth = s * 0.14;
  ctx.stroke();
  circle(ctx, x + s * 0.0, y - s * 0.84, s * 0.045, '#ffd166');
  circle(ctx, x + s * 0.22, y - s * 0.84, s * 0.045, '#ffd166');
  ellipse(ctx, x + s * 0.28, y - s * 0.05, s * 0.22, s * 0.09, fur); // paw
}

// A leafy bush made of overlapping blobs with berries.
export function bush(ctx, x, y, r, greens = ['#2e7d4f', '#37995f', '#256b42'], berry = '#ff7a66') {
  const rng = makeRng(Math.floor(x * 7 + y * 13));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.34, r * (0.42 + rng() * 0.2), greens[i % 3]);
  }
  circle(ctx, x, y - r * 0.15, r * 0.55, greens[1]);
  for (let i = 0; i < 7; i++) {
    circle(ctx, x + (rng() - 0.5) * r * 1.5, y + (rng() - 0.5) * r * 0.8, 3.2, berry);
  }
}

// A simple flower: petals around a sunny centre, on a stem.
export function flower(ctx, x, y, petal, size = 9) {
  line(ctx, x, y, x, y - size * 2.1, '#2e7d4f', 3);
  ellipse(ctx, x - size * 0.55, y - size * 0.9, size * 0.5, size * 0.22, '#37995f', -0.6);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * size * 0.62, y - size * 2.1 + Math.sin(a) * size * 0.62, size * 0.52, petal);
  }
  circle(ctx, x, y - size * 2.1, size * 0.42, '#ffd166');
}
