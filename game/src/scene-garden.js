// Scene 3 — The Observatory Garden: dome, telescope, trellis arch and pond.
// The hardest set: ten differences, several of them small.
import { W, H, circle, ellipse, rect, roundRect, poly, line, star, skyGradient, starField, lantern, cat, bush, flower, makeRng } from './paint-helpers.js';

export const gardenDiffs = [
  { id: 'planet', x: 104, y: 72, r: 44, label: 'the ringed planet lost its ring' },
  { id: 'pennant', x: 347, y: 112, r: 36, label: 'a pennant on the string changed colour' },
  { id: 'domewindow', x: 116, y: 198, r: 34, label: 'the dome window changed colour' },
  { id: 'telescope', x: 292, y: 192, r: 54, label: 'the telescope tube changed colour' },
  { id: 'owl', x: 502, y: 150, r: 42, label: 'the owl left its branch' },
  { id: 'archlantern', x: 452, y: 232, r: 38, label: 'the arch lantern changed colour' },
  { id: 'flowers', x: 104, y: 372, r: 48, label: 'the flower bed changed colour' },
  { id: 'mushroom', x: 248, y: 404, r: 38, label: 'a mushroom popped up' },
  { id: 'can', x: 356, y: 398, r: 42, label: 'the watering can changed colour' },
  { id: 'frog', x: 498, y: 382, r: 42, label: 'the frog hopped off its lily pad' },
];

function owl(ctx, x, y) {
  ellipse(ctx, x, y, 21, 27, '#8a5a30');
  ellipse(ctx, x, y + 8, 14, 18, '#dcbc7e');
  circle(ctx, x - 9, y - 14, 9, '#fff6dd');
  circle(ctx, x + 9, y - 14, 9, '#fff6dd');
  circle(ctx, x - 9, y - 14, 4, '#2b2440');
  circle(ctx, x + 9, y - 14, 4, '#2b2440');
  poly(ctx, [[x - 4, y - 5], [x + 4, y - 5], [x, y + 2]], '#ffb703');
  poly(ctx, [[x - 18, y - 24], [x - 10, y - 36], [x - 4, y - 24]], '#8a5a30');
  poly(ctx, [[x + 18, y - 24], [x + 10, y - 36], [x + 4, y - 24]], '#8a5a30');
  ellipse(ctx, x - 20, y + 4, 7, 16, '#754c28', 0.35);
  ellipse(ctx, x + 20, y + 4, 7, 16, '#754c28', -0.35);
  line(ctx, x - 8, y + 27, x - 8, y + 33, '#ffb703', 3);
  line(ctx, x + 8, y + 27, x + 8, y + 33, '#ffb703', 3);
}

