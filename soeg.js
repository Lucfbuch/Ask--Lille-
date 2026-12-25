// Søgningen i toppen (forstørrelsesglasset ved "Book færgen", dec 2026). Indlæses af script.js.
//
// Der er ingen liste, nogen skal holde ved lige: når man åbner søgningen, læser den selv siderne fra
// sitemap.xml på det sprog, man er på, og finder alle overskrifter, foldere og kort med teksten under.
// Ny side i sitemap.xml = den kan søges frem. Alt foregår i browseren; det, man skriver, sendes ingen steder hen.
//
// Håndskrevet er kun TEKST herunder: forslagene ("proev") og ord, der betyder det samme ("ens").
(function () {
  const knap = document.querySelector('.soeg-knap');
  if (!knap) return;
  const sprog = ({ en: 'en', de: 'de' })[(document.documentElement.lang || '').slice(0, 2)] || 'da';
  const rod = new URL('.', document.querySelector('script[src*="soeg.js"]').src);
  const FB = 'https://www.facebook.com/groups/41350540776';

  const TEKST = {
    da: {
      felt: 'Hvad leder du efter?', luk: 'Luk søgning', ryd: 'Ryd feltet', proevOverskrift: 'Prøv for eksempel', forside: 'Forside',
      henter: 'Et øjeblik …', fejl: 'Søgningen kunne ikke hente siderne. Prøv igen om lidt.',
      antal: n => n === 1 ? '1 resultat' : n + ' resultater', flere: n => 'Vis ' + n + ' mere',
      rettet: o => 'Viser resultater for ', intet: o => 'Vi fandt ikke noget om ”' + o + '”.',
      arkiv: o => 'Søg efter ”' + o + '” i Museumsarkivet →', hjaelp: 'Prøv et af ordene her, eller spørg i øernes Facebook-gruppe.', spoerg: 'Spørg i Facebook-gruppen →',
      proev: {
        '': ['Færgen', 'Købmand', 'Overnatning', 'Lej en cykel', 'Frokost', 'Børn'],
        'sejlere.html': ['Toilet og bad', 'Betaling', 'Wifi', 'Strøm', 'Købmand', 'Lej en cykel'],
        'oebo.html': ['Beboerforening', 'Affald', 'Hjertestarter', 'Fibernet', 'Købmand', 'Bolig'],
        'historie.html': ['Kirken', 'Dæmningen', 'Stormflod', 'Museum', 'Gamle billeder', 'Skolen'],
        'kalender.html': ['Julebanko', 'Loppemarked', 'Gudstjeneste', 'Æblepluk', 'Beboerforening', 'Museum']
      },
      stop: 'hvor hvad hvordan hvornår hvem kan jeg man du vi er der det de den en et og i på til fra med for af om at har skal vil finder finde få får mit min noget nogen',
      ens: ['mad spise spisested restaurant frokost café aftensmad kaffe kage krukken', 'købmand butik brugsen indkøb handle supermarked dagligvarer', 'overnatning overnatte sove hotel telt teltplads shelter camping seng værelse sommerhus', 'toilet wc bad bruser handicaptoilet', 'færge sejlplan sejltider afgang færgetider overfart færgebillet', 'cykel cykler cykeludlejning lejecykler', 'læge akuthjælper hjertestarter nødhjælp ulykke sygdom beredskab', 'børn familie legeplads', 'strand badebro bade svømme badning badestrand', 'wifi internet fibernet bredbånd netforbindelse', 'affald skrald genbrug genbrugsplads containerplads', 'arrangement begivenhed kalender event aktiviteter sker', 'forening medlem beboerforening kontingent grundejerforening', 'bolig ejendom grunde flytte hussalg', 'pris takst havnetakster betaling koster', 'bådplads gæsteplads havn lystbåd', 'gudstjeneste kirke sogn præst', 'billeder fotos billedarkiv', 'brand brandbil brandvæsen', 'kort vejviser rute']
    },
    en: {
      felt: 'What are you looking for?', luk: 'Close search', ryd: 'Clear', proevOverskrift: 'Try for example', forside: 'Home',
      henter: 'One moment …', fejl: 'The search could not load the pages. Please try again shortly.',
      antal: n => n === 1 ? '1 result' : n + ' results', flere: n => 'Show ' + n + ' more',
      rettet: () => 'Showing results for ', intet: o => 'We found nothing about “' + o + '”.',
      arkiv: o => 'Search the museum archive for “' + o + '” →', hjaelp: 'Try one of these words, or ask in the islands’ Facebook group.', spoerg: 'Ask in the Facebook group →',
      proev: {
        '': ['Ferry', 'Shop', 'Shelter', 'Bikes', 'Lunch', 'Children'],
        'sejlere.html': ['Toilet', 'Payment', 'Wifi', 'Electricity', 'Shop', 'Bikes'],
        'oebo.html': ['Association', 'Waste', 'Defibrillator', 'Fibre', 'Shop', 'Moving here'],
        'historie.html': ['Church', 'Causeway', 'Flood', 'Museum', 'Photos', 'School'],
        'kalender.html': ['Church', 'Flea market', 'Apple picking', 'Museum', 'Café', 'Association']
      },
      stop: 'where what how when who can i you we is are there the a an and in on to from with for of about do does have my some any find get',
      ens: ['food eat restaurant lunch café dinner coffee cake krukken', 'shop store grocery groceries supermarket shopping grocer', 'accommodation stay sleep overnight hotel tent shelter camping bed cottage', 'toilet wc shower bathroom restroom', 'ferry timetable departure crossing', 'bike bikes bicycle cycle cycling', 'doctor responders defibrillator emergency accident', 'children kids family playground', 'beach swim swimming bathing jetty', 'wifi internet fibre broadband', 'waste rubbish recycling garbage trash', 'event events calendar', 'association member membership', 'property house moving buy', 'price fees payment cost pay', 'berth harbour marina mooring', 'service church parish', 'photos pictures archive', 'fire engine', 'electricity power', 'flood storm surge', 'map route directions']
    },
    de: {
      felt: 'Wonach suchst du?', luk: 'Suche schließen', ryd: 'Leeren', proevOverskrift: 'Zum Beispiel', forside: 'Startseite',
      henter: 'Einen Moment …', fejl: 'Die Suche konnte die Seiten nicht laden. Bitte gleich noch einmal versuchen.',
      antal: n => n === 1 ? '1 Ergebnis' : n + ' Ergebnisse', flere: n => n + ' weitere anzeigen',
      rettet: () => 'Ergebnisse für ', intet: o => 'Wir haben nichts zu „' + o + '“ gefunden.',
      arkiv: o => 'Im Museumsarchiv nach „' + o + '“ suchen →', hjaelp: 'Versuch eines dieser Wörter, oder frag in der Facebook-Gruppe der Inseln.', spoerg: 'In der Facebook-Gruppe fragen →',
      proev: {
        '': ['Fähre', 'Kaufmann', 'Übernachten', 'Fahrrad', 'Mittagessen', 'Kinder'],
        'sejlere.html': ['Toilette', 'Bezahlen', 'WLAN', 'Strom', 'Kaufmann', 'Fahrrad'],
        'oebo.html': ['Bewohnerverein', 'Abfall', 'Defibrillator', 'Glasfaser', 'Kaufmann', 'Umziehen'],
        'historie.html': ['Kirche', 'Damm', 'Sturmflut', 'Museum', 'Bilder', 'Schule'],
        'kalender.html': ['Kirche', 'Flohmarkt', 'Apfelernte', 'Museum', 'Café', 'Verein']
      },
      stop: 'wo was wie wann wer kann ich man du sie wir ist sind es gibt der die das den dem ein eine einen und in im auf zu zum zur von mit für über haben mein finde finden',
      ens: ['essen restaurant mittagessen café abendessen kaffee kuchen krukken', 'kaufmann laden geschäft einkaufen supermarkt lebensmittel', 'übernachten übernachtung schlafen hotel zelt shelter camping bett ferienhaus', 'toilette wc dusche bad', 'fähre fahrplan abfahrt überfahrt', 'fahrrad fahrräder fahrradverleih rad', 'arzt ersthelfer defibrillator notfall unfall', 'kinder familie spielplatz', 'strand baden schwimmen badesteg', 'wlan wifi internet glasfaser', 'abfall müll recycling', 'veranstaltung veranstaltungen kalender', 'verein mitglied bewohnerverein mitgliedschaft', 'haus grundstück umziehen immobilien ziehen', 'preis gebühren bezahlen kosten liegegebühr', 'liegeplatz hafen gastlieger', 'gottesdienst kirche gemeinde', 'bilder fotos archiv bildarchiv', 'feuerwehr löschfahrzeug brand', 'karte route weg']
    }
  }[sprog];

  // --- Ord ---------------------------------------------------------------------------------------------
  // "Købmand", "koebmand" og "kobmand" skal være det samme ord.
  const fold = s => s.toLowerCase().replace(/ø|oe|ö/g, 'o').replace(/å|aa|æ|ae|ä/g, 'a').replace(/ü|ue/g, 'u').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const ord = s => fold(s).match(/[\p{L}\p{N}]+/gu) || [];
  const rens = s => (s || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
  const STOP = new Set(ord(TEKST.stop)), ENS = TEKST.ens.map(ord);

  // --- Find de steder på en side, man kan hoppe til ------------------------------------------------------
  const TITLER = 'h2,h3,summary,.prak-link strong,.s6-p strong,.p-kort strong,.bog strong';
  function steder(dok, sti) {
    const main = dok.querySelector('main') || dok.body;
    const titler = [...main.querySelectorAll(TITLER)].filter(t => !t.closest('.bog-om,.info-modal,.soeg-panel,[data-kalender],dialog,[hidden]:not([role=tabpanel])') && !/spil\.html$/.test(sti || location.pathname));
    const set = new Map();
    return titler.map(t => {
      const navn = rens((t.querySelector('.fold-n,.kg-q') || t).textContent);
      let boks = t;
      while (boks.parentElement && boks.parentElement !== main && !/^(SECTION|HEADER|MAIN|BODY)$/.test(boks.parentElement.tagName)
        && titler.filter(x => boks.parentElement.contains(x)).length === 1) boks = boks.parentElement;
      const slug = ord(navn).join('-'), nr = (set.get(slug) || 0) + 1;
      set.set(slug, nr);
      return { t, boks, navn, id: slug + (nr > 1 ? '.' + nr : '') };
    }).filter(s => s.navn);
  }
  // Teksten med mellemrum mellem de enkelte dele, uden overskriften selv og uden knapper, tegninger og noter
  function brod(s, titler) {
    const dele = [], stor = s.t.tagName === 'H2' ? s.t.closest('section') || s.boks : s.boks;
    const w = stor.ownerDocument.createTreeWalker(stor, 4);
    for (let n; (n = w.nextNode());) {
      const p = n.parentElement;
      if (p.closest('svg,script,style,.pil,.sek-label,.ikon,.kg-v,.kopier,figcaption,.aar-kilde')) continue;
      if (s.t.contains(p) && !p.closest('.fold-l')) continue;
      if (s.t.tagName === 'H2' && titler.some(x => x !== s && x.boks.contains(p))) continue;
      dele.push(n.data);
    }
    return rens(dele.join(' ')).replace(/ ([.,:;!?])/g, '$1').replace(/ ?→/g, '');
  }
  // De længere tekster bag "Læs mere" ligger i sidens script
  function emneTekster(dok) {
    const ud = {}, ren = h => rens(new DOMParser().parseFromString(h, 'text/html').body.textContent);
    const json = dok.getElementById('emne-data');
    if (json) try { for (const [k, e] of Object.entries(JSON.parse(json.textContent))) ud[k] = ren((e.tekst || []).join(' ')); } catch (e) { }
    dok.querySelectorAll('script:not([src]):not([type])').forEach(s => {
      for (const m of s.textContent.matchAll(/(\w+): \{\s*titel:[\s\S]*?tekst: \[([\s\S]*?)\n\s*\]/g))
        ud[m[1]] = ren([...m[2].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(x => x[1]).join(' '));
    });
    return ud;
  }

  // --- Hent siderne ---------------------------------------------------------------------------------------
  const denne = location.pathname.replace(/index\.html$/, '');
  const filnavn = u => new URL(u).pathname.split('/').pop();
  let liste = null, henter = null;
  const hent = () => henter || (henter = byg().then(l => liste = l, e => { henter = null; throw e; }));

  async function byg() {
    const tekst = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return r.text(); };
    const kort = new DOMParser().parseFromString(await tekst(new URL('sitemap.xml', rod)), 'text/xml');
    const sider = [...kort.getElementsByTagName('loc')].map(l => new URL(l.textContent.trim()).pathname.slice(1))
      .filter(p => (/^(en|de)\//.exec(p) || [, 'da'])[1] === sprog).map(p => new URL(p, rod).href);
    const menu = {};
    document.querySelectorAll('.nav-links a').forEach(a => { menu[filnavn(a.href)] = rens(a.textContent); });
    const alle = [];
    const grupper = await Promise.all(sider.map(async url => {
      let html; try { html = await tekst(url); } catch (e) { return null; }
      const dok = new DOMParser().parseFromString(html, 'text/html'), fil = filnavn(url);
      const side = !fil ? TEKST.forside : menu[fil] || rens(dok.title.split(/[,:]| (?:på|on|auf|til|to|nach) Askø (?:og|and|und) Lilleø/)[0]);
      const her = new URL(url).pathname.replace(/index\.html$/, '') === denne, fund = steder(dok, url), emner = emneTekster(dok), ud = [];
      if (fil) ud.push({ navn: side, side, url, her, slags: 3, tekst: rens((dok.querySelector('meta[name=description]') || {}).content) });
      fund.forEach(s => {
        const kortet = s.t.closest('[data-emne]');
        ud.push({ navn: s.navn, side, url, id: s.id, her, slags: s.t.closest('.prak-link') ? 9 : fil === 'privatliv.html' ? -60 : s.t.closest('.bog') ? -45 : s.t.closest('[id^=dag-]') ? -30 : s.t.tagName === 'H2' ? 0 : 2,
          tekst: brod(s, fund) || rens((s.t.closest('[data-om]') || { dataset: {} }).dataset.om), dybt: kortet && emner[kortet.dataset.emne] || '' });
      });
      return ud;
    }));
    if (!grupper.some(Boolean)) throw new Error('ingen sider');
    grupper.forEach(g => g && alle.push(...g));
    try {
      const nu = new Date(), dag = new Date(nu - nu.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), kal = new URL((sprog === 'da' ? '' : sprog + '/') + 'kalender.html', rod).href;
      JSON.parse(await tekst(new URL('data/kalender.json', rod))).arrangementer.filter(a => (a.slut || a.dato) >= dag && !a.aflyst).forEach(a => {
        const d = new Date(a.dato + 'T12:00').toLocaleDateString(sprog === 'en' ? 'en-GB' : sprog, { day: 'numeric', month: 'long' });
        alle.push({ navn: a.titel[sprog] || a.titel.da, side: menu['kalender.html'], url: kal, id: 'kalender', her: denne.endsWith('kalender.html'), slags: 5,
          tekst: d + '. ' + ((a.kort || {})[sprog] || (a.sted || {})[sprog] || '') });
      });
    } catch (e) { }
    const set = new Set();
    return alle.sort((a, b) => b.her - a.her).filter(s => {
      const n = fold(s.navn + '|' + s.tekst.slice(0, 80)); if (set.has(n)) return false; set.add(n);
      s.o = ord(s.navn); s.b = ord(s.tekst); s.d = ord(s.dybt || ''); return true;
    });
  }

  // --- Søg -------------------------------------------------------------------------------------------------
  function ramt(s, q) {
    let p = 0;
    for (const o of s.o) p = Math.max(p, o === q ? 100 : o.startsWith(q) ? 85 : o.length > 3 && q.startsWith(o) && q.length - o.length < 3 ? 80 : q.length > 4 && o.includes(q) ? 60 : 0);
    if (p) return p + (s.o[0].startsWith(q) ? 6 : 0) - Math.min(s.o.length, 8);
    const i = s.b.findIndex(o => o.startsWith(q) || q.length > 4 && o.includes(q));
    if (i >= 0) return 34 - Math.min(i, 24) / 2;
    return s.d.some(o => o.startsWith(q)) ? 18 : 0;
  }
  const beslaegtede = q => [...new Set(ENS.filter(g => g.some(o => o === q || q.length > 3 && o.startsWith(q) || o.length > 3 && q.startsWith(o))).flat())].filter(o => o !== q);
  function afstand(a, b) {  // antal tastefejl mellem to ord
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
  function ret(q) {
    if (q.length < 4) return null;
    let bedst = null, point = q.length > 7 ? 2.9 : 1.9;
    const proev = (o, straf) => { if (o.length < 4 || Math.abs(o.length - q.length) > 2) return; const a = afstand(q, o) + straf + (o[0] === q[0] ? 0 : .3); if (a < point) { point = a; bedst = o; } };
    ENS.flat().forEach(o => proev(o, 0));
    liste.forEach(s => { s.o.forEach(o => proev(o, .1)); s.b.forEach(o => proev(o, .5)); });
    return bedst;
  }
  function soeg(raa) {
    const alleOrd = ord(raa), uden = alleOrd.filter(o => !STOP.has(o));
    let rettet = false;
    const led = (uden.length ? uden : alleOrd).map(q => {
      let ens = beslaegtede(q);
      if (!liste.some(s => ramt(s, q)) && !ens.some(e => liste.some(s => ramt(s, e)))) { const r = ret(q); if (r) { q = r; ens = beslaegtede(q); rettet = true; } }
      return { q, ens };
    });
    const point = liste.map(s => {
      let sum = 0, traf = 0; const maerk = [];
      led.forEach(({ q, ens }) => {
        let p = ramt(s, q), m = q;
        ens.forEach(e => { const x = ramt(s, e) * .5; if (x > p) { p = x; m = e; } });
        if (p) { traf++; sum += p; maerk.push(m); }
      });
      return { s, traf, maerk, p: traf ? sum / led.length + s.slags + (s.her && filnavn(s.url) ? 4 : 0) : 0 };
    }).filter(x => x.traf);
    const flest = Math.max(0, ...point.map(x => x.traf));
    const set = new Set(), top = point.filter(x => x.traf === flest).sort((a, b) => b.p - a.p);
    // Kun de gode: det, der bare nævner et beslægtet ord, tæller ikke med, og samme overskrift på samme side vises én gang
    return { led, rettet, fund: top.filter(x => { const n = x.s.navn + '|' + x.s.side; return x.p >= top[0].p * .3 && !set.has(n) && set.add(n); }) };
  }

  // --- Panelet -----------------------------------------------------------------------------------------------
  const el = (navn, klasse, tekst) => { const e = document.createElement(navn); if (klasse) e.className = klasse; if (tekst) e.textContent = tekst; return e; };
  const panel = el('div', 'soeg-panel'); panel.hidden = true; panel.id = 'soeg-panel';
  panel.setAttribute('role', 'search');
  const form = el('form', 'soeg-felt'), felt = el('input'), luk = el('button', 'soeg-luk', '✕');
  form.append(knap.querySelector('svg').cloneNode(true), felt, luk);
  Object.assign(felt, { type: 'text', placeholder: TEKST.felt, autocomplete: 'off', spellcheck: false, enterKeyHint: 'search' });
  for (const [k, v] of Object.entries({ autocorrect: 'off', autocapitalize: 'off', role: 'combobox', 'aria-label': TEKST.felt, 'aria-expanded': 'false', 'aria-controls': 'soeg-liste', 'aria-autocomplete': 'list' })) felt.setAttribute(k, v);
  luk.type = 'button';
  const status = el('p', 'soeg-status'), ul = el('ul', 'soeg-liste'), bund = el('div', 'soeg-bund');
  status.setAttribute('role', 'status'); ul.id = 'soeg-liste'; ul.setAttribute('role', 'listbox'); ul.setAttribute('aria-label', TEKST.felt);
  const krop = el('div', 'soeg-krop'); krop.append(status, ul, bund);
  panel.append(form, krop); document.body.append(panel);
  knap.setAttribute('aria-controls', 'soeg-panel');
  let valgt = -1, vist = 6;

  const maerket = (tekst, q) => {
    const ud = document.createDocumentFragment();
    tekst.split(/([\p{L}\p{N}]+)/u).forEach((d, i) => {
      const m = i % 2 && q.find(x => fold(d).startsWith(x) || x.length > 3 && fold(d).includes(x));
      if (!m) return ud.append(d);
      let n = d.length;
      if (fold(d).startsWith(m)) { n = 1; while (n < d.length && !fold(d.slice(0, n)).startsWith(m)) n++; }
      ud.append(el('mark', '', d.slice(0, n)), d.slice(n));
    });
    return ud;
  };
  function uddrag(s, q) {
    const kilde = s.b.some(o => q.some(x => o.startsWith(x))) || !s.dybt || s.o.some(o => q.some(x => o.includes(x))) ? s.tekst : s.dybt;
    const dele = kilde.split(' ');
    let i = dele.findIndex(d => ord(d).some(o => q.some(x => o.startsWith(x))));
    i = i < 12 ? 0 : i - 5;
    let t = dele.slice(i).join(' ');
    if (t.length > 105) t = t.slice(0, 105).replace(/[\s,.:;]+\S*$/, '') + ' …';
    return (i ? '… ' : '') + t;
  }
  function proevKnapper() {
    const boks = el('div', 'soeg-proev'), ord = TEKST.proev[filnavn(location.href)] || TEKST.proev[''];
    ord.forEach(o => { const k = el('button', '', o); k.type = 'button'; k.addEventListener('click', () => { felt.value = o; felt.focus(); vis(true); }); boks.append(k); });
    return boks;
  }
  const adresse = s => s.her && s.id ? '#' : s.id === 'kalender' ? s.url + '#kalender' : s.url + (s.id ? '?afsnit=' + encodeURIComponent(s.id) : '');

  function vis(forfra) {
    if (forfra) vist = 6;
    valgt = -1; felt.removeAttribute('aria-activedescendant');
    ul.replaceChildren(); bund.replaceChildren(); status.replaceChildren(); status.className = 'soeg-status';
    if (forfra) krop.scrollTop = 0;
    const raa = felt.value.trim();
    felt.setAttribute('aria-expanded', 'false');
    luk.setAttribute('aria-label', raa ? TEKST.ryd : TEKST.luk);
    if (ord(raa).join('').length < 2) { status.textContent = TEKST.proevOverskrift; bund.append(proevKnapper()); return; }
    if (!liste) { status.textContent = TEKST.henter; hent().then(() => vis(true), () => { status.textContent = TEKST.fejl; }); return; }
    const { led, rettet, fund } = soeg(raa);
    // Gamle billeder, bøger og aviser har deres egen søgning, som også leder inde i teksten
    const arkiv = el('a', 'soeg-spoerg soeg-arkiv', TEKST.arkiv(raa));
    arkiv.href = new URL((sprog === 'da' ? '' : sprog + '/') + 'billedarkiv.html?q=' + encodeURIComponent(raa), rod).href;
    if (!fund.length) {
      status.className = 'soeg-status intet';
      status.append(el('b', '', TEKST.intet(raa)), el('span', '', TEKST.hjaelp));
      const a = el('a', 'soeg-spoerg', TEKST.spoerg); a.href = FB;
      bund.append(proevKnapper(), arkiv, a);
      return;
    }
    felt.setAttribute('aria-expanded', 'true');
    if (rettet) status.append(TEKST.rettet(), el('b', '', led.map(l => synligt(l.q)).join(' ')));
    else { status.textContent = TEKST.antal(fund.length); }
    fund.slice(0, vist).forEach((f, i) => {
      const li = el('li'), a = el('a'), t = el('span', 'soeg-t'), q = f.maerk;
      li.setAttribute('role', 'presentation'); a.setAttribute('role', 'option'); a.id = 'soeg-r' + i; a.tabIndex = -1; a.setAttribute('aria-selected', 'false');
      const b = el('b'), sm = el('small');
      b.append(maerket(f.s.navn, q)); sm.append(maerket(uddrag(f.s, q), q));
      t.append(b, sm); a.append(t);
      if (f.s.side !== f.s.navn) a.append(el('em', '', f.s.side));
      a.href = adresse(f.s);
      a.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        if (f.s.her && f.s.id) { e.preventDefault(); saet(false); hop(f.s.id, true); }
        else if (f.s.her) { e.preventDefault(); saet(false); scrollTo({ top: 0 }); }
      });
      li.append(a); ul.append(li);
    });
    if (fund.length > vist) { const k = el('button', 'soeg-flere', TEKST.flere(fund.length - vist)); k.type = 'button'; k.addEventListener('click', () => { vist = fund.length; vis(); felt.focus(); }); bund.append(k); }
    bund.append(arkiv);
  }
  // Et rettet ord vises, som det staves på siden (med æ, ø og å)
  function synligt(q) {
    for (const s of liste) for (const d of (s.navn + ' ' + s.tekst).match(/[\p{L}\p{N}]+/gu) || []) if (fold(d) === q) return d.toLowerCase();
    return (TEKST.ens.join(' ').split(' ').find(o => fold(o) === q)) || q;
  }
  function vaelg(n) {
    const a = [...ul.querySelectorAll('a')]; if (!a.length) return;
    valgt = (n + a.length) % a.length;
    a.forEach((x, i) => { x.classList.toggle('valgt', i === valgt); x.setAttribute('aria-selected', i === valgt); });
    felt.setAttribute('aria-activedescendant', a[valgt].id); a[valgt].scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  // --- Åbn og luk -----------------------------------------------------------------------------------------------
  const plads = () => {  // panelet må aldrig gemme sig bag telefonens tastatur
    if (panel.hidden) return;
    const v = window.visualViewport;
    panel.style.maxHeight = Math.max(220, (v ? v.height + v.offsetTop : innerHeight) - panel.getBoundingClientRect().top - (innerWidth > 1100 ? 20 : 0)) + 'px';
  };
  function saet(aaben) {
    if (aaben === !panel.hidden) return;
    if (aaben && document.body.classList.contains('menu-aaben')) document.querySelector('nav.top .burger').click();
    panel.hidden = !aaben;
    document.body.classList.toggle('soeg-aaben', aaben);
    knap.setAttribute('aria-expanded', aaben);
    if (aaben) { vis(true); plads(); felt.focus({ preventScroll: true }); felt.select(); hent().catch(() => { }); }
    else felt.blur();
  }
  knap.addEventListener('click', () => saet(panel.hidden));
  ['pointerenter', 'focus'].forEach(h => knap.addEventListener(h, () => hent().catch(() => { }), { once: true }));
  luk.addEventListener('click', () => { if (felt.value) { felt.value = ''; vis(true); felt.focus(); } else { saet(false); knap.focus(); } });
  felt.addEventListener('input', () => vis(true));
  form.addEventListener('submit', e => { e.preventDefault(); const a = ul.querySelectorAll('a')[Math.max(valgt, 0)]; if (a) a.click(); });
  felt.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); vaelg(valgt + 1); }
    if (e.key === 'ArrowUp') { e.preventDefault(); vaelg(valgt < 0 ? -1 : valgt - 1); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) { saet(false); knap.focus(); }
    if (e.key === '/' && panel.hidden && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !e.target.isContentEditable) { e.preventDefault(); saet(true); }
  });
  document.addEventListener('pointerdown', e => { if (!panel.hidden && !panel.contains(e.target) && !knap.contains(e.target)) saet(false); });
  panel.addEventListener('focusout', e => { if (e.relatedTarget && !panel.contains(e.relatedTarget) && !knap.contains(e.relatedTarget)) saet(false); });
  addEventListener('resize', plads);
  if (window.visualViewport) { visualViewport.addEventListener('resize', plads); visualViewport.addEventListener('scroll', plads); }

  // --- Hop til stedet, åbn det, hvis det er foldet sammen, og vis med en ramme, hvor det er ---------------------------
  function hop(id, blidt) {
    const alle = steder(document), s = alle.find(x => x.id === id) || alle.find(x => x.id === id.replace(/\.\d+$/, ''));
    const m = s ? (s.t.tagName === 'H2' ? s.t : s.boks) : document.getElementById(id);
    if (!m) return;
    const fane = m.closest('[role=tabpanel][hidden]');
    if (fane) { const f = document.querySelector('[aria-controls="' + fane.id + '"]'); if (f) f.click(); }
    for (let d = m.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
    [m, ...m.querySelectorAll('.reveal')].forEach(x => { if (x.classList.contains('reveal')) x.classList.add('vist'); });
    for (let p = m.parentElement; p; p = p.parentElement) if (p.classList.contains('reveal')) p.classList.add('vist');
    const rul = h => {
      for (let p = m.parentElement; p && p !== document.body; p = p.parentElement)
        if (p.scrollWidth > p.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(p).overflowX)) { const a = m.getBoundingClientRect(), b = p.getBoundingClientRect(); if (a.left < b.left || a.right > b.right) p.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior: 'instant' }); }
      const r = m.getBoundingClientRect(), fri = s && s.t.tagName === 'H2' || m.tagName === 'SECTION' ? 170 : Math.max(150, (innerHeight - r.height) / 2);
      scrollTo({ top: r.top + scrollY - fri, behavior: h });
    };
    const ro = matchMedia('(prefers-reduced-motion: reduce)').matches;
    rul(blidt && !ro ? 'smooth' : 'instant');
    if (!blidt) {  // billeder ovenfor kan skubbe til siden, mens den indlæses
      let roert = false; ['wheel', 'touchstart', 'keydown'].forEach(h => addEventListener(h, () => { roert = true; }, { once: true, passive: true }));
      [150, 500, 1100].forEach(ms => setTimeout(() => { if (!roert) rul('instant'); }, ms));
    }
    if (m.tagName === 'SECTION') return;
    m.classList.add('soeg-ramt');
    setTimeout(() => m.classList.remove('soeg-ramt'), 4200);
  }
  const q = new URLSearchParams(location.search), maal = q.get('afsnit');
  if (maal) {
    q.delete('afsnit');
    history.replaceState(history.state, '', location.pathname + (q.size ? '?' + q : '') + location.hash);
    hop(maal);
  }
  if (knap.dataset.vent) saet(true);
})();
