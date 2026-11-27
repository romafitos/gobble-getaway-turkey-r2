// Set dressing and hazards: fences, hay, mud, barrels, the oven, trees, barn and kitchen pieces.
import * as THREE from 'three';
import { mat, box, ball, cyl, cone, shadowAll } from '../render/materials.js';
import { buildCarvingKnife } from './farmer.js';

export function fence() {
  const g = new THREE.Group();
  for (const x of [-0.5, 0.5]) { const p = box(0.14, 1.0, 0.14, 'plank'); p.position.set(x, 0.5, 0); g.add(p); }
  for (const y of [0.35, 0.75]) { const r = box(1.3, 0.12, 0.08, 'trim'); r.position.set(0, y, 0.06); r.rotation.z = y > 0.5 ? 0.04 : -0.03; g.add(r); }
  return shadowAll(g);
}

export function hayBale(scale = 1) {
  const g = new THREE.Group();
  const b = box(1.4, 1.05, 1.1, 'hay'); b.position.y = 0.52;
  for (const x of [-0.35, 0.35]) { const band = box(0.06, 1.07, 1.12, 'hayDark'); band.position.set(x, 0.52, 0); g.add(band); }
  for (let i = 0; i < 5; i++) { const straw = box(0.5, 0.03, 0.03, 'hay'); straw.position.set(-0.4 + i * 0.2, 1.06, 0.3 - i * 0.12); straw.rotation.y = i; g.add(straw); }
  g.add(b); g.scale.setScalar(scale);
  return shadowAll(g);
}

export function mudPuddle(w) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 18), mat('mud'));
  m.rotation.x = -Math.PI / 2; m.scale.set(w / 2, 0.9, 1); m.position.y = 0.02; m.receiveShadow = true;
  return m;
}

export function rake() {
  const g = new THREE.Group();
  const shaft = box(1.4, 0.06, 0.06, 'woodHandle'); shaft.position.set(-0.4, 0.06, 0.2); shaft.rotation.y = 0.3;
  const head = box(0.08, 0.06, 0.7, 'hoop'); head.position.set(0.3, 0.05, 0);
  for (let i = 0; i < 6; i++) { const t = box(0.05, 0.22, 0.04, 'hoop'); t.position.set(0.32, 0.15, -0.3 + i * 0.12); g.add(t); }
  g.add(shaft, head);
  return shadowAll(g);
}

export function laundryLine(stageName) {
  const g = new THREE.Group();
  const kind = stageName === 'kitchen' ? 'pots' : stageName === 'barn' ? 'beam' : 'line';
  if (kind === 'line') {
    for (const x of [-1.6, 1.6]) { const p = box(0.12, 2.0, 0.12, 'plank'); p.position.set(x, 1, -0.7); g.add(p); }
    const rope = box(3.3, 0.03, 0.03, 'rope'); rope.position.set(0, 1.92, -0.2); g.add(rope);
    ['cloth', 'clothRed', 'cloth'].forEach((m, i) => { const c = box(0.8, 1.05, 0.04, m); c.position.set(-1 + i * 1, 1.38, -0.2); c.rotation.z = (i - 1) * 0.05; g.add(c); });
  } else if (kind === 'beam') {
    const beam = box(3.2, 0.5, 1.6, 'plankDark'); beam.position.set(0, 1.65, 0); g.add(beam);
    const lamp = lantern(); lamp.position.set(0.4, 1.2, 0.3); g.add(lamp);
  } else {
    const rail = box(3, 0.05, 0.05, 'chrome'); rail.position.set(0, 2.1, 0); g.add(rail);
    for (let i = 0; i < 4; i++) {
      const pot = cyl(0.26, 0.2, 0.32, 'pot', 12); pot.position.set(-1.1 + i * 0.75, 1.68 - (i % 2) * 0.06, 0);
      const hook = box(0.02, 0.24, 0.02, 'chrome'); hook.position.set(-1.1 + i * 0.75, 1.96, 0);
      g.add(pot, hook);
    }
  }
  return shadowAll(g);
}

export function barrel() {
  const g = new THREE.Group();
  const b = cyl(0.42, 0.42, 0.95, 'barrel', 14); b.rotation.x = Math.PI / 2;
  for (const z of [-0.3, 0.3]) { const h = cyl(0.44, 0.44, 0.06, 'hoop', 14); h.rotation.x = Math.PI / 2; h.position.z = z; g.add(h); }
  g.add(b);
  const wrap = new THREE.Group(); wrap.add(g); g.position.y = 0.42;
  return { root: shadowAll(wrap), spin: g };
}

