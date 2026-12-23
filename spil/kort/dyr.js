// Det, der lever på kortet: Askør og Lilleørs hule med de to foran, hestene i folden og de to surfere på vandet.
import * as THREE from 'three';

// ---------- Hulen ----------
// En lav bakke i plantagen, der går i ét med jorden: et højdenet, der løber ud i nul, med stensat indgang, sti, æbletræer, buske og græstotter.
// Målene er i meter. FIG er figurernes højde; de er større end i virkeligheden, så de kan ses fra luften.
const R = 27, FIG = 11.5, rund = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const bakke = (x, z) => { const r = Math.hypot(x / 1.18, z), v = Math.atan2(z, x), kant = R * (0.86 + 0.07 * Math.sin(v * 3 + 1) + 0.05 * Math.sin(v * 5 + 2.2)); // foden er ujævn, ikke en cirkel
  const h = 9.2 * Math.pow(1 - rund(0, kant, r), 1.25) * (1 + 0.07 * Math.sin(x * 0.42 + 1) * Math.cos(z * 0.37)), foran = rund(7.5, 11, z) * (1 - rund(3.2, 8.5, Math.abs(x))); return h * (1 - foran); }; // jorden er gravet væk foran døren
export function bygHule({ scene, mat, S, F, Samler, boks, pos, tilfaeldig, bark }) {
  const g = new THREE.Group(), rnd = tilfaeldig(23), sne = S.aarstid === 'vinter', c = new THREE.Color(), nat = S.aften ? new THREE.Color(0.62, 0.66, 0.86) : new THREE.Color(1, 1, 1), hvid = new THREE.Color(0xe9eef3);
  const f = (h, s = 0.35) => { c.set(h); if (sne) c.lerp(hvid, s); return c.multiply(nat).getHex(); };
  // bakken
  const bund = new THREE.Color(F.plantage), top = new THREE.Color(F.eng).lerp(new THREE.Color(sne ? 0xffffff : 0xdce67c), 0.22), moerk = new THREE.Color(F.plantage), P = [], C = [], I = [], RI = 26, SE = 64;
  for (let i = 0; i <= RI; i++) for (let j = 0; j < SE; j++) { const r = R * 1.04 * i / RI, v = j / SE * 6.28319, x = Math.cos(v) * r * 1.18, z = Math.sin(v) * r, h = bakke(x, z), k = Math.min(1, h / 5), pl = 0.5 + 0.5 * Math.sin(x * 0.9 + Math.sin(z * 0.7) * 2) * Math.cos(z * 0.8); P.push(x, h - (i === RI ? 0.3 : 0), z); const q = bund.clone().lerp(top, k).lerp(moerk, pl * 0.28 * (0.4 + k)); C.push(q.r, q.g, q.b, 1 - rund(R * 0.72, R * 1.02, r)); } // kanten toner ud, så bakken går i ét med jorden
  for (let i = 0; i < RI; i++) for (let j = 0; j < SE; j++) { const a = i * SE + j, b = i * SE + (j + 1) % SE, d = a + SE, e = b + SE; I.push(a, b, d, b, e, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); geo.setIndex(I); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat({ vertexColors: true, transparent: true, side: THREE.DoubleSide })); m.renderOrder = -1; m.castShadow = m.receiveShadow = true; g.add(m);
  // indgangen: to rækker kampesten i en bue, en trædør af brædder og sten langs siderne
  const G = new Samler(), sten = (x, y, z, r, lys = 1) => { const n = 7, o = Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283) * r * (0.85 + rnd() * 0.25), z + Math.sin(i / n * 6.283) * r * (0.85 + rnd() * 0.25)]), b = f([0x9c958a, 0xb3aca0, 0x8b8780, 0xa89f90][Math.floor(rnd() * 4)], 0.4); G.saet(b, lys);
    o.forEach((a, i) => { const q = o[(i + 1) % n], t = p => [x + (p[0] - x) * 0.62, y + r * 0.55, z + (p[1] - z) * 0.62], u = p => [x + (p[0] - x) * 0.7, y - r * 0.6, z + (p[1] - z) * 0.7]; G.firkant([a[0], y, a[1]], [q[0], y, q[1]], t(q), t(a)); G.firkant(u(a), u(q), [q[0], y, q[1]], [a[0], y, a[1]]); G.tri(t(a), t(q), [x, y + r * 0.75, z]); }); };
  const Z = 9.4, DR = 2.55, CY = 2.35; // døren: hvor langt fremme, radius og midtens højde
  for (let i = 0; i <= 11; i++) { const v = -0.45 + i / 11 * (Math.PI + 0.9); sten(Math.cos(v) * (DR + 0.6), CY + Math.sin(v) * (DR + 0.6), Z + 0.1, 0.72 + rnd() * 0.14); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) sten(s * (3.9 + i * 0.85), 0.35 + Math.max(0, 1.7 - i * 0.42), Z + 0.3 + i * 0.55 + rnd() * 0.3, 0.75 - i * 0.05), sten(s * (3.7 + i * 0.9), 0.15, Z + 0.7 + i * 0.6, 0.6 + rnd() * 0.2);
  const skive = (r, z, farve, n = 24) => { G.saet(farve); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; G.tri([0, CY, z], [Math.cos(a) * r, CY + Math.sin(a) * r, z], [Math.cos(b) * r, CY + Math.sin(b) * r, z]); } };
  skive(DR + 0.45, Z - 0.35, f(0x3a2c22, 0)); skive(DR, Z - 0.05, f(0xa8321f, 0));
  for (let i = -3; i <= 3; i++) { const h = Math.sqrt(DR * DR - (i * 0.68) ** 2) * 0.97; boks(G.saet(f(0x7e2417, 0)), i * 0.68, CY, Z - 0.03, 0.07, h * 2, 0.06, 0); }
  for (const y of [-1.1, 1.15]) boks(G.saet(f(0x3c3a38, 0)), -0.55, CY + y, Z + 0.02, 2.9, 0.22, 0.08, 0); boks(G.saet(f(0xd6a94a, 0)), 1.55, CY - 0.1, Z + 0.12, 0.34, 0.34, 0.24, 0);
  const rude = new THREE.Mesh(new THREE.CircleGeometry(0.62, 16), new THREE.MeshBasicMaterial({ color: S.aften ? 0xffd27a : 0xfff0c4 })); rude.position.set(0.1, CY + 0.35, Z + 0.06); g.add(rude);
  // et lille vindue i bakken med karm af sten
  const vx = 9.2, vz = 8.6, vy = bakke(vx, vz) + 0.35, vin = new THREE.Mesh(new THREE.CircleGeometry(1.05, 18), new THREE.MeshBasicMaterial({ color: S.aften ? 0xffc766 : 0xcfe3e6 })); vin.position.set(vx, vy, vz + 1.1); vin.rotation.y = 0.35; g.add(vin);
  for (let i = 0; i < 9; i++) { const v = i / 9 * 6.283; sten(vx + Math.cos(v) * 1.3 * 0.94, vy + Math.sin(v) * 1.3, vz + 1.05 - Math.cos(v) * 0.45, 0.42); }
  // skorsten af kampesten
  for (let l = 0; l < 5; l++) for (let i = 0; i < 6; i++) { const v = i / 6 * 6.283 + l * 0.5; sten(-6 + Math.cos(v) * 0.75, bakke(-6, -3) - 0.2 + l * 0.62, -3 + Math.sin(v) * 0.75, 0.52); }
  // sti af trædesten, lygte, vandtønde, brændestabel, kurv med æbler og et lavt flettet hegn
  for (let i = 0; i < 11; i++) { const z = Z + 2 + i * 2.05, x = Math.sin(i * 0.55) * 1.9, r = 0.85 + rnd() * 0.25, n = 8; G.saet(f(0xb9b0a0, 0.5)); for (let k = 0; k < n; k++) { const a = k / n * 6.283, b = (k + 1) / n * 6.283, y = bakke(x, z) + 0.13; G.tri([x, y, z], [x + Math.cos(b) * r * 1.15, y, z + Math.sin(b) * r * 0.8], [x + Math.cos(a) * r * 1.15, y, z + Math.sin(a) * r * 0.8]); } }
  boks(G.saet(f(0x5d4634)), -4.9, 2, Z + 4.4, 0.22, 4, 0.22, 0); boks(G, -4.45, 3.9, Z + 4.4, 1.1, 0.16, 0.16, 0); boks(G.saet(f(S.aften ? 0xffd98a : 0xf0d48a, 0)), -4.05, 3.35, Z + 4.4, 0.5, 0.7, 0.5, 0); boks(G.saet(f(0x37332f)), -4.05, 3.78, Z + 4.4, 0.66, 0.14, 0.66, 0);
  for (let i = 0; i < 10; i++) { const v = i / 10 * 6.283; boks(G.saet(f(i % 2 ? 0x8a6340 : 0x7a5636)), 6.4 + Math.cos(v) * 0.8, 0.95, Z + 2.6 + Math.sin(v) * 0.8, 0.52, 1.9, 0.14, v + 1.571); } boks(G.saet(f(0x4d86a0, 0.1)), 6.4, 1.7, Z + 2.6, 1.2, 0.05, 1.2, 0.4);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) boks(G.saet(f([0xb98c5c, 0xa67a4c, 0xc79a6a][(i + r) % 3])), -8.6 + i * 0.62 + r * 0.31, 0.35 + r * 0.55, Z + 2.2, 0.55, 0.5, 1.7, 0);
  boks(G.saet(f(0x9a7142)), 4.4, 0.55, Z + 5.4, 1.5, 0.9, 1.1, 0.3); for (let i = 0; i < 9; i++) boks(G.saet(f(i % 3 ? 0xc8261c : 0x8fae3a, 0.1)), 4.4 + (i % 3 - 1) * 0.42, 1.1 + (i % 2) * 0.12, Z + 5.4 + (Math.floor(i / 3) - 1) * 0.3, 0.36, 0.34, 0.34, i);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (8.5 + i * 2.1), z = Z + 7.5 + Math.sin(i) * 0.4 - i * 0.55; boks(G.saet(f(0x8d7355)), x, 0.75 + bakke(x, z), z, 0.18, 1.6, 0.18, 0); if (i < 5) for (const y of [0.55, 1.1]) boks(G, x + s * 1.05, y + bakke(x, z), z - 0.27, 2.2, 0.13, 0.09, s * -0.26); }
  // græstotter og blomster, så kanten er blød
  for (let i = 0; i < 520; i++) { const v = rnd() * 6.283, r = R * Math.sqrt(0.04 + rnd() * 1.15), x = Math.cos(v) * r * 1.18, z = Math.sin(v) * r; if (Math.abs(x) < 3.6 && z > 7 || (Math.abs(x) < 6 && z > Z && z < Z + 7)) continue; const y = bakke(x, z), h = 0.35 + rnd() * 0.6; c.copy(moerk).lerp(top, 0.35 + rnd() * 0.65); if (sne) c.lerp(new THREE.Color(0xb7a98a), 0.45); G.farve.copy(c);
    for (let k = 0; k < 5; k++) { const w = k * 1.257 + i, dx = Math.cos(w), dz = Math.sin(w), l = h * (0.7 + 0.3 * (k % 3)); G.tri([x + dx * 0.05 - dz * 0.1, y - 0.1, z + dz * 0.05 + dx * 0.1], [x + dx * 0.05 + dz * 0.1, y - 0.1, z + dz * 0.05 - dx * 0.1], [x + dx * l * 0.75, y + l, z + dz * l * 0.75]); }
    if (!sne && i % 6 === 0) for (let k = 0; k < 4; k++) boks(G.saet(f([0xffffff, 0xf4d03f, 0xe98fb0][Math.floor(i / 6) % 3], 0)), x + Math.cos(k * 1.9 + i) * 0.7, y + 0.45, z + Math.sin(k * 1.9 + i) * 0.7, 0.26, 0.14, 0.26, i + k); }
  const net = G.net(mat({ vertexColors: true, side: THREE.DoubleSide })); net.castShadow = net.receiveShadow = true; g.add(net);
  g.position.set(pos[0], 0.92, pos[1]); scene.add(g); g.traverse(o => o.layers.set(1));
  return { gruppe: g, roeg: [pos[0] - 6, 0.92 + bakke(-6, -3) + 3.4, pos[1] - 3] };
}
// Træerne på og om bakken: [x, z, kronens bredde, højde, slags], samme form som i TRAEER i kort.js. De store står bagved og til siderne, så døren kan ses.
export const huleTraeer = pos => [[-17, -6, 8, 8.5, 0], [15, -12, 8.5, 9.5, 0], [-4, -17, 7.5, 8, 0], [22, 2, 6, 6, 3], [-22, 5, 6, 5.5, 3], [13, 10, 2.6, 2, 1], [-12.5, 11, 2.8, 2.1, 1], [-24, -4, 3.4, 2.6, 1], [19, 12, 3, 2, 1], [6, -20, 3.6, 2.8, 1], [-19, 13, 2.4, 1.8, 1], [27, -8, 3.2, 2.6, 1], [-13, -15, 3.2, 2.6, 1]].map(([x, z, b, h, s]) => [pos[0] + x, pos[1] + z, b, h, s]);

