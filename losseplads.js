// "Lossepladsen" på losseplads.html (da/en/de): en mission i Askør og Lilleørs univers. Se spil/missioner/LAESMIG.md.
// Tingene kastes i containerne: man trækker tingen bagud, sigter og slipper. Den flyver i en bue ud over pladsen, kan ramme kanten og hoppe,
// og det, der lander ved siden af, skal samles op, før den sure mand når derhen. Tre læs, og containerne står forskelligt for hvert læs.
// Den sure mand går rundt på pladsen. Hans surhedsmål stiger ved fejl, og i top tager han et billede og lægger det på "Facebook"
// (en tegnet spøg, intet forlader enheden). Trykker man på Fejø i horisonten, kommer en kæmpe og fejer øen (gemt spøg, giver ingenting).
//
// Spilmotoren er Phaser 4 (MIT, spil/motor/phaser.min.js): den tegner pladsen, containerne, manden, Fejø, tingene i luften og alle effekter.
// Selve kastet (buen, kanterne, vinden) er regnet her i filen, fordi tingene flyver ind i billedet, og det dækker Phasers flade fysik ikke.
// Askør, Lilleør, traileren, måleren og telefonen tegnes oven på med de fælles dele, som i de andre missioner.
(() => {
  const { lav, figur, B, clamp, lerp, glid, r, valg, rolig, sprog } = SpilFaelles;
  const MOTOR = new URL('spil/motor/phaser.min.js?v=4.3.0', document.currentScript.src).href;
  const TID = 60, ANTAL = 12, SKAB = 20, LAES = 4, GRAENSER = [6, 10]; // rigtige, der giver 2 og 3 æbler
  const GRUPPER = ['pap', 'glas', 'metal', 'trae', 'have']; // rækkefølgen i containere.webp
  // fire ting pr. gruppe, i samme rækkefølge som felterne i ting.webp (5 x 4 felter). Nr. 20 er skabet (skab.webp), som kommer til sidst
  const TING = ['papkasse', 'fladpap', 'aeggebakke', 'paproer', 'groenflaske', 'klarflaske', 'oelflaske', 'syltetoej', 'cykelhjul', 'gryde', 'roer', 'spand', 'braedder', 'palle', 'stol', 'traekasse', 'grene', 'loev', 'blomster', 'gran', 'skab'];
  const VAEGT = [0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 1, 1, 2, 1, 1, 1, 0, 0, 1, 2]; // 0 let (tager vinden), 1 middel, 2 tung (skal have lidt mere)
  const gruppe = id => id === SKAB ? 3 : id >> 2;
  const KILDE = ['Wikipedia, Glass recycling', 'https://en.wikipedia.org/wiki/Glass_recycling'];
  const T = {
    da: {
      skilt: ['Pap', 'Glas', 'Metal', 'Træ', 'Haveaffald'],
      ting: ['En papkasse', 'Pap', 'En æggebakke', 'Paprør', 'En flaske', 'En flaske', 'Flasker', 'Et syltetøjsglas', 'Et cykelhjul', 'En gryde', 'Et rør', 'En spand', 'Brædder', 'En palle', 'En stol', 'En trækasse', 'Grene', 'Visne blade', 'Visne blomster', 'Et grantræ', 'Et gammelt skab'],
      opslag: { cont: (ting, g) => `${ting} i containeren til ${g.toLowerCase()}. Helt ærligt!`, jord: ting => `${ting} midt på pladsen. Helt ærligt!`, hoved: ting => `${ting} lige i hovedet. Helt ærligt!`, hegn: ting => `${ting} over hegnet. Helt ærligt!` },
      navn: 'Den sure mand', sted: 'Lige nu på genbrugspladsen', surt: n => `${n} synes, det er surt`,
      klar: 'Træk tingen bagud, sigt, og slip.', brum: ['Hrmf!', 'Nej, nej, nej.', 'Kan du ikke se skiltet?', 'Det er da løgn.'], rod: ['Hvem smider det her?', 'Det ligger og flyder!', 'Op i containeren med det.'], raab: ['Nu er det nok! Du ryger på Facebook!', 'Så er det nu! Det her skal på Facebook!'], naa: ['Hm.', 'Nå.', 'Det var da rigtigt.'],
      tip: ['Det var pap.', 'Det var glas.', 'Det var metal.', 'Det var træ.', 'Det hørte til haveaffald.'], pyt: 'Pyt. Det sker for alle.', godt: ['Flot!', 'Lige i containeren!', 'Sådan!'], av: ['Av!', 'Hov!', 'Mit hoved!'], over: 'Den røg over hegnet!', saml: ['Nået!', 'Reddet!'], tryk: 'Den ramte ved siden af. Tryk på den, før den sure mand når derhen!',
      stribe: n => `${n} i træk!`, laes: 'Nyt læs! Og containerne er flyttet.', vind: 'Det blæser. Pap og blade flyver med vinden.', koe: 'Der holder biler i kø. Skynd dig!', skab: 'Til sidst: det gamle skab. Det er tungt!',
      slut: n => `${n} af ${ANTAL} i den rigtige container`, efter: ['Det var en hård dag på pladsen. Den sure mand skal lige falde ned.', 'Godt kastet. Den sure mand brummer kun lidt.', 'Den sure mand kan næsten ikke finde noget at brokke sig over.'], fotos: n => n === 1 ? 'Han nåede at lægge ét billede på Facebook.' : `Han nåede at lægge ${n} billeder på Facebook.`,
      fakta: 'Glas kan smeltes om til nyt glas igen og igen. Derfor får det sin egen container.'
    },
    en: {
      skilt: ['Cardboard', 'Glass', 'Metal', 'Wood', 'Garden waste'],
      ting: ['A cardboard box', 'Cardboard', 'An egg carton', 'Cardboard tubes', 'A bottle', 'A bottle', 'Bottles', 'A jam jar', 'A bicycle wheel', 'A pot', 'A pipe', 'A bucket', 'Planks', 'A pallet', 'A chair', 'A wooden crate', 'Branches', 'Dead leaves', 'Wilted flowers', 'A fir tree', 'An old wardrobe'],
      opslag: { cont: (ting, g) => `${ting} in the container for ${g.toLowerCase()}. Honestly!`, jord: ting => `${ting} in the middle of the yard. Honestly!`, hoved: ting => `${ting} right on my head. Honestly!`, hegn: ting => `${ting} over the fence. Honestly!` },
      navn: 'The grumpy man', sted: 'Just now at the recycling centre', surt: n => `${n} think this is sour`,
      klar: 'Pull the thing back, aim, and let go.', brum: ['Hrmph!', 'No, no, no.', 'Can you not see the sign?', 'Unbelievable.'], rod: ['Who is throwing this about?', 'What a mess!', 'Into the container with it.'], raab: ['That does it! You are going on Facebook!', 'Right! This is going on Facebook!'], naa: ['Hm.', 'Well.', 'That was right.'],
      tip: ['That was cardboard.', 'That was glass.', 'That was metal.', 'That was wood.', 'That was garden waste.'], pyt: 'Never mind. It happens to everyone.', godt: ['Nice!', 'Right in the container!', 'There you go!'], av: ['Ouch!', 'Hey!', 'My head!'], over: 'It went over the fence!', saml: ['Got it!', 'Saved!'], tryk: 'That one missed. Tap it before the grumpy man gets there!',
      stribe: n => `${n} in a row!`, laes: 'A new load! And the containers have moved.', vind: 'It is windy. Cardboard and leaves drift with the wind.', koe: 'Cars are queuing. Hurry up!', skab: 'Last of all: the old wardrobe. It is heavy!',
      slut: n => `${n} of ${ANTAL} in the right container`, efter: ['A tough day at the recycling centre. The grumpy man needs a moment to calm down.', 'Well thrown. The grumpy man only grumbles a little.', 'The grumpy man can hardly find anything to complain about.'], fotos: n => n === 1 ? 'He managed to put one picture on Facebook.' : `He managed to put ${n} pictures on Facebook.`,
      fakta: 'Glass can be melted into new glass again and again. That is why it gets its own container.'
    },
    de: {
      skilt: ['Pappe', 'Glas', 'Metall', 'Holz', 'Gartenabfall'],
      ting: ['Ein Karton', 'Pappe', 'Ein Eierkarton', 'Papprollen', 'Eine Flasche', 'Eine Flasche', 'Flaschen', 'Ein Marmeladenglas', 'Ein Fahrradreifen', 'Ein Topf', 'Ein Rohr', 'Ein Eimer', 'Bretter', 'Eine Palette', 'Ein Stuhl', 'Eine Holzkiste', 'Äste', 'Welke Blätter', 'Welke Blumen', 'Ein Tannenbaum', 'Ein alter Schrank'],
      opslag: { cont: (ting, g) => `${ting} im Container für ${g}. Also wirklich!`, jord: ting => `${ting} mitten auf dem Platz. Also wirklich!`, hoved: ting => `${ting} direkt an den Kopf. Also wirklich!`, hegn: ting => `${ting} über den Zaun. Also wirklich!` },
      navn: 'Der mürrische Mann', sted: 'Gerade eben am Wertstoffhof', surt: n => `${n} finden das sauer`,
      klar: 'Zieh das Ding nach hinten, ziele und lass los.', brum: ['Hmpf!', 'Nein, nein, nein.', 'Siehst du das Schild nicht?', 'Das gibt es doch nicht.'], rod: ['Wer wirft das hier herum?', 'So eine Unordnung!', 'Ab in den Container damit.'], raab: ['Jetzt reicht es! Du kommst auf Facebook!', 'Na warte! Das kommt auf Facebook!'], naa: ['Hm.', 'Na gut.', 'Das war richtig.'],
      tip: ['Das war Pappe.', 'Das war Glas.', 'Das war Metall.', 'Das war Holz.', 'Das war Gartenabfall.'], pyt: 'Macht nichts. Das passiert jedem.', godt: ['Gut!', 'Genau in den Container!', 'So geht das!'], av: ['Au!', 'He!', 'Mein Kopf!'], over: 'Das flog über den Zaun!', saml: ['Geschafft!', 'Gerettet!'], tryk: 'Daneben. Tipp es an, bevor der mürrische Mann dort ist!',
      stribe: n => `${n} hintereinander!`, laes: 'Eine neue Ladung! Und die Container stehen anders.', vind: 'Es ist windig. Pappe und Blätter fliegen mit dem Wind.', koe: 'Die Autos stehen Schlange. Beeil dich!', skab: 'Zum Schluss: der alte Schrank. Er ist schwer!',
      slut: n => `${n} von ${ANTAL} im richtigen Container`, efter: ['Ein harter Tag am Wertstoffhof. Der mürrische Mann muss sich erst beruhigen.', 'Gut geworfen. Der mürrische Mann brummt nur ein bisschen.', 'Der mürrische Mann findet kaum etwas zum Meckern.'], fotos: n => n === 1 ? 'Ein Bild hat er auf Facebook gestellt.' : `${n} Bilder hat er auf Facebook gestellt.`,
      fakta: 'Glas kann immer wieder zu neuem Glas geschmolzen werden. Darum hat es einen eigenen Container.'
    }
  }, t = T[sprog] || T.da;
  const MELODI = { bpm: 92, mel: 'e4 . g4 e4 a4 . g4 - d4 . f4 d4 g4 . e4 - e4 . g4 e4 c5 . a4 - g4 f4 e4 d4 c4 . . -', bas: 'c3 . g2 . c3 . g2 . d3 . a2 . g2 . h2 . c3 . g2 . f2 . c3 . g2 . h2 . c3 . g2 .' };
  // mål i billederne (billederne er tegnet i Blender; kilden ligger i projektmappen under spilunivers/kilde/losseplads/)
  const BG = { w: 1400, h: 1225, hav: .1703 }, CONT = { w: 300, h: 330, skilt: [59, 5, 241, 93], kant: [150, 172], bund: 319 }, FELT = 140;
  const MAND = { w: 420, h: 300, hoved: 248, nakke: [124, 199] }, TRAILER = { w: 434, h: 231 }, MAALER = { w: 195, h: 450, plade: [56, 58, 139, 313], bund: 420 };
  // mand2.webp: forfra, bagfra (med hoved), forfra med armene fremme, og ét ben. Målt fra sålen: hoften sidder 128 over, halsen 341, issen 540
  const M2 = { w: 420, front: 465, ryg: 600, ben: [1260, 136, 165], hofte: 128, benX: 58.5, kropY: -471, rygY: -590, hals: -341, hoej: 540 };
  const FEJ = { w: 880, h: 87, felt: 96, fod: .87 }, KMP = { krop: [0, 300, 240], hoved: [300, 190, 200], kost: [490, 480, 300], bund: [150, 231], hals: [150, 56], skulder: [150, 82], nakke: [95, 155], greb: [310, 100], spids: [81, 225] };
  const SKRIFT = "'Source Sans 3',system-ui,sans-serif", SERIF = "'Source Serif 4',Georgia,serif";
  // Kameraet fra baggrundsbilledet (bg.py): står 26 bag pladsens midte, 5,5 oppe, og kigger skråt ned. Samme regnestykke her, så alt står rigtigt i billedet.
  const KAM = { F: 1823, cx: 700, cy: 612.5, y: -26, z: 5.5, c: .9763, s: .2163 };
  const TYNGDE = 30, VINKEL = 42 * Math.PI / 180, CB = 3, RIM = 1.47, FANG = 1.8, DYB = 2.4, KANT = .36, HEGN = 18, MANDH = 2.9;
  // hvor de fem containere står i hvert af de tre læs: [til siden fra -1 til 1, dybde fra 0 (nær) til 1 (ved hegnet)]. Stående telefon og liggende skærm
  const OPST = {
    hoej: [[[-.95, 1], [0, 1], [.95, 1], [-.95, 0], [.95, 0]], [[-.95, 1], [.95, 1], [0, .54], [-.95, 0], [.95, 0]], [[-.95, 1], [0, 1], [.95, 1], [-.95, 0], [.95, 0]]], // på telefonen står de i bånd, der ikke dækker hinanden: bagerst ved hegnet, forrest helt fremme, og højst én imellem, hvor der er fri bane bag den (Lucas 24. dec: de bagerste kunne ikke ses)
    bred: [[[-.92, .5], [-.46, .5], [0, .5], [.46, .5], [.92, .5]], [[-.92, .95], [-.46, .25], [0, .95], [.46, .25], [.92, .95]], [[-.55, 1], [0, 1], [.55, 1], [-.95, .55], [.95, .55]]]
  };
  const BUE = [1, .66, .48], VIND = [0, 1.1, 1.7], MFART = [4.8, 5.4, 6]; // hvor meget af buen man ser, og hvor meget det blæser, i hvert læs

  const S = lav({ start, trin, tegn, maal, forfra, melodi: MELODI }), elPoint = S.$('.spil-point b'), elTid = S.$('.spil-tid b'), ler = S.ler;
  const model = { a: figur('a'), l: figur('l') }; // den forskrækkede udgave i opslaget
  let L = null, spil = null, sc = null, G = null; // spil og sc er Phaser, G er det, Phaser tegner
  let koe = [], nr = 0, friske = 0, laes = 0, plads = [0, 1, 2, 3, 4], spejl = 1, vind = 0, nu = null, vent = 0, fly = [], affald = [], retur = [], skift = 0, sidstSkab = false;
  let sur = 0, surVist = 0, rigtige = 0, fotos = 0, tid = TID, sidsteTal = 0, scene = null, stribe = 0, sigt = null, tast = false, maalet = { az: 0, p: .6 }, bane = null, foerste = true, dyttet = false, slutVent = 0;
  let brum = 0, nik = 0, tipVent = 0, tipNr = -1, sidsteTip = -9, slutAebler = 0, raabNr = 0, blade = [];
  const cont = GRUPPER.map((_, g) => ({ g, X: 0, Y: 0, tx: 0, ty: 0, fx: 0, fy: 0, hop: 0, ryst: 0, vip: 0 }));
  const mand = { X: 0, Y: 0, side: 1, til: null, vent: 6, skaeld: 0, glor: 0, gys: 0, gang: 0, ret: 0, bag: false };
  const fej = { t: -1, ting: [], gang: 0 };
  const spiller = () => S.fig[S.hvem], hjaelper = () => S.fig[S.hvem === 'a' ? 'l' : 'a'];
  const hosSpiller = () => [L.spiller.x + 30 * L.spiller.s, L.spiller.y - 930 * L.spiller.s], hosHjaelper = () => [L.hjaelper.x, L.hjaelper.y - 930 * L.hjaelper.s];
  const hosMand = () => { const [x, y, k] = proj(mand.X, mand.Y, MANDH); return [x - k * .3, y]; };

  // ---------- fra pladsen til skærmen og tilbage. X er til siden, Y er ind i billedet (hegnet står i 18), Z er op
  function proj(X, Y, Z) { const dy = Y - KAM.y, dz = Z - KAM.z, zc = dy * KAM.c - dz * KAM.s, yc = dy * KAM.s + dz * KAM.c, k = KAM.F * L.bg.s / zc; return [L.bg.x + KAM.cx * L.bg.s + X * k, L.bg.y + KAM.cy * L.bg.s - yc * k, k]; }
  function fraSkaerm(sx, sy, zc) { const f = KAM.F * L.bg.s, xc = (sx - L.bg.x - KAM.cx * L.bg.s) / f * zc, yc = -(sy - L.bg.y - KAM.cy * L.bg.s) / f * zc; return [xc, KAM.y + yc * KAM.s + zc * KAM.c, KAM.z + yc * KAM.c - zc * KAM.s]; }
  function jord(sx, sy) { const q = -(sy - L.bg.y - KAM.cy * L.bg.s) / (KAM.F * L.bg.s), n = KAM.s - q * KAM.c; return n < .02 ? null : fraSkaerm(sx, sy, KAM.z / n); } // punktet på gruset under et sted på skærmen
  const pxU = Y => KAM.F * L.bg.s / ((Y - KAM.y) * KAM.c + KAM.z * KAM.s), halv = Y => S.W / 2 / pxU(Y);

  function forfra() {
    nu = null; scene = null; sur = surVist = 0; sigt = null; tast = false; bane = null; slutAebler = 0; laes = 0; plads = [0, 1, 2, 3, 4]; spejl = Math.random() < .5 ? -1 : 1; vind = 0; skift = 0; stribe = 0; blade = [];
    for (const o of [...fly, ...affald, ...retur]) vaek(o); fly = []; affald = []; retur = []; for (const k of cont) k.hop = k.ryst = k.vip = 0;
    mand.til = null; mand.skaeld = mand.gys = 0; mand.vent = 6; S.fig.a.ben = S.fig.l.ben = false; S.fig.a.greb = S.fig.l.greb = null; if (L) { opstil(true); mandHjem(true); }
  }
  function start() {
    forfra(); const bland = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }, rest = [];
    koe = []; for (let g = 0; g < 5; g++) { const q = bland([0, 1, 2, 3].map(i => g * 4 + i)); koe.push(q[0], q[1]); if (g !== 3) rest.push(q[2], q[3]); } // to fra hver gruppe, én ekstra, og skabet (træ) til sidst
    koe.push(bland(rest)[0]); bland(koe); koe.length = ANTAL - 1; koe.push(SKAB);
    nr = friske = 0; rigtige = fotos = 0; tid = TID; sidsteTal = 0; vent = .5; tipVent = 0; sidsteTip = -9; foerste = true; dyttet = false; sidstSkab = false; slutVent = 0; maalet = { az: 0, p: .6 }; elPoint.textContent = 0; elTid.textContent = TID; elTid.parentNode.classList.remove('knap');
    S.boble(t.klar, hosSpiller, 4);
  }

  // ---------- opstillingen
  function maal() {
    const W = S.W, H = S.H, hoej = W < 620 && H > W * 1.05, yH = clamp(H * .19, 60, 150), s = Math.max(W / BG.w, (H - yH) / (BG.h * (1 - BG.hav)));
    L = { hoej, yH, bg: { s, x: (W - BG.w * s) / 2, y: yH - BG.hav * BG.h * s } };
    const tw = hoej ? Math.min(W * .56, 300, H * .3) : clamp(W * .24, 180, 380), ts = tw / TRAILER.w, tr = L.trailer = { x: hoej ? W * .02 : W * .4 - tw / 2, y: H - 200 * ts, s: ts };
    const ps = tw * .44 / 790; L.spiller = { x: tr.x + 232 * ts, y: tr.y + 104 * ts, s: ps }; L.is = clamp(tw * .4, 62, 132); L.hjem = [tr.x + 345 * ts, tr.y + 84 * ts - L.is * .3];
    const mh = hoej ? Math.min(H * .2, 170) : Math.min(H * .34, 250), ms = mh / MAALER.bund; L.maaler = { x: hoej ? W - MAALER.w * ms * .5 - 2 : Math.min(W - MAALER.w * ms * .6, tr.x + tw + MAALER.w * ms * 1.2), bund: H + (MAALER.h - MAALER.bund) * ms + 4, s: ms };
    L.hjaelper = hoej ? { x: W * .74, y: H - 4, s: ps * .86 } : { x: clamp(tr.x * .45, 52, 190), y: H - 6, s: ps * .94 };
    L.p0 = fraSkaerm(L.hjem[0], L.hjem[1], KAM.F * s / L.is); L.p0[2] = Math.max(.7, L.p0[2]); // hånden, som tingen kastes fra
    L.naer = (jord(W / 2, tr.y - 20) || [0, -15])[1]; L.y0 = Math.max(L.naer + 3.5, hoej ? -8 : -6); L.y1 = 12.5; L.yp = L.y0 - 2; L.traek = clamp(Math.min(W * .42, H * .25), 110, 190);
    // Fejø i horisonten: til venstre for midten, og så stor, at fingeren kan ramme den
    const ow = clamp(W * (hoej ? .44 : .22), 150, 320), os = ow / FEJ.w; L.oe = { x: hoej ? W * .37 : W * .3, y: yH + 1.5, s: os, w: ow, ks: Math.min((yH - 14 - 22 * os) / 285, ow * .5 / 210) };
    // fuldt træk skal kunne nå den fjerneste container i alle tre læs, også med det lette og det tunge
    let langt = 0, kort = 99; for (const o of OPST[hoej ? 'hoej' : 'bred']) for (const [fx, d] of o) { const Y = lerp(L.y0, L.y1, d), X = fx * Math.max(0, halv(Y) - CB / 2 - .15); const a = Math.hypot(X - L.p0[0], Y + DYB / 2 - L.p0[1]); langt = Math.max(langt, a); kort = Math.min(kort, a); } L.rmax = Math.max(21 - L.p0[1], langt / .72); L.rmin = Math.max(4, kort - 5);
    opstil(true); if (!mand.til && !mand.skaeld) mandHjem(true); if (spil) { spil.scale.setZoom(1 / S.dpr); spil.scale.resize(W * S.dpr, H * S.dpr); sc.cameras.main.setZoom(S.dpr); }
    if (sigt || tast) sigte();
  }
  // containerne i det læs, der er i gang. plads[g] er, hvilken af de fem pladser gruppen står på
  function opstil(straks) {
    const o = OPST[L.hoej ? 'hoej' : 'bred'][laes];
    cont.forEach(k => { const [fx, d] = o[plads[k.g]], Y = lerp(L.y0, L.y1, d), X = spejl * fx * Math.max(0, halv(Y) - CB / 2 - .15); k.fx = k.X; k.fy = k.Y; k.tx = X; k.ty = Y; if (straks) { k.X = X; k.Y = Y; } });
  }
  function mandPlads(side) { // foran containerne i den ene side, dér hvor han dækker mindst af dem. Giver [X, hvor meget han dækker]
    const hv = halv(L.yp) - 1.25, k = pxU(L.yp), [, fy] = proj(0, L.yp, 0); let x = side * hv, bedst = 1e9;
    for (let f = 1; f >= -.01; f -= .05) {
      const sx = side * f * hv * k; let daekker = (1 - f) * 20;
      for (const q of cont) { const [cx, cy, ck] = proj(q.tx, q.ty, 0), bx = Math.min(sx + k * .8, cx + ck * CB / 2 - S.W / 2) - Math.max(sx - k * .8, cx - ck * CB / 2 - S.W / 2), by = Math.min(fy, cy) - Math.max(fy - k * MANDH, cy - ck * CB * 1.1); if (bx > 0 && by > 0) daekker += bx * by; const hx = Math.min(sx + k * .5, cx + ck * CB * .3 - S.W / 2) - Math.max(sx - k * .5, cx - ck * CB * .3 - S.W / 2), hy = Math.min(fy - k * MANDH * .55, cy - ck * CB * .74) - Math.max(fy - k * MANDH, cy - ck * CB * 1.05); if (hx > 0 && hy > 0) daekker += hx * hy * 5; } // hovedet foran et skilt tæller ekstra
      if (daekker < bedst) { bedst = daekker; x = side * f * hv; }
    }
    return [x, bedst];
  }
  function mandHjem(straks) { const [x] = mandPlads(mand.side); if (straks) { if (mandPlads(-mand.side)[1] < mandPlads(mand.side)[1]) mand.side = -mand.side; mand.X = mandPlads(mand.side)[0]; mand.Y = L.yp; mand.til = null; return [mand.X, L.yp]; } return [x, L.yp]; }
  // ---------- Phaser: alt på pladsen bygges én gang og flyttes på plads i synk()
  const dyb = Y => 100 + (30 - Y) * 10; // det, der står længst væk, tegnes først
  function laerred(w, h, f) { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d')); return k; }
  function byg() {
    const add = sc.add, tx = sc.textures; sc.cameras.main.setOrigin(0, 0).setZoom(S.dpr);
    for (const n of ['bg', 'ting', 'mand', 'mand2', 'fejoe', 'kaempe', 'skab']) B[n] instanceof HTMLCanvasElement ? tx.addCanvas(n, B[n]) : tx.addImage(n, B[n]);
    const fr = (n, navn, x, y, w, h) => tx.get(n).add(navn, 0, x, y, w, h);
    for (let i = 0; i < 20; i++) fr('ting', 't' + i, (i % 5) * FELT, Math.floor(i / 5) * FELT, FELT, FELT);
    for (let v = 0; v < 4; v++) fr('mand', 'h' + v, v * MAND.hoved, MAND.h, MAND.hoved, MAND.hoved); fr('mand', 'tlf', MAND.w * 2, 0, MAND.w, MAND.h);
    fr('mand2', 'front', 0, 0, M2.w, M2.front); fr('mand2', 'ryg', M2.w, 0, M2.w, M2.ryg); fr('mand2', 'foto', M2.w * 2, 0, M2.w, M2.front); fr('mand2', 'ben', ...M2.ben.slice(0, 1), 0, M2.ben[1], M2.ben[2]);
    fr('fejoe', 'oe', 0, 0, FEJ.w, FEJ.h); for (let i = 0; i < 12; i++) fr('fejoe', 'f' + i, (i % 6) * FEJ.felt, FEJ.h + Math.floor(i / 6) * FEJ.felt, FEJ.felt, FEJ.felt);
    for (const n of ['krop', 'hoved', 'kost']) fr('kaempe', n, KMP[n][0], 0, KMP[n][1], KMP[n][2]);
    // containerne med skilt: én udgave med ord og én kun med tegn (til dem, der står langt væk)
    const [x0, y0, x1, y1] = CONT.skilt, bw = x1 - x0, bh = y1 - y0, ps = bh * .86, m = laerred(4, 4, () => { }).getContext('2d'); let fs = bh * .34; m.font = `600 100px ${SKRIFT}`;
    for (const o of t.skilt) fs = Math.min(fs, (bw - ps * .8 - bh * .22) / m.measureText(o).width * 100);
    G = { fs }; cont.forEach(k => {
      for (const ord of [true, false]) tx.addCanvas((ord ? 'ct' : 'cp') + k.g, laerred(CONT.w * 2, CONT.h * 2, c => {
        c.scale(2, 2); c.drawImage(B.containere, k.g * CONT.w, 0, CONT.w, CONT.h, 0, 0, CONT.w, CONT.h);
        if (ord) { c.font = `600 ${fs}px ${SKRIFT}`; const tw = c.measureText(t.skilt[k.g]).width, alt = ps * .8 + bh * .08 + tw, sx = x0 + (bw - alt) / 2; pikto(c, k.g, sx + ps * .4, y0 + bh / 2, ps); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(t.skilt[k.g], sx + ps * .8 + bh * .08, y0 + bh / 2 + fs * .04); }
        else pikto(c, k.g, x0 + bw / 2, y0 + bh / 2, ps * 1.05);
      }));
    });
    tx.addCanvas('skygge', laerred(128, 64, c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(60,48,30,.5)'); g.addColorStop(.6, 'rgba(60,48,30,.34)'); g.addColorStop(1, 'rgba(60,48,30,0)'); c.translate(64, 32); c.scale(64, 32); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); }));
    tx.addCanvas('prik', laerred(32, 32, c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(16, 16, 15, 0, 7); c.fill(); }));
    tx.addCanvas('stjerne', laerred(32, 32, c => { c.fillStyle = '#ffe996'; c.translate(16, 16); c.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? 6 : 15; c.lineTo(Math.cos(i * Math.PI / 4) * rr, Math.sin(i * Math.PI / 4) * rr); } c.fill(); }));
    G.bg = add.image(0, 0, 'bg').setOrigin(0).setDepth(0);
    // kæmpen står bag havet: en stribe af baggrunden (fra kysten og ned) tegnes igen foran ham, så han kommer op bag horisonten
    const K = KMP; G.kKrop = add.image(-K.bund[0], -K.bund[1], 'kaempe', 'krop').setOrigin(0); G.kHoved = add.image(0, K.hals[1] - K.bund[1], 'kaempe', 'hoved').setOrigin(K.nakke[0] / K.hoved[1], K.nakke[1] / K.hoved[2]); G.kKost = add.image(0, K.skulder[1] - K.bund[1], 'kaempe', 'kost').setOrigin(K.greb[0] / K.kost[1], K.greb[1] / K.kost[2]);
    G.kmp = add.container(0, 0, [G.kKrop, G.kHoved, G.kKost]).setDepth(1).setVisible(false);
    G.hav = add.image(0, 0, 'bg').setOrigin(0).setDepth(3).setCrop(0, 207, BG.w, BG.h - 207);
    G.oe = add.image(0, 0, 'fejoe', 'oe').setOrigin(.5, 1).setDepth(4);
    // det, der står på Fejø: [felt i fejoe.webp, sted på øen fra -440 til 440]
    fej.ting = [[5, -330], [6, -285], [0, -215], [7, -150], [2, -85], [8, -15], [3, 60], [9, 120], [4, 175], [1, 255], [10, 335], [11, -465]].map(([f, x]) => ({ f, x, y: 0, rot: 0, vx: 0, vy: 0, vr: 0, luft: false, vand: f === 11, baad: f === 11, sp: add.image(0, 0, 'fejoe', 'f' + f).setOrigin(.5, FEJ.fod).setDepth(5) }));
    G.vimpel = add.graphics().setDepth(7);
    for (const k of cont) { k.sk = add.image(0, 0, 'skygge').setDepth(8); k.sp = add.image(0, 0, 'cp' + k.g).setOrigin(.5, CONT.bund / CONT.h); k.ord = false; }
    // den sure mand: ben, krop og hoved hver for sig, så han kan gå, hoppe og vende ryggen til
    const ben = x => add.image(x, -M2.hofte, 'mand2', 'ben').setOrigin(67.5 / M2.ben[1], 34.5 / M2.ben[2]);
    G.benV = ben(-M2.benX); G.benH = ben(M2.benX); G.krop = add.image(-M2.w / 2, M2.kropY, 'mand2', 'front').setOrigin(0); G.foto = add.image(-M2.w / 2, M2.kropY, 'mand2', 'foto').setOrigin(0); G.tlf = add.image(-M2.w / 2, M2.kropY + 46, 'mand', 'tlf').setOrigin(0);
    G.hoved = add.image(0, M2.hals, 'mand', 'h0').setOrigin(MAND.nakke[0] / MAND.hoved, MAND.nakke[1] / MAND.hoved); G.ryg = add.image(-M2.w / 2, M2.rygY, 'mand2', 'ryg').setOrigin(0);
    G.mdSk = add.image(0, 0, 'skygge').setDepth(8); G.md = add.container(0, 0, [G.benV, G.benH, G.krop, G.foto, G.tlf, G.hoved, G.ryg]);
    const em = (tex, d, cfg) => add.particles(0, 0, tex, Object.assign({ emitting: false }, cfg)).setDepth(d);
    G.glimt = em('stjerne', 900, { speed: { min: 60, max: 210 }, angle: { min: 205, max: 335 }, lifespan: { min: 450, max: 850 }, gravityY: 420, scale: { start: .5, end: 0 }, rotate: { min: 0, max: 360 } });
    G.stoev = em('prik', 890, { speed: { min: 20, max: 90 }, angle: { min: 190, max: 350 }, lifespan: { min: 350, max: 700 }, scale: { start: .3, end: .85 }, alpha: { start: .5, end: 0 }, tint: 0xd9cdb4 });
    G.blad = em('prik', 890, { speed: { min: 50, max: 170 }, angle: { min: 200, max: 340 }, lifespan: { min: 500, max: 900 }, gravityY: 300, scale: { start: .26, end: .1 }, tint: [0x6fae4a, 0x4c9040, 0xd9a03a] });
    G.pap = em('prik', 890, { speed: { min: 50, max: 150 }, angle: { min: 200, max: 340 }, lifespan: { min: 400, max: 800 }, gravityY: 260, scale: { start: .3, end: .12 }, tint: [0xd2a86a, 0xc09458, 0xe2c089] });
    G.skaar = em('prik', 890, { speed: { min: 80, max: 240 }, angle: { min: 210, max: 330 }, lifespan: { min: 300, max: 620 }, gravityY: 600, scale: { start: .16, end: .05 }, tint: [0xdff3ff, 0x9fd0e8, 0xffffff] });
    G.spaan = em('prik', 890, { speed: { min: 70, max: 200 }, angle: { min: 205, max: 335 }, lifespan: { min: 350, max: 700 }, gravityY: 520, scale: { start: .2, end: .08 }, tint: [0xb98f58, 0x9c6b3c, 0xd9b98a] });
    G.gnist = em('prik', 890, { speed: { min: 90, max: 260 }, angle: { min: 200, max: 340 }, lifespan: { min: 200, max: 420 }, gravityY: 500, scale: { start: .13, end: 0 }, tint: [0xfff3c0, 0xffd76a, 0xffffff] });
    G.damp = em('prik', 895, { speedY: { min: -70, max: -36 }, speedX: { min: -22, max: 22 }, lifespan: 900, scale: { start: .22, end: .6 }, alpha: { start: .75, end: 0 } });
    G.plask = em('prik', 6, { speed: { min: 30, max: 120 }, angle: { min: 230, max: 310 }, lifespan: { min: 300, max: 650 }, gravityY: 280, scale: { start: .14, end: .03 } });
    G.fejStoev = em('prik', 6, { speed: { min: 10, max: 60 }, angle: { min: 200, max: 340 }, lifespan: { min: 300, max: 600 }, scale: { start: .1, end: .34 }, alpha: { start: .6, end: 0 }, tint: [0xe6d9b0, 0xcfd9a6, 0xffffff] });
    synk(0);
  }
  function motor() {
    spil = new Phaser.Game({
      type: Phaser.AUTO, parent: S.boks, backgroundColor: '#2f7fd6', banner: false, autoFocus: false, input: false, audio: { noAudio: true },
      scale: { mode: Phaser.Scale.NONE, width: S.W * S.dpr, height: S.H * S.dpr, zoom: 1 / S.dpr },
      callbacks: { postBoot: g => { S.boks.insertBefore(g.canvas, ler); g.canvas.setAttribute('aria-hidden', 'true'); } }, scene: { create() { sc = this; byg(); } }
    });
  }
  const pause0 = S.saetPause; S.saetPause = p => { pause0(p); if (spil) { if (S.pause && !spil.isPaused) spil.pause(); else if (!S.pause && spil.isPaused) spil.resume(); } };
  function nySp(o) { if (!G || o.sp) return; o.sp = o.id === SKAB ? sc.add.image(0, 0, 'skab') : sc.add.image(0, 0, 'ting', 't' + o.id); o.sk = sc.add.image(0, 0, 'skygge').setDepth(9); }
  function vaek(o) { if (o.sp) { o.sp.destroy(); o.sk.destroy(); } o.sp = o.sk = null; }
  const stor = id => id === SKAB ? 2.5 : 1.15; // tingens højde på pladsen
  function pop(x, y, tekst, farve = '#fff', st = 24) {
    if (!G) return; const o = sc.add.text(clamp(x, 60, S.W - 60), Math.max(70, y), tekst, { fontFamily: SKRIFT, fontSize: st + 'px', fontStyle: 'bold', color: farve, stroke: '#21352B', strokeThickness: Math.max(4, st * .2), resolution: S.dpr }).setOrigin(.5).setDepth(950).setScale(.4);
    sc.tweens.add({ targets: o, scale: 1, duration: 200, ease: 'Back.easeOut' }); sc.tweens.add({ targets: o, y: o.y - 44, alpha: 0, delay: 700, duration: 450, onComplete: () => o.destroy() });
  }
  const pust = (e, n, x, y) => { if (G && !rolig && n > 0) G[e].explode(n, x, y); }, ryst = (ms, k) => { if (G && !rolig) sc.cameras.main.shake(ms, k); };
  let dampTid = 0;
  function synk(dt) {
    if (!G) return; const b = L.bg, a = rolig ? 0 : 1;
    G.bg.setPosition(b.x, b.y).setScale(b.s); G.hav.setPosition(b.x, b.y).setScale(b.s);
    for (const k of cont) {
      const [x, y, px] = proj(k.X, k.Y, 0), f = px * CB / (CONT.w * 2), hp = k.hop > 0 ? Math.sin((1 - k.hop) * Math.PI) : 0, dx = Math.sin(k.ryst * 28) * k.ryst * 5 * a, vp = k.vip > 0 ? Math.abs(Math.sin(k.vip * 9.4)) * k.vip : 0, ord = G.fs * px * CB / CONT.w >= 10.5;
      if (ord !== k.ord) { k.ord = ord; k.sp.setTexture((ord ? 'ct' : 'cp') + k.g); }
      k.sp.setPosition(x + dx, y - vp * 5 * a).setScale(f * (1 + hp * .04 * a + vp * .05 * a), f * (1 - hp * .07 * a + vp * .05 * a)).setDepth(dyb(k.Y)); k.sk.setPosition(x + px * .06, y - px * .1).setScale(px * 3.7 / 128, px * .62 / 64);
    }
    const ting = (o, x, y, z) => { nySp(o); const [sx, sy, px] = proj(x, y, z), [gx, gy, gp] = proj(x, y, 0), h = stor(o.id); o.sp.setPosition(sx, sy).setScale(px * h / o.sp.height).setRotation(o.rot).setDepth(dyb(y) + .5); o.sk.setPosition(gx, gy).setScale(gp * h * .8 / 128, gp * h * .2 / 64).setAlpha(clamp(.9 - z * .09, .25, .9)); };
    for (const o of fly) ting(o, o.x, o.y, o.z);
    for (const o of affald) { o.vx = lerp(o.vx, o.x, Math.min(1, dt * 7)); ting(o, o.vx, o.y, stor(o.id) * .42); }
    for (const o of retur) { const k = glid(Math.min(1, o.t)); ting(o, lerp(o.fra[0], L.p0[0], k), lerp(o.fra[1], L.p0[1], k), lerp(o.fra[2], L.p0[2], k) + Math.sin(k * Math.PI) * 3.2); }
    // den sure mand
    const m = mand, [x, y, px] = proj(m.X, m.Y, 0), s = px * MANDH / M2.hoej, raab = scene && scene.t < 2.2, foto = scene && scene.t > 1.5 && scene.t < 5.7, glad = S.tilstand === 'slut' && slutAebler >= 2, bag = m.glor > 0 && !scene;
    const sv = Math.sin(S.ur * (9.5 + 5.5 * (m.travl || 0))) * m.gang, hopY = m.gys > 0 ? Math.sin((1 - m.gys / .7) * Math.PI) * px * .45 * a : 0, rst = a && (raab || brum > 0) ? Math.sin(S.ur * 46) * (raab ? 3 : 2.2 * brum) * s : 0;
    G.md.setPosition(x + rst, y - hopY).setScale(s).setDepth(dyb(m.Y) + .3); G.mdSk.setPosition(x, y).setScale(px * 2.3 / 128, px * .5 / 64);
    G.benV.setRotation(sv * .34); G.benH.setRotation(-sv * .34); const bob = Math.abs(sv) * 7 + Math.sin(S.ur * 1.7) * 1.5;
    G.krop.setVisible(!bag && !foto).setY(M2.kropY + bob); G.foto.setVisible(!bag && !!foto).setY(M2.kropY + bob); G.ryg.setVisible(bag).setY(M2.rygY + bob);
    if (foto) { const k = glid(clamp((scene.t - 1.5) / .35, 0, 1)) * (1 - glid(clamp((scene.t - 5.4) / .3, 0, 1))); G.tlf.setVisible(!bag).setY(M2.kropY + 46 + bob + (1 - k) * 110).setAlpha(k); } else G.tlf.setVisible(false);
    const v = glad ? 3 : raab || m.gys > 0 ? 2 : scene ? 1 : surVist > .55 ? 1 : 0, vinkel = (brum > 0 && a ? Math.sin(brum * 24) * .09 * Math.min(1, brum * 3) : 0) + m.ret * m.gang * .07 + Math.sin(S.ur * .9) * .012 - (nik > 0 ? Math.sin(nik * 2 * Math.PI) * .05 : 0);
    G.hoved.setVisible(!bag).setFrame('h' + v).setRotation(vinkel).setY(M2.hals + bob);
    if (a && S.tilstand === 'spil' && !bag && (surVist > .6 || raab) && (dampTid -= dt) < 0) { dampTid = .16; const side = Math.random() < .5 ? -1 : 1; G.damp.explode(1, x + side * px * .62, y - px * 2.3); }
    synkFejoe(dt);
    // vimplen på hegnet viser, hvor det blæser hen
    const g = G.vimpel, vx = halv(HEGN) * .62, [p0x, p0y] = proj(vx, HEGN, 0), [p1x, p1y, pk] = proj(vx, HEGN, 4.2), st = Math.abs(vind) / 1.7, ret = Math.sign(vind) || 1, bl = Math.sin(S.ur * (5 + st * 6)) * pk * .12 * (.3 + st) * a, lg = pk * (1 + st * .9), fald = (1 - st) * pk * 1.1;
    g.clear(); g.lineStyle(Math.max(1.5, pk * .09), 0x8a9296, 1); g.lineBetween(p0x, p0y, p1x, p1y); g.fillStyle(0xc13b2a, 1); g.fillTriangle(p1x, p1y, p1x, p1y + pk * .75, p1x + ret * lg * (vind ? 1 : .25), p1y + pk * .38 + fald + bl); g.fillStyle(0xffffff, 1); g.fillTriangle(p1x, p1y + pk * .22, p1x, p1y + pk * .53, p1x + ret * lg * (vind ? .42 : .1), p1y + pk * .38 + fald * .42 + bl * .42);
  }

  // ---------- Fejø i horisonten og kæmpen, der fejer (en gemt spøg: giver ikke point og koster ikke noget)
  const FKT = [0, 1.3, 1.9, 2.2, 2.8, 3.4, 4, 4.3, 4.9, 6.6], FKX = [-70, -70, -410, -70, -410, 70, 410, 70, 410, 300], FEJTID = 6.6, FEJG = 1500;
  const oeTop = x => Math.abs(x) > 432 ? -3 : 3 + 21 * Math.sqrt(1 - (x / 432) ** 2); // øens overflade over vandet, i øens egne mål
  function fejSpids(tt) { let i = 0; while (i < FKT.length - 2 && tt > FKT[i + 1]) i++; return lerp(FKX[i], FKX[i + 1], glid(clamp((tt - FKT[i]) / (FKT[i + 1] - FKT[i]), 0, 1))); }
  function iFejoe(x, y) { const o = L.oe; return Math.abs(x - o.x) < o.w / 2 + 14 && y < o.y + 14 && y > o.y - Math.max(46, 70 * o.s + 26); }
  function fejStart() {
    if (fej.t >= 0 || !G) return; fej.t = 0; fej.gang++; fej.forrige = -70; if (!scene) mand.glor = FEJTID + .8; const h = hjaelper(); if (h.gys) h.gys(); S.tone(55, 0, 1.3, .12, 'sawtooth', 38); S.tone(82, .1, 1.1, .06, 'triangle', 60); ryst(900, .0025);
  }
  function fejTrin(dt) {
    const f = fej, o = L.oe;
    for (const p of f.ting) if (p.luft) { // det, der flyver
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= FEJG * dt; p.rot += p.vr * dt;
      if (p.vy < 0 && p.y <= 0) { p.luft = false; p.y = 0; const sx = o.x + p.x * o.s, sy = o.y - oeTop(p.x) * o.s; if (Math.abs(p.x) > 425) { p.vand = true; p.rot = r(-1.3, 1.3); pust('plask', 9, sx, o.y); S.tone(r(300, 420), 0, .12, .03, 'sine', 160); } else { p.vand = false; p.rot = p.hjem ? r(-.09, .09) : r(-.32, .32); p.hjem = false; pust('fejStoev', 4, sx, sy); } }
    }
    if (f.t < 0) return; const t0 = f.t; f.t += dt; const tip = fejSpids(f.t), frem = Math.abs(tip) > Math.abs(f.forrige) && Math.sign(tip) === Math.sign(f.forrige), slag = FKT.findIndex(q => q > f.t) >> 1; // slag 1 og 3 tager nogle, 2 og 4 tager resten
    for (const q of [1.3, 2.2, 3.4, 4.3]) if (t0 < q && f.t >= q) { S.tone(820, 0, .38, .035, 'sawtooth', 190); S.tone(300, .02, .3, .03, 'triangle', 120); }
    if (frem) { for (const p of f.ting) if (!p.luft && !p.vand && Math.sign(p.x) === Math.sign(tip) && Math.abs(p.x) > Math.abs(f.forrige) - 12 && Math.abs(p.x) <= Math.abs(tip) && (slag % 2 === 0 || Math.random() < .5 || p.rot)) { p.luft = true; p.vx = Math.sign(tip) * r(150, 520); p.vy = r(420, 800); p.vr = r(-10, 10); S.tone(r(520, 940), 0, .07, .03, 'triangle'); }
      if (!rolig && Math.random() < .7) G.fejStoev.explode(2, o.x + tip * o.s, o.y - oeTop(tip) * o.s); }
    f.forrige = tip;
    if (t0 < 5 && f.t >= 5) { S.tone(196, 0, .16, .05, 'triangle'); S.tone(262, .16, .3, .05, 'triangle'); }
    if (f.t >= FEJTID) { f.t = -1; for (const p of f.ting) if (p.vand && !p.baad) { const maal = Math.sign(p.x) * r(240, 405), T = r(.55, .8); p.luft = true; p.vand = false; p.hjem = Math.random() < .35; p.vx = (maal - p.x) / T; p.vy = FEJG * T / 2; p.vr = r(-5, 5); pust('plask', 5, o.x + p.x * o.s, o.y); } }
  }
  function synkFejoe() {
    const o = L.oe, f = fej; G.oe.setPosition(o.x, o.y).setScale(o.s);
    for (const p of f.ting) { const fl = p.vand ? Math.sin(S.ur * 2.2 + p.f) * 1.2 : 0; p.sp.setPosition(o.x + p.x * o.s, o.y - (oeTop(p.x) + p.y) * o.s + (p.vand ? 3.5 * o.s + fl * o.s * 2 : 0)).setScale(o.s * 1.45).setRotation(p.rot + (p.vand ? fl * .04 : 0)).setDepth(p.luft ? 5.5 : 5); }
    if (f.t < 0) { G.kmp.setVisible(false); return; }
    const tt = f.t, ks = o.ks, op = glid(clamp(tt / 1, 0, 1)) - glid(clamp((tt - 5.6) / 1, 0, 1)), fl = tt < 2.85 ? 1 : tt > 3.35 ? -1 : Math.cos((tt - 2.85) / .5 * Math.PI), tip = fejSpids(tt), sw = clamp((Math.abs(tip) - 70) / 340, 0, 1), led = FKT.findIndex(q => q > tt), u = led > 0 ? (tt - FKT[led - 1]) / (FKT[led] - FKT[led - 1]) : 1, v = .03 + (led === 3 || led === 5 || led === 7 ? Math.sin(u * Math.PI) * .2 : led === 9 || led < 0 ? glid(clamp(u * 4, 0, 1)) * .24 : 0);
    const lx = KMP.spids[0] - KMP.greb[0], ly = KMP.spids[1] - KMP.greb[1], v0 = .03, tx = lx * Math.cos(v0) - ly * Math.sin(v0), ty = lx * Math.sin(v0) + ly * Math.cos(v0) + KMP.skulder[1] - KMP.bund[1]; // kostens spids set fra kæmpens fod, når den fejer
    const slaar = tt > 1.3 && tt < 4.9, gy = o.y - oeTop(tip) * o.s - ty * ks + (1 - op) * 340 * ks + (slaar && !rolig ? Math.sin(tt * 10) * 1.5 * ks : 0);
    G.kmp.setVisible(true).setPosition(o.x + tip * o.s - fl * tx * ks, gy).setScale(fl * ks, ks); G.kKost.setRotation(v);
    G.kHoved.setRotation(Math.sin(tt * 2.6) * .05 + (tt > 4.95 && tt < 5.65 ? Math.sin((tt - 4.95) / .7 * Math.PI * 3) * .2 : 0) - sw * .08);
  }

  // ---------- kastet. Regnes i pladsens egne mål, så buen passer med det, man ser
  function fart(id, az, p) { const rng = lerp(L.rmin, L.rmax, p) * (VAEGT[id] === 2 ? .9 : 1), v = Math.sqrt(TYNGDE * rng / Math.sin(2 * VINKEL)), vh = v * Math.cos(VINKEL); return [vh * Math.sin(az), vh * Math.cos(az), v * Math.sin(VINKEL)]; }
  // ét skridt i luften. Giver besked, når tingen rammer noget: { t: 'ind' | 'kant' | 'bonk' | 'hegn' | 'mand' | 'dunk' | 'jord', k: containeren }
  function skridt(o, dt, vnd, rigtigt) {
    const y0 = o.y, z0 = o.z;
    if (o.let) { const k = 1 - .2 * dt; o.vx = o.vx * k + vnd * dt; o.vy *= k; } // det lette bremses af luften og tager vinden
    o.vz -= TYNGDE * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
    if (rigtigt && !o.ramt && mand.glor <= 0 && o.z < MANDH && o.z > .5 && Math.hypot(o.x - mand.X, o.y - mand.Y) < .8) { o.ramt = true; o.vx = r(-3, 3); o.vy = -Math.abs(o.vy) * .25 - 2; o.vz = 8; return { t: 'mand' }; }
    for (const k of cont) {
      const dx = o.x - k.X, dy = o.y - k.Y; if (Math.abs(dx) > CB / 2 + KANT || dy < -.5 || dy > DYB + KANT + .2) continue;
      if (o.vy > 0 && y0 < k.Y && o.y >= k.Y && o.z < RIM && Math.abs(dx) < CB / 2) { o.y = k.Y - .05; o.vy = -o.vy * .22; o.vx *= .5; return { t: 'bonk', k }; } // forvæggen
      if (o.vz < 0 && z0 > FANG && o.z <= FANG) {
        const ix = CB / 2 - .15 - Math.abs(dx), iy = Math.min(dy - .05, DYB - dy); // over 0: inden for kanten
        if (ix > 0 && iy > 0) return { t: 'ind', k };
        if (ix > -KANT && iy > -KANT && o.hop < 3) { // på kanten: det inderste halve hopper ind, det yderste hopper af
          o.hop++; o.z = FANG; o.vz = -o.vz * .38; const ind = Math.min(ix, iy) > -KANT / 2;
          if (ix < iy) { o.vx = (ind ? -1 : 1) * Math.sign(dx) * (1.4 + Math.abs(o.vx) * .3); o.vy *= .4; }
          else { o.vx *= .5; o.vy = dy < DYB / 2 ? (ind ? Math.max(1.6, o.vy * .3) : -1.2 - o.vy * .2) : -1.8; } // bagkanten sender den altid ned i containeren
          return { t: 'kant', k };
        }
      }
    }
    if (o.vy > 0 && y0 < HEGN - .2 && o.y >= HEGN - .2 && o.z < 2.3) { o.y = HEGN - .25; o.vy = -o.vy * .3; return { t: 'hegn' }; }
    if (o.z <= .3) {
      o.z = .3; const hv = halv(o.y) - .5; if (Math.abs(o.x) > hv && o.y < HEGN) { o.x = Math.sign(o.x) * hv; o.vx = -o.vx * .4; }
      if (o.vz < -4 && o.hop < 5) { o.hop++; o.vz = -o.vz * .3; o.vx *= .55; o.vy *= .55; return { t: 'dunk' }; }
      o.vz = 0; return { t: 'jord' };
    }
    return null;
  }
  const nyFlyver = (id, az, p) => { const [vx, vy, vz] = fart(id, az, p); return { id, x: L.p0[0], y: L.p0[1], z: L.p0[2], vx, vy, vz, let: VAEGT[id] === 0, hop: 0, t: 0, rot: 0, vr: 0 }; };
  // buen, som den bliver uden vind. Stopper ved det første, tingen rammer
  function forudse(id, az, p) { const o = nyFlyver(id, az, p), pkt = []; let h = null; for (let i = 0; i < 300 && !h; i++) { h = skridt(o, 1 / 60, 0, false); if (i % 3 === 2) pkt.push([o.x, o.y, o.z]); } return { pkt, slut: [o.x, o.y, o.z], h }; }
  function sigte() {
    if (sigt) { const len = Math.hypot(sigt.dx, sigt.dy); maalet = { az: clamp(Math.atan2(-sigt.dx, Math.max(sigt.dy, 1)) * .8, -.9, .9), p: sigt.dy > 0 ? clamp(len / L.traek, 0, 1) : 0 }; }
    bane = nu && maalet.p >= .1 ? forudse(nu.id, maalet.az, maalet.p) : null;
  }
  function kast() {
    if (!nu || scene || maalet.p < .1) return false; const o = nyFlyver(nu.id, maalet.az, maalet.p); o.rot = nu.rot; o.vr = r(-5, 5) * (o.id === SKAB ? .25 : 1); fly.push(o);
    nu = null; vent = .45; sigt = null; bane = null; foerste = false; spiller().kast = 1; spiller().greb = null; S.lyd('kast'); return true;
  }
  function fjern(liste, o) { const i = liste.indexOf(o); if (i >= 0) liste.splice(i, 1); }
  function frigoer(o) { // det, der lander bag en container eller uden for billedet, triller frem, så man kan se det og nå det
    for (const k of cont) { const dx = o.x - k.tx, dy = o.y - k.ty; if (Math.abs(dx) < CB / 2 + .5 && dy > -.4 && dy < DYB + 4) o.x = k.tx + (dx >= 0 ? 1 : -1) * (CB / 2 + .6); }
    o.y = clamp(o.y, L.naer + 1, HEGN - .7); const hv = halv(o.y) - .6; o.x = clamp(o.x, -hv, hv);
    for (const k of cont) { const dx = o.x - k.tx, dy = o.y - k.ty; if (Math.abs(dx) < CB / 2 + .3 && dy > -.4 && dy < DYB + 4) o.y = Math.max(L.naer + 1, k.ty - .8); }
  }
  const LYD = [() => S.tone(150, 0, .12, .08, 'sine', 70), () => { S.tone(2100, 0, .08, .04, 'sine', 1500); S.tone(2800, .03, .1, .03, 'sine', 1900); S.tone(1700, .07, .13, .03); }, () => { S.tone(190, 0, .25, .09, 'triangle', 120); S.tone(640, 0, .3, .04, 'sine', 600); }, () => S.tone(240, 0, .08, .09, 'square', 140), () => S.tone(170, 0, .16, .06, 'sine', 90)];
  const DRYS = ['pap', 'skaar', 'gnist', 'spaan', 'blad'];
  function surere(m, aarsag, id, c) { sur = Math.min(1, sur + m); brum = .7; stribe = 0; if (sur >= 1) startScene(aarsag, id, c); else S.boble(valg(aarsag === 'jord' ? t.rod : aarsag === 'hoved' ? t.av : t.brum), hosMand, 1.3); }
  function land(o, k) {
    fjern(fly, o); const g = gruppe(o.id), rigtig = g === k.g, [x, y, px] = proj(k.X, k.Y + DYB / 2, FANG), sk = o.id === SKAB;
    if (o.sp) { const sp = o.sp; o.sk.destroy(); o.sp = o.sk = null; sp.setDepth(dyb(k.Y) - .2); sc.tweens.add({ targets: sp, scale: sp.scale * .6, y: sp.y + px * .7, alpha: .2, duration: 170, onComplete: () => sp.destroy() }); }
    LYD[k.g](); pust(DRYS[k.g], sk ? 22 : 9, x, y); k.hop = 1; if (sk) { ryst(260, .006); S.lyd('stor'); }
    if (rigtig) {
      rigtige++; stribe++; elPoint.textContent = rigtige; const p = elPoint.parentNode; p.classList.remove('plus'); void p.offsetWidth; p.classList.add('plus');
      sur = Math.max(0, sur - .08); nik = .5; S.lyd('find'); pust('glimt', 8, x, y); spiller().jubel(sk, sk ? 1.2 : .5);
      if (stribe >= 2) { pop(x, y - px * 1.5, t.stribe(stribe), '#ffe9a0', L.hoej ? 21 : 26); S.tone(620 + Math.min(8, stribe) * 70, .08, .14, .05); if (stribe % 3 === 0 && !S.taler()) { S.boble(valg(t.godt), hosHjaelper, 1.4); hjaelper().jubel(false, .7); } }
      else if (sur < .2 && Math.random() < .2 && !S.taler()) S.boble(valg(t.naa), hosMand, 1.3);
    } else {
      k.ryst = 1; cont[g].vip = 1; S.lyd('bump'); surere(.34, 'cont', o.id, k.g); if (sur < 1 && S.ur - sidsteTip > 8) { tipVent = 1.5; tipNr = g; }
    }
  }
  function flyTrin(dt) {
    for (const o of [...fly]) {
      o.t += dt; o.rot += o.vr * dt; let h = null; for (let i = 0; i < 3 && !h; i++) h = skridt(o, dt / 3, vind, true);
      if (!h) { if (o.t > 8) { fjern(fly, o); vaek(o); } continue; }
      const [x, y, px] = proj(o.x, o.y, o.z);
      if (h.t === 'ind') land(o, h.k);
      else if (h.t === 'kant') { S.tone(520, 0, .05, .07, 'square', 330); pust('gnist', 5, x, y); h.k.hop = Math.max(h.k.hop, .5); o.vr = r(-9, 9); }
      else if (h.t === 'bonk') { S.lyd('sten'); S.tone(130, 0, .12, .08, 'triangle', 80); h.k.ryst = Math.max(h.k.ryst, .5); o.vr = r(-7, 7); }
      else if (h.t === 'hegn') { S.tone(1250, 0, .25, .025, 'sawtooth', 700); o.vr = r(-6, 6); }
      else if (h.t === 'mand') { mand.gys = .7; S.lyd('ram'); hjaelper().jubel(false, .6); ryst(120, .003); pust('gnist', 6, x, y); o.vr = r(-10, 10); surere(.25, 'hoved', o.id, gruppe(o.id)); }
      else if (h.t === 'dunk') { S.lyd('sten'); pust('stoev', 4, x, y + px * .3); o.vr *= .5; }
      else if (h.t === 'jord') {
        fjern(fly, o); pust('stoev', 3, x, y + px * .3);
        if (o.y > HEGN) { vaek(o); surere(.34, 'hegn', o.id, gruppe(o.id)); if (sur < 1) S.boble(t.over, hosHjaelper, 1.8); } // over hegnet: den er væk
        else { o.vx = o.x; o.t = 0; frigoer(o); affald.push(o); stribe = 0; if (!o.ramt && !trykSagt && !S.taler()) { trykSagt = true; S.boble(t.tryk, hosHjaelper, 2.8); } }
      }
    }
    for (const o of [...retur]) if ((o.t += dt / .55) >= 1) { fjern(retur, o); vaek(o); koe.splice(nr, 0, o.id); if (!nu) vent = Math.min(vent, .12); }
  }
  let trykSagt = false, kendt = new Set(), besked = null;
  function tilbage(o) { fjern(affald, o); o.fra = [o.vx, o.y, stor(o.id) * .42]; o.t = 0; o.vr = 0; retur.push(o); }
  function samlOp(o) { tilbage(o); S.tone(880, 0, .07, .05); S.tone(1175, .07, .1, .05); if (mand.til && mand.til.o === o) mand.til = null; if (Math.random() < .3 && !S.taler()) S.boble(valg(t.saml), hosHjaelper, 1.1); }
  function affaldVed(x, y) { let bedst = null, bd = 1e9; for (const o of affald) { const [sx, sy, px] = proj(o.vx, o.y, stor(o.id) * .42), d = Math.hypot(x - sx, y - sy); if (d < Math.max(34, px * 1.1) && d < bd) { bd = d; bedst = o; } } return bedst; }

  // ---------- den sure mand går rundt: hen til det, der ligger på jorden, og ellers frem og tilbage foran containerne
  function mandTrin(dt) {
    const m = mand; m.gys = Math.max(0, m.gys - dt); let gaar = 0;
    if (m.glor > 0) m.glor -= dt;
    else if (S.tilstand === 'spil' && !scene) {
      if (m.skaeld > 0) { if ((m.skaeld -= dt) <= 0 && m.til && m.til.o) { if (affald.includes(m.til.o)) tilbage(m.til.o); m.til = null; } }
      else {
        if (m.til && m.til.o && !affald.includes(m.til.o)) m.til = null;
        if ((!m.til || !m.til.o) && affald.length) m.til = { o: affald.reduce((a, b) => Math.hypot(b.x - m.X, b.y - m.Y) < Math.hypot(a.x - m.X, a.y - m.Y) ? b : a) };
        if (!m.til) { const [hx, hy] = mandHjem(); if ((m.vent -= dt) <= 0) { m.side = -m.side; m.vent = mandPlads(m.side)[1] <= mandPlads(-m.side)[1] + 200 ? r(9, 15) : r(4.5, 6.5); m.til = { hjem: true }; } else if (Math.hypot(hx - m.X, hy - m.Y) > .2) m.til = { hjem: true }; }
        if (m.til) {
          const o = m.til.o, [tx, ty] = o ? [o.x + (m.X < o.x ? -.95 : .95), o.y - .1] : mandHjem(), dx = tx - m.X, dy = ty - m.Y, d = Math.hypot(dx, dy), v = (o ? MFART[laes] * (1 + .3 * sur) : 2.6) * dt; m.travl = lerp(m.travl || 0, o ? 1 : 0, Math.min(1, dt * 8));
          if (d <= Math.max(.12, v)) { m.X = tx; m.Y = ty; if (o) { m.skaeld = .7; S.lyd('bump'); surere(o.ramt ? .06 : .2, 'jord', o.id, gruppe(o.id)); } else m.til = null; }
          else { m.X += dx / d * v; m.Y += dy / d * v; m.ret = Math.sign(dx); gaar = 1; }
        }
      }
    }
    m.gang = lerp(m.gang, gaar, Math.min(1, dt * 9));
  }

  // ---------- spillets gang
  function nytLaes(n) {
    laes = n; const gl = plads.join(); do { for (let i = 4; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[plads[i], plads[j]] = [plads[j], plads[i]]; } } while (plads.join() === gl);
    spejl = Math.random() < .5 ? -1 : 1; vind = VIND[n] * (Math.random() < .5 ? -1 : 1); opstil(false); mand.vent = Math.min(mand.vent, 2.5); skift = 1; vent = 1.6; S.boble(t.laes, hosHjaelper, 2.6); hjaelper().vink = 1.2; if (n === 1) besked = { vent: 3.6, tekst: t.vind }; S.tone(70, 0, 1, .08, 'sawtooth', 48); ryst(700, .002);
  }
  function nyTing() {
    if (nr >= koe.length) return; const id = koe[nr], ny = !kendt.has(id), l = Math.min(2, Math.floor(friske / LAES)); if (ny && l > laes) return nytLaes(l);
    nr++; if (ny) { kendt.add(id); friske++; } nu = { id, x: L.hjem[0], y: L.hjem[1], fase: 'ind', t: 0, rot: id === SKAB ? 0 : r(-.12, .12), st: 1 };
    if (id === SKAB && !sidstSkab) { sidstSkab = true; S.boble(t.skab, hosHjaelper, 2.8); hjaelper().vink = 1.2; }
  }
  function startScene(aarsag, ting, c) { scene = { t: 0, ting, cont: c, aarsag, blitz: 0, tal: Math.round(r(4, 38)), raabt: false }; sigt = null; bane = null; tipVent = 0; mand.glor = 0; }
  function sceneTrin(dt) {
    const q = scene, foer = q.t; q.t += dt; q.blitz = Math.max(0, q.blitz - dt / .55);
    if (!q.raabt) { q.raabt = true; S.boble(t.raab[raabNr++ % t.raab.length], hosMand, 2.1); S.lyd('boss'); }
    if (foer < 2.2 && q.t >= 2.2) { q.blitz = 1; fotos++; S.lyd('stor'); spiller().oer = 1.5; S.boble(null); }
    if (q.t >= 6) { scene = null; sur = 0; if (S.ur - sidsteTip > 8) { S.boble(t.pyt, hosHjaelper, 2.2); sidsteTip = S.ur; hjaelper().vink = 1.2; } if (tast) sigte(); }
  }
  function faerdig() {
    const a = rigtige >= GRAENSER[1] ? 3 : rigtige >= GRAENSER[0] ? 2 : 1; slutAebler = a; nu = null; sigt = null; bane = null; scene = null; tast = false; elTid.parentNode.classList.remove('knap'); spiller().greb = null;
    S.slut(t.slut(rigtige), t.efter[a - 1] + (fotos ? ' ' + t.fotos(fotos) : ''), t.fakta, { aebler: a, kilde: KILDE }); spiller().jubel(a === 3, 1.2); hjaelper().vink = 2; S.lyd('slut');
  }
  function trin(dt) {
    if (!L) return;
    for (const k of cont) { k.hop = Math.max(0, k.hop - dt / .45); k.ryst = Math.max(0, k.ryst - dt / .5); k.vip = Math.max(0, k.vip - dt / 1.6); }
    brum = Math.max(0, brum - dt); nik = Math.max(0, nik - dt); surVist = lerp(surVist, sur, Math.min(1, dt * 5));
    if (G) fejTrin(dt); mandTrin(dt);
    const p = spiller(), h = hjaelper(), spiller_ = S.tilstand === 'spil';
    if (fej.t >= 0) { const q = [clamp((L.oe.x - L.spiller.x) / 200, -1, 1), -1]; p.kig = h.kig = q; }
    else if (spiller_) { const o = fly[fly.length - 1], [sx, sy] = o ? proj(o.x, o.y, o.z) : nu ? [nu.x, nu.y] : [S.W / 2, S.H * .4]; p.kig = [clamp((sx - L.spiller.x) / 160, -1, 1), clamp((sy - (L.spiller.y - 500 * L.spiller.s)) / 160, -1, 1)]; h.kig = [clamp((sx - L.hjaelper.x) / 300, -1, 1), clamp((sy - L.hjaelper.y) / 300, -1, 0)]; }
    blade = blade.filter(q => (q.t += dt) < q.l); for (const q of blade) { q.x += q.vx * dt; q.y += q.vy * dt + Math.sin(q.t * 5 + q.f) * 14 * dt; }
    if (spiller_) {
      tid -= dt; const s = Math.max(0, Math.ceil(tid)); if (s !== sidsteTal) { elTid.textContent = s; elTid.parentNode.classList.toggle('knap', s <= 10 && s > 0); if (s <= 5 && s > 0) S.lyd('tik'); sidsteTal = s; }
      if (tid <= 15 && !dyttet) { dyttet = true; for (const q of [0, .26]) { S.tone(392, q, .2, .05, 'square'); S.tone(494, q, .2, .04, 'square'); } S.boble(t.koe, hosHjaelper, 2.4); }
      if (tid <= 0) { faerdig(); synk(dt); return; }
    }
    if (spiller_ && !scene) {
      if (vind && !rolig && Math.random() < dt * 5 * Math.abs(vind)) blade.push({ x: vind > 0 ? -12 : S.W + 12, y: r(L.yH + 50, S.H * .78), vx: Math.sign(vind) * r(90, 190) * Math.abs(vind), vy: r(-8, 22), t: 0, l: r(3, 6), f: r(0, 6), s: r(3, 5.5), c: valg(['#d9a03a', '#8fae4a', '#c9853a']) });
      if (tipVent > 0 && (tipVent -= dt) <= 0 && !S.taler()) { S.boble(t.tip[tipNr], hosHjaelper, 2); sidsteTip = S.ur; }
      if (besked && (besked.vent -= dt) <= 0) { if (!S.taler()) { S.boble(besked.tekst, hosHjaelper, 3); besked = null; } else besked.vent = .4; }
      if (skift > 0) { skift = Math.max(0, skift - dt / 1.25); const k = glid(1 - skift); for (const q of cont) { q.X = lerp(q.fx, q.tx, k); q.Y = lerp(q.fy, q.ty, k); if (!rolig) q.hop = Math.max(q.hop, .25 + .25 * Math.sin(S.ur * 30 + q.g)); if (skift === 0) { const [x, y, px] = proj(q.X, q.Y, 0); pust('stoev', 6, x, y - px * .1); } } if (skift === 0) { for (const o of affald) frigoer(o); if (sigt || tast) sigte(); } }
      flyTrin(dt);
      if (!nu) { if ((vent -= dt) <= 0) nyTing(); if (!nu && nr >= koe.length && !fly.length && !affald.length && !retur.length && (slutVent += dt) > .9) { faerdig(); synk(dt); return; } }
      else {
        slutVent = 0; const q = nu;
        if (q.fase === 'ind') { q.t += dt / .28; q.st = q.t >= 1 ? 1 : 1 + Math.sin(q.t * Math.PI) * .18 - (1 - q.t) * .9; if (q.t >= 1) { q.fase = 'klar'; if (tast) sigte(); } }
        const aktiv = sigt || tast, tr = aktiv ? maalet.p * L.traek * .42 : 0, v = maalet.az / .8, k = Math.min(1, dt * 22);
        q.x = lerp(q.x, L.hjem[0] - Math.sin(v) * tr, k); q.y = lerp(q.y, L.hjem[1] + Math.cos(v) * tr, k); if (q.fase !== 'ind') q.st = lerp(q.st, aktiv ? 1.08 : 1, Math.min(1, dt * 12));
        p.greb = q.fase === 'ind' ? null : [[q.x - L.is * .16, q.y + L.is * .12], null];
      }
    } else if (spiller_) sceneTrin(dt);
    synk(dt);
  }

  // ---------- det, der tegnes oven på pladsen: buen, Askør og Lilleør, traileren, måleren og telefonen
  const SKILT = ['#1f56a8', '#1f56a8', '#1f56a8', '#1f56a8', '#6f8a2c'];
  function pikto(c, g, x, y, s) { // hvide tegn på skiltene, så man ikke behøver at kunne læse
    c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = .085; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = c.fillStyle = '#fff'; c.beginPath();
    if (g === 0) { c.rect(-.3, -.08, .6, .44); c.moveTo(-.3, -.08); c.lineTo(-.44, -.32); c.moveTo(.3, -.08); c.lineTo(.44, -.32); c.moveTo(-.3, -.08); c.lineTo(-.12, -.3); c.lineTo(.12, -.3); c.lineTo(.3, -.08); c.moveTo(0, -.08); c.lineTo(0, .1); c.stroke(); }
    else if (g === 1) { c.moveTo(-.06, -.44); c.lineTo(.06, -.44); c.lineTo(.06, -.2); c.quadraticCurveTo(.19, -.12, .19, .02); c.lineTo(.19, .36); c.quadraticCurveTo(.19, .42, .13, .42); c.lineTo(-.13, .42); c.quadraticCurveTo(-.19, .42, -.19, .36); c.lineTo(-.19, .02); c.quadraticCurveTo(-.19, -.12, -.06, -.2); c.closePath(); c.fill(); }
    else if (g === 2) { c.arc(0, 0, .36, 0, 7); c.stroke(); c.lineWidth = .04; c.beginPath(); for (let i = 0; i < 6; i++) { const v = i * Math.PI / 6 + .2; c.moveTo(Math.cos(v) * .34, Math.sin(v) * .34); c.lineTo(-Math.cos(v) * .34, -Math.sin(v) * .34); } c.stroke(); c.beginPath(); c.arc(0, 0, .07, 0, 7); c.fill(); }
    else if (g === 3) { c.rotate(-.2); for (const [x, y, w] of [[-.4, -.3, .7], [-.3, -.08, .76], [-.44, .14, .8]]) { c.beginPath(); c.rect(x, y, w, .15); c.fill(); } }
    else { c.moveTo(-.3, .32); c.quadraticCurveTo(-.4, -.3, .34, -.38); c.quadraticCurveTo(.42, .3, -.3, .32); c.fill(); c.beginPath(); c.moveTo(-.3, .32); c.lineTo(-.42, .44); c.stroke(); c.strokeStyle = SKILT[4]; c.lineWidth = .045; c.beginPath(); c.moveTo(-.24, .26); c.quadraticCurveTo(0, 0, .24, -.26); c.stroke(); }
    c.restore();
  }
  function tegnTing(c, id, x, y, st, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    if (id === SKAB) { const h = L.is * 1.45 * st, w = h * B.skab.width / B.skab.height; c.drawImage(B.skab, -w / 2 + L.is * .12, -h * .62, w, h); }
    else { const s = L.is * st; c.drawImage(B.ting, (id % 5) * FELT, Math.floor(id / 5) * FELT, FELT, FELT, -s / 2, -s / 2, s, s); }
    c.restore();
  }
  function citron(c, x, y, rr, k) { // sur citron øverst på måleren. k er surheden fra 0 til 1
    c.save(); c.translate(x, y); c.rotate(-.18); c.fillStyle = '#f3d02f'; c.strokeStyle = '#a9821a'; c.lineWidth = rr * .09; c.lineJoin = 'round'; c.beginPath();
    c.moveTo(-rr * 1.22, 0); c.quadraticCurveTo(-rr * 1.02, -rr * .86, 0, -rr * .86); c.quadraticCurveTo(rr * 1.02, -rr * .86, rr * 1.22, 0); c.quadraticCurveTo(rr * 1.02, rr * .86, 0, rr * .86); c.quadraticCurveTo(-rr * 1.02, rr * .86, -rr * 1.22, 0); c.closePath(); c.fill(); c.stroke();
    c.rotate(.18); c.strokeStyle = c.fillStyle = '#3a2a0c'; c.lineCap = 'round'; c.lineWidth = rr * .11;
    for (const q of [-1, 1]) { c.beginPath(); c.arc(q * rr * .36, -rr * .08, rr * .09, 0, 7); c.fill(); c.beginPath(); c.moveTo(q * rr * .58, -rr * (.42 + k * .12)); c.lineTo(q * rr * .16, -rr * (.42 - k * .22)); c.stroke(); }
    c.beginPath(); c.moveTo(-rr * .34, rr * .38); c.quadraticCurveTo(0, rr * (.38 + .2 - k * .52), rr * .34, rr * .38); c.stroke(); c.restore();
  }
  function tegnMaaler(c) {
    const m = L.maaler, s = m.s, x0 = m.x - MAALER.w * s / 2, y0 = m.bund - MAALER.h * s; c.fillStyle = 'rgba(60,48,30,.3)'; c.beginPath(); c.ellipse(m.x, m.bund - (MAALER.h - MAALER.bund) * s - 4 * s, 70 * s, 13 * s, 0, 0, 7); c.fill(); c.drawImage(B.maaler, x0, y0, MAALER.w * s, MAALER.h * s);
    const [a, b, d, e] = MAALER.plade, px = x0 + a * s, py = y0 + b * s, pw = (d - a) * s, ph = (e - b) * s, k = clamp(surVist, 0, 1), top = scene && scene.t < 2.2;
    const rr = pw * .27, ry = !rolig && (k > .72 || top) ? Math.sin(S.ur * 42) * pw * .025 : 0; citron(c, px + pw / 2 + ry, py + pw * .36, rr, top ? 1 : k);
    const rx = px + pw * .5, rt = py + pw * .82, rb = py + ph - pw * .2, rw = pw * .3, hh = rb - rt; c.lineCap = 'round';
    c.strokeStyle = '#21352B'; c.lineWidth = rw; c.beginPath(); c.moveTo(rx, rt); c.lineTo(rx, rb); c.stroke(); c.strokeStyle = '#EFE6D3'; c.lineWidth = rw * .74; c.beginPath(); c.moveTo(rx, rt); c.lineTo(rx, rb); c.stroke();
    const g = c.createLinearGradient(0, rb, 0, rt); g.addColorStop(0, '#5c9a42'); g.addColorStop(.5, '#e9c22c'); g.addColorStop(1, '#B23425'); c.strokeStyle = g; c.beginPath(); c.moveTo(rx, rb); c.lineTo(rx, rb - Math.max(.001, (top ? 1 : k) * hh)); c.stroke();
    c.strokeStyle = '#21352B'; c.lineWidth = Math.max(1, pw * .03); c.lineCap = 'butt'; for (const q of [1 / 3, 2 / 3]) { c.beginPath(); c.moveTo(rx - rw * .5, rb - hh * q); c.lineTo(rx - rw * .18, rb - hh * q); c.stroke(); }
  }
  function ombryd(c, tekst, bred) { const ud = []; let l = ''; for (const o of tekst.split(' ')) { const n = l ? l + ' ' + o : o; if (l && c.measureText(n).width > bred) { ud.push(l); l = o; } else l = n; } ud.push(l); return ud; }
  function rund(c, x, y, w, h, rr) { c.beginPath(); c.moveTo(x + rr, y); c.arcTo(x + w, y, x + w, y + h, rr); c.arcTo(x + w, y + h, x, y + h, rr); c.arcTo(x, y + h, x, y, rr); c.arcTo(x, y, x + w, y, rr); c.closePath(); }
  function tegnOpslag(c) { // mandens telefon med opslaget. Tegnet, uden logoer
    const q = scene, ind = glid(clamp((q.t - 2.45) / .35, 0, 1)), ud = glid(clamp((q.t - 5.55) / .35, 0, 1)); if (ind <= 0 || ud >= 1) return;
    const W = S.W, H = S.H, w = Math.min(W * .8, 340, (H - 40) / 1.5), u = w / 300, m = 11 * u, sw = w - 2 * m; c.font = `400 ${15.5 * u}px ${SKRIFT}`; const linjer = ombryd(c, t.opslag[q.aarsag](t.ting[q.ting], t.skilt[q.cont]), sw - 30 * u).slice(0, 3), bh = sw * .8, h = m + (98 + linjer.length * 20 - 6) * u + bh + 46 * u + m, cx = W / 2, cy = H / 2 + (1 - ind) * H * .9 + ud * H * .9;
    c.save(); c.fillStyle = `rgba(22,48,61,${.5 * ind * (1 - ud)})`; c.fillRect(0, 0, W, H); c.translate(cx, cy); c.rotate(rolig ? 0 : -.035 + (1 - ind) * .2); c.translate(-w / 2, -h / 2);
    c.shadowColor = 'rgba(10,20,26,.45)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.fillStyle = '#1d2226'; rund(c, 0, 0, w, h, 30 * u); c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    const sh = h - 2 * m; c.save(); rund(c, m, m, sw, sh, 21 * u); c.clip(); c.fillStyle = '#FBF8F1'; c.fillRect(m, m, sw, sh);
    c.fillStyle = '#1d2226'; rund(c, w / 2 - 26 * u, m + 7 * u, 52 * u, 12 * u, 6 * u); c.fill();
    // hvem der har lagt det op
    const ax = m + 34 * u, ay = m + 54 * u, ar = 19 * u; c.save(); c.beginPath(); c.arc(ax, ay, ar, 0, 7); c.fillStyle = '#e0ab1c'; c.fill(); c.clip(); c.drawImage(B.mand, 2 * MAND.hoved, MAND.h, MAND.hoved, MAND.hoved, ax - ar * 1.25, ay - ar * 1.32, ar * 2.5, ar * 2.5); c.restore();
    c.fillStyle = '#21352B'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `700 ${16 * u}px ${SKRIFT}`; c.fillText(t.navn, ax + ar + 9 * u, ay - 2 * u); c.fillStyle = '#4A5A5E'; c.font = `400 ${12.5 * u}px ${SKRIFT}`; c.fillText(t.sted, ax + ar + 9 * u, ay + 14 * u);
    // teksten
    c.fillStyle = '#1B2A2E'; c.font = `400 ${15.5 * u}px ${SKRIFT}`; let y = m + 98 * u; for (const l of linjer) { c.fillText(l, m + 15 * u, y); y += 20 * u; }
    // billedet: figuren i blitzlyset foran containeren
    const bx = m, by = y - 6 * u, bw = sw; c.save(); c.beginPath(); c.rect(bx, by, bw, bh); c.clip();
    c.drawImage(B.bg, BG.w * .32, BG.h * .16, BG.w * .36, BG.w * .36 * bh / bw, bx, by, bw, bh);
    const cs = bw * .62 / CONT.w; c.drawImage(B.containere, q.cont * CONT.w, 0, CONT.w, CONT.h, bx + bw * .5, by + bh * .12, CONT.w * cs, CONT.h * cs);
    const f = model[S.hvem]; f.mund = .7; f.oer = 1; f.glad = .5; f.stor = true; f.tid = 2.2; f.hoved = -.08; const fs = bh * .82 / 885; f.tegn(c, bx + bw * .36, by + bh * 1.02, fs);
    const s2 = bw * .2; c.save(); c.translate(bx + bw * .66, by + bh * .8); c.rotate(-.5); if (q.ting === SKAB) c.drawImage(B.skab, -s2 * .55, -s2 * .8, s2 * 1.1, s2 * 1.1 * B.skab.height / B.skab.width); else c.drawImage(B.ting, (q.ting % 5) * FELT, Math.floor(q.ting / 5) * FELT, FELT, FELT, -s2 / 2, -s2 / 2, s2, s2); c.restore();
    const bl = c.createRadialGradient(bx + bw * .4, by + bh * .45, 0, bx + bw * .4, by + bh * .45, bw * .8); bl.addColorStop(0, 'rgba(255,255,255,.34)'); bl.addColorStop(.5, 'rgba(255,255,255,.06)'); bl.addColorStop(1, 'rgba(20,30,40,.3)'); c.fillStyle = bl; c.fillRect(bx, by, bw, bh); c.restore();
    // hvor mange der synes, det er surt
    const ry = by + bh + 24 * u; citron(c, m + 26 * u, ry - 1 * u, 9 * u, 1); c.fillStyle = '#4A5A5E'; c.font = `600 ${14 * u}px ${SKRIFT}`; c.fillText(t.surt(q.tal), m + 43 * u, ry + 4 * u);
    c.restore(); c.restore();
  }
  function tegnBue(c) { // prikkerne viser buen uden vind. I første læs hele vejen, senere kun starten
    const andel = BUE[laes], n = Math.ceil(bane.pkt.length * andel); c.lineWidth = 1.5;
    for (let i = 0; i < n; i++) { const [x, y, px] = proj(...bane.pkt[i]), rr = clamp(px * .1, 2.4, 6.5), a = andel < 1 ? 1 - i / n * .75 : 1; c.fillStyle = `rgba(255,255,255,${.95 * a})`; c.strokeStyle = `rgba(33,53,43,${.6 * a})`; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); c.stroke(); }
    if (andel < 1) return; const [x, y, px] = proj(...bane.slut), ok = bane.h && bane.h.t === 'ind'; c.lineWidth = Math.max(2.5, px * .09); c.strokeStyle = 'rgba(33,53,43,.55)'; c.beginPath(); c.ellipse(x, y, px * .62, px * .26, 0, 0, 7); c.stroke(); c.lineWidth = Math.max(1.8, px * .06); c.strokeStyle = ok ? '#b8f08a' : '#fff'; c.beginPath(); c.ellipse(x, y, px * .62, px * .26, 0, 0, 7); c.stroke();
  }
  function tegnFinger(c) { // første ting: en finger viser, at man trækker bagud og slipper
    const u = (S.ur % 1.9) / 1.9, k = glid(clamp(u / .55, 0, 1)), a = u < .1 ? u / .1 : u > .75 ? Math.max(0, 1 - (u - .75) / .2) : 1, x = L.hjem[0] - 8, y0 = L.hjem[1] + L.is * .15, y = y0 + k * L.traek * .62;
    c.save(); c.globalAlpha = a * .95; c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.setLineDash([2, 9]); c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(255,255,255,.9)'; c.strokeStyle = '#21352B'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 6, y - 2); c.lineTo(x, y + 5); c.lineTo(x + 6, y - 2); c.stroke(); c.restore();
  }
  function tegn(c) {
    if (!L) return; const spiller_ = S.tilstand === 'spil', p = L.spiller, h = L.hjaelper, tr = L.trailer, a = spiller(), b = hjaelper();
    for (const q of blade) { c.save(); c.translate(q.x, q.y); c.rotate(q.t * 4 + q.f); c.globalAlpha = Math.min(1, (q.l - q.t) * 2, q.t * 4) * .9; c.fillStyle = q.c; c.beginPath(); c.ellipse(0, 0, q.s, q.s * .45, 0, 0, 7); c.fill(); c.restore(); }
    if (spiller_) for (const o of affald) { const [x, y, px] = proj(o.vx, o.y, stor(o.id) * .42), rr = Math.max(24, px * .85), pu = rolig ? 0 : .5 + .5 * Math.sin(S.ur * 7); c.lineWidth = 3; c.setLineDash([7, 6]); c.lineDashOffset = rolig ? 0 : -S.ur * 22; c.strokeStyle = 'rgba(33,53,43,.5)'; c.beginPath(); c.ellipse(x, y + 1.5, rr * (1 + pu * .07), rr * .7 * (1 + pu * .07), 0, 0, 7); c.stroke(); c.strokeStyle = `rgba(255,255,255,${.75 + .25 * pu})`; c.beginPath(); c.ellipse(x, y, rr * (1 + pu * .07), rr * .7 * (1 + pu * .07), 0, 0, 7); c.stroke(); c.setLineDash([]); }
    if (spiller_ && bane && nu && (sigt || tast) && !scene) tegnBue(c);
    b.tegn(c, h.x, h.y, h.s); tegnMaaler(c); a.tegn(c, p.x, p.y, p.s); c.drawImage(B.trailer, tr.x, tr.y, TRAILER.w * tr.s, TRAILER.h * tr.s);
    if (nu) tegnTing(c, nu.id, nu.x, nu.y, Math.max(.01, nu.st), nu.rot);
    if (spiller_ && foerste && nu && nu.fase === 'klar' && !sigt && !tast && !scene && !rolig) tegnFinger(c);
    if (spiller_ && scene) { tegnOpslag(c); if (scene.blitz > 0) { c.fillStyle = `rgba(255,255,255,${scene.blitz * (rolig ? .45 : .95)})`; c.fillRect(0, 0, S.W, S.H); } }
  }

  // ---------- styring: træk bagud og slip, tryk på det, der ligger på jorden, eller brug tasterne
  ler.addEventListener('pointerdown', e => {
    if (S.pause || S.tilstand !== 'spil') return; const [x, y] = S.punkt(e); if (e.pointerType !== 'mouse') e.preventDefault();
    if (scene) { if (scene.t > 3.4 && scene.t < 5.55) scene.t = 5.55; return; }
    const o = affaldVed(x, y); if (o) return samlOp(o);
    if (iFejoe(x, y)) return fejStart();
    if (nu && !sigt) { sigt = { id: e.pointerId, x0: x, y0: y, dx: 0, dy: 0 }; tast = false; sigte(); try { ler.setPointerCapture(e.pointerId); } catch (f) { } }
  });
  ler.addEventListener('pointermove', e => {
    const [x, y] = S.punkt(e); if (sigt && e.pointerId === sigt.id) { sigt.dx = x - sigt.x0; sigt.dy = y - sigt.y0; sigte(); }
    ler.style.cursor = S.tilstand !== 'spil' || scene ? '' : sigt ? 'grabbing' : affaldVed(x, y) ? 'pointer' : nu ? 'grab' : '';
  });
  const slip = (e, afbrudt) => { if (!sigt || e.pointerId !== sigt.id) return; if (!afbrudt && maalet.p >= .14) { if (!kast()) sigt = null; } else { sigt = null; bane = null; } };
  ler.addEventListener('pointerup', e => slip(e, false)); ler.addEventListener('pointercancel', e => slip(e, true));
  addEventListener('keydown', e => {
    if (S.tilstand !== 'spil' || S.pause || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key;
    if (scene) { if ((k === ' ' || k === 'Enter') && scene.t > 3.4 && scene.t < 5.55) { scene.t = 5.55; e.preventDefault(); } return; }
    if (k.startsWith('Arrow')) { if (!tast) { tast = true; sigt = null; maalet = { az: maalet.az, p: Math.max(.3, maalet.p) }; } maalet = { az: clamp(maalet.az + (k === 'ArrowLeft' ? -.03 : k === 'ArrowRight' ? .03 : 0), -.9, .9), p: clamp(maalet.p + (k === 'ArrowUp' ? .02 : k === 'ArrowDown' ? -.02 : 0), .12, 1) }; sigte(); e.preventDefault(); }
    else if ((k === ' ' || k === 'Enter') && (e.target === ler || e.target === document.body)) { if (!tast) { tast = true; sigt = null; sigte(); } else kast(); e.preventDefault(); }
    else if ((k === 'x' || k === 'X' || k === 'Backspace') && affald.length) { samlOp(affald[0]); e.preventDefault(); }
  });

  // ?proeve: til prøvespilleren. find(i) regner ud, hvordan man rammer container i uden vind
  if (new URLSearchParams(location.search).has('proeve')) window.__losseplads = {
    S, proj, cont, mand, fej, fejStart, kast, forudse, get L() { return L; }, get nu() { return nu; }, get scene() { return scene; }, get fly() { return fly; }, get affald() { return affald; }, get retur() { return retur; }, get laes() { return laes; }, get vind() { return vind; }, get rigtige() { return rigtige; }, get sur() { return sur; }, get tid() { return tid; }, get nr() { return nr; }, get phaser() { return spil; }, get G() { return G; },
    gruppe, nytLaes, saet: o => { if ('sur' in o) sur = o.sur; if ('tid' in o) tid = o.tid; if ('vind' in o) vind = o.vind; if ('az' in o) { maalet = { az: o.az, p: o.p }; tast = true; sigt = null; sigte(); } if ('laes' in o) { friske = o.laes * LAES; } }, samlOp, startScene,
    find: (i, id = nu ? nu.id : 4) => { const k = cont[i]; let bedst = null, bd = 1e9; for (let p = .12; p <= 1; p += .01) for (let az = -.9; az <= .9; az += .01) { const b = forudse(id, az, p); if (b.h && b.h.t === 'ind' && b.h.k === k) { const d = Math.hypot(b.slut[0] - k.X, b.slut[1] - k.Y - DYB / 2); if (d < bd) { bd = d; bedst = { az, p }; } } } return bedst; }
  };
  const s = document.createElement('script'); s.src = MOTOR; s.onerror = () => S.boks.classList.add('fejl');
  s.onload = () => S.koer(['losseplads/bg', 'losseplads/containere', 'losseplads/ting', 'losseplads/mand', 'losseplads/mand2', 'losseplads/trailer', 'losseplads/maaler', 'losseplads/fejoe', 'losseplads/kaempe', 'losseplads/skab']).then(() => { if (!S.boks.classList.contains('fejl')) motor(); });
  document.head.appendChild(s);
})();