export function lantern() {
  const g = new THREE.Group();
  const glass = box(0.18, 0.24, 0.18, 'lantern');
  const cap = cone(0.14, 0.1, 'hoop', 4); cap.position.y = 0.17;
  g.add(glass, cap);
  return g;
}

export function oven() {
  const g = new THREE.Group();
  const bodyMesh = box(2.0, 1.55, 1.3, 'ovenBody'); bodyMesh.position.set(0, 0.78, -0.9);
  const top = box(2.1, 0.08, 1.4, 'chrome'); top.position.set(0, 1.58, -0.9);
  const back = box(2.1, 0.5, 0.1, 'ovenBody'); back.position.set(0, 1.85, -1.55);
  const glowWin = box(1.2, 0.55, 0.03, 'ovenGlow'); glowWin.position.set(0, 0.78, -0.24);
  const handle = box(1.3, 0.06, 0.08, 'chrome'); handle.position.set(0, 1.18, -0.2);
  g.add(bodyMesh, top, back, glowWin, handle);
  for (let i = 0; i < 4; i++) { const k = cyl(0.07, 0.07, 0.06, 'chrome', 8); k.rotation.x = Math.PI / 2; k.position.set(-0.7 + i * 0.46, 1.42, -0.22); g.add(k); }
  const burner = cyl(0.3, 0.3, 0.04, 'hoop', 12); burner.position.set(0.5, 1.64, -0.8); g.add(burner);
  const roastPan = cyl(0.42, 0.34, 0.16, 'pot', 12); roastPan.position.set(-0.4, 1.7, -0.9); g.add(roastPan);
  shadowAll(g);
  // The flame jet that rolls out of the door: soft additive fire sprites, hot core to red tips.
  const flames = new THREE.Group();
  const tex = flameTexture();
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.62, color: i % 3 ? 0xff7a20 : 0xffc050 }));
    const u = i / 11;
    sp.position.set(-1.0 + u * 2.0, 0.35 + Math.sin(u * 9) * 0.12, 0.2 + (i % 2) * 0.15);
    const s = 0.9 + (i % 4) * 0.22;
    sp.scale.set(s, s * 1.5, 1);
    sp.userData.base = s;
    flames.add(sp);
  }
  flames.visible = false;
  g.add(flames);
  const light = new THREE.PointLight(0xff7a2a, 6, 7, 1.6); light.position.set(0, 0.9, 0.4); g.add(light);
  const warn = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), mat('danger'));
  warn.rotation.x = -Math.PI / 2; warn.position.set(0, 0.03, 0.15); warn.visible = false; g.add(warn);
  return { root: g, flames, light, glowWin, warn };
}

let flameTex = null;
function flameTexture() {
  if (flameTex) return flameTex;
  const c = document.createElement('canvas'); c.width = 64; c.height = 96;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 64, 2, 32, 56, 40);
  grad.addColorStop(0, 'rgba(255,255,230,1)'); grad.addColorStop(0.25, 'rgba(255,210,90,0.95)');
  grad.addColorStop(0.55, 'rgba(255,110,20,0.7)'); grad.addColorStop(0.85, 'rgba(200,30,0,0.25)'); grad.addColorStop(1, 'rgba(120,0,0,0)');
  g.fillStyle = grad;
  g.beginPath(); g.moveTo(32, 2); g.bezierCurveTo(58, 40, 62, 70, 32, 94); g.bezierCurveTo(2, 70, 6, 40, 32, 2); g.fill();
  flameTex = new THREE.CanvasTexture(c); flameTex.colorSpace = THREE.SRGBColorSpace;
  return flameTex;
}

export function thrownKnife() {
  const k = buildCarvingKnife(); k.scale.setScalar(2.0);
  const wrap = new THREE.Group(); wrap.add(k); k.position.x = -0.3;
  return wrap;
}

export function landingMark() {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.36, 24), mat('danger'));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.04;
  return m;
}

export function cornCob() {
  const g = new THREE.Group();
  const cob = cyl(0.09, 0.12, 0.42, 'corn', 8);
  const h1 = box(0.06, 0.34, 0.16, 'husk'); h1.position.set(-0.08, -0.1, 0); h1.rotation.z = 0.4;
  const h2 = h1.clone(); h2.position.x = 0.08; h2.rotation.z = -0.4;
  g.add(cob, h1, h2); g.rotation.z = 0.5;
  return shadowAll(g, true, false);
}