// En blød plet skygge under det, der står på jorden
function plet(scene, x, z, bx, bz, v, y) { const g = new THREE.CircleGeometry(1, 20), n = g.attributes.position.count, C = new Float32Array(n * 4); for (let i = 0; i < n; i++) C[i * 4 + 3] = i ? 0 : 0.55; g.setAttribute('color', new THREE.BufferAttribute(C, 4)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.rotation.set(-Math.PI / 2, 0, v); m.scale.set(bx, bz, 1); m.position.set(x, y, z); m.layers.set(1); scene.add(m); }

// Askør og Lilleør foran hulen. De skifter stilling og ansigt (arket laves af figurer.js) og reagerer på hinanden.
// Felterne på arket: 0 stå, 1 blinke, 2-3 vinke, 4 stå, 6 pege, 7 gå i knæ, 8 hoppe, 9 fare sammen, 10 grine, 11 se på den anden.
const SCENE = [ // [sekunder, Askørs felter, Lilleørs felter]; felterne skiftes seks gange i sekundet
  [3.2, [11, 11, 10, 11, 10, 10, 11], [11]], [1.6, [11], [11, 10, 11, 10, 10]], [2.6, [2, 3, 2, 3], [10]], [1.8, [0], [2, 3]], [2.4, [6], [11, 11, 11, 1]], [1, [6], [9]], [1.7, [10], [10, 10, 1]], [2.2, [7, 8, 8, 8, 7, 4], [2, 3]], [2, [10], [7, 8, 8, 8, 7, 4]], [3, [0, 0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 1, 0, 0]], [2.6, [11], [6]], [1.1, [9], [10]], [2, [10, 11], [10]]];
const LAENGDE = SCENE.reduce((s, q) => s + q[0], 0);
export function bygFigurer({ scene, S, rod, pos }) {
  const t = new THREE.TextureLoader().load(rod + 'images/spil/kort/figurer.webp?v=1'); t.colorSpace = THREE.SRGBColorSpace; const nat = S.aften ? 0x8f97bf : 0xffffff, ud = [];
  [[-6.8, 15.2], [6.9, 15.6]].forEach(([x, z], n) => { const k = t.clone(); k.repeat.set(1 / 6, 1 / 4); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: k, transparent: true, alphaTest: 0.25, color: nat })), H = FIG * 320 / 236; sp.center.set(0.5, 37 / 320); sp.scale.set(H * 0.8, H, 1); sp.position.set(pos[0] + x, 1 + bakke(x, z), pos[1] + z); sp.layers.set(1);
    const vis = i => k.offset.set(i % 6 / 6, 1 - (Math.floor(i / 6) + n * 2 + 1) / 4); vis(n ? 10 : 2); scene.add(sp); plet(scene, sp.position.x, sp.position.z, 4.2, 2.2, 0, 1.06 + bakke(x, z));
    sp.userData = { x: sp.position.x, z: sp.position.z, flyt: (_, tid) => { let r = tid % LAENGDE; for (const q of SCENE) { if (r < q[0]) { const l = q[1 + n]; vis(l[Math.floor(r * 6) % l.length]); return; } r -= q[0]; } } }; ud.push(sp); });
  return ud;
}

