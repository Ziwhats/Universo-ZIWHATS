import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };
const PI = Math.PI;
const mats = new Map();
export function M(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.62, metalness: o.m ?? 0, emissive: o.e ?? '#000', emissiveIntensity: o.ei ?? 1, transparent: !!o.a, opacity: o.a ?? 1, flatShading: !!o.flat, side: o.ds ? THREE.DoubleSide : THREE.FrontSide }));
  return mats.get(k);
}
const mat = (c) => typeof c === 'string' ? M(c) : c;
function add(g, geo, c, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, mat(c)); m.position.set(...p); m.rotation.set(...r); typeof s === 'number' ? m.scale.setScalar(s) : m.scale.set(...s);
  m.castShadow = m.receiveShadow = true; g.add(m); return m;
}
const box = (g, c, w, h, d, p, r, rad = 0.03) => add(g, new RoundedBoxGeometry(w, h, d, 3, Math.min(rad, w / 2.1, h / 2.1, d / 2.1)), c, p, r);
const cyl = (g, c, r1, r2, h, p, r, n = 24) => add(g, new THREE.CylinderGeometry(r1, r2, h, n), c, p, r);
const sph = (g, c, rad, p, s, r) => add(g, new THREE.SphereGeometry(rad, 28, 20), c, p, r, s);
const cone = (g, c, rad, h, p, r, n = 24) => add(g, new THREE.ConeGeometry(rad, h, n), c, p, r);
const tor = (g, c, R, t, p, r, arc = PI * 2) => add(g, new THREE.TorusGeometry(R, t, 12, 36, arc), c, p, r);
const ico = (g, c, rad, p, s, r, d = 0) => add(g, new THREE.IcosahedronGeometry(rad, d), c, p, r, s);
const lathe = (g, c, pts, p = [0, 0, 0], n = 32) => add(g, new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n), c, p);
const cap = (g, c, rad, len, p, r, s) => add(g, new THREE.CapsuleGeometry(rad, len, 6, 14), c, p, r, s);
const grp = (g, p = [0, 0, 0], r = [0, 0, 0], s = 1) => { const o = new THREE.Group(); o.position.set(...p); o.rotation.set(...r); o.scale.setScalar(s); g.add(o); return o; };
function slab(g, c, pts, depth, p, r, bevel = 0.012) { // figura plana con grosor
  const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }); geo.translate(0, 0, -depth / 2);
  return add(g, geo, c, p, r);
}
const GOLD = M('#ffbf2e', { m: 0.35, r: 0.32 }), GOLDD = M('#d98a12', { m: 0.3, r: 0.4 });
const WOOD = '#a9683a', WOODD = '#7d4524', WOODL = '#cf9253', STONE = '#a9afbd', STONED = '#7c8396', STONEL = '#ced3dc';
const IRON = M('#5d6678', { m: 0.45, r: 0.4 }), IROND = M('#3d4354', { m: 0.45, r: 0.42 });
const fuse = (x) => (Math.sin(x * 127.1) * 43758.5453) % 1;
const rnd = (i) => Math.abs(fuse(i + 1.37));

function stoneRing(g, c1, c2, rad, y, n = 12, h = 0.13) { for (let i = 0; i < n; i++) { const a = i / n * PI * 2; box(g, rnd(i) > 0.5 ? c1 : c2, 0.16 * rad / 0.36, h + rnd(i + 9) * 0.02, 0.11, [Math.sin(a) * rad, y, Math.cos(a) * rad], [0, a, 0], 0.025); } }

// ---------------- CAÑÓN · 7 niveles ----------------
export function cannon(L, ang) {
  const g = new THREE.Group();
  const B = [
    { barrel: WOOD, band: WOODD, base: 'wood' }, { barrel: WOOD, band: IRON, base: 'wood2' }, { barrel: IRON, band: IROND, base: 'stone' },
    { barrel: IROND, band: M('#d07b38', { m: 0.4, r: 0.35 }), base: 'stone2' }, { barrel: IROND, band: GOLD, base: 'gold' },
    { barrel: M('#4b2f83', { m: 0.35, r: 0.35 }), band: GOLD, base: 'violet' }, { barrel: M('#2a2233', { m: 0.4, r: 0.35 }), band: GOLD, base: 'magma' }][L - 1];
  const k = 1 + L * 0.03;
  // Base
  if (B.base.startsWith('wood')) {
    for (let i = 0; i < 5; i++) box(g, i % 2 ? WOOD : WOODL, 0.15, 0.1, 0.78, [-0.32 + i * 0.16, 0.06, 0], [0, 0, 0], 0.02);
    for (const z of [-0.28, 0.28]) box(g, WOODD, 0.84, 0.07, 0.09, [0, 0.13, z]);
    if (L === 2) for (const [x, z] of [[-.36, -.33], [.36, -.33], [-.36, .33], [.36, .33]]) { cyl(g, WOODD, 0.05, 0.06, 0.3, [x, 0.16, z]); cyl(g, IRON, 0.062, 0.062, 0.05, [x, 0.27, z]); }
    cyl(g, WOODD, 0.2, 0.25, 0.14, [0, 0.2, 0]);
  } else {
    const s1 = { stone: STONE, stone2: STONED, gold: STONEL, violet: '#6c62a5', magma: '#4a3d4e' }[B.base], s2 = { stone: STONED, stone2: '#666d82', gold: STONE, violet: '#544a8c', magma: '#362c3b' }[B.base];
    cyl(g, s2, 0.4, 0.45, 0.13, [0, 0.065, 0], [0, 0, 0], 32); stoneRing(g, s1, s2, 0.38, 0.17, 13, 0.13);
    cyl(g, s1, 0.33, 0.35, 0.18, [0, 0.13, 0]);
    if (L >= 5) tor(g, GOLD, 0.41, 0.03, [0, 0.13, 0], [PI / 2, 0, 0]);
    if (L >= 6) for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; cone(g, GOLD, 0.055, 0.24, [Math.sin(a) * 0.4, 0.3, Math.cos(a) * 0.4]); sph(g, M(L === 7 ? '#ff6a1f' : '#c58bff', { e: L === 7 ? '#ff4a00' : '#7a35ff', ei: 0.9 }), 0.05, [Math.sin(a) * 0.4, 0.43, Math.cos(a) * 0.4]); }
    if (L === 7) tor(g, M('#ff8a2b', { e: '#ff5200', ei: 1.3 }), 0.345, 0.025, [0, 0.24, 0], [PI / 2, 0, 0]);
  }
  // Cañón giratorio: apunta hacia +x con ang = 0
  const t = grp(g, [0, 0.27, 0], [0, ang, 0], k), sup = L < 3 ? WOODD : B.band;
  for (const z of [-0.17, 0.17]) { box(t, sup, 0.28, 0.24, 0.055, [-0.02, 0.1, z]); cyl(t, B.band, 0.055, 0.055, 0.03, [0, 0.19, z * 1.2], [PI / 2, 0, 0]); }
  const b = grp(t, [0, 0.2, 0], [0, 0, 0.1]);
  const len = 0.5 + L * 0.018, r0 = 0.135 + L * 0.004;
  sph(b, B.barrel, r0 * 1.12, [-0.19, 0, 0]); sph(b, B.band, 0.045, [-0.19 - r0 * 1.2, 0, 0]);
  cyl(b, B.barrel, r0 * 0.9, r0 * 1.12, len, [len / 2 - 0.19, 0, 0], [0, 0, -PI / 2], 32);
  for (const x of L < 3 ? [-0.1, 0.13] : [-0.1, 0.08, 0.22]) cyl(b, B.band, r0 * 1.13, r0 * 1.16, 0.045, [x, 0, 0], [0, 0, -PI / 2], 32);
  cyl(b, B.band, r0 * 1.22, r0 * 1.12, 0.1, [len - 0.2, 0, 0], [0, 0, -PI / 2], 32);
  cyl(b, M(L === 7 ? '#ff9a3a' : '#15131c', L === 7 ? { e: '#ff5a00', ei: 1.4 } : {}), r0 * 0.78, r0 * 0.78, 0.01, [len - 0.146, 0, 0], [0, 0, -PI / 2], 32);
  if (L === 7) for (const x of [0.0, 0.15]) tor(b, M('#ff8a2b', { e: '#ff5200', ei: 1.3 }), r0 * 1.08, 0.014, [x, 0, 0], [0, PI / 2, 0]);
  if (L >= 6) { slab(b, GOLD, [[-0.1, 0], [0.1, 0], [-0.06, 0.13]], 0.03, [-0.1, r0 * 1.05, 0]); }
  return g;
}

