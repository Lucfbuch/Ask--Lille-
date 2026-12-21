// Billedarkiv: vælg emne, vis flere og se et billede stort. Uden JavaScript åbner billederne bare som filer.
(function(){
  const rod = document.getElementById('arkiv');
  const boks = document.getElementById('arkBoks');
  if (!rod || !boks) return;
  const figurer = [...rod.querySelectorAll('.ark-fig')];
  const perioder = [...rod.querySelectorAll('.ark-periode')];
  const synlige = () => figurer.filter(f => !f.hidden);

  /* ---- Emner ---- */
  const knapper = [...rod.querySelectorAll('.ark-valg button')];
  const enhed = [rod.dataset.billede, rod.dataset.billeder];
  function visEmne(tema){
    knapper.forEach(k => k.setAttribute('aria-pressed', String(k.dataset.tema === tema)));
    figurer.forEach(f => { f.hidden = !!tema && !f.dataset.tema.split(' ').includes(tema); });
    perioder.forEach(p => {
      const n = p.querySelectorAll('.ark-fig:not([hidden])').length;
      p.hidden = !n;
      p.classList.toggle('alt', !!tema); // et valgt emne viser alle sine billeder
      p.querySelector('.ark-hoved p').textContent = n + ' ' + enhed[n === 1 ? 0 : 1];
      const genvej = rod.querySelector('.ark-spring a[href="#' + p.id + '"]');
      if (genvej) genvej.hidden = !n;
    });
  }
  knapper.forEach(k => k.addEventListener('click', () => visEmne(k.dataset.tema)));
  rod.querySelectorAll('.ark-mere').forEach(k => k.addEventListener('click', () => {
    const p = k.closest('.ark-periode');
    const foerste = p.querySelector('.ekstra a');
    p.classList.add('aaben');
    if (foerste) foerste.focus({ preventScroll: true });
  }));

  /* ---- Stort billede ---- */
  const q = s => boks.querySelector(s);
  const img = q('img'), titel = q('h2'), info = q('.ab-info'), tekst = q('.ab-tekst'), kilde = q('.ab-kilde'), link = q('.ab-link'), nr = q('.ab-nr');
  let raekke = [], i = 0;
  const saetSprog = (til, fra) => { const l = fra.getAttribute('lang'); if (l) til.setAttribute('lang', l); else til.removeAttribute('lang'); };
  function vis(n){
    i = (n + raekke.length) % raekke.length;
    const f = raekke[i], a = f.querySelector('a'), lille = f.querySelector('img'), navn = f.querySelector('figcaption b');
    img.removeAttribute('src');
    img.width = lille.getAttribute('width'); img.height = lille.getAttribute('height');
    img.style.setProperty('--r', f.style.getPropertyValue('--r'));
    img.style.backgroundImage = 'url("' + lille.src + '")'; // den lille står der, til den store er hentet
    img.src = a.href; img.alt = lille.alt;
    titel.textContent = navn.textContent; saetSprog(titel, navn);
    info.textContent = f.querySelector('figcaption span').textContent;
    tekst.textContent = a.dataset.tekst || ''; tekst.hidden = !a.dataset.tekst;
    kilde.textContent = f.querySelector('figcaption small').textContent;
    link.hidden = !a.dataset.link; if (a.dataset.link) link.href = a.dataset.link;
    nr.textContent = (i + 1) + ' / ' + raekke.length;
    [i + 1, i - 1].forEach(m => { const g = raekke[(m + raekke.length) % raekke.length]; new Image().src = g.querySelector('a').href; });
  }
  rod.addEventListener('click', e => {
    const a = e.target.closest('.ark-fig a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    raekke = synlige();
    vis(raekke.indexOf(a.closest('.ark-fig')));
    boks.classList.toggle('ene', raekke.length < 2);
    boks.showModal();
    document.documentElement.style.overflow = 'hidden';
  });
  boks.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    // Er man bladret frem til et billede, der er foldet sammen, så fold det ud, så fokus kan lande på det
    const f = raekke[i];
    if (f.classList.contains('ekstra')) f.closest('.ark-periode').classList.add('aaben');
    f.querySelector('a').focus();
  });
  q('.ab-luk').addEventListener('click', () => boks.close());
  q('.ab-forrige').addEventListener('click', () => vis(i - 1));
  q('.ab-naeste').addEventListener('click', () => vis(i + 1));
  boks.addEventListener('click', e => { if (e.target === boks || e.target.classList.contains('ab-billede')) boks.close(); });
  boks.addEventListener('keydown', e => { if (e.key === 'ArrowRight') vis(i + 1); if (e.key === 'ArrowLeft') vis(i - 1); });
  let x0 = null, y0 = 0;
  boks.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  boks.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) vis(i + (dx < 0 ? 1 : -1));
  });
})();