// ---------- Hestene ----------
// En hest af enkle former, 1 enhed = 1 meter, hovedet mod +x. graes: hovedet er nede.
function hestGeo(Samler, graes) {
  const G = new Samler(), ring = (x, y, ry, rz) => Array.from({ length: 8 }, (_, i) => { const v = i / 8 * 6.283; return [x, y + Math.sin(v) * ry, Math.cos(v) * rz]; }), roer = R => { for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < 8; i++) G.firkant(R[k][i], R[k][(i + 1) % 8], R[k + 1][(i + 1) % 8], R[k + 1][i]); for (const [q, a] of [[R[0], 0], [R.at(-1), 1]]) { const m = q.reduce((s, p) => s.map((v, i) => v + p[i] / 8), [0, 0, 0]); for (let i = 0; i < 8; i++) G.tri(m, q[i], q[(i + 1) % 8]); } };
  G.saet(0xffffff); roer([ring(-0.95, 1.18, 0.2, 0.17), ring(-0.78, 1.15, 0.36, 0.3), ring(-0.3, 1.1, 0.36, 0.31), ring(0.25, 1.1, 0.36, 0.3), ring(0.62, 1.18, 0.36, 0.26), ring(0.82, 1.25, 0.24, 0.18)]);
  const led = (a, b, ra, rb) => { const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...d), n = [-d[1] / L, d[0] / L], q = (p, r) => Array.from({ length: 6 }, (_, i) => { const v = i / 6 * 6.283; return [p[0] + n[0] * Math.sin(v) * r, p[1] + n[1] * Math.sin(v) * r, (p[2] || 0) + Math.cos(v) * r * 0.72]; }), A = q(a, ra), B = q(b, rb); for (let i = 0; i < 6; i++) G.firkant(A[i], A[(i + 1) % 6], B[(i + 1) % 6], B[i]); for (let i = 1; i < 5; i++) G.tri(B[0], B[i], B[i + 1]); };
  const H = graes ? [[1.25, 0.72], [1.42, 0.2]] : [[1.22, 1.92], [1.6, 1.68]]; led([0.66, 1.3], H[0], 0.27, 0.15); led(H[0], H[1], 0.16, 0.085);
  for (const [x, z, k] of [[-0.72, 0.17, -0.1], [-0.62, -0.17, 0.12], [0.55, 0.15, 0.1], [0.66, -0.15, -0.06]]) { led([x, 1.0, z], [x + k, 0.52, z], 0.13, 0.065); led([x + k, 0.52, z], [x + k * 0.6, 0.02, z], 0.06, 0.055); }
  G.saet(0x4a3a30); led([-0.95, 1.3], [-1.18, 0.5], 0.1, 0.05); const nv = H[0]; led([0.6, 1.58], [nv[0] - 0.08, nv[1] + 0.16], 0.09, 0.07); for (const z of [-0.07, 0.07]) led([nv[0], nv[1] + 0.1, z], [nv[0] + 0.02, nv[1] + 0.3, z], 0.04, 0.015); // hale, man og ører
  return G;
}
export function bygHeste({ scene, mat, S, Samler, steder }) { // steder: [x, z, retning]
  for (const q of steder) plet(scene, q[0] + 0.3, q[1] + 0.3, 2.6, 1.3, q[2], 1.02);
  const farver = [0x8a5030, 0x4a3327, 0xc29a66, 0x9c6a42, 0xb9b2a8]; [false, true].forEach((graes, n) => { const l = steder.filter((_, i) => (i % 3 !== 0) === graes); if (!l.length) return; const net = new THREE.InstancedMesh(hestGeo(Samler, graes).net(mat({ vertexColors: true })).geometry, mat({ vertexColors: true, side: THREE.DoubleSide }), l.length), d = new THREE.Object3D(), c = new THREE.Color();
    l.forEach((q, i) => { d.position.set(q[0], 0.95, q[1]); d.rotation.y = q[2]; d.scale.setScalar(1.7); d.updateMatrix(); net.setMatrixAt(i, d.matrix); net.setColorAt(i, c.setHex(farver[(i * 2 + n) % 5]).multiplyScalar(S.aften ? 0.7 : 1.1)); }); net.castShadow = true; net.layers.set(1); scene.add(net); });
}

