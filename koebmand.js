// "Købmanden" på koebmand.html (da/en/de). En mission i Askør og Lilleørs univers, se spil/missioner/LAESMIG.md.
// En travl sommermorgen bag disken: op til tre kunder venter på én gang, bollerne skal passes i ovnen, og kasserne fra færgen skal på hylderne.
// Man trykker på varen, og den går til den kunde, der vil have den (den mest utålmodige først). 60 sekunder; de sidste 15 har færgen lagt til.
// Billederne er modelleret til os (kilden ligger i projektmappen spilunivers/kilde/koebmand/). Intet bliver gemt på enheden.
(() => {
  const { lav, B, clamp, lerp, glid, r, valg, rolig, sprog } = SpilFaelles;
  const T = {
    da: {
      slut: n => n === 1 ? '1 kunde' : n ? `${n} kunder` : 'Lukketid', tekst: n => `Købmanden er tilbage fra færgen. ` + (n ? `Du nåede ${n === 1 ? 'én kunde' : n + ' kunder'}.` : 'Kunderne kommer igen i morgen.'),
      faerge: 'Færgen har lagt til!',
      fakta: ['Siden 2010 har frivillige øboere passet købmanden på Askø.', 'I 1920 åbnede Askø Brugsforening samme sted, som købmanden ligger i dag.']
    },
    en: {
      slut: n => n === 1 ? '1 customer' : n ? `${n} customers` : 'Closing time', tekst: n => `The grocer is back from the ferry. ` + (n ? `You served ${n === 1 ? 'one customer' : n + ' customers'}.` : 'The customers will be back tomorrow.'),
      faerge: 'The ferry is in!',
      fakta: ['Volunteers from the island have run the shop on Askø since 2010.', 'In 1920 the island’s co-op opened where the shop stands today.']
    },
    de: {
      slut: n => n === 1 ? '1 Kunde' : n ? `${n} Kunden` : 'Ladenschluss', tekst: n => `Der Kaufmann ist von der Fähre zurück. ` + (n ? `Du hast ${n === 1 ? 'einen Kunden' : n + ' Kunden'} bedient.` : 'Die Kunden kommen morgen wieder.'),
      faerge: 'Die Fähre hat angelegt!',
      fakta: ['Seit 2010 führen Freiwillige von der Insel den Laden auf Askø.', '1920 eröffnete der Inselkonsum dort, wo heute der Laden steht.']
    }
  }, t = T[sprog] || T.da;
  const KILDE = ['Askø Købmandshandel', 'http://www.askoe-koebmand.dk/koebmandens-historie'];
  const MELODI = {
    bpm: 108,
    mel: 'e5 . g5 . c6 . g5 . a5 . g5 e5 g5 . . . f5 . a5 . g5 . e5 . d5 . e5 f5 e5 . - . e5 . g5 . c6 . g5 . a5 . c6 a5 g5 . . . f5 . e5 d5 c5 . e5 . d5 . g4 . c5 . - .',
    bas: 'c3 . g3 . c3 . g3 . f3 . c3 . c3 . g3 . f3 . c3 . c3 . g3 . f3 . g3 . c3 . a2 . g2 . g3 . c3 . - .'
  };
  const A = {"v_broed":{"ark":"varer","r":[0,0,106,69],"ppm":400.0,"fod":[53.0,65.0]},"v_most":{"ark":"varer","r":[108,0,52,138],"ppm":400.0,"fod":[26.0,133.0]},"v_maelk":{"ark":"varer","r":[162,0,62,122],"ppm":400.0,"fod":[31.0,115.0]},"v_aeg":{"ark":"varer","r":[226,0,124,66],"ppm":400.0,"fod":[62.0,58.0]},"v_is":{"ark":"varer","r":[352,0,54,121],"ppm":400.0,"fod":[27.0,119.0]},"v_avis":{"ark":"varer","r":[408,0,106,135],"ppm":400.0,"fod":[53.0,135.0]},"v_kaffe":{"ark":"varer","r":[516,0,70,114],"ppm":400.0,"fod":[35.0,110.0]},"v_gulerod":{"ark":"varer","r":[588,0,78,165],"ppm":400.0,"fod":[39.0,164.0]},"hylde_b":{"ark":"butik","r":[0,0,793,500],"ppm":400.0,"c3":[140.0,430.5],"c4":[380.0,430.5],"c5":[620.0,430.5],"c0":[140.0,237.3],"c1":[380.0,237.3],"c2":[620.0,237.3]},"hylde_h":{"ark":"butik","r":[795,0,553,692],"ppm":400.0,"c4":[140.0,622.6],"c5":[380.0,622.6],"c2":[140.0,429.5],"c3":[380.0,429.5],"c0":[140.0,236.3],"c1":[380.0,236.3]},"doer":{"ark":"butik","r":[1350,0,468,685],"ppm":300.0,"vh":[31.0,536.6],"hh":[421.0,536.6],"top":[226.0,29.5]},"doerblad":{"ark":"butik","r":[0,694,194,654],"ppm":300.0,"vh":[1.0,505.6],"top":[1.0,-1.5]},"vindue":{"ark":"butik","r":[196,694,611,354],"ppm":300.0,"bund":[301.0,299.8]},"fryser":{"ark":"butik","r":[809,694,387,313],"ppm":300.0,"fod":[191.0,300.8],"top":[191.0,68.9],"a":[110.0,61.3],"b":[191.0,61.3],"c":[272.0,61.3]},"varekasse":{"ark":"butik","r":[1198,694,267,166],"ppm":300.0,"fod":[129.5,152.6],"top":[129.5,5.1]},"montre":{"ark":"butik","r":[1467,694,296,191],"ppm":400.0,"fod":[140.0,164.0],"a":[64.0,146.8],"b":[140.0,142.6],"c":[216.0,146.8],"top":[140.0,21.0]},"kasse":{"ark":"butik","r":[1765,694,232,193],"ppm":400.0,"fod":[114.0,160.0],"top":[114.0,-4.9]},"hest_hoved":{"ark":"dyr","r":[0,0,465,287],"ppm":300.0,"hals":[416.9,171.0],"fod":[135.0,284.5],"mule":[36.3,186.6],"top":[163.2,3.7]},"svane_krop":{"ark":"dyr","r":[467,0,225,134],"ppm":300.0,"hals":[33.0,86.4],"fod":[77.5,87.5],"top":[21.9,-161.7]},"svane_hoved":{"ark":"dyr","r":[694,0,121,257],"ppm":300.0,"hals":[106.0,244.4],"fod":[150.5,245.5],"top":[94.9,-3.7]},"hare_krop":{"ark":"dyr","r":[817,0,131,145],"ppm":300.0,"hals":[73.0,3.2],"fod":[73.0,107.5],"top":[73.0,-167.8]},"hare_hoved":{"ark":"dyr","r":[950,0,102,201],"ppm":300.0,"hals":[60.0,186.2],"fod":[60.0,290.5],"top":[60.0,15.2]},"fasan_krop":{"ark":"dyr","r":[1054,0,244,178],"ppm":300.0,"hals":[18.0,83.9],"fod":[66.5,170.5],"top":[12.6,17.9]},"fasan_hoved":{"ark":"dyr","r":[1300,0,78,84],"ppm":300.0,"hals":[54.0,73.9],"fod":[102.5,160.5],"top":[48.6,7.9]},"disk":{"ark":"disk","r":[0,0,960,250],"ppm":200.0,"top":[480.0,22.1],"bag":[480.0,1.4],"forkant":[480.0,45.4],"gulv":[480.0,230.6]}};
  // Målene på det nye ark bageri.webp (ovn, låge, plade, boller fra dej til brændt, kassen fra færgen i to lag og den lave hylde til telefoner). Skrives af pak2.py.
  Object.assign(A, /*ARK2*/{"hylde_k":{"ark":"bageri","r":[0,0,553,599],"ppm":400.0,"c4":[140.0,529.9],"c5":[380.0,529.9],"c2":[140.0,367.6],"c3":[380.0,367.6],"c0":[140.0,205.4],"c1":[380.0,205.4]},"ovn":{"ark":"bageri","r":[555,0,376,346],"ppm":300.0,"fod":[186.0,329.7],"top":[186.0,22.9],"hul0":[78.0,95.0],"hul1":[294.0,205.1],"plade":[186.0,167.6],"ud":[186.0,203.3],"haengsel":[186.0,208.0],"paa":[186.0,24.4]},"ovn_laage":{"ark":"bageri","r":[0,601,240,135],"ppm":300.0,"fod":[120.0,245.7],"haengsel":[120.0,124.0]},"kasse_bag":{"ark":"bageri","r":[242,601,267,131],"ppm":300.0,"fod":[129.5,121.6],"top":[129.5,-25.9],"a":[69.5,88.5],"b":[129.5,86.9],"c":[189.5,88.5]},"kasse_for":{"ark":"bageri","r":[511,601,201,91],"ppm":300.0,"fod":[100.5,90.6],"top":[100.5,-56.9],"a":[40.5,57.5],"b":[100.5,55.9],"c":[160.5,57.5]},"plade":{"ark":"bageri","r":[714,601,224,45],"ppm":300.0,"midt":[112.0,19.4],"a":[47.5,19.4],"b":[112.0,19.4],"c":[176.5,19.4]},"b_dej":{"ark":"bageri","r":[0,738,98,54],"ppm":400.0,"fod":[49.0,50.0]},"b_bleg":{"ark":"bageri","r":[100,738,106,67],"ppm":400.0,"fod":[53.0,63.0]},"b_moerk":{"ark":"bageri","r":[208,738,106,69],"ppm":400.0,"fod":[53.0,65.0]},"b_sort":{"ark":"bageri","r":[316,738,104,65],"ppm":400.0,"fod":[52.0,61.0]}}/*ARK2*/);

  // ---------- tallene. Grænserne for æbler er fundet med prøvespillere (spilunivers/kilde/proevespillere/koebmand-bot.js)
  const TID = 60, TO = 10, TRE = 24;       // sekunder på uret, og glade kunder til 2 og 3 æbler. Målt: et barn på 6 når typisk 7-14, en uøvet voksen 16-20, en øvet 25-28, en dygtig 32-36
  const MYLDER = 15;                       // de sidste sekunder har færgen lagt til: kø uden for døren, og kunderne har travlt
  const FULD = 3, PLADE = 3, MONTRE = 6;   // varer i et fag, boller på en plade, og boller montren kan rumme
  const BAG = { klar: 4.6, roeg: 7, sort: 8, kig: .5 }; // sekunder i ovnen: gyldne, begynder at ryge, brændt. kig: så længe står lågen åben, hvis man tager dem for tidligt
  // Kundernes tålmodighed følger spilleren, så der er pres på både en 6-årig og en hurtig voksen: fart er sekunder pr. vare, man får langet over disken.
  const TAAL = { start: 12, gange: 4, min: 4.5, max: 11, ekstra: 1.4, travl: .8 }; // de tre første kunder; fart gange ..., mindst og højst; ekstra for vare nummer to; når færgen har lagt til
  const GAB = [3, 2.6, 1.3, .6];           // sekunder mellem kunderne: de første, derefter fra ... til ..., og i køen fra færgen
  const KASSER = [12, 28, 45];             // hvornår færgens kasser bliver sat ind (sekunder inde i spillet). Den sidste kommer med færgen
  const VARER = ['broed', 'most', 'maelk', 'aeg', 'is', 'avis', 'kaffe', 'gulerod'];
  const BRED = { broed: .2, most: .16, maelk: .17, aeg: .16, is: .2, avis: .15, kaffe: .18, gulerod: .17 }, STR = { aeg: .9, avis: .88, most: 1.08, maelk: 1.08, kaffe: 1.08 }; // afstand mellem varer af samme slags på hylden (meter)
  const DYR = { hare: { h: .95 }, fasan: { h: .56, paaDisk: true }, svane: { h: .9, sk: .86 }, hest: { h: .95 }, gnom: { h: .78 } };

  let W = 0, H = 0, m = 100, hoej = true, L = {}, pladser = [], forgrund = null, gamle = {};
  let tid = TID, point = 0, kunder = [], nr = 0, naeste = 0, koeN = 0, koeT = 0, indT = 0, flyv = [], doer = 0, ding = 0, sidsteTal = 0, efter = 0, mark = null, tast = false, travl = false, stille = 0, sidsteType = '', gysT = 0;
  let fart = 2.2, ledig = 0;
  let ovn = { tilstand: 'aaben', t: 9, u: 0, laage: 1, vent: 0, vip: 0, rest: 0 }, kasser = [], kasseNr = 0, kasseId = 0, roeg = [], duft = [], smaa = [], laert = {}, haand = { a: 0, x: 0, y: 0 }, stat = {}, faktaNr = Math.floor(Math.random() * 2);
  const S = lav({ start, trin, tegn, maal, forfra, melodi: MELODI }), elPoint = S.$('.spil-point b'), elTid = S.$('.spil-tid b');
  const makker = () => S.hvem === 'a' ? 'l' : 'a';

  // ---------- tegn en del af et ark, så ankeret lander i (x, y). sk er pixel pr. meter
  function del(c, navn, x, y, sk, ank = 'fod', rot = 0, sx = 1) {
    const d = A[navn], [ux, uy, uw, uh] = d.r, [ax, ay] = d[ank] || [0, 0], k = sk / d.ppm;
    if (rot || sx !== 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, 1); c.drawImage(B[d.ark], ux, uy, uw, uh, -ax * k, -ay * k, uw * k, uh * k); c.restore(); }
    else c.drawImage(B[d.ark], ux, uy, uw, uh, x - ax * k, y - ay * k, uw * k, uh * k);
  }
  const ramme = (navn, x, y, sk, ank = 'fod') => { const d = A[navn], k = sk / d.ppm, [ax, ay] = d[ank] || [0, 0]; return [x - ax * k, y - ay * k, d.r[2] * k, d.r[3] * k]; };
  const pkt = (navn, x, y, sk, ank, p) => { const d = A[navn], k = sk / d.ppm; return [x + (d[p][0] - d[ank][0]) * k, y + (d[p][1] - d[ank][1]) * k]; };
  const lys = (c, x, y, rx, ry, a, f = '250,205,70') => { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * .15, 0, 0, rx); g.addColorStop(0, `rgba(${f},${a})`); g.addColorStop(.6, `rgba(${f},${a * .55})`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); };
  const skygge = (c, x, y, b, a = .22) => { c.fillStyle = `rgba(40,32,24,${a})`; c.beginPath(); c.ellipse(x, y, b, b * .22, 0, 0, 7); c.fill(); };

  // ---------- butikken stilles op efter skærmen
  // På højkant: hylden øverst til venstre, døren til højre, gnomen og tre kunder på række bag disken, og ovn, kasser og fryser foran disken.
  // På tværs: vindue og gnom til venstre, hylden i midten, kunderne foran døren til højre.
  function maal() {
    W = S.W; H = S.H; hoej = W < H * .95; const top = 66, hM = hoej ? 4.19 : 2.9;
    m = Math.min((H - top) / hM, W / (hoej ? 2.28 : 6.75), 330);
    const fri = H - top - hM * m, dk = m / A.disk.ppm, bM = W / m;
    L = { top, ksk: hoej ? .86 : 1, st: clamp(.3 * m, 30, 84) };
    L.yGulv = H - .07 * m - clamp(fri * .3, 0, .4 * m);
    L.yTop = L.yGulv - (A.disk.gulv[1] - A.disk.top[1]) * dk; L.yBag = L.yGulv - (A.disk.gulv[1] - A.disk.bag[1]) * dk; L.yFor = L.yGulv - (A.disk.gulv[1] - A.disk.forkant[1]) * dk;
    pladser = [];
    if (hoej) {
      const hd = A.hylde_k, hk = m / hd.ppm;
      L.hylde = 'hylde_k'; L.hx = .38 * m; L.isk = 1; L.fagH = .42;
      L.hy = Math.max(top + 2, L.yBag - 1.56 * m - hd.c4[1] * hk - .08 * m - clamp(fri * .25, 0, .25 * m)); // under hylden skal der være plads til en kunde og en boble med to varer
      L.dx = Math.max(1.46, bM - 1.5) * m; L.gx = .37 * m; L.mx = .3 * m; L.msk = .72; L.rx = null;
      const s2 = W - .3 * m, s0 = Math.max(1.0 * m, s2 - 1.5 * m); L.slot = [s0, (s0 + s2) / 2, s2]; L.indX = W + .75 * m;
      L.ox = .5 * m; L.osk = .9 * m; L.fx = W - .43 * m; L.fsk = .76 * m; L.vsk = .8 * m;
      const kx = (L.ox + .47 * L.osk + L.fx - .5 * L.fsk) / 2; L.kspot = [[kx, 0], [kx, -.27 * L.vsk]]; // kasserne stables mellem ovn og fryser
      L.vindue = null; L.ordre = ['most', 'maelk', 'aeg', 'avis', 'kaffe', 'gulerod'];
    } else {
      const x0 = (W - 6.75 * m) / 2 + .05 * m, hd = A.hylde_b, hk = m / hd.ppm;
      L.hylde = 'hylde_b'; L.hx = x0 + 2.2 * m; L.isk = 1.08; L.fagH = .5;
      L.hy = Math.max(top + 2, L.yBag - .16 * m - hd.c3[1] * hk);
      L.dx = x0 + 5.0 * m; L.gx = x0 + 1.12 * m; L.mx = x0 + .4 * m; L.msk = 1; L.rx = x0 + 1.66 * m; L.rsk = .95;
      L.slot = [x0 + 4.32 * m, x0 + 4.97 * m, x0 + 5.62 * m]; L.indX = L.dx + 2.1 * m;
      L.ox = x0 + .8 * m; L.osk = .92 * m; L.fx = x0 + 5.72 * m; L.fsk = m; L.vsk = 1.05 * m;
      L.kspot = [[x0 + 2.7 * m, 0], [x0 + 3.62 * m, 0]];
      L.vindue = [x0 + .95 * m, L.yBag - .5 * m]; L.ordre = ['most', 'maelk', 'kaffe', 'aeg', 'avis', 'gulerod'];
    }
    L.dy = L.yBag + .02 * m; // dørens ankerlinje (diskens overkant)
    // hylderne: seks fag
    const hd = A[L.hylde], hk = m / hd.ppm;
    L.ordre.forEach((v, i) => { const bx = L.hx + (hd['c' + i][0] - hd.c0[0]) * hk, by = L.hy + hd['c' + i][1] * hk; pladser.push({ v, slags: 'hylde', fuld: FULD, bx, by, sk: m * L.isk * (STR[v] || 1) * (hoej && v === 'gulerod' ? .9 : 1), boks: [bx - .3 * m, by - (L.fagH - .07) * m, .6 * m, L.fagH * m] }); });
    // brødmontren på disken, isfryseren og ovnen på gulvet
    const msk = m * L.msk, my = L.yTop + .02 * m, fy = L.yGulv + .03 * m, fsk = L.fsk;
    pladser.push({ v: 'broed', slags: 'montre', fuld: MONTRE, sk: msk * .92, p: ['a', 'b', 'c'].map(k => pkt('montre', L.mx, my, msk, 'fod', k)), boks: ramme('montre', L.mx, my, msk) });
    pladser.push({ v: 'is', slags: 'fryser', fuld: FULD, sk: fsk * .8, p: ['a', 'b', 'c'].map(k => pkt('fryser', L.fx, fy, fsk, 'fod', k)), boks: [L.fx - .52 * fsk, fy - 1.02 * fsk, 1.04 * fsk, 1.02 * fsk] });
    L.my = my; L.fy = fy; L.oy = L.yGulv + .03 * m; L.vy = L.yGulv + .06 * m;
    { const [, ty] = pkt('ovn', L.ox, L.oy, L.osk, 'fod', 'top'); L.oboks = [L.ox - .49 * L.osk, ty - .02 * L.osk, .98 * L.osk, L.oy - ty + .02 * L.osk]; L.hul = [...pkt('ovn', L.ox, L.oy, L.osk, 'fod', 'hul0'), ...pkt('ovn', L.ox, L.oy, L.osk, 'fod', 'hul1')]; }
    for (const p of pladser) { const gl = gamle[p.v]; p.antal = gl ? gl.antal : p.fuld; p.fylder = gl ? gl.fylder : 0; p.blink = 0; p.hop = 0; }
    gamle = Object.fromEntries(pladser.map(p => [p.v, p]));
    bagved(); foran();
  }
  const plads = v => gamle[v];
  // hvor ligger vare nummer j i et fag
  function sted(p, j) {
    if (p.slags === 'hylde') return [p.bx + (j - 1) * BRED[p.v] * m, p.by - (j === 1 ? .012 * m : 0), 0];
    if (p.slags === 'fryser') return [p.p[j % 3][0], p.p[j % 3][1] + .1 * p.sk, [-.5, .12, .62][j % 3]];
    return [p.p[j % 3][0] + (j > 2 ? .025 * p.sk : 0), p.p[j % 3][1] - (j > 2 ? .1 * p.sk : 0), 0]; // montren: tre forrest og tre ovenpå
  }

  // væggen, vinduet, døren og de tomme hylder tegnes én gang
  function bagved() {
    const k = S.bag, c = k.getContext('2d'); k.width = W * S.dpr; k.height = H * S.dpr; c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.imageSmoothingQuality = 'high';
    const g = c.createLinearGradient(0, 0, 0, L.yBag); g.addColorStop(0, '#f1ede3'); g.addColorStop(1, '#e6e1d4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (L.vindue) del(c, 'vindue', L.vindue[0], L.vindue[1], m, 'bund');
    del(c, 'doer', L.dx, L.dy, m, 'vh');
    const hd = A[L.hylde]; c.drawImage(B[hd.ark], ...hd.r, L.hx - hd.c0[0] * m / hd.ppm, L.hy, hd.r[2] * m / hd.ppm, hd.r[3] * m / hd.ppm);
  }
  // disken med montre, kasseapparat, fryser og ovn tegnes også kun én gang og lægges på som ét billede
  function foran() {
    forgrund = forgrund || document.createElement('canvas'); const k = forgrund, c = k.getContext('2d'); k.width = W * S.dpr; k.height = H * S.dpr; c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.imageSmoothingQuality = 'high';
    const d = A.disk, dk = m / d.ppm, bw = d.r[2] * dk, y = L.yGulv - d.gulv[1] * dk;
    const gg = c.createLinearGradient(0, L.yGulv - .1 * m, 0, H); gg.addColorStop(0, '#8e8d89'); gg.addColorStop(1, '#a3a29d'); c.fillStyle = gg; c.fillRect(0, L.yGulv - .12 * m, W, H);
    for (let x = W / 2 - bw / 2 - Math.ceil(W / bw) * bw; x < W; x += bw - 1) c.drawImage(B.disk, ...d.r, x, y, bw, d.r[3] * dk);
    del(c, 'montre', L.mx, L.my, m * L.msk);
    if (L.rx != null) del(c, 'kasse', L.rx, L.yTop + .03 * m, m * L.rsk);
    del(c, 'fryser', L.fx, L.fy, L.fsk);
    del(c, 'ovn', L.ox, L.oy, L.osk);
  }

  // ---------- kunderne: op til tre ad gangen, hver på sin plads ved disken
  const slotFri = i => !kunder.some(k => k.slot === i);
  const oensket = v => kunder.reduce((n, k) => n + (k.fase === 'venter' || k.fase === 'ind' ? k.oe.filter(o => o.v === v && !o.faaet && !o.paaVej).length : 0), 0);
  const iKasse = v => kasser.some(k => k.ind.includes(v));
  const lager = v => plads(v).antal + plads(v).fylder;
  const kan = v => lager(v) + (iKasse(v) ? FULD : 0) - oensket(v) > 0; // ingen ønsker sig noget, der hverken står på hylden eller i en kasse
  function nyKunde() {
    const fri = [0, 1, 2].filter(slotFri); if (!fri.length) return;
    nr++;
    let kand = Object.keys(DYR).filter(x => !kunder.some(k => k.type === x) && (x !== 'hest' || fri.includes(2))); if (kand.length > 1) kand = kand.filter(x => x !== sidsteType);
    const type = nr === 1 ? 'hare' : nr === 2 && kand.includes('fasan') ? 'fasan' : nr === 3 && kand.includes('gnom') ? 'gnom' : valg(kand); sidsteType = type;
    // hesten stikker kun hovedet ind ad døren, og fasanen fylder med halen: de står nærmest døren. De andre går hen til gnomen
    const slot = type === 'hest' ? 2 : type === 'fasan' ? fri[fri.length - 1] : fri[0];
    const antal = nr <= 2 ? 1 : travl ? valg([1, 1, 2]) : nr <= 4 ? valg([1, 2]) : valg([1, 2, 2]), oe = [];
    const vilBroed = nr === 2 || nr > 2 && Math.random() < (travl ? .55 : .42) && oensket('broed') < lager('broed') + PLADE;
    for (let i = 0; i < antal; i++) {
      let v = null;
      if (vilBroed && i === 0) v = 'broed';
      else { // helst noget, der står i en kasse og venter på at komme på plads. Den allerførste kunde vil have noget, der står på hylden
        const k2 = VARER.filter(x => x !== 'broed' && !oe.some(o => o.v === x) && kan(x) && (nr > 1 || plads(x).slags === 'hylde' && plads(x).antal > 0)), vaegt = k2.flatMap(x => lager(x) - oensket(x) > 0 ? [x] : [x, x]);
        if (vaegt.length) v = valg(vaegt);
      }
      if (v) oe.push({ v, faaet: false, paaVej: false });
    }
    if (!oe.length) oe.push({ v: 'broed', faaet: false, paaVej: false });
    const taal = nr <= 3 ? TAAL.start : (clamp(fart * TAAL.gange, TAAL.min, TAAL.max) + (oe.length - 1) * clamp(fart * TAAL.ekstra, 1, 3)) * (travl ? TAAL.travl : 1); // tålmodighed i sekunder
    kunder.push({ type, slot, fase: 'ind', t: 0, oe, ting: [], taal, taal0: taal, ryst: 0, glad: 0, duft: 0, bob: r(0, 6) }); kunder.sort((a, b) => a.slot - b.slot);
    if (!travl) { S.tone(988, 0, .14, .03); S.tone(784, .12, .24, .03); } // klokken over døren
  }
  // kundens plads: x, y for foden
  function kundeSted(k) {
    const d = DYR[k.type], ind = k.fase === 'ind' ? 1 - glid(clamp(k.t, 0, 1)) : k.fase === 'ud' ? glid(clamp(k.t / .9, 0, 1)) : 0, sx = L.slot[k.slot];
    const hop = rolig ? 0 : (k.fase === 'ind' || k.fase === 'ud') ? Math.abs(Math.sin(k.t * 11)) * .05 * m * (k.type === 'hest' ? 0 : 1) : k.glad > 0 ? Math.abs(Math.sin(k.glad * 12)) * .07 * m : k.fase === 'venter' && k.taal < k.taal0 * .3 ? Math.abs(Math.sin(k.t * 9)) * .03 * m : 0;
    if (k.type === 'hest') return [sx - .12 * m + ind * 1.7 * m, L.yBag - .32 * m * L.ksk - hop];
    return [sx + ind * (L.indX - sx), (d.paaDisk ? L.yTop - .02 * m : L.yBag + .03 * m) - hop];
  }
  function kundeTop(k) { const [x, y] = kundeSted(k), s = L.ksk * m * (DYR[k.type].sk || 1); return k.type === 'hest' ? [x + .22 * s, y - .62 * s] : [x - (k.type === 'gnom' ? 0 : .06 * s), y - DYR[k.type].h * s]; }
  function tegnKunde(c, k) {
    const [x, y] = kundeSted(k), sk = m * L.ksk * (DYR[k.type].sk || 1), sur = k.sur ? Math.min(1, (k.fase === 'sur' ? k.t : 1) / .25) : 0;
    const ryst = k.ryst > 0 ? Math.sin(k.ryst * 26) * .16 * Math.min(1, k.ryst * 3) : 0, nik = k.glad > 0 ? Math.sin(k.glad * 12) * .08 : 0, aand = rolig ? 0 : Math.sin(S.ur * 2 + k.bob);
    const utaal = !rolig && k.fase === 'venter' && k.taal < k.taal0 * .3 ? Math.sin(k.t * 17) * .05 : 0; // tripper, når tålmodigheden er ved at være brugt
    c.save(); c.beginPath(); c.rect(0, 0, L.dx + 1.34 * m, H); c.clip();
    if (k.type === 'gnom') { const f = S.fig[makker()]; f.kig = [-.7, sur ? .7 : 0]; f.tegn(c, x + (ryst + utaal) * .1 * m, y + .1 * m, .86 * sk / 885); }
    else if (k.type === 'hest') {
      c.save(); const [hx, hy] = pkt('hest_hoved', x, y, sk, 'mule', 'hals'); c.translate(hx, hy); c.rotate(aand * .012 + ryst * .35 + nik * .5 + utaal * .4 + sur * .1); c.translate(-hx, -hy); del(c, 'hest_hoved', x, y, sk, 'mule'); c.restore();
    } else {
      const sp = k.fase === 'ud' && k.t > .12 ? -1 : 1; // vender sig om og går ud ad døren
      del(c, k.type + '_krop', x, y, sk, 'fod', 0, sp);
      const [hx, hy] = pkt(k.type + '_krop', x, y, sk, 'fod', 'hals'); del(c, k.type + '_hoved', x + (hx - x) * sp, hy + aand * .006 * m, sk, 'hals', (aand * .02 + ryst + nik + utaal + sur * (k.type === 'hare' ? -.3 : .3)) * sp, sp); // haren hænger med ørerne, svanen og fasanen stikker næbbet i sky
    }
    c.restore();
  }
  // ønskeboblen: tegnet i hånden, med varerne som billeder oven på hinanden og tålmodigheden som en streg i siden
  const BOBLE = Array.from({ length: 14 }, (_, i) => .94 + ((i * 7919) % 13) / 100);
  function tegnOenske(c, k) {
    if (k.fase === 'glad' || k.fase === 'sur' && k.t > .3 || k.fase === 'ud') return; const ind = k.fase === 'ind' ? clamp((k.t - .75) / .25, 0, 1) : 1; if (ind <= 0) return;
    const n = k.oe.length, [tx, ty] = kundeTop(k), st = L.st, b = st * 1.42, h = n * st + st * .36, v = clamp(k.taal / k.taal0, 0, 1), haster = v < .3 && k.fase === 'venter';
    const cx = clamp(tx + (haster && !rolig ? Math.sin(k.t * 31) * 1.5 : 0), b / 2 + 5, W - b / 2 - 5), cy = Math.max(L.top + h / 2 + 4, ty - h / 2 - st * .3);
    k.bboks = [cx - b / 2, cy - h / 2, b, ty - cy + h / 2 + DYR[k.type].h * m * L.ksk * .8];
    c.save(); c.translate(cx, cy); c.scale(ind, ind); if (k.fase === 'sur') c.globalAlpha = 1 - k.t / .3;
    const form = () => { c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.2832, q = BOBLE[i % 14], e = 2.8, px = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** (2 / e) * b / 2 * q, py = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / e) * h / 2 * (n > 1 ? 1 : q); if (!i) c.moveTo(px, py); else { const a0 = (i - .5) / 14 * 6.2832, q0 = (BOBLE[i % 14] + BOBLE[(i + 13) % 14]) / 2 * 1.035; c.quadraticCurveTo(Math.sign(Math.cos(a0)) * Math.abs(Math.cos(a0)) ** (2 / e) * b / 2 * q0, Math.sign(Math.sin(a0)) * Math.abs(Math.sin(a0)) ** (2 / e) * h / 2 * (n > 1 ? 1.02 : q0), px, py); } } c.closePath(); };
    c.fillStyle = 'rgba(40,32,24,.16)'; c.save(); c.translate(0, 3); form(); c.fill(); c.restore();
    form(); c.fillStyle = k.duft > 0 ? '#FFF6DA' : '#FBF8F1'; c.fill(); c.strokeStyle = haster ? '#B33A2B' : '#21352B'; c.lineWidth = haster ? 2.8 : 2.2; c.lineJoin = 'round'; c.stroke();
    // to små bobler ned mod kunden
    const rx = clamp(tx - cx, -b * .3, b * .3);
    for (const [f, rr] of [[.55, st * .1], [.88, st * .065]]) { c.beginPath(); c.arc(lerp(rx * .6, rx, f), h / 2 + st * .3 * f + rr * .2, rr, 0, 7); c.fillStyle = '#FBF8F1'; c.fill(); c.stroke(); }
    if (k.fase === 'venter') { // tålmodigheden: stregen bliver kortere og skifter farve
      const bw = h - st * .5, bx = -b / 2 + st * .2, linje = u => { c.beginPath(); c.moveTo(bx, bw / 2); c.lineTo(bx, bw / 2 - bw * u); c.stroke(); };
      c.lineCap = 'round'; c.lineWidth = Math.max(4.5, st * .1); c.strokeStyle = 'rgba(33,53,43,.14)'; linje(1); c.strokeStyle = v > .5 ? '#3F6A2C' : v > .3 ? '#D98E1F' : '#B33A2B'; if (v > .02) linje(v);
    }
    k.oe.forEach((o, i) => {
      const y = (i - (n - 1) / 2) * st, x = st * .1, d = A['v_' + o.v], sk = st * .8 / Math.max(d.r[2], d.r[3] * .95) * d.ppm;
      c.globalAlpha = o.faaet ? .3 : 1; del(c, 'v_' + o.v, x, y + st * .4 - (st * .8 - d.r[3] * sk / d.ppm) / 2, sk); c.globalAlpha = 1;
      if (o.faaet) { c.strokeStyle = '#3F6A2C'; c.lineWidth = st * .09; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - st * .2, y + st * .02); c.lineTo(x - st * .05, y + st * .2); c.lineTo(x + st * .24, y - st * .2); c.stroke(); }
    });
    c.restore();
  }

  // ---------- det, der sker ved disken
  const saetPoint = () => { elPoint.textContent = point; elPoint.parentNode.classList.remove('plus'); void elPoint.offsetWidth; elPoint.parentNode.classList.add('plus'); };
  const diskSted = (k, i) => [L.slot[k.slot] + (i - (k.oe.length - 1) / 2) * .2 * m - (k.type === 'fasan' ? .2 * m : 0), L.yTop + (k.type === 'fasan' ? .06 : .03) * m];
  // Et tryk på en vare giver den til den kunde, der vil have den. Vil flere have den, får den mest utålmodige den
  function tagVare(p) {
    let bedst = null; stille = 0;
    for (const k of kunder) if (k.fase === 'venter') for (const o of k.oe) if (o.v === p.v && !o.faaet && !o.paaVej && (!bedst || k.taal / k.taal0 < bedst.k.taal / bedst.k.taal0)) bedst = { k, o };
    if (!bedst) { p.hop = .3; S.lyd('bump'); stat.fejl++; return; } // ingen vil have den: varen hopper bare på hylden
    if (p.antal <= 0) { // tomt: kassen fra færgen vipper, eller ovnen kalder
      p.blink = .6; S.lyd('sten'); const ka = kasser.find(k => k.ind.includes(p.v)); if (ka) ka.vip = 1; else if (p.v === 'broed') ovn.vip = 1; return;
    }
    p.antal--; const j = p.antal, { k, o } = bedst, i = k.oe.indexOf(o); o.paaVej = true; S.lyd('kast'); S.fig[S.hvem].kast = 1;
    flyv.push({ v: p.v, fra: () => sted(p, j), til: () => diskSted(k, i), t: 0, tid: .3, hoejde: p.slags === 'fryser' ? .9 : .45, naar: () => landet(p, k, o, i) });
  }
  function landet(p, k, o, i) {
    o.paaVej = false;
    if (k.fase !== 'venter' || !kunder.includes(k)) { const fra = diskSted(k, i); tilbage(p.v, () => fra); return; } // kunden nåede at gå
    o.faaet = true; k.ting.push({ v: p.v, i, t: 0 }); S.lyd('find'); laert.giv = true; fart = lerp(fart, clamp(ledig, .3, 4), .25); ledig = 0;
    if (k.oe.every(o => o.faaet)) { // glad kunde
      k.fase = 'glad'; k.t = 0; k.glad = .8; ding = 1; point++; saetPoint(); S.tone(1175, 0, .16, .05); S.tone(1568, .08, .3, .045); S.fig[S.hvem].jubel(false, .5);
      const [tx, ty] = kundeTop(k); smaa.push({ slags: 'hjerte', x: tx, y: ty - .05 * m, t: 0 });
    }
  }
  function tilbage(v, fra) { const p = plads(v), j = Math.min(p.fuld - 1, p.antal + p.fylder); p.fylder++; flyv.push({ v, fra, til: () => sted(p, j), t: 0, tid: .36, hoejde: p.slags === 'fryser' ? .9 : .45, naar: () => { p.fylder--; p.antal = Math.min(p.fuld, p.antal + 1); } }); }
  // Kunden gider ikke vente længere: går uden varer, og det, der ligger på disken, ryger tilbage på hylden
  function gaa(k) {
    k.fase = 'sur'; k.t = 0; k.ryst = .7; k.sur = true; stat.gik++; S.tone(392, 0, .14, .05, 'triangle', 330); S.tone(294, .15, .22, .05, 'triangle', 247);
    for (const q of k.ting) { const fra = diskSted(k, q.i); tilbage(q.v, () => fra); } k.ting = [];
    const [tx, ty] = kundeTop(k); smaa.push({ slags: 'puf', x: tx - .1 * m, y: ty + .1 * m, t: 0 });
    if (gysT <= 0) { S.fig[S.hvem].gys(.4); gysT = 4; }
  }

  // ---------- ovnen. Pladen med dej står klar på den åbne låge. Et tryk sætter den ind, og et tryk tager den ud.
  // For tidligt: lågen går op, bollerne er blege, og de får lidt længere. Gyldne: de flyver op i montren, og duften giver kunderne ny tålmodighed. For sent: de er brændt, og pladen er spildt.
  function trykOvn() {
    const o = ovn, mig = S.fig[S.hvem]; stille = 0;
    if (o.tilstand === 'aaben') { o.tilstand = 'ind'; o.t = 0; laert.ind = true; S.lyd('kast'); mig.kast = 1; }
    else if (o.tilstand === 'bager') {
      if (o.u < BAG.klar - .15) { o.tilstand = 'kig'; o.t = 0; stat.kig++; S.lyd('sten'); }
      else if (o.u < BAG.sort) { o.tilstand = 'ud'; o.t = 0; o.givet = false; laert.ud = true; stat.plader++; mig.kast = 1; S.tone(880, 0, .1, .05); S.tone(1320, .08, .22, .05); }
      else { o.tilstand = 'udSort'; o.t = 0; o.givet = false; laert.ud = true; S.lyd('bump'); }
    } else if (o.tilstand === 'tom') o.vip = .6;
  }
  function trinOvn(dt, spil) {
    const o = ovn; o.t += dt; o.vip = Math.max(0, o.vip - dt / .5);
    o.laage = lerp(o.laage, o.tilstand === 'bager' || o.tilstand === 'ind' && o.t > .2 ? 0 : 1, Math.min(1, dt * 16));
    if (o.tilstand === 'tom') { if (o.t > o.vent) { o.tilstand = 'aaben'; o.t = 0; o.rest = 0; } } // ny dej på pladen
    else if (o.tilstand === 'ind') { if (o.t > .32) { o.tilstand = 'bager'; o.t = 0; o.u = 0; o.lyd = 0; S.tone(196, 0, .12, .06, 'triangle', 147); } }
    else if (o.tilstand === 'kig') { if (o.t > BAG.kig) o.tilstand = 'bager'; }
    else if (o.tilstand === 'bager' && spil) {
      o.u += dt;
      if (o.lyd < 1 && o.u >= BAG.klar) { o.lyd = 1; S.tone(1047, 0, .3, .05); S.tone(1319, .12, .45, .05); } // pling: de er gyldne
      if (o.lyd < 2 && o.u >= BAG.roeg) { o.lyd = 2; S.tone(330, 0, .12, .06, 'triangle'); S.tone(330, .2, .12, .06, 'triangle'); }
      if (o.lyd < 3 && o.u >= BAG.sort) { o.lyd = 3; stat.braendt++; S.lyd('bump'); S.fig[S.hvem].gys(.8); gysT = 3; for (const k of kunder) if (k.fase === 'venter') k.ryst = .5; }
      if (o.u >= BAG.roeg && roeg.length < 46) { o.rn = (o.rn || 0) + dt * (o.u >= BAG.sort ? 16 : 6); while (o.rn > 1) { o.rn--; nyRoeg(o.u >= BAG.sort); } }
    } else if (o.tilstand === 'ud') {
      if (!o.givet && o.t > .3) { // bollerne flyver op i montren, og duften breder sig
        o.givet = true; const p = plads('broed'), n = Math.min(PLADE, p.fuld - lager('broed')); o.rest = PLADE - n;
        for (let i = 0; i < n; i++) { const j = p.antal + p.fylder, fra = bolleSted(i); p.fylder++; flyv.push({ v: 'broed', fra: () => fra, til: () => sted(p, j), t: -i * .07, tid: .4, hoejde: .5, sk: L.osk * .8, naar: () => { p.fylder--; p.antal = Math.min(p.fuld, p.antal + 1); S.lyd('tik'); } }); }
        for (const k of kunder) if (k.fase === 'venter') { k.taal = Math.min(k.taal0, k.taal + k.taal0 * .3); k.duft = .8; }
        for (let i = 0; i < 4; i++) duft.push({ x: L.ox + (i - 1.5) * .16 * L.osk, y: L.hul[1], t: -i * .08 }); S.fig[S.hvem].jubel(false, .5);
      }
      if (o.t > .8) { o.tilstand = 'tom'; o.t = 0; o.vent = .35; }
    } else if (o.tilstand === 'udSort') {
      if (!o.givet && o.t > .4) { o.givet = true; for (let i = 0; i < 9; i++) nyRoeg(true, bolleSted(i % 3)); }
      if (o.t > .9) { o.tilstand = 'tom'; o.t = 0; o.vent = 1.1; o.rest = 0; }
    }
  }
  const ovnInde = () => { const o = ovn; return o.tilstand === 'bager' || o.tilstand === 'kig' ? 1 : o.tilstand === 'ind' ? glid(clamp(o.t / .3, 0, 1)) : o.tilstand === 'ud' || o.tilstand === 'udSort' ? 1 - glid(clamp(o.t / .3, 0, 1)) : 0; };
  const pladeSted = () => { const i = ovnInde(), a = pkt('ovn', L.ox, L.oy, L.osk, 'fod', 'ud'), b = pkt('ovn', L.ox, L.oy, L.osk, 'fod', 'plade'); return [lerp(a[0], b[0], i), lerp(a[1], b[1], i)]; };
  const bolleSted = i => { const [px, py] = pladeSted(); return pkt('plade', px, py, L.osk, 'midt', 'abc'[i]); };
  function nyRoeg(sort, fra) { const [x0, y0, x1] = L.hul, x = fra ? fra[0] : r(x0, x1), y = fra ? fra[1] : y0; roeg.push({ x, y, vx: r(-.08, .08) * m, vy: -r(.35, .6) * m, t: 0, liv: r(.9, 1.5), r: r(.05, .09) * m * (sort ? 1.3 : 1), g: sort ? r(40, 80) : r(120, 160) }); }
  // bollens farve følger tiden i ovnen: dej, bleg, gylden, mørk, brændt
  const TRIN = [['b_dej', 0], ['b_bleg', BAG.klar * .5], ['v_broed', BAG.klar], ['v_broed', BAG.roeg], ['b_moerk', BAG.sort], ['b_sort', BAG.sort + .5]];
  function tegnBolle(c, x, y, sk, u, a = 1) {
    let i = 0; while (i < TRIN.length - 2 && u >= TRIN[i + 1][1]) i++;
    const [n0, t0] = TRIN[i], [n1, t1] = TRIN[i + 1]; let f = clamp((u - t0) / (t1 - t0), 0, 1); if (i === 1) f = f * f * f; // den gyldne farve kommer til sidst
    c.globalAlpha = a; del(c, n0, x, y, sk); if (f > .02 && n0 !== n1) { c.globalAlpha = a * f; del(c, n1, x, y, sk); } c.globalAlpha = 1;
  }
  function tegnOvn(c) {
    const o = ovn, sk = L.osk, [x0, y0, x1, y1] = L.hul, inde = ovnInde(), taendt = o.tilstand === 'bager' || o.tilstand === 'kig' || o.tilstand === 'ind' && o.t > .2;
    const klar = o.tilstand === 'bager' && o.u >= BAG.klar && o.u < BAG.roeg, fare = o.tilstand === 'bager' && o.u >= BAG.roeg, puls = rolig ? .7 : .6 + .4 * Math.sin(S.ur * (fare ? 14 : 7));
    const mangler = S.tilstand === 'spil' && o.tilstand === 'aaben' && lager('broed') === 0 && oensket('broed') > 0; // en kunde venter på boller, og der er ingen: pladen med dej kalder
    if (klar || fare) lys(c, (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * .95, (y1 - y0) * 1.5, .75 * puls, fare ? '226,74,40' : '250,205,70'); // ovnen kalder: gylden glød, rød når de er ved at brænde på
    if (taendt) { // lyset i ovnen
      const fl = rolig ? 1 : .9 + Math.sin(S.ur * 13) * .06 + Math.sin(S.ur * 7.3) * .04, g = c.createRadialGradient((x0 + x1) / 2, y1, 2, (x0 + x1) / 2, y1, (x1 - x0) * .75);
      g.addColorStop(0, `rgba(255,176,66,${.8 * fl})`); g.addColorStop(1, 'rgba(255,120,30,.14)'); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    const plade = () => {
      const [px, py] = pladeSted(), ry = rolig || inde > .5 ? 0 : (o.vip > 0 ? Math.sin(o.vip * 22) * .012 * sk * o.vip : 0) + (mangler ? Math.sin(S.ur * 11) * .006 * sk : 0); if (mangler) lys(c, px, py - .04 * sk, .5 * sk, .22 * sk, .6 + Math.sin(S.ur * 6) * .25); del(c, 'plade', px + ry * 2, py, sk, 'midt');
      const n = o.tilstand === 'tom' ? o.rest : o.tilstand === 'ud' && o.givet ? o.rest : o.tilstand === 'udSort' && o.givet ? 0 : PLADE, u = o.tilstand === 'aaben' || o.tilstand === 'ind' ? 0 : o.u;
      for (let i = PLADE - n; i < PLADE; i++) { const [bx, by] = pkt('plade', px + ry * 2, py, sk, 'midt', 'abc'[i]), pop = o.tilstand === 'aaben' ? clamp((o.t - i * .1) / .16, 0, 1) : 1; if (pop > 0) tegnBolle(c, bx, by, sk * .8 * (.6 + .4 * pop), u); }
    };
    if (inde > .5) { c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0 + .02 * sk); c.clip(); plade(); c.restore(); }
    { const [, hy] = pkt('ovn', L.ox, L.oy, sk, 'fod', 'haengsel'), sy = 1 - o.laage * 1.28; c.save(); c.translate(0, hy); c.scale(1, Math.abs(sy) < .04 ? .04 : sy); c.translate(0, -hy); del(c, 'ovn_laage', L.ox, L.oy, sk); c.restore(); } // lågen vipper ned om hængslet
    if (inde <= .5) plade();
    if (klar || fare) { c.save(); c.strokeStyle = fare ? `rgba(214,58,36,${.35 + .65 * puls})` : `rgba(242,186,40,${.35 + .65 * puls})`; c.lineWidth = Math.max(3, .035 * sk); c.beginPath(); c.roundRect(x0 - .03 * sk, y0 - .03 * sk, x1 - x0 + .06 * sk, y1 - y0 + .06 * sk, .03 * sk); c.stroke(); c.restore(); }
    if (klar && !rolig) for (let i = 0; i < 3; i++) { const f = (S.ur * .9 + i / 3) % 1, x = lerp(x0, x1, .2 + i * .3), y = y0 - f * .22 * sk; stjerne(c, x, y, .035 * sk * Math.sin(f * Math.PI), f * 3, Math.sin(f * Math.PI)); }
  }
  function stjerne(c, x, y, s, rot, a = 1) { if (s <= 0) return; c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a; c.fillStyle = '#F2C230'; c.strokeStyle = '#21352B'; c.lineWidth = 1.4; c.lineJoin = 'round'; c.beginPath(); for (let q = 0; q < 10; q++) { const v = q * .6283, rr = q % 2 ? s * .45 : s; c.lineTo(Math.sin(v) * rr, -Math.cos(v) * rr); } c.closePath(); c.fill(); c.stroke(); c.restore(); }

  // ---------- kasserne fra færgen. Hver kasse har op til tre slags varer; et tryk sætter én slags på plads
  function nyKasse() {
    const kand = pladser.filter(p => p.slags !== 'montre' && lager(p.v) < p.fuld && !iKasse(p.v)); if (!kand.length) return true; if (kasser.filter(k => !k.vaek).length >= 2) return false;
    kand.sort((a, b) => lager(a.v) - lager(b.v) || Math.random() - .5); const ind = kand.slice(0, 3).map(p => p.v);
    kasser.push({ id: ++kasseId, ind, alle: ind.slice(), t: 0, vip: 0, vaek: 0, yo: null, lyd: false }); return true;
  }
  function kasseSted(k) { const i = Math.min(1, kasser.filter(q => !q.vaek || q === k).indexOf(k)), sp = L.kspot[Math.max(0, i)], yo = k.yo == null ? sp[1] : k.yo, ind = 1 - glid(clamp(k.t / .55, 0, 1)); return [sp[0] + ind * (W + .5 * m - sp[0]) + (k.xo || 0), L.vy + yo]; }
  const kasseBoks = k => { const [x, y] = kasseSted(k), s = L.vsk; return [x - .37 * s, y - .56 * s, .74 * s, .58 * s]; };
  function trykKasse(k) {
    if (k.t < .5 || k.vaek || !k.ind.length) return; stille = 0; laert.kasse = true;
    // først det, en kunde står og mangler, ellers det fag, der er mest tomt
    const haster = v => (kunder.some(q => q.fase === 'venter' && q.oe.some(o => o.v === v && !o.faaet && !o.paaVej)) ? 10 : 0) + (FULD - lager(v));
    // på højkant står kasserne oven på hinanden, og den nederste kan man ikke se ned i: dér tager et tryk det, der haster mest, fra dem begge
    if (hoej) { const alle = kasser.filter(q => q.t > .5 && !q.vaek && q.ind.length), bedst = q => Math.max(...q.ind.map(haster)); k = alle.reduce((a, q) => bedst(q) > bedst(a) ? q : a, k); }
    const v = k.ind.slice().sort((a, b) => haster(b) - haster(a))[0], p = plads(v), nrI = k.alle.indexOf(v); k.ind = k.ind.filter(x => x !== v); stat.kasser++;
    S.lyd('kast'); S.fig[S.hvem].kast = 1; k.vip = .5; let n = 0;
    for (let j = lager(v); j < p.fuld; j++) { p.fylder++; const jj = j; flyv.push({ v, fra: () => { const [x, y] = kasseSted(k); return [x + (nrI - 1) * .2 * L.vsk, y - .3 * L.vsk, 0]; }, til: () => sted(p, jj), t: -n * .06, tid: .42, hoejde: .5, naar: () => { p.fylder--; p.antal = Math.min(p.fuld, p.antal + 1); S.lyd('tik'); } }); n++; }
    if (!k.ind.length) k.vaek = .001;
  }
  function tegnKasse(c, k, mangler) {
    const [x, y] = kasseSted(k), sk = L.vsk, a = k.vaek ? clamp(1 - k.vaek / .35, 0, 1) : 1, vr = rolig ? 0 : (k.vip > 0 ? Math.sin(k.vip * 19) * .08 * k.vip : 0) + (mangler ? Math.sin(S.ur * 9) * .035 : 0);
    if (mangler) lys(c, x, y - .2 * sk, .55 * sk, .4 * sk, .6 + Math.sin(S.ur * 6) * .25);
    c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(vr); del(c, 'kasse_bag', 0, 0, sk);
    k.alle.forEach((v, i) => { if (!k.ind.includes(v)) return; const [ax, ay] = pkt('kasse_bag', 0, 0, sk, 'fod', 'abc'[i]); del(c, 'v_' + v, ax, ay - (v === 'avis' || v === 'gulerod' ? .04 : v === 'aeg' ? .2 : .13) * sk, sk * .8 * (STR[v] || 1), 'fod', (i - 1) * .1); });
    del(c, 'kasse_for', 0, 0, sk); c.restore();
  }

  // ---------- tryk og taster
  const inden = (b, x, y, luft = 0) => x >= b[0] - luft && x <= b[0] + b[2] + luft && y >= b[1] - luft && y <= b[1] + b[3] + luft;
  // alt, man kan trykke på: seks fag, montren, fryseren, ovnen og kasserne. De forreste står sidst
  const maalene = () => [...pladser.map(p => ({ id: p.v, boks: p.boks, tryk: () => tagVare(p) })), { id: 'ovn', boks: L.oboks, tryk: trykOvn }, ...kasser.filter(k => k.t > .5 && !k.vaek).map(k => ({ id: 'kasse' + k.id, boks: kasseBoks(k), tryk: () => trykKasse(k) }))];
  function findMaal(x, y) { const ml = maalene(); for (let n = ml.length - 1; n >= 0; n--) if (inden(ml[n].boks, x, y, n > 7 ? 5 : n > 5 ? 3 : 0)) return ml[n]; return null; }
  function tryk(x, y) {
    if (S.tilstand !== 'spil') return; const q = findMaal(x, y); if (q) return q.tryk();
    // et tryk på en kunde eller en ønskeboble giver ingen varer, men viser, hvor de står
    const k = kunder.find(k => k.fase === 'venter' && k.bboks && inden(k.bboks, x, y, 4)); if (!k) return; stille = 0; S.lyd('tik');
    for (const o of k.oe) if (!o.faaet && !o.paaVej) { const p = plads(o.v); if (p.antal > 0) p.blink = 1; else { const ka = kasser.find(q => q.ind.includes(o.v)); if (ka) ka.vip = 1; else if (o.v === 'broed') ovn.vip = 1; } }
  }
  S.ler.addEventListener('pointerdown', e => { if (S.pause) return; tast = false; if (S.tilstand === 'spil') { if (e.pointerType !== 'mouse') e.preventDefault(); tryk(...S.punkt(e)); } });
  S.ler.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') S.ler.style.cursor = S.tilstand === 'spil' && findMaal(...S.punkt(e)) ? 'pointer' : ''; });
  // tastatur: pilene flytter en ramme mellem varerne, ovnen og kasserne, Enter eller mellemrum vælger. B er ovnen (bag), og K er kassen
  addEventListener('keydown', e => {
    if (S.tilstand !== 'spil' || S.pause || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const ret = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], ml = maalene(), nu = ml.find(q => q.id === mark), tegn_ = e.key.toLowerCase();
    if (ret) {
      e.preventDefault(); tast = true; if (!nu) { mark = ml[0].id; return; }
      const mid = b => [b[0] + b[2] / 2, b[1] + b[3] / 2], [x0, y0] = mid(nu.boks); let bedst = null, bd = 1e9;
      for (const q of ml) { if (q === nu) continue; const [x, y] = mid(q.boks), dx = x - x0, dy = y - y0, frem = dx * ret[0] + dy * ret[1], side = Math.abs(dx * ret[1]) + Math.abs(dy * ret[0]); if (frem < 8) continue; const d = frem + side * 2.2; if (d < bd) { bd = d; bedst = q; } }
      if (bedst) mark = bedst.id;
    } else if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === S.ler) { e.preventDefault(); tast = true; if (!nu) mark = ml[0].id; else nu.tryk(); }
    else if (tegn_ === 'b' || tegn_ === 'k') { const q = ml.find(q => tegn_ === 'b' ? q.id === 'ovn' : q.id.startsWith('kasse')); if (q) { e.preventDefault(); tast = true; mark = q.id; q.tryk(); } }
  });

  function nulstil() {
    flyv = []; kunder = []; nr = 0; naeste = .5; koeN = 0; koeT = 0; indT = 0; doer = 0; ding = 0; stille = 0; mark = null; sidsteType = ''; travl = false; gysT = 0; kasser = []; kasseNr = 0; roeg = []; duft = []; smaa = []; laert = {}; haand.a = 0;
    fart = 2.2; ledig = 0; ovn = { tilstand: 'aaben', t: 9, u: 0, laage: 1, vent: 0, vip: 0, rest: 0 }; stat = { gik: 0, braendt: 0, plader: 0, kig: 0, fejl: 0, kasser: 0 };
    for (const p of pladser) { p.antal = p.fuld; p.fylder = 0; p.blink = 0; p.hop = 0; }
  }
  function forfra() { nulstil(); }
  function start() {
    nulstil(); tid = TID; point = 0; sidsteTal = 0; efter = 0; elPoint.textContent = 0;
    // hylderne er ikke fyldt helt op fra morgenstunden, så kasserne fra færgen er der brug for. Der ligger to boller fra i går
    const lave = pladser.filter(p => p.slags !== 'montre').sort(() => Math.random() - .5); [1, 1, 2, 2, 2].forEach((n, i) => { lave[i].antal = n; }); plads('broed').antal = 2;
  }

  // ---------- den tegnede hånd viser de fire ting, man kan, første gang der er brug for dem
  function hint() {
    const o = ovn, midt = b => [b[0] + b[2] / 2, b[1] + b[3] * .55];
    if (!laert.ud && o.tilstand === 'bager' && o.u >= BAG.klar) return [(L.hul[0] + L.hul[2]) / 2, (L.hul[1] + L.hul[3]) / 2];
    if (!laert.giv) { for (const k of kunder) if (k.fase === 'venter') for (const q of k.oe) if (!q.faaet && !q.paaVej && plads(q.v).antal > 0) return midt(plads(q.v).boks); return null; }
    if (!laert.kasse) { const k = kasser.find(k => k.t > .6 && !k.vaek); if (k) return midt(kasseBoks(k)); }
    if (!laert.ind && o.tilstand === 'aaben' && o.t > .5) return pladeSted();
    return null;
  }
  function tegnHaand(c) {
    if (haand.a <= .02) return; const u = .3 * clamp(m, 90, 200), tr = rolig ? .5 : (S.ur * 1.6) % 1, ned = tr < .5 ? glid(tr * 2) : 1 - glid((tr - .5) * 2);
    c.save(); c.globalAlpha = haand.a; c.translate(haand.x, haand.y);
    if (ned > .7) { c.strokeStyle = 'rgba(33,53,43,.55)'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, u * (.22 + (ned - .7) * .5), 0, 7); c.stroke(); }
    c.rotate(.42); c.translate(0, u * (.3 - ned * .28)); c.fillStyle = '#FBF8F1'; c.strokeStyle = '#21352B'; c.lineWidth = 2.4; c.lineJoin = 'round';
    c.beginPath(); c.roundRect(-u * .3, u * .5, u * .62, u * .6, u * .2); c.fill(); c.stroke(); // håndfladen
    c.beginPath(); c.ellipse(-u * .34, u * .72, u * .13, u * .22, -.5, 0, 7); c.fill(); c.stroke(); // tommelfingeren
    c.beginPath(); c.roundRect(-u * .115, 0, u * .23, u * .78, u * .115); c.fill(); c.stroke(); // pegefingeren
    c.fillRect(-u * .09, u * .54, u * .18, u * .2); c.restore();
  }

  // ---------- ét skridt i tiden
  function trin(dt) {
    const spil = S.tilstand === 'spil', mig = S.fig[S.hvem];
    for (const f of flyv) { f.t += dt; if (f.t >= f.tid) { f.faerdig = true; f.naar && f.naar(); } } flyv = flyv.filter(f => !f.faerdig);
    for (const p of pladser) { p.blink = Math.max(0, p.blink - dt); p.hop = Math.max(0, p.hop - dt); }
    ding = Math.max(0, ding - dt / .7); gysT = Math.max(0, gysT - dt);
    // kunderne
    for (const k of kunder) {
      k.t += dt * (travl && k.fase !== 'venter' ? 1.5 : 1); k.ryst = Math.max(0, k.ryst - dt); k.glad = Math.max(0, k.glad - dt); k.duft = Math.max(0, k.duft - dt); for (const q of k.ting) q.t += dt;
      if (k.fase === 'ind' && k.t > 1) { k.fase = 'venter'; k.t = 0; }
      else if (k.fase === 'venter' && spil) { k.taal -= dt; if (k.taal <= 0) gaa(k); }
      else if (k.fase === 'glad' && k.t > .6) { // kunden tager sine varer og går
        k.fase = 'ud'; k.t = 0; for (const q of k.ting) { const fra = diskSted(k, q.i); flyv.push({ v: q.v, fra: () => fra, til: () => { const [x, y] = kundeSted(k); return [x, y - .3 * m, 0]; }, t: 0, tid: .28, hoejde: .2, svind: true }); } k.ting = [];
      } else if (k.fase === 'sur' && k.t > .7) { k.fase = 'ud'; k.t = 0; }
      else if (k.fase === 'ud' && k.t > .95) k.vaek = true;
    }
    kunder = kunder.filter(k => !k.vaek);
    doer = lerp(doer, travl && spil || kunder.some(k => k.fase === 'ind' && k.t < .9 || k.fase === 'ud' && k.t > .15 || k.type === 'hest') ? 1 : 0, Math.min(1, dt * 7));
    trinOvn(dt, spil);
    for (const k of kasser) { k.t += dt; k.vip = Math.max(0, k.vip - dt / .5); if (!k.lyd && k.t > .5) { k.lyd = true; S.lyd('bump'); for (let i = 0; i < 4; i++) smaa.push({ slags: 'stoev', x: kasseSted(k)[0] + (i - 1.5) * .18 * L.vsk, y: L.vy, t: -i * .03 }); } if (k.vaek) k.vaek += dt; const i = Math.min(1, kasser.filter(q => !q.vaek || q === k).indexOf(k)), ty = L.kspot[Math.max(0, i)][1]; k.yo = k.yo == null ? ty : lerp(k.yo, ty, Math.min(1, dt * 12)); }
    kasser = kasser.filter(k => !(k.vaek > .35));
    for (const q of roeg) { q.t += dt; q.x += q.vx * dt + (rolig ? 0 : Math.sin(q.t * 4 + q.x) * .1 * m * dt); q.y += q.vy * dt; } roeg = roeg.filter(q => q.t < q.liv);
    for (const q of duft) q.t += dt; duft = duft.filter(q => q.t < 1.3); for (const q of smaa) q.t += dt; smaa = smaa.filter(q => q.t < 1);
    if (spil) {
      const inde = TID - tid;
      // nye kunder: én ad gangen med kortere og kortere mellemrum. Når færgen har lagt til, står de i kø uden for døren
      if (!travl) { naeste -= dt; if (naeste <= 0 && [0, 1, 2].some(slotFri)) { nyKunde(); naeste = nr < 3 ? GAB[0] : lerp(GAB[1], GAB[2], clamp((inde - 8) / (TID - MYLDER - 8), 0, 1)); } }
      else { koeT -= dt; indT -= dt; if (koeT <= 0) { koeN = Math.min(4, koeN + 1); koeT = GAB[3]; } if (koeN > 0 && indT <= 0 && [0, 1, 2].some(slotFri)) { nyKunde(); koeN--; indT = .35; } }
      if (kasseNr < KASSER.length && inde >= KASSER[kasseNr] && nyKasse()) kasseNr++;
      if (!travl && tid <= MYLDER) { // færgens horn: døren står åben, og der er kø
        travl = true; koeN = 3; koeT = .9; S.boble(t.faerge, () => [L.dx + .78 * m, L.dy - 2.22 * m], 2.2); mig.gys(.6); gysT = 3; S.tone(156, 0, .7, .07, 'sawtooth', 152); S.tone(156, .85, 1.1, .07, 'sawtooth', 150);
      }
      // hjælp, hvis der ikke sker noget: det fag, en kunde venter på, blinker
      stille += dt; if (stille > 4.5) { stille = 2; for (const k of kunder) if (k.fase === 'venter') { const q = k.oe.find(q => !q.faaet && !q.paaVej); if (q) { const p = plads(q.v); if (p.antal > 0) p.blink = 1.2; else { const ka = kasser.find(x => x.ind.includes(q.v)); if (ka) ka.vip = 1; else if (q.v === 'broed') ovn.vip = 1; } break; } } }
      if (kunder.some(k => k.fase === 'venter')) ledig += dt;
      tid -= dt; const s = Math.max(0, Math.ceil(tid));
      if (s !== sidsteTal) { elTid.textContent = s; elTid.parentNode.classList.toggle('knap', s <= 10 && s > 0); if (s <= 5 && s > 0) S.lyd('tik'); sidsteTal = s; }
      if (tid <= 0) { tid = 0; S.tilstand = 'slutter'; efter = 1.3; koeN = 0; S.lyd('slut'); for (const k of kunder) if (k.fase === 'venter' || k.fase === 'ind') { k.fase = 'ud'; k.t = 0; } }
    } else if (S.tilstand === 'slutter' && (efter -= dt) < 0) faerdig();
    // figuren bag disken ser på den kunde, der haster mest, og ned på ovnen, når den kalder
    const ven = kunder.filter(k => k.fase === 'venter'), haster = ven.reduce((a, k) => !a || k.taal / k.taal0 < a.taal / a.taal0 ? k : a, null), kalder = ovn.tilstand === 'bager' && ovn.u >= BAG.klar;
    L.pres = spil && (ven.filter(k => k.taal < k.taal0 * .45).length >= 2 || kalder && ovn.u >= BAG.roeg);
    mig.kig = spil && kalder && (!haster || Math.sin(S.ur * 4) > 0) ? [clamp((L.ox - L.gx) / m, -.6, .6), .9] : [haster ? (L.pres && !rolig && Math.sin(S.ur * 5) > .4 ? .2 : .75) : 0, 0];
    const hp = spil ? hint() : null; if (hp) { haand.x = haand.a > .05 ? lerp(haand.x, hp[0], Math.min(1, dt * 10)) : hp[0]; haand.y = haand.a > .05 ? lerp(haand.y, hp[1], Math.min(1, dt * 10)) : hp[1]; } haand.a = lerp(haand.a, hp ? 1 : 0, Math.min(1, dt * 8));
  }
  function faerdig() {
    S.fig[S.hvem].jubel(true, 1.6); S.fig[makker()].jubel(true, 1.6); kunder = []; flyv = []; kasser = []; roeg = []; ovn = { tilstand: 'aaben', t: 9, u: 0, laage: 1, vent: 0, vip: 0, rest: 0 };
    const nrF = faktaNr++ % t.fakta.length;
    S.slut(t.slut(point), t.tekst(point), t.fakta[nrF], { aebler: point >= TRE ? 3 : point >= TO ? 2 : 1, kilde: KILDE });
  }

  // ---------- tegn
  function tegnVare(c, v, x, y, sk, rot = 0, a = 1) { if (a < 1) c.globalAlpha = a; del(c, 'v_' + v, x, y, sk, 'fod', rot); if (a < 1) c.globalAlpha = 1; }
  function tegnFag(c, p) {
    if (p.blink > 0) { const [x, y, b, h] = p.boks; lys(c, x + b / 2, y + h * .55, b * .62, h * .62, Math.abs(Math.sin(p.blink * 8)) * .85); }
    const fl = p.slags !== 'fryser', hop = p.hop > 0 && !rolig ? Math.sin((1 - p.hop / .3) * Math.PI) * .05 * m : 0;
    for (const j of p.slags === 'hylde' ? [0, 2, 1] : [3, 4, 5, 0, 1, 2]) { if (j >= p.antal) continue; const [x, y, rot] = sted(p, j); if (fl && j < 3) skygge(c, x, y, .1 * p.sk, .16); tegnVare(c, p.v, x, y - hop, p.sk, rot); }
  }
  // køen uden for døren, når færgen har lagt til: de hopper for at se, hvor langt de er nået
  function tegnKoe(c) {
    if (!koeN) return; c.save(); c.beginPath(); c.rect(L.dx + .05 * m, 0, 1.32 * m, L.yBag + .1 * m); c.clip();
    const typer = ['hare', 'svane', 'fasan', 'hare'], xs = [.42, .98, .7, 1.2], sk = m * .62 * L.ksk; c.globalAlpha = .78; // mindre og lidt blegere: de står udenfor
    for (let i = Math.min(4, koeN) - 1; i >= 0; i--) { const hop = rolig ? .14 : Math.abs(Math.sin(S.ur * (4.6 + i * .7) + i * 2)) * (.2 + .08 * (i % 2)), x = L.dx + xs[i] * m, y = L.yBag + (typer[i] === 'fasan' ? -.35 : .12 - hop) * m - (typer[i] === 'fasan' ? hop * m : 0); del(c, typer[i] + '_krop', x, y, sk, 'fod'); const [hx, hy] = pkt(typer[i] + '_krop', x, y, sk, 'fod', 'hals'); del(c, typer[i] + '_hoved', hx, hy, sk, 'hals', Math.sin(S.ur * 3 + i) * .06); }
    c.restore();
  }
  function tegnSmaa(c) {
    for (const q of roeg) { const f = q.t / q.liv; c.fillStyle = `rgba(${q.g},${q.g},${q.g + 4},${(1 - f) * .5})`; c.beginPath(); c.arc(q.x, q.y, q.r * (.6 + f * 1.3), 0, 7); c.fill(); }
    for (const q of duft) { if (q.t < 0) continue; const f = q.t / 1.3, y0 = q.y - f * .7 * m; c.strokeStyle = `rgba(214,150,60,${Math.sin(f * Math.PI) * .8})`; c.lineWidth = Math.max(2, .022 * m); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 8; i++) { const yy = y0 - i * .028 * m, xx = q.x + Math.sin(i * .9 + (rolig ? 0 : q.t * 7)) * .03 * m; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
    for (const q of smaa) {
      if (q.t < 0) continue; const f = q.t;
      if (q.slags === 'hjerte') { const s = .09 * m * Math.min(1, f * 6), y = q.y - f * .3 * m; c.save(); c.translate(q.x, y); c.globalAlpha = Math.min(1, (1 - f) * 3); c.fillStyle = '#C8402F'; c.strokeStyle = '#21352B'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, s * .9); c.bezierCurveTo(-s * 1.5, -s * .2, -s * .7, -s * 1.2, 0, -s * .4); c.bezierCurveTo(s * .7, -s * 1.2, s * 1.5, -s * .2, 0, s * .9); c.fill(); c.stroke(); c.restore(); }
      else if (q.slags === 'puf') { c.fillStyle = `rgba(120,128,134,${(1 - f) * .7})`; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(q.x - (f * .25 + i * .07) * m, q.y - (f * .12 + i * .03) * m, (.035 + i * .015 + f * .03) * m, 0, 7); c.fill(); } }
      else { c.fillStyle = `rgba(150,140,125,${(1 - f) * .5})`; c.beginPath(); c.arc(q.x, q.y - f * .08 * m, (.05 + f * .1) * m, 0, 7); c.fill(); }
    }
  }
  function tegn(c) {
    const spil = S.tilstand === 'spil' || S.tilstand === 'slutter', gs = .86 * m / 885;
    for (const p of pladser) if (p.slags === 'hylde') tegnFag(c, p);
    if (spil) tegnKoe(c);
    // dørbladene: åbner sig, når en kunde kommer eller går, og står åbne, når færgen har lagt til
    const dsx = 1 - doer * .8, [hx] = pkt('doer', L.dx, L.dy, m, 'vh', 'hh');
    del(c, 'doerblad', L.dx, L.dy, m, 'vh', 0, dsx); del(c, 'doerblad', hx, L.dy, m, 'vh', 0, -dsx);
    for (const k of kunder) if (!DYR[k.type].paaDisk) tegnKunde(c, k);
    if (!spil) { const a = S.tilstand === 'start' ? 'l' : makker(); S.fig[a].tegn(c, L.slot[1], L.yBag + .13 * m, gs * L.ksk); }
    const hvem = S.tilstand === 'start' ? 'a' : S.hvem; S.fig[hvem].tegn(c, L.gx, L.yBag + .13 * m, gs);
    if (L.pres && S.tilstand === 'spil') for (let i = 0; i < 2; i++) { // sveddråber, når det brænder på
      const f = rolig ? .4 : (S.ur * 1.5 + i * .5) % 1, sd = i ? 1 : -1, x = L.gx + sd * (.27 + f * .1) * m, y = L.yBag - (.62 - f * f * .22) * m, s = .028 * m; c.save(); c.translate(x, y); c.rotate(sd * .5); c.globalAlpha = 1 - f; c.fillStyle = '#8CC4E8'; c.strokeStyle = '#21352B'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, -s * 1.6); c.quadraticCurveTo(s * 1.2, s * .3, 0, s); c.quadraticCurveTo(-s * 1.2, s * .3, 0, -s * 1.6); c.fill(); c.stroke(); c.restore();
    }
    { const y0 = Math.floor(Math.min(L.yBag - .5 * m, pladser[6].boks[1] - 4)), d = S.dpr; c.drawImage(forgrund, 0, y0 * d, W * d, (H - y0) * d, 0, y0, W, H - y0); }
    if (ding > 0 && L.rx != null) stjerne(c, L.rx, L.yTop - .5 * m - (1 - ding) * .2 * m, .12 * m * Math.sin(Math.min(1, (1 - ding) * 3) * Math.PI / 2), (1 - ding) * 1.2, Math.min(1, ding * 2.5)); // kassen siger ding
    tegnFag(c, pladser[6]); tegnFag(c, pladser[7]);
    // glasset over isen
    { const [x, y, b, h] = ramme('fryser', L.fx, L.fy, L.fsk); c.save(); c.globalAlpha = .28; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = .035 * L.fsk; c.beginPath(); c.moveTo(x + b * .2, y + h * .3); c.lineTo(x + b * .32, y + h * .09); c.moveTo(x + b * .3, y + h * .3); c.lineTo(x + b * .38, y + h * .16); c.stroke(); c.restore(); }
    for (const k of kunder) if (DYR[k.type].paaDisk) tegnKunde(c, k);
    for (const k of kunder) for (const q of k.ting) { const [x, y] = diskSted(k, q.i), hop = rolig ? 0 : Math.max(0, Math.sin(Math.min(1, q.t / .18) * Math.PI)) * .03 * m; skygge(c, x, y, .1 * m); tegnVare(c, q.v, x, y - hop, m * (hoej ? .9 : 1)); }
    tegnOvn(c);
    // kasserne fra færgen: vipper, når en kunde mangler noget, der ligger i dem
    for (const k of kasser) tegnKasse(c, k, S.tilstand === 'spil' && k.t > .6 && k.ind.some(v => lager(v) === 0 && kunder.some(q => q.fase === 'venter' && q.oe.some(o => o.v === v && !o.faaet))));
    for (const f of flyv) {
      if (f.t < 0) continue; const k = clamp(f.t / f.tid, 0, 1), a = f.fra(), b = f.til(), e = glid(k), x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e) - Math.sin(k * Math.PI) * f.hoejde * m;
      tegnVare(c, f.v, x, y, (f.sk || m) * (f.svind ? 1 - k * .5 : 1), lerp(a[2] || 0, b[2] || 0, e) + (rolig ? 0 : Math.sin(k * Math.PI) * .25), f.svind ? 1 - k * k : 1);
    }
    tegnSmaa(c);
    if (spil) for (const k of kunder) tegnOenske(c, k);
    if (S.tilstand === 'spil') tegnHaand(c);
    if (tast && spil) { const q = maalene().find(q => q.id === mark); if (q) { const [x, y, b, h] = q.boks; c.strokeStyle = '#21352B'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.roundRect(x + 2, y + 2, b - 4, h - 4, 10); c.stroke(); c.setLineDash([]); } }
  }

  // ---------- til prøvespilleren (?proeve). spol(bot) spiller en hel omgang uden at tegne: bot(sekunder inde i spillet) kaldes for hvert skridt
  if (/[?&]proeve\b/.test(location.search)) window.__koebmand = {
    S, tryk, get L() { return L; }, get m() { return m; }, tal: { TID, TO, TRE, MYLDER, BAG, KASSER, TAAL, GAB },
    kunder: () => kunder.map(k => ({ type: k.type, slot: k.slot, fase: k.fase, taal: k.taal / k.taal0, mangler: k.oe.filter(o => !o.faaet && !o.paaVej).map(o => o.v), sted: kundeSted(k), top: kundeTop(k) })),
    lager, sted: v => { const b = plads(v).boks; return [b[0] + b[2] / 2, b[1] + b[3] / 2]; },
    ovn: () => ({ tilstand: ovn.tilstand, u: ovn.u, sted: [L.oboks[0] + L.oboks[2] / 2, L.oboks[1] + L.oboks[3] * .45] }),
    kasser: () => kasser.filter(k => k.t > .5 && !k.vaek).map(k => { const b = kasseBoks(k); return { ind: k.ind.slice(), sted: [b[0] + b[2] / 2, b[1] + b[3] / 2] }; }),
    maal: () => maalene().map(q => ({ id: q.id, boks: q.boks })), tid: v => v == null ? tid : (tid = v), point: () => point, stat: () => ({ ...stat, point, nr, koeN, fart }), mark: () => mark, haand: () => ({ ...haand }),
    saet: { ovn: (tilstand, u = 0) => { ovn.tilstand = tilstand; ovn.u = u; ovn.t = 1; ovn.lyd = 0; }, kasse: () => nyKasse(), kunde: () => nyKunde(), taal: f => { for (const k of kunder) k.taal = k.taal0 * f; }, lager: (v, n) => { plads(v).antal = n; }, laert: o => Object.assign(laert, o) },
    frem: (sek, bot, dt = 1 / 30) => { for (let n = 0; n < sek / dt && S.tilstand !== 'slut'; n++) { if (bot) bot(TID - tid); S.fig.a.trin(dt); S.fig.l.trin(dt); S.ur += dt; trin(dt); } },
    spol: (bot, hvem = 'a', dt = 1 / 30) => { S.start(hvem); window.__koebmand.frem(TID + 5, bot, dt); return { point, aebler: point >= TRE ? 3 : point >= TO ? 2 : 1, kunder: nr, fart, ...stat }; }
  };
  S.koer(['koebmand/butik', 'koebmand/disk', 'koebmand/varer', 'koebmand/dyr', 'koebmand/bageri']);
})();
