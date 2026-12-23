// Træer, der vokser efter en regel: en stamme deler sig i grene, som deler sig igen (fractal trees),
// og yderst sidder flade klumper af blade med gennemsigtig baggrund (alpha masking).
import * as THREE from 'three';
import { tilfaeldig } from './tekstur.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Returnerer { gren, blade }: to net i enhedsstørrelse (roden i 0, højden ca. 1).
// form: 'loev' (bred krone), 'poppel' (høj og smal), 'gran' (kegle), 'fyr' (bar stamme med en rund, ujævn krone øverst) eller 'busk' (ingen stamme, til hegn)
export function bygTrae(seed, form = 'loev', dybde = 2) {
  const rnd = tilfaeldig(seed), gp = [], gu = [], bp = [], bu = [], bn = [];
  const midte = V(0, form === 'poppel' ? 0.55 : 0.66, 0);
  const prisme = (a, b, ra, rb) => { // et stykke gren med fire sider, tyndere mod spidsen
    const akse = b.clone().sub(a).normalize(), s1 = Math.abs(akse.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), u = akse.clone().cross(s1).normalize(), w = akse.clone().cross(u);
    for (let i = 0; i < 4; i++) { const v0 = i / 4 * 6.283, v1 = (i + 1) / 4 * 6.283; const k = (p, r, v) => p.clone().addScaledVector(u, Math.cos(v) * r).addScaledVector(w, Math.sin(v) * r);
      const A = k(a, ra, v0), B = k(a, ra, v1), C = k(b, rb, v1), D = k(b, rb, v0);
      for (const p of [A, B, C, A, C, D]) gp.push(p.x, p.y, p.z); gu.push(i / 4, 0, (i + 1) / 4, 0, (i + 1) / 4, 1, i / 4, 0, (i + 1) / 4, 1, i / 4, 1); }
  };
  const klump = (c, str) => { // en flad klump blade, drejet tilfældigt
    const a = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), b = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(a).normalize();
    const n = c.clone().sub(midte).normalize().add(V(0, 0.45, 0)).normalize(); // blade lyses, som om kronen var rund
    const hj = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, -1, 0, 0], [1, 1, 1, 1], [-1, 1, 0, 1]];
    for (const [i, j, uu, vv] of hj) { const p = c.clone().addScaledVector(a, i * str).addScaledVector(b, j * str); bp.push(p.x, p.y, p.z); bu.push(uu, vv); bn.push(n.x, n.y, n.z); }
  };
  const gren = (p, ret, laengde, tyk, d) => {
    const slut = p.clone().addScaledVector(ret, laengde); prisme(p, slut, tyk, tyk * 0.62);
    if (d === 0) { for (let i = 0; i < 4; i++) klump(slut.clone().add(V((rnd() - 0.5) * 0.2, (rnd() - 0.3) * 0.2, (rnd() - 0.5) * 0.2)), 0.15 + rnd() * 0.07); return; }
    const n = form === 'poppel' ? 2 : 3, v0 = rnd() * 6.283;
    for (let i = 0; i < n; i++) { const v = v0 + i / n * 6.283 + (rnd() - 0.5) * 0.9, ud = form === 'poppel' ? 0.28 : 0.85; const ny = ret.clone().multiplyScalar(0.62).add(V(Math.cos(v) * ud, 0.22 + rnd() * 0.2, Math.sin(v) * ud)).normalize(); gren(p.clone().addScaledVector(ret, laengde * (0.55 + rnd() * 0.45)), ny, laengde * (form === 'poppel' ? 0.62 : 0.7), tyk * 0.6, d - 1); }
    if (form === 'poppel' || rnd() < 0.7) gren(slut, ret.clone().add(V((rnd() - 0.5) * 0.3, 0.1, (rnd() - 0.5) * 0.3)).normalize(), laengde * 0.62, tyk * 0.6, d - 1); // stammen fortsætter
  };
  if (form === 'gran') { prisme(V(0, 0, 0), V(0, 0.92, 0), 0.03, 0.006); // etager af hængende grene, der bliver smallere opad
    for (let e = 0; e < 7; e++) { const y = 0.16 + e * 0.125, r = 0.3 * (1 - e / 7.6), n = e < 4 ? 6 : 4; for (let i = 0; i < n; i++) { const v = i / n * 6.283 + e * 0.7 + rnd() * 0.3, ud = V(Math.cos(v), 0, Math.sin(v)), t = V(-ud.z, 0, ud.x), top = V(0, y + 0.13, 0), a = top.clone().addScaledVector(t, r * 0.16), b = top.clone().addScaledVector(t, -r * 0.16), c = V(0, y - 0.05, 0).addScaledVector(ud, r * 1.35).addScaledVector(t, -r * 0.62), d = V(0, y - 0.05, 0).addScaledVector(ud, r * 1.35).addScaledVector(t, r * 0.62), q = ud.clone().add(V(0, 0.7, 0)).normalize();
      for (const [p, uu, vv] of [[a, 0.62, 0.95], [b, 0.38, 0.95], [c, 0.05, 0.12], [a, 0.62, 0.95], [c, 0.05, 0.12], [d, 0.95, 0.12]]) { bp.push(p.x, p.y, p.z); bu.push(uu, vv); bn.push(q.x, q.y, q.z); } } } }
  else if (form === 'fyr') { const skaev = (rnd() - 0.5) * 0.08; prisme(V(0, 0, 0), V(skaev, 0.86, 0), 0.032, 0.012);
    for (let i = 0; i < 13; i++) { const v = i * 2.4 + rnd() * 0.5, y = 0.5 + i / 12 * 0.38, r = 0.27 * Math.sin(Math.min(1, (y - 0.36) / 0.26) * 1.571) * (y > 0.8 ? 0.45 : 1), c = V(skaev + Math.cos(v) * r, y, Math.sin(v) * r); if (i % 3 === 0) prisme(V(skaev * 0.7, y - 0.12, 0), c, 0.012, 0.005); klump(c, 0.14 + rnd() * 0.05); } }
  else if (form === 'busk') { for (let i = 0; i < 6; i++) klump(V((rnd() - 0.5) * 0.7, 0.3 + rnd() * 0.45, (rnd() - 0.5) * 0.7), 0.36 + rnd() * 0.1); }
  else { gren(V(0, 0, 0), V((rnd() - 0.5) * 0.1, 1, (rnd() - 0.5) * 0.1).normalize(), form === 'poppel' ? 0.42 : 0.36, form === 'poppel' ? 0.028 : 0.04, dybde);
    for (let i = 0; i < (form === 'poppel' ? 7 : 5); i++) klump(V((rnd() - 0.5) * (form === 'poppel' ? 0.16 : 0.42), (form === 'poppel' ? 0.3 : 0.55) + rnd() * (form === 'poppel' ? 0.6 : 0.3), (rnd() - 0.5) * (form === 'poppel' ? 0.16 : 0.42)), 0.17 + rnd() * 0.06); } // fylder kronen ud
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(gu, 2)); g.computeVertexNormals();
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(bu, 2)); b.setAttribute('normal', new THREE.Float32BufferAttribute(bn, 3));
  return { gren: g, blade: b };
}
