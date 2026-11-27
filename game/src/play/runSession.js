// One run from the farmyard gate to the back door: state, the fixed-step update and the score.
import { createRng } from '../core/rng.js';
import { planRoute, stageAt, ROUTE_END } from '../world/levelPlan.js';
import { createTurkeyState, stepTurkey, TURKEY } from './turkeyMotion.js';
import { createFarmerState, stepFarmer } from './farmerChase.js';
import { stepHazards, coverNear, hurt } from './hazardSystem.js';

export const SCORE = { perMetre: 1, corn: 25, nearMiss: 50, sneak: 150, stage: 250, escape: 1000, perFeather: 300 };

export function createRun(seed) {
  return {
    seed, time: 0, plan: planRoute(seed), rng: createRng(seed * 31 + 7),
    turkey: createTurkeyState(0), farmer: createFarmerState(-9),
    corn: 0, bonus: 0, stage: 0, outcome: null, gap: 9,
  };
}

export function runScore(run) {
  return Math.floor(Math.max(0, run.turkey.x)) * SCORE.perMetre + run.corn * SCORE.corn + run.bonus;
}

export function stepRun(run, input, dt) {
  const events = [];
  if (run.outcome) return events;
  run.time += dt;
  const t = run.turkey;
  const wasHidden = t.hidden;
  stepTurkey(t, input, dt, events);
  if (!t.hidden && !wasHidden && input.took('hide') && t.onGround) {
    const c = coverNear(run.plan, t.x);
    if (c) { t.hidden = true; t.hideT = 0; t.coverX = c.x; t.x = c.x; events.push({ type: 'hide' }); }
    else events.push({ type: 'nocover' });
  }
  if (wasHidden && !t.hidden && run.farmer.mode === 'search') { run.bonus += SCORE.sneak; events.push({ type: 'sneak' }); }
  stepHazards(run, dt, events);
  run.gap = stepFarmer(run.farmer, t, dt, run.time, run.rng, events);

  // the grab: farmer reaches the bird
  const f = run.farmer;
  const reach = t.hidden ? 0.9 : 0.55;
  if (t.x - f.x < reach && f.mode !== 'stunned' && (!t.hidden || f.spotted) && t.invulnT <= 0) {
    if (t.hidden) t.hidden = false;
    hurt(t, 'grab', events);
    t.stumbleT = 0; t.speed = TURKEY.sprint;
    f.mode = 'stunned'; f.modeT = 0; f.x = Math.min(f.x, t.x - 1.2);
    events.push({ type: 'wriggle' });
  }
  for (const e of events) if (e.type === 'nearmiss') run.bonus += SCORE.nearMiss;

  const si = stageAt(t.x);
  if (si !== run.stage) { run.stage = si; run.bonus += SCORE.stage; events.push({ type: 'stage', index: si }); }
  if (t.lives <= 0) { run.outcome = 'caught'; events.push({ type: 'caught' }); }
  else if (t.x >= ROUTE_END) { run.outcome = 'escaped'; run.bonus += SCORE.escape + t.lives * SCORE.perFeather; events.push({ type: 'escaped' }); }
  return events;
}
