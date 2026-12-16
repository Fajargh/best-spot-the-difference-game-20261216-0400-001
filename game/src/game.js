// Twins of the Tide & Stars — game state, input, HUD and marker rendering.
// The two pictures are pre-rendered once per scene; each animation frame
// blits them and draws found-rings, the hint pulse, particles and cursor.
import { SCENES } from './scenes.js';
import { W, H } from './paint-helpers.js';
import { playFind, playWrong, playHint, playWin } from './audio.js';
import { shotPreset } from './shots.js';

const $ = (id) => document.getElementById(id);
const leftCanvas = $('left');
const rightCanvas = $('right');
const stage = $('stage');

const state = {
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsUsed: 0,
  elapsed: 0,          // seconds, including wrong-click penalties
  running: true,
  finished: false,
  hintId: null,
  hintUntil: 0,
  wrongMark: null,     // {x, y, panel, until}
  cursor: { x: W / 2, y: H / 2, panel: 'right', visible: false },
  particles: [],
  foundAt: new Map(),  // diff id -> timestamp, for the pop-in animation
  totalFound: 0,
  frozen: false,       // screenshot presets freeze the clock
};

let originalArt = null;
let twinArt = null;

function prerender(scene) {
  const make = (changed) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    scene.paint(c.getContext('2d'), changed);
    return c;
  };
  originalArt = make(new Set());
  twinArt = make(new Set(scene.diffs.map((d) => d.id)));
}

function scene() {
  return SCENES[state.sceneIndex];
}

function remaining() {
  return scene().diffs.length - state.found.size;
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function setMessage(text) {
  $('message').textContent = text;
}

function refreshHud(popCounter = false) {
  $('scene-name').textContent =
    `Scene ${state.sceneIndex + 1} of ${SCENES.length} · ${scene().name} — ${scene().blurb}`;
  $('left-count').textContent = String(remaining());
  $('score').textContent = String(state.score);
  $('streak').textContent = `×${state.streak}`;
  const timer = $('timer');
  timer.textContent = fmtTime(state.elapsed);
  timer.classList.toggle('warn', state.elapsed > scene().parSeconds);
  const pips = $('pips');
  pips.innerHTML = '';
  scene().diffs.forEach((d) => {
    const pip = document.createElement('span');
    pip.className = 'pip' + (state.found.has(d.id) ? ' found' : '');
    pips.appendChild(pip);
  });
  if (popCounter) {
    const counter = document.querySelector('.counter');
    counter.classList.remove('pop');
    void counter.offsetWidth;
    counter.classList.add('pop');
  }
}

function loadScene(index, keepScore = true) {
  state.sceneIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.streak = 0;
  state.elapsed = 0;
  state.running = true;
  state.finished = false;
  state.hintId = null;
  state.wrongMark = null;
  state.particles = [];
  if (!keepScore) {
    state.score = 0;
    state.totalFound = 0;
    state.mistakes = 0;
    state.hintsUsed = 0;
    state.bestStreak = 0;
  }
  prerender(scene());
  $('overlay').hidden = true;
  setMessage(`Find ${scene().diffs.length} differences. Click either picture — wrong clicks cost 5 seconds.`);
  refreshHud();
}

function burst(x, y) {
  const colors = ['#3ddc84', '#ffd166', '#ff7a66', '#4cc9f0', '#ffffff'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 130;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 60,
      life: 0,
      ttl: 0.55 + Math.random() * 0.5,
      r: 2 + Math.random() * 3.4,
      color: colors[i % colors.length],
    });
  }
}

function markFound(diff) {
  state.found.add(diff.id);
  state.foundAt.set(diff.id, performance.now());
  state.totalFound += 1;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const points = 100 + (state.streak - 1) * 25;
  state.score += points;
  if (state.hintId === diff.id) state.hintId = null;
  burst(diff.x, diff.y);
  playFind(state.streak);
  if (remaining() === 0) {
    finishScene();
  } else {
    setMessage(`Found it — ${diff.label}! +${points} · ${remaining()} to go.`);
  }
  refreshHud(true);
}

