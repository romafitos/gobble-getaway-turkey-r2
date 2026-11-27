// The route: three stages from the farmyard to the kitchen, and a seeded layout of hazards.
import { createRng } from '../core/rng.js';

export const STAGES = [
  { id: 'farmyard', name: 'FARMYARD', start: 0, end: 380, exit: 'the barn', farmerSpeed: 8.3, gap: [12, 19], kinds: ['fence', 'hay', 'mud', 'rake', 'line'] },
  { id: 'barn', name: 'BARN', start: 380, end: 720, exit: 'the farmhouse', farmerSpeed: 9.1, gap: [10, 14], kinds: ['fence', 'hay', 'barrel', 'line', 'rake'] },
  { id: 'kitchen', name: 'KITCHEN', start: 720, end: 1050, exit: 'the back door', farmerSpeed: 9.8, gap: [8, 12], kinds: ['oven', 'line', 'hay', 'barrel', 'oven'] },
];
export const ROUTE_END = 1050;

// Hitbox of each hazard type: width, top height, and for overhead ones the clearance below.
export const HAZARD = {
  fence: { w: 1.1, h: 0.95, hit: 'stumble' },
  hay: { w: 1.4, h: 1.05, hit: 'stumble' },
  mud: { w: 2.6, h: 0.05, hit: 'slow' },
  rake: { w: 0.7, h: 0.25, hit: 'stumble' },
  line: { w: 3.0, low: 0.72, hit: 'stumble' },
  barrel: { w: 0.84, h: 0.84, hit: 'stumble', rolls: true },
  oven: { w: 2.4, h: 1.0, hit: 'burn', cycle: 2.6, on: 0.9, warn: 0.6 },
};

export function stageAt(x) {
  for (let i = STAGES.length - 1; i >= 0; i--) if (x >= STAGES[i].start) return i;
  return 0;
}

export function planRoute(seed) {
  const rng = createRng(seed);
  const hazards = [];
  const pickups = [];
  const covers = [];
  STAGES.forEach((st, si) => {
    let x = st.start + (si === 0 ? 30 : 16);
    while (x < st.end - 14) {
      const kind = rng.pick(st.kinds);
      const h = { kind, x, phase: rng.next() * HAZARD[kind].cycle || 0, hitAt: -1 };
      hazards.push(h);
      // corn lines over and between hazards reward the riskier route
      const arc = rng.chance(0.5);
      for (let i = 0; i < 3; i++) pickups.push({ kind: 'corn', x: x + (arc ? -1 + i : 4 + i * 1.2), y: arc ? 1.5 + Math.sin(i / 2 * Math.PI) * 0.5 : 0.6, taken: false });
      x += rng.range(st.gap[0], st.gap[1]);
    }
    // hiding spots between hazards: haystacks in the yard, crates in the barn, pantry in the kitchen
    for (let cx = st.start + 40; cx < st.end - 20; cx += rng.range(55, 75)) {
      if (!hazards.some((h) => Math.abs(h.x - cx) < 5)) covers.push({ x: cx, kind: st.id === 'kitchen' ? 'pantry' : st.id === 'barn' ? 'crates' : 'stack' });
    }
    pickups.push({ kind: 'feather', x: st.start + (st.end - st.start) * 0.55, y: 1.6, taken: false });
  });
  return { hazards, pickups, covers };
}