// ---------------- FIGURAS ----------------
const SKIN = '#f2b98a';
function archer(g, p, ang, L) {
  const a = grp(g, p, [0, ang, 0], 1), cloth = ['#3f9a4e', '#3f9a4e', '#2f7fd0', '#7a42c8', '#c93a4b'][L - 1];
  lathe(a, cloth, [[0, 0], [0.12, 0], [0.105, 0.1], [0.075, 0.22], [0, 0.24]]);
  tor(a, L >= 4 ? GOLD : WOODD, 0.1, 0.016, [0, 0.1, 0], [PI / 2, 0, 0]);
  sph(a, SKIN, 0.088, [0.01, 0.3, 0]); sph(a, cloth, 0.103, [-0.022, 0.315, 0], [1, 1.02, 1]); cone(a, cloth, 0.07, 0.13, [-0.08, 0.38, 0], [0, 0, 0.9]);
  for (const z of [-0.035, 0.035]) sph(a, '#22202e', 0.015, [0.09, 0.31, z]);
  cap(a, cloth, 0.03, 0.1, [0.09, 0.19, 0.06], [0, 0, PI / 2]); cap(a, cloth, 0.03, 0.09, [0.05, 0.19, -0.08], [0, 0.5, PI / 2]);
  tor(a, L >= 3 ? GOLD : WOODL, 0.15, 0.016, [0.07, 0.2, 0.05], [0, 0, -PI / 2], PI); // arco
  cyl(a, '#fff', 0.006, 0.006, 0.3, [0.07, 0.2, 0.05]); cyl(a, WOODD, 0.009, 0.009, 0.24, [0.13, 0.2, 0.05], [0, 0, PI / 2]); cone(a, STONEL, 0.022, 0.05, [0.265, 0.2, 0.05], [0, 0, -PI / 2]);
}
export function archers(L, ang) {
  const g = new THREE.Group(), H = 0.72 + L * 0.07, stone = L >= 3, trim = L >= 4 ? GOLD : WOODD;
  if (!stone) {
    box(g, STONED, 0.74, 0.1, 0.74, [0, 0.05, 0]); if (L === 2) box(g, STONE, 0.66, 0.14, 0.66, [0, 0.1, 0]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) cyl(g, WOOD, 0.05, 0.065, H, [x * 0.24, H / 2 + 0.05, z * 0.24], [z * -0.07, 0, x * 0.07]);
    for (const s of [-1, 1]) { box(g, WOODD, 0.6, 0.05, 0.04, [0, H * 0.45, s * 0.27], [0, 0, 0.62]); box(g, WOODD, 0.6, 0.05, 0.04, [0, H * 0.45, s * 0.27], [0, 0, -0.62]); box(g, WOODD, 0.04, 0.05, 0.6, [s * 0.27, H * 0.45, 0], [0.62, 0, 0]); box(g, WOODD, 0.04, 0.05, 0.6, [s * 0.27, H * 0.45, 0], [-0.62, 0, 0]); }
  } else {
    const c1 = L === 5 ? '#6c62a5' : L === 4 ? STONEL : STONE, c2 = L === 5 ? '#544a8c' : STONED;
    cyl(g, c2, 0.4, 0.44, 0.12, [0, 0.06, 0]); lathe(g, c1, [[0.34, 0.1], [0.27, 0.25], [0.255, H - 0.12], [0.33, H], [0.33, H + 0.02]]);
    for (let y = 0; y < 4; y++) for (let i = 0; i < 7; i++) { const a = (i + y % 2 * 0.5) / 7 * PI * 2, yy = 0.28 + y * (H - 0.38) / 4; if (rnd(i * 5 + y) > 0.35) box(g, rnd(i + y * 3) > 0.5 ? c2 : c1, 0.15, 0.09, 0.05, [Math.sin(a) * 0.258, yy, Math.cos(a) * 0.258], [0, a, 0], 0.02); }
    box(g, WOODD, 0.13, 0.22, 0.05, [0.25, 0.2, 0.13], [0, PI / 2 - 0.45, 0], 0.03);
    if (L >= 4) { tor(g, GOLD, 0.28, 0.025, [0, H - 0.13, 0], [PI / 2, 0, 0]); tor(g, GOLD, 0.35, 0.03, [0, 0.13, 0], [PI / 2, 0, 0]); }
    if (L === 5) for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; sph(g, M('#c58bff', { e: '#8a45ff', ei: 1 }), 0.05, [Math.sin(a) * 0.3, H * 0.6, Math.cos(a) * 0.3]); }
  }
  const top = H + 0.07;
  cyl(g, stone ? STONED : WOODL, 0.38, 0.34, 0.09, [0, top, 0], [0, 0, 0], 8 * (stone ? 4 : 1));
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; box(g, stone ? (L === 5 ? '#6c62a5' : STONE) : WOOD, 0.13, 0.13, 0.055, [Math.sin(a) * 0.35, top + 0.09, Math.cos(a) * 0.35], [0, a, 0], 0.02); if (L >= 4) box(g, trim, 0.14, 0.03, 0.065, [Math.sin(a) * 0.35, top + 0.16, Math.cos(a) * 0.35], [0, a, 0], 0.01); }
  const n = L >= 5 ? 3 : L >= 3 ? 2 : 1;
  for (let i = 0; i < n; i++) { const a = ang + PI + i * PI * 2 / n + (n === 2 ? PI / 2 : 0), d = n > 1 ? 0.15 : 0; archer(g, [Math.cos(a) * d, top + 0.04, -Math.sin(a) * d], ang, L); }
  return g;
}

// ---------------- TORRE DE LOS DIOSES · 5 niveles ----------------
function bolt(g, s, p, r) { return slab(g, M('#ffe14a', { e: '#ffc400', ei: 0.75, r: 0.35 }), [[0.02, 0.3], [-0.12, 0.02], [-0.02, 0.02], [-0.07, -0.3], [0.12, 0.06], [0.02, 0.06], [0.1, 0.3]].map(([x, y]) => [x * s, y * s]), 0.05 * s, p, r); }
export function gods(L) {
  const g = new THREE.Group(), marble = '#eef0f4', marbleD = '#c5cbd8', body = [STONEL, M('#c9803f', { m: 0.35, r: 0.38 }), M('#dfe6ee', { m: 0.25, r: 0.3 }), GOLD, GOLD][L - 1];
  box(g, marbleD, 0.86, 0.1, 0.86, [0, 0.05, 0]); box(g, marble, 0.72, 0.1, 0.72, [0, 0.14, 0]);
  if (L >= 2) for (const [x, z] of [[-.34, -.34], [.34, -.34], [-.34, .34], [.34, .34]]) { const h = L >= 4 ? 0.52 : 0.34; if (L >= 4 && x > 0 && z > 0) continue; cyl(g, marble, 0.05, 0.058, h, [x, 0.14 + h / 2, z]); box(g, L >= 3 ? GOLD : marbleD, 0.14, 0.05, 0.14, [x, 0.16 + h, z]); if (L >= 3) sph(g, M('#7fe3ff', { e: '#25aaff', ei: 1 }), 0.05, [x, 0.24 + h, z]); }
  cyl(g, marble, 0.24, 0.28, 0.2, [0, 0.29, 0]); tor(g, L >= 3 ? GOLD : marbleD, 0.25, 0.025, [0, 0.38, 0], [PI / 2, 0, 0]);
  // Dios barbado con túnica y rayo en alto, mirando a la cámara
  const z = grp(g, [0, 0.38, 0], [0, PI / 4, 0], 1 + L * 0.045);
  const hair = L >= 4 ? M('#fff3cf', { r: 0.5 }) : L === 1 ? '#e3e7ee' : '#f5f7fb', skin = L >= 4 ? M('#ffcf62', { m: 0.25, r: 0.35 }) : body;
  lathe(z, L === 5 ? M('#f7f9ff') : body, [[0, 0], [0.2, 0], [0.19, 0.06], [0.13, 0.24], [0.15, 0.4], [0.09, 0.5], [0, 0.52]]);
  slab(z, L >= 3 ? M('#3a7ae0') : marbleD, [[-0.17, 0.42], [-0.06, 0.47], [0.17, 0.12], [0.1, 0.05]], 0.03, [0, 0, 0.13], [-0.08, 0, 0]);
  tor(z, GOLDD, 0.135, 0.02, [0, 0.23, 0], [PI / 2, 0, 0]);
  sph(z, skin, 0.125, [0, 0.62, 0]); sph(z, hair, 0.135, [0, 0.655, -0.03], [1, 0.95, 1]);
  for (const [x, y, s] of [[0, 0.53, 0.085], [-0.05, 0.56, 0.065], [0.05, 0.56, 0.065], [0, 0.465, 0.06]]) sph(z, hair, s, [x, y, 0.085]);
  for (const x of [-0.045, 0.045]) { sph(z, M('#8fe9ff', { e: '#33c4ff', ei: 1.2 }), 0.02, [x, 0.645, 0.115]); box(z, hair, 0.06, 0.018, 0.03, [x, 0.675, 0.115], [0, 0, x > 0 ? 0.25 : -0.25], 0.008); }
  for (let i = 0; i < 7; i++) { const a = -0.95 + i * 0.317; cone(z, GOLD, 0.02, 0.085, [Math.sin(a) * 0.125, 0.74 - Math.abs(a) * 0.02, Math.cos(a) * 0.09], [0.25, 0, -a * 0.35]); }
  cap(z, skin, 0.045, 0.2, [0.2, 0.56, 0.02], [0, 0, -0.75]); cap(z, skin, 0.04, 0.16, [0.29, 0.74, 0.03], [0, 0, 0.1]); sph(z, skin, 0.055, [0.285, 0.85, 0.03]);
  bolt(z, 0.72 + L * 0.06, [0.285, 0.9, 0.05], [0, 0, -0.3]);
  cap(z, skin, 0.045, 0.2, [-0.19, 0.36, 0.06], [0.3, 0, -0.45]);
  if (L === 5) { const c = M('#7fe3ff', { e: '#28b2ff', ei: 1.1 }); tor(g, c, 0.4, 0.016, [0, 0.72, 0], [PI / 2 + 0.2, 0.15, 0]); tor(g, c, 0.34, 0.013, [0, 0.5, 0], [PI / 2 - 0.18, -0.12, 0]); }
  return g;
}

