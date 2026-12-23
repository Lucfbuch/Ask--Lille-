// Øernes huse, bygget ét ad gangen efter grundridset og det, der er set på skråfotos (feltet s i data.json, se huse/ og data.py).
// Et hus, der ikke er set, får højde og materiale fra BBR, når det findes, og ellers et almindeligt udseende for området.
import * as THREE from 'three';
import * as T from './tekstur.js';

const TAGNAVN = ['tegl', 'plade', 'straa', 'pap', 'tegl'], MURNAVN = ['puds', 'puds', 'tegl', 'trae'], Y0 = 0.9;
const vaelg = (t, vaegt) => { let s = 0; for (let i = 0; i < vaegt.length; i++) { s += vaegt[i]; if (t < s) return i; } return 0; };
const hex = c => typeof c === 'string' ? parseInt(c.slice(1), 16) : c;

// Et grundrids i vinkel deles i rektangler, der hver får sit eget tag med rygning, så længerne løber ind i hinanden som på et rigtigt hus.
function laenger(h, iPolygon) {
  const { ux, uz, vx, vz, cx, cz, a, b } = h.o; if (h.fyld > 0.93) return [{ u0: -a, u1: a, v0: -b, v1: b }];
  const P = h.r.map(q => [(q[0] - cx) * ux + (q[1] - cz) * uz, (q[0] - cx) * vx + (q[1] - cz) * vz]);
  const snit = k => { const s = P.map(q => q[k]).sort((x, y) => x - y), ud = []; for (const x of s) if (!ud.length || x - ud[ud.length - 1] > 0.7) ud.push(x); return ud; };
  const U = snit(0), V = snit(1), nu = U.length - 1, nv = V.length - 1; if (nu < 1 || nv < 1) return [{ u0: -a, u1: a, v0: -b, v1: b }];
  const inde = [], taget = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { inde.push(iPolygon((U[i] + U[i + 1]) / 2, (V[j] + V[j + 1]) / 2, P)); taget.push(false); }
  const ud = []; for (let runde = 0; runde < 7; runde++) { let bedst = null;
    for (let i0 = 0; i0 < nu; i0++) for (let j0 = 0; j0 < nv; j0++) for (let i1 = i0; i1 < nu; i1++) for (let j1 = j0; j1 < nv; j1++) {
      let ok = true, nyt = 0, A = 0; for (let i = i0; i <= i1 && ok; i++) for (let j = j0; j <= j1; j++) { const n = i * nv + j; if (!inde[n]) { ok = false; break; } const c = (U[i + 1] - U[i]) * (V[j + 1] - V[j]); A += c; if (!taget[n]) nyt += c; }
      if (ok && nyt > 1.5 && (!bedst || nyt + A * 0.15 > bedst.v)) bedst = { v: nyt + A * 0.15, i0, i1, j0, j1 }; }
    if (!bedst) break; for (let i = bedst.i0; i <= bedst.i1; i++) for (let j = bedst.j0; j <= bedst.j1; j++) taget[i * nv + j] = true;
    ud.push({ u0: U[bedst.i0], u1: U[bedst.i1 + 1], v0: V[bedst.j0], v1: V[bedst.j1 + 1] }); }
  return ud.length ? ud : [{ u0: -a, u1: a, v0: -b, v1: b }];
}

