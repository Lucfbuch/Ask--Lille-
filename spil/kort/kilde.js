// Askør og Lilleørs univers: det, man ser og trykker på oven på 3D-kortet (univers.html).
// Startskærm, turen ned, stederne på kortet, linjen nederst, missionerne i en ramme oven på kortet, æblerne og certifikatet.
// Selve kortet står i kort.js, lyden i lyd.js. Tekster, steder og missioner kommer fra siden (spil/byg.py skriver dem i #u-data).
// Intet bliver gemt på enheden: figur, lyd og æbler huskes kun, så længe siden er åben.
import { aarstidNu, HULE } from './stilarter.js';
import { lyd } from './lyd.js';
import data from './data.json';

const D = JSON.parse(document.getElementById('u-data').textContent), T = D.t;
const $ = s => document.querySelector(s);
const el = (navn, kl, tekst) => { const e = document.createElement(navn); if (kl) e.className = kl; if (tekst != null) e.textContent = tekst; return e; };
const fyld = (s, n) => s.replace('{n}', n);
const krop = document.body, laerred = $('#kort'), rod = laerred.dataset.rod || '', prikLag = $('#prikker'), linje = $('.u-linje');
const q = new URLSearchParams(location.search), time = new Date().getHours();
krop.classList.toggle('grov', matchMedia('(pointer: coarse)').matches);
if (q.has('proeve')) krop.classList.add('proeve'); // til afprøvning: ingen glidende overgange, så et stillbillede viser det færdige
const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const aften = q.has('aften') || (!q.has('dag') && (time >= 20 || time < 6));
// Samme årstid som resten af siden. ?aarstid=vinter, foraar, sommer eller efteraar viser en anden.
const aarstid = ['vinter', 'foraar', 'sommer', 'efteraar', 'jul'].includes(q.get('aarstid')) ? q.get('aarstid') : aarstidNu();
const AEBLE = '<svg viewBox="0 0 20 22" aria-hidden="true"><path class="blad" d="M11.4 4.3C12.9 1.5 15.9.8 18.3 1.5 17.3 4 14.5 5.4 11.4 4.3Z"/><path class="krop" d="M10 7.2C8.2 5.8 5.6 5.6 3.6 7 1.2 8.7.6 12 1.6 15.2 2.6 18.4 5 21 7.4 21c1 0 1.7-.5 2.6-.5s1.6.5 2.6.5c2.4 0 4.8-2.6 5.8-5.8 1-3.2.4-6.5-2-8.2-2-1.4-4.6-1.2-6.4.2Z"/></svg>';

let kort = null, hvem = null, lydTil = true, valgt = null, ramme = null, fremme = false, certVist = false;
const aebler = {}, STEDER = D.steder, MISSIONER = STEDER.filter(s => s.fil && !s.hule);
const antal = () => MISSIONER.filter(s => aebler[s.id]).length, sum = () => MISSIONER.reduce((a, s) => a + (aebler[s.id] || 0), 0);
// Hulen: æblerne kan bruges på tøj og ting. Kortet husker, hvad der er brugt og købt, så længe siden er åben. Intet gemmes.
let brugt = 0, toej = ''; const HULESKADER = ['tag', 'doer', 'rent', 'gulv', 'pejs', 'kurv', 'garderobe'], HULEALT = 15, koebt = [], // de syv ting, der skal sættes i stand i hulen, og alt, der kan købes (se hule.js)
   penge = () => Math.max(0, sum() - brugt);
const STORE = STEDER.filter(s => s.fil), HULEN = STEDER.find(s => s.hule); // æblerne og hulen: de store mærker
const HUS = '<svg viewBox="0 0 22 22" aria-hidden="true"><path class="hoej" d="M1.5 19.5C1.5 10.5 5.8 4 11 4s9.5 6.5 9.5 15.500Z"/><circle class="doer" cx="11" cy="14.6" r="4.3"/><circle class="knop" cx="13.2" cy="14.9" r=".8"/></svg>';

