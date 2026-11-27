// Builds the 3D route from the plan: ground, stage sets, hazards, cover and pickups.
import * as THREE from 'three';
import { createRng } from '../core/rng.js';
import { mat, box, ball, cyl, shadowAll } from '../render/materials.js';
import * as P from '../models/props.js';
import { STAGES, ROUTE_END } from './levelPlan.js';

function checkerTexture(a, b, n = 2) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const s = 64 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
  return t;
}

function plankTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  for (let i = 0; i < 4; i++) { g.fillStyle = ['#8a5730', '#7c4c29', '#946036', '#83522d'][i]; g.fillRect(0, i * 16, 128, 16); g.fillStyle = 'rgba(40,20,8,0.5)'; g.fillRect(0, i * 16 + 15, 128, 1); g.fillRect((i * 37) % 128, i * 16, 1, 16); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function floor(x0, x1, z0, z1, material) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), material);
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.receiveShadow = true;
  return m;
}

function buildFarmyard(root, st, rng) {
  root.add(floor(st.start - 40, st.end, -40, 14, mat('grass')));
  const path = floor(st.start - 40, st.end, -1.1, 1.1, mat('dirt')); path.position.y = 0.01; root.add(path);
  for (let x = st.start - 30; x < st.end; x += rng.range(7, 13)) {
    { const tr = P.autumnTree(rng, rng.range(0.9, 1.4)); tr.position.set(x, 0, rng.range(-9, -5)); root.add(tr); }
    if (rng.chance(0.6)) { const p = P.pumpkin(rng.range(0.8, 1.3)); p.position.set(x + rng.range(-2, 2), 0, rng.range(-2.6, -1.6)); root.add(p); }
    if (rng.chance(0.25)) { const p = P.autumnTree(rng, 1.6); p.position.set(x + 3, 0, 4.5); root.add(p); }
  }
  for (let x = st.start - 30; x < st.end; x += 1.4) { const f = P.fence(); f.position.set(x, 0, -3.4); f.scale.set(1.1, 0.9, 1); root.add(f); }
  const barn = P.barnFacade(18); barn.position.set(st.start + 150, 0, -14); root.add(barn);
  const barn2 = P.barnFacade(16); barn2.position.set(st.end - 8, 0, -6.5); root.add(barn2);
  for (let x = st.start - 30; x < st.end; x += 6) { const gl = P.garland(6); gl.position.set(x + 3, 1.25, -3.3); gl.scale.setScalar(0.6); root.add(gl); }
  const silo = cyl(1.6, 1.6, 8, 'stone', 14); silo.position.set(st.start + 70, 4, -16); root.add(shadowAll(silo));
}

function buildBarn(root, st, rng) {
  const tex = plankTexture(); tex.repeat.set((st.end - st.start) / 4, 3);
  root.add(floor(st.start, st.end, -4, 6, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })));
  const wtex = plankTexture(); wtex.repeat.set((st.end - st.start) / 3, 3); wtex.rotation = 0;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(st.end - st.start, 7), new THREE.MeshStandardMaterial({ map: wtex, color: 0xb06a3a, roughness: 0.9 }));
  wall.position.set((st.start + st.end) / 2, 3.5, -4); wall.receiveShadow = true; root.add(wall);
  for (let x = st.start; x < st.end; x += 6) {
    const post = box(0.35, 6, 0.35, 'plankDark'); post.position.set(x, 3, -3.7); root.add(shadowAll(post));
    const beam = box(0.3, 0.35, 9, 'plankDark'); beam.position.set(x, 5.4, 0.5); root.add(shadowAll(beam));
    if (rng.chance(0.5)) { const l = P.lantern(); l.position.set(x + 0.4, 3.0, -3.4); root.add(l); }
    if (rng.chance(0.55)) { const h = P.hayBale(rng.range(0.9, 1.2)); h.position.set(x + 2.5, 0, -3.0); root.add(h); const h2 = P.hayBale(); h2.position.set(x + 2.5, 1.05, -3.0); if (rng.chance(0.5)) root.add(h2); }
  }
  const loft = box(st.end - st.start, 0.3, 2.4, 'plankDark'); loft.position.set((st.start + st.end) / 2, 4.2, -2.8); root.add(shadowAll(loft));
  // the doorway arch at the barn's mouth
  for (const z of [-2.2, 2.2]) { const p = box(0.5, 5, 0.5, 'barnRed'); p.position.set(st.start, 2.5, z); root.add(shadowAll(p)); }
  const lintel = box(0.6, 0.6, 5, 'barnRed'); lintel.position.set(st.start, 5, 0); root.add(shadowAll(lintel));
  const fill = new THREE.PointLight(0xffb060, 30, 30, 1.4); fill.position.set((st.start + st.end) / 2, 4, 2); root.add(fill);
}

