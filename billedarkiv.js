// Arkivet: søg, vælg emne og slags, og se et billede stort. Uden JavaScript står alt der bare, og billederne åbner som filer.
(function(){
  const rod = document.getElementById('arkiv');
  const boks = document.getElementById('arkBoks');
  if (!rod || !boks) return;
  const find = (v, i) => (i || rod).querySelector(v), alle = v => [...rod.querySelectorAll(v)];
  const kort = alle('.ak'), emner = alle('.em-k'), slags = alle('.af-t button'), felt = find('#arkSoeg');

  /* ---- Søg og vælg ---- */
  // Askø og Askoe, Aage og Åge skal findes, uanset hvordan man skriver dem
  const ren = t => t.toLowerCase().replace(/’/g, "'").replace(/oe|ö/g, 'ø').replace(/ae|ä/g, 'æ').replace(/aa/g, 'å');
  kort.forEach(k => { k.ord = ren([k.textContent, k.dataset.ord, k.dataset.tekst || ''].join(' ')); });
  const start = new URLSearchParams(location.search);
  let emne = emner.some(e => e.dataset.emne === start.get('emne')) ? start.get('emne') : '', art = '';
  felt.value = start.get('q') || '';

  function vis(){
    const ord = ren(felt.value).split(/\s+/).filter(Boolean), antal = {};
    // Først emne og søgning, så knapperne kan vise, hvor mange der er af hver slags
    const fundet = kort.filter(k => (!emne || k.dataset.emne.split(' ').includes(emne)) && ord.every(o => k.ord.includes(o)));
    fundet.forEach(k => { antal[k.dataset.art] = (antal[k.dataset.art] || 0) + 1; });
    if (art && !antal[art]) art = '';
    const synlig = new Set(art ? fundet.filter(k => k.dataset.art === art) : fundet);
    kort.forEach(k => { k.hidden = !synlig.has(k); });
    alle('.ak-per').forEach(p => { p.hidden = !find('.ak:not([hidden])', p); });
    slags.forEach(b => {
      const n = b.dataset.art ? antal[b.dataset.art] || 0 : fundet.length;
      find('i', b).textContent = n;
      b.disabled = !n && !!b.dataset.art;
      b.setAttribute('aria-pressed', String(b.dataset.art === art));
    });
    emner.forEach(e => {
      const valgt = e.dataset.emne === emne;
      e.classList.toggle('paa', valgt);
      if (valgt) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current');
    });
    find('.em').classList.toggle('valgt', !!emne);
    // Et udvalg vises i ét samlet net, så der ikke står næsten tomme årtier
    find('.ak-alle').classList.toggle('flad', !!(emne || art || ord.length));
    const navn = emne ? find('.em-k.paa b').textContent : '';
    find('.af-n').textContent = synlig.size + ' ' + (synlig.size === 1 && rod.dataset.en || rod.dataset.antal) + (navn ? ' ' + rod.dataset.om + ' ' + (document.documentElement.lang === 'de' ? navn : navn.toLowerCase()) : '');
    find('.af-0').hidden = synlig.size > 0;
    const p = new URLSearchParams();
    if (emne) p.set('emne', emne);
    if (felt.value.trim()) p.set('q', felt.value.trim());
    const q = p.toString();
    history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash);
  }
  const tilKort = hvordan => find('.af').scrollIntoView({ block: 'start', behavior: hvordan });
  const roligt = matchMedia('(prefers-reduced-motion:reduce)').matches;
  emner.forEach(e => e.addEventListener('click', h => {
    if (h.metaKey || h.ctrlKey || h.shiftKey) return;
    h.preventDefault();
    emne = emne === e.dataset.emne ? '' : e.dataset.emne;
    vis();
    if (emne) tilKort(roligt ? 'instant' : 'smooth');
  }));
  slags.forEach(b => b.addEventListener('click', () => { art = b.dataset.art; vis(); }));
  felt.addEventListener('input', vis);
  find('.as').addEventListener('submit', h => { h.preventDefault(); felt.blur(); tilKort(roligt ? 'instant' : 'smooth'); });
  find('.af-0 button').addEventListener('click', () => { felt.value = ''; emne = art = ''; vis(); felt.focus(); });
  vis();
  // Kommer man fra Historie med et emne eller en søgning, begynder man ved det, man valgte
  if (!location.hash && (emne || felt.value)) requestAnimationFrame(() => tilKort('instant'));

  /* ---- Stort billede ---- */
  const q = s => boks.querySelector(s);
  const img = q('img'), titel = q('h2'), info = q('.ab-info'), tekst = q('.ab-tekst'), kilde = q('.ab-kilde'), link = q('.ab-link'), nr = q('.ab-nr');
  let raekke = [], i = 0;
  const saetSprog = (til, fra) => { const l = fra.getAttribute('lang'); if (l) til.setAttribute('lang', l); else til.removeAttribute('lang'); };
  function visStort(n){
    i = (n + raekke.length) % raekke.length;
    const a = raekke[i], lille = find('img', a), navn = find('b', a);
    img.removeAttribute('src');
    img.width = lille.getAttribute('width'); img.height = lille.getAttribute('height');
    img.style.setProperty('--r', a.style.getPropertyValue('--r'));
    img.style.backgroundImage = 'url("' + lille.src + '")'; // den lille står der, til den store er hentet
    img.src = a.href; img.alt = navn.textContent;
    titel.textContent = navn.textContent; saetSprog(titel, navn);
    info.textContent = find('.ak-aar', a).textContent;
    tekst.textContent = a.dataset.tekst || ''; tekst.hidden = !a.dataset.tekst;
    kilde.textContent = find('small', a).textContent;
    link.hidden = !a.dataset.link; if (a.dataset.link) link.href = a.dataset.link;
    nr.textContent = (i + 1) + ' / ' + raekke.length;
    [i + 1, i - 1].forEach(m => { const g = raekke[(m + raekke.length) % raekke.length]; new Image().src = g.href; });
  }
  rod.addEventListener('click', e => {
    const a = e.target.closest('.ak[data-art=billede]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    raekke = kort.filter(k => !k.hidden && k.dataset.art === 'billede');
    visStort(raekke.indexOf(a));
    boks.classList.toggle('ene', raekke.length < 2);
    boks.showModal();
    document.documentElement.style.overflow = 'hidden';
  });
  boks.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    raekke[i].focus();
  });
  q('.ab-luk').addEventListener('click', () => boks.close());
  q('.ab-forrige').addEventListener('click', () => visStort(i - 1));
  q('.ab-naeste').addEventListener('click', () => visStort(i + 1));
  boks.addEventListener('click', e => { if (e.target === boks || e.target.classList.contains('ab-billede')) boks.close(); });
  boks.addEventListener('keydown', e => { if (e.key === 'ArrowRight') visStort(i + 1); if (e.key === 'ArrowLeft') visStort(i - 1); });
  let x0 = null, y0 = 0;
  boks.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  boks.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) visStort(i + (dx < 0 ? 1 : -1));
  });
})();
