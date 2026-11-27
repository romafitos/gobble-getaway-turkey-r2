// Mirrors the simulation into the 3D scene each frame, and stages the title and ending tableaux.
import * as THREE from 'three';
import { buildTurkey } from '../models/turkey.js';
import { buildFarmer } from '../models/farmer.js';
import { thrownKnife, landingMark, pumpkin, pie } from '../models/props.js';
import { box, cyl, shadowAll } from './materials.js';
import { STAGES, ROUTE_END } from '../world/levelPlan.js';
import { ovenPhase } from '../play/hazardSystem.js';
import { knifePosition, farmerPose } from '../play/farmerChase.js';
import { turkeyPose } from '../play/turkeyMotion.js';

function textSprite(text, color) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 60, 46, 0, Math.PI * 2); g.fill();
  g.lineWidth = 7; g.strokeStyle = '#3a1405'; g.stroke();
  g.fillStyle = color; g.font = 'bold 72px "Liberation Sans", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 64);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  s.scale.set(0.8, 0.8, 1); s.renderOrder = 10;
  return s;
}

export function createSceneSync(stage, world) {
  const { scene } = stage;
  const turkey = buildTurkey();
  const farmer = buildFarmer();
  scene.add(turkey.root, farmer.root);
  const alertMark = textSprite('!', '#e23a2a');
  const searchMark = textSprite('?', '#2a6ae2');
  scene.add(alertMark, searchMark);
  const knives = []; const marks = [];
  for (let i = 0; i < 4; i++) { const k = thrownKnife(); const m = landingMark(); k.visible = m.visible = false; scene.add(k, m); knives.push(k); marks.push(m); }

  // ending tableau props: the roasting pan of doom
  const platter = new THREE.Group();
  const table = box(3.2, 0.1, 1.6, 'plank'); table.position.y = 1.0;
  for (const [x, z] of [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]]) { const l = box(0.12, 1.0, 0.12, 'plankDark'); l.position.set(x, 0.5, z); platter.add(l); }
  const pan = cyl(0.85, 0.7, 0.22, 'pot', 16); pan.position.set(0, 1.16, 0);
  const pie1 = pie(); pie1.position.set(1.15, 1.06, 0.2);
  const pk = pumpkin(0.6); pk.position.set(-1.2, 1.05, -0.2);
  platter.add(table, pan, pie1, pk); shadowAll(platter);
  platter.visible = false; scene.add(platter);

  let lastStage = -1;
  const sync = {
    turkey, farmer,
    frame(run, dt, opts = {}) {
      const t = run.turkey; const f = run.farmer;
      if (run.stage !== lastStage) { lastStage = run.stage; stage.setMood(STAGES[run.stage].id); }
      turkey.root.position.set(t.x, t.y, t.hidden ? -1.0 : 0);
      turkey.root.rotation.y = 0;
      turkey.root.visible = !(t.hidden && Math.floor(run.time * 10) % 2 === 0 && false);
      turkey.animate(dt, t.speed, turkeyPose(t));
      if (t.invulnT > 0) turkey.root.visible = Math.floor(run.time * 14) % 2 === 0 || opts.still;
      if (t.hidden) turkey.root.scale.setScalar(0.9); else turkey.root.scale.setScalar(1);
      farmer.root.position.set(f.x - 0.5, 0, 0.1);
      farmer.root.rotation.y = 0;
      farmer.animate(dt, f.speed, farmerPose(f), run.time);
      farmer.apron.visible = run.stage === 2;
      const head = new THREE.Vector3(f.x - 0.4, 2.95, 0.1);
      alertMark.visible = f.mode === 'windup' || f.mode === 'lunge' || (f.spotted && t.hidden) || opts.forceAlert;
      searchMark.visible = f.mode === 'search';
      alertMark.position.copy(head); searchMark.position.copy(head);
      f.knives.forEach((k, i) => {
        if (i >= knives.length) return;
        const p = knifePosition(k);
        knives[i].visible = true; knives[i].position.set(p.x, p.y, 0.55);
        knives[i].rotation.z = p.landed ? -Math.PI / 2 - 0.3 : -p.spin;
        marks[i].visible = !p.landed; marks[i].position.x = k.x1;
      });
      for (let i = f.knives.length; i < knives.length; i++) { knives[i].visible = false; marks[i].visible = false; }
      for (const h of world.view.hazards) {
        const d = h.data;
        if (Math.abs(d.x - t.x) > 40) continue;
        if (d.kind === 'oven') {
          const ph = ovenPhase(d, run.time);
          h.flames.visible = ph.on;
          h.warn.visible = ph.warn || ph.on;
          h.light.intensity = ph.on ? 12 : ph.warn ? 8 : 3;
          h.flames.children.forEach((fl, i) => { const b = fl.userData.base; const w = 1 + Math.sin(run.time * 27 + i * 1.7) * 0.18; fl.scale.set(b * w, b * 1.5 * (2 - w), 1); });
        }
        if (d.kind === 'barrel') { h.obj.position.x = d.x; h.spin.rotation.z = d.x * 2.3; }
      }
      for (const p of world.view.pickups) {
        p.obj.visible = !p.data.taken;
        if (p.obj.visible && Math.abs(p.data.x - t.x) < 30) p.obj.rotation.y = run.time * 3 + p.data.x;
      }
      stage.follow(t.x, f.x, dt, opts.camera || {});
    },
    // Ending tableaux, staged in the world where the run ended.
    ending(run, outcome) {
      const t = run.turkey; const f = run.farmer;
      if (outcome === 'escaped') {
        stage.setMood('woods');
        const x = ROUTE_END + 14;
        turkey.root.position.set(x, 0, 0.6); turkey.root.rotation.y = 0.5; turkey.root.visible = true; turkey.root.scale.setScalar(1);
        turkey.animate(0.3, 2, 'cheer');
        farmer.root.position.set(x - 1.4, 0, -6.2); farmer.root.rotation.y = 0.2;
        farmer.animate(0.3, 0, 'fist');
        stage.follow(x, x - 6, 0, { zoom: 1.15, offsetX: 3.2, lookY: 1.4 });
      } else {
        const x = t.x;
        platter.visible = true; platter.position.set(x + 1, 0, -0.5);
        turkey.root.position.set(x + 1, 1.25, -0.5); turkey.root.rotation.y = 0; turkey.root.visible = true;
        turkey.animate(0.3, 0, 'trussed');
        farmer.root.position.set(x - 1.6, 0, -0.6); farmer.root.rotation.y = 0.5;
        farmer.animate(0.3, 0, 'gloat');
        stage.follow(x + 1, x - 2, 0, { zoom: 1.3, offsetX: 1.9, lookY: 1.5 });
      }
      alertMark.visible = searchMark.visible = false;
      knives.forEach((k, i) => { k.visible = false; marks[i].visible = false; });
      void f;
    },
    title() {
      stage.setMood('farmyard');
      const x = -14;
      turkey.root.position.set(x + 3.2, 0, 2.2); turkey.root.rotation.y = -0.9; turkey.root.visible = true; turkey.root.scale.setScalar(1.25);
      turkey.animate(0.2, 0, 'idle');
      farmer.root.position.set(x + 7.5, 0, -2.6); farmer.root.rotation.y = -1.0;
      farmer.animate(0.25, 3, 'gloat');
      alertMark.visible = true; alertMark.position.set(x + 7.6, 3.0, -2.5);
      searchMark.visible = false;
      stage.follow(x, x - 4, 0, { zoom: 1.0, offsetX: 1.2, lookY: 1.6, camY: 2.4 });
    },
  };
  return sync;
}
