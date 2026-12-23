// Småting, der er set på skråfotos (set.json, listen ting): containere, siloer, både på land, borde, drivhuse og den slags, og vejene som skarpe bånd oven på det malede terræn.
import * as THREE from 'three';

const VINKEL = { container: 6, campingvogn: 5.6, baad: 4.8 };
export function bygTing({ ting, scene, mat, S, Samler, boks }) {
  const G = new Samler(), sne = S.aarstid === 'vinter', k = new THREE.Color(), nat = new THREE.Color(0.8, 0.75, 0.68), hvid = new THREE.Color(0xe4eaf0), Y = 0.95;
  const f = (c, s = 0.3) => { k.set(c); if (sne) k.lerp(hvid, s); if (S.aften) k.multiply(nat); return k.getHex(); };
  const plan = (r, y, c) => { G.saet(c); for (const [i, j, n] of THREE.ShapeUtils.triangulateShape(r.map(q => new THREE.Vector2(q[0], q[1])), [])) G.tri([r[i][0], y, r[i][1]], [r[n][0], y, r[n][1]], [r[j][0], y, r[j][1]]); };
  const klods = (r, h, c, ct) => { G.saet(c); r.forEach((a, i) => { const b = r[(i + 1) % r.length]; G.firkant([a[0], Y, a[1]], [b[0], Y, b[1]], [b[0], Y + h, b[1]], [a[0], Y + h, a[1]]); }); plan(r, Y + h, ct ?? c); };
  const cirkel = (x, z, r, n = 14) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, z + Math.sin(i / n * 6.2832) * r]);
  const bunke = (x, z, r, h, c) => { const y = Y, o = cirkel(x, z, r, 9), i = cirkel(x + r * 0.1, z, r * 0.45, 9); G.saet(c); o.forEach((a, n) => { const m = (n + 1) % 9; G.firkant([a[0], y, a[1]], [o[m][0], y, o[m][1]], [i[m][0], y + h * 0.85, i[m][1]], [i[n][0], y + h * 0.85, i[n][1]]); G.tri([i[n][0], y + h * 0.85, i[n][1]], [i[m][0], y + h * 0.85, i[m][1]], [x + r * 0.1, y + h, z]); }); };
  for (const t of ting) { if (!t.p) continue; const [x, z] = t.p, v = t.retning == null ? (x * 7 + z * 3) % 3 : (t.retning - 90) * Math.PI / 180, c = t.farve ? f(t.farve) : null, L = t.laengde || VINKEL[t.slags] || 3, cs = Math.cos(v), sn = Math.sin(v), R = Array.isArray(t.r) ? t.r : null;
    if (t.slags === 'container' && R) klods(R, 1.9, c ?? f(0x7d8a94)); else if (t.slags === 'container' || t.slags === 'campingvogn') { boks(G.saet(c ?? f(0xe9e6da)), x, Y + 1.4, z, L, 2, 2.2, v); boks(G.saet(f(0x39434c, 0)), x, Y + 1.75, z, L * 0.5, 0.6, 2.26, v); }
    else if (t.slags === 'halmstak' || t.slags === 'hoejbed') klods(R || cirkel(x, z, 1.4, 4), t.slags === 'halmstak' ? 2.6 : 0.5, c ?? f(0xd9c68a));
    else if (t.slags === 'bunke') bunke(x, z, 3.4, 1.7, c ?? f(0x8d837a));
    else if (t.slags === 'mur' && R) { G.saet(c ?? f(0xb9b5aa)); for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1]; boks(G, (a[0] + b[0]) / 2, Y + 1.1, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]), 2.2, 0.35, Math.atan2(b[1] - a[1], b[0] - a[0])); } }
    else if (t.slags === 'bassin') plan(R || cirkel(x, z, 2.4), 1.08, f(0x4d86a0, 0.2)); else if (t.slags === 'grusplads' && R) plan(R, 1.03, f(0xcbc3b2, 0.6)); else if (t.slags === 'siv') plan(cirkel(x, z, (t.d || 9) / 2, 12), 1.04, f(0xa99a6e, 0.5));
    else if (t.slags === 'silo') { const r = (t.d || 3.4) / 2, h = (t.h || 8) * 1.1, o = cirkel(x, z, r); klods(o, h, c ?? f(0xd6d6cf)); o.forEach((a, i) => { const b = o[(i + 1) % o.length]; G.tri([a[0], Y + h, a[1]], [b[0], Y + h, b[1]], [x, Y + h + r * 0.8, z]); }); }
    else if (t.slags === 'mast') { const gr = f(0xb9bec2, 0); for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [0, 0.6]]) boks(G.saet(gr), x + a, Y + 12, z + b, 0.1, 24, 0.1, 0); for (let y = 1; y < 24; y += 1.6) boks(G, x, Y + y, z, 1.1, 0.07, 0.07, y); }
    else if (t.slags === 'baad') { const b = L * 0.17, P = (u, w, y) => [x + u * cs - w * sn, y, z + u * sn + w * cs], o = [[-0.5, 0], [-0.25, 0.8], [0.1, 1], [0.5, 0.75], [0.5, -0.75], [0.1, -1], [-0.25, -0.8]], y = Y + 0.4 + L * 0.13; G.saet(c ?? f(0xe8e5dc)); o.forEach((A, i) => { const B = o[(i + 1) % o.length]; G.firkant(P(A[0] * L * 0.9, A[1] * b * 0.5, Y + 0.3), P(B[0] * L * 0.9, B[1] * b * 0.5, Y + 0.3), P(B[0] * L, B[1] * b, y), P(A[0] * L, A[1] * b, y)); G.tri(P(0, 0, y), P(A[0] * L, A[1] * b, y), P(B[0] * L, B[1] * b, y)); }); }
    else if (t.slags === 'bord') { const c1 = c ?? f(0xa88860); boks(G.saet(c1), x, Y + 0.78, z, 1.9, 0.1, 0.85, v); for (const w of [-0.75, 0.75]) boks(G, x - w * sn, Y + 0.45, z + w * cs, 1.9, 0.09, 0.32, v); }
    else if (t.slags === 'drivhus') boks(G.saet(f(0xcfe3e0)), x, Y + 1.1, z, 3.2, 2.2, 2.4, v);
    else if (t.slags === 'gynge') { G.saet(f(0x8d6b45)); for (const u of [-1.4, 1.4]) boks(G, x + u * cs, Y + 1.1, z + u * sn, 0.13, 2.2, 0.13, v); boks(G, x, Y + 2.2, z, 3, 0.13, 0.13, v); boks(G.saet(f(0xc0392b, 0)), x, Y + 0.6, z, 0.5, 0.07, 0.25, v); }
    else if (t.slags === 'legeplads') { plan(cirkel(x, z, 2.2), 1.05, f(0xdccb9a)); boks(G.saet(f(0x8d6b45)), x, Y + 1, z, 1.2, 2, 1.2, v); }
    else if (t.slags === 'hoejbede') for (let i = -3; i <= 3; i++) boks(G.saet(f(0x7a5b3c)), x + i * 1.8, Y + 0.25, z, 1.1, 0.5, 2.6, 0.1);
    else if (t.slags === 'parabol') { boks(G.saet(f(0x8b9298)), x, Y + 0.8, z, 0.2, 1.6, 0.2, 0); boks(G.saet(c ?? f(0xc9d3dc)), x, Y + 2, z, 2.4, 0.2, 2.4, 0.6); } }
  if (G.p.length) { const net = G.net(mat({ vertexColors: true, side: THREE.DoubleSide })); net.castShadow = net.receiveShadow = true; scene.add(net); }
}

