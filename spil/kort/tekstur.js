// Mønstre, der tegnes af koden selv (ingen billedfiler): støj, blade, bark, mure, tage og det malede terræn.
import * as THREE from 'three';

export function tilfaeldig(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const hex = (h, lys = 1) => { const r = Math.min(255, (h >> 16 & 255) * lys) | 0, g = Math.min(255, (h >> 8 & 255) * lys) | 0, b = Math.min(255, (h & 255) * lys) | 0; return `rgb(${r},${g},${b})`; };
const rgba = (h, a, lys = 1) => `rgba(${Math.min(255, (h >> 16 & 255) * lys) | 0},${Math.min(255, (h >> 8 & 255) * lys) | 0},${Math.min(255, (h & 255) * lys) | 0},${a})`;

export function laerred(b, h, tegn) { const c = document.createElement('canvas'); c.width = b; c.height = h; tegn(c.getContext('2d'), b, h); return c; }
export function somTekstur(c, gentag) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (gentag) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }

// Blød, flisebar støj i flere lag (0-1).
export function stoej(N, seed, start = 4, lag = 5, fald = 0.55) {
  const rnd = tilfaeldig(seed), h = new Float32Array(N * N); let sum = 0;
  for (let o = 0, celler = start, styrke = 1; o < lag; o++, celler *= 2, styrke *= fald) {
    sum += styrke; const g = new Float32Array(celler * celler).map(() => rnd()), trin = N / celler;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const gx = x / trin, gy = y / trin, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), x1 = (x0 + 1) % celler, y1 = (y0 + 1) % celler; h[y * N + x] += styrke * ((g[y0 * celler + x0] * (1 - sx) + g[y0 * celler + x1] * sx) * (1 - sy) + (g[y1 * celler + x0] * (1 - sx) + g[y1 * celler + x1] * sx) * sy); }
  }
  for (let i = 0; i < h.length; i++) h[i] /= sum; return h;
}
// Støj som gråt billede, hvor midtergrå er "ingen ændring" (til at lægge oven på farver).
export function stoejBillede(N, seed, kontrast = 1, start = 4) {
  const h = stoej(N, seed, start);
  return laerred(N, N, (g) => { const im = g.createImageData(N, N); for (let i = 0; i < N * N; i++) { const v = Math.max(0, Math.min(255, (0.5 + (h[i] - 0.5) * kontrast * 2) * 255)); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); });
}