function mushroom(ctx, x, y, s, cap) {
  rect(ctx, x - 5 * s, y - 16 * s, 10 * s, 16 * s, '#fff1d6');
  ctx.beginPath();
  ctx.arc(x, y - 14 * s, 17 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = cap;
  ctx.fill();
  circle(ctx, x - 7 * s, y - 22 * s, 3.4 * s, '#ffffff');
  circle(ctx, x + 6 * s, y - 26 * s, 2.8 * s, '#ffffff');
  circle(ctx, x + 1 * s, y - 18 * s, 2.4 * s, '#ffffff');
}

export function paintGarden(ctx, changed) {
  skyGradient(ctx, [[0, '#141b4d'], [0.5, '#27356e'], [0.8, '#3f4a7a'], [1, '#2e5d4f']]);
  starField(ctx, 2026, 170, 250);

  // ringed planet (difference: the ring is gone) + small moon
  if (!changed.has('planet')) {
    ctx.beginPath();
    ctx.ellipse(104, 72, 52, 14, -0.32, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 7;
    ctx.stroke();
  }
  circle(ctx, 104, 72, 27, '#f4a261');
  ctx.save();
  circle(ctx, 104, 72, 27, '#f4a261');
  ctx.clip();
  rect(ctx, 74, 58, 60, 8, '#e76f51');
  rect(ctx, 74, 76, 60, 7, '#e9c46a');
  ellipse(ctx, 94, 62, 9, 5, 'rgba(255,255,255,.5)', -0.4);
  ctx.restore();
  circle(ctx, 548, 56, 19, '#e8ecff');
  circle(ctx, 541, 50, 4.5, '#c3cbe8');
  circle(ctx, 556, 64, 3.4, '#c3cbe8');

  // pennant string from dome to arch (difference: one flag recolors)
  ctx.beginPath();
  ctx.moveTo(196, 66);
  ctx.quadraticCurveTo(350, 138, 492, 84);
  ctx.strokeStyle = 'rgba(255,233,176,.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const cols = ['#ff7a66', '#ffd166', '#3ddc84', '#4cc9f0', '#f72585', '#ffb703'];
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const x = (1 - t) * (1 - t) * 196 + 2 * (1 - t) * t * 350 + t * t * 492;
    const y = (1 - t) * (1 - t) * 66 + 2 * (1 - t) * t * 138 + t * t * 84;
    let color = cols[i % cols.length];
    if (i === 5 && changed.has('pennant')) color = '#3ddc84'; // was orange-red
    poly(ctx, [[x - 10, y], [x + 10, y], [x, y + 22]], color);
  }

  // observatory building with dome (left)
  rect(ctx, 66, 238, 192, 128, '#e8dcc0');
  for (let i = 0; i < 4; i++) line(ctx, 66, 270 + i * 26, 258, 270 + i * 26, 'rgba(140,110,70,.4)', 2);
  poly(ctx, [[58, 240], [162, 206], [266, 240]], '#8a3324');
  ctx.beginPath();
  ctx.arc(162, 212, 66, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#4361ee';
  ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(162, 212, 66, Math.PI, 0); ctx.closePath(); ctx.clip();
  for (let i = -3; i <= 3; i++) line(ctx, 162 + i * 20, 146, 162 + i * 26, 214, 'rgba(20,30,90,.45)', 3);
  rect(ctx, 96, 196, 132, 8, 'rgba(20,30,90,.35)');
  ctx.restore();
  rect(ctx, 148, 138, 30, 76, '#2b2440');                        // dome slit
  circle(ctx, 163, 132, 9, '#ffd166');                          // finial
  // round dome window (difference: warm -> violet)
  circle(ctx, 116, 198, 14, changed.has('domewindow') ? '#b5179e' : '#ffd166');
  ctx.beginPath(); ctx.arc(116, 198, 14, 0, Math.PI * 2);
  ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 4; ctx.stroke();
  line(ctx, 102, 198, 130, 198, '#5b3a1e', 3);
  line(ctx, 116, 184, 116, 212, '#5b3a1e', 3);
  // door + windows
  roundRect(ctx, 140, 300, 44, 66, 20, '#5b3a1e');
  circle(ctx, 174, 334, 4, '#ffd166');
  for (const wx of [86, 212]) {
    roundRect(ctx, wx, 272, 30, 42, 14, '#ffd166');
    line(ctx, wx + 15, 272, wx + 15, 314, '#5b3a1e', 3);
    line(ctx, wx, 293, wx + 30, 293, '#5b3a1e', 3);
  }
  star(ctx, 162, 262, 12, '#e4572e');

  // telescope on a tripod, aimed at the planet (difference: tube colour)
  const tube = changed.has('telescope') ? '#2ec4b6' : '#d9a441';
  line(ctx, 316, 252, 282, 330, '#5b3a1e', 7);
  line(ctx, 316, 252, 350, 330, '#5b3a1e', 7);
  line(ctx, 316, 252, 316, 334, '#754c28', 7);
  ctx.save();
  ctx.translate(316, 238);
  ctx.rotate(-0.62);
  roundRect(ctx, -16, -104, 32, 118, 10, tube);
  rect(ctx, -19, -112, 38, 16, '#2b2440');
  rect(ctx, -16, -58, 32, 10, '#8a3324');
  rect(ctx, -16, -22, 32, 10, '#8a3324');
  circle(ctx, 0, -104, 11, '#bcd8ff');
  roundRect(ctx, -7, 12, 14, 24, 5, '#2b2440');
  ctx.restore();
  circle(ctx, 316, 238, 13, '#5b3a1e');
  circle(ctx, 316, 238, 6, '#ffd166');

  // trellis arch (right) with climbing roses + owl on a branch
  ctx.beginPath();
  ctx.arc(500, 330, 78, Math.PI, 0);
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 9;
  ctx.stroke();
  line(ctx, 422, 330, 422, 404, '#6b4423', 9);
  line(ctx, 578, 330, 578, 404, '#6b4423', 9);
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + (i / 5) * Math.PI;
    line(ctx, 500 + Math.cos(a) * 62, 330 + Math.sin(a) * 62, 500 + Math.cos(a) * 94, 330 + Math.sin(a) * 94, '#8a5a30', 4);
  }
  const rng = makeRng(55);
  for (let i = 0; i < 26; i++) {
    const a = Math.PI + rng() * Math.PI;
    const x = 500 + Math.cos(a) * (70 + rng() * 16);
    const y = 330 + Math.sin(a) * (70 + rng() * 16);
    circle(ctx, x, y, 8 + rng() * 6, i % 3 ? '#2e7d4f' : '#37995f');
    if (i % 3 === 0) circle(ctx, x, y, 5, i % 2 ? '#f72585' : '#ff7a66');
  }
  line(ctx, 452, 196, 548, 182, '#5b3a1e', 7);                  // owl branch
  ellipse(ctx, 462, 188, 14, 6, '#37995f', -0.5);
  ellipse(ctx, 540, 174, 14, 6, '#2e7d4f', 0.4);
  if (!changed.has('owl')) owl(ctx, 502, 152);
  lantern(ctx, 452, 232, 19, changed.has('archlantern') ? '#4cc9f0' : '#e63946', 'rgba(90,10,20,.45)');
  line(ctx, 452, 196, 452, 208, 'rgba(255,233,176,.8)', 2);

  // lawn, path and pond
  rect(ctx, 0, 362, W, H - 362, '#1f4d33');
  const rng2 = makeRng(8);
  for (let i = 0; i < 110; i++) {
    const x = rng2() * W, y = 366 + rng2() * 80;
    line(ctx, x, y, x + 3, y - 8 - rng2() * 7, i % 2 ? '#2e7d4f' : '#37995f', 2);
  }
  poly(ctx, [[140, 450], [176, 366], [206, 366], [262, 450]], '#c9b18a');
  for (let i = 0; i < 5; i++) ellipse(ctx, 196 + i * 9, 384 + i * 15, 26 - i * 2, 7, '#b39a6e');
  ellipse(ctx, 498, 398, 92, 34, '#1d5f7e');
  ellipse(ctx, 498, 394, 84, 29, '#2a7f9e');
  for (let i = 0; i < 16; i++) {
    const x = 430 + rng2() * 140, y = 378 + rng2() * 34;
    line(ctx, x, y, x + 16, y, 'rgba(220,245,255,.5)', 2);
  }
  // lily pads + frog (difference: frog hops off)
  ellipse(ctx, 498, 390, 30, 11, '#37995f');
  poly(ctx, [[498, 390], [526, 382], [526, 398]], '#2a7f9e');
  circle(ctx, 486, 384, 7, '#f72585');
  ellipse(ctx, 446, 410, 22, 8, '#2e7d4f');
  ellipse(ctx, 552, 412, 24, 9, '#2e7d4f');
  if (!changed.has('frog')) {
    ellipse(ctx, 498, 380, 15, 11, '#57cc5e');
    circle(ctx, 489, 368, 6, '#57cc5e');
    circle(ctx, 507, 368, 6, '#57cc5e');
    circle(ctx, 489, 367, 3, '#12314f');
    circle(ctx, 507, 367, 3, '#12314f');
    ctx.beginPath(); ctx.arc(498, 380, 8, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = '#1f4d33'; ctx.lineWidth = 2.4; ctx.stroke();
    ellipse(ctx, 498, 386, 8, 5, '#d8f3dc');
  }

  // flower bed (difference: whole bed recolors) + bushes
  const petal = changed.has('flowers') ? '#4cc9f0' : '#f72585';
  for (const [fx, fy, s] of [[56, 414, 10], [88, 428, 12], [120, 412, 9], [146, 430, 11], [70, 392, 8], [128, 392, 8], [102, 404, 10]]) {
    flower(ctx, fx, fy, petal, s);
  }
  bush(ctx, 292, 356, 34);
  bush(ctx, 392, 362, 28, ['#2e7d4f', '#3aa065', '#256b42'], '#ffd166');
  cat(ctx, 292, 352, 34, '#3a3358');

  // mushrooms (difference: an extra one pops up) + watering can
  mushroom(ctx, 216, 432, 1, '#e63946');
  mushroom(ctx, 282, 438, 0.8, '#7209b7');
  if (changed.has('mushroom')) mushroom(ctx, 248, 424, 1.15, '#ffb703');
  const canColor = changed.has('can') ? '#f72585' : '#2a9d8f';
  roundRect(ctx, 330, 382, 52, 40, 9, canColor);
  poly(ctx, [[330, 392], [300, 368], [310, 360], [338, 380]], canColor);
  circle(ctx, 304, 362, 9, '#5b3a1e');
  ctx.beginPath(); ctx.arc(390, 402, 17, -1.2, 1.2);
  ctx.strokeStyle = canColor; ctx.lineWidth = 7; ctx.stroke();
  star(ctx, 356, 402, 10, '#ffe9b0');
  for (const [dx, dy] of [[-8, 16], [2, 24], [12, 15]]) circle(ctx, 304 + dx, 366 + dy, 2.6, '#bcd8ff');
}
