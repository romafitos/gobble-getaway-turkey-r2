// The hero: a low-poly turkey built from primitives, with a run cycle, flap and squash.
import * as THREE from 'three';
import { mat, box, ball, cyl, cone, shadowAll } from '../render/materials.js';

export function buildTurkey() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const torso = ball(0.5, 'plumage', 1);
  torso.scale.set(1.15, 0.92, 0.85);
  torso.position.y = 0.78;
  const breast = ball(0.36, 'plumageLight', 1);
  breast.scale.set(0.9, 1, 0.9);
  breast.position.set(0.3, 0.74, 0);
  body.add(torso, breast);

  // Tail fan: three rings of feathers, dark to gold, with cream tips.
  const tail = new THREE.Group();
  tail.position.set(-0.42, 0.9, 0);
  const rings = [['tailA', 1.0, 11], ['tailB', 0.82, 9], ['tailC', 0.62, 7]];
  rings.forEach(([m, len, n], ri) => {
    for (let i = 0; i < n; i++) {
      const a = (-80 + (160 * i) / (n - 1)) * (Math.PI / 180);
      const f = new THREE.Group();
      const vane = box(0.2 - ri * 0.02, len, 0.05, m);
      vane.position.y = len / 2;
      const tip = box(0.2 - ri * 0.02, 0.1, 0.06, 'tailTip');
      tip.position.y = len;
      f.add(vane, tip);
      f.rotation.x = a;
      f.position.x = -0.02 * ri;
      f.position.z = 0;
      tail.add(f);
    }
  });
  tail.rotation.z = 0.35;
  tail.rotation.y = Math.PI / 2;
  body.add(tail);

  const wingL = ball(0.3, 'tailA', 1); wingL.scale.set(1.3, 0.7, 0.35); wingL.position.set(-0.02, 0.82, 0.42);
  const wingR = wingL.clone(); wingR.position.z = -0.42;
  body.add(wingL, wingR);

  const neck = cyl(0.1, 0.15, 0.5, 'head', 8);
  neck.position.set(0.48, 1.12, 0); neck.rotation.z = -0.35;
  const head = new THREE.Group();
  head.position.set(0.6, 1.42, 0);
  const skull = ball(0.17, 'head', 1);
  const beak = cone(0.06, 0.18, 'beak', 6); beak.rotation.z = -Math.PI / 2; beak.position.set(0.18, -0.02, 0);
  const snood = cyl(0.03, 0.045, 0.24, 'wattle', 6); snood.position.set(0.15, -0.1, 0); snood.rotation.z = 0.25;
  const wattle = ball(0.08, 'wattle', 0); wattle.scale.set(0.8, 1.4, 0.8); wattle.position.set(0.06, -0.2, 0);
  head.add(skull, beak, snood, wattle);
  for (const z of [0.12, -0.12]) {
    const w = ball(0.055, 'eyeWhite', 1); w.position.set(0.08, 0.05, z);
    const p = ball(0.03, 'eye', 1); p.position.set(0.11, 0.05, z * 1.15);
    head.add(w, p);
  }
  body.add(neck, head);

  const legs = [];
  for (const z of [0.16, -0.16]) {
    const leg = new THREE.Group();
    leg.position.set(0.05, 0.42, z);
    const shin = cyl(0.04, 0.04, 0.42, 'leg', 6); shin.position.y = -0.21;
    const foot = box(0.24, 0.04, 0.12, 'leg'); foot.position.set(0.07, -0.42, 0);
    leg.add(shin, foot);
    body.add(leg);
    legs.push(leg);
  }
  shadowAll(root, true, false);

  let phase = 0;
  // pose: 'run' | 'jump' | 'duck' | 'hide' | 'stumble' | 'idle' | 'cheer' | 'trussed'
  function animate(dt, speed, pose) {
    phase += dt * (4 + speed * 1.15);
    const s = Math.sin(phase);
    body.rotation.set(0, 0, 0);
    body.position.set(0, 0, 0);
    body.scale.set(1, 1, 1);
    tail.rotation.z = 0.35;
    wingL.rotation.x = 0; wingR.rotation.x = 0;
    if (pose === 'run' || pose === 'idle' || pose === 'cheer') {
      const k = pose === 'idle' ? 0.15 : 1;
      legs[0].rotation.z = s * 0.9 * k; legs[1].rotation.z = -s * 0.9 * k;
      body.position.y = Math.abs(Math.cos(phase)) * 0.09 * k;
      body.rotation.z = -0.12 * k;
      head.position.x = 0.6 + Math.sin(phase * 2) * 0.05 * k;
      tail.rotation.z = 0.35 + s * 0.05;
      if (pose === 'cheer') { wingL.rotation.x = -0.9 + s * 0.5; wingR.rotation.x = 0.9 - s * 0.5; }
    } else if (pose === 'jump') {
      legs[0].rotation.z = 0.6; legs[1].rotation.z = 0.3;
      const flap = Math.sin(phase * 3) * 0.9;
      wingL.rotation.x = -0.6 - flap; wingR.rotation.x = 0.6 + flap;
      body.rotation.z = 0.15;
      tail.rotation.z = 0.1;
    } else if (pose === 'duck') {
      body.scale.set(1.18, 0.6, 1.05);
      legs[0].rotation.z = s * 0.7; legs[1].rotation.z = -s * 0.7;
      body.rotation.z = -0.2;
    } else if (pose === 'hide') {
      body.scale.set(1.05, 0.7, 1);
      body.position.y = -0.1;
    } else if (pose === 'stumble') {
      body.rotation.z = 0.9 + Math.sin(phase * 2) * 0.2;
      body.position.y = 0.1;
      wingL.rotation.x = -1.2; wingR.rotation.x = 1.2;
    } else if (pose === 'trussed') {
      body.rotation.z = Math.PI * 0.5; body.position.set(0.2, 0.25, 0);
      legs[0].rotation.z = -1.2; legs[1].rotation.z = -1.4;
    }
  }
  return { root, animate, head };
}
