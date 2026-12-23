// "Høsten" på hoest.html (da/en/de): en mission i Askør og Lilleørs univers. Se spil/missioner/LAESMIG.md og HANDOVER.md.
// Marken på Lindholm-siden set skråt oppefra. Mejetærskeren kører hen mod fingeren og skærer kornet i striber.
// Når tanken er fuld, læsser man af i vognen. Harer og fasaner løber selv væk. Intet bliver gemt på enheden.
(() => {
  const { lav, B, clamp, lerp, glid, r, valg, rolig, sprog } = SpilFaelles;
  const T = {
    da: {
      slut: ['Høsten er i gang', 'Godt høstet!', 'Flot høstet!', 'Hele marken er høstet!'], del: p => `Du fik ${p} % af kornet i hus, før regnen kom.`, hel: s => `Du fik hele marken i hus, ${s} sekunder før regnen.`, mere: ['Ved 60 % får du to æbler.', 'Ved 90 % får du tre æbler.'],
      klar: ['Peg med musen, hvor du vil hen.', 'Hold fingeren, hvor du vil hen.'], fuld: 'Tanken er fuld!', toemt: ['Så er der plads igen.', 'Godt læsset af!'], hare: 'En hare! Vi venter lidt.', fasan: 'En fasan! Den løber selv.',
      halv: 'Halvdelen er høstet.', regn: 'Regnen trækker op! Fuld fart!', torden: 'Det tordner! Dyrene løber hjem.', nyvogn: 'Vognen er fuld. Den kører hjem med kornet.', nyher: 'Her er en tom vogn.', faerge: 'Mejetærskeren kom med færgen.', oer: 'Rundt og rundt. Jeg bliver helt ør!', snart: 'Der er ikke meget korn tilbage.',
      fakta: ['Her i Lolland Kommune regner det mindre end de fleste steder i landet, og solen skinner mere.', 'Askøs højeste punkt ligger kun 4 til 5 meter over havet.', 'Indtil 1868 gik havet næsten helt op til Askø Kirke. Engen, der ligger der i dag, var en vig.']
    },
    en: {
      slut: ['The harvest has begun', 'Good harvest!', 'Great harvest!', 'The whole field is harvested!'], del: p => `You got ${p}% of the wheat in before the rain came.`, hel: s => `You got the whole field in, ${s} seconds before the rain.`, mere: ['At 60% you get two apples.', 'At 90% you get three apples.'],
      klar: ['Point the mouse where you want to go.', 'Hold your finger where you want to go.'], fuld: 'The tank is full!', toemt: ['Room for more now.', 'Nicely unloaded!'], hare: 'A hare! We wait a moment.', fasan: 'A pheasant! Off it runs.',
      halv: 'Half the field is done.', regn: 'Rain is coming! Full speed!', torden: 'Thunder! The animals run home.', nyvogn: 'The trailer is full. Off it goes with the wheat.', nyher: 'Here is an empty trailer.', faerge: 'The combine came over on the ferry.', oer: 'Round and round. My head is spinning!', snart: 'Not much wheat left now.',
      fakta: ['Lolland is one of the municipalities in Denmark with the least rain, and it gets more sun than the country as a whole.', 'The highest point on Askø is only 4 to 5 metres above the sea.', 'Until 1868 the sea reached almost all the way up to Askø Church. The meadow there today used to be a cove.']
    },
    de: {
      slut: ['Die Ernte hat begonnen', 'Gut geerntet!', 'Toll geerntet!', 'Das ganze Feld ist geerntet!'], del: p => `Du hast ${p} % vom Korn eingebracht, bevor der Regen kam.`, hel: s => `Du hast das ganze Feld eingebracht, ${s} Sekunden vor dem Regen.`, mere: ['Bei 60 % gibt es zwei Äpfel.', 'Bei 90 % gibt es drei Äpfel.'],
      klar: ['Zeig mit der Maus, wohin du willst.', 'Halt den Finger dorthin, wo du hinwillst.'], fuld: 'Der Tank ist voll!', toemt: ['Jetzt ist wieder Platz.', 'Gut abgeladen!'], hare: 'Ein Hase! Wir warten kurz.', fasan: 'Ein Fasan! Er läuft von selbst weg.',
      halv: 'Die Hälfte ist geerntet.', regn: 'Der Regen kommt! Volle Fahrt!', torden: 'Es donnert! Die Tiere laufen nach Hause.', nyvogn: 'Der Wagen ist voll. Er fährt das Korn nach Hause.', nyher: 'Hier ist ein leerer Wagen.', faerge: 'Der Mähdrescher kam mit der Fähre.', oer: 'Rundherum. Mir ist ganz schwindelig!', snart: 'Jetzt ist nicht mehr viel Korn übrig.',
      fakta: ['In der Kommune Lolland regnet es weniger als fast überall in Dänemark, und die Sonne scheint mehr.', 'Der höchste Punkt von Askø liegt nur 4 bis 5 Meter über dem Meer.', 'Bis 1868 reichte das Meer fast bis an die Kirche von Askø. Die Wiese, die heute dort liegt, war eine Bucht.']
    }
  }, t = T[sprog] || T.da;
  // Kilderne står i samme rækkefølge som fakta. Alle tre er fakta, Lucas har godkendt til siden (maskot.js).
  const KILDER = [['Trap Danmark', 'https://trap.lex.dk/Klima_i_Lolland_Kommune'], ['Lex, Askø', 'https://lex.dk/Ask%C3%B8'], ['Det tabte land', 'https://www.dettabteland.dk/lollandfalstermoen/kirkevig.pdf']];
  const MELODI = { bpm: 108, mel: 'g4 . h4 d5 . h4 g4 . a4 . c5 e5 . c5 a4 . h4 . d5 g5 . d5 h4 . a4 h4 a4 f#4 d4 . - . g4 . h4 d5 . h4 g4 . c5 . e5 g5 . e5 c5 . d5 . h4 g4 a4 . f#4 . g4 . . . . . - .', bas: 'g2 . . d3 g2 . d3 . a2 . . e3 a2 . e3 . g2 . . d3 g2 . d3 . d3 . . a2 d3 . . . g2 . . d3 g2 . d3 . c3 . . g2 c3 . g2 . g2 . . d3 d3 . a2 . g2 . d3 . g2 . . .' };

  // ---------- Tal, der bestemmer, hvor svært det er
  const TID = 85, REGN = 30, TAU = Math.PI * 2, GRAD = Math.PI / 180, K = Math.sin(50 * GRAD), CZ = Math.cos(50 * GRAD); // kameraet ser 50 grader ned, som da billederne blev tegnet
  const N = 56;        // marken er så mange skærebordsbredder i anden. Bestemmer mejetærskerens størrelse på skærmen
  const FART = 1.5;    // skærebordsbredder i sekundet
  const DREJ = 2.5;    // radianer i sekundet
  const TANK = .34;    // tanken rummer så stor en del af marken
  const TO = 60, TRE = 90; // procent høstet til to og tre æbler (spilbiblen)
  const DYR = 4, DS = 1.7, TEX = 1.45, VS = 1.2, SNEGL = 6.8; // SNEGL: så langt ude til siden ender tømmesneglen (meter) // dyr i kornet, hvor meget større end virkeligheden dyrene og kornet tegnes

  let W, H, BH = 100, SH = 100, hz = 50, FY = 100, FW = 300, FH = 300, gw = 300, gh = 400, w = 48, u = 8, hh = 5, ux = 0, uy = 0;
  let kornT = null, kornS = null, halmC = null, dq = 1, kol = 0, rk = 0, celler = null, antal = 0, skaaret = 0;
  let m = null, dyr = [], stoev = [], draaber = [], peg = null, finger = false, taster = new Set();
  let tid = TID, tank = 0, laesset = 0, fuld = false, fuldTid = 0, sidstPct = -1, sidstTal = 0, efter = 0, faktaNr = Math.floor(Math.random() * 3), sagt = {}, sidstSagt = -99, snur = 0, faerge = null, vognHop = 0, sporL = 0, klip = 0, uvejr = 0, lyn = 0, vogn = { x: 0, fase: 'her', t: 0 }, vognBund = 0, banke = null;
  const S = lav({ start, trin, tegn, maal, forfra, melodi: MELODI }), elPoint = S.$('.spil-point b'), elTid = S.$('.spil-tid b');
  const pct = () => Math.min(100, Math.floor(skaaret / Math.max(1, antal) / .985 * 100));
  const visPct = () => { const p = pct(); if (p === sidstPct) return; sidstPct = p; elPoint.textContent = sprog === 'en' ? p + '%' : p + '\u00a0%'; };
  const foerer = () => S.tilstand === 'start' ? (Mission.til ? Mission.hvem : null) : S.hvem, makker = () => foerer() === 'a' ? 'l' : 'a';
  const vinkel = a => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
  const tilf = n => { let s = n >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; };
  // fra et punkt på jorden (målt fra markens øverste venstre hjørne) til skærmen
  const sx = x => x, sy = y => FY + y * K;

  // ---------- Banen: mål, baggrund og kornet
  function maal(gW, gH) {
    const gl = [gw, gh]; W = S.W; H = S.H; BH = clamp(H * .17, 92, 190); hz = BH * .5; SH = clamp(H * .17, 88, 160);
    for (let i = 0; i < 2; i++) { FH = H - BH - SH; gw = FW = W; gh = FH / K; w = Math.sqrt(gw * gh / N); SH = Math.max(SH, 1.4 * w); }
    FY = BH; u = w / 6.2; hh = .68 * u; ux = clamp(W * .4, 1.78 * w, W - w); uy = gh + .06 * w;
    baggrund();
    if (gW && S.tilstand === 'start') return forfra();
    if (m && gW) { const kx = gw / gl[0], ky = gh / gl[1]; m.x *= kx; m.y *= ky; for (const d of dyr) { d.x *= kx; d.y *= ky; } stoev = []; draaber = []; peg = null; }
    if (celler) bygKorn();
  }
  const moenster = (c, b, k) => { const p = c.createPattern(b, 'repeat'); p.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0])); return p; };
  function pletter(c, x0, y0, bw, bh, lys, moerk, fr) {
    const q = tilf(fr);
    for (let i = 0; i < 16; i++) { const x = x0 + q() * bw, y = y0 + q() * bh, rr = (.12 + q() * .22) * Math.max(bw, bh * 1.4), g = c.createRadialGradient(x, y, 0, x, y, rr), f = i % 2 ? lys : moerk; g.addColorStop(0, f); g.addColorStop(1, f.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1, .55); c.translate(-x, -y); c.fillRect(x - rr, y - rr, rr * 2, rr * 2); c.restore(); }
  }
  function baggrund() {
    const k = S.bag, c = k.getContext('2d'), q = tilf(11); k.width = W * S.dpr; k.height = H * S.dpr; c.scale(S.dpr, S.dpr); c.imageSmoothingQuality = 'high';
    // himlen med lette skyer
    let g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#4a97dc'); g.addColorStop(1, '#cfe8f5'); c.fillStyle = g; c.fillRect(0, 0, W, hz + 1);
    for (let i = 0; i < 7; i++) { const x = q() * W, y = hz * (.2 + q() * .6), b = (60 + q() * 110) * (BH / 120); for (let j = 0; j < 5; j++) { const xx = x + (q() - .5) * b, rr = b * (.22 + q() * .2), gg = c.createRadialGradient(xx, y, 0, xx, y, rr); gg.addColorStop(0, 'rgba(255,255,255,.5)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.save(); c.translate(xx, y); c.scale(1, .34); c.translate(-xx, -y); c.fillRect(xx - rr, y - rr, rr * 2, rr * 2); c.restore(); } }
    // Lolland i disen
    c.fillStyle = '#9dbfd0'; c.beginPath(); c.moveTo(0, hz + 1); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, hz - BH * .028 - (Math.sin(x * .013) + Math.sin(x * .037 + 2) * .6 + Math.sin(x * .09) * .3) * BH * .012); c.lineTo(W, hz + 1); c.fill();
    // vandet
    g = c.createLinearGradient(0, hz, 0, BH); g.addColorStop(0, '#8fc2d6'); g.addColorStop(.35, '#3f8fb4'); g.addColorStop(1, '#2a7aa2'); c.fillStyle = g; c.fillRect(0, hz, W, BH - hz + 2);
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineCap = 'round'; for (let i = 0; i < W / 14; i++) { const d = q(), y = hz + 3 + d * d * (BH - hz - 8), x = q() * W, l = 5 + d * 22; c.lineWidth = .8 + d; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); }
    // Lindholm med spejling
    const o = B.oe, ob = clamp(W * .36, 180, 560), oh = ob * o.height / o.width, ox = W * .6 - ob / 2, oy = hz + (BH - hz) * .16;
    c.save(); c.globalAlpha = .22; c.translate(0, oy); c.scale(1, -.55); c.drawImage(o, ox, -oh, ob, oh); c.restore(); c.drawImage(o, ox, oy - oh, ob, oh);
    // marken: stub overalt, kornet ligger ovenpå
    c.fillStyle = moenster(c, B.stub, 8 * u * TEX / B.stub.width); c.fillRect(0, FY - 2, W, FH + 4); pletter(c, 0, FY, W, FH, 'rgba(255,240,190,.16)', 'rgba(120,88,30,.13)', 5);
    // bredden med siv
    g = c.createLinearGradient(0, BH - 10, 0, BH + 4); g.addColorStop(0, '#6f9a4e'); g.addColorStop(1, '#8aa850'); c.fillStyle = g; c.fillRect(0, BH - 7, W, 9);
    const sh = clamp(BH * .26, 22, 40), sb = sh * B.siv.width / B.siv.height; for (let x = -sb * .3; x < W; x += sb) c.drawImage(B.siv, x, BH + 3 - sh, sb, sh);
    // plænen forrest, slået i baner
    const py = FY + FH; c.fillStyle = moenster(c, B.graes, clamp(w / 60, .7, 1.6) * 256 / B.graes.width); c.fillRect(0, py, W, H - py);
    const bane = Math.max(26, w * .62); c.fillStyle = 'rgba(255,255,220,.07)'; for (let x = -H; x < W + H; x += bane * 2) { c.beginPath(); c.moveTo(x, py); c.lineTo(x + bane, py); c.lineTo(x + bane - (H - py) * .5, H); c.lineTo(x - (H - py) * .5, H); c.fill(); }
    g = c.createLinearGradient(0, py, 0, py + 12); g.addColorStop(0, 'rgba(40,60,20,.38)'); g.addColorStop(1, 'rgba(40,60,20,0)'); c.fillStyle = g; c.fillRect(0, py, W, 12);
    ren.width = k.width; ren.height = k.height; ren.getContext('2d').drawImage(k, 0, 0); helMark = true;
  }
  // Marken (halm, kornets side og kornets top) lægges ned i baggrundens lærred. Kun pletten, hvor der lige er skåret eller drysset halm, lægges om.
  // ren er baggrunden uden korn. felter er i skærmens mål.
  const ren = document.createElement('canvas'); let felter = [], helMark = true;
  function laegMark() {
    if (!helMark && !felter.length) return; const d = S.dpr, k = S.bag, c = k.getContext('2d');
    for (const [x0, y0, x1, y1] of helMark ? [[0, 0, W, H]] : felter) {
      const a = Math.max(0, Math.floor(x0 * d) - 1), b = Math.max(0, Math.floor(y0 * d) - 1), bw = Math.min(k.width, Math.ceil(x1 * d) + 1) - a, bh = Math.min(k.height, Math.ceil(y1 * d) + 1) - b; if (bw <= 0 || bh <= 0) continue;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(a, b, bw, bh); c.clip(); c.drawImage(ren, 0, 0); c.setTransform(d, 0, 0, d, 0, 0); c.imageSmoothingQuality = 'medium';
      c.drawImage(halmC, 0, FY, FW, FH); c.drawImage(kornS, 0, FY, FW, FH); c.drawImage(kornT, 0, FY - hh, FW, FH); c.restore();
    }
    felter = []; helMark = false;
  }
  const plet = (x, y, rr) => felter.push([x - rr, FY + (y - rr) * K - hh, x + rr, FY + (y + rr) * K + hh]); // et felt om et punkt på marken
  function nytGitter() {
    kol = Math.max(12, Math.round(Math.sqrt(2700 * gw / gh))); rk = Math.max(12, Math.round(2700 / kol)); celler = new Uint8Array(kol * rk); skaaret = 0; antal = 0;
    // omkring vognen er der høstet i forvejen, så man kan se, hvor man læsser af. Det tæller ikke med
    for (let j = 0; j < rk; j++) for (let i = 0; i < kol; i++) { const x = (i + .5) / kol * gw, y = (j + .5) / rk * gh; if (y > gh - 1.05 * w && x > ux - 1.5 * w && x < ux + 2.5 * w) celler[j * kol + i] = 2; else antal++; }
  }
  let markMaal = ''; // sat, når marken er bygget og ikke rørt endnu
  function bygKorn() {
    const maalNu = [W, H, S.dpr, skaaret, kol, rk].join(); if (markMaal === maalNu) return; markMaal = skaaret ? '' : maalNu; helMark = true;
    dq = Math.min(S.dpr, Math.sqrt(2.6e6 / (FW * FH))); const bw = Math.ceil(FW * dq), bh = Math.ceil(FH * dq), ps = 8 * u * TEX / B.korn.width;
    const ny = () => { const k = document.createElement('canvas'); k.width = bw; k.height = bh; return k; };
    kornT = ny(); kornS = ny(); halmC = ny();
    let c = kornT.getContext('2d'); c.setTransform(dq, 0, 0, dq, 0, 0); c.fillStyle = moenster(c, B.korn, ps); c.fillRect(0, 0, FW, FH); pletter(c, 0, 0, FW, FH, 'rgba(255,236,150,.17)', 'rgba(150,100,10,.15)', 3);
    c = kornS.getContext('2d'); c.setTransform(dq, 0, 0, dq, 0, 0); c.fillStyle = moenster(c, B.korn, ps); c.fillRect(0, 0, FW, FH); c.fillStyle = 'rgba(104,72,14,.66)'; c.fillRect(0, 0, FW, FH);
    for (const k of [kornT, kornS]) { c = k.getContext('2d'); c.setTransform(dq, 0, 0, dq * K, 0, 0); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; const cw = gw / kol, ch = gh / rk; for (let j = 0; j < rk; j++) for (let i = 0; i < kol; i++) if (celler[j * kol + i]) c.fillRect(i * cw - .6, j * ch - .6, cw + 1.2, ch + 1.2); }
  }
  // Skærebordet er et aflangt felt foran mejetærskeren. Kornet under det forsvinder, og cellerne tælles
  function skaer(cx, cy, a) {
    const hl = 1.35 * u, hb = 3.3 * u; markMaal = '';
    for (const k of [kornT, kornS]) { const c = k.getContext('2d'); c.setTransform(dq, 0, 0, dq * K, 0, 0); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.translate(cx, cy); c.rotate(a); c.fillRect(-hl, -hb, hl * 2, hb * 2); }
    plet(cx, cy, Math.hypot(hl, hb));
    const co = Math.cos(a), si = Math.sin(a), rr = Math.hypot(hl, hb), cw = gw / kol, ch = gh / rk, i0 = Math.max(0, Math.floor((cx - rr) / cw)), i1 = Math.min(kol - 1, Math.floor((cx + rr) / cw)), j0 = Math.max(0, Math.floor((cy - rr) / ch)), j1 = Math.min(rk - 1, Math.floor((cy + rr) / ch)); let ny = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (celler[j * kol + i]) continue; const dx = (i + .5) * cw - cx, dy = (j + .5) * ch - cy; if (Math.abs(dx * co + dy * si) <= hl + cw * .5 && Math.abs(-dx * si + dy * co) <= hb + cw * .3) { celler[j * kol + i] = 1; ny++; } }
    return ny;
  }
  const staar = (x, y) => { const i = Math.floor(x / gw * kol), j = Math.floor(y / gh * rk); return i >= 0 && j >= 0 && i < kol && j < rk && !celler[j * kol + i]; };

  function nulstil() {
    nytGitter(); bygKorn(); stoev = []; draaber = []; peg = null; finger = false; taster.clear(); tid = TID; tank = laesset = 0; fuld = false; fuldTid = 0; sidstPct = -1; sagt = {}; sidstSagt = -99; snur = 0; faerge = null; vognHop = 0; efter = 0; sidstTal = 0; klip = 0; uvejr = 0; lyn = 0; vogn = { x: 0, fase: 'her', t: 0 }; vognBund = 0; for (const g of [S.fig.a, S.fig.l]) g.haeld = 0;
    m = { x: ux + 1.55 * w, y: gh - .5 * w, a: -Math.PI / 2, v: 0, stop: 0, laes: null, auto: 0 };
    // dyrene sidder spredt i kornet, ikke lige ved vognen
    dyr = []; let fors = 0;
    while (dyr.length < DYR && fors++ < 400) { const x = r(.8 * w, gw - .8 * w), y = r(.8 * w, gh - 1.2 * w); if (Math.hypot(x - m.x, y - m.y) < 3.2 * w || dyr.some(d => Math.hypot(d.x - x, d.y - y) < 2.6 * w) || !staar(x, y)) continue; dyr.push({ slags: dyr.length % 2 ? 'fasan' : 'hare', x, y, tilstand: 'skjult', t: r(0, 9), vx: 0, vy: 0, h: 1 }); }
  }
  function forfra() { nulstil(); elTid.textContent = TID; visPct(); }
  function start() { nulstil(); elTid.textContent = TID; elTid.parentNode.classList.remove('knap'); visPct(); sig(t.klar[matchMedia('(hover:none)').matches ? 1 : 0], true, 3.4); }
  // makkeren taler højst hvert 8. sekund, medmindre det er vigtigt
  function sig(tekst, vigtig, tid = 2.6) { if (!vigtig && (S.ur - sidstSagt < 8 || S.taler())) return false; sidstSagt = S.ur; S.boble(tekst, () => { const p = plads(makker()); return [p[0] - 40 * p[2], p[1] - 890 * p[2]]; }, tid); return true; }
  // makkeren står på plænen i højre hjørne. På startskærmen uden for universet står de der begge to
  function plads(n) { const s = clamp(SH / 1050, .085, .15), b = 330 * s; return [n === 'a' && !foerer() ? b + 10 : W - b - 8, H + 34 * s, s]; }

  // ---------- Et skridt i tiden
  function styr(dt) {
    let maalA = null, k = 1; const fx = Math.cos(m.a), fy = Math.sin(m.a), rx = m.x + fx * 2.2 * u, ry = m.y + fy * 2.2 * u;
    let tg = peg;
    if (taster.size) { let dx = 0, dy = 0; for (const q of taster) { if (q === 'v') dx--; if (q === 'h') dx++; if (q === 'o') dy--; if (q === 'n') dy++; } if (dx || dy) { tg = { x: m.x + dx * 5 * w, y: m.y + dy * 5 * w, tast: 1 }; peg = null; } }
    if (tg) {
      const dx = tg.x - rx, dy = tg.y - ry, d = Math.hypot(dx, dy); m.auto = 0;
      if (d > .16 * w) maalA = Math.atan2(dy, dx);
      k = tg.tast ? 1 : clamp((d - .12 * w) / (.7 * w), 0, 1);
      if (maalA !== null && d < 1.5 * w && Math.abs(vinkel(maalA - m.a)) > 1.1) k = Math.min(k, .4); // målet ligger tæt på og til siden: sæt farten ned, så svinget bliver snævert
    } else {
      // ingen finger: ligeud, og når marken slutter, vender den skråt tilbage som en bold mod en bande
      const lx = m.x + fx * .62 * w, ly = m.y + fy * .62 * w, udeX = lx < 0 || lx > gw, udeY = ly < 0 || ly > gh;
      if (!m.auto && (udeX || udeY)) { m.autoA = Math.atan2(udeY ? -fy : fy, udeX ? -fx : fx) + r(-.3, .3); m.auto = vinkel(m.autoA - m.a) >= 0 ? 1 : -1; }
      if (m.auto) { const d = vinkel(m.autoA - m.a); if (Math.abs(d) < .05) m.auto = 0; else maalA = m.a + m.auto * Math.min(Math.abs(d), 1); }
    }
    if (m.stop > 0) { m.stop -= dt; k = 0; maalA = null; }
    let sving = 0; if (maalA !== null) { const d = vinkel(maalA - m.a), tr = clamp(d, -DREJ * dt, DREJ * dt); m.a = vinkel(m.a + tr); snur = snur * (1 - dt * .22) + tr; sving = tr / Math.max(dt, .001); if (Math.abs(d) > 1.2) k *= .6; }
    S.fig[foerer()].haeld = clamp(sving * .13, -.32, .32); // føreren læner sig i svinget
    m.v = lerp(m.v, FART * (tid < REGN ? 1.22 : 1) * w * k, Math.min(1, dt * (k ? 4 : 9)));
    m.x = clamp(m.x + Math.cos(m.a) * m.v * dt, -.1 * w, gw + .1 * w); m.y = clamp(m.y + Math.sin(m.a) * m.v * dt, -.1 * w, gh + .22 * w);
    return tg;
  }
  function trin(dt) {
    if (S.tilstand === 'spil') {
      tid -= dt; const s = Math.max(0, Math.ceil(tid)); if (s !== sidstTal) { elTid.textContent = s; elTid.parentNode.classList.toggle('knap', s <= 10 && s > 0); if (s <= 5 && s > 0) S.lyd('tik'); sidstTal = s; }
      uvejr = clamp((REGN - tid) / REGN, 0, 1) ** .8;
      if (tid < REGN && !sagt.regn) { sagt.regn = 1; sig(t.regn, true, 3); S.fig[makker()].gys(.8); torden(.6); }
      if (tid < 12 && !sagt.torden) { sagt.torden = 1; lyn = 1; torden(1); S.fig[foerer()].gys(.7); let loeb = 0; for (const d of dyr) if (d.tilstand === 'skjult') { d.tilstand = 'op'; d.t = 0; d.vx = 1; d.vy = r(-.35, .35); loeb++; } if (loeb) sig(t.torden, true, 2.8); }
      if (vogn.fase !== 'her') { vogn.t += dt; if (vogn.fase === 'ud') { vogn.x = -((vogn.t / 2.4) ** 2) * (ux + 5 * w); if (vogn.t >= 2.4) { vogn.fase = 'ind'; vogn.t = 0; vognBund = laesset; } } else { vogn.x = (1 - glid(Math.min(1, vogn.t / 2.2))) * (W - ux + 5 * w); if (vogn.t >= 2.2) { vogn.fase = 'her'; vogn.x = 0; S.lyd('find'); sig(t.nyher); } } }
      if (m.laes) laes(dt); else {
        const tg = styr(dt), fx = Math.cos(m.a), fy = Math.sin(m.a);
        // høst
        if (!fuld && m.v > 2) {
          const ny = skaer(m.x + fx * 3.5 * u, m.y + fy * 3.5 * u, m.a);
          if (ny) { skaaret += ny; tank += ny / antal; klip = .25; visPct(); if (tank >= TANK) { fuld = true; fuldTid = 0; S.lyd('ram'); sig(t.fuld, true, 3.2); } }
          if (klip > 0) spor(dt);
        }
        klip -= dt; if (fuld) { fuldTid += dt; if (fuldTid > 9) { fuldTid = 0; sig(t.fuld, true, 2.8); } }
        // dyr foran skærebordet: stands, og lad dem løbe
        for (const d of dyr) { if (d.tilstand !== 'skjult') continue; const dx = d.x - m.x, dy = d.y - m.y, fr = dx * fx + dy * fy, si = -dx * fy + dy * fx; if (fr > 1.2 * u && fr < 8.4 * u && Math.abs(si) < 4 * u) { d.tilstand = 'op'; d.t = 0; m.stop = 1.7; S.fig[foerer()].gys(.6); const v = Math.atan2(dy, dx) + (si >= 0 ? .55 : -.55); d.vx = Math.cos(v); d.vy = Math.sin(v); S.lyd('kast'); if (!sagt[d.slags]) { sagt[d.slags] = 1; sig(t[d.slags], true, 2.6); } } }
        // læs af: tanken er fuld, og man styrer selv derhen, eller man peger på vognen
        const du = Math.hypot(m.x - ux, m.y - uy);
        if (vogn.fase === 'her' && tank > .02 && m.stop <= 0 && ((fuld && tg && du < 1.7 * w) || (tank > TANK * .15 && tg && !tg.tast && tg.y > gh + .12 * w && Math.abs(tg.x - ux) < 1.6 * w && du < 1.3 * w))) m.laes = { fase: 'ind', t: 0, x: m.x, y: m.y, a: m.a, da: vinkel(Math.PI - m.a) };
        if (Math.abs(snur) > 2.4 * TAU && !sagt.oer) { sagt.oer = 1; S.fig[foerer()].oer = 2.4; S.lyd('oer'); sig(t.oer, true, 2.6); }
      }
      const p = pct(); if (p >= 50 && !sagt.halv) { sagt.halv = 1; sig(t.halv); } if (p >= 88 && p < 100 && !sagt.snart) { sagt.snart = sig(t.snart) ? 1 : 0; }
      if (!faerge && TID - tid > 9 && S.har(['faerge'])) { faerge = { x: -.12 }; S.lyd('horn'); } if (faerge && faerge.x > .3 && !sagt.faerge) sagt.faerge = sig(t.faerge) ? 1 : 0;
      if (p >= 100 || tid <= 0) { tid = Math.max(0, tid); S.tilstand = 'slutter'; efter = p >= 100 ? 1.4 : 2.3; if (p < 100) { uvejr = 1; lyn = 1; torden(1); } S.lyd(p >= 100 ? 'stor' : 'slut'); S.fig.a.jubel(true, 1.4); S.fig.l.jubel(true, 1.4); }
    } else if (S.tilstand === 'slutter') { m.v = lerp(m.v, 0, Math.min(1, dt * 6)); if ((efter -= dt) < 0) faerdig(); }
    if (faerge) faerge.x += dt / 70; lyn = Math.max(0, lyn - dt * 2.6);
    vognHop = Math.max(0, vognHop - dt * 3);
    for (const d of dyr) dyrTrin(d, dt); dyr = dyr.filter(d => d.tilstand !== 'vaek');
    for (const q of stoev) { q.t += dt / q.liv; q.x += q.vx * dt; q.y += q.vy * dt; } stoev = stoev.filter(q => q.t < 1);
    for (const q of draaber) { q.t += dt / q.liv; } draaber = draaber.filter(q => q.t < 1);
    // øjnene følger mejetærskeren
    const mp = [sx(m.x), sy(m.y)]; for (const n of ['a', 'l']) { if (n === foerer()) { S.fig[n].kig = [Math.cos(m.a) * .8, Math.sin(m.a) * .6]; continue; } const p = plads(n), dx = mp[0] - p[0], dy = mp[1] - (p[1] - 600 * p[2]), l = Math.hypot(dx, dy) || 1; S.fig[n].kig = [dx / l, dy / l]; }
  }
  function dyrTrin(d, dt) {
    d.t += dt;
    if (d.tilstand === 'skjult' && !staar(d.x, d.y)) { const v = Math.atan2(d.y - m.y, d.x - m.x) + r(-.4, .4); d.vx = Math.cos(v); d.vy = Math.sin(v); d.tilstand = 'op'; d.t = 0; } // kornet omkring den er væk: så løber den også
    if (d.tilstand === 'op' && d.t > .5) { d.tilstand = 'loeb'; d.t = 0; }
    else if (d.tilstand === 'loeb') { const f = (d.slags === 'hare' ? 3.4 : 2.9) * w; d.x += d.vx * f * dt; d.y += d.vy * f * dt; if (d.x < -w || d.x > gw + w || d.y < -.3 * w || d.y > gh + .9 * w) d.h -= dt * 3.5; if (d.h <= 0) d.tilstand = 'vaek'; }
  }
  // halm og hjulspor bag mejetærskeren, og avner i luften
  function spor(dt) {
    sporL += m.v * dt; if (sporL < .32 * u) return; sporL = 0;
    const c = halmC.getContext('2d'), fx = Math.cos(m.a), fy = Math.sin(m.a); c.setTransform(dq, 0, 0, dq * K, 0, 0);
    for (const si of [-1.55, 1.55]) { c.fillStyle = 'rgba(96,70,26,.16)'; c.beginPath(); c.arc(m.x + .9 * u * fx + fy * si * u, m.y + .9 * u * fy - fx * si * u, .42 * u, 0, 7); c.fill(); }
    const bx = m.x - 4.3 * u * fx, by = m.y - 4.3 * u * fy; plet(m.x + .9 * u * fx, m.y + .9 * u * fy, 2.2 * u); plet(bx, by, 2.4 * u); for (let i = 0; i < 3; i++) { const a = r(0, 3.2), x = bx + r(-.9, .9) * u, y = by + r(-.9, .9) * u; c.fillStyle = valg(['rgba(246,226,160,.62)', 'rgba(232,206,134,.58)', 'rgba(206,176,104,.5)']); c.beginPath(); c.ellipse(x, y, r(.5, 1.0) * u, r(.14, .24) * u, a, 0, 7); c.fill(); }
    if (!rolig) for (let i = 0; i < 2; i++) stoev.push({ x: sx(bx) + r(-1, 1) * u, y: sy(by) - 1.6 * u, vx: -fx * r(.5, 2) * u + r(-1, 1) * u, vy: -r(1, 3) * u, t: 0, liv: r(.6, 1.1), s: r(.5, 1.1) });
  }
  // Mejetærskeren kører selv det sidste stykke hen til vognen, svinger sneglen ud og tømmer tanken
  function laes(dt) {
    const l = m.laes; l.t += dt; m.v = 0;
    if (l.fase === 'ind') { const k = glid(Math.min(1, l.t / .95)); m.x = lerp(l.x, ux, k); m.y = lerp(l.y, uy, k); m.a = vinkel(l.a + l.da * k); if (l.t >= .95) { m.a = Math.PI; l.fase = 'toem'; l.t = 0; l.fra = tank; l.tid = .7 + tank / TANK * 1.7; } }
    else if (l.fase === 'toem') {
      const k = Math.min(1, l.t / l.tid), nu = l.fra * (1 - k); laesset += tank - nu; tank = nu; vognHop = Math.max(vognHop, .35);
      if (!rolig && Math.random() < dt * 40) draaber.push({ x: r(-.5, .5), t: 0, liv: r(.3, .5) });
      if (k >= 1) { tank = 0; fuld = false; m.laes = null; m.auto = 0; if (!finger) peg = null; if (laesset - vognBund > TANK * 1.85 && tid > 12 && pct() < 97) { vogn.fase = 'ud'; vogn.t = 0; S.fig[makker()].vink = 2.4; S.tone(70, 0, .5, .08, 'triangle', 95); S.tone(95, .4, 1.4, .06, 'triangle', 120); sagt.toemt = 1; sig(t.nyvogn, true, 2.8); } S.lyd('find'); S.fig[foerer()].jubel(false, .7); S.fig[makker()].jubel(false, .7); if (!sagt.toemt) { sagt.toemt = 1; sig(t.toemt[0], true, 2); } else sig(valg(t.toemt)); }
    }
  }
  const torden = v => { S.tone(95, 0, .35, .12 * v, 'triangle', 50); S.tone(62, .12, 1.2, .14 * v, 'triangle', 36); S.tone(48, .5, 1.4, .1 * v, 'sine', 30); };
  function faerdig() {
    const p = pct(), ae = p >= TRE ? 3 : p >= TO ? 2 : 1, hel = p >= 100;
    S.slut(t.slut[hel ? 3 : ae - 1], hel ? t.hel(Math.round(tid)) : t.del(p) + (ae < 3 ? ' ' + t.mere[ae - 1] : ''), t.fakta[faktaNr % 3], { aebler: ae, kilde: KILDER[faktaNr % 3] }); faktaNr++;
  }

  // ---------- Tegn
  // et punkt på mejetærskeren (frem, til venstre, op, i meter) på skærmen
  const paa = (f, v, op) => { const co = Math.cos(m.a), si = Math.sin(m.a); return [sx(m.x + (f * co + v * si) * u), sy(m.y + (f * si - v * co) * u) - op * u * CZ]; };
  function tegnMej(c) {
    const x = sx(m.x), y = sy(m.y), toemmer = m.laes && m.laes.fase === 'toem' && S.har(['mejtoem']), ryst = !rolig && S.tilstand === 'spil' && !S.pause && m.v > 2 ? Math.sin(S.ur * 34) * u * .03 : 0;
    if (toemmer) c.drawImage(B.mejtoem, x - 10.2 * u, y + .2615 * u - 10.2 * u, 20.4 * u, 20.4 * u);
    else { const i = ((Math.round(-m.a / TAU * 32) % 32) + 32) % 32; c.drawImage(B.mej, (i % 8) * 256, (i >> 3) * 256, 256, 256, x - 6.8 * u, y - .964 * u - 6.8 * u + ryst, 13.6 * u, 13.6 * u); }
    // kornet i tanken vokser, til den er fuld
    const f = clamp(tank / TANK, 0, 1);
    if (f > .03) {
      const st = .5 + .5 * f, [hx, hy] = paa(-.55, 0, 3.36), puls = fuld && !rolig ? 1 + Math.sin(S.ur * 7) * .05 : 1;
      for (const [op, kx, farve] of [[0, 1, '#b98524'], [.3 * f, .86, '#e3b040'], [.52 * f, .56, '#f2cd6a']]) { c.save(); c.translate(hx, hy - op * u + ryst); c.scale(1, K); c.rotate(m.a); c.fillStyle = farve; c.beginPath(); c.ellipse(0, 0, 1.5 * u * st * kx * puls, .98 * u * st * kx * puls, 0, 0, 7); c.fill(); c.restore(); }
    }
    if (fuld && Math.sin(S.ur * 9) > 0) { const [bx, by] = paa(1.25, -.7, 3.7), g = c.createRadialGradient(bx, by, 0, bx, by, 1.5 * u); g.addColorStop(0, 'rgba(255,170,40,.95)'); g.addColorStop(.3, 'rgba(255,150,30,.5)'); g.addColorStop(1, 'rgba(255,150,30,0)'); c.fillStyle = g; c.fillRect(bx - 1.5 * u, by - 1.5 * u, 3 * u, 3 * u); }
    const n = foerer(); if (n) { const [gx, gy] = paa(2.1, 0, 2.7); S.fig[n].tegn(c, gx, gy + ryst, 2.15 * u / 644); }
  }
  function tegnVogn(c) {
    const vx = sx(ux) + vogn.x, vy = sy(uy + SNEGL * u), f = 13.4 * u / 620 * VS, x0 = vx - (1.9 * u + 6.7 * u) * VS, y0 = vy - (.963 * u) * VS - 150 * f - (rolig ? 0 : Math.sin(vognHop * 9) * vognHop * u * .12);
    c.drawImage(B.vogn, x0, y0, 620 * f, 300 * f);
    const paa = laesset - vognBund, trin = paa <= .004 ? 0 : clamp(Math.ceil(paa / (TANK * 2) * 4 - .15), 1, 4); if (trin) c.drawImage(B.vognkorn, 0, (trin - 1) * 120, 280, 120, x0 + 260 * f, y0 + 56 * f, 280 * f, 120 * f);
    if (m.laes && m.laes.fase === 'toem') { // kornet løber fra sneglen ned i vognen
      const tx = sx(m.x - .9 * u), ty = sy(m.y + SNEGL * u) - 3.65 * u * CZ, by = sy(m.y + SNEGL * u) - 1.7 * u * CZ;
      const g = c.createLinearGradient(0, ty, 0, by); g.addColorStop(0, '#f2cd6a'); g.addColorStop(1, '#dca83a'); c.strokeStyle = g; c.lineCap = 'round'; c.lineWidth = .42 * u; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + Math.sin(S.ur * 30) * .05 * u, by); c.stroke();
      c.fillStyle = '#f6d77a'; for (const q of draaber) { c.globalAlpha = 1 - q.t; c.beginPath(); c.arc(tx + q.x * u * (1 + q.t * 2), by - Math.sin(q.t * Math.PI) * .7 * u, .13 * u, 0, 7); c.fill(); } c.globalAlpha = 1;
    }
  }
  function tegnDyr(c, d) {
    const hare = d.slags === 'hare', cs = (hare ? 3.3 : 4.2) * u * DS, x = sx(d.x), y = sy(d.y), venstre = d.vx < 0; let felt = 0, ned = 0, hop = 0;
    if (d.tilstand === 'skjult') ned = (hare ? 1.15 : .95) * u * DS - (rolig ? 0 : Math.max(0, Math.sin(d.t * 1.3)) ** 8 * .3 * u * DS); // kigger op en gang imellem
    else if (d.tilstand === 'op') hop = Math.sin(Math.min(1, d.t / .5) * Math.PI) * 1.2 * u * DS;
    else { felt = 1 + (Math.floor(d.t * 9) % 2); hop = rolig ? 0 : Math.abs(Math.sin(d.t * 14)) * .35 * u * DS; }
    c.save(); c.globalAlpha = clamp(d.h, 0, 1);
    if (d.tilstand === 'skjult' || (d.tilstand === 'op' && staar(d.x, d.y))) { c.beginPath(); c.rect(x - cs, y - cs * 2, cs * 2, cs * 2 - hh + 1); c.clip(); }
    c.translate(x, y + ned - hop); if (venstre) c.scale(-1, 1);
    c.drawImage(B.dyr, felt * 220, hare ? 0 : 220, 220, 220, -cs / 2 - (hare ? .1 : -.55) * u * DS, -cs / 2 - .7 * CZ * u * DS, cs, cs);
    c.restore();
  }
  function tegn(c) {
    // færgen sejler forbi ude ved Lindholm
    if (faerge && faerge.x < 1.15) { const fh = clamp(BH * .3, 26, 54), fb = fh * B.faerge.width / B.faerge.height, x = faerge.x * W, y = hz + (BH - hz) * .46; c.drawImage(B.faerge, x - fb / 2, y - fh * .94, fb, fh); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - fb * .5, y - 1); c.lineTo(x - fb * 1.25, y); c.stroke(); }
    if (!kornT) return; laegMark();
    // her læsser man af: en ring på jorden, og små pile, når tanken er fuld
    if (S.tilstand === 'spil' && !m.laes && vogn.fase === 'her' && (fuld || tank > TANK * .5)) {
      const x = sx(ux), y = sy(uy), p = rolig ? .5 : (S.ur * 1.2) % 1; c.lineWidth = fuld ? 3 : 2;
      for (const k of fuld ? [p, (p + .5) % 1] : [.6]) { c.strokeStyle = `rgba(251,248,241,${(fuld ? .95 : .5) * (1 - k)})`; c.beginPath(); c.ellipse(x, y, w * (.45 + k * .5), w * (.45 + k * .5) * K, 0, 0, 7); c.stroke(); }
      if (fuld) { const dx = x - sx(m.x), dy = y - sy(m.y), l = Math.hypot(dx, dy); if (l > 2.2 * w) { const a = Math.atan2(dy, dx), n = Math.min(4, Math.floor((l - 1.6 * w) / (.55 * w))); for (let i = 0; i < n; i++) { const d = 1.15 * w + (i + (rolig ? 0 : (S.ur * 1.6) % 1)) * .55 * w, px = sx(m.x) + Math.cos(a) * d, py = sy(m.y) + Math.sin(a) * d; c.save(); c.translate(px, py); c.rotate(a); c.globalAlpha = .9 - i * .12; c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = Math.max(4, .11 * w); c.strokeStyle = 'rgba(33,53,43,.55)'; c.beginPath(); c.moveTo(-.1 * w, -.13 * w); c.lineTo(.04 * w, 0); c.lineTo(-.1 * w, .13 * w); c.stroke(); c.lineWidth = Math.max(2.4, .065 * w); c.strokeStyle = '#FBF8F1'; c.stroke(); c.restore(); } } }
    }
    // det, der står længst væk, tegnes først
    const ting = dyr.map(d => [d.y, () => tegnDyr(c, d)]); ting.push([m.y, () => tegnMej(c)]); ting.sort((a, b) => a[0] - b[0]); for (const q of ting) q[1]();
    tegnVogn(c);
    for (const q of stoev) { c.fillStyle = `rgba(250,236,186,${.5 * (1 - q.t)})`; c.beginPath(); c.arc(q.x, q.y, (.25 + q.t * .5) * u * q.s, 0, 7); c.fill(); }
    // hvor musen peger hen
    if (peg && peg.mus && S.tilstand === 'spil' && !m.laes) { c.strokeStyle = 'rgba(251,248,241,.75)'; c.lineWidth = 2; c.beginPath(); c.ellipse(sx(peg.x), sy(peg.y), .2 * w, .2 * w * K, 0, 0, 7); c.stroke(); }
    vejr(c);
    for (const n of ['a', 'l']) if (n !== foerer()) { const p = plads(n); S.fig[n].tegn(c, ...p); }
  }
  // Regnen trækker ind fra venstre: mørke skyer over himlen, en skygge hen over marken og regn bag fronten. Når tiden er gået, regner det overalt
  function vejr(c) {
    if (uvejr <= 0 && lyn <= 0) return;
    const front = (-.25 + 1.5 * uvejr) * W, q = tilf(23), tt = rolig ? 0 : S.ur;
    if (!banke || banke.n !== W + '/' + BH) { // skybanken tegnes én gang: tæt og mørk bagtil, løse totter forrest
      const bw = Math.ceil(W * 1.6), bh = Math.ceil(hz * 1.08), l = document.createElement('canvas'), g = l.getContext('2d'); l.width = bw; l.height = bh; banke = l; banke.n = W + '/' + BH;
      const tot = (x, y, b, f, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, b); gr.addColorStop(0, `rgba(${f},${a})`); gr.addColorStop(.55, `rgba(${f},${a * .7})`); gr.addColorStop(1, `rgba(${f},0)`); g.fillStyle = gr; g.fillRect(x - b, y - b, b * 2, b * 2); };
      const gr = g.createLinearGradient(0, 0, bw, 0); gr.addColorStop(0, 'rgba(56,66,90,.95)'); gr.addColorStop(.62, 'rgba(64,74,98,.9)'); gr.addColorStop(.86, 'rgba(60,70,92,0)'); g.fillStyle = gr; g.fillRect(0, 0, bw, bh);
      for (let i = 0; i < 90; i++) { const dyb = q() ** 1.5, x = bw * (1 - dyb * .5) - bh * .3, b = bh * (.22 + q() * .3) * (.6 + dyb * 1.2); tot(x, bh * (.05 + q() * (.3 + dyb)), b, '70,80,104', .78); if (i % 3 === 0) tot(x + b * .2, bh * (.02 + q() * .25), b * .6, '132,142,164', .3); }
      const ned = g.createLinearGradient(0, bh * .6, 0, bh); ned.addColorStop(0, 'rgba(0,0,0,0)'); ned.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = ned; g.fillRect(0, bh * .6, bw, bh * .4);
    }
    c.drawImage(banke, Math.round(front - banke.width + hz * .3 + Math.sin(tt * .3) * 4), 0);
    c.fillStyle = `rgba(28,38,62,${(.3 * uvejr).toFixed(3)})`; c.fillRect(0, 0, W, H);
    if (front > 0) { const g = c.createLinearGradient(front - W * .45, 0, front, 0); g.addColorStop(0, 'rgba(18,28,50,.24)'); g.addColorStop(1, 'rgba(18,28,50,0)'); c.fillStyle = g; c.fillRect(0, 0, front, H); }
    const n = Math.round(W / 8 * Math.min(1, uvejr * 1.6)); c.strokeStyle = 'rgba(214,228,246,.55)'; c.lineWidth = Math.max(1.3, W / 900); c.lineCap = 'butt'; c.beginPath();
    for (let i = 0; i < n; i++) { const x = ((i * 97.3 + tt * 70) % (W + 80)) - 40; if (x > front) continue; const y = ((i * 53.7 + tt * (540 + (i % 5) * 70)) % (H + 40)) - 20; c.moveTo(x, y); c.lineTo(x - 5, y + 17); } c.stroke();
    if (lyn > 0 && !rolig) { c.fillStyle = `rgba(255,255,255,${(.5 * lyn * lyn).toFixed(3)})`; c.fillRect(0, 0, W, H); }
  }

  // ---------- Styring: finger, mus og taster
  const saetPeg = e => { const p = S.punkt(e); peg = { x: clamp(p[0], -.1 * w, gw + .1 * w), y: clamp((p[1] - FY) / K, -.1 * w, gh + .5 * w), mus: e.pointerType === 'mouse' }; };
  S.ler.addEventListener('pointerdown', e => { if (S.pause || S.tilstand !== 'spil') return; if (e.pointerType !== 'mouse') e.preventDefault(); finger = true; saetPeg(e); try { S.ler.setPointerCapture(e.pointerId); } catch (f) {} });
  S.ler.addEventListener('pointermove', e => { if (S.tilstand !== 'spil') return; if (e.pointerType === 'mouse' || finger) saetPeg(e); });
  const slip = e => { finger = false; if (e.pointerType !== 'mouse') peg = null; };
  S.ler.addEventListener('pointerup', slip); S.ler.addEventListener('pointercancel', slip); S.ler.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !finger) peg = null; });
  const TAST = { ArrowLeft: 'v', ArrowRight: 'h', ArrowUp: 'o', ArrowDown: 'n', a: 'v', d: 'h', w: 'o', s: 'n' };
  addEventListener('keydown', e => { const q = TAST[e.key]; if (!q || S.tilstand !== 'spil' || e.metaKey || e.ctrlKey || e.altKey) return; taster.add(q); e.preventDefault(); });
  addEventListener('keyup', e => { const q = TAST[e.key]; if (q) taster.delete(q); }); addEventListener('blur', () => taster.clear());
  S.koer(['hoest/mej', 'hoest/vogn', 'hoest/vognkorn', 'hoest/dyr', 'hoest/korn', 'hoest/stub', 'hoest/graes', 'hoest/siv', 'hoest/oe'], ['hoest/mejtoem', 'hoest/faerge']);
})();
