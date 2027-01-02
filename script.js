// Små tekster, som scriptet selv skriver, på sidens sprog
const UI = ({
  da: { billede: 'Billede', forrige: 'Forrige billede', naeste: 'Næste billede', fotoMangler: 'Foto mangler', kopieret: 'Kopieret', soeg: 'Søg' },
  en: { billede: 'Photo', forrige: 'Previous photo', naeste: 'Next photo', fotoMangler: 'Photo missing', kopieret: 'Copied', soeg: 'Search' },
  de: { billede: 'Bild', forrige: 'Vorheriges Bild', naeste: 'Nächstes Bild', fotoMangler: 'Foto fehlt', kopieret: 'Kopiert', soeg: 'Suchen' }
})[(document.documentElement.lang || 'da').slice(0, 2)] || {};

// Havnetaksterne: Lolland Havne laver en ny side hvert år (takster-2027-for-lystsejlere osv.).
// Knappen på Sejlere går direkte til årets side. Uden script går den til oversigten, hvor siden kan vælges.
// Vagthunden tjekker hver dag, at årets side findes.
document.querySelectorAll('a[data-takster]').forEach(a => {
  a.href = 'https://lollandhavne.lolland.dk/lystbaadehavne/takster-' + new Date().getFullYear() + '-for-lystsejlere';
});

// Links til andre hjemmesider åbner i en ny fane, så vores side bliver stående. Links mellem
// vores egne sider, mailto: og tel: bliver i samme fane. Det afgøres ved klikket, så det også
// gælder links, der bygges eller skifter adresse undervejs.
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || !/^https?:$/.test(a.protocol)) return;
  const vores = [location.hostname, 'askoe-lilleoe.dk', 'www.askoe-lilleoe.dk'].includes(a.hostname);
  // På telefon og tablet bliver linket i samme fane, så tilbage-knappen fører hjem til os igen.
  const finger = matchMedia('(hover: none) and (pointer: coarse)').matches;
  if (vores) return;
  if (finger) a.removeAttribute('target');
  else { a.target = '_blank'; a.relList.add('noopener'); }
}, true);

// Årstidssiderne (Forår, Sommer, Efterår, Vinter) kan åbnes fra både Turist og Øbo. Stien øverst
// og stregen i menuen følger den side, man kom fra, og huskes, mens man bladrer mellem årstiderne.
(() => {
  const brod = document.querySelector('.aar-valg') && document.querySelector('.brod');
  if (!brod) return;
  let fra = null;
  try {
    const r = document.referrer ? new URL(document.referrer) : null;
    const side = r && r.hostname === location.hostname ? r.pathname.split('/').pop() : '';
    if (side === 'turist.html') fra = 'turist';
    else if (side === 'oebo.html') fra = 'oebo';
    else if (/^(foraar|sommer|efteraar|vinter)\.html$/.test(side)) fra = sessionStorage.getItem('aarstid-fra');
    if (fra) sessionStorage.setItem('aarstid-fra', fra); else sessionStorage.removeItem('aarstid-fra');
  } catch (e) {}
  if (fra !== 'turist') return;
  const menu = document.querySelector('nav a[href="turist.html"]');
  const navn = { da: 'Året rundt', en: 'All year round', de: 'Das ganze Jahr' }[document.documentElement.lang] || 'Året rundt';
  const led = brod.querySelectorAll('a');
  if (led.length < 3 || !menu) return;
  led[1].href = 'turist.html'; led[1].textContent = menu.textContent;
  led[2].href = 'turist.html#natur'; led[2].textContent = navn;
  document.querySelectorAll('nav a.aktiv').forEach(a => a.classList.remove('aktiv'));
  document.querySelectorAll('nav a[href="turist.html"]').forEach(a => a.classList.add('aktiv'));
})();

