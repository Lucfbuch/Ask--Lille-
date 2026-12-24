// Renovér et sommerhus (sommerhus.html, en/ og de/): en mission i universet. Rammen kommer fra spil-faelles.js og mission.js.
// Huset er tegnet i lag (Blender, kilde i projektmappen spilunivers/kilde/sommerhus/): hvert valg er sit eget billede,
// taget med samme kamera, og de lægges oven på hinanden her. Væggene og døren er hvide og farves her. Intet gemmes.
//
// Sådan spilles det (bygget om natten til 24. dec 2026): gæsterne kommer med næste færge, og man har ét minut.
// Fem arbejder, hver med sin egen bevægelse: væggene males i strøg, taget sømmes fast (hammeren svinger hen over
// sømmene), vinduerne trækkes på plads, terrasse og hegn bankes i med mukkerten (hold nede, slip i det grønne),
// og græsset slås med plæneklipperen. Sjusk kan ses på huset og koster et æble. Alle tal, der bestemmer
// sværhedsgraden, står samlet lige under teksterne.
(() => {
  const { lav, hent, B, clamp, lerp, glid, r, valg, rolig, sprog, RIG } = SpilFaelles;
  // Lagenes plads i det fulde billede (x, y, bredde, højde), feltet der altid skal kunne ses, og hvor tingene står. Skrives af pak.py.
  const DATA = {"lag":{"bund":[0,0,2400,1600],"doer-blad":[1308,634,107,227],"doer-fast":[1283,623,181,299],"doer-slidt":[1305,635,112,226],"fast":[648,476,1053,480],"have-aebletrae":[389,736,616,672],"have-baal":[812,1101,425,192],"have-blomster":[586,708,1298,462],"have-flag":[1705,253,278,877],"have-koeje":[1488,906,352,285],"have-plaene":[408,755,205,113],"have-ukrudt":[0,492,2400,1048],"hegn-haek":[0,1034,2400,566],"hegn-rafter":[0,1010,2400,590],"hegn-slidt":[29,1043,2371,519],"hegn-stakit":[0,1011,2400,545],"skilt-da":[1459,1029,194,224],"skilt-de":[1459,1029,194,224],"skilt-en":[1459,1029,194,224],"tag-groent":[600,327,1165,407],"tag-pap":[600,276,1165,458],"tag-slidt":[600,330,1165,404],"tag-tegl":[600,271,1165,463],"ter-daek":[882,772,959,346],"ter-fliser":[901,714,928,418],"ter-pergola":[878,635,963,522],"vaeg":[660,350,1036,576],"vaeg-slidt":[660,350,1036,576],"vin-skodder":[684,553,1009,292],"vin-slidt":[695,571,968,253],"vin-sprosser":[695,571,960,253],"vin-store":[690,566,981,325]},"felt":[389,253,1983,1382],"p":{"tag":[1213,508],"vaeg":[1166,747],"vin":[1053,738],"vin2":[1571,670],"doer":[1362,748],"ter":[1361,934],"hegn":[1828,1178],"hegn2":[792,1357],"laage":[1330,1322],"flag":[1828,410],"flagfod":[1897,1110],"trae":[681,938],"koeje":[1668,1038],"baal":[1047,1188],"blomster":[1210,1065],"blomster2":[1738,982],"plaene":[468,798],"skilt":[1539,1090],"skorsten":[1343,280],"graes":[1934,936],"graes2":[405,1262]}};
  const BW = 2400, BH = 1600, LAG = DATA.lag, FELT = DATA.felt, P = DATA.p;
  const MELODI = { bpm: 96, mel: 'e5 . g5 . c6 . g5 . a5 . g5 . e5 . . . f5 . a5 . g5 . e5 . d5 . . . - . . . e5 . g5 . c6 . g5 . a5 . c6 . g5 . . . f5 . e5 . d5 . h4 . c5 . . . . . - .', bas: 'c3 . . g3 c3 . g3 . f3 . . c3 c3 . g3 . f3 . . c3 c3 . g3 . g2 . . d3 g2 . d3 . c3 . . g3 c3 . g3 . f3 . . c3 c3 . g3 . f3 . c3 . g2 . g2 . c3 . g2 . c3 . . .' };
  const T = {
    da: { job: ['Maling', 'Tag', 'Vinduer', 'Terrasse og hegn', 'Have'], farver: ['Sort', 'Rød', 'Blå', 'Gul', 'Grøn', 'Hvid'], tag: ['Tagpap', 'Tegl', 'Grønt tag'], vin: ['Sprosser', 'Skodder', 'Store ruder'], ter: ['Trædæk', 'Fliser', 'Pergola'], hegn: ['Stakit', 'Hæk', 'Raftehegn'], have: ['Blomster', 'Æbletræ', 'Flagstang', 'Hængekøje', 'Bålsted'],
      faerdig: 'Færdig', hej: 'Gæsterne kommer med næste færge!', jag: 'Jag mågen væk', toer: 'Tør klatten af', rute: 'Færgen med gæsterne', valg: 'Valg',
      slut: [['Gæsterne er her', 'De får et halvfærdigt hus at se. Prøv igen, og se, hvor meget du kan nå.'], ['Det blev rigtig godt', 'Huset er ikke til at kende igen. Et par ting nåede du ikke, før gæsterne stod i lågen.'], ['Sikke et sommerhus!', 'Du nåede hele vejen rundt, og det blev pænt lavet, før gæsterne stod i lågen.']],
      sjusk: 'Du nåede det hele, men der blev sjusket lidt, og det kan ses. Rolige strøg og rene slag giver det sidste æble.',
      fakta: 'Sommerhusene ligger på gammel havbund. Vigen blev tørlagt, og i 1966 kom de 261 grunde.' },
    en: { job: ['Paint', 'Roof', 'Windows', 'Terrace and fence', 'Garden'], farver: ['Black', 'Red', 'Blue', 'Yellow', 'Green', 'White'], tag: ['Roofing felt', 'Tiles', 'Green roof'], vin: ['Small panes', 'Shutters', 'Big panes'], ter: ['Deck', 'Paving', 'Pergola'], hegn: ['Picket fence', 'Hedge', 'Pole fence'], have: ['Flowers', 'Apple tree', 'Flagpole', 'Hammock', 'Fire pit'],
      faerdig: 'Done', hej: 'The guests are coming on the next ferry!', jag: 'Shoo the seagull away', toer: 'Wipe the mess off', rute: 'The ferry with the guests', valg: 'Choices',
      slut: [['The guests are here', 'They get to see a half-finished house. Try again and see how much you can get done.'], ['That turned out well', 'You would hardly know the house again. A few things were left when the guests reached the gate.'], ['What a summer house!', 'You got all the way round, and it was neatly done before the guests reached the gate.']],
      sjusk: 'You got it all done, but some of it was rushed, and it shows. Calm strokes and clean hits earn the last apple.',
      fakta: 'The summer houses stand on old seabed. The bay was drained, and in 1966 the 261 plots came.' },
    de: { job: ['Farbe', 'Dach', 'Fenster', 'Terrasse und Zaun', 'Garten'], farver: ['Schwarz', 'Rot', 'Blau', 'Gelb', 'Grün', 'Weiß'], tag: ['Dachpappe', 'Ziegel', 'Gründach'], vin: ['Sprossen', 'Fensterläden', 'Große Scheiben'], ter: ['Holzdeck', 'Platten', 'Pergola'], hegn: ['Lattenzaun', 'Hecke', 'Stangenzaun'], have: ['Blumen', 'Apfelbaum', 'Fahnenmast', 'Hängematte', 'Feuerstelle'],
      faerdig: 'Fertig', hej: 'Die Gäste kommen mit der nächsten Fähre!', jag: 'Möwe verjagen', toer: 'Klecks wegwischen', rute: 'Die Fähre mit den Gästen', valg: 'Auswahl',
      slut: [['Die Gäste sind da', 'Sie sehen ein halbfertiges Haus. Versuch es noch einmal und schau, wie viel du schaffst.'], ['Das ist richtig gut geworden', 'Das Haus ist kaum wiederzuerkennen. Ein paar Dinge waren noch offen, als die Gäste am Tor standen.'], ['Was für ein Sommerhaus!', 'Du hast alles geschafft, und es ist ordentlich geworden, bevor die Gäste am Tor standen.']],
      sjusk: 'Du hast alles geschafft, aber manches ist gepfuscht, und das sieht man. Ruhige Striche und saubere Schläge bringen den letzten Apfel.',
      fakta: 'Die Sommerhäuser stehen auf altem Meeresboden. Die Bucht wurde trockengelegt, 1966 kamen die 261 Grundstücke.' },
  }, t = T[sprog] || T.da, sp = T[sprog] ? sprog : 'da';
  const KILDE = ['Det tabte land', 'https://www.dettabteland.dk/lollandfalstermoen/kirkevig.pdf'];

  // ---------- tallene, der bestemmer sværhedsgraden. Fundet med prøvespillere (projektmappen spilunivers/kilde/sommerhus/proeve/),
  // 30 spil hver: den dygtige får 3 æbler og er færdig efter ca. 39 s, den øvede får 3 i ca. 4 af 5 spil,
  // barnet når næsten det hele, men sjusker, og får 2. Den, der trykker tilfældigt eller slet ikke, får 1.
  const TID = 60, LAEG = 15;               // sekunder i alt, og hvor længe før tid færgen lægger til. Derfra går gæsten op ad vejen
  const PENSEL = 66, ROLIG = 1000, VILD = 2600; // penslens bredde i billedets mål, og hvor hurtigt (mål pr. sekund) malingen dækker helt, og hvor den er tyndest
  const MALET = .6, PAENT = .9, HELT = .97;  // så meget af væggen skal være dækket, før den tæller, er pæn, og er helt færdig
  const SVING = .56, REN = .055, SKAEV = .13; // hammeren: fart hen over taget (hele taget = 1), og hvor tæt på sømmet et rent og et skævt slag ligger
  const KLIK = 42, HAENG = 135;              // vinduet: så tæt på hullet sidder det lige, og så tæt bliver det hængende (skævt). Billedets mål
  const LOFT = 1.0, SVAG = .4, GROEN = .7, OVER = 1.32; // mukkerten: sekunder til toppen, for svagt under SVAG, rent slag fra GROEN til 1, falder selv ved OVER
  const KLIP = 175, FART = 840;              // plæneklipperen: bredde og fart i billedets mål
  const SLAAET = .6, PLAENE = .88, GRAES = .96; // så meget ukrudt skal være væk, før plænen tæller, er pæn, og er helt færdig
  const MAAGE = [21, 46], SIDDER = 4.2;      // mågen lander efter så mange sekunder og bliver siddende så længe, før den klatter

  // Væggenes og dørens farver (null = den hvide, som billedet er født med). Rækkefølgen passer til navnene i T.farver.
  const VAEG = ['#3a3430', '#b5472f', '#6f93ad', '#edc85a', '#7d9a6c', null], DOER = ['#34302c', '#c2452f', '#3f6f96', '#e9b93a', '#3f6a2c', null];
  const IKON = ['<path d="M4 4.5h12v5H4zM16 7h3.5v4.5h-8V14"/><path d="M10 14h3v6.5h-3z"/>', '<path d="M2.5 12.5 12 4.5l9.5 8M5.5 10.5V20h13v-9.500M15.5 7.200V4.500h2.500v4.8"/>', '<path d="M5 4h14v16H5zM12 4v16M5 12h14"/>', '<path d="M7 3h10v18H7zM4 21h16"/><circle cx="14.3" cy="12.5" r=".6"/>',
    '<path d="M3 11.500a9 9 0 0 1 18 0zM12 2.500v18.500M8.5 21h7"/>', '<path d="M4 21V8.500l2-3 2 3V21zM10 21V8.500l2-3 2 3V21zM16 21V8.500l2-3 2 3V21zM2.5 12h19M2.5 17h19"/>', '<circle cx="12" cy="7.5" r="1.8"/><path d="M12 5.700c-.300-3.4 3.8-3.2 2.3.300 3.2-1.3 3.7 2.7.300 3 2 2.8-1.7 4.3-2.6 1.1-.900 3.2-4.6 1.7-2.6-1.1-3.4-.300-2.9-4.3.300-3-1.5-3.5 2.6-3.7 2.3-.300zM12 11.500V21M12 17.500c-.500-2.3-2.3-3.5-5-3.5.200 2.3 2 3.8 5 3.500z"/>'];
  const TAGLAG = ['tag-pap', 'tag-tegl', 'tag-groent'], VINLAG = ['vin-sprosser', 'vin-skodder', 'vin-store'], TERLAG = ['ter-daek', 'ter-fliser', 'ter-pergola'], HEGNLAG = ['hegn-stakit', 'hegn-haek', 'hegn-rafter'], HAVELAG = ['have-blomster', 'have-aebletrae', 'have-flag', 'have-koeje', 'have-baal'];
  const HAVE_TEGN = ['have-blomster', 'have-aebletrae', 'have-baal', 'have-koeje', 'have-flag'], HAVEP = ['blomster', 'trae', 'flag', 'koeje', 'baal'];
  // De fem arbejder. ikon: nummer i IKON. ark: første felt i valg.webp (6 pr. række)
  const JOB = [{ id: 'farve', ikon: 0, navne: t.farver, farver: VAEG }, { id: 'tag', ikon: 1, navne: t.tag, ark: 0 }, { id: 'vin', ikon: 2, navne: t.vin, ark: 3 }, { id: 'ude', ikon: 5, navne: [...t.ter, ...t.hegn], ark: 6 }, { id: 'have', ikon: 6, navne: t.have, ark: 13, flere: true }];
  const FOERST = ['bund', 'vaeg-slidt', 'fast', 'vin-slidt', 'doer-slidt', 'doer-fast', 'tag-slidt', 'have-ukrudt', 'skilt-' + sp, 'hegn-slidt'], SENERE = ['vaeg', 'doer-blad', 'have-plaene', ...TAGLAG, ...VINLAG, ...TERLAG, ...HEGNLAG, ...HAVELAG];

  // ---------- husets mål (aflæst i billederne, i det fulde billedes mål)
  // Taget er et skævt firkantet felt: TAGL er hjørnet øverst til venstre, TAGT går langs rygningen, TAGN ned ad taget. Det lægges i fire plader.
  const TAGL = [625, 445], TAGT = [1007, -125], TAGN = [145, 277], TAGU = [0, .26, .52, .8, 1], SOEMU = [.13, .39, .66, .9];
  const tagPkt = (u, v) => [TAGL[0] + TAGT[0] * u + TAGN[0] * v, TAGL[1] + TAGT[1] * u + TAGN[1] * v];
  const tagFelt = k => { const a = k ? TAGU[k] : -.3, b = k < 3 ? TAGU[k + 1] : 1.3; return [tagPkt(a, -.9), tagPkt(b, -.9), tagPkt(b, 1.3), tagPkt(a, 1.3)]; };
  const kasse = (a, b, y0 = 200, y1 = 1640) => [[a, y0], [b, y0], [b, y1], [a, y1]];
  // De tre vinduer (gavlen, forsiden til venstre og til højre): hvor de sidder i billedet, deres midte, og hvor de nye står og venter
  const VINX = [[640, 840], [890, 1210], [1420, 1710]], VINM = [[723, 662], [1053, 745], [1571, 682]], VENT = [[905, 1040], [1180, 1050], [1500, 1010]];
  const DOERR = [1296, 628, 1424, 866];
  // Terrassen og hegnet bygges i to halvdele hver. UDEP er pælene, der skal bankes i (terrassen først)
  const TERX = 1362, HEGNX = 1330, UDEP = { ter: [[1010, 1085], [1690, 1006]], hegn: [[792, 1357], [1660, 1207]] }, UDEM = { ter: [[1130, 950], [1600, 900]], hegn: [[700, 1380], [1850, 1170]] };
  // Udsnittet, der vises til hvert arbejde, og til sidst, når gæsterne kommer
  const SYN = { farve: [620, 420, 1730, 960], tag: [540, 240, 1800, 750], vin: [630, 520, 1860, 1140], ude: [420, 640, 2010, 1470], have: FELT, slut: [470, 235, 2020, 1565] };
  // Plænen: klipperen kan ikke køre ind i huset og terrassen (HUS), op på diget eller ud på vejen
  const HUS = [[590, 440], [1640, 285], [1790, 600], [1720, 800], [1865, 995], [1005, 1130], [865, 950], [795, 950], [640, 815]];
  const iPoly = (p, x, y) => { let inde = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inde = !inde; } return inde; };
  let graesSyn = [0, 0, BW, BH]; // den del af billedet, der kan ses på skærmen, når plænen slås (sættes i opstil): kun dér tæller ukrudtet
  const paaGraes = (x, y, m = 0) => x > Math.max(FELT[0] + 30, graesSyn[0]) - m && x < Math.min(FELT[2] - 30, graesSyn[2]) + m && y > Math.max(615 - .0917 * x, graesSyn[1]) - m && y < Math.min(FELT[3] - 16, 1420 - .1875 * x, graesSyn[3]) + m && !iPoly(HUS, x, y);
  const VEJ = [[2500, 1345], [1420, 1500], [1345, 1420], [1332, 1300], [1352, 1205]]; // gæstens vej: ad vejen, ind ad lågen og op ad stien
  const KLATP = { farve: [1190, 800], tag: [1215, 520], vin: [1053, 745], ude: [1420, 935], have: [760, 1150] };

  const S = lav({ start, trin, tegn, maal, forfra, melodi: MELODI });
  // V er huset, som det ser ud nu. J er det, man er i gang med i hvert arbejde. U er udsnittet (Um er det, der glides hen mod).
  let V, J, U = { sc: 1, ox: 0, oy: 0 }, Um = U, omr = { x: 0, y: 0, w: 1, h: 1 }, snavset = true, glider = false, heleT = 0, aktiv = 0, tid = TID, ur = 0, slutT = 0, roert = false, liveL = [];
  let gnister = [], roeg = [], roegT = 0, sommerfugle = [], maage = null, maager = 0, klat = null, mus = null, nede = false, finger = false, tast = false, skiftT = 0, altT = 0, lydT = 0, hornet = false, gaest = null, slagFig = 0, duk = 0;
  const taster = {}, laert = {}, farvede = {}, moenstre = {};
  const laerred = (w, h, laes) => { const k = document.createElement('canvas'); k.width = w; k.height = h; if (laes) k.getContext('2d', { willReadFrequently: true }); return k; };
  const MAL = laerred(LAG.vaeg[2], LAG.vaeg[3]), UK = laerred(8, 8), STR = laerred(600, 262), lagK = [S.bag, laerred(8, 8), laerred(8, 8)], hele = laerred(BW / 2, BH / 2);
  const MW = Math.ceil(LAG.vaeg[2] / 8), MH = Math.ceil(LAG.vaeg[3] / 8), GW = 300, GH = 131, maalK = laerred(Math.max(MW, GW), Math.max(MH, GH), true);

  // ---------- panelet: færgen øverst (uret), de fem arbejder og valgene. Rigtige knapper, så tastatur og skærmlæser virker af sig selv
  const el = (navn, kl, ind) => { const e = document.createElement(navn); if (kl) e.className = kl; if (ind) e.innerHTML = ind; return e; };
  const dok = el('div', 'sh-dok'), faner = el('div', 'sh-faner'), brikker = el('div', 'sh-valg'), faerdigK = el('button', 'spil-knap sh-faerdig'), ekstraK = el('button', 'sh-ekstra');
  const rute = el('div', 'sh-rute', '<i class="sh-kaj"></i><svg class="sh-faerge" viewBox="0 0 52 26" aria-hidden="true"><path fill="#fbf8f1" d="M9 12V6.500h22V12z"/><path fill="#e8862e" d="M12 6.500V3h9v3.500z"/><path fill="#fbf8f1" d="M13 6.500V4.500h7v2z"/><path fill="#2f5d8a" d="M1.500 12h49l-4.500 9.500H6.500z"/><path fill="#fbf8f1" d="M3 14.300h46.400l-.900 2H3.900z"/><path fill="#21352b" d="M12.500 8h3v2h-3zm5 0h3v2h-3zm5 0h3v2h-3z"/><path stroke="#21352b" stroke-width="1.2" d="M34 12V4.500"/></svg><img class="sh-gaest" alt=""><svg class="sh-maal" viewBox="0 0 24 24" aria-hidden="true"><path fill="#b5472f" d="M2 12 12 3.500 22 12v1.500H2z"/><path fill="#fbf8f1" d="M4.500 12.500h15V21h-15z"/><path fill="#3f6f96" d="M10 15h4v6h-4z"/></svg>');
  dok.hidden = true; faner.setAttribute('role', 'tablist'); brikker.setAttribute('role', 'group'); rute.setAttribute('role', 'img'); rute.setAttribute('aria-label', t.rute);
  faerdigK.type = ekstraK.type = 'button'; faerdigK.textContent = t.faerdig; faerdigK.hidden = ekstraK.hidden = true; dok.append(ekstraK, rute, faner, brikker, faerdigK);
  S.boks.insertBefore(dok, S.$('.spil-boble'));
  const fK = JOB.map((g, i) => { const k = el('button', 'sh-fane', `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[g.ikon]}</svg>`); k.type = 'button'; k.setAttribute('role', 'tab'); k.setAttribute('aria-label', t.job[i]); k.onclick = e => aabn(i, e.detail === 0 ? 2 : 0); faner.append(k); return k; });
  const kanTrykke = () => S.tilstand === 'spil' && !S.pause && slutT <= 0;
  const id = () => JOB[aktiv].id;
  // Hvad er valgt i den fane, der står åben (til knappernes hak)
  const erValgt = (g, j) => g.id === 'farve' ? J.farve.valgt === j : g.id === 'tag' ? J.tag.valgt === j : g.id === 'vin' ? J.vin.valgt === j : g.id === 'ude' ? (j < 3 ? J.ude.ter === j : J.ude.hegn === j - 3) : V.have.has(HAVELAG[j]);
  const iGang = g => g === 'farve' ? J.farve.valgt != null : g === 'tag' ? J.tag.valgt != null : g === 'vin' ? J.vin.valgt != null : g === 'ude' ? J.ude.ter != null || J.ude.hegn != null : true;
  function aabn(i, fokus) {
    if (!kanTrykke() && S.tilstand === 'spil') return; if (aktiv !== i) slip();
    aktiv = i; const g = JOB[i]; brikker.setAttribute('aria-label', t.job[i] + ': ' + t.valg); brikker.textContent = ''; brikker.dataset.job = g.id; skiftT = 0;
    fK.forEach((k, j) => { k.setAttribute('aria-selected', j === i); k.tabIndex = j === i ? 0 : -1; });
    g.navne.forEach((navn, j) => {
      const k = el('button', 'sh-brik' + (g.farver ? ' sh-farve' : ''), '<span class="sh-bil"></span><span></span>'); k.type = 'button'; k.lastChild.textContent = navn; const b = k.firstChild;
      if (g.farver) b.style.setProperty('--f', g.farver[j] || '#f6f3ea'); else { const n = g.ark + j; b.style.backgroundPosition = `${n % 6 * 20}% ${Math.floor(n / 6) * 50}%`; }
      k.onclick = e => vaelg(i, j, e.detail === 0); brikker.append(k); // detail 0 = trykket med tastaturet
    });
    if (g.id === 'have' && !J.have.helt) { if (!J.have.fremme) J.have.pos = [Math.max(540, graesSyn[0] + 50), 905]; J.have.fremme = true; roert = true; } if (g.id === 'farve' && J.farve.valgt != null) J.farve.maske = null;
    opstil(); snavset = true; vis(); if (fokus) (g.id === 'have' && fokus !== 2 ? S.ler : brikker.firstChild || fK[i]).focus({ preventScroll: true }); // haven: piletasterne kører klipperen med det samme. Tasten 5 går til haveting
  }
  // Hvor langt er hvert arbejde: [lavet, pænt]
  const taelSk = l => l.filter(Boolean).length;
  function stand(g) {
    let l, p;
    if (g === 'farve') { l = J.farve.daek >= MALET; p = J.farve.daek >= PAENT; }
    else if (g === 'tag') { l = V.tag.every(q => q != null); p = l && taelSk(V.tagSk) <= 1; }
    else if (g === 'vin') { l = V.vin.every(q => q != null); p = l && taelSk(V.vinSk) === 0; }
    else if (g === 'ude') { l = V.ter.every(q => q != null) && V.hegn.every(q => q != null); p = l && taelSk(V.terSk) + taelSk(V.hegnSk) <= 1; }
    else { l = J.have.daek >= SLAAET; p = J.have.daek >= PLAENE; }
    return [l, p && !(klat && klat.g === g)];
  }
  const antal = () => JOB.filter(g => stand(g.id)[0]).length, paene = () => JOB.filter(g => stand(g.id)[1]).length;
  const aebler = () => { const n = antal(), p = paene(); return n >= 5 && p >= 4 ? 3 : n >= 3 ? 2 : 1; };
  function vis() {
    JOB.forEach((g, i) => { const [l, p] = stand(g.id); fK[i].classList.toggle('lavet', l); fK[i].classList.toggle('paen', p); });
    const g = JOB[aktiv];[...brikker.children].forEach((k, j) => k.setAttribute('aria-pressed', erValgt(g, j))); brikker.classList.toggle('sh-vaelg', !iGang(g.id) && S.tilstand === 'spil');
    S.$('.spil-point b').textContent = antal() + '/' + JOB.length; faerdigK.hidden = antal() < JOB.length;
    const sidder = !!maage && maage.fase === 'sidder'; ekstraK.hidden = !(sidder || klat); ekstraK.textContent = sidder ? t.jag : t.toer;
  }
  function vaelg(i, j, medTast) {
    if (!kanTrykke()) return; const g = JOB[i].id; roert = true; if (medTast) tast = true; S.boks.classList.toggle('sh-tast', tast);
    if (g === 'farve') { J.farve.valgt = j; J.farve.maske = null; }
    else if (g === 'tag') { const q = J.tag; q.valgt = j; q.helt = false; q.soem = SOEMU.map((u, k) => ({ u, k, inde: V.tag[k] === j && !V.tagSk[k], boejet: false, t: 0 })); if (q.soem.every(s => s.inde)) q.soem.forEach(s => { s.inde = false; }); }
    else if (g === 'vin') { const q = J.vin; slip(); q.valgt = j; q.helt = false; let l = [0, 1, 2].filter(k => V.vin[k] !== j || V.vinSk[k]); if (!l.length) l = [0, 1, 2]; q.los = l.map(k => ({ k, type: j, x: VENT[k][0], y: VENT[k][1], hx: VENT[k][0], hy: VENT[k][1], t: 0 })); }
    else if (g === 'ude') { const q = J.ude; if (j < 3) q.ter = j; else q.hegn = j - 3; q.helt = false; q.holder = false; q.g = 0; udeMaal(j < 3 ? 'ter' : 'hegn'); }
    else { const n = HAVELAG[j], [x, y] = P[HAVEP[j]]; if (V.have.has(n)) V.have.delete(n); else { V.have.add(n); drys([x, y], 12, 110); S.lyd('find'); } }
    S.lyd('tik'); opstil(); snavset = true; vis();
    if (medTast) S.ler.focus({ preventScroll: true }); // nu styrer piletasterne værktøjet
  }
  // Pælene, der mangler at blive banket i. Et nyt valg af samme slags begynder forfra på den slags
  function udeMaal(ny) {
    const q = J.ude, l = [];
    for (const s of ['ter', 'hegn']) { if (q[s] == null) continue; const har = V[s], sk = V[s + 'Sk']; let m = [0, 1].filter(h => har[h] !== q[s] || sk[h]); if (!m.length && s === ny) m = [0, 1]; for (const h of m) l.push({ s, h, p: UDEP[s][h], ned: 0 }); }
    q.maal = l;
  }
  const naeste = () => { for (let n = 1; n <= JOB.length; n++) { const i = (aktiv + n) % JOB.length; if (!stand(JOB[i].id)[0]) return i; } return -1; };
  // Et arbejde er gjort helt færdigt: figuren jubler, og den næste fane, der mangler, åbner af sig selv
  function faerdigt(g) {
    const f = S.fig[S.hvem]; f.jubel(false, .6); S.lyd('find'); laert[g] = true; vis();
    if (antal() === JOB.length) { setTimeout(() => S.tilstand === 'spil' && S.lyd('stor'), 240); if (paene() === JOB.length) altT = 1.3; }
    else if (id() === g) skiftT = .75;
  }
  faerdigK.onclick = () => afslut(true);
  // mågen og klatten kan også klares fra tastaturet: knappen ses, når man bruger tasterne (eller tasten M)
  ekstraK.onclick = () => { if (maage && maage.fase === 'sidder') jagVaek(); else if (klat) toerAf(); };

  // ---------- billedet
  const klar = n => B[n] && B[n].complete && B[n].naturalWidth > 0;
  function farvet(n, f) { // hvidt lag ganget med en farve
    const noegle = n + f; if (farvede[noegle]) return farvede[noegle]; const b = B[n], k = laerred(b.naturalWidth, b.naturalHeight), c = k.getContext('2d');
    c.drawImage(b, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = f; c.fillRect(0, 0, k.width, k.height); c.globalCompositeOperation = 'destination-in'; c.drawImage(b, 0, 0); return farvede[noegle] = k;
  }
  // Et stykke af et lag: skåret ud efter en figur (poly), og drejet lidt, hvis det er lavet skævt. c tegner i billedets mål
  function stykke(c, navn, poly, sk) {
    if (!klar(navn)) return; const [x, y, w, h] = LAG[navn]; c.save();
    if (sk) { c.translate(sk.cx + (sk.dx || 0), sk.cy + (sk.dy || 0)); if (sk.haeld) c.transform(1, 0, sk.haeld, 1, 0, 0); c.rotate(sk.rot || 0); c.translate(-sk.cx, -sk.cy); }
    c.beginPath(); poly.forEach(([px, py], n) => n ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath(); c.clip(); c.drawImage(B[navn], x, y, w, h); c.restore();
  }
  const tagSk = k => { const [cx, cy] = tagPkt((TAGU[k] + TAGU[k + 1]) / 2, .5); return { cx, cy, rot: k % 2 ? .034 : -.03, dy: 13, dx: k % 2 ? 6 : -5 }; };
  const tegnMaling = c => c.drawImage(MAL, LAG.vaeg[0], LAG.vaeg[1]);
  const tegnStriber = c => { const [x, y, w, h] = LAG['have-ukrudt']; c.drawImage(STR, x, y, w, h); };
  const tegnUkrudt = c => { if (V.plaene) return; const [x, y, w, h] = LAG['have-ukrudt']; c.drawImage(UK, x, y, w, h); };
  // Lagene nedefra og op. live(g, f): det lag, der ændrer sig hele tiden i arbejdet g (malingen, græsset)
  function lagene(m, live) {
    const i = (navn, farve) => { if (!klar(navn)) return; const [x, y, w, h] = LAG[navn]; m.c.drawImage(farve ? farvet(navn, farve) : B[navn], x, y, w, h); };
    const halve = (lag, har, sk, x, s, gammelt) => {
      if (har[0] != null && har[0] === har[1] && !sk[0] && !sk[1]) return i(lag[har[0]]);
      [0, 1].forEach(h => { const f = h ? kasse(x, BW + 20) : kasse(-20, x); if (har[h] == null) { if (gammelt) stykke(m.c, gammelt, f); return; }
        const [cx, cy] = UDEM[s][h]; stykke(m.c, lag[har[h]], f, sk[h] ? (s === 'hegn' ? { cx, cy, haeld: h ? .13 : -.12, rot: h ? -.012 : .014, dy: 5 } : { cx, cy, rot: h ? .022 : -.02, dy: 9, dx: h ? 7 : -7 }) : null); });
    };
    i('bund'); live('have', tegnStriber); i('vaeg-slidt'); live('farve', tegnMaling); i('fast');
    VINX.forEach((x, k) => { stykke(m.c, V.vin[k] == null ? 'vin-slidt' : VINLAG[V.vin[k]], kasse(...x), V.vinSk[k]); });
    if (V.doer == null) i('doer-slidt'); else i('doer-blad', DOER[V.doer]); i('doer-fast');
    i('tag-slidt'); if (V.tag[0] != null && V.tag.every(q => q === V.tag[0]) && !V.tagSk.some(Boolean)) i(TAGLAG[V.tag[0]]); else V.tag.forEach((q, k) => { if (q != null) stykke(m.c, TAGLAG[q], tagFelt(k), V.tagSk[k] ? tagSk(k) : null); });
    live('have', tegnUkrudt); if (!roert) i('skilt-' + sp);
    halve(TERLAG, V.ter, V.terSk, TERX, 'ter'); if (V.plaene) i('have-plaene'); for (const n of HAVE_TEGN) if (V.have.has(n)) i(n);
    halve(HEGNLAG, V.hegn, V.hegnSk, HEGNX, 'hegn', 'hegn-slidt');
  }
  // Det skarpe billede. Ligger der et lag, der ændrer sig hele tiden, deles billedet i det under og det over, så kun det ene lag tegnes om
  function tegnBillede() {
    liveL = []; let n = 0; const m = {}, lev = kanTrykke() ? id() : '';
    const tag = k => { const q = lagK[k].getContext('2d'); q.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); q.imageSmoothingQuality = 'high'; if (k) q.clearRect(0, 0, S.W, S.H); else { q.fillStyle = '#0e5f8c'; q.fillRect(0, 0, S.W, S.H); } q.translate(U.ox, U.oy); q.scale(U.sc, U.sc); return q; };
    m.c = tag(0); lagene(m, (g, f) => { if (g === lev) { liveL.push(f); m.c = tag(++n); } else f(m.c); }); snavset = false;
  }
  // Mens udsnittet glider, vises hele billedet i halv størrelse: ét billede at flytte i stedet for tyve
  function tegnHele() { const c = hele.getContext('2d'); c.setTransform(.5, 0, 0, .5, 0, 0); c.imageSmoothingQuality = 'medium'; lagene({ c }, (g, f) => f(c)); heleT = 0; }
  const figPx = () => clamp(omr.h * .3, 96, 250), figSkala = () => figPx() / 885;
  // Udsnittet: feltet R skal kunne ses fri af knapperne øverst og figuren i hjørnet, og billedet skal fylde hele banen
  function udsyn(R, frit) {
    const [x0, y0, x1, y1] = R, side = S.boks.classList.contains('sh-side'), A = { ...omr };
    if (!frit) { const top = 62, f = figPx(); A.y += top; A.h -= top; if (side) { A.x += f * .56; A.w -= f * .56; } else A.h -= Math.min(f * .5, A.h * .2); }
    let sc = Math.min(A.w / (x1 - x0), A.h / (y1 - y0)); if (frit === 2) sc *= 1.08; sc = Math.max(sc, omr.w / BW, omr.h / BH);
    return { sc, ox: clamp(A.x + A.w / 2 - (x0 + x1) / 2 * sc, omr.x + omr.w - BW * sc, omr.x), oy: clamp(A.y + A.h / 2 - (y0 + y1) / 2 * sc, omr.y + omr.h - BH * sc, omr.y) };
  }
  function opstil(straks) {
    // Panelet står under billedet på højkant og til højre på en bred skærm. Slutskærmen lægger sig samme sted, så huset stadig kan ses.
    const spil = S.tilstand !== 'start', W = S.W, H = S.H, side = W / H > 1.25; S.boks.classList.toggle('sh-side', spil && side);
    if (spil) {
      const d = Math.round(side ? clamp(W * .27, 250, 360) : clamp(H * .42, 258, 332)); S.boks.style.setProperty('--dok', d + 'px'); omr = side ? { x: 0, y: 0, w: W - d, h: H } : { x: 0, y: 0, w: W, h: H - d };
      // på højkant skal to rækker valg kunne være der: billederne bliver smallere, hvis panelet er lavt
      S.boks.style.setProperty('--bb', side ? 'none' : Math.round(((d - 12 - 30 - 8 - 46 - 8 - 12 - 8) / 2 - 19) * 1.5) + 'px');
    } else omr = { x: 0, y: 0, w: W, h: H };
    if (spil) { const h = udsyn(FELT), ny = [(omr.x + 34 - h.ox) / h.sc, (omr.y + 72 - h.oy) / h.sc, (omr.x + omr.w - 34 - h.ox) / h.sc, (omr.y + omr.h - 28 - h.oy) / h.sc]; if (ny.some((v, i) => Math.abs(v - graesSyn[i]) > 3)) { graesSyn = ny; if (J) J.have.maske = null; } }
    const g = id(); Um = !spil ? udsyn(FELT, 2) : slutT > 0 || S.tilstand === 'slut' ? udsyn(SYN.slut, 1) : udsyn(iGang(g) ? SYN[g] : FELT);
    if (straks || rolig) { U = { ...Um }; glider = false; } snavset = true;
  }
  const paaSkaerm = ([x, y]) => [U.ox + x * U.sc, U.oy + y * U.sc], iBillede = ([x, y]) => [(x - U.ox) / U.sc, (y - U.oy) / U.sc];
  function drys(p, n, spredning, vent = 0, farver) { if (rolig) n = Math.min(n, 5); for (let i = 0; i < n; i++) { const a = r(0, 6.283), v = r(40, 190); gnister.push({ x: p[0] + r(-1, 1) * spredning, y: p[1] + r(-.6, .6) * spredning, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: -vent - r(0, .25), liv: r(.5, .9), st: r(9, 20), f: valg(farver || ['#FBF8F1', '#f2c230', '#FBF8F1', '#f7dd7a']) }); } }
  const stoev = (p, n = 7) => drys(p, n, 46, 0, ['#d9cdb4', '#efe6d3', '#c9b892']);

  // ---------- 1. Maling: stryg med penslen. Rolige strøg dækker helt, hurtige bliver tynde, og pletter, man springer over, kan ses
  const moenster = j => klar('vaeg') ? moenstre[j] || (moenstre[j] = MAL.getContext('2d').createPattern(VAEG[j] ? farvet('vaeg', VAEG[j]) : B.vaeg, 'no-repeat')) : null;
  // fart er penslens fart i billedets mål pr. sekund. Hvert lille stykke lægger så meget maling, at ét strøg i den fart dækker "daekker" i midten
  function malStroeg(a, b, fart) {
    const q = J.farve, m = moenster(q.valgt); if (!m) return; const k = MAL.getContext('2d'), [lx, ly] = LAG.vaeg, d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const daekker = clamp(.985 - (fart - ROLIG) / (VILD - ROLIG) * .6, .38, .985); k.globalAlpha = d < 1 ? .5 : 1 - (1 - daekker) ** (d / PENSEL);
    k.strokeStyle = m; k.lineWidth = PENSEL; k.lineCap = k.lineJoin = 'round'; k.beginPath(); k.moveTo(a[0] - lx, a[1] - ly); k.lineTo(b[0] - lx + .01, b[1] - ly); k.stroke(); k.globalAlpha = 1; q.snavs = true;
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (mx > DOERR[0] && mx < DOERR[2] && my > DOERR[1] && my < DOERR[3] && V.doer !== q.valgt) { V.doer = q.valgt; snavset = true; S.lyd('tik'); } // døren males med
    if (lydT <= 0 && d > 2) { lydT = .17; S.tone(r(360, 430), 0, .13, .016, 'triangle', r(520, 620)); }
  }
  // De felter af væggen, der kan ses (i 1/8 størrelse): væggen minus alt det, der ligger foran
  function vaegMaske() {
    if (!klar('vaeg')) return null; const c = maalK.getContext('2d'), [lx, ly, lw, lh] = LAG.vaeg; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, maalK.width, maalK.height);
    c.setTransform(.125, 0, 0, .125, -lx / 8, -ly / 8); c.drawImage(B.vaeg, lx, ly, lw, lh); c.globalCompositeOperation = 'destination-out';
    for (const n of ['fast', 'doer-fast', 'doer-slidt', 'tag-slidt', 'vin-slidt', ...TAGLAG.filter((_, j) => V.tag.includes(j)), ...VINLAG.filter((_, j) => V.vin.includes(j))]) if (klar(n)) { const [x, y, w, h] = LAG[n]; c.drawImage(B[n], x, y, w, h); }
    c.globalCompositeOperation = 'source-over'; c.setTransform(1, 0, 0, 1, 0, 0);
    const d = c.getImageData(0, 0, MW, MH).data, m = new Uint8Array(MW * MH); let n = 0; for (let i = 0; i < m.length; i++) if (d[i * 4 + 3] > 170) { m[i] = 1; n++; } return { m, n };
  }
  function maalMaling() {
    const q = J.farve; q.snavs = false; if (!q.maske) q.maske = vaegMaske(); if (!q.maske) return; const c = maalK.getContext('2d'); c.clearRect(0, 0, MW, MH); c.drawImage(MAL, 0, 0, MAL.width / 8, MAL.height / 8);
    const d = c.getImageData(0, 0, MW, MH).data, m = q.maske.m, foer = stand('farve'); let n = 0; q.mangler = []; for (let i = 0; i < m.length; i++) if (m[i]) { if (d[i * 4 + 3] > 150) n++; else if (window.__sommerhus) q.mangler.push(i); }
    q.daek = n / q.maske.n * .94 + (V.doer != null ? .06 : 0);
    if (q.daek >= HELT && !q.helt) { // helt færdig: de sidste små pletter får farve, og døren kommer med
      q.helt = true; const k = MAL.getContext('2d'); k.globalCompositeOperation = 'destination-over'; k.fillStyle = moenster(q.valgt); k.fillRect(0, 0, MAL.width, MAL.height); k.globalCompositeOperation = 'source-over'; if (V.doer == null) V.doer = q.valgt; q.daek = 1; snavset = true; drys(P.vaeg, 14, 260); faerdigt('farve'); }
    else { const nu = stand('farve'); if (nu[0] !== foer[0] || nu[1] !== foer[1]) { vis(); if (nu[0] && !foer[0]) { S.lyd('find'); laert.farve = true; } } }
  }

  // ---------- 2. Tag: hammeren svinger frem og tilbage hen over de fire søm. Tryk, når den er over et søm
  function slaaSoem() {
    const q = J.tag; if (q.valgt == null || q.slagT > 0) return; const l = q.soem.filter(s => !s.inde); if (!l.length) return;
    let s = l[0]; for (const o of l) if (Math.abs(o.u - q.u) < Math.abs(s.u - q.u)) s = o; const d = Math.abs(s.u - q.u), f = S.fig[S.hvem];
    q.slagT = .2; slagFig = .2;
    if (d > SKAEV) { S.lyd('sten'); stoev(tagPkt(q.u, .5), 4); return; } // ved siden af: et bump i taget
    if (d <= REN || s.boejet) { // sømmet går i. Var det bøjet, kommer pladen til at ligge skævt
      s.inde = true; V.tag[s.k] = q.valgt; V.tagSk[s.k] = s.boejet ? 1 : 0; snavset = true; S.lyd('ram'); S.tone(s.boejet ? 700 : 1250, .02, .09, .03); stoev(tagPkt(s.u, .5), 10); laert.tag = true;
      if (q.soem.every(o => o.inde)) { q.helt = true; faerdigt('tag'); } else vis();
    } else { s.boejet = true; s.t = 0; S.tone(200, 0, .16, .07, 'triangle', 120); S.tone(560, .03, .12, .02, 'triangle', 300); f.gys(.35); } // skævt slag: sømmet bøjer og skal have et slag til
  }

  // ---------- 3. Vinduer: træk dem på plads. Slippes de lige i hullet, sidder de lige. Slippes de ved siden af, hænger de skævt
  const klikR = () => Math.max(KLIK, 17 / U.sc), haengR = () => Math.max(HAENG, 52 / U.sc), vinAfst = o => Math.hypot(o.x - VINM[o.k][0], o.y - VINM[o.k][1]);
  function tagVindue(p) {
    const q = J.vin; if (q.valgt == null) return; let b = null, d0 = Math.max(170, 64 / U.sc);
    for (const o of q.los) { const d = Math.hypot(p[0] - o.x, p[1] - o.y); if (d < d0) { d0 = d; b = o; } }
    if (!b) for (let k = 0; k < 3; k++) if (V.vinSk[k] && V.vin[k] != null) { const d = Math.hypot(p[0] - VINM[k][0], p[1] - VINM[k][1]); if (d < d0) { d0 = d; b = k; } }
    if (typeof b === 'number') { const k = b, sk = V.vinSk[k]; b = { k, type: V.vin[k], x: VINM[k][0] + sk.dx, y: VINM[k][1] + sk.dy, hx: VENT[k][0], hy: VENT[k][1], t: 0 }; V.vin[k] = null; V.vinSk[k] = null; q.los.push(b); snavset = true; vis(); } // et skævt vindue kan tages ud og sættes i igen
    if (b) { q.holdt = b; b.t = 0; b.dx = b.x - p[0]; b.dy = b.y - p[1]; S.lyd('kast'); }
  }
  function slipVindue() {
    const q = J.vin, o = q.holdt; if (!o) return; q.holdt = null; const d = vinAfst(o), [mx, my] = VINM[o.k], f = S.fig[S.hvem];
    if (d > haengR()) { o.t = .001; S.lyd('sten'); return; } // for langt fra: det stilles tilbage
    V.vin[o.k] = o.type; q.los.splice(q.los.indexOf(o), 1); snavset = true; laert.vin = true;
    if (d <= klikR()) { V.vinSk[o.k] = null; S.tone(1568, 0, .3, .04); S.tone(2093, .07, .36, .03); stoev([mx, my + 70], 6); }
    else { const dx = clamp((o.x - mx) * .28, -24, 24); V.vinSk[o.k] = { cx: mx, cy: my, rot: (dx >= 0 ? 1 : -1) * r(.075, .11), dx, dy: clamp((o.y - my) * .28, -16, 20) + 8 }; S.lyd('bump'); f.gys(.35); }
    if (!q.los.length && V.vin.every(v => v != null)) { q.helt = true; faerdigt('vin'); } else vis();
  }

  // ---------- 4. Terrasse og hegn: pælene bankes i med mukkerten. Hold nede, mens den løftes, og slip i det grønne felt
  function udeNed() { const q = J.ude; if (!q.maal.length || q.bankT > 0) return; q.holder = true; q.g = 0; }
  function udeOp(selv) {
    const q = J.ude; if (!q.holder) return; q.holder = false; const g = q.g, m = q.maal[0], f = S.fig[S.hvem];
    if (g < SVAG) { q.g = 0; S.lyd('tik'); return; } // for lidt fart på: der sker ingenting
    const skaev = !!selv || g < GROEN || g > 1; q.bankT = .3; q.bankG = g; slagFig = .25;
    V[m.s][m.h] = q[m.s]; V[m.s + 'Sk'][m.h] = skaev ? 1 : 0; q.maal.shift(); q.sidst = { p: m.p, t: 0, skaev }; snavset = true; laert.ude = true;
    S.lyd('bump'); S.tone(skaev ? 260 : 330, .03, .2, .05, 'triangle', 110); stoev(m.p, 12); stoev(UDEM[m.s][m.h], 9); if (skaev) f.gys(.35);
    if (!q.maal.length && stand('ude')[0]) { q.helt = true; faerdigt('ude'); } else vis();
  }

  // ---------- 5. Have: plæneklipperen kører hen mod fingeren og slår en bane. Lige baner ved siden af hinanden tager det hele
  function klip(a, b) {
    const [lx, ly, lw] = LAG['have-ukrudt'], f = UK.width / lw, k = UK.getContext('2d'); k.globalCompositeOperation = 'destination-out'; k.lineCap = 'round'; k.lineWidth = KLIP * f;
    k.beginPath(); k.moveTo((a[0] - lx) * f, (a[1] - ly) * f); k.lineTo((b[0] - lx) * f + .01, (b[1] - ly) * f); k.stroke(); k.globalCompositeOperation = 'source-over';
    const g = STR.width / lw, s = STR.getContext('2d'); s.lineCap = 'round'; s.lineWidth = KLIP * g * .94; // hvor der er slået, ses banerne i græsset: skiftevis lyse og mørke, langs huset
    for (const [op, st] of [['destination-out', '#000'], ['source-over', baner()]]) { s.globalCompositeOperation = op; s.strokeStyle = st; s.beginPath(); s.moveTo((a[0] - lx) * g, (a[1] - ly) * g); s.lineTo((b[0] - lx) * g + .01, (b[1] - ly) * g); s.stroke(); }
    s.globalCompositeOperation = 'source-over'; J.have.snavs = true;
  }
  let banerM = null;
  function baner() { // mønsteret med baner: striber på tværs af TAGN, altså parallelt med husets forside
    if (banerM) return banerM; const k = laerred(STR.width, STR.height), c = k.getContext('2d'), n = Math.hypot(...TAGT), ux = TAGT[0] / n, uy = TAGT[1] / n, b = 27;
    for (let i = -4; i < 40; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,210,.15)' : 'rgba(6,58,20,.10)'; const y0 = i * b; c.beginPath(); c.moveTo(-50, y0 - 50 * uy / ux); c.lineTo(700, y0 + 700 * uy / ux); c.lineTo(700, y0 + b + 700 * uy / ux); c.lineTo(-50, y0 + b - 50 * uy / ux); c.closePath(); c.fill(); }
    return banerM = STR.getContext('2d').createPattern(k, 'no-repeat');
  }
  // De felter, hvor der står ukrudt, og hvor klipperen kan komme til
  function graesMaske() {
    const c = maalK.getContext('2d'), [lx, ly, lw, lh] = LAG['have-ukrudt']; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, maalK.width, maalK.height); c.drawImage(B['have-ukrudt'], 0, 0, GW, GH);
    const d = c.getImageData(0, 0, GW, GH).data, m = new Uint8Array(GW * GH), omraade = laerred(GW, GH), oc = omraade.getContext('2d'), od = oc.createImageData(GW, GH); let n = 0;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const o = j * GW + i, paa = paaGraes(lx + (i + .5) / GW * lw, ly + (j + .5) / GH * lh, 46); if (paa) od.data[o * 4 + 3] = 255; if (paa && d[o * 4 + 3] > 46) { m[o] = 1; n++; } }
    oc.putImageData(od, 0, 0); return { m, n, omraade };
  }
  function maalGraes() {
    const q = J.have; q.snavs = false; if (!q.maske) q.maske = graesMaske(); const c = maalK.getContext('2d'); c.clearRect(0, 0, GW, GH); c.drawImage(UK, 0, 0, GW, GH);
    const d = c.getImageData(0, 0, GW, GH).data, m = q.maske.m, foer = stand('have'); let n = 0; q.mangler = []; for (let i = 0; i < m.length; i++) if (m[i]) { if (d[i * 4 + 3] < 26) n++; else if (window.__sommerhus) q.mangler.push(i); }
    q.daek = n / q.maske.n;
    if (q.daek >= GRAES && !q.helt) { q.helt = true; q.daek = 1; q.parker = true; q.maal = null; UK.getContext('2d').clearRect(0, 0, UK.width, UK.height); snavset = true; faerdigt('have'); }
    else { const nu = stand('have'); if (nu[0] !== foer[0] || nu[1] !== foer[1]) { vis(); if (nu[0] && !foer[0]) { // plænen tæller: ukrudtet uden for plænen ryger med
      const k = UK.getContext('2d'); k.globalCompositeOperation = 'destination-in'; k.drawImage(q.maske.omraade, 0, 0, UK.width, UK.height); k.globalCompositeOperation = 'source-over'; S.lyd('find'); laert.have = true; } } }
  }
  function koerKlipper(dt) {
    const q = J.have; if (q.parker) { const m = [P.plaene[0] + 42, P.plaene[1] + 18], dx = m[0] - q.pos[0], dy = m[1] - q.pos[1], d = Math.hypot(dx, dy), st = FART * 1.3 * dt; q.gang = 1; q.ret = -1;
      if (d <= st) { q.parker = false; q.fremme = false; V.plaene = true; snavset = true; q.gang = 0; } else q.pos = [q.pos[0] + dx / d * st, q.pos[1] + dy / d * st]; return; }
    q.gang = 0; if (!q.maal || q.helt) return; const dx = q.maal[0] - q.pos[0], dy = q.maal[1] - q.pos[1], d = Math.hypot(dx, dy); if (d < 8) return;
    const st = Math.min(d, FART * dt), fri = !paaGraes(q.pos[0], q.pos[1]); let p = null;
    for (const a of [0, .45, -.45, .9, -.9, 1.35, -1.35]) { const co = Math.cos(a), si = Math.sin(a), nx = q.pos[0] + (dx * co - dy * si) / d * st, ny = q.pos[1] + (dx * si + dy * co) / d * st; if (fri || paaGraes(nx, ny)) { p = [nx, ny]; break; } } // kan den ikke køre lige hen mod fingeren, glider den langs huset eller hegnet
    if (!p) return;
    klip(q.pos, p); if (Math.abs(p[0] - q.pos[0]) > .3 * st) q.ret = Math.sign(p[0] - q.pos[0]); q.pos = p; q.gang = 1;
    if (lydT <= 0) { lydT = .11; S.tone(r(92, 104), 0, .12, .022, 'sawtooth', 88); }
  }

  // ---------- tryk og træk. Alt går gennem ned, flyt og op, også tastaturet og prøvespilleren
  function slip() { nede = false; if (!J) return; J.farve.sidst = null; if (J.vin.holdt) { J.vin.holdt.t = .001; J.vin.holdt = null; } J.ude.holder = false; J.ude.g = 0; J.have.maal = null; }
  function ned(x, y) {
    const g = id(), p = iBillede([x, y]);
    if (g === 'farve') { if (J.farve.valgt != null) { J.farve.sidst = p; J.farve.fart = ROLIG; malStroeg(p, p, ROLIG); } }
    else if (g === 'tag') slaaSoem(); else if (g === 'vin') tagVindue(p); else if (g === 'ude') udeNed(); else if (!J.have.helt) J.have.maal = p;
  }
  function flyt(x, y, dt) {
    const g = id(), p = iBillede([x, y]);
    if (g === 'farve') { const q = J.farve; if (!q.sidst) return; const d = Math.hypot(p[0] - q.sidst[0], p[1] - q.sidst[1]); if (d < 1.5) return; q.fart = lerp(q.fart, d / Math.max(.004, dt), .5); malStroeg(q.sidst, p, q.fart); q.sidst = p; }
    else if (g === 'vin') { const o = J.vin.holdt; if (!o) return; const loeft = finger ? -52 / U.sc : 0; o.dx = lerp(o.dx, 0, .3); o.dy = lerp(o.dy, loeft, .3); o.x = p[0] + o.dx; o.y = p[1] + o.dy; }
    else if (g === 'have') { if (J.have.maal) J.have.maal = p; }
  }
  function op() { const g = id(); if (g === 'farve') J.farve.sidst = null; else if (g === 'vin') slipVindue(); else if (g === 'ude') udeOp(); else if (g === 'have') J.have.maal = null; }
  let musT = 0;
  S.ler.addEventListener('pointerdown', e => {
    if (!kanTrykke()) return; const [x, y] = S.punkt(e); finger = e.pointerType === 'touch'; if (tast) { tast = false; S.boks.classList.remove('sh-tast'); } mus = [x, y]; musT = e.timeStamp;
    if (maage && maage.fase === 'sidder') { const [mx, my] = maageSted(), k = maageK(); if (Math.hypot(x - mx, y - my + 22 * k) < Math.max(46, 62 * k)) { jagVaek(); return; } }
    if (klat) { const [kx, ky] = paaSkaerm(klat.p); if (Math.hypot(x - kx, y - ky) < Math.max(34, 70 * U.sc)) { toerAf(); return; } }
    nede = true; try { S.ler.setPointerCapture(e.pointerId); } catch (_) {} ned(x, y);
  });
  S.ler.addEventListener('pointermove', e => { if (S.tilstand !== 'spil') return; const [x, y] = S.punkt(e), dt = (e.timeStamp - musT) / 1000; mus = [x, y]; musT = e.timeStamp; if (nede && kanTrykke()) flyt(x, y, dt); });
  const slipPeger = () => { if (nede) { nede = false; if (kanTrykke()) op(); else slip(); } };
  S.ler.addEventListener('pointerup', slipPeger); S.ler.addEventListener('pointercancel', slipPeger); S.ler.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !nede) mus = null; });

  // Tastatur: 1-5 vælger arbejde, piletasterne går rundt i panelet eller flytter værktøjet, mellemrum slår (og slipper vinduet), M jager mågen
  addEventListener('keydown', e => {
    if (!kanTrykke() || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key, a = document.activeElement, iPanel = dok.contains(a);
    if (k >= '1' && k <= '5') { tast = true; S.boks.classList.add('sh-tast'); aabn(+k - 1, 2); e.preventDefault(); return; }
    if (k === 'm' || k === 'M') { ekstraK.onclick(); return; }
    if (iPanel) { panelTast(e, a); return; } if (a && a.tagName === 'BUTTON') return;
    if (k.startsWith('Arrow')) { taster[k] = true; tast = true; S.boks.classList.add('sh-tast'); e.preventDefault(); }
    else if (k === ' ' || k === 'Enter') { e.preventDefault(); if (e.repeat) return; tast = true; const g = id(); if (g === 'tag') slaaSoem(); else if (g === 'ude') udeNed(); else if (g === 'vin' && J.vin.holdt) slipVindue(); }
  });
  addEventListener('keyup', e => { if (e.key.startsWith('Arrow')) taster[e.key] = false; else if ((e.key === ' ' || e.key === 'Enter') && tast && kanTrykke() && id() === 'ude') udeOp(); });
  // piletaster i panelet: venstre og højre i rækken, op og ned mellem faner og valg
  function panelTast(e, k) {
    const iFaner = k.parentNode === faner, iValg = k.parentNode === brikker; if (!iFaner && !iValg && k !== faerdigK) return;
    const liste = [...(iFaner ? faner : brikker).children], n = liste.indexOf(k), kol = getComputedStyle(brikker).gridTemplateColumns.split(' ').length; let m = null;
    if (e.key === 'ArrowRight') m = iFaner ? fK[(n + 1) % fK.length] : iValg ? liste[(n + 1) % liste.length] : null;
    else if (e.key === 'ArrowLeft') m = iFaner ? fK[(n + fK.length - 1) % fK.length] : iValg ? liste[(n + liste.length - 1) % liste.length] : null;
    else if (e.key === 'ArrowDown') m = iFaner ? brikker.firstChild : iValg ? liste[n + kol] || (faerdigK.hidden ? null : faerdigK) : null;
    else if (e.key === 'ArrowUp') m = iValg ? liste[n - kol] || fK[aktiv] : k === faerdigK ? brikker.lastChild : null;
    if (!m) return; e.preventDefault(); if (iFaner && m.parentNode === faner) { aabn(fK.indexOf(m)); m.focus({ preventScroll: true }); } else m.focus({ preventScroll: true });
  }
  function tastTrin(dt) {
    const dx = (taster.ArrowRight ? 1 : 0) - (taster.ArrowLeft ? 1 : 0), dy = (taster.ArrowDown ? 1 : 0) - (taster.ArrowUp ? 1 : 0), g = id(), gaar = dx || dy, l = Math.hypot(dx, dy) || 1;
    if (g === 'farve' && J.farve.valgt != null && gaar) { const q = J.farve, [x0, y0, x1, y1] = SYN.farve, ny = [clamp(q.mark[0] + dx / l * 640 * dt, x0, x1), clamp(q.mark[1] + dy / l * 640 * dt, y0, y1)]; malStroeg(q.mark, ny, 640); q.mark = ny; }
    else if (g === 'vin' && J.vin.valgt != null) { const q = J.vin; if (!q.holdt && q.los.length && gaar) { const o = q.los.find(o => !o.t) || q.los[0]; q.holdt = o; o.t = 0; o.dx = o.dy = 0; } const o = q.holdt; if (o && gaar) { const [x0, y0, x1, y1] = SYN.vin; o.x = clamp(o.x + dx / l * 560 * dt, x0, x1); o.y = clamp(o.y + dy / l * 560 * dt, y0, y1); } }
    else if (g === 'have' && !nede) J.have.maal = gaar ? [J.have.pos[0] + dx * 300, J.have.pos[1] + dy * 300] : null;
  }

  // ---------- mågen: lander to gange. Bliver den ikke jaget væk, klatter den på noget, der er lavet, og så er det ikke pænt mere
  const SIDDEP = [[1130, 392], [1500, 348], [1420, 905], [820, 1160], [1700, 1150]];
  // Mågen må ikke sidde under knapperne øverst, uden for billedet eller bag figuren nederst til venstre
  const inde = ([x, y], R) => { const fs = figSkala(); x = clamp(x, omr.x + R + 8, omr.x + omr.w - R - 8); y = clamp(y, omr.y + 74 + R, omr.y + omr.h - R - 8); if (x < omr.x + 18 + 690 * fs + R && y > omr.y + omr.h - 780 * fs - R) x = omr.x + 18 + 690 * fs + R; return [x, y]; };
  const maageK = () => Math.max(.7, U.sc * 2.1), maageSted = () => { const k = maageK(), [x, y] = inde(paaSkaerm(maage.p), 50 * k); return [x, y + 26 * k]; };
  function maageInd() {
    let b = SIDDEP[0], d0 = 1e9; const mx = omr.x + omr.w * .56, my = omr.y + omr.h * .45;
    for (const p of SIDDEP) { const [x, y] = paaSkaerm(p), [ix, iy] = inde([x, y], 50 * maageK()), d = Math.hypot(x - mx, y - my) + Math.hypot(ix - x, iy - y) * 4; if (d < d0) { d0 = d; b = p; } }
    maage = { fase: 'ind', t: 0, p: b }; maager++;
  }
  function jagVaek() { if (!maage || maage.fase !== 'sidder') return; maage.fase = 'vaek'; maage.t = 0; S.lyd('find'); vis(); }
  function toerAf() { if (!klat) return; drys(klat.p, 8, 50); klat = null; S.lyd('find'); vis(); }
  function maageTrin(dt) {
    if (!maage) { if (maager < MAAGE.length && TID - tid >= MAAGE[maager] && tid > SIDDER + 1.5) maageInd(); return; }
    maage.t += dt; const f = S.fig[S.hvem];
    if (maage.fase === 'ind' && maage.t >= 1.3) { maage.fase = 'sidder'; maage.t = 0; S.tone(1250, 0, .16, .05, 'sawtooth', 900); S.tone(1250, .22, .16, .05, 'sawtooth', 900); S.tone(1100, .44, .3, .05, 'sawtooth', 760); f.gys(.5); vis(); }
    else if (maage.fase === 'sidder' && maage.t >= SIDDER) { maage.fase = 'vaek'; maage.t = 0; const kan = ['tag', 'farve', 'vin', 'ude', 'have'].filter(g => stand(g)[0]), g = kan.find(g => stand(g)[1]) || kan[0];
      if (g && !klat) { klat = { g, p: [KLATP[g][0] + r(-30, 30), KLATP[g][1] + r(-16, 16)] }; S.tone(300, 0, .12, .09, 'sine', 140); f.gys(.5); } vis(); }
    else if (maage.fase === 'vaek' && maage.t >= 1.2) maage = null;
  }

  // ---------- gæsten: den anden gnom går op ad vejen, når færgen har lagt til, og står i lågen, når tiden er gået
  const vejL = VEJ.slice(1).map((p, i) => Math.hypot(p[0] - VEJ[i][0], p[1] - VEJ[i][1])), vejTot = vejL.reduce((a, b) => a + b, 0), LAAGE = (vejL[0] + vejL[1]) / vejTot;
  const paaVej = u => { let s = clamp(u, 0, 1) * vejTot; for (let i = 0; i < vejL.length; i++) { if (s <= vejL[i] || i === vejL.length - 1) return [lerp(VEJ[i][0], VEJ[i + 1][0], s / vejL[i]), lerp(VEJ[i][1], VEJ[i + 1][1], s / vejL[i])]; s -= vejL[i]; } };
  function afslut(selv) {
    if (!kanTrykke()) return; slip(); maage = null; slutT = selv && tid > 2 ? 3.4 : 2.9; dok.classList.add('sh-tom'); S.boble(null); S.lyd('slut'); if (!hornet) { hornet = true; S.lyd('horn'); }
    gaest = { u: Math.max(gaest ? gaest.u : 0, LAAGE - .3), fra: 0 }; gaest.fra = gaest.u; gaest.t0 = slutT; opstil(); vis();
    const ae = aebler(); S.fig[S.hvem].jubel(ae > 1, 2.4); S.fig[S.hvem].vink = ae > 1 ? 0 : 2.2;
    if (ae === 3) for (let n = 0; n < 9; n++) drys([r(FELT[0] + 200, FELT[2] - 200), r(FELT[1] + 150, FELT[3] - 250)], 9, 160, n * .14);
  }

  // ---------- start, forfra og tiden
  function forfra() {
    V = { doer: null, tag: [null, null, null, null], tagSk: [0, 0, 0, 0], vin: [null, null, null], vinSk: [null, null, null], ter: [null, null], terSk: [0, 0], hegn: [null, null], hegnSk: [0, 0], have: new Set(), plaene: false };
    J = { farve: { valgt: null, daek: 0, snavs: false, sidst: null, fart: 0, maske: null, helt: false, mark: [1000, 800] }, tag: { valgt: null, u: -.04, ret: 1, slagT: 0, soem: [], helt: false }, vin: { valgt: null, los: [], holdt: null, helt: false },
      ude: { ter: null, hegn: null, maal: [], g: 0, holder: false, bankT: 0, helt: false }, have: { pos: [540, 905], maal: null, ret: 1, daek: 0, snavs: false, maske: null, helt: false, fremme: false, parker: false, gang: 0 } };
    MAL.getContext('2d').clearRect(0, 0, MAL.width, MAL.height); STR.getContext('2d').clearRect(0, 0, STR.width, STR.height);
    const u = B['have-ukrudt']; if (klar('have-ukrudt')) { UK.width = u.naturalWidth; UK.height = u.naturalHeight; UK.getContext('2d').drawImage(u, 0, 0); }
    aktiv = 0; tid = TID; ur = 0; slutT = 0; skiftT = 0; altT = 0; maalT = 0; roert = false; hornet = false; gaest = null; gnister = []; roeg = []; maage = klat = null; maager = 0; nede = false; glider = false; for (const k in taster) taster[k] = false;
    dok.hidden = true; dok.classList.remove('sh-tom'); rute.classList.remove('sh-ankommet'); rute.style.setProperty('--f', 0); rute.style.setProperty('--g', 0); faerdigK.hidden = ekstraK.hidden = true;
    sommerfugle = [0, 1, 2].map(i => ({ a: r(0, 6), b: r(0, 6), v: r(.7, 1.2), f: ['#FBF8F1', '#f2c230', '#f08a3c'][i], om: i % 2 ? 'blomster2' : 'blomster' })); for (const f of [S.fig.a, S.fig.l]) { f.greb = null; f.ben = false; f.gang = 0; } opstil(true);
  }
  const tidE = S.$('.spil-tid'), tidB = tidE && tidE.querySelector('b'); let maalT = 0;
  function start() {
    forfra(); dok.hidden = false; opstil(true); aabn(0); const f = S.fig[S.hvem]; f.kig = [.5, -.4]; if (tidB) { tidB.textContent = TID; tidE.classList.remove('knap'); }
    // gæsten i striben er den anden gnom: hovedet med æblebladet
    const m = S.hvem === 'a' ? 'l' : 'a', ark = B[m === 'a' ? 'askoer' : 'lilleoer'], R = RIG[m].lag, k = laerred(88, 80), c = k.getContext('2d'), s = k.width / (R.hoved[2] * 2);
    for (const n of ['blad', 'hoved']) { const [x, y, w, h, X, Y] = R[n]; c.drawImage(ark, x, y, w, h, (X - R.hoved[4]) * s, (Y + 2) * s, w * 2 * s, h * 2 * s); } rute.querySelector('.sh-gaest').src = k.toDataURL();
    S.boble(t.hej, () => { const fs = figSkala(); return [omr.x + 18 + 520 * fs, omr.y + omr.h - 640 * fs]; }, 2.4);
  }
  function maal() { for (const k of lagK) { k.width = S.W * S.dpr; k.height = S.H * S.dpr; } opstil(true); if (V) vis(); }

  function trin(dt) {
    ur += dt; lydT -= dt; slagFig = Math.max(0, slagFig - dt);
    if (Math.abs(U.sc - Um.sc) > 2e-4 || Math.abs(U.ox - Um.ox) > .5 || Math.abs(U.oy - Um.oy) > .5) { // udsnittet glider hen til arbejdet
      const k = Math.min(1, dt * 7); if (!glider || (heleT += dt) > .1) { glider = true; tegnHele(); } U = { sc: lerp(U.sc, Um.sc, k), ox: lerp(U.ox, Um.ox, k), oy: lerp(U.oy, Um.oy, k) };
    } else if (glider) { glider = false; U = { ...Um }; snavset = true; }
    if (S.tilstand === 'spil' && slutT <= 0) {
      const foer = tid; tid = Math.max(0, tid - dt); const sek = Math.ceil(tid);
      if (sek !== Math.ceil(foer) && tidB) { tidB.textContent = sek; tidE.classList.toggle('knap', sek <= LAEG); if (sek <= 5 && sek > 0) S.lyd('tik'); }
      rute.style.setProperty('--f', clamp((TID - tid) / (TID - LAEG), 0, 1).toFixed(3)); rute.style.setProperty('--g', clamp((LAEG - tid) / LAEG, 0, 1).toFixed(3));
      if (foer > LAEG && tid <= LAEG) { hornet = true; S.lyd('horn'); rute.classList.add('sh-ankommet'); S.fig[S.hvem].gys(.5); gaest = { u: 0 }; } // færgen lægger til
      if (gaest) gaest.u = (LAEG - tid) / LAEG * LAAGE;
      maageTrin(dt); if (tast) tastTrin(dt);
      const g = id(), q = J[g];
      if (g === 'tag' && q.valgt != null) { q.slagT = Math.max(0, q.slagT - dt); if (q.slagT < .1) { q.u += q.ret * SVING * dt; if (q.u > 1.05) { q.u = 1.05; q.ret = -1; } else if (q.u < -.03) { q.u = -.03; q.ret = 1; } } for (const s of q.soem) s.t += dt; }
      if (g === 'ude') { q.bankT = Math.max(0, q.bankT - dt); if (q.holder) { q.g += dt / LOFT; if (q.g >= OVER) udeOp(true); } }
      if (g === 'have' || J.have.parker) koerKlipper(dt);
      for (const o of J.vin.los) if (o.t > 0) { const k = Math.min(1, dt * 9); o.x = lerp(o.x, o.hx, k); o.y = lerp(o.y, o.hy, k); if (Math.hypot(o.x - o.hx, o.y - o.hy) < 3) { o.x = o.hx; o.y = o.hy; o.t = 0; } }
      if ((maalT -= dt) <= 0) { if (J.farve.snavs) { maalMaling(); maalT = .12; } if (J.have.snavs) { maalGraes(); maalT = .12; } }
      if (J.farve.daek > .15) laert.farve = true; if (J.have.daek > .12) laert.have = true;
      if (skiftT > 0 && (skiftT -= dt) <= 0) { if (nede) skiftT = .12; else { const n = naeste(); if (n >= 0) aabn(n, tast ? 1 : 0); } } // venter, til fingeren er løftet
      if (altT > 0 && (altT -= dt) <= 0) afslut(true);
      if (tid <= 0) afslut();
    }
    { // står pælen bag figuren (stående telefon), dukker den sig, så man kan se, hvad man slår på
      const m = S.tilstand === 'spil' && slutT <= 0 && id() === 'ude' && J.ude.maal[0], s = figSkala(); let v = 0;
      if (m) { const [x, y] = paaSkaerm(m.p); if (x < omr.x + 38 + 900 * s && y > omr.y + omr.h - 880 * s) v = 1; }
      duk = rolig ? v : duk + clamp(v - duk, -dt * 4, dt * 4); }
    for (const g of gnister) { g.t += dt; if (g.t > 0) { g.x += g.vx * dt; g.y += g.vy * dt; g.vy += 320 * dt; } } gnister = gnister.filter(g => g.t < g.liv);
    if (V.have.has('have-baal') && !rolig) { roegT -= dt; if (roegT <= 0) { roegT = r(.35, .6); roeg.push({ x: P.baal[0] + r(-8, 8), y: P.baal[1] - 30, t: 0, d: r(-14, 22), st: r(16, 24) }); } }
    for (const q of roeg) { q.t += dt; q.y -= 46 * dt; q.x += q.d * dt; } roeg = roeg.filter(q => q.t < 3.2);
    for (const s of sommerfugle) { s.a += dt * s.v * .9; s.b += dt * s.v * 1.7; }
    if (slutT > 0 && S.tilstand === 'spil') { // gæsten går ind ad lågen, og så er det slut
      slutT -= dt; if (gaest) gaest.u = lerp(gaest.fra, 1, glid(clamp(1 - (slutT - .7) / (gaest.t0 - .7), 0, 1)));
      if (slutT <= 0) { slutT = 0; const ae = aebler(), s = t.slut[ae - 1]; S.slut(s[0], ae === 2 && antal() === JOB.length ? t.sjusk : s[1], t.fakta, { aebler: ae, kilde: KILDE }); opstil(); }
    }
  }

  // ---------- tegnet værktøj (samme flade stil som mågen)
  const rund = (c, x, y, w, h, rr) => { c.beginPath(); c.moveTo(x + rr, y); c.arcTo(x + w, y, x + w, y + h, rr); c.arcTo(x + w, y + h, x, y + h, rr); c.arcTo(x, y + h, x, y, rr); c.arcTo(x, y, x + w, y, rr); c.closePath(); };
  function pensel(c, x, y, k, farve, v = .5) { // spidsen af børsterne i (x, y), skaftet peger op til højre
    c.save(); c.translate(x, y); c.rotate(v); c.scale(k, k); c.fillStyle = 'rgba(20,30,34,.22)'; rund(c, -15, -27, 34, 32, 6); c.fill();
    c.fillStyle = farve; rund(c, -17, -30, 34, 32, 6); c.fill(); c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 1.6; c.beginPath(); for (const dx of [-8, 0, 8]) { c.moveTo(dx, -6); c.lineTo(dx, -24); } c.stroke();
    c.fillStyle = '#c3c9cd'; c.fillRect(-18, -43, 36, 14); c.fillStyle = '#9aa4ab'; c.fillRect(-18, -34, 36, 3); c.fillStyle = '#c98b4b'; rund(c, -7, -100, 14, 60, 7); c.fill(); c.fillStyle = '#a56f37'; c.beginPath(); c.arc(0, -90, 2.6, 0, 6.283); c.fill(); c.restore();
  }
  function hammer(c, x, y, k, loeft, stor) { // (x, y) er der, hvor hovedet rammer. loeft 0-1: hvor højt den er løftet. stor: mukkerten
    const L = stor ? 104 : 86, hw = stor ? 46 : 20, hh = stor ? 58 : 42; c.save(); c.translate(x, y); c.scale(k, k); c.translate(L, -hh * .55); c.rotate(loeft * (stor ? .62 : .85)); c.translate(-L, hh * .55);
    c.fillStyle = '#c98b4b'; rund(c, -2, -hh * .55 - 6, L + 8, 12, 6); c.fill(); c.fillStyle = '#a56f37'; rund(c, L - 30, -hh * .55 - 7, 38, 14, 7); c.fill();
    if (stor) { c.fillStyle = '#b9824a'; rund(c, -hw / 2, -hh, hw, hh, 9); c.fill(); c.fillStyle = '#8f5f31'; c.fillRect(-hw / 2, -hh + 9, hw, 6); c.fillRect(-hw / 2, -15, hw, 6); }
    else { c.fillStyle = '#5b6770'; rund(c, -hw / 2, -hh, hw, hh, 5); c.fill(); c.fillStyle = '#7d8a93'; c.fillRect(-hw / 2, -hh + 5, hw, 5); c.fillStyle = '#3f4a52'; c.fillRect(-hw / 2 - 2, -7, hw + 4, 7); }
    c.restore();
  }
  function soem(c, x, y, k, s) { // et søm, der stikker op. Bøjet: det hælder og knækker. Inde: kun hovedet ses
    c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round';
    if (s.inde) { c.fillStyle = s.boejet ? '#6e7479' : '#aeb6bc'; c.beginPath(); c.ellipse(s.boejet ? 5 : 0, 0, 7, 3.2, s.boejet ? .5 : 0, 0, 6.283); c.fill(); c.restore(); return; }
    c.strokeStyle = '#59646c'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(0, 0); if (s.boejet) { c.lineTo(1, -11); c.lineTo(12, -19); } else c.lineTo(0, -26); c.stroke();
    c.fillStyle = '#c9d1d6'; c.beginPath(); if (s.boejet) c.ellipse(13, -20, 8.5, 3.6, .75, 0, 6.283); else c.ellipse(0, -27, 9, 3.6, 0, 0, 6.283); c.fill(); c.restore();
  }
  function pael(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = 'rgba(20,30,34,.25)'; c.beginPath(); c.ellipse(4, 1, 17, 6, 0, 0, 6.283); c.fill(); c.fillStyle = '#b9824a'; rund(c, -10, -52, 20, 54, 4); c.fill(); c.fillStyle = '#d9a366'; c.beginPath(); c.ellipse(0, -52, 10, 4.2, 0, 0, 6.283); c.fill(); c.fillStyle = '#8f5f31'; c.fillRect(-10, -30, 20, 3); c.restore(); }
  function haand(c, x, y, k, tryk) { // en hånd, der viser, hvad man skal gøre. Pegefingerens spids i (x, y)
    c.save(); c.translate(x, y); c.scale(k * (tryk ? .88 : 1), k * (tryk ? .88 : 1)); c.rotate(-.3); c.fillStyle = '#FBF8F1'; c.strokeStyle = '#21352B'; c.lineWidth = 3.2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-8, 6); c.lineTo(-8, 36); c.quadraticCurveTo(-24, 30, -25, 46); c.lineTo(-25, 62); c.quadraticCurveTo(-25, 82, -5, 82); c.lineTo(13, 82); c.quadraticCurveTo(30, 82, 30, 64); c.lineTo(30, 46); c.quadraticCurveTo(30, 37, 21, 37); c.lineTo(8, 35); c.lineTo(8, 6); c.arc(0, 6, 8, 0, Math.PI, true); c.closePath(); c.fill(); c.stroke();
    if (tryk) { c.strokeStyle = 'rgba(251,248,241,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 4, 17, 3.6, 5.8); c.stroke(); } c.restore();
  }
  const vaerkK = () => clamp(U.sc * 2.6, .62, 1.5);

  // Det, der hører til det åbne arbejde: søm og hammer, de løse vinduer, pælene og mukkerten, klipperen
  function tegnArbejde(c) {
    const g = id(), k = vaerkK(), puls = rolig ? 1 : 1 + Math.sin(ur * 6) * .08;
    if (g === 'farve' && J.farve.valgt != null) { const p = tast ? paaSkaerm(J.farve.mark) : mus && (nede || !finger) ? mus : null; if (p) pensel(c, p[0], p[1], k, VAEG[J.farve.valgt] || '#f6f3ea'); }
    else if (g === 'tag' && J.tag.valgt != null) { const q = J.tag;
      for (const s of q.soem) { const [x, y] = paaSkaerm(tagPkt(s.u, .5)); if (!s.inde) { const naer = Math.abs(q.u - s.u) <= REN; c.strokeStyle = naer ? '#F2C230' : 'rgba(251,248,241,.75)'; c.lineWidth = naer ? 5 : 3; c.beginPath(); c.ellipse(x, y, 21 * k * (naer ? puls : 1), 9 * k * (naer ? puls : 1), -.12, 0, 6.283); c.stroke(); } soem(c, x, y, k, s); }
      if (q.soem.some(s => !s.inde)) { const [x, y] = paaSkaerm(tagPkt(q.u, .5)), loeft = q.slagT > 0 ? Math.abs(q.slagT - .1) / .1 : 1; c.fillStyle = 'rgba(20,30,34,.2)'; c.beginPath(); c.ellipse(x, y, 13 * k, 5 * k, -.12, 0, 6.283); c.fill(); hammer(c, x, y - (4 + 24 * loeft) * k, k, loeft * .9 + .1); } }
    else if (g === 'vin' && J.vin.valgt != null) { const q = J.vin, h = q.holdt;
      for (const o of q.los) { const [x0, x1] = VINX[o.k], [mx, my] = paaSkaerm(VINM[o.k]), w = (x1 - x0) * U.sc * .5, naer = o === h && vinAfst(o) <= klikR(); // hullet, vinduet skal i
        c.setLineDash(naer ? [] : [7, 6]); c.strokeStyle = naer ? '#7BC043' : o === h ? '#FBF8F1' : 'rgba(251,248,241,.6)'; c.lineWidth = naer ? 5 : 3; rund(c, mx - w * .62, my - w * .52, w * 1.24, w * 1.04, 7); c.stroke(); c.setLineDash([]); }
      for (const o of [...q.los.filter(o => o !== h), ...(h ? [h] : [])]) { const [mx, my] = VINM[o.k], st = o === h ? 1.07 : 1;
        if (o !== h) { const [sx, sy] = paaSkaerm([o.x, o.y + 96]); c.fillStyle = 'rgba(20,30,34,.22)'; c.beginPath(); c.ellipse(sx, sy, 92 * U.sc, 18 * U.sc, 0, 0, 6.283); c.fill(); }
        c.save(); c.translate(U.ox, U.oy); c.scale(U.sc, U.sc); c.translate(o.x, o.y); c.scale(st, st); c.translate(-mx, -my); if (o === h) { c.shadowColor = 'rgba(20,30,34,.4)'; c.shadowBlur = 14; c.shadowOffsetY = 8; } stykke(c, VINLAG[o.type], kasse(...VINX[o.k])); c.restore(); } }
    else if (g === 'ude') { const q = J.ude;
      q.maal.forEach((m, n) => { const [x, y] = paaSkaerm(m.p); pael(c, x, y, k * .95); if (n) return; const R = Math.max(30, 40 * k), a0 = 2.2, a1 = 2.2 + 5.03, v = u => a0 + (a1 - a0) * Math.min(1, u / OVER), ty = y - 46 * k; // måleren om pælen: grå, gul, grøn, rød
        c.lineCap = 'butt'; c.lineWidth = 9; for (const [u0, u1, f] of [[0, SVAG, 'rgba(251,248,241,.55)'], [SVAG, GROEN, '#F2C230'], [GROEN, 1, '#5BB23C'], [1, OVER, '#D9442E']]) { c.strokeStyle = f; c.beginPath(); c.arc(x, ty, R, v(u0), v(u1)); c.stroke(); }
        c.strokeStyle = 'rgba(20,30,34,.45)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, ty, R + 5.5, a0, a1); c.stroke(); c.beginPath(); c.arc(x, ty, R - 5.5, a0, a1); c.stroke();
        const gg = q.holder ? q.g : 0, a = v(gg); c.strokeStyle = '#21352B'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + Math.cos(a) * (R - 11), ty + Math.sin(a) * (R - 11)); c.lineTo(x + Math.cos(a) * (R + 9), ty + Math.sin(a) * (R + 9)); c.stroke();
        const ryst = q.holder && q.g > 1 && !rolig ? Math.sin(ur * 60) * 3 : 0, loeft = q.holder ? Math.min(1.1, q.g) : q.bankT > 0 ? 0 : .22 + (rolig ? 0 : Math.sin(ur * 3) * .04); hammer(c, x + ryst, ty - (3 + 16 * loeft) * k, k * .82, loeft + .05, true); }); }
  }
  // Klipperen med gnomen bag: den lille figur går med og holder i styret
  function tegnKlipper(c) {
    const q = J.have, f = S.fig[S.hvem], R = RIG[S.hvem], [x, y] = paaSkaerm(q.pos), sc = U.sc, vend = q.ret > 0 ? -1 : 1, gs = 290 * sc / R.h, gx = x + vend * 118 * sc, gy = y + 26 * sc, hx = x + vend * 55 * sc, hy = y - 62 * sc;
    f.ben = true; f.gang = q.gang ? .8 : 0; f.kig = [-vend * .5, .3]; f.greb = [[hx + 7 * sc, hy], [hx - 7 * sc, hy]];
    f.tegn(c, gx, gy - (R.saal - R.hofte) * gs, gs, 'krop');
    if (klar('have-plaene')) { const [, , w, h] = LAG['have-plaene'], b = (rolig || !q.gang ? 0 : Math.sin(ur * 40) * 1.2) * sc; c.save(); c.translate(x, y + b); c.scale(vend * sc * 1.12, sc * 1.12); c.drawImage(B['have-plaene'], -w * .44, -h * .56, w, h); c.restore(); }
    f.tegn(c, gx, gy - (R.saal - R.hofte) * gs, gs, 'arme');
  }
  function tegnMaage(c) { // hvid krop, grå vinger med sorte spidser, gult næb
    const u = maage.fase === 'ind' ? glid(Math.min(1, maage.t / 1.3)) : maage.fase === 'vaek' ? 1 + glid(Math.min(1, maage.t / 1.2)) : 1, flyver = maage.fase !== 'sidder';
    const k = maageK(), [sx, sy] = maageSted(), slagV = flyver ? Math.sin(ur * 16) : 0, vip = flyver ? 0 : Math.sin(ur * 3) * 1.5 * k; // flyver ind fra højre og ud til venstre
    const x = u <= 1 ? lerp(omr.x + omr.w + 70 * k, sx, u) : lerp(sx, omr.x - 70 * k, u - 1), y = u <= 1 ? lerp(sy - 150 * k, sy, u) - Math.sin(u * Math.PI) * 50 * k : sy - (u - 1) * 190 * k - Math.sin((u - 1) * Math.PI) * 30 * k;
    c.save(); c.translate(x, y + vip); c.scale(u > 1 ? k : -k, k);
    c.fillStyle = '#fbfaf4'; c.beginPath(); c.ellipse(0, -16, 27, 15, -.12, 0, 6.283); c.fill(); c.beginPath(); c.arc(22, -31, 11, 0, 6.283); c.fill();
    c.fillStyle = '#9aa4ab'; c.beginPath(); if (flyver) { c.moveTo(-14, -20); c.quadraticCurveTo(-4, -50 - slagV * 26, 6 - slagV * 6, -68 - slagV * 30); c.quadraticCurveTo(14, -40, 12, -20); } else { c.moveTo(-28, -18); c.quadraticCurveTo(-8, -34, 14, -22); c.quadraticCurveTo(-2, -8, -34, -8); } c.closePath(); c.fill();
    c.fillStyle = '#2a2d30'; c.beginPath(); if (flyver) { c.moveTo(6 - slagV * 6, -68 - slagV * 30); c.lineTo(1, -52 - slagV * 22); c.lineTo(11, -54 - slagV * 20); } else { c.moveTo(-38, -7); c.lineTo(-24, -15); c.lineTo(-22, -8); } c.closePath(); c.fill();
    c.fillStyle = '#eeb021'; c.beginPath(); c.moveTo(31, -33); c.lineTo(46, -28); c.lineTo(31, -25); c.closePath(); c.fill(); c.fillStyle = '#1d2023'; c.beginPath(); c.arc(25, -34, 2, 0, 6.283); c.fill();
    if (!flyver) { c.strokeStyle = '#e39a2b'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-4, -3); c.lineTo(-4, 4); c.moveTo(6, -3); c.lineTo(6, 4); c.stroke(); }
    c.restore();
    if (maage.fase === 'sidder') { const v = 1 - maage.t / SIDDER; c.strokeStyle = 'rgba(20,30,34,.35)'; c.lineWidth = 6.5; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - 22 * k, Math.max(40, 58 * k), -1.571, -1.571 + 6.283 * v); c.stroke(); c.strokeStyle = v < .35 ? '#F2C230' : 'rgba(251,248,241,.95)'; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y - 22 * k, Math.max(40, 58 * k), -1.571, -1.571 + 6.283 * v); c.stroke(); }
  }
  // Hånden, der viser bevægelsen, første gang man står med et værktøj
  function tegnVink(c) {
    const g = id(); if (laert[g] || nede || tast || !iGang(g) || glider) return; const k = clamp(S.W / 520, .62, 1), pp = (a, b, u) => paaSkaerm([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]);
    if (g === 'farve') { const u = (ur % 2.2) / 2.2, v = u < .5 ? glid(u * 2) : glid(2 - u * 2), [x, y] = pp([790, 855], [1560, 745], v); haand(c, x, y, k, true); }
    else if (g === 'tag') { const q = J.tag, s = q.soem.find(o => !o.inde); if (!s) return; const [x, y] = paaSkaerm(tagPkt(s.u, .5)), naer = Math.abs(q.u - s.u) <= REN * 1.5; haand(c, x + 16 * k, y + 22 * k, k, naer); }
    else if (g === 'vin') { const o = J.vin.los[0]; if (!o) return; const u = (ur % 1.9) / 1.9, [x, y] = pp([o.hx, o.hy], VINM[o.k], glid(clamp(u * 1.5 - .15, 0, 1))); haand(c, x, y + 10 * k, k, u > .1 && u < .82); }
    else if (g === 'ude') { const m = J.ude.maal[0]; if (!m) return; const [x, y] = paaSkaerm(m.p), u = ur % 1.7; haand(c, x + 44 * k, y + 6 * k, k, u < 1.05); }
    else if (g === 'have' && J.have.fremme && !J.have.helt) { const p = J.have.pos, u = (ur % 1.8) / 1.8, [x, y] = pp([p[0] + 60, p[1] + 20], [p[0] + 560, p[1] - 40], glid(clamp(u * 1.3, 0, 1))); haand(c, x, y, k, true); }
  }

  function tegn(c) {
    if (glider) c.drawImage(hele, U.ox, U.oy, BW * U.sc, BH * U.sc);
    else { if (snavset) tegnBillede(); liveL.forEach((f, i) => { c.save(); c.translate(U.ox, U.oy); c.scale(U.sc, U.sc); f(c); c.restore(); c.drawImage(lagK[i + 1], 0, 0, S.W, S.H); }); }
    const spil = S.tilstand === 'spil', arb = spil && slutT <= 0, sc = U.sc;
    if (S.tilstand !== 'start') {
      if (V.have.has('have-baal')) { // et lille bål og røgen fra det
        const [x, y] = paaSkaerm(P.baal), fl = rolig ? 1 : 1 + Math.sin(S.ur * 13) * .1 + Math.sin(S.ur * 7.3) * .08;
        for (const [f, k, dx] of [['#f08a3c', 1, 0], ['#f7c948', .58, Math.sin(S.ur * 9) * 2.5]]) { c.fillStyle = f; c.beginPath(); c.moveTo(x - 9 * sc * k, y - 4 * sc); c.bezierCurveTo(x - 26 * sc * k, y - 30 * sc * k, x - 6 * sc * k, y - 44 * sc * k, x + dx * sc, y - 76 * sc * k * fl); c.bezierCurveTo(x + 6 * sc * k, y - 44 * sc * k, x + 26 * sc * k, y - 30 * sc * k, x + 9 * sc * k, y - 4 * sc); c.closePath(); c.fill(); }
        for (const q of roeg) { const [qx, qy] = paaSkaerm([q.x, q.y - 70]); const rr = (q.st + q.t * 16) * sc, gr = c.createRadialGradient(qx, qy, 0, qx, qy, rr); gr.addColorStop(0, 'rgba(238,236,230,.5)'); gr.addColorStop(1, 'rgba(238,236,230,0)'); c.globalAlpha = Math.sin(Math.min(1, q.t / 3.2) * Math.PI); c.fillStyle = gr; c.beginPath(); c.arc(qx, qy, rr, 0, 6.283); c.fill(); } c.globalAlpha = 1;
      }
      if (V.have.has('have-blomster') && !rolig) for (const s of sommerfugle) { // sommerfugle over bedene
        const [x, y] = paaSkaerm([P[s.om][0] + Math.cos(s.a) * 150 + Math.cos(s.b) * 40, P[s.om][1] - 50 + Math.sin(s.a * 1.3) * 34 + Math.sin(s.b) * 16]), v = Math.abs(Math.sin(S.ur * 13 + s.a)) * .8 + .2, st = Math.max(3.2, 15 * sc);
        c.fillStyle = s.f; c.beginPath(); c.moveTo(x, y); c.lineTo(x - st * v, y - st * .9); c.lineTo(x - st * v * .8, y + st * .5); c.closePath(); c.moveTo(x, y); c.lineTo(x + st * v, y - st * .9); c.lineTo(x + st * v * .8, y + st * .5); c.closePath(); c.fill();
      }
    }
    if (S.tilstand === 'start') return;
    const makker = S.hvem === 'a' ? 'l' : 'a', f = S.fig[S.hvem], klipper = arb && (id() === 'have' && J.have.fremme || J.have.parker);
    if (arb) tegnArbejde(c);
    if (klat) { const [x, y] = paaSkaerm(klat.p), k = Math.max(.6, sc * 1.8); c.fillStyle = '#fbfaf4'; c.beginPath(); for (const [dx, dy, rr] of [[0, 0, 17], [13, 7, 10], [-12, 9, 9], [5, 20, 8], [-3, 30, 5]]) { c.moveTo(x + (dx + rr) * k, y + dy * k); c.arc(x + dx * k, y + dy * k, rr * k, 0, 6.283); } c.fill(); }
    if (gaest) { // gæsten på vejen, med kufferten i hånden
      const g = S.fig[makker], R = RIG[makker], [x, y] = paaSkaerm(paaVej(gaest.u)), gs = 300 * sc / R.h, gaar = spil && (slutT <= 0 ? !S.pause : gaest.u < .995); g.ben = true; g.gang = gaar ? .9 : 0; g.kig = [-.4, -.2]; if (!gaar && !g.vink) g.vink = 1.5;
      c.fillStyle = 'rgba(20,30,34,.22)'; c.beginPath(); c.ellipse(x, y, 60 * sc, 16 * sc, 0, 0, 6.283); c.fill(); g.tegn(c, x, y - (R.saal - R.hofte) * gs, gs);
      c.fillStyle = '#8f5f31'; rund(c, x + 52 * sc, y - 92 * sc, 58 * sc, 44 * sc, 6 * sc); c.fill(); c.strokeStyle = '#6d4520'; c.lineWidth = Math.max(1.5, 5 * sc); c.beginPath(); c.arc(x + 81 * sc, y - 92 * sc, 11 * sc, Math.PI, 0); c.stroke(); }
    if (klipper) tegnKlipper(c);
    for (const g of gnister) { if (g.t < 0) continue; const [x, y] = paaSkaerm([g.x, g.y]), k = 1 - g.t / g.liv, st = Math.max(2.5, g.st * sc * 1.6) * Math.sin(k * Math.PI) ** .6; c.fillStyle = g.f; c.globalAlpha = Math.min(1, k * 2.4); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .7854 + g.t * 3, l = i % 2 ? st * .34 : st; c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } c.closePath(); c.fill(); } c.globalAlpha = 1;
    if (arb && maage) tegnMaage(c);
    if (arb) tegnVink(c);
    // figuren står nederst til venstre med værktøjet i hånden og gør bevægelsen med
    if (klipper) return; const s = figSkala(), bund = omr.y + omr.h, fx = omr.x + 18 + 393 * s, fy = bund + 60 * s + glid(duk) * 640 * s, g = id(); let vaerk = null; f.ben = false; f.gang = 0; f.greb = null;
    if (arb) {
      const p = tast && g === 'farve' ? paaSkaerm(J.farve.mark) : mus || [omr.x + omr.w / 2, omr.y + omr.h / 2], nx = clamp((p[0] - omr.x) / omr.w * 2 - 1, -1, 1), ny = clamp((p[1] - omr.y) / omr.h * 2 - 1, -1, 1); f.kig = [clamp(.35 + nx * .5, -.2, 1), clamp(-.35 + ny * .3, -.8, .1)];
      const hx = fx + 390 * s, hy = fy - 400 * s, dyk = slagFig > 0 ? Math.sin(slagFig / .25 * Math.PI) * 130 * s : 0;
      if (g === 'farve' && J.farve.valgt != null) { vaerk = ['pensel', hx + nx * 80 * s, hy + ny * 70 * s]; }
      else if (g === 'tag' && J.tag.valgt != null) vaerk = ['hammer', hx - 30 * s, hy + 20 * s + dyk];
      else if (g === 'ude' && J.ude.maal.length && duk < .05) vaerk = ['mukkert', hx - 20 * s, hy + 60 * s - Math.min(1.1, J.ude.holder ? J.ude.g : 0) * 150 * s + dyk];
      else if (g === 'vin' && J.vin.holdt) f.greb = [[fx + 270 * s, fy - 560 * s + ny * 40 * s], [fx - 250 * s, fy - 560 * s + ny * 40 * s]];
      if (vaerk) f.greb = [[vaerk[1], vaerk[2]], null];
    } else f.kig = [.45, -.3];
    c.save(); c.beginPath(); c.rect(omr.x, omr.y, omr.w, omr.h); c.clip(); f.tegn(c, fx, fy, s);
    if (vaerk) { const k = s * 3.1, [n, x, y] = vaerk; if (n === 'pensel') pensel(c, x - 4 * k, y - 26 * k, k * .9, VAEG[J.farve.valgt] || '#f6f3ea', -.35 + (nede ? Math.sin(ur * 9) * .12 : 0)); else { const st = n === 'mukkert'; c.save(); c.translate(x, y); c.scale(-1, 1); hammer(c, -(st ? 104 : 86) * k, (st ? 32 : 23) * k, k, slagFig > 0 ? -.25 : st ? .15 + Math.min(1, J.ude.g) * .45 : .3, st); c.restore(); } }
    c.restore();
  }

  // ---------- til prøvespilleren (?proeve): ned, flyt og op er de samme, som fingeren bruger. spol kører spillet uden at tegne
  if (/[?&]proeve\b/.test(location.search)) window.__sommerhus = {
    info: () => ({ tid, aktiv: id(), i: aktiv, tilstand: S.tilstand, slutter: slutT > 0, stand: JOB.map(g => stand(g.id)), antal: antal(), paene: paene(), aebler: aebler(), daek: [J.farve.daek, J.have.daek], glider,
      tag: { u: J.tag.u, ret: J.tag.ret, slagT: J.tag.slagT, soem: J.tag.soem.map(s => ({ u: s.u, inde: s.inde, boejet: s.boejet })) }, vin: J.vin.los.map(o => ({ k: o.k, fra: paaSkaerm([o.x, o.y]), til: paaSkaerm(VINM[o.k]), holdt: J.vin.holdt === o, hjemme: !o.t })), skaeve: V.vinSk.map((q, k) => q && paaSkaerm(VINM[k])),
      ude: { g: J.ude.g, n: J.ude.maal.length, holder: J.ude.holder, bankT: J.ude.bankT }, klipper: paaSkaerm(J.have.pos), mark: paaSkaerm(J.farve.mark), fokus: document.activeElement && (document.activeElement.className || document.activeElement.tagName), plaene: V.plaene, maage: maage && maage.fase === 'sidder' ? (() => { const [x, y] = maageSted(); return [x, y - 22 * maageK()]; })() : null, klat: klat && paaSkaerm(klat.p), sc: U.sc }),
    mangler: g => { const q = J[g], l = q.mangler || []; if (g === 'farve') { const [lx, ly] = LAG.vaeg; return l.map(i => paaSkaerm([lx + (i % MW + .5) * 8, ly + (Math.floor(i / MW) + .5) * 8])); } const [lx, ly, lw, lh] = LAG['have-ukrudt']; return l.map(i => paaSkaerm([lx + (i % GW + .5) / GW * lw, ly + (Math.floor(i / GW) + .5) / GH * lh])); },
    paaGraes: (x, y) => paaGraes(...iBillede([x, y])), paa: paaSkaerm, ned: (x, y) => { mus = [x, y]; nede = true; ned(x, y); }, flyt: (x, y, dt) => { mus = [x, y]; if (nede) flyt(x, y, dt); }, op: () => { if (nede) { nede = false; op(); } }, vaelg: (i, j) => { if (aktiv !== i) aabn(i); vaelg(i, j); }, aabn, jag: jagVaek, toer: toerAf, afslut: () => afslut(true),
    saetTid: v => { tid = v; }, spol: (n, bot, dt = 1 / 60) => { let i = 0; for (; i < n && S.tilstand === 'spil'; i++) { if (bot && slutT <= 0) bot(dt); trin(dt); } return i; },
    K: { TID, LAEG, REN, SKAEV, SVING, SVAG, GROEN, OVER, LOFT, KLIK, HAENG, FART, KLIP, PENSEL, ROLIG, VILD, SIDDER, MAAGE }
  };

  // Først det slidte hus. Resten hentes bagefter, mens man læser startskærmen
  S.koer(FOERST.map(n => 'sommerhus/' + n)).then(() => { hent(SENERE.map(n => 'sommerhus/' + n), S.boks.dataset.v || 1).catch(() => {}); for (const n of SENERE) B[n].addEventListener('load', () => { snavset = true; }); });
})();
