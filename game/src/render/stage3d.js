// Renderer, camera rig, three-point lighting and the per-stage colour grade.
import * as THREE from 'three';
import { damp, lerp, clamp } from '../core/rng.js';

// Each stage's light recipe: sky, fog, key, fill and rim, blended as the turkey runs.
const MOODS = {
  farmyard: { sky: [0xffb46a, 0xff7a4a, 0x5a3a6e], fog: 0xe9a070, key: 0xffd2a0, keyI: 3.0, hemiTop: 0xffd8a8, hemiBot: 0x5a3a22, hemiI: 0.9, rim: 0x8fb0ff, rimI: 1.6, exposure: 1.05 },
  barn: { sky: [0x5a3420, 0x3a2216, 0x1a0e08], fog: 0x4a2a18, key: 0xffc27a, keyI: 1.7, hemiTop: 0xffb070, hemiBot: 0x2a1408, hemiI: 0.75, rim: 0xffd9a0, rimI: 1.3, exposure: 1.15 },
  kitchen: { sky: [0x3a2a3a, 0x2a1a22, 0x120a10], fog: 0x3a2420, key: 0xfff0d8, keyI: 2.2, hemiTop: 0xfff0dc, hemiBot: 0x4a2418, hemiI: 0.9, rim: 0x9ab8ff, rimI: 1.4, exposure: 1.1 },
  woods: { sky: [0x6a7ab8, 0xe8906a, 0x2a1a3a], fog: 0x8a6a8a, key: 0xffc890, keyI: 2.4, hemiTop: 0xc8c0ff, hemiBot: 0x2a2030, hemiI: 0.8, rim: 0xffd0a0, rimI: 1.8, exposure: 1.05 },
};

function skyTexture(colors) {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0, '#' + colors[0].toString(16).padStart(6, '0'));
  grad.addColorStop(0.45, '#' + colors[1].toString(16).padStart(6, '0'));
  grad.addColorStop(1, '#' + colors[2].toString(16).padStart(6, '0'));
  g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createStage3d(host) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const skies = Object.fromEntries(Object.entries(MOODS).map(([k, m]) => [k, skyTexture(m.sky)]));
  scene.background = skies.farmyard;
  scene.fog = new THREE.Fog(MOODS.farmyard.fog, 26, 70);

  // Studio environment for PBR reflections: a warm sky dome plus two softbox panels.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), new THREE.MeshBasicMaterial({ map: skies.farmyard, side: THREE.BackSide }));
  envScene.add(dome);
  for (const [x, y, z, c] of [[-20, 25, 15, 0xfff2e0], [25, 10, -10, 0xffb070]]) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(18, 10), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    panel.position.set(x, y, z); panel.lookAt(0, 0, 0); envScene.add(panel);
  }
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 200);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
  const key = new THREE.DirectionalLight(0xffffff, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -16; key.shadow.camera.right = 16;
  key.shadow.camera.top = 10; key.shadow.camera.bottom = -6;
  key.shadow.camera.near = 1; key.shadow.camera.far = 60;
  key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  const rim = new THREE.DirectionalLight(0xffffff, 1.5);
  scene.add(hemi, key, key.target, rim, rim.target);

  const rig = { x: 0, y: 2.1, z: 12, lookY: 1.3, zoom: 1, shake: 0 };
  let moodName = 'farmyard';

  function resize() {
    const w = host.clientWidth || window.innerWidth;
    const h = host.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  function setMood(name) {
    const m = MOODS[name];
    moodName = name;
    scene.background = skies[name];
    scene.fog.color.setHex(m.fog);
    key.color.setHex(m.key); key.intensity = m.keyI;
    hemi.color.setHex(m.hemiTop); hemi.groundColor.setHex(m.hemiBot); hemi.intensity = m.hemiI;
    rim.color.setHex(m.rim); rim.intensity = m.rimI;
    renderer.toneMappingExposure = m.exposure;
  }
  setMood('farmyard');

  // Frame the chase: turkey a little right of centre, farmer in shot when he is close.
  function follow(turkeyX, farmerX, dt, opts = {}) {
    const gap = turkeyX - farmerX;
    // Live play leads the camera a metre ahead and follows tightly, so a sprinting turkey
    // never drifts off the right edge and the hazards coming at it stay in view.
    const lead = dt > 0 ? 1.0 : 0;
    const wantX = turkeyX - clamp(gap, 2, 9) * 0.42 + 1.2 + lead + (opts.offsetX || 0);
    const wantZoom = opts.zoom ?? lerp(1.0, 1.18, clamp((9 - gap) / 7, 0, 1));
    if (dt <= 0) { rig.x = wantX; rig.zoom = wantZoom; } else { rig.x = damp(rig.x, wantX, 10, dt); rig.zoom = damp(rig.zoom, wantZoom, 2.5, dt); }
    rig.shake = Math.max(0, rig.shake - dt * 2.5);
    const sx = rig.shake ? (Math.sin(performance.now() * 0.07) * rig.shake * 0.25) : 0;
    const dist = (opts.dist ?? rig.z) / rig.zoom;
    camera.position.set(rig.x + 0.8 + sx, (opts.camY ?? rig.y) / Math.sqrt(rig.zoom), dist);
    camera.lookAt(rig.x, opts.lookY ?? rig.lookY, 0);
    key.position.set(rig.x - 7, 13, 11); key.target.position.set(rig.x + 1, 0, 0);
    rim.position.set(rig.x + 6, 6, -12); rim.target.position.set(rig.x, 1, 0);
  }

  return {
    renderer, scene, camera, setMood, follow, resize,
    get mood() { return moodName; },
    kick: (amount) => { rig.shake = Math.min(1.2, rig.shake + amount); },
    render: () => renderer.render(scene, camera),
  };
}
