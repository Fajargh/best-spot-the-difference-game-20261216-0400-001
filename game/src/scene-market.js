// Scene 1 — Starlight Night Market: stalls, lanterns, jars and a cat.
// `changed` is a Set of difference ids; the twin panel passes all of them.
import { W, H, circle, ellipse, rect, roundRect, poly, line, star, skyGradient, starField, lantern, crate, jar, cat, makeRng } from './paint-helpers.js';

export const marketDiffs = [
  { id: 'lantern', x: 118, y: 66, r: 40, label: 'the big lantern changed colour' },
  { id: 'moon', x: 522, y: 60, r: 42, label: 'the crescent moon flipped' },
  { id: 'sign', x: 398, y: 104, r: 36, label: 'the hanging sign lost its star' },
  { id: 'awning', x: 300, y: 168, r: 52, label: 'the middle awning swapped stripes for spots' },
  { id: 'flag', x: 208, y: 116, r: 34, label: 'a bunting flag changed colour' },
  { id: 'cat', x: 92, y: 330, r: 46, label: 'the cat on the crates vanished' },
  { id: 'jar', x: 468, y: 336, r: 44, label: 'the tall jar turned violet' },
];

function stall(ctx, x, w, roofA, roofB, spotted, goods) {
  const top = 196;
  rect(ctx, x + 8, top, 10, 150, '#6b4423');
  rect(ctx, x + w - 18, top, 10, 150, '#6b4423');
  rect(ctx, x, top + 92, w, 16, '#8a5a30');                 // counter
  rect(ctx, x + 4, top + 108, w - 8, 52, '#754c28');        // stall body
  for (let i = 0; i < 5; i++) line(ctx, x + 14 + i * (w - 28) / 4, top + 112, x + 14 + i * (w - 28) / 4, top + 156, 'rgba(60,36,14,.6)', 3);
  // awning: scalloped trapezoid, striped or spotted
  ctx.save();
  poly(ctx, [[x - 14, top + 6], [x + 16, top - 52], [x + w - 16, top - 52], [x + w + 14, top + 6]], roofA);
  ctx.clip();
  if (spotted) {
    const rng = makeRng(77);
    for (let i = 0; i < 40; i++) circle(ctx, x + rng() * w, top - 52 + rng() * 58, 3.5 + rng() * 3.5, roofB);
  } else {
    for (let i = 0; i < 8; i += 2) rect(ctx, x - 14 + i * (w + 28) / 8, top - 56, (w + 28) / 8, 66, roofB);
  }
  ctx.restore();
  for (let i = 0; i < 7; i++) circle(ctx, x - 4 + i * (w + 8) / 6, top + 8, 11, i % 2 ? roofB : roofA);
  goods(ctx, x, top);
}

function fruitPile(ctx, x, y, colors) {
  const rng = makeRng(Math.floor(x));
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 6 - row; i++) {
      circle(ctx, x + i * 17 + row * 8, y - row * 13, 9, colors[(i + row) % colors.length]);
      circle(ctx, x + i * 17 + row * 8 - 3, y - row * 13 - 3, 2.6, 'rgba(255,255,255,.55)');
    }
  }
  ellipse(ctx, x + 42, y - 40, 9, 4, '#37995f', -0.5);
  void rng;
}