// Normalkort til krusningerne i vandet.
export function boelgeNormaler(kraft) {
  const N = 256, hh = stoej(N, 11, 8, 5, 0.62), h = (x, y) => hh[((y + N) % N) * N + (x + N) % N] * 2.3;
  const c = laerred(N, N, (g) => { const im = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = (h(x + 1, y) - h(x - 1, y)) * kraft, dy = (h(x, y + 1) - h(x, y - 1)) * kraft, l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4; im.data[i] = (-dx / l * 0.5 + 0.5) * 255; im.data[i + 1] = (-dy / l * 0.5 + 0.5) * 255; im.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); });
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// Skyer: bløde totter, der er flossede i kanten.
export function skyBillede(seed) {
  const N = 256, s = stoej(N, seed + 40, 6, 4, 0.6), rnd = tilfaeldig(seed);
  const c = laerred(N, N, (g) => { for (let i = 0; i < 34; i++) { const v = rnd() * 6.283, d = rnd() * 62, x = 128 + Math.cos(v) * d * 1.02, y = 140 - Math.abs(Math.sin(v)) * d * 0.7, r = 26 + rnd() * 36, a = 0.3 + rnd() * 0.3; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.55, `rgba(255,255,255,${a * 0.8})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    const im = g.getImageData(0, 0, N, N); for (let i = 0; i < N * N; i++) { const a = im.data[i * 4 + 3] / 255; im.data[i * 4 + 3] = Math.max(0, Math.min(1, a * (0.55 + s[i] * 0.9) + (s[i] - 0.5) * 0.5 * a)) * 255; const lys = 215 + s[i] * 40; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = Math.min(255, lys + a * 20); } g.putImageData(im, 0, 0); });
  return somTekstur(c);
}

// En klump blade med gennemsigtig baggrund (alpha masking). aebler = røde prikker imellem.
export function bladBillede(seed, aebler, bar) {
  const rnd = tilfaeldig(seed);
  if (bar) return somTekstur(laerred(128, 128, (g) => { // nøgne kviste om vinteren: en vifte, der deler sig
    g.lineCap = 'round'; const kvist = (x, y, v, l, b, d) => { const x1 = x + Math.cos(v) * l, y1 = y + Math.sin(v) * l, lys = 170 + rnd() * 85 | 0; g.strokeStyle = `rgb(${lys},${lys},${lys})`; g.lineWidth = b; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); if (d) for (let i = 0; i < 3; i++) kvist(x + (x1 - x) * (0.45 + i * 0.27), y + (y1 - y) * (0.45 + i * 0.27), v + (i - 1) * 0.55 + (rnd() - 0.5) * 0.5, l * 0.66, Math.max(1.9, b * 0.7), d - 1); };
    for (let i = 0; i < 6; i++) kvist(64, 64, i * 1.047 + rnd() * 0.5, 27, 4.4, 2); }));
  return somTekstur(laerred(128, 128, (g) => {
    for (let i = 0; i < 95; i++) { const v = rnd() * 6.283, d = Math.sqrt(rnd()) * 52, x = 64 + Math.cos(v) * d, y = 64 + Math.sin(v) * d, lys = 185 + rnd() * 70 | 0; g.save(); g.translate(x, y); g.rotate(rnd() * 6.283); g.fillStyle = `rgb(${lys},${lys},${lys})`; g.beginPath(); g.ellipse(0, 0, 9 + rnd() * 5, 4.5 + rnd() * 2.5, 0, 0, 6.283); g.fill(); g.restore(); }
    if (aebler) for (let i = 0; i < 9; i++) { g.fillStyle = rnd() < 0.5 ? '#ff5a48' : '#ff8a5c'; g.beginPath(); g.arc(22 + rnd() * 84, 22 + rnd() * 84, 5.5, 0, 6.283); g.fill(); }
  }));
}
export function barkBillede() {
  const rnd = tilfaeldig(8);
  return somTekstur(laerred(64, 64, (g) => { g.fillStyle = '#bbb'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 70; i++) { const lys = 120 + rnd() * 120 | 0; g.fillStyle = `rgba(${lys},${lys},${lys},0.6)`; g.fillRect(rnd() * 64, rnd() * 64, 1.5 + rnd() * 2, 8 + rnd() * 22); } }), true);
}
// Højdekort til stenene: støj med revner (displacement mapping).
export function stenBillede() {
  const N = 128, s = stoej(N, 31, 4, 5, 0.6), r = stoej(N, 32, 6, 3, 0.5);
  const c = laerred(N, N, (g) => { const im = g.createImageData(N, N); for (let i = 0; i < N * N; i++) { const revne = Math.min(1, Math.abs(r[i] - 0.5) * 9); const v = (s[i] * 0.75 + 0.25) * (0.35 + 0.65 * revne) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); });
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// Mure uden vinduer og uden farve: farven lægges på hus for hus. Øverst er der skygge fra taget, nederst en sokkel.
export function murFlade(slags) {
  const rnd = tilfaeldig(300 + slags.length), B = 128, H = 128;
  return somTekstur(laerred(B, H, (g) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, B, H);
    if (slags === 'trae') for (let x = 0; x < B; x += 8) { g.fillStyle = rgba(0x000000, 0.10 + rnd() * 0.14); g.fillRect(x, 0, 1.5, H); g.fillStyle = rgba(0x000000, rnd() * 0.05); g.fillRect(x, 0, 8, H); }
    else if (slags === 'plade') for (let x = 0; x < B; x += 16) { g.fillStyle = rgba(0x000000, 0.13); g.fillRect(x, 0, 3, H); g.fillStyle = rgba(0x000000, 0.05); g.fillRect(x + 3, 0, 5, H); }
    else if (slags === 'tegl') for (let y = 0; y < H; y += 8) for (let x = (y / 8 % 2) * 8 - 8; x < B; x += 16) { g.fillStyle = rgba(0x000000, 0.02 + rnd() * 0.13); g.fillRect(x, y, 15, 7); }
    else for (let i = 0; i < 260; i++) { g.fillStyle = rgba(0x000000, 0.01 + rnd() * 0.035); g.fillRect(rnd() * B, rnd() * H, 2 + rnd() * 8, 1 + rnd() * 3); }
    if (slags === 'bindingsvaerk') { g.fillStyle = '#2e2620'; g.fillRect(0, 0, 8, H); g.fillRect(0, 0, B, 8); g.fillRect(0, 58, B, 6); g.fillRect(62, 0, 7, H); }
    g.fillStyle = rgba(0x1a1410, 0.42); g.fillRect(0, H - 11, B, 11);
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0.22)'); gr.addColorStop(0.2, 'rgba(0,0,0,0)'); gr.addColorStop(0.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = gr; g.fillRect(0, 0, B, H);
  }), true);
}
// Ét vindue med karm og sprosser, og et billede af, hvor det lyser om aftenen.
export function rudeBillede() {
  const N = 64, tegn = (karm, glas) => laerred(N, N, g => { g.fillStyle = karm; g.fillRect(0, 0, N, N); g.fillStyle = glas(g); g.fillRect(6, 6, N - 12, N - 12); g.fillStyle = karm; g.fillRect(N / 2 - 2.5, 0, 5, N); g.fillRect(0, 26, N, 4); });
  const f = tegn('#f6f2e8', g => { const gl = g.createLinearGradient(0, 0, 0, N); gl.addColorStop(0, '#6a8496'); gl.addColorStop(1, '#27323c'); return gl; }), l = tegn('#000', () => '#fff');
  return { farvet: somTekstur(f), lys: somTekstur(l) };
}
export function tagBillede(slags, farve, seed) {
  const rnd = tilfaeldig(seed), N = 128;
  return somTekstur(laerred(N, N, (g) => {
    g.fillStyle = hex(farve); g.fillRect(0, 0, N, N);
    if (slags === 'tegl') { for (let y = 0; y < N; y += 16) { for (let x = 0; x < N; x += 16) { g.fillStyle = rgba(rnd() < 0.5 ? 0x000000 : 0xffd0a0, 0.06 + rnd() * 0.12); g.fillRect(x, y, 15, 16); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 14, y, 2, 16); } g.fillStyle = 'rgba(0,0,0,0.30)'; g.fillRect(0, y + 13, N, 3); g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(0, y, N, 2); } }
    else if (slags === 'straa') { for (let i = 0; i < 900; i++) { g.fillStyle = rgba(rnd() < 0.5 ? 0x2a1c08 : 0xffe9b0, 0.05 + rnd() * 0.10); g.fillRect(rnd() * N, rnd() * N, 1.2, 10 + rnd() * 26); } for (let y = 0; y < N; y += 32) { g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, y + 29, N, 3); } }
    else { for (let y = 0; y < N; y += 16) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, y + 14, N, 2); } for (let i = 0; i < 160; i++) { g.fillStyle = rgba(rnd() < 0.5 ? 0x000000 : 0xffffff, 0.03 + rnd() * 0.05); g.fillRect(rnd() * N, rnd() * N, 6 + rnd() * 14, 3 + rnd() * 6); } }
  }), true);
}

// Det malede terræn: marker med plovspor, græs, sand langs kysten, veje og skygge under træer og huse (ambient occlusion).
// o = { px, x0, z0, str, land, arealer, skov, veje, huse, traeer, F (farver), billedbog, aften, rektangel }
export function malLand(o) {
  const { px, x0, z0, str, F } = o, k = px / str, X = x => (x - x0) * k, Z = z => (z - z0) * k, rnd = tilfaeldig(77);
  const sti = (g, r) => { g.beginPath(); r.forEach((p, i) => i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1]))); };
  const flade = (g, r) => { sti(g, r); g.closePath(); };
  const grov = stoejBillede(256, 5, 1.0, 3), fin = stoejBillede(256, 6, 1.0, 16);
  const c = laerred(px, px, (g) => {
    g.fillStyle = hex(F.land); g.fillRect(0, 0, px, px);
    const moenster = (billede, skala, alfa, maade) => { g.save(); g.globalAlpha = alfa; g.globalCompositeOperation = maade; g.scale(skala, skala); g.fillStyle = g.createPattern(billede, 'repeat'); g.fillRect(0, 0, px / skala, px / skala); g.restore(); };
    // marker, enge og plantager
    o.arealer.forEach((a, i) => {
      const t = tilfaeldig(50 + i), valg = a.valg ?? Math.floor(t() * 4), r = o.rektangel(a.r);
      const farve = a.c === 'farmland' ? F.marker[valg] : ({ brak: F.brak ?? F.land, meadow: F.eng, grass: F.eng, pitch: F.eng, cemetery: F.eng, orchard: F.plantage, farmyard: F.eng, playground: F.gaard, residential: F.sommerhus })[a.c];
      if (farve === undefined) return;
      g.save(); flade(g, a.r); g.clip(); g.fillStyle = hex(farve, 0.96 + t() * 0.08); g.fillRect(0, 0, px, px);
      if (a.c === 'farmland' || a.c === 'orchard' || a.c === 'meadow') { // plovspor og rækker langs markens længste side
        const trin = (a.c === 'orchard' ? a.raekke || 8.4 : a.c === 'meadow' ? 9 : 4.5) * k, v = a.v ?? Math.atan2(r.uz, r.ux), L = (r.a + r.b) * 1.5 * k;
        g.translate(X(r.cx), Z(r.cz)); g.rotate(v); g.lineWidth = Math.max(1, trin * 0.42);
        for (let y = -L, n = 0; y < L; y += trin, n++) { g.strokeStyle = n % 2 ? `rgba(40,30,10,${a.c === 'meadow' ? 0.035 : 0.075})` : `rgba(255,250,220,${a.c === 'meadow' ? 0.03 : 0.05})`; g.beginPath(); g.moveTo(-L, y + (rnd() - 0.5)); g.lineTo(L, y + (rnd() - 0.5)); g.stroke(); }
        if (a.c === 'farmland' && t() < 0.6) { g.strokeStyle = 'rgba(60,45,20,0.16)'; g.lineWidth = 1.6 * k; for (let y = -L; y < L; y += 24 * k) { g.beginPath(); g.moveTo(-L, y); g.lineTo(L, y); g.moveTo(-L, y + 2.2 * k); g.lineTo(L, y + 2.2 * k); g.stroke(); } } // sprøjtespor
      }
      g.restore();
      g.strokeStyle = rgba(0x1e2a12, o.billedbog ? 0.10 : 0.16); g.lineWidth = 1.6 * k; flade(g, a.r); g.stroke(); // markskel
    });
    for (const s of o.skov) { g.fillStyle = s.c === 'forest' ? rgba(F.trae[2], 0.7) : s.c === 'scrub' ? rgba(F.trae[2], 0.3) : hex(F.eng); flade(g, s.r); g.fill(); }
    // plæne om de huse, der ligger inde i en mark på kortdata (haver og gårde), og tagrør langs vandet
    { const mark = o.arealer.filter(a => a.c === 'farmland').map(a => a.r), inde = (x, z, r) => { let i = false; for (let a = 0, b = r.length - 1; a < r.length; b = a++) if ((r[a][1] > z) !== (r[b][1] > z) && x < (r[b][0] - r[a][0]) * (z - r[a][1]) / (r[b][1] - r[a][1]) + r[a][0]) i = !i; return i; };
      const have = o.huse.filter(h => mark.some(r => inde(h.r[0][0], h.r[0][1], r))); g.lineJoin = 'round'; for (const [b, a] of [[40, 0.45], [32, 0.95]]) for (const h of have) { g.strokeStyle = g.fillStyle = rgba(F.eng, a); g.lineWidth = b * k; flade(g, h.r); g.stroke(); g.fill(); } }
    for (const s of o.strand || []) if (s.slags === 'siv') { flade(g, s.r); g.fillStyle = rgba(F.brak ?? F.land, 0.92, 0.94); g.fill(); g.strokeStyle = rgba(F.brak ?? F.land, 0.4); g.lineWidth = 4 * k; g.stroke(); }
    moenster(grov, px / 256 / 2.2, o.billedbog ? 0.16 : 0.28, 'soft-light'); moenster(fin, 2, 0.22, 'soft-light');
    // sand langs kysten, med vådt sand yderst
    g.lineJoin = g.lineCap = 'round';
    for (const r of o.land) { g.save(); flade(g, r); g.clip(); for (const [b, a] of [[34, 0.2], [23, 0.4], [13, 0.85]]) { g.strokeStyle = rgba(F.sand, a); g.lineWidth = b * k; flade(g, r); g.stroke(); } g.strokeStyle = rgba(F.sand, 0.9, 0.82); g.lineWidth = 5 * k; flade(g, r); g.stroke(); g.restore(); }
    for (const s of o.strand || []) if (s.slags !== 'siv') { flade(g, s.r); const f = s.slags === 'sten' ? 0x9d978a : F.sand; g.fillStyle = rgba(f, 0.8); g.fill(); g.strokeStyle = rgba(f, 0.35); g.lineWidth = 3 * k; g.stroke(); }
    // veje: mørk rabat under, så selve vejen, og to hjulspor på markvejene
    for (const v of o.veje) { if (v.s !== 'road') continue; const stor = v.c === 'unclassified' || v.c === 'residential', mellem = v.c === 'service' || v.c === 'unknown', b = v.bredde ? v.bredde * 0.85 : stor ? 4.2 : mellem ? 3 : v.c === 'track' ? 3.2 : 2;
      g.strokeStyle = rgba(0x20280f, v.overflade === 'graes' ? 0.1 : 0.22); g.lineWidth = (b + 3.5) * k; sti(g, v.p); g.stroke();
      g.strokeStyle = v.overflade === 'graes' ? rgba(F.sti, 0.4) : hex(stor || mellem ? F.vej : F.sti, mellem ? 0.94 : 1); g.lineWidth = b * k; sti(g, v.p); g.stroke();
      if (v.c === 'track' || v.overflade === 'graes') { g.strokeStyle = rgba(F.eng, 0.55); g.lineWidth = 0.9 * k; sti(g, v.p); g.stroke(); }
      else if (stor) { g.strokeStyle = 'rgba(0,0,0,0.07)'; g.lineWidth = 1.2 * k; sti(g, v.p); g.stroke(); } }
    // mørkere, hvor huse og træer møder jorden
    if (!o.billedbog) { g.fillStyle = 'rgba(12,18,8,0.5)'; g.shadowColor = 'rgba(12,18,8,0.75)'; g.shadowBlur = 6 * k; for (const h of o.huse) { flade(g, h.r); g.fill(); } g.shadowBlur = 0; g.shadowColor = 'transparent'; }
const plet = laerred(64, 64, p => { const gr = p.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(14,24,10,${o.billedbog ? 0.2 : 0.38})`); gr.addColorStop(0.5, `rgba(14,24,10,${o.billedbog ? 0.12 : 0.24})`); gr.addColorStop(1, 'rgba(14,24,10,0)'); p.fillStyle = gr; p.fillRect(0, 0, 64, 64); });
    for (const t of o.traeer) { const r = t[2] * 0.72 * k; g.drawImage(plet, X(t[0]) - r, Z(t[1]) - r, r * 2, r * 2); }
  });
  const t = somTekstur(c); t.anisotropy = 16; return t;
}
