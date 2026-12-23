// Museumsarkivet: søg (med arkivsoeg.js), vælg emne og slags, og se et billede stort. Uden JavaScript står alt der bare, og billederne åbner som filer.
(function(){
  const rod = document.getElementById('arkiv');
  const boks = document.getElementById('arkBoks');
  if (!rod || !boks) return;
  const find = (v, i) => (i || rod).querySelector(v), alle = v => [...rod.querySelectorAll(v)];
  const kort = alle('.ak'), emner = alle('.em-k'), slags = alle('.af-t button'), felt = find('#arkSoeg');

  /* ---- Søg og vælg ---- */
  const liste = find('.sr'), intet = find('.af-0'), form = find('.as'), afsnit = rod.closest('section');
  const sprog = document.documentElement.lang;
  const T = {
    da: { side: 'Side', flere: n => 'og ' + n + (n === 1 ? ' side mere' : ' sider mere'), steder: n => 'og ' + n + (n === 1 ? ' sted mere' : ' steder mere'), fremt: n => 'Vis ' + n + ' mere', rettet: 'Viser resultater for', delvis: 'Ingen har alle ordene. Det her kommer tættest på.',
      kunOrd: 'Ordet står i teksten, som findes hos Askø Museum.', kunOrdLink: 'Ordet står i teksten.', henter: 'Leder også i bøgerne …', fejl: 'Teksten i dokumenterne kunne ikke hentes. Der er kun søgt i titlerne.' },
    en: { side: 'Page', flere: n => 'and ' + n + (n === 1 ? ' more page' : ' more pages'), steder: n => 'and ' + n + (n === 1 ? ' more place' : ' more places'), fremt: n => 'Show ' + n + ' more', rettet: 'Showing results for', delvis: 'Nothing has all the words. These come closest.',
      kunOrd: 'The word is in the text, which is kept at Askø Museum.', kunOrdLink: 'The word is in the text.', henter: 'Still searching the books …', fejl: 'The text of the documents could not be loaded. Only titles were searched.' },
    de: { side: 'Seite', flere: n => 'und ' + n + (n === 1 ? ' weitere Seite' : ' weitere Seiten'), steder: n => 'und ' + n + (n === 1 ? ' weitere Stelle' : ' weitere Stellen'), fremt: n => n + ' weitere anzeigen', rettet: 'Ergebnisse für', delvis: 'Nichts enthält alle Wörter. Das hier kommt am nächsten.',
      kunOrd: 'Das Wort steht im Text, der im Askø Museum liegt.', kunOrdLink: 'Das Wort steht im Text.', henter: 'Die Bücher werden noch durchsucht …', fejl: 'Der Text der Dokumente konnte nicht geladen werden. Es wurde nur in den Titeln gesucht.' }
  }[sprog] || {};
  const motor = window.ArkivSoeg(document, new URL('.', document.querySelector('script[src*="billedarkiv.js"]').src));
  const start = new URLSearchParams(location.search);
  let emne = emner.some(e => e.dataset.emne === start.get('emne')) ? start.get('emne') : '', art = '', vist = 20, sidste = '', fejl = false, raekken = [];
  felt.value = start.get('q') || '';
  if (felt.value.trim()) emne = '';

  const el = (navn, klasse, tekst) => { const e = document.createElement(navn); if (klasse) e.className = klasse; if (tekst) e.textContent = tekst; return e; };
  function knapper(fundet){
    const antal = {};
    fundet.forEach(k => { antal[k.dataset.art] = (antal[k.dataset.art] || 0) + 1; });
    if (art && !antal[art]) art = '';
    slags.forEach(b => {
      const n = b.dataset.art ? antal[b.dataset.art] || 0 : fundet.length;
      find('i', b).textContent = n;
      b.disabled = !n && !!b.dataset.art;
      b.setAttribute('aria-pressed', String(b.dataset.art === art));
    });
    return art ? fundet.filter(k => k.dataset.art === art) : fundet;
  }
  const antalTekst = n => n + ' ' + (n === 1 && rod.dataset.en || rod.dataset.antal);

  // Et resultat: billedet eller arket fra kortet, titlen og det sted i teksten, hvor ordet står
  function resultat(r, led){
    const p = r.post, li = el('li', 'sr-r'), a = el(p.link ? 'a' : 'div', 'sr-a'), t = el('span', 'sr-t'), b = el('b'), l = find('b', p.kort).lang;
    if (p.link) { a.href = p.link; if (p.kort.hreflang) a.hreflang = p.kort.hreflang; }
    const lille = find('.ak-b', p.kort).cloneNode(true);
    lille.className = 'ak-b sr-b sr-b--' + p.art;
    b.append(motor.maerk(p.titel, led)); if (l) b.lang = l;
    t.append(el('span', 'ak-m', p.meta), b);
    const uddrag = motor.uddrag(r, led, innerWidth < 621 ? 170 : 260);
    if (uddrag) { const u = el('span', 'sr-u'); u.lang = 'da'; u.append(motor.maerk(uddrag, led)); t.append(u); }
    else {
      if (p.om) { const u = el('span', 'sr-u'); u.append(motor.maerk(p.om, led)); t.append(u); }
      if (p.kunOrd && r.sider.length) t.append(el('span', 'sr-n', p.link ? T.kunOrdLink : T.kunOrd));
    }
    a.append(lille, t); li.append(a);
    if (p.art !== 'billede' && p.link) {
      const hvor = find('.ak-h', p.kort).cloneNode(true); hvor.className = 'sr-h'; t.append(hvor);
    }
    const sider = r.sider.filter(s => !p.kunOrd && p.dele[s.i].hvor);
    if (sider.length) {
      a.href = motor.adresse(p, p.dele[sider[0].i]);
      const n = el('p', 'sr-s'), her = sider.slice(0, 4).sort((x, y) => x.i - y.i);
      her.forEach(s => {
        const d = p.dele[s.i], k = el('a', '', d.hvor.startsWith('page=') ? T.side + ' ' + d.navn : d.navn);
        k.href = motor.adresse(p, d); n.append(k);
      });
      if (sider.length > her.length) n.append(el('span', '', (p.dele[sider[0].i].hvor.startsWith('page=') ? T.flere : T.steder)(sider.length - her.length)));
      if (sider.length > 1) li.append(n);
    }
    if (p.art === 'billede') a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); aabn(raekken, p.kort, a);
    });
    return li;
  }
  function visSoegning(){
    const { fund, led, rettet, delvis } = motor.soeg(felt.value);
    const kortene = knapper(fund.map(r => r.post.kort)), med = new Set(kortene), valgt = fund.filter(r => med.has(r.post.kort));
    raekken = kortene.filter(k => k.dataset.art === 'billede');
    liste.replaceChildren(...valgt.slice(0, vist).map(r => resultat(r, led)));
    if (valgt.length > vist) {
      const li = el('li', 'sr-flere'), k = el('button', '', T.fremt(valgt.length - vist)); k.type = 'button';
      k.addEventListener('click', () => { const n = vist; vist = 1000; visSoegning(); liste.children[n].querySelector('a,div').focus(); });
      li.append(k); liste.append(li);
    }
    const n = find('.af-n');
    n.replaceChildren(!fund.length && !motor.klar() && !fejl ? '' : antalTekst(valgt.length));
    const note = find('.sr-note') || form.parentNode.insertBefore(el('p', 'sr-note'), liste);
    note.replaceChildren();
    if (rettet) note.append(T.rettet + ' ', el('b', '', rettet)); else if (delvis && fund.length) note.append(T.delvis);
    if (fejl) note.append(T.fejl); else if (!motor.klar()) note.append((note.textContent ? ' ' : '') + T.henter);
    note.hidden = !note.textContent;
    intet.hidden = fund.length > 0 || !motor.klar() && !fejl;
  }

  function vis(){
    const q = felt.value.trim(), soeger = q.length > 1;
    if (q !== sidste) { vist = 20; sidste = q; }
    const begynder = soeger && !afsnit.classList.contains('soeger') && document.activeElement === felt;
    afsnit.classList.toggle('soeger', soeger);
    if (begynder && innerWidth < 900) tilKort('instant'); // så resultaterne ikke gemmer sig bag telefonens tastatur
    liste.hidden = !soeger;
    if (soeger) {
      emne = '';
      motor.hent(vis).catch(() => { fejl = true; vis(); });
      visSoegning();
    } else {
      liste.replaceChildren();
      const note = find('.sr-note'); if (note) note.hidden = true;
      const synlig = new Set(knapper(kort.filter(k => !emne || k.dataset.emne.split(' ').includes(emne))));
      kort.forEach(k => { k.hidden = !synlig.has(k); });
      alle('.ak-per').forEach(p => { p.hidden = !find('.ak:not([hidden])', p); });
      // Et udvalg vises i ét samlet net, så der ikke står næsten tomme årtier
      find('.ak-alle').classList.toggle('flad', !!(emne || art));
      const navn = emne ? find('.em-k[data-emne=' + emne + '] b').textContent : '';
      find('.af-n').textContent = antalTekst(synlig.size) + (navn ? ' ' + rod.dataset.om + ' ' + (sprog === 'de' ? navn : navn.toLowerCase()) : '');
      intet.hidden = synlig.size > 0;
    }
    emner.forEach(e => {
      const valgt = e.dataset.emne === emne;
      e.classList.toggle('paa', valgt);
      if (valgt) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current');
    });
    find('.em').classList.toggle('valgt', !!emne);
    const p = new URLSearchParams();
    if (emne) p.set('emne', emne);
    if (q) p.set('q', q);
    const s = p.toString();
    history.replaceState(history.state, '', location.pathname + (s ? '?' + s : '') + location.hash);
  }
  const tilKort = hvordan => (felt.value.trim() ? form : find('.af')).scrollIntoView({ block: 'start', behavior: hvordan });
  const roligt = matchMedia('(prefers-reduced-motion:reduce)').matches;
  emner.forEach(e => e.addEventListener('click', h => {
    if (h.metaKey || h.ctrlKey || h.shiftKey) return;
    h.preventDefault();
    emne = emne === e.dataset.emne ? '' : e.dataset.emne;
    vis();
    if (emne) tilKort(roligt ? 'instant' : 'smooth');
  }));
  slags.forEach(b => b.addEventListener('click', () => { art = b.dataset.art; vis(); }));
  let vent = 0;
  felt.addEventListener('input', () => { clearTimeout(vent); vent = setTimeout(vis, 90); });
  felt.addEventListener('focus', () => motor.hent().catch(() => {}), { once: true });
  form.addEventListener('submit', h => { h.preventDefault(); clearTimeout(vent); vis(); felt.blur(); tilKort(roligt ? 'instant' : 'smooth'); });
  find('.af-0 button').addEventListener('click', () => { felt.value = ''; emne = art = ''; vis(); felt.focus(); });
  vis();
  // Kommer man fra Historie med et emne eller en søgning, begynder man ved det, man valgte
  if (!location.hash && (emne || felt.value)) requestAnimationFrame(() => tilKort('instant'));

  /* ---- Stort billede ---- */
  const q = s => boks.querySelector(s);
  const img = q('img'), titel = q('h2'), info = q('.ab-info'), tekst = q('.ab-tekst'), kilde = q('.ab-kilde'), link = q('.ab-link'), nr = q('.ab-nr');
  let raekke = [], i = 0, fra = null;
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
    aabn(kort.filter(k => !k.hidden && k.dataset.art === 'billede'), a);
  });
  // Fra søgningen bladrer man i de billeder, der blev fundet, og kommer tilbage til resultatet bagefter
  function aabn(billeder, a, tilbage){
    raekke = billeder; fra = tilbage || null;
    visStort(raekke.indexOf(a));
    boks.classList.toggle('ene', raekke.length < 2);
    boks.showModal();
    document.documentElement.style.overflow = 'hidden';
  }
  boks.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    (fra || raekke[i]).focus();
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