export function bygHuse({ HUSE, S, F, mat, scene, Samler, OP, iPolygon }) {
  const spande = {}, spand = n => spande[n] || (spande[n] = new Samler()), skorstene = [], vinter = S.aarstid === 'vinter', hvid = new THREE.Color(0xe4eaf0), k1 = new THREE.Color(), k2 = new THREE.Color();
  // Rigtige farver følger lyset: lidt køligere om aftenen, og et tyndt lag sne på tagene om vinteren, så farven stadig kan anes.
  const toen = (c, tag) => { k1.setHex(hex(c)); if (vinter && tag) k1.lerp(hvid, 0.55); if (S.aften) k1.multiply(k2.setRGB(0.8, 0.75, 0.68)); return k1.getHex(); };
  const gave = (Sm, c, lys) => Sm.saet(c, lys);

  // Askø Kirke bygges for sig, så den ligner: hvidkalket, røde tegltage, tårn i vest med kamtakkede gavle, skib, lavere kor mod øst og våbenhus mod nord.
  // Målene følger grundridset og skråfotos (project-files spilunivers/research/skraafoto/kirken-*.jpg).
  const bygKirke = () => {
    const C = [-118.45, 257.1], U = [0.99972, -0.02362], V = [0.02362, 0.99972], SK = 1.08, VF = OP, y0 = Y0;
    const kalk = gave(spand('mur|puds'), S.aften ? 0xe2d8c8 : 0xffffff, 1.04), tegl = gave(spand('tag|tegl'), F.tag[0], 1), ens = [0, 0.4, 0.4, 0.6], ting = spand('glat');
    // en længe: midte (cu, cv) i kirkens egne mål, halv længde a langs rygningen og halv bredde b. gavle: [første ende, anden ende] med kamtakker; trin: antal takker
    const laenge = (cu, cv, a, b, tagfod, ryg, langsU, gavle, trin, over = 0.5) => {
      const L = langsU ? U : V, B = langsU ? V : [-U[0], -U[1]], mx = C[0] + (cu * U[0] + cv * V[0]) * SK, mz = C[1] + (cu * U[1] + cv * V[1]) * SK; a *= SK; b *= SK;
      const e = tagfod * VF, r = ryg * VF, P = (l, w, y) => [mx + l * L[0] + w * B[0], y, mz + l * L[1] + w * B[1]], tyk = 0.6;
      const kasse = (l, w, y, ll, lw, lh, Sm = kalk) => { const h = [ll / 2, lw / 2, lh / 2]; for (const [d, sg] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) { const k = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const q = [0, 0, 0]; q[d] = sg * h[d]; q[(d + 1) % 3] = i * h[(d + 1) % 3]; q[(d + 2) % 3] = j * h[(d + 2) % 3]; return P(l + q[0], w + q[1], y + q[2]); }); Sm.firkant(k[0], k[1], k[2], k[3], ens); } };
      for (const w of [-b, b]) kalk.firkant(P(-a, w, y0), P(a, w, y0), P(a, w, e), P(-a, w, e), ens);
      [-a, a].forEach((l, i) => {
        if (!gavle[i]) { kalk.firkant(P(l, -b, y0), P(l, b, y0), P(l, b, e), P(l, -b, e), ens); kalk.tri(P(l, -b, e), P(l, b, e), P(l, 0, r), [0, 0.4], [0.2, 0.4], [0.1, 0.6]); return; }
        const ind = l - Math.sign(l) * tyk / 2, top = r + over * VF; for (let k = 0; k < trin; k++) { const bund = k ? e + (top - e) * k / trin : y0, oppe = e + (top - e) * (k + 1) / trin + (k === trin - 1 ? 0.35 * VF : 0), bw = b * (1 - k / trin) + (k ? 0 : 0.12); kasse(ind, 0, (bund + oppe) / 2, tyk, bw * 2, oppe - bund); }
      });
      const l0 = -a + (gavle[0] ? tyk : -0.3), l1 = a - (gavle[1] ? tyk : -0.3), ud = 0.3, t0 = e - ud * (r - e) / b, skraa = Math.hypot(b + ud, r - t0), tu = [0, 0, (l1 - l0) / 2.4, skraa / 1.9];
      for (const sg of [-1, 1]) tegl.firkant(P(l0, sg * (b + ud), t0), P(l1, sg * (b + ud), t0), P(l1, 0, r), P(l0, 0, r), tu);
      return { kasse, a, b, e };
    };
    const moerk = 0x2b3038, blaend = 0xd9d4c9;
    const skib = laenge(0, 0, 6.35, 3.05, 3.6, 7.0, true, [false, true], 4); // skibet, koret mod øst og tårnet mod vest
    for (const l of [-3.6, 0, 3.6]) skib.kasse(l * SK, skib.b, 2.2 * VF, 0.75, 0.16, 1.35 * VF, ting.saet(moerk));
    for (const l of [-4.9, 4.2]) skib.kasse(l * SK, -skib.b, 2.2 * VF, 0.75, 0.16, 1.35 * VF, ting.saet(moerk));
    const kor = laenge(7.95, -0.7, 1.6, 2.4, 3.0, 5.6, true, [false, true], 3); kor.kasse(0, kor.b, 1.9 * VF, 0.65, 0.16, 1.15 * VF, ting.saet(moerk));
    const taarn = laenge(-8.78, -0.8, 2.38, 2.8, 10.9, 14.4, true, [true, true], 5, 0.9); // gavlspidsen er målt til 15,8 m i Skråfoto
    for (const sg of [-1, 1]) {
      for (const q of [-0.6, 0.6]) { taarn.kasse(q * SK, sg * taarn.b, 9.3 * VF, 0.45, 0.16, 1.05 * VF, ting.saet(moerk)); taarn.kasse(sg * taarn.a, q * SK, 9.3 * VF, 0.16, 0.45, 1.05 * VF, ting.saet(moerk)); } // glamhullerne
      for (let i = -2; i <= 2; i++) { const hoej = (2.7 - Math.abs(i) * 0.7) * VF; taarn.kasse(sg * (taarn.a + 0.03), i * 0.82 * SK, taarn.e + 0.25 * VF + hoej / 2, 0.1, 0.42, hoej, ting.saet(blaend)); } // blændingerne i gavlen
    }
    const vaaben = laenge(-0.85, -5.6, 2.55, 2.8, 2.6, 4.9, false, [true, false], 4); // våbenhuset mod nord med døren, og den lave tilbygning ved tårnet
    vaaben.kasse(-vaaben.a - 0.03, 0, 0.9 + 0.95 * VF, 0.12, 1.4, 1.9 * VF, ting.saet(0x4a3022));
    laenge(-6.05, -4.1, 2.4, 0.95, 2.0, 2.8, true, [false, false], 0);
  };

  for (const h of HUSE) {
    if (h.kirke) { bygKirke(); continue; }
    const o = h.o, s = h.s || {}, m = h.m, stor = h.A > 260, lille = h.A < 32;
    let vf = h.sommerhus ? vaelg(h.t[0], [0.15, 0.15, 0.25, 0.45]) : stor ? vaelg(h.t[0], [0.55, 0.1, 0.35, 0]) : vaelg(h.t[0], [0.5, 0.25, 0.17, 0.08]);
    let tf = h.sommerhus ? vaelg(h.t[1], [0.1, 0.3, 0, 0.6]) : stor ? vaelg(h.t[1], [0.3, 0.6, 0, 0.1]) : vaelg(h.t[1], [0.55, 0.22, 0.13, 0.1]);
    let mur = h.sommerhus && vf === 2 ? 'trae' : MURNAVN[vf], fh = lille ? 2.1 : stor ? 3.6 : 2.4, rh = fh + (h.sommerhus ? Math.min(o.b * 0.45, 1.7) : Math.min(o.b * (stor ? 0.5 : 0.85), 4.6));
    if (m) { // højde, tag og væg fra BBR og Skråfoto i stedet for et gæt
      const tg = m.tag || '', vg = m.vaeg || ''; fh = m.fh; rh = Math.max(m.rh, fh + 0.5);
      if (/Strå/.test(tg)) tf = 2; else if (/Tegl|Betontagsten/.test(tg)) tf = 0; else if (/Fibercement/.test(tg)) tf = 1; else if (/Metal|Tagpap/.test(tg)) tf = 3;
      if (/Bindingsværk/.test(vg)) { vf = h.t[0] < 0.6 ? 0 : 1; mur = 'bindingsvaerk'; } else if (/Træ/.test(vg)) { vf = 3; mur = 'trae'; } else if (/Letbeton/.test(vg)) { vf = 0; mur = 'puds'; } else if (/Mursten/.test(vg)) { vf = vaelg(h.t[0], [0.45, 0.25, 0.3, 0]); mur = MURNAVN[vf]; } else if (/Metal|Fibercement/.test(vg)) { vf = 3; mur = 'trae'; }
      const kendt = { skolen: [1, 'tegl', 0], 'askoe-krukken': [1, 'puds', 3], museet: [1, 'puds', tf], koebmanden: [0, 'puds', tf], 'brandbilens-garage': [0, 'puds', tf] }[m.sted]; // det, Lucas har bekræftet
      if (kendt) [vf, mur, tf] = kendt;
      if (m.vf != null) vf = m.vf; if (m.sl) mur = m.sl; if (m.tf != null) tf = m.tf;
    }
    // Det, der er set på skråfotos hus for hus, går forud for alt andet.
    const kendt = s.mur || s.murfarve; mur = s.mur || mur; fh = s.fh || fh; rh = Math.max(s.rh || (s.fh ? s.fh + (rh - (m ? m.fh : fh)) : rh), fh); const tagslags = s.tag || TAGNAVN[tf], form = s.form || (h.tank ? 'fladt' : 'sadel');
    const lys = kendt ? 1 : 0.93 + h.t[2] * 0.12, murC = s.murfarve ? toen(s.murfarve) : S.aften ? toen(F.vaeg[vf]) : F.vaeg[vf], tagC = s.tagfarve ? toen(s.tagfarve, true) : F.tag[tf];
    const M = spand('mur|' + (mur === 'glas' ? 'plade' : mur)), TG = spand('tag|' + (tagslags === 'groent' || tagslags === 'glas' ? 'pap' : tagslags)), taendt = S.aften && !lille && h.t[3] < (h.sommerhus ? 0.25 : 0.72), RU = spand('rude' + (taendt ? '|lys' : '')), GL = spand('glat');
    const HV = Y0 + fh * OP, TOP = Y0 + rh * OP, hj = (u, v, y) => [o.cx + u * o.ux + v * o.vx, y, o.cz + u * o.uz + v * o.vz];
    M.saet(murC, lys); TG.saet(tagC, lys);
    if (h.tank || h.fyld < 0.45) { // runde tanke og skæve grundrids: mure efter omridset og fladt tag
      const r = h.r; for (let i = 0; i < r.length; i++) { const A = r[i], B = r[(i + 1) % r.length]; M.firkant([A[0], Y0, A[1]], [B[0], Y0, B[1]], [B[0], HV, B[1]], [A[0], HV, A[1]], [0, 0, Math.hypot(B[0] - A[0], B[1] - A[1]) / 2.4, 1]); }
      for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(r.map(q => new THREE.Vector2(q[0], q[1])), [])) TG.tri([r[i][0], HV, r[i][1]], [r[j][0], HV, r[j][1]], [r[k][0], HV, r[k][1]]); continue; }
    const dele = laenger(h, iPolygon), bred0 = Math.min(dele[0].u1 - dele[0].u0, dele[0].v1 - dele[0].v0) / 2, haeld = (TOP - HV) / Math.max(bred0, 0.5); let foerste = true;
    for (const d of dele) {
      const lu = d.u1 - d.u0, lv = d.v1 - d.v0, langsU = (lu >= lv) !== !!(s.paa_tvaers && foerste), a = (langsU ? lu : lv) / 2, b = (langsU ? lv : lu) / 2, mu = (d.u0 + d.u1) / 2, mv = (d.v0 + d.v1) / 2;
      const p = (l, w, y) => langsU ? hj(mu + l, mv + w, y) : hj(mu - w, mv + l, y), top = form === 'fladt' ? HV : foerste ? TOP : Math.min(HV + haeld * b, TOP);
      // facader med vinduer: [fra, til, udad]
      const side = (l0, w0, l1, w1, nl, nw, yA, yB, doer) => { // en mur fra (l0,w0) til (l1,w1) med højden yA i den ene ende og yB i den anden
        const L = Math.hypot(l1 - l0, w1 - w0); M.firkant(p(l0, w0, Y0), p(l1, w1, Y0), p(l1, w1, yB), p(l0, w0, yA), [0, 0, L / 2.4, 1]); if (lille && L < 3.2) return;
        const n = h.A < 20 ? 0 : stor || mur === 'plade' ? Math.floor(L / 6.5) : Math.max(1, Math.floor((L - 0.8) / 2.7)), dn = doer && n > 1 ? Math.floor(n * h.t[1]) : -1, dl = (l1 - l0) / L, dw = (w1 - w0) / L, gu = 0.05;
        for (let i = 0; i < n; i++) { const c = L * (i + 0.5) / n, bb = i === dn ? 0.5 : h.sommerhus && h.t[2] > 0.5 ? 0.85 : 0.58, y0 = Y0 + (i === dn ? 0.05 : 0.85) * OP, y1 = Math.min(Y0 + 2.05 * OP, Math.min(yA, yB) - 0.15), q = (x, y) => p(l0 + dl * (c + x) + nl * gu, w0 + dw * (c + x) + nw * gu, y);
          if (y1 - y0 < 0.4) continue; if (i === dn) GL.saet(h.sommerhus ? 0x6d5a48 : [0x4c5f52, 0x5d4030, 0x37424d, 0xe9e4d8][Math.floor(h.t[0] * 4)]).firkant(q(-bb, y0), q(bb, y0), q(bb, y1), q(-bb, y1)); else RU.saet(s.vinduer ? toen(s.vinduer) : 0xffffff).firkant(q(-bb, y0), q(bb, y0), q(bb, y1), q(-bb, y1)); } };
      const ens = form === 'ensidig', yv = w => ens ? (w < 0 ? HV : top) : HV;
      side(-a, -b, a, -b, 0, -1, yv(-b), yv(-b), false); side(a, b, -a, b, 0, 1, yv(b), yv(b), foerste);
      for (const e of [-1, 1]) { side(e * a, -b, e * a, b, e, 0, yv(-b), yv(b), false); if (form === 'sadel') M.tri(p(e * a, -b, HV), p(e * a, b, HV), p(e * a, 0, top), [0, 0.4], [b / 1.2, 0.4], [b / 2.4, 0.7]); }
      const ud = lille ? 0.2 : 0.4, uv = (x, y) => [0, 0, x / 2.4, y / 1.9], tyk = 0.16 * OP;
      const kant = pts => { for (let i = 0; i < pts.length; i++) { const A = pts[i], B = pts[(i + 1) % pts.length]; TG.firkant([A[0], A[1] - tyk, A[2]], [B[0], B[1] - tyk, B[2]], B, A, [0, 0, 0.1, 0.1]); } }; // tagets tykkelse, så det ikke ligner papir
      if (form === 'fladt' || ens) { const u = ud * 0.7, y = 0.1 * OP, hl = (top - HV) / (2 * b), q = [p(-a - u, -b - u, HV + y - hl * u), p(a + u, -b - u, HV + y - hl * u), p(a + u, b + u, top + y + hl * u), p(-a - u, b + u, top + y + hl * u)]; TG.firkant(...q, uv(2 * a, 2 * b)); kant(q); }
      else { const hl = (top - HV) / b, t0 = HV - ud * hl, skraa = Math.hypot(b + ud, top - t0), v = form === 'valm' ? Math.min(b * 0.95, a) : -ud, L = 2 * (a + ud);
        for (const w of [-1, 1]) { const q = [p(-a - ud, w * (b + ud), t0), p(a + ud, w * (b + ud), t0), p(a - v, 0, top), p(-a + v, 0, top)]; TG.firkant(...q, uv(L, skraa)); kant([q[0], q[1]].concat(form === 'valm' ? [] : [q[2], q[3]])); }
        if (form === 'valm') for (const e of [-1, 1]) TG.tri(p(e * (a + ud), -b - ud, t0), p(e * (a + ud), b + ud, t0), p(e * (a - v), 0, top), [0, 0], [2 * b / 2.4, 0], [b / 2.4, skraa / 1.9]);
        else if (tagslags === 'straa' || tagslags === 'tegl') { const r = tagslags === 'straa' ? 0.4 : 0.16; TG.saet(tagC, lys * 0.86); for (const w of [-1, 1]) TG.firkant(p(-a - ud, w * r, top - r * hl + 0.09), p(a + ud, w * r, top - r * hl + 0.09), p(a + ud, 0, top + 0.12), p(-a - ud, 0, top + 0.12), uv(L, 0.4)); TG.saet(tagC, lys); } // rygningen
        if (foerste && s.solceller) { const w = p(0, 1, 0)[2] > p(0, -1, 0)[2] ? 1 : -1, y = (f) => HV + (top - HV) * (1 - f) + 0.12, l = Math.min(a * 0.7, 5); GL.saet(0x1d2636).firkant(p(-l, w * b * 0.85, y(0.85)), p(l, w * b * 0.85, y(0.85)), p(l, w * b * 0.2, y(0.2)), p(-l, w * b * 0.2, y(0.2))); }
        const antal = s.skorsten ?? (!h.sommerhus && !lille && h.A > 70 && !stor ? 1 : 0); if (foerste) for (let i = 0; i < antal; i++) { const l = antal > 1 ? (i ? 0.6 : -0.6) * a : (h.t[2] - 0.5) * a * 1.1, c = 0.32, y1 = top + 0.75 * OP, y2 = top - 0.6; GL.saet(vinter ? 0xa58478 : 0x9a5a48);
          const K = [[-c, -c], [c, -c], [c, c], [-c, c]]; for (let j = 0; j < 4; j++) { const A = K[j], B = K[(j + 1) % 4]; GL.firkant(p(l + A[0], A[1], y2), p(l + B[0], B[1], y2), p(l + B[0], B[1], y1), p(l + A[0], A[1], y1)); } GL.firkant(...K.map(q => p(l + q[0], q[1], y1))); if (!h.sommerhus) skorstene.push(p(l, 0, y1)); } }
      foerste = false;
    }
  }
  for (const n in spande) { const [slags, type] = n.split('|'); let m; const o = { vertexColors: true, side: THREE.DoubleSide };
    if (slags === 'mur') m = mat({ map: T.murFlade(type), ...o }); else if (slags === 'tag') m = mat({ map: T.tagBillede(type === 'pap' ? 'plade' : type, 0xffffff, 400 + type.length), ...o });
    else if (slags === 'rude') { const b = T.rudeBillede(); m = mat({ map: b.farvet, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o }); if (type) { m.emissiveMap = b.lys; m.emissive = new THREE.Color(0xffb060); m.emissiveIntensity = 3.2; } }
    else m = mat({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, ...o });
    const net = spande[n].net(m); net.castShadow = slags !== 'rude'; net.receiveShadow = true; scene.add(net); }
  return skorstene;
}
