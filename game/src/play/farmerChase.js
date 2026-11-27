// Farmer Hollis's brain: chase, wind-up and lunge, search the cover, throw knives, get stunned.
import { STAGES, stageAt } from '../world/levelPlan.js';

export function createFarmerState(x) {
  return { x, speed: 8, mode: 'chase', modeT: 0, lungeCd: 3, throwCd: 5, spotted: false, searchX: 0, knives: [] };
}

function setMode(f, mode) { f.mode = mode; f.modeT = 0; }

export function stepFarmer(f, t, dt, time, rng, events) {
  f.modeT += dt;
  const si = stageAt(t.x);
  const st = STAGES[si];
  const gap = t.x - f.x;
  const progress = (t.x - st.start) / (st.end - st.start);
  const base = st.farmerSpeed + progress * 0.5;

  if (t.hidden && f.mode !== 'search' && f.mode !== 'stunned' && !f.spotted) {
    if (gap < 4.5) { f.spotted = true; events.push({ type: 'spotted' }); }
    else { setMode(f, 'search'); f.searchX = t.coverX - 3.5; events.push({ type: 'lost' }); }
  }
  if (!t.hidden) f.spotted = false;

  switch (f.mode) {
    case 'chase': {
      f.speed = base + (gap > 16 ? 3 : gap > 10 ? 1.2 : 0);
      f.lungeCd -= dt; f.throwCd -= dt;
      if (gap < 3.3 && f.lungeCd <= 0) { setMode(f, 'windup'); events.push({ type: 'windup' }); }
      else if (si > 0 && f.throwCd <= 0 && gap > 4 && gap < 15 && !t.hidden) { setMode(f, 'throw'); }
      break;
    }
    case 'windup': f.speed = base * 0.5; if (f.modeT > 0.38) setMode(f, 'lunge'); break;
    case 'lunge': f.speed = 15.5; if (f.modeT > 0.42) { setMode(f, 'recover'); f.lungeCd = si === 2 ? 2.2 : 3.4; } break;
    case 'recover': f.speed = 4.5; if (f.modeT > 0.55) setMode(f, 'chase'); break;
    case 'throw': {
      f.speed = base * 0.55;
      if (f.modeT > 0.3 && !f.thrown) {
        f.thrown = true;
        const flight = 0.78;
        const aim = t.x + t.speed * flight + rng.range(-0.6, 0.9);
        f.knives.push({ x0: f.x + 0.4, y0: 2.3, x1: aim, age: 0, flight, stuck: 0, hit: false });
        events.push({ type: 'knife' });
      }
      if (f.modeT > 0.55) { f.thrown = false; setMode(f, 'chase'); f.throwCd = si === 2 ? rng.range(3.2, 5) : rng.range(6, 8.5); }
      break;
    }
    case 'search': {
      const d = f.searchX - f.x;
      f.speed = d > 0.3 ? Math.min(base, d * 3) : 0;
      if (t.hidden && t.hideT > 4.6) { setMode(f, 'chase'); f.spotted = true; events.push({ type: 'found' }); }
      if (!t.hidden && f.modeT > 0.2) { f.searchLeft = (f.searchLeft ?? 1.0) - dt; if (f.searchLeft <= 0) { f.searchLeft = undefined; setMode(f, 'chase'); } }
      break;
    }
    case 'stunned': f.speed = 0; if (f.modeT > 1.15) setMode(f, 'chase'); break;
    default: break;
  }
  if (f.spotted && t.hidden) f.speed = base;
  f.x += f.speed * dt;
  if (t.x - f.x > 26) f.x = t.x - 26; // he never falls hopelessly far behind
  stepKnives(f, dt);
  return gap;
}

function stepKnives(f, dt) {
  for (const k of f.knives) {
    if (k.age < k.flight) k.age += dt; else k.stuck += dt;
  }
  f.knives = f.knives.filter((k) => k.stuck < 1.3);
}

export function knifePosition(k) {
  const u = Math.min(1, k.age / k.flight);
  return { x: k.x0 + (k.x1 - k.x0) * u, y: k.y0 * (1 - u) + 0.28 * u + Math.sin(u * Math.PI) * 1.6, spin: u * Math.PI * 5, landed: u >= 1 };
}

export function farmerPose(f) {
  if (f.mode === 'search') return f.speed > 0.2 ? 'run' : 'search';
  if (f.mode === 'lunge' || f.mode === 'windup') return 'lunge';
  if (f.mode === 'throw') return 'throw';
  if (f.mode === 'stunned') return 'stunned';
  return 'run';
}
