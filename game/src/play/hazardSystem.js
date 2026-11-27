// Collisions: hazards, the oven's flame cycle, rolling barrels, thrown knives, cover and pickups.
import { HAZARD } from '../world/levelPlan.js';
import { TURKEY, turkeyBox } from './turkeyMotion.js';
import { knifePosition } from './farmerChase.js';

const overlap = (a0, a1, b0, b1) => a0 < b1 && b0 < a1;

export function ovenPhase(h, time) {
  const spec = HAZARD.oven;
  const p = (time + h.phase) % spec.cycle;
  const onFrom = spec.cycle - spec.on;
  return { warn: p >= onFrom - spec.warn && p < onFrom, on: p >= onFrom, p };
}

export function hurt(t, kind, events) {
  if (t.invulnT > 0) return false;
  t.lives -= 1; t.invulnT = TURKEY.invuln; t.stumbleT = TURKEY.stumbleTime;
  events.push({ type: 'hurt', kind, lives: t.lives });
  return true;
}

export function stepHazards(run, dt, events) {
  const { turkey: t, plan, time } = run;
  const box = turkeyBox(t);
  for (const h of plan.hazards) {
    const spec = HAZARD[h.kind];
    if (spec.rolls && h.x - t.x < 22 && !h.dead) h.x -= 3.2 * dt;
    const dx = h.x - t.x;
    if (dx < -4 || dx > 4 || t.hidden) continue;
    const hx0 = h.x - spec.w / 2, hx1 = h.x + spec.w / 2;
    if (!overlap(box.x0, box.x1, hx0, hx1)) {
      // a clean pass over a hazard by a whisker earns a bonus
      if (!h.cleared && dx < -spec.w / 2 - 0.3 && h.hitAt < 0) { h.cleared = true; if (h.minClear !== undefined && h.minClear < 0.35) events.push({ type: 'nearmiss' }); }
      continue;
    }
    let hit = false;
    if (spec.low !== undefined) { hit = box.y1 > spec.low; }
    else if (h.kind === 'oven') {
      const ph = ovenPhase(h, time);
      hit = ph.on && box.y0 < spec.h;
      if (ph.on && !hit) h.minClear = Math.min(h.minClear ?? 9, box.y0 - spec.h);
    } else {
      hit = box.y0 < spec.h;
      if (!hit) h.minClear = Math.min(h.minClear ?? 9, box.y0 - spec.h);
    }
    if (spec.low !== undefined && !hit) h.minClear = Math.min(h.minClear ?? 9, spec.low - box.y1);
    if (!hit || h.hitAt >= 0) continue;
    h.hitAt = time;
    if (spec.hit === 'slow') { t.slowT = 0.6; events.push({ type: 'splash' }); h.hitAt = -1; }
    else if (spec.hit === 'burn') { hurt(t, 'burn', events); }
    else if (t.invulnT <= 0) { t.stumbleT = TURKEY.stumbleTime; events.push({ type: 'bonk', kind: h.kind }); if (spec.rolls) h.dead = true; }
  }
  for (const k of run.farmer.knives) {
    if (k.hit) continue;
    const p = knifePosition(k);
    const inAir = !p.landed && k.age / k.flight > 0.5;
    const top = p.landed ? 0.55 : p.y + 0.12;
    const bottom = p.landed ? 0 : p.y - 0.12;
    if (overlap(box.x0, box.x1, p.x - 0.35, p.x + 0.35) && overlap(box.y0, box.y1, bottom, top) && (inAir || p.landed)) {
      k.hit = true;
      if (p.landed) { if (t.invulnT <= 0) { t.stumbleT = TURKEY.stumbleTime; events.push({ type: 'bonk', kind: 'knife' }); } }
      else hurt(t, 'knife', events);
    }
  }
  for (const p of plan.pickups) {
    if (p.taken || Math.abs(p.x - t.x) > 0.7) continue;
    if (overlap(box.y0, box.y1 + 0.2, p.y - 0.3, p.y + 0.3)) {
      p.taken = true;
      if (p.kind === 'corn') { run.corn += 1; events.push({ type: 'corn' }); }
      else { t.lives = Math.min(4, t.lives + 1); events.push({ type: 'feather', lives: t.lives }); }
    }
  }
}

export function coverNear(plan, x) {
  return plan.covers.find((c) => Math.abs(c.x - x) < 1.1) || null;
}
