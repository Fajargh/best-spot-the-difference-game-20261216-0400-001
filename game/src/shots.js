// Deterministic screenshot presets, reached with ?shot=<name>.
// Each preset drops the game mid-hunt: some differences already ringed,
// several still hiding, the counter, timer and hint UI all on show.

const PRESETS = {
  // Cover: night market, 3 of 7 found, hint ring pulsing, magnifier out.
  play: {
    scene: 0,
    found: ['lantern', 'awning', 'cat'],
    score: 375,
    streak: 3,
    elapsed: 84,
    hint: 'jar',
    cursor: { x: 398, y: 104, panel: 'right' },
    message: 'Found it — the cat on the crates vanished! +150 · 4 to go.',
  },
  // Harbour at dusk, 4 of 8 found.
  harbour: {
    scene: 1,
    found: ['sail', 'lighthouse', 'buoy', 'crate'],
    score: 910,
    streak: 4,
    elapsed: 127,
    hint: null,
    cursor: { x: 252, y: 84, panel: 'left' },
    message: 'Found it — the lighthouse stripes turned blue! +175 · 4 to go.',
  },
  // Observatory garden, 5 of 10 found — the hard set.
  garden: {
    scene: 2,
    found: ['planet', 'telescope', 'owl', 'flowers', 'frog'],
    score: 1680,
    streak: 5,
    elapsed: 193,
    hint: 'mushroom',
    cursor: null,
    message: 'Found it — the frog hopped off its lily pad! +200 · 5 to go.',
  },
  // Scene-complete card over the finished market.
  complete: {
    scene: 0,
    found: ['lantern', 'moon', 'sign', 'awning', 'flag', 'cat', 'jar'],
    score: 1185,
    streak: 7,
    elapsed: 96,
    hint: null,
    cursor: null,
    complete: true,
    cardText: 'Time 1:36 · speed bonus +108 · score 1185. Next: Coral Harbour at Dusk.',
    message: 'Scene complete — onward!',
  },
};

export function shotPreset(name) {
  return name && Object.prototype.hasOwnProperty.call(PRESETS, name) ? PRESETS[name] : null;
}