// Scroll reveal
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vist'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Mobil-menu: fuldskærm med store ord og "Book færgen" fast i bunden
(function () {
  const burger = document.querySelector('nav.top .burger');
  const nav = document.querySelector('nav.top');
  if (!burger || !nav) return;
  const panel = document.createElement('div');
  panel.className = 'mobilmenu';
  panel.id = 'mobilmenu';
  const liste = document.createElement('ul');
  nav.querySelectorAll('.nav-links a').forEach(a => {
    const li = document.createElement('li'); li.appendChild(a.cloneNode(true)); liste.appendChild(li);
  });
  panel.appendChild(liste);
  const cta = nav.querySelector('.nav-cta');
  if (cta) { const b = cta.cloneNode(true); b.className = 'btn btn-primary mobilmenu-book'; panel.appendChild(b); }
  document.body.appendChild(panel);
  burger.setAttribute('aria-controls', 'mobilmenu');
  const saet = aaben => {
    document.body.classList.toggle('menu-aaben', aaben);
    burger.setAttribute('aria-expanded', aaben ? 'true' : 'false');
    burger.textContent = aaben ? '✕' : '☰';
  };
  burger.addEventListener('click', () => saet(!document.body.classList.contains('menu-aaben')));
  panel.addEventListener('click', e => { if (e.target.closest('a')) saet(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') saet(false); });
})();

// Aktivt nav-link ud fra filnavn
const side = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a, .mobilmenu a').forEach(a => {
  if (a.getAttribute('href') === side) a.classList.add('aktiv');
});

// Karrusel: billederne ligger side om side og glider vandret. retning 1 = frem, -1 = tilbage.
function karruselStart(imgs, i){
  imgs.forEach((im, m) => { im.style.transition = 'none'; im.style.transform = 'translateX(' + (m === i ? 0 : 100) + '%)'; im.classList.toggle('vis', m === i); });
  if (imgs[0]) imgs[0].offsetWidth;
  imgs.forEach(im => { im.style.transition = ''; });
}
function karruselGlid(imgs, fra, til, retning){
  if (fra === til) return;
  const ind = imgs[til], ud = imgs[fra];
  ind.style.transition = 'none';
  ind.style.transform = 'translateX(' + (retning * 100) + '%)';
  ind.offsetWidth;
  ind.style.transition = '';
  ind.style.transform = 'translateX(0)';
  if (ud) ud.style.transform = 'translateX(' + (-retning * 100) + '%)';
  imgs.forEach((im, m) => im.classList.toggle('vis', m === til));
}

// Læs mere-modal til billedkort (ø-liv, øbo, historie).
// Siden lægger sine tekster i <script type="application/json" id="emne-data">.
// turist.html har sin egen modal-kode og bruger ikke denne.
(function(){
  const data = document.getElementById('emne-data');
  const modal = document.getElementById('infoModal');
  if (!data || !modal) return;
  const emner = JSON.parse(data.textContent);
  const billede = modal.querySelector('.im-billede');
  const titel = modal.querySelector('h3');
  const tekst = modal.querySelector('.im-tekst');
  const link = modal.querySelector('.im-link');
  let sidsteFokus = null;

  function aaben(key){
    const e = emner[key];
    if (!e) return;
    sidsteFokus = document.activeElement;
    titel.textContent = e.titel;
    tekst.replaceChildren(...e.tekst.map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
    billede.replaceChildren();
    billede.classList.remove('karrusel');
    if (e.billeder){
      // Karrusel: start på det billede, kortet viser lige nu
      const kort = document.querySelector('.foto-kort[data-emne="' + key + '"] [data-karrusel]');
      let i = kort ? (+kort.dataset.nr || 0) : 0;
      billede.classList.add('karrusel');
      const imgs = e.billeder.map(b => { const img = document.createElement('img'); img.src = b.img; img.alt = b.alt || ''; return img; });
      const prikker = document.createElement('div'); prikker.className = 'k-prikker';
      const knapper = e.billeder.map((b, n) => { const k = document.createElement('button'); k.type = 'button'; k.setAttribute('aria-label', UI.billede + ' ' + (n + 1)); k.addEventListener('click', () => vis(n)); return k; });
      prikker.append(...knapper);
      const pil = (cls, txt, lbl, d) => { const k = document.createElement('button'); k.type = 'button'; k.className = 'k-pil ' + cls; k.textContent = txt; k.setAttribute('aria-label', lbl); k.addEventListener('click', () => vis(i + d, d)); return k; };
      function vis(n, retning){
        const til = (n + imgs.length) % imgs.length;
        karruselGlid(imgs, i, til, retning || (n > i ? 1 : -1));
        i = til;
        knapper.forEach((k, m) => k.classList.toggle('vis', m === i));
      }
      billede.append(...imgs, pil('forrige', '‹', UI.forrige, -1), pil('naeste', '›', UI.naeste, 1), prikker);
      let x0 = null, y0 = null;
      billede.ontouchstart = ev => { x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; };
      billede.ontouchend = ev => { if (x0 === null) return; const dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) vis(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); };
      modal.onkeydown = ev => { if (ev.key === 'ArrowRight') vis(i + 1, 1); if (ev.key === 'ArrowLeft') vis(i - 1, -1); };
      karruselStart(imgs, i);
      knapper.forEach((k, m) => k.classList.toggle('vis', m === i));
    } else if (e.img){
      const img = document.createElement('img');
      img.src = e.img; img.alt = e.alt || '';
      if (e.pos) img.style.objectPosition = e.pos;
      billede.appendChild(img);
    } else {
      billede.innerHTML = '<div class="ph ph--flad" style="height:100%"><span class="ph-ikon">📷</span><span class="ph-navn">' + UI.fotoMangler + '</span><span class="ph-note"></span></div>';
      billede.querySelector('.ph-note').textContent = e.note || '';
    }
    if (e.link){ link.href = e.link.url; link.textContent = e.link.txt; link.hidden = false; }
    else link.hidden = true;
    modal.hidden = false; modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.im-luk').focus();
  }
  function luk(){
    modal.onkeydown = null;
    modal.hidden = true; modal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
    if (sidsteFokus) sidsteFokus.focus();
  }
  document.querySelectorAll('.foto-kort[data-emne]').forEach(btn => {
    btn.addEventListener('click', () => aaben(btn.dataset.emne));
  });
  modal.querySelector('.im-luk').addEventListener('click', luk);
  modal.addEventListener('click', e => { if (e.target === modal) luk(); });
  document.addEventListener('keydown', e => { if (!modal.hidden && e.key === 'Escape') luk(); });
  link.addEventListener('click', () => { if (link.getAttribute('href').startsWith('#')) luk(); });
})();


// Billedkarrusel i kort: bladrer roligt, kun mens kortet er synligt.
// Man kan også selv bladre på kortet med pilene eller ved at swipe, uden at åbne Læs mere.
document.querySelectorAll('[data-karrusel]').forEach((k, nr) => {
  const imgs = [...k.querySelectorAll('img')];
  if (imgs.length < 2) return;
  const prikker = k.querySelector('.k-prikker');
  const p = imgs.map(() => document.createElement('i'));
  if (prikker) prikker.append(...p);
  let i = 0, timer = null, selv = false;
  function hent(n){ const im = imgs[(n + imgs.length) % imgs.length]; if (im.loading === 'lazy') im.loading = 'eager'; }
  function vis(n, retning){
    const til = (n + imgs.length) % imgs.length;
    karruselGlid(imgs, i, til, retning || 1);
    i = til; k.dataset.nr = i;
    p.forEach((d, m) => d.classList.toggle('vis', m === i));
    hent(i + 1); hent(i - 1);
  }
  function stop(){ selv = true; clearTimeout(timer); clearInterval(timer); }
  karruselStart(imgs, 0);
  p.forEach((d, m) => d.classList.toggle('vis', m === 0));
  // Nabobillederne hentes først, når kortet er tæt på skærmen. Kort i en fane, der ikke er åbnet, henter ingenting.
  const taet = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)){ taet.disconnect(); hent(i + 1); hent(i - 1); } }, { rootMargin: '300px' });
  taet.observe(k);

  // Pile på kortet. Kortet er selv en knap, så pilene er spans, der ikke åbner Læs mere.
  const pil = (cls, txt, d) => {
    const s = document.createElement('span');
    s.className = 'k-pil k-pil--kort ' + cls; s.textContent = txt; s.setAttribute('aria-hidden', 'true');
    s.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); stop(); vis(i + d, d); });
    return s;
  };
  k.append(pil('forrige', '‹', -1), pil('naeste', '›', 1));

  // Swipe på billedet
  let x0 = null, y0 = null, swipet = false;
  k.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  k.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)){
      swipet = true; setTimeout(() => { swipet = false; }, 400);
      stop(); vis(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }
  }, { passive: true });
  const kort = k.closest('.foto-kort');
  if (kort) kort.addEventListener('click', e => { if (swipet){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  new IntersectionObserver(es => es.forEach(e => {
    clearTimeout(timer); clearInterval(timer);
    if (selv) return;
    // Flere karruseller på samme side skifter forskudt, ikke i takt
    if (e.isIntersecting) timer = setTimeout(() => { vis(i + 1, 1); timer = setInterval(() => vis(i + 1, 1), 4500); }, 4500 + (nr % 2) * 2250);
  }), { threshold: .3 }).observe(k);
});


// Færgen langs menuen: --p er hvor langt man er nået ned ad siden (0 til 1). Ændrer aldrig selve scrollen.
(function () {
  const o = document.querySelector('nav.top .overfart');
  if (!o) return;
  let venter = false;
  function opdater() {
    venter = false;
    const h = document.documentElement.scrollHeight - innerHeight;
    const p = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
    o.style.setProperty('--p', p.toFixed(4));
  }
  addEventListener('scroll', () => { if (!venter) { venter = true; requestAnimationFrame(opdater); } }, { passive: true });
  addEventListener('resize', opdater);
  opdater();
})();

// Let menu: gennemsigtig helt i toppen og slankere, når man scroller. Den gemmer sig aldrig.
// Færgen ligger fast langs menuens underkant og følger med, når menuen bliver slank.
(function () {
  const nav = document.querySelector('nav.top');
  if (!nav) return;
  const nxt = nav.nextElementSibling;
  if (nxt && nxt.matches('header.hero--foto')) document.body.classList.add('foto-top');
  const faerge = nav.querySelector('.overfart');
  if (faerge) document.body.appendChild(faerge);
  let venter = false;
  function opdater() {
    venter = false;
    const y = scrollY;
    nav.classList.toggle('ved-top', y < 10);
    // Menuen bliver altid stående, så færgen kan sejle hele vejen; den bliver bare slankere, når man er scrollet ned.
    const kompakt = y > 80;
    nav.classList.toggle('kompakt', kompakt);
    if (faerge) faerge.classList.toggle('op', kompakt);
  }
  addEventListener('scroll', () => { if (!venter) { venter = true; requestAnimationFrame(opdater); } }, { passive: true });
  opdater();
})();

// Chrome på iPhone kan lægge sin adresselinje oven på sidens top (fx efter genindlæsning), så menuen og færgen er skjult.
// Det kendes på, at siden melder sig lige så høj som hele skærmen, også under uret. Så rykkes menuen ned, til Chrome selv retter det.
(function () {
  if (!/CriOS/.test(navigator.userAgent)) return;
  const rod = document.documentElement;
  function maal() {
    const under = innerWidth < innerHeight && innerHeight >= screen.height - 10;
    if (under && scrollY > 10 && !rod.classList.contains('daekket')) return;
    rod.classList.toggle('daekket', under);
    if (under) rod.style.setProperty('--daekket', '80px');
    else rod.style.removeProperty('--daekket');
  }
  addEventListener('resize', maal);
  addEventListener('pageshow', maal);
  addEventListener('scroll', maal, { passive: true });
  [0, 300, 1000, 2500].forEach(ms => setTimeout(maal, ms));
})();

// Søgning: forstørrelsesglasset ved "Book færgen". Selve søgningen ligger i soeg.js.
(function () {
  const hoejre = document.querySelector('nav.top .nav-hoejre'), sprog = hoejre && hoejre.querySelector('.sprog');
  const mig = document.querySelector('script[src*="script.js"]');
  if (!sprog || !mig) return;
  const k = document.createElement('button');
  k.type = 'button'; k.className = 'soeg-knap';
  k.setAttribute('aria-label', UI.soeg); k.setAttribute('aria-expanded', 'false');
  k.innerHTML = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
  const vent = () => { k.dataset.vent = '1'; };
  k.addEventListener('click', vent);
  sprog.after(k);
  // Plads til "Book færgen", som er længere på engelsk og tysk
  const book = hoejre.querySelector('.nav-cta'), maal = () => { if (book && book.offsetWidth) hoejre.style.setProperty('--bookbredde', book.offsetWidth + 'px'); };
  maal(); addEventListener('resize', maal); if (document.fonts) document.fonts.ready.then(maal);
  const s = document.createElement('script');
  s.src = mig.src.replace(/script\.js.*$/, 'soeg.js?v=4');
  s.onload = () => k.removeEventListener('click', vent);
  document.body.appendChild(s);
})();

// Sprogvælger: det aktuelle sprog er en knap ("DA ▾"), de andre ligger i en lille menu.
(function () {
  const s = document.querySelector('nav.top .sprog');
  if (!s) return;
  const nu = s.querySelector('a[aria-current]');
  const andre = [...s.querySelectorAll('a:not([aria-current])')];
  if (!nu || !andre.length) return;
  const menu = document.createElement('div');
  menu.className = 'sprog-menu';
  andre.forEach(a => menu.appendChild(a));
  s.appendChild(menu);
  s.classList.add('knap');
  nu.setAttribute('role', 'button');
  nu.setAttribute('aria-haspopup', 'true');
  nu.setAttribute('aria-expanded', 'false');
  const saet = aaben => { s.classList.toggle('aaben', aaben); nu.setAttribute('aria-expanded', aaben); };
  nu.addEventListener('click', e => { e.preventDefault(); saet(!s.classList.contains('aaben')); });
  document.addEventListener('click', e => { if (!s.contains(e.target)) saet(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') saet(false); });
})();

// Kopiér-knapper (fx MobilePay-nummer under "Bliv medlem").
document.querySelectorAll('[data-kopier]').forEach(k => {
  const tekst = k.textContent;
  k.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(k.dataset.kopier); } catch (e) { return; }
    k.textContent = UI.kopieret; k.classList.add('ok');
    setTimeout(() => { k.textContent = tekst; k.classList.remove('ok'); }, 1800);
  });
});

// Æblegrene: den tegnede gren fra første sektion gentages diskret i flere sektioner,
// skiftevis i højre og venstre side, så de ligger som en rød tråd i baggrunden.
(function () {
  const skabelon = document.querySelector('section > svg.gren');
  if (!skabelon) return;
  const varianter = ['gren--v', 'gren--hb', 'gren--vt'];
  let n = 0;
  document.querySelectorAll('header.h-mag, section, body > footer').forEach(sek => {
    if (sek.querySelector(':scope > .gren')) return;
    if (sek.classList.contains('stemning')) return; // fotobånd: ingen gren
    if (sek.querySelector(':scope > .bund')) return; // det korte felt nederst på forsiden: ingen gren
    if (sek.offsetHeight < 380) return; // for lav til at bære en gren
    const g = skabelon.cloneNode(true);
    g.classList.remove('gren--h');
    g.classList.add(varianter[n % varianter.length]);
    if (sek.classList.contains('moerk') || sek.tagName === 'FOOTER') g.classList.add('gren--lys');
    n++;
    sek.insertBefore(g, sek.firstChild);
  });
})();

// Årstider: siden skifter selv efter måneden. Vinter (jan-feb), forår (mar-maj), sommer (jun-aug),
// efterår (sep-nov) og jul (december). Noget falder stille ned over toppen af siden: sne, æbleblomster,
// sommerfugle eller blade. I december kommer lidt gran og en sløjfe på billederne (julepynt.js).
// Forhåndsvis med ?aarstid=vinter, foraar, sommer, efteraar eller jul, og en bestemt dag med ?dato=2027-03-28.
// Helligdage regnes ud hvert år (påsken med den gregorianske påskeregel), så intet skal opdateres.
// Forhåndsvis en dag med ?dato=2027-03-28.
(function () {
  const q = new URLSearchParams(location.search);
  const qd = /^\d{4}-\d{2}-\d{2}$/.test(q.get('dato') || '') ? q.get('dato').split('-').map(Number) : null;
  const nu = qd ? new Date(qd[0], qd[1] - 1, qd[2]) : new Date();
  const idag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate());
  const md = idag.getMonth();
  const saeson = md === 11 ? 'jul' : md <= 1 ? 'vinter' : md <= 4 ? 'foraar' : md <= 7 ? 'sommer' : 'efteraar';
  const valgt = q.get('aarstid');
  const aarstid = ['vinter', 'foraar', 'sommer', 'efteraar', 'jul'].includes(valgt) ? valgt : saeson;
  document.documentElement.dataset.aarstid = aarstid;

  // Dagens helligdag, hvis der er en.
  const aar = idag.getFullYear();
  const dag = (m, d) => new Date(aar, m, d).getTime();
  const plus = (t, n) => new Date(aar, new Date(t).getMonth(), new Date(t).getDate() + n).getTime();
  const paaske = (() => {
    const a = aar % 19, b = Math.floor(aar / 100), c = aar % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return dag(Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
  })();
  const jul24 = new Date(aar, 11, 24);
  const advent4 = plus(jul24.getTime(), -jul24.getDay()); // søndag på eller før juleaften
  const t = idag.getTime();
  let fest = null, nr = 0;
  for (let n = 1; n <= 4; n++) if (t === plus(advent4, (n - 4) * 7)) { fest = 'advent'; nr = n; }
  if (t === dag(11, 24)) fest = 'juleaften';
  else if (t === dag(11, 25) || t === dag(11, 26)) fest = 'jul';
  else if (t === dag(11, 31) || t === dag(0, 1)) fest = 'nytaar';
  else if (t === plus(paaske, -49)) fest = 'fastelavn';
  else if (t >= plus(paaske, -7) && t <= plus(paaske, 1)) fest = 'paaske';
  else if (t === plus(paaske, 49) || t === plus(paaske, 50)) fest = 'pinse';
  else if (t === dag(5, 5)) fest = 'grundlov';
  else if (t === dag(5, 23)) fest = 'sankthans';
  if (fest) document.documentElement.dataset.fest = fest;

  // Juleskattejagten: fem gemte julegaver på undersiderne (skattejagt.js). Den slukker selv efter 3. januar 2027.
  // Er der fundet en vinder før, så sæt SKATTEJAGT til false, og gaverne er væk. Forhåndsvis efter fristen med ?skattejagt.
  const SKATTEJAGT = true;
  if ((SKATTEJAGT && nu < new Date(2027, 0, 4)) || q.has('skattejagt')) {
    const j = document.createElement('script');
    j.src = document.querySelector('script[src*="script.js"]').src.replace(/script\.js.*/, 'skattejagt.js?v=7');
    document.body.appendChild(j);
  }

  if (!document.querySelector('.spil') && matchMedia('(max-width:699px), (min-width:1024px) and (hover:hover) and (pointer:fine)').matches) {
    // Askør og Lilleør, øernes æblegnomer. På computer og telefon, ikke på tablet og ikke på spilsiderne, hvor de selv er med.
    const m = document.createElement('script');
    m.src = document.querySelector('script[src*="script.js"]').src.replace(/script\.js.*/, 'maskot.js?v=21');
    document.body.appendChild(m);
  }

  const top = document.querySelector('header.h-mag');
  if (!top) return;

  if (fest) {
    const sprog = (document.documentElement.lang || 'da').slice(0, 2);
    const en = ['1st', '2nd', '3rd', '4th'][nr - 1];
    const tekst = {
      da: { advent: `Glædelig ${nr}. søndag i advent`, juleaften: 'Glædelig juleaften', jul: 'Glædelig jul', nytaar: 'Godt nytår', fastelavn: 'Glædelig fastelavn', paaske: 'God påske', pinse: 'God pinse', grundlov: 'Glædelig grundlovsdag', sankthans: 'God sankthans' },
      en: { advent: `Happy ${en} Sunday of Advent`, juleaften: 'Merry Christmas', jul: 'Merry Christmas', nytaar: 'Happy New Year', fastelavn: 'Happy Fastelavn', paaske: 'Happy Easter', pinse: 'Happy Whitsun', grundlov: 'Happy Constitution Day', sankthans: 'Happy Midsummer' },
      de: { advent: `Einen schönen ${nr}. Advent`, juleaften: 'Frohe Weihnachten', jul: 'Frohe Weihnachten', nytaar: 'Frohes neues Jahr', fastelavn: 'Fröhliche Fastnacht', paaske: 'Frohe Ostern', pinse: 'Frohe Pfingsten', grundlov: 'Schönen Verfassungstag', sankthans: 'Schönen Mittsommer' }
    }[sprog] || {};
    let lys = '';
    for (let i = 0; i < 4; i++) {
      const x = 6 + i * 7.3, taend = i < nr;
      lys += `<rect x="${x - 1.9}" y="14" width="3.8" height="10" rx=".8" fill="#C13B2A"/>`;
      if (taend) lys += `<path d="M${x} 7.5c1.6 2 2.1 3.4 2.1 4.5a2.1 2.1 0 0 1-4.2 0c0-1.1.5-2.5 2.1-4.5Z" fill="#E8A33A"/><path d="M${x} 10c.7.9.9 1.5.9 2a.9.9 0 0 1-1.8 0c0-.5.2-1.1.9-2Z" fill="#FBE3A0"/>`;
      lys += `<line x1="${x}" y1="12.6" x2="${x}" y2="14" stroke="#3A2A1A" stroke-width=".7"/>`;
    }
    const ikoner = {
      advent: `<svg viewBox="0 0 36 30">${lys}<path d="M1 25.5c5-2.6 29-2.6 34 0-3 3-31 3-34 0Z" fill="#2F5A3A"/><circle cx="9" cy="26" r="1.3" fill="#C13B2A"/><circle cx="27" cy="26.4" r="1.3" fill="#C13B2A"/></svg>`,
      jul: `<svg viewBox="0 0 30 30"><path d="M15 1.5v5" stroke="#8C6A3A" stroke-width="1"/><path d="M15 27.5 4.4 16.4a6.3 6.3 0 0 1 8.9-8.9L15 9.2l1.7-1.7a6.3 6.3 0 0 1 8.9 8.9Z" fill="#C13B2A"/><path d="M9.5 10.5a3.4 3.4 0 0 1 3-1.6" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="1.6" stroke-linecap="round"/></svg>`,
      nytaar: `<svg viewBox="0 0 30 30"><path d="M15 3l2.6 7.6L25.5 11l-6.3 4.9 2.3 7.7L15 19l-6.5 4.6 2.3-7.7L4.5 11l7.9-.4Z" fill="#D6A93E"/><circle cx="26" cy="5" r="1.4" fill="#D6A93E"/><circle cx="4" cy="25" r="1.1" fill="#D6A93E"/><circle cx="27" cy="23" r="1" fill="#C13B2A"/></svg>`,
      paaske: `<svg viewBox="0 0 30 30"><path d="M15 17v12" stroke="#4E7A3E" stroke-width="1.6"/><path d="M15 27c-3-1-6-4-7-8 3 1 6 4 7 8Z" fill="#5E9E46"/>${[0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="15" cy="5.6" rx="3" ry="5" fill="#F3D046" transform="rotate(${i * 60} 15 11)"/>`).join('')}<circle cx="15" cy="11" r="3.6" fill="#E8892B"/><circle cx="15" cy="11" r="1.6" fill="#C9661E"/></svg>`,
      fastelavn: `<svg viewBox="0 0 30 30"><path d="M7 6h16c2 6 2 12 0 18H7c-2-6-2-12 0-18Z" fill="#B8783A"/><path d="M6 10h18M5.5 20h19" stroke="#5B3A22" stroke-width="1.6"/><path d="M15 6v18" stroke="#8C5A2A" stroke-width=".8"/><path d="M4 3h22" stroke="#5B3A22" stroke-width="1.4"/><path d="M7 3l1 3M23 3l-1 3" stroke="#5B3A22" stroke-width="1"/></svg>`,
      pinse: `<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="6" fill="#F0B93E"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<line x1="15" y1="3" x2="15" y2="6.5" stroke="#F0B93E" stroke-width="2" stroke-linecap="round" transform="rotate(${i * 45} 15 15)"/>`).join('')}</svg>`,
      grundlov: `<svg viewBox="0 0 30 30"><path d="M5 3v25" stroke="#7A5A3A" stroke-width="1.6"/><path d="M6 5h20l-3 5 3 5H6Z" fill="#C8102E"/><path d="M11 5v10M6 9.5h18" stroke="#fff" stroke-width="2"/></svg>`,
      sankthans: `<svg viewBox="0 0 30 30"><path d="M15 3c4 5 8 8 8 14a8 8 0 0 1-16 0c0-3 1.5-5 3-6.5 0 2.5 1 3.5 2 4 0-4 1-7.5 3-11.5Z" fill="#E8892B"/><path d="M15 13c2 2.5 3.5 4 3.5 6.5a3.5 3.5 0 0 1-7 0c0-2 1.5-3.6 3.5-6.5Z" fill="#F3D046"/><path d="M6 27l18-3M6 24l18 3" stroke="#5B3A22" stroke-width="1.6" stroke-linecap="round"/></svg>`
    };
    ikoner.juleaften = ikoner.jul;
    const p = document.createElement('p');
    p.className = 'hilsen';
    p.innerHTML = `<span class="hilsen-ikon" aria-hidden="true">${ikoner[fest]}</span>`;
    const sp = document.createElement('span');
    sp.textContent = tekst[fest] || '';
    p.appendChild(sp);
    const h1 = top.querySelector('h1');
    if (h1 && tekst[fest]) {
      const label = h1.previousElementSibling && h1.previousElementSibling.classList.contains('sek-label') ? h1.previousElementSibling : h1;
      label.before(p);
    }
  }

  const collage = top.querySelector('.h-mag-collage');
  // Påske: en påskehare med malede æg i græsset ved billederne.
  if (fest === 'paaske' && collage) {
    const holder = document.createElement('div');
    holder.className = 'kvist-holder';
    collage.before(holder);
    holder.appendChild(collage);
    const hare = document.createElement('div');
    hare.className = 'paaske-hare';
    hare.setAttribute('aria-hidden', 'true');
    const aeg = (x, y, rot, s, farve, moenster) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><clipPath id="ae${x}"><path d="M0-13C6-13 9.5-4 9.5 2.5 9.5 8.5 5.3 12 0 12S-9.5 8.5-9.5 2.5C-9.5-4-6-13 0-13Z"/></clipPath><path d="M0-13C6-13 9.5-4 9.5 2.5 9.5 8.5 5.3 12 0 12S-9.5 8.5-9.5 2.5C-9.5-4-6-13 0-13Z" fill="${farve}"/><g clip-path="url(#ae${x})">${moenster}</g><path d="M0-13C6-13 9.5-4 9.5 2.5 9.5 8.5 5.3 12 0 12S-9.5 8.5-9.5 2.5C-9.5-4-6-13 0-13Z" fill="none" stroke="rgba(60,40,20,.35)" stroke-width=".8"/><path d="M-5-6a6 8 0 0 1 3-4" stroke="rgba(255,255,255,.6)" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>`;
    const zigzag = '<path d="M-10 0l3.3-3 3.3 3 3.4-3 3.3 3 3.4-3 3.3 3" stroke="#fff" stroke-width="2" fill="none"/><rect x="-10" y="-8" width="20" height="2" fill="#C13B2A"/><rect x="-10" y="5" width="20" height="2" fill="#C13B2A"/>';
    const prikker = '<circle cx="-3" cy="-5" r="1.7" fill="#fff"/><circle cx="3.5" cy="-1" r="1.7" fill="#fff"/><circle cx="-4" cy="4" r="1.7" fill="#fff"/><circle cx="3" cy="7" r="1.7" fill="#fff"/><circle cx="1" cy="-9" r="1.4" fill="#fff"/>';
    const striber = '<rect x="-10" y="-5" width="20" height="3" fill="#2C6FA8"/><rect x="-10" y="3" width="20" height="3" fill="#2C6FA8"/><path d="M-10 0.5h20" stroke="#fff" stroke-width="1.2" stroke-dasharray="1.6 1.6"/>';
    hare.innerHTML = `<svg viewBox="0 0 200 130">
      <path d="M6 124c30-8 160-8 190 0Z" fill="#7FA35A" opacity=".55"/>
      <g fill="none" stroke="#5E8A46" stroke-width="1.6" stroke-linecap="round">
        <path d="M14 124c-1-6 1-11 4-15M20 124c0-5 3-9 6-11M150 124c-1-7 1-12 5-16M157 124c1-5 4-8 8-10M186 124c0-6-2-10-5-13M60 124c-1-5 0-8 2-11"/>
      </g>
      <!-- hare -->
      <g>
        <path d="M76 18c-5 6-6 22-1 34l9-2c1-13-2-27-8-32Z" fill="#B88A5E" stroke="#6E4E30" stroke-width="1"/>
        <path d="M77 24c-2 6-2 15 0 23l4-1c0-8-1-16-4-22Z" fill="#E9B9A8"/>
        <path d="M92 16c-7 4-11 19-9 33l9 1c4-12 5-27 0-34Z" fill="#B88A5E" stroke="#6E4E30" stroke-width="1"/>
        <path d="M91 22c-4 5-6 14-5 23h4c2-8 3-17 1-23Z" fill="#E9B9A8"/>
        <circle cx="51" cy="112" r="7" fill="#FFF8EE" stroke="#D9C7AE" stroke-width=".8"/>
        <path d="M58 124c-8-2-12-12-10-28 3-20 18-34 34-34 14 0 26 10 30 26 5 20-2 34-14 36Z" fill="#C49668" stroke="#6E4E30" stroke-width="1.1"/>
        <ellipse cx="86" cy="66" rx="17" ry="15" fill="#C49668" stroke="#6E4E30" stroke-width="1.1"/>
        <ellipse cx="80" cy="104" rx="12" ry="16" fill="#F1E2CC"/>
        <path d="M62 124c2-6 9-8 16-7 6 1 8 4 7 7Z" fill="#B88A5E" stroke="#6E4E30" stroke-width="1"/>
        <circle cx="92" cy="63" r="2.6" fill="#2B1E14"/><circle cx="92.8" cy="62.2" r=".8" fill="#fff"/>
        <path d="M100 70c1.5 0 2.6 1 2.6 2s-1.3 1.6-2.6 1.6" fill="#7A3E36"/>
        <path d="M101 74c-1 2-3 3-5 2.5" stroke="#6E4E30" stroke-width=".9" fill="none"/>
        <path d="M104 70l9-2M104 72l9 1M103.5 74l8 3" stroke="#6E4E30" stroke-width=".6"/>
        <circle cx="86" cy="72" r="3.4" fill="#E9B9A8" opacity=".5"/>
      </g>
      ${aeg(132, 112, -12, 1.05, '#F3D046', zigzag)}
      ${aeg(158, 115, 14, 0.95, '#E9A5B5', prikker)}
      ${aeg(180, 116, -6, 0.8, '#A9CBE8', striber)}
    </svg>`;
    holder.appendChild(hare);
  }

  // December: gran og sløjfe i hjørnet af billederne (julepynt.js hentes kun i december).
  if (aarstid === 'jul' && collage) {
    const j = document.createElement('script');
    j.src = document.querySelector('script[src*="script.js"]').src.replace(/script\.js.*/, 'julepynt.js?v=1');
    document.body.appendChild(j);
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const c = document.createElement('canvas');
  c.className = 'aarstid-lag';
  c.setAttribute('aria-hidden', 'true');
  top.classList.add('har-aarstid');
  top.appendChild(c);
  const ctx = c.getContext('2d');
  let w = 0, h = 0, dpr = 1;
  const lille = () => innerWidth < 700;
  const antal = { vinter: 44, jul: 44, foraar: 15, sommer: 6, efteraar: 13 }[aarstid];
  const blad = ['#C8732E', '#A8452A', '#D9A441', '#9A5B2A', '#B9862F'];
  const r = (a, b) => a + Math.random() * (b - a);
  let dele = [];

  function ny(start) {
    const d = { x: r(0, w), y: start ? r(-h, h) : r(-40, -10), fase: r(0, 6.28), rot: r(0, 6.28) };
    if (aarstid === 'vinter' || aarstid === 'jul') {
      d.s = r(1.2, 4.2); d.vy = 0.22 + d.s * 0.1; d.svaj = r(0.2, 0.6);
    } else if (aarstid === 'foraar') {
      d.s = r(11, 15); d.vy = r(0.35, 0.6); d.svaj = r(0.6, 1.1); d.vr = r(-0.02, 0.02);
    } else if (aarstid === 'sommer') {
      d.s = r(11, 14); d.vy = r(-0.15, 0.1); d.vx = r(0.25, 0.5); d.svaj = r(0.8, 1.4); d.rot = 0; d.farve = ['#E9A23B', '#E8C547', '#7FA6D9', '#D9774A'][Math.floor(r(0, 4))];
      if (!start) { d.x = r(-30, -10); d.y = r(0, h); }
    } else {
      d.s = r(10, 15); d.vy = r(0.45, 0.8); d.svaj = r(0.8, 1.4); d.vr = r(-0.025, 0.025); d.farve = blad[Math.floor(r(0, blad.length))];
    }
    return d;
  }
  function str() {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = top.clientWidth; h = top.clientHeight;
    c.width = w * dpr; c.height = h * dpr;
    const n = Math.round(antal * (lille() ? 0.6 : 1));
    while (dele.length < n) dele.push(ny(true));
    dele.length = n;
  }

  function tegn(d) {
    // Blødt ud i bunden af toppen, så det ikke klipper hårdt.
    const a = Math.max(0, Math.min(1, (h - d.y) / 120, (d.y + 20) / 60));
    if (!a) return;
    ctx.globalAlpha = a;
    if (aarstid === 'vinter' || aarstid === 'jul') {
      if (fest === 'nytaar' && d.s > 2.6) {
        // Nytår: små gyldne stjerner mellem sneen.
        ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot + d.fase * 0.5);
        const R = d.s * 1.9;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) { const v = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? R * 0.45 : R; ctx.lineTo(Math.cos(v) * rr, Math.sin(v) * rr); }
        ctx.closePath(); ctx.fillStyle = '#D6A93E'; ctx.fill();
        ctx.restore();
        return;
      }
      if (d.s > 3.3) {
        // De største fnug er små tegnede snekrystaller, så de også kan ses på den lyse baggrund.
        ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot + d.fase * 0.3);
        ctx.strokeStyle = 'rgba(120,150,180,.75)'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
        const L = d.s * 2.3;
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L, 0);
          ctx.moveTo(L * 0.55, 0); ctx.lineTo(L * 0.8, -L * 0.22);
          ctx.moveTo(L * 0.55, 0); ctx.lineTo(L * 0.8, L * 0.22);
          ctx.stroke();
        }
        ctx.restore();
        return;
      }
      ctx.beginPath(); ctx.arc(d.x, d.y, d.s, 0, 6.28);
      ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(40,60,90,.4)'; ctx.shadowBlur = 3; ctx.fill(); ctx.shadowBlur = 0;
      return;
    }
    ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot);
    if (aarstid === 'foraar' && fest === 'paaske') {
      // Påskelilje: seks gule kronblade om en orange trompet.
      ctx.scale(1, 0.6 + 0.4 * Math.abs(Math.cos(d.fase * 1.1)));
      const s = d.s;
      for (let i = 0; i < 6; i++) {
        ctx.save(); ctx.rotate(i * 1.0472);
        ctx.beginPath(); ctx.ellipse(0, -s * 0.5, s * 0.3, s * 0.52, 0, 0, 6.28);
        ctx.fillStyle = '#F3D046'; ctx.fill();
        ctx.strokeStyle = 'rgba(190,140,30,.6)'; ctx.lineWidth = 0.7; ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, s * 0.3, 0, 6.28); ctx.fillStyle = '#E8892B'; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.14, 0, 6.28); ctx.fillStyle = '#C9661E'; ctx.fill();
    } else if (aarstid === 'foraar') {
      // Lille æbleblomst: fem lyserøde kronblade om en gul midte, der vender sig langsomt.
      ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(d.fase * 1.1)));
      const s = d.s;
      for (let i = 0; i < 5; i++) {
        ctx.save(); ctx.rotate(i * 1.2566);
        const g = ctx.createLinearGradient(0, 0, 0, -s);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#F0B7B1');
        ctx.beginPath(); ctx.ellipse(0, -s * 0.52, s * 0.4, s * 0.52, 0, 0, 6.28);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(196,110,104,.55)'; ctx.lineWidth = 0.7; ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, 6.28); ctx.fillStyle = '#E3B341'; ctx.fill();
      for (let i = 0; i < 6; i++) { const v = i * 1.047; ctx.beginPath(); ctx.arc(Math.cos(v) * s * 0.28, Math.sin(v) * s * 0.28, 0.9, 0, 6.28); ctx.fillStyle = '#B8842A'; ctx.fill(); }
    } else if (aarstid === 'sommer') {
      // Sommerfugl set lidt fra oven: to vingepar, der slår langsomt.
      ctx.rotate(-d.rot + Math.sin(d.fase * 0.7) * 0.35);
      const s = d.s, slag = 0.25 + 0.75 * Math.abs(Math.sin(d.fase * 9));
      [-1, 1].forEach(side => {
        ctx.save(); ctx.scale(side * slag, 1);
        ctx.beginPath(); ctx.moveTo(0, -1);
        ctx.bezierCurveTo(s * 0.5, -s * 1.15, s * 1.2, -s * 0.9, s * 0.95, -s * 0.15);
        ctx.bezierCurveTo(s * 0.8, s * 0.1, s * 0.3, s * 0.05, 0, 0);
        ctx.fillStyle = d.farve; ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, 0.5);
        ctx.bezierCurveTo(s * 0.55, s * 0.15, s * 0.8, s * 0.7, s * 0.4, s * 0.8);
        ctx.bezierCurveTo(s * 0.2, s * 0.85, s * 0.05, s * 0.5, 0, 0.5);
        ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.62, -s * 0.5, s * 0.12, 0, 6.28); ctx.fillStyle = 'rgba(60,40,20,.55)'; ctx.fill();
        ctx.restore();
      });
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.09, s * 0.5, 0, 0, 6.28); ctx.fillStyle = '#4A3A2A'; ctx.fill();
      ctx.strokeStyle = '#4A3A2A'; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(0, -s * 0.45); ctx.lineTo(-s * 0.25, -s * 0.9); ctx.moveTo(0, -s * 0.45); ctx.lineTo(s * 0.25, -s * 0.9); ctx.stroke();
    } else {
      ctx.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(d.fase)));
      const s = d.s;
      ctx.beginPath(); ctx.moveTo(-s, 0);
      ctx.bezierCurveTo(-s * 0.4, -s * 0.62, s * 0.55, -s * 0.5, s, 0);
      ctx.bezierCurveTo(s * 0.55, s * 0.5, -s * 0.4, s * 0.62, -s, 0);
      ctx.fillStyle = d.farve; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-s * 1.25, 0); ctx.lineTo(s * 0.85, 0);
      ctx.strokeStyle = 'rgba(70,35,15,.45)'; ctx.lineWidth = 0.8; ctx.stroke();
    }
    ctx.restore();
  }

  let synlig = true, koerer = false;
  function trin() {
    if (!synlig || document.hidden) { koerer = false; return; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    dele.forEach((d, i) => {
      d.fase += 0.012;
      d.y += d.vy;
      d.x += (d.vx || 0) + Math.sin(d.fase) * d.svaj * 0.5;
      if (d.vr) d.rot += d.vr;
      if (d.y > h + 20 || d.x > w + 40 || d.y < -60) dele[i] = ny(false);
      tegn(d);
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(trin);
  }
  function start() { if (!koerer && synlig && !document.hidden) { koerer = true; requestAnimationFrame(trin); } }
  new IntersectionObserver(e => { synlig = e[0].isIntersecting; start(); }).observe(top);
  document.addEventListener('visibilitychange', start);
  new ResizeObserver(str).observe(top);
  str(); start();
})();

/* Mobil: nummererede punkter på havnens luftfoto + navneknapper under, og prikker under swipe-rækker */
(function(){
  document.querySelectorAll('.foto-annoteret').forEach(function(f){
    var tags = f.querySelectorAll('.foto-tag');
    if (!tags.length) return;
    var liste = document.createElement('div');
    liste.className = 'tag-liste';
    tags.forEach(function(t, i){
      var nr = String(i + 1);
      t.setAttribute('data-nr', nr);
      var b = document.createElement('button');
      b.type = 'button';
      var n = document.createElement('b'); n.textContent = nr;
      b.appendChild(n);
      b.appendChild(document.createTextNode(t.textContent.trim()));
      if (t.tagName === 'BUTTON') b.addEventListener('click', function(){ t.click(); });
      else { b.disabled = true; b.style.cursor = 'default'; }
      liste.appendChild(b);
    });
    f.insertAdjacentElement('afterend', liste);
  });
  var mq = window.matchMedia('(max-width:620px)');
  document.querySelectorAll('.grid-sev, .grid-3').forEach(function(r){
    var kort = r.querySelectorAll(':scope > .foto-kort');
    if (kort.length < 2) return;
    var p = document.createElement('div');
    p.className = 'swipe-prikker';
    p.setAttribute('aria-hidden', 'true');
    kort.forEach(function(){ p.appendChild(document.createElement('i')); });
    r.insertAdjacentElement('afterend', p);
    var prikker = p.children;
    function opdater(){
      if (!mq.matches) return;
      var bredde = kort[0].getBoundingClientRect().width + 12;
      var i = Math.round(r.scrollLeft / bredde);
      if (r.scrollLeft + r.clientWidth >= r.scrollWidth - 4) i = kort.length - 1;
      for (var k = 0; k < prikker.length; k++) prikker[k].classList.toggle('on', k === i);
    }
    r.addEventListener('scroll', opdater, {passive:true});
    opdater();
  });
})();

// Kalender: data/kalender.json skrives hver nat af kalender-robot/hent.py
(function(){
  var liste = document.querySelector('[data-kalender]');
  if (!liste) return;
  var sprog = (document.documentElement.lang || 'da').slice(0, 2);
  if (['da', 'en', 'de'].indexOf(sprog) < 0) sprog = 'da';
  var T = {
    da: {md: ['jan','feb','mar','apr','maj','jun','jul','aug','sep','okt','nov','dec'], mdl: ['Januar','Februar','Marts','April','Maj','Juni','Juli','August','September','Oktober','November','December'], ug: ['søndag','mandag','tirsdag','onsdag','torsdag','fredag','lørdag'], forrige: 'Forrige måned', naeste: 'Næste måned', kl: 'kl. ', til: ' til ', se: 'Se opslaget', tider: 'Se åbningstiderne', fb: 'Se opslaget på Facebook', aflyst: 'Aflyst', mere: 'Vis alle #'},
    en: {md: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], mdl: ['January','February','March','April','May','June','July','August','September','October','November','December'], ug: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], forrige: 'Previous month', naeste: 'Next month', kl: '', til: ' to ', se: 'See the post', tider: 'See the opening hours', fb: 'See the post on Facebook', aflyst: 'Cancelled', mere: 'Show all #'},
    de: {md: ['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'], mdl: ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'], ug: ['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'], forrige: 'Voriger Monat', naeste: 'Nächster Monat', kl: '', til: ' bis ', se: 'Zum Beitrag', tider: 'Öffnungszeiten ansehen', fb: 'Zum Beitrag auf Facebook', aflyst: 'Abgesagt', mere: 'Alle # zeigen'}
  }[sprog];
  var VIS = 8;
  function d(s){ var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function el(tag, cls, txt){ var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function kl(t){ return sprog === 'da' ? t.replace(':', '.') : t; }
  function tidsrum(a){
    var s = kl(a.tid) + (a.sluttid ? '-' + kl(a.sluttid) : '');
    return sprog === 'da' ? T.kl + s : sprog === 'de' ? s + ' Uhr' : s;
  }
  function dagTekst(x){ return x.getDate() + (sprog === 'en' ? ' ' : '. ') + T.md[x.getMonth()]; }
  var tom = liste.parentNode.querySelector('.kal-tom'), ark = document.querySelector('[data-kal-ark]');
  function midnat(){ var x = new Date(); x.setHours(0, 0, 0, 0); return x; }

  // Månedsbladet. punkter: [{fra, til, titel, aflyst, li}]
  function tegnMaaned(punkter){
    var idag = midnat(), nu = new Date(idag.getFullYear(), idag.getMonth(), 1);
    // Bladet åbner på måneden med det næste arrangement; man kan bladre et år frem.
    var foerst = punkter.length && punkter[0].fra > idag ? punkter[0].fra : idag;
    var vist = new Date(foerst.getFullYear(), foerst.getMonth(), 1), sidst = new Date(nu.getFullYear() + 1, nu.getMonth(), 1);
    if (vist > sidst) sidst = vist;
    ark.textContent = '';
    var top = el('div', 'kal-ark-top'), h = el('h2'), pile = el('div', 'kal-pile'), net = el('table', 'kal-net');
    h.setAttribute('aria-live', 'polite');
    function pil(navn, sti, retning){
      var k = el('button'); k.type = 'button'; k.setAttribute('aria-label', navn);
      k.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + sti + '"/></svg>';
      k.addEventListener('click', function(){ vist = new Date(vist.getFullYear(), vist.getMonth() + retning, 1); tegn(); });
      pile.appendChild(k); return k;
    }
    var bagud = pil(T.forrige, 'M15 5l-7 7 7 7', -1), frem = pil(T.naeste, 'M9 5l7 7-7 7', 1);
    top.appendChild(h); top.appendChild(pile); ark.appendChild(top); ark.appendChild(net);
    function vaelg(knap, paa){
      net.querySelectorAll('[aria-pressed=true]').forEach(function(x){ x.setAttribute('aria-pressed', 'false'); });
      knap.setAttribute('aria-pressed', 'true');
      punkter.forEach(function(p){ p.li.classList.toggle('valgt', paa.indexOf(p) >= 0); if (paa.indexOf(p) >= 0) p.li.hidden = false; });
      paa[0].li.scrollIntoView({block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    }
    function tegn(){
      var y = vist.getFullYear(), m = vist.getMonth();
      h.textContent = T.mdl[m] + ' '; h.appendChild(el('em', '', String(y)));
      bagud.disabled = vist <= nu; frem.disabled = vist >= sidst;
      net.textContent = '';
      var hoved = net.appendChild(el('thead')).appendChild(el('tr')), krop = net.appendChild(el('tbody'));
      for (var u = 1; u <= 7; u++) {
        var th = el('th', '', T.ug[u % 7].slice(0, 2)); th.scope = 'col'; th.abbr = T.ug[u % 7]; hoved.appendChild(th);
      }
      var x = new Date(y, m, 1 - (vist.getDay() + 6) % 7);
      do {
        var tr = krop.appendChild(el('tr'));
        for (var i = 0; i < 7; i++) {
          (function(dag){
            var paa = punkter.filter(function(p){ return p.fra <= dag && dag <= p.til && dag >= idag; });
            var c = el(paa.length ? 'button' : 'span', 'kal-d', String(dag.getDate()));
            if (dag.getMonth() !== m) c.classList.add('ude'); else if (dag < idag) c.classList.add('foer');
            if (+dag === +idag) { c.classList.add('idag'); c.setAttribute('aria-current', 'date'); }
            if (paa.length) {
              c.type = 'button'; c.setAttribute('aria-pressed', 'false');
              c.setAttribute('aria-label', dagTekst(dag) + ': ' + paa.map(function(p){ return (p.aflyst ? T.aflyst + ', ' : '') + p.titel; }).join(', '));
              if (paa.every(function(p){ return p.aflyst; })) c.classList.add('aflyst');
              c.addEventListener('click', function(){ vaelg(c, paa); });
            }
            tr.appendChild(el('td')).appendChild(c);
          })(new Date(x));
          x.setDate(x.getDate() + 1);
        }
      } while (x.getMonth() === m && x.getFullYear() === y);
    }
    tegn();
  }
  // Teksten står i data-tekst, så søgemaskiner og AI ikke læser "ingen arrangementer", når der er nogen.
  function ingen(){ liste.textContent = ''; if (tom) { tom.textContent = tom.getAttribute('data-tekst'); tom.hidden = false; } if (ark) tegnMaaned([]); }
  fetch(liste.getAttribute('data-kalender'), {cache: 'no-cache'}).then(function(r){ return r.json(); }).then(function(data){
    var nu = new Date(), idag = midnat(), punkter = [];
    // Slutter når sluttiden er gået; uden sluttid ved dagens udgang.
    function slutter(a){
      var x = d(a.slut || a.dato), k = (a.sluttid || '').split(':');
      if (k.length === 2) x.setHours(+k[0], +k[1], 0, 0); else x.setHours(23, 59, 59, 0);
      return x;
    }
    var alle = (data.arrangementer || []).filter(function(a){
      return /^https:\/\/(www\.facebook\.com|askoe-krukken\.dk\/aabningstider)\//.test(a.link) && slutter(a) > nu;
    });
    if (!alle.length) return ingen();
    liste.textContent = ''; // robotten har skrevet samme liste ind i siden
    alle.sort(function(a, b){ return a.dato < b.dato ? -1 : a.dato > b.dato ? 1 : 0; });
    alle.forEach(function(a, i){
      var start = d(a.dato), li = el('li', 'kal-punkt' + (a.aflyst ? ' aflyst' : ''));
      // Er det allerede i gang (flere dage), viser listen dagen i dag.
      var blad_dag = start < idag ? idag : start;
      if (i >= VIS) li.hidden = true;
      var blad = el('div', 'kal-blad');
      blad.appendChild(el('span', 'kal-dag', blad_dag.getDate() + (sprog === 'en' ? '' : '.')));
      blad.appendChild(el('span', 'kal-md', T.md[blad_dag.getMonth()]));
      var tekst = el('div', 'kal-tekst'), h = el('h3');
      if (a.aflyst) h.appendChild(el('span', 'kal-aflyst-tag', T.aflyst));
      h.appendChild(el('span', 'kal-titel', a.titel[sprog] || a.titel.da));
      var meta = [a.slut ? dagTekst(start) + T.til + dagTekst(d(a.slut)) : T.ug[start.getDay()]];
      if (a.tid) meta.push(tidsrum(a));
      if (a.sted) meta.push(a.sted[sprog] || a.sted.da);
      tekst.appendChild(h);
      tekst.appendChild(el('p', 'kal-meta', meta.join(' · ')));
      // Teksten og linket til opslaget deler linje for at spare plads.
      var tider = a.link.indexOf('https://askoe-krukken.dk/') === 0; // Krukkens egen side og ikke et opslag
      var kort = el('p', 'kal-kort'), link = el('a', '', tider ? T.tider : T.se);
      if (a.kort) { kort.appendChild(el('span', '', a.kort[sprog] || a.kort.da)); kort.appendChild(document.createTextNode(' ')); }
      link.href = a.link; link.rel = 'noopener'; link.setAttribute('aria-label', (tider ? T.tider : T.fb) + ': ' + (a.titel[sprog] || a.titel.da));
      kort.appendChild(link);
      tekst.appendChild(kort);
      li.appendChild(blad); li.appendChild(tekst);
      liste.appendChild(li);
      punkter.push({fra: start, til: d(a.slut || a.dato), titel: a.titel[sprog] || a.titel.da, aflyst: a.aflyst, li: li});
    });
    if (ark) tegnMaaned(punkter);
    if (alle.length > VIS) {
      var knap = el('button', 'kal-mere', T.mere.replace('#', alle.length));
      knap.type = 'button';
      knap.addEventListener('click', function(){
        liste.querySelectorAll('.kal-punkt[hidden]').forEach(function(x){ x.hidden = false; });
        knap.remove();
      });
      liste.insertAdjacentElement('afterend', knap);
    }
  }).catch(function(){ if (!liste.children.length) ingen(); else if (ark && !ark.children.length) ark.hidden = true; });
})();

// Øbo, Turist og Sejlere: undermenuen dukker op, når hopknapperne er rullet forbi, og viser, hvor man er.
(function(){
  if(!document.querySelector('.ubar'))return;
  const links=[...document.querySelectorAll('.ubar a')],sek=links.map(a=>document.querySelector(a.getAttribute('href')));
  const bar=document.querySelector('.ubar'),hop=document.querySelector('.hop'),nav=document.querySelector('nav.top');
  function op(){
    document.documentElement.style.setProperty('--nb',Math.round(nav.getBoundingClientRect().bottom)+'px');
    // I tidslinjen på Historie tager "hop til en tid" undermenuens plads
    const tid=document.querySelector('.aar-hop');
    if(tid){
      const r=tid.parentElement.getBoundingClientRect(),nb=nav.getBoundingClientRect().bottom;
      bar.classList.toggle('gemt',r.top<=nb+2&&r.bottom>nb+60);
      let m=null;const tl=[...tid.querySelectorAll('a:not(.aar-hop-ud)')];
      tl.forEach(a=>{if(document.getElementById(a.hash.slice(1)).getBoundingClientRect().top<nb+120)m=a});
      tl.forEach(a=>{const her=a===m;if(her&&!a.classList.contains('her')){const k=a.parentElement;k.scrollTo({left:a.offsetLeft-k.offsetLeft-24,behavior:'smooth'})}a.classList.toggle('her',her)});
    }
    bar.classList.toggle('vis',hop.getBoundingClientRect().bottom<nav.getBoundingClientRect().bottom);
    let n=-1;sek.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.35)n=i});
    links.forEach((a,i)=>{const her=i===n;if(her&&!a.classList.contains('her')){const r=a.parentElement;r.scrollTo({left:a.offsetLeft-r.offsetLeft-24,behavior:'smooth'})}a.classList.toggle('her',her)});
  }
  // også et billede senere, når menuen er blevet kompakt
  addEventListener('scroll',()=>{op();requestAnimationFrame(op)},{passive:true});addEventListener('resize',op);nav.addEventListener('transitionend',op);op();
  // Links til noget foldet åbner det først
  function aabn(){const m=location.hash&&document.getElementById(location.hash.slice(1));if(!m)return;let d=m.closest('details');if(d&&!d.open){d.open=true;m.scrollIntoView()}}
  addEventListener('hashchange',aabn);aabn();
  document.addEventListener('click',e=>{const a=e.target.closest('a[href="#medlem"]');if(a)setTimeout(aabn)});
})();

// Øbo, Hverdagen: vælg emne
(function(){
  const faner=[...document.querySelectorAll('.emne-valg .dag-fane')];
  function vaelg(f,fokus){
    faner.forEach(x=>{
      const v=x===f,panel=document.getElementById(x.getAttribute('aria-controls'));
      x.setAttribute('aria-selected',v);x.tabIndex=v?0:-1;panel.hidden=!v;
      if(v){panel.querySelectorAll('.reveal').forEach(e=>e.classList.add('vist'));panel.querySelector('.grid-3').dispatchEvent(new Event('scroll'));}
    });
    if(fokus)f.focus();
  }
  faner.forEach((f,i)=>{
    f.addEventListener('click',()=>{vaelg(f);history.replaceState(null,'','#'+f.id)}); // så er emnet valgt, når man går tilbage fra et galleri
    f.addEventListener('keydown',e=>{
      const n=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:null;
      if(n===null)return;
      e.preventDefault();vaelg(faner[(n+faner.length)%faner.length],true);
    });
  });
  const valgt=faner.find(f=>'#'+f.id===location.hash);
  if(valgt){vaelg(valgt);if(performance.getEntriesByType('navigation')[0]?.type!=='back_forward')addEventListener('load',()=>requestAnimationFrame(()=>{document.getElementById('hverdagen').scrollTop=0;scrollBy({top:document.querySelector('#hverdagen .sek-label').getBoundingClientRect().top-(innerWidth>1100?175:140),behavior:'instant'})}));}
})();

// Vejret på Askø (forsiden): data/lige-nu.json hentes fra DMI af vejr-robot/hent.py.
// Tallene for den aktuelle time vises. Mangler de eller er de for gamle, står siden, som den gør uden.
(function(){
  var vejr = document.querySelector('[data-vejr]');
  if (!vejr) return;
  var sprog = (document.documentElement.lang || 'da').slice(0, 2);
  var T = {
    da: {sted: 'på Askø', radar: 'Radar: vejrradaren for Askø hos DMI', i: 'fra ', hav: 'i havet',
      himmel: {klart: 'Klart', letskyet: 'Let skyet', skyet: 'Skyet', regn: 'Regn', slud: 'Slud', sne: 'Sne', taage: 'Tåge'},
      hjoerner: ['nord', 'nordøst', 'øst', 'sydøst', 'syd', 'sydvest', 'vest', 'nordvest']},
    en: {sted: 'on Askø', radar: 'Radar: weather radar for Askø at DMI (in Danish)', i: 'from the ', hav: 'in the sea',
      himmel: {klart: 'Clear', letskyet: 'Partly cloudy', skyet: 'Cloudy', regn: 'Rain', slud: 'Sleet', sne: 'Snow', taage: 'Fog'},
      hjoerner: ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest']},
    de: {sted: 'auf Askø', radar: 'Radar: Wetterradar für Askø beim DMI (auf Dänisch)', i: 'aus ', hav: 'im Meer',
      himmel: {klart: 'Klar', letskyet: 'Leicht bewölkt', skyet: 'Bewölkt', regn: 'Regen', slud: 'Schneeregen', sne: 'Schnee', taage: 'Nebel'},
      hjoerner: ['Nord', 'Nordost', 'Ost', 'Südost', 'Süd', 'Südwest', 'West', 'Nordwest']}
  }[sprog];
  if (!T) return;
  function tal(v, dec){
    var s = Math.abs(v).toFixed(dec || 0);
    return (v < 0 && +s ? '−' : '') + (sprog === 'en' ? s : s.replace('.', ','));
  }
  // Solopgang og solnedgang på Askø den dag, tidspunktet ligger i. Rammer Meteorologisk Institutts tider på minuttet.
  function sol(ms){
    var R = Math.PI / 180, lat = 54.89 * R, lon = 11.49;
    var n = Math.round(ms / 864e5 + 2440587.5 - 2451545.0009 + lon / 360);
    var j = n + .0009 - lon / 360, m = (357.5291 + .98560028 * j) % 360;
    var c = 1.9148 * Math.sin(m * R) + .02 * Math.sin(2 * m * R) + .0003 * Math.sin(3 * m * R);
    var l = (m + c + 282.9372) % 360, midt = j + .0053 * Math.sin(m * R) - .0069 * Math.sin(2 * l * R);
    var dek = Math.asin(Math.sin(l * R) * Math.sin(23.44 * R));
    var h = Math.acos((Math.sin(-.833 * R) - Math.sin(lat) * Math.sin(dek)) / (Math.cos(lat) * Math.cos(dek))) / R / 360;
    function tid(d){ return (d + 2451545 - 2440587.5) * 864e5 - 75e3; } // formlen ligger fast 75 sekunder for sent
    return {op: tid(midt - h), ned: tid(midt + h)};
  }
  // Vejrtegningerne. Om natten er solen skiftet ud med en måne.
  var SKY = '<path class="v-sky" d="M12.5 33a7 7 0 0 1-.6-14 10 10 0 0 1 19.2-1.9A8 8 0 0 1 32.5 33Z"/>';
  function draaber(tegn){ return [15, 22.5, 30].map(function(x, i){ return tegn(x, i % 2 ? 41 : 38.5); }).join(''); }
  function regn(x, y){ return '<path class="v-vand" d="M' + x + ' ' + (y - 2.5) + 'l-1.6 5"/>'; }
  function sne(x, y){ return '<circle class="v-sne" cx="' + x + '" cy="' + y + '" r="1.7"/>'; }
  function tegning(himmel, nat){
    var lys = nat ? '<path class="v-sol" d="M27 8a12 12 0 1 0 11 17A10 10 0 0 1 27 8Z"/>'
      : '<circle class="v-sol" cx="23" cy="23" r="8"/><path class="v-straale" d="M23 6v4M23 36v4M6 23h4M36 23h4M11 11l2.8 2.8M32.2 32.2 35 35M11 35l2.8-2.8M32.2 13.8 35 11"/>';
    var bag = nat ? '<path class="v-sol" d="M31 5a8 8 0 1 0 8 11A7 7 0 0 1 31 5Z"/>' : '<circle class="v-sol" cx="31" cy="14" r="6.5"/><path class="v-straale" d="M31 2.5v2.5M42.5 14H40M39.200 5.800l-1.800 1.800M22.800 5.800l1.800 1.800"/>';
    var i = {klart: lys, letskyet: bag + SKY, skyet: SKY, taage: SKY + '<path class="v-taage" d="M10 38h24M14 42.5h18"/>',
      regn: SKY + draaber(regn), sne: SKY + draaber(sne), slud: SKY + regn(15, 38.5) + sne(22.5, 41) + regn(30, 38.5)}[himmel];
    return i ? '<svg class="v-ikon" viewBox="0 0 46 46" aria-hidden="true">' + i + '</svg>' : '';
  }
  function vindpil(fra){ return '<svg class="v-pil" viewBox="0 0 24 24" aria-hidden="true"><path style="transform:rotate(' + (fra + 180) % 360 + 'deg)" d="M12 21V4M6 10l6-6 6 6"/></svg>'; }
  var BOELGE = '<svg class="v-pil" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2M2 15.5c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2"/></svg>';
  function erNat(ms){ var s = sol(ms); return ms < s.op || ms > s.ned; }
  function felt(ikon, stor, lille){ return '<div class="v-felt">' + ikon + '<span><b>' + stor + '</b><small>' + lille + '</small></span></div>'; }
  function noegle(ms){ return new Date(ms + 18e5).toISOString().slice(0, 13); }
  function hjoerne(grader){ return T.hjoerner[Math.round(grader / 45) % 8]; }
  fetch(vejr.getAttribute('data-vejr'), {cache: 'no-cache'}).then(function(r){ return r.json(); }).then(function(data){
    var ms = Date.now(), nu = data.timer[noegle(ms)];
    if (!nu || ms - Date.parse(data.hentet) > 36 * 36e5) return;
    if (T.himmel[nu.himmel]) {
      vejr.innerHTML = felt(tegning(nu.himmel, erNat(ms)), tal(nu.luft) + '°', '<i class="v-skjult">' + T.himmel[nu.himmel] + ' </i>' + T.sted) +
        felt(vindpil(nu.retning), tal(nu.vind) + ' m/s', '<i class="v-skjult">' + T.i + hjoerne(nu.retning) + '</i>') +
        (nu.hav === null ? '' : felt(BOELGE, tal(nu.hav) + '°', T.hav)) +
        '<a class="v-radar" href="https://www.dmi.dk/lokation/show/DK/2624536/Ask%C3%B8_By#location" aria-label="' + T.radar + '">Radar</a>';
      vejr.hidden = false;
    }
  }).catch(function(){});
})();

// Ankomstafsnittet på forsiden: færgen sejler selv til Askø, når man når ned til den, mens minutterne tæller ned.
// Et tryk på færgen sejler turen igen.
// Efter 30 minutter, den gamle overfartstid fra Bandholm, stopper den og kipper med flaget.
(function () {
  const rute = document.querySelector('.s6-rute'), tegning = document.querySelector('.overfart .k-faerge');
  if (!rute || !tegning) return;
  const T = {
    da: { knap: 'Sejl med færgen fra Kragenæs til Askø', tilbage: ' min. tilbage', hilsen: 'Havde vi sejlet fra Bandholm, havde vi været i havn nu.', fremme: 'Velkommen til Askø og Lilleø.' },
    en: { knap: 'Sail the ferry from Kragenæs to Askø', tilbage: ' min. to go', hilsen: 'If we’d sailed from Bandholm, we’d be in port by now.', fremme: 'Welcome to Askø and Lilleø.' },
    de: { knap: 'Mit der Fähre von Kragenæs nach Askø fahren', tilbage: ' Min. übrig', hilsen: 'Von Bandholm aus wären wir jetzt schon im Hafen.', fremme: 'Willkommen auf Askø und Lilleø.' }
  }[(document.documentElement.lang || 'da').slice(0, 2)];
  if (!T) return;
  const OVERFART = 45, BANDHOLM = 30, ROLIGT = 200, ROLIGERE = 290, PAUSE = 4500;
  const rolig = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const knap = document.createElement('button');
  knap.type = 'button';
  knap.className = 'rute-knap';
  knap.setAttribute('aria-label', T.knap);
  knap.innerHTML = '<span class="rute-faerge"><svg class="rute-flag" viewBox="0 0 14 18" width="14" height="18" aria-hidden="true"><path d="M12.4 18V1" stroke="#1D3B64" stroke-width="1.2"/><g><path d="M11.8 1.5H.8V9.5H11.8Z" fill="#C13B2A"/><path d="M8 1.5V9.5M.8 5.5H11.8" stroke="#fff" stroke-width="1.6"/></g></svg></span>';
  knap.firstChild.appendChild(tegning.cloneNode(true));
  rute.querySelector('i').replaceWith(knap);

  const tekst = document.createElement('span'), oplaes = document.createElement('span');
  tekst.className = 'rute-tekst';
  tekst.setAttribute('aria-hidden', 'true');
  // Skærmlæsere får kun hilsenen og ankomsten, ikke hvert minut
  oplaes.className = 'v-skjult';
  oplaes.setAttribute('role', 'status');
  rute.append(tekst, oplaes);
  rute.removeAttribute('aria-hidden');
  rute.classList.add('rute-klar');

  let sejler = false;
  const vent = ms => new Promise(r => setTimeout(r, ms));
  const placer = min => {
    knap.style.setProperty('--r', (min / OVERFART).toFixed(4));
    tekst.textContent = Math.ceil(OVERFART - min) + T.tilbage;
  };
  let hoert = false;
  const sig = t => { tekst.textContent = t; if (hoert) oplaes.textContent = t; };
  // Blød afgang og ankomst på hver af de to strækninger. Den sidste er kort, så den får mere tid pr. minut, ellers ser det ud, som om færgen sætter fart på.
  const sejl = (fra, til, msPrMin) => rolig ? (placer(til), Promise.resolve()) : new Promise(faerdig => {
    const start = performance.now(), varighed = (til - fra) * msPrMin;
    requestAnimationFrame(function trin(nu) {
      const t = Math.min(1, Math.max(0, (nu - start) / varighed));
      placer(fra + (til - fra) * (t - Math.sin(2 * Math.PI * t) / (2 * Math.PI) * .7));
      if (t < 1) requestAnimationFrame(trin); else faerdig();
    });
  });

  async function tur(trykket) {
    if (sejler) return;
    sejler = true;
    hoert = trykket; // den automatiske tur afbryder ikke en skærmlæser
    set.disconnect();
    oplaes.textContent = '';
    rute.classList.add('sejler');
    placer(0);
    await vent(700);
    await sejl(0, BANDHOLM, ROLIGT);
    await vent(350);
    sig(T.hilsen);
    rute.classList.add('hilser');
    await vent(PAUSE);
    rute.classList.remove('hilser');
    await sejl(BANDHOLM, OVERFART, ROLIGERE);
    sig(T.fremme);
    rute.classList.remove('sejler');
    sejler = false;
  }
  const set = new IntersectionObserver(e => { if (e[e.length - 1].isIntersecting) tur(false); }, { threshold: 1, rootMargin: '0px 0px -18% 0px' });
  knap.addEventListener('click', () => tur(true));
  if (!rolig) set.observe(knap);
})();

// Sejlere: på pc er der plads ved siden af taksterne, så betalingsguiden står åben fra start.
if (matchMedia('(min-width:821px)').matches) {
  document.querySelectorAll('.pris-guides .guide').forEach((g) => { g.open = true; });
}

// Historie: karrusel ved et årstal. Et klik på billedet eller pilen viser det næste; man kan også swipe.
document.querySelectorAll('.aar-klik').forEach((f) => {
  const bane = f.querySelector('.aar-bane');
  const prikker = [...f.querySelectorAll('.aar-prikker i')];
  const blidt = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const nu = () => Math.round(bane.scrollLeft / (bane.clientWidth + 12));
  const naeste = () => {
    const til = bane.children[(nu() + 1) % bane.children.length];
    bane.scrollTo({ left: til.offsetLeft - bane.children[0].offsetLeft, behavior: blidt ? 'smooth' : 'auto' });
  };
  bane.querySelectorAll('img').forEach((b) => b.addEventListener('click', naeste));
  f.querySelector('.aar-naeste').addEventListener('click', naeste);
  bane.addEventListener('scroll', () => {
    prikker.forEach((p, n) => p.classList.toggle('til', n === nu()));
  }, { passive: true });
});

// Historie: skift mellem to billeder ved et årstal (knapperne og et swipe følges ad).
document.querySelectorAll('.aar-skift').forEach((f) => {
  const bane = f.querySelector('.aar-bane');
  const knapper = [...f.querySelectorAll('.aar-valg button')];
  const blidt = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  knapper.forEach((k, i) => k.addEventListener('click', () => {
    bane.scrollTo({ left: bane.children[i].offsetLeft - bane.offsetLeft, behavior: blidt ? 'smooth' : 'auto' });
  }));
  bane.addEventListener('scroll', () => {
    const i = Math.round(bane.scrollLeft / (bane.clientWidth + 12));
    knapper.forEach((k, n) => k.setAttribute('aria-pressed', n === i ? 'true' : 'false'));
  }, { passive: true });
});
