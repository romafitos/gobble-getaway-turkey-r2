// Headless balance test: plays the real run logic with scripted bots and prints outcomes.
// Usage: node tools/sim.mjs
import { createRun, stepRun, runScore } from '../game/src/play/runSession.js';
import { HAZARD } from '../game/src/world/levelPlan.js';
import { ovenPhase } from '../game/src/play/hazardSystem.js';

function fakeInput() {
  const held = new Set(); const pressed = new Set();
  return { held, pressed, isHeld: (a) => held.has(a), took: (a) => { const h = pressed.has(a); pressed.delete(a); return h; } };
}

function skilledBot(run, inp, skill) {
  const t = run.turkey; inp.held.clear();
  const next = run.plan.hazards.find((h) => h.x + HAZARD[h.kind].w / 2 > t.x - 0.3 && h.x - t.x < 6);
  inp.held.add('fast');
  if (next) {
    const d = next.x - t.x;
    const spec = HAZARD[next.kind];
    if (spec.low !== undefined) { if (d < 2.4 && (skill >= 1 || Math.random() < 0.9)) inp.held.add('duck'); }
    else if (next.kind === 'oven') {
      const ph = ovenPhase(next, run.time + d / Math.max(4, t.speed));
      if (ph.on || ph.warn) { if (d < 3.4 && t.onGround) { inp.pressed.add('jump'); inp.held.add('jump'); } }
    } else if (next.kind !== 'mud' || skill > 0.5) {
      const front = next.x - spec.w / 2 - (t.x + 0.34);
      const closing = t.speed + (spec.rolls ? 3.2 : 0);
      const lag = skill < 1 ? (Math.random() - 0.5) * 0.22 : 0;
      if (front / closing < 0.22 + lag && front > -0.2 && t.onGround) { inp.pressed.add('jump'); inp.held.add('jump'); }
    }
    if (!t.onGround && t.vy < 0) inp.held.add('jump');
  }
  for (const k of run.farmer.knives) if (!k.hit && k.age < k.flight && Math.abs(k.x1 - t.x) < 2.5 && t.stamina > 0.34) inp.pressed.add('dash');
  if (run.gap < 3 && t.stamina > 0.34) inp.pressed.add('dash');
  if (Math.random() > skill && Math.random() < 0.02) inp.held.clear(); // lapses
}

function play(seed, bot, skill) {
  const run = createRun(seed); const inp = fakeInput();
  let steps = 0; const hits = {};
  while (!run.outcome && steps < 120 * 400) {
    if (bot) bot(run, inp, skill);
    for (const e of stepRun(run, inp, 1 / 120)) if (e.type === 'hurt' || e.type === 'bonk') hits[e.kind] = (hits[e.kind] || 0) + 1;
    inp.pressed.clear(); steps++;
  }
  return { seed, outcome: run.outcome, x: Math.floor(run.turkey.x), lives: run.turkey.lives, score: runScore(run), t: (steps / 120).toFixed(0), hits: JSON.stringify(hits) };
}

for (const [name, bot, skill] of [['idle', null, 0], ['skilled', skilledBot, 1], ['sloppy', skilledBot, 0.6]]) {
  const rs = [1127, 7, 42, 99, 2026].map((s) => play(s, bot, skill));
  console.log(name.padEnd(8), rs.map((r) => `${r.outcome}@${r.x}m L${r.lives} ${r.score}pts ${r.t}s ${r.hits}`).join('\n         '));
}
