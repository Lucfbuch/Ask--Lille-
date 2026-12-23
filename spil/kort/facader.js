// Huse, der er tegnet efter fotos fra jorden: hver dør, rude, port og hvert skilt sidder dér, hvor det gør i virkeligheden.
// Målene kommer fra omraade-N-detaljer.json gennem set.json: fra = meter fra facadens venstre hjørne set udefra, bund og top = meter over jorden.
import * as THREE from 'three';

const hex = c => typeof c === 'string' ? parseInt(c.slice(1), 16) : c;
const NAVNE = [['nord', 0, -1], ['syd', 0, 1], ['oest', 1, 0], ['vest', -1, 0]];
// Hvilken side af huset en væg med normalen (nx, nz) er
export const sideNavn = (nx, nz) => NAVNE.reduce((b, q) => { const d = q[1] * nx + q[2] * nz; return !b || d > b[1] ? [q[0], d] : b; }, null)[0];

// Tegner én facade. a og b er væggens to hjørner [x, z], n er normalen ud fra huset, hs er murens overkant ved a og b.
export function bygFacade({ f, a, b, n, Y0, OP, GL, S, toen, skilte, boks, tagfod, ryg }) {
  const r = [n[1], -n[0]], left = a[0] * r[0] + a[1] * r[1] < b[0] * r[0] + b[1] * r[1] ? a : b, L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = f.bredde ? L / f.bredde : 1; // r peger mod højre for den, der ser på facaden
  const P = (u, y, ud = 0.05) => [left[0] + r[0] * u * k + n[0] * ud, Y0 + y * OP, left[1] + r[1] * u * k + n[1] * ud], v = Math.atan2(r[1], r[0]);
  const flade = (c, u0, u1, y0, y1, ud) => GL.saet(c).firkant(P(u0, y0, ud), P(u1, y0, ud), P(u1, y1, ud), P(u0, y1, ud));
  const kasse = (c, u, y, bu, by, dyb, ud) => { const m = P(u, y, ud); boks(GL.saet(c), m[0], m[1], m[2], bu * k, by * OP, dyb, v); };
  const glas = S.aften ? 0xffcf86 : 0x5d7682, moerk = S.aften ? 0x14161c : 0x25282c, karm = c => toen(c || '#f3f2ee');
  const rude = (q, sprosser = true) => { const u0 = q.fra, u1 = q.fra + q.bredde, y0 = q.bund, y1 = q.top, t = Math.min(0.11, q.bredde * 0.12), c = karm(q.ramme); flade(c, u0, u1, y0, y1, 0.06); const n2 = q.fag || (q.bredde > 0.75 && sprosser ? Math.round(q.bredde / 0.6) : 1), w = (u1 - u0 - t) / n2;
    for (let i = 0; i < n2; i++) flade(q.glas ? hex(q.glas) : glas, u0 + t + i * w, u0 + (i + 1) * w, y0 + t, y1 - t, 0.09); };
  if (f.gavltrekant && ryg) { const y0 = f.gavltrekant.bund, W = L / k, W0 = 0.02, e = Math.max(y0, tagfod); GL.saet(toen(f.gavltrekant.farve)); if (tagfod > y0) GL.firkant(P(W0, y0, 0.03), P(W - W0, y0, 0.03), P(W - W0, e, 0.03), P(W0, e, 0.03)); const s = W / 2 * (e - tagfod) / (ryg - tagfod); GL.tri(P(s, e, 0.03), P(W - s, e, 0.03), P(W / 2, ryg, 0.03));
    const c = new THREE.Color(toen(f.gavltrekant.farve)).multiplyScalar(0.8).getHex(); for (let u = 0.35; u < W; u += 0.35) { const t = tagfod + (ryg - tagfod) * (1 - Math.abs(u - W / 2) / (W / 2)) - 0.08; if (t > y0) flade(c, u - 0.018, u + 0.018, y0, t, 0.04); } } // gavlen er beklædt med lodrette brædder eller plader
  for (const q of [].concat(f.felter || [])) flade(toen(q.farve), q.fra, q.fra + q.bredde, q.bund, q.top, 0.035); // et stykke mur i en anden farve, fx en skjold
  for (const q of f.vinduer || []) rude(q);
  for (const q of f.doere || []) { if (/glas/.test(q.type || '')) rude(q); else { flade(karm(q.ramme), q.fra - 0.08, q.fra + q.bredde + 0.08, q.bund, q.top + 0.08, 0.06); flade(toen(q.farve || '#5c5a55'), q.fra, q.fra + q.bredde, q.bund, q.top, 0.09); } }
  for (const q of [].concat(f.porte || f.port || [])) { flade(karm(q.ramme || q.farve), q.fra - 0.12, q.fra + q.bredde + 0.12, q.bund || 0, q.top + 0.12, 0.06); flade(q.aaben ? moerk : toen(q.farve || '#4a4c4e'), q.fra, q.fra + q.bredde, q.bund || 0, q.top, 0.09); // porten har lodrette eller vandrette lister, så den ikke er en bar flade
    if (!q.aaben) { const c = new THREE.Color(toen(q.farve || '#4a4c4e')).multiplyScalar(0.78).getHex(), n2 = q.vandret ? Math.round((q.top - (q.bund || 0)) / 0.5) : Math.round(q.bredde / 0.32); for (let i = 1; i < n2; i++) if (q.vandret) { const y = (q.bund || 0) + (q.top - (q.bund || 0)) * i / n2; flade(c, q.fra, q.fra + q.bredde, y - 0.025, y + 0.025, 0.11); } else { const u = q.fra + q.bredde * i / n2, t = i === Math.round(n2 / 2) ? 0.05 : 0.02; flade(c, u - t, u + t, q.bund || 0, q.top, 0.11); } } }
  if (f.brandbil) { const m = f.brandbil.midt, K = (c, u, y, bu, by, d, ud) => kasse(toen(c), m + u, y, bu, by, d, ud); // brandbilen holder med snuden ude af porten, som i missionen
    K('#c4201c', 0, 1.35, 2.1, 1.75, 1.5, 0.85); K('#2c3a45', 0, 1.8, 1.85, 0.62, 0.04, 1.62); K('#d9322c', 0, 2.27, 2.0, 0.1, 1.3, 0.8); K('#25282b', 0, 1.05, 0.95, 0.36, 0.05, 1.62); for (const s of [-1, 1]) { K('#fff6d8', s * 0.76, 1.03, 0.4, 0.28, 0.06, 1.62); K('#1c1e20', s * 0.8, 0.32, 0.34, 0.64, 0.75, 1.0); K('#2f6fe0', s * 0.6, 2.42, 0.42, 0.2, 0.25, 1.2); K('#22262a', s * 1.16, 1.75, 0.1, 0.4, 0.12, 1.5); } K('#f4f3ef', 0, 0.66, 2.2, 0.26, 0.16, 1.68); K('#f4f3ef', 0, 2.4, 0.5, 0.16, 0.25, 1.2); }
  for (const q of f.ringe || []) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, b = (i + 1) / 12 * 6.2832, p = (v2, r2) => P(q.fra + Math.cos(v2) * r2, q.y + Math.sin(v2) * r2, 0.12); GL.saet(toen(q.farve)).firkant(p(a, q.r * 0.45), p(b, q.r * 0.45), p(b, q.r), p(a, q.r)); } // slangerulle
  for (const q of [].concat(f.aabent || [])) { flade(moerk, q.fra, q.fra + q.bredde, q.bund, q.top, 0.06); for (const u of q.stolper || []) kasse(toen('#3a3c3f'), u, (q.bund + q.top) / 2, 0.12, q.top - q.bund, 0.12, 0.12); }
  if (f.niche) flade(moerk, f.niche.fra, f.niche.fra + f.niche.bredde, 0.5, 2.7, 0.055);
  const g = f.glasparti; if (g) { // hele gavlen i glas: døre og faste ruder forneden, to trekantede ruder op under taget
    const c = karm(g.ramme), u0 = g.fra, u1 = g.fra + g.bredde, um = (u0 + u1) / 2, ms = g.midterstolpe, gl = S.aften ? glas : hex(g.glas || '#7d97a3'); GL.saet(c); for (const [A, B, h0, h1] of [[u0, um, g.top_side, g.top_midt], [um, u1, g.top_midt, g.top_side]]) GL.firkant(P(A, g.bund, 0.06), P(B, g.bund, 0.06), P(B, h1, 0.06), P(A, h0, 0.06));
    for (const q of g.nederst || []) rude({ ...q, ramme: g.ramme, glas: S.aften ? null : g.glas, fag: 1 });
    const ty = g.tvaerliste + 0.08, s = ms ? ms.bredde / 2 : 0.06; GL.saet(gl); GL.firkant(P(u0 + 0.12, ty, 0.09), P(um - s, ty, 0.09), P(um - s, g.top_midt - 0.16, 0.09), P(u0 + 0.12, g.top_side - 0.1, 0.09)); GL.firkant(P(um + s, ty, 0.09), P(u1 - 0.12, ty, 0.09), P(u1 - 0.12, g.top_side - 0.1, 0.09), P(um + s, g.top_midt - 0.16, 0.09));
    if (ms) flade(toen(ms.farve), ms.fra, ms.fra + ms.bredde, g.bund, g.top_midt, 0.12); }
  for (const [u, y] of f.lamper || []) kasse(S.aften ? 0xffd28a : 0xe6e2d8, u, y, 0.2, 0.3, 0.2, 0.15);
  for (const q of [].concat(f.baenk || f.hvid_baenk || [])) { kasse(toen(q.farve || '#f1efe9'), q.fra + q.bredde / 2, (q.bund || 0.5) - 0.02, q.bredde, 0.09, 0.45, 0.35); for (const e of [0.2, q.bredde - 0.2]) kasse(toen('#d8d4cb'), q.fra + e, ((q.bund || 0.5) + 0.4) / 2, 0.1, (q.bund || 0.5) - 0.4, 0.35, 0.3); }
  for (const q of [].concat(f.kasser || [])) kasse(toen(q.farve), q.fra + q.bredde / 2, (q.bund + q.top) / 2, q.bredde, q.top - q.bund, q.dybde || 0.5, (q.ud || 0) + (q.dybde || 0.5) / 2 + 0.05); // krukker, varmepumpe og andet, der står op ad muren
  for (const q of [].concat(f.skilt || f.skilte || [])) skilte.push({ q, hj: [P(q.fra, q.bund, 0.12), P(q.fra + q.bredde, q.bund, 0.12), P(q.fra + q.bredde, q.top, 0.12), P(q.fra, q.top, 0.12)] });
}
// Skiltene får rigtige bogstaver, tegnet i et billede for sig
export function bygSkilte({ skilte, scene, mat, S }) {
  for (const { q, hj } of skilte) { const w = 512, h = Math.max(48, Math.round(w * (q.top - q.bund) / q.bredde)), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (q.farve) { g.fillStyle = q.farve; g.fillRect(0, 0, w, h); }
    if (q.kant) { g.strokeStyle = q.kant; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); } const l = String(q.tekst || '').split('\n'); g.fillStyle = q.tekstfarve || '#222'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = h / l.length * 0.72; const skrift = () => g.font = `${q.fed === false ? 500 : 700} ${s}px "Source Sans 3", "Helvetica Neue", Arial, sans-serif`; skrift(); const br = Math.max(...l.map(t => g.measureText(t).width)); if (br > w * 0.92) { s *= w * 0.92 / br; skrift(); } l.forEach((t, i) => g.fillText(t, w / 2, h * (i + 0.53) / l.length));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap(i => hj[i]), 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); G.computeVertexNormals();
    const m = new THREE.Mesh(G, mat({ map: t, transparent: !q.farve, alphaTest: q.farve ? 0 : 0.3, color: S.aften ? 0xb8b4c4 : 0xffffff, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.layers.set(1); scene.add(m); }
}
// Træterrasse med gelænder og trapper efter mål
export function bygTerrasse({ t, GL, Y0, OP, toen, boks }) {
  const y = Y0 + t.hoejde * OP, r = t.r; for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(r.map(q => new THREE.Vector2(q[0], q[1])), [])) GL.saet(toen(t.farve || '#8d7f73', true)).tri([r[i][0], y, r[i][1]], [r[j][0], y, r[j][1]], [r[k][0], y, r[k][1]]);
  const trappe = q => (t.trapper || []).some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.3);
  r.forEach((p, i) => { const q = r[(i + 1) % r.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), v = Math.atan2(q[1] - p[1], q[0] - p[0]); GL.saet(toen('#6f6459')).firkant([p[0], Y0, p[1]], [q[0], Y0, q[1]], [q[0], y, q[1]], [p[0], y, p[1]]); if (!t.gelaender || (t.hegn && !t.hegn.includes(i))) return;
    const n = Math.max(1, Math.round(L / 1.4)); for (let k = 0; k < n; k++) { const m = [p[0] + (q[0] - p[0]) * (k + 0.5) / n, p[1] + (q[1] - p[1]) * (k + 0.5) / n]; if (trappe(m)) continue; GL.saet(toen('#c2c6c8')); boks(GL, m[0], y + 1.05, m[1], L / n, 0.06, 0.06, v); boks(GL, m[0], y + 0.55, m[1], L / n, 0.04, 0.04, v); boks(GL, m[0] - (q[0] - p[0]) / n / 2, y + 0.52, m[1] - (q[1] - p[1]) / n / 2, 0.06, 1.05, 0.06, v); } });
}