// ---------------- DRAGÓN DE HIELO · 5 niveles ----------------
export function dragon(L, ang) {
  const g = new THREE.Group(), ice = M('#9be8ff', { r: 0.18, e: '#1c7fc4', ei: 0.25, flat: true }), ice2 = M('#5fc3f0', { r: 0.2, e: '#0f5fae', ei: 0.2, flat: true }), snow = '#f3fbff';
  const body = ['#63c8ee', '#4fb2ea', '#3f8fe0', '#4a6fdc', '#5b4fd0'][L - 1], belly = '#e4f8ff', horn = L >= 4 ? GOLD : snow;
  cyl(g, L >= 3 ? '#8f9fc0' : STONED, 0.4, 0.45, 0.14, [0, 0.07, 0], [0, 0, 0], 9); cyl(g, snow, 0.37, 0.41, 0.06, [0, 0.15, 0], [0, 0, 0], 9);
  const n = 5 + L; for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + 0.3, h = 0.2 + rnd(i) * 0.14 + L * 0.025; add(g, new THREE.ConeGeometry(0.075, h, 5), i % 2 ? ice : ice2, [Math.sin(a) * 0.36, 0.14 + h / 2, Math.cos(a) * 0.36], [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3]); }
  if (L >= 4) tor(g, GOLD, 0.43, 0.025, [0, 0.13, 0], [PI / 2, 0, 0]);
  const d = grp(g, [0, 0.2, 0], [0, ang, 0], 0.88 + L * 0.055); // mira a +x
  sph(d, body, 0.2, [-0.04, 0.2, 0], [1.15, 1.05, 0.95]); sph(d, belly, 0.165, [0.05, 0.19, 0], [1, 1.1, 0.9]);
  for (const z of [-0.14, 0.14]) { sph(d, body, 0.09, [0.02, 0.07, z], [1.3, 0.8, 1]); for (const q of [-0.03, 0, 0.03]) cone(d, snow, 0.014, 0.05, [0.14, 0.03, z + q], [0, 0, -PI / 2]); }
  for (let i = 0; i < 4; i++) sph(d, body, 0.105 - i * 0.008, [0.06 + i * 0.035, 0.34 + i * 0.07, 0]);
  const h = grp(d, [0.22, 0.66, 0], [0, 0, -0.1]);
  sph(h, body, 0.13, [0, 0, 0], [1.05, 0.95, 1]); sph(h, body, 0.085, [0.13, -0.03, 0], [1.25, 0.75, 1]); sph(h, belly, 0.075, [0.12, -0.065, 0], [1.25, 0.5, 0.95]);
  for (const z of [-1, 1]) { sph(h, '#fff', 0.038, [0.065, 0.055, z * 0.085]); sph(h, '#14203a', 0.021, [0.092, 0.06, z * 0.098]); sph(h, '#1c3c78', 0.013, [0.225, 0, z * 0.035]); cone(h, horn, 0.032, 0.2, [-0.09, 0.14, z * 0.07], [z * 0.25, 0, 0.75]); cone(h, body, 0.03, 0.1, [-0.1, 0.03, z * 0.12], [z * 1.1, 0, 0.9]); }
  for (let i = 0; i < 6; i++) cone(d, horn, 0.03, 0.09, [-0.02 - i * 0.05 + (i < 2 ? 0.07 : 0), 0.56 - i * 0.065, 0], [0, 0, 0.7 + i * 0.1], 6);
  for (let i = 0; i < 6; i++) sph(d, body, 0.095 - i * 0.012, [-0.22 - i * 0.065, 0.14 - Math.min(i, 3) * 0.025 + Math.max(0, i - 3) * 0.05, i * 0.02]);
  add(d, new THREE.OctahedronGeometry(0.07), ice, [-0.6, 0.2, 0.11], [0, 0, 0.5]);
  const ws = 0.95 + L * 0.08; // alas
  for (const z of [-1, 1]) {
    const w = grp(d, [-0.06, 0.34, z * 0.13], [z * -0.55, z * 0.35, 0.15], ws);
    slab(w, M(L >= 5 ? '#c9b6ff' : '#bdeeff', { r: 0.35 }), z > 0 ? [[0, 0], [-0.05, 0.36], [-0.17, 0.27], [-0.26, 0.33], [-0.3, 0.19], [-0.4, 0.17], [-0.26, 0.02]] : [[0, 0], [-0.05, 0.36], [-0.17, 0.27], [-0.26, 0.33], [-0.3, 0.19], [-0.4, 0.17], [-0.26, 0.02]], 0.014, [0, 0, 0], [0, 0, 0], 0.008);
    cap(w, body, 0.022, 0.34, [-0.025, 0.18, 0], [0, 0, 0.14]); cap(w, body, 0.015, 0.38, [-0.13, 0.16, 0], [0, 0, 0.68]); cone(w, horn, 0.02, 0.07, [-0.05, 0.4, 0]);
  }
  if (L >= 3) tor(d, GOLD, 0.1, 0.022, [0.1, 0.43, 0], [PI / 2, 0.5, 0]);
  if (L === 5) sph(d, M('#8ff3ff', { e: '#2fd0ff', ei: 1.3 }), 0.045, [0.2, 0.4, 0]);
  return g;
}

