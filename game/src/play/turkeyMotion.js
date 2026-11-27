// The turkey's movement: pace, jump and flap-glide, duck, dash stamina and stumbles.
import { clamp, damp } from '../core/rng.js';

export const TURKEY = {
  cruise: 9.4, sprint: 11.2, brake: 6.2, dash: 16, dashTime: 0.5, dashCost: 0.34, regen: 0.16, hiddenRegen: 0.55,
  jumpV: 8.4, gravity: 25, glideGravity: 8, glideMax: 0.7, height: 1.15, duckHeight: 0.58, halfWidth: 0.34,
  stumbleTime: 0.65, stumbleSpeed: 2.5, invuln: 1.3,
};

export function createTurkeyState(x = 0) {
  return { x, y: 0, vy: 0, speed: TURKEY.cruise, onGround: true, ducking: false, hidden: false, hideT: 0, coverX: null,
    dashT: 0, stamina: 1, stumbleT: 0, invulnT: 0, glideT: 0, slowT: 0, lives: 3 };
}

export function stepTurkey(t, input, dt, events) {
  t.invulnT = Math.max(0, t.invulnT - dt);
  t.slowT = Math.max(0, t.slowT - dt);
  if (t.hidden) {
    t.speed = 0; t.hideT += dt;
    t.stamina = clamp(t.stamina + TURKEY.hiddenRegen * dt, 0, 1);
    if (input.took('hide') || input.took('jump') || input.isHeld('fast')) { t.hidden = false; events.push({ type: 'unhide' }); }
    return;
  }
  let target = TURKEY.cruise;
  if (input.isHeld('fast')) target = TURKEY.sprint;
  if (input.isHeld('slow')) target = TURKEY.brake;
  if (input.took('dash') && t.dashT <= 0 && t.stamina >= TURKEY.dashCost && t.stumbleT <= 0) {
    t.dashT = TURKEY.dashTime; t.stamina -= TURKEY.dashCost; events.push({ type: 'dash' });
  }
  t.dashT = Math.max(0, t.dashT - dt);
  if (t.dashT > 0) target = TURKEY.dash;
  t.ducking = input.isHeld('duck') && t.onGround;
  if (t.ducking) target *= 0.82;
  if (t.slowT > 0) target = Math.min(target, 4.5);
  if (t.stumbleT > 0) { t.stumbleT -= dt; target = TURKEY.stumbleSpeed; }
  t.speed = damp(t.speed, target, t.dashT > 0 ? 14 : 6, dt);
  t.stamina = clamp(t.stamina + TURKEY.regen * dt, 0, 1);

  if (t.onGround && input.took('jump') && t.stumbleT <= 0) {
    t.vy = TURKEY.jumpV; t.onGround = false; t.glideT = 0; events.push({ type: 'jump' });
  }
  if (!t.onGround) {
    const gliding = input.isHeld('jump') && t.vy < 0 && t.glideT < TURKEY.glideMax;
    if (gliding) { t.glideT += dt; if (Math.floor(t.glideT * 8) !== Math.floor((t.glideT - dt) * 8)) events.push({ type: 'flap' }); }
    t.vy -= (gliding ? TURKEY.glideGravity : TURKEY.gravity) * dt;
    t.y += t.vy * dt;
    if (t.y <= 0) { t.y = 0; t.vy = 0; t.onGround = true; events.push({ type: 'land' }); }
  }
  t.x += t.speed * dt;
}

export function turkeyBox(t) {
  const h = t.ducking ? TURKEY.duckHeight : TURKEY.height;
  return { x0: t.x - TURKEY.halfWidth, x1: t.x + TURKEY.halfWidth, y0: t.y, y1: t.y + h };
}

export function turkeyPose(t) {
  if (t.hidden) return 'hide';
  if (t.stumbleT > 0) return 'stumble';
  if (!t.onGround) return 'jump';
  if (t.ducking) return 'duck';
  return 'run';
}
