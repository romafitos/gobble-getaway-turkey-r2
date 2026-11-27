// The shared PBR palette: one autumn material set so every model reads as one world.
import * as THREE from 'three';

const cache = new Map();
export function mat(name) {
  if (cache.has(name)) return cache.get(name);
  const spec = PALETTE[name];
  const m = new THREE.MeshStandardMaterial({ flatShading: true, ...spec });
  cache.set(name, m);
  return m;
}

const PALETTE = {
  // turkey
  plumage: { color: 0x5a2e16, roughness: 0.85 },
  plumageLight: { color: 0x8a4a22, roughness: 0.8 },
  tailA: { color: 0x6b3417, roughness: 0.8 },
  tailB: { color: 0xb8662a, roughness: 0.75 },
  tailC: { color: 0xe7a24a, roughness: 0.7 },
  tailTip: { color: 0xf4e4c8, roughness: 0.6 },
  head: { color: 0x9cc3dc, roughness: 0.55 },
  wattle: { color: 0xd3203a, roughness: 0.45 },
  beak: { color: 0xf2b23c, roughness: 0.5 },
  eyeWhite: { color: 0xffffff, roughness: 0.3 },
  eye: { color: 0x111111, roughness: 0.2, metalness: 0.1 },
  leg: { color: 0xe8862c, roughness: 0.6 },
  // farmer
  skin: { color: 0xe7a77c, roughness: 0.65 },
  beard: { color: 0x7a5232, roughness: 0.9 },
  denim: { color: 0x34557e, roughness: 0.8 },
  plaid: { color: 0xb0302a, roughness: 0.75 },
  straw: { color: 0xe1bf62, roughness: 0.85 },
  boot: { color: 0x3a2416, roughness: 0.7 },
  apron: { color: 0xf3ede2, roughness: 0.8 },
  steel: { color: 0xdfe5ea, roughness: 0.18, metalness: 1.0 },
  woodHandle: { color: 0x5b3418, roughness: 0.6 },
  // farm
  grass: { color: 0x7d8a34, roughness: 0.95 },
  dirt: { color: 0x9a6534, roughness: 1 },
  barnRed: { color: 0x9e2b22, roughness: 0.8 },
  trim: { color: 0xf1e7d4, roughness: 0.7 },
  roof: { color: 0x4d2a1c, roughness: 0.85 },
  plank: { color: 0x8c5a32, roughness: 0.85 },
  plankDark: { color: 0x5b3820, roughness: 0.9 },
  hay: { color: 0xe0b552, roughness: 0.95 },
  hayDark: { color: 0xb88a32, roughness: 0.95 },
  pumpkin: { color: 0xe6721c, roughness: 0.55 },
  stem: { color: 0x4e5a22, roughness: 0.8 },
  leafOrange: { color: 0xe0731f, roughness: 0.8 },
  leafRed: { color: 0xb8361f, roughness: 0.8 },
  leafGold: { color: 0xe8b53a, roughness: 0.8 },
  bark: { color: 0x4a2e1c, roughness: 0.95 },
  mud: { color: 0x4a2c16, roughness: 0.25, metalness: 0.05 },
  stone: { color: 0x8d8478, roughness: 0.9 },
  corn: { color: 0xffcf3a, roughness: 0.5, emissive: 0x3a2400 },
  husk: { color: 0x9db04a, roughness: 0.8 },
  gold: { color: 0xffd25a, roughness: 0.25, metalness: 1, emissive: 0x4a2c00 },
  cloth: { color: 0xf2e6c8, roughness: 0.9 },
  clothRed: { color: 0xc23a3a, roughness: 0.9 },
  rope: { color: 0xc9a46a, roughness: 0.9 },
  barrel: { color: 0x7b4a26, roughness: 0.75 },
  hoop: { color: 0x3c3c40, roughness: 0.4, metalness: 0.8 },
  lantern: { color: 0xffd27a, emissive: 0xffa53a, emissiveIntensity: 2.2, roughness: 0.4 },
  // kitchen
  tileA: { color: 0xf0e6d2, roughness: 0.35 },
  tileB: { color: 0x7d2a24, roughness: 0.35 },
  wallpaper: { color: 0xd9a86a, roughness: 0.9 },
  cabinet: { color: 0x6e8a6a, roughness: 0.6 },
  counter: { color: 0xece4d6, roughness: 0.3 },
  ovenBody: { color: 0x2b2b30, roughness: 0.35, metalness: 0.6 },
  chrome: { color: 0xc9ced4, roughness: 0.2, metalness: 1 },
  ovenGlow: { color: 0xff8a2a, emissive: 0xff5a10, emissiveIntensity: 2.6, roughness: 0.5 },
  flame: { color: 0xff5a1a, emissive: 0xff3a00, emissiveIntensity: 1.5, roughness: 1, transparent: true, opacity: 0.9 },
  flameCore: { color: 0xffc040, emissive: 0xff9a10, emissiveIntensity: 1.3, roughness: 1 },
  plate: { color: 0xf7f4ee, roughness: 0.25 },
  cranberry: { color: 0x9e1630, roughness: 0.3 },
  pot: { color: 0x9a5a34, roughness: 0.3, metalness: 0.9 },
  window: { color: 0x2c3e66, emissive: 0x1b2a55, emissiveIntensity: 0.8, roughness: 0.1 },
  danger: { color: 0xff3a2a, emissive: 0xff2a10, emissiveIntensity: 1.5, transparent: true, opacity: 0.7 },
};

export function box(w, h, d, m) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(m)); }
export function ball(r, m, detail = 1) { return new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), mat(m)); }
export function cyl(rt, rb, h, m, seg = 10) { return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(m)); }
export function cone(r, h, m, seg = 8) { return new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat(m)); }

export function shadowAll(obj, cast = true, receive = true) {
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = receive; } });
  return obj;
}
