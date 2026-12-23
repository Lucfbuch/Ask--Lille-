// Øernes træer, hække og hegn. Hvert træ står, hvor det gør i virkeligheden, med sin rigtige højde (traer.json, lavet af traer.py).
// Kortet er delt i felter på 128 m. Langt væk er et træ en lille klynge blade; tæt på får feltet træer med stamme og grene.
import * as THREE from 'three';
import * as T from './tekstur.js';
import { bygTrae } from './natur.js';

const TEGN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', NR = Object.fromEntries([...TEGN].map((c, i) => [c, i])), FELT = 128;
export const kroneBredde = h => 2.3 * (1.1 + 0.27 * h);
// Pakker traer.json ud til [x, z, kronens bredde, højde, slags], alt i meter. slags: 0 = løvtræ, 1 = busk eller hæk, 2 = poppel, 3 = æbletræ, 4 = gran, 5 = fyr
export function pakUd(felter) {
  const ud = []; for (const [a, b, s] of felter) for (let i = 0; i < s.length; i += 4) { const n = NR[s[i]] << 18 | NR[s[i + 1]] << 12 | NR[s[i + 2]] << 6 | NR[s[i + 3]], h = n & 31; ud.push([a * FELT + (n >> 13 & 255) / 2, b * FELT + (n >> 5 & 255) / 2, kroneBredde(h), h, h < 4 ? 1 : 0]); }
  return ud;
}
// Et træ i enhedsmål: foden i 0, højden 1 og kronen 1 bred.
function enhed(model) {
  model.blade.computeBoundingBox(); const k = model.blade.boundingBox, b = 1 / Math.max(k.max.x - k.min.x, k.max.z - k.min.z), h = 1 / k.max.y;
  model.blade.scale(b, h, b); model.gren.scale(b, h, b); return model;
}
export function bygSkov({ traeer, mat, S, F, lille, op, rnd }) {
  const gruppe = new THREE.Group(), felter = new Map(), dummy = new THREE.Object3D(), farve = new THREE.Color(), akse = new THREE.Vector3(0, 1, 0), RAD = lille ? 300 : 460;
  for (const t of traeer) { const n = Math.floor(t[0] / FELT) + ',' + Math.floor(t[1] / FELT); if (!felter.has(n)) felter.set(n, []); felter.get(n).push([...t, rnd(), rnd(), rnd()]); }
  const aebler = !S.aften && S.aebler !== false, bark = mat({ map: T.barkBillede(), color: 0x6e5a48 }), gloed = S.aften ? 0x000000 : S.gloed ?? 0x243a12;
  const bar = S.aarstid === 'vinter', blad = seed => { const nk = bar && seed !== 27 && seed !== 28 && seed !== 24, k = T.bladBillede(seed, seed === 26 && aebler, nk); return { m: mat({ map: k, alphaTest: nk ? 0.32 : 0.5, side: THREE.DoubleSide, emissive: gloed }), dyb: new THREE.MeshDepthMaterial({ map: k, alphaTest: nk ? 0.32 : 0.5, side: THREE.DoubleSide }) }; };
  const dybde = lille ? 1 : 2, SLAGS = [['loev', 21], ['loev', 22], ['loev', 23], ['busk', 24], ['poppel', 25], ['loev', 26], ['gran', 27], ['fyr', 28]].map(([form, seed]) => ({ ...enhed(bygTrae(seed, form, form === 'poppel' ? dybde : Math.min(dybde, seed === 26 ? 1 : 2))), ...blad(seed), busk: form === 'busk' }));
  const FJERN = [[enhed(bygTrae(31, 'busk')), SLAGS[3]], [enhed(bygTrae(32, 'busk')), SLAGS[5]], [enhed(bygTrae(33, 'gran')), SLAGS[6]], [enhed(bygTrae(35, 'fyr')), SLAGS[7]]]; // set langt fra: almindelige træer, æbletræer, graner og fyrretræer; om vinteren er buskene for sig, så kun træerne er nøgne
  if (bar) { FJERN[0][1] = SLAGS[0]; FJERN.push([enhed(bygTrae(34, 'busk')), SLAGS[3]]); }
  const slagsAf = t => t[4] === 1 ? 3 : t[4] === 2 ? 4 : t[4] === 3 ? 5 : t[4] === 4 ? 6 : t[4] === 5 ? 7 : Math.floor(t[5] * 3);
  const net = (geo, m, liste, farvet) => { const n = new THREE.InstancedMesh(geo, m, liste.length);
    liste.forEach((t, i) => { dummy.position.set(t[0], 0.9, t[1]); dummy.quaternion.setFromAxisAngle(akse, t[5] * 6.283); const b = t[2] * (0.92 + t[6] * 0.2); dummy.scale.set(b, t[3] * op * (0.94 + t[7] * 0.12), b); dummy.updateMatrix(); n.setMatrixAt(i, dummy.matrix);
      if (farvet) n.setColorAt(i, farve.setHex(t[4] === 2 ? F.poppel : t[4] === 3 && F.frugt ? F.frugt : t[4] === 4 ? (bar ? 0x587062 : S.aften ? 0x24463a : 0x2f6a3c) : t[4] === 5 ? (bar ? 0x5f7464 : S.aften ? 0x2a4a3c : 0x3f7a48) : F.trae[Math.floor(t[6] * 4)]).multiplyScalar(1.45 + t[7] * 0.3)); });
    n.layers.set(1); n.computeBoundingSphere(); return n; }; // lag 1: træerne tegnes ikke med i spejlbilledet i vandet
  const alle = [...felter].map(([n, liste]) => { const [a, b] = n.split(',').map(Number), f = { x: (a + 0.5) * FELT, z: (b + 0.5) * FELT, liste, naer: null, fjern: new THREE.Group(), er: false };
    FJERN.forEach(([geo, s], i) => { const l = liste.filter(t => (t[4] === 3 ? 1 : t[4] === 4 ? 2 : t[4] === 5 ? 3 : t[4] === 1 && bar ? 4 : 0) === i); if (!l.length) return; const m = net(geo.blade, s.m, l, true); m.castShadow = true; m.customDepthMaterial = s.dyb; f.fjern.add(m); });
    gruppe.add(f.fjern); return f; });
  const bygNaer = f => { const g = new THREE.Group(); SLAGS.forEach((s, i) => { const l = f.liste.filter(t => slagsAf(t) === i); if (!l.length) return; g.add(net(s.blade, s.m, l, true)); if (!s.busk) g.add(net(s.gren, bark, l, false)); }); gruppe.add(g); return g; };
  return { gruppe, antal: traeer.length,
    // Kaldes for hvert billede: bytter felterne nær kameraet ud med de fine træer. Højst to nye felter pr. billede, så det ikke hakker.
    opdater(kamera, alleNu) { let nye = 0; for (const f of alle) { const d = Math.hypot(kamera.position.x - f.x, kamera.position.y, kamera.position.z - f.z), skal = d < RAD * (f.er ? 1.12 : 1); if (skal === f.er) continue; if (skal && !f.naer) { if (!alleNu && nye >= 2) continue; f.naer = bygNaer(f); nye++; } f.er = skal; f.fjern.visible = !skal; f.naer.visible = skal; } } };
}
