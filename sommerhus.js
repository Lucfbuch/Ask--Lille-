// Renovér et sommerhus (sommerhus.html, en/ og de/): en mission i universet. Rammen kommer fra spil-faelles.js og mission.js.
// Huset er tegnet i lag (Blender, kilde i projektmappen spilunivers/kilde/sommerhus/): hvert valg er sit eget billede,
// taget med samme kamera, og de lægges oven på hinanden her. Væggene og døren er hvide og farves her. Intet gemmes.
(() => {
  const { lav, hent, B, clamp, lerp, glid, r, valg, rolig, sprog } = SpilFaelles;
  // Lagenes plads i det fulde billede (x, y, bredde, højde), feltet der altid skal kunne ses, og hvor tingene står. Skrives af pak.py.
  const DATA = {"lag":{"bund":[0,0,2400,1600],"doer-blad":[1308,634,107,227],"doer-fast":[1283,623,181,299],"doer-slidt":[1305,635,112,226],"fast":[648,476,1053,480],"have-aebletrae":[389,736,616,672],"have-baal":[812,1101,425,192],"have-blomster":[586,708,1298,462],"have-flag":[1705,253,278,877],"have-koeje":[1488,906,352,285],"have-plaene":[408,755,205,113],"have-ukrudt":[0,492,2400,1048],"hegn-haek":[0,1034,2400,566],"hegn-rafter":[0,1010,2400,590],"hegn-slidt":[29,1043,2371,519],"hegn-stakit":[0,1011,2400,545],"skilt-da":[1459,1029,194,224],"skilt-de":[1459,1029,194,224],"skilt-en":[1459,1029,194,224],"tag-groent":[600,327,1165,407],"tag-pap":[600,276,1165,458],"tag-slidt":[600,330,1165,404],"tag-tegl":[600,271,1165,463],"ter-daek":[882,772,959,346],"ter-fliser":[901,714,928,418],"ter-pergola":[878,635,963,522],"vaeg":[660,350,1036,576],"vaeg-slidt":[660,350,1036,576],"vin-skodder":[684,553,1009,292],"vin-slidt":[695,571,968,253],"vin-sprosser":[695,571,960,253],"vin-store":[690,566,981,325]},"felt":[389,253,1983,1382],"p":{"tag":[1213,508],"vaeg":[1166,747],"vin":[1053,738],"vin2":[1571,670],"doer":[1362,748],"ter":[1361,934],"hegn":[1828,1178],"hegn2":[792,1357],"laage":[1330,1322],"flag":[1828,410],"flagfod":[1897,1110],"trae":[681,938],"koeje":[1668,1038],"baal":[1047,1188],"blomster":[1210,1065],"blomster2":[1738,982],"plaene":[468,798],"skilt":[1539,1090],"skorsten":[1343,280],"graes":[1934,936],"graes2":[405,1262]}};
  const BW = 2400, BH = 1600, LAG = DATA.lag, FELT = DATA.felt, P = { ...DATA.p, vaeg1: [700, 700], vaeg2: [1245, 800], vaeg3: [1490, 770], tag2: [880, 430], tag3: [1560, 480] }; // de ekstra punkter er ringe til væg og tag
  const MELODI = { bpm: 96, mel: 'e5 . g5 . c6 . g5 . a5 . g5 . e5 . . . f5 . a5 . g5 . e5 . d5 . . . - . . . e5 . g5 . c6 . g5 . a5 . c6 . g5 . . . f5 . e5 . d5 . h4 . c5 . . . . . - .', bas: 'c3 . . g3 c3 . g3 . f3 . . c3 c3 . g3 . f3 . . c3 c3 . g3 . g2 . . d3 g2 . d3 . c3 . . g3 c3 . g3 . f3 . . c3 c3 . g3 . f3 . c3 . g2 . g2 . c3 . g2 . c3 . . .' };
  const T = {
    da: { grupper: ['Farve', 'Tag', 'Vinduer', 'Dør', 'Terrasse', 'Hegn', 'Have'], farver: ['Sort', 'Rød', 'Blå', 'Gul', 'Grøn', 'Hvid'], tag: ['Tagpap', 'Tegl', 'Grønt tag'], vin: ['Sprosser', 'Skodder', 'Store ruder'], ter: ['Trædæk', 'Fliser', 'Pergola'], hegn: ['Stakit', 'Hæk', 'Raftehegn'], have: ['Slå græsset', 'Blomster', 'Æbletræ', 'Flagstang', 'Hængekøje', 'Bålsted'],
      faerdig: 'Færdig', valg: 'Valg', hej: 'Gæsterne kommer med næste færge. Hvor skal vi begynde?', ring: 'Tryk på ringene på huset, til arbejdet er gjort.', maage: 'En måge! Jag den væk, før den klatter.', vaek: 'Væk med dig!', jag: 'Jag mågen væk', toer: 'Tør klatten af', klat: 'Øv! Tør klatten af.', halv: 'Færgen er halvvejs.', snart: 'Skynd dig, færgen lægger til nu!', alt: 'Alt er lavet! Tryk på Færdig, når du er tilfreds.', ur: 'Tid til færgen kommer',
      slut: [['Gæsterne er her', 'De får et halvfærdigt hus at se. Du kan altid komme tilbage og lave mere.'], ['Det blev rigtig godt', 'Huset er ikke til at kende igen. Et par ting nåede du ikke, før færgen kom.'], ['Sikke et sommerhus!', 'Du nåede hele vejen rundt, fra taget til haven, før gæsterne kom.']],
      fakta: 'Sommerhusene ligger på gammel havbund. Vigen blev tørlagt, og i 1966 kom de 261 grunde.' },
    en: { grupper: ['Colour', 'Roof', 'Windows', 'Door', 'Terrace', 'Fence', 'Garden'], farver: ['Black', 'Red', 'Blue', 'Yellow', 'Green', 'White'], tag: ['Roofing felt', 'Tiles', 'Green roof'], vin: ['Small panes', 'Shutters', 'Big panes'], ter: ['Deck', 'Paving', 'Pergola'], hegn: ['Picket fence', 'Hedge', 'Pole fence'], have: ['Mow the lawn', 'Flowers', 'Apple tree', 'Flagpole', 'Hammock', 'Fire pit'],
      faerdig: 'Done', valg: 'Choices', hej: 'The guests are coming on the next ferry. Where shall we start?', ring: 'Tap the rings on the house until the work is done.', maage: 'A seagull! Shoo it away before it makes a mess.', vaek: 'Off you go!', jag: 'Shoo the seagull away', toer: 'Wipe the mess off', klat: 'Oh no! Wipe it off.', halv: 'The ferry is halfway.', snart: 'Hurry, the ferry is docking!', alt: 'Everything is done! Tap Done when you are happy with it.', ur: 'Time until the ferry arrives',
      slut: [['The guests are here', 'They get to see a half-finished house. You can always come back and do more.'], ['That turned out well', 'You would hardly know the house again. A few things were left when the ferry came in.'], ['What a summer house!', 'You got all the way round, from the roof to the garden, before the guests arrived.']],
      fakta: 'The summer houses stand on old seabed. The bay was drained, and in 1966 the 261 plots came.' },
    de: { grupper: ['Farbe', 'Dach', 'Fenster', 'Tür', 'Terrasse', 'Zaun', 'Garten'], farver: ['Schwarz', 'Rot', 'Blau', 'Gelb', 'Grün', 'Weiß'], tag: ['Dachpappe', 'Ziegel', 'Gründach'], vin: ['Sprossen', 'Fensterläden', 'Große Scheiben'], ter: ['Holzdeck', 'Platten', 'Pergola'], hegn: ['Lattenzaun', 'Hecke', 'Stangenzaun'], have: ['Rasen mähen', 'Blumen', 'Apfelbaum', 'Fahnenmast', 'Hängematte', 'Feuerstelle'],
      faerdig: 'Fertig', valg: 'Auswahl', hej: 'Die Gäste kommen mit der nächsten Fähre. Wo fangen wir an?', ring: 'Tipp auf die Ringe am Haus, bis die Arbeit fertig ist.', maage: 'Eine Möwe! Verjag sie, bevor sie kleckert.', vaek: 'Weg mit dir!', jag: 'Möwe verjagen', toer: 'Klecks wegwischen', klat: 'Oh nein! Wisch den Klecks weg.', halv: 'Die Fähre ist auf halbem Weg.', snart: 'Beeil dich, die Fähre legt an!', alt: 'Alles ist fertig! Tipp auf Fertig, wenn es dir gefällt.', ur: 'Zeit, bis die Fähre kommt',
      slut: [['Die Gäste sind da', 'Sie sehen ein halbfertiges Haus. Du kannst jederzeit wiederkommen und weitermachen.'], ['Das ist richtig gut geworden', 'Das Haus ist kaum wiederzuerkennen. Ein paar Dinge waren noch offen, als die Fähre kam.'], ['Was für ein Sommerhaus!', 'Du hast alles geschafft, vom Dach bis zum Garten, bevor die Gäste kamen.']],
      fakta: 'Die Sommerhäuser stehen auf altem Meeresboden. Die Bucht wurde trockengelegt, 1966 kamen die 261 Grundstücke.' },
  }, t = T[sprog] || T.da, sp = T[sprog] ? sprog : 'da';
  const KILDE = ['Det tabte land', 'https://www.dettabteland.dk/lollandfalstermoen/kirkevig.pdf'];
  // Væggenes og dørens farver (null = den hvide, som billedet er født med). Rækkefølgen passer til navnene i T.farver.
  const VAEG = ['#3a3430', '#b5472f', '#6f93ad', '#edc85a', '#7d9a6c', null], DOER = ['#34302c', '#c2452f', '#3f6f96', '#e9b93a', '#3f6a2c', null];
  const IKON = ['<path d="M4 4.5h12v5H4zM16 7h3.5v4.5h-8V14"/><path d="M10 14h3v6.5h-3z"/>', '<path d="M2.5 12.5 12 4.5l9.5 8M5.5 10.5V20h13v-9.500M15.5 7.200V4.500h2.500v4.8"/>', '<path d="M5 4h14v16H5zM12 4v16M5 12h14"/>', '<path d="M7 3h10v18H7zM4 21h16"/><circle cx="14.3" cy="12.5" r=".6"/>',
    '<path d="M3 11.500a9 9 0 0 1 18 0zM12 2.500v18.500M8.5 21h7"/>', '<path d="M4 21V8.500l2-3 2 3V21zM10 21V8.500l2-3 2 3V21zM16 21V8.500l2-3 2 3V21zM2.5 12h19M2.5 17h19"/>', '<circle cx="12" cy="7.5" r="1.8"/><path d="M12 5.700c-.300-3.4 3.8-3.2 2.3.300 3.2-1.3 3.7 2.7.300 3 2 2.8-1.7 4.3-2.6 1.1-.900 3.2-4.6 1.7-2.6-1.1-3.4-.300-2.9-4.3.300-3-1.5-3.5 2.6-3.7 2.3-.300zM12 11.500V21M12 17.500c-.500-2.3-2.3-3.5-5-3.5.200 2.3 2 3.8 5 3.500z"/>'];
  // have: rækkefølgen på knapperne. HAVE_TEGN er rækkefølgen, de tegnes i (bagfra og frem).
  const GRUPPER = [
    { id: 'farve', navne: t.farver, farver: VAEG, pkt: ['vaeg1', 'vaeg2', 'vaeg3'] }, { id: 'tag', navne: t.tag, lag: ['tag-pap', 'tag-tegl', 'tag-groent'], pkt: ['tag2', 'tag', 'tag3'] }, { id: 'vin', navne: t.vin, lag: ['vin-sprosser', 'vin-skodder', 'vin-store'], pkt: ['vin', 'vin2'] },
    { id: 'doer', navne: t.farver, farver: DOER, pkt: ['doer'] }, { id: 'ter', navne: t.ter, lag: ['ter-daek', 'ter-fliser', 'ter-pergola'], pkt: ['ter'] }, { id: 'hegn', navne: t.hegn, lag: ['hegn-stakit', 'hegn-haek', 'hegn-rafter'], pkt: ['hegn', 'hegn2', 'laage'] },
    { id: 'have', navne: t.have, flere: true, lag: ['have-plaene', 'have-blomster', 'have-aebletrae', 'have-flag', 'have-koeje', 'have-baal'], pkt: ['plaene', 'blomster', 'trae', 'flag', 'koeje', 'baal'] },
  ];
  const HAVE_TEGN = ['have-plaene', 'have-blomster', 'have-aebletrae', 'have-baal', 'have-koeje', 'have-flag'], ARK = ['tag-pap', 'tag-tegl', 'tag-groent', 'vin-sprosser', 'vin-skodder', 'vin-store', 'ter-daek', 'ter-fliser', 'ter-pergola', 'hegn-stakit', 'hegn-haek', 'hegn-rafter', 'have-plaene', 'have-blomster', 'have-aebletrae', 'have-flag', 'have-koeje', 'have-baal'];
  const FOERST = ['bund', 'vaeg-slidt', 'fast', 'vin-slidt', 'doer-slidt', 'doer-fast', 'tag-slidt', 'have-ukrudt', 'skilt-' + sp, 'hegn-slidt'], SENERE = ['vaeg', 'doer-blad', ...ARK];

  const S = lav({ start, trin, tegn, maal, forfra, melodi: MELODI });
  let V, roert, aaben = 0, omr = { x: 0, y: 0, w: 1, h: 1 }, U = { sc: 1, ox: 0, oy: 0 }, Um = U, snavset = true, gnister = [], roeg = [], sommerfugle = [], toning = 0, slutT = 0, roegT = 0, job = null, klat = null, maage = null, maageT = 0, maager = 0, tid = 0, sagt = {}, gU = U;
  // Arbejdet skal gøres: et valg sætter ringe på huset, og hver ring skal have SLAG tryk. Gæsterne kommer med færgen efter TID sekunder.
  const SLAG = 3, TID = 90, SIDDER = 6.5;
  const gammelt = document.createElement('canvas'), farvede = {};

  // ---------- panelet med valgene (rigtige knapper, så tastatur og skærmlæser virker af sig selv)
  const el = (navn, kl, ind) => { const e = document.createElement(navn); if (kl) e.className = kl; if (ind) e.innerHTML = ind; return e; };
  const dok = el('div', 'sh-dok'), faner = el('div', 'sh-faner'), hoved = el('div', 'sh-hoved'), titel = el('h2', 'sh-titel'), faerdigK = el('button', 'spil-knap sh-faerdig'), brikker = el('div', 'sh-valg');
  dok.hidden = true; faner.setAttribute('role', 'tablist'); brikker.setAttribute('role', 'group'); faerdigK.type = 'button'; faerdigK.textContent = t.faerdig; const ur = el('span', 'sh-ur', '<svg viewBox="0 0 28 16" aria-hidden="true"><path d="M1 9.500h26l-3 5H4zM6 9V5.500h13V9M9 5.500V2.500h6v3"/></svg><b></b>'); ur.setAttribute('role', 'timer'); ur.setAttribute('aria-label', t.ur); hoved.append(titel, ur, faerdigK); dok.append(faner, hoved, brikker);
  S.boks.insertBefore(dok, S.$('.spil-boble'));
  // mågen og klatten kan også klares fra tastaturet: knappen kommer kun frem, når der er noget at gøre, og ses, når den har fokus
  const ekstraK = el('button', 'sh-ekstra'); ekstraK.type = 'button'; ekstraK.hidden = true; ekstraK.onclick = () => { if (maage && maage.fase === 'sidder') jagVaek(); else if (klat) { slag(klat.q); if (klat) slag(klat.q); } }; dok.insertBefore(ekstraK, dok.firstChild);
  const fK = GRUPPER.map((g, i) => { const k = el('button', 'sh-fane', `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[i]}</svg>`); k.type = 'button'; k.setAttribute('role', 'tab'); k.setAttribute('aria-label', t.grupper[i]); k.onclick = () => aabn(i); faner.append(k); return k; });
  const kanTrykke = () => S.tilstand === 'spil' && !S.pause && slutT <= 0;
  function aabn(i, fokus) {
    aaben = i; const g = GRUPPER[i]; titel.textContent = t.grupper[i]; brikker.setAttribute('aria-label', t.grupper[i]); brikker.textContent = '';
    fK.forEach((k, j) => { k.setAttribute('aria-selected', j === i); k.tabIndex = j === i ? 0 : -1; });
    g.navne.forEach((navn, j) => {
      const k = el('button', 'sh-brik' + (g.farver ? ' sh-farve' : ''), '<span class="sh-bil"></span><span></span>'); k.type = 'button'; k.lastChild.textContent = navn; const b = k.firstChild;
      if (g.farver) b.style.setProperty('--f', g.farver[j] || '#f6f3ea'); else { const n = ARK.indexOf(g.lag[j]); b.style.backgroundPosition = `${n % 6 * 20}% ${Math.floor(n / 6) * 50}%`; }
      k.onclick = e => vaelg(i, j, e.detail === 0); brikker.append(k); // detail 0 = trykket med tastaturet
    });
    vis(); if (fokus) fK[i].focus({ preventScroll: true });
  }
  const valgt = (g, j) => g.flere ? V[g.id].has(g.lag[j]) : V[g.id] === j, lavet = g => (g.flere ? V[g.id].size > (job && job.g === g ? 1 : 0) : V[g.id] != null && !(job && job.g === g)) && !(klat && klat.g === g), antal = () => GRUPPER.filter(lavet).length;
  function vis() { GRUPPER.forEach((g, i) => fK[i].classList.toggle('lavet', lavet(g))); const g = GRUPPER[aaben];[...brikker.children].forEach((k, j) => k.setAttribute('aria-pressed', valgt(g, j))); S.$('.spil-point b').textContent = antal() + '/' + GRUPPER.length; const sidder = !!maage && maage.fase === 'sidder'; ekstraK.hidden = !(sidder || klat); ekstraK.textContent = sidder ? t.jag : t.toer; }
  function vaelg(i, j, tast) {
    if (!kanTrykke()) return; const g = GRUPPER[i];
    if (job && job.g === g && job.j === j) { if (tast) slag(job.pkt.find(q => q.n < SLAG)); return; } // samme valg igen fra tastaturet: et tryk på den næste ring
    if (job) fortryd();
    if (g.flere && V.have.has(g.lag[j])) { gem(); V.have.delete(g.lag[j]); toning = 1; roert = true; snavset = true; vis(); S.lyd('tik'); return; }
    gem(); const foer = g.flere ? null : V[g.id]; if (g.flere) V.have.add(g.lag[j]); else V[g.id] = j;
    job = { g, j, foer, pkt: (g.flere ? [g.pkt[j]] : g.pkt).map(n => ({ p: P[n], n: 0 })) }; toning = 1; roert = true; snavset = true; vis(); S.lyd('tik');
    if (!sagt.ring) { sagt.ring = 1; sig(t.ring, 3.4); }
  }
  // det gamle billede gemmes og tones ud oven på det nye, efterhånden som arbejdet bliver gjort
  function gem() { if (snavset) tegnBillede(); const k = gammelt.getContext('2d'); gammelt.width = S.bag.width; gammelt.height = S.bag.height; k.drawImage(S.bag, 0, 0); gU = { ...U }; }
  function fortryd() { if (!job) return; if (job.g.flere) V.have.delete(job.g.lag[job.j]); else V[job.g.id] = job.foer; job = null; toning = 0; snavset = true; vis(); }
  const sig = (tekst, tid) => S.boble(tekst, () => { const s = figSkala(); return [omr.x + 18 + 520 * s, omr.y + omr.h - 640 * s]; }, tid);
  function slag(q) {
    if (!q || !kanTrykke()) return;
    if (q === (klat && klat.q)) { q.n++; drys(q.p, 6, 60); S.tone(700, 0, .1, .04, 'triangle', 1200); if (q.n >= 2) { klat = null; S.lyd('find'); S.fig[S.hvem].jubel(false, .5); } vis(); return; }
    if (!job) return; const foer = antal(); q.n++; drys(q.p, q.n >= SLAG ? 14 : 6, q.n >= SLAG ? 150 : 70); lyd(job.g.id, q.n < SLAG);
    if (job.pkt.every(o => o.n >= SLAG)) { job = null; S.fig[S.hvem].jubel(false, .55); }
    vis(); if (antal() === GRUPPER.length && foer < GRUPPER.length) { setTimeout(() => S.lyd('stor'), 260); if (!sagt.alt) { sagt.alt = 1; sig(t.alt, 3.2); } }
  }
  if (/[?&]proeve\b/.test(location.search)) window.shProeve = { ringe: () => ringe().map(ringSted), maage: () => maage && [maage.fase, ...maageSted()], tid: v => v == null ? tid : (tid = v), maageOm: v => { maageT = v; }, antal: () => antal() }; // til prøvespilleren
  const iGang = n => !!job && job.g.flere && job.g.lag[job.j] === n; // det, der er valgt i haven, men ikke lavet endnu
  // En ring må ikke ligge under knapperne øverst, uden for billedet eller bag figuren nederst til venstre
  const inde = ([x, y], R) => { const fs = figSkala(); x = clamp(x, omr.x + R + 8, omr.x + omr.w - R - 8); y = clamp(y, omr.y + 74 + R, omr.y + omr.h - R - 8); if (x < omr.x + 18 + 690 * fs + R && y > omr.y + omr.h - 780 * fs - R) x = omr.x + 18 + 690 * fs + R; return [x, y]; };
  const ringSted = q => inde(paaSkaerm(q.p), ringR()), maageK = () => Math.max(.7, U.sc * 2.1), maageSted = () => { const k = maageK(), [x, y] = inde(paaSkaerm(maage.p), 50 * k); return [x, y + 26 * k]; };
  function jagVaek() { maage.fase = 'vaek'; maage.t = 0; S.lyd('find'); sig(t.vaek, 1.6); vis(); }
  const ringR = () => Math.max(25, 62 * U.sc), ringe = () => [...(job ? job.pkt.filter(q => q.n < SLAG) : []), ...(klat ? [klat.q] : [])];
  S.ler.addEventListener('pointerdown', e => {
    if (!kanTrykke()) return; const [x, y] = S.punkt(e);
    if (maage && maage.fase === 'sidder') { const [mx, my] = maageSted(); if (Math.hypot(x - mx, y - my + 22 * maageK()) < Math.max(46, 62 * maageK())) { jagVaek(); return; } }
    let bedst = null, d0 = ringR() * 1.35; for (const q of ringe()) { const [qx, qy] = ringSted(q), d = Math.hypot(x - qx, y - qy); if (d < d0) { d0 = d; bedst = q; } } if (bedst) slag(bedst);
  });
  // egne små lyde: pensel til maling, hammer til tag, terrasse og hegn, et kling til ruderne
  function lyd(id, kort) {
    if (id === 'farve' || id === 'doer') { S.tone(520, 0, .16, .04, 'triangle', 880); if (!kort) S.tone(700, .13, .18, .035, 'triangle', 1100); }
    else if (id === 'vin') { S.tone(1568, 0, .32, .04); S.tone(2093, .07, .4, .03); }
    else if (id === 'have') S.lyd('find');
    else for (let n = 0; n < (kort ? 1 : 3); n++) { S.tone(230, n * .13, .06, .1, 'triangle', 120); S.tone(900, n * .13, .03, .025); }
  }
  // piletaster: venstre og højre i rækken, op og ned mellem faner og valg
  dok.addEventListener('keydown', e => {
    const k = document.activeElement, iFaner = k.parentNode === faner, iValg = k.parentNode === brikker; if (!iFaner && !iValg && k !== faerdigK) return;
    const liste = [...(iFaner ? faner : brikker).children], n = liste.indexOf(k), kol = getComputedStyle(brikker).gridTemplateColumns.split(' ').length; let maal = null;
    if (e.key === 'ArrowRight') maal = iFaner ? fK[(n + 1) % fK.length] : iValg ? liste[(n + 1) % liste.length] : null;
    else if (e.key === 'ArrowLeft') maal = iFaner ? fK[(n + fK.length - 1) % fK.length] : iValg ? liste[(n + liste.length - 1) % liste.length] : null;
    else if (e.key === 'ArrowDown') maal = iFaner ? brikker.firstChild : iValg ? liste[n + kol] || faerdigK : null;
    else if (e.key === 'ArrowUp') maal = iValg ? liste[n - kol] || fK[aaben] : k === faerdigK ? brikker.lastChild : null;
    if (!maal) return; e.preventDefault(); if (iFaner && maal.parentNode === faner) aabn(fK.indexOf(maal), true); else maal.focus({ preventScroll: true });
  });
  function afslut() {
    if (!kanTrykke()) return; fortryd(); klat = null; maage = null; slutT = 2.1; dok.classList.add('sh-tom'); S.boble(null); S.lyd('slut');
    for (const f of [S.fig.a, S.fig.l]) f.jubel(true, 2.2);
    for (let n = 0; n < 9; n++) drys([r(FELT[0] + 200, FELT[2] - 200), r(FELT[1] + 150, FELT[3] - 250)], 9, 160, n * .12);
  }
  faerdigK.onclick = afslut;

  // ---------- billedet
  const klar = n => B[n] && B[n].complete && B[n].naturalWidth > 0;
  function farvet(n, f) { // hvidt lag ganget med en farve
    const noegle = n + f; if (farvede[noegle]) return farvede[noegle]; const b = B[n], k = document.createElement('canvas'), c = k.getContext('2d'); k.width = b.naturalWidth; k.height = b.naturalHeight;
    c.drawImage(b, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = f; c.fillRect(0, 0, k.width, k.height); c.globalCompositeOperation = 'destination-in'; c.drawImage(b, 0, 0); return farvede[noegle] = k;
  }
  function lagene() { // nedefra og op. [navn] eller [navn, farve]
    const l = [['bund']], g = id => GRUPPER.find(q => q.id === id);
    l.push(V.farve == null ? ['vaeg-slidt'] : ['vaeg', VAEG[V.farve]], ['fast'], [V.vin == null ? 'vin-slidt' : g('vin').lag[V.vin]], V.doer == null ? ['doer-slidt'] : ['doer-blad', DOER[V.doer]], ['doer-fast'], [V.tag == null ? 'tag-slidt' : g('tag').lag[V.tag]]);
    if (!V.have.has('have-plaene')) l.push(['have-ukrudt']); if (!roert) l.push(['skilt-' + sp]); if (V.ter != null) l.push([g('ter').lag[V.ter]]);
    for (const n of HAVE_TEGN) if (V.have.has(n)) l.push([n]);
    l.push([V.hegn == null ? 'hegn-slidt' : g('hegn').lag[V.hegn]]); return l;
  }
  function tegnBillede() {
    const k = S.bag, c = k.getContext('2d'); c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.imageSmoothingQuality = 'high'; c.fillStyle = '#0e5f8c'; c.fillRect(0, 0, S.W, S.H);
    for (const [n, f] of lagene()) { if (!klar(n)) continue; const [x, y, w, h] = LAG[n]; c.drawImage(f ? farvet(n, f) : B[n], U.ox + x * U.sc, U.oy + y * U.sc, w * U.sc, h * U.sc); }
    snavset = false;
  }
  // Under spillet skal hele feltet kunne ses i området ved siden af panelet. Ellers fylder billedet bare hele banen.
  function udsyn(A, helt) {
    const [x0, y0, x1, y1] = FELT; let sc = Math.min(A.w / (x1 - x0), A.h / (y1 - y0)); if (!helt) sc *= 1.08; sc = Math.max(sc, A.w / BW, A.h / BH);
    return { sc, ox: clamp(A.x + A.w / 2 - (x0 + x1) / 2 * sc, A.x + A.w - BW * sc, A.x), oy: clamp(A.y + A.h / 2 - (y0 + y1) / 2 * sc, A.y + A.h - BH * sc, A.y) };
  }
  function opstil(straks) {
    // Panelet står under billedet på højkant og til højre på en bred skærm. Slutskærmen lægger sig samme sted, så huset stadig kan ses.
    const spil = S.tilstand !== 'start', W = S.W, H = S.H, side = W / H > 1.25; S.boks.classList.toggle('sh-side', spil && side);
    if (spil) {
      const d = Math.round(side ? clamp(W * .27, 290, 370) : Math.max(Math.min(336, H * .56), H - Math.floor(W * BH / (FELT[2] - FELT[0])))); S.boks.style.setProperty('--dok', d + 'px'); omr = side ? { x: 0, y: 0, w: W - d, h: H } : { x: 0, y: 0, w: W, h: H - d };
      // på højkant skal to rækker valg kunne være der: billederne bliver smallere, hvis panelet er lavt
      const fane = Math.min(46, (W - 48) / 7); S.boks.style.setProperty('--bb', side ? 'none' : Math.round(((d - 26 - fane - 38 - 16 - 10) / 2 - 22) * 1.5) + 'px');
    } else omr = { x: 0, y: 0, w: W, h: H };
    Um = udsyn(omr, spil); if (straks || rolig) U = { ...Um }; snavset = true;
  }
  const paaSkaerm = ([x, y]) => [U.ox + x * U.sc, U.oy + y * U.sc];
  function drys(p, n, spredning, vent = 0) { if (rolig) n = Math.min(n, 5); for (let i = 0; i < n; i++) { const a = r(0, 6.283), v = r(40, 190); gnister.push({ x: p[0] + r(-1, 1) * spredning, y: p[1] + r(-.6, .6) * spredning, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: -vent - r(0, .25), liv: r(.5, .9), st: r(9, 20), f: valg(['#FBF8F1', '#f2c230', '#FBF8F1', '#f7dd7a']) }); } }

  function forfra() { V = { farve: null, tag: null, vin: null, doer: null, ter: null, hegn: null, have: new Set() }; roert = false; slutT = 0; toning = 0; gnister = []; roeg = []; job = klat = maage = null; maageT = 16; maager = 0; tid = TID; sagt = {}; gammelt.width = 0; dok.hidden = true; dok.classList.remove('sh-tom'); sommerfugle = [0, 1, 2].map(i => ({ a: r(0, 6), b: r(0, 6), v: r(.7, 1.2), f: ['#FBF8F1', '#f2c230', '#f08a3c'][i], om: i % 2 ? 'blomster2' : 'blomster' })); opstil(true); }
  function start() {
    forfra(); dok.hidden = false; opstil(); aabn(0); const f = S.fig[S.hvem]; f.ben = false; f.kig = [.5, -.4];
    sig(t.hej, 4);
  }
  function maal() { const k = S.bag; k.width = S.W * S.dpr; k.height = S.H * S.dpr; if (job) { job.pkt.forEach(q => { q.n = SLAG; }); job = null; } gammelt.width = 0; toning = 0; opstil(true); if (V) vis(); }
  const figSkala = () => clamp(omr.h * .3, 96, 250) / 885;

  function trin(dt) {
    const k = Math.min(1, dt * 5); if (Math.abs(U.sc - Um.sc) > 1e-4 || Math.abs(U.ox - Um.ox) > .3 || Math.abs(U.oy - Um.oy) > .3) { U = { sc: lerp(U.sc, Um.sc, k), ox: lerp(U.ox, Um.ox, k), oy: lerp(U.oy, Um.oy, k) }; snavset = true; }
    { const m = job ? 1 - job.pkt.reduce((a, q) => a + q.n, 0) / (job.pkt.length * SLAG) * .85 : 0; toning = toning > m ? Math.max(m, toning - dt / .32) : m; }
    if (S.tilstand === 'spil' && slutT <= 0) {
      const foer = tid; tid = Math.max(0, tid - dt); const sek = Math.ceil(tid); if (sek !== Math.ceil(foer) || foer === TID) { ur.lastChild.textContent = Math.floor(sek / 60) + ':' + String(sek % 60).padStart(2, '0'); ur.classList.toggle('sh-snart', sek <= 15); }
      if (foer > TID / 2 && tid <= TID / 2 && !S.taler()) sig(t.halv, 2.2); if (foer > 15 && tid <= 15) { if (antal() < GRUPPER.length) sig(t.snart, 2.6); S.tone(660, 0, .5, .05, 'triangle', 440); }
      if (tid <= 0) afslut();
      // mågen: lander på taget tre gange. Bliver den ikke jaget væk, klatter den på noget, der er lavet, og det skal tørres af.
      if (!maage) { maageT -= dt; if (maageT <= 0 && maager < 3 && tid > 14) { maager++; maageT = r(18, 24); maage = { fase: 'ind', t: 0, p: [P.tag[0] + r(-260, 300), P.tag[1] - r(40, 90)] }; } }
      else { maage.t += dt;
        if (maage.fase === 'ind' && maage.t >= 1.5) { maage.fase = 'sidder'; maage.t = 0; S.tone(1250, 0, .16, .05, 'sawtooth', 900); S.tone(1250, .22, .16, .05, 'sawtooth', 900); S.tone(1100, .44, .3, .05, 'sawtooth', 760); S.fig[S.hvem].gys(.5); vis(); if (!sagt.maage) { sagt.maage = 1; sig(t.maage, 3); } }
        else if (maage.fase === 'sidder' && maage.t >= SIDDER) { maage.fase = 'vaek'; maage.t = 0; vis(); const kan = GRUPPER.filter(g => !g.flere && lavet(g)); if (kan.length && !klat) { const g = kan.find(g => g.id === 'tag') || valg(kan); klat = { g, q: { p: [P[g.pkt[0]][0] + r(-30, 30), P[g.pkt[0]][1] + r(-20, 20)], n: 0 } }; S.tone(300, 0, .12, .09, 'sine', 140); sig(t.klat, 2.6); S.fig[S.hvem].gys && S.fig[S.hvem].gys(.5); vis(); } }
        else if (maage.fase === 'vaek' && maage.t >= 1.3) maage = null; }
    }
    for (const g of gnister) { g.t += dt; if (g.t > 0) { g.x += g.vx * dt; g.y += g.vy * dt; g.vy += 320 * dt; } } gnister = gnister.filter(g => g.t < g.liv);
    if (V.have.has('have-baal') && !iGang('have-baal') && !rolig) { roegT -= dt; if (roegT <= 0) { roegT = r(.35, .6); roeg.push({ x: P.baal[0] + r(-8, 8), y: P.baal[1] - 30, t: 0, d: r(-14, 22), st: r(16, 24) }); } }
    for (const q of roeg) { q.t += dt; q.y -= 46 * dt; q.x += q.d * dt; } roeg = roeg.filter(q => q.t < 3.2);
    for (const s of sommerfugle) { s.a += dt * s.v * .9; s.b += dt * s.v * 1.7; }
    if (slutT > 0 && S.tilstand === 'spil') { slutT -= dt; if (slutT <= 0) { const n = antal(), ae = n >= GRUPPER.length ? 3 : n >= 4 ? 2 : 1; S.slut(t.slut[ae - 1][0], t.slut[ae - 1][1], t.fakta, { aebler: ae, kilde: KILDE }); slutT = 0; } }
  }

  function tegn(c) {
    if (snavset) tegnBillede();
    if (toning > 0 && gammelt.width) { const f = U.sc / gU.sc; c.globalAlpha = glid(toning); c.drawImage(gammelt, U.ox - gU.ox * f, U.oy - gU.oy * f, S.W * f, S.H * f); c.globalAlpha = 1; } // det gamle billede følger med, hvis udsnittet flytter sig
    const spil = S.tilstand === 'spil', sc = U.sc;
    if (S.tilstand !== 'start') {
      if (V.have.has('have-baal') && !iGang('have-baal')) { // et lille bål og røgen fra det
        const [x, y] = paaSkaerm(P.baal), fl = rolig ? 1 : 1 + Math.sin(S.ur * 13) * .1 + Math.sin(S.ur * 7.3) * .08;
        for (const [f, k, dx] of [['#f08a3c', 1, 0], ['#f7c948', .58, Math.sin(S.ur * 9) * 2.5]]) { c.fillStyle = f; c.beginPath(); c.moveTo(x - 9 * sc * k, y - 4 * sc); c.bezierCurveTo(x - 26 * sc * k, y - 30 * sc * k, x - 6 * sc * k, y - 44 * sc * k, x + dx * sc, y - 76 * sc * k * fl); c.bezierCurveTo(x + 6 * sc * k, y - 44 * sc * k, x + 26 * sc * k, y - 30 * sc * k, x + 9 * sc * k, y - 4 * sc); c.closePath(); c.fill(); }
        for (const q of roeg) { const [qx, qy] = paaSkaerm([q.x, q.y - 70]); const rr = (q.st + q.t * 16) * sc, gr = c.createRadialGradient(qx, qy, 0, qx, qy, rr); gr.addColorStop(0, 'rgba(238,236,230,.5)'); gr.addColorStop(1, 'rgba(238,236,230,0)'); c.globalAlpha = Math.sin(Math.min(1, q.t / 3.2) * Math.PI); c.fillStyle = gr; c.beginPath(); c.arc(qx, qy, rr, 0, 6.283); c.fill(); } c.globalAlpha = 1;
      }
      if (V.have.has('have-blomster') && !iGang('have-blomster') && !rolig) for (const s of sommerfugle) { // sommerfugle over bedene
        const [x, y] = paaSkaerm([P[s.om][0] + Math.cos(s.a) * 150 + Math.cos(s.b) * 40, P[s.om][1] - 50 + Math.sin(s.a * 1.3) * 34 + Math.sin(s.b) * 16]), v = Math.abs(Math.sin(S.ur * 13 + s.a)) * .8 + .2, st = Math.max(3.2, 15 * sc);
        c.fillStyle = s.f; c.beginPath(); c.moveTo(x, y); c.lineTo(x - st * v, y - st * .9); c.lineTo(x - st * v * .8, y + st * .5); c.closePath(); c.moveTo(x, y); c.lineTo(x + st * v, y - st * .9); c.lineTo(x + st * v * .8, y + st * .5); c.closePath(); c.fill();
      }
    }
    for (const g of gnister) { if (g.t < 0) continue; const [x, y] = paaSkaerm([g.x, g.y]), k = 1 - g.t / g.liv, st = Math.max(2.5, g.st * sc * 1.6) * Math.sin(k * Math.PI) ** .6; c.fillStyle = g.f; c.globalAlpha = Math.min(1, k * 2.4); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .7854 + g.t * 3, l = i % 2 ? st * .34 : st; c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } c.closePath(); c.fill(); } c.globalAlpha = 1;
    if (spil && slutT <= 0) {
      if (klat) { const [x, y] = ringSted(klat.q), k = Math.max(.6, sc * 1.8) * (klat.q.n ? .7 : 1); c.fillStyle = '#fbfaf4'; c.beginPath(); for (const [dx, dy, rr] of [[0, 0, 17], [13, 7, 10], [-12, 9, 9], [5, 20, 8], [-3, 30, 5]]) { c.moveTo(x + (dx + rr) * k, y + dy * k); c.arc(x + dx * k, y + dy * k, rr * k, 0, 6.283); } c.fill(); }
      const R = ringR(), puls = rolig ? 1 : 1 + Math.sin(S.ur * 5) * .07;
      for (const q of ringe()) { const [x, y] = ringSted(q), maks = q === (klat && klat.q) ? 2 : SLAG; c.lineCap = 'round';
        c.strokeStyle = 'rgba(20,30,34,.4)'; c.lineWidth = 7.5; c.beginPath(); c.arc(x, y, R * puls, 0, 6.283); c.stroke(); c.strokeStyle = '#FBF8F1'; c.lineWidth = 4.5; c.beginPath(); c.arc(x, y, R * puls, 0, 6.283); c.stroke();
        if (q.n) { c.strokeStyle = '#F2C230'; c.lineWidth = 6.5; c.beginPath(); c.arc(x, y, R * puls, -1.571, -1.571 + 6.283 * q.n / maks); c.stroke(); }
        c.fillStyle = 'rgba(251,248,241,.9)'; c.beginPath(); c.arc(x, y, Math.max(3, R * .11), 0, 6.283); c.fill(); }
      if (maage) { // mågen: hvid krop, grå vinger med sorte spidser, gult næb
        const u = maage.fase === 'ind' ? glid(Math.min(1, maage.t / 1.5)) : maage.fase === 'vaek' ? 1 + glid(Math.min(1, maage.t / 1.3)) : 1, flyver = maage.fase !== 'sidder';
        const k = maageK(), [sx, sy] = maageSted(), slagV = flyver ? Math.sin(S.ur * 16) : 0, vip = flyver ? 0 : Math.sin(S.ur * 3) * 1.5 * k; // flyver ind fra højre og ud til venstre
        const x = u <= 1 ? lerp(omr.x + omr.w + 70 * k, sx, u) : lerp(sx, omr.x - 70 * k, u - 1), y = u <= 1 ? lerp(sy - 150 * k, sy, u) - Math.sin(u * Math.PI) * 50 * k : sy - (u - 1) * 190 * k - Math.sin((u - 1) * Math.PI) * 30 * k;
        c.save(); c.translate(x, y + vip); c.scale(u > 1 ? k : -k, k);
        c.fillStyle = '#fbfaf4'; c.beginPath(); c.ellipse(0, -16, 27, 15, -.12, 0, 6.283); c.fill(); c.beginPath(); c.arc(22, -31, 11, 0, 6.283); c.fill();
        c.fillStyle = '#9aa4ab'; c.beginPath(); if (flyver) { c.moveTo(-14, -20); c.quadraticCurveTo(-4, -50 - slagV * 26, 6 - slagV * 6, -68 - slagV * 30); c.quadraticCurveTo(14, -40, 12, -20); } else { c.moveTo(-28, -18); c.quadraticCurveTo(-8, -34, 14, -22); c.quadraticCurveTo(-2, -8, -34, -8); } c.closePath(); c.fill();
        c.fillStyle = '#2a2d30'; c.beginPath(); if (flyver) { c.moveTo(6 - slagV * 6, -68 - slagV * 30); c.lineTo(1, -52 - slagV * 22); c.lineTo(11, -54 - slagV * 20); } else { c.moveTo(-38, -7); c.lineTo(-24, -15); c.lineTo(-22, -8); } c.closePath(); c.fill();
        c.fillStyle = '#eeb021'; c.beginPath(); c.moveTo(31, -33); c.lineTo(46, -28); c.lineTo(31, -25); c.closePath(); c.fill(); c.fillStyle = '#1d2023'; c.beginPath(); c.arc(25, -34, 2, 0, 6.283); c.fill();
        if (!flyver) { c.strokeStyle = '#e39a2b'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-4, -3); c.lineTo(-4, 4); c.moveTo(6, -3); c.lineTo(6, 4); c.stroke(); }
        c.restore();
        if (maage.fase === 'sidder') { const v = 1 - maage.t / SIDDER; c.strokeStyle = 'rgba(251,248,241,.95)'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - 22 * k, Math.max(40, 58 * k), -1.571, -1.571 + 6.283 * v); c.stroke(); } }
    }
    // figurerne: den valgte står nederst til venstre og følger med. Til sidst kommer makkeren også
    if (S.tilstand === 'start') return; const s = figSkala(), bund = omr.y + omr.h, makker = S.hvem === 'a' ? 'l' : 'a';
    c.save(); c.beginPath(); c.rect(omr.x, omr.y, omr.w, omr.h); c.clip();
    S.fig[S.hvem].tegn(c, omr.x + 18 + 393 * s, bund + 60 * s, s); if (!spil || slutT > 0) { S.fig[makker].kig = [-.5, -.3]; S.fig[makker].tegn(c, omr.x + omr.w - 18 - 393 * s, bund + 60 * s, s); }
    c.restore();
  }

  // Først det slidte hus. Resten hentes bagefter, mens man læser startskærmen
  S.koer(FOERST.map(n => 'sommerhus/' + n)).then(() => { hent(SENERE.map(n => 'sommerhus/' + n), S.boks.dataset.v || 1).catch(() => {}); for (const n of SENERE) B[n].addEventListener('load', () => { if (lagene().some(q => q[0] === n)) snavset = true; }); });
})();
