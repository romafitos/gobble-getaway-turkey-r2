// Screenshot staging: puts a real run into a chosen moment (?shot=...) and renders it once.
import { HAZARD } from './world/levelPlan.js';
import { SCORE, runScore } from './play/runSession.js';

function settle(sync, run, frames = 6, opts = {}) {
  for (let i = 0; i < frames; i++) sync.frame(run, 0.045, { ...opts, still: true });
  sync.frame(run, 0, { ...opts, still: true });
}

function placeRun(run, x, extra = {}) {
  const t = run.turkey;
  t.x = x; t.invulnT = 0; t.stamina = extra.stamina ?? 0.7; t.lives = extra.lives ?? 3; t.speed = 10;
  run.stage = extra.stage ?? 0;
  run.corn = extra.corn ?? Math.floor(x / 14);
  run.bonus = run.stage * SCORE.stage + (extra.nearMisses ?? 0) * SCORE.nearMiss + (extra.sneaks ?? 0) * SCORE.sneak;
  for (const p of run.plan.pickups) if (p.x < x - 0.5) p.taken = true;
}

export function stageShot(name, ctx) {
  const { run, sync, hud, screens, stage } = ctx;
  const t = run.turkey; const f = run.farmer;
  if (name === 'title') { screens.title(ctx.best); sync.title(); return; }
  screens.hideAll();
  if (name === 'kitchen') {
    const oven = run.plan.hazards.find((h) => h.kind === 'oven' && h.x > 760);
    placeRun(run, oven.x + 1.0, { stage: 2, lives: 2, corn: 41, nearMisses: 6, sneaks: 2, stamina: 0.45 });
    t.y = 1.35; t.vy = 0.6; t.onGround = false;
    run.time = HAZARD.oven.cycle - HAZARD.oven.on * 0.5 - oven.phase + HAZARD.oven.cycle * 40;
    f.x = t.x - 4.2; f.mode = 'chase'; f.speed = 10;
    f.knives = [{ x0: f.x + 0.4, y0: 2.3, x1: t.x + 3.4, age: 0.62, flight: 0.78, stuck: 0, hit: false }];
    hud.show(true);
    settle(sync, run, 7, { camera: { zoom: 1.3, offsetX: 0.1, lookY: 1.75, camY: 2.5 }, forceAlert: true });
    hud.update(run, runScore(run), 0);
  } else if (name === 'farmyard') {
    const cover = run.plan.covers.find((c) => c.kind === 'stack' && c.x > 60);
    placeRun(run, cover.x, { stage: 0, lives: 3, corn: 6, nearMisses: 1 });
    t.hidden = true; t.hideT = 1.2; t.coverX = cover.x; t.speed = 0;
    f.x = cover.x - 5.2; f.mode = 'search'; f.searchX = f.x; f.speed = 0;
    hud.show(true);
    run.time = 7.5;
    settle(sync, run, 5, { camera: { zoom: 1.3 } });
    sync.turkey.root.position.set(cover.x + 1.05, 0, -1.3);
    sync.turkey.root.rotation.y = Math.PI - 0.5;
    sync.turkey.root.scale.setScalar(1);
    stage.follow(t.x, f.x, 0, { zoom: 1.32, offsetX: -0.6 });
    hud.update(run, runScore(run), 0);
    hud.banner('HIDDEN', 'green', 99);
  } else if (name === 'barn') {
    const line = run.plan.hazards.find((h) => h.kind === 'barrel' && h.x > 420) || run.plan.hazards.find((h) => h.x > 420);
    placeRun(run, line.x - 0.4, { stage: 1, lives: 3, corn: 22, nearMisses: 3, sneaks: 1 });
    t.y = 1.05; t.vy = 1; t.onGround = false;
    f.x = t.x - 3.0; f.mode = 'lunge'; f.speed = 15;
    hud.show(true);
    run.time = 30;
    settle(sync, run, 6);
    hud.update(run, runScore(run), 0);
    hud.banner('SPOTTED!', 'red', 99);
  } else if (name === 'escaped' || name === 'caught') {
    const x = name === 'escaped' ? 1050 : 912;
    placeRun(run, x, { stage: 2, lives: name === 'escaped' ? 2 : 0, corn: name === 'escaped' ? 58 : 44, nearMisses: 8, sneaks: 3 });
    run.outcome = name;
    if (name === 'escaped') run.bonus += SCORE.escape + 2 * SCORE.perFeather;
    sync.frame(run, 0, { still: true });
    sync.ending(run, name);
    screens.end({ outcome: name, score: runScore(run), distance: Math.floor(t.x), corn: run.corn, lives: t.lives, best: Math.max(ctx.best, runScore(run)) });
  }
}