// ---------------- CHOZA DE TROPAS · 5 niveles ----------------
export function hut(L) {
  const g = new THREE.Group(), stone = L >= 3, c1 = L === 5 ? '#6c62a5' : stone ? STONEL : WOODL, c2 = L === 5 ? '#544a8c' : stone ? STONE : WOOD;
  const roof = ['#d8a94a', '#c9843a', '#d24a3c', '#b9303f', '#3a55c8'][L - 1], roofD = ['#b9852f', '#a5652a', '#a83429', '#8e2030', '#2a3d9a'][L - 1];
  cyl(g, STONED, 0.43, 0.46, 0.08, [0, 0.04, 0]);
  if (!stone) for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; cyl(g, i % 2 ? c1 : c2, 0.075, 0.08, 0.34 + rnd(i) * 0.03, [Math.sin(a) * 0.32, 0.24, Math.cos(a) * 0.32]); }
  else { cyl(g, c1, 0.34, 0.37, 0.36, [0, 0.25, 0]); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; if (rnd(i) > 0.3) box(g, c2, 0.13, 0.08, 0.05, [Math.sin(a) * 0.355, 0.14 + (i % 3) * 0.1, Math.cos(a) * 0.355], [0, a, 0], 0.02); } }
  for (let i = 0; i < 3; i++) lathe(g, i % 2 ? roofD : roof, [[0.48 - i * 0.14, 0.39 + i * 0.13], [0.46 - i * 0.14, 0.45 + i * 0.13], [0.24 - i * 0.1, 0.62 + i * 0.13], [0, 0.66 + i * 0.13]], [0, 0, 0], stone ? 10 : 28);
  tor(g, L >= 4 ? GOLD : WOODD, 0.46, 0.022, [0, 0.41, 0], [PI / 2, 0, 0]);
  // Puerta hacia la cámara con escudo encima
  const d = grp(g, [0, 0, 0], [0, PI / 4, 0]);
  box(d, WOODD, 0.25, 0.32, 0.08, [0, 0.21, 0.34], [0, 0, 0], 0.08); box(d, '#2a1a14', 0.17, 0.26, 0.09, [0, 0.19, 0.35], [0, 0, 0], 0.07);
  for (const s of [-1, 1]) { const w = grp(d, [0.01 * s, 0.5, 0.47], [-0.35, 0, s * 0.75]); box(w, L >= 3 ? STONEL : STONE, 0.045, 0.34, 0.02, [0, 0.03, 0]); box(w, L >= 4 ? GOLD : WOODD, 0.13, 0.03, 0.03, [0, -0.12, 0]); }
  const sh = grp(d, [0, 0.5, 0.49], [-0.35, 0, 0]); cyl(sh, L >= 4 ? GOLD : WOOD, 0.1, 0.1, 0.04, [0, 0, 0], [PI / 2, 0, 0]); cyl(sh, roof === '#d8a94a' ? '#3f7fd6' : '#f4f6fa', 0.075, 0.075, 0.05, [0, 0, 0], [PI / 2, 0, 0]); sph(sh, GOLD, 0.03, [0, 0, 0.03]);
  cyl(g, WOODD, 0.014, 0.016, 0.34, [0, 0.98, 0]); slab(g, '#3f7fd6', [[0, 0], [0.26, -0.07], [0, -0.15]], 0.015, [0.01, 1.14, 0], [0, PI / 4, 0]); if (L >= 3) sph(g, GOLD, 0.03, [0, 1.16, 0]);
  if (L >= 2) { cyl(g, WOOD, 0.07, 0.06, 0.15, [0.4, 0.08, -0.05]); tor(g, IRON, 0.07, 0.01, [0.4, 0.1, -0.05], [PI / 2, 0, 0]); }
  if (L === 5) for (const s of [-1, 1]) sph(d, M('#c58bff', { e: '#8a45ff', ei: 1 }), 0.05, [s * 0.2, 0.3, 0.33]);
  return g;
}

// ---------------- EJÉRCITO ----------------
// pose: { w: fase del paso 0..1, a: golpe 0..1 (o null) }
function legs(g, c, shoe, w, y, sep, len, r) { for (const s of [-1, 1]) { const a = Math.sin(w * PI * 2) * 0.62 * s, l = grp(g, [s * sep, y, 0], [a, 0, 0]); cap(l, c, r, len * 0.6, [0, -len / 2, 0]); sph(l, shoe, r * 1.35, [0, -len, r * 0.5], [1, 0.75, 1.45]); } }
const TR = (t) => [M('#b06a35', { m: 0.3, r: 0.4 }), M('#c9d2df', { m: 0.35, r: 0.32 }), GOLD][t]; // adorno por rango
const swing = (a) => a === null ? null : (a < 0.45 ? -2.6 * (a / 0.45) : -2.6 + 3.3 * ((a - 0.45) / 0.55));

