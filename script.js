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

// Årstider: siden skifter selv efter måneden. Vinter (jan-feb), forår (mar-maj), sommer (jun-aug),
// efterår (sep-nov) og jul (december). Noget falder stille ned over toppen af siden: sne, æbleblomster,
// sommerfugle eller blade. I december kommer en grankvist med julekugler på billederne.
// Forhåndsvis med ?aarstid=vinter, foraar, sommer, efteraar eller jul.
(function () {
  const md = new Date().getMonth();
  const saeson = md === 11 ? 'jul' : md <= 1 ? 'vinter' : md <= 4 ? 'foraar' : md <= 7 ? 'sommer' : 'efteraar';
  const valgt = new URLSearchParams(location.search).get('aarstid');
  const aarstid = ['vinter', 'foraar', 'sommer', 'efteraar', 'jul'].includes(valgt) ? valgt : saeson;
  document.documentElement.dataset.aarstid = aarstid;

  const top = document.querySelector('header.h-mag');
  if (!top) return;

  // December: grankvist med to julekugler i hjørnet af billedcollagen.
  const collage = top.querySelector('.h-mag-collage');
  if (aarstid === 'jul' && collage) {
    const holder = document.createElement('div');
    holder.className = 'kvist-holder';
    collage.before(holder);
    holder.appendChild(collage);
    const k = document.createElement('div');
    k.className = 'jul-kvist';
    k.setAttribute('aria-hidden', 'true');
    // Faste "tilfældige" tal, så kvisten ser ens ud hver gang.
    let fro = 7;
    const rnd = () => ((fro = (fro * 9301 + 49297) % 233280) / 233280);
    let naale = '', kviste = '';
    // Hver kvist er en blød kurve; nålene sidder tæt og peger fremad langs kvisten.
    const kurver = [
      [[4, 40], [70, 18], [176, 24], 34, 15],
      [[58, 27], [78, 40], [92, 66], 14, 10],
      [[118, 22], [138, 30], [150, 56], 13, 10],
      [[30, 34], [40, 50], [44, 64], 9, 8]
    ];
    const pkt = (a, b, c, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]];
    kurver.forEach(([a, b, c, n, L]) => {
      kviste += `<path class="kvist" d="M${a} Q${b} ${c}"/>`;
      for (let j = 1; j <= n; j++) {
        const t = j / (n + 1), [x, y] = pkt(a, b, c, t), [x2, y2] = pkt(a, b, c, Math.min(1, t + 0.01));
        const v0 = Math.atan2(y2 - y, x2 - x);
        [-1, 1, -1, 1].forEach((side, q) => {
          const v = v0 + side * (0.55 + rnd() * 0.45);
          const l = L * (1 - t * 0.45) * (0.75 + rnd() * 0.4);
          const lag = q < 2 ? '' : ' lys';
          naale += `<path class="naal${lag}" d="M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.cos(v) * l).toFixed(1)} ${(Math.sin(v) * l).toFixed(1)}"/>`;
        });
      }
    });
    k.innerHTML = `<svg viewBox="0 0 180 120">
      <path class="snor" d="M86 40 L86 78"/><path class="snor" d="M128 34 L128 92"/>
      ${kviste}${naale}
      <g transform="translate(86 89)"><rect class="hat" x="-3.5" y="-13.5" width="7" height="4" rx="1"/><circle class="kugle" r="11"/><path class="glans" d="M-6.5 -3 A7.5 7.5 0 0 1 -2 -8"/></g>
      <g transform="translate(128 101)"><rect class="hat" x="-3" y="-11.5" width="6" height="3.5" rx="1"/><circle class="kugle guld" r="9"/><path class="glans" d="M-5 -2.5 A6 6 0 0 1 -1.5 -6.5"/></g>
    </svg>`;
    holder.appendChild(k);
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
    if (aarstid === 'foraar') {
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
