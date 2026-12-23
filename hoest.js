// "Høsten" på hoest.html (da/en/de): en mission i Askør og Lilleørs univers. Se spil/missioner/LAESMIG.md og HANDOVER.md.
// Marken på Lindholm-siden set skråt oppefra. Man styrer selv mejetærskeren hele vejen: den er tung, og den får fart på i en lige bane langs det høstede.
// Traktoren kører med ude på marken. Kører man en lige bane med fri plads ved siden af, kommer den op på siden, og tanken tømmes i fart.
// Ellers må man holde stille, mens den tømmer. De sidste 18 sekunder går regnen hen over marken fra venstre, og det våde korn kan ikke høstes.
// Kun det korn, der er kommet over i vognen, tæller. Dyrene løber selv væk. Intet bliver gemt på enheden.
(() => {
  const { lav, B, clamp, lerp, glid, r, valg, rolig, sprog } = SpilFaelles;
  const T = {
    da: {
      slut: ['Høsten er i gang', 'Godt høstet!', 'Flot høstet!', 'Hele marken er høstet!'], del: p => `Du fik ${p} % af kornet i hus, før regnen kom.`, hel: s => `Du fik hele marken i hus, ${s} sekunder før regnen.`, mere: ['Ved {n} % får du to æbler.', 'Ved {n} % får du tre æbler.'], rest: 'Kornet i tanken nåede ikke med.',
      fuld: 'Tanken er fuld! Nu kommer traktoren.', regn: 'Regnen kommer! Vådt korn kan ikke høstes.',
      fakta: ['Her i Lolland Kommune regner det mindre end de fleste steder i landet, og solen skinner mere.', 'Askøs højeste punkt ligger kun 4 til 5 meter over havet.', 'Indtil 1868 gik havet næsten helt op til Askø Kirke. Engen, der ligger der i dag, var en vig.']
    },
    en: {
      slut: ['The harvest has begun', 'Good harvest!', 'Great harvest!', 'The whole field is harvested!'], del: p => `You got ${p}% of the wheat in before the rain came.`, hel: s => `You got the whole field in, ${s} seconds before the rain.`, mere: ['At {n}% you get two apples.', 'At {n}% you get three apples.'], rest: 'The wheat in the tank did not make it.',
      fuld: 'The tank is full! Here comes the tractor.', regn: 'Here comes the rain! Wet wheat cannot be harvested.',
      fakta: ['Lolland is one of the municipalities in Denmark with the least rain, and it gets more sun than the country as a whole.', 'The highest point on Askø is only 4 to 5 metres above the sea.', 'Until 1868 the sea reached almost all the way up to Askø Church. The meadow there today used to be a cove.']
    },
    de: {
      slut: ['Die Ernte hat begonnen', 'Gut geerntet!', 'Toll geerntet!', 'Das ganze Feld ist geerntet!'], del: p => `Du hast ${p} % vom Korn eingebracht, bevor der Regen kam.`, hel: s => `Du hast das ganze Feld eingebracht, ${s} Sekunden vor dem Regen.`, mere: ['Bei {n} % gibt es zwei Äpfel.', 'Bei {n} % gibt es drei Äpfel.'], rest: 'Das Korn im Tank hat es nicht mehr geschafft.',
      fuld: 'Der Tank ist voll! Da kommt der Traktor.', regn: 'Der Regen kommt! Nasses Korn kann man nicht ernten.',
      fakta: ['In der Kommune Lolland regnet es weniger als fast überall in Dänemark, und die Sonne scheint mehr.', 'Der höchste Punkt von Askø liegt nur 4 bis 5 Meter über dem Meer.', 'Bis 1868 reichte das Meer fast bis an die Kirche von Askø. Die Wiese, die heute dort liegt, war eine Bucht.']
    }
  }, t = T[sprog] || T.da;
  // Kilderne står i samme rækkefølge som fakta. Alle tre er fakta, Lucas har godkendt til siden (maskot.js).
  const KILDER = [['Trap Danmark', 'https://trap.lex.dk/Klima_i_Lolland_Kommune'], ['Lex, Askø', 'https://lex.dk/Ask%C3%B8'], ['Det tabte land', 'https://www.dettabteland.dk/lollandfalstermoen/kirkevig.pdf']];
  const MELODI = { bpm: 108, mel: 'g4 . h4 d5 . h4 g4 . a4 . c5 e5 . c5 a4 . h4 . d5 g5 . d5 h4 . a4 h4 a4 f#4 d4 . - . g4 . h4 d5 . h4 g4 . c5 . e5 g5 . e5 c5 . d5 . h4 g4 a4 . f#4 . g4 . . . . . - .', bas: 'g2 . . d3 g2 . d3 . a2 . . e3 a2 . e3 . g2 . . d3 g2 . d3 . d3 . . a2 d3 . . . g2 . . d3 g2 . d3 . c3 . . g2 c3 . g2 . g2 . . d3 d3 . a2 . g2 . d3 . g2 . . .' };

  // ---------- Tal, der bestemmer, hvor svært det er (målt med prøvespillerne i project-files spilunivers/hoest/kilde/: bot2.js og alle.sh)
  const TID = 60;      // sekunder
  const REGN = 18;     // så længe før tid når regnen marken. Den går hen over den fra venstre mod højre
  const TOERT = 2;     // og så længe før tid har den nået det hele. De sidste sekunder er til at få tanken tømt
  const VARSEL = 5;    // så længe før regnen trækker skyerne op
  const N = 64;        // marken er så mange skærebordsbredder i anden. Bestemmer mejetærskerens størrelse på skærmen
  const FART = 1.2;    // skærebordsbredder i sekundet uden medvind
  const LIGE = .7;     // en lige bane langs det høstede giver så meget ekstra fart oveni
  const DREJ = 2.4;    // radianer i sekundet, når den kører langsomt. I fuld fart drejer den trægere
  const TANK = .2;     // tanken rummer så stor en del af marken
  const TOEM = 1.8;    // sekunder om at tømme en fuld tank
  const GAA = .4;      // når tanken er så fuld, kører traktoren op på siden, hvis man kører en lige bane med fri plads ved siden af
  const DOK = .9;      // sekunder om at komme op på siden
  const TO = 50, TRE = 80; // procent af kornet i hus til to og tre æbler
  const DYR = 5, DS = 1.7, TEX = 1.45; // dyr i kornet, og hvor meget større end virkeligheden dyrene og kornet tegnes
  // Mål på maskinerne i meter (én meter er u på skærmen). De følger modellerne i model.py
  const RX = .75, ROER = 5.75, SIDE = 5.7; // drejekransen sidder så langt foran midten, rørets længde, og så langt ude står vognens midte
  const KROG = 1.2, STANG = 5.05, TRV = 5.65; // trækkrogen bag traktorens midte, fra krogen til vognens aksel, og vognens midte bag traktorens midte
  const AFST = 1.75;   // så langt bag mejetærskeren kører traktoren (skærebordsbredder)
  const VT = 3.5;      // traktorens topfart (skærebordsbredder i sekundet)
  const TAU = Math.PI * 2, GRAD = Math.PI / 180, K = Math.sin(50 * GRAD), CZ = Math.cos(50 * GRAD); // kameraet ser 50 grader ned, som da billederne blev tegnet
  const MC = 320, TC = 176, VC = 192; // feltstørrelser i arkene mej, trak, vogn og vognkorn (pak2.py)

  let W, H, BH = 100, SH = 100, hz = 50, FY = 100, FW = 300, FH = 300, gw = 300, gh = 400, w = 48, u = 8, hh = 5;
  let kornT = null, kornS = null, halmC = null, vaadC = null, dq = 1, kol = 0, rk = 0, celler = null, antal = 0, skaaret = 0, vaadtN = 0, vaadPx = 0, vaadKol = 0;
  let m = null, tr = null, spoor = [], dyr = [], stoev = [], draaber = [], peg = null, finger = false, taster = new Set();
  let tid = TID, tank = 0, laesset = 0, fuld = false, roer = 0, stroem = false, under = false, toemPause = 0, toemStille = false, ekstra = 0, holdT = 0, bremse = false, sidsteT = 0;
  let sidstPct = -1, sidstTal = 0, efter = 0, faktaNr = Math.floor(Math.random() * 3), sagt = {}, snur = 0, faerge = null, vognHop = 0, sporL = 0, trSporL = 0, klip = 0, uvejr = 0, lyn = 0, front = -1e4, banke = null, dytT = 0, stat = { fart: 0, stille: 0, spild: 0 };
  const S = lav({ start, trin, tegn, maal, forfra, melodi: MELODI }), elPoint = S.$('.spil-point b'), elTid = S.$('.spil-tid b');
  const pct = () => Math.min(100, Math.floor(laesset / .985 * 100));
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
    FY = BH; u = w / 6.2; hh = .68 * u;
    baggrund();
    if (gW && S.tilstand === 'start') return forfra();
    if (m && gW) { const kx = gw / gl[0], ky = gh / gl[1]; for (const o of [m, ...dyr, ...spoor]) { o.x *= kx; o.y *= ky; } tr.x *= kx; tr.y *= ky; tr.gx *= kx; tr.gy *= ky; tr.ax *= kx; tr.ay *= ky; tr.vx *= kx; tr.vy *= ky; let d = 0; spoor.forEach((p, i) => { if (i) d += Math.hypot(p.x - spoor[i - 1].x, p.y - spoor[i - 1].y); p.d = d; }); stoev = []; draaber = []; peg = null; }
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
  // Marken (halm, det våde korn, kornets side og kornets top) lægges ned i baggrundens lærred. Kun pletten, hvor der lige er sket noget, lægges om.
  // ren er baggrunden uden korn. felter er i skærmens mål.
  const ren = document.createElement('canvas'); let felter = [], helMark = true;
  function laegMark() {
    if (!helMark && !felter.length) return; const d = S.dpr, k = S.bag, c = k.getContext('2d');
    for (const [x0, y0, x1, y1] of helMark ? [[0, 0, W, H]] : felter) {
      const a = Math.max(0, Math.floor(x0 * d) - 1), b = Math.max(0, Math.floor(y0 * d) - 1), bw = Math.min(k.width, Math.ceil(x1 * d) + 1) - a, bh = Math.min(k.height, Math.ceil(y1 * d) + 1) - b; if (bw <= 0 || bh <= 0) continue;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(a, b, bw, bh); c.clip(); c.drawImage(ren, 0, 0); c.setTransform(d, 0, 0, d, 0, 0); c.imageSmoothingQuality = 'medium';
      c.drawImage(halmC, 0, FY, FW, FH); c.drawImage(vaadC, 0, FY, FW, FH); c.drawImage(kornS, 0, FY, FW, FH); c.drawImage(kornT, 0, FY - hh, FW, FH); c.restore();
    }
    felter = []; helMark = false;
  }
  const plet = (x, y, rr) => felter.push([x - rr, FY + (y - rr) * K - hh, x + rr, FY + (y + rr) * K + hh]); // et felt om et punkt på marken
  let startX = 0, ligg = false; // her holder mejetærskeren, når man begynder. På en bred mark (ligg) vender den mod højre, på en høj opad, så den første bane er den lange
  function nytGitter() {
    kol = Math.max(12, Math.round(Math.sqrt(2700 * gw / gh))); rk = Math.max(12, Math.round(2700 / kol)); celler = new Uint8Array(kol * rk); skaaret = 0; antal = 0; vaadtN = 0; vaadPx = 0; vaadKol = 0;
    ligg = gw > gh * 1.15; startX = (ligg ? 1 : .6) * w; // nederst til venstre, hvor regnen kommer først
    // hvor mejetærskeren holder, er der høstet i forvejen. Det tæller ikke med
    for (let j = 0; j < rk; j++) for (let i = 0; i < kol; i++) { const x = (i + .5) / kol * gw, y = (j + .5) / rk * gh; if (ligg ? y > gh - 1.26 * w && x < 1.6 * w : y > gh - 1.55 * w && Math.abs(x - startX) < .64 * w) celler[j * kol + i] = 2; else antal++; }
  }
  const VAAD = 'rgba(58,62,66,.66)'; // det våde korn: mørkt og slået ned
  let markMaal = ''; // sat, når marken er bygget og ikke rørt endnu
  function bygKorn() {
    const maalNu = [W, H, S.dpr, skaaret, vaadtN, kol, rk].join(); if (markMaal === maalNu) return; markMaal = skaaret || vaadtN ? '' : maalNu; helMark = true;
    dq = Math.min(S.dpr, Math.sqrt(2.6e6 / (FW * FH))); const bw = Math.ceil(FW * dq), bh = Math.ceil(FH * dq), ps = 8 * u * TEX / B.korn.width;
    const ny = () => { const k = document.createElement('canvas'); k.width = bw; k.height = bh; return k; };
    kornT = ny(); kornS = ny(); halmC = ny(); vaadC = ny();
    let c = kornT.getContext('2d'); c.setTransform(dq, 0, 0, dq, 0, 0); c.fillStyle = moenster(c, B.korn, ps); c.fillRect(0, 0, FW, FH); pletter(c, 0, 0, FW, FH, 'rgba(255,236,150,.17)', 'rgba(150,100,10,.15)', 3);
    c = kornS.getContext('2d'); c.setTransform(dq, 0, 0, dq, 0, 0); c.fillStyle = moenster(c, B.korn, ps); c.fillRect(0, 0, FW, FH); c.fillStyle = 'rgba(104,72,14,.66)'; c.fillRect(0, 0, FW, FH);
    if (vaadtN) { c = vaadC.getContext('2d'); c.drawImage(kornT, 0, 0); c.fillStyle = VAAD; c.fillRect(0, 0, bw, bh); }
    const cw = gw / kol, ch = gh / rk, hul = (k, vaek) => { c = k.getContext('2d'); c.setTransform(dq, 0, 0, dq * K, 0, 0); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; for (let j = 0; j < rk; j++) for (let i = 0; i < kol; i++) if (vaek(celler[j * kol + i])) c.fillRect(i * cw - .6, j * ch - .6, cw + 1.2, ch + 1.2); };
    hul(kornT, q => q); hul(kornS, q => q); if (vaadtN) hul(vaadC, q => q !== 3);
    vaadPx = Math.min(bw, Math.max(0, Math.floor(front * dq)));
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
  // Regnen er nået til xf: kornet til venstre for den bliver vådt. Det lægger sig ned, bliver mørkt og kan ikke høstes
  function vaad(xf) {
    const til = Math.min(kornT.width, Math.floor(xf * dq)); if (til <= vaadPx) return; const a = vaadPx, b = til - a, bh = kornT.height;
    let c = vaadC.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.drawImage(kornT, a, 0, b, bh, a, 0, b, bh); c.globalCompositeOperation = 'source-atop'; c.fillStyle = VAAD; c.fillRect(a, 0, b, bh);
    for (const k of [kornT, kornS]) { c = k.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(a, 0, b, bh); }
    const kt = Math.min(kol, Math.floor(til / dq / gw * kol + .5)); for (let i = vaadKol; i < kt; i++) for (let j = 0; j < rk; j++) if (!celler[j * kol + i]) { celler[j * kol + i] = 3; vaadtN++; } vaadKol = Math.max(vaadKol, kt);
    felter.push([a / dq - 1, FY - hh - 1, til / dq + 1, FY + FH + 1]); vaadPx = til; markMaal = '';
  }

  function nulstil() {
    front = -1e4; nytGitter(); bygKorn(); stoev = []; draaber = []; peg = null; finger = false; bremse = false; taster.clear(); tid = TID; tank = laesset = 0; fuld = false; roer = 0; stroem = under = false; toemPause = ekstra = holdT = sidsteT = 0; toemStille = false; sidstPct = -1; sagt = {}; snur = 0; faerge = null; vognHop = 0; efter = 0; sidstTal = 0; klip = 0; uvejr = 0; lyn = 0; dytT = 0; stat = { fart: 0, stille: 0, spild: 0 };
    for (const g of [S.fig.a, S.fig.l]) { g.haeld = 0; g.peg = null; }
    m = { x: startX, y: gh - .62 * w, a: ligg ? 0 : -Math.PI / 2, x0: startX, y0: gh - .62 * w, v: 0, w: 0, lige: 0, fyld: 0, kant: false, hold: false, stille: 9, spaerret: false, k: 0, top: false, bak: 0 };
    // traktoren holder på plænen ved siden af med vognen bag sig. gx, gy, ga er dér, den ville være, hvis den bare fulgte efter i sporet;
    // d er, hvor langt den er kommet op på siden af mejetærskeren (0 til 1), side er hvilken side, og b hvor langt tilbage vognen står
    const tx = startX + (ligg ? .9 : 1.7) * w, ty = gh + (ligg ? .8 : .62) * w, ta = ligg ? 0 : Math.PI, tc = Math.cos(ta);
    tr = { x: tx, y: ty, a: ta, v: 0, gx: tx, gy: ty, ga: ta, gv: 0, d: 0, side: 0, b: 0, staa: false, aktiv: false, vil: 0, ax: tx - tc * (KROG + STANG) * u, ay: ty, va: ta, vx: tx - tc * TRV * u, vy: ty };
    spoor = [{ x: m.x, y: m.y, d: 0 }];
    // dyrene sidder spredt i kornet, ikke lige foran mejetærskeren
    dyr = []; let fors = 0;
    while (dyr.length < DYR && fors++ < 400) { const x = r(.8 * w, gw - .8 * w), y = r(.8 * w, gh - 1.2 * w); if (Math.hypot(x - m.x, y - m.y) < 2.6 * w || dyr.some(d => Math.hypot(d.x - x, d.y - y) < 2.2 * w) || !staar(x, y)) continue; dyr.push({ slags: dyr.length % 2 ? 'fasan' : 'hare', x, y, tilstand: 'skjult', t: r(0, 9), vx: 0, vy: 0, h: 1 }); }
  }
  function forfra() { nulstil(); elTid.textContent = TID; visPct(); }
  function start() { nulstil(); elTid.textContent = TID; elTid.parentNode.classList.remove('knap'); visPct(); S.fig[makker()].vink = 2.2; }
  // Makkeren siger kun to ting i løbet af en høst: første gang tanken er fuld, og når regnen kommer. Resten ses på marken
  function sig(tekst, tid = 2.6) { S.boble(tekst, () => { const p = plads(makker()); return [p[0] - 40 * p[2], p[1] - 890 * p[2]]; }, tid); }
  // makkeren står på plænen i højre hjørne. På startskærmen uden for universet står de der begge to
  function plads(n) { const s = clamp(SH / 1050, .085, .15), b = 330 * s; return [n === 'a' && !foerer() ? W - 2.6 * b : W - b - 8, H + 34 * s, s]; }

  // ---------- Mejetærskeren: man styrer selv. Den er tung om at komme i gang og om at dreje, og den får fart på i en lige bane langs det høstede
  // Skærebordet set forfra: hvor stor en del af det møder tørt korn, og er der en kant at køre langs (høstet ved siden af, eller skærebordet halvt ude over stubben)?
  function foran() {
    const co = Math.cos(m.a), si = Math.sin(m.a); let n = 0;
    for (let i = -4; i <= 4; i++) if (staar(m.x + (6.3 * co + i * .75 * si) * u, m.y + (6.3 * si - i * .75 * co) * u)) n++;
    const ved = s => !staar(m.x + (6.3 * co + s * 4.6 * si) * u, m.y + (6.3 * si - s * 4.6 * co) * u) && !staar(m.x + (2.5 * co + s * 4.6 * si) * u, m.y + (2.5 * si - s * 4.6 * co) * u);
    return [n / 9, n < 9 || ved(1) || ved(-1)];
  }
  function styr(dt) {
    let maalA = null, k = 0; const fx = Math.cos(m.a), fy = Math.sin(m.a), rx = m.x + fx * 2.2 * u, ry = m.y + fy * 2.2 * u;
    let tg = peg;
    if (taster.size) { let dx = 0, dy = 0; for (const q of taster) { if (q === 'v') dx--; if (q === 'h') dx++; if (q === 'o') dy--; if (q === 'n') dy++; } if (dx || dy) { tg = { x: m.x + dx * 5 * w, y: m.y + dy * 5 * w, tast: 1 }; peg = null; } }
    if (tg && !m.hold && !bremse && tid > 0) {
      const dx = tg.x - rx, dy = tg.y - ry, d = Math.hypot(dx, dy);
      if (d > .16 * w) maalA = Math.atan2(dy, dx);
      k = tg.tast ? 1 : clamp((d - .12 * w) / (.7 * w), 0, 1);
      if (maalA !== null && d < 1.5 * w && Math.abs(vinkel(maalA - m.a)) > 1.1) k = Math.min(k, .45); // målet ligger tæt på og til siden: sæt farten ned, så svinget bliver snævert
    }
    // fuld tank: knivene står stille, så den kører ikke ind i kornet
    m.spaerret = false; if (fuld && k > 0) for (const v of [-2.6, 0, 2.6]) if (staar(m.x + (5.3 * fx + v * fy) * u, m.y + (5.3 * fy - v * fx) * u)) m.spaerret = true;
    if (m.spaerret) k = 0;
    m.k = k;
    // drejet er trægt, og i fart drejer den i en større bue. Holder den stille uden gas, drejer den ikke
    const fr = m.v / (FART * w), wm = DREJ * clamp(fr * 2.2 + (k > .05 ? .28 : 0), 0, 1) / (1 + .3 * Math.max(0, fr - 1)); let oensket = maalA === null ? 0 : clamp(vinkel(maalA - m.a) * 5, -wm, wm);
    if (tr.d > .3 && tr.vil) oensket = tr.side > 0 ? Math.max(oensket, -.3) : Math.min(oensket, .3); // traktoren er på vej op på siden: sving ikke ind i den
    m.w = rolig ? oensket : lerp(m.w, oensket, Math.min(1, dt * 7)); m.a = vinkel(m.a + m.w * dt); snur = snur * (1 - dt * .22) + m.w * dt;
    S.fig[foerer()].haeld = clamp(m.w * .14, -.34, .34); // føreren læner sig i svinget
    // lige bane: farten vokser, så længe den kører ligeud langs en kant med korn i skærebordet. Et sving tager den igen
    const drej = Math.abs(m.w), [fyld, kant] = foran(); m.fyld = lerp(m.fyld, fyld, Math.min(1, dt * 8)); m.kant = kant;
    if (drej < .32 && m.fyld > .4 && kant && k > .6 && !fuld) m.lige = Math.min(1, m.lige + dt / 1.3); else m.lige = Math.max(0, m.lige - dt * (drej > .55 ? drej * 1.1 : .55));
    if (m.lige >= 1 && !m.top) { m.top = true; S.tone(520, 0, .1, .035, 'sine', 700); S.tone(780, .08, .16, .035, 'sine', 990); } else if (m.lige < .5) m.top = false;
    let top = FART * w * (1 + LIGE * glid(m.lige)) * (tid < REGN ? 1.15 : 1) * (1 - .42 * Math.min(1, drej / DREJ)) * k;
    if (naerTraktor()) { top *= .3; if (m.v > .3 * w && S.ur - dytT > 1.6) { dytT = S.ur; dyt(); } }
    m.v += clamp(top - m.v, -4.2 * FART * w * dt, 1.55 * FART * w * dt);
    // den kan ikke køre ud over markens kant: skærebordet standser ved kanten
    const x0 = m.x, y0 = m.y; let x = m.x + Math.cos(m.a) * m.v * dt, y = m.y + Math.sin(m.a) * m.v * dt;
    const nx = x + Math.cos(m.a) * 4.85 * u, ny = y + Math.sin(m.a) * 4.85 * u; if (nx < -.3 * u) x -= nx + .3 * u; if (nx > gw + .3 * u) x -= nx - gw - .3 * u; if (ny < -.3 * u) y -= ny + .3 * u;
    m.x = clamp(x, 1.7 * u, gw - 1.7 * u); m.y = clamp(y, 1.7 * u, gh + .55 * w);
    const gik = Math.hypot(m.x - x0, m.y - y0); if (dt > 0 && gik < m.v * dt * .5) m.v = Math.min(m.v, gik / dt + .05 * w); // står den mod kanten, holder den stille
    m.stille = m.v < .12 * w ? m.stille + dt : 0; if (!m.stille) m.bak = 0;
    const s = spoor[spoor.length - 1], ds = Math.hypot(m.x - s.x, m.y - s.y); if (ds > .14 * w) { spoor.push({ x: m.x, y: m.y, d: s.d + ds }); if (spoor.length > 400) spoor.splice(0, 100); }
  }
  // kører man lige ind i traktoren eller vognen, går det kun langsomt, og traktoren dytter
  function naerTraktor() { if (tr.vil) return false; const hx = m.x + Math.cos(m.a) * 3.8 * u, hy = m.y + Math.sin(m.a) * 3.8 * u; return Math.hypot(hx - tr.x, hy - tr.y) < 3.2 * u || Math.hypot(hx - tr.vx, hy - tr.vy) < 3.4 * u; }
  const dyt = () => { S.tone(392, 0, .16, .06, 'triangle'); S.tone(392, .2, .22, .06, 'triangle'); };
  function hoest(dt) {
    const fx = Math.cos(m.a), fy = Math.sin(m.a);
    if (!fuld && m.v > 2 && tid > 0) {
      const ny = skaer(m.x + fx * 3.5 * u, m.y + fy * 3.5 * u, m.a);
      if (ny) { skaaret += ny; tank += ny / antal; klip = .25; if (tank >= TANK) { fuld = true; S.lyd('ram'); S.fig[foerer()].gys(.6); if (!sagt.fuld) { sagt.fuld = 1; sig(t.fuld, 2.8); } } }
      if (klip > 0) spor(dt);
    }
    klip -= dt;
    if (Math.abs(snur) > 2.4 * TAU && !sagt.oer) { sagt.oer = 1; S.fig[foerer()].oer = 2.4; S.lyd('oer'); }
  }

  // ---------- Traktoren kører med. Den følger mejetærskerens spor, og når der er plads ved siden af, kører den op på siden
  // Hvor på sporet er man, dBag bag mejetærskeren
  function sporPunkt(dBag) { const maalD = spoor[spoor.length - 1].d - dBag; if (maalD <= spoor[0].d) return null; for (let i = spoor.length - 1; i > 0; i--) if (spoor[i - 1].d <= maalD) { const a = spoor[i - 1], b = spoor[i], f = (maalD - a.d) / Math.max(1e-6, b.d - a.d); return [lerp(a.x, b.x, f), lerp(a.y, b.y, f)]; } return null; }
  const fri = (x, y) => x > .2 * w && x < gw - .2 * w && y > .15 * w && y < gh + 1.0 * w;
  const blid = q => q * q * (3 - 2 * q);
  // hvor stor en del af banen ved siden af (s = 1 venstre, -1 højre) er fri: stub eller plæne, og inde på skærmen
  function sideFri(s) { const co = Math.cos(m.a), si = Math.sin(m.a); let ok = 0, n = 0; for (const v of [4.4, 7]) for (let f = -9; f <= 11; f += 2.5) { n++; const x = m.x + (f * co + s * v * si) * u, y = m.y + (f * si - s * v * co) * u; if (fri(x, y) && !staar(x, y)) ok++; } return ok / n; }
  // Pladsen på siden: traktoren (x, y) og vognens midte (vx, vy). b = 0 er lige ud for drejekransen, større b er længere tilbage (røret kan nå et stykke bagud)
  function sidePlads(s, b) { const co = Math.cos(m.a), si = Math.sin(m.a), f = RX - SIDE * Math.sin(b), v = s * SIDE * Math.cos(b); return { vx: m.x + (f * co + v * si) * u, vy: m.y + (f * si - v * co) * u, x: m.x + ((f + TRV) * co + v * si) * u, y: m.y + ((f + TRV) * si - v * co) * u }; }
  // Holder mejetærskeren stille, finder traktoren selv den bedste plads: lige ud for, hvis der er plads inden for marken, og helst på den side, hvor den ikke skal køre i kornet
  function vaelgPlads() {
    let bedst = null; const co = Math.cos(m.a), si = Math.sin(m.a), tv = ((tr.gx - m.x) * si - (tr.gy - m.y) * co) / u; // tv: hvor langt til venstre for mejetærskeren traktoren er nu. Den skal helst ikke tværs gennem mejetærskeren
    for (const s of [1, -1]) for (const b of [0, .28, .52]) {
      const p = sidePlads(s, b), inde = p.x > 1.6 * u && p.x < gw - 1.6 * u && p.y > 2.1 * u && p.y < gh + .95 * w && p.vx > 1.3 * u && p.vx < gw - 1.3 * u && p.vy > 2.3 * u && p.vy < gh + .95 * w; let korn = 0; for (let i = 0; i <= 4; i++) if (staar(lerp(p.vx, p.x, i / 4), lerp(p.vy, p.y, i / 4))) korn++;
      const pris = (inde ? 0 : 100) + korn * 3 + b * 60 + (s > 0 ? 0 : .1) + (tv * s < -2.5 ? 20 : 0); if (!bedst || pris < bedst.pris) bedst = { s, b, pris };
    }
    return bedst;
  }
  function traktor(dt) {
    const co = Math.cos(m.a), si = Math.sin(m.a), spil = S.tilstand === 'spil';
    // 1. skal den op på siden? Holder man stille, kommer den altid. I fart kun, hvor banen ved siden af er høstet, og kun så længe man holder banen
    let vil = 0, b = 0, staa = false; const paaVej = tr.d > 0 ? tr.side : 0;
    if (spil && tank > 0 && toemPause <= 0) {
      if (m.hold || (m.stille > .25 && tank >= (tid < 8 || antal - skaaret - vaadtN <= antal * .012 ? .02 : .12) * TANK)) { staa = true; if (paaVej) { vil = paaVej; b = tr.b; } else { const p = vaelgPlads(); if (p.pris >= 100 && (m.bak += dt) < 1.3) { m.x = clamp(m.x - co * .7 * w * dt, 1.7 * u, gw - 1.7 * u); m.y = clamp(m.y - si * .7 * w * dt, 1.7 * u, gh + .55 * w); } else { vil = p.s; b = p.b; } } } // er der ikke plads til traktoren ved kanten, bakker mejetærskeren et lille stykke
      else if (m.v > .3 * FART * w) {
        if (tr.aktiv && paaVej) { if (Math.abs(m.w) < .8 && sideFri(paaVej) >= .75) vil = paaVej; else tr.aktiv = false; } // i gang: bliv ved, så længe man holder banen
        else if (Math.abs(m.w) < .45 && (tank >= GAA * TANK || (tid < REGN && tank >= .25 * TANK))) { vil = paaVej ? (sideFri(paaVej) >= .9 ? paaVej : 0) : sideFri(1) >= .9 ? 1 : sideFri(-1) >= .9 ? -1 : 0; if (vil) tr.aktiv = true; }
      } else if (tr.aktiv && paaVej) vil = paaVej; // ved at standse eller sætte i gang: bliv, hvor den er
    }
    if (!vil || staa) tr.aktiv = false; tr.vil = vil;
    if (vil) { if (!paaVej) { tr.side = vil; tr.b = b; } tr.staa = staa; tr.d = Math.min(1, tr.d + dt / DOK); }
    else if (tr.d > 0) { tr.d = 0; tr.side = 0; tr.gx = tr.x; tr.gy = tr.y; tr.ga = tr.a; tr.gv = Math.min(tr.v, m.v); } // færdig eller afbrudt: herfra kører den selv om bag mejetærskeren igen
    // 2. sådan kører den, når den følger efter i sporet. Den har en venderadius, og ligger sporet bag den, venter den, til mejetærskeren er kørt forbi
    let aT = tr.ga, vT = 0; const p = sporPunkt(AFST * w), naer = Math.max(0, (Math.hypot(m.x - tr.gx, m.y - tr.gy) - 1.45 * w) * 4);
    if (p) {
      const dx = p[0] - tr.gx, dy = p[1] - tr.gy, d = Math.hypot(dx, dy); if (d > .2 * w) aT = Math.atan2(dy, dx); const fejl = Math.abs(vinkel(aT - tr.ga));
      vT = clamp((d - .15 * w) * 3, 0, VT * w); if (fejl > 1.75 && d < 3.2 * w) vT = 0; else if (fejl > .5 && d > .4 * w) vT = Math.max(vT, .9 * w);
      vT = Math.min(vT, naer);
    }
    tr.gv += clamp(vT - tr.gv, -9 * w * dt, 5.5 * w * dt);
    const wm = tr.gv / (3.4 * u); tr.ga = vinkel(tr.ga + clamp(vinkel(aT - tr.ga), -wm * dt, wm * dt));
    tr.gx += Math.cos(tr.ga) * tr.gv * dt; tr.gy += Math.sin(tr.ga) * tr.gv * dt;
    // kommer mejetærskeren for tæt på, trækker traktoren til side
    if (!tr.d) for (const f of [3.4, -1.6]) { const cx = m.x + f * co * u, cy = m.y + f * si * u; for (const [px, py, rr] of [[tr.gx, tr.gy, 5.2], [tr.vx, tr.vy, 5.6]]) { const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) || 1; if (d < rr * u) { const skub = Math.min(rr * u - d, 3 * w * dt); tr.gx += dx / d * skub; tr.gy += dy / d * skub; } } }
    tr.gx = clamp(tr.gx, .25 * w, gw - .25 * w); tr.gy = clamp(tr.gy, .2 * w, gh + .95 * w);
    // 3. op på siden: fra sporet og hen på pladsen, først ud til siden og så frem
    let x = tr.gx, y = tr.gy;
    if (tr.d > 0) { const q = sidePlads(tr.side, tr.b), ex = q.x - tr.gx, ey = q.y - tr.gy, ef = ex * co + ey * si, ev = ex * si - ey * co, e1 = blid(tr.d), e2 = blid(Math.min(1, tr.d * 1.7)); x += co * ef * e1 + si * ev * e2; y += si * ef * e1 - co * ev * e2; }
    const dx = x - tr.x, dy = y - tr.y, ds = Math.hypot(dx, dy); tr.v = lerp(tr.v, ds / Math.max(dt, .004), Math.min(1, dt * 10));
    let aM = tr.ga; if (tr.d > 0) { aM = ds > .04 * u && Math.cos(Math.atan2(dy, dx) - tr.a) > -.2 ? Math.atan2(dy, dx) : tr.a; if (tr.d > .8) aM += vinkel(m.a - aM) * (tr.d - .8) / .2; }
    tr.a = tr.d > 0 ? vinkel(tr.a + clamp(vinkel(aM - tr.a), -5 * dt, 5 * dt)) : tr.ga; tr.x = x; tr.y = y;
    // vognen trækkes efter krogen. Når traktoren er helt på plads, rettes vognen ind, så den står under røret
    const hx = tr.x - Math.cos(tr.a) * KROG * u, hy = tr.y - Math.sin(tr.a) * KROG * u; let ax = hx - tr.ax, ay = hy - tr.ay, l = Math.hypot(ax, ay) || 1; tr.ax = hx - ax / l * STANG * u; tr.ay = hy - ay / l * STANG * u;
    if (tr.d >= 1) { const q = Math.min(1, dt * (tr.staa ? 6 : 3)); tr.ax = lerp(tr.ax, hx - co * STANG * u, q); tr.ay = lerp(tr.ay, hy - si * STANG * u, q); }
    ax = hx - tr.ax; ay = hy - tr.ay; l = Math.hypot(ax, ay) || 1; tr.va = Math.atan2(ay, ax); tr.vx = tr.ax + ax / l * .6 * u; tr.vy = tr.ay + ay / l * .6 * u;
    if (tr.v > 2) hjulspor(dt);
  }
  // Tømningen: røret sigter på vognen, når den er kommet op på siden, og kornet løber, så længe tuden er over vognen
  function roerEnde() { const q = Math.min(1, Math.abs(roer) / 1.2), l = ROER * Math.cos(.12 * q); return [RX - Math.cos(roer) * l, Math.sin(roer) * l, 3.95 + .55 * q]; }
  function toem(dt) {
    const co = Math.cos(m.a), si = Math.sin(m.a); toemPause -= dt;
    const dx = tr.vx - (m.x + RX * co * u), dy = tr.vy - (m.y + RX * si * u), df = (dx * co + dy * si) / u, dv = (dx * si - dy * co) / u, phi = Math.atan2(dv, -df), afst = Math.hypot(df, dv);
    const kan = S.tilstand === 'spil' && tr.vil && tr.d > .5 && tank > 0 && toemPause <= 0 && phi * tr.side > .8 && phi * tr.side < 2.4 && afst > 3.9 && afst < 7.5;
    roer += clamp((kan ? phi : 0) - roer, -4.4 * dt, 4.4 * dt);
    const e = roerEnde(), ex = m.x + (e[0] * co + e[1] * si) * u - tr.vx, ey = m.y + (e[0] * si - e[1] * co) * u - tr.vy, cv = Math.cos(tr.va), sv = Math.sin(tr.va);
    under = kan && Math.abs(roer - phi) < .1 && Math.abs(ex * cv + ey * sv) < 2.45 * u && Math.abs(-ex * sv + ey * cv) < 1.1 * u;
    const var_ = stroem; stroem = false;
    if (under) {
      const q = Math.min(tank, TANK / TOEM * dt); tank -= q; laesset += q; stroem = true; fuld = false; holdT = 0; vognHop = Math.max(vognHop, .35); visPct();
      if (!var_) { toemStille = tr.staa; S.tone(300, 0, .12, .03, 'triangle', 420); }
      if (tr.staa && m.v < .12 * w) m.hold = true; // holder man stille, bliver man holdende, til tanken er tom
      if (!rolig && Math.random() < dt * 40) draaber.push({ x: r(-.5, .5), t: 0, liv: r(.3, .5) });
      if (tank <= 1e-6) { tank = 0; m.hold = false; toemPause = .25; tr.aktiv = false; stat[toemStille ? 'stille' : 'fart']++; S.lyd('find'); S.fig[foerer()].jubel(false, .7); S.fig[makker()].jubel(!toemStille, toemStille ? .7 : 1.1); if (!toemStille) [784, 988, 1319].forEach((f, i) => S.tone(f, .12 + i * .08, .2, .04)); }
    } else if (var_ && tank > .1 * TANK && S.tilstand === 'spil') { // strålen blev brudt, før tanken var tom: en sjat ryger ved siden af, og traktoren må op på siden igen
      toemPause = .8; stat.spild++; S.fig[makker()].gys(.5); for (let i = 0; i < 4; i++) spild(m.x + (e[0] * co + e[1] * si) * u, m.y + (e[0] * si - e[1] * co) * u);
    }
    if (m.hold && !stroem && (holdT += dt) > .6) m.hold = false;
  }
  // korn, der ryger ved siden af vognen, ligger på jorden
  function spild(x, y) { const c = halmC.getContext('2d'); c.setTransform(dq, 0, 0, dq * K, 0, 0); c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 2; i++) { c.fillStyle = valg(['rgba(240,200,90,.8)', 'rgba(226,178,64,.75)']); c.beginPath(); c.ellipse(x + r(-.9, .9) * u, y + r(-.9, .9) * u, r(.3, .6) * u, r(.2, .4) * u, r(0, 3), 0, 7); c.fill(); } plet(x, y, 1.8 * u); }
  // traktorens hjulspor: svage i stubben, og tydelige, hvis den må ud i kornet
  function hjulspor(dt) {
    trSporL += tr.v * dt; if (trSporL < .45 * u) return; trSporL = 0; const co = Math.cos(tr.a), si = Math.sin(tr.a);
    for (const side of [-1.05, 1.05]) { const x = tr.x - co * u + si * side * u, y = tr.y - si * u - co * side * u, iKorn = staar(x, y), c = (iKorn ? kornT : halmC).getContext('2d'); if (y > gh) continue; c.setTransform(dq, 0, 0, dq * K, 0, 0); c.globalCompositeOperation = iKorn ? 'source-atop' : 'source-over'; c.fillStyle = iKorn ? 'rgba(96,66,14,.5)' : 'rgba(96,70,26,.12)'; c.beginPath(); c.arc(x, y, .36 * u, 0, 7); c.fill(); }
    plet(tr.x - co * u, tr.y - si * u, 1.7 * u);
  }

  // ---------- Et skridt i tiden
  function vejret(dt) {
    uvejr = clamp((REGN + VARSEL - tid) / (REGN + VARSEL), 0, 1) ** .8;
    if (tid < REGN + VARSEL && !sagt.regn) { sagt.regn = 1; sig(t.regn, 3.4); S.fig[makker()].gys(.8); torden(.6); }
    front = tid >= REGN ? -.3 * w - (tid - REGN) / VARSEL * .5 * W : lerp(-.3 * w, gw + .3 * w, Math.min(1, (REGN - tid) / (REGN - TOERT)));
    if (front > 0) vaad(front);
    for (const s of [REGN, 9, 3]) if (tid < s && !sagt['lyn' + s]) { sagt['lyn' + s] = 1; lyn = 1; torden(s === REGN ? .8 : 1); S.fig[foerer()].gys(.6); if (s === 3) for (const d of dyr) if (d.tilstand === 'skjult') flygt(d, 1, r(-.35, .35)); }
    // de sidste sekunder: er der korn i tanken, dytter traktoren, så man husker at få det med
    if (tid < 7 && tank > .15 * TANK && !stroem && !tr.d && S.ur - sidsteT > 2.2) { sidsteT = S.ur; dyt(); }
  }
  function trin(dt) {
    if (S.tilstand === 'spil') {
      if (tid > 0) { tid = Math.max(0, tid - dt); const s = Math.ceil(tid); if (s !== sidstTal) { elTid.textContent = s; elTid.parentNode.classList.toggle('knap', s <= 10 && s > 0); if (s <= 5 && s > 0) S.lyd('tik'); sidstTal = s; } }
      vejret(dt); styr(dt); hoest(dt); traktor(dt); toem(dt);
      if (!faerge && TID - tid > 5 && S.har(['faerge'])) { faerge = { x: -.12 }; S.lyd('horn'); }
      // slut: tiden er gået, eller der er ikke mere tørt korn, og tanken er tom. Er tanken helt fuld, eller holder man stille, og traktoren er ved at tømme, når den det lige.
      // Kører man stadig med en halvfuld tank, når tiden er gået, kommer det korn ikke med
      const tilbage = antal - skaaret - vaadtN, faa = tilbage <= antal * .012, alt = faa && !stroem && (tank <= 0 || pct() >= 100);
      if (alt || (tid <= 0 && (!(tank > 0 && (stroem || fuld || (tr.vil && tr.staa))) || (ekstra += dt) > 4.2))) { const p = pct(); S.tilstand = 'slutter'; efter = p >= 100 ? 1.5 : 2.3; if (tid <= 0) { uvejr = 1; lyn = 1; torden(1); front = gw + w; vaad(front); } S.lyd(p >= 100 ? 'stor' : 'slut'); S.fig.a.jubel(true, 1.4); S.fig.l.jubel(true, 1.4); S.fig.a.peg = S.fig.l.peg = null; }
    } else if (S.tilstand === 'slutter') { m.v = lerp(m.v, 0, Math.min(1, dt * 6)); tr.v = lerp(tr.v, 0, Math.min(1, dt * 6)); roer += clamp(-roer, -3 * dt, 3 * dt); stroem = false; if (tid < REGN && front < gw + w) { front = Math.min(gw + w, Math.max(front, 0) + gw * dt / 1.1); vaad(front); uvejr = Math.min(1, uvejr + dt); } if ((efter -= dt) < 0) faerdig(); } // sluttede man før tid i regnvejr, når regnen resten af marken nu
    if (faerge) faerge.x += dt / 50; lyn = Math.max(0, lyn - dt * 2.6);
    vognHop = Math.max(0, vognHop - dt * 3);
    for (const d of dyr) dyrTrin(d, dt); dyr = dyr.filter(d => d.tilstand !== 'vaek');
    for (const q of stoev) { q.t += dt / q.liv; q.x += q.vx * dt; q.y += q.vy * dt; } stoev = stoev.filter(q => q.t < 1);
    for (const q of draaber) { q.t += dt / q.liv; } draaber = draaber.filter(q => q.t < 1);
    // øjnene følger mejetærskeren, og makkeren peger på vognen, mens den tømmer i fart, og når tanken skal tømmes i sidste øjeblik
    const mp = [sx(m.x), sy(m.y)], haster = S.tilstand === 'spil' && tid < 7 && tank > .15 * TANK;
    for (const n of ['a', 'l']) { const g = S.fig[n]; if (n === foerer()) { g.kig = stroem ? [Math.sin(m.a) * tr.side * .8, -Math.cos(m.a) * tr.side * .6] : [Math.cos(m.a) * .8, Math.sin(m.a) * .6]; continue; } const p = plads(n), dx = mp[0] - p[0], dy = mp[1] - (p[1] - 600 * p[2]), l = Math.hypot(dx, dy) || 1; g.kig = [dx / l, dy / l]; g.peg = S.tilstand === 'spil' && ((stroem && !toemStille) || haster) ? [sx(tr.vx), sy(tr.vy) - 2 * u] : null; }
  }
  // Dyrene pisker ud af kornet i god tid og løber i sikkerhed. Man skal ikke bremse for dem
  function flygt(d, vx, vy) { const l = Math.hypot(vx, vy) || 1; d.vx = vx / l; d.vy = vy / l; d.tilstand = 'op'; d.t = 0; if (S.tilstand === 'spil') S.lyd('kast'); }
  function dyrTrin(d, dt) {
    d.t += dt;
    if (d.tilstand === 'skjult') {
      const dx = d.x - m.x, dy = d.y - m.y, fx = Math.cos(m.a), fy = Math.sin(m.a), fr = dx * fx + dy * fy, si = -dx * fy + dy * fx;
      if (m.v > .2 * w && fr > 0 && fr < 2.3 * w && Math.abs(si) < 1.0 * w) { const v = Math.atan2(dy, dx) + (si >= 0 ? .7 : -.7); flygt(d, Math.cos(v), Math.sin(v)); if (!sagt.dyr) { sagt.dyr = 1; S.fig[foerer()].gys(.4); } } // mejetærskeren nærmer sig: væk til siden
      else if (!staar(d.x, d.y)) { const v = Math.atan2(dy, dx) + r(-.4, .4); flygt(d, Math.cos(v), Math.sin(v)); } // kornet omkring den er væk
      else if (front > d.x - .5 * w) flygt(d, 1, r(-.3, .3)); // regnen kommer: væk fra den
    } else if (d.tilstand === 'op' && d.t > .32) { d.tilstand = 'loeb'; d.t = 0; }
    else if (d.tilstand === 'loeb') { const f = (d.slags === 'hare' ? 4.2 : 3.6) * w; d.x += d.vx * f * dt; d.y += d.vy * f * dt; if (d.x < -w || d.x > gw + w || d.y < -.3 * w || d.y > gh + .9 * w) d.h -= dt * 3.5; if (d.h <= 0) d.tilstand = 'vaek'; }
  }
  // halm og hjulspor bag mejetærskeren, og avner i luften. I en lige bane står avnerne som en fane efter den
  function spor(dt) {
    sporL += m.v * dt; if (sporL < .32 * u) return; sporL = 0;
    const c = halmC.getContext('2d'), fx = Math.cos(m.a), fy = Math.sin(m.a); c.setTransform(dq, 0, 0, dq * K, 0, 0); c.globalCompositeOperation = 'source-over';
    for (const si of [-1.55, 1.55]) { c.fillStyle = 'rgba(96,70,26,.16)'; c.beginPath(); c.arc(m.x + .9 * u * fx + fy * si * u, m.y + .9 * u * fy - fx * si * u, .42 * u, 0, 7); c.fill(); }
    const bx = m.x - 4.3 * u * fx, by = m.y - 4.3 * u * fy; plet(m.x + .9 * u * fx, m.y + .9 * u * fy, 2.2 * u); plet(bx, by, 2.4 * u); for (let i = 0; i < 3; i++) { const a = r(0, 3.2), x = bx + r(-.9, .9) * u, y = by + r(-.9, .9) * u; c.fillStyle = valg(['rgba(246,226,160,.62)', 'rgba(232,206,134,.58)', 'rgba(206,176,104,.5)']); c.beginPath(); c.ellipse(x, y, r(.5, 1.0) * u, r(.14, .24) * u, a, 0, 7); c.fill(); }
    if (!rolig) for (let i = 0, n = 2 + Math.round(m.lige * 3); i < n; i++) stoev.push({ x: sx(bx) + r(-1, 1) * u, y: sy(by) - 1.6 * u, vx: -fx * r(.5, 2 + m.lige * 3) * u + r(-1, 1) * u + uvejr * 3 * u, vy: -r(1, 3) * u, t: 0, liv: r(.6, 1.1 + m.lige * .5), s: r(.5, 1.1 + m.lige * .4) });
  }
  const torden = v => { S.tone(95, 0, .35, .12 * v, 'triangle', 50); S.tone(62, .12, 1.2, .14 * v, 'triangle', 36); S.tone(48, .5, 1.4, .1 * v, 'sine', 30); };
  function faerdig() {
    const p = pct(), ae = p >= TRE ? 3 : p >= TO ? 2 : 1, hel = p >= 100, foer = Math.round(tid - REGN), mere = ae < 3 ? ' ' + t.mere[ae - 1].replace('{n}', ae === 1 ? TO : TRE) : '';
    S.slut(t.slut[hel ? 3 : ae - 1], hel && foer >= 1 ? t.hel(foer) : t.del(p) + (tank > .02 ? ' ' + t.rest : '') + mere, t.fakta[faktaNr % 3], { aebler: ae, kilde: KILDER[faktaNr % 3] }); faktaNr++;
  }

  // ---------- Tegn
  // et punkt på mejetærskeren (frem, til venstre, op, i meter) på skærmen
  const paa = (f, v, op) => { const co = Math.cos(m.a), si = Math.sin(m.a); return [sx(m.x + (f * co + v * si) * u), sy(m.y + (f * si - v * co) * u) - op * u * CZ]; };
  const felt = a => ((Math.round(-a / TAU * 32) % 32) + 32) % 32; // hvilket af de 32 billeder passer til retningen
  const iGang = () => S.tilstand === 'spil' && !S.pause;
  function tegnMej(c) {
    const x = sx(m.x), y = sy(m.y), ryst = !rolig && iGang() && m.v > 2 ? Math.sin(S.ur * 34) * u * (.03 + .03 * m.lige) : 0, i = felt(m.a);
    c.drawImage(B.mej, (i % 8) * MC, (i >> 3) * MC, MC, MC, x - 6.8 * u, y - .964 * u - 6.8 * u + ryst, 13.6 * u, 13.6 * u);
    // kornet i tanken vokser, til den er fuld
    const f = clamp(tank / TANK, 0, 1);
    if (f > .03) {
      const st = .5 + .5 * f, [hx, hy] = paa(-.75, 0, 3.36), puls = fuld && !rolig ? 1 + Math.sin(S.ur * 7) * .05 : 1;
      for (const [op, kx, farve] of [[0, 1, '#b98524'], [.3 * f, .86, '#e3b040'], [.52 * f, .56, '#f2cd6a']]) { c.save(); c.translate(hx, hy - op * u + ryst); c.scale(1, K); c.rotate(m.a); c.fillStyle = farve; c.beginPath(); c.ellipse(0, 0, 1.5 * u * st * kx * puls, .98 * u * st * kx * puls, 0, 0, 7); c.fill(); c.restore(); }
    }
    // lampen blinker, når tanken er fuld, og hurtigt, når den skal tømmes i sidste øjeblik
    if ((fuld || (S.tilstand === 'spil' && tid < 7 && tank > .15 * TANK && !stroem)) && (rolig || Math.sin(S.ur * (fuld ? 9 : 16)) > 0)) { const [bx, by] = paa(1.25, -.7, 3.7), g = c.createRadialGradient(bx, by, 0, bx, by, 1.5 * u); g.addColorStop(0, 'rgba(255,170,40,.95)'); g.addColorStop(.3, 'rgba(255,150,30,.5)'); g.addColorStop(1, 'rgba(255,150,30,0)'); c.fillStyle = g; c.fillRect(bx - 1.5 * u, by - 1.5 * u, 3 * u, 3 * u); }
    const n = foerer(); if (n) { const [gx, gy] = paa(2.1, 0, 2.7); S.fig[n].tegn(c, gx, gy + ryst, 2.15 * u / 644); }
  }
  // Tømmerøret ligger bagud hen over tanken og svinger ud og sigter på vognen (roer er vinklen: 0 inde, plus til venstre, minus til højre)
  function tegnRoer(c) {
    const p0 = paa(RX, 0, 3.74), e = roerEnde(), p1 = paa(...e), dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, op = ny < 0 ? 1 : -1;
    c.lineCap = 'round';
    c.strokeStyle = '#8f6a10'; c.lineWidth = .56 * u; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
    c.strokeStyle = '#f2b81e'; c.lineWidth = .42 * u; c.stroke();
    c.strokeStyle = 'rgba(255,236,150,.75)'; c.lineWidth = .1 * u; c.beginPath(); c.moveTo(p0[0] + nx * op * .1 * u, p0[1] + ny * op * .1 * u); c.lineTo(p1[0] + nx * op * .1 * u, p1[1] + ny * op * .1 * u); c.stroke();
    c.strokeStyle = '#23262a'; c.lineWidth = .5 * u; c.lineCap = 'butt'; c.beginPath(); c.moveTo(p1[0], p1[1] - .08 * u); c.lineTo(p1[0], p1[1] + .42 * u); c.stroke(); // tuden peger ned
    c.fillStyle = '#d99a12'; c.beginPath(); c.arc(p0[0], p0[1], .32 * u, 0, 7); c.fill();
    if (stroem) { // kornet løber ned i vognen, eller ved siden af
      const ty = p1[1] + .4 * u, by = under ? sy(tr.vy) - 2.1 * u * CZ : p1[1] + e[2] * u * CZ, g = c.createLinearGradient(0, ty, 0, by); g.addColorStop(0, '#f6d77a'); g.addColorStop(1, '#dca83a'); c.strokeStyle = g; c.lineCap = 'round'; c.lineWidth = .58 * u;
      c.beginPath(); c.moveTo(p1[0], ty); c.lineTo(p1[0] + (rolig ? 0 : Math.sin(S.ur * 30) * .05 * u), by); c.stroke();
      c.fillStyle = '#f6d77a'; for (const q of draaber) { c.globalAlpha = 1 - q.t; c.beginPath(); c.arc(p1[0] + q.x * u * (1 + q.t * 2), by - Math.sin(q.t * Math.PI) * .7 * u, .14 * u, 0, 7); c.fill(); } c.globalAlpha = 1;
    }
  }
  function tegnTraktor(c) { const i = felt(tr.a), x = sx(tr.x), y = sy(tr.y), ryst = !rolig && iGang() && tr.v > 2 ? Math.sin(S.ur * 29) * u * .03 : 0; c.drawImage(B.trak, (i % 8) * TC, (i >> 3) * TC, TC, TC, x + .1 * u - 3.8 * u, y - 1.3 * CZ * u - 3.8 * u + ryst, 7.6 * u, 7.6 * u); }
  function tegnVogn(c) {
    const i = felt(tr.va), x = sx(tr.vx), y = sy(tr.vy) - (rolig ? 0 : Math.sin(vognHop * 9) * vognHop * u * .12), trin = laesset < .03 ? 0 : laesset < .5 ? 1 : 2;
    c.drawImage(B.vogn, (i % 8) * VC, (i >> 3) * VC, VC, VC, x - 4.3 * u, y - 1.3 * CZ * u - 4.3 * u, 8.6 * u, 8.6 * u);
    if (trin && S.har(['vognkorn'])) c.drawImage(B.vognkorn, (i % 8) * VC, ((i >> 3) + (trin - 1) * 4) * VC, VC, VC, x - 4.3 * u, y - 1.3 * CZ * u - 4.3 * u, 8.6 * u, 8.6 * u); // kornet ligger i et ark for sig: halv og fuld
  }
  // trækstangen mellem traktor og vogn
  function tegnStang(c) { const co = Math.cos(tr.va), si = Math.sin(tr.va), a = [sx(tr.x - Math.cos(tr.a) * KROG * u), sy(tr.y - Math.sin(tr.a) * KROG * u) - .95 * u * CZ], b = [sx(tr.vx + co * 2.6 * u), sy(tr.vy + si * 2.6 * u) - .95 * u * CZ]; c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = .2 * u; c.beginPath(); c.moveTo(a[0] + .5 * u, a[1] + .72 * u); c.lineTo(b[0] + .5 * u, b[1] + .72 * u); c.stroke(); c.strokeStyle = '#5b6166'; c.lineWidth = .2 * u; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  function tegnDyr(c, d) {
    const hare = d.slags === 'hare', cs = (hare ? 3.3 : 4.2) * u * DS, x = sx(d.x), y = sy(d.y), venstre = d.vx < 0; let felt = 0, ned = 0, hop = 0;
    if (d.tilstand === 'skjult') ned = (hare ? 1.15 : .95) * u * DS - (rolig ? 0 : Math.max(0, Math.sin(d.t * 1.3)) ** 8 * .3 * u * DS); // kigger op en gang imellem
    else if (d.tilstand === 'op') hop = Math.sin(Math.min(1, d.t / .32) * Math.PI) * 1.2 * u * DS;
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
    startpile(c); tegnStang(c);
    // det, der står længst væk, tegnes først
    const ting = dyr.map(d => [d.y, () => tegnDyr(c, d)]); ting.push([m.y, () => tegnMej(c)], [tr.y, () => tegnTraktor(c)], [tr.vy, () => tegnVogn(c)]); ting.sort((a, b) => a[0] - b[0]); for (const q of ting) q[1]();
    tegnRoer(c); fartstriber(c);
    for (const q of stoev) { c.fillStyle = `rgba(250,236,186,${.5 * (1 - q.t)})`; c.beginPath(); c.arc(q.x, q.y, (.25 + q.t * .5) * u * q.s, 0, 7); c.fill(); }
    // hvor musen peger hen
    if (peg && peg.mus && S.tilstand === 'spil' && !m.hold) { c.strokeStyle = 'rgba(251,248,241,.75)'; c.lineWidth = 2; c.beginPath(); c.ellipse(sx(peg.x), sy(peg.y), .2 * w, .2 * w * K, 0, 0, 7); c.stroke(); }
    vejr(c);
    for (const n of ['a', 'l']) if (n !== foerer()) { const p = plads(n); S.fig[n].tegn(c, ...p); }
  }
  // De første sekunder viser tre pile, hvilken vej den første bane går
  function startpile(c) {
    if (S.tilstand !== 'spil' || !m) return; const t0 = TID - tid, a = Math.min(1, t0 * 3, (5.5 - t0) / 1.2, 1.6 - Math.hypot(m.x - m.x0, m.y - m.y0) / (1.2 * w)); if (a <= 0) return;
    const fx = Math.cos(m.a), fy = Math.sin(m.a); c.lineCap = c.lineJoin = 'round'; c.lineWidth = Math.max(3, .42 * u);
    for (let i = 0; i < 3; i++) { const f = 8.2 + i * 2.7, puls = rolig ? .8 : .45 + .55 * Math.max(0, Math.sin(S.ur * 5.5 - i * .9)), p = (df, v) => [sx(m.x + ((f + df) * fx + v * fy) * u), sy(m.y + ((f + df) * fy - v * fx) * u) - hh]; c.beginPath(); c.moveTo(...p(-1.1, 1.7)); c.lineTo(...p(0, 0)); c.lineTo(...p(-1.1, -1.7)); c.strokeStyle = `rgba(92,62,12,${(a * puls * .45).toFixed(3)})`; c.lineWidth = Math.max(5, .62 * u); c.stroke(); c.strokeStyle = `rgba(255,253,240,${(a * puls).toFixed(3)})`; c.lineWidth = Math.max(3, .4 * u); c.stroke(); }
  }
  // I en lige bane står luften i striber langs mejetærskeren, og der ryger strå op fra skærebordet
  function fartstriber(c) {
    if (m.lige < .2 || m.v < .8 * w || rolig || !iGang()) return; const fx = Math.cos(m.a), fy = Math.sin(m.a), st = glid(m.lige); c.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const side = i % 2 ? 1 : -1, v = side * (2.3 + (i >> 1) * .75), t0 = (S.ur * (1.6 + (i % 3) * .35) + i * .23) % 1, f0 = 4.5 - t0 * 13, l = (2 + 4.5 * st) * (1 - t0 * .4), op = 1.2 + (i % 3) * .7, a = [sx(m.x + (f0 * fx + v * fy) * u), sy(m.y + (f0 * fy - v * fx) * u) - op * u * CZ], b = [sx(m.x + ((f0 - l) * fx + v * fy) * u), sy(m.y + ((f0 - l) * fy - v * fx) * u) - op * u * CZ]; c.strokeStyle = `rgba(255,252,236,${(.55 * st * Math.sin(Math.PI * t0)).toFixed(3)})`; c.lineWidth = Math.max(1.4, .13 * u); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    if (klip > 0) { c.strokeStyle = 'rgba(246,216,120,.9)'; c.lineWidth = Math.max(1.2, .1 * u); for (let i = 0; i < 9; i++) { const t0 = (S.ur * 2.3 + i * .37) % 1, v = ((i * 2.71) % 6.2) - 3.1, f = 4.6 - t0 * 2.2 * st, h = Math.sin(t0 * Math.PI) * (1 + (i % 3) * .5) * st + .8, x = sx(m.x + (f * fx + v * fy) * u), y = sy(m.y + (f * fy - v * fx) * u) - h * u; c.globalAlpha = 1 - t0; c.beginPath(); c.moveTo(x, y); c.lineTo(x - fx * .5 * u + .15 * u, y - .3 * u); c.stroke(); } c.globalAlpha = 1; }
  }
  // Regnen trækker ind fra venstre: mørke skyer over himlen, og en skarp kant hen over marken, hvor regnen er nået til. Bag kanten er alt vådt
  function vejr(c) {
    if (uvejr <= 0 && lyn <= 0) return;
    const q = tilf(23), tt = rolig ? 0 : S.ur, fr = Math.min(front, W + 40);
    if (!banke || banke.n !== W + '/' + BH) { // skybanken tegnes én gang: tæt og mørk bagtil, løse totter forrest
      const bw = Math.ceil(W * 1.6), bh = Math.ceil(hz * 1.08), l = document.createElement('canvas'), g = l.getContext('2d'); l.width = bw; l.height = bh; banke = l; banke.n = W + '/' + BH;
      const tot = (x, y, b, f, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, b); gr.addColorStop(0, `rgba(${f},${a})`); gr.addColorStop(.55, `rgba(${f},${a * .7})`); gr.addColorStop(1, `rgba(${f},0)`); g.fillStyle = gr; g.fillRect(x - b, y - b, b * 2, b * 2); };
      const gr = g.createLinearGradient(0, 0, bw, 0); gr.addColorStop(0, 'rgba(56,66,90,.95)'); gr.addColorStop(.62, 'rgba(64,74,98,.9)'); gr.addColorStop(.86, 'rgba(60,70,92,0)'); g.fillStyle = gr; g.fillRect(0, 0, bw, bh);
      for (let i = 0; i < 90; i++) { const dyb = q() ** 1.5, x = bw * (1 - dyb * .5) - bh * .3, b = bh * (.22 + q() * .3) * (.6 + dyb * 1.2); tot(x, bh * (.05 + q() * (.3 + dyb)), b, '70,80,104', .78); if (i % 3 === 0) tot(x + b * .2, bh * (.02 + q() * .25), b * .6, '132,142,164', .3); }
      const ned = g.createLinearGradient(0, bh * .6, 0, bh); ned.addColorStop(0, 'rgba(0,0,0,0)'); ned.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = ned; g.fillRect(0, bh * .6, bw, bh * .4);
    }
    // skyerne er lidt foran regnen
    c.drawImage(banke, Math.round(fr + W * .16 - banke.width + hz * .3 + Math.sin(tt * .3) * 4), 0);
    c.fillStyle = `rgba(28,38,62,${(.26 * uvejr).toFixed(3)})`; c.fillRect(0, 0, W, H);
    if (fr > 0) {
      // bag kanten er der mørkt og vådt
      c.fillStyle = 'rgba(16,26,50,.3)'; c.fillRect(0, hz, fr, H - hz);
      // regnen: tæt lige bag kanten
      const n = Math.round(Math.min(W, fr + 40) / 6); c.strokeStyle = 'rgba(214,228,246,.6)'; c.lineWidth = Math.max(1.3, W / 900); c.lineCap = 'butt'; c.beginPath();
      for (let i = 0; i < n; i++) { const x = fr - (((i * 97.3 + tt * 70) % (fr + 80))), y = ((i * 53.7 + tt * (540 + (i % 5) * 70)) % (H + 40)) - 20; if (y < hz * .5) continue; c.moveTo(x, y); c.lineTo(x - 5, y + 17); }
      for (let i = 0; i < 26; i++) { const x = fr - ((i * 37.1 + tt * 45) % Math.min(fr, .9 * w)), y = hz + ((i * 71.3 + tt * (600 + (i % 4) * 60)) % (H - hz + 30)) - 15; c.moveTo(x, y); c.lineTo(x - 5, y + 17); } c.stroke();
      // selve kanten: en lys stribe på jorden, og dråber, der slår op
      if (fr < W + 2) { const g = c.createLinearGradient(fr - .5 * w, 0, fr, 0); g.addColorStop(0, 'rgba(190,214,240,0)'); g.addColorStop(1, 'rgba(206,226,248,.34)'); c.fillStyle = g; c.fillRect(fr - .5 * w, FY - hh, .5 * w, H - FY + hh); c.fillStyle = 'rgba(236,244,255,.85)'; c.fillRect(fr - 1.5, FY - hh, 2.5, H - FY + hh);
        if (!rolig) { c.strokeStyle = 'rgba(236,244,255,.8)'; c.lineWidth = 1.2; for (let i = 0; i < 14; i++) { const ph = (tt * 3 + i * .37) % 1, y = FY + ((i * 61.7 + Math.floor(tt * 3 + i * .37) * 97) % (H - FY)), x = fr - 3 - (i % 5) * .07 * w; c.globalAlpha = 1 - ph; c.beginPath(); c.ellipse(x, y, (2 + ph * 7), (2 + ph * 7) * .45, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; } }
    }
    // lygterne tændes, når det bliver mørkt
    if (uvejr > .35 && S.tilstand !== 'slut') { const a = Math.min(1, (uvejr - .35) * 3), fx = Math.cos(m.a), fy = Math.sin(m.a); c.save(); c.globalCompositeOperation = 'lighter'; for (const [f, v, rr, st] of [[3.2, 1, 2.2, .5], [3.2, -1, 2.2, .5], [9, 0, 6.5, .2]]) { const x = sx(m.x + (f * fx + v * fy) * u), y = sy(m.y + (f * fy - v * fx) * u) - (f < 5 ? 3 * u * CZ : 0), g = c.createRadialGradient(x, y, 0, x, y, rr * u); g.addColorStop(0, `rgba(255,236,170,${(st * a).toFixed(3)})`); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.fillRect(x - rr * u, y - rr * u, rr * 2 * u, rr * 2 * u); } c.restore(); }
    if (lyn > 0 && !rolig) { c.fillStyle = `rgba(255,255,255,${(.5 * lyn * lyn).toFixed(3)})`; c.fillRect(0, 0, W, H); }
  }

  // ---------- Styring: finger, mus og taster
  const saetPeg = e => { const p = S.punkt(e); peg = { x: clamp(p[0], -.1 * w, gw + .1 * w), y: clamp((p[1] - FY) / K, -.1 * w, gh + .6 * w), mus: e.pointerType === 'mouse' }; };
  S.ler.addEventListener('pointerdown', e => { if (S.pause || S.tilstand !== 'spil') return; if (e.pointerType === 'mouse') bremse = true; else { e.preventDefault(); finger = true; } saetPeg(e); try { S.ler.setPointerCapture(e.pointerId); } catch (f) {} });
  S.ler.addEventListener('pointermove', e => { if (S.tilstand !== 'spil') return; if (e.pointerType === 'mouse' || finger) saetPeg(e); });
  const slip = e => { if (e.pointerType === 'mouse') bremse = false; else { finger = false; peg = null; } };
  S.ler.addEventListener('pointerup', slip); S.ler.addEventListener('pointercancel', slip); S.ler.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !bremse) peg = null; });
  const TAST = { ArrowLeft: 'v', ArrowRight: 'h', ArrowUp: 'o', ArrowDown: 'n', a: 'v', d: 'h', w: 'o', s: 'n', ' ': 's' }; // mellemrum og museknappen holder igen
  addEventListener('keydown', e => { const q = TAST[e.key]; if (!q || S.tilstand !== 'spil' || e.metaKey || e.ctrlKey || e.altKey) return; if (q === 's') bremse = true; else taster.add(q); e.preventDefault(); });
  addEventListener('keyup', e => { const q = TAST[e.key]; if (q === 's') { bremse = false; if (S.tilstand === 'spil') e.preventDefault(); } else if (q) taster.delete(q); }); addEventListener('blur', () => { taster.clear(); bremse = false; });
  // Til prøvespillerne (project-files spilunivers/hoest/kilde/bot2.js): ?proeve giver window.__hoest
  if (/[?&]proeve/.test(location.search)) window.__hoest = {
    get s() { return { W, H, gw, gh, w, u, FY, K, tid, tank: tank / TANK, fuld, pct: pct(), laesset, skaaret: skaaret / antal, vaadt: vaadtN / antal, spildt: 0, front, m: { x: m.x, y: m.y, a: m.a, v: m.v / w, lige: m.lige, fyld: m.fyld, kant: m.kant, hold: m.hold, spaerret: m.spaerret, stille: m.stille }, tr: { x: tr.x, y: tr.y, a: tr.a, side: tr.side, d: tr.d, staa: tr.staa, vx: tr.vx, vy: tr.vy, va: tr.va }, roer, stroem, under, tilstand: S.tilstand, stat, kol, rk }; },
    celler: () => celler, staar, peg: (x, y) => { peg = x === null ? null : { x, y }; finger = x !== null; }, frem: dt => { S.ur += dt; trin(dt); }, S
  };
  S.koer(['hoest/mej', 'hoest/trak', 'hoest/vogn', 'hoest/dyr', 'hoest/korn', 'hoest/stub', 'hoest/graes', 'hoest/siv', 'hoest/oe'], ['hoest/vognkorn', 'hoest/faerge']);
})();