export function raider(t, { w, a }) { // Saqueador: colmillos, casco con cuernos y garrote
  const g = new THREE.Group(), sk = ['#c9694c', '#b64a5a', '#8b3f8f'][t], cl = ['#6a4630', '#4a4658', '#3a2b57'][t], b = grp(g, [0, Math.abs(Math.sin(w * PI * 2)) * 0.03, 0]);
  legs(b, cl, WOODD, w, 0.17, 0.075, 0.14, 0.045);
  sph(b, sk, 0.145, [0, 0.27, 0], [1, 0.95, 0.85]); lathe(b, cl, [[0, 0.13], [0.13, 0.14], [0.145, 0.22], [0.14, 0.25]]); tor(b, TR(t), 0.14, 0.018, [0, 0.235, 0], [PI / 2, 0, 0]);
  sph(b, sk, 0.15, [0, 0.47, 0.01], [1.05, 0.92, 0.95]); sph(b, sk, 0.05, [0, 0.45, 0.15]);
  for (const s of [-1, 1]) { sph(b, '#fff', 0.033, [s * 0.06, 0.49, 0.125]); sph(b, '#221a26', 0.017, [s * 0.056, 0.49, 0.152]); cone(b, '#fff4d8', 0.019, 0.07, [s * 0.055, 0.41, 0.14], [-0.2, 0, s * -0.2]); sph(b, sk, 0.04, [s * 0.16, 0.47, 0], [0.5, 1, 1]); cone(b, '#f2e6c8', 0.035, 0.16, [s * 0.18, 0.61, 0], [0, 0, s * -0.75]); }
  lathe(b, TR(t), [[0.162, 0.515], [0.155, 0.56], [0.1, 0.64], [0, 0.665]]); tor(b, IROND, 0.16, 0.016, [0, 0.52, 0], [PI / 2, 0, 0]);
  const r = grp(b, [-0.16, 0.33, 0], [swing(a) ?? Math.sin(w * PI * 2) * 0.5 - 0.3, 0, 0.15]); cap(r, sk, 0.04, 0.1, [0, -0.07, 0]); cyl(r, WOOD, 0.045, 0.022, 0.3, [0, -0.15, 0.12], [PI / 2 - 0.1, 0, 0]); for (let i = 0; i < 4; i++) cone(r, TR(t), 0.018, 0.05, [Math.cos(i * PI / 2) * 0.045, -0.145 + Math.sin(i * PI / 2) * 0.045, 0.23], [0, 0, i * PI / 2 - PI / 2]);
  const l = grp(b, [0.16, 0.33, 0], [-Math.sin(w * PI * 2) * 0.5, 0, -0.2]); cap(l, sk, 0.04, 0.1, [0, -0.07, 0]); if (t) { cyl(l, WOODD, 0.1, 0.1, 0.03, [0.04, -0.1, 0.05], [PI / 2, 0, 0.5]); sph(l, TR(t), 0.035, [0.05, -0.1, 0.07]); }
  return g;
}
export function thief(t, { w, a }) { // Ladrón: capucha, antifaz y costal
  const g = new THREE.Group(), cl = ['#3e7a72', '#2f5a8a', '#5a2f7f'][t], cd = ['#2c5750', '#213f63', '#40205c'][t], b = grp(g, [0, Math.abs(Math.sin(w * PI * 2)) * 0.05, 0], [0.24, 0, 0]);
  legs(b, '#3a3343', '#241f2b', w, 0.16, 0.055, 0.14, 0.035);
  lathe(b, cl, [[0, 0.14], [0.115, 0.14], [0.1, 0.24], [0.06, 0.35], [0, 0.37]]); tor(b, TR(t), 0.105, 0.015, [0, 0.2, 0], [PI / 2, 0, 0]);
  sph(b, '#e9b184', 0.105, [0, 0.43, 0.03]); sph(b, cl, 0.128, [0, 0.445, -0.01]); cone(b, cl, 0.08, 0.17, [0, 0.5, -0.12], [-1.0, 0, 0]); tor(b, cd, 0.1, 0.02, [0, 0.43, 0.075], [0.1, 0, 0]);
  box(b, '#1d1a24', 0.17, 0.05, 0.03, [0, 0.45, 0.122], [0, 0, 0], 0.014); for (const s of [-1, 1]) sph(b, '#fff', 0.02, [s * 0.038, 0.45, 0.137]);
  sph(b, '#d9b478', 0.115, [0.03, 0.35, -0.16], [1, 1.1, 0.9]); cyl(b, '#8d6a38', 0.03, 0.04, 0.05, [0.03, 0.48, -0.15]); for (const [x, y] of [[0, 0.5], [0.05, 0.5], [0.03, 0.52]]) cyl(b, GOLD, 0.025, 0.025, 0.012, [x, y, -0.13], [1, 0.3, 0]);
  const r = grp(b, [-0.11, 0.31, 0], [swing(a) ?? Math.sin(w * PI * 2) * 1.1, 0, 0.15]); cap(r, cl, 0.03, 0.09, [0, -0.06, 0]); sph(r, '#e9b184', 0.032, [0, -0.13, 0]); slab(r, M('#e6ecf5', { m: 0.3, r: 0.25 }), [[-0.02, 0], [0.02, 0], [0.012, 0.13], [0, 0.16]], 0.008, [0, -0.13, 0.02], [PI / 2, 0, 0], 0.004);
  const l = grp(b, [0.11, 0.33, 0], [-2.2, 0, -0.35]); cap(l, cl, 0.03, 0.09, [0, -0.06, 0]);
  return g;
}
export function golem(t, { w, a }) { // Gólem: bloques de roca con musgo o cristales
  const g = new THREE.Group(), c = [['#8f8a80', '#716c64', '#aaa498'], ['#8790a6', '#646c84', '#a7b0c4'], ['#5a4f63', '#3f3648', '#786a84']][t], glow = [M('#ffd23f', { e: '#ffb000', ei: 1 }), M('#58d9ff', { e: '#18a6ff', ei: 1.1 }), M('#ff6a2b', { e: '#ff3c00', ei: 1.3 })][t];
  const F = (i) => M(c[i], { flat: true, r: 0.85 }), sw = Math.sin(w * PI * 2), b = grp(g, [0, Math.abs(sw) * 0.025, 0], [0.05, 0, sw * 0.05]);
  for (const s of [-1, 1]) { const l = grp(b, [s * 0.17, 0.3, 0], [sw * s * 0.4, 0, 0]); ico(l, F(1), 0.13, [0, -0.1, 0], [0.95, 1.1, 1], [1, s, 0]); box(l, F(0), 0.24, 0.14, 0.29, [0, -0.23, 0.03], [0, 0, 0], 0.04); }
  ico(b, F(1), 0.2, [0, 0.38, 0], [1.15, 0.85, 1], [0.3, 0.5, 0]); ico(b, F(0), 0.32, [0, 0.66, 0], [1.2, 0.95, 0.92], [0.2, 0.9, 0.1], 1);
  ico(b, glow, 0.075, [0, 0.64, 0.27], [1, 1.2, 0.5]); for (const s of [-1, 1]) box(b, glow, 0.13, 0.018, 0.02, [s * 0.13, 0.66 + s * 0.02, 0.265], [0, s * 0.35, s * 0.5], 0.006);
  ico(b, F(2), 0.15, [0, 0.95, 0.1], [1.15, 0.9, 1], [0.4, 0.2, 0]); box(b, F(1), 0.3, 0.07, 0.12, [0, 1.0, 0.19], [0.25, 0, 0], 0.02); for (const s of [-1, 1]) sph(b, glow, 0.027, [s * 0.065, 0.94, 0.235]);
  for (const s of [-1, 1]) {
    ico(b, F(2), 0.17, [s * 0.36, 0.84, 0], [1.1, 0.95, 1.05], [0, s, 0.3]);
    const r = grp(b, [s * 0.41, 0.76, 0], [a === null ? -sw * s * 0.45 : swing(a) * 0.85, 0, s * 0.1]); ico(r, F(1), 0.11, [0, -0.14, 0], [0.95, 1.3, 0.95], [1, 0, 0]); ico(r, F(0), 0.165, [0, -0.38, 0.03], [1, 1.15, 1.1], [0.3, s, 0]);
  }
  if (t === 0) for (const [x, y, z] of [[-.36, .97, .02], [.3, .95, -.08], [0, 1.07, .02], [.1, .9, -.2]]) sph(b, '#6fae45', 0.085, [x, y, z], [1.3, 0.45, 1.1]);
  else for (const [x, y, z, r] of [[-.34, 1.0, 0, .4], [-.22, 1.0, -.14, .2], [.34, 1.02, -.02, -.4], [0, .95, -.25, 0]]) add(b, new THREE.ConeGeometry(0.06, 0.25, 5), t === 1 ? M('#8fdcff', { flat: true, r: 0.2, e: '#1f7fd0', ei: 0.3 }) : M('#ff8a3a', { flat: true, r: 0.3, e: '#ff4a00', ei: 0.7 }), [x, y, z], [-0.3, 0, r]);
  return g;
}
export function ghost(t, { w, a }) { // Fantasma
  const g = new THREE.Group(), c = ['#d9f3ff', '#cfc4ff', '#b4ffd9'][t], e = ['#4aa9e8', '#7a55e0', '#1fc48a'][t], m = M(c, { a: 0.9, e, ei: 0.3, r: 0.35 }), b = grp(g, [0, 0.16 + Math.sin(w * PI * 2) * 0.035, 0], [0.12, 0, Math.sin(w * PI * 2) * 0.05]);
  const geo = new THREE.LatheGeometry([[0.01, 0.52], [0.1, 0.5], [0.155, 0.42], [0.165, 0.32], [0.17, 0.2], [0.2, 0.08], [0.215, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 40), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0.15) { const an = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - y / 0.15; p.setY(i, y + Math.sin(an * 6 + w * PI * 2) * 0.045 * k); p.setX(i, p.getX(i) * (1 + Math.sin(an * 6) * 0.08 * k)); p.setZ(i, p.getZ(i) * (1 + Math.sin(an * 6) * 0.08 * k) - k * 0.05); } }
  geo.computeVertexNormals(); add(b, geo, M(c, { a: 0.9, e, ei: 0.3, r: 0.35, ds: 1 }));
  for (const s of [-1, 1]) { sph(b, '#141026', 0.038, [s * 0.06, 0.38, 0.14], [0.9, 1.35, 0.5]); sph(b, M('#fff', { e: '#fff' }), 0.011, [s * 0.055, 0.4, 0.162]); cap(b, m, 0.036, 0.1, [s * 0.18, 0.3, 0.08], [-1.15 + (a !== null ? swing(a) * 0.35 : 0), 0, s * 0.45]); }
  sph(b, '#141026', 0.03, [0, 0.29, 0.155], [1, 1.3, 0.4]);
  if (t) { for (let i = 0; i < 5; i++) { const an = -1 + i * 0.5; cone(b, TR(t), 0.022, 0.08, [Math.sin(an) * 0.1, 0.545, Math.cos(an) * 0.1]); } tor(b, TR(t), 0.1, 0.015, [0, 0.505, 0], [PI / 2, 0, 0]); }
  return g;
}
export function cyclops(t, { w, a }) { // Cíclope
  const g = new THREE.Group(), sk = ['#e39a58', '#6f9fd0', '#b0508f'][t], sd = ['#c47a3d', '#507fb0', '#8d3a72'][t], sw = Math.sin(w * PI * 2), b = grp(g, [0, Math.abs(sw) * 0.03, 0], [a === null ? 0.04 : 0.05 + Math.max(0, a - 0.45) * 0.7, 0, sw * 0.045]);
  for (const s of [-1, 1]) { const l = grp(b, [s * 0.17, 0.42, 0], [sw * s * 0.42, 0, 0]); cap(l, sk, 0.105, 0.14, [0, -0.15, 0]); sph(l, sd, 0.13, [0, -0.34, 0.06], [1, 0.6, 1.4]); tor(l, TR(t), 0.11, 0.028, [0, -0.24, 0], [PI / 2, 0, 0]); for (const q of [-.06, 0, .06]) sph(l, '#fff0d8', 0.028, [q, -0.36, 0.215]); }
  lathe(b, '#7a4a2a', [[0, 0.3], [0.27, 0.28], [0.3, 0.44], [0.29, 0.52]]); for (let i = 0; i < 9; i++) { const an = i / 9 * PI * 2; cone(b, '#8f5a34', 0.07, 0.15, [Math.sin(an) * 0.25, 0.27, Math.cos(an) * 0.25], [PI, 0, 0], 8); }
  sph(b, sk, 0.33, [0, 0.72, 0], [1.05, 1, 0.9]); sph(b, sd, 0.15, [0, 0.62, 0.2], [1.3, 1, 0.6]); tor(b, TR(t), 0.295, 0.04, [0, 0.5, 0], [PI / 2, 0, 0]); sph(b, TR(t), 0.075, [0, 0.5, 0.29]);
  const h = grp(b, [0, 1.13, 0.06]); sph(h, sk, 0.235, [0, 0, 0], [1.05, 0.95, 0.95]); sph(h, sd, 0.17, [0, -0.11, 0.09], [1.15, 0.65, 0.9]);
  sph(h, '#fff', 0.1, [0, 0.05, 0.17]); sph(h, M(['#3aa4e8', '#ffcf3f', '#ff5a3a'][t]), 0.056, [0, 0.045, 0.235]); sph(h, '#120c18', 0.03, [0, 0.045, 0.28]); sph(h, M('#fff', { e: '#fff' }), 0.012, [0.025, 0.07, 0.3]); box(h, '#4d2f22', 0.23, 0.045, 0.06, [0, 0.145, 0.19], [0.3, 0, 0], 0.02);
  sph(h, sd, 0.045, [0, -0.04, 0.24]); box(h, '#3a1a20', 0.17, 0.035, 0.05, [0, -0.13, 0.215], [0, 0, 0], 0.015); for (const s of [-1, 1]) { cone(h, '#fff4d8', 0.028, 0.09, [s * 0.065, -0.09, 0.235]); sph(h, sk, 0.06, [s * 0.24, 0, 0], [0.5, 1.1, 0.9]); }
  cone(h, '#f4e5c2', 0.065, 0.2, [0, 0.27, 0.05], [0.25, 0, 0]);
  for (const s of [-1, 1]) { sph(b, sk, 0.15, [s * 0.34, 0.9, 0]); const r = grp(b, [s * 0.37, 0.87, 0], [a === null ? -sw * s * 0.4 : swing(a) * 1.05, 0, s * 0.12]); cap(r, sk, 0.085, 0.18, [0, -0.17, 0]); cap(r, sk, 0.1, 0.1, [0, -0.38, 0.05], [-0.25, 0, 0]); tor(r, TR(t), 0.1, 0.028, [0, -0.38, 0.05], [PI / 2 - 0.25, 0, 0]); sph(r, sd, 0.115, [0, -0.52, 0.08]); }
  return g;
}
export function queen(t, { w, a }) { // Reina espectral
  const g = new THREE.Group(), c = ['#b59cff', '#8fe6ff', '#ff9ac4'][t], e = ['#6a3ae0', '#1f9ae0', '#d02a78'][t], f = Math.sin(w * PI * 2), b = grp(g, [0, 0.14 + f * 0.035, 0], [0.06, 0, f * 0.03]), m = M(c, { a: 0.94, e, ei: 0.35, r: 0.35, ds: 1 }), pale = M('#eafcff', { e: '#8fb8ff', ei: 0.25 });
  const geo = new THREE.LatheGeometry([[0.07, 0.68], [0.11, 0.6], [0.09, 0.5], [0.16, 0.36], [0.24, 0.18], [0.3, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 48), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0.25) { const an = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - y / 0.25; p.setY(i, y + Math.sin(an * 7 + w * PI * 2) * 0.06 * k); p.setX(i, p.getX(i) * (1 + Math.sin(an * 7) * 0.1 * k)); p.setZ(i, p.getZ(i) * (1 + Math.sin(an * 7) * 0.1 * k) - k * 0.08); } } geo.computeVertexNormals(); add(b, geo, m);
  tor(b, GOLD, 0.1, 0.018, [0, 0.5, 0], [PI / 2, 0, 0]); tor(b, GOLD, 0.095, 0.018, [0, 0.66, 0], [PI / 2, 0, 0]);
  sph(b, pale, 0.14, [0, 0.82, 0.02]); sph(b, m, 0.16, [0, 0.845, -0.04], [1, 1, 0.95]); for (const s of [-1, 1]) { cap(b, m, 0.055, 0.34, [s * 0.13, 0.65, -0.1], [0.15, 0, s * 0.14]); sph(b, M('#1b0f38'), 0.03, [s * 0.05, 0.82, 0.145], [1, 1.25, 0.5]); sph(b, M('#ff5adf', { e: '#ff2ad0', ei: 1.3 }), 0.013, [s * 0.05, 0.82, 0.163]); }
  box(b, '#7a2a6a', 0.05, 0.014, 0.02, [0, 0.755, 0.15], [0, 0, 0], 0.005);
  tor(b, GOLD, 0.135, 0.022, [0, 0.935, 0], [PI / 2 - 0.1, 0, 0]); for (let i = 0; i < 9; i++) { const an = i / 9 * PI * 2, hh = i % 2 ? 0.11 : 0.19; cone(b, GOLD, 0.03, hh, [Math.sin(an) * 0.135, 0.94 + hh / 2, Math.cos(an) * 0.135], [Math.cos(an) * 0.2, 0, -Math.sin(an) * 0.2], 8); } sph(b, M(c, { e, ei: 1.2 }), 0.035, [0, 0.96, 0.15]);
  const r = grp(b, [-0.11, 0.62, 0.02], [a === null ? -0.9 : -0.9 + swing(a) * 0.5, 0, 0.3]); cap(r, pale, 0.032, 0.2, [0, -0.13, 0]); cyl(r, GOLDD, 0.018, 0.018, 0.75, [0, -0.25, 0.05], [0.9, 0, 0]); add(r, new THREE.OctahedronGeometry(0.09), M(c, { e, ei: 1.3, r: 0.2 }), [0, 0.0, 0.37]);
  const l = grp(b, [0.11, 0.62, 0.02], [-0.35 + f * 0.1, 0, -0.5]); cap(l, pale, 0.032, 0.2, [0, -0.13, 0]);
  return g;
}
export function soldier(L, { w, a }) { // Tropa de la choza
  const g = new THREE.Group(), cl = ['#3f7fd6', '#3f7fd6', '#2f62c8', '#2b4fb8', '#4a3ac0'][L - 1], ar = [WOOD, M('#b9c2d0', { m: 0.3, r: 0.35 }), M('#b9c2d0', { m: 0.3, r: 0.35 }), M('#dfe6ef', { m: 0.35, r: 0.28 }), GOLD][L - 1], b = grp(g, [0, Math.abs(Math.sin(w * PI * 2)) * 0.025, 0]);
  legs(b, '#4a4f63', WOODD, w, 0.14, 0.055, 0.11, 0.036);
  lathe(b, cl, [[0, 0.11], [0.115, 0.11], [0.11, 0.2], [0.075, 0.31], [0, 0.33]]); if (L >= 2) lathe(b, ar, [[0.095, 0.18], [0.115, 0.22], [0.1, 0.29], [0.06, 0.33]]); tor(b, L >= 4 ? GOLD : WOODD, 0.112, 0.015, [0, 0.17, 0], [PI / 2, 0, 0]);
  sph(b, SKIN, 0.115, [0, 0.41, 0.01]); for (const s of [-1, 1]) sph(b, '#22202e', 0.016, [s * 0.042, 0.415, 0.118]); sph(b, '#d8935f', 0.018, [0, 0.39, 0.125]);
  if (L === 1) { sph(b, '#7a4526', 0.122, [0, 0.435, -0.015], [1, 0.95, 1]); tor(b, '#d84a3c', 0.115, 0.014, [0, 0.45, 0], [PI / 2 - 0.1, 0, 0]); }
  else { lathe(b, ar, [[0.13, 0.42], [0.125, 0.49], [0.07, 0.55], [0, 0.565]]); box(b, ar, 0.025, 0.1, 0.02, [0, 0.42, 0.128], [0, 0, 0], 0.008); if (L >= 3) cap(b, L >= 5 ? '#ff5a4a' : '#d84a3c', 0.026, 0.13, [0, 0.58, -0.03], [1.1, 0, 0]); }
  const r = grp(b, [-0.12, 0.28, 0], [swing(a) ?? -0.5 + Math.sin(w * PI * 2) * 0.4, 0, 0.12]); cap(r, cl, 0.032, 0.07, [0, -0.05, 0]); sph(r, SKIN, 0.034, [0, -0.11, 0]); const s = grp(r, [0, -0.11, 0.02], [PI / 2, 0, 0]); box(s, M('#eef3fa', { m: 0.3, r: 0.22 }), 0.036, 0.26 + L * 0.012, 0.014, [0, 0.17, 0], [0, 0, 0], 0.006); box(s, L >= 3 ? GOLD : WOODD, 0.1, 0.022, 0.025, [0, 0.035, 0], [0, 0, 0], 0.008);
  const l = grp(b, [0.13, 0.27, 0.03], [-0.5, 0, -0.1]); cyl(l, L >= 4 ? GOLD : WOODD, 0.1, 0.1, 0.03, [0.01, -0.04, 0.05], [PI / 2, 0, 0.0]); cyl(l, L === 1 ? WOOD : cl, 0.08, 0.08, 0.04, [0.01, -0.04, 0.05], [PI / 2, 0, 0]); sph(l, ar, 0.03, [0.01, -0.04, 0.075]);
  return g;
}

