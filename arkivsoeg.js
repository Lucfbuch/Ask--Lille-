// Søgemaskinen i Museumsarkivet. Bruges af billedarkiv.js (hele arkivet) og af søgefeltet på Historie.
//
// Den søger i titler og beskrivelser og i selve teksten i museets sider, pdf'er, bøger og aviser. Teksten ligger i
// data/arkiv-tekst.json og data/arkiv-boeger.json (de to meget tykke bøger), som billedarkiv/arkiv.py bygger.
// Alt foregår i browseren: det, man skriver, sendes ingen steder hen.
window.ArkivSoeg = function (dok, rod) {
  const lang = (document.documentElement.lang || 'da').slice(0, 2);
  const BOGSTAV = /[\p{L}\p{N}]/u;
  const smaa = t => t.replace(/\u00ad/g, '').toLowerCase();

  /* ---- Ordene ---- */
  // Ord, der betyder næsten det samme. De tæller med, men mindre end det ord, man skrev.
  const ENS = ['brand ild ildebrand brændt brændte nedbrændt nedbrændte', 'købmand brugsen uddeler', 'gris svin', 'dæmning dige', 'færge damper dampskib postbåd', 'præst pastor sognepræst', 'jordemoder jordmoder',
    'skole degn lærer', 'stormflod oversvømmelse højvande', 'ko kreatur kvæg', 'læge doktor', 'bro dæmning', 'avis tidende', 'bryllup brudefærd', 'død dødsfald', 'cykel cykler', 'is isvinter',
    'sprøjte brandsprøjte motorsprøjte', 'æble frugt', 'krig besættelse', 'drukne druknede', 'fattig fattighjælp almisse', 'foto fotografi billede'].map(g => g.split(' '));
  // På engelsk og tysk søger man også i de danske tekster
  const OVERSAT = {
    en: 'fire:brand church:kirke school:skole flood:stormflod storm:storm dyke:dige dike:dige causeway:dæmning ferry:færge shop:købmand store:købmand grocer:købmand farm:gård farmer:gårdejer ice:is winter:vinter harbour:havn harbor:havn doctor:læge midwife:jordemoder mill:mølle priest:præst vicar:præst fisherman:fisker fishing:fiskeri horse:hest pig:svin cow:ko apple:æble fruit:frugt war:krig bridge:bro ship:skib boat:båd steamship:dampskib teacher:lærer dairy:mejeri post:post wedding:bryllup map:kort queen:dronning king:konge island:ø bell:klokke altar:alter grave:grav accident:ulykke house:hus road:vej',
    de: 'brand:brand feuer:brand kirche:kirke schule:skole sturmflut:stormflod sturm:storm deich:dige damm:dæmning fähre:færge kaufmann:købmand laden:købmand hof:gård bauer:gårdejer eis:is winter:vinter hafen:havn arzt:læge hebamme:jordemoder mühle:mølle pfarrer:præst fischer:fisker pferd:hest schwein:svin kuh:ko apfel:æble obst:frugt krieg:krig brücke:bro schiff:skib boot:båd dampfschiff:dampskib lehrer:lærer molkerei:mejeri post:post hochzeit:bryllup karte:kort königin:dronning könig:konge insel:ø glocke:klokke altar:alter grab:grav unfall:ulykke haus:hus straße:vej'
  }[lang];
  const danskOrd = Object.fromEntries((OVERSAT || '').split(' ').filter(Boolean).map(p => p.split(':')));
  const STOP = new Set(({ da: 'og i på til af en et den det de der som at for med om er var fra hvad hvem hvor hvornår jeg vi', en: 'the a an of in on to and for with about is was what who where when', de: 'der die das ein eine und in im auf zu von mit für über ist war was wer wo wann' }[lang] || '').split(' '));
  // Askø, Askoe og Aschø. Aage og Åge. Købmand og Kjøbmand.
  const moenster = o => {
    let ud = '';
    for (let i = 0; i < o.length; i++) {
      const to = o.slice(i, i + 2), c = o[i];
      if (to === 'aa') { ud += '(?:å|aa)'; i++; }
      else if (to === 'oe') { ud += '(?:ø|oe|ö)'; i++; }
      else if (to === 'ae') { ud += '(?:æ|ae|ä)'; i++; }
      else if (c === 'å') ud += '(?:å|aa)';
      else if (c === 'ø' || c === 'ö') ud += '(?:ø|oe|ö)';
      else if (c === 'æ' || c === 'ä') ud += '(?:æ|ae|ä)';
      else if (c === 'k' && /[æøeä]/.test(o[i + 1] || '')) ud += 'kj?';
      else if (c === 'e' || c === 'é') ud += '[eé]';
      else ud += c.replace(/[^\p{L}\p{N}]/gu, '\\$&');
    }
    return ud;
  };
  const stamme = o => {
    if (o.length < 6 || /sen$|\d/.test(o)) return o;
    const s = o.replace(/(?:erne|ernes|ene|ens|en|er|et|e|s)$/, '');
    return s.length > 3 ? s : o;
  };
  const BOEJ = /^(?:|e|en|er|et|ene|erne|ens|ets|ers|ernes|enes|s|es|n|ns|r|rs|ne|nes|t|te|de|den|det)$/;

  /* ---- Tingene i arkivet: kortene på siden plus teksten bag dem ---- */
  const poster = [...dok.querySelectorAll('.ak')].map((k, nr) => {
    const v = s => { const e = k.querySelector(s); return e ? e.textContent.trim() : ''; };
    const p = {
      nr, kort: k, id: k.dataset.id, art: k.dataset.art, titel: v('b'), meta: v('.ak-m'), om: v('.ak-d') || k.dataset.tekst || '', kilde: v('small') || v('.ak-h'),
      link: k.getAttribute('href') || '', dele: [], ordtal: 0, kunOrd: false
    };
    p.felter = [[p.titel, 14], [p.om, 6], [k.dataset.ord || '', 4], [p.meta + ' ' + p.kilde, 3]].map(([t, v]) => ({ t: smaa(t), v }));
    return p;
  });
  const efterId = new Map(poster.map(p => [p.id, p]));
  let ordliste = new Map();
  const taelOrd = t => { for (const m of t.matchAll(/\p{L}{3,}/gu)) ordliste.set(m[0], (ordliste.get(m[0]) || 0) + 1); };
  poster.forEach(p => p.felter.forEach(f => taelOrd(f.t)));

  function laeg(data) {
    for (const [id, d] of Object.entries(data)) {
      const p = efterId.get(id);
      if (!p) continue;
      p.kunOrd = 'ord' in d;
      p.stor = !!d.stor;
      // En del er en side i en pdf eller et afsnit på en af museets sider: [navn, hvor, tekst]
      p.dele = (p.kunOrd ? [['', '', d.ord]] : d.dele).map(([navn, hvor, tekst]) => {
        const l = smaa(tekst);
        return { navn, hvor, tekst: tekst.replace(/\u00ad/g, ''), l, oe: /ask(?:ø|öe|oe|o)|asch|lilleø/.test(l) };
      });
      p.ordtal = p.dele.reduce((n, d) => n + d.l.length / 6, 0);
      p.dele.forEach(d => taelOrd(d.l));
    }
    cache.clear();
  }
  const cache = new Map();
  let klar = false, henter = null;
  const hent = nyt => henter || (henter = (async () => {
    const felt = dok.querySelector('[data-arkivtekst]'), stier = felt.dataset.arkivtekst.split(' ');
    for (const s of stier) {
      const r = await fetch(new URL(s, rod));
      if (!r.ok) throw new Error(s);
      laeg(await r.json());
      if (nyt) nyt();
    }
    klar = true;
    if (nyt) nyt();
  })().catch(e => { henter = null; throw e; }));

  /* ---- Find ordet i en tekst ---- */
  // Et helt ord tæller mest, så "brandstation", så "gårdbrand". Korte ord skal stå alene, ellers finder "is" alting.
  const erOrd = f => f.length > 2 && ((ordliste.get(f) || 0) > 1 || /[se]$/.test(f) && (f.length > 6 || (ordliste.get(f.slice(0, -1)) || 0) > 1));
  function fund(l, led) {
    const ud = [];
    for (const { re, n, v, hel } of led.soeg) {
      re.lastIndex = 0;
      for (let m; (m = re.exec(l));) {
        let a = m.index, b = a + m[0].length, e = b;
        const foran = a > 0 && BOGSTAV.test(l[a - 1]);
        while (e < l.length && BOGSTAV.test(l[e])) e++;
        const hele = BOEJ.test(l.slice(b, e));
        if (hel && (foran || !hele)) continue;
        let vaegt = hele ? 1 : .75;
        if (foran) {
          if (n < 4) continue;
          let s = a; while (s > 0 && BOGSTAV.test(l[s - 1])) s--;
          if (!erOrd(l.slice(s, a))) continue;
          vaegt = .6; a = s;
        } else if (!hele && n < 3 || /^\d+$/.test(m[0]) && e > b) continue;
        ud.push({ a, b, e, v: vaegt * v });
        re.lastIndex = Math.max(e, re.lastIndex);
      }
    }
    if (led.soeg.length < 2) return ud;
    ud.sort((x, y) => x.a - y.a || y.v - x.v);
    return ud.filter((x, i) => !i || x.a >= ud[i - 1].e);
  }
  function led(o) {
    const s = [], paa = (t, v, hel) => { if (!s.some(x => x.t === t)) s.push({ t, n: t.length, v, hel, re: new RegExp(moenster(t), 'gu') }); };
    paa(o, 1);
    if (stamme(o) !== o) paa(stamme(o), .7);
    if (danskOrd[o]) paa(danskOrd[o], .9);
    const grund = danskOrd[o] || o;
    ENS.filter(g => g.some(x => x === grund || stamme(x) === stamme(grund))).flat().forEach(x => paa(x, .3, true));
    return { o, soeg: s };
  }

  /* ---- Stavefejl ---- */
  function afstand(a, b) {
    let f = null, r = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const n = [i];
      for (let j = 1; j <= b.length; j++) {
        n[j] = Math.min(r[j] + 1, n[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1]));
        if (f && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n[j] = Math.min(n[j], f[j - 2] + 1);
      }
      f = r; r = n;
    }
    return r[b.length];
  }
  const uden = t => t.replace(/[øö]|oe/g, 'o').replace(/å|aa|æ|ae|ä/g, 'a').replace(/é/g, 'e');
  function ret(o) {
    if (o.length < 4 || /\d/.test(o)) return null;
    let bedst = null, point = o.length > 7 ? 2.6 : 1.6;
    const u = uden(o);
    for (const [x, n] of ordliste) {
      if (n < 2 || Math.abs(x.length - o.length) > 2) continue;
      const a = afstand(u, uden(x)) + (x[0] === o[0] ? 0 : .4) + .3 / Math.log2(n + 1);
      if (a < point) { point = a; bedst = x; }
    }
    return bedst;
  }

  /* ---- Søg ---- */
  function soegLed(l) {
    if (cache.has(l.o)) return cache.get(l.o);
    const ud = new Map();
    for (const p of poster) {
      let felt = 0, n = 0;
      for (const f of p.felter) { const x = fund(f.t, l); if (x.length) felt += f.v * Math.max(...x.map(y => y.v)); }
      const dele = new Map();
      p.dele.forEach((d, i) => {
        const x = fund(d.l, l);
        if (!x.length) return;
        // I de tykke bøger om hele Lolland-Falster gælder de sider mest, der handler om øerne
        const s = x.reduce((a, y) => a + y.v, 0) * (p.stor && !d.oe ? .2 : d.navn === 'Kilder' ? .3 : 1);
        n += s; dele.set(i, s);
      });
      // Mange gange i en kort tekst er bedre end mange gange i en tyk bog
      const tekst = n ? 27 * n / (n + 6 * (.4 + .6 * (p.stor ? p.ordtal : Math.min(p.ordtal, 15000)) / 1500)) : 0;
      if (felt || tekst) ud.set(p, { p: felt + tekst, dele });
    }
    cache.set(l.o, ud);
    return ud;
  }
  function soeg(raa) {
    let ord = smaa(raa).match(/[\p{L}\p{N}]+/gu) || [];
    const vigtige = ord.filter(o => !STOP.has(o));
    if (vigtige.length) ord = vigtige;
    ord = [...new Set(ord)].slice(0, 8);
    let rettet = false;
    const alle = ord.map(o => {
      let l = led(o), t = soegLed(l);
      if (!t.size && klar) { const r = ret(o); if (r) { l = led(r); t = soegLed(l); rettet = true; } }
      return { l, t, sjaelden: Math.log(1 + poster.length / (1 + t.size)) };
    });
    if (!alle.length) return { fund: [], led: [], rettet: false };
    const ud = [];
    for (const p of poster) {
      const med = alle.filter(x => x.t.has(p));
      if (!med.length) continue;
      let point = med.reduce((s, x) => s + x.t.get(p).p * (alle.length > 1 ? x.sjaelden : 1), 0);
      // De sider, hvor ordene står. Er der flere ord, tæller de sider mest, hvor de står sammen.
      const dele = new Map();
      med.forEach(x => x.t.get(p).dele.forEach((s, i) => { const d = dele.get(i) || { s: 0, n: 0 }; d.s += s / (1 + s / 8); d.n++; dele.set(i, d); }));
      let sammen = 0;
      const sider = [...dele].map(([i, d]) => { sammen = Math.max(sammen, d.n); return { i, s: d.s * Math.pow(3, d.n - 1) }; }).sort((a, b) => b.s - a.s || a.i - b.i);
      if (alle.length > 1) {
        const iTitel = alle.filter(x => fund(p.felter[0].t + ' ' + p.felter[1].t, x.l).length).length;
        if (Math.max(sammen, iTitel) < med.length) point *= .3;
        if (iTitel === alle.length) point *= 2.5;
        const helt = new RegExp(ord.map(moenster).join('[^\\p{L}\\p{N}]+'), 'u');
        const j = sider.findIndex(s => helt.test(p.dele[s.i].l));
        if (j >= 0) { sider.unshift(...sider.splice(j, 1)); if (!p.kunOrd) point *= 1.8; }
        else if (helt.test(p.felter[0].t)) point *= 1.8;
      }
      ud.push({ post: p, antal: med.length, point, sider });
    }
    const flest = Math.max(0, ...ud.map(x => x.antal));
    return {
      fund: ud.filter(x => x.antal === flest).sort((a, b) => b.point - a.point || a.post.nr - b.post.nr),
      led: alle.map(x => x.l), rettet: rettet && alle.map(x => x.l.o).join(' '), delvis: flest < alle.length
    };
  }

  /* ---- Uddrag med ordet fremhævet ---- */
  function maerk(tekst, alleLed) {
    const l = smaa(tekst), f = document.createDocumentFragment();
    let i = 0;
    if (l.length === tekst.length) alleLed.flatMap(x => fund(l, x)).sort((a, b) => a.a - b.a).forEach(x => {
      if (x.a < i) return;
      const m = document.createElement('mark');
      m.textContent = tekst.slice(x.a, x.e);
      f.append(tekst.slice(i, x.a), m); i = x.e;
    });
    f.append(tekst.slice(i));
    return f;
  }
  function uddrag(r, alleLed, laengde) {
    const p = r.post, s = r.sider[0];
    if (!s || p.kunOrd) return '';
    const d = p.dele[s.i], x = alleLed.flatMap((l, n) => fund(d.l, l).map(y => ({ ...y, n }))).sort((a, b) => a.a - b.a);
    if (!x.length) return '';
    // Det stykke, hvor der er flest af ordene
    let bedst = x[0], top = -1;
    for (const y of x) {
      const her = x.filter(z => z.a >= y.a && z.e < y.a + laengde * .75), v = new Set(her.map(z => z.n)).size * 10 + her.reduce((a, z) => a + z.v, 0);
      if (v > top) { top = v; bedst = y; }
    }
    const t = d.tekst;
    let a = Math.max(0, bedst.a - Math.round(laengde * .3)), b = Math.min(t.length, a + laengde);
    if (b === t.length) a = Math.max(0, b - laengde);
    // Begynd helst ved en sætning, ellers ved et ord
    if (a) { const p1 = t.slice(a, bedst.a).search(/[.!?] +\p{Lu}/u); a += p1 >= 0 ? p1 + 2 : t.slice(a, bedst.a).search(/\s/) + 1; }
    if (b < t.length) { const m = t.lastIndexOf(' ', b); if (m > bedst.e) b = m; }
    return (a ? '… ' : '') + t.slice(a, b).trim() + (b < t.length ? ' …' : '');
  }
  // Adressen på den side i pdf'en eller det afsnit, hvor ordet står
  const adresse = (p, del) => p.link + (del && del.hvor ? '#' + del.hvor : '');

  return { hent, soeg, uddrag, maerk, adresse, poster, klar: () => klar };
};