// ---------- lydknappen ----------
const lydKnap = $('.u-lyd');
function visLyd() { lydKnap.setAttribute('aria-pressed', String(!lydTil)); lydKnap.setAttribute('aria-label', lydTil ? T.lydFra : T.lydTil); }
lydKnap.addEventListener('click', () => { lydTil = !lydTil; visLyd(); lyd.saet(lydTil); });

// ---------- drej kortet: pilene og kompasset nederst til højre ----------
const kompas = $('.u-kompas'), kanDreje = () => kort && kort.drej && fremme && !ramme;
document.querySelectorAll('.u-dv,.u-dh').forEach(k => {
  const v = k.classList.contains('u-dv') ? -1 : 1, stop = () => { if (kort && kort.drej) kort.drej(0); };
  k.addEventListener('pointerdown', e => { if (!kanDreje()) return; k.setPointerCapture(e.pointerId); kort.drej(v); });
  k.addEventListener('pointerup', stop); k.addEventListener('pointercancel', stop); k.addEventListener('lostpointercapture', stop);
  k.addEventListener('click', e => { if (e.detail === 0 && kanDreje()) { kort.drej(v); setTimeout(stop, 420); } }); // med tastaturet: et lille stykke pr. tryk
});
if (kompas) { // træk rundt i kompasset, eller tryk på det for at få nord opad
  let sidst = null, drejet = 0; const vinkel = e => { const r = kompas.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  kompas.addEventListener('pointerdown', e => { if (!kanDreje()) return; kompas.setPointerCapture(e.pointerId); sidst = vinkel(e); drejet = 0; });
  kompas.addEventListener('pointermove', e => { if (sidst == null || !kanDreje()) return; const v = vinkel(e), d = ((v - sidst) % 360 + 540) % 360 - 180; sidst = v; drejet += Math.abs(d); if (drejet > 4) kort.vend(-d); });
  for (const n of ['pointerup', 'pointercancel']) kompas.addEventListener(n, () => { sidst = null; });
  kompas.addEventListener('click', () => { if (kanDreje() && drejet <= 4) kort.nord(); drejet = 0; });
}
if (window.ResizeObserver && linje) new ResizeObserver(() => krop.style.setProperty('--linje', linje.offsetHeight + 'px')).observe(linje); // kompasset står lige over linjen nederst

// ---------- prikkerne på kortet ----------
// Steder med en mission er et æble. De andre er en lille prik. Ligger to æbler for tæt til en finger, står de som ét med et tal, og et tryk flyver tættere på.
for (const s of STEDER) {
  const sted = s.hule ? (q => q && [q[0] + HULE[0], q[1] + HULE[1]])(kortSted('lilleoe-plantagerne')) : (kortSted(s.sted) || s.p); s.p = sted || [0, 0]; s.hoejde = s.hule ? 17 : 16;
  const k = s.el_ = el('button', 'prik' + (s.hule ? ' hule' : s.fil ? ' mission' : '')); k.type = 'button';
  k.innerHTML = (s.hule ? HUS : s.fil ? AEBLE + '<i class="pips"><b></b><b></b><b></b></i>' : '<i class="rund"></i>') + '<span></span>'; k.lastChild.textContent = s.navn;
  k.addEventListener('click', () => { vaelg(s); if (s.historie && !s.fil && fremme && !ramme) historie(s); }); prikLag.append(k);
}
function kortSted(id) { const s = data.steder.find(x => x.id === id); return s ? s.p : null; }
const klynger = [0, 1, 2, 3].map(() => { const k = el('button', 'prik mission klynge'); k.type = 'button'; k.innerHTML = AEBLE + '<em></em>'; k.hidden = true; prikLag.append(k); const o = { el: k, medl: [] }; k.addEventListener('click', () => taettere(o.medl)); return o; });
function visPrik(s) { const n = aebler[s.id] || 0; s.el_.dataset.aebler = n; s.el_.setAttribute('aria-label', s.navn + (n ? ', ' + fyld(T.afTre, n) : '')); }
STEDER.forEach(visPrik);

const P = { x: 0, y: 0, synlig: false };
function flyt() { if (kompas && kort && !kort.flad) kompas.style.setProperty('--n', (-kort.syn).toFixed(1) + 'deg');
  if (!fremme) return;
  for (const s of STEDER) { kort.paaSkaerm(s.p[0], s.hoejde, s.p[1], P, s.sted); s.x = P.x; s.y = P.y; s.syn = P.synlig && !(!kort.flad && P.y < 64 && (P.x > innerWidth - 150 || P.x < 190)); s.i = null; s.kant = false; }
  // (Øverst i hjørnerne sidder navnet, æbletælleren og lydknappen. Dér viger æbler og prikker, så intet ligger oven i hinanden.)
  // Steder med en historie, der ligger uden for hele kortet (Lindholm), står i kanten med navnet på, så man kan finde derud.
  if (!erUde) { const cx = innerWidth / 2, cy = innerHeight / 2, hx = cx - 26, op = cy - 84, ned = cy - (linje.offsetHeight || 60) - 30;
    for (const s of STEDER) { if (s.syn || s.fil || !s.historie || !isFinite(s.x) || !isFinite(s.y)) continue; const dx = s.x - cx, dy = s.y - cy, k = Math.min(dx ? hx / Math.abs(dx) : 9, dy ? (dy > 0 ? ned : op) / Math.abs(dy) : 9); if (k >= 1) continue; s.x = cx + dx * k; s.y = cy + dy * k; s.syn = s.kant = true; } }
  // På det flade billede kan man ikke flyve tættere på, så æbler, der ligger oven i hinanden, skubbes lidt fra hinanden i stedet for at blive til ét.
  if (kort.flad) for (let i = 0; i < 6; i++) for (const a of STORE) for (const b of STORE) { if (a === b) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d < 44) { const k = (44 - d) / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } }
  let n = 0; const taet = kort.flad ? 0 : krop.classList.contains('grov') ? 46 : 38, optaget = [];
  for (const s of MISSIONER) {
    if (!s.syn || s.i) continue;
    const g = MISSIONER.filter(o => o !== s && o.syn && !o.i && Math.hypot(o.x - s.x, o.y - s.y) < taet);
    if (!g.length || n >= klynger.length || s === valgt || g.includes(valgt)) { optaget.push(s); continue; }
    const k = klynger[n++], alle = [s, ...g]; alle.forEach(o => { o.i = k; });
    const x = alle.reduce((a, o) => a + o.x, 0) / alle.length, y = alle.reduce((a, o) => a + o.y, 0) / alle.length;
    if (k.medl.length !== alle.length || k.medl.some((o, i) => o !== alle[i])) { k.medl = alle; k.el.lastChild.textContent = alle.length; k.el.setAttribute('aria-label', alle.map(o => o.navn).join(', ')); }
    k.el.hidden = false; k.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; optaget.push({ x, y });
  }
  for (let i = n; i < klynger.length; i++) klynger[i].el.hidden = true;
  // Hulen bliver aldrig en del af en klynge. Ligger den for tæt på et æble, rykkes den lidt til siden.
  if (HULEN && HULEN.syn) { if (!kort.flad) for (let i = 0; i < 3; i++) for (const o of optaget) { const dx = HULEN.x - o.x, dy = HULEN.y - o.y, d = Math.hypot(dx, dy); if (d < 40) { const k = d > 1 ? 40 / d : 0; HULEN.x = o.x + (k ? dx * k : 40); HULEN.y = o.y + dy * k; } } optaget.push(HULEN); }
  for (const s of STEDER) {
    let vis = s.syn && !s.i;
    if (vis && !s.fil && s !== valgt) { vis = optaget.every(o => Math.hypot(o.x - s.x, o.y - s.y) > 30); if (vis) optaget.push(s); }
    s.el_.classList.toggle('skjult', !vis); s.el_.classList.toggle('kant', vis && s.kant); s.el_.classList.toggle('kant-h', vis && s.kant && s.x > innerWidth / 2); if (vis) s.el_.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`;
  }
  const ude = !kort.hjemme || kort.flyttet; if (ude !== erUde || !!kort.selv !== selv) { erUde = ude; selv = !!kort.selv; visLinje(); }
}
let erUde = false, selv = false;

function vaelg(s) {
  if (!fremme || ramme) return;
  valgt = s; lyd.vaelg(); kort.flyvTil(s.p[0], s.p[1], s.afstand, s.vinkel, 1500); visLinje();
}
function taettere(medl) {
  if (!fremme || ramme || !medl.length) return; let mindst = 1e9; const x = medl.reduce((a, o) => a + o.p[0], 0) / medl.length, z = medl.reduce((a, o) => a + o.p[1], 0) / medl.length;
  for (const a of medl) for (const b of medl) if (a !== b) mindst = Math.min(mindst, Math.hypot(a.x - b.x, a.y - b.y));
  valgt = null; lyd.klik(); kort.flyvTil(x, z, Math.max(260, Math.min(kort.afstand * Math.max(mindst, 4) / 120, kort.afstand * 0.6)), 36, 1400); visLinje();
}
function hele() { if (!fremme || ramme) return; valgt = null; kort.hele(1500); visLinje(); }

// ---------- linjen nederst ----------
const lSted = $('.u-sted'), lTekst = $('.u-tekst'), lAebler = $('.u-aebler'), lGaa = $('.u-gaa'), lHele = $('.u-hele');
function visLinje() {
  const n = antal(); krop.classList.toggle('har-valgt', !!valgt);
  STEDER.forEach(s => s.el_.classList.toggle('aktiv', s === valgt));
  lSted.textContent = valgt ? valgt.navn : ''; lSted.hidden = !valgt; lTekst.textContent = ''; lAebler.hidden = true; lAebler.textContent = ''; lGaa.hidden = true; lGaa.onclick = null;
  if (!valgt) {
    if (n === MISSIONER.length) { lTekst.textContent = T.alle; lGaa.hidden = false; lGaa.textContent = T.cert; lGaa.onclick = visCert; }
    else lTekst.textContent = n ? fyld(T.status, n) : T.tryk + (kort && !kort.flad && !kort.selv ? ' ' + (krop.classList.contains('grov') ? T.flyvFinger : T.flyvMus) : ''); // hvordan man flyver, står der, til man har prøvet det
  } else if (valgt.hule) {
    const fin = HULESKADER.every(id => koebt.includes(id)), kan = penge() > 0 && koebt.length < HULEALT; lTekst.textContent = fin ? (kan ? T.huleKoeb : T.huleFin) : kan ? T.huleRaad : valgt.tekst; lGaa.hidden = false; lGaa.textContent = T.gaaInd; const s = valgt; lGaa.onclick = () => aabn(s);
  } else if (valgt.fil) {
    const a = aebler[valgt.id] || 0; lTekst.textContent = valgt.tekst; if (valgt.historie) { const s = valgt, k = el('button', 'u-laes', T.historie); k.type = 'button'; k.onclick = () => historie(s); lTekst.append(' ', k); } lGaa.hidden = false; lGaa.textContent = a ? T.igen : T.start; const s = valgt; lGaa.onclick = () => aabn(s);
    if (a) { lAebler.hidden = false; lAebler.setAttribute('aria-label', fyld(T.afTre, a)); for (let i = 0; i < 3; i++) { const b = el('span', i < a ? '' : 'tom'); b.innerHTML = AEBLE; lAebler.append(b); } }
  } else if (valgt.historie) {
    const s = valgt, k = el('button', 'u-laes', T.historie); k.type = 'button'; k.onclick = () => historie(s); lTekst.append(valgt.historie.tekst.split(/(?<=[.!?])\s/)[0] + ' ', k);
  } else if (valgt.fakta) {
    lTekst.append(el('b', '', T.vidste), ' ' + valgt.fakta + ' ');
    if (valgt.kilde) { const k = el('span', 'u-kildelink', T.kilde + ': '), a = el('a', '', valgt.kilde[0]); a.href = valgt.kilde[1]; a.target = '_blank'; a.rel = 'noopener'; k.append(a); lTekst.append(k); }
  }
  lHele.hidden = !valgt && !erUde;
  if (HULEN && HULEN.el_) HULEN.el_.classList.toggle('kan', penge() > 0 && koebt.length < HULEALT); // hulen vipper, når der er æbler at bruge
  const t = $('.u-taeller'); t.querySelector('b').textContent = penge(); t.setAttribute('aria-label', fyld(T.aebler, penge()));
}
lHele.addEventListener('click', hele);
addEventListener('keydown', e => { if (e.key === 'Escape' && fremme && !ramme && !document.querySelector('.cert, dialog[open]') && (valgt || erUde)) hele(); });

// ---------- historierne ----------
// En boks midt på kortet: teksten til venstre og billederne til højre (dengang først, så i dag). Uden billeder er boksen smal og kun tekst.
const KRYDS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>', PIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>';
let hBoks = null, hVis = null;
function historie(s) {
  const h = s.historie; if (!h) return; lyd.klik();
  if (!hBoks) {
    hBoks = el('dialog', 'u-historie'); hBoks.setAttribute('aria-labelledby', 'h-navn'); document.body.append(hBoks);
    hBoks.addEventListener('click', e => { if (e.target === hBoks) hBoks.close(); });
    hBoks.addEventListener('keydown', e => { if (hVis && e.key === 'ArrowRight') hVis(1); if (hVis && e.key === 'ArrowLeft') hVis(-1); });
  }
  hBoks.textContent = ''; hBoks.classList.toggle('uden', !h.billeder.length); hVis = null;
  const luk = el('button', 'h-luk'); luk.type = 'button'; luk.setAttribute('aria-label', T.luk); luk.innerHTML = KRYDS; luk.onclick = () => hBoks.close();
  const tekst = el('div', 'h-tekst'); if (h.aar) tekst.append(el('p', 'h-aar', h.aar));
  const navn = el('h2', '', h.navn); navn.id = 'h-navn'; tekst.append(navn);
  for (const afsnit of h.tekst.split(/\n\s*\n/)) tekst.append(el('p', '', afsnit));
  if (h.kilder.length) { const k = el('p', 'h-kilder'); k.append(el('b', '', T.kilder + ': ')); h.kilder.forEach(([n, l], i) => { if (i) k.append(' · '); if (!l) return k.append(n); const a = el('a', '', n); a.href = l; a.target = '_blank'; a.rel = 'noopener'; k.append(a); }); tekst.append(k); }
  hBoks.append(luk, tekst);
  if (h.billeder.length) {
    const B = h.billeder, fig = el('div', 'h-billeder'), ram = el('div', 'h-ramme'), img = el('img'), under = el('div', 'h-under'), tid = el('p', 'h-tid'), bt = el('p', 'h-billedtekst'), kr = el('p', 'h-kredit'); let nr = 0;
    img.decoding = 'async'; ram.append(img); under.append(tid, bt, kr); fig.append(ram, under);
    const vis = d => {
      nr = (nr + d + B.length) % B.length; const b = B[nr]; img.width = b.w; img.height = b.h; img.alt = b.tekst; img.src = rod + b.fil;
      tid.textContent = (b.tid === 'nu' ? T.idag : T.dengang) + (b.aar ? ' · ' + b.aar : '') + (B.length > 1 ? '   ' + (nr + 1) + ' / ' + B.length : ''); bt.textContent = b.tekst;
      kr.textContent = T.foto + ': '; if (b.link) { const a = el('a', '', b.kredit); a.href = b.link; a.target = '_blank'; a.rel = 'noopener'; kr.append(a); } else kr.append(b.kredit);
      if (B.length > 1) { fig.setAttribute('aria-label', T.billedeAf.replace('{n}', nr + 1).replace('{m}', B.length)); new Image().src = rod + B[(nr + 1) % B.length].fil; }
    };
    if (B.length > 1) {
      for (const [kl, d, navn] of [['h-pil h-forrige', -1, T.forrige], ['h-pil h-naeste', 1, T.naeste]]) { const k = el('button', kl); k.type = 'button'; k.setAttribute('aria-label', navn); k.innerHTML = PIL; k.onclick = () => vis(d); ram.append(k); }
      let x0 = null; ram.addEventListener('pointerdown', e => { x0 = e.clientX; }); ram.addEventListener('pointerup', e => { if (x0 != null && Math.abs(e.clientX - x0) > 40) vis(e.clientX < x0 ? 1 : -1); x0 = null; });
      hVis = vis; fig.setAttribute('role', 'group');
    }
    vis(0); hBoks.append(fig);
  }
  if (hBoks.open) hBoks.close(); hBoks.showModal(); navn.tabIndex = -1; navn.focus(); tekst.scrollTop = 0; hBoks.scrollTop = 0;
}

// ---------- missionerne ----------
// Missionen åbner i en ramme, der dækker hele skærmen, mens kameraet dykker ned mod stedet. Kortet holder pause, til den lukker igen.
function aabn(s) {
  if (ramme || !fremme) return; lyd.klik();
  const r = ramme = el('iframe', 'u-ramme'); r.allow = 'autoplay'; r.title = s.navn; r.src = `${s.fil}.html?univers&hvem=${hvem}&lyd=${lydTil ? 1 : 0}` + (toej ? '&toej=' + toej : '') + (s.hule ? `&ae=${penge()}&har=${koebt.join(',')}` : '');
  r.sted = s; r.foer = aebler[s.id] || 0; krop.classList.add('dykker'); krop.append(r); kort.laas(true);
  kort.flyvTil(s.p[0], s.p[1], s.afstand * 0.42, s.vinkel + 6, rolig ? 1 : 900, () => { r.dyk = true; visRamme(r); });
  r.ur = setTimeout(() => { r.klar = true; visRamme(r); }, 7000); // vis den alligevel, hvis missionen ikke melder sig
}
function visRamme(r) {
  if (ramme !== r || !r.klar || !r.dyk || r.vist) return; r.vist = true; clearTimeout(r.ur); r.classList.add('vist'); lyd.duk(true);
  setTimeout(() => { if (ramme === r) kort.pause(true); }, 600); try { r.focus(); } catch (e) { /* ikke vigtigt */ }
}
function luk() {
  const r = ramme; if (!r) return; ramme = null; clearTimeout(r.ur); const s = r.sted, ny = (aebler[s.id] || 0) - r.foer;
  kort.pause(false); kort.laas(false); lyd.duk(false); r.classList.remove('vist'); krop.classList.remove('dykker'); setTimeout(() => r.remove(), 500);
  valgt = s; kort.flyvTil(s.p[0], s.p[1], s.afstand, s.vinkel, 1400); visPrik(s); visLinje();
  if (aebler[s.id] && kort.spor) { kort.spor(s.id); if (antal() === MISSIONER.length) kort.spor('fest'); }
  if (ny > 0) { lyd.aebler(aebler[s.id]); const t = $('.u-taeller'); t.classList.remove('ny'); void t.offsetWidth; t.classList.add('ny'); s.el_.classList.remove('ny'); void s.el_.offsetWidth; s.el_.classList.add('ny'); }
  if (antal() === MISSIONER.length && !certVist) setTimeout(visCert, 1700); else setTimeout(() => { if (!ramme && !lGaa.hidden) lGaa.focus({ preventScroll: true }); }, 100);
}
addEventListener('message', e => {
  if (!ramme || e.source !== ramme.contentWindow || (e.origin !== location.origin && location.origin !== 'null') || !e.data || e.data.univers !== 1) return;
  const d = e.data;
  if (d.type === 'klar') { ramme.klar = true; visRamme(ramme); }
  if (d.type === 'resultat' && d.mission === ramme.sted.id) aebler[d.mission] = Math.max(aebler[d.mission] || 0, Math.max(1, Math.min(3, d.aebler | 0)));
  if (ramme.sted.hule && d.mission === 'hule') { // køb og tøjskift i hulen
    if (d.type === 'koeb' && /^[a-z]{2,12}$/.test(d.ting) && !koebt.includes(d.ting)) { const pris = Math.max(0, Math.min(9, d.pris | 0)); if (pris <= penge()) { brugt += pris; koebt.push(d.ting); visLinje(); } }
    if (d.type === 'toej') toej = /^[a-z]{2,12}$/.test(d.toej) ? d.toej : '';
  }
  if (d.type === 'lyd') { lydTil = !!d.til; visLyd(); lyd.saet(lydTil); }
  if (d.type === 'luk') luk();
});
function visCert() { certVist = true; if (typeof UniversCertifikat !== 'undefined') UniversCertifikat.vis({ hvem, aebler: sum(), sprog: D.sprog }); } // certifikat.js hentes af siden

// ---------- start ----------
function landet() { fremme = true; krop.classList.remove('rolig-ind'); krop.classList.add('fremme'); linje.hidden = false; visLinje(); lyd.hav(); }
function begynd(h) {
  if (hvem || !kort) return; hvem = h; krop.dataset.hvem = h; krop.classList.add('i-gang'); lyd.start(lydTil);
  if (rolig || kort.flad) { krop.classList.add('rolig-ind'); setTimeout(() => kort.landStraks(landet), 900); } // en rolig overgang i stedet for flyveturen
  else { lyd.vind(11); kort.flyvNed(landet); }
}
document.querySelectorAll('.u-valg button').forEach(k => k.addEventListener('click', () => begynd(k.dataset.hvem)));

function klar(k) {
  kort = k; kort.efterHvertBillede(flyt); if (kort.kend) for (const s of STEDER) kort.kend(s.p); krop.classList.add('klar'); visLyd();
  // Kan enheden slet ikke følge med i 3D, og er man ikke fløjet ned endnu, vises kortet som billede i stedet.
  kort.forSloev = () => { if (hvem || kort.flad) return; kort.pause(true); import('./flad.js').then(m => klar(m.fladtKort(aarstid))).catch(() => kort.pause(false)); };
  if (q.has('proeve')) window.proeveUnivers = { begynd, vaelg: id => vaelg(STEDER.find(s => s.id === id || s.sted === id)), aabn: id => aabn(MISSIONER.find(s => s.id === id)), hele, landet: () => { hvem = hvem || 'a'; krop.classList.add('i-gang'); kort.landStraks(landet); }, historie: id => historie(STEDER.find(s => s.sted === id)), giv: (id, n) => { aebler[id] = n; visPrik(MISSIONER.find(s => s.id === id)); visLinje(); }, flyt, STEDER, visCert };
}
// Kortet bygges efter første billede, så "Henter kortet" når at stå der.
requestAnimationFrame(() => setTimeout(() => {
  (q.has('fladt') ? Promise.reject(new Error('bedt om det flade kort')) : import('./kort.js').then(m => { m.kort.start(aften ? 4 : 5, aarstid); return m.kort; }))
    .catch(fejl => { console.warn('Kortet vises som billede:', fejl); return import('./flad.js').then(m => m.fladtKort(aarstid)); })
    .then(klar).catch(fejl => { console.warn(fejl); $('.u-venter').textContent = T.fejl; });
}, 30));
addEventListener('pagehide', () => lyd.stop());