export function goldFeather() {
  const g = new THREE.Group();
  const v = box(0.14, 0.6, 0.03, 'gold'); const quill = box(0.03, 0.3, 0.03, 'trim'); quill.position.y = -0.4;
  g.add(v, quill); g.rotation.z = 0.5;
  return shadowAll(g, true, false);
}

export function autumnTree(rng, scale = 1) {
  const g = new THREE.Group();
  const trunk = cyl(0.18, 0.28, 2.2, 'bark', 7); trunk.position.y = 1.1;
  g.add(trunk);
  const leaves = ['leafOrange', 'leafRed', 'leafGold'];
  for (let i = 0; i < 5; i++) {
    const c = ball(0.9 + rng.next() * 0.5, rng.pick(leaves), 0);
    c.position.set((rng.next() - 0.5) * 1.6, 2.4 + rng.next() * 1.2, (rng.next() - 0.5) * 1.2);
    g.add(c);
  }
  g.scale.setScalar(scale);
  return shadowAll(g, true, true);
}

export function pumpkin(s = 1) {
  const g = new THREE.Group();
  const p = ball(0.32, 'pumpkin', 1); p.scale.set(1.25, 0.85, 1.2); p.position.y = 0.27;
  const st = cyl(0.04, 0.06, 0.16, 'stem', 6); st.position.y = 0.58;
  g.add(p, st); g.scale.setScalar(s);
  return shadowAll(g);
}

export function barnFacade(w) {
  const g = new THREE.Group();
  const wall = box(w, 5.2, 0.4, 'barnRed'); wall.position.set(0, 2.6, 0);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.62, 2.4, 4, 1), mat('roof'));
  roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.18); roof.position.set(0, 6.4, 0);
  const door = box(2.4, 3.2, 0.1, 'plankDark'); door.position.set(0, 1.6, 0.22);
  const x1 = box(0.16, 3.9, 0.06, 'trim'); x1.rotation.z = 0.64; x1.position.set(0, 1.6, 0.28);
  const x2 = x1.clone(); x2.rotation.z = -0.64;
  const loft = box(1.2, 1.1, 0.1, 'trim'); loft.position.set(0, 4.4, 0.22);
  g.add(wall, roof, door, x1, x2, loft);
  return shadowAll(g, true, true);
}

export function kitchenCounter(w) {
  const g = new THREE.Group();
  const base = box(w, 1.0, 0.9, 'cabinet'); base.position.set(0, 0.5, 0);
  const top = box(w + 0.1, 0.08, 1.0, 'counter'); top.position.set(0, 1.04, 0);
  const upper = box(w, 0.9, 0.5, 'cabinet'); upper.position.set(0, 2.6, -0.2);
  g.add(base, top, upper);
  for (let x = -w / 2 + 0.5; x < w / 2; x += 1) { const k = box(0.05, 0.05, 0.05, 'chrome'); k.position.set(x, 0.8, 0.46); g.add(k); }
  return shadowAll(g, true, true);
}

export function pie() {
  const g = new THREE.Group();
  const plate = cyl(0.36, 0.3, 0.04, 'plate', 16);
  const crust = cyl(0.32, 0.3, 0.1, 'pumpkin', 16); crust.position.y = 0.06;
  g.add(plate, crust);
  return shadowAll(g);
}

// A Thanksgiving garland: a sagging string of autumn pennants.
export function garland(length) {
  const g = new THREE.Group();
  const colors = ['leafOrange', 'leafGold', 'leafRed', 'trim'];
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.28, 0, 0, 0.28, 0, 0, 0, -0.55, 0], 3));
  tri.computeVertexNormals();
  const n = Math.floor(length / 0.75);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const sag = Math.sin(((i % 8) / 8) * Math.PI) * 0.35;
    const flag = new THREE.Mesh(tri, mat(colors[i % 4]));
    flag.material.side = THREE.DoubleSide;
    flag.position.set(-length / 2 + u * length, -sag, 0);
    g.add(flag);
  }
  return g;
}

export function wallClock() {
  const g = new THREE.Group();
  const face = cyl(0.42, 0.42, 0.06, 'plate', 20); face.rotation.x = Math.PI / 2;
  const rim = cyl(0.47, 0.47, 0.05, 'woodHandle', 20); rim.rotation.x = Math.PI / 2; rim.position.z = -0.02;
  const h1 = box(0.04, 0.26, 0.02, 'eye'); h1.position.set(0.05, 0.1, 0.05); h1.rotation.z = -0.4;
  const h2 = box(0.03, 0.34, 0.02, 'eye'); h2.position.set(-0.08, 0.12, 0.06); h2.rotation.z = 0.6;
  g.add(rim, face, h1, h2);
  return g;
}