// Et vejbånd med skarpe kanter, der følger svingene. b er bredden i meter.
export function vejbaand(Sm, p, b, y) {
  const n = p.length, A = [], B = []; for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], c = p[Math.min(n - 1, i + 1)], q = p[i], d1 = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, d2 = Math.hypot(c[0] - q[0], c[1] - q[1]) || 1; let x = (i ? (q[0] - a[0]) / d1 : 0) + (i < n - 1 ? (c[0] - q[0]) / d2 : 0), z = (i ? (q[1] - a[1]) / d1 : 0) + (i < n - 1 ? (c[1] - q[1]) / d2 : 0); const l = Math.hypot(x, z) || 1, bred = b / 2 * (i && i < n - 1 ? Math.min(1.5, 2 / l) : 1); x /= l; z /= l; A.push([q[0] - z * bred, y, q[1] + x * bred]); B.push([q[0] + z * bred, y, q[1] - x * bred]); }
  for (let i = 0; i < n - 1; i++) Sm.firkant(A[i], A[i + 1], B[i + 1], B[i]);
  for (const [e, r] of [[0, -1], [n - 1, 1]]) { const q = p[e], ux = B[e][0] - q[0], uz = B[e][2] - q[1]; for (let i = 0; i < 6; i++) { const P = t => [q[0] + ux * Math.cos(t) - uz * Math.sin(t) * r, y, q[1] + uz * Math.cos(t) + ux * Math.sin(t) * r]; Sm.tri([q[0], y, q[1]], P(i / 6 * Math.PI), P((i + 1) / 6 * Math.PI)); } } // runde ender, så vejene griber ind i hinanden i kryds
}
