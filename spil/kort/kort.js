// Selve 3D-kortet i Askør og Lilleørs univers: øerne, vandet, himlen, turen ned gennem skyerne og kameraet.
// Alt tegnes ud fra data.json (kyst, grundrids, veje, marker, plantager, hegn og steder i meter), som data.py laver.
// x = øst, z = syd, y = op. Farver og lys står i stilarter.js. Det, man trykker på og læser, står i kilde.js.
import * as THREE from 'three';
import { lavStyring } from './styring.js';
import { Water } from 'three/addons/objects/Water.js';
import { STILARTER, medAarstid, HULE } from './stilarter.js';
import * as T from './tekstur.js';
import { bygSkov, pakUd } from './skov.js';
import { bygHuse } from './huse.js';
import { bygHavn, iHavn } from './havn.js';
import { bygTing, vejbaand, bygDige } from './ting.js';
import { bygHule, huleTraeer, bygFigurer, bygHeste, bygSurfere } from './dyr.js';
import { Efterbehandling } from './film.js';

import data from './data.json';
import set from './set.json';
import traer from './traer.json';

// ---------- små hjælpere ----------
function tilfaeldig(seed) { // fast rækkefølge, så kortet er ens hver gang
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function iPolygon(x, z, r) {
  let inde = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const a = r[i], b = r[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) inde = !inde;
  }
  return inde;
}
function areal(r) { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(s / 2); }
function kasse(r) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } return [x0, x1, z0, z1]; }
// Mindste rektangel om et grundrids: centrum, lang akse, halve længder.
function rektangel(r) {
  let bedst = null;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length]; let ux = b[0] - a[0], uz = b[1] - a[1]; const l = Math.hypot(ux, uz); if (l < 0.5) continue; ux /= l; uz /= l;
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const p of r) { const u = p[0] * ux + p[1] * uz, v = -p[0] * uz + p[1] * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const A = (u1 - u0) * (v1 - v0);
    if (!bedst || A < bedst.A) bedst = { A, ux, uz, u0, u1, v0, v1 };
  }
  let { ux, uz, u0, u1, v0, v1, A } = bedst;
  let a = (u1 - u0) / 2, b = (v1 - v0) / 2; const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2;
  const cx = cu * ux - cv * uz, cz = cu * uz + cv * ux;
  let vx = -uz, vz = ux;
  if (b > a) { [a, b] = [b, a]; [ux, uz, vx, vz] = [vx, vz, -ux, -uz]; }
  return { cx, cz, ux, uz, vx, vz, a, b, A };
}
// Det, der er set på skråfotos (set.json), lægges oven på kortdata: hvad der gror på markerne, vejenes bredde og belægning, nye veje og vandhuller.
const SLAGS = { korn: 'farmland', jord: 'farmland', graes: 'meadow', plantage: 'orchard', brak: 'brak' };
for (const m of set.marker) { const felt = { c: SLAGS[m.slags] || 'meadow', valg: m.slags === 'korn' ? 0 : m.slags === 'jord' ? 1 : undefined, v: m.retning == null ? undefined : (m.retning - 90) * Math.PI / 180, raekke: m.raekke };
  if (m.r) data.arealer.push({ ...felt, r: m.r }); else { const a = data.arealer.filter(a => a.c !== 'residential' && iPolygon(m.p[0], m.p[1], a.r)).sort((x, y) => areal(x.r) - areal(y.r))[0]; if (a) Object.assign(a, felt); } }
if (set.traer.figen) for (const a of data.arealer) if (a.figen) a.r = set.traer.figen;
const vejVed = p => { let bedst = null; for (const q of data.veje) { if (q.s !== 'road') continue; for (let i = 0; i < q.p.length - 1; i++) { const a = q.p[i], c = q.p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1]); if (d < 25 && (!bedst || d < bedst.d)) bedst = { d, q }; } } return bedst && bedst.q; };
{ const fund = set.veje.map(v => [v, vejVed(v.p)]), ret = set.veje_ret.map(v => [v, vejVed(v.p)]); // slå alle op, før noget flyttes
  for (const [v, q] of fund) if (q && v.til) { // kun stykket mellem p og "til" får den belægning: del vejen i to dér
    const naer = e => q.p.reduce((b, p, i) => Math.hypot(p[0] - e[0], p[1] - e[1]) < Math.hypot(q.p[b][0] - e[0], q.p[b][1] - e[1]) ? i : b, 0), i = naer(v.til), foran = naer(v.p) < i, rest = { ...q, overflade: v.overflade === 'asfalt' ? 'grus' : q.overflade, p: foran ? q.p.slice(i) : q.p.slice(0, i + 1) }; q.p = foran ? q.p.slice(0, i + 1) : q.p.slice(i); if (rest.p.length > 1) data.veje.push(rest); }
  for (const f of fund) if (!f[0].til) f[1] = vejVed(f[0].p); // efter delingen kan punktet høre til det andet stykke
  for (const [v, q] of fund) if (q) { if (v.vaek) q.s = 'vaek'; else Object.assign(q, { overflade: v.overflade, bredde: v.bredde }); }
  for (const [v, q] of ret) if (q) { // skift stykket mellem de to punkter, der ligger nærmest den nye linjes ender
    const naer = e => q.p.reduce((b, p, i) => Math.hypot(p[0] - e[0], p[1] - e[1]) < Math.hypot(q.p[b][0] - e[0], q.p[b][1] - e[1]) ? i : b, 0); let a = naer(v.ny[0]), b = naer(v.ny.at(-1)), l = v.ny; if (a > b) { [a, b] = [b, a]; l = l.slice().reverse(); } q.p = [...q.p.slice(0, a), ...l, ...q.p.slice(b + 1)]; } }
for (const v of set.veje_ny) data.veje.push({ ...v, s: 'road' });
{ // vandhuller, der er set bedre på fotos, erstatter kortdatas; og kysten får nye punkter dér, hvor den har flyttet sig
  const midt = r => r.reduce((m, p) => [m[0] + p[0] / r.length, m[1] + p[1] / r.length], [0, 0]), nye = set.vand.map(midt).concat(set.vand_vaek);
  data.soer = data.soer.filter(r => { const m = midt(r); return !nye.some(n => Math.hypot(n[0] - m[0], n[1] - m[1]) < 14 || iPolygon(n[0], n[1], r)); }).concat(set.vand); data.mole.push(...set.moler);
  for (const ny of set.kyst) { let bedst = null; for (const l of data.land) { const r = l[0], naer = e => r.reduce((b, p, i) => Math.hypot(p[0] - e[0], p[1] - e[1]) < Math.hypot(r[b][0] - e[0], r[b][1] - e[1]) ? i : b, 0), a = naer(ny[0]), b = naer(ny.at(-1)), d = Math.hypot(r[a][0] - ny[0][0], r[a][1] - ny[0][1]) + Math.hypot(r[b][0] - ny.at(-1)[0], r[b][1] - ny.at(-1)[1]); if (!bedst || d < bedst.d) bedst = { l, a, b, d }; }
    let { l, a, b } = bedst, r = l[0], n = ny; if (a > b) { [a, b] = [b, a]; n = ny.slice().reverse(); } const gennem = b - a <= r.length / 2; l[0] = gennem ? [...r.slice(0, a), ...n, ...r.slice(b + 1)] : [...n.slice().reverse(), ...r.slice(a + 1, b)]; } }
const LAND = data.land.map(l => l[0]), I_HAVN = p => !p || iHavn(p[0], p[1]), VEJE = data.veje.map(v => v.s !== 'road' ? v : { ...v, p: v.p.filter((p, i, l) => !I_HAVN(p) || !I_HAVN(l[i - 1]) || !I_HAVN(l[i + 1])) }).filter(v => v.p.length > 1); // havnens egne veje og broer står i havn.js
const paaLand = (x, z) => LAND.some(r => iPolygon(x, z, r));

// Huse og træer er en anelse højere end i virkeligheden, så de kan ses fra luften. 1 = helt som i virkeligheden.
const OP = location.search.includes('op=1') ? 1 : 1.15; // op=1 bruges, når kortet holdes op mod et skråfoto

// ---------- det, der er ens i alle stilarter, regnes ud én gang ----------
// Bebyggede områder i kortdata: sommerhusområdet Askø Strandvig (mørke træhuse) og landsbyerne (hvide og gule huse med røde tage).
const BEBYGGET = data.arealer.filter(a => a.c === 'residential').map(a => a.r);
const SH = (data.steder.find(s => s.id === 'sommerhusomraadet') || { p: [575, 705] }).p;
const erSommerhus = r => { const [x0, x1, z0, z1] = kasse(r); return Math.hypot((x0 + x1) / 2 - SH[0], (z0 + z1) / 2 - SH[1]) < 800; };
const SOMMERHUS = BEBYGGET.filter(erSommerhus), LANDSBY = BEBYGGET.filter(r => !erSommerhus(r));
// Grundridsene fra kortdata, rettet med det, der er set på skråfotos (set.json): husene kan have nye mål, nye længer (del = hovedhusets nummer) eller være væk.
const HUSE = data.bygninger.map((b, i) => set.vaek.includes(i) ? null : ({ ...b, nr: i, s: set.huse[i], r: (set.huse[i] || {}).r || b.r })).filter(Boolean).concat(set.nye.map(n => ({ r: n.r, s: n, c: '' }))).map((b, i) => {
  const o = rektangel(b.r), A = areal(b.r), rnd = tilfaeldig(1000 + (b.nr ?? i + 500));
  return { r: b.r, o, A, fyld: A / o.A, kirke: b.c === 'church', nr: b.nr, tank: b.c === 'slurry_tank', m: b.m, s: b.s, sommerhus: SOMMERHUS.some(r => iPolygon(o.cx, o.cz, r)), t: [rnd(), rnd(), rnd(), rnd()] };
});
for (const h of HUSE) if (h.s && h.s.del != null) h.far = HUSE.find(f => f.nr === h.s.del);

