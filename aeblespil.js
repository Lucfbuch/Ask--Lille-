// "Grib æblerne": spillet med Askør og Lilleør på aeblespil.html (da/en/de). Beskrivelse i HANDOVER.md.
// Figurerne er klippet i led (images/spil/askoer.webp og lilleoer.webp) og bevæges herfra: fødderne står fast på jorden,
// mens kroppen flytter sig, og hoved, blad, fletninger og kurv følger efter. Intet bliver gemt på enheden.
(() => {
  const boks = document.querySelector('.spil');
  if (!boks) return;
  const RIG = {"a":{"lag":{"hoved":[0,0,322,269,72,40],"benV":[324,0,115,233,166,860],"benH":[441,0,117,233,388,860],"arm":[560,0,84,232,540,526],"krop":[0,271,205,211,184,500],"vink":[207,271,129,158,-2,456],"blad":[338,271,130,63,102,-2]},"h":1318,"akse":393,"skulder":[592,600],"haand":[640,925],"vinkled":[222,640],"hofte":885,"knae":1085,"saal":1312,"hals":[395,560],"blad":[352,56],"ojne":[[[285.1,392.1],[286.5,379.1],[293.2,364.3],[304.0,356.2],[316.2,354.8],[328.3,359.7],[336.4,371.0],[340.2,385.0],[331.0,388.8],[309.4,389.9]],[[430.4,366.7],[431.4,353.5],[437.7,338.6],[445.8,329.2],[456.6,325.1],[468.7,329.2],[476.8,340.0],[481.1,350.5],[466.0,353.5],[449.8,360.7],[439.0,367.8]]],"iris":[[321.6,374.2,17.5],[456.6,343.5,19]],"mund":[[313.5,438.0],[331.0,448.0],[358.0,456.9],[385.0,457.9],[412.0,453.4],[439.0,445.3],[466.0,429.1],[487.6,406.6]],"hud":"#dc9a78"},"l":{"lag":{"hoved":[0,0,302,249,-2,18],"benV":[304,0,110,220,98,804],"benH":[416,0,109,220,312,804],"arm":[527,0,93,206,438,510],"krop":[0,251,192,190,132,464],"vink":[194,251,108,157,460,392],"fletH":[304,251,50,132,428,386],"fletV":[356,251,63,127,68,392],"blad":[421,251,134,80,8,-2]},"h":1239,"akse":318.2,"skulder":[490.2,575.6],"haand":[552.2,859.9],"vinkled":[485.5,585],"hofte":819,"knae":1024.9,"saal":1230.8,"hals":[318.2,505.4],"blad":[264.4,49.1],"ojne":[[[215.0,348.0],[216.6,335.1],[224.5,324.0],[235.5,315.5],[248.2,314.6],[259.2,320.9],[267.1,333.5],[270.0,345.5],[251.3,347.1],[232.4,346.8]],[[354.0,330.0],[354.9,316.1],[358.7,301.9],[368.2,293.4],[384.0,291.8],[396.6,298.8],[405.5,309.8],[407.4,316.4],[390.3,318.3],[371.4,324.0]]],"iris":[[254.5,332.6,14.5],[390.3,306.0,14.5]],"mund":[[247.5,399.8],[267.1,407.7],[289.2,412.8],[311.3,413.4],[333.5,410.9],[355.6,403.0],[377.7,388.8],[395.1,373.6]],"hud":"#e0a07c","fletV":[146.2,403.6],"fletH":[479.7,397.8]}};
  const T = {
    da: { tid: 'Tid tilbage', greb: n => n === 1 ? 'Du greb 1 æble.' : `Du greb ${n} æbler.`, greb2: (a, b) => `Askør greb ${a}, og Lilleør greb ${b}.`, bedst: n => `Dit bedste indtil nu er ${n} point.`, rekord: 'Det er dit bedste indtil nu.', point: 'point', lydTil: 'Slå lyden til', lydFra: 'Slå lyden fra' },
    en: { tid: 'Time left', greb: n => n === 1 ? 'You caught 1 apple.' : `You caught ${n} apples.`, greb2: (a, b) => `Askør caught ${a} and Lilleør caught ${b}.`, bedst: n => `Your best so far is ${n} points.`, rekord: 'That is your best so far.', point: 'points', lydTil: 'Turn sound on', lydFra: 'Turn sound off' },
    de: { tid: 'Verbleibende Zeit', greb: n => n === 1 ? 'Du hast 1 Apfel gefangen.' : `Du hast ${n} Äpfel gefangen.`, greb2: (a, b) => `Askør hat ${a} gefangen, Lilleør ${b}.`, bedst: n => `Dein bestes Ergebnis bisher: ${n} Punkte.`, rekord: 'Das ist dein bestes Ergebnis bisher.', point: 'Punkte', lydTil: 'Ton einschalten', lydFra: 'Ton ausschalten' }
  };
  const t = T[document.documentElement.lang] || T.da;
  const $ = q => boks.querySelector(q);
  const [bag, ler] = boks.querySelectorAll('canvas'), bc = bag.getContext('2d'), c = ler.getContext('2d');
  const startPanel = $('.spil-start'), slutPanel = $('.spil-slut'), pausePanel = $('.spil-pause'), hud = $('.spil-hud'), elPoint = $('.spil-point b'), elTid = $('.spil-tid b'), pauseKnap = $('.spil-pauseknap'), lydKnap = $('.spil-lyd');
  const rolig = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const TID = 60, VAERDI = { roed: 1, groen: 1, guld: 5, raadden: -3 };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, glid = x => x * x * (3 - 2 * x), r = (a, b) => a + Math.random() * (b - a);

  // ---------- Billeder
  const sti = document.currentScript.src.replace(/aeblespil\.js.*/, 'images/spil/');
  const B = {};
  const hent = Promise.all(['askoer', 'lilleoer', 'roed', 'groen', 'guld', 'raadden', 'kurv-bag', 'kurv-for', 'kvist', 'loev-bag', 'loev-for', 'graes', 'graes-for', 'plantage', 'blad0', 'blad1'].map(n => new Promise((ok, nej) => {
    const i = B[n] = new Image(); i.onload = ok; i.onerror = nej; i.src = sti + n + '.webp?v=' + (n === 'askoer' || n === 'lilleoer' ? 2 : 1);
  })));

  // ---------- Mål
  let W = 0, H = 0, G = 0, U = 0, dpr = 1, loev = 0, loevK = 1, bane = [0, 0], AE = 0;
  function maal() {
    const b = boks.getBoundingClientRect(), gW = W;
    W = Math.round(b.width); H = Math.round(b.height); dpr = Math.min(2, devicePixelRatio || 1);
    for (const k of [bag, ler]) { k.width = W * dpr; k.height = H * dpr; }
    const hoej = clamp(Math.min(H * .355, W * .58), 130, 310);
    U = hoej / 1318; G = H - clamp(H * .085, 34, 74); AE = 175 * U;
    loevK = clamp(H / 900, .55, .95); loev = 150 * loevK + (W < 700 ? 34 : 0);
    const bred = Math.min(W - 230 * U * 1.7, 1000); bane = [(W - bred) / 2, (W + bred) / 2];
    if (gW) for (const g of gnomer) { g.x = W / 2 + (g.x - gW / 2) * W / gW; g.til = clamp(g.til, -300, W + 300); }
    baggrund();
    if (tilstand === 'start') opstil(false);
  }
  function baggrund() {
    const k = bc; k.setTransform(dpr, 0, 0, dpr, 0, 0); k.imageSmoothingQuality = 'high';
    const p = B.plantage, top = G - H * .15, ph = top + H * .15, s = Math.max(ph / p.height, W / p.width * .82, W / p.width);
    const pw = p.width * s, x = clamp(W / 2 - pw * .345, W - pw, 0);
    k.fillStyle = '#dfe9ea'; k.fillRect(0, 0, W, H);
    k.drawImage(p, x, ph - p.height * s, pw, p.height * s);
    // græsset i forgrunden, med blød overgang op i billedet
    const gs = clamp(H / 900, .6, 1), gh = 460 * gs, lag = document.createElement('canvas'), l = lag.getContext('2d');
    lag.width = W * dpr; lag.height = (H - top + 30) * dpr; l.scale(dpr, dpr);
    for (let gx = -200 * gs; gx < W; gx += 1600 * gs) l.drawImage(B.graes, gx, 0, 1600 * gs + 1, gh);
    l.globalCompositeOperation = 'destination-in';
    let g = l.createLinearGradient(0, 48 * gs, 0, 48 * gs + H * .13); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); l.fillStyle = g; l.fillRect(0, 0, W, H);
    k.drawImage(lag, 0, top - 30, W, H - top + 30);
    g = k.createLinearGradient(0, 0, W * .7, H); g.addColorStop(0, 'rgba(255,240,200,.30)'); g.addColorStop(.6, 'rgba(255,240,200,0)'); k.fillStyle = g; k.fillRect(0, 0, W, H);
    // skygge fra trækronen
    g = k.createLinearGradient(0, 0, 0, loev * 1.8); g.addColorStop(0, 'rgba(22,44,20,.55)'); g.addColorStop(1, 'rgba(22,44,20,0)'); k.fillStyle = g; k.fillRect(0, 0, W, loev * 1.8);
  }

  // ---------- Askør og Lilleør
  const fjeder = (o, n, maal, stiv, daemp, dt) => { const v = n + 'v'; o[v] = (o[v] || 0) + ((maal - o[n]) * stiv - (o[v] || 0) * daemp) * dt; o[n] += o[v] * dt; };
  const formOejne = p => { const q = new Path2D(); const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = m(p[n - 1], p[0]); q.moveTo(...s); for (let i = 0; i < n; i++) q.quadraticCurveTo(...p[i], ...m(p[i], p[(i + 1) % n])); return q; };
  for (const [n, R] of Object.entries(RIG)) {
    R.navn = n; R.ark = n === 'a' ? 'askoer' : 'lilleoer';
    R.form = R.ojne.map(formOejne);
    R.ramme = R.ojne.map(p => { const x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; });
    R.kurvY = n === 'a' ? 872 : 812;
  }
  const nyGnom = n => ({ R: RIG[n], navn: n, x: 0, til: 0, v: 0, fase: 0, A: 0, laen: 0, laenv: 0, hoved: 0, hovedv: 0, blad: 0, bladv: 0, flet: 0, fletv: 0, dyk: 0, dykv: 0, kx: 0, kxv: 0, ky: 0, kyv: 0, kr: 0, krv: 0, hop: 0, hopv: 0,
    baer: 0, vink: 1, bx: 0, by: 0, blink: r(1, 4), luk: 0, mund: 0, glad: 0, foej: 0, fyld: [], greb: 0, kig: null, oppe: false, vises: true, fart: 1, tid: r(0, 9) });
  const gnomer = [nyGnom('a'), nyGnom('l')];
  const [askoer, lilleoer] = gnomer;
  let spillere = [], hjaelper = null;

  function opstil(anim) {
    const d = W < 700 ? W * .265 : Math.min(W * .36, 420);
    [askoer, lilleoer].forEach((g, i) => { g.til = W / 2 + (i ? d : -d); if (!anim) { g.x = g.til; g.v = 0; } });
  }

  function gnomTrin(g, dt) {
    g.tid += dt;
    // bevægelse: accelererer, bremser blødt og rammer præcist
    const top = 2350 * U * g.fart, oensk = g.baer < .92 && Math.abs(g.til - g.x) > 30 * U ? 0 : clamp((g.til - g.x) * 13, -top, top), acc = (oensk - g.v) * 16, amax = top * 11;
    const a = clamp(acc, -amax, amax); g.v += a * dt; g.x += g.v * dt;
    const vu = g.v / U, f = Math.abs(vu);
    g.A += (clamp(f * .062, 0, 92) - g.A) * Math.min(1, dt * 14);
    if (f > 12) g.fase = (g.fase + g.v * dt / U / (4 * Math.max(24, g.A)) + 10) % 1;
    fjeder(g, 'laen', clamp(vu * .000085 + a / U * .0000022, -.2, .2), 190, 19, dt);
    fjeder(g, 'hoved', clamp(-a / U * .0000075, -.14, .14) + (g.kig ? clamp((g.kig[0] - g.x) / W, -1, 1) * .09 : 0), 120, 11, dt);
    fjeder(g, 'blad', clamp(-vu * .00022 - a / U * .000012, -.6, .6), 150, 7, dt);
    fjeder(g, 'flet', clamp(-vu * .00020 - a / U * .000010, -.5, .5), 90, 6.5, dt);
    fjeder(g, 'dyk', 0, 260, 20, dt);
    fjeder(g, 'kx', clamp(-vu * .012, -26, 26), 210, 17, dt);
    fjeder(g, 'ky', 0, 330, 17, dt); fjeder(g, 'kr', clamp(vu * .00004, -.1, .1), 170, 12, dt);
    if (g.hop > 0 || g.hopv > 0) { g.hop += g.hopv * dt; g.hopv -= 5200 * dt; if (g.hop <= 0) { g.hop = 0; g.hopv = 0; g.dykv += 520; g.kyv += 420; } }
    // kurven løftes, før de går, og sættes først ned, når de står stille
    g.baer = clamp(g.baer + dt / .5 * (g.vink && Math.abs(g.til - g.x) < 30 * U && Math.abs(g.v) < 60 * U ? -1 : 1), 0, 1);
    g.blink -= dt; if (g.blink < 0) { g.blink = Math.random() < .2 ? .22 : r(1.8, 5); g.lukker = .15; }
    g.lukker = Math.max(0, (g.lukker || 0) - dt); g.glad = Math.max(0, g.glad - dt); g.foej = Math.max(0, g.foej - dt);
    g.luk = lerp(g.luk, g.foej > 0 || g.lukker > 0 ? 1 : 0, Math.min(1, dt * 38));
    g.mund = lerp(g.mund, g.foej > 0 ? 0 : g.glad > 0 ? Math.min(1, g.glad * 3) : 0, Math.min(1, dt * 17));
    // blikket
    const mx = g.kig ? g.kig[0] - g.x : 0, my = g.kig ? g.kig[1] - (G - 950 * U) : 0, ml = Math.hypot(mx, my) || 1, k = Math.min(1, dt * 12);
    g.ix = lerp(g.ix || 0, g.kig ? mx / ml : 0, k); g.iy = lerp(g.iy || 0, g.kig ? my / ml : 0, k);
    for (const q of g.fyld) if (q.t < 1) q.t = Math.min(1, q.t + dt / .24);
  }

  const lag = (g, n) => { const [x, y, w, h, X, Y] = g.R.lag[n]; c.drawImage(B[g.R.ark], x, y, w, h, X, Y, w * 2, h * 2); };
  function om(x, y, rot, f) { c.save(); c.translate(x, y); c.rotate(rot); c.translate(-x, -y); f(); c.restore(); }

  function ben(g, n, dx, loft, dyk) {
    // Bukserne bøjes i vandrette strimler, støvlen flyttes hel, så foden står fladt på jorden
    const R = g.R, [sx, sy, w, h, X, Y] = R.lag[n], L = R.saal - R.hofte, hop = R.knae - R.hofte;
    const af = y => { const q = clamp((y - R.hofte) / L, 0, 1); return dx * (q < .46 ? q * q / .46 * .5 + q * .5 : q); };
    const pres = clamp((hop - loft - dyk) / hop, .45, 1.1), ny = y => y < R.hofte ? y + dyk : R.hofte + dyk + (y - R.hofte) * pres;
    const kn = Math.round((R.knae - Y) / 2), kdy = ny(R.knae) - R.knae, s0 = af(R.knae), sk = (dx - s0) / (R.saal - R.knae);
    const bukser = () => { for (let i = 0; i < kn; i += 6) { const m = Math.min(6, kn - i), y = Y + i * 2, y2 = ny(y), y3 = ny(y + m * 2); c.drawImage(B[R.ark], sx, sy + i, w, m, X + af(y + m), y2, w * 2, y3 - y2 + 1.5); } };
    c.save(); c.translate(0, R.knae + kdy); c.transform(1, 0, sk, 1, s0, 0);
    if (loft > 4) { const mx = X + w; c.translate(mx, 120); c.rotate(clamp(dx * -.0022, -.2, .2) * Math.min(1, loft / 40)); c.translate(-mx, -120); }
    c.drawImage(B[R.ark], sx, sy + kn - 1, w, h - kn + 1, X, -2, w * 2, (h - kn + 1) * 2); c.restore();
    bukser();
  }

  function arm(g, maalX, maalY, spejl) {
    const R = g.R, [sx, sy] = R.skulder, [hx, hy] = R.haand, k0 = Math.atan2(hy - sy, hx - sx), l0 = Math.hypot(hx - sx, hy - sy);
    const sp = 2 * R.akse + (g.navn === 'a' ? 20 : 4), mx = spejl ? sp - maalX : maalX, k1 = Math.atan2(maalY - sy, mx - sx), l1 = Math.hypot(mx - sx, maalY - sy);
    c.save(); if (spejl) { c.translate(sp, 0); c.scale(-1, 1); }
    c.translate(sx, sy); c.rotate(k1); c.scale(clamp(l1 / l0, .72, 1.08), 1); c.rotate(-k0); c.translate(-sx, -sy); lag(g, 'arm'); c.restore();
  }

  const PLADS = [[-105, 34], [100, 36], [0, 44], [-52, 2], [56, 0], [-140, -12], [142, -10], [-2, -26], [-84, -48], [86, -50], [-36, -84], [44, -88]];
  const KB = 2.2;
  function kurv(g, x, y, rot, forrest) {
    c.save(); c.translate(x, y); c.rotate(rot);
    const d = q => c.drawImage(B[q], -125 * KB, -59 * KB, 250 * KB, 190 * KB);
    d('kurv-bag');
    for (const q of g.fyld) {
      const p = PLADS[q.p], e = q.t, fald = e < .7 ? (e / .7) ** 2 : 1 - Math.sin((e - .7) / .3 * Math.PI) * .10;
      aeble(q.slags, lerp(q.x, p[0], glid(e)), lerp(q.y, p[1], fald), 158, q.rot + (1 - e) * .8);
    }
    d('kurv-for'); c.restore();
  }
  function aeble(slags, x, y, d, rot, sx = 1, sy = 1) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); const k = d / 140; c.drawImage(B[slags], -80 * k, -83 * k, 160 * k, 160 * k); c.restore();
  }

  function ansigt(g) {
    const R = g.R;
    R.ojne.forEach((p, i) => {
      const [x0, y0, x1, y1] = R.ramme[i], ir = R.iris[i][2], cx = (x0 + x1) / 2 + g.ix * (x1 - x0) * .20, cy = (y0 + y1) / 2 + 1 + g.iy * (y1 - y0) * .17;
      c.save(); c.clip(R.form[i]);
      let q = c.createRadialGradient(cx, cy + ir * .3, ir * .2, cx, cy, ir); q.addColorStop(0, '#24110a'); q.addColorStop(.5, '#3a1d10'); q.addColorStop(.85, '#5b3018'); q.addColorStop(1, '#1d0d07');
      c.fillStyle = q; c.beginPath(); c.arc(cx, cy, ir, 0, 7); c.fill();
      c.fillStyle = '#0a0504'; c.beginPath(); c.arc(cx, cy, ir * .5, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(cx - ir * .34, cy - ir * .36, ir * .25, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(cx + ir * .36, cy + ir * .38, ir * .14, 0, 7); c.fill();
      c.fillStyle = 'rgba(40,18,10,.30)'; c.fillRect(x0, y0 - 2, x1 - x0, 6);
      const lu = Math.max(g.luk, g.glad > .55 && g.stor ? 1 : 0);
      if (lu > .03) {
        c.fillStyle = R.hud; c.fillRect(x0 - 4, y0 - 4, x1 - x0 + 8, (y1 - y0 + 8) * lu);
      }
      c.restore();
      if (lu > .6) { c.strokeStyle = 'rgba(60,26,16,.9)'; c.lineWidth = 4.5; c.lineCap = 'round'; const a = p[0], b = p.reduce((m, q) => q[0] > m[0] ? q : m), op = g.stor && g.glad > 0 ? -24 : 9; c.beginPath(); c.moveTo(a[0] + 2, a[1] - 5); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + op, b[0] - 3, b[1] - 5); c.stroke(); }
    });
    if (g.mund > .04) {
      const p = R.mund, n = p.length - 1, ned = g.mund * 44, u = p.slice(1, n);
      const top = () => { c.moveTo(...p[1]); for (let i = 1; i < n - 1; i++) { const m = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; c.quadraticCurveTo(...p[i], ...m); } c.lineTo(...p[n - 1]); };
      c.save(); c.beginPath(); top();
      const a = p[1], b = p[n - 1], m = p[Math.round(n / 2)];
      c.bezierCurveTo(b[0] - 12, b[1] + ned * 1.0, m[0] + 34, m[1] + ned * 1.25, m[0] - 4, m[1] + ned * 1.2); c.bezierCurveTo(m[0] - 40, m[1] + ned * 1.15, a[0] + 6, a[1] + ned * .75, a[0], a[1]); c.closePath();
      c.fillStyle = '#5a1518'; c.fill(); c.save(); c.clip();
      c.fillStyle = '#d9716a'; c.beginPath(); c.ellipse(m[0] - 2, m[1] + ned * 1.25, 38, ned * .55, -.08, 0, 7); c.fill();
      c.strokeStyle = '#fbf3e6'; c.lineWidth = 9 * Math.min(1, g.mund * 1.6); c.beginPath(); top(); c.stroke(); c.restore();
      c.strokeStyle = 'rgba(110,36,28,.85)'; c.lineWidth = 3; c.stroke(); c.restore();
    }
  }

  function overkrop(g, benene) {
    const R = g.R, [nx, ny] = R.hals, vink = 1 - glid(clamp(g.baer * 4, 0, 1)), venstre = g.navn === 'a';
    const aand = Math.sin(g.tid * 2.1) * (1 - Math.min(1, g.A / 30));
    if (vink > 0 && !g.oppe) { c.globalAlpha = vink; const s = g.navn === 'a' ? 1 : -1; om(...R.vinkled, s * (Math.sin(g.tid * 7) * .11 * clamp(Math.sin(g.tid * .9 + (venstre ? 0 : 1.6)) * 3, 0, 1) + .02), () => lag(g, 'vink')); c.globalAlpha = 1; }
    c.save(); c.translate(0, -aand * 2.2);
    om(nx, ny, g.hoved + (g.foej > 0 ? Math.sin(g.foej * 34) * .075 : 0) - g.laen * .35 + Math.sin(g.tid * 1.3) * .012, () => {
      om(...R.blad, g.blad + Math.sin(g.tid * 1.9) * .05, () => lag(g, 'blad'));
      lag(g, 'hoved'); ansigt(g);
    });
    c.restore();
    c.save(); c.translate(R.akse, R.hofte); c.scale(1 + aand * .004, 1 + aand * .004); c.translate(-R.akse, -R.hofte); lag(g, 'krop'); c.restore();
    if (R.fletV) for (const [n, f] of [['fletV', 1], ['fletH', .9]]) om(...R[n], g.flet * f + g.hoved * .5 + Math.sin(g.tid * 1.6 + f * 9) * .015, () => lag(g, n));
  }

  function gnomTegn(g) {
    const R = g.R, b = glid(g.baer), vink = 1 - glid(clamp(g.baer * 4, 0, 1));
    const s = g.fase, fod = q => { q = (q % 1 + 1) % 1; if (q < .5) return [g.A * (1 - 4 * q), 0]; const k = (q - .5) * 2; return [g.A * (-1 + 2 * glid(k)), Math.sin(Math.PI * k) * g.A * .72]; };
    const f1 = fod(s), f2 = fod(s + .5), gang = g.A * (.10 + .22 * Math.abs(Math.sin(s * Math.PI * 2 + .5)) ), dyk = clamp(g.dyk, -30, 95) + g.A * .16 - gang + (g.hopv < 0 && g.hop > 0 ? -10 : 0);
    c.save(); c.translate(g.x, G); c.scale(U, U);
    // skygge
    const sh = 1 - Math.min(.6, g.hop / 500); c.save(); c.scale(1, .17); const q = c.createRadialGradient(0, 0, 20, 0, 0, 330); q.addColorStop(0, `rgba(12,30,8,${.55 * sh})`); q.addColorStop(.55, `rgba(12,30,8,${.32 * sh})`); q.addColorStop(1, 'rgba(12,30,8,0)'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, 330, 0, 7); c.fill(); c.restore();
    c.translate(-R.akse, -R.saal - g.hop);
    const luft = g.hop > 0 ? Math.min(34, g.hop * .3) : 0;
    ben(g, 'benV', f1[0] - luft * .5, f1[1] + luft * .4, dyk); ben(g, 'benH', f2[0] + luft * .5, f2[1] + luft, dyk);
    // kroppen hælder fra hoften
    c.save(); c.translate(R.akse, R.hofte + dyk); c.transform(1, 0, -g.laen, 1, 0, 0); c.rotate(g.laen * .35 + Math.sin(s * Math.PI * 2) * g.A * .00028); const kl = 1 - clamp(g.dyk, -30, 60) * .0009; c.scale(2 - kl, kl); c.translate(-R.akse, -R.hofte);
    overkrop(g);
    const KX = R.akse + g.kx, KY = R.kurvY + g.ky, KR = g.kr;
    const side = g.navn === 'a' ? 1 : -1, hvil = [R.haand[0], R.haand[1]];
    if (b >= 1) kurv(g, KX, KY, KR);
    const grebs = [Math.cos(KR) * 222, Math.sin(KR) * 222];
    const H1 = [lerp(hvil[0], KX + grebs[0], b), lerp(hvil[1], KY + grebs[1] + 42, b)], H2 = [lerp(2 * R.akse - hvil[0], KX - grebs[0], b), lerp(hvil[1], KY - grebs[1] + 42, b)];
    const sv = g.A * .7 * Math.sin(s * Math.PI * 2) * (1 - b);
    // den arm, der vinker, kommer først ned, når kurven skal bæres
    const frem = (v) => (v ? g.navn === 'a' : g.navn === 'l') ? 1 - vink : 1;
    for (const v of [false, true]) { const al = frem(v); if (al <= 0) continue; c.globalAlpha = al; const m = v ? H2 : H1; arm(g, m[0] + sv, m[1], v); c.globalAlpha = 1; }
    c.restore();
    // kurven på vej op fra græsset
    if (b < 1) { const x0 = R.akse + (g.navn === 'a' ? 1 : -1) * (W < 700 ? 290 : 380), y0 = R.saal - 178; kurv(g, lerp(x0, KX, b), lerp(y0, KY + dyk, b) - Math.sin(b * Math.PI) * 60 + g.hop * (1 - b), -side * Math.sin(b * Math.PI) * .22); }
    c.restore();
  }

  // ---------- Hjælperen: den, man ikke spiller, hænger med hovedet nedad i træet og ryster æblerne ned
  const top = { x: 0, ned: 0, vis: 0, ur: 0 };
  function hjaelpTrin(dt) {
    if (!hjaelper) return;
    top.ur -= dt;
    if (top.ur < 0) { if (top.vis) { top.vis = 0; top.ur = r(.7, 1.1); } else if (tilstand === 'spil') { const n = aebler.filter(a => a.haeng > .25).pop(); top.x = clamp((n ? n.x : r(...bane)) + (Math.random() < .5 ? -1 : 1) * 230 * U * 1.25, 330 * U, W - 330 * U); top.vis = 1; top.ur = r(3, 4.6); hjaelper.tid = 0; } }
    fjeder(top, 'ned', top.vis, 120, 13, dt);
  }
  function hjaelpTegn() {
    const g = hjaelper; if (!g || !g.oppe || top.ned < .01) return;
    c.save(); c.translate(top.x, loev * .5 + 130 * U - (1 - top.ned) * 700 * U); c.scale(U * .9, U * .9); c.rotate(Math.PI + Math.sin(g.tid * 2.4) * .07 + ryst * Math.sin(g.tid * 40) * .03); c.translate(-g.R.akse, -760);
    overkrop(g); c.restore();
  }

  // ---------- Æbler, blade og småting
  let aebler = [], blade = [], tekst = [], glimt = [], ryst = 0, bump = [];
  function hang(slags, x, fald) { aebler.push({ slags, x, y: loev + AE * .55, x0: x, haeng: rolig ? .5 : .72, fald, v: 0, vx: 0, rot: r(-.15, .15), vr: 0, s: 0, jord: 0, alfa: 1 }); bump.push({ x, t: 0 }); }
  function bladfald(x, y, n, k = 1) { for (let i = 0; i < n; i++) blade.push({ b: Math.random() < .5 ? 'blad0' : 'blad1', x: x + r(-14, 14), y, vx: r(-50, 50) * k, vy: r(-90, 30) * k, f: r(0, 6), r: r(0, 6), vr: r(-3, 3), s: r(.55, 1) * clamp(U * 4.4, .55, 1), t: 0 }); }
  function sig(x, y, s, slags) { tekst.push({ x, y, s, slags, t: 0 }); }

  function aebleTrin(a, dt) {
    if (a.haeng > 0) {
      a.haeng -= dt; a.s = Math.min(1, a.s + dt * 4.2); a.rot = Math.sin(a.haeng * 34) * .16 * (1 - a.haeng / .72);
      if (a.haeng <= 0) { a.vr = r(-1.6, 1.6); a.g = 2 * (G - a.y) / (a.fald * a.fald); bladfald(a.x, a.y - AE * .5, a.slags === 'guld' ? 4 : 1, .6); }
      return;
    }
    const foer = a.y;
    if (a.jord < 1) { a.v += (a.g || 1500) * dt; a.y += a.v * dt; a.x += a.vx * dt; a.rot += a.vr * dt; }
    if (a.slags === 'guld' && Math.random() < dt * 26) glimt.push({ x: a.x + r(-AE, AE) * .5, y: a.y + r(-AE, AE) * .5, t: 0, s: r(.5, 1) });
    // grebet?
    if (!a.doed && a.v > 0 && !a.jord) for (const g of spillere) {
      if (g.baer < 1) continue;
      const kx = g.x + (g.kx) * U + g.laen * (g.R.hofte - g.R.kurvY) * U, ky = G - (g.R.saal - g.R.kurvY - g.ky) * U, rb = 222 * U, dx = a.x - kx;
      if (foer <= ky + 6 && a.y > ky - AE * .12 && Math.abs(dx) < rb * 1.32) {
        if (Math.abs(dx) < rb * 1.04) return grib(a, g, dx, ky);
        a.v = -a.v * .32; a.vx = Math.sign(dx) * r(110, 170); a.vr = a.vx * .06; a.doed = 1; g.krv += Math.sign(dx) * 1.6; g.kyv += 260; lyd('kant'); // ramte kanten
        return;
      }
    }
    const jy = G + 14 * U * 8 - AE * .42;
    if (a.y >= jy) {
      if (!a.jord && a.v > 60) { if (!a.ramt) { a.ramt = 1; lyd('jord'); bladfaldGraes(a.x, jy + AE * .4); if (a.slags !== 'raadden') misset++; } a.y = jy; a.v *= -.30; a.vx = a.vx * .6 + r(-46, 46); a.vr = a.vx / (AE * .45); a.klem = .16; }
      else { a.y = jy; a.v = 0; a.jord += dt; a.vx *= Math.exp(-2.6 * dt); a.x += a.vx * dt; a.rot += a.vx / (AE * .45) * dt; }
    }
    if (a.jord > .9) a.alfa -= dt * 1.7;
    if (a.klem) a.klem = Math.max(0, a.klem - dt);
  }
  function bladfaldGraes(x, y) { for (let i = 0; i < 7; i++) glimt.push({ x: x + r(-10, 10), y, t: 0, s: r(.6, 1.1), vx: r(-90, 90), vy: r(-150, -60), graes: 1 }); }

  let stime = 0;
  function grib(a, g, dx, ky) {
    a.vaek = 1;
    const v = VAERDI[a.slags]; g.dykv += 360; g.kyv += 620; g.krv += dx / U * .012;
    if (a.slags === 'raadden') {
      // et råddent æble hopper op af kurven igen og ryger i græsset
      point = Math.max(0, point + v); stime = 0; g.foej = .75; g.glad = 0; g.hovedv += 2;
      const s = dx < 0 ? -1 : 1; aebler.push({ ...a, vaek: 0, doed: 1, y: ky - AE * .3, v: -520 * Math.sqrt(U / .2), vx: s * r(150, 210), vr: s * 7, g: 1700, alfa: 1 }); lyd('fy');
    } else {
      point += v; g.greb++; stime++; g.glad = a.slags === 'guld' ? 1.1 : .42; g.stor = a.slags === 'guld';
      const brugt = new Set(g.fyld.map(q => q.p)); let p = PLADS.findIndex((_, i) => !brugt.has(i));
      if (p < 0) { p = 7 + Math.floor(Math.random() * 5); g.fyld = g.fyld.filter(q => q.p !== p); }
      g.fyld.push({ slags: a.slags, p, x: clamp(dx / U, -150, 150), y: -90, rot: r(-.5, .5), t: 0 }); g.fyld.sort((m, n) => m.p - n.p);
      if (a.slags === 'guld') { for (let i = 0; i < 22; i++) { const k = r(0, 6.3), f = r(60, 230); glimt.push({ x: a.x, y: ky - 10, t: 0, s: r(.7, 1.4), vx: Math.cos(k) * f, vy: Math.sin(k) * f - 90 }); } lyd('guld'); } else lyd('grib');
    }
    sig(g.x + (g.x > W * .78 ? -1 : 1) * 350 * U, ky - 120 * U, (v > 0 ? '+' : '−') + Math.abs(v), a.slags);
    elPoint.textContent = point; elPoint.parentNode.classList.remove('plus'); void elPoint.offsetWidth; elPoint.parentNode.classList.add('plus');
  }

  // ---------- Lyd: små toner, lavet på stedet
  let ac = null, stille = false;
  function tone(f, t0, l, v, type = 'sine', f2 = f) { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + l); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.0004, n + l); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + l + .03); }
  function lyd(n) {
    if (stille || !ac || ac.state !== 'running') return;
    const S = [523, 587, 659, 784, 880, 1047];
    if (n === 'grib') { const f = S[Math.min(S.length - 1, Math.floor(stime / 3))]; tone(f * .5, 0, .09, .10, 'triangle', f * .42); tone(f, .015, .16, .06); }
    else if (n === 'guld') [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .07, .26, .06));
    else if (n === 'fy') { tone(210, 0, .16, .10, 'triangle', 120); tone(150, .13, .22, .09, 'triangle', 80); }
    else if (n === 'jord') tone(110, 0, .10, .09, 'sine', 55);
    else if (n === 'kant') tone(300, 0, .06, .07, 'triangle', 220);
    else if (n === 'tik') tone(880, 0, .05, .035);
    else if (n === 'slut') [659, 784, 1047].forEach((f, i) => tone(f, i * .14, .4, .06));
  }

  // ---------- Spillets gang
  let tilstand = 'start', tid = TID, point = 0, misset = 0, naeste = 0, sidsteX = 0, guld = [], bedst = 0, pause = false, sidsteTal = 0, efter = 0;
  const vis = (el, v) => { el.hidden = !v; };
  // I universet (åbnet fra kortet, se mission.js): point for 2 og 3 æbler, en "Vidste du?" og en lille melodi
  const AEBLER = [20, 40], FAKTA = { da: ['I 1524 fik bønderne på Askø besked fra kongen om at plante frugttræer. 500 år senere dyrker man stadig æbler her.', 'Lex, Askø'], en: ['In 1524 the king ordered the farmers on Askø to plant fruit trees. 500 years later, people still grow apples here.', 'Lex, Askø'], de: ['1524 wies der König die Bauern auf Askø an, Obstbäume zu pflanzen. 500 Jahre später werden hier immer noch Äpfel angebaut.', 'Lex, Askø'] }[document.documentElement.lang] || [];
  const MELODI = { bpm: 112, mel: 'e5 g5 a5 g5 e5 d5 c5 . d5 e5 g5 e5 d5 . . - e5 g5 a5 c6 a5 g5 e5 . d5 e5 d5 c5 c5 . . -', bas: 'c3 . g3 . c3 . g3 . f3 . c3 . g3 . g2 . c3 . g3 . a2 . e3 . f3 . g3 . c3 . . .' };
  const musik = Mission.musik(() => ac, () => stille || pause || tilstand !== 'spil');
  let hentet = false, venter = null; // trykker man på Start, før billederne er hentet, går spillet i gang, så snart de er der
  function start(hvem) {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (ac && ac.state === 'suspended') ac.resume();
    if (!hentet) { venter = hvem; boks.classList.add('venter'); return; }
    if (Mission.til) musik.start(MELODI);
    const to = hvem === 'begge'; valgt = hvem;
    spillere = to ? [askoer, lilleoer] : [hvem === 'l' ? lilleoer : askoer]; hjaelper = to ? null : hvem === 'l' ? askoer : lilleoer;
    for (const g of gnomer) { g.fyld = []; g.greb = 0; g.vink = 0; g.fart = 1; g.oppe = false; g.vises = true; g.stor = false; }
    if (hjaelper) { hjaelper.til = hjaelper.x < W / 2 ? -420 * U : W + 420 * U; hjaelper.v = 0; top.ned = 0; top.vis = 0; top.ur = 1.6; hjaelper.gaar = 1; }
    if (to) { askoer.til = lerp(...bane, .3); lilleoer.til = lerp(...bane, .7); }
    aebler = []; tilstand = 'spil'; tid = TID; point = misset = stime = 0; naeste = -1.15; sidsteX = W / 2; sidsteTal = 0; fingre.clear(); ptr = null; taster.clear();
    guld = [r(43, 47), r(24, 28), r(8, 11)];
    elPoint.textContent = 0; tidVis(); vis(startPanel, false); vis(slutPanel, false); vis(hud, true); boks.classList.add('koerer'); saetPause(false);
    boks.scrollIntoView({ block: 'end', behavior: 'instant' }); ler.focus({ preventScroll: true });
  }
  let valgt = 'a';
  function tidVis() { const s = Math.ceil(tid); elTid.textContent = s; elTid.parentNode.classList.toggle('knap', s <= 10 && s > 0); if (s <= 5 && s > 0 && s !== sidsteTal) lyd('tik'); sidsteTal = s; }
  function slut() {
    tilstand = 'slutter'; efter = 1.5; lyd('slut');
    for (const g of gnomer) g.vises = true;
    if (hjaelper) { const g = hjaelper; top.vis = 0; top.ur = 99; g.oppe = false; g.gaar = 0; g.vink = 1; g.baer = 1; g.x = spillere[0].x > W / 2 ? -300 * U : W + 300 * U; g.v = 0; }
  }
  function resultat() {
    tilstand = 'slut'; const rek = point > bedst && bedst > 0; 
    $('.spil-slut h2').textContent = point + ' ' + (point === 1 ? (document.documentElement.lang === 'en' ? 'point' : document.documentElement.lang === 'de' ? 'Punkt' : t.point) : t.point);
    $('.spil-slut p').textContent = (spillere.length > 1 ? t.greb2(askoer.greb, lilleoer.greb) : t.greb(spillere[0].greb)) + (rek ? ' ' + t.rekord : bedst > 0 ? ' ' + t.bedst(Math.max(bedst, point)) : '');
    bedst = Math.max(bedst, point);
    if (Mission.til) Mission.slut({ aebler: point >= AEBLER[1] ? 3 : point >= AEBLER[0] ? 2 : 1, fakta: FAKTA[0], kilde: [FAKTA[1], 'https://lex.dk/Ask%C3%B8'] });
    vis(hud, false); vis(slutPanel, true); boks.classList.remove('koerer'); $('.spil-igen').focus({ preventScroll: true, focusVisible: false });
  }
  function tilStart() { tilstand = 'start'; hjaelper = null; spillere = []; aebler = []; for (const g of gnomer) { g.vink = 1; g.fyld = []; g.oppe = false; g.vises = true; } opstil(true); vis(slutPanel, false); vis(startPanel, true); $('.spil-valg button,.spil-startknap').focus({ preventScroll: true, focusVisible: false }); }
  function saetPause(p) { if (p && tilstand !== 'spil') return; pause = p; vis(pausePanel, p); if (p) $('.spil-videre').focus({ preventScroll: true, focusVisible: false }); }

  function spilTrin(dt) {
    tid -= dt; if (naeste < 0 && tid > TID - 1.1) { naeste += dt; }
    const gaaet = 1 - tid / TID;
    naeste -= naeste < 0 ? 0 : dt;
    if (tid > .9 && tid < TID - 1.05 && naeste <= 0) {
      const f = spillere.length > 1 ? .66 : 1, vent = lerp(1.12, .50, Math.pow(gaaet, .8)) * f, fald = lerp(1.95, 1.18, gaaet);
      let slags = Math.random() < .3 ? 'groen' : 'roed', x;
      if (guld.length && tid < guld[0]) { guld.shift(); slags = 'guld'; } else if (gaaet > .12 && Math.random() < lerp(.10, .20, gaaet)) slags = 'raadden';
      // altid til at nå: ikke længere væk, end man kan løbe
      const naa = Math.min(bane[1] - bane[0], 2350 * U * (vent + .1) * .62 * spillere.length + 60);
      do { x = clamp(sidsteX + r(-1, 1) * naa, ...bane); } while (Math.abs(x - sidsteX) < AE * 1.1);
      if (slags !== 'raadden') sidsteX = x; else if (Math.abs(x - sidsteX) < 460 * U) x = clamp(x + (x < W / 2 ? 1 : -1) * 460 * U, ...bane);
      hang(slags, x, slags === 'guld' ? fald * .86 : fald); naeste = vent;
    }
    tidVis(); if (tid <= 0) { tid = 0; slut(); }
  }

  // Styring: mus, finger eller taster
  const taster = new Set(), fingre = new Map(); let ptr = null;
  const px = e => e.clientX - boks.getBoundingClientRect().left;
  function styr() {
    const kant = 300 * U, ind = v => clamp(v, kant, W - kant), skub = g => g.v * .06;
    const k = (a, b) => (taster.has(b) ? 1 : 0) - (taster.has(a) ? 1 : 0);
    if (spillere.length === 1) {
      const g = spillere[0], d = clamp(k('ArrowLeft', 'ArrowRight') + k('a', 'd'), -1, 1);
      if (d) { g.til = ind(g.x + d * 340 * U + skub(g)); ptr = null; g.tast = 1; } else if (ptr !== null) g.til = ind(ptr); else if (g.tast) { g.til = ind(g.x + skub(g)); g.tast = 0; }
    } else if (spillere.length) {
      [[askoer, k('a', 'd')], [lilleoer, k('ArrowLeft', 'ArrowRight')]].forEach(([g, d]) => { if (d) { g.til = ind(g.x + d * 340 * U + skub(g)); g.tast = 1; } else if (g.tast) { g.til = ind(g.x + skub(g)); g.tast = 0; } });
      for (const f of fingre.values()) f.g.til = ind(f.x);
    }
  }
  ler.addEventListener('pointerdown', e => {
    if (tilstand === 'start') { const g = gnomer.find(g => ramt(g, e)); if (g) start(g.navn); return; }
    if (tilstand !== 'spil' || pause) return;
    const x = px(e); if (e.pointerType !== 'mouse') e.preventDefault(); try { ler.setPointerCapture(e.pointerId); } catch (_) {}
    if (spillere.length > 1) { const tagne = [...fingre.values()].map(f => f.g), fri = spillere.filter(g => !tagne.includes(g)); if (fri.length) fingre.set(e.pointerId, { x, g: fri.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] }); } else ptr = x;
  });
  const ramt = (g, e) => { const b = boks.getBoundingClientRect(), y = e.clientY - b.top; return Math.abs(px(e) - g.x) < 330 * U && y > G - 1300 * U && y < G + 20; };
  let mus = null;
  addEventListener('pointermove', e => {
    const b = boks.getBoundingClientRect(); if (e.pointerType === 'mouse') { mus = [e.clientX - b.left, e.clientY - b.top]; ler.style.cursor = tilstand === 'start' && e.target === ler && gnomer.some(g => ramt(g, e)) ? 'pointer' : ''; }
    if (tilstand !== 'spil' || pause) return;
    if (spillere.length > 1) { const f = fingre.get(e.pointerId); if (f) f.x = px(e); } else if (e.pointerType === 'mouse' ? e.target === ler : ptr !== null) ptr = px(e);
  }, { passive: true });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => fingre.delete(e.pointerId));
  const tast = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
  addEventListener('keydown', e => {
    if (tilstand !== 'spil' || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = tast(e); if (k === 'Escape' || k === 'p') { saetPause(!pause); e.preventDefault(); return; }
    if (!pause && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'a', 'd'].includes(k) && !(k === ' ' && e.target.closest('button'))) { taster.add(k); e.preventDefault(); }
  });
  addEventListener('keyup', e => taster.delete(tast(e)));
  addEventListener('blur', () => { taster.clear(); saetPause(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) saetPause(true); });
  boks.querySelectorAll('.spil-valg button').forEach(k => { k.onclick = () => start(k.dataset.hvem); });
  $('.spil-igen').onclick = () => start(valgt); $('.spil-skift').onclick = tilStart;
  $('.spil-videre').onclick = () => { saetPause(false); ler.focus({ preventScroll: true }); }; $('.spil-stop').onclick = () => { saetPause(false); vis(hud, false); boks.classList.remove('koerer'); tilStart(); };
  pauseKnap.onclick = () => saetPause(true);
  const lydVis = () => { lydKnap.setAttribute('aria-pressed', stille); lydKnap.setAttribute('aria-label', stille ? t.lydTil : t.lydFra); }; if (!Mission.lyd) { stille = true; lydVis(); }
  lydKnap.onclick = () => { stille = !stille; lydVis(); Mission.send('lyd', { til: !stille }); };
  ler.addEventListener('contextmenu', e => e.preventDefault());

  // ---------- Ét billede
  function trin(dt) {
    styr();
    if (tilstand === 'spil') spilTrin(dt);
    if (tilstand === 'slutter' && (efter -= dt) <= 0 && !aebler.some(a => !a.jord && !a.ramt)) resultat();
    for (const a of aebler) aebleTrin(a, dt);
    aebler = aebler.filter(a => !a.vaek && a.alfa > 0);
    // de ser efter det æble, der er tættest på at lande
    const nu = aebler.filter(a => !a.jord && !a.doed && a.slags !== 'raadden').sort((a, b) => b.y - a.y);
    for (const g of gnomer) {
      if (g.oppe) { g.tid += dt; g.blink -= dt; if (g.blink < 0) { g.blink = r(1.5, 4); g.lukker = .15; } g.lukker = Math.max(0, (g.lukker || 0) - dt); g.luk = lerp(g.luk, g.lukker > 0 ? 1 : 0, dt * 38); g.glad = 0; g.mund = lerp(g.mund, 0, dt * 9); g.ix = lerp(g.ix, -clamp((spillere[0].x - top.x) / W * 2.4, -.9, .9), dt * 6); g.iy = lerp(g.iy, -.7, dt * 6); for (const n of ['hoved', 'blad', 'flet']) fjeder(g, n, Math.sin(g.tid * 3) * .05, 90, 8, dt); continue; }
      const n = nu.slice().sort((a, b) => (b.y - Math.abs(b.x - g.x) * .5) - (a.y - Math.abs(a.x - g.x) * .5))[0];
      g.kig = tilstand === 'spil' || tilstand === 'slutter' ? (n ? [n.x, n.y] : null) : mus && mus[1] > 0 && mus[1] < H ? mus : null;
      if (tilstand === 'slut' && !rolig && g.hop === 0 && g.hopv === 0 && Math.random() < dt * .9) { g.dykv += 300; g.hopv = r(900, 1250); g.glad = .8; g.stor = Math.random() < .5; }
      gnomTrin(g, dt);
      if (g === hjaelper && g.gaar && (g.x < -400 * U || g.x > W + 400 * U)) { g.gaar = 0; g.oppe = true; g.v = 0; g.A = 0; g.hoved = g.blad = g.flet = 0; top.ur = Math.min(top.ur, .2); }
    }
    if (tilstand === 'slutter' || tilstand === 'slut') { const d = W < 700 ? W * .24 : Math.min(W * .30, 300); askoer.til = W / 2 - d; lilleoer.til = W / 2 + d; }
    hjaelpTrin(dt);
    ryst = Math.max(0, ryst - dt * 2); for (const b of bump) { b.t += dt; if (b.t < .7) ryst = Math.max(ryst, .7); } bump = bump.filter(b => b.t < 1);
    if (!rolig && Math.random() < dt * .35) bladfald(r(0, W), loev * .8, 1, .4);
    for (const b of blade) { b.t += dt; b.f += dt * 3.2; b.vy += (62 - b.vy) * dt * 2.2; b.vx += (Math.cos(b.f) * 46 - b.vx) * dt * 2.4; b.x += b.vx * dt; b.y += b.vy * dt; b.r += (b.vr + Math.cos(b.f) * 1.6) * dt; }
    blade = blade.filter(b => b.y < G + 22 && b.t < 14);
    for (const q of glimt) { q.t += dt * (q.graes ? 2.2 : 1.7); if (q.vx !== undefined) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 420 * dt; } } glimt = glimt.filter(q => q.t < 1);
    for (const q of tekst) q.t += dt / .85; tekst = tekst.filter(q => q.t < 1);
  }

  function loevTegn(n, y0, k, fase) {
    const i = B[n], w = i.width, S = 100, s = loevK * k, sky = x => { let o = rolig ? 0 : Math.sin(ur * .9 + x * .006 + fase) * 2.2 + Math.sin(ur * 1.7 + x * .013) * .9; for (const b of bump) { const d = (x - b.x) / 62; if (d * d < 9) o += Math.exp(-d * d) * Math.sin(b.t * 38) * 6 * (1 - b.t) * loevK; } return o; };
    for (let X = -fase * 60, j = 0; X < W; X += S * s, j += S) { if (X + S * s < 0) continue; const a = sky(X), b = sky(X + S * s); c.save(); c.transform(1, (b - a) / (S * s), 0, 1, X, y0 + a); c.drawImage(i, j % w, 0, S, i.height, 0, 0, S * s + .8, i.height * s); c.restore(); }
  }
  let ur = 0;
  function tegn() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingQuality = 'medium';
    const ned = W < 700 ? 34 : 0;
    loevTegn('loev-bag', ned - 34 * loevK, 1, 1);
    hjaelpTegn();
    // kviste med æbler, der er ved at slippe
    for (const a of aebler) if (a.haeng > 0 || a.kv === undefined || a.kv > 0) {
      if (a.doed && a.kv === undefined) { a.kv = 0; continue; }
      a.kv = a.haeng > 0 ? glid(a.s) : a.kv - .05; const k = AE / 74, h = 220 * k * .62;
      c.save(); c.translate(a.x0, loev + AE * .20 - h * .98 - (1 - Math.max(0, a.kv)) * h * .8); c.rotate(a.haeng > 0 ? a.rot * .45 : Math.sin(ur * 30) * .06 * a.kv); c.drawImage(B.kvist, -130 * k * .62, 0, 260 * k * .62, h); c.restore();
    }
    for (const a of aebler) if (a.haeng > 0) om(a.x, a.y - AE * .5, a.rot, () => aeble(a.slags, a.x, a.y - (1 - glid(a.s)) * AE * 1.2, AE, 0));
    loevTegn('loev-for', ned - 58 * loevK, 1, 3);
    // skygger viser, hvor æblerne lander
    for (const a of aebler) if (a.haeng <= 0 && a.alfa > 0) { const k = clamp(a.y / G, .15, 1); c.fillStyle = `rgba(12,30,8,${.36 * k * k * a.alfa})`; c.beginPath(); c.ellipse(a.x, G + 14 * U * 8, AE * lerp(.85, .46, k), AE * lerp(.2, .12, k), 0, 0, 7); c.fill(); }
    for (const g of gnomer) if (!g.oppe && g.vises) gnomTegn(g);
    for (const a of aebler) if (a.haeng <= 0) { c.globalAlpha = clamp(a.alfa, 0, 1); const st = a.jord ? 0 : clamp(a.v / 9000, 0, .09), kl = a.klem ? Math.sin(a.klem / .16 * Math.PI) * .18 : 0; c.save(); c.translate(a.x, a.y); c.scale(1 - st + kl, 1 + st - kl); aeble(a.slags, 0, 0, AE, a.rot); c.restore(); c.globalAlpha = 1; }
    for (const b of blade) { c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.scale(b.s * .5, b.s * .5 * (.35 + .65 * Math.abs(Math.cos(b.f * .8)))); c.globalAlpha = clamp((G + 22 - b.y) / 24, 0, 1); c.drawImage(B[b.b], -30, -30); c.restore(); }
    for (const q of glimt) { const k = Math.sin(Math.PI * Math.min(1, q.t * .9 + .1)); c.save(); c.translate(q.x, q.y); if (q.graes) { c.globalAlpha = 1 - q.t; c.strokeStyle = '#5d8f34'; c.lineWidth = 2; c.lineCap = 'round'; c.rotate(Math.atan2(q.vy, q.vx)); c.beginPath(); c.moveTo(-4, 0); c.lineTo(4, 0); c.stroke(); } else { const s = 7 * q.s * k; c.fillStyle = '#fff6c8'; c.globalAlpha = k; c.beginPath(); for (let i = 0; i < 8; i++) { const v = i * Math.PI / 4 + q.t, l = i % 2 ? s * .28 : s; c.lineTo(Math.cos(v) * l, Math.sin(v) * l); } c.fill(); } c.restore(); }
    // græs foran støvlerne
    const gk = clamp(U * 3.1, .42, .8); for (let x = -300 * gk; x < W; x += 1600 * gk) c.drawImage(B['graes-for'], x, H + 2 - 120 * gk, 1600 * gk + 1, 120 * gk);
    c.textAlign = 'center'; c.lineJoin = 'round';
    for (const q of tekst) { const op = 1 - (1 - q.t) ** 3, k = q.t < .18 ? .6 + q.t / .18 * .5 : 1.1 - Math.min(.1, (q.t - .18) * .6); c.save(); c.translate(q.x, q.y - op * 46); c.scale(k, k); c.globalAlpha = q.t > .65 ? (1 - q.t) / .35 : 1; c.font = `700 ${q.slags === 'guld' ? 34 : 27}px "Source Sans 3",system-ui,sans-serif`; c.lineWidth = 6; c.strokeStyle = '#FBF8F1'; c.strokeText(q.s, 0, 0); c.fillStyle = q.slags === 'raadden' ? '#6b4320' : q.slags === 'guld' ? '#a96800' : q.slags === 'groen' ? '#3f7420' : '#B23425'; c.fillText(q.s, 0, 0); c.restore(); }
  }

  let sidst = 0, ses = true, langsom = 0;
  function loekke(n) {
    requestAnimationFrame(loekke);
    const dt = Math.min(.05, (n - sidst) / 1000); sidst = n;
    if (!ses || pause || document.hidden) return;
    ur += dt; const m = Math.max(1, Math.ceil(dt / .009)); for (let i = 0; i < m; i++) trin(dt / m);
    tegn();
  }
  Mission.forbered(boks, start);
  hent.then(() => {
    Mission.klar(boks, start); maal();
    if (Mission.til) { const e = { da: ['Styr med musen eller piletasterne.', 'Træk med fingeren.'], en: ['Use the mouse or the arrow keys.', 'Drag with your finger.'], de: ['Steuere mit der Maus oder den Pfeiltasten.', 'Zieh mit dem Finger.'] }[document.documentElement.lang]; if (e) { $('.spil-pc').textContent = e[0]; $('.spil-mobil').textContent = e[1]; } } new ResizeObserver(() => { const b = boks.getBoundingClientRect(); if (Math.round(b.width) !== W || Math.round(b.height) !== H) { maal(); tegn(); } }).observe(boks);
    new IntersectionObserver(e => { ses = e[0].isIntersecting; if (!ses) saetPause(true); }).observe(boks);
    boks.classList.add('klar'); sidst = performance.now(); requestAnimationFrame(loekke);
    hentet = true; if (venter) { boks.classList.remove('venter'); start(venter); }
  }).catch(() => boks.classList.add('fejl'));
})();