// ---------------- ESCENARIO ----------------
export const props = {
  castle() {
    const g = new THREE.Group(), s1 = '#d8dbe4', s2 = '#aab1c2', rf = '#2f6fd0', rd = '#2453a5';
    box(g, '#8b92a6', 2.0, 0.14, 2.0, [0, 0.07, 0], [0, 0, 0], 0.06); box(g, s1, 1.35, 0.95, 1.35, [0, 0.55, 0], [0, 0, 0], 0.05);
    for (let i = 0; i < 26; i++) { const f = i % 2, x = -0.55 + rnd(i) * 1.1, y = 0.2 + rnd(i + 40) * 0.7; box(g, s2, 0.2, 0.1, 0.04, f ? [x, y, 0.675] : [0.675, y, x], [0, f ? 0 : PI / 2, 0], 0.02); }
    for (let i = 0; i < 6; i++) for (const f of [0, 1]) { const q = -0.6 + i * 0.24; box(g, s1, 0.15, 0.16, 0.12, f ? [q, 1.08, 0.62] : [0.62, 1.08, q], [0, f ? 0 : PI / 2, 0], 0.02); }
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { cyl(g, s1, 0.25, 0.29, 1.3, [x * 0.72, 0.68, z * 0.72]); tor(g, GOLD, 0.265, 0.03, [x * 0.72, 1.28, z * 0.72], [PI / 2, 0, 0]); cone(g, rf, 0.36, 0.56, [x * 0.72, 1.6, z * 0.72], [0, 0, 0], 20); cone(g, rd, 0.2, 0.3, [x * 0.72, 1.76, z * 0.72], [0, 0, 0], 20); sph(g, GOLD, 0.05, [x * 0.72, 1.91, z * 0.72]); for (const f of [0, 1]) box(g, '#2b3550', 0.09, 0.2, 0.05, f ? [x * 0.72, 0.85, z * 0.72 + 0.26] : [x * 0.72 + 0.26, 0.85, z * 0.72], [0, f ? 0 : PI / 2, 0], 0.03); }
    box(g, s1, 0.8, 0.6, 0.8, [0, 1.3, 0], [0, 0, 0], 0.05); tor(g, GOLD, 0.5, 0.035, [0, 1.58, 0], [PI / 2, 0, PI / 4], PI * 2); add(g, new THREE.ConeGeometry(0.66, 0.62, 4), rf, [0, 1.92, 0], [0, PI / 4, 0]); cyl(g, GOLDD, 0.018, 0.018, 0.45, [0, 2.4, 0]); slab(g, '#ffcf3f', [[0, 0], [0.38, -0.09], [0, -0.2]], 0.02, [0, 2.6, 0], [0, PI / 4, 0]);
    for (const f of [0, 1]) { const d = grp(g, [0, 0, 0], [0, f ? 0 : PI / 2, 0]); box(d, GOLDD, 0.5, 0.64, 0.06, [0, 0.42, 0.68], [0, 0, 0], 0.12); box(d, WOODD, 0.4, 0.55, 0.08, [0, 0.39, 0.69], [0, 0, 0], 0.1); for (const x of [-.1, 0, .1]) box(d, WOOD, 0.08, 0.5, 0.09, [x, 0.37, 0.695], [0, 0, 0], 0.02); slab(d, '#2f6fd0', [[-0.12, 0], [0.12, 0], [0.12, -0.3], [0, -0.4], [-0.12, -0.3]], 0.02, [0, 1.5, 0.42]); sph(d, GOLD, 0.05, [0, 1.36, 0.44]); }
    return g;
  },
  gate() { // portal enemigo
    const g = new THREE.Group(), c = '#4a4058', d = '#352d42'; cyl(g, d, 0.62, 0.68, 0.1, [0, 0.05, 0], [0, 0, 0], 10);
    const r = grp(g, [0, 0, 0], [0, PI / 4, 0]); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(r, i % 2 ? c : d, 0.24 - i * 0.01, 0.24, 0.26, [s * (0.46 - i * 0.025), 0.2 + i * 0.22, 0], [0, 0.1 * (i % 2), s * 0.05], 0.05);
    for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; box(r, i % 2 ? c : d, 0.24, 0.2, 0.28, [Math.sin(a) * 0.44, 0.92 + Math.cos(a) * 0.22, 0], [0, 0, -a * 0.8], 0.05); }
    const v = M('#a64bff', { e: '#8a1fff', ei: 0.95, r: 0.4 }); add(r, new THREE.CircleGeometry(0.38, 40), v, [0, 0.58, 0.02], [0, 0, 0], [0.95, 1.3, 1]); for (const [R, t] of [[0.27, 0.028], [0.15, 0.028]]) tor(r, M('#f0c8ff', { e: '#d98aff', ei: 1 }), R, t, [0, 0.58, 0.05], [0, 0, R * 9], PI * 1.5);
    sph(r, '#efe6d2', 0.15, [0, 1.28, 0.1], [1, 0.95, 0.9]); box(r, '#efe6d2', 0.15, 0.08, 0.13, [0, 1.15, 0.14], [0, 0, 0], 0.03); for (const s of [-1, 1]) { sph(r, '#1d1526', 0.04, [s * 0.06, 1.27, 0.22]); cone(r, '#efe6d2', 0.05, 0.28, [s * 0.2, 1.42, 0.06], [0, 0, s * -0.7]); cone(r, c, 0.07, 0.3, [s * 0.6, 0.25, 0.12], [0, 0, s * -0.3], 6); }
    return g;
  },
  oak() { const g = new THREE.Group(); cyl(g, WOODD, 0.07, 0.11, 0.42, [0, 0.2, 0]); [[0, .72, 0, .34], [-.2, .58, .12, .23], [.22, .6, .08, .22], [.05, .56, -.2, .22], [0, .94, 0, .22]].forEach(([x, y, z, r], i) => sph(g, ['#5fae3c', '#4f9a35', '#55a338', '#478c30', '#76c34c'][i], r, [x, y, z], [1, 0.9, 1])); return g; },
  pine() { const g = new THREE.Group(); cyl(g, WOODD, 0.06, 0.09, 0.3, [0, 0.13, 0]); [[.38, .48, .4], [.3, .42, .68], [.2, .36, .94]].forEach(([r, h, y], i) => cone(g, ['#2f7d4a', '#388c53', '#45a060'][i], r, h, [0, y, 0], [0, i, 0], 9)); return g; },
  snowpine() { const g = new THREE.Group(); cyl(g, WOODD, 0.06, 0.09, 0.3, [0, 0.13, 0]); [[.38, .48, .4], [.3, .42, .68], [.2, .36, .94]].forEach(([r, h, y], i) => { cone(g, '#3a7f78', r, h, [0, y, 0], [0, i, 0], 9); cone(g, '#f5fbff', r * 0.72, h * 0.7, [0, y + h * 0.17, 0], [0, i, 0], 9); }); return g; },
  cactus() { const g = new THREE.Group(), c = '#5b9e4a'; cap(g, c, 0.11, 0.5, [0, 0.36, 0]); cap(g, c, 0.07, 0.1, [0.19, 0.4, 0], [0, 0, PI / 2]); cap(g, c, 0.07, 0.16, [0.25, 0.52, 0]); cap(g, c, 0.065, 0.08, [-0.17, 0.3, 0], [0, 0, PI / 2]); cap(g, c, 0.065, 0.12, [-0.22, 0.4, 0]); sph(g, '#ff6f9a', 0.06, [0, 0.76, 0]); return g; },
  dead() { const g = new THREE.Group(), c = '#4b3a3a'; cyl(g, c, 0.05, 0.1, 0.6, [0, 0.3, 0], [0, 0, 0.08]); cyl(g, c, 0.025, 0.05, 0.4, [0.13, 0.66, 0], [0, 0, -0.7]); cyl(g, c, 0.025, 0.05, 0.36, [-0.13, 0.68, 0.03], [0.2, 0, 0.65]); cyl(g, c, 0.015, 0.03, 0.22, [0.2, 0.68, 0.08], [0.6, 0, -0.1]); return g; },
  rock() { const g = new THREE.Group(); ico(g, M('#9aa1b0', { flat: true }), 0.27, [0, 0.15, 0], [1.2, 0.85, 1], [0.4, 0.3, 0]); ico(g, M('#848b9c', { flat: true }), 0.16, [0.27, 0.09, 0.14], [1, 0.8, 1], [1, 0, 0]); ico(g, M('#b3b9c6', { flat: true }), 0.1, [-0.22, 0.06, 0.22], 1); return g; },
  mesa() { const g = new THREE.Group(); ico(g, M('#d98f54', { flat: true }), 0.28, [0, 0.16, 0], [1.2, 1, 1], [0.4, 0.3, 0]); ico(g, M('#c2743f', { flat: true }), 0.17, [0.26, 0.1, 0.12], [1, 0.9, 1], [1, 0, 0]); return g; },
  lava() { const g = new THREE.Group(); ico(g, M('#4a3f4a', { flat: true }), 0.28, [0, 0.16, 0], [1.2, 1, 1], [0.4, 0.3, 0]); ico(g, M('#5b4d58', { flat: true }), 0.16, [0.25, 0.1, 0.14], 1, [1, 0, 0]); for (const [x, y, z, r] of [[.05, .2, .27, .5], [.2, .17, .22, -.4]]) box(g, M('#ff8a2b', { e: '#ff4a00', ei: 1.3 }), 0.18, 0.025, 0.03, [x, y, z], [0, 0.2, r], 0.008); return g; },
  ice() { const g = new THREE.Group(), m = M('#a8ecff', { flat: true, r: 0.15, e: '#1c7fc4', ei: 0.25 }); [[0, 0, .5, .13, 0], [.16, .08, .34, .09, -.35], [-.15, .05, .3, .09, .35], [.02, .2, .22, .08, 0]].forEach(([x, z, h, r, a]) => add(g, new THREE.ConeGeometry(r, h, 6), m, [x, h / 2, z], [0, 0, a])); return g; },
  bush() { const g = new THREE.Group(); [[0, .12, 0, .18], [-.17, .09, .06, .13], [.17, .1, .04, .14]].forEach(([x, y, z, r], i) => sph(g, ['#6bb944', '#559f38', '#5dab3d'][i], r, [x, y, z])); [[.05, .25, .12], [-.12, .18, .14], [.17, .18, .14]].forEach((p) => sph(g, '#ff5f7f', 0.032, p)); return g; },
  logs() { const g = new THREE.Group(); [[-.1, .09, 0], [.1, .09, 0], [0, .25, 0]].forEach((p) => { cyl(g, WOOD, 0.09, 0.09, 0.5, p, [PI / 2, 0, 0]); cyl(g, WOODL, 0.07, 0.07, 0.51, p, [PI / 2, 0, 0]); }); return g; },
  bones() { const g = new THREE.Group(), c = '#f1e8d4'; sph(g, c, 0.12, [0, 0.11, 0], [1, 0.9, 1.1]); for (const s of [-1, 1]) { sph(g, '#2b2230', 0.034, [s * 0.05, 0.12, 0.11]); cap(g, c, 0.022, 0.24, [0.22, 0.03, 0.08], [PI / 2, 0, 0.8 * s]); } return g; }
};

