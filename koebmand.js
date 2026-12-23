// "Købmanden" på koebmand.html (da/en/de). En mission i Askør og Lilleørs univers, se spil/missioner/LAESMIG.md.
// Man står bag disken. Kunderne viser i en boble, hvad de vil have, og man trykker på varerne. Tomme hylder fyldes fra kassen på gulvet.
// Billederne er modelleret til os (kilden ligger i projektmappen spilunivers/kilde/koebmand/). Intet bliver gemt på enheden.
(() => {
  const { lav, B, clamp, lerp, glid, r, valg, rolig, sprog } = SpilFaelles;
  const T = {
    da: {
      slut: n => n === 1 ? '1 kunde' : n ? `${n} kunder` : 'Lukketid', tekst: n => `Købmanden er tilbage fra færgen. ` + (n ? `Du nåede ${n === 1 ? 'én kunde' : n + ' kunder'}.` : 'Kunderne kommer igen i morgen.'),
      tom: 'Den er tom. Tryk på kassen med varer.', makker: 'Hej! Jeg skal også handle.', hest: 'Hesten bliver ude ved døren.', travlt: 'Uhh, sikke mange kunder. Jeg bliver helt ør!', fortryd: 'Hov, nu vil kunden have noget andet!', faerge: 'Færgen har lagt til. Nu har kunderne travlt!', gik: 'Øv, den kunde kunne ikke vente.',
      fakta: ['Siden 2010 har frivillige øboere passet købmanden på Askø.', 'I 1920 åbnede Askø Brugsforening samme sted, som købmanden ligger i dag.']
    },
    en: {
      slut: n => n === 1 ? '1 customer' : n ? `${n} customers` : 'Closing time', tekst: n => `The grocer is back from the ferry. ` + (n ? `You served ${n === 1 ? 'one customer' : n + ' customers'}.` : 'The customers will be back tomorrow.'),
      tom: 'It is empty. Tap the crate of goods.', makker: 'Hi! I need some shopping too.', hest: 'The horse waits at the door.', travlt: 'So many customers. My head is spinning!', fortryd: 'Oh, the customer changed their mind!', faerge: 'The ferry is in. Now the customers are in a hurry!', gik: 'Oh no, that customer could not wait.',
      fakta: ['Volunteers from the island have run the shop on Askø since 2010.', 'In 1920 the island’s co-op opened where the shop stands today.']
    },
    de: {
      slut: n => n === 1 ? '1 Kunde' : n ? `${n} Kunden` : 'Ladenschluss', tekst: n => `Der Kaufmann ist von der Fähre zurück. ` + (n ? `Du hast ${n === 1 ? 'einen Kunden' : n + ' Kunden'} bedient.` : 'Die Kunden kommen morgen wieder.'),
      tom: 'Das Fach ist leer. Tipp auf die Kiste mit Waren.', makker: 'Hallo! Ich möchte auch einkaufen.', hest: 'Das Pferd bleibt an der Tür.', travlt: 'So viele Kunden. Mir ist ganz schwindelig!', fortryd: 'Huch, der Kunde möchte etwas anderes!', faerge: 'Die Fähre hat angelegt. Jetzt haben es die Kunden eilig!', gik: 'Schade, der Kunde konnte nicht warten.',
      fakta: ['Seit 2010 führen Freiwillige von der Insel den Laden auf Askø.', '1920 eröffnete der Inselkonsum dort, wo heute der Laden steht.']
    }
  }, t = T[sprog] || T.da;
  const KILDE = ['Askø Købmandshandel', 'http://www.askoe-koebmand.dk/koebmandens-historie'];
  const MELODI = {
    bpm: 108,
    mel: 'e5 . g5 . c6 . g5 . a5 . g5 e5 g5 . . . f5 . a5 . g5 . e5 . d5 . e5 f5 e5 . - . e5 . g5 . c6 . g5 . a5 . c6 a5 g5 . . . f5 . e5 d5 c5 . e5 . d5 . g4 . c5 . - .',
    bas: 'c3 . g3 . c3 . g3 . f3 . c3 . c3 . g3 . f3 . c3 . c3 . g3 . g2 . d3 . c3 . g3 . c3 . g3 . c3 . g3 . f3 . c3 . c3 . g3 . f3 . g3 . c3 . a2 . g2 . g3 . c3 . - .'
  };
  const A = {"v_broed":{"ark":"varer","r":[0,0,106,69],"ppm":400.0,"fod":[53.0,65.0]},"v_most":{"ark":"varer","r":[108,0,52,138],"ppm":400.0,"fod":[26.0,133.0]},"v_maelk":{"ark":"varer","r":[162,0,62,122],"ppm":400.0,"fod":[31.0,115.0]},"v_aeg":{"ark":"varer","r":[226,0,124,66],"ppm":400.0,"fod":[62.0,58.0]},"v_is":{"ark":"varer","r":[352,0,54,121],"ppm":400.0,"fod":[27.0,119.0]},"v_avis":{"ark":"varer","r":[408,0,106,135],"ppm":400.0,"fod":[53.0,135.0]},"v_kaffe":{"ark":"varer","r":[516,0,70,114],"ppm":400.0,"fod":[35.0,110.0]},"v_gulerod":{"ark":"varer","r":[588,0,78,165],"ppm":400.0,"fod":[39.0,164.0]},"hylde_b":{"ark":"butik","r":[0,0,793,500],"ppm":400.0,"c3":[140.0,430.5],"c4":[380.0,430.5],"c5":[620.0,430.5],"c0":[140.0,237.3],"c1":[380.0,237.3],"c2":[620.0,237.3]},"hylde_h":{"ark":"butik","r":[795,0,553,692],"ppm":400.0,"c4":[140.0,622.6],"c5":[380.0,622.6],"c2":[140.0,429.5],"c3":[380.0,429.5],"c0":[140.0,236.3],"c1":[380.0,236.3]},"doer":{"ark":"butik","r":[1350,0,468,685],"ppm":300.0,"vh":[31.0,536.6],"hh":[421.0,536.6],"top":[226.0,29.5]},"doerblad":{"ark":"butik","r":[0,694,194,654],"ppm":300.0,"vh":[1.0,505.6],"top":[1.0,-1.5]},"vindue":{"ark":"butik","r":[196,694,611,354],"ppm":300.0,"bund":[301.0,299.8]},"fryser":{"ark":"butik","r":[809,694,387,313],"ppm":300.0,"fod":[191.0,300.8],"top":[191.0,68.9],"a":[110.0,61.3],"b":[191.0,61.3],"c":[272.0,61.3]},"varekasse":{"ark":"butik","r":[1198,694,267,166],"ppm":300.0,"fod":[129.5,152.6],"top":[129.5,5.1]},"montre":{"ark":"butik","r":[1467,694,296,191],"ppm":400.0,"fod":[140.0,164.0],"a":[64.0,146.8],"b":[140.0,142.6],"c":[216.0,146.8],"top":[140.0,21.0]},"kasse":{"ark":"butik","r":[1765,694,232,193],"ppm":400.0,"fod":[114.0,160.0],"top":[114.0,-4.9]},"hest_hoved":{"ark":"dyr","r":[0,0,465,287],"ppm":300.0,"hals":[416.9,171.0],"fod":[135.0,284.5],"mule":[36.3,186.6],"top":[163.2,3.7]},"svane_krop":{"ark":"dyr","r":[467,0,225,134],"ppm":300.0,"hals":[33.0,86.4],"fod":[77.5,87.5],"top":[21.9,-161.7]},"svane_hoved":{"ark":"dyr","r":[694,0,121,257],"ppm":300.0,"hals":[106.0,244.4],"fod":[150.5,245.5],"top":[94.9,-3.7]},"hare_krop":{"ark":"dyr","r":[817,0,131,145],"ppm":300.0,"hals":[73.0,3.2],"fod":[73.0,107.5],"top":[73.0,-167.8]},"hare_hoved":{"ark":"dyr","r":[950,0,102,201],"ppm":300.0,"hals":[60.0,186.2],"fod":[60.0,290.5],"top":[60.0,15.2]},"fasan_krop":{"ark":"dyr","r":[1054,0,244,178],"ppm":300.0,"hals":[18.0,83.9],"fod":[66.5,170.5],"top":[12.6,17.9]},"fasan_hoved":{"ark":"dyr","r":[1300,0,78,84],"ppm":300.0,"hals":[54.0,73.9],"fod":[102.5,160.5],"top":[48.6,7.9]},"disk":{"ark":"disk","r":[0,0,960,250],"ppm":200.0,"top":[480.0,22.1],"bag":[480.0,1.4],"forkant":[480.0,45.4],"gulv":[480.0,230.6]}};
  // 2 æbler fra 6 kunder og 3 æbler fra 10 (spilbiblen)
  const TID = 120, TO = 6, TRE = 10, FULD = 3;
  // De sidste MYLDER sekunder har færgen lagt til: kunderne kommer hurtigere ind og ud, og de venter kun en vis tid (stregen i ønskeboblen).
  // Tålmodigheden følger spilleren (snit), så små børn også kan nå det. Højst FORTRYD kunder skifter mening undervejs.
  const MYLDER = 35, FORTRYD = 3;
  const VARER = ['broed', 'most', 'maelk', 'aeg', 'is', 'avis', 'kaffe', 'gulerod'];
  const BRED = { broed: .2, most: .16, maelk: .17, aeg: .16, is: .2, avis: .15, kaffe: .18, gulerod: .17 }, STR = { aeg: .9, avis: .88, most: 1.08, maelk: 1.08, kaffe: 1.08 }; // afstand mellem varer af samme slags på hylden (meter)
  const DYR = { hare: { h: .95, lag: ['krop', 'hoved'] }, fasan: { h: .56, lag: ['krop', 'hoved'], paaDisk: true }, svane: { h: .9, lag: ['krop', 'hoved'] }, hest: { h: .95, lag: ['hoved'] }, gnom: { h: .78 } };

  let W = 0, H = 0, m = 100, hoej = true, L = {}, pladser = [], forgrund = null;
  let tid = TID, point = 0, kunde = null, nr = 0, pauseTid = 0, flyv = [], paaDisk = [], doer = 0, ding = 0, vip = 0, stille = 0, hintSlot = null, sidsteTal = 0, efter = 0, sidsteBoble = -9, sagt = {}, mark = -1, tast = false, sidsteType = '', travl = false, fortrudt = 0, snit = 3.5, faktaNr = Math.floor(Math.random() * 2);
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
  const lys = (c, x, y, rx, ry, a) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * .15, 0, 0, rx); g.addColorStop(0, `rgba(250,205,70,${a})`); g.addColorStop(.6, `rgba(250,205,70,${a * .55})`); g.addColorStop(1, 'rgba(250,205,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); };
  const skygge = (c, x, y, b, a = .22) => { c.fillStyle = `rgba(40,32,24,${a})`; c.beginPath(); c.ellipse(x, y, b, b * .22, 0, 0, 7); c.fill(); };

  // ---------- butikken stilles op efter skærmen
  function maal() {
    W = S.W; H = S.H; hoej = W < H * .95; const top = 66;
    m = Math.min(hoej ? (H - top) / 3.55 : (H - top) / 2.9, hoej ? W / 2.05 : W / 5.9, 330);
    const fri = H - top - (hoej ? 3.55 : 2.9) * m, dk = m / A.disk.ppm, bM = W / m;
    L = { top };
    L.yGulv = H - .07 * m - clamp(fri * .3, 0, .4 * m);
    L.yTop = L.yGulv - (A.disk.gulv[1] - A.disk.top[1]) * dk; L.yBag = L.yGulv - (A.disk.gulv[1] - A.disk.bag[1]) * dk; L.yFor = L.yGulv - (A.disk.gulv[1] - A.disk.forkant[1]) * dk;
    pladser = [];
    if (hoej) {
      L.hylde = 'hylde_h'; L.hx = .38 * m; L.kol = 2; L.rk = 3; const hh = A.hylde_h.r[3] * m / A.hylde_h.ppm, ned = L.yBag - .8 * m;
      L.hy = Math.max(top + 2, top + (ned - hh - top) * .45) - 0; // sprite-top
      L.dx = Math.max(1.44, bM - 1.5) * m; L.kx = L.dx + .34 * m; L.gx = .84 * m; L.mx = .3 * m; L.msk = .72; L.rx = 1.3 * m; L.rsk = .7; L.land = [1.6 * m, Math.min(.3 * m, (W - 1.78 * m) / 2.2)];
      L.fx = W - .58 * m; L.vx = .46 * m; L.vindue = bM > 3.3 ? null : null;
      L.ordre = ['most', 'maelk', 'aeg', 'avis', 'kaffe', 'gulerod'];
    } else {
      const x0 = (W - 5.9 * m) / 2;
      L.hylde = 'hylde_b'; L.hx = x0 + 2.2 * m; L.kol = 3; L.rk = 2; const hh = A.hylde_b.r[3] * m / A.hylde_b.ppm;
      L.hy = Math.max(top + 2, L.yBag - .16 * m - (A.hylde_b.c3[1]) * m / A.hylde_b.ppm);
      L.dx = x0 + 4.42 * m; L.kx = L.dx + .1 * m; L.gx = x0 + 1.12 * m; L.mx = x0 + .4 * m; L.msk = 1; L.rx = x0 + 1.66 * m; L.rsk = .95; L.land = [x0 + 2.5 * m, .34 * m];
      L.fx = x0 + 5.0 * m; L.vx = x0 + 1.5 * m; L.vindue = [x0 + .95 * m, L.yBag - .5 * m];
      L.ordre = ['most', 'maelk', 'kaffe', 'aeg', 'avis', 'gulerod'];
    }
    L.dy = L.yBag + .02 * m; // dørens ankerlinje (diskens overkant)
    // hylderne: seks fag
    const hd = A[L.hylde], hk = m / hd.ppm;
    L.ordre.forEach((v, i) => { const bx = L.hx + (hd['c' + i][0] - hd.c0[0]) * hk, by = L.hy + hd['c' + i][1] * hk; pladser.push({ v, slags: 'hylde', bx, by, sk: m * 1.08 * (STR[v] || 1), boks: [bx - .3 * m, by - .43 * m, .6 * m, .5 * m] }); });
    // brødmontren på disken og isfryseren på gulvet
    const msk = m * L.msk, my = L.yTop + .02 * m, fy = L.yGulv + .03 * m, fsk = m * (hoej ? .92 : 1);
    pladser.push({ v: 'broed', slags: 'montre', sk: msk * .92, p: ['a', 'b', 'c'].map(k => pkt('montre', L.mx, my, msk, 'fod', k)), boks: ramme('montre', L.mx, my, msk) });
    pladser.push({ v: 'is', slags: 'fryser', sk: fsk * .8, p: ['a', 'b', 'c'].map(k => pkt('fryser', L.fx, fy, fsk, 'fod', k)), boks: ramme('fryser', L.fx, fy, fsk) });
    L.my = my; L.fy = fy; L.fsk = fsk; L.vy = L.yGulv + .06 * m; L.vsk = m * (hoej ? .95 : 1.05); L.vboks = ramme('varekasse', L.vx, L.vy, L.vsk);
    for (const p of pladser) { const gl = gamle[p.v]; p.antal = gl ? gl.antal : FULD; p.fylder = gl ? gl.fylder : 0; p.blink = 0; }
    gamle = Object.fromEntries(pladser.map(p => [p.v, p]));
    bagved(); foran();
  }
  let gamle = {};
  const plads = v => gamle[v];
  // hvor ligger vare nummer j i et fag
  function sted(p, j) {
    if (p.slags === 'hylde') return [p.bx + (j - 1) * BRED[p.v] * m, p.by - (j === 1 ? .012 * m : 0), 0];
    if (p.slags === 'fryser') return [p.p[j][0], p.p[j][1] + .1 * p.sk, [-.5, .12, .62][j]];
    return [p.p[j][0], p.p[j][1], 0];
  }

  // væggen, vinduet, døren og de tomme hylder tegnes én gang
  function bagved() {
    const k = S.bag, c = k.getContext('2d'); k.width = W * S.dpr; k.height = H * S.dpr; c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.imageSmoothingQuality = 'high';
    const g = c.createLinearGradient(0, 0, 0, L.yBag); g.addColorStop(0, '#f1ede3'); g.addColorStop(1, '#e6e1d4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (L.vindue) del(c, 'vindue', L.vindue[0], L.vindue[1], m, 'bund');
    del(c, 'doer', L.dx, L.dy, m, 'vh');
    c.drawImage(B.butik, ...A[L.hylde].r, L.hx - A[L.hylde].c0[0] * m / A[L.hylde].ppm, L.hy, A[L.hylde].r[2] * m / A[L.hylde].ppm, A[L.hylde].r[3] * m / A[L.hylde].ppm);
  }
  // disken med montre, kasseapparat og fryser tegnes også kun én gang og lægges på som ét billede
  function foran() {
    forgrund = forgrund || document.createElement('canvas'); const k = forgrund, c = k.getContext('2d'); k.width = W * S.dpr; k.height = H * S.dpr; c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.imageSmoothingQuality = 'high';
    const d = A.disk, dk = m / d.ppm, bw = d.r[2] * dk, y = L.yGulv - d.gulv[1] * dk;
    const gg = c.createLinearGradient(0, L.yGulv - .1 * m, 0, H); gg.addColorStop(0, '#8e8d89'); gg.addColorStop(1, '#a3a29d'); c.fillStyle = gg; c.fillRect(0, L.yGulv - .12 * m, W, H);
    for (let x = W / 2 - bw / 2 - Math.ceil(W / bw) * bw; x < W; x += bw - 1) c.drawImage(B.disk, ...d.r, x, y, bw, d.r[3] * dk);
    del(c, 'montre', L.mx, L.my, m * L.msk);
    del(c, 'kasse', L.rx, L.yTop + .03 * m, m * L.rsk);
    del(c, 'fryser', L.fx, L.fy, L.fsk);
  }

  // ---------- kunderne
  function nyKunde() {
    nr++;
    let type = nr === 1 ? 'hare' : nr === 2 ? 'fasan' : nr === 3 ? 'gnom' : nr === 4 ? 'svane' : nr === 5 ? 'hest' : valg(['hare', 'fasan', 'svane', 'hest', 'gnom', 'hare', 'fasan', 'svane', 'hest'].filter(x => x !== sidsteType));
    sidsteType = type;
    const antal = nr <= 2 ? 1 : nr <= 5 ? (nr === 4 ? 1 : 2) : valg(snit < 2.4 ? [2, 3, 3, 3] : snit > 5 ? [1, 1, 2] : [2, 2, 3, 1]), fri = VARER.slice(), oe = [];
    // de første kunder vil have noget, der er på lager, så man lærer det i ro
    for (let i = 0; i < antal; i++) { let kand = fri; if (nr <= 2) kand = fri.filter(v => plads(v).antal > 0); if (nr === 3 && i === 0) { const tomme = fri.filter(v => plads(v).antal === 0); if (tomme.length) kand = tomme; } const v = valg(kand.length ? kand : fri); fri.splice(fri.indexOf(v), 1); oe.push({ v, faaet: false }); }
    kunde = { type, fase: 'ind', t: 0, oe, ryst: 0, glad: 0, bob: r(0, 6), brugt: 0, fortryd: 0, kanFortryde: antal > 1 && fortrudt < FORTRYD && snit <= 5 && (nr === 6 || nr > 6 && Math.random() < .4) };
    stille = 0; hintSlot = null;
    if (type === 'gnom' && !sagt.makker) { sagt.makker = 1; sig(t.makker, 'kunde', true); }
    else if (type === 'hest' && !sagt.hest) { sagt.hest = 1; sig(t.hest, 'mig'); }
    else if (nr === 9 && !sagt.travlt) { sagt.travlt = 1; S.fig[S.hvem].oer = 2.2; sig(t.travlt, 'mig', true); }
  }
  // kundens plads: x, y for foden og om kunden står på disken
  let sidstSted = [0, 0, 0], sidstTop = [0, 0];
  function kundeSted() {
    if (!kunde) return sidstSted;
    const k = kunde, d = DYR[k.type]; let ind = k.fase === 'ind' ? 1 - glid(clamp(k.t / 1.1, 0, 1)) : k.fase === 'ud' ? glid(clamp(k.t / .9, 0, 1)) : 0;
    const hop = rolig ? 0 : (k.fase === 'ind' || k.fase === 'ud') ? Math.abs(Math.sin(k.t * 11)) * .05 * m * (k.type === 'hest' ? 0 : 1) : k.glad > 0 ? Math.abs(Math.sin(k.glad * 12)) * .07 * m : 0;
    if (k.type === 'hest') return sidstSted = [L.kx - .12 * m + ind * 1.5 * m, L.yBag - .32 * m - hop];
    return sidstSted = [L.kx + ind * 1.95 * m, (d.paaDisk ? L.yTop - .02 * m : L.yBag + .03 * m) - hop];
  }
  function kundeTop() { if (!kunde) return sidstTop; const [x, y] = kundeSted(), k = kunde; return sidstTop = k.type === 'hest' ? [x + .22 * m, y - .62 * m] : [x - (k.type === 'gnom' ? 0 : .06 * m), y - DYR[k.type].h * m]; }
  function tegnKunde(c) {
    const k = kunde, [x, y] = kundeSted(), ryst = k.ryst > 0 ? Math.sin(k.ryst * 26) * .16 * Math.min(1, k.ryst * 3) : 0, nik = k.glad > 0 ? Math.sin(k.glad * 12) * .08 : 0, aand = rolig ? 0 : Math.sin(S.ur * 2 + k.bob);
    c.save(); c.beginPath(); c.rect(0, 0, L.dx + 1.34 * m, H); c.clip();
    if (k.type === 'gnom') { const f = S.fig[makker()]; f.kig = [-.7, 0]; f.tegn(c, x + ryst * .1 * m, y + .1 * m, .86 * m / 885); }
    else if (k.type === 'hest') {
      c.save(); const [hx, hy] = pkt('hest_hoved', x, y, m, 'mule', 'hals'); c.translate(hx, hy); c.rotate(aand * .012 + ryst * .35 + nik * .5); c.translate(-hx, -hy); del(c, 'hest_hoved', x, y, m, 'mule'); c.restore();
    } else {
      del(c, k.type + '_krop', x, y, m, 'fod');
      const [hx, hy] = pkt(k.type + '_krop', x, y, m, 'fod', 'hals'); del(c, k.type + '_hoved', hx, hy + aand * .006 * m, m, 'hals', aand * .02 + ryst + nik);
    }
    c.restore();
  }
  // ønskeboblen: tegnet i hånden, med varerne som billeder
  const BOBLE = Array.from({ length: 14 }, (_, i) => .94 + ((i * 7919) % 13) / 100);
  function tegnOenske(c) {
    const k = kunde; if (!k || k.fase === 'ud' && k.t > .25) return; const ind = k.fase === 'ind' ? clamp((k.t - .8) / .3, 0, 1) : 1; if (ind <= 0) return;
    const n = k.oe.length, [tx, ty] = kundeTop(), lod = hoej && n > 1, kant = L.hx + (L.kol * .6 - .22) * m;
    const st = lod ? clamp(Math.min(.4 * m, (ty - L.top - 12) / (n + .8), (W - kant - 14) / 1.45), 34, 96) : clamp(.4 * m, 44, 96), b = lod ? st * 1.45 : n * st + st * .5, h = lod ? n * st + st * .4 : st * 1.25;
    const cx = clamp(lod ? Math.max(tx, kant + b / 2 + 4) : tx, b / 2 + 8, W - b / 2 - 8), cy = Math.max(L.top + h / 2 + 4, ty - h / 2 - st * .34);
    c.save(); c.translate(cx, cy); c.scale(ind, ind); c.globalAlpha = k.fase === 'ud' ? 1 - k.t / .25 : 1;
    const form = () => { c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.2832, q = BOBLE[i % 14], e = 2.6, px = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** (2 / e) * b / 2 * q, py = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / e) * h / 2 * q; if (!i) c.moveTo(px, py); else { const a0 = (i - .5) / 14 * 6.2832, q0 = (BOBLE[i % 14] + BOBLE[(i + 13) % 14]) / 2 * 1.035; c.quadraticCurveTo(Math.sign(Math.cos(a0)) * Math.abs(Math.cos(a0)) ** (2 / e) * b / 2 * q0, Math.sign(Math.sin(a0)) * Math.abs(Math.sin(a0)) ** (2 / e) * h / 2 * q0, px, py); } } c.closePath(); };
    c.fillStyle = 'rgba(40,32,24,.16)'; c.save(); c.translate(0, 4); form(); c.fill(); c.restore();
    form(); c.fillStyle = '#FBF8F1'; c.fill(); c.strokeStyle = '#21352B'; c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke();
    // to små bobler ned mod kunden
    const rx = clamp(tx - cx, -b * .3, b * .3);
    for (const [f, rr] of [[.62, st * .1], [.86, st * .065]]) { c.beginPath(); c.arc(lerp(rx * .6, rx, f), h / 2 * f + st * .34 * f + rr, rr, 0, 7); c.fillStyle = '#FBF8F1'; c.fill(); c.stroke(); }
    if (k.taal != null && k.fase === 'venter') { // tålmodigheden: en streg nederst i boblen, der bliver kortere og skifter farve
      // i den høje boble på en telefon står stregen lodret i venstre side, så den ikke gemmer sig bag de små bobler
      const v = clamp(k.taal / k.taal0, 0, 1), bw = (lod ? h : b) * .56, by = lod ? -b / 2 + st * .2 : h / 2 - st * .17, linje = u => { c.beginPath(); if (lod) { c.moveTo(by, bw / 2); c.lineTo(by, bw / 2 - bw * u); } else { c.moveTo(-bw / 2, by); c.lineTo(-bw / 2 + bw * u, by); } c.stroke(); };
      c.lineCap = 'round'; c.lineWidth = Math.max(4, st * .075); c.strokeStyle = 'rgba(33,53,43,.14)'; linje(1); c.strokeStyle = v > .5 ? '#3F6A2C' : v > .25 ? '#D98E1F' : '#B33A2B'; linje(v);
    }
    k.oe.forEach((o, i) => {
      const q = (i - (n - 1) / 2) * st, x = lod ? 0 : q, y = lod ? q : 0, d = A['v_' + o.v], sk = st * .8 / Math.max(d.r[2], d.r[3] * .95) * d.ppm;
      const pop = o.ny ? 1 + Math.sin(Math.min(1, (.6 - o.ny) / .35) * Math.PI) * .35 : 1; // et nyt ønske popper op
      c.globalAlpha = o.faaet ? .3 : 1; del(c, 'v_' + o.v, x, y + st * .4 * pop - (st * .8 - d.r[3] * sk / d.ppm) / 2, sk * pop); c.globalAlpha = 1;
      if (o.faaet) { c.strokeStyle = '#3F6A2C'; c.lineWidth = st * .09; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - st * .2, y + st * .02); c.lineTo(x - st * .05, y + st * .2); c.lineTo(x + st * .24, y - st * .2); c.stroke(); }
    });
    c.restore();
  }

  // ---------- det, der sker
  const sig = (tekst, hvem, altid) => { if (!altid && S.ur - sidsteBoble < 8) return; sidsteBoble = S.ur; S.boble(tekst, hvem === 'kunde' ? () => kundeTop() : hvem === 'kasse' ? () => [L.vx, L.vboks[1] + 4] : () => [L.gx, L.yBag - .78 * m], 2.6); };
  const diskSted = i => [L.land[0] + i * L.land[1], L.yTop + .03 * m];
  function flyvning(v, fra, til, naar, vent = 0, hoejde = .5) { flyv.push({ v, fra, til, naar, t: -vent, hoejde, tid: .36 }); }
  function tagVare(p) {
    if (!kunde || kunde.fase !== 'venter' || paaDisk.length + flyv.filter(f => f.tilDisk).length >= 4) return;
    if (p.antal <= 0) { p.blink = .5; vip = 1; S.lyd('sten'); if (!sagt.tom || !S.taler()) { sagt.tom = 1; sig(t.tom, 'kasse', !sagt.tom2); sagt.tom2 = 1; } return; }
    p.antal--; stille = 0; hintSlot = null; const j = p.antal, spot = [0, 1, 2, 3].find(i => !paaDisk.some(q => q.spot === i) && !flyv.some(f => f.tilDisk && f.spot === i));
    S.lyd('kast'); S.fig[S.hvem].kast = 1;
    const f = { v: p.v, fra: () => sted(p, j), til: () => diskSted(spot), t: 0, tid: .36, hoejde: p.slags === 'fryser' ? .9 : .45, tilDisk: true, spot, naar: () => landet(p, spot) }; flyv.push(f);
  }
  function landet(p, spot) {
    const o = kunde && kunde.fase === 'venter' && kunde.oe.find(o => o.v === p.v && !o.faaet), ting = { v: p.v, spot, t: 0 }; paaDisk.push(ting);
    if (o) {
      o.faaet = true; S.lyd('find');
      if (kunde.kanFortryde && !kunde.oe.every(o => o.faaet)) { kunde.kanFortryde = false; kunde.fortryd = .55; } // om lidt fortryder kunden et af de andre ønsker
      if (kunde.oe.every(o => o.faaet)) { snit = lerp(snit, kunde.brugt / kunde.oe.length, .5); kunde.fase = 'glad'; kunde.t = 0; kunde.glad = .9; ding = 1; point++; elPoint.textContent = point; elPoint.parentNode.classList.remove('plus'); void elPoint.offsetWidth; elPoint.parentNode.classList.add('plus'); S.lyd('stor'); S.fig[S.hvem].jubel(false, .7); }
    } else {
      // forkert vare: kunden ryster på hovedet, og varen hopper tilbage
      if (kunde) kunde.ryst = .7; S.lyd('bump'); ting.forkert = .32;
    }
  }
  // Kunden skifter mening: et ønske, der ikke er opfyldt eller på vej, bliver til en anden vare
  function fortryd(k) {
    const kan = k.oe.filter(o => !o.faaet && !flyv.some(f => f.tilDisk && f.v === o.v)), nye = VARER.filter(v => !k.oe.some(o => o.v === v)); if (!kan.length || !nye.length) return;
    const o = valg(kan); o.v = valg(nye); o.ny = .6; k.ryst = .6; fortrudt++; stille = 0; if (k.taal != null) k.taal = Math.min(k.taal0, k.taal + 3); S.tone(520, 0, .12, .06, 'triangle', 400); S.tone(400, .16, .2, .06, 'triangle', 300);
    if (!sagt.fortryd) { sagt.fortryd = 1; sig(t.fortryd, 'mig', true); }
  }
  // Kunden nåede ikke at vente: går uden varer, og det, der ligger på disken, ryger tilbage på hylden
  function gik(k) {
    k.fase = 'ud'; k.t = 0; k.ryst = .8; k.taal = null; S.lyd('bump'); for (const q of paaDisk.filter(q => !q.forkert)) tilbage(q);
    if (!sagt.gik) { sagt.gik = 1; sig(t.gik, 'mig', true); }
  }
  function tilbage(ting) {
    const p = plads(ting.v), j = Math.min(FULD - 1, p.antal); paaDisk = paaDisk.filter(q => q !== ting);
    flyv.push({ v: ting.v, fra: () => diskSted(ting.spot), til: () => sted(p, j), t: 0, tid: .36, hoejde: p.slags === 'fryser' ? .9 : .45, naar: () => { p.antal = Math.min(FULD, p.antal + 1); } });
  }
  function fyldOp() {
    const tomme = pladser.filter(p => p.antal + p.fylder < FULD); vip = 1; stille = 0;
    if (!tomme.length) { S.lyd('sten'); return; }
    S.lyd('kast'); S.fig[S.hvem].kast = 1; let n = 0;
    for (const p of tomme) for (let j = p.antal + p.fylder; j < FULD; j++) { p.fylder++; const jj = j; flyv.push({ v: p.v, fra: () => [L.vx, L.vy - .34 * L.vsk, 0], til: () => sted(p, jj), t: -n * .05, tid: .42, hoejde: .5, naar: () => { p.fylder--; p.antal = Math.min(FULD, p.antal + 1); S.lyd('tik'); } }); n++; }
  }
  const i = (b, x, y, luft = 0) => x >= b[0] - luft && x <= b[0] + b[2] + luft && y >= b[1] - luft && y <= b[1] + b[3] + luft;
  const maalene = () => [...pladser.map(p => ({ boks: p.boks, tryk: () => tagVare(p) })), { boks: L.vboks, tryk: fyldOp }];
  function findMaal(x, y) {
    if (i(L.vboks, x, y, 6)) return pladser.length;
    // fryseren og montren står forrest, så de prøves før hylderne
    for (const n of [7, 6, 0, 1, 2, 3, 4, 5]) if (i(pladser[n].boks, x, y, n > 5 ? 4 : 0)) return n;
    return -1;
  }
  function tryk(x, y) { if (S.tilstand !== 'spil') return; const n = findMaal(x, y); if (n >= 0) maalene()[n].tryk(); }
  S.ler.addEventListener('pointerdown', e => { if (S.pause) return; tast = false; if (S.tilstand === 'spil') { if (e.pointerType !== 'mouse') e.preventDefault(); tryk(...S.punkt(e)); } });
  S.ler.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') S.ler.style.cursor = S.tilstand === 'spil' && findMaal(...S.punkt(e)) >= 0 ? 'pointer' : ''; });
  // tastatur: pilene flytter en ramme mellem varerne og kassen, Enter eller mellemrum vælger
  addEventListener('keydown', e => {
    if (S.tilstand !== 'spil' || S.pause || e.metaKey || e.ctrlKey || e.altKey) return; const ret = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], ml = maalene();
    if (ret) {
      e.preventDefault(); tast = true; if (mark < 0) { mark = 0; return; }
      const mid = b => [b[0] + b[2] / 2, b[1] + b[3] / 2], [x0, y0] = mid(ml[mark].boks); let bedst = -1, bd = 1e9;
      ml.forEach((q, n) => { if (n === mark) return; const [x, y] = mid(q.boks), dx = x - x0, dy = y - y0, frem = dx * ret[0] + dy * ret[1], side = Math.abs(dx * ret[1]) + Math.abs(dy * ret[0]); if (frem < 8) return; const d = frem + side * 2.2; if (d < bd) { bd = d; bedst = n; } });
      if (bedst >= 0) mark = bedst;
    } else if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === S.ler) { e.preventDefault(); tast = true; if (mark < 0) mark = 0; else ml[mark].tryk(); }
  });

  if (/[?&]proeve\b/.test(location.search)) window.kbProeve = { oensker: () => kunde && kunde.fase === 'venter' ? kunde.oe.filter(o => !o.faaet).map(o => o.v) : [], sted: v => { const b = plads(v).boks; return [b[0] + b[2] / 2, b[1] + b[3] / 2]; }, antal: v => plads(v).antal, kasse: () => [L.vboks[0] + L.vboks[2] / 2, L.vboks[1] + L.vboks[3] / 2], tid: v => v == null ? tid : (tid = v), point: () => point, fortrudt: () => fortrudt, nr: () => nr, taal: () => kunde && kunde.taal, snit: () => snit }; // til prøvespilleren
  function nulstil() { flyv = []; paaDisk = []; kunde = null; nr = 0; doer = 0; ding = 0; vip = 0; stille = 0; hintSlot = null; mark = -1; sidsteType = ''; for (const p of pladser) { p.antal = FULD; p.fylder = 0; p.blink = 0; } }
  function forfra() { nulstil(); }
  function start() {
    nulstil(); tid = TID; point = 0; sidsteTal = 0; sagt = {}; travl = false; fortrudt = 0; snit = 3.5; sidsteBoble = -9; efter = 0; elPoint.textContent = 0; pauseTid = .5;
    // et par fag er næsten tomme fra start, så man kommer til at fylde op
    const lave = VARER.slice().sort(() => Math.random() - .5); plads(lave[0]).antal = 0; plads(lave[1]).antal = 1; plads(lave[2]).antal = 1; plads(lave[3]).antal = 2;
  }

  function trin(dt) {
    const spil = S.tilstand === 'spil';
    for (const f of flyv) { f.t += dt; if (f.t >= f.tid) { f.faerdig = true; f.naar && f.naar(); } } flyv = flyv.filter(f => !f.faerdig);
    for (const q of paaDisk) { q.t += dt; if (q.forkert && (q.forkert -= dt) <= 0) tilbage(q); }
    for (const p of pladser) p.blink = Math.max(0, p.blink - dt);
    ding = Math.max(0, ding - dt / .7); vip = Math.max(0, vip - dt / .5);
    const k = kunde;
    doer = lerp(doer, travl && spil || k && (k.fase === 'ind' && k.t < .9 || k.fase === 'ud' && k.t > .15 || k.type === 'hest') ? 1 : 0, Math.min(1, dt * 7));
    if (k) {
      k.t += dt * (travl && k.fase !== 'venter' ? 1.6 : 1); k.ryst = Math.max(0, k.ryst - dt); k.glad = Math.max(0, k.glad - dt); for (const o of k.oe) if (o.ny) o.ny = Math.max(0, o.ny - dt);
      if (k.fase === 'venter' && spil) {
        k.brugt += dt; if (k.fortryd > 0 && (k.fortryd -= dt) <= 0) fortryd(k);
        if (travl) { if (k.taal == null) k.taal = k.taal0 = 6 + k.oe.filter(o => !o.faaet).length * Math.max(3.5, snit * 2.2); k.taal -= dt; if (k.taal < 3 && k.ryst <= 0 && !rolig) k.ryst = .25; if (k.taal <= 0) gik(k); }
      }
      if (k.fase === 'ind' && k.t > 1.1) { k.fase = 'venter'; k.t = 0; if (k.type !== 'gnom') S.lyd('tik'); }
      else if (k.fase === 'glad' && k.t > .75) {
        // kunden tager sine varer og går
        k.fase = 'ud'; k.t = 0; for (const q of paaDisk.filter(q => !q.forkert)) { const sp = q.spot; flyv.push({ v: q.v, fra: () => diskSted(sp), til: () => { const [x, y] = kundeSted(); return [x, y - .3 * m, 0]; }, t: 0, tid: .3, hoejde: .2, svind: true }); } paaDisk = paaDisk.filter(q => q.forkert);
      } else if (k.fase === 'ud' && k.t > .95) { kunde = null; pauseTid = travl ? .08 : .25; }
      else if (k.fase === 'venter' && spil) {
        stille += dt;
        // hjælp, hvis der ikke sker noget: det rigtige fag blinker, eller kassen vipper, hvis faget er tomt
        if (stille > 5) { stille = 2.6; const o = k.oe.find(o => !o.faaet && !flyv.some(f => f.v === o.v)); if (o) { const p = plads(o.v); if (p.antal > 0) p.blink = 1.2; else vip = 1; } }
      }
    } else if (spil && (pauseTid -= dt) <= 0) nyKunde();
    if (spil) {
      if (!travl && tid <= MYLDER) { travl = true; sig(t.faerge, 'mig', true); S.fig[S.hvem].gys(.6); S.tone(156, 0, .7, .07, 'sawtooth', 152); S.tone(156, .85, 1.1, .07, 'sawtooth', 150); } // færgens horn
      tid -= dt; const s = Math.max(0, Math.ceil(tid));
      if (s !== sidsteTal) { elTid.textContent = s; elTid.parentNode.classList.toggle('knap', s <= 10 && s > 0); if (s <= 5 && s > 0) S.lyd('tik'); sidsteTal = s; }
      if (tid <= 0) { tid = 0; S.tilstand = 'slutter'; efter = 1.3; S.lyd('slut'); if (kunde && kunde.fase !== 'ud' && kunde.fase !== 'glad') { kunde.fase = 'ud'; kunde.t = 0; } }
    } else if (S.tilstand === 'slutter' && (efter -= dt) < 0) faerdig();
    S.fig[S.hvem].kig = [kunde ? .7 : 0, 0];
  }
  function faerdig() {
    S.fig[S.hvem].jubel(true, 1.6); S.fig[makker()].jubel(true, 1.6); kunde = null; flyv = []; paaDisk = [];
    const nrF = faktaNr++ % t.fakta.length;
    S.slut(t.slut(point), t.tekst(point), t.fakta[nrF], { aebler: point >= TRE ? 3 : point >= TO ? 2 : 1, kilde: KILDE });
  }

  function tegnVare(c, v, x, y, sk, rot = 0, a = 1) { if (a < 1) c.globalAlpha = a; del(c, 'v_' + v, x, y, sk, 'fod', rot); if (a < 1) c.globalAlpha = 1; }
  function tegnFag(c, p) {
    if (p.blink > 0) { const [x, y, b, h] = p.boks; lys(c, x + b / 2, y + h * .55, b * .62, h * .62, Math.abs(Math.sin(p.blink * 8)) * .85); }
    const fl = p.slags !== 'fryser';
    for (const j of p.slags === 'hylde' ? [0, 2, 1] : [0, 1, 2]) { if (j >= p.antal) continue; const [x, y, rot] = sted(p, j); if (fl) skygge(c, x, y, .1 * p.sk, .16); tegnVare(c, p.v, x, y, p.sk, rot); }
  }
  function tegn(c) {
    const spil = S.tilstand === 'spil' || S.tilstand === 'slutter', gs = .86 * m / 885;
    for (const p of pladser) if (p.slags === 'hylde') tegnFag(c, p);
    // dørbladene: åbner sig, når en kunde kommer eller går
    const dsx = 1 - doer * .8, [hx] = pkt('doer', L.dx, L.dy, m, 'vh', 'hh');
    del(c, 'doerblad', L.dx, L.dy, m, 'vh', 0, dsx); del(c, 'doerblad', hx, L.dy, m, 'vh', 0, -dsx);
    if (kunde && !DYR[kunde.type].paaDisk) tegnKunde(c);
    if (!spil) { const a = S.tilstand === 'start' ? 'l' : makker(); S.fig[a].tegn(c, L.kx, L.yBag + .13 * m, gs); }
    const hvem = S.tilstand === 'start' ? 'a' : S.hvem; S.fig[hvem].tegn(c, L.gx, L.yBag + .13 * m, gs);
    { const y0 = Math.floor(Math.min(L.yBag - .5 * m, pladser[6].boks[1] - 4)), d = S.dpr; c.drawImage(forgrund, 0, y0 * d, W * d, (H - y0) * d, 0, y0, W, H - y0); }
    if (ding > 0) { // kassen siger ding: en lille stjerne over kasseapparatet
      const x = L.rx, y = L.yTop - .5 * m - (1 - ding) * .2 * m, s = .12 * m * Math.sin(Math.min(1, (1 - ding) * 3) * Math.PI / 2); c.save(); c.translate(x, y); c.rotate((1 - ding) * 1.2); c.globalAlpha = Math.min(1, ding * 2.5); c.fillStyle = '#F2C230'; c.strokeStyle = '#21352B'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.beginPath(); for (let q = 0; q < 10; q++) { const a = q * .6283, rr = q % 2 ? s * .45 : s; c.lineTo(Math.sin(a) * rr, -Math.cos(a) * rr); } c.closePath(); c.fill(); c.stroke(); c.restore();
    }
    tegnFag(c, pladser[6]); tegnFag(c, pladser[7]);
    // glasset over isen
    { const [x, y, b, h] = pladser[7].boks; c.save(); c.globalAlpha = .28; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = .035 * m; c.beginPath(); c.moveTo(x + b * .2, y + h * .3); c.lineTo(x + b * .32, y + h * .09); c.moveTo(x + b * .3, y + h * .3); c.lineTo(x + b * .38, y + h * .16); c.stroke(); c.restore(); }
    if (kunde && DYR[kunde.type].paaDisk) tegnKunde(c);
    for (const q of paaDisk) { const [x, y] = diskSted(q.spot), hop = rolig ? 0 : Math.max(0, Math.sin(Math.min(1, q.t / .18) * Math.PI)) * .03 * m; skygge(c, x, y, .1 * m); tegnVare(c, q.v, x, y - hop, m); }
    // kassen med nye varer: vipper, når man skal bruge den
    const mangler = spil && kunde && kunde.fase === 'venter' && kunde.oe.some(o => !o.faaet && plads(o.v).antal + plads(o.v).fylder === 0), vr = (vip > 0 ? Math.sin(vip * 19) * .09 * vip : 0) + (mangler && !rolig ? Math.sin(S.ur * 9) * .035 : 0);
    if (mangler) { const [x, y, b, h] = L.vboks; lys(c, x + b / 2, y + h * .55, b * .85, h * .8, .6 + Math.sin(S.ur * 6) * .25); }
    del(c, 'varekasse', L.vx, L.vy, L.vsk, 'fod', vr);
    for (const f of flyv) {
      if (f.t < 0) continue; const k = clamp(f.t / f.tid, 0, 1), a = f.fra(), b = f.til(), e = glid(k), x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e) - Math.sin(k * Math.PI) * f.hoejde * m;
      tegnVare(c, f.v, x, y, m * (f.svind ? 1 - k * .5 : 1), lerp(a[2] || 0, b[2] || 0, e) + (rolig ? 0 : Math.sin(k * Math.PI) * .25), f.svind ? 1 - k * k : 1);
    }
    if (spil) tegnOenske(c);
    if (tast && spil && mark >= 0) { const [x, y, b, h] = maalene()[mark].boks; c.strokeStyle = '#21352B'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.roundRect(x + 2, y + 2, b - 4, h - 4, 10); c.stroke(); c.setLineDash([]); }
  }
  // til afprøvning
  window.__kb = { get s() { return { kunde, pladser, point, tid, L, m, flyv, paaDisk, mark, tilstand: S.tilstand }; }, S, tryk, fyldOp, tagVare, saetTid: v => { tid = v; }, ny: (type, v) => { kunde = { type, fase: 'ind', t: 0, oe: v.map(v => ({ v, faaet: false })), ryst: 0, glad: 0, bob: 0 }; } };
  S.koer(['koebmand/butik', 'koebmand/disk', 'koebmand/varer', 'koebmand/dyr']);
})();