function markWrong(x, y, panel) {
  state.streak = 0;
  state.mistakes += 1;
  state.elapsed += 5;
  state.score = Math.max(0, state.score - 25);
  state.wrongMark = { x, y, panel, until: performance.now() + 650 };
  playWrong();
  stage.classList.remove('shake');
  void stage.offsetWidth;
  stage.classList.add('shake');
  setMessage('No difference there — +5 seconds. Keep scanning, twin by twin.');
  refreshHud();
}

function guess(x, y, panel) {
  if (!state.running || state.finished) return;
  const already = scene().diffs.find(
    (d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (already) {
    setMessage(`That one's already ringed — ${remaining()} still hiding.`);
    return;
  }
  const hit = scene().diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (hit) markFound(hit);
  else markWrong(x, y, panel);
}

function useHint() {
  if (!state.running || state.finished || remaining() === 0) return;
  const open = scene().diffs.filter((d) => !state.found.has(d.id));
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 2600;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 40);
  state.streak = 0;
  playHint();
  setMessage('The pulsing ring is hiding a difference… (−40)');
  refreshHud();
}

function finishScene() {
  state.finished = true;
  state.running = false;
  const underPar = Math.max(0, scene().parSeconds - Math.floor(state.elapsed));
  const bonus = underPar * 2;
  state.score += bonus;
  playWin();
  for (const d of scene().diffs) burst(d.x, d.y);
  const last = state.sceneIndex === SCENES.length - 1;
  $('card-kicker').textContent = last ? 'All three scenes complete' : `Scene ${state.sceneIndex + 1} complete`;
  $('card-title').textContent = last ? 'Master of Twins! 🏆' : 'Every twin spotted! 🎉';
  $('card-text').textContent = last
    ? `Final score ${state.score} · best streak ×${state.bestStreak} · ${state.mistakes} wrong clicks · ${state.hintsUsed} hints.`
    : `Time ${fmtTime(state.elapsed)}${bonus ? ` · speed bonus +${bonus}` : ''} · score ${state.score}. Next: ${SCENES[state.sceneIndex + 1].name}.`;
  $('next-btn').textContent = last ? '↺ Play again' : 'Next scene →';
  $('overlay').hidden = false;
  setMessage(last ? 'You found every difference in all three scenes!' : 'Scene complete — onward!');
  refreshHud(true);
}

// ---------- rendering ----------
function drawPanel(ctx, art, panel, now) {
  ctx.drawImage(art, 0, 0);
  // found rings with a springy pop-in and a check badge
  for (const d of scene().diffs) {
    if (!state.found.has(d.id)) continue;
    const age = Math.min(1, (now - (state.foundAt.get(d.id) || 0)) / 380);
    const scale = 1 + Math.sin(age * Math.PI) * 0.35 * (1 - age);
    const r = Math.min(d.r, 44) * scale;
    ctx.beginPath();
    ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#3ddc84';
    ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(d.x, d.y, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    const bx = d.x + r * 0.72;
    const by = d.y - r * 0.72;
    ctx.beginPath();
    ctx.arc(bx, by, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#3ddc84';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 5.5, by);
    ctx.lineTo(bx - 1.5, by + 4.5);
    ctx.lineTo(bx + 6, by - 4.5);
    ctx.strokeStyle = '#0b3d22';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  // hint pulse
  if (state.hintId && now < state.hintUntil) {
    const d = scene().diffs.find((q) => q.id === state.hintId);
    if (d) {
      const pulse = 1 + Math.sin(now / 130) * 0.16;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 52 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 9]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // wrong-click X
  if (state.wrongMark && state.wrongMark.panel === panel && now < state.wrongMark.until) {
    const { x, y } = state.wrongMark;
    ctx.strokeStyle = '#ff4757';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  // particles (mirrored on both panels)
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // keyboard magnifier
  if (state.cursor.visible && state.cursor.panel === panel) {
    const { x, y } = state.cursor;
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 7;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.strokeStyle = '#e4572e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y);
    ctx.moveTo(x, y - 12); ctx.lineTo(x, y + 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 24, y + 24);
    ctx.lineTo(x + 44, y + 46);
    ctx.strokeStyle = '#5b3a1e';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.running && !state.frozen) {
    state.elapsed += dt;
    $('timer').textContent = fmtTime(state.elapsed);
    $('timer').classList.toggle('warn', state.elapsed > scene().parSeconds);
  }
  state.particles = state.particles.filter((p) => (p.life += dt) < p.ttl);
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
  }
  drawPanel(leftCanvas.getContext('2d'), originalArt, 'left', now);
  drawPanel(rightCanvas.getContext('2d'), twinArt, 'right', now);
  requestAnimationFrame(frame);
}

// ---------- input ----------
function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

for (const [canvas, panel] of [[leftCanvas, 'left'], [rightCanvas, 'right']]) {
  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(event, canvas);
    state.cursor = { ...p, panel, visible: false };
    guess(p.x, p.y, panel);
  });
}

$('hint-btn').addEventListener('click', useHint);
$('next-btn').addEventListener('click', () => {
  if (state.sceneIndex === SCENES.length - 1) loadScene(0, false);
  else loadScene(state.sceneIndex + 1, true);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 42 : 16;
  const move = (dx, dy) => {
    state.cursor.visible = true;
    state.cursor.x = Math.max(8, Math.min(W - 8, state.cursor.x + dx));
    state.cursor.y = Math.max(8, Math.min(H - 8, state.cursor.y + dy));
  };
  if (key === 'arrowleft') { move(-step, 0); event.preventDefault(); }
  else if (key === 'arrowright') { move(step, 0); event.preventDefault(); }
  else if (key === 'arrowup') { move(0, -step); event.preventDefault(); }
  else if (key === 'arrowdown') { move(0, step); event.preventDefault(); }
  else if (key === 'tab') {
    state.cursor.panel = state.cursor.panel === 'left' ? 'right' : 'left';
    state.cursor.visible = true;
    event.preventDefault();
  } else if (key === 'enter' || key === ' ') {
    if (state.finished) $('next-btn').click();
    else if (state.cursor.visible) guess(state.cursor.x, state.cursor.y, state.cursor.panel);
    event.preventDefault();
  } else if (key === 'h') useHint();
  else if (['1', '2', '3'].includes(key)) loadScene(Number(key) - 1, true);
});

// ---------- boot (with optional screenshot preset) ----------
loadScene(0, false);
const preset = shotPreset(new URLSearchParams(location.search).get('shot'));
if (preset) {
  loadScene(preset.scene, false);
  state.score = preset.score;
  state.streak = preset.streak;
  state.elapsed = preset.elapsed;
  state.frozen = true;
  for (const id of preset.found) {
    if (scene().diffs.some((d) => d.id === id)) {
      state.found.add(id);
      state.foundAt.set(id, performance.now() - 1000);
      state.totalFound += 1;
    }
  }
  if (preset.hint) {
    state.hintId = preset.hint;
    state.hintUntil = performance.now() + 60000;
  }
  if (preset.cursor) {
    state.cursor = { ...preset.cursor, visible: true };
  }
  if (preset.complete) {
    state.finished = true;
    state.running = false;
    $('card-kicker').textContent = `Scene ${preset.scene + 1} complete`;
    $('card-title').textContent = 'Every twin spotted! 🎉';
    $('card-text').textContent = preset.cardText;
    $('next-btn').textContent = 'Next scene →';
    $('overlay').hidden = false;
  }
  setMessage(preset.message);
  refreshHud();
}
requestAnimationFrame(frame);