// Træer, hække og hegn: [x, z, kronens bredde, højde, slags] i meter. De står, hvor de gør i virkeligheden (se skov.js).
// Slags 0 = løvtræ (og figentræ, lavt og bredt), 1 = busk eller hæk, 2 = poppel, 3 = æbletræ
const TRAEER = (() => {
  const rnd = tilfaeldig(7), PL = data.arealer.filter(a => a.c === 'orchard').map(a => ({ r: a.r, k: kasse(a.r) }));
  const iHus = (x, z) => HUSE.some(h => Math.abs((x - h.o.cx) * h.o.ux + (z - h.o.cz) * h.o.uz) < h.o.a + 2 && Math.abs((x - h.o.cx) * h.o.vx + (z - h.o.cz) * h.o.vz) < h.o.b + 2);
  const iPlantage = (x, z) => PL.some(({ r, k }) => x > k[0] && x < k[1] && z > k[2] && z < k[3] && iPolygon(x, z, r)); // her står æbletræerne i rækker (længere nede)
  const hulP = (q => q && [q.p[0] + HULE[0], q.p[1] + HULE[1]])(data.steder.find(q => q.id === 'lilleoe-plantagerne'));
  const ud = pakUd(traer).filter(t => paaLand(t[0], t[1]) && !(t[3] < 5 && iPlantage(t[0], t[1])) && !set.traer.vaek.some(r => iPolygon(t[0], t[1], r)) && !set.traer.enkelt.some(q => Math.abs(q[0] - t[0]) + Math.abs(q[1] - t[1]) < 0.8) && !(hulP && Math.hypot((t[0] - hulP[0]) / 1.2, t[1] - hulP[1] - 5) < 29));
  // Rettet efter skråfotos: hvad der er fældet (vaek), hvilken slags træer der står et sted, og læhegn, som højdekortet har misset
  { const NR = { loev: 0, birk: 0, pil: 0, figen: 0, busk: 1, slaaen: 1, poppel: 2, aeble: 3, frugt: 3, gran: 4, fyr: 5 }, bredde = (h, s) => s === 'poppel' ? 3.4 : s === 'birk' ? h * 0.46 : s === 'figen' ? h * 1.35 : s === 'pil' ? h * 0.85 : s === 'busk' || s === 'slaaen' ? Math.max(1.8, h * 0.95) : s === 'fyr' ? Math.min(h * 0.5, 7) : s === 'gran' ? h * 0.42 : Math.min(h * 0.72, 7.5);
    for (const q of set.traer.slags) for (const t of ud) if (t[3] >= 5 && iPolygon(t[0], t[1], q.r)) { t[4] = NR[q.slags]; if (q.slags === 'poppel') t[2] = Math.min(t[2], 4); if (q.slags === 'gran') t[2] = Math.min(t[2], t[3] * 0.48); }
    for (const [x, z, h, s] of set.traer.nye) if (paaLand(x, z)) ud.push([x, z, bredde(h, s), h, NR[s] ?? 0]);
    for (const q of set.traer.raekker) for (let i = 0, rest = 0; i < q.linje.length - 1; i++) { const a = q.linje[i], b = q.linje[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = rest; for (; d < L; d += q.afstand) { const h = q.hoejde * (0.86 + rnd() * 0.28), x = a[0] + (b[0] - a[0]) * d / L + rnd() * 0.8 - 0.4, z = a[1] + (b[1] - a[1]) * d / L + rnd() * 0.8 - 0.4; if (!iHus(x, z)) ud.push([x, z, bredde(h, q.slags) * (0.9 + rnd() * 0.2), h, NR[q.slags] ?? 0]); } rest = d - L; } }
  // poplerne på Lilleø står tæt på begge sider af vejen fra dæmningen op til krydset
  { const v = vejVed([-608, -1250]); if (v) for (const t of ud) if (t[3] > 6 && v.p.some((a, i) => { const b = v.p[i + 1]; if (!b) return false; const dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((t[0] - a[0]) * dx + (t[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * k - t[0], a[1] + dz * k - t[1]) < 9; })) { t[4] = 2; t[2] = Math.min(t[2], 4); } }
  const paaVej = (x, z) => data.veje.some(v => v.s === 'road' && v.p.some((a, i) => { const b = v.p[i + 1]; if (!b || Math.min(a[0], b[0]) - 5 > x || Math.max(a[0], b[0]) + 5 < x || Math.min(a[1], b[1]) - 5 > z || Math.max(a[1], b[1]) + 5 < z) return false; const dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * k - x, a[1] + dz * k - z) < 4.5; }));
  // æbletræer i rækker i plantagerne (med en lysning omkring hulen)
  const hulen = (q => q && [q.p[0] + HULE[0], q.p[1] + HULE[1]])(data.steder.find(q => q.id === 'lilleoe-plantagerne'));
  const FELTER = data.arealer.filter(a => ['orchard', 'meadow', 'farmland', 'brak'].includes(a.c)).map(a => ({ a, k: kasse(a.r) })), oeverst = (x, z) => { for (let i = FELTER.length - 1; i >= 0; i--) { const { a, k } = FELTER[i]; if (x > k[0] && x < k[1] && z > k[2] && z < k[3] && iPolygon(x, z, a.r)) return a; } }; // ligger to marker oven på hinanden, gælder den øverste
  for (const a of data.arealer) {
    if (a.c !== 'orchard') continue; const o = rektangel(a.r), tyk = a.raekke && a.raekke < 7, trin = tyk ? 2.6 : 6.6, raekke = a.raekke || 8.4; // smalle rækker med små træer tæt på hinanden, hvor fotoet viser det
    if (a.figen && set.traer.figen) continue; // figenbuskene er sat én for én efter fotos
    if (a.figen) { for (let u = -o.a; u <= o.a; u += 8.5) for (let v = -o.b + 4; v <= o.b; v += raekke) { const x = o.cx + u * o.ux + v * o.vx, z = o.cz + u * o.uz + v * o.vz; if (iPolygon(x, z, a.r) && !iHus(x, z)) { ud.push([x, z, 5.6 + rnd(), 3 + rnd() * 0.8, 0]); } } continue; } // figenplantagen bag Askø-Krukken: lave, brede træer i rækker
    // rækkerne går den vej, de gør på luftfotoet (a.v); ellers langs markens længste side
    const ux = a.v == null ? o.ux : Math.cos(a.v), uz = a.v == null ? o.uz : Math.sin(a.v), R = Math.hypot(o.a, o.b);
    for (let v = -R; v <= R; v += raekke) for (let u = -R; u <= R; u += trin) { const x = o.cx + u * ux - v * uz + rnd() * 0.6, z = o.cz + u * uz + v * ux + rnd() * 0.6; if (iPolygon(x, z, a.r) && oeverst(x, z) === a && !iHus(x, z) && !paaVej(x, z) && !(hulen && Math.hypot((x - hulen[0]) / 1.2, z - hulen[1] - 5) < 29)) ud.push(tyk ? [x, z, 2.5 + rnd() * 0.5, 2.7 + rnd() * 0.6, 3] : [x, z, 4.4 + rnd() * 1.1, 3.4 + rnd() * 0.9, 3]); }
  }
  if (hulen) ud.push(...huleTraeer(hulen));
  return ud;
})();
// Hestene går i de to folde ved Gosmers gård (Østerhoved). Faste pladser: [x, z, retning]
const HESTE = [[1140, 868, 0.6], [1146, 873, 2.4], [1131, 893, -0.5], [1162, 889, 3.6], [1183, 752, 1.2], [1152, 903, 5.2], [1176, 757, 4]];

const SURF = [860, 270]; // midten af det vand, surferne krydser på
const FAERGERUTE = (data.veje.find(v => v.s === 'water') || { p: [[-694, 1501], [-2867, 751]] }).p.slice().reverse(); // fra havnen og ud

// ---------- geometri-byggeklodser ----------
class Samler { // samler trekanter med farve og mønster-koordinater i ét net
  constructor() { this.p = []; this.c = []; this.u = []; this.farve = new THREE.Color(1, 1, 1); }
  saet(hex, lys = 1) { this.farve.setHex(hex).multiplyScalar(lys); return this; }
  tri(a, b, c, ua = [0, 0], ub = [1, 0], uc = [1, 1]) { this.p.push(...a, ...b, ...c); this.u.push(...ua, ...ub, ...uc); for (let i = 0; i < 3; i++) this.c.push(this.farve.r, this.farve.g, this.farve.b); }
  firkant(a, b, c, d, uv = [0, 0, 1, 1]) { const [u0, v0, u1, v1] = uv; this.tri(a, b, c, [u0, v0], [u1, v0], [u1, v1]); this.tri(a, c, d, [u0, v0], [u1, v1], [u0, v1]); }
  net(materiale) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.computeVertexNormals(); return new THREE.Mesh(g, materiale); }
}
function boks(Sm, cx, cy, cz, lx, ly, lz, v) { // en kasse, drejet v om lodret
  const c = Math.cos(v), s = Math.sin(v), P = (x, y, z) => [cx + x * c - z * s, cy + y, cz + x * s + z * c], h = [lx / 2, ly / 2, lz / 2];
  for (const [ax, sg] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) { const k = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const q = [0, 0, 0]; q[ax] = sg * h[ax]; q[(ax + 1) % 3] = i * h[(ax + 1) % 3]; q[(ax + 2) % 3] = j * h[(ax + 2) % 3]; return P(q[0], q[1], q[2]); }); Sm.firkant(k[0], k[1], k[2], k[3]); }
}
function flade(ring, y) { // en vandret flade ud fra en ring af [x, z]
  const s = new THREE.Shape(ring.map(p => new THREE.Vector2(p[0], -p[1])));
  const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g;
}
function saml(geos) { // slår flere flader sammen til én
  const p = [], uv = []; for (const g of geos) { const gi = g.index ? g.toNonIndexed() : g; p.push(...gi.attributes.position.array); uv.push(...gi.attributes.uv.array); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
function baand(S, pts, hb, y) { // en vej som et fladt bånd
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 0.01) continue; const nx = -(b[1] - a[1]) / d * hb, nz = (b[0] - a[0]) / d * hb;
    S.firkant([a[0] + nx, y, a[1] + nz], [b[0] + nx, y, b[1] + nz], [b[0] - nx, y, b[1] - nz], [a[0] - nx, y, a[1] - nz]);
    // lille firkant i knækket, så båndet ikke får huller
    S.firkant([b[0] - hb, y, b[1] - hb], [b[0] + hb, y, b[1] - hb], [b[0] + hb, y, b[1] + hb], [b[0] - hb, y, b[1] + hb]);
  }
}
function skraaning(S, ring, breddeVed, yTop, yBund) { // strand: skrå kant hele vejen rundt om en ø
  const n = ring.length, nor = [];
  let udad = 1; { const a = ring[0], b = ring[1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (iPolygon((a[0] + b[0]) / 2 + (b[1] - a[1]) / d * 0.5, (a[1] + b[1]) / 2 - (b[0] - a[0]) / d * 0.5, ring)) udad = -1; }
  for (let i = 0; i < n; i++) { const p = ring[(i + n - 1) % n], q = ring[i], r = ring[(i + 1) % n]; let x = (q[1] - p[1]) + (r[1] - q[1]), z = -(q[0] - p[0]) - (r[0] - q[0]); const l = Math.hypot(x, z) || 1; nor.push([x / l * udad, z / l * udad]); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = ring[i], b = ring[j]; S.firkant([a[0], yTop, a[1]], [b[0], yTop, b[1]], [b[0] + nor[j][0] * breddeVed(b), yBund, b[1] + nor[j][1] * breddeVed(b)], [a[0] + nor[i][0] * breddeVed(a), yBund, a[1] + nor[i][1] * breddeVed(a)]); }
}

function laerred(str, tegn) { const c = document.createElement('canvas'); c.width = c.height = str; tegn(c.getContext('2d'), str); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const blødPlet = (g, x, y, r, farve, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${farve},${a})`); gr.addColorStop(1, `rgba(${farve},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
const fastPlet = (g, x, y, r, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.55, `rgba(255,255,255,${a * 0.8})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
// ---------- scenen ----------
const laerredEl = document.getElementById('kort'), rod = laerredEl.dataset.rod || '';
const lille = Math.min(innerWidth, innerHeight) < 600;
const renderer = new THREE.WebGLRenderer({ canvas: laerredEl, antialias: true, preserveDrawingBuffer: location.search.includes('proeve'), powerPreference: 'high-performance' });
// Tæthed: højst 4,4 mio. punkter i alt. I et stort vindue på en Retina-skærm er det antallet af punkter, der koster tid, ikke husene og træerne.
const taethed = loft => Math.min(devicePixelRatio || 1, loft, Math.max(1, Math.sqrt(4.4e6 / (innerWidth * innerHeight))));
let taethedLoft = lille ? 1.75 : 2; renderer.setPixelRatio(taethed(taethedLoft));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const kamera = new THREE.PerspectiveCamera(38, 1, 20, 90000); kamera.layers.enable(1);
const styr = lavStyring(kamera, laerredEl, (az, el) => retning(az, el)); // fri flyvning: træk, zoom, drej (se styring.js)
const OEMIDTE = new THREE.Vector3(120, 0, -60), MIDTE = OEMIDTE.clone();

const solSkygge = new THREE.Vector3();
const film = lille ? null : new Efterbehandling(renderer); // telefoner får den lette udgave uden efterbehandling
let scene, S, levende = {}, slut = { pos: new THREE.Vector3(), afstand: 4000, az: 0, el: 0 };
const retning = (az, el) => { const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el); return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };

function ryd() { if (!scene) return; scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => { for (const k in x) if (x[k] && x[k].isTexture) x[k].dispose(); x.dispose(); }); }); }

function byg(stil) {
  ryd(); S = stil; levende = {};
  const F = S.farver, hx = S.hx, rnd = tilfaeldig(99);
  scene = new THREE.Scene();
  renderer.toneMapping = S.tone === 'aces' ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping; renderer.toneMappingExposure = S.eksponering;
  scene.fog = new THREE.FogExp2(S.dis.farve, 0.0001);
  const solRetning = retning(S.sol.az, S.sol.el); solSkygge.set(solRetning.x / solRetning.y, 0, solRetning.z / solRetning.y);

  // himmel
  const hs = S.himmel, eg = hs.efterglod;
  // Himlen er en stor kugle om kameraet. Den bygger på three.js' eget materiale, så den får præcis samme farvebehandling som disen.
  const hm = new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false });
  hm.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { hTop: { value: new THREE.Color(hs.top) }, hHor: { value: new THREE.Color(S.dis.farve) }, hE: { value: hs.exp }, hSol: { value: solRetning }, hSolFarve: { value: new THREE.Color(S.sol.farve) }, hGloed: { value: hs.gloed }, hGloedP: { value: hs.gloedP }, hSkive: { value: hs.skive }, hEg: { value: eg ? retning(eg.az, 0) : new THREE.Vector3(0, 1, 0) }, hEgFarve: { value: new THREE.Color(eg ? eg.farve : 0) }, hEgStyrke: { value: eg ? eg.styrke : 0 } });
    sh.vertexShader = 'varying vec3 hR;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n hR = position;');
    sh.fragmentShader = 'varying vec3 hR; uniform vec3 hDis, hTop, hHor, hSol, hSolFarve, hEg, hEgFarve; uniform float hE, hGloed, hGloedP, hSkive, hEgStyrke;\n' + sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', `vec3 hd = normalize(hR); float hh = clamp(hd.y, 0.0, 1.0); float ht = pow(smoothstep(0.012, 1.0, hh), hE); vec3 hc = mix(hHor, hTop, ht);
      float hs = max(dot(hd, hSol), 0.0); hc += hSolFarve * (pow(hs, hGloedP) * hGloed + smoothstep(0.9994, 0.9998, hs) * hSkive);
      float ha = max(dot(normalize(vec3(hd.x, 0.0, hd.z)), hEg), 0.0); hc = mix(hc, hEgFarve, pow(ha, 3.0) * pow(1.0 - hh, 9.0) * hEgStyrke * smoothstep(0.012, 0.07, hh));
      vec4 diffuseColor = vec4(hc, 1.0);`)
      // three.js lægger dis på til allersidst (efter farveomsætningen). Himlen gør det samme ved horisonten, så vand og himmel går i ét.
      .replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n gl_FragColor.rgb = mix(hDis, gl_FragColor.rgb, smoothstep(0.0, 0.11, hd.y));');
    sh.uniforms.hDis = hDis;
  };
  const disLin = new THREE.Color(S.dis.farve), disSkaerm = disLin.clone().convertLinearToSRGB(), hDis = { value: disSkaerm };
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(60000, 32, 20), hm);
  himmel.onBeforeRender = (r) => { hDis.value = r.getRenderTarget() ? disLin : disSkaerm; hm.uniformsNeedUpdate = true; };
  himmel.frustumCulled = false; scene.add(himmel); levende.himmel = himmel;

  // lys
  scene.add(new THREE.HemisphereLight(S.himmellys.op, S.himmellys.ned, S.himmellys.styrke));
  const sol = new THREE.DirectionalLight(S.sol.farve, S.sol.styrke); sol.position.copy(solRetning).multiplyScalar(6000).add(MIDTE); sol.target.position.copy(MIDTE); scene.add(sol, sol.target);
  sol.castShadow = true; const sk = sol.shadow; sk.mapSize.set(lille ? 2048 : 4096, lille ? 2048 : 4096); sk.camera.left = -2500; sk.camera.right = 2500; sk.camera.top = 2500; sk.camera.bottom = -2500; sk.camera.near = 500; sk.camera.far = 12000; sk.bias = -0.0004; sk.normalBias = 0.6; sk.intensity = S.skygger; sk.radius = S.billedbog ? 4 : 1.6;

  // vand
  const vand = new Water(new THREE.CircleGeometry(60000, 48), { textureWidth: lille ? 512 : 1024, textureHeight: lille ? 512 : 1024, waterNormals: T.boelgeNormaler(S.vand.boelge), sunDirection: solRetning.clone(), sunColor: S.vand.sol, waterColor: S.vand.farve, distortionScale: S.vand.krus, fog: true });
  vand.rotation.x = -Math.PI / 2; vand.material.uniforms.size.value = S.vand.str; vand.material.fragmentShader = vand.material.fragmentShader.replace('float reflectance = 0.02 + 0.98 *', `float reflectance = ${S.vand.spejl.toFixed(3)} + ${(1 - S.vand.spejl).toFixed(3)} *`); scene.add(vand); levende.vand = vand;
  // På langsomme skærme tegnes spejlbilledet i vandet kun hver anden gang (se maal længere nede). Det ses ikke, men sparer næsten en hel tegning.
  { const spejl = vand.onBeforeRender; let nr = 0; vand.onBeforeRender = function (...a) { if (spejlHver > 1 && nr++ % spejlHver) return; spejl.apply(this, a); }; }

  // lavt vand langs kysten
  const KX = -420, KZ = -110, KS = 6600, px = 2048, tilPx = p => [(p[0] - KX + KS / 2) / KS * px, (p[1] - KZ + KS / 2) / KS * px];
  const lav = laerred(px, g => { g.lineJoin = g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,0.06)'; g.fillStyle = `rgba(${S.lavvande.farve},0.5)`; for (let b = 150; b > 0; b -= 3) for (const r of LAND) { g.lineWidth = b * (KS < 1 ? 1 : 1); g.beginPath(); r.forEach((p, i) => { const q = tilPx(p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.stroke(); } });
  // Lavvandet tegnes med sit eget lille program: lys farve ind mod land, og skum, der ruller ind i striber og brydes af støj.
  const stoejT = T.somTekstur(T.stoejBillede(256, 9, 1.2, 8), true);
  const lavMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { kyst: { value: null }, stoej: { value: null }, lav: { value: new THREE.Color(`rgb(${S.lavvande.farve})`) }, skum: { value: new THREE.Color(S.aften ? 0xaab8e0 : 0xffffff) }, alfa: { value: S.lavvande.alfa * 1.5 }, skumStyrke: { value: S.billedbog ? 0.55 : 0.9 }, tid: { value: 0 } }]),
    vertexShader: `varying vec2 vUv; varying vec2 vW;
      #include <common>
      #include <fog_pars_vertex>
      void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D kyst, stoej; uniform vec3 lav, skum; uniform float alfa, skumStyrke, tid; varying vec2 vUv; varying vec2 vW;
      #include <common>
      #include <fog_pars_fragment>
      void main(){ float a = texture2D(kyst, vUv).a; float n = texture2D(stoej, vW * 0.0035 + tid * 0.006).r; float n2 = texture2D(stoej, vW * 0.013 - tid * 0.011).g;
        // kystbilledet er tegnet som 50 streger oven på hinanden; ud fra hvor tæt det er, fås afstanden til land i meter
        float d = (150.0 - 3.0 * log(max(1.0 - a, 0.0001)) / log(0.94)) * 0.5 * 3.22;
        float naer = 1.0 - smoothstep(12.0, 85.0, d);
        float boelge = sin(d * 0.2 + tid * 0.8 - n * 7.0); float striber = smoothstep(0.7, 0.97, boelge) * naer * smoothstep(0.38, 0.7, n2);
        float rand = (1.0 - smoothstep(2.0, 13.0, d)) * (0.45 + 0.55 * n2);
        float s = clamp(striber * 0.7 + rand, 0.0, 1.0) * skumStyrke * step(0.002, a);
        gl_FragColor = vec4(mix(lav, skum, s), max(exp(-d / 95.0) * alfa * (1.0 - smoothstep(140.0, 232.0, d)), s));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
  lavMat.uniforms.kyst.value = lav; lavMat.uniforms.stoej.value = stoejT; levende.lav = lavMat;
  const lavNet = new THREE.Mesh(new THREE.PlaneGeometry(KS, KS), lavMat); lavNet.rotation.x = -Math.PI / 2; lavNet.position.set(KX, 0.15, KZ); lavNet.renderOrder = -3; lavNet.layers.set(1); scene.add(lavNet);

  // øerne: strand, land, marker
  const mat = (o) => new THREE.MeshLambertMaterial(o);
  const kant = new Samler().saet(F.sand);
  // langs diget er der ingen strand, kun en stenkant lige ned i vandet
  const vedDige = (x, z) => (set.dige || []).some(d => d.p.some((a, i) => { const b = d.p[i + 1]; if (!b) return false; const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < 14; }));
  for (const r of LAND) skraaning(kant, r, p => iHavn(p[0], p[1]) ? 0.8 : vedDige(p[0], p[1]) ? 0.1 : 9, 1.0, -0.8);
  for (const d of set.dige || []) bygDige({ d, G: kant, eng: F.eng, S });
  // dæmningen: veje, der går over vand, får en stensætning under sig
  for (const v of VEJE) { if (v.s !== 'road' || !v.p.some(p => !paaLand(p[0], p[1]))) continue; kant.saet(F.sand, 0.86); for (let i = 0; i < v.p.length - 1; i++) { const a = v.p[i], b = v.p[i + 1]; if (paaLand(a[0], a[1]) && paaLand(b[0], b[1])) continue; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, nz = (b[0] - a[0]) / d; const P = (p, k, y) => [p[0] + nx * k, y, p[1] + nz * k]; kant.firkant(P(a, 5, 1.1), P(b, 5, 1.1), P(b, -5, 1.1), P(a, -5, 1.1)); kant.firkant(P(a, 5, 1.1), P(b, 5, 1.1), P(b, 11, -0.7), P(a, 11, -0.7)); kant.firkant(P(a, -5, 1.1), P(b, -5, 1.1), P(b, -11, -0.7), P(a, -11, -0.7)); } }
  const kantNet = kant.net(mat({ vertexColors: true, side: THREE.DoubleSide })); kantNet.receiveShadow = true; scene.add(kantNet);
  // Ét malet terræn (tekstur.js): marker med plovspor, græs, sand, veje og skygge under træer og huse.
  const TS = 3560, TX0 = 135 - TS / 2, TZ0 = -105 - TS / 2;
  const jord = T.malLand({ px: lille ? 2048 : 4096, x0: TX0, z0: TZ0, str: TS, land: LAND, arealer: data.arealer, skov: data.skov, veje: VEJE, huse: HUSE, traeer: TRAEER, strand: set.strand, F, billedbog: S.billedbog, rektangel });
  const landGeo = saml(LAND.map(r => flade(r, 1.0))); { const lp = landGeo.attributes.position, lu = landGeo.attributes.uv; for (let i = 0; i < lp.count; i++) lu.setXY(i, (lp.getX(i) - TX0) / TS, 1 - (lp.getZ(i) - TZ0) / TS); }
  const landNet = new THREE.Mesh(landGeo, mat({ map: jord })); landNet.receiveShadow = true; scene.add(landNet);
  if (data.soer.length) scene.add(new THREE.Mesh(saml(data.soer.map(r => flade(r, 1.06))), new THREE.MeshStandardMaterial({ color: new THREE.Color(F.soe).lerp(new THREE.Color(S.vand.farve), 0.35).lerp(new THREE.Color(S.aften ? 0x2f4644 : 0x9fb5ae), S.aften ? 0.88 : 0.5), roughness: 0.22, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })));

  // veje, stier og moler
  const vej = new Samler();
  for (const v of VEJE) { if (v.s !== 'road') continue; for (let i = 0; i < v.p.length - 1; i++) { const a = v.p[i], b = v.p[i + 1]; if (paaLand(a[0], a[1]) && paaLand(b[0], b[1])) continue; baand(vej.saet(F.vej), [a, b], 3.1, 1.18); } } // vejen over dæmningen (resten er malet på terrænet)
  const moleBred = m => (m.bredde || (m.c === 'bridge' ? 1.6 : 1.8)) / 2 + 0.1, broer = data.mole.filter(m => !iHavn(m.p[0][0], m.p[0][1])); // havnens broer står i havn.js
  for (const m of broer) baand(vej.saet(F.sand, 0.72), m.p, moleBred(m), 1.15);
  // Vejene på land får et skarpt bånd oven på den malede vej. Græsspor og stier er kun malet.
  const vejFarve = v => { const c = new THREE.Color(F.vej); return S.aarstid === 'vinter' ? c : v.overflade === 'asfalt' ? c.lerp(new THREE.Color(S.aften ? 0x4c546c : 0x868b8f), 0.68) : c.lerp(new THREE.Color(F.sti), 0.55).lerp(new THREE.Color(0x59606c), S.aften ? 0.4 : 0); };
  for (const v of VEJE) { if (v.s !== 'road' || v.overflade === 'graes' || !(v.overflade || /unclassified|residential|service|unknown/.test(v.c))) continue; const b = v.bredde || (v.c === 'unclassified' ? 4.6 : v.c === 'residential' ? 4 : 3.2); vej.saet(vejFarve(v).getHex()); let del = []; const faerdig = () => { if (del.length > 1) vejbaand(vej, del, b, v.overflade === 'asfalt' ? 1.07 : 1.06); del = []; }; v.p.forEach(p => { if (paaLand(p[0], p[1])) del.push(p); else { if (del.length) del.push(p); faerdig(); } }); faerdig(); }
  bygTing({ ting: set.ting.filter(t => t.slags !== 'flagstang'), vand: data.soer, iPolygon, scene, mat, S, Samler, boks });
  const vejNet = vej.net(mat({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); vejNet.receiveShadow = true; scene.add(vejNet);
  // molerne skal stå i vandet
  const moleKant = new Samler().saet(F.sand, 0.6); for (const m of broer) for (let i = 0; i < m.p.length - 1; i++) { const a = m.p[i], b = m.p[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = moleBred(m); if (m.bredde < 1.5) { const v = Math.atan2(b[1] - a[1], b[0] - a[0]), t = new THREE.Color(0xb9ab92).multiply(new THREE.Color(S.aften ? 0xccc0ae : 0xffffff)).getHex(); boks(moleKant.saet(t), (a[0] + b[0]) / 2, 1.1, (a[1] + b[1]) / 2, d, 0.16, k * 2, v); for (let q = 0; q <= d + 0.1; q += Math.max(1.5, d / Math.ceil(d / 2.4))) for (const w of [-k, k]) boks(moleKant.saet(t, 0.75), a[0] + (b[0] - a[0]) * q / d - Math.sin(v) * w, 0.4, a[1] + (b[1] - a[1]) * q / d + Math.cos(v) * w, 0.16, 2, 0.16, v); moleKant.saet(F.sand, 0.6); continue; } const nx = -(b[1] - a[1]) / d * k, nz = (b[0] - a[0]) / d * k; moleKant.firkant([a[0] + nx, 1.15, a[1] + nz], [b[0] + nx, 1.15, b[1] + nz], [b[0] + nx, -0.5, b[1] + nz], [a[0] + nx, -0.5, a[1] + nz]); moleKant.firkant([a[0] - nx, 1.15, a[1] - nz], [b[0] - nx, 1.15, b[1] - nz], [b[0] - nx, -0.5, b[1] - nz], [a[0] - nx, -0.5, a[1] - nz]); }
  scene.add(moleKant.net(mat({ vertexColors: true, side: THREE.DoubleSide })));

  // Husene (se huse.js)
  const streger = []; levende.skorstene = bygHuse({ HUSE, S, F, mat, scene, Samler, OP, iPolygon, boks, facader: set.facader, saerlige: set.saerlige, flagstaenger: set.ting.filter(t => t.slags === 'flagstang' && t.p).map(t => t.p).concat(HUSE.map(h => h.s && h.s.flagstang).filter(Array.isArray)) });

  if (S.billedbog) { // tynde streger om huse, kyst og marker
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(streger, 3)); scene.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x5c4a3a, transparent: true, opacity: 0.75 })));
    const ringe = (rr, y, farve, alfa) => { const p = []; for (const r of rr) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; p.push(a[0], y, a[1], b[0], y, b[1]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: farve, transparent: true, opacity: alfa }))); };
    ringe(LAND, 1.5, 0x5c4a3a, 0.8); ringe(data.arealer.filter(a => a.c !== 'residential').map(a => a.r), 1.5, 0x7a6850, 0.35);
  }

  levende.skov = bygSkov({ traeer: TRAEER, mat, S, F, lille, op: OP, rnd }); scene.add(levende.skov.gruppe); skyggeKlar = false;

  const havneSten = bygHavn({ scene, mat, S, F, Samler, boks, tilfaeldig });
  // Færgen er bygget efter den rigtige M/F Askø (Lucas, 23. dec 2026): blåt skrog med hvid stribe og rød bund, åbent vogndæk, klap i stævnen,
  // et langt hvidt hus i den ene side med "ASKØ - BANDHOLM", styrehus med orange tag og mast, og to hvide skorstene med blå spids. x er fremad.
  const fS = new Samler(), BLAA = 0x3f7cae, HVID = 0xf4f1e8, DAEK = 3.2;
  const skrogRing = [[-22, -4.4], [-20, -6], [18, -6], [22, -4], [22, 4], [18, 6], [-20, 6], [-22, 4.4]];
  const lag = (ring, y0, y1, laag) => { for (let i = 0; i < ring.length; i++) { const q = ring[i], r = ring[(i + 1) % ring.length]; fS.firkant([q[0], y0, q[1]], [r[0], y0, r[1]], [r[0], y1, r[1]], [q[0], y1, q[1]]); } if (laag) for (let i = 1; i < ring.length - 1; i++) fS.tri([ring[0][0], y1, ring[0][1]], [ring[i][0], y1, ring[i][1]], [ring[i + 1][0], y1, ring[i + 1][1]]); };
  const skraa = (x0, y0, x1, y1, z0, z1, t) => { const A = [[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], B = A.map(q => [q[0], q[1] + t, q[2]]); fS.firkant(...A); fS.firkant(...B); for (let i = 0; i < 4; i++) fS.firkant(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]); };
  const taarn = (cx, cz, y0, y1, b0, d0, b1, d1) => { const R = (b, d, y) => [[cx - b / 2, y, cz - d / 2], [cx + b / 2, y, cz - d / 2], [cx + b / 2, y, cz + d / 2], [cx - b / 2, y, cz + d / 2]], A = R(b0, d0, y0), B = R(b1, d1, y1); for (let i = 0; i < 4; i++) fS.firkant(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]); fS.firkant(...B); };
  fS.saet(0xb23a2c); lag(skrogRing, -0.4, 0.7, false); fS.saet(BLAA); lag(skrogRing, 0.7, DAEK, false); fS.saet(0x67737b); lag(skrogRing, DAEK - 0.05, DAEK, true); // rød bund, blåt skrog, gråt dæk
  for (const z of [-5.8, 5.8]) { boks(fS.saet(BLAA), -1, DAEK + 0.8, z, 38, 1.6, 0.4, 0); boks(fS.saet(HVID), -1, DAEK + 0.75, z + Math.sign(z) * 0.22, 38.2, 0.5, 0.06, 0); } // lønning med den hvide stribe
  fS.saet(0x3a70a0); skraa(21.6, DAEK, 26.4, DAEK + 4.4, -4, 4, 0.5); for (const z of [-4.2, 4.2]) boks(fS.saet(BLAA), 21.2, DAEK + 1.3, z, 1.2, 2.6, 0.6, 0); // klappen i stævnen, slået op
  fS.saet(0x56606a); skraa(-25.2, DAEK - 0.5, -21.8, DAEK, -4, 4, 0.35); // den korte klap agter
  boks(fS.saet(HVID), -2, DAEK + 1.4, -4.3, 27, 2.8, 2.6, 0); // det lange hus i styrbord side
  boks(fS.saet(HVID), 8, DAEK + 4.1, -3.7, 6, 2.6, 4.2, 0); boks(fS.saet(HVID), 8, DAEK + 6.6, -3.5, 6.8, 2.4, 5.6, 0); boks(fS.saet(0x26333f), 8, DAEK + 6.85, -3.5, 6.9, 1.05, 5.7, 0); // styrehuset med vinduesbåndet
  for (const [x, z] of [[4.62, -0.72], [4.62, -6.28], [11.38, -0.72], [11.38, -6.28], [8, -0.67], [8, -6.33], [4.57, -3.5], [11.43, -3.5]]) boks(fS.saet(HVID), x, DAEK + 6.85, z, 0.36, 1.1, 0.36, 0); // sprosser
  boks(fS.saet(0xf0892b), 8, DAEK + 8.1, -3.5, 7.6, 0.6, 6.4, 0); boks(fS.saet(0x2f5f9a), 10, DAEK + 8.85, -5, 1, 0.9, 1, 0); // orange tag og den blå kuppel
  boks(fS.saet(HVID), 7.2, DAEK + 11, -3.5, 0.5, 5.4, 0.5, 0); boks(fS.saet(HVID), 7.2, DAEK + 11.6, -3.5, 0.3, 0.3, 3.6, 0); boks(fS.saet(HVID), 7.2, DAEK + 12.6, -3.5, 0.3, 0.3, 2, 0); fS.saet(HVID); skraa(7.3, DAEK + 10.6, 11.6, DAEK + 14.6, -3.65, -3.35, 0.3); // masten med bommen
  for (const x of [-5, -14.5]) { fS.saet(HVID); taarn(x, -4.3, DAEK + 2.8, DAEK + 7.6, 2.1, 2.1, 1.3, 1.5); fS.saet(0x3a70a0); skraa(x + 0.5, DAEK + 7.5, x - 2.6, DAEK + 8.2, -4.9, -3.7, 0.45); boks(fS.saet(0x2a2f36), x + 0.2, DAEK + 8.1, -4.3, 0.4, 1, 0.4, 0); } // de to skorstene med blå spids
  boks(fS.saet(0xfbfaf4), -10, DAEK + 3.4, -4.3, 2.4, 1.2, 1.3, 0); boks(fS.saet(0xfbfaf4), -10, DAEK + 4.7, -4.3, 2.4, 1.2, 1.3, 0); // redningsflåderne
  boks(fS.saet(0xc23b2e), -7, DAEK + 0.75, 1.6, 4.4, 1.1, 2, 0); boks(fS.saet(0x26333f), -7.2, DAEK + 1.65, 1.6, 2.3, 0.8, 1.8, 0); // en rød bil,
  boks(fS.saet(0x3b4048), 2.5, DAEK + 1.15, 2.4, 5.2, 2.2, 2.2, 0); boks(fS.saet(0x3d7a3a), -14, DAEK + 0.9, 1.2, 3, 1.4, 1.7, 0); boks(fS.saet(0x26333f), -14.6, DAEK + 2, 1.2, 1.5, 1, 1.5, 0); // en mørk varevogn og en grøn traktor
  const faerge = fS.net(mat({ vertexColors: true, side: THREE.DoubleSide })); faerge.scale.setScalar(hx / 2.1); scene.add(faerge); levende.faerge = faerge;
  { const skilt = (tekst, b, h, farve, bund, fed) => { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / b); const g = c.getContext('2d'); if (bund) { g.fillStyle = bund; g.fillRect(0, 0, c.width, c.height); } g.fillStyle = farve; g.font = `${fed} ${Math.round(c.height * 0.72)}px "Source Sans 3", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tekst, 256, c.height * 0.54, 490); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshLambertMaterial({ map: t, transparent: !bund })); };
    for (const [z, v] of [[-2.98, 0], [-5.62, Math.PI]]) { const m = skilt('ASKØ - BANDHOLM', 15, 1.9, '#1d2730', '#f4f1e8', 700); m.position.set(-8.5, 4.75, z); m.rotation.y = v; faerge.add(m); } // navnet på huset, ind mod dækket og ud mod vandet
    for (const [z, v] of [[6.07, 0], [-6.07, Math.PI]]) { const m = skilt('ASKØ', 3.6, 1.1, '#ffffff', null, 700); m.position.set(-17.4, 2.05, z); m.rotation.y = v; faerge.add(m); } }
  const koel = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: laerred(128, g => { const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0.75)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 20); g.lineTo(128, 56); g.lineTo(128, 72); g.lineTo(0, 108); g.fill(); }), transparent: true, depthWrite: false, opacity: S.aften ? 0.35 : 0.7 })); koel.rotation.x = -Math.PI / 2; koel.scale.set(170, 34, 1); koel.renderOrder = -2; levende.koel = koel; const koelArm = new THREE.Group(); koelArm.add(koel); koel.position.set(-105, 0.25, 0); scene.add(koelArm); levende.koelArm = koelArm;

  // aften: lys i vinduerne, stjerner og måne
  if (S.aften) {
    const gl = laerred(64, g => { blødPlet(g, 32, 32, 32, '255,170,80', 0.9); blødPlet(g, 32, 32, 11, '255,226,170', 1); });
    const vinduer = [], lanterne = new Samler().saet(0xffffff), stolpe = new Samler().saet(0x1c2230); for (const p of [[-767.6, 1432], [-758, 1499.6], [-709, 1534.6], [-726.6, 1427], [-717, 1466], [-699, 1484], [-687, 1502], [-40, 0], [-96, 22], [10, -30], [-150, -40], [-80, 110]]) { vinduer.push(p[0], 5.2, p[1]); boks(lanterne, p[0], 5.2, p[1], 0.4, 0.35, 0.4, 0); boks(stolpe, p[0], 3, p[1], 0.14, 4.4, 0.14, 0); }
    scene.add(lanterne.net(new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc070).multiplyScalar(2.5) })), stolpe.net(mat({ vertexColors: true })));
    const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute(vinduer, 3)); const lysNet = new THREE.Points(vg, new THREE.PointsMaterial({ map: gl, size: 9, opacity: 0.6, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); scene.add(lysNet);
    // lyset, der falder på jorden under hver lygte
    const skaer = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: gl, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), vinduer.length / 3), sm = new THREE.Matrix4();
    for (let i = 0; i < vinduer.length; i += 3) skaer.setMatrixAt(i / 3, sm.makeScale(20, 1, 20).setPosition(vinduer[i], 1.5, vinduer[i + 2])); skaer.frustumCulled = false; scene.add(skaer);
    const sp = []; const r2 = tilfaeldig(5); for (let i = 0; i < 900; i++) { const a = r2() * 6.283, e = Math.asin(0.06 + r2() * 0.94); sp.push(Math.cos(a) * Math.cos(e) * 55000, Math.sin(e) * 55000, Math.sin(a) * Math.cos(e) * 55000); }
    const sg2 = new THREE.BufferGeometry(); sg2.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); const stjerner = new THREE.Points(sg2, new THREE.PointsMaterial({ color: 0xdfe6ff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.85, fog: false, depthWrite: false })); stjerner.layers.set(1); scene.add(stjerner); // lag 1: stjernerne spejler sig ikke som streger i vandet
    const maane = new THREE.Sprite(new THREE.SpriteMaterial({ map: laerred(128, g => { blødPlet(g, 64, 64, 64, '190,205,255', 0.5); g.fillStyle = '#f4f1e4'; g.beginPath(); g.arc(64, 64, 20, 0, 7); g.fill(); g.fillStyle = 'rgba(190,190,180,0.5)'; g.beginPath(); g.arc(58, 58, 5, 0, 7); g.arc(70, 68, 4, 0, 7); g.fill(); }), fog: false, depthWrite: false })); maane.position.copy(solRetning).multiplyScalar(50000); maane.scale.setScalar(7000); scene.add(maane);
    // færgens lanterner
    const fl = new THREE.BufferGeometry(); fl.setAttribute('position', new THREE.Float32BufferAttribute([11.6, 10, -0.6, 11.6, 10, -6.4, 4.4, 10, -0.6, 4.4, 10, -6.4, -10, 5.4, 5.6, 14, 5.4, 5.6], 3)); faerge.add(new THREE.Points(fl, new THREE.PointsMaterial({ map: gl, size: 20, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  }

  // Sten langs dæmningen, molerne og kysten. Formen kommer fra et højdekort med revner (displacement mapping).
  { const pl = [], r3 = tilfaeldig(41), langs = (pts, afst, trin, s0, s1) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, nz = (b[0] - a[0]) / d; for (let t = 0; t < d; t += trin * (0.6 + r3() * 0.8)) for (const side of [-1, 1]) { const x = a[0] + (b[0] - a[0]) * t / d + nx * side * (afst + r3() * 3), z = a[1] + (b[1] - a[1]) * t / d + nz * side * (afst + r3() * 3); if (!paaLand(x, z)) pl.push([x, z, s0 + r3() * (s1 - s0)]); } } };
    for (const v of VEJE) if (v.s === 'road' && v.p.some(q => !paaLand(q[0], q[1]))) langs(v.p, 8, 3.2, 0.7, 1.7);
    for (const ring of LAND) for (let i = 0; i < ring.length; i += 2) if (r3() < 0.45) { const a = ring[i], b = ring[(i + 1) % ring.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let x = a[0] + (b[1] - a[1]) / d * 5, z = a[1] - (b[0] - a[0]) / d * 5; if (paaLand(x, z)) { x = a[0] - (b[1] - a[1]) / d * 5; z = a[1] + (b[0] - a[0]) / d * 5; } if (!paaLand(x, z) && !iHavn(x, z)) for (let k = 0; k < 4; k++) pl.push([x + (r3() - 0.5) * 13, z + (r3() - 0.5) * 13, 0.45 + r3() * r3() * 1.9]); }
    { const st = data.steder.find(q => q.id === 'risbaekstenen'); if (st) pl.push([st.p[0], st.p[1], 5]); }
    for (const [x, y, z, str] of havneSten) pl.push([x, z, str, y]);
    const hk = T.stenBillede(), sm = new THREE.MeshStandardMaterial({ color: new THREE.Color(F.sand).lerp(new THREE.Color(0xb9bab8), 0.65).multiplyScalar(S.aften ? 0.72 : 0.6), roughness: 0.95, displacementMap: hk, displacementScale: 0.55, displacementBias: -0.3, bumpMap: hk, bumpScale: 2 });
    const sten = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), sm, pl.length), d2 = new THREE.Object3D();
    pl.forEach((q, i) => { d2.position.set(q[0], q[3] ?? q[2] * 0.12, q[1]); d2.rotation.set(r3() * 6.283, r3() * 6.283, r3() * 6.283); d2.scale.set(q[2] * (0.8 + r3() * 0.5), q[2] * (0.55 + r3() * 0.3), q[2] * (0.8 + r3() * 0.5)); d2.updateMatrix(); sten.setMatrixAt(i, d2.matrix); });
    sten.castShadow = sten.receiveShadow = true; sten.layers.set(1); scene.add(sten);
    // Sælstenen: en stor sten ude i vandet vest for havnen (Lucas viste stedet 23. dec 2026), med to små ved siden af og en sæl, der ligger og tørrer
    const ss = data.steder.find(q => q.id === 'saelstenen');
    if (ss) { const g = new THREE.Group(), geo = new THREE.IcosahedronGeometry(1, lille ? 2 : 4), graasten = sm.clone(); graasten.color.set(S.aften ? 0x66676c : 0xa29d94);
      del = (ge, m, x, y, z, sx, sy, sz, til) => { const n = new THREE.Mesh(ge, m); n.position.set(x, y, z); n.scale.set(sx, sy, sz); n.castShadow = n.receiveShadow = true; (til || g).add(n); return n; };
      for (const [x, y, z, sx, sy, sz, v] of [[0, 0.3, 0, 8.5, 3.3, 6.4, 0.4], [8.2, 0.1, 3.6, 3, 1.5, 2.4, 1.3], [-6.8, 0, -4.2, 2.3, 1.1, 2, 2.2]]) del(geo, graasten, x, y, z, sx, sy, sz).rotation.y = v;
      const sael = new THREE.Group(), kugle = new THREE.SphereGeometry(1, 16, 10), graa = mat({ color: S.aften ? 0x4b4e57 : 0x5f646b }), lys = mat({ color: S.aften ? 0x7d7f86 : 0xa9a8a2 }), sort = mat({ color: 0x1c1d20 });
      del(kugle, graa, 0, 0, 0, 2.5, 0.85, 0.95, sael); del(kugle, lys, 0.1, -0.22, 0, 2.2, 0.7, 0.8, sael); del(kugle, graa, -2.6, 0.05, 0.3, 0.8, 0.16, 0.34, sael).rotation.y = 0.5; del(kugle, graa, -2.6, 0.05, -0.3, 0.8, 0.16, 0.34, sael).rotation.y = -0.5; del(kugle, graa, 0.7, -0.35, 1, 0.75, 0.14, 0.36, sael).rotation.y = -0.7;
      const hoved = new THREE.Group(); hoved.position.set(1.9, 0.25, 0); del(kugle, graa, 0.5, 0.35, 0, 0.72, 0.62, 0.62, hoved); del(kugle, lys, 1.02, 0.22, 0, 0.3, 0.26, 0.34, hoved); del(kugle, sort, 1.3, 0.28, 0, 0.09, 0.08, 0.1, hoved); for (const z of [-0.3, 0.3]) del(kugle, sort, 0.92, 0.6, z, 0.09, 0.09, 0.09, hoved); sael.add(hoved);
      sael.position.set(0.2, 3.95, 0.3); sael.rotation.y = 0.9; sael.scale.setScalar(1.6); g.add(sael); levende.sael = hoved; g.position.set(ss.p[0], 0, ss.p[1]); scene.add(g); } }

  // Små partikler: røg fra skorstenene i landsbyen og måger over havnen og dæmningen.
  { const roegKort = T.skyBillede(9), by = data.steder.find(q => q.id === 'askoe-by'), naer = levende.skorstene.filter(q => by && Math.hypot(q[0] - by.p[0], q[2] - by.p[1]) < 260).filter((q, i) => i % 3 === 0).slice(0, 7), plH = data.steder.find(q => q.id === 'lilleoe-plantagerne'); if (plH) naer.push(levende.huleRoeg = [plH.p[0] + HULE[0], 10, plH.p[1] + HULE[1]]);
    levende.roeg = []; if (!S.miniature && S.id !== 5) for (const q of naer) for (let i = 0; i < 5; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: roegKort, color: S.aften ? 0x9a9ac0 : 0xf2ece4, transparent: true, opacity: 0, depthWrite: false })); sp.userData = { fra: q, fase: i / 5 + q[0] * 0.01 }; sp.layers.set(1); scene.add(sp); levende.roeg.push(sp); }
    const maageKort = laerred(64, g => { g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, 40); g.quadraticCurveTo(20, 14, 32, 34); g.quadraticCurveTo(44, 14, 58, 40); g.stroke(); });
    levende.maager = []; const r4 = tilfaeldig(61); for (let i = 0; i < (S.aften ? 0 : 16); i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: maageKort, color: S.billedbog ? 0x6a5a4a : 0xffffff, transparent: true, depthWrite: false, fog: false })); const hjem = i % 2 ? [-720, 1470] : [-200, -700]; sp.userData = { cx: hjem[0] + (r4() - 0.5) * 300, cz: hjem[1] + (r4() - 0.5) * 300, r: 60 + r4() * 160, y: 35 + r4() * 60, fart: (0.12 + r4() * 0.12) * (r4() < 0.5 ? 1 : -1), fase: r4() * 6.283 }; sp.layers.set(1); scene.add(sp); levende.maager.push(sp); } }

  // Liv på kortet: Askør og Lilleør i plantagen på Lilleø, svaner ved dæmningen og heste i folden. De to og svanerne er flade billeder, der altid vender mod kameraet.
  { levende.dyr = []; const r5 = tilfaeldig(77), sted = id => (data.steder.find(q => q.id === id) || {}).p, nat = S.aften ? 0x7f88b4 : 0xffffff;
    const billede = (kortT, x, z, h, forhold, flyt) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: kortT, transparent: true, alphaTest: 0.3, color: nat })); sp.center.set(0.5, 0); sp.scale.set(h * forhold, h, 1); sp.position.set(x, 1, z); sp.layers.set(1); sp.userData = { x, z, flyt: flyt || (() => 0), fase: r5() * 6.283 }; scene.add(sp); levende.dyr.push(sp); return sp; };
    const pl = sted('lilleoe-plantagerne');
    // Hulen, de to foran den, hestene ved Gosmers gård og surferne på vandet er i dyr.js
    if (pl) { const pos = [pl[0] + HULE[0], pl[1] + HULE[1]]; const h = bygHule({ scene, mat, S, F, Samler, boks, pos, tilfaeldig }); levende.hule = h.gruppe; levende.huleRoeg.splice(0, 3, ...h.roeg); levende.dyr.push(...bygFigurer({ scene, S, rod, pos })); }
    bygHeste({ scene, mat, S, Samler, steder: HESTE });
    const svane = laerred(128, g => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(56, 96, 44, 21, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(22, 90); g.quadraticCurveTo(2, 72, 24, 70); g.lineTo(44, 84); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(88, 92); g.bezierCurveTo(114, 74, 78, 54, 96, 34); g.stroke(); g.beginPath(); g.arc(98, 31, 10, 0, 7); g.fill(); g.fillStyle = '#e8842a'; g.beginPath(); g.moveTo(105, 26); g.lineTo(125, 35); g.lineTo(105, 38); g.fill(); g.fillStyle = '#20242a'; g.beginPath(); g.arc(102, 29, 2.2, 0, 7); g.fill(); });
    const dm = sted('daemningen'), vejAfstand = (x, z) => { let m = 1e9; for (const v of data.veje) { if (v.s !== 'road') continue; for (let i = 0; i < v.p.length - 1; i++) { const a = v.p[i], b = v.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)); m = Math.min(m, Math.hypot(x - a[0] - k * dx, z - a[1] - k * dz)); } } return m; };
    if (dm) for (let i = 0, n = 0; i < 300 && n < 7; i++) { const x = dm[0] + (r5() - 0.5) * 420, z = dm[1] + (r5() - 0.5) * 420, d = vejAfstand(x, z); if (d < 28 || d > 110 || paaLand(x, z) || [[14, 0], [-14, 0], [0, 14], [0, -14]].some(q => paaLand(x + q[0], z + q[1]))) continue; n++; billede(svane, x, z, 7.5, 1, (sp, tid) => { const u = sp.userData, v = tid * 0.05 + u.fase; sp.position.set(u.x + Math.cos(v) * 9, -1.1 + Math.sin(tid * 1.3 + u.fase) * 0.12, u.z + Math.sin(v) * 9); }); } }

  // Spor efter missionerne. Gælder kun denne omgang, intet gemmes. Når Høsten er klaret, er marken ved Lindholm-siden stubmark med halmballer.
  { const p = (data.steder.find(q => q.id === 'marken-lindholm-siden') || {}).p, marker = data.arealer.filter(a => a.c === 'farmland');
    const mark = p && (marker.find(a => iPolygon(p[0], p[1], a.r)) || marker.map(a => { const k = kasse(a.r); return { a, d: Math.hypot((k[0] + k[1]) / 2 - p[0], (k[2] + k[3]) / 2 - p[1]) }; }).sort((x, y) => x.d - y.d).map(x => x.a)[0]);
    levende.spor = { hoest() {
      if (!mark || levende.baller) return; const r6 = tilfaeldig(31), k = kasse(mark.r), R = 3.9, steder = [];
      for (let i = 0; i < 600 && steder.length < 16; i++) { const x = k[0] + r6() * (k[1] - k[0]), z = k[2] + r6() * (k[3] - k[2]); if (Math.hypot(x - p[0], z - p[1]) > 210 || Math.hypot(x - p[0], z - p[1]) < 14 || !iPolygon(x, z, mark.r) || [[12, 0], [-12, 0], [0, 12], [0, -12]].some(q => !iPolygon(x + q[0], z + q[1], mark.r) || !paaLand(x + q[0], z + q[1])) || steder.some(b => Math.hypot(b[0] - x, b[1] - z) < 26)) continue; steder.push([x, z, r6() * 3.14]); }
      const vinter = S.aarstid === 'vinter';
      const stub = new THREE.Mesh(flade(mark.r, 1.0), mat({ color: 0xdcc27a, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); stub.renderOrder = -1; scene.add(stub);
      const geo = new THREE.CylinderGeometry(R, R, R * 1.45, 18); geo.rotateZ(Math.PI / 2);
      const net = new THREE.InstancedMesh(geo, mat({ color: 0xe0c26a }), steder.length), d = new THREE.Object3D(); net.castShadow = true; net.receiveShadow = true; scene.add(net); levende.baller = net;
      const saet = v => { steder.forEach((b, i) => { const s = Math.max(0.001, Math.min(1, v * 1.6 - i / steder.length * 0.6)), hop = 1 + Math.sin(Math.min(1, s) * Math.PI) * 0.25; d.position.set(b[0], 1 + R * s * hop, b[1]); d.rotation.set(0, b[2], 0); d.scale.setScalar(s * hop); d.updateMatrix(); net.setMatrixAt(i, d.matrix); }); net.instanceMatrix.needsUpdate = true; stub.material.opacity = (vinter ? 0.25 : 0.5) * Math.min(1, v * 1.5); };
      if (frosset || matchMedia('(prefers-reduced-motion: reduce)').matches) return saet(1); saet(0); const t0 = performance.now(), trin = () => { const v = Math.min(1, (performance.now() - t0 - 700) / 1300); saet(Math.max(0, v)); if (v < 1 && levende.baller === net) requestAnimationFrame(trin); }; requestAnimationFrame(trin);
    } }; }

  // De andre missioner sætter en lille ting ved stedet: brandbilen holder ude, der er flag ved købmanden og sommerhusene, fyldte kurve i plantagen,
  // et sandslot på stranden, en tom trailer på lossepladsen og flagguirlande på havnen. Tingene bygges af enkle klodser og popper frem.
  { const sted = id => (data.steder.find(q => q.id === id) || {}).p, sat = {}, k = hx / 2.2, r7 = tilfaeldig(57);
    const iHus = (x, z, luft) => HUSE.some(h => Math.abs((x - h.o.cx) * h.o.ux + (z - h.o.cz) * h.o.uz) < h.o.a + luft && Math.abs((x - h.o.cx) * h.o.vx + (z - h.o.cz) * h.o.vz) < h.o.b + luft);
    const ledig = (p, luft, vand) => { for (let r = 0; r < 60; r += 3) for (let v = 0.6; v < 6.9; v += 0.5) { const x = p[0] + Math.cos(v) * r, z = p[1] + Math.sin(v) * r; if (!iHus(x, z, luft) && (vand || [[0, 0], [luft, 0], [-luft, 0], [0, luft], [0, -luft]].every(q => paaLand(x + q[0], z + q[1])))) return [x, z]; } return p; };
    const boks = (g, farve, b, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, d), mat({ color: farve })); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    const cyl = (g, farve, r, h, x, y, z, r2) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2 == null ? r : r2, r, h, 12), mat({ color: farve })); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    const dug = (g, tegn, b, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ map: laerred(64, tegn), side: THREE.DoubleSide, color: S.aften ? 0x8f96bd : 0xffffff })); m.position.set(x, y, z); g.add(m); return m; };
    const dannebrog = (c, n) => { c.fillStyle = '#c8102e'; c.fillRect(0, 0, n, n); c.fillStyle = '#fff'; c.fillRect(n * 0.3, 0, n * 0.14, n); c.fillRect(0, n * 0.43, n, n * 0.14); };
    const flagstang = (g, x, z, h) => { cyl(g, 0xf4f1ea, 0.28, h, x, h / 2, z, 0.18); const m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), mat({ color: 0xd6a94a })); m.position.set(x, h + 0.2, z); g.add(m); dug(g, dannebrog, 6.2, 4.6, x + 3.3, h - 2.6, z); };
    const guirlande = g => { cyl(g, 0xf4f1ea, 0.3, 11, -11, 5.5, 0, 0.2); cyl(g, 0xf4f1ea, 0.3, 11, 11, 5.5, 0, 0.2); const farver = [0xc8261c, 0xf2c230, 0x2f6fd0, 0xf4f1ea, 0x5b8f4e];
      for (let i = 0; i < 11; i++) { const u = i / 10, x = -11 + u * 22, y = 10.6 - Math.sin(u * Math.PI) * 2.4, f = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.9, 3), mat({ color: farver[i % 5], side: THREE.DoubleSide })); f.scale.z = 0.12; f.rotation.x = Math.PI; f.position.set(x, y - 0.95, 0); g.add(f); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(u => new THREE.Vector3(-11 + u * 22, 10.7 - Math.sin(u * Math.PI) * 2.4, 0))), 16, 0.07, 4), mat({ color: 0x3a3a3a }))); };
    const frem = (id, p, byg, drej, stor = 1) => { if (!p || sat[id]) return; const g = new THREE.Group(); byg(g); g.position.set(p[0], 0.95, p[1]); g.rotation.y = drej || 0; scene.add(g); sat[id] = g;
      const saet = v => g.scale.setScalar(Math.max(0.001, k * stor * (v < 1 ? v * (1 + Math.sin(v * Math.PI) * 0.3) : 1)));
      if (frosset || matchMedia('(prefers-reduced-motion: reduce)').matches) return saet(1); saet(0); const t0 = performance.now(), trin = () => { const v = Math.min(1, (performance.now() - t0 - 700) / 800); saet(Math.max(0, v)); if (v < 1) requestAnimationFrame(trin); }; requestAnimationFrame(trin); };
    const mere = {
      brandbil() { const p = sted('brandbilens-garage'); frem('brandbil', p && ledig([p[0] + 12, p[1] + 12], 11), g => { // den røde brandbil holder ude foran garagen
        boks(g, 0xc8261c, 9.5, 3.4, 4, 0, 2.6, 0); boks(g, 0xc8261c, 3.2, 2.2, 4, -3.1, 5.3, 0); boks(g, 0xbfe3f2, 0.2, 1.5, 3.4, -4.75, 5.4, 0); boks(g, 0xe9e6de, 6, 0.35, 0.9, 1.6, 4.5, 0); boks(g, 0x2f6fd0, 0.8, 0.5, 2.2, -3.1, 6.6, 0);
        for (const [x, z] of [[-3, 2.05], [-3, -2.05], [3, 2.05], [3, -2.05]]) { const h = cyl(g, 0x22252a, 1.1, 0.7, x, 1.1, z); h.rotation.x = Math.PI / 2; } }, 0.5, 1.6); },
      koebmand() { const p = sted('koebmanden'); frem('koebmand', p && ledig([p[0] + 6, p[1] + 10], 5), g => { // flaget er hejst, og varerne står i kasser udenfor
        flagstang(g, 0, 0, 15); for (const [x, y, z, f] of [[4, 0.9, 2, 0xb98a55], [6.1, 0.9, 2.3, 0xa77b48], [5, 2.7, 2.1, 0xc59a63], [8.2, 0.9, 1.6, 0x5b8f4e]]) boks(g, f, 1.9, 1.8, 1.9, x, y, z).rotation.y = r7() * 0.5; }, 0, 1.35); },
      aebler() { const p = sted('lilleoe-plantagerne'); frem('aebler', p && ledig([p[0] + 14, p[1] + 16], 8), g => { // fyldte æblekurve ved vejen
        for (const [x, z] of [[0, 0], [4.4, 1.2], [2, 4.2], [-3.6, 2.8], [6.6, 4.6]]) { cyl(g, 0xb98a55, 1.5, 1.7, x, 0.85, z, 1.9); for (let i = 0; i < 7; i++) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 6), mat({ color: i % 3 ? 0xc8261c : 0xd9a22a })); a.position.set(x + (r7() - 0.5) * 2.2, 1.8 + r7() * 0.5, z + (r7() - 0.5) * 2.2); g.add(a); } } }, 0, 2.2); },
      vaettelys() { const p = sted('stranden-ved-legepladsen'); frem('vaettelys', p && ledig([p[0] + 10, p[1] + 2], 9), g => { // et sandslot med flag
        const sand = 0xe8d39a; cyl(g, sand, 5.2, 1.6, 0, 0.8, 0, 4.6); cyl(g, sand, 2.4, 2.6, 0, 2.9, 0, 2); for (const [x, z] of [[-3.4, -3.4], [3.4, -3.4], [-3.4, 3.4], [3.4, 3.4]]) { cyl(g, sand, 1.3, 3.4, x, 1.7, z, 1.1); cyl(g, sand, 1.2, 1.2, x, 4, z, 0.05); }
        cyl(g, 0x8a6a45, 0.12, 3.6, 0, 6, 0); dug(g, c => { c.fillStyle = '#c8261c'; c.beginPath(); c.moveTo(0, 0); c.lineTo(64, 32); c.lineTo(0, 64); c.fill(); }, 2.2, 1.5, 1.15, 7, 0); }, 0, 2); },
      losseplads() { const p = sted('containerpladsen'); frem('losseplads', p && ledig([p[0] + 12, p[1] + 10], 9), g => { // den tomme trailer står pænt parkeret
        boks(g, 0x9aa3a8, 7, 0.4, 4, 0, 1.5, 0); boks(g, 0x7d868b, 7, 1.5, 0.25, 0, 2.4, 1.9); boks(g, 0x7d868b, 7, 1.5, 0.25, 0, 2.4, -1.9); boks(g, 0x7d868b, 0.25, 1.5, 4, 3.4, 2.4, 0); boks(g, 0x7d868b, 0.25, 0.9, 4, -3.4, 2.1, 0); boks(g, 0x555c60, 3.4, 0.25, 0.25, -5.1, 1.5, 0);
        for (const z of [2.2, -2.2]) { const h = cyl(g, 0x22252a, 0.95, 0.6, 0.6, 0.95, z); h.rotation.x = Math.PI / 2; } }, -0.4, 1.9); },
      sommerhus() { const p = sted('roede-sommerhuse-paa-plaenen'); frem('sommerhus', p && ledig([p[0] + 8, p[1] + 8], 5), g => flagstang(g, 0, 0, 17), 0, 1.35); }, // flaget er hejst ved sommerhuset
      faerge() { const p = sted('havnen'); frem('faerge', p && ledig([p[0] - 6, p[1] - 14], 6), g => { // flagguirlande på havnen
        guirlande(g); }, 0.3, 2.2); },
      // Når alle otte steder er klaret, er der fest i Askø by: guirlander på kryds og tværs og flaget hejst.
      fest() { const p = sted('askoe-by'); if (!p) return; [[0, 0, 0.2], [26, -14, 1.3], [-24, 12, -0.5], [8, 30, 2.2], [-10, -30, 0.9]].forEach(([dx, dz, v], i) => frem('fest' + i, ledig([p[0] + dx, p[1] + dz], 5), g => { guirlande(g); if (!i) flagstang(g, 0, 4, 15); }, v, 1.9)); },
    };
    Object.assign(levende.spor, mere);
    // Liv i Askø by, som altid er der: en traktor med halmvogn kører hovedvejen gennem byen og tilbage, en drage står over skolens plæne,
    // en flok stære kredser over tagene, og en sejlbåd krydser ude på vandet. Hver ting er en funktion i levende.liv, som tegn() kalder med tiden.
    levende.liv = []; const by = sted('askoe-by');
    levende.liv.push(...bygSurfere({ scene, mat, S, Samler, boks, midte: SURF })); // en windsurfer og en kitesurfer krydser frem og tilbage

    if (levende.sael) levende.liv.push(t => { const u = t * 0.25 % 6.283; levende.sael.rotation.z = Math.max(0, Math.sin(u)) ** 3 * 0.5; levende.sael.rotation.y = Math.sin(t * 0.6) * 0.25 * Math.max(0, Math.sin(u)); }); // sælen løfter hovedet og ser sig om en gang imellem
    if (by && !S.miniature) {
      // traktoren: de to lange veje, der mødes i byen, sat sammen til én rute
      const ender = data.veje.filter(v => v.s === 'road' && v.c === 'unclassified').map(v => { const d0 = Math.hypot(v.p[0][0] - by[0], v.p[0][1] - by[1]), d1 = Math.hypot(v.p[v.p.length - 1][0] - by[0], v.p[v.p.length - 1][1] - by[1]); let L = 0; for (let i = 0; i < v.p.length - 1; i++) L += Math.hypot(v.p[i + 1][0] - v.p[i][0], v.p[i + 1][1] - v.p[i][1]); return { p: d0 < d1 ? v.p.slice().reverse() : v.p, d: Math.min(d0, d1), L }; }).filter(v => v.d < 80).sort((p, q) => q.L - p.L).slice(0, 2);
      if (ender.length === 2) {
        const rute = [...ender[0].p, ...ender[1].p.slice().reverse()], led = []; let L = 0; for (let i = 0; i < rute.length - 1; i++) { const d = Math.hypot(rute[i + 1][0] - rute[i][0], rute[i + 1][1] - rute[i][1]); led.push(d); L += d; }
        const g = new THREE.Group(), roed = 0xc8261c, sort = 0x22252a;
        boks(g, roed, 3.4, 1.5, 1.7, 1.3, 2.3, 0); boks(g, roed, 2.2, 1.2, 1.9, -1.2, 2.2, 0); boks(g, 0x3a4046, 2.1, 2.1, 1.8, -1.1, 3.9, 0); boks(g, 0xbfe3f2, 0.12, 1.4, 1.5, -0.02, 4, 0); boks(g, 0xf4f1ea, 2.3, 0.22, 2, -1.1, 5.05, 0); cyl(g, 0x555c60, 0.13, 1.6, 2.3, 3.8, 0.5);
        for (const [x, r, z] of [[-1.4, 1.55, 1.25], [-1.4, 1.55, -1.25], [2.2, 0.9, 1.05], [2.2, 0.9, -1.05]]) { const h = cyl(g, sort, r, 0.75, x, r, z); h.rotation.x = Math.PI / 2; const n = cyl(g, 0xe0b93a, r * 0.42, 0.8, x, r, z); n.rotation.x = Math.PI / 2; }
        boks(g, 0x555c60, 1.6, 0.16, 0.16, -3.3, 1.3, 0); boks(g, 0x4f7f45, 5, 0.9, 2.3, -6.6, 1.75, 0); for (const z of [1.25, -1.25]) { const h = cyl(g, sort, 0.85, 0.55, -6.6, 0.85, z); h.rotation.x = Math.PI / 2; }
        for (const x of [-7.9, -5.4]) { const b = cyl(g, 0xdcc06a, 1.15, 2.1, x, 3.3, 0); b.rotation.x = Math.PI / 2; }
        g.scale.setScalar(k * 2.2); scene.add(g); levende.traktor = g; const TUR1 = L / 11; // sekunder for én vej
        levende.liv.push(t => { const f = (t % (TUR1 * 2)) / TUR1, frem2 = f < 1, u = frem2 ? f : 2 - f; let m = Math.min(L - 0.01, blød(u) * L), i = 0; // sagte i gang og sagte ned, før den vender
          while (i < led.length - 1 && m > led[i]) m -= led[i++]; const a = rute[i], b = rute[i + 1], q = m / led[i]; g.position.set(a[0] + (b[0] - a[0]) * q, 0, a[1] + (b[1] - a[1]) * q);
          const stor = 1 + 1.2 * blød(Math.min(1, Math.max(0, (kamera.position.distanceTo(g.position) - 140) / 500))); g.scale.setScalar(k * stor); g.position.y = (0.95 + Math.sin(t * 9) * 0.05) * stor / 2.2; // stor på afstand, så den kan ses, og i rigtig størrelse tæt på
          const maalV = -Math.atan2(b[1] - a[1], b[0] - a[0]) + (frem2 ? 0 : Math.PI); let dv = maalV - g.rotation.y; dv = Math.atan2(Math.sin(dv), Math.cos(dv)); g.rotation.y += dv * Math.min(1, (S._dt || 0.016) * 3.5 + (frosset ? 1 : 0)); });
      }
      // dragen over skolens plæne (kun om dagen)
      const sk = sted('skolen');
      if (sk && !S.aften) {
        const fod = ledig([sk[0] - 16, sk[1] + 14], 6), form = new THREE.Shape(); form.moveTo(0, 2.6); form.lineTo(1.9, 0.4); form.lineTo(0, -2.9); form.lineTo(-1.9, 0.4); form.closePath();
        const drage = new THREE.Mesh(new THREE.ShapeGeometry(form), new THREE.MeshBasicMaterial({ color: 0xd6392a, side: THREE.DoubleSide })), kors = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 5.2), new THREE.MeshBasicMaterial({ color: 0xf2c230, side: THREE.DoubleSide })), tvaers = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.34), new THREE.MeshBasicMaterial({ color: 0xf2c230, side: THREE.DoubleSide }));
        kors.position.set(0, -0.15, 0.02); tvaers.position.set(0, 0.4, 0.02); const dg = new THREE.Group(); dg.add(drage, kors, tvaers); dg.scale.setScalar(k * 2.4); scene.add(dg); levende.drage = dg;
        const snorG = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]), snor = new THREE.Line(snorG, new THREE.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.8 })); snor.frustumCulled = false; scene.add(snor);
        const haleG = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 6 }, () => new THREE.Vector3())), hale = new THREE.Line(haleG, new THREE.LineBasicMaterial({ color: 0xf2c230 })); hale.frustumCulled = false; scene.add(hale);
        levende.liv.push(t => { const x = fod[0] + 20 + Math.sin(t * 0.5) * 7 + Math.sin(t * 1.3) * 2, y = (40 + Math.sin(t * 0.8) * 4) * k, z = fod[1] - 12 + Math.cos(t * 0.37) * 5; dg.position.set(x, y, z); dg.rotation.set(-0.5, 0.5 + Math.sin(t * 0.5) * 0.25, Math.sin(t * 1.3) * 0.22);
          const sp = snorG.attributes.position; sp.setXYZ(0, fod[0], 1.5, fod[1]); sp.setXYZ(1, (fod[0] + x) / 2, y * 0.4, (fod[1] + z) / 2); sp.setXYZ(2, x, y - 2.5 * k, z); sp.needsUpdate = true;
          const hp = haleG.attributes.position; for (let i = 0; i < 6; i++) hp.setXYZ(i, x - i * 1.1 * k + Math.sin(t * 4 - i) * 0.5 * k, y - (6.5 + i * 2.2) * k, z + Math.cos(t * 3.3 - i * 0.8) * 0.6 * k); hp.needsUpdate = true; });
      }
      // stærene: en lille flok i kileform, der kredser over byen (kun om dagen)
      if (!S.aften) { const kortT = laerred(64, c => { c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, 38); c.quadraticCurveTo(22, 18, 32, 34); c.quadraticCurveTo(42, 18, 56, 38); c.stroke(); }), fugle = [];
        for (let i = 0; i < 13; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: kortT, color: 0x4a4440, transparent: true, opacity: 0.85, depthWrite: false, fog: false })); sp.layers.set(1); scene.add(sp); fugle.push(sp); }
        levende.liv.push(t => { const v = t * 0.11, cx = by[0] + Math.cos(v) * 120 + Math.cos(v * 2.3) * 30, cz = by[1] + Math.sin(v) * 95, rx = -Math.sin(v), rz = Math.cos(v); fugle.forEach((sp, i) => { const rk = Math.ceil(i / 2), side = i % 2 ? 1 : -1; sp.position.set(cx - rx * rk * 3.4 + rz * side * rk * 2.6, (58 + Math.sin(t * 0.6 + i) * 2.5 - rk * 0.6) * k, cz - rz * rk * 3.4 - rx * side * rk * 2.6); const st = 2.1 * k; sp.scale.set(st, st * (0.5 + 0.5 * Math.sin(t * 9 + i * 1.7)), 1); }); }); }
      // sejlbåden: en rolig runde på åbent vand, fri af land og af færgens rute
      { const hv = sted('havnen') || by, ss = sted('saelstenen'), fri = (x, z) => !paaLand(x, z) && !(ss && Math.hypot(x - ss[0], z - ss[1]) < 95) && FAERGERUTE.every((a, i) => { const b = FAERGERUTE[i + 1]; if (!b) return true; const dx = b[0] - a[0], dz = b[1] - a[1], q = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - q * dx, z - a[1] - q * dz) > 110; }); let midt = null;
        for (let r = 260; r < 900 && !midt; r += 60) for (let v = 0; v < 6.28 && !midt; v += 0.35) { const cx = hv[0] + Math.cos(v) * r, cz = hv[1] + Math.sin(v) * r; if (Array.from({ length: 14 }, (_, i) => i / 14 * 6.283).every(a => fri(cx + Math.cos(a) * 150, cz + Math.sin(a) * 110) && fri(cx + Math.cos(a) * 190, cz + Math.sin(a) * 150))) midt = [cx, cz]; }
        if (midt) { const g = new THREE.Group(), hvid = S.aften ? 0xaab0cc : 0xfbfaf4; boks(g, hvid, 7.5, 1.1, 2.3, 0, 0.5, 0); boks(g, 0x2c5a8a, 7.7, 0.3, 2.4, 0, 0.05, 0); cyl(g, 0x8a6a45, 0.14, 10, 0.4, 5.6, 0);
          const sejl = (pkt) => { const f = new THREE.Shape(); f.moveTo(...pkt[0]); f.lineTo(...pkt[1]); f.lineTo(...pkt[2]); f.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(f), new THREE.MeshBasicMaterial({ color: hvid, side: THREE.DoubleSide })); g.add(m); return m; };
          sejl([[0.2, 1.6], [0.2, 10.4], [-3.9, 1.6]]); sejl([[0.7, 1.4], [0.7, 9], [3.6, 1.4]]); g.scale.setScalar(k * 2.1); scene.add(g); levende.sejler = g;
          levende.liv.push(t => { const v = t * 0.035; g.position.set(midt[0] + Math.cos(v) * 150, 0.2 + Math.sin(t * 1.1) * 0.25, midt[1] + Math.sin(v) * 110); g.rotation.set(Math.sin(t * 0.9) * 0.05, -Math.atan2(Math.cos(v) * 110, -Math.sin(v) * 150), 0.1 + Math.sin(t * 0.7) * 0.03); }); } }
    } }

  // skyer: nogle få lave over øerne og et lag højt oppe, som turen ned går igennem
  const skyKort = [T.skyBillede(1), T.skyBillede(2), T.skyBillede(3)], skyer = new THREE.Group(); scene.add(skyer); levende.skyer = [];
  for (let i = 0; i < S.skyer; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: skyKort[i % 3], color: F.sky, transparent: true, opacity: S.aften ? 0.5 : 0.9, depthWrite: false, fog: false })); const b = 330 + rnd() * 260; sp.scale.set(b, b * 0.6, 1); sp.position.set(-3000 + rnd() * 6000, 300 + rnd() * 130, -2300 + rnd() * 3400); sp.layers.set(1); skyer.add(sp); levende.skyer.push(sp); }
  if (S.skyskygger) { const sm = laerred(256, g => { levende.skyer.forEach(() => 0); }); const plet = new THREE.MeshBasicMaterial({ map: laerred(128, g => blødPlet(g, 64, 64, 64, '20,30,50', 0.2)), transparent: true, depthWrite: false }); levende.skygger = levende.skyer.map(sp => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), plet); m.rotation.x = -Math.PI / 2; m.scale.set(sp.scale.x * 1.15, sp.scale.x * 0.85, 1); m.renderOrder = -1; m.layers.set(1); scene.add(m); return m; }); }
  levende.lag = new THREE.Group(); scene.add(levende.lag);
  const disFlade = new THREE.PlaneGeometry(1, 1); // disbanker ligger fladt hen over vand og land
  if (S.morgendis) for (let i = 0; i < 46; i++) { const sp = new THREE.Mesh(disFlade, new THREE.MeshBasicMaterial({ map: skyKort[i % 3], color: 0xffe9d2, transparent: true, opacity: 0.15 + rnd() * 0.13, depthWrite: false, fog: false })); const b = 900 + rnd() * 1300; sp.scale.set(b, b * 0.5, 1); sp.rotation.set(-Math.PI / 2, 0, (rnd() - 0.5) * 0.5); sp.layers.set(1); sp.renderOrder = 2; const v = rnd() * 6.283, d = 900 + rnd() * 3600; sp.position.set(MIDTE.x + Math.cos(v) * d, 22 + rnd() * 30, MIDTE.z + Math.sin(v) * d); sp.userData.fart = 2 + rnd() * 4; sp.userData.alfa = sp.material.opacity; scene.add(sp); (levende.dis = levende.dis || []).push(sp); }

  // eventyrstøv til turen ned
  const st = []; for (let i = 0; i < 500; i++) st.push((rnd() - 0.5), rnd(), (rnd() - 0.5));
  const stg = new THREE.BufferGeometry(); stg.setAttribute('position', new THREE.Float32BufferAttribute(st, 3));
  levende.stoev = new THREE.Points(stg, new THREE.PointsMaterial({ map: laerred(64, g => { blødPlet(g, 32, 32, 32, '255,226,150', 0.9); blødPlet(g, 32, 32, 9, '255,255,240', 1); }), size: 7, sizeAttenuation: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); scene.add(levende.stoev);

  levende.solRetning = solRetning; if (film) film.saet(scene, kamera, S, solRetning);
  document.body.dataset.stil = S.id;
  tilpas(); bygSkylag(); renderer.shadowMap.needsUpdate = true;
}

function bygSkylag() { // skylaget ligger over kameraets slutsted, så det passer til både pc og telefon. Midt i laget er skyerne tætte, så startskærmen står på et skydække.
  const g = levende.lag; g.clear(); const rnd = tilfaeldig(21), kort = [T.skyBillede(4), T.skyBillede(5), T.skyBillede(6)];
  for (let i = 0, n = lille ? 150 : 210; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: kort[i % 3], color: S.farver.sky, transparent: true, opacity: S.aften ? 0.75 : 0.95, depthWrite: false, fog: false })); const taet = i % 4 === 3, b = slut.afstand * (taet ? 0.34 + rnd() * 0.3 : 0.5 + rnd() * 0.5); sp.scale.set(b, b * 0.62, 1); const v = rnd() * 6.283, d = Math.sqrt(rnd()) * slut.afstand * (taet ? 0.55 : i % 5 < 3 ? 1.5 : 3.4); sp.position.set(MIDTE.x + Math.cos(v) * d, slut.lagY + (rnd() - 0.5) * slut.lagTyk * (taet ? 0.5 : 1), MIDTE.z + Math.sin(v) * d); g.add(sp); }
}

// ---------- kameraet ----------
function tilpas() {
  const b = innerWidth, h = innerHeight; renderer.setPixelRatio(taethed(taethedLoft)); renderer.setSize(b, h, false); if (film) film.stoerrelse(b, h, renderer.getPixelRatio());
  // Øerne ses fra syd. På en stående telefon ses de mere oppefra, så de fylder mere af den høje skærm, og kameraet sigter lidt mod øst, så Østerhoved kommer med.
  const hoej = h > b; kamera.fov = hoej ? 56 : 44; kamera.aspect = b / h; kamera.updateProjectionMatrix();
  const vf = THREE.MathUtils.degToRad(kamera.fov) / 2, hf = Math.atan(Math.tan(vf) * kamera.aspect);
  slut.el = hoej ? 48 : 18.5; slut.az = 188;
  slut.afstand = Math.max((hoej ? 1840 : 2000) / Math.tan(hf), 1250 / Math.tan(vf));
  MIDTE.copy(OEMIDTE).add(new THREE.Vector3(hoej ? 110 : 0, 0, slut.afstand * (hoej ? 0.015 : 0.03)));
  slut.pos.copy(retning(slut.az, slut.el)).multiplyScalar(slut.afstand).add(MIDTE);
  slut.startY = slut.pos.y + slut.afstand * 1.25; slut.lagY = slut.pos.y + slut.afstand * 0.62; slut.lagTyk = slut.afstand * 0.22;
  if (scene) scene.fog.density = Math.max(S.dis.styrke * 0.34 / slut.afstand, 0.000045);
  styr.maxDistance = slut.afstand * 1.25; styr.minDistance = 75;
}
function stilKamera(pos, maal) { kamera.position.copy(pos); styr.target.copy(maal); kamera.lookAt(maal); }

const TUR = 11; // sekunder ned gennem skyerne
let skyggeKlar = false, tur = null, flyv = null, frosset = false, pauset = false, efter = null, naarLandet = null;
const blød = t => t * t * (3 - 2 * t), ud = t => 1 - Math.pow(1 - t, 3);
function turTil(u) { // u fra 0 (over skyerne) til 1 (fremme)
  const e = blød(blød(u)), el = THREE.MathUtils.lerp(86, slut.el, ud(u) * 0.35 + e * 0.65), az = slut.az + (1 - e) * 115;
  const y = THREE.MathUtils.lerp(slut.startY, slut.pos.y, e), d = y / Math.sin(THREE.MathUtils.degToRad(el));
  const p = retning(az, el).multiplyScalar(d).add(MIDTE); stilKamera(p, MIDTE);
  const iSky = Math.max(0, 1 - Math.abs(y - slut.lagY) / (slut.lagTyk * 1.5));
  document.getElementById('hvid').style.opacity = (iSky * 0.92).toFixed(3);
  levende.stoev.position.set(p.x, y - slut.afstand * 0.5, p.z).lerp(MIDTE, 0.25); levende.stoev.scale.set(slut.afstand * 0.9, slut.afstand * 1.1, slut.afstand * 0.9); levende.stoev.material.opacity = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.9; levende.stoev.rotation.y = u * 1.4;
  levende.lag.visible = u < 0.999; const lagAlfa = (S.aften ? 0.75 : 0.95) * (1 - blød(Math.max(0, (u - 0.62) / 0.3))); levende.lag.children.forEach(sp => { sp.material.opacity = Math.max(0, Math.min(1, lagAlfa)); });
  if (levende.dis) { const a = blød(Math.max(0, Math.min(1, (u - 0.7) / 0.3))); levende.dis.forEach(sp => { sp.material.opacity = sp.userData.alfa * a; }); }
  document.body.classList.toggle('paa-vej', u < 0.985);
}
function startTur(f) { flyv = null; naarLandet = f || null; tur = { t0: performance.now() }; styr.enabled = false; turTil(0); }
function landet() { tur = null; styr.enabled = true; turTil(1); levende.stoev.material.opacity = 0; document.getElementById('hvid').style.opacity = 0; document.body.classList.remove('paa-vej'); const f = naarLandet; naarLandet = null; if (f) f(); }

// ---------- flyv til et sted og hjem igen ----------
function flyvTil(x, z, afstand, el, tid = 1600, drej = 14) { if (tur) return; const maal = new THREE.Vector3(x, 0, z); flyv = { t0: performance.now(), tid, fra: kamera.position.clone(), til: retning(slut.az + drej, el).multiplyScalar(afstand).add(maal), maalFra: styr.target.clone(), maal }; }
function heleKortet(tid = 1600) { if (tur) return; flyv = { t0: performance.now(), tid, fra: kamera.position.clone(), til: slut.pos.clone(), maalFra: styr.target.clone(), maal: MIDTE.clone() }; }
const tmp = new THREE.Vector3();
function paaSkaerm(x, y, z, ud) { tmp.set(x, y, z).project(kamera); ud.synlig = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05; ud.x = (tmp.x + 1) / 2 * innerWidth; ud.y = (1 - tmp.y) / 2 * innerHeight; return ud; }

// ---------- tegn ----------
function tegn(nu) {
  const t = nu / 1000;
  if (tur) { const u = (nu - tur.t0) / 1000 / TUR; if (u >= 1) landet(); else turTil(u); }
  else if (flyv) { const u = Math.min(1, (nu - flyv.t0) / flyv.tid), e = blød(u); kamera.position.lerpVectors(flyv.fra, flyv.til, e); styr.target.lerpVectors(flyv.maalFra, flyv.maal, e); kamera.lookAt(styr.target); if (u >= 1) { const f = flyv.saa; flyv = null; if (f) f(); } }
  else if (!frosset) styr.update(S._dt || 0.016);
  kamera.near = Math.max(8, kamera.position.distanceTo(styr.target) * 0.02); kamera.updateProjectionMatrix();
  levende.vand.material.uniforms.time.value = t * 0.5;
  levende.himmel.position.copy(kamera.position);
  if (levende.lag.visible && !tur) levende.lag.rotation.y = t * 0.006; // skydækket driver langsomt, mens man vælger figur
  levende.skyer.forEach((sp, i) => { sp.position.x = ((sp.position.x + 3000 + (S._dt || 0) * (6 + i % 3 * 2)) % 6000) - 3000; if (levende.skygger) levende.skygger[i].position.set(sp.position.x - sp.position.y * solSkygge.x, 9 * S.hx, sp.position.z - sp.position.y * solSkygge.z); });
  // færgen sejler ud fra havnen, vender og kommer hjem igen
  { const p = FAERGERUTE, tid = 150, f = (t % tid) / tid, ud2 = f < 0.5, k = blød(ud2 ? f * 2 : 2 - f * 2) * 0.62; let L = 0; const led = []; for (let i = 0; i < p.length - 1; i++) { const d = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); led.push(d); L += d; } let s = 30 + k * (L - 30), i = 0; while (i < led.length - 1 && s > led[i]) s -= led[i++]; const a = p[i], b = p[i + 1], x = a[0] + (b[0] - a[0]) * s / led[i], z = a[1] + (b[1] - a[1]) * s / led[i]; levende.faerge.position.set(x, 0, z); const v = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) + (ud2 ? 0 : Math.PI); levende.faerge.rotation.y = v; levende.koelArm.position.set(x, 0, z); levende.koelArm.rotation.y = v; levende.koel.material.opacity = (S.aften ? 0.35 : 0.7) * Math.min(1, Math.sin(Math.min(1, f * 2 % 1) * Math.PI) * 3); }
  levende.lav.uniforms.tid.value = t;
  for (const sp of levende.roeg) { const u = (t * 0.07 + sp.userData.fase) % 1, q = sp.userData.fra; sp.position.set(q[0] + u * 16, q[1] + 1 + u * 22, q[2] + u * 5); const str = 2.5 + u * 11; sp.scale.set(str, str * 0.8, 1); sp.material.opacity = Math.sin(u * Math.PI) * (S.aften ? 0.32 : 0.42); }
  for (const sp of levende.maager) { const m = sp.userData, v = m.fase + t * m.fart; sp.position.set(m.cx + Math.cos(v) * m.r, m.y + Math.sin(v * 1.7) * 6, m.cz + Math.sin(v) * m.r); const str = 7; sp.scale.set(str, str * (0.55 + 0.45 * Math.sin(t * 5 + m.fase * 3)), 1); }
  for (const d of levende.dyr) d.userData.flyt(d, t);
  for (const f of levende.liv || []) f(t);
  if (skyggeKlar) levende.skov.opdater(kamera, frosset); // skyggerne tegnes én gang, i det første billede, mens alle træer er enkle
  if (film) film.tegn(t); else renderer.render(scene, kamera);
  skyggeKlar = true;
  if (efter) efter(t);
}

// Kan enheden ikke følge med, bliver billedet tegnet med færre punkter, og spejlingen i vandet kun hver anden gang.
const TRIN = lille ? [1.75, 1.3, 1, 0.8] : [2, 1.5, 1.1, 0.85]; let trin = 0, maalt = 0, maaltTid = 0, spejlHver = 1;
function maal(dt) {
  if (tur || location.search.includes('proeve')) return; maalt++; maaltTid += dt; if (maalt < 45 && maaltTid < 2.5) return;
  const snit = maaltTid / maalt; maalt = 0; maaltTid = 0;
  // Er den meget langsom, går den straks til laveste trin. Hjælper det heller ikke, får siden besked, så den kan vise kortet som billede i stedet.
  if (snit > 0.036 && trin < TRIN.length - 1) { trin = snit > 0.1 ? TRIN.length - 1 : trin + 1; taethedLoft = TRIN[trin]; if (trin >= 2) spejlHver = 2; tilpas(); }
  else if (snit > 0.14 && kort.forSloev) { const f = kort.forSloev; kort.forSloev = null; f(); }
}
let sidst = 0;
function loekke(nu) { if (nu - sidst < 12) { requestAnimationFrame(loekke); return; } // højst ca. 60 billeder i sekundet, også på skærme, der kan 120
  if (!frosset && !pauset && !document.hidden) { const dt = (nu - sidst) / 1000; S._dt = Math.min(0.1, dt); sidst = nu; maal(Math.min(dt, 0.5)); tegn(nu); } else sidst = nu; requestAnimationFrame(loekke); }

addEventListener('resize', () => { if (!S) return; tilpas(); bygSkylag(); if (tur) return; if (!flyv && kort.hjemme) stilKamera(slut.pos, MIDTE); });

export const kort = {
  THREE, data, lille, hjemme: true,
  // Byg kortet (5 = dag, 4 = aften) og stil kameraet over skyerne.
  start(stilId, aarstid) { byg(medAarstid(STILARTER.find(x => x.id === stilId) || STILARTER[4], aarstid)); tur = { t0: 0 }; styr.enabled = false; turTil(0); tur = null; requestAnimationFrame(loekke); },
  flyvNed(f) { startTur(f); },
  landStraks(f) { stilKamera(slut.pos, MIDTE); naarLandet = f || null; landet(); },
  flyvTil(x, z, afstand, el, tid, saa) { kort.hjemme = false; flyvTil(x, z, afstand, el, tid); if (flyv) flyv.saa = saa; },
  hele(tid, saa) { kort.hjemme = true; heleKortet(tid); if (flyv) flyv.saa = saa; },
  paaSkaerm, pause(til) { pauset = til; }, efterHvertBillede(f) { efter = f; },
  get paaVej() { return !!tur; }, get flyver() { return !!flyv; }, get aften() { return !!(S && S.aften); }, get slutAfstand() { return slut.afstand; },
  get afstand() { return kamera.position.distanceTo(styr.target); },
  get flyttet() { return !tur && !flyv && kamera.position.distanceTo(slut.pos) > slut.afstand * 0.06; },
  laas(til) { styr.enabled = !til && !tur; },
  drej(v) { styr.drej(v); }, vend(d) { styr.vend(d); }, nord() { styr.nord(); }, get syn() { return styr.stilling.az + 180; }, // syn = den vej, man kigger, i grader fra nord selv: false, kend(p) { LANDNET.push(p[0], p[1]); }, // kend = et sted på havet, man også må flyve hen til
  // knapperne, der drejer kortet; selv = man har selv flyttet kortet
  spor(id) { const f = levende.spor && levende.spor[id]; if (f) f(); }, // missionen har sat et spor på kortet
};

// Når man selv tager fat i kortet, er man ikke længere hjemme ved hele kortet. En flyvning til et sted må afbrydes, men ikke dykket ned i en mission.
styr.brugt = () => { kort.hjemme = false; kort.selv = true; };
// Land i et net på 40 m (og alle steder med en prik, også dem på havet). Sigtepunktet holdes i nærheden, så man ikke ender ude på åbent vand.
const LANDNET = []; for (let z = -1840; z < 1920; z += 40) for (let x = -3280; x < 1700; x += 40) if (data.land.some(l => iPolygon(x, z, l[0]))) LANDNET.push(x, z);
for (const q of data.steder) if (q.p) LANDNET.push(q.p[0], q.p[1]);
styr.land = (x, z) => { let m = 1e18, j = 0; for (let i = 0; i < LANDNET.length; i += 2) { const dx = LANDNET[i] - x, dz = LANDNET[i + 1] - z, d = dx * dx + dz * dz; if (d < m) { m = d; j = i; } } return [LANDNET[j], LANDNET[j + 1], Math.sqrt(m)]; };
styr.afbryd = () => { if (tur) return false; if (flyv) { if (flyv.saa) return false; flyv = null; } return true; };
styr.dobbelt = (x, z, az, el, afstand) => { if (tur || flyv) return; kort.hjemme = false; kort.selv = true; const maal = new THREE.Vector3(x, 0, z), a = Math.max(styr.minDistance, afstand * 0.42); flyv = { t0: performance.now(), tid: 620, fra: kamera.position.clone(), til: retning(az, Math.max(el, a < 400 ? 24 : el)).multiplyScalar(a).add(maal), maalFra: styr.target.clone(), maal }; };

// Til afprøvning: stop uret og tegn et bestemt øjeblik (u = hvor langt turen ned er, 0-1; null = fremme).
window.proeve = { styr, kamera, get scene() { return scene; }, get levende() { return levende; }, kort, frys(u, tid = 20) { frosset = true; S._dt = 0; if (u == null) { if (tur) landet(); } else { tur = { t0: 0 }; styr.enabled = false; turTil(u); tur = null; } const gemt = tur; tegn(tid * 1000); tur = gemt; }, tegn(tid = 20) { frosset = true; S._dt = 0; const f = flyv; if (f) { kamera.position.copy(f.til); styr.target.copy(f.maal); kamera.lookAt(f.maal); flyv = null; if (f.saa) f.saa(); } tegn(tid * 1000); }, fri() { frosset = false; } };