export function paintMarket(ctx, changed) {
  skyGradient(ctx, [[0, '#1b2a5e'], [0.45, '#3a2d6b'], [0.75, '#7a3b5e'], [1, '#a8543f']]);
  starField(ctx, 4242, 130, 210);

  // crescent moon (difference: it flips)
  const flip = changed.has('moon') ? -1 : 1;
  circle(ctx, 522, 60, 30, '#ffeeb8');
  circle(ctx, 522 + 14 * flip, 52, 26, '#232f66');
  star(ctx, 472, 96, 7, '#ffe9b0');
  star(ctx, 560, 118, 5, '#ffffff');

  // rooftops silhouette
  poly(ctx, [[0, 210], [0, 150], [70, 118], [140, 150], [210, 128], [300, 158], [380, 122], [470, 152], [540, 130], [600, 158], [600, 210]], '#241c48');
  for (const [wx, wy] of [[40, 168], [110, 182], [250, 176], [330, 186], [430, 172], [520, 184], [565, 168]]) {
    rect(ctx, wx, wy, 13, 17, '#ffd166');
    line(ctx, wx + 6.5, wy, wx + 6.5, wy + 17, '#8a5a30', 2);
  }

  // bunting strings across the top
  const flagColors = ['#ff7a66', '#ffd166', '#3ddc84', '#4cc9f0', '#f72585'];
  for (const [y0, sag, seed] of [[34, 44, 5], [86, 36, 9]]) {
    ctx.beginPath();
    ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W + 6, y0 - 8);
    ctx.strokeStyle = 'rgba(255,233,176,.75)';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13;
      const x = -6 + t * (W + 12);
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 8);
      let color = flagColors[(i + seed) % flagColors.length];
      if (y0 === 86 && i === 4 && changed.has('flag')) color = '#f72585'; // was green
      poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], color);
    }
  }

  // hero lanterns on strings
  line(ctx, 118, 0, 118, 34, 'rgba(255,233,176,.8)', 2);
  lantern(ctx, 118, 66, 30, changed.has('lantern') ? '#2ec4b6' : '#e63946', 'rgba(90,10,20,.45)');
  line(ctx, 300, 0, 300, 22, 'rgba(255,233,176,.8)', 2);
  lantern(ctx, 300, 48, 24, '#ffb703', 'rgba(120,70,0,.45)');
  lantern(ctx, 452, 120, 17, '#f72585', 'rgba(90,10,50,.45)');
  lantern(ctx, 52, 150, 16, '#4cc9f0', 'rgba(10,50,90,.45)');
  lantern(ctx, 556, 196, 18, '#ffb703', 'rgba(120,70,0,.45)');

  // hanging sign (difference: star becomes a crescent)
  line(ctx, 398, 58, 398, 78, '#d9a441', 3);
  roundRect(ctx, 366, 78, 64, 52, 9, '#12314f');
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 3; ctx.strokeRect(369, 81, 58, 46);
  if (changed.has('sign')) {
    circle(ctx, 398, 104, 15, '#ffeeb8');
    circle(ctx, 405, 99, 13, '#12314f');
  } else {
    star(ctx, 398, 104, 17, '#ffd166');
  }

  // three stalls
  stall(ctx, 26, 158, '#e4572e', '#ffe9b0', false, (c, x, top) => {
    fruitPile(c, x + 18, top + 84, ['#ff7a66', '#ffb703', '#e63946']);
    fruitPile(c, x + 96, top + 84, ['#3ddc84', '#a7c957', '#ffd166']);
  });
  stall(ctx, 221, 158, '#2a9d8f', '#e9f5ec', changed.has('awning'), (c, x, top) => {
    jar(c, x + 34, top + 92, 58, '#4361ee', '#ffd166');
    jar(c, x + 78, top + 92, 72, '#e4572e', '#ffe9b0');
    jar(c, x + 122, top + 92, 54, '#7209b7', '#4cc9f0');
  });
  stall(ctx, 416, 158, '#7209b7', '#ffd166', false, (c, x, top) => {
    for (let i = 0; i < 4; i++) {
      const bx = x + 22 + i * 36;
      roundRect(c, bx, top + 44, 26, 48, 5, ['#4cc9f0', '#f72585', '#ffb703', '#3ddc84'][i]);
      rect(c, bx + 8, top + 32, 10, 13, '#5b3a1e');
      star(c, bx + 13, top + 68, 7, 'rgba(255,255,255,.9)');
    }
  });

  // cobbled ground
  rect(ctx, 0, 356, W, H - 356, '#3d2b4f');
  const rng = makeRng(99);
  for (let i = 0; i < 90; i++) {
    ellipse(ctx, rng() * W, 362 + rng() * 82, 14 + rng() * 18, 5 + rng() * 4, i % 2 ? '#4a3560' : '#33244a');
  }
  ellipse(ctx, 300, 404, 210, 26, 'rgba(255,183,3,0.14)');

  // foreground props: crates + cat, sacks, tall jars, plant
  crate(ctx, 36, 368, 62, '#a9743f', 'fish');
  crate(ctx, 62, 314, 54, '#96622f');
  if (!changed.has('cat')) cat(ctx, 92, 318, 46);
  ellipse(ctx, 168, 420, 34, 24, '#c9a86a');
  ellipse(ctx, 168, 402, 20, 12, '#dcbc7e');
  circle(ctx, 156, 398, 6, '#e63946'); circle(ctx, 176, 396, 6, '#ffb703'); circle(ctx, 166, 390, 6, '#ff7a66');
  jar(ctx, 468, 428, 96, changed.has('jar') ? '#7209b7' : '#2a9d8f', '#ffd166');
  jar(ctx, 530, 428, 66, '#e4572e', '#ffe9b0');
  jar(ctx, 416, 428, 52, '#4361ee', '#f72585');
  // potted plant, centre foreground
  poly(ctx, [[282, 402], [318, 402], [310, 440], [290, 440]], '#b3541e');
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    ellipse(ctx, 300 + Math.cos(a) * 26, 398 + Math.sin(a) * 26, 20, 7, i % 2 ? '#37995f' : '#2e7d4f', a);
  }
  circle(ctx, 278, 372, 6, '#f72585'); circle(ctx, 322, 374, 6, '#ffd166'); circle(ctx, 300, 360, 6, '#ff7a66');
}
