// Scene 2 — Coral Harbour at dusk: lighthouse, sailboats, gulls and a dock.
import { W, H, circle, ellipse, rect, roundRect, poly, line, star, skyGradient, starField, crate, makeRng } from './paint-helpers.js';

export const harbourDiffs = [
  { id: 'gull', x: 252, y: 84, r: 38, label: 'a gull flew away' },
  { id: 'window', x: 99, y: 218, r: 34, label: 'a cottage window went dark' },
  { id: 'sail', x: 168, y: 258, r: 52, label: 'the big sail changed colour' },
  { id: 'lighthouse', x: 518, y: 222, r: 54, label: 'the lighthouse stripes turned blue' },
  { id: 'flag', x: 438, y: 210, r: 34, label: 'the mast pennant changed colour' },
  { id: 'fish', x: 368, y: 322, r: 40, label: 'the leaping fish vanished' },
  { id: 'buoy', x: 316, y: 378, r: 38, label: 'the striped buoy drifted off' },
  { id: 'crate', x: 128, y: 398, r: 42, label: 'the dock crate lost its star' },
];

function gull(ctx, x, y, s) {
  ctx.beginPath();
  ctx.arc(x - s * 0.5, y, s * 0.52, Math.PI * 1.08, Math.PI * 1.92);
  ctx.arc(x + s * 0.5, y, s * 0.52, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.stroke();
  ellipse(ctx, x, y + 3, s * 0.34, s * 0.18, '#ffffff');
  poly(ctx, [[x + s * 0.3, y + 1], [x + s * 0.52, y + 4], [x + s * 0.3, y + 7]], '#ffb703');
}

function boat(ctx, x, y, s, hull, sailColor, pennant) {
  // reflection
  ellipse(ctx, x, y + 26 * s, 62 * s, 8 * s, 'rgba(255,255,255,0.18)');
  line(ctx, x, y - 118 * s, x, y + 4 * s, '#5b3a1e', 5 * s);                    // mast
  poly(ctx, [[x + 4 * s, y - 114 * s], [x + 4 * s, y - 14 * s], [x + 58 * s, y - 14 * s]], sailColor);
  poly(ctx, [[x - 4 * s, y - 104 * s], [x - 4 * s, y - 14 * s], [x - 44 * s, y - 14 * s]], '#fff6dd');
  star(ctx, x + 24 * s, y - 52 * s, 11 * s, 'rgba(255,255,255,0.85)');
  poly(ctx, [[x, y - 118 * s], [x + 30 * s, y - 110 * s], [x, y - 101 * s]], pennant);
  poly(ctx, [[x - 66 * s, y], [x + 66 * s, y], [x + 44 * s, y + 24 * s], [x - 44 * s, y + 24 * s]], hull);
  rect(ctx, x - 66 * s, y - 6 * s, 132 * s, 8 * s, '#ffe9b0');
  for (let i = -2; i <= 2; i++) circle(ctx, x + i * 24 * s, y + 11 * s, 5 * s, '#12314f');
}

export function paintHarbour(ctx, changed) {
  skyGradient(ctx, [[0, '#2b4a7a'], [0.4, '#7a5a8c'], [0.62, '#e07a5f'], [0.72, '#f2b880']]);
  starField(ctx, 777, 60, 120);
  // low sun with halo
  const halo = ctx.createRadialGradient(300, 268, 8, 300, 268, 150);
  halo.addColorStop(0, 'rgba(255,214,140,0.85)');
  halo.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(140, 110, 320, 320);
  circle(ctx, 300, 268, 40, '#ffd98e');
  circle(ctx, 300, 268, 33, '#ffe9b0');

  // clouds
  for (const [cx, cy, s, col] of [[110, 70, 1, 'rgba(255,220,200,.85)'], [420, 52, 0.8, 'rgba(255,220,200,.7)'], [520, 104, 0.65, 'rgba(255,205,190,.75)'], [196, 128, 0.6, 'rgba(255,225,205,.6)']]) {
    ellipse(ctx, cx, cy, 52 * s, 17 * s, col);
    ellipse(ctx, cx - 30 * s, cy + 6 * s, 34 * s, 13 * s, col);
    ellipse(ctx, cx + 32 * s, cy + 5 * s, 36 * s, 14 * s, col);
    ellipse(ctx, cx + 2 * s, cy - 12 * s, 32 * s, 15 * s, col);
  }
  // gulls (difference: one is gone)
  gull(ctx, 150, 108, 26);
  if (!changed.has('gull')) gull(ctx, 252, 84, 30);
  gull(ctx, 352, 116, 22);
  gull(ctx, 92, 150, 18);

  // distant headland + cottages (left)
  poly(ctx, [[0, 300], [0, 238], [90, 214], [190, 238], [240, 300]], '#3d3a63');
  for (const [hx, hy, wall, roof] of [[26, 216, '#ffe9b0', '#e4572e'], [84, 200, '#ffd6c2', '#7209b7'], [140, 220, '#d8f3dc', '#2a9d8f']]) {
    rect(ctx, hx, hy, 44, 38, wall);
    poly(ctx, [[hx - 5, hy], [hx + 22, hy - 22], [hx + 49, hy]], roof);
    rect(ctx, hx + 17, hy + 18, 11, 20, '#5b3a1e');
  }
  // cottage windows (difference: the middle one goes dark)
  rect(ctx, 36, 228, 11, 13, '#ffd166');
  rect(ctx, 94, 212, 11, 13, changed.has('window') ? '#2b2440' : '#ffd166');
  rect(ctx, 150, 232, 11, 13, '#ffd166');
  // adjust diff anchor: window at (99,218) — handled in data below via label only

  // sea
  const sea = ctx.createLinearGradient(0, 292, 0, H);
  sea.addColorStop(0, '#2a7f9e');
  sea.addColorStop(0.5, '#1d5f7e');
  sea.addColorStop(1, '#14425e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 292, W, H - 292);
  // sun glitter path
  const rng = makeRng(31);
  for (let i = 0; i < 70; i++) {
    const y = 298 + rng() * 140;
    const spread = 26 + (y - 292) * 0.55;
    const x = 300 + (rng() - 0.5) * spread * 2;
    line(ctx, x, y, x + 12 + rng() * 22, y, 'rgba(255,217,142,0.55)', 2.4);
  }
  for (let i = 0; i < 46; i++) {
    const x = rng() * W, y = 300 + rng() * 142;
    line(ctx, x, y, x + 14 + rng() * 20, y, 'rgba(190,230,245,0.35)', 2);
  }

  // rocky islet + lighthouse (right)
  poly(ctx, [[452, 330], [486, 292], [548, 292], [586, 330], [574, 348], [466, 348]], '#4a4066');
  poly(ctx, [[478, 330], [500, 306], [536, 306], [558, 330]], '#5d5180');
  const stripe = changed.has('lighthouse') ? '#4361ee' : '#e63946';
  poly(ctx, [[496, 296], [504, 168], [532, 168], [540, 296]], '#fff6dd');
  ctx.save();
  poly(ctx, [[496, 296], [504, 168], [532, 168], [540, 296]], '#fff6dd');
  ctx.clip();
  for (const sy of [186, 222, 258]) rect(ctx, 492, sy, 52, 19, stripe);
  ctx.restore();
  rect(ctx, 510, 262, 15, 34, '#5b3a1e');
  circle(ctx, 518, 238, 7, '#ffd166');
  rect(ctx, 498, 156, 40, 13, '#2b2440');                       // gallery
  rect(ctx, 506, 128, 24, 29, '#ffeeb8');                       // lamp room
  circle(ctx, 518, 142, 9, '#fff3b0');
  poly(ctx, [[502, 128], [518, 106], [534, 128]], '#e4572e');   // cap
  // light beam
  poly(ctx, [[518, 142], [330, 96], [336, 150]], 'rgba(255,238,184,0.20)');

  // boats (differences: big sail colour, small pennant colour)
  boat(ctx, 152, 316, 1, '#8a3324', changed.has('sail') ? '#2ec4b6' : '#ff7a66', '#ffd166');
  boat(ctx, 428, 300, 0.72, '#2a5d8f', '#fff6dd', changed.has('flag') ? '#3ddc84' : '#f72585');

  // leaping fish (difference: it vanishes) with splash rings
  ellipse(ctx, 368, 344, 34, 7, 'rgba(255,255,255,0.35)');
  ellipse(ctx, 368, 344, 20, 4.5, 'rgba(255,255,255,0.5)');
  if (!changed.has('fish')) {
    ctx.save();
    ctx.translate(368, 322);
    ctx.rotate(-0.7);
    ellipse(ctx, 0, 0, 30, 12, '#ffb703');
    poly(ctx, [[26, 0], [44, -13], [44, 13]], '#e4572e');
    circle(ctx, -16, -3, 3.4, '#12314f');
    ctx.beginPath(); ctx.arc(-4, 0, 11, -1.1, 1.1);
    ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    for (const [dx, dy] of [[-26, 14], [4, 20], [28, 12]]) circle(ctx, 368 + dx, 322 + dy, 3, '#dff4ff');
  }

  // striped buoy (difference: it drifts away)
  if (!changed.has('buoy')) {
    ellipse(ctx, 316, 398, 30, 6, 'rgba(255,255,255,0.3)');
    poly(ctx, [[298, 396], [306, 362], [326, 362], [334, 396]], '#e63946');
    rect(ctx, 302, 376, 28, 9, '#fff6dd');
    circle(ctx, 316, 356, 7, '#ffd166');
    line(ctx, 316, 362, 316, 356, '#5b3a1e', 3);
  }

  // foreground dock with crates, barrels, rope and a lamp
  rect(ctx, 0, 408, 300, 42, '#6b4423');
  for (let i = 0; i < 6; i++) line(ctx, 0, 415 + i * 7, 300, 415 + i * 7, 'rgba(50,30,10,.55)', 2);
  for (const px of [24, 120, 216, 288]) rect(ctx, px, 408, 12, 42, '#54341a');
  crate(ctx, 96, 366, 58, '#a9743f', changed.has('crate') ? null : 'star');
  crate(ctx, 158, 380, 46, '#96622f', 'fish');
  for (const bx of [226, 258]) {
    roundRect(ctx, bx, 366, 30, 44, 8, '#8a5a30');
    rect(ctx, bx, 376, 30, 5, '#54341a');
    rect(ctx, bx, 396, 30, 5, '#54341a');
  }
  ctx.beginPath(); ctx.arc(52, 404, 17, 0, Math.PI * 2);
  ctx.strokeStyle = '#d9b380'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(52, 404, 9, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 20, 408, 20, 340, '#2b2440', 5);
  circle(ctx, 20, 332, 11, '#ffeeb8');
  circle(ctx, 20, 332, 20, 'rgba(255,238,184,0.25)');
  poly(ctx, [[8, 324], [20, 312], [32, 324]], '#2b2440');
}