// ---------- Surferne ----------
// En windsurfer og en kitesurfer. De krydser frem og tilbage på vandet mellem Askø og Lilleø og læner sig ud mod vinden.
export function bygSurfere({ scene, mat, S, Samler, boks, midte }) {
  const ud = [], M = mat({ vertexColors: true, side: THREE.DoubleSide }), nat = h => new THREE.Color(h).multiplyScalar(S.aften ? 0.6 : 1).getHex();
  const mand = (G, dragt, laen) => { const p = (y, u) => [u * 0.12, y, laen * y]; for (const s of [-1, 1]) { const f = [s * 0.32, 0.1, 0], h = [s * 0.1, 0.95, laen * 0.95]; G.saet(nat(0x22272e)); pind(G, f, h, 0.1); } G.saet(nat(dragt)); pind(G, [0, 0.9, laen * 0.9], [0, 1.52, laen * 1.45], 0.19); G.saet(nat(0xe8b894)); pind(G, [0, 1.58, laen * 1.5], [0, 1.84, laen * 1.72], 0.13); };
  const pind = (G, a, b, r) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new THREE.Vector3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(), w = d.clone().cross(u), k = (p, v) => [p[0] + (u.x * Math.cos(v) + w.x * Math.sin(v)) * r, p[1] + (u.y * Math.cos(v) + w.y * Math.sin(v)) * r, p[2] + (u.z * Math.cos(v) + w.z * Math.sin(v)) * r]; for (let i = 0; i < 5; i++) G.firkant(k(a, i * 1.2566), k(a, (i + 1) * 1.2566), k(b, (i + 1) * 1.2566), k(b, i * 1.2566)); };
  const braet = (G, L, b, farve) => { G.saet(nat(farve)); const o = [[-0.5, 0.6], [0.2, 1], [0.42, 0.6], [0.5, 0], [0.42, -0.6], [0.2, -1], [-0.5, -0.6]]; for (let i = 1; i < 6; i++) G.tri([o[0][0] * L, 0.1, o[0][1] * b], [o[i][0] * L, 0.1, o[i][1] * b], [o[i + 1][0] * L, 0.1, o[i + 1][1] * b]); };
  const skum = G => { G.saet(nat(0xffffff)); for (let i = 0; i < 5; i++) { const x = -1.2 - i * 0.9, b = 0.16 + i * 0.13; G.firkant([x, 0.04, -b], [x + 0.75, 0.04, -b * 0.8], [x + 0.75, 0.04, b * 0.8], [x, 0.04, b]); } };
  const G1 = new Samler(); braet(G1, 2.5, 0.33, 0xf2f0ea); skum(G1); mand(G1, 0x2b5f8a, 0.42); // windsurferen
  { const mast = t => [0.25 - t * 0.55, 0.1 + t * 4.5, 0.55 * 0.25 * t * 4.5 * 0.4 - 0.1], sejl = [[0, 0.32], [0.18, 1.7], [0.38, 2.0], [0.6, 1.55], [0.82, 0.95], [1, 0.25]]; const farver = [0xe9402c, 0xf7f4ec, 0xf2b632, 0xf7f4ec, 0xe9402c]; for (let i = 0; i < 5; i++) { const [t0, b0] = sejl[i], [t1, b1] = sejl[i + 1], a = mast(t0), b = mast(t1); G1.saet(nat(farver[i])); G1.firkant(a, b, [b[0] - b1, b[1] - 0.12, b[2] + 0.18], [a[0] - b0, a[1] - 0.1, a[2] + 0.18]); } G1.saet(nat(0x2a2d31)); pind(G1, mast(0), mast(1), 0.045); const bom = mast(0.3); pind(G1, bom, [bom[0] - 2, bom[1] - 0.05, bom[2] + 0.2], 0.04); G1.saet(nat(0x2b5f8a)); for (const s of [0.5, 1]) pind(G1, [0, 1.42, 0.58], [bom[0] - s, bom[1], bom[2] + 0.1], 0.06); }
  const G2 = new Samler(); braet(G2, 1.6, 0.24, 0x2fa8a0); skum(G2); mand(G2, 0xd9482f, 0.55); // kitesurferen med en buet drage skråt oppe
  { const drage = [2.2, 11.5, -10], n = 9, b = i => { const v = (i / (n - 1) - 0.5) * 2.3; return [drage[0], drage[1] + Math.cos(v) * 2.2 - 2.2, drage[2] + Math.sin(v) * 3.4]; }; for (let i = 0; i < n - 1; i++) { const p = b(i), q = b(i + 1), br = t => 0.95 * Math.sqrt(Math.max(0.12, 1 - Math.abs(t / (n - 1) - 0.5) * 1.75)); G2.saet(nat(i === 3 || i === 4 ? 0xf7f4ec : 0xe9402c)); G2.firkant([p[0] + br(i), p[1] - 0.15, p[2]], [q[0] + br(i + 1), q[1] - 0.15, q[2]], [q[0] - br(i + 1), q[1], q[2]], [p[0] - br(i), p[1], p[2]]); }
    const styr = [0.55, 1.6, 0.3]; G2.saet(nat(0x2a2d31)); pind(G2, [styr[0], styr[1], styr[2] - 0.3], [styr[0], styr[1], styr[2] + 0.3], 0.05); G2.saet(nat(0xf4f1ea)); for (const i of [0, 3, 5, 8]) pind(G2, styr, b(i), 0.022); G2.saet(nat(0xd9482f)); for (const s of [-0.15, 0.15]) pind(G2, [0, 1.42, 0.75], [styr[0], styr[1], styr[2] + s], 0.06); }
  // banen: en aflang bue frem og tilbage; brættet vender i enderne
  [[G1, 0, 0, 150, 34, 0.05, 5.4], [G2, 150, -120, 190, 46, 0.06, 5]].forEach(([G, dx, dz, a, b, fart, str], n) => { const g = new THREE.Group(), net = G.net(M); net.castShadow = false; g.add(net); g.scale.setScalar(str); net.layers.set(1); scene.add(g);
    ud.push(t => { const v = t * fart + n * 2.1, x = Math.sin(v) * a, z = Math.sin(v * 2) * b, vx = Math.cos(v) * a, vz = Math.cos(v * 2) * 2 * b; g.position.set(midte[0] + dx + x, 0.05 + Math.sin(t * 1.7 + n) * 0.18, midte[1] + dz + z); g.rotation.set(0, -Math.atan2(vz, vx), 0); const side = vx >= 0 ? 1 : -1; g.scale.set(str, str, str * side); net.rotation.x = Math.sin(t * 1.1 + n) * 0.06; net.rotation.z = 0.05 + Math.sin(t * 2.1 + n) * 0.03; }); ud.at(-1)(0); });
  return ud;
}