// ---------------- MAPA DEL MUNDO ----------------
export const NODES = [[-6.6, 3.5], [-4.6, 1.3], [-6.4, -1.6], [-3.2, -2.9], [-0.9, -0.7], [1.0, -3.6], [3.4, -1.9], [5.9, -4.2], [5.6, -0.4], [3.4, 2.6]];
export function world() {
  const g = new THREE.Group();
  const land = (c, cx, cz, rx, rz, h, seed, y = 0) => { const sh = new THREE.Shape(), n = 56; for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, k = 1 + 0.09 * Math.sin(a * 3 + seed) + 0.06 * Math.sin(a * 5 + seed * 2.3) + 0.03 * Math.sin(a * 9 + seed); const x = Math.cos(a) * rx * k, z = Math.sin(a) * rz * k; i ? sh.lineTo(x, -z) : sh.moveTo(x, -z); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.1, bevelSegments: 4, curveSegments: 4 }); geo.rotateX(-PI / 2); return add(g, geo, c, [cx, y, cz]); };
  const sea = add(g, new THREE.PlaneGeometry(60, 60), M('#2f9fdc', { r: 0.35 }), [0, -0.12, 0], [-PI / 2, 0, 0]); sea.castShadow = false;
  land('#6fc9ee', 0, -0.4, 9.6, 6.9, 0.02, 1, -0.12); land('#f3dda0', 0, -0.4, 8.9, 6.2, 0.16, 1, -0.1);
  land('#8fcf55', -4.9, 1.0, 3.7, 4.0, 0.3, 2); land('#f0c46c', -1.6, -2.2, 3.1, 2.9, 0.28, 4); land('#f0f8ff', 3.9, -3.6, 4.1, 2.7, 0.34, 5.5); land('#6a5a66', 4.4, 1.5, 3.3, 2.9, 0.3, 3.1); land('#8fcf55', -0.6, 2.8, 2.6, 1.7, 0.24, 7);
  // Montañas y volcán
  const mount = (x, z, r, h, c, snow) => { add(g, new THREE.ConeGeometry(r, h, 8), M(c, { flat: true }), [x, 0.35 + h / 2, z], [0, x, 0]); if (snow) add(g, new THREE.ConeGeometry(r * 0.48, h * 0.48, 8), M('#ffffff', { flat: true }), [x, 0.37 + h * 0.77, z], [0, x, 0]); };
  [[2.3, -5.4, 0.8, 1.7], [3.5, -5.7, 1.0, 2.3], [4.8, -5.9, 0.85, 1.8], [7.2, -3.2, 0.8, 1.6], [7.4, -4.6, 0.7, 1.4]].forEach(([x, z, r, h]) => mount(x, z, r, h, '#8aa0c4', true));
  [[-3.4, -4.3, 0.7, 1.0], [-2.3, -4.6, 0.8, 1.3], [-0.9, -4.2, 0.55, 0.8]].forEach(([x, z, r, h]) => mount(x, z, r, h, '#d98a4c', false));
  const v = [6.6, 1.9]; add(g, new THREE.CylinderGeometry(0.42, 1.45, 1.9, 10), M('#4a3d48', { flat: true }), [v[0], 1.25, v[1]]); cyl(g, M('#ff8a2b', { e: '#ff4a00', ei: 1.4 }), 0.34, 0.34, 0.06, [v[0], 2.19, v[1]]);
  for (const a of [0.4, 1.5, 2.3]) { const s = grp(g, [v[0], 2.15, v[1]], [0, a, 0]); box(s, M('#ff7a22', { e: '#ff4200', ei: 1.3 }), 0.12, 0.06, 1.5, [0, -0.78, 0.86], [1.06, 0, 0], 0.03); }
  for (const [x, z, r] of [[3.2, 3.5, 0.5], [5.0, 3.1, 0.35]]) cyl(g, M('#ff8a2b', { e: '#ff4a00', ei: 1.1 }), r, r, 0.03, [x + 1.1, 0.405, z], [0, 0, 0], 20);
  // Sendero punteado
  const Y = 0.43; for (let i = 1; i < NODES.length; i++) { const [a, b] = NODES[i - 1], [c, d] = NODES[i], n = Math.round(Math.hypot(c - a, d - b) / 0.3); for (let k = 1; k < n; k++) { const t = k / n, o = Math.sin(t * PI) * (i % 2 ? 0.35 : -0.35), L = Math.hypot(c - a, d - b); cyl(g, '#b8683a', 0.08, 0.09, 0.05, [a + (c - a) * t - (d - b) / L * o, Y, b + (d - b) * t + (c - a) / L * o], [0, 0, 0], 12); } }
  // Vegetación, lejos del sendero
  const far = (x, z, m) => NODES.every(([a, b], i) => { if (Math.hypot(a - x, b - z) < m + 0.25) return false; if (!i) return true; const [c, d] = NODES[i - 1]; for (let k = 0; k <= 8; k++) if (Math.hypot(c + (a - c) * k / 8 - x, d + (b - d) * k / 8 - z) < m) return false; return true; });
  const put = (kind, cx, cz, rx, rz, n, s, seed) => { for (let i = 0; i < n; i++) { const a = rnd(i * 3 + seed) * PI * 2, q = Math.sqrt(rnd(i * 7 + seed + 2)) * 0.9, x = cx + Math.cos(a) * rx * q, z = cz + Math.sin(a) * rz * q; if (!far(x, z, 0.6) || Math.hypot(x - v[0], z - v[1]) < 1.6) continue; const o = props[kind](); o.position.set(x, 0.36, z); o.rotation.y = a * 3; o.scale.setScalar(s * (0.85 + rnd(i + seed) * 0.4)); g.add(o); } };
  put('oak', -4.9, 1, 3.5, 3.8, 46, 0.85, 1); put('pine', -5.2, 1.2, 3.4, 3.7, 26, 0.8, 30); put('oak', -0.6, 2.9, 2.3, 1.4, 18, 0.8, 60); put('bush', -4.9, 1, 3.3, 3.6, 16, 0.9, 77);
  put('cactus', -1.6, -2.2, 2.7, 2.5, 20, 0.8, 90); put('mesa', -1.6, -2.2, 2.7, 2.5, 12, 0.9, 120); put('snowpine', 3.9, -3.6, 3.8, 2.4, 44, 0.85, 150); put('ice', 3.9, -3.6, 3.7, 2.3, 10, 0.9, 180); put('dead', 4.4, 1.5, 3, 2.6, 18, 0.8, 200); put('lava', 4.4, 1.5, 3, 2.6, 14, 0.9, 230);
  const c = props.castle(); c.position.set(-7.6, 0.33, 2.0); c.scale.setScalar(0.62); g.add(c); const e = props.gate(); e.position.set(2.1, 0.36, 3.4); e.scale.setScalar(1.15); g.add(e);
  return g;
}
