// Fri flyvning over kortet. Man tager fat i jorden og trækker den rundt, ruller eller kniber for at komme tættere på
// (mod det sted, man peger), drejer og vipper med højre museknap, Skift og træk eller to fingre, og kan bruge piletasterne.
// Kameraet står altid på en kugle om et punkt på jorden (target): retning (az), højde over horisonten (hl) og afstand.
import * as THREE from 'three';

const RAD = Math.PI / 180, mellem = (v, a, b) => Math.min(b, Math.max(a, v));
const TASTER = { ArrowUp: 'frem', w: 'frem', ArrowDown: 'bag', s: 'bag', ArrowLeft: 'venstre', a: 'venstre', ArrowRight: 'hoejre', d: 'hoejre', q: 'drejV', e: 'drejH', '+': 'ind', '=': 'ind', '-': 'ud' };

export function lavStyring(kamera, flade, retning) {
  const s = {
    target: new THREE.Vector3(), enabled: true, minDistance: 75, maxDistance: 9000,
    minEl: 9, maxEl: 86, minHoejde: 17,      // kameraet kommer aldrig længere ned end 17 m over jorden
    graense: [-3250, 1700, -1800, 1900],      // så langt kan man flytte kortet (vest, øst, nord, syd)
    brugt: null,                              // kaldes, når man selv har flyttet kortet
    afbryd: null,                             // spørger, om en flyvning må afbrydes (false = lad den flyve færdig)
    dobbelt: null,                            // dobbelttryk: flyv tættere på punktet (x, z, az, hl, afstand)
    land: null,                               // giver nærmeste land [x, z, afstand], så man ikke farer vild på havet
  };
  let az = 0, hl = 30, afst = 1000, maalAfst = 1000, anker = null, knap = 0;
  const sidst = new THREE.Vector3(NaN, 0, 0), fart = { x: 0, z: 0, az: 0 };
  const straale = new THREE.Raycaster(), ndc = new THREE.Vector2(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), G = new THREE.Vector3();
  const nede = new Map(), taster = new Set(), spor = [];
  let art = null, to = null, toNyt = false, flyttet = 0, tryk = null;

  // Kameraet kan være flyttet udefra (en flyvning til et sted, eller hjem igen). Så læses stillingen af kameraet.
  function synk() { if (kamera.position.distanceToSquared(sidst) < 1e-4) return; A.copy(kamera.position).sub(s.target); afst = A.length() || 1; hl = Math.asin(mellem(A.y / afst, -1, 1)) / RAD; az = Math.atan2(A.x, -A.z) / RAD; maalAfst = afst; anker = null; fart.x = fart.z = fart.az = 0; sidst.copy(kamera.position); }
  function skriv() {
    afst = mellem(afst, s.minDistance, s.maxDistance);
    hl = mellem(hl, Math.max(s.minEl, Math.asin(Math.min(1, s.minHoejde / afst)) / RAD), s.maxEl);
    const g = s.graense; s.target.set(mellem(s.target.x, g[0], g[1]), 0, mellem(s.target.z, g[2], g[3]));
    if (s.land) { const l = s.land(s.target.x, s.target.z), maks = Math.max(60, afst * 0.22); if (l[2] > maks) { s.target.x = l[0] + (s.target.x - l[0]) * maks / l[2]; s.target.z = l[1] + (s.target.z - l[1]) * maks / l[2]; } } // jo tættere på, jo kortere fra land
    kamera.position.copy(retning(az, hl)).multiplyScalar(afst).add(s.target); kamera.lookAt(s.target); kamera.updateMatrixWorld(); sidst.copy(kamera.position);
  }
  // Det punkt på jorden, der ligger under et punkt på skærmen. Peger man op mod horisonten, regnes der, som om man pegede lidt ned, så kortet ikke stikker af.
  function paaJord(x, y, ud) {
    const r = flade.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); straale.setFromCamera(ndc, kamera);
    const o = straale.ray.origin, d = straale.ray.direction, dy = Math.min(d.y, -0.16 * Math.hypot(d.x, d.z)), t = o.y / -dy;
    return ud.set(o.x + d.x * t, 0, o.z + d.z * t);
  }
  // Flyt kortet, så jordpunktet g igen ligger under skærmpunktet.
  function hold(g, x, y) { paaJord(x, y, B); s.target.x += g.x - B.x; s.target.z += g.z - B.z; skriv(); }
  function maa() { return s.enabled && (!s.afbryd || s.afbryd()); }
  function iBrug() { if (s.brugt) s.brugt(); }

  flade.style.touchAction = 'none';
  flade.addEventListener('contextmenu', e => e.preventDefault());
  flade.addEventListener('pointerdown', e => {
    if (!maa() || (e.pointerType === 'mouse' && e.button > 2)) return;
    try { flade.setPointerCapture(e.pointerId); } catch (f) { /* fingeren er allerede løftet */ }
    synk(); nede.set(e.pointerId, { x: e.clientX, y: e.clientY }); fart.x = fart.z = fart.az = 0; maalAfst = afst; anker = null; spor.length = 0;
    if (nede.size === 1) { art = e.button || e.shiftKey || e.ctrlKey || e.altKey ? 'drej' : 'flyt'; paaJord(e.clientX, e.clientY, G); flyttet = 0; flade.classList.toggle('drejer', art === 'drej'); }
    else if (nede.size === 2) { const [a, b] = [...nede.values()]; art = 'to'; flyttet = 99; to = { d: Math.hypot(b.x - a.x, b.y - a.y) || 1, v: Math.atan2(b.y - a.y, b.x - a.x), afst, az, hl, ay: a.y, by: b.y, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, art: null, drejer: false, ga: paaJord(a.x, a.y, new THREE.Vector3()), gb: paaJord(b.x, b.y, new THREE.Vector3()) }; }
    else art = null;
  });
  flade.addEventListener('pointermove', e => {
    const p = nede.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (!s.enabled || (!dx && !dy)) return;
    if (nede.size === 1 && art === 'flyt') { flyttet += Math.hypot(dx, dy); if (flyttet < 4) return; hold(G, p.x, p.y); spor.push({ t: e.timeStamp, x: s.target.x, z: s.target.z, az }); iBrug(); }
    else if (nede.size === 1 && art === 'drej') { flyttet += Math.hypot(dx, dy); az -= dx * 0.3; hl += dy * 0.24; skriv(); spor.push({ t: e.timeStamp, x: s.target.x, z: s.target.z, az }); iBrug(); }
    else if (nede.size === 2 && to) toNyt = true; // to fingre regnes ud én gang pr. billede, når begge fingres nye plads er kendt
  });
  function toFingre(dt) {
    const [a, b] = [...nede.values()], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    let dv = Math.atan2(b.y - a.y, b.x - a.x) - to.v; dv = Math.atan2(Math.sin(dv), Math.cos(dv));
    if (!to.art) { // to fingre side om side, der går samme vej op eller ned, vipper kortet. Alt andet flytter, zoomer og drejer.
      const da = a.y - to.ay, db = b.y - to.by;
      if (Math.abs(da) > 12 && Math.abs(db) > 12 && da * db > 0 && Math.abs(d - to.d) < 0.18 * to.d && Math.abs(dv) < 0.16 && Math.abs(b.x - a.x) > Math.abs(b.y - a.y)) to.art = 'vip';
      else if (Math.abs(d - to.d) > 10 || Math.abs(dv) > 0.09 || Math.hypot(mx - to.mx, my - to.my) > 14) to.art = 'knib';
      else return;
    }
    if (to.art === 'vip') { hl = to.hl + ((a.y - to.ay) + (b.y - to.by)) / 2 * 0.3; skriv(); }
    else { // jorden under de to fingre bliver under fingrene: kortet flyttes, skaleres og drejes, til det passer
      if (!to.drejer && Math.abs(dv) > 0.14) to.drejer = true; // en lille skævhed i et knib skal ikke dreje kortet. Når det drejer, indhentes vinklen blødt, så der ikke kommer et ryk
      paaJord(a.x, a.y, A); paaJord(b.x, b.y, C);
      const px = C.x - A.x, pz = C.z - A.z, gx = to.gb.x - to.ga.x, gz = to.gb.z - to.ga.z, pl = Math.hypot(px, pz), gl = Math.hypot(gx, gz);
      if (pl > 0.01 && gl > 0.01) { afst *= gl / pl; if (to.drejer) { const v = Math.atan2(gx, -gz) - Math.atan2(px, -pz); az += Math.atan2(Math.sin(v), Math.cos(v)) / RAD * (1 - Math.exp(-dt * 16)); } }
      skriv(); maalAfst = afst; paaJord(a.x, a.y, A); paaJord(b.x, b.y, C);
      s.target.x += (to.ga.x + to.gb.x - A.x - C.x) / 2; s.target.z += (to.ga.z + to.gb.z - A.z - C.z) / 2; skriv();
    }
    iBrug();
  }
  const slip = e => {
    if (!nede.delete(e.pointerId)) return; try { flade.releasePointerCapture(e.pointerId); } catch (f) { /* allerede sluppet */ }
    const nu = e.timeStamp; // hændelsens egen tid, så glid og dobbelttryk også virker, når billederne kommer langsomt
    if (nede.size === 1) { const q = [...nede.values()][0]; art = 'flyt'; to = null; paaJord(q.x, q.y, G); spor.length = 0; return; } // fra to fingre til én: flyt videre med den, der er tilbage
    if (nede.size) return;
    flade.classList.remove('drejer');
    if (e.type === 'pointerup' && s.enabled) {
      // glid lidt videre i den fart, man slap kortet med
      const ny = spor.filter(q => nu - q.t < 110); if (ny.length > 1 && nu - ny[ny.length - 1].t < 60) { const f = ny[0], l = ny[ny.length - 1], dt = Math.max(0.016, (l.t - f.t) / 1000); fart.x = (l.x - f.x) / dt; fart.z = (l.z - f.z) / dt; fart.az = mellem((l.az - f.az) / dt, -220, 220); const v = Math.hypot(fart.x, fart.z), loft = afst * 2.2; if (v > loft) { fart.x *= loft / v; fart.z *= loft / v; } }
      // to hurtige tryk samme sted flyver tættere på
      if (art === 'flyt' && flyttet < 8) { if (tryk && nu - tryk.t < 340 && Math.hypot(e.clientX - tryk.x, e.clientY - tryk.y) < 32) { tryk = null; paaJord(e.clientX, e.clientY, A); if (s.dobbelt) s.dobbelt(mellem(A.x, s.graense[0], s.graense[1]), mellem(A.z, s.graense[2], s.graense[3]), az, hl, afst); } else tryk = { t: nu, x: e.clientX, y: e.clientY }; }
    }
    art = null; to = null; spor.length = 0;
  };
  flade.addEventListener('pointerup', slip); flade.addEventListener('pointercancel', slip);

  // Hjulet (og knib på en pegeplade) zoomer mod det sted, markøren står. Virker også, når markøren står på en prik.
  addEventListener('wheel', e => {
    const m = e.target; if (m !== flade && !(m && m.closest && m.closest('#prikker'))) return; e.preventDefault(); if (!maa()) return; synk();
    const d = mellem(e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 300 : 1) * (e.ctrlKey ? 7 : 1), -260, 260);
    maalAfst = mellem(maalAfst * Math.exp(d * 0.0017), s.minDistance, s.maxDistance); anker = { x: e.clientX, y: e.clientY }; fart.x = fart.z = fart.az = 0; iBrug();
  }, { passive: false });

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = TASTER[e.key] || TASTER[e.key.toLowerCase()]; if (!k) return;
    const m = e.target; if ((m && m.closest && m.closest('dialog, input, textarea, select, iframe, .cert')) || document.querySelector('dialog[open], .cert')) return;
    if (!maa()) return; e.preventDefault(); synk(); taster.add(k); iBrug();
  });
  addEventListener('keyup', e => { const k = TASTER[e.key] || TASTER[e.key.toLowerCase()]; if (k) taster.delete(k); });
  addEventListener('blur', () => { taster.clear(); knap = 0; });

  // Knapperne på skærmen: drej til venstre (-1) eller højre (1), så længe knappen holdes nede.
  s.drej = v => { if (v && !maa()) return; if (v) { synk(); iBrug(); } knap = v; };

  // Kompasset: s.vend(grader) drejer med det samme, mens man trækker i det. s.nord() drejer blødt, til nord er opad.
  let hjemAz = null;
  s.vend = d => { if (!maa()) return; synk(); hjemAz = null; az += d; skriv(); iBrug(); };
  s.nord = () => { if (!maa()) return; synk(); iBrug(); hjemAz = 180; };

  s.update = (dt = 0.016) => {
    synk(); if (nede.size || knap || taster.size) hjemAz = null;
    if (hjemAz != null && s.enabled) { const d = ((hjemAz - az) % 360 + 540) % 360 - 180; if (Math.abs(d) < 0.1) hjemAz = null; az += d * (1 - Math.exp(-dt * 7)); skriv(); } if (!s.enabled) { taster.clear(); knap = 0; return; }
    const k = n => (taster.has(n) ? 1 : 0);
    if (toNyt) { toNyt = false; if (nede.size === 2 && to) toFingre(dt); }
    if (!nede.size) {
      const frem = k('frem') - k('bag'), side = k('hoejre') - k('venstre'), drej = k('drejH') - k('drejV') + knap, zoom = k('ud') - k('ind');
      if (frem || side || drej) { // fremad er den vej, man kigger
        const a = az * RAD, fx = -Math.sin(a), fz = Math.cos(a), n = Math.hypot(frem, side) || 1, v = afst * 0.75, u = 1 - Math.exp(-dt * 9);
        fart.x += ((fx * frem - fz * side) / n * v - fart.x) * u; fart.z += ((fz * frem + fx * side) / n * v - fart.z) * u; fart.az += (-drej * 75 - fart.az) * u;
      }
      if (zoom) { maalAfst = mellem(maalAfst * Math.exp(zoom * dt * 1.5), s.minDistance, s.maxDistance); anker = null; }
      if (Math.abs(fart.x) + Math.abs(fart.z) > afst * 0.004 || Math.abs(fart.az) > 0.6) {
        s.target.x += fart.x * dt; s.target.z += fart.z * dt; az += fart.az * dt; skriv();
        if (!(frem || side || drej)) { const f = Math.exp(-dt * 6); fart.x *= f; fart.z *= f; fart.az *= f; }
      } else fart.x = fart.z = fart.az = 0;
    }
    // zoom blødt mod målet, og hold fast i jorden under markøren imens
    if (Math.abs(Math.log(maalAfst / afst)) > 0.002) { if (anker) paaJord(anker.x, anker.y, A); afst *= Math.exp(Math.log(maalAfst / afst) * (1 - Math.exp(-dt * 11))); skriv(); if (anker) hold(A, anker.x, anker.y); }
    else if (maalAfst !== afst && !nede.size) { maalAfst = afst; anker = null; }
  };
  Object.defineProperty(s, 'stilling', { get() { synk(); return { az, hl, afst, x: s.target.x, z: s.target.z }; } });
  s.paaJord = (x, y) => { synk(); const p = paaJord(x, y, new THREE.Vector3()); return [p.x, p.z]; };
  return s;
}