function buildKitchen(root, st, rng) {
  const tex = checkerTexture('#efe4cf', '#7e2c25', 2); tex.repeat.set((st.end - st.start) / 1.2, 6);
  root.add(floor(st.start, st.end + 6, -3, 4, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3, metalness: 0.0 })));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(st.end - st.start + 6, 7), mat('wallpaper'));
  wall.position.set((st.start + st.end + 6) / 2, 3.5, -3); wall.receiveShadow = true; root.add(wall);
  const skirting = box(st.end - st.start + 6, 0.25, 0.1, 'plankDark'); skirting.position.set((st.start + st.end + 6) / 2, 0.12, -2.95); root.add(skirting);
  for (let x = st.start + 4; x < st.end; x += rng.range(7, 11)) {
    const c = P.kitchenCounter(rng.range(3, 5)); c.position.set(x, 0, -2.4); root.add(c);
    if (rng.chance(0.6)) { const pie = P.pie(); pie.position.set(x + 0.4, 1.09, -2.3); root.add(pie); }
    if (rng.chance(0.4)) { const pk = P.pumpkin(0.7); pk.position.set(x - 1, 1.08, -2.3); root.add(pk); }
    if (rng.chance(0.45)) {
      const win = box(1.6, 1.2, 0.05, 'window'); win.position.set(x + 2.5, 2.9, -2.95); root.add(win);
      const fr = box(1.8, 0.1, 0.1, 'trim'); fr.position.set(x + 2.5, 2.25, -2.9); root.add(fr);
    }
  }
  for (let x = st.start + 3; x < st.end; x += 6) { const gl = P.garland(6); gl.position.set(x + 3, 4.1, -2.85); root.add(gl); }
  for (let x = st.start + 9; x < st.end; x += 23) { const c = P.wallClock(); c.position.set(x, 3.4, -2.9); root.add(c); }
  for (const z of [-2, 2]) { const p = box(0.4, 4.6, 0.4, 'trim'); p.position.set(st.start, 2.3, z); root.add(shadowAll(p)); }
  const lamp = new THREE.PointLight(0xffe0b0, 26, 26, 1.3); lamp.position.set((st.start + st.end) / 2, 4.5, 2); root.add(lamp);
  // the back door out to the woods, and the woods themselves
  const door = box(0.2, 3, 1.6, 'plank'); door.position.set(st.end + 0.5, 1.5, -1.6); door.rotation.y = 0.9; root.add(shadowAll(door));
  root.add(floor(st.end + 6, st.end + 80, -40, 14, mat('grass')));
  for (let x = st.end + 6; x < st.end + 80; x += rng.range(3, 6)) { const t = P.autumnTree(rng, rng.range(1, 1.6)); t.position.set(x, 0, rng.range(-10, -3)); root.add(t); }
}

export function buildWorld(scene, plan, seed) {
  const rng = createRng(seed ^ 0x9e3779b9);
  const root = new THREE.Group();
  scene.add(root);
  buildFarmyard(root, STAGES[0], rng);
  buildBarn(root, STAGES[1], rng);
  buildKitchen(root, STAGES[2], rng);

  const view = { hazards: [], pickups: [], covers: [] };
  for (const h of plan.hazards) {
    const stage = STAGES.find((s) => h.x >= s.start && h.x < s.end).id;
    let obj; const extra = {};
    if (h.kind === 'fence') obj = P.fence();
    else if (h.kind === 'hay') obj = P.hayBale();
    else if (h.kind === 'mud') obj = P.mudPuddle(2.6);
    else if (h.kind === 'rake') obj = P.rake();
    else if (h.kind === 'line') obj = P.laundryLine(stage);
    else if (h.kind === 'barrel') { const b = P.barrel(); obj = b.root; extra.spin = b.spin; }
    else if (h.kind === 'oven') { const o = P.oven(); obj = o.root; Object.assign(extra, o); }
    obj.position.set(h.x, 0, 0);
    root.add(obj);
    view.hazards.push({ data: h, obj, ...extra });
  }
  for (const c of plan.covers) {
    let obj;
    if (c.kind === 'stack') { obj = new THREE.Group(); const a = P.hayBale(1.25); const b = P.hayBale(1.1); b.position.set(0.2, 1.3, 0); obj.add(a, b); }
    else if (c.kind === 'crates') { obj = new THREE.Group(); for (let i = 0; i < 3; i++) { const cr = box(1.1, 1.1, 1.1, 'plank'); cr.position.set((i - 1) * 0.7, 0.55 + (i === 1 ? 1.1 : 0), 0); obj.add(cr); } shadowAll(obj); }
    else { obj = new THREE.Group(); const cab = box(1.8, 2.4, 1, 'cabinet'); cab.position.y = 1.2; const door = box(0.05, 2.0, 0.8, 'trim'); door.position.set(0.92, 1.2, 0.35); door.rotation.y = -0.6; obj.add(cab, door); shadowAll(obj); }
    obj.position.set(c.x, 0, -1.25);
    root.add(obj);
    view.covers.push({ data: c, obj });
  }
  for (const p of plan.pickups) {
    const obj = p.kind === 'corn' ? P.cornCob() : P.goldFeather();
    obj.position.set(p.x, p.y, 0);
    root.add(obj);
    view.pickups.push({ data: p, obj });
  }
  void ROUTE_END; void ball;
  return { root, view };
}
