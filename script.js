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
    if (e.img){
      const img = document.createElement('img');
      img.src = e.img; img.alt = e.alt || '';
      if (e.pos) img.style.objectPosition = e.pos;
      billede.appendChild(img);
    } else {
      billede.innerHTML = '<div class="ph ph--flad" style="height:100%"><span class="ph-ikon">📷</span><span class="ph-navn">Foto mangler</span><span class="ph-note"></span></div>';
      billede.querySelector('.ph-note').textContent = e.note || '';
    }
    if (e.link){ link.href = e.link.url; link.textContent = e.link.txt; link.hidden = false; }
    else link.hidden = true;
    modal.hidden = false; modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.im-luk').focus();
  }
  function luk(){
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
    k.textContent = 'Kopieret'; k.classList.add('ok');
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
    if (sek.offsetHeight < 380) return; // for lav til at bære en gren
    const g = skabelon.cloneNode(true);
    g.classList.remove('gren--h');
    g.classList.add(varianter[n % varianter.length]);
    if (sek.classList.contains('moerk') || sek.tagName === 'FOOTER') g.classList.add('gren--lys');
    n++;
    sek.insertBefore(g, sek.firstChild);
  });
})();
