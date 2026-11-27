// Farmer Hollis: overalls, straw hat, beard, and a carving knife he is keen to use.
import * as THREE from 'three';
import { box, ball, cyl, cone, shadowAll } from '../render/materials.js';

export function buildCarvingKnife() {
  const k = new THREE.Group();
  const blade = box(0.62, 0.11, 0.025, 'steel'); blade.position.x = 0.38;
  const tip = cone(0.055, 0.16, 'steel', 4); tip.rotation.z = -Math.PI / 2; tip.position.x = 0.76; tip.scale.z = 0.25;
  const guard = box(0.04, 0.16, 0.06, 'chrome');
  const handle = box(0.26, 0.07, 0.06, 'woodHandle'); handle.position.x = -0.14;
  k.add(blade, tip, guard, handle);
  return shadowAll(k, true, false);
}

export function buildFarmer() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const legs = [];
  for (const z of [0.17, -0.17]) {
    const leg = new THREE.Group(); leg.position.set(0, 0.95, z);
    const thigh = box(0.24, 0.9, 0.24, 'denim'); thigh.position.y = -0.45;
    const boot = box(0.36, 0.18, 0.26, 'boot'); boot.position.set(0.06, -0.9, 0);
    leg.add(thigh, boot); body.add(leg); legs.push(leg);
  }
  const belly = ball(0.46, 'plaid', 1); belly.scale.set(1, 1.15, 0.95); belly.position.y = 1.38;
  const bib = box(0.5, 0.55, 0.72, 'denim'); bib.position.set(0.12, 1.25, 0);
  const apron = box(0.06, 0.8, 0.6, 'apron'); apron.position.set(0.42, 1.12, 0); apron.visible = false;
  body.add(belly, bib, apron);

  const head = new THREE.Group(); head.position.set(0.04, 2.02, 0);
  const face = ball(0.27, 'skin', 1);
  const nose = ball(0.08, 'skin', 0); nose.position.set(0.27, 0, 0);
  const beard = ball(0.24, 'beard', 1); beard.scale.set(0.9, 0.75, 1.05); beard.position.set(0.12, -0.17, 0);
  const brow = box(0.06, 0.05, 0.36, 'beard'); brow.position.set(0.24, 0.12, 0); brow.rotation.x = 0; brow.rotation.z = -0.25;
  const brim = cyl(0.5, 0.5, 0.04, 'straw', 14); brim.position.y = 0.2;
  const crown = cyl(0.25, 0.3, 0.26, 'straw', 10); crown.position.y = 0.34;
  const band = cyl(0.305, 0.305, 0.06, 'plaid', 10); band.position.y = 0.25;
  head.add(face, nose, beard, brow, brim, band, crown);
  for (const z of [0.1, -0.1]) { const e = ball(0.04, 'eye', 0); e.position.set(0.25, 0.06, z); head.add(e); }
  body.add(head);

  const arms = [];
  for (const z of [0.5, -0.5]) {
    const arm = new THREE.Group(); arm.position.set(0, 1.68, z);
    const upper = box(0.2, 0.7, 0.2, 'plaid'); upper.position.y = -0.35;
    const hand = ball(0.12, 'skin', 0); hand.position.y = -0.74;
    arm.add(upper, hand); body.add(arm); arms.push(arm);
  }
  const knife = buildCarvingKnife();
  knife.scale.setScalar(1.5); knife.position.set(0.02, -0.76, 0); knife.rotation.z = Math.PI / 2 + 0.3;
  arms[1].add(knife);
  const fork = new THREE.Group();
  const shaft = box(0.42, 0.04, 0.04, 'steel'); shaft.position.x = 0.2;
  for (const dz of [-0.04, 0.04]) { const t = box(0.2, 0.025, 0.025, 'steel'); t.position.set(0.5, 0, dz); fork.add(t); }
  fork.add(shaft, box(0.2, 0.06, 0.06, 'woodHandle'));
  fork.position.set(0.02, -0.76, 0); fork.rotation.z = Math.PI / 2 + 0.6;
  arms[0].add(fork);
  shadowAll(root, true, false);

  let phase = 0;
  // pose: 'run' | 'search' | 'lunge' | 'throw' | 'stunned' | 'idle' | 'gloat' | 'fist'
  function animate(dt, speed, pose, t = 0) {
    phase += dt * (3 + speed * 0.9);
    const s = Math.sin(phase);
    body.rotation.set(0, 0, 0); body.position.set(0, 0, 0); head.rotation.set(0, 0, 0);
    legs[0].rotation.z = 0; legs[1].rotation.z = 0;
    arms[0].rotation.set(0, 0, 0); arms[1].rotation.set(0, 0, 0);
    if (pose === 'run' || pose === 'lunge') {
      legs[0].rotation.z = s * 0.8; legs[1].rotation.z = -s * 0.8;
      body.position.y = Math.abs(Math.cos(phase)) * 0.1;
      body.rotation.z = pose === 'lunge' ? -0.5 : -0.16;
      arms[1].rotation.z = 2.4 + Math.sin(phase * 2) * 0.35; // knife raised high
      arms[0].rotation.z = pose === 'lunge' ? 1.6 : -s * 0.7;
    } else if (pose === 'search') {
      head.rotation.y = Math.sin(t * 3) * 0.9;
      arms[0].rotation.x = 0.3; arms[1].rotation.z = 0.6;
      body.rotation.y = Math.sin(t * 1.5) * 0.6;
    } else if (pose === 'throw') {
      arms[1].rotation.z = -0.8; body.rotation.z = -0.3;
      legs[0].rotation.z = 0.5; legs[1].rotation.z = -0.4;
    } else if (pose === 'stunned') {
      body.rotation.z = 0.25 + Math.sin(phase) * 0.08; head.rotation.x = Math.sin(phase * 2) * 0.3;
      arms[0].rotation.z = 0.4; arms[1].rotation.z = 0.4;
    } else if (pose === 'gloat') {
      arms[1].rotation.z = 2.8; arms[0].rotation.z = 1.2; body.rotation.z = 0.08;
    } else if (pose === 'fist') {
      arms[0].rotation.z = 2.9 + Math.sin(phase * 3) * 0.3; arms[1].rotation.z = 0.3; body.rotation.z = 0.15;
    }
  }
  return { root, animate, apron, knife };
}