// Søgefeltet på Historie: de bedste træffere, mens man skriver, og videre til arkivet efter resten.
(function(){
  const form = document.querySelector('.ind .as');
  if (!form) return;
  const felt = form.querySelector('input'), rod = new URL('.', document.querySelector('script[src*="arkivsoeg.js"]').src);
  const alle = { da: n => n === 1 ? 'Se resultatet i arkivet' : 'Se alle ' + n + ' i arkivet', en: n => n === 1 ? 'See the result in the archive' : 'See all ' + n + ' in the archive', de: n => n === 1 ? 'Das Ergebnis im Archiv ansehen' : 'Alle ' + n + ' im Archiv ansehen' }[document.documentElement.lang] || String;
  const intet = { da: 'Det har vi ikke noget om endnu.', en: 'We have nothing on that yet.', de: 'Dazu haben wir noch nichts.' }[document.documentElement.lang];
  const leder = { da: 'Leder …', en: 'Searching …', de: 'Suche läuft …' }[document.documentElement.lang];
  const el = (navn, klasse, tekst) => { const e = document.createElement(navn); if (klasse) e.className = klasse; if (tekst) e.textContent = tekst; return e; };
  const boks = el('div', 'as-p'); boks.hidden = true; boks.setAttribute('aria-live', 'polite'); form.append(boks);
  let motor = null, henter = null, vent = 0;
  const klar = () => henter || (henter = fetch('billedarkiv.html').then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(h => {
    motor = window.ArkivSoeg(new DOMParser().parseFromString(h, 'text/html'), rod);
    motor.hent(vis).catch(() => {});
  }).catch(() => { henter = null; }));
  function vis(){
    const q = felt.value.trim();
    boks.hidden = q.length < 2 || !form.contains(document.activeElement);
    if (boks.hidden) return;
    const til = 'billedarkiv.html?q=' + encodeURIComponent(q);
    if (!motor) { boks.replaceChildren(el('p', 'as-0', leder)); return; }
    const { fund, led } = motor.soeg(q);
    if (!fund.length) { boks.replaceChildren(el('p', 'as-0', motor.klar() ? intet : leder)); return; }
    boks.replaceChildren(...fund.slice(0, 4).map(r => {
      const p = r.post, d = r.sider.length && !p.kunOrd && p.dele[r.sider[0].i], a = el('a', 'as-r'), b = el('b'), u = el('span');
      a.href = p.art === 'billede' || !p.link ? til : motor.adresse(p, d);
      b.append(motor.maerk(p.titel, led)); u.append(motor.maerk(motor.uddrag(r, led, 110) || p.om, led));
      a.append(el('small', '', p.meta), b); if (u.textContent) a.append(u);
      return a;
    }));
    const a = el('a', 'as-alle', alle(fund.length)); a.href = til; boks.append(a);
  }
  felt.addEventListener('focus', () => { klar(); vis(); });
  felt.addEventListener('input', () => { klar().then(vis); clearTimeout(vent); vent = setTimeout(vis, 90); });
  form.addEventListener('focusout', e => { if (!form.contains(e.relatedTarget)) setTimeout(() => { if (!form.contains(document.activeElement)) boks.hidden = true; }, 120); });
  form.addEventListener('keydown', e => {
    if (e.key === 'Escape') { boks.hidden = true; return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' || boks.hidden) return;
    const r = [felt, ...boks.querySelectorAll('a')], n = r.indexOf(document.activeElement);
    e.preventDefault(); r[(n + (e.key === 'ArrowDown' ? 1 : -1) + r.length) % r.length].focus();
  });
})();
