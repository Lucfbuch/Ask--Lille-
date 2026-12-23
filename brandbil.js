// Brandbilen: en mission i Askør og Lilleørs univers. Første del: kør efter røgen gennem Askø by. Anden del: sluk ilden.
// Vejene er de rigtige veje i Askø by (© OpenStreetMap). Brandstederne er opdigtede og ligger på åben mark.
// Billederne er lavet til os i Blender (kilde i projektmappen under spilunivers/brandbil). Bygget som beskrevet i spil/missioner/LAESMIG.md.
(() => {
  const { lav, B, clamp, lerp, glid, r, rolig, sprog } = SpilFaelles;
  const T = {
    da: { brand: 'Det brænder! Kør efter røgen.', forkert: 'Hov, røgen er den anden vej.', blind: 'Her ender vejen. Vi bakker.', fremme: ['Hold fingeren på flammerne.', 'Hold musen nede på flammerne.'], blus: 'Bliv ved, til flammen er helt væk.', godt: 'Sådan! Ilden er slukket.',
      slut: 'Ilden er slukket', tekst: [s => `Det tog ${s} sekunder. Du får et æble for at slukke ilden.`, s => `Det tog ${s} sekunder. Godt kørt.`, s => `Det tog kun ${s} sekunder. Hurtigere kan en brandbil næsten ikke køre.`],
      fakta: 'Askø har sin egen brandbil og frivillige brandfolk. Store brande får hjælp fra Lolland med færgen.', kilde: 'Øbo: Beredskab' },
    en: { brand: 'There’s a fire! Follow the smoke.', forkert: 'Oops, the smoke is the other way.', blind: 'The road ends here. Let’s back up.', fremme: ['Hold your finger on the flames.', 'Hold the mouse button down on the flames.'], blus: 'Keep going until the flame is all gone.', godt: 'Well done! The fire is out.',
      slut: 'The fire is out', tekst: [s => `It took ${s} seconds. You get an apple for putting out the fire.`, s => `It took ${s} seconds. Nice driving.`, s => `It only took ${s} seconds. A fire engine can hardly go faster.`],
      fakta: 'Askø has its own fire engine and volunteer firefighters. For big fires, help comes from Lolland by ferry.', kilde: 'Islanders: Emergencies' },
    de: { brand: 'Es brennt! Fahr dem Rauch nach.', forkert: 'Hoppla, der Rauch ist in der anderen Richtung.', blind: 'Hier endet der Weg. Wir fahren zurück.', fremme: ['Halte den Finger auf die Flammen.', 'Halte die Maustaste auf den Flammen gedrückt.'], blus: 'Mach weiter, bis die Flamme ganz weg ist.', godt: 'Geschafft! Das Feuer ist aus.',
      slut: 'Das Feuer ist aus', tekst: [s => `Es hat ${s} Sekunden gedauert. Fürs Löschen bekommst du einen Apfel.`, s => `Es hat ${s} Sekunden gedauert. Gut gefahren.`, s => `Es hat nur ${s} Sekunden gedauert. Schneller fährt kaum ein Feuerwehrauto.`],
      fakta: 'Askø hat ein eigenes Feuerwehrauto und freiwillige Feuerwehrleute. Bei großen Bränden kommt Hilfe mit der Fähre von Lolland.', kilde: 'Inselbewohner: Notfälle' }
  }, t = T[sprog] || T.da;
  const MELODI = { bpm: 138, mel: 'e5 g5 e5 g5 a5 . g5 - e5 g5 e5 g5 d5 . - - f5 a5 f5 a5 h5 . a5 - g5 e5 d5 e5 c5 . - -', bas: 'c3 . g3 . c3 . g3 . c3 . g3 . g2 . d3 . f3 . c3 . f3 . c3 . g2 . d3 . c3 . g3 .', styrke: .8 };

  // ---------- Kortet: byen er ét billede (by.webp), set fra syd med 55 graders hældning. Mål i meter, x mod øst og y mod nord.
  const NET = {"n":[[-60.4,-34.9],[-22.7,-16.4],[-66.2,65.6],[14.3,-0.7],[-90.0,156.1],[-112.7,213.2],[-120.0,229.0],[194.0,-73.8],[249.0,-96.3],[-249.0,-89.2],[-184.4,-72.0],[-62.8,-138.0],[-75.3,-189.0],[-138.7,31.7],[-88.2,57.1]],"e":[[0,1,[-60.4,-34.9,-22.7,-16.4]],[1,2,[-22.7,-16.4,-24.1,-12.7,-36.3,18.3,-39.4,25.2,-44.7,37.1,-52.5,51.2,-66.2,65.6]],[1,3,[-22.7,-16.4,14.3,-0.7]],[3,4,[14.3,-0.7,14.7,3.6,22.5,74.0,24.2,88.5,26.0,112.7,26.2,124.9,21.3,132.0,8.6,137.1,2.3,142.0,-15.3,153.0,-26.4,157.4,-36.8,159.4,-52.7,161.5,-87.1,156.5,-90.0,156.1]],[2,4,[-66.2,65.6,-71.8,76.5,-75.5,86.6,-90.0,156.1]],[4,5,[-90.0,156.1,-94.7,172.0,-100.9,187.8,-112.7,213.2]],[5,6,[-112.7,213.2,-120.0,229.0]],[3,7,[14.3,-0.7,20.8,1.2,28.7,2.0,36.6,0.7,41.9,-3.9,58.1,-18.4,68.4,-25.0,111.2,-40.0,194.0,-73.8]],[7,8,[194.0,-73.8,249.0,-96.3]],[10,9,[-184.4,-72.0,-202.0,-77.3,-209.9,-79.7,-244.9,-88.3,-249.0,-89.2]],[10,0,[-184.4,-72.0,-164.6,-65.9,-124.5,-56.6,-88.9,-48.3,-60.4,-34.9]],[0,11,[-60.4,-34.9,-56.3,-52.8,-53.5,-84.9,-54.1,-102.6,-62.8,-138.0]],[11,12,[-62.8,-138.0,-75.3,-189.0]],[13,14,[-138.7,31.7,-126.4,32.3,-88.2,57.1]],[14,2,[-88.2,57.1,-88.2,57.1,-69.0,64.5,-66.2,65.6]]],"g":14,"maal":[["n",5,-150,196,"skur"],["oe",7,176,-118,"halm"],["v",10,-196,-34,"halm"],["s",11,-14,-150,"halm"]]};
  const BW = 2240, BH = 1548, KM = BW / 510, SIN = Math.sin(55 * Math.PI / 180), COS = Math.cos(55 * Math.PI / 180), YC = 20;
  const px = (x, y, z = 0) => [x * KM + BW / 2, BH / 2 - ((y - YC) * SIN + z * COS) * KM];
  const kanter = NET.e.map(([a, b, p], i) => { const pkt = []; for (let k = 0; k < p.length; k += 2) pkt.push([p[k], p[k + 1]]); const l = [0]; for (let k = 1; k < pkt.length; k++) l.push(l[k - 1] + Math.hypot(pkt[k][0] - pkt[k - 1][0], pkt[k][1] - pkt[k - 1][1])); return { i, a, b, pkt, l, len: l[l.length - 1] }; });
  const naboer = NET.n.map((_, n) => kanter.filter(k => k.a === n || k.b === n).map(k => ({ k, til: k.a === n ? k.b : k.a })));
  // sted på en kant, s meter fra knuden "fra": [x, y, retning]
  function sted(k, fra, s) {
    const d = clamp(k.a === fra ? s : k.len - s, 0, k.len), f = k.a === fra ? 1 : -1; let i = 1; while (i < k.l.length - 1 && k.l[i] < d) i++;
    const a = k.pkt[i - 1], b = k.pkt[i], u = (d - k.l[i - 1]) / (k.l[i] - k.l[i - 1] || 1);
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2((b[1] - a[1]) * f, (b[0] - a[0]) * f)];
  }
  function afstande(maal) { // korteste vej fra hver knude til brandstedet
    const d = NET.n.map(() => 1e9); d[maal] = 0;
    for (let om = 0; om < NET.n.length; om++) for (const k of kanter) { if (d[k.a] + k.len < d[k.b]) d[k.b] = d[k.a] + k.len; if (d[k.b] + k.len < d[k.a]) d[k.a] = d[k.b] + k.len; }
    return d;
  }

  // ---------- Mål fra tegningerne (pak.py skriver tallene)
  const BIL = { w: 780, h: 479, drej: [472.7, 106.3], luge: [401.1, 125.5], jord: 420.9, blink: [[580.8, 134.4], [604.6, 120.6]], kanon: 107.9 };
  const TING = { halm: { w: 600, h: 436, jord: 338.5, ild: [[230.4, 227.6, 1.15], [346.4, 233.6, 1.2], [288.4, 116.9, 1.3], [479, 235.3, 1], [106.6, 224.2, 1], [288.4, 300, .9]] },
    skur: { w: 560, h: 458, jord: 361.4, ild: [[175.5, 141.2, 1.15], [337.5, 149.6, 1.2], [262, 62, 1], [318, 268.3, 1.1], [181.1, 300, 1.25], [395, 225, .95]] } };
  const HOR = .4345; // horisonten i mark.webp

  const S = lav({ start, trin, tegn, maal, forfra, melodi: MELODI });
  const elPoint = S.$('.spil-point'), elTal = S.$('.spil-point b'), elAebler = S.$('.brand-aebler'), mus = !matchMedia('(hover:none)').matches;
  let fase = 'hvile', faseT = 0, tid = 0, maalet, dist, bil, kam = [0, 0], Z = 1, roeg = [], draaber = [], kryds = null, sidstBoble = -9, graenser = [60, 100], aebler = 3;
  let pletter = [], sigte = [0, 0], sigteMaal = [0, 0], sproejt = false, straale = [0, 0], tast = {}, tastet = false, sod = 0, sodet = {}, blusSagt = false, vinkel = -.3, nede = false;
  const anden = () => S.fig[S.hvem === 'a' ? 'l' : 'a'], mig = () => S.fig[S.hvem];

  // ---------- Lyd: sirene, klokke, vand og sydende gløder, lavet på stedet. Følger missionens lydknap.
  let ac = null, vandG = null, ildG = null, stoej = null, sireneT = 0;
  const stille = () => S.$('.spil-lyd').getAttribute('aria-pressed') === 'true';
  const hoerbar = () => ac && ac.state === 'running' && !stille();
  function lydKlar() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
      stoej = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = stoej.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const sluse = (type, f, q) => { const s = ac.createBufferSource(), fi = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = stoej; s.loop = true; fi.type = type; fi.frequency.value = f; fi.Q.value = q; g.gain.value = 0; s.connect(fi).connect(g).connect(ac.destination); s.start(); return g; };
      vandG = sluse('bandpass', 2400, .5); ildG = sluse('lowpass', 420, .3);
      setInterval(() => { if (S.pause || document.hidden || S.tilstand !== 'spil' || stille()) { vandG.gain.value = 0; ildG.gain.value = 0; } }, 150);
    }
    if (ac.state === 'suspended') ac.resume();
  }
  function tone(f, t0, l, v, type = 'sine', f2 = f) { if (!hoerbar()) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + l); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.setValueAtTime(v, n + l * .7); g.gain.exponentialRampToValueAtTime(.0004, n + l); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + l + .03); }
  function sus(l = .5, v = .07) { if (!hoerbar()) return; const s = ac.createBufferSource(), fi = ac.createBiquadFilter(), g = ac.createGain(), n = ac.currentTime; s.buffer = stoej; fi.type = 'highpass'; fi.frequency.setValueAtTime(900, n); fi.frequency.exponentialRampToValueAtTime(5200, n + l); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0005, n + l); s.connect(fi).connect(g).connect(ac.destination); s.start(n, Math.random()); s.stop(n + l + .05); }
  const styrke = (g, v) => { if (g) g.gain.setTargetAtTime(hoerbar() ? v : 0, ac.currentTime, .06); };

  // ---------- Fælles tegnehjælp
  function flamme(c, x, y, h, tt, f) { // én flammetunge med fire farver. (x, y) er foden, h er højden
    for (const [farve, bh, bb] of [['#e4421a', 1, 1], ['#f58a1c', .76, .8], ['#ffcf3f', .52, .58], ['#fff3b8', .27, .32]]) {
      const hh = h * bh * (1 + .09 * Math.sin(tt * 9 + f * 3 + bh * 5)), w = h * .4 * bb, sv = Math.sin(tt * 6.3 + f + bh * 2) * h * .11 * bh, sv2 = Math.sin(tt * 11 + f * 2) * h * .05, y0 = y - h * .1 * bb;
      c.fillStyle = farve; c.beginPath(); c.moveTo(x - w, y0); c.bezierCurveTo(x - w * 1.15, y - hh * .45, x - w * .25 + sv2, y - hh * .62, x + sv, y - hh); c.bezierCurveTo(x + w * .2 + sv2, y - hh * .6, x + w * 1.15, y - hh * .42, x + w, y0); c.bezierCurveTo(x + w, y + h * .12 * bb, x - w, y + h * .12 * bb, x - w, y0); c.fill();
    }
  }
  function baal(c, x, y, h, tt, f) { // tre tunger og et skær
    const g = c.createRadialGradient(x, y - h * .4, 0, x, y - h * .4, h * 1.25); g.addColorStop(0, 'rgba(255,170,40,.34)'); g.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = g; c.fillRect(x - h * 1.3, y - h * 1.7, h * 2.6, h * 2.6);
    flamme(c, x - h * .3, y, h * .62, tt, f + 2.1); flamme(c, x + h * .32, y, h * .7, tt * 1.1, f + 4.3); flamme(c, x, y + h * .03, h, tt * .93, f);
  }
  function puf(x, y, vx, vy, rr, liv, damp) { if (roeg.length < (rolig ? 50 : 190)) roeg.push({ x, y, vx, vy, r: rr, liv, max: liv, damp, f: r(0, 7) }); }
  const skyer = [[58, 55, 53], [246, 249, 250]].map(([rr, g, b]) => { const k = document.createElement('canvas'), c = k.getContext('2d'); k.width = k.height = 96; const q = c.createRadialGradient(48, 48, 0, 48, 48, 48); q.addColorStop(0, `rgba(${rr},${g},${b},1)`); q.addColorStop(.55, `rgba(${rr},${g},${b},.75)`); q.addColorStop(1, `rgba(${rr},${g},${b},0)`); c.fillStyle = q; c.fillRect(0, 0, 96, 96); return k; });
  function tegnRoeg(c, sk = 1, fx = 0, fy = 0) {
    for (const p of roeg) { const k = p.liv / p.max, rr = p.r * (2.5 - k * 1.3) * sk; c.globalAlpha = Math.min(1, (1 - k) * 6) * Math.min(1, k * 1.6) * (p.damp ? .7 : .62); c.drawImage(skyer[p.damp ? 1 : 0], p.x * sk + fx - rr, p.y * sk + fy - rr, rr * 2, rr * 2); }
    c.globalAlpha = 1;
  }
  function rykRoeg(dt) { for (const p of roeg) { p.liv -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx += dt * (p.damp ? 4 : 9); } roeg = roeg.filter(p => p.liv > 0); }
  const sig = (tekst, tid_ = 2.6, vigtig = true) => { if (!vigtig && S.ur - sidstBoble < 8) return; sidstBoble = S.ur; S.boble(tekst, hjStd, tid_); };
  const hjMaal = () => { const s = clamp(Math.min(S.W, S.H) * .00036, .14, .2); return [S.W - 470 * s, S.H + 70 * s, s]; }, hjStd = () => { const [x, y, s] = hjMaal(); return [x - 40 * s, y - 900 * s]; };

  // ---------- Første del: brandbilen kører selv, og man vælger vej i krydsene
  const DEL2 = ['mark', 'bil', 'kanon', 'halm', 'skur']; // billederne til slukningen hentes, mens man læser startskærmen og kører
  const zoom = () => Math.max(S.W / BW, S.H / BH, clamp(Math.min(S.W, S.H) / 560, .72, 1.05));
  const bilSted = () => sted(bil.k, bil.fra, bil.s);
  function udveje(knude, uden) { return naboer[knude].filter(n => !uden.includes(n.k.i)); }
  function nytKryds(knude, uden) { // der skal vælges vej i denne knude
    const ud = udveje(knude, uden).map(n => { const [x, y, v] = sted(n.k, knude, Math.min(19, n.k.len * .6)); return { ...n, x, y, v, rigtig: dist[n.til] < dist[knude] }; });
    kryds = { knude, ud, t: 0 }; S.ler.style.cursor = 'pointer';
  }
  function vaelg(u) { if (!kryds || bil.naeste) return; bil.naeste = u; S.lyd('tik'); S.ler.style.cursor = ''; }
  function vaelgRetning(dx, dy) { // tryk eller piletast: den udvej, der passer bedst til retningen
    if (!kryds || bil.naeste || fase !== 'koer') return; const n = NET.n[kryds.knude], [nx, ny] = px(n[0], n[1]); let bedst = null, bv = .2;
    for (const u of kryds.ud) { const [ux, uy] = px(u.x, u.y), l = Math.hypot(ux - nx, uy - ny), l2 = Math.hypot(dx, dy) || 1, p = ((ux - nx) * dx + (uy - ny) * dy) / l / l2; if (p > bv) { bv = p; bedst = u; } }
    if (bedst) vaelg(bedst);
  }
  function tagKant(u, fra) { bil.kom = bil.k.i; bil.k = u.k; bil.fra = fra; bil.til = u.til; bil.s = 0; bil.naeste = null; bil.forkert = !u.rigtig; bil.graense = Math.min(u.k.len * .6, 36); if (u.rigtig) S.lyd('find'); kryds = null; }
  function trin1(dt) {
    const k = bil.k, rest = k.len - bil.s, ud = udveje(bil.til, [k.i]);
    if (bil.bak) { // bakker tilbage til krydset efter en forkert vej
      bil.hold -= dt; if (bil.hold > 0) return;
      bil.v = Math.max(-9, bil.v - 14 * dt); bil.s += bil.v * dt; if ((bil.bip -= dt) < 0) { bil.bip = .62; tone(1175, 0, .2, .03); }
      if (bil.s <= 0) { bil.s = 0; bil.v = 0; bil.bak = false; bil.doede.push(k.i); const fri = udveje(bil.fra, bil.doede.concat(bil.kom)); if (fri.length === 1) tagKant({ ...fri[0], rigtig: true }, bil.fra); else nytKryds(bil.fra, bil.doede.concat(bil.kom)); }
      return;
    }
    if (kryds && kryds.knude === bil.fra && bil.s === 0) { if (bil.naeste) tagKant(bil.naeste, bil.fra); else { bil.v = 0; return; } } // holder midt i krydset og venter
    let stop = 1e9; // hvor langt fremme skal bilen holde
    if (bil.forkert) stop = bil.graense - bil.s;
    else if (bil.til === maalet.stop) stop = rest;
    else if (!ud.length) stop = rest - 5;
    else if (ud.length > 1) { if (!kryds && rest < 62) nytKryds(bil.til, [k.i]); if (!bil.naeste) stop = rest - 9; }
    const vmax = 15, oensket = Math.min(vmax, Math.sqrt(Math.max(0, 2 * 11 * stop)) + (stop > .3 ? 1.2 : 0));
    bil.v = oensket > bil.v ? Math.min(oensket, bil.v + 9 * dt) : Math.max(oensket, bil.v - 22 * dt); bil.s += bil.v * dt;
    if (stop <= .3 && bil.v < 1.5) {
      bil.v = 0;
      if (bil.forkert || (!ud.length && bil.til !== maalet.stop)) { bil.bak = true; bil.hold = .9; bil.bip = 0; bil.forkert = false; S.lyd('bump'); sig(ud.length || bil.s < k.len - 8 ? t.forkert : t.blind, 2.6); anden().kig = [0, -.6]; anden().gys(.8); mig().gys(.8); }
      else if (bil.til === maalet.stop) { fase = 'skift'; faseT = 0; S.boble(null); S.lyd('find'); }
    }
    if (bil.s >= k.len && bil.til !== maalet.stop) { // gennem knuden
      if (ud.length === 1) tagKant({ ...ud[0], rigtig: true }, bil.til); else if (bil.naeste) tagKant(bil.naeste, bil.til); else bil.s = k.len;
    }
    if ((sireneT -= dt) < 0) { sireneT = 1.04; tone(466, 0, .5, .02, 'triangle'); tone(622, .52, .5, .02, 'triangle'); }
  }
  function tegn1(c) {
    const W = S.W, H = S.H, [bx, by, bv] = bilSted(), [ix, iy] = px(bx, by), vw = W / Z, vh = H / Z, sx = clamp(kam[0] - vw / 2, 0, BW - vw), sy = clamp(kam[1] - vh / 2, 0, BH - vh), sk = p => [(p[0] - sx) * Z, (p[1] - sy) * Z], ms = KM * Z;
    c.drawImage(B.by, sx, sy, vw, vh, 0, 0, W, H);
    // ilden og røgen på marken
    const il = maalet ? sk(px(maalet.x, maalet.y, 3)) : null;
    if (il && fase !== 'hvile') { tegnRoeg(c, Z, -sx * Z, -sy * Z); baal(c, il[0], il[1] + 4 * ms, 11 * ms, S.ur, 1); if (maalet.slags === 'halm') baal(c, il[0] + 6 * ms, il[1] + 5 * ms, 7 * ms, S.ur * 1.1, 3); }
    // pilene i krydset ligger på vejen
    if (kryds && fase === 'koer') {
      const ind = glid(clamp(kryds.t * 4, 0, 1));
      for (const u of kryds.ud) {
        const [ax, ay] = sk(px(u.x, u.y)), valgt = bil.naeste === u, puls = valgt ? 1.12 : 1 + .07 * Math.sin(S.ur * 6), m = Math.max(ms, 3.5) * ind * puls;
        c.save(); c.translate(ax, ay); c.scale(1, SIN + .12); c.rotate(-u.v); c.globalAlpha = bil.naeste && !valgt ? .35 : 1;
        c.beginPath(); c.moveTo(-8.5 * m, -3 * m); c.lineTo(.5 * m, -3 * m); c.lineTo(.5 * m, -7.2 * m); c.lineTo(9.5 * m, 0); c.lineTo(.5 * m, 7.2 * m); c.lineTo(.5 * m, 3 * m); c.lineTo(-8.5 * m, 3 * m); c.closePath();
        c.lineJoin = 'round'; c.shadowColor = 'rgba(20,30,20,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.lineWidth = 2.2 * m; c.strokeStyle = '#FBF8F1'; c.stroke(); c.shadowColor = 'transparent'; c.fillStyle = '#B23425'; c.fill(); c.restore();
      }
    }
    // brandbilen: 24 tegninger rundt, den nærmeste vælges
    const n = ((Math.round(bil.vis / (Math.PI / 12)) % 24) + 24) % 24, cw = 132, ch = 120, s = 2.6 * KM / (176 / 10.4 * .75) * Z, [tx, ty] = sk([ix, iy]);
    c.drawImage(B['bil-oppe'], n % 6 * cw, Math.floor(n / 6) * ch, cw, ch, tx - cw * s / 2, ty - ch * s / 2 - 8.7 * s, cw * s, ch * s);
    if (S.tilstand !== 'start' || Mission.til) mig().tegn(c, tx - Math.cos(bil.vis) * 6 * s, ty - 27 * s + Math.sin(bil.vis) * 3 * s, .052 * s);
    if (fase !== 'hvile' && Math.floor(S.ur * 5) % 2 === 0 && !rolig) { const g = c.createRadialGradient(tx, ty - 26 * s, 0, tx, ty - 26 * s, 34 * s); g.addColorStop(0, 'rgba(90,170,255,.75)'); g.addColorStop(1, 'rgba(90,170,255,0)'); c.fillStyle = g; c.fillRect(tx - 40 * s, ty - 66 * s, 80 * s, 80 * s); }
    // er røgen uden for billedet, viser en lille røgsky i kanten, hvilken vej det er
    if (il && fase === 'koer') {
      const m = 48, x0 = m, x1 = W - m, y0 = 112, y1 = H - m - 6;
      if (il[0] < x0 - 20 || il[0] > x1 + 20 || il[1] < y0 - 30 || il[1] > y1 + 20) {
        const dx = il[0] - tx, dy = il[1] - ty; let f = 1e9; if (dx > 0) f = Math.min(f, (x1 - tx) / dx); if (dx < 0) f = Math.min(f, (x0 - tx) / dx); if (dy > 0) f = Math.min(f, (y1 - ty) / dy); if (dy < 0) f = Math.min(f, (y0 - ty) / dy);
        const kx = tx + dx * f, ky = ty + dy * f, v = Math.atan2(dy, dx), b = 1 + .08 * Math.sin(S.ur * 5);
        c.save(); c.translate(kx, ky); c.shadowColor = 'rgba(20,30,20,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.fillStyle = '#FBF8F1'; c.beginPath(); c.arc(0, 0, 27 * b, v + .5, v - .5 + Math.PI * 2); c.lineTo(Math.cos(v) * 40 * b, Math.sin(v) * 40 * b); c.closePath(); c.fill(); c.shadowColor = 'transparent';
        c.fillStyle = '#5b5957'; for (const [qx, qy, qr] of [[-8, 0, 8], [1, -6, 10], [9, 1, 7], [0, 4, 8]]) { c.beginPath(); c.arc(qx, qy - 7, qr, 0, 7); c.fill(); } flamme(c, 0, 19, 17, S.ur, 2); c.restore();
      }
    }
  }

  // ---------- Anden del: sluk ilden med vandkanonen
  function plads() { // hvor tingene står. Stående telefon: bilen nederst, ilden over den. Liggende: side om side
    const W = S.W, H = S.H, hoej = W < H * .95, hy = H * (hoej ? .37 : .4), tw = hoej ? Math.min(W * 1.06, H * .62) : Math.min(W * .47, H * 1.02), th = tw * BIL.h / BIL.w, bx = hoej ? -tw * .3 : W * .03, by = H * (hoej ? .91 : .94) - th * BIL.jord / BIL.h;
    const g = TING[maalet ? maalet.slags : 'halm'], ow = hoej ? Math.min(W * .66, H * .4) : Math.min(W * .36, H * .66), os = ow / g.w, ox = (hoej ? W * .64 : W * .71) - ow / 2, oy = H * (hoej ? .575 : .76) - g.jord * os;
    return { hoej, hy, tw, bx, by, bs: tw / BIL.w, g, ow, os, ox, oy };
  }
  const bilP = (L, p) => [L.bx + p[0] * L.bs, L.by + p[1] * L.bs];
  function sodTegning(navn) { // den sodede udgave laves på stedet
    if (sodet[navn]) return sodet[navn]; const b = B[navn], k = document.createElement('canvas'), c = k.getContext('2d'); k.width = b.width; k.height = b.height; c.drawImage(b, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(24,17,13,.66)'; c.fillRect(0, 0, k.width, k.height);
    let fr = 7; const tal = () => (fr = (fr * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { const x = tal() * k.width, y = tal() * k.height, rr = 18 + tal() * 46, g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(8,6,5,.5)'); g.addColorStop(1, 'rgba(8,6,5,0)'); c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    return sodet[navn] = k;
  }
  function startSluk() {
    const L = plads(); fase = 'sluk'; faseT = 0; roeg = []; draaber = []; sod = .12; blusSagt = false; sproejt = false; nede = false; straale = [0, 0]; tastet = false;
    pletter = L.g.ild.map(([x, y, st], i) => ({ x, y, st, h: 1, f: i * 1.7, ramt: 0, ude: false, lav: 1 }));
    sigte = sigteMaal = [L.ox + L.ow * .5, L.oy - L.ow * .2]; elTal.textContent = pletter.length; sig(t.fremme[mus ? 1 : 0], 3.4); mig().kig = [.8, -.2]; mig().hold = false; mig().spil('op'); anden().peg = null;
  }
  const pletSted = (L, p) => [L.ox + p.x * L.os, L.oy + p.y * L.os];
  function bane(L) { // vandets bue fra mundingen til sigtet
    const d = bilP(L, BIL.drej), maalx = Math.max(sigte[0], d[0] + 30), dx = maalx - d[0], dy = sigte[1] - d[1], l = Math.hypot(dx, dy), top = [d[0] + dx * .5, Math.min(d[1], sigte[1]) - l * .28 - 18];
    vinkel = clamp(Math.atan2(top[1] - d[1], top[0] - d[0]), -1.35, .25); const rr = BIL.kanon * L.bs * 1.45 * .96, m = [d[0] + Math.cos(vinkel) * rr, d[1] + Math.sin(vinkel) * rr];
    return { m, top: [lerp(m[0], maalx, .5), top[1]], slut: [maalx, sigte[1]] };
  }
  const paaBane = (b, u) => { const v = 1 - u; return [v * v * b.m[0] + 2 * v * u * b.top[0] + u * u * b.slut[0], v * v * b.m[1] + 2 * v * u * b.top[1] + u * u * b.slut[1]]; };
  function trin2(dt) {
    const L = plads(), fart = Math.min(S.W, S.H) * .75;
    if (tastet) { sigteMaal = [clamp(sigteMaal[0] + ((tast.ArrowRight ? 1 : 0) - (tast.ArrowLeft ? 1 : 0)) * fart * dt, L.ox - L.ow * .2, S.W - 8), clamp(sigteMaal[1] + ((tast.ArrowDown ? 1 : 0) - (tast.ArrowUp ? 1 : 0)) * fart * dt, 70, S.H * .9)]; sproejt = fase === 'sluk'; }
    const kf = Math.min(1, dt * 14); sigte = [lerp(sigte[0], sigteMaal[0], kf), lerp(sigte[1], sigteMaal[1], kf)];
    if (sproejt) { straale[0] = 0; straale[1] = Math.min(1, straale[1] + dt * 3.4); } else { straale[0] = Math.min(1, straale[0] + dt * 3.4); if (straale[0] >= 1) straale = [0, 0]; }
    const b = bane(L), rammer = sproejt && straale[1] >= 1, R = L.ow * .18; let hede = 0, tilbage = 0;
    for (const p of pletter) {
      if (p.ude) continue; const [x, y] = pletSted(L, p), fh = L.ow * .2 * p.st * (.32 + .68 * p.h), d = Math.hypot(sigte[0] - x, sigte[1] - (y - fh * .35)); p.ramt -= dt;
      if (rammer && d < R * 1.3) { p.h -= dt * (1 - .45 * d / (R * 1.3)) / (3 * p.st); p.ramt = .35; p.lav = Math.min(p.lav, p.h); if (Math.random() < dt * 14) puf(x + r(-fh, fh) * .3, y - fh * .4, r(-10, 14), r(-70, -40), r(5, 9) * L.os * 1.6, r(.5, .9), true); }
      else if (p.ramt <= 0 && p.h < 1) { p.h = Math.min(1, p.h + dt / 7); if (p.h > .97 && p.lav < .5 && !blusSagt) { blusSagt = true; sig(t.blus, 2.8, false); mig().gys(.7); anden().gys(.9); } }
      if (p.h <= 0) { p.ude = true; sus(.6, .06); S.lyd('find'); for (let i = 0; i < 9; i++) puf(x + r(-14, 14), y - r(0, 20), r(-18, 22), r(-80, -34), r(6, 12) * L.os * 1.6, r(.7, 1.3), true); elTal.textContent = pletter.filter(q => !q.ude).length; elPoint.classList.remove('plus'); void elPoint.offsetWidth; elPoint.classList.add('plus'); mig().jubel(false, .5); anden().jubel(false, .7); continue; }
      hede += p.h; tilbage++;
      if (Math.random() < dt * (rolig ? 2 : 5) * p.h) puf(x + r(-6, 6), y - fh * .9, r(4, 16), r(-58, -36), r(7, 12) * L.os * 1.7, r(1.6, 2.6), false);
    }
    sod = Math.min(.82, sod + dt * hede / pletter.length * .035);
    if (rammer && !rolig) for (let i = 0; i < 2; i++) draaber.push({ x: b.slut[0], y: b.slut[1], vx: r(-90, 90), vy: r(-170, -30), liv: r(.25, .5) });
    for (const d of draaber) { d.liv -= dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 620 * dt; } draaber = draaber.filter(d => d.liv > 0);
    styrke(vandG, sproejt ? .05 : 0); styrke(ildG, .05 * hede / pletter.length * (.7 + .3 * Math.sin(S.ur * 23)));
    mig().kig = [clamp((sigte[0] - L.bx - L.tw * .5) / 200, -1, 1), clamp((sigte[1] - L.by) / 200, -1, .6)]; anden().kig = [-.7, -.5];
    { const g = mig(), d = bilP(L, BIL.drej), kw = 216 * L.bs * 1.45, ry = sproejt && !rolig ? Math.sin(S.ur * 46) * kw * .006 : 0, co = Math.cos(vinkel), si = Math.sin(vinkel), paaRoer = (a, n) => [d[0] + co * a * kw - si * n * kw + ry, d[1] + si * a * kw + co * n * kw + ry];
      g.greb = g.glad > 0 && g.stor ? null : [paaRoer(.16, .012), paaRoer(-.02, .012)]; g.haeld = (sproejt ? .1 : .04) + clamp(-vinkel - .3, -.3, .6) * -.07 + (sproejt && !rolig ? Math.sin(S.ur * 46) * .006 : 0); }
    if (!tilbage && fase === 'sluk') { fase = 'faerdig'; faseT = 0; sproejt = false; S.lyd('stor'); mig().jubel(true, 1.6); anden().jubel(true, 1.6); anden().vink = 2; S.boble(t.godt, hjStd, 2); }
  }
  // Marken og det, der brænder, ligger stille. De tegnes én gang i skærmens størrelse og kun om, når skærmen eller stedet skifter.
  const grund = document.createElement('canvas'); let grundNoegle = '';
  function laegGrund(L, sb, navn) {
    const noegle = [S.W, S.H, S.dpr, navn].join(); if (noegle === grundNoegle) return; grundNoegle = noegle; grund.width = S.ler.width; grund.height = S.ler.height;
    const c = grund.getContext('2d'); c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.imageSmoothingQuality = 'medium';
    c.drawImage(B.mark, (S.W - 1400 * sb) / 2, L.hy - 962 * HOR * sb, 1400 * sb, 962 * sb); c.drawImage(B[navn], L.ox, L.oy, L.ow, L.g.h * L.os);
  }
  function tegn2(c) {
    const W = S.W, H = S.H, L = plads(), sb = Math.max(W / 1400, (H - L.hy) / (962 * (1 - HOR)), L.hy / (962 * HOR)), g = L.g, navn = maalet.slags;
    laegGrund(L, sb, navn); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(grund, 0, 0); c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    // det, der brænder, med sod, der kommer frem, jo længere det brænder
    c.globalAlpha = sod; c.drawImage(sodTegning(navn), L.ox, L.oy, L.ow, g.h * L.os); c.globalAlpha = 1;
    tegnRoeg(c);
    for (const p of pletter) { if (p.ude) continue; const [x, y] = pletSted(L, p); baal(c, x, y, L.ow * .2 * p.st * (.32 + .68 * p.h), S.ur + p.f, p.f); }
    // brandbilen med gnomen i lugen og kanonen
    c.drawImage(B.bil, L.bx, L.by, L.tw, L.tw * BIL.h / BIL.w);
    if (!rolig && Math.floor(S.ur * 4) % 2 === 0) for (const q of BIL.blink) { const [x, y] = bilP(L, q), rr = 46 * L.bs, gl = c.createRadialGradient(x, y, 0, x, y, rr); gl.addColorStop(0, 'rgba(110,180,255,.7)'); gl.addColorStop(1, 'rgba(110,180,255,0)'); c.fillStyle = gl; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    const lu = bilP(L, BIL.luge), fs = .37 * L.tw / 885; mig().tegn(c, lu[0], lu[1] + 16 * L.bs, fs, 'krop');
    const b = bane(L), d = bilP(L, BIL.drej), kw = 216 * L.bs * 1.45;
    // vandet: en bue i tre lag og dråber, der sprøjter
    if (straale[1] > straale[0]) {
      const n = 22, pk = []; for (let i = 0; i <= n; i++) pk.push(paaBane(b, lerp(straale[0], straale[1], i / n))); const u = L.bs * 1.9;
      const streg = (bred, farve, prik) => { c.lineWidth = bred * u; c.strokeStyle = farve; c.setLineDash(prik ? [9 * u, 12 * u] : []); c.lineDashOffset = -S.ur * 420 * u; c.beginPath(); pk.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); };
      c.lineCap = c.lineJoin = 'round'; streg(13, 'rgba(120,190,235,.5)'); streg(8, '#bfe3fa'); streg(3.4, '#ffffff', !rolig); c.setLineDash([]);
      if (straale[1] >= 1 && sproejt) { c.fillStyle = 'rgba(235,248,255,.75)'; c.beginPath(); c.arc(b.slut[0], b.slut[1], 11 * u * (1 + .2 * Math.sin(S.ur * 30)), 0, 7); c.fill(); }
      c.fillStyle = '#dff1fd'; for (const q of draaber) { c.globalAlpha = Math.min(1, q.liv * 4); c.beginPath(); c.arc(q.x, q.y, 2.6 * u, 0, 7); c.fill(); } c.globalAlpha = 1;
    }
    c.save(); c.translate(d[0], d[1]); c.rotate(vinkel); c.drawImage(B.kanon, -kw / 2, -kw / 2, kw, kw); c.restore();
    mig().tegn(c, lu[0], lu[1] + 16 * L.bs, fs, 'arme'); // hænderne ligger oven på strålerøret
  }

  // ---------- Den lille film i starten (Lucas, 23. dec 2026): man ser brandstationen, porten går op, brandbilen kører ud, og så stiger man op til kortet.
  // Garagen er tegnet efter fotoet fra 2012 (hvide blokke, rød plade i gavlen, bred port). Billederne og målene laves af r_station.py og pak_station.py.
  // Kameraet ser lige ind, så porten er en firkant i billedet, og bilen kan gøres større, som den kommer nærmere. Vises første gang på siden; et tryk springer den over.
  const ST = {"w":1200,"h":900,"f":1858.0,"cx":553.6,"cy":523.6,"kam":[-0.6,-24.0,2.3],"port":[[433.6,364.8],[766.4,701.6]],"lampe":[600.4,330.7],"klokke":[815.1,441.6],"portb":{"x":428.6,"y":365.1,"w":343,"h":336},"bil":{"w":1084,"h":592,"yf":-10.8,"anker":[517.1,539.6],"luge":[-0.2,3.62,3.44]}};
  const FILM = { port: [.55, 1.75], ud: [1.85, 3.75], op: 3.7, stig: 4.75, slut: 5.6 }; let filmSet = false;
  function filmFlade() { const k = Math.max(S.W / ST.w, S.H / ST.h); return { k, ox: clamp(S.W / 2 - 600 * k, S.W - ST.w * k, 0), oy: clamp(S.H * .5 - 506 * k, S.H - ST.h * k, 0) }; }
  const filmYf = () => { const u = clamp((faseT - FILM.ud[0]) / (FILM.ud[1] - FILM.ud[0]), 0, 1), bak = Math.sin(clamp(u / .12, 0, 1) * Math.PI) * .25, v = clamp((u - .1) / .9, 0, 1); return 2.4 + bak + (-9 - 2.4) * (1 - Math.pow(1 - v, 2.6)); }; // sætter sig lidt tilbage, kører ud og bremser
  function trinFilm(dt) {
    const f = faseT, f0 = f - dt, ved = t0 => f >= t0 && f0 < t0;
    if (f < FILM.ud[0] && Math.floor(f / .13) !== Math.floor(f0 / .13)) tone(1568, 0, .1, .028);                       // klokken
    if (f > FILM.port[0] && f < FILM.port[1] && Math.floor(f / .09) !== Math.floor(f0 / .09)) tone(96, 0, .06, .03, 'triangle', 80); // porten rasler op
    if (ved(FILM.ud[0])) { tone(147, 0, .5, .05, 'triangle'); tone(185, 0, .5, .035, 'triangle'); }                      // hornet
    if (ved(.15)) { anden().gys(.6); sig(t.brand, 3); }
    if (ved(FILM.op)) { mig().spil('op'); mig().vink = 1.1; mig().kig = [.2, -.2]; }
    if (f >= FILM.slut) startAlarm(true);
  }
  function tegnFilm(c) {
    const { k, ox, oy } = filmFlade(), f = faseT, [kx, ky, kz] = ST.kam, u = glid(clamp((f - FILM.stig) / (FILM.slut - FILM.stig), 0, 1));
    c.fillStyle = '#2f7fd6'; c.fillRect(0, 0, S.W, S.H);
    c.save(); c.translate(S.W / 2, S.H * (.5 + u * 1.05)); c.scale(1 + u * .25, 1 + u * .25); c.translate(-S.W / 2, -S.H / 2); c.translate(ox, oy); c.scale(k, k); // til sidst stiger man op: billedet glider ned og væk
    c.drawImage(B.station, 0, 0, ST.w, ST.h);
    const yf = filmYf(), d = yf - ky, q = (ST.bil.yf - ky) / d, P = (x, y, z) => [ST.cx + ST.f * (x - kx) / (y - ky), ST.cy - ST.f * (z - kz) / (y - ky)];
    const [[px0, py0], [px1, py1]] = ST.port, aaben = glid(clamp((f - FILM.port[0]) / (FILM.port[1] - FILM.port[0]), 0, 1)), koerer = f > FILM.ud[0] && f < FILM.ud[1], hop = koerer && !rolig ? Math.sin(f * 21) * 1.6 * q : 0, [ax, ay] = P(0, yf, 0);
    const bil = () => {
      if (f > FILM.op - .05) { const [lx, ly] = P(ST.bil.luge[0], yf + ST.bil.luge[1], ST.bil.luge[2]); mig().tegn(c, lx, ly + 34 * q + hop, .0031 * ST.f / (d + ST.bil.luge[1])); }
      c.drawImage(B['station-bil'], ax - ST.bil.anker[0] * q, ay - ST.bil.anker[1] * q + hop, ST.bil.w * q, ST.bil.h * q);
      const glo = (x, y, z, rr, farve) => { const [gx, gy] = P(x, yf + y, z), g = c.createRadialGradient(gx, gy + hop, 0, gx, gy + hop, rr * q); g.addColorStop(0, farve + '.85)'); g.addColorStop(1, farve + '0)'); c.fillStyle = g; c.fillRect(gx - rr * q, gy + hop - rr * q, rr * q * 2, rr * q * 2); };
      for (const sx of [-1, 1]) glo(sx * .86, 0, 1.32, 46, 'rgba(255,244,200,');                                             // forlygterne
      if (!rolig) glo(Math.floor(f * 5) % 2 ? .5 : -.5, 1.15, 3.5, 60, 'rgba(110,180,255,');                                  // de blå blink skiftes
    };
    c.save(); c.beginPath(); c.rect(px0, py0, px1 - px0, py1 - py0); c.clip();
    if (yf > 0) { bil(); c.fillStyle = `rgba(16,18,22,${.5 * clamp(yf / 2.4, 0, 1)})`; c.fillRect(px0, py0, px1 - px0, py1 - py0); }    // inde i garagen står bilen i halvmørke
    if (aaben < 1) c.drawImage(B['station-port'], ST.portb.x, ST.portb.y - aaben * (ST.portb.h + 4), ST.portb.w, ST.portb.h);
    c.restore();
    if (f < FILM.ud[0] + .3 && !rolig && Math.floor(f * 6) % 2 === 0) { const [lx, ly] = ST.lampe, g = c.createRadialGradient(lx, ly, 0, lx, ly, 70); g.addColorStop(0, 'rgba(255,90,60,.8)'); g.addColorStop(1, 'rgba(255,90,60,0)'); c.fillStyle = g; c.fillRect(lx - 70, ly - 70, 140, 140); } // lampen over porten
    if (yf <= 0) bil();
    c.restore();
    if (f < .4) { c.fillStyle = `rgba(251,248,241,${1 - glid(f / .4)})`; c.fillRect(0, 0, S.W, S.H); }
  }

  // ---------- Fælles forløb
  function saetAebler(n) { aebler = n; [...elAebler.children].forEach((e, i) => { e.className = i < n ? '' : 'vaek'; }); }
  function forfra() {
    fase = 'hvile'; maalet = null; kryds = null; roeg = []; draaber = []; pletter = []; sproejt = false; tid = 0; S.ler.style.cursor = ''; for (const g of [S.fig.a, S.fig.l]) { g.greb = null; g.haeld = 0; g.peg = null; g.hold = false; }
    const g = NET.g, k = naboer[g].find(n => n.til === 2).k; bil = { k, fra: g, til: 2, s: 0, v: 0, vis: 0, doede: [], kom: -1 }; bil.vis = bilSted()[2];
    Z = zoom(); const n = NET.n[g]; kam = px(n[0], n[1] - 30); elAebler.hidden = true; saetAebler(3); styrke(vandG, 0); styrke(ildG, 0);
  }
  function start() {
    lydKlar(); forfra(); const m = NET.maal[Math.floor(Math.random() * NET.maal.length)]; maalet = { id: m[0], stop: m[1], x: m[2], y: m[3], slags: m[4] }; dist = afstande(maalet.stop);
    // hvor hurtigt skal det gå: vejens længde, et lille ophold i hvert kryds og tiden med vandkanonen
    let kn = NET.g, kr = 0, forrige = -1; for (let i = 0; i < 20 && kn !== maalet.stop; i++) { const ud = naboer[kn].filter(n => n.k.i !== forrige); if (ud.length > 1 && kn !== NET.g) kr++; const v = ud.reduce((a, b) => dist[b.til] < dist[a.til] ? b : a); forrige = v.k.i; kn = v.til; }
    const par = dist[NET.g] / 13 + kr * 2.5 + 27; graenser = [par * 1.3 + 5, par * 1.9 + 16];
    tid = 0; elTal.textContent = TING[maalet.slags].ild.length; elAebler.hidden = false; elAebler.classList.toggle('groen', Mission.til && Mission.hvem === 'l'); saetAebler(3);
    if (!filmSet && !rolig && B.station) { filmSet = true; fase = 'film'; faseT = 0; kam = px(maalet.x, maalet.y + 20); anden().kig = [-.7, -.3]; } else startAlarm(false);
  }
  function startAlarm(fraFilm) { fase = 'alarm'; faseT = 0; fraFilmen = fraFilm; kam = px(maalet.x, maalet.y + 20); anden().kig = [-.6, -.6]; mig().vink = 0; if (!fraFilm) { sig(t.brand, 3.2); anden().gys(.5); } sidstBoble = S.ur; }
  let fraFilmen = false;
  addEventListener('keydown', e => { if (S.tilstand !== 'spil' || S.pause || !e.key.startsWith('Arrow')) return; e.preventDefault(); tast[e.key] = true; if (fase === 'koer') vaelgRetning({ ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0, { ArrowUp: -1, ArrowDown: 1 }[e.key] || 0); else if (fase === 'sluk') tastet = true; });
  addEventListener('keyup', e => { tast[e.key] = false; });
  function trin(dt) {
    if (S.tilstand !== 'spil') { rykRoeg(dt); return; }
    faseT += dt; rykRoeg(dt); if (kryds) kryds.t += dt;
    if (fase === 'film') { trinFilm(dt); return; }
    if (fase === 'koer' || fase === 'sluk') { tid += dt; const n = tid > graenser[1] ? 1 : tid > graenser[0] ? 2 : 3; if (n !== aebler) saetAebler(n); const naer = tid > graenser[0] - 6 && tid < graenser[0] ? 2 : tid > graenser[1] - 6 && tid < graenser[1] ? 1 : -1; [...elAebler.children].forEach((e, i) => e.classList.toggle('snart', i === naer)); }
    if (fase === 'alarm' || fase === 'koer' || fase === 'skift') {
      if (fase === 'alarm') { if (Math.floor(faseT / .12) !== Math.floor((faseT - dt) / .12) && faseT < 2.4) tone(1568, 0, .1, .025); if (faseT > 3.1) { fase = 'koer'; faseT = 0; } }
      if (fase === 'koer') trin1(dt);
      if (fase === 'skift' && faseT > .9 && S.har(DEL2)) startSluk();
      if (fase !== 'sluk') {
        const [x, y, v] = bilSted(); let dv = v - bil.vis; dv = Math.atan2(Math.sin(dv), Math.cos(dv)); bil.vis += dv * Math.min(1, dt * 6); mig().haeld = clamp(dv * Math.cos(bil.vis) * 1.6 + (bil.bak ? -.12 : 0), -.38, .38); mig().kig = [clamp(Math.cos(bil.vis), -1, 1) * .8, clamp(-Math.sin(bil.vis), -1, .6) * -.6]; // gnomen i lugen læner sig i svingene
        mig().hold = fase === 'koer' && bil.v > 7 && !bil.bak; anden().peg = fase === 'alarm' && faseT > .35 && faseT < 2.2 ? [S.W * .5, S.H * .46] : null; // holder på æblet i fart; hjælperen peger på røgen
        const p = px(x, y), frem = 16 * KM, m0 = px(maalet.x, maalet.y + 20), g = NET.n[NET.g], g0 = px(g[0], g[1] - 30);
        if (fase === 'alarm') { const u = rolig ? (faseT > 1.5 ? 1 : 0) : glid(clamp((faseT - 1.5) / 1.5, 0, 1)); kam = [lerp(m0[0], g0[0], u), lerp(m0[1], g0[1], u)]; }
        else { const k = Math.min(1, dt * 2.6), mx = p[0] + Math.cos(bil.vis) * frem * (bil.v / 15), my = p[1] - Math.sin(bil.vis) * frem * SIN * (bil.v / 15) - 12 * KM; kam = [lerp(kam[0], mx, k), lerp(kam[1], my, k)]; }
        if (Math.random() < dt * (rolig ? 4 : 13)) { const [fx, fy] = px(maalet.x + r(-3, 3), maalet.y, 9); puf(fx, fy, r(2, 12), r(-74, -52), r(12, 19), r(3, 4.2), false); }
      }
    } else if (fase === 'sluk' || fase === 'faerdig') {
      trin2(dt);
      if (fase === 'faerdig' && faseT > 1.9) { const s = Math.round(tid); styrke(vandG, 0); styrke(ildG, 0); elAebler.hidden = true; S.slut(t.slut, t.tekst[aebler - 1](s), t.fakta, { aebler, kilde: [t.kilde, 'oebo.html#beredskab'] }); }
    }
  }
  function tegn(c) {
    if (fase === 'film') tegnFilm(c); else if (fase === 'sluk' || fase === 'faerdig') tegn2(c);
    else if (fase === 'alarm' && fraFilmen && faseT < .7) { const u = 1 - glid(faseT / .7); c.save(); c.translate(S.W / 2, S.H / 2); c.scale(1 + u * .3, 1 + u * .3); c.translate(-S.W / 2, -S.H / 2); tegn1(c); c.restore(); c.fillStyle = `rgba(47,127,214,${u})`; c.fillRect(0, 0, S.W, S.H); } // ned fra himlen til kortet
    else tegn1(c);
    if (fase === 'skift') { c.fillStyle = `rgba(251,248,241,${glid(clamp(faseT / .8, 0, 1))})`; c.fillRect(0, 0, S.W, S.H); }
    if (fase === 'sluk' && faseT < .5) { c.fillStyle = `rgba(251,248,241,${1 - glid(faseT / .5)})`; c.fillRect(0, 0, S.W, S.H); }
    if (S.tilstand === 'spil' && fase !== 'skift') { const [x, y, s] = hjMaal(); anden().tegn(c, x, y, s); }
  }
  function maal() { Z = zoom(); }

  // ---------- Finger, mus og taster
  S.ler.addEventListener('pointerdown', e => {
    if (S.tilstand !== 'spil' || S.pause) return; const [x, y] = S.punkt(e);
    if (fase === 'film') { faseT = Math.max(faseT, FILM.stig); return; } // et tryk springer filmen over
    if (fase === 'koer' && kryds) { const n = NET.n[kryds.knude], vw = S.W / Z, vh = S.H / Z, sx = clamp(kam[0] - vw / 2, 0, BW - vw), sy = clamp(kam[1] - vh / 2, 0, BH - vh), [nx, ny] = px(n[0], n[1]); vaelgRetning(x / Z + sx - nx, y / Z + sy - ny); }
    else if (fase === 'sluk') { nede = true; tastet = false; sproejt = true; sigteMaal = [x, y]; try { S.ler.setPointerCapture(e.pointerId); } catch (f) {} }
  });
  S.ler.addEventListener('pointermove', e => { if (fase === 'sluk' && nede) sigteMaal = S.punkt(e); });
  const slip = () => { nede = false; if (!tastet) sproejt = false; };
  S.ler.addEventListener('pointerup', slip); S.ler.addEventListener('pointercancel', slip);

  window.__brand = { get s() { return { fase, faseT, bil, kryds, pletter, tid, graenser, aebler, maalet, plads: fase === 'sluk' ? plads() : null }; }, vaelg, pletSted };
  S.fig.a.toej = S.fig.l.toej = 'brand'; S.fig.a.led = S.fig.l.led = true; // levende led (prøve): albuer, vægt og rigtige bevægelser
  // brandjakke (spil-faelles.js, TOEJ)
  S.koer(['brandbil/station', 'brandbil/station-port', 'brandbil/station-bil', 'brandbil/by', 'brandbil/bil-oppe'], DEL2.map(n => 'brandbil/' + n));
})();
