// "Find vættelys" på vaettelysspil.html (da/en/de). Bygget om natten til 24/12-2026: kilder til billederne og prøvespillerne ligger i project-files, spilunivers/kilde/vaettelys/.
// Man går langs vandkanten, og stranden glider forbi. Tryk på det, der ligner et vættelys: det bliver samlet op og vendt i hånden.
// Tørre ligner vættelys, pinde, muslingeskår og aflange sten hinanden. Når en bølge har været oppe over stenene, står honningfarven frem et øjeblik.
(() => {
  const { lav, RIG, B, clamp, lerp, glid, r, valg, rolig, sprog } = SpilFaelles;
  const ROD = document.currentScript.src.replace(/vaettelysspil\.js.*/, 'images/spil/strand/');
  const T = {
    da: {
      slut: n => `${n} vættelys`, slutS: n => `${n} vættelys og et søpindsvin`, fandt: (v, k, s) => (v ? `Du fandt ${v} vættelys` : 'Du fandt ingen vættelys denne gang') + (k ? `, og ${k === 1 ? 'et' : k} af dem var ${k === 1 ? 'knækket' : 'knækkede'}` : '') + '.' + (s ? (v ? ' Og så fandt du det forstenede søpindsvin!' : ' Men du fandt det forstenede søpindsvin!') : v ? ' Sidst på stranden lå der også et forstenet søpindsvin.' : ' Kig der, hvor bølgen lige har været.'), rekord: 'Det er dit bedste indtil nu.', bedst: n => `Dit bedste indtil nu er ${n}.`,
      navn: { hel: 'Et vættelys', knaek: 'Et knækket vættelys', pind: 'En pind', skaar: 'Et muslingeskår', aflang: 'En aflang sten', sten: 'En sten', musling: 'En blåmusling', hjerte: 'En hjertemusling', soe: 'Et forstenet søpindsvin!' }, vej: 'Så langt er du nået',
      fakta: ['Vættelyset sad inde i spidsen af en blæksprutte med ti arme. Den levede, da der var dinosaurer.', 'Vættelys kan ikke brænde. De har fået navnet, fordi de ligner små lys, og vætter er små væsner i gamle sagn.', 'I gamle dage troede man, at forstenede søpindsvin var faldet ned fra himlen. De blev kaldt tordensten.', 'Isen førte vættelysene med sig under istiden. Derfor kan man finde dem på Askø og Lilleø, hvis man kigger godt efter.', 'Man troede engang, at et vættelys kunne beskytte huset mod lynet.']
    },
    en: {
      slut: n => `${n} ${n === 1 ? 'belemnite' : 'belemnites'}`, slutS: n => `${n} ${n === 1 ? 'belemnite' : 'belemnites'} and a sea urchin`, fandt: (v, k, s) => (v ? `You found ${v} ${v === 1 ? 'belemnite' : 'belemnites'}` : 'You found no belemnites this time') + (k ? `, and ${k === 1 ? 'one' : k} of them ${k === 1 ? 'was' : 'were'} broken` : '') + '.' + (s ? (v ? ' And you found the fossil sea urchin!' : ' But you found the fossil sea urchin!') : v ? ' There was a fossil sea urchin near the end of the beach too.' : ' Look where the wave has just been.'), rekord: 'That is your best so far.', bedst: n => `Your best so far is ${n}.`,
      navn: { hel: 'A belemnite', knaek: 'A broken belemnite', pind: 'A stick', skaar: 'A piece of mussel shell', aflang: 'A long stone', sten: 'A stone', musling: 'A mussel', hjerte: 'A cockle', soe: 'A fossil sea urchin!' }, vej: 'How far you have walked',
      fakta: ['The belemnite sat inside the tip of a squid-like animal with ten arms. It lived at the time of the dinosaurs.', 'In Danish they are called “vættelys”, wight candles. They look like small candles, and wights are little beings in old tales.', 'People once believed that fossil sea urchins had fallen from the sky. They called them thunderstones.', 'The ice carried the belemnites along during the ice age. That is why you can find them on Askø and Lilleø if you look closely.', 'People once believed that a belemnite could protect the house from lightning.']
    },
    de: {
      slut: n => `${n} ${n === 1 ? 'Donnerkeil' : 'Donnerkeile'}`, slutS: n => `${n} ${n === 1 ? 'Donnerkeil' : 'Donnerkeile'} und ein Seeigel`, fandt: (v, k, s) => (v ? `Du hast ${v} ${v === 1 ? 'Donnerkeil' : 'Donnerkeile'} gefunden` : 'Du hast diesmal keinen Donnerkeil gefunden') + (k ? `, ${k === 1 ? 'einer' : k} davon ${k === 1 ? 'war' : 'waren'} zerbrochen` : '') + '.' + (s ? (v ? ' Und du hast den versteinerten Seeigel gefunden!' : ' Aber du hast den versteinerten Seeigel gefunden!') : v ? ' Am Ende des Strands lag auch ein versteinerter Seeigel.' : ' Schau dorthin, wo die Welle gerade war.'), rekord: 'Das ist dein bestes Ergebnis bisher.', bedst: n => `Dein bestes Ergebnis bisher: ${n}.`,
      navn: { hel: 'Ein Donnerkeil', knaek: 'Ein zerbrochener Donnerkeil', pind: 'Ein Stock', skaar: 'Eine Muschelscherbe', aflang: 'Ein länglicher Stein', sten: 'Ein Stein', musling: 'Eine Miesmuschel', hjerte: 'Eine Herzmuschel', soe: 'Ein versteinerter Seeigel!' }, vej: 'So weit bist du gekommen',
      fakta: ['Der Donnerkeil saß in der Spitze eines Tintenfischs mit zehn Armen. Er lebte zur Zeit der Dinosaurier.', 'Auf Dänisch heißen sie „vættelys“, Wichtelkerzen, weil sie wie kleine Kerzen aussehen.', 'Früher glaubte man, versteinerte Seeigel seien vom Himmel gefallen. Man nannte sie Donnersteine.', 'Das Eis hat die Donnerkeile in der Eiszeit mitgebracht. Darum kann man sie auf Askø und Lilleø finden, wenn man genau hinschaut.', 'Früher glaubte man, ein Donnerkeil könne das Haus vor Blitzen schützen.']
    }
  }, t = T[sprog] || T.da;
  // Kilderne står i samme rækkefølge som fakta.
  const KILDER = [['Lex, belemnitter', 'https://lex.dk/belemnitter'], ['Lex, belemnitter', 'https://lex.dk/belemnitter'], ['GEUS, Danske forsteninger', 'https://data.geus.dk/pure-pdf/Kort%20fortalt%203%20-%20Danske%20forsteninger.pdf'], ['GEUS, Danske forsteninger', 'https://data.geus.dk/pure-pdf/Kort%20fortalt%203%20-%20Danske%20forsteninger.pdf'], ['GEUS, Danske forsteninger', 'https://data.geus.dk/pure-pdf/Kort%20fortalt%203%20-%20Danske%20forsteninger.pdf']];
  const MELODI = { bpm: 84, mel: 'a4 . c5 . e5 . d5 c5 a4 . . . g4 . a4 . c5 . d5 . e5 . . . g5 . e5 . d5 . c5 a4 c5 . . . d5 . c5 . a4 . g4 . a4 . . . . . - .', bas: 'a2 . . . e3 . . . a2 . . . e3 . . . f2 . . . c3 . . . g2 . . . d3 . . . a2 . . . e3 . . . a2 . . . . . . .' };

  // ---------- Tallene, der bestemmer sværhedsgraden (målt med prøvespillerne i kilde/vaettelys/bot.js)
  const GANG = 54;            // så mange sekunder går man. Med afslutningen varer missionen under et minut
  const FART = .92;           // enheder i sekundet. En enhed (U) er ca. en stens bredde
  const LAENGDE = GANG * FART;
  const BRED = 5.2;           // strandens bredde fra vandkanten, i enheder
  const HAV = .95;            // havstriben, når vandet ligger stille
  const ANTAL = 20;           // vættelys på hele turen
  const NARRE = [16, 13, 21]; // pinde, muslingeskår og aflange sten
  const AEBLER = [6, 14];     // så mange point giver 2 og 3 æbler. Et vættelys er 1 point, søpindsvinet 3
  const T_LOEFT = .22, T_VEND = .5, T_RIGTIG = .2, T_FORKERT = .95, T_FEST = 2.0; // i hånden: løft, vend, og så dommen. Et forkert gæt koster altså 1,7 sekund, et rigtigt 0,9
  // Bølgerne: én hver PERIODE sekunder. Hver tredje er stor og når hele stranden. Den sidste store kommer, lige før turen er slut.
  const PERIODE = 6.4, IND = 1.3, UD = 1.9, HOLDER = .9, TOERRER = 1.3, NAA = [2.5, 3.4, 5.7], SIDSTE = GANG - 6.2;

  // ---------- Arket (images/spil/strand/ting.webp og ting-vaad.webp, lavet af kilde/vaettelys/ark.py): 48 felter a 224 px, 3 arkenheder brede
  const FELT = 224, KOL = 8, CW = 3;
  const slagsAf = nr => nr < 16 ? 'sten' : nr < 22 ? 'aflang' : nr < 26 ? 'pind' : nr < 30 ? 'skaar' : nr < 36 ? 'hel' : nr < 42 ? 'knaek' : nr < 44 ? 'soe' : nr < 46 ? 'musling' : 'hjerte';
  // halv længde og halv bredde i arkenheder
  const HL = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.22, 1.05, 1.25, .95, 1.12, 1, 1.15, .95, 1.25, .8, 1.1, .9, 1.2, .8, 1.3, 1.05, 1.36, 1.1, 1.24, .98, .6, .55, .52, .68, .54, .48, .95, .95, .95, .95, .6, .5];
  const HB = nr => nr < 16 ? .85 : nr < 22 ? .3 : nr < 26 ? .14 : nr < 30 ? .24 : nr < 42 ? .2 : nr < 44 ? .9 : nr < 46 ? .6 : .5;
  const STEN = [0, 1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 0, 1, 2, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 4]; // den lyserøde stribede (9) lignede stof og er ikke med, den grå stribede (4) er sjælden
  const erFund = q => q.slags === 'hel' || q.slags === 'knaek';
  // nærbilledet (naer.webp): 8 felter a 256 px og søpindsvinet i 512 px
  const naerFelt = q => q.slags === 'hel' ? (q.nr - 30) >> 1 : q.slags === 'knaek' ? 3 + ((q.nr - 36) >> 1) : q.slags === 'pind' ? 6 : q.slags === 'skaar' ? 7 : -1;

  let W = 0, H = 0, U = 60, ligger = true, o0 = 0, synlig = 12, kam = 0, tid = 0, ting = [], boelger = [], nrB = 0;
  let haand = null, flyver = [], smidt = [], glimt = [], ringe = [], draaber = [], spor = [], skridt = 0;
  let soe = null, visT = -1, set = false, antalV = 0, antalK = 0, soeFundet = false, bedst = 0, faktaNr = Math.floor(Math.random() * 5), efter = 0, mus = null, tast = null, taster = {}, festT = 0, sidst = null;
  const S = lav({ start, trin, tegn, maal, forfra, melodi: Mission.til && MELODI }), elPoint = S.$('.spil-point b');
  const makker = () => S.hvem === 'a' ? 'l' : 'a';

  // ---------- Det, siden skal have, som de fælles filer ikke har: stregen, der viser, hvor langt man er (ligger i rækken øverst mellem tælleren og lydknappen), og de nye billeder af fundene
  const stil = document.createElement('style');
  stil.textContent = `.spil-strand .spil-tid{display:none}.spil-strand .spil-regler{flex-wrap:wrap;justify-content:center;row-gap:6px}
.spil-strand .vaet-ikon{background:url(${ROD}ikoner.webp?v=1) 0 0/200% auto no-repeat}.spil-strand .vaet-ikon.s{background-position:100% 0}
.spil-point .vaet-ikon.s{width:34px;height:34px;margin:0 -8px 0 4px}
.spil-hud>.vl-vej{flex:1 1 0;min-width:36px;max-width:260px;margin:0 auto;padding:0 12px;background:none;box-shadow:none;border-radius:0}
.vl-vej div{flex:1;height:4px;border-radius:4px;background:rgba(251,248,241,.9);box-shadow:0 1px 4px rgba(20,41,60,.25);position:relative}
.vl-vej i{position:absolute;top:50%;left:0;width:12px;height:12px;margin:-9px;border-radius:50%;background:#B23425;border:3px solid #FBF8F1;box-sizing:content-box;box-shadow:0 1px 5px rgba(20,41,60,.35)}
.vl-vej.l i{background:#5E9A3A}.vl-vej u{position:absolute;right:-3px;top:50%;width:6px;height:14px;margin-top:-7px;border-radius:3px;background:rgba(251,248,241,.9)}`;
  document.head.append(stil);
  const vej = document.createElement('div'); vej.className = 'vl-vej'; vej.setAttribute('role', 'img'); vej.setAttribute('aria-label', t.vej); vej.innerHTML = '<div><u></u><i></i></div>'; S.$('.spil-lyd').before(vej); const vejPrik = vej.querySelector('i');

  // ---------- Fra stranden til skærmen. u er langs stranden, v er fra vandkanten og op. Liggende skærm: man går mod højre. Stående: mod en selv.
  const X = (u, v) => ligger ? (u - kam) * U : o0 + v * U, Y = (u, v) => ligger ? o0 + v * U : (u - kam) * U;
  const tilStrand = (x, y) => ligger ? [x / U + kam, (y - o0) / U] : [y / U + kam, (x - o0) / U];
  const TL = 3; let fliser = new Map(), lp = 180, sandM = null, skygge = null, tmp = null;
  function maal() {
    W = S.W; H = S.H; ligger = W >= H; const kort = ligger ? H : W, lang = ligger ? W : H, d = S.dpr;
    U = Math.min(kort / (BRED + HAV), lang / 9.5); lp = Math.round(TL * U * d); U = lp / (TL * d); o0 = kort - BRED * U; synlig = lang / U;
    for (const f of fliser.values()) f.t.width = f.v.width = 0; fliser = new Map(); sandM = null; fp = null;
    const k = S.bag; if (k.width !== 2) { k.width = k.height = 2; } // det bageste lærred bruges ikke: sandet ligger i fliserne
  }
  // Figurerne: hele kroppen, øverst til venstre, lige under tælleren. Stenene glider ind under dem og er væk.
  // På højkant står de under start- og slutpanelet, hvis der er plads, og går op på deres plads, når turen begynder.
  const paneler = [S.$('.spil-start'), S.$('.spil-slut')];
  function underPanel() { const b = S.boks.getBoundingClientRect(); let u = 0; for (const p of paneler) if (p && !p.hidden) u = Math.max(u, p.getBoundingClientRect().bottom - b.top); return u; }
  function figMaal() {
    const panel = S.tilstand === 'start' || S.tilstand === 'slut', hv = S.tilstand === 'start' ? (Mission.til ? Mission.hvem : 'a') : S.hvem, an = hv === 'a' ? 'l' : 'a';
    let hoej = clamp(2.5 * U, 150, 250);
    if (!ligger && panel) { const u = underPanel(), plads = H - u - 26; if (u > 0 && plads >= 120) { hoej = Math.min(hoej, plads); const fod = Math.min(H - 12, u + 18 + hoej); return [{ n: an, x: W / 2 - .3 * hoej, fod: fod - .05 * hoej, h: hoej * .92 }, { n: hv, x: W / 2 + .3 * hoej, fod, h: hoej }]; } }
    const mk = ligger && H >= 560, fod = 66 + hoej, x = Math.max(.34 * hoej + 8, ligger ? 0 : o0 + .3 * U) + (mk ? .5 * hoej : 0), f = [{ n: hv, x, fod, h: hoej }];
    if (mk) f.unshift({ n: an, x: x - .52 * hoej, fod: fod - .13 * hoej, h: hoej * .86 });
    return f;
  }
  let fp = null;
  function figTrin(dt) { // figurerne glider hen til deres plads i stedet for at springe
    const m = figMaal(); if (!fp || fp.length !== m.length || fp.some((g, i) => g.n !== m[i].n)) { fp = m; return; }
    const k = Math.min(1, dt * 5); fp.forEach((g, i) => { g.x = lerp(g.x, m[i].x, k); g.fod = lerp(g.fod, m[i].fod, k); g.h = lerp(g.h, m[i].h, k); });
  }
  function figurer() { if (!fp) fp = figMaal(); return fp.map(g => { const R = RIG[g.n], s = g.h / R.h; return { n: g.n, x: g.x, y: g.fod - (R.saal - R.hofte) * s, s, fod: g.fod, h: g.h }; }); }
  function linse() { const f = figurer(), g = f[f.length - 1], R = clamp(.98 * U, 58, 100); return [Math.min(W - R - 10, g.x + .32 * g.h + R + 12), 70 + R, R, g]; }

  // ---------- Stranden: sten i bælter, vættelys med jævne mellemrum, og det, der ligner
  const nyTing = (nr, u, v, g, o = {}) => ({ nr, slags: slagsAf(nr), u, v, g, rot: r(0, 6.283), spejl: Math.random() < .5, z: Math.random(), gemt: 0, rad: CW * g * .78, ...o });
  const afst = (a, u, v) => Math.hypot(a.u - u, a.v - v);
  function strand() {
    ting = []; const kand = [], slut = LAENGDE + synlig + 1, vMin = -o0 / U - .3;
    const fri = (u, v, m) => kand.every(q => afst(q, u, v) > m);
    // vættelys: de første er hele, store og ligger tæt på vandet. Senere er de mindre, knækkede, halvt begravede og længere oppe
    for (let i = 0; i < ANTAL; i++) {
      const d = i / (ANTAL - 1), let_ = i < 3; let u, v, f = 0;
      do { u = lerp(6.2, LAENGDE + 2.2, d) + (i ? r(-.8, .8) : 0); v = let_ ? r(.7, 2.1) : i % 3 === 0 ? r(.4, 2.3) : i % 3 === 1 ? r(2.3, 3.5) : r(3.3, BRED - .35); } while (!fri(u, v, 1.0) && f++ < 40);
      const knaek = !let_ && Math.random() < .25 + .45 * d, fv = let_ ? 0 : Math.floor(r(0, 3)), nr = (knaek ? 36 : 30) + fv * 2 + Math.floor(r(0, 2));
      const q = nyTing(nr, u, v, (knaek ? lerp(.46, .40, d) : lerp(.43, .35, d)) + r(-.02, .02), { z: r(.3, .6), nrV: i });
      if (i >= 4 && !knaek && Math.random() < .2 + .45 * d) q.gemt = r(.3, .52) * (Math.random() < .5 ? 1 : -1); // kun spidsen eller kun den brede ende stikker frem
      kand.push(q);
    }
    // søpindsvinet: sidst på turen, halvt nede i sandet, så langt oppe, at kun den sidste store bølge når det
    { let u, v, f = 0; do { u = LAENGDE + r(3.6, 4.6); v = r(2.9, 4.3); } while (!fri(u, v, 1.2) && f++ < 40); soe = nyTing(42 + Math.floor(r(0, 2)), u, v, .40, { z: .2, gemt: r(.38, .46), rot: r(-.5, .5), rad: 1.2 }); kand.push(soe); }
    // det, der ligner: få i starten, flere og flere hen ad stranden
    NARRE.forEach((n, slag) => { for (let i = 0; i < n; i++) { let u, v, f = 0; do { u = lerp(8, slut - 2, Math.pow(Math.random(), .8)); v = r(.2, BRED - .25); } while (!fri(u, v, .85) && f++ < 40); const nr = [22, 26, 16][slag] + Math.floor(r(0, [4, 4, 6][slag])); kand.push(nyTing(nr, u, v, slag === 2 ? r(.33, .42) : r(.36, .46), { z: r(.3, .7) })); } });
    // sten i bælter: nogle steder næsten rent sand, andre steder ligger de tæt
    const sten = [], a = .86;
    for (let v = vMin; v < BRED + .6; v += a * .84) for (let u = -1 + (Math.round(v / a) & 1) * a * .5; u < slut + 1; u += a) {
      const taet = clamp(.52 + .30 * Math.sin(u * .23 + 1.3) + .22 * Math.sin(u * .61 + v * .5) + .12 * Math.sin(v * 1.1 + u * .09) + clamp(u / LAENGDE, 0, 1) * .12, .12, .95);
      if (Math.random() > taet) continue; const k = Math.random(), nr = k < .035 ? 44 + Math.floor(r(0, 2)) : k < .085 ? 46 + Math.floor(r(0, 2)) : STEN[Math.floor(r(0, STEN.length))];
      sten.push(nyTing(nr, u + r(-.32, .32) * a, v + r(-.32, .32) * a, nr >= 44 ? r(.2, .28) : lerp(.16, .40, Math.pow(Math.random(), 1.7))));
    }
    // en sten må ikke ligge oven på et fund. Sidst på turen må den dække lidt af det
    for (const q of sten) for (const m of kand) { const d = afst(q, m.u, m.v) || 1, fremme = erFund(m) || m.slags === 'soe', min = q.g * 1.05 + m.g * (fremme ? lerp(.55, .30, clamp(m.u / LAENGDE, 0, 1)) : .3) * (m.slags === 'soe' ? .9 : HB(m.nr) * 4); if (d < min) { q.u = m.u + (q.u - m.u) / d * min; q.v = m.v + (q.v - m.v) / d * min; } }
    ting = [...sten, ...kand].sort((p, q) => p.z - q.z); ting.forEach((q, i) => { q.id = i; });
  }
  // den synlige del af en ting, der er halvt begravet: [midtpunktets forskydning langs tingen, halv længde] i arkenheder
  const fremme = q => { if (!q.gemt) return [0, HL[q.nr]]; const hl = HL[q.nr], vis = 1 - Math.abs(q.gemt), l = hl * vis; return [(q.gemt > 0 ? 1 : -1) * (hl - l), l]; };
  const midte = q => { const [m] = fremme(q), k = m * q.g * U * (q.spejl && false ? -1 : 1); return [X(q.u, q.v) + Math.cos(q.rot) * k, Y(q.u, q.v) + Math.sin(q.rot) * k]; };

  // ---------- Bølgerne
  const nyBoelge = (t0, R, lille) => ({ t0, R, f1: r(0, 6.3), f2: r(0, 6.3), lille, lyd: false, gys: false });
  const profil = (b, u) => b.R * (1 + .07 * Math.sin(u * .8 + b.f1)) + .17 * Math.sin(u * 2.1 + b.f2) + .06 * Math.sin(u * 5.3 + b.f1);
  const frem = tau => tau < 0 ? 0 : tau < IND ? 1 - Math.pow(1 - tau / IND, 2.2) : tau < IND + UD ? 1 - Math.pow((tau - IND) / UD, 1.8) : 0;
  const hvile = u => .05 + .1 * Math.sin(S.ur * 1.3 + u * .7) + .05 * Math.sin(u * 2.3 - S.ur * .9);
  const front = u => { let f = hvile(u); for (const b of boelger) f = Math.max(f, frem(tid - b.t0) * profil(b, u)); return f; };              // hvor vandet står nu
  const vaadKant = (b, u) => (tid - b.t0 < IND ? frem(tid - b.t0) : 1) * profil(b, u);                                                       // hvor langt bølgen har gjort stenene våde
  const vaadAlfa = b => { const tau = tid - b.t0; return tau < 0 ? 0 : clamp(1 - (tau - IND - UD - HOLDER) / TOERRER, 0, 1); };
  const vaad = (u, v) => { let w = v < hvile(u) ? 1 : 0; for (const b of boelger) if (v < vaadKant(b, u)) w = Math.max(w, vaadAlfa(b)); return w; };   // 0 = tør, 1 = helt våd
  function boelgeplan() { boelger = [nyBoelge(-IND - UD - .2, 3.3, true)]; nrB = 0; const n = Math.floor(SIDSTE / PERIODE); for (let i = n; i >= 0; i--) boelger.push(nyBoelge(SIDSTE - i * PERIODE, NAA[(2 - i % 3 + 3) % 3])); }

  // ---------- Fliser: stranden tegnes i stykker a TL enheder, tør og våd, og lægges ind som hele billeder
  function forbered() {
    if (!sandM) { const i = B.bund || B['bund-smal']; sandM = S.ler.getContext('2d').createPattern(i, 'repeat'); }
    if (!skygge) { // en blød skygge af hvert felt, lavet én gang
      skygge = document.createElement('canvas'); const n = FELT / 2; skygge.width = KOL * n; skygge.height = 6 * n; const c = skygge.getContext('2d');
      for (let i = 0; i < 48; i++) { const x = i % KOL * n, y = (i / KOL | 0) * n; c.save(); c.beginPath(); c.rect(x, y, n, n); c.clip(); c.shadowColor = 'rgba(46,30,12,1)'; c.shadowBlur = 5; c.shadowOffsetX = 2000; c.drawImage(B.ting, i % KOL * FELT, (i / KOL | 0) * FELT, FELT, FELT, x - 2000, y, n, n); c.restore(); }
      tmp = document.createElement('canvas');
    }
  }
  function tegnTing(c, q, x, y, vaadt, kunSkygge) {
    const sz = CW * q.g * U, sx = q.nr % KOL * FELT, sy = (q.nr / KOL | 0) * FELT, ark = vaadt ? B['ting-vaad'] : B.ting, dx = U * .04, dy = U * .055;
    if (q.gemt) { // halvt begravet: tingen tegnes for sig, og den ene ende viskes blødt ud
      const n = Math.ceil(sz * S.dpr * 1.2), t = tmp.getContext('2d'); tmp.width = tmp.height = n; t.setTransform(n / (sz * 1.2), 0, 0, n / (sz * 1.2), n / 2, n / 2); const co = Math.cos(-q.rot), si = Math.sin(-q.rot);
      t.globalAlpha = .5; t.drawImage(skygge, sx / 2, sy / 2, FELT / 2, FELT / 2, -sz / 2 + dx * co - dy * si, -sz / 2 + dx * si + dy * co, sz, sz); t.globalAlpha = 1; t.drawImage(ark, sx, sy, FELT, FELT, -sz / 2, -sz / 2, sz, sz);
      const hl = HL[q.nr] * q.g * U, ret = q.gemt > 0 ? -1 : 1, kant = ret * hl * (1 - 2 * Math.abs(q.gemt)), gr = t.createLinearGradient(kant - ret * hl * .16, 0, kant + ret * hl * .2, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000');
      t.globalCompositeOperation = 'destination-out'; t.fillStyle = gr; t.fillRect(-sz, -sz, sz * 2, sz * 2); t.globalCompositeOperation = 'source-over';
      c.save(); c.translate(x, y); c.rotate(q.rot); c.drawImage(tmp, -sz * .6, -sz * .6, sz * 1.2, sz * 1.2); c.restore(); return;
    }
    c.save(); c.translate(x + dx, y + dy); c.rotate(q.rot); if (q.spejl) c.scale(1, -1); c.globalAlpha = vaadt ? .58 : .5; c.drawImage(skygge, sx / 2, sy / 2, FELT / 2, FELT / 2, -sz / 2, -sz / 2, sz, sz); c.restore();
    if (kunSkygge) return;
    c.save(); c.translate(x, y); c.rotate(q.rot); if (q.spejl) c.scale(1, -1); c.drawImage(ark, sx, sy, FELT, FELT, -sz / 2, -sz / 2, sz, sz); c.restore();
  }
  let bygget = 0; // den tørre og den våde udgave af en flise tegnes hver for sig og først, når de skal bruges, så der aldrig tegnes mere end nødvendigt i ét billede
  function tegnFlise(k, f, vaadt) {
    forbered(); bygget++; const d = S.dpr, w = ligger ? lp : Math.ceil(W * d), h = ligger ? Math.ceil(H * d) : lp, sk = U / 105, cv = vaadt ? f.v : f.t;
    cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.imageSmoothingQuality = 'medium';
    const ox = (ligger ? k * TL * U : 0) / sk, oy = (ligger ? 0 : k * TL * U) / sk; c.save(); c.scale(sk, sk); c.translate(-ox, -oy); c.fillStyle = sandM; c.fillRect(ox, oy, w / d / sk + 2, h / d / sk + 2); c.restore();
    if (vaadt) { c.globalCompositeOperation = 'multiply'; c.fillStyle = '#bda383'; c.fillRect(0, 0, w / d, h / d); c.globalCompositeOperation = 'source-over'; }
    for (const q of ting) { if (q.u + q.rad < k * TL || q.u - q.rad > (k + 1) * TL) continue; const a = (q.u - k * TL) * U, b = o0 + q.v * U; tegnTing(c, q, ligger ? a : b, ligger ? b : a, vaadt); }
    f[vaadt ? 'nytV' : 'nytT'] = false;
  }
  const flise = (k, vaadt) => { let f = fliser.get(k); if (!f) { f = { t: document.createElement('canvas'), v: document.createElement('canvas'), nytT: true, nytV: true }; fliser.set(k, f); } if (vaadt ? f.nytV : f.nytT) tegnFlise(k, f, vaadt); return f; };
  const fjern = q => { ting = ting.filter(p => p !== q); for (let k = Math.floor((q.u - q.rad) / TL); k <= Math.floor((q.u + q.rad) / TL); k++) { const f = fliser.get(k); if (f) f.nytT = f.nytV = true; } };

  function nulstil() { haand = null; visT = -1; set = false; flyver = []; smidt = []; glimt = []; ringe = []; draaber = []; spor = []; kam = 0; tid = 0; festT = 0; tast = null; taster = {}; for (const f of fliser.values()) f.nytT = f.nytV = true; strand(); boelgeplan(); for (const n of ['a', 'l']) { const g = S.fig[n]; g.ben = true; g.gang = 0; g.greb = null; g.peg = null; } }
  function forfra() { nulstil(); }
  function start() { nulstil(); antalV = antalK = 0; soeFundet = false; efter = 0; elPoint.textContent = 0; S.$('.spil-point .vaet-ikon.s')?.remove(); vej.classList.toggle('l', S.hvem === 'l'); vejPrik.style.left = '0%'; }

  // ---------- Tryk: det nærmeste, der ligger under fingeren, bliver samlet op
  function find(x, y, tol) {
    let bedst = null, bd = tol;
    for (const q of ting) {
      const px = X(q.u, q.v), py = Y(q.u, q.v); if (Math.abs(px - x) > U * 2 || Math.abs(py - y) > U * 2) continue;
      const [m, l] = fremme(q), co = Math.cos(q.rot), si = Math.sin(q.rot), ex = (x - px) / U, ey = (y - py) / U, lx = ex * co + ey * si - m * q.g, ly = -ex * si + ey * co, rund = q.slags === 'sten' || q.slags === 'musling' || q.slags === 'hjerte' || q.slags === 'soe';
      let d = rund ? Math.max(0, Math.hypot(lx, ly) - HL[q.nr] * q.g * (q.slags === 'soe' ? .9 : .7)) : Math.hypot(Math.max(0, Math.abs(lx) - l * q.g), Math.max(0, Math.abs(ly) - HB(q.nr) * q.g));
      d += q.slags === 'sten' ? .13 : rund ? .05 : 0; // ligger der noget aflangt lige ved siden af stenen, er det nok det, man mener
      if (d < bd || d === bd && bedst && q.z > bedst.z) { bd = d; bedst = q; }
    }
    return bedst;
  }
  function tryk(x, y, finger) {
    if (S.tilstand !== 'spil' || tid >= GANG) return false; if (haand) { ringe.push({ x, y, t: 0, nej: true }); return false; }
    const q = find(x, y, finger ? .34 : .24); if (!q) { ringe.push({ x, y, t: 0 }); return false; }
    const [mx, my] = midte(q), w = vaad(q.u, q.v); fjern(q); S.lyd('sten');
    haand = { q, t: 0, x0: mx, y0: my, vaadt: w > .5, rigtig: erFund(q), soe: q.slags === 'soe', sagt: false }; return true;
  }
  function dom() { // tingen er vendt: nu ses det, hvad det var
    const h = haand, hv = S.fig[S.hvem], an = S.fig[makker()]; h.sagt = true;
    if (h.soe) { soeFundet = true; festT = T_FEST; S.lyd('stor'); [523, 659, 784, 1047, 1319].forEach((f, i) => S.tone(f, .34 + i * .1, .6, .05)); hv.jubel(true, T_FEST); an.jubel(true, T_FEST); stjerner(...linse(), 26); }
    else if (h.rigtig) { S.lyd('find'); hv.jubel(false, .6); an.jubel(false, .5); stjerner(...linse(), 9); }
    else { S.tone(208, 0, .16, .05, 'triangle', 150); }
  }
  function stjerner(x, y, R, n) { if (rolig) return; for (let i = 0; i < n; i++) { const a = r(0, 6.3), k = r(.6, 1.5) * U; glimt.push({ x: x + Math.cos(a) * R * .7, y: y + Math.sin(a) * R * .7, vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: 0, s: r(.6, 1.2) }); } }
  function slip() { // hånden er fri igen
    const h = haand, [lx, ly] = h.soe ? [W / 2, H / 2] : linse(); haand = null;
    if (h.soe || h.rigtig) { flyver.push({ q: h.q, t: 0, x0: lx, y0: ly, soe: h.soe }); if (h.soe) { /* tælles ikke som vættelys, men ses ved tælleren */ } else { antalV++; if (h.q.slags === 'knaek') antalK++; } }
    else { smidt.push({ q: h.q, t: 0, x: lx, y: ly, vx: r(-1.6, -.6) * U, vy: -1.4 * U, rot: r(-6, 6) }); S.fig[S.hvem].kast = 1; }
  }

  // ---------- Tiden
  function trin(dt) {
    const hv = S.fig[S.hvem], an = S.fig[makker()]; figTrin(dt);
    if (S.tilstand === 'spil') {
      if (festT > 0) festT -= dt;
      tid += dt; kam = LAENGDE * (tid >= GANG ? 1 : tid / GANG < .03 ? glid(tid / GANG / .06) * .03 : tid / GANG > .97 ? 1 - glid((1 - tid / GANG) / .06) * .03 : tid / GANG);
      vejPrik.style.left = (kam / LAENGDE * 100).toFixed(1) + '%';
      const gaar = tid < GANG - .4 && festT <= 0; hv.gang = an.gang = gaar ? .62 : 0;
      for (const b of boelger) { const tau = tid - b.t0; if (tau > 0 && !b.lyd) { b.lyd = true; if (!b.lille) { S.lyd('boelge'); if (b.R > 5) { S.tone(110, .1, 1.1, .035, 'sine', 70); S.tone(180, .3, .9, .02, 'sine', 95); } } }
        if (b.R > 5 && !b.gys && tau > IND * .45) { b.gys = true; hv.gys(.5); an.gys(.4); const f = figurer(); if (!rolig) for (const g of f) for (let i = 0; i < 7; i++) draaber.push({ x: g.x + r(-.2, .2) * g.h, y: g.fod, vx: r(-.6, .6) * U, vy: r(-2.2, -1) * U, t: 0 }); } }
      if (tast) { const k = 4.2 * U * dt; tast[0] = clamp(tast[0] + ((taster.h ? 1 : 0) - (taster.v ? 1 : 0)) * k, 8, W - 8); tast[1] = clamp(tast[1] + ((taster.n ? 1 : 0) - (taster.o ? 1 : 0)) * k, 66, H - 8); }
      if (tid >= GANG && !haand && festT <= 0) { S.tilstand = 'slutter'; hv.greb = null;
        if (soeFundet || !ting.includes(soe)) { efter = 1.2; S.lyd('slut'); hv.jubel(true, 1.4); an.jubel(true, 1.4); }
        else { efter = 2.3; visT = 0; S.tone(330, .25, .5, .04, 'sine'); S.tone(392, .5, .7, .04, 'sine'); } } // turen er slut, og søpindsvinet ligger der endnu: sandet glider af, og de to ser, hvad de gik forbi
    } else if (S.tilstand === 'slutter') { tid += dt; if ((efter -= dt) < 0) faerdig(); }
    else tid += dt;
    if (visT >= 0) { visT += dt; const p = visT > .35 && S.tilstand === 'slutter' ? [X(soe.u, soe.v), Y(soe.u, soe.v)] : null; hv.peg = p; if (p && !set) { set = true; hv.gys(.45); an.gys(.35); } }
    if (haand) { const h = haand; h.t += dt; if (!h.sagt && h.t >= T_LOEFT + T_VEND * .5) dom(); if (h.t >= T_LOEFT + T_VEND + (h.soe ? T_FEST : h.rigtig ? T_RIGTIG : T_FORKERT)) slip(); }
    // hænder og øjne
    if (S.tilstand === 'spil' || S.tilstand === 'slutter') {
      const [lx, ly, R, g] = linse();
      hv.greb = haand && haand.t > T_LOEFT * .6 && !haand.soe ? [[lx - R * .78, ly + R * .62], null] : null;
      const maalK = visT >= 0 ? [X(soe.u, soe.v), Y(soe.u, soe.v)] : haand ? (haand.soe ? [W / 2, H / 2] : [lx, ly]) : mus || [W * .6, H * .6];
      for (const f of figurer()) { const dx = maalK[0] - f.x, dy = maalK[1] - (f.y - 420 * f.s), l = Math.hypot(dx, dy) || 1; S.fig[f.n].kig = [dx / l * Math.min(1, l / 90), dy / l * Math.min(1, l / 90)]; }
    }
    for (const q of flyver) q.t += dt / (q.soe ? .8 : .5); const f = flyver.filter(q => q.t >= 1);
    if (f.length) { elPoint.textContent = antalV; const p = elPoint.parentNode; if (f.some(q => q.soe) && !p.querySelector('.vaet-ikon.s')) { const s = document.createElement('span'); s.className = 'vaet-ikon s'; p.append(s); } p.classList.remove('plus'); void p.offsetWidth; p.classList.add('plus'); } flyver = flyver.filter(q => q.t < 1);
    for (const q of smidt) { q.t += dt / .55; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 9 * U * dt; } smidt = smidt.filter(q => q.t < 1);
    for (const q of glimt) { q.t += dt * 1.6; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - dt * 3; q.vy *= 1 - dt * 3; } glimt = glimt.filter(q => q.t < 1);
    for (const q of draaber) { q.t += dt * 1.8; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 6 * U * dt; } draaber = draaber.filter(q => q.t < 1);
    for (const q of ringe) q.t += dt * 3; ringe = ringe.filter(q => q.t < 1);
    while (boelger.length > 1 && tid - boelger[0].t0 > PERIODE * 2) boelger.shift();
    if (S.tilstand !== 'spil' && S.tilstand !== 'slutter' && tid - boelger[boelger.length - 1].t0 > PERIODE) boelger.push(nyBoelge(tid, NAA[nrB++ % 2], false)); // på start- og slutskærmen ruller små bølger bare videre
  }
  const point = () => antalV + (soeFundet ? 3 : 0);
  function faerdig() {
    const rek = antalV > bedst && bedst > 0, p = point(), ae = p >= AEBLER[1] ? 3 : p >= AEBLER[0] ? 2 : 1; elPoint.textContent = antalV; sidst = { aebler: ae, v: antalV, k: antalK, s: soeFundet, tid };
    S.slut(soeFundet ? t.slutS(antalV) : t.slut(antalV), t.fandt(antalV, antalK, soeFundet) + (rek ? ' ' + t.rekord : bedst ? ' ' + t.bedst(t.slut(Math.max(bedst, antalV))) : ''), t.fakta[faktaNr % t.fakta.length], Mission.til && { aebler: ae, kilde: KILDER[faktaNr % KILDER.length] });
    faktaNr++; bedst = Math.max(bedst, antalV); if (visT >= 0) S.lyd('slut'); S.fig.a.jubel(true, 1.2); S.fig.l.jubel(true, 1.2); S.fig.a.gang = S.fig.l.gang = 0;
  }

  // ---------- Tegningen
  const felt = (c, ark, nr, x, y, sz, rot, fx = 1) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (fx !== 1) c.scale(fx, 1); c.drawImage(ark, nr % KOL * FELT, (nr / KOL | 0) * FELT, FELT, FELT, -sz / 2, -sz / 2, sz, sz); c.restore(); };
  const stjerne = (c, x, y, s, k, v) => { c.save(); c.translate(x, y); c.rotate(v); c.globalAlpha = k; c.fillStyle = '#fff8d6'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i % 2 ? s * .24 : s; c.lineTo(Math.cos(a) * l, Math.sin(a) * l); } c.fill(); c.restore(); };
  // en linje tværs over skærmen i strandens mål: fn(u) giver v
  function linje(c, fn, luk) { const u0 = kam - .4, u1 = kam + synlig + .4; let foerst = true; for (let u = u0; u <= u1 + .01; u += .2) { const v = fn(u), x = X(u, v), y = Y(u, v); if (foerst) { c.moveTo(x, y); foerst = false; } else c.lineTo(x, y); } if (luk) { const ud = -o0 / U - .6; c.lineTo(X(u1, ud), Y(u1, ud)); c.lineTo(X(u0, ud), Y(u0, ud)); c.closePath(); } }
  function tegnFliser(c, vaadt) { const d = S.dpr, k0 = Math.floor(kam / TL), k1 = Math.floor((kam + synlig) / TL), kp = Math.round(kam * U * d); for (let k = k0; k <= k1; k++) { const f = flise(k, vaadt), p = k * lp - kp; c.drawImage(vaadt ? f.v : f.t, ligger ? p : 0, ligger ? 0 : p); } }
  function tegn(c) {
    if (!B.ting) return; const d = S.dpr; bygget = 0;
    for (const k of fliser.keys()) if ((k + 1) * TL < kam - .5) { const f = fliser.get(k); f.t.width = f.v.width = 0; fliser.delete(k); }
    c.setTransform(1, 0, 0, 1, 0, 0); tegnFliser(c, false);
    // det våde: hver bølge efterlader et bælte, der tørrer
    for (const b of boelger) { const a = vaadAlfa(b); if (a <= 0 || tid < b.t0) continue; c.save(); c.setTransform(d, 0, 0, d, 0, 0); c.beginPath(); linje(c, u => Math.max(vaadKant(b, u), hvile(u)), true); c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; tegnFliser(c, true); c.restore(); }
    c.setTransform(d, 0, 0, d, 0, 0);
    // en tynd skumrand der, hvor bølgen nåede op
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const b of boelger) { const tau = tid - b.t0, a = vaadAlfa(b) * clamp((tau - IND) / .5, 0, 1); if (a <= 0) continue; c.strokeStyle = `rgba(255,255,255,${(.42 * a).toFixed(3)})`; c.lineWidth = Math.max(1.5, U * .03); c.setLineDash([U * .5, U * .22, U * .16, U * .3]); c.beginPath(); linje(c, u => vaadKant(b, u)); c.stroke(); } c.setLineDash([]);
    for (const q of ringe) { c.strokeStyle = q.nej ? `rgba(90,96,100,${.4 * (1 - q.t)})` : `rgba(110,78,36,${.5 * (1 - q.t)})`; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, q.nej ? 9 + q.t * 5 : 6 + q.t * 18, 0, 7); c.stroke(); }
    vand(c); if (visT >= 0) visSoe(c);
    if (tast && S.tilstand === 'spil') { c.strokeStyle = 'rgba(251,248,241,.95)'; c.lineWidth = 3; c.beginPath(); c.arc(tast[0], tast[1], U * .3, 0, 7); c.stroke(); c.strokeStyle = 'rgba(60,40,20,.7)'; c.lineWidth = 1.5; c.beginPath(); c.arc(tast[0], tast[1], U * .3 + 2.5, 0, 7); c.stroke(); }
    for (const g of figurer()) { c.fillStyle = 'rgba(46,30,12,.26)'; c.beginPath(); c.ellipse(g.x + g.h * .03, g.fod + g.h * .005, g.h * .21, g.h * .045, 0, 0, 7); c.fill(); S.fig[g.n].tegn(c, g.x, g.y, g.s); }
    c.fillStyle = 'rgba(255,255,255,.85)'; for (const q of draaber) { c.globalAlpha = 1 - q.t; c.beginPath(); c.arc(q.x, q.y, U * .035, 0, 7); c.fill(); } c.globalAlpha = 1;
    iHaanden(c);
    for (const q of smidt) { c.globalAlpha = 1 - q.t * q.t; felt(c, B['ting-vaad'], q.q.nr, q.x, q.y, CW * q.q.g * U * lerp(1.5, .9, q.t), q.rot * q.t); c.globalAlpha = 1; }
    for (const q of flyver) { const k = glid(q.t), op = Math.sin(q.t * Math.PI) * 50; taettere(c, q.q, lerp(q.x0, 40, k), lerp(q.y0, 38, k) - op, lerp(q.soe ? Math.min(W, H) * .26 : linse()[2], 14, k), k * 1.5); }
    for (const q of glimt) stjerne(c, q.x, q.y, 8 * q.s, 1 - q.t, q.t * 2);
    if (!bygget && S.tilstand === 'spil') { const k = Math.floor((kam + synlig) / TL) + 1, f = fliser.get(k); if (!f || f.nytT) flise(k, false); else if (f.nytV) flise(k, true); } // den næste flise gøres klar, mens der er ro
  }
  // søpindsvinet, man gik forbi: sandet glider af det, og der står et blødt lys om det. Det sker først, når turen er slut
  function visSoe(c) {
    const k = glid(clamp((visT - .2) / .7, 0, 1)), x = X(soe.u, soe.v), y = Y(soe.u, soe.v), R = U * 1.6; if (k <= 0) return;
    const g = c.createRadialGradient(x, y, R * .15, x, y, R); g.addColorStop(0, `rgba(255,240,180,${.85 * k})`); g.addColorStop(.5, `rgba(255,240,180,${.4 * k})`); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
    c.strokeStyle = `rgba(251,248,241,${.9 * k})`; c.lineWidth = Math.max(2, U * .04); c.beginPath(); c.arc(x, y, U * .66 * (1 + (1 - k) * .7), 0, 7); c.stroke();
    c.save(); c.globalAlpha = k; c.shadowColor = 'rgba(46,30,12,.45)'; c.shadowBlur = 8; c.shadowOffsetY = 3; felt(c, B['ting-vaad'], soe.nr, x, y, CW * soe.g * U * lerp(1, 1.3, k), soe.rot); c.restore();
    if (!rolig) for (let i = 0; i < 6; i++) { const a = i * 1.047 + visT * .5, l = U * (.86 + .08 * Math.sin(visT * 3 + i)); stjerne(c, x + Math.cos(a) * l, y + Math.sin(a) * l, 7, k * (.55 + .4 * Math.sin(visT * 4 + i * 2)), visT + i); }
  }
  // havet: en gennemsigtig hinde med skum i kanten
  function vand(c) {
    const midt = front(kam + synlig / 2), far = (a, b, k) => { const g = ligger ? c.createLinearGradient(0, Y(0, a), 0, Y(0, b)) : c.createLinearGradient(X(0, a), 0, X(0, b), 0); for (const [p, f] of k) g.addColorStop(p, f); return g; };
    c.beginPath(); linje(c, u => front(u) + .1, true); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
    { const F = Math.max(midt, .3), p0 = 1.3 / (1.3 + F); c.beginPath(); linje(c, front, true); c.fillStyle = far(-1.3, F, [[0, 'rgba(38,122,154,.93)'], [p0 * .55, 'rgba(60,150,172,.80)'], [p0, 'rgba(104,186,194,.50)'], [p0 + (1 - p0) * .5, 'rgba(150,212,210,.34)'], [1, 'rgba(190,230,222,.22)']]); c.fill(); } // dybt i havstriben, kun en tynd hinde oppe over stenene
    for (const [dv, q, al, br] of [[-.32, 1.5, .30, .05], [-.75, 2.2, .20, .04], [-1.35, 3.1, .13, .035]]) { c.strokeStyle = `rgba(255,255,255,${al})`; c.lineWidth = Math.max(1.5, br * U); c.setLineDash([U * .9, U * .34, U * .4, U * .6]); c.lineDashOffset = dv * 300 - S.ur * 14; c.beginPath(); linje(c, u => front(u) + dv * (.6 + .4 * Math.min(1, midt)) + .08 * Math.sin(u * 1.7 + q + S.ur)); c.stroke(); } c.setLineDash([]);
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = Math.max(3, U * .085); c.beginPath(); linje(c, front); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)'; const n = Math.round(synlig * 5); for (let i = 0; i < n; i++) { const u = Math.floor(kam) + ((i * 97.3) % (synlig + 1)), z = (i * 53.7) % 60 / 100, v = front(u) - z - .04; c.globalAlpha = .7 * (1 - z / .6); c.beginPath(); c.arc(X(u, v), Y(u, v), U * (.014 + (i * 7 % 5) * .006), 0, 7); c.fill(); } c.globalAlpha = 1;
  }
  // tingen set tæt på: nærbilledet, hvis der er et, ellers arkets våde udgave
  function taettere(c, q, x, y, R, rot = 0, fx = 1) {
    const n = naerFelt(q), har = S.har(['naer']);
    if (q.slags === 'soe' && har) { const sz = R * 2.1; c.save(); c.translate(x, y); c.rotate(rot); c.scale(fx, 1); c.drawImage(B.naer, 0, 512, 512, 512, -sz / 2, -sz / 2, sz, sz); c.restore(); }
    else if (n >= 0 && har) { const sz = R * (n >= 3 && n <= 5 ? 3.3 : 2.05); c.save(); c.translate(x, y); c.rotate(rot); c.scale(fx, 1); c.drawImage(B.naer, n % 4 * 256, (n >> 2) * 256, 256, 256, -sz / 2, -sz / 2, sz, sz); c.restore(); }
    else felt(c, B['ting-vaad'], q.nr, x, y, 1.5 * R / (2 * HL[q.nr]) * CW * (q.slags === 'sten' || q.slags === 'soe' ? .7 : 1), rot + (q.slags === 'sten' ? 0 : -.5), fx);
  }
  function iHaanden(c) {
    const h = haand; if (!h) return; const q = h.q, sz0 = CW * q.g * U, [lx0, ly0, R0] = linse();
    if (h.t < T_LOEFT) { const k = glid(h.t / T_LOEFT), x = lerp(h.x0, h.soe ? W / 2 : lx0, k), y = lerp(h.y0, h.soe ? H / 2 : ly0, k) - Math.sin(k * Math.PI) * U * .4; felt(c, h.vaadt ? B['ting-vaad'] : B.ting, q.nr, x, y, sz0 * lerp(1, 1.5, k), q.rot * (1 - k) + (q.spejl ? 0 : 0)); return; }
    const tv = h.t - T_LOEFT, v = clamp(tv / T_VEND, 0, 1), ind = clamp(tv / .14, 0, 1), fest = h.soe ? glid(clamp((tv - T_VEND * .5) / .5, 0, 1)) : 0;
    const R = h.soe ? lerp(R0 * 1.1, Math.min(W, H) * .27, fest) : R0 * (.8 + .2 * glid(ind)), lx = h.soe ? W / 2 : lx0, ly = h.soe ? H / 2 : ly0;
    const farve = !h.sagt ? '#FBF8F1' : h.rigtig || h.soe ? '#E9B23C' : '#9aa0a3';
    if (fest > 0 && !rolig) { c.save(); c.translate(lx, ly); c.rotate(S.ur * .35); const g = c.createRadialGradient(0, 0, R * .9, 0, 0, R * 2.7); g.addColorStop(0, `rgba(255,238,176,${.6 * fest})`); g.addColorStop(1, 'rgba(255,238,176,0)'); c.fillStyle = g; for (let i = 0; i < 14; i++) { c.rotate(Math.PI / 7); c.beginPath(); c.moveTo(0, 0); c.lineTo(R * 2.7, -R * .24); c.lineTo(R * 2.7, R * .24); c.closePath(); c.fill(); } c.restore(); }
    c.save(); c.shadowColor = 'rgba(46,30,12,.4)'; c.shadowBlur = 16; c.shadowOffsetY = 4; c.fillStyle = farve; c.beginPath(); c.arc(lx, ly, R + Math.max(4, R * .07), 0, 7); c.fill(); c.restore();
    const g = c.createRadialGradient(lx - R * .3, ly - R * .35, R * .1, lx, ly, R); g.addColorStop(0, '#fffdf6'); g.addColorStop(1, '#efe3c8'); c.fillStyle = g; c.beginPath(); c.arc(lx, ly, R, 0, 7); c.fill();
    // tingen vendes: først som den lå, så den anden side
    c.save(); c.beginPath(); c.arc(lx, ly, R, 0, 7); c.clip();
    const ryst = h.sagt && !h.rigtig && !h.soe && !rolig ? Math.sin(tv * 30) * R * .05 * Math.max(0, 1 - (tv - T_VEND * .5) / .4) : 0, fald = !h.rigtig && !h.soe ? clamp((tv - T_VEND - T_FORKERT + .22) / .22, 0, 1) : 0;
    if (rolig) { c.globalAlpha = 1 - v; felt(c, h.vaadt ? B['ting-vaad'] : B.ting, q.nr, lx, ly, 1.5 * R / (2 * HL[q.nr]) * CW * (HL[q.nr] === 1 ? .7 : 1), -.5); c.globalAlpha = v; taettere(c, q, lx, ly, R); c.globalAlpha = 1; }
    else { const fx = Math.cos(v * Math.PI), dr = (1 - glid(v)) * .9; if (fx > 0) felt(c, h.vaadt ? B['ting-vaad'] : B.ting, q.nr, lx, ly, 1.5 * R / (2 * HL[q.nr]) * CW * (HL[q.nr] === 1 ? .7 : 1), -.5 + dr, Math.max(.03, fx)); else taettere(c, q, lx + ryst, ly + fald * fald * R * 2.2, R, -dr + fald * .8, Math.max(.03, -fx)); }
    c.restore();
    if (h.sagt) { // hvad det var, står under
      const s = t.navn[q.slags], fs = h.soe ? 22 : W < 500 ? 15 : 17; c.font = `600 ${fs}px "Source Sans 3",system-ui,sans-serif`; const bw = c.measureText(s).width + 24, bx = clamp(lx - bw / 2, 6, W - bw - 6), by = ly + R + 12, a = clamp((tv - T_VEND * .5) / .15, 0, 1);
      c.globalAlpha = a; c.fillStyle = h.rigtig || h.soe ? '#FBF8F1' : 'rgba(251,248,241,.92)'; c.beginPath(); c.roundRect(bx, by, bw, fs + 14, (fs + 14) / 2); c.fill(); c.fillStyle = '#1B2A2E'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, bx + bw / 2, by + (fs + 14) / 2 + 1); c.globalAlpha = 1; c.textBaseline = 'alphabetic';
    }
  }

  // ---------- Mus, finger og taster. Piletasterne flytter en ring, mellemrum og Enter samler op
  S.ler.addEventListener('pointerdown', e => { if (S.pause) return; const p = S.punkt(e); mus = p; tast = null; if (S.tilstand === 'spil') { if (e.pointerType !== 'mouse') e.preventDefault(); tryk(p[0], p[1], e.pointerType !== 'mouse'); } });
  S.ler.addEventListener('pointermove', e => { mus = S.punkt(e); S.ler.style.cursor = S.tilstand === 'spil' ? 'pointer' : ''; });
  const TAST = { ArrowLeft: 'v', ArrowRight: 'h', ArrowUp: 'o', ArrowDown: 'n', a: 'v', d: 'h', w: 'o', s: 'n' };
  addEventListener('keydown', e => {
    if (S.tilstand !== 'spil' || S.pause || e.metaKey || e.ctrlKey || e.altKey) return; const k = TAST[e.key] || TAST[e.key.toLowerCase()];
    if (k) { if (!tast) tast = mus && mus[1] > 66 ? [...mus] : [W * .6, H * .6]; taster[k] = true; e.preventDefault(); }
    else if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement && document.activeElement.tagName === 'BUTTON') return; if (!tast) tast = [W * .6, H * .6]; else if (!e.repeat) tryk(tast[0], tast[1], true); e.preventDefault(); }
  });
  addEventListener('keyup', e => { const k = TAST[e.key] || TAST[e.key.toLowerCase()]; if (k) taster[k] = false; });
  addEventListener('blur', () => { taster = {}; });

  // ---------- Til prøvespilleren (?proeve)
  if (/[?&]proeve/.test(location.search)) window.__vaettelysspil = {
    get tid() { return tid; }, get kam() { return kam; }, get tilstand() { return S.tilstand; }, get optaget() { return !!haand; }, get antal() { return { v: antalV, k: antalK, s: soeFundet, point: point() }; }, get sidst() { return sidst; }, get U() { return U; }, get maal() { return { W, H, U, ligger, synlig, o0 }; },
    tal: { GANG, FART, ANTAL, NARRE, AEBLER, PERIODE },
    // det, der kan ses på skærmen lige nu: plads, slags, hvor vådt det er, og hvor meget der stikker frem
    ting(alle) { const [lx, ly, R] = linse(), f = figurer(), ud = []; for (const q of ting) { if (!alle && q.slags === 'sten') continue; const [x, y] = midte(q); if (x < 12 || y < 70 || x > W - 12 || y > H - 12) continue; if (f.some(g => Math.abs(x - g.x) < g.h * .3 && y < g.fod + 6 && y > g.fod - g.h)) continue; if (haand && Math.hypot(x - lx, y - ly) < R + 8) continue; const fr = front(q.u); ud.push({ id: q.id, slags: q.slags, nr: q.nr, x, y, vaad: +vaad(q.u, q.v).toFixed(2), vand: q.v < fr ? +(fr - q.v).toFixed(2) : 0, fremme: +(1 - Math.abs(q.gemt)).toFixed(2), g: q.g, farve: q.slags === 'hel' ? (q.nr - 30) >> 1 : q.slags === 'knaek' ? (q.nr - 36) >> 1 : -1, v: +q.v.toFixed(2), u: +q.u.toFixed(2) }); } return ud; },
    tryk: (x, y, finger) => tryk(x, y, finger), pause: p => { S.pause = p; }, get ring() { return tast && [...tast]; }, // fryser billedet uden pausepanelet, så et skærmbillede og listen over ting passer sammen
    spol(t, dt = 1 / 30) { let n = 0; while (tid < t && S.tilstand === 'spil' && n++ < 4000) { S.ur += dt; trin(dt); } return tid; }, // spoler frem i en tur, der er i gang, uden at tegne
    get soe() { return soe && ting.includes(soe) ? { x: X(soe.u, soe.v), y: Y(soe.u, soe.v), vaad: vaad(soe.u, soe.v), u: soe.u, v: soe.v } : null; },
    // hurtig gennemspilning uden at tegne: prøvespilleren får besked for hvert skridt
    spil(hvem, bot, dt = 1 / 30) { S.pause = false; S.start(hvem || 'a'); S.pause = true; let n = 0; while (S.tilstand !== 'slut' && n++ < 4000) { S.ur += dt; trin(dt); if (S.tilstand === 'spil' && bot) bot(this, dt); } S.pause = false; return sidst; }
  };

  { const { width: w } = S.boks.getBoundingClientRect(); S.koer([w < 700 ? 'strand/bund-smal' : 'strand/bund', 'strand/ting', 'strand/ting-vaad'], ['strand/naer']); }
})();
