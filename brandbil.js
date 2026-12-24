// Brandbilen: en mission i Askør og Lilleørs univers. Første del: styr selv brandbilen gennem Askø by efter røgen. Anden del: red halmen, før gnisterne når den.
// Vejene er de rigtige veje i Askø by (© OpenStreetMap). Brandstederne er opdigtede og ligger på åben mark.
// Billederne er lavet til os i Blender (kilde i projektmappen under spilunivers/brandbil). Bygget som beskrevet i spil/missioner/LAESMIG.md.
(() => {
  const { lav, B, clamp, lerp, glid, r, rolig, sprog } = SpilFaelles;
  const T = {
    da: { brand: 'Det brænder! Kør efter røgen.', slut: 'Ilden er slukket',
      tekst: [n => (n ? `Du reddede ${n} af 6 halmballer.` : 'Halmen brændte, men ilden nåede ikke længere.') + ' Prøv at gøre halmen våd, før gnisterne lander.', n => `Du reddede ${n} af 6 halmballer. Godt klaret i den blæst.`, n => n === 6 ? 'Du reddede alle 6 halmballer. Bedre kan det ikke gøres.' : `Du reddede ${n} af 6 halmballer. Flot slukket.`],
      fakta: 'Askø har sin egen brandbil og frivillige brandfolk. Store brande får hjælp fra Lolland med færgen.', kilde: 'Øbo: Beredskab' },
    en: { brand: 'There’s a fire! Follow the smoke.', slut: 'The fire is out',
      tekst: [n => (n ? `You saved ${n} of 6 straw bales.` : 'The straw burned, but the fire got no further.') + ' Try wetting the straw before the sparks land.', n => `You saved ${n} of 6 straw bales. Well done in that wind.`, n => n === 6 ? 'You saved all 6 straw bales. It can’t be done better.' : `You saved ${n} of 6 straw bales. Nicely put out.`],
      fakta: 'Askø has its own fire engine and volunteer firefighters. For big fires, help comes from Lolland by ferry.', kilde: 'Islanders: Emergencies' },
    de: { brand: 'Es brennt! Fahr dem Rauch nach.', slut: 'Das Feuer ist aus',
      tekst: [n => (n ? `Du hast ${n} von 6 Strohballen gerettet.` : 'Das Stroh ist verbrannt, aber weiter kam das Feuer nicht.') + ' Mach das Stroh nass, bevor die Funken landen.', n => `Du hast ${n} von 6 Strohballen gerettet. Gut gemacht bei dem Wind.`, n => n === 6 ? 'Du hast alle 6 Strohballen gerettet. Besser geht es nicht.' : `Du hast ${n} von 6 Strohballen gerettet. Gut gelöscht.`],
      fakta: 'Askø hat ein eigenes Feuerwehrauto und freiwillige Feuerwehrleute. Bei großen Bränden kommt Hilfe mit der Fähre von Lolland.', kilde: 'Inselbewohner: Notfälle' }
  }, t = T[sprog] || T.da;
  const MELODI = { bpm: 138, mel: 'e5 g5 e5 g5 a5 . g5 - e5 g5 e5 g5 d5 . - - f5 a5 f5 a5 h5 . a5 - g5 e5 d5 e5 c5 . - -', bas: 'c3 . g3 . c3 . g3 . c3 . g3 . g2 . d3 . f3 . c3 . f3 . c3 . g2 . d3 . c3 . g3 .', styrke: .8 };

  // ---------- Tal, der bestemmer, hvor svært det er. Fundet med prøvespillerne (projektmappen, spilunivers/brandbil/kilde/proeve/: robot.js, sim2.js og hist.js).
  const TID = 60;                                   // hele missionen: kørsel og slukning
  let VMAX = 18, ACC = 8, BREMS = 19, SIDEGREB = 14, VEJ = 5.4, KANT = 9, RABAT = .5; // kørslen: topfart (m/s), gas og bremse i rabatten (m/s²), sideværts greb (m/s², lavere = skrider mere), vejens halve bredde, hvor langt ud man kan komme (m), og hvor meget rabatten sænker farten
  let KOER_MAX = 30, SKARP = .8, ZOOM = 390, FULD = 9, HOENS_SER = 40, HOENS_FART = 6.5, FREM = 20; // kørslen må højst vare KOER_MAX sekunder (kniber det, tager bilen selv over). SKARP: peger man mere end så mange radianer til siden, lettes der selv på gassen. FULD: så mange meter (plus 3) foran bilen skal fingeren være for fuld fart. Hønsene opdager bilen på HOENS_SER meter og løber HOENS_FART m/s
  let TANK = 24, VAAD_TID = .8, SLUK_TID = 1.5, BRAND_TID = 10, GNIST_TOER = .3; // sekunders vand i tanken, tid til at gøre en balle våd, slukke en balle, brænde en balle af, og hvor meget en gnist tørrer
  let T_VIND = 9, T_VILD = 14, T_NED = 20, T_SLUT = 26; // slukningen: vinden tager til, er vildest, stakken brænder ned, og senest her er det slut
  let GRAENSE = [3, 5], FORSPRING = 3.4, TOM_NED = 1.8; // reddede baller (af 6) til 2 og 3 æbler. FORSPRING: sekunder før den første gnist, når man er hurtigt fremme. TOM_NED: så længe efter, tanken er tom, begynder stakken at brænde ned

  // ---------- Kortet: byen er ét billede (by.webp), set fra syd med 55 graders hældning. Mål i meter, x mod øst og y mod nord.
  const NET = {"n":[[-60.4,-34.9],[-22.7,-16.4],[-66.2,65.6],[14.3,-0.7],[-90.0,156.1],[-112.7,213.2],[-120.0,229.0],[194.0,-73.8],[249.0,-96.3],[-249.0,-89.2],[-184.4,-72.0],[-62.8,-138.0],[-75.3,-189.0],[-138.7,31.7],[-88.2,57.1]],"e":[[0,1,[-60.4,-34.9,-22.7,-16.4]],[1,2,[-22.7,-16.4,-24.1,-12.7,-36.3,18.3,-39.4,25.2,-44.7,37.1,-52.5,51.2,-66.2,65.6]],[1,3,[-22.7,-16.4,14.3,-0.7]],[3,4,[14.3,-0.7,14.7,3.6,22.5,74.0,24.2,88.5,26.0,112.7,26.2,124.9,21.3,132.0,8.6,137.1,2.3,142.0,-15.3,153.0,-26.4,157.4,-36.8,159.4,-52.7,161.5,-87.1,156.5,-90.0,156.1]],[2,4,[-66.2,65.6,-71.8,76.5,-75.5,86.6,-90.0,156.1]],[4,5,[-90.0,156.1,-94.7,172.0,-100.9,187.8,-112.7,213.2]],[5,6,[-112.7,213.2,-120.0,229.0]],[3,7,[14.3,-0.7,20.8,1.2,28.7,2.0,36.6,0.7,41.9,-3.9,58.1,-18.4,68.4,-25.0,111.2,-40.0,194.0,-73.8]],[7,8,[194.0,-73.8,249.0,-96.3]],[10,9,[-184.4,-72.0,-202.0,-77.3,-209.9,-79.7,-244.9,-88.3,-249.0,-89.2]],[10,0,[-184.4,-72.0,-164.6,-65.9,-124.5,-56.6,-88.9,-48.3,-60.4,-34.9]],[0,11,[-60.4,-34.9,-56.3,-52.8,-53.5,-84.9,-54.1,-102.6,-62.8,-138.0]],[11,12,[-62.8,-138.0,-75.3,-189.0]],[13,14,[-138.7,31.7,-126.4,32.3,-88.2,57.1]],[14,2,[-88.2,57.1,-88.2,57.1,-69.0,64.5,-66.2,65.6]]],"g":14,"maal":[["n",5,-150,196,"skur"],["oe",7,176,-118,"halm"],["v",10,-196,-34,"halm"],["s",11,-14,-150,"halm"]]};
  // Liv på vejen til hvert brandsted: en traktor med halmvogn, der holder halvt ude på vejen (kant, meter fra kantens første knude, side),
  // og en flok høns, der går på vejen og løber hjem til den ene side, når brandbilen kommer (kant, meter, den side de bor på). Stederne er valgt, så de ikke løber ind i et hus.
  const LIV = { n: { traktor: [5, 30, 1], hoens: [4, 64, 1] }, oe: { traktor: [7, 150, 1], hoens: [7, 116, 1] }, v: { traktor: [10, 84, 1], hoens: [10, 46, -1] }, s: { traktor: [11, 76, 1], hoens: [11, 36, 1] } };
  const BW = 2240, BH = 1548, KM = BW / 510, SIN = Math.sin(55 * Math.PI / 180), COS = Math.cos(55 * Math.PI / 180), YC = 20;
  const px = (x, y, z = 0) => [x * KM + BW / 2, BH / 2 - ((y - YC) * SIN + z * COS) * KM];
  const kanter = NET.e.map(([a, b, p], i) => { const pkt = []; for (let k = 0; k < p.length; k += 2) pkt.push([p[k], p[k + 1]]); const l = [0]; for (let k = 1; k < pkt.length; k++) l.push(l[k - 1] + Math.hypot(pkt[k][0] - pkt[k - 1][0], pkt[k][1] - pkt[k - 1][1])); return { i, a, b, pkt, l, len: l[l.length - 1] }; });
  const naboer = NET.n.map((_, n) => kanter.filter(k => k.a === n || k.b === n).map(k => ({ k, til: k.a === n ? k.b : k.a })));
  const stykker = []; for (const k of kanter) for (let i = 1; i < k.pkt.length; i++) { const a = k.pkt[i - 1], b = k.pkt[i], l = k.l[i] - k.l[i - 1]; if (l > .01) stykker.push({ k, a, l, s0: k.l[i - 1], tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l }); }
  const vinkel = v => Math.atan2(Math.sin(v), Math.cos(v));
  // sted på en kant, s meter fra knuden "fra": [x, y, retning]
  function sted(k, fra, s) {
    const d = clamp(k.a === fra ? s : k.len - s, 0, k.len), f = k.a === fra ? 1 : -1; let i = 1; while (i < k.l.length - 1 && k.l[i] < d) i++;
    const a = k.pkt[i - 1], b = k.pkt[i], u = (d - k.l[i - 1]) / (k.l[i] - k.l[i - 1] || 1);
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2((b[1] - a[1]) * f, (b[0] - a[0]) * f)];
  }
  function naermest(x, y) { // det nærmeste sted på vejene: kant, meter fra kantens første knude, afstand, punktet og vejens retning dér
    let bedst = null, bd = 1e9;
    for (const q of stykker) { const u = clamp((x - q.a[0]) * q.tx + (y - q.a[1]) * q.ty, 0, q.l), qx = q.a[0] + q.tx * u, qy = q.a[1] + q.ty * u, d = Math.hypot(x - qx, y - qy); if (d < bd) { bd = d; bedst = { k: q.k, s: q.s0 + u, d, x: qx, y: qy, tx: q.tx, ty: q.ty }; } }
    return bedst;
  }
  function afstande(maal) { // korteste vej fra hver knude til brandstedet
    const d = NET.n.map(() => 1e9); d[maal] = 0;
    for (let om = 0; om < NET.n.length; om++) for (const k of kanter) { if (d[k.a] + k.len < d[k.b]) d[k.b] = d[k.a] + k.len; if (d[k.b] + k.len < d[k.a]) d[k.a] = d[k.b] + k.len; }
    return d;
  }
  const restVej = n => Math.min(n.s + dist[n.k.a], n.k.len - n.s + dist[n.k.b]);
  function rute(n, laengde, skridt) { // punkter på den korteste vej til brandstedet, fra stedet n og "laengde" meter frem
    const ud = []; let k = n.k, fra = n.s + dist[k.a] < k.len - n.s + dist[k.b] ? k.b : k.a, s = fra === k.a ? n.s : k.len - n.s, til = fra === k.a ? k.b : k.a;
    for (let i = 0, rest = laengde; i < 200 && rest >= 0; i++, rest -= skridt, s += skridt) {
      while (s > k.len) { if (til === maalet.stop) { ud.push(sted(k, fra, k.len)); return ud; } const andre = naboer[til].filter(q => q.k !== k); if (!andre.length) return ud; const v = andre.reduce((a, b) => dist[b.til] + b.k.len < dist[a.til] + a.k.len ? b : a); s -= k.len; fra = til; k = v.k; til = v.til; }
      ud.push(sted(k, fra, s));
    }
    return ud;
  }

  // ---------- Mål fra tegningerne (pak.py og pak2.py skriver tallene)
  const BIL = { w: 780, h: 479, drej: [472.7, 106.3], luge: [401.1, 125.5], jord: 420.9, blink: [[580.8, 134.4], [604.6, 120.6]], kanon: 107.9, maaler: [338, 168, 114, 140], vimpel: [648, 162] };
  const HALM = { w: 444, h: 293, jord: [200.7, 234.5], d: 207.4 }; // halm2.webp: fem felter (ende tør, ende våd, side tør, side våd, brændt). d er en balles højde i billedet
  const KILDE = { halm: { navn: 'stak', w: 574, h: 449, jord: 419.6, bred: 2.77, ild: [[187.4, 216.2, 1.15], [400.1, 227.2, 1.2], [293.7, 13.3, 1.3], [293.7, 180, 1]] },
    skur: { navn: 'skur', w: 560, h: 458, jord: 361.4, bred: 3.1, ild: [[175.5, 141.2, 1.15], [337.5, 149.6, 1.2], [262, 62, 1], [318, 268.3, 1.1], [181.1, 300, 1.25], [395, 225, .95]] } };
  const HOR = .4345; // horisonten i mark.webp

  const S = lav({ start, trin, tegn, maal, forfra, melodi: MELODI });
  const elPoint = S.$('.spil-point'), elTal = S.$('.spil-point b'), elTid = S.$('.spil-tid b'), elUr = S.$('.spil-tid');
  let fase = 'hvile', faseT = 0, tid = 0, koerTid = 0, maalet = null, dist = [], bil, kam = [0, 0], Z = 1, roeg = [], draaber = [], sidstBoble = -9, sim = false, resultat = null;
  let auto = 0, stoedT = 0, traktor = null, hoens = [], spor = [], punkt = null, tastStyr = false, urT = 0, stat = {};
  let ryst2 = 0, gloeder = [], L2 = null, kilde = null, baller = [], gnister = [], t2 = 0, tNed = T_NED, vand = 1, vind = .3, vindT = 0, sigte = [0, 0], sigteMaal = [0, 0], sproejt = false, sproejtTast = false, straale = [0, 0], vinkelK = -.3, valgt = -1, tomT = 0, straa = [], vist = false;
  const finger = { x: 0, y: 0, nede: false, mus: false, set: false }, tast = {};
  const anden = () => S.fig[S.hvem === 'a' ? 'l' : 'a'], mig = () => S.fig[S.hvem];

  // ---------- Lyd: sirene, klokke, vand, ild, vind og hjul i rabatten, lavet på stedet. Følger missionens lydknap.
  let ac = null, vandG = null, ildG = null, vindG = null, skridG = null, rabatG = null, stoej = null, sireneT = 0;
  const stille = () => S.$('.spil-lyd').getAttribute('aria-pressed') === 'true';
  const hoerbar = () => !sim && ac && ac.state === 'running' && !stille();
  function lydKlar() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
      stoej = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = stoej.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const sluse = (type, f, q) => { const s = ac.createBufferSource(), fi = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = stoej; s.loop = true; fi.type = type; fi.frequency.value = f; fi.Q.value = q; g.gain.value = 0; s.connect(fi).connect(g).connect(ac.destination); s.start(0, Math.random()); return g; };
      vandG = sluse('bandpass', 2400, .5); ildG = sluse('lowpass', 420, .3); vindG = sluse('bandpass', 380, .7); skridG = sluse('bandpass', 1250, 1.6); rabatG = sluse('lowpass', 130, .4);
      setInterval(() => { if (S.pause || document.hidden || S.tilstand !== 'spil' || stille()) for (const g of [vandG, ildG, vindG, skridG, rabatG]) g.gain.value = 0; }, 150);
    }
    if (ac.state === 'suspended') ac.resume();
  }
  function tone(f, t0, l, v, type = 'sine', f2 = f) { if (!hoerbar()) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + l); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.setValueAtTime(v, n + l * .7); g.gain.exponentialRampToValueAtTime(.0004, n + l); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + l + .03); }
  function sus(l = .5, v = .07, f0 = 900, f1 = 5200) { if (!hoerbar()) return; const s = ac.createBufferSource(), fi = ac.createBiquadFilter(), g = ac.createGain(), n = ac.currentTime; s.buffer = stoej; fi.type = 'highpass'; fi.frequency.setValueAtTime(f0, n); fi.frequency.exponentialRampToValueAtTime(f1, n + l); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0005, n + l); s.connect(fi).connect(g).connect(ac.destination); s.start(n, Math.random()); s.stop(n + l + .05); }
  const styrke = (g, v) => { if (g) g.gain.setTargetAtTime(hoerbar() ? v : 0, ac.currentTime, .06); };
  const lyd = n => { if (!sim) S.lyd(n); };
  const stilleAlt = () => { for (const g of [vandG, ildG, vindG, skridG, rabatG]) styrke(g, 0); };

  // ---------- Fælles tegnehjælp
  function flamme(c, x, y, h, tt, f, skaev = 0) { // én flammetunge med fire farver. (x, y) er foden, h er højden, skaev er vindens træk i toppen
    for (const [farve, bh, bb] of [['#e4421a', 1, 1], ['#f58a1c', .76, .8], ['#ffcf3f', .52, .58], ['#fff3b8', .27, .32]]) {
      const hh = h * bh * (1 + .09 * Math.sin(tt * 9 + f * 3 + bh * 5)), w = h * .4 * bb, sv = Math.sin(tt * 6.3 + f + bh * 2) * h * .11 * bh + skaev * h * bh * bh, sv2 = Math.sin(tt * 11 + f * 2) * h * .05 + skaev * h * .25 * bh, y0 = y - h * .1 * bb;
      c.fillStyle = farve; c.beginPath(); c.moveTo(x - w, y0); c.bezierCurveTo(x - w * 1.15, y - hh * .45, x - w * .25 + sv2, y - hh * .62, x + sv, y - hh); c.bezierCurveTo(x + w * .2 + sv2, y - hh * .6, x + w * 1.15, y - hh * .42, x + w, y0); c.bezierCurveTo(x + w, y + h * .12 * bb, x - w, y + h * .12 * bb, x - w, y0); c.fill();
    }
  }
  function baal(c, x, y, h, tt, f, skaev = 0) { // tre tunger og et skær
    if (h < 1) return;
    const g = c.createRadialGradient(x, y - h * .4, 0, x, y - h * .4, h * 1.25); g.addColorStop(0, 'rgba(255,170,40,.34)'); g.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = g; c.fillRect(x - h * 1.3, y - h * 1.7, h * 2.6, h * 2.6);
    flamme(c, x - h * .3, y, h * .62, tt, f + 2.1, skaev); flamme(c, x + h * .32, y, h * .7, tt * 1.1, f + 4.3, skaev); flamme(c, x, y + h * .03, h, tt * .93, f, skaev);
  }
  // røg (0), damp (1) og støv fra rabatten (2)
  function puf(x, y, vx, vy, rr, liv, slags = 0) { if (!sim && roeg.length < (rolig ? 50 : 210)) roeg.push({ x, y, vx, vy, r: rr, liv, max: liv, slags, f: r(0, 7) }); }
  const skyer = [[58, 55, 53], [246, 249, 250], [188, 170, 128]].map(([rr, g, b]) => { const k = document.createElement('canvas'), c = k.getContext('2d'); k.width = k.height = 96; const q = c.createRadialGradient(48, 48, 0, 48, 48, 48); q.addColorStop(0, `rgba(${rr},${g},${b},1)`); q.addColorStop(.55, `rgba(${rr},${g},${b},.75)`); q.addColorStop(1, `rgba(${rr},${g},${b},0)`); c.fillStyle = q; c.fillRect(0, 0, 96, 96); return k; });
  function tegnRoeg(c, sk = 1, fx = 0, fy = 0) {
    for (const p of roeg) { const k = p.liv / p.max, rr = p.r * (2.5 - k * 1.3) * sk; c.globalAlpha = Math.min(1, (1 - k) * 6) * Math.min(1, k * 1.6) * (p.slags ? .7 : .62); c.drawImage(skyer[p.slags], p.x * sk + fx - rr, p.y * sk + fy - rr, rr * 2, rr * 2); }
    c.globalAlpha = 1;
  }
  function rykRoeg(dt) { const tr = fase === 'sluk' || fase === 'faerdig' ? 10 + vind * 150 : 9; for (const p of roeg) { p.liv -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.slags < 2) p.vx += dt * (p.slags ? tr * .5 : tr); } roeg = roeg.filter(p => p.liv > 0); }
  function rund(c, x, y, w, h, rr) { c.beginPath(); c.moveTo(x + rr, y); c.arcTo(x + w, y, x + w, y + h, rr); c.arcTo(x + w, y + h, x, y + h, rr); c.arcTo(x, y + h, x, y, rr); c.arcTo(x, y, x + w, y, rr); c.closePath(); }
  const hjMaal = () => { const lav = S.W > S.H && S.H < 480, s = clamp(Math.min(S.W, S.H) * .00036, lav ? .11 : .14, .2); return [S.W - (lav ? 380 : 470) * s, S.H + 70 * s, s]; }, hjStd = () => { const [x, y, s] = hjMaal(); return [x - 40 * s, y - 900 * s]; };

  // ---------- Første del: man styrer selv brandbilen gennem byen. Den er tung: i et skarpt sving skrider den ud, og i rabatten taber den fart.
  const DEL2 = ['mark', 'bil', 'kanon', 'halm2', 'stak', 'skur']; // billederne til slukningen hentes, mens man læser startskærmen og kører
  const zoom0 = () => Math.max(S.W / BW, S.H / BH, clamp(Math.min(S.W, S.H) / ZOOM, .95, 1.15));
  function visning() { const vw = S.W / Z, vh = S.H / Z; return { sx: clamp(kam[0] - vw / 2, 0, BW - vw), sy: clamp(kam[1] - vh / 2, 0, BH - vh) }; }
  function tilSkaerm(x, y, z = 0) { const v = visning(), p = px(x, y, z); return [(p[0] - v.sx) * Z, (p[1] - v.sy) * Z]; }
  function fraSkaerm(x, y) { const v = visning(); return [((x / Z + v.sx) - BW / 2) / KM, YC + (BH / 2 - (y / Z + v.sy)) / (KM * SIN)]; }
  const kabine = () => { const w = clamp(Math.min(S.W, S.H) * .4, 128, 230), h = w * .7; return { w, h, x: S.W - w - 10, y: S.H - h - 10 }; };
  function nyBil() { const g = NET.n[NET.g], h = sted(naboer[NET.g].find(n => n.til === 2).k, NET.g, 1)[2]; return { x: g[0], y: g[1], h, c: h, v: 0, ror: 0, side: 0, skrid: 0, ude: false, udeT: 0, vej: null }; }
  function stoed(haardt) { if (stoedT > 0) return; stoedT = .8; stat.stoed = (stat.stoed || 0) + 1; lyd('bump'); mig().gys(.6); anden().gys(.8); if (haardt) bil.ryst = .5; }
  function laegLiv() { // traktoren og hønsene på vejen til dette brandsted
    const l = LIV[maalet.id], [ki, s, side] = l.traktor, k = kanter[ki], [x, y, v] = sted(k, k.a, s), ret = v + .13 * side, nx = -Math.sin(v) * side, ny = Math.cos(v) * side;
    traktor = { x: x + nx * 4.4, y: y + ny * 4.4, h: ret, tx: Math.cos(ret), ty: Math.sin(ret), hl: 10.5, r: 5, ryst: 0 }; traktor.cx = traktor.x + traktor.tx * 2.9; traktor.cy = traktor.y + traktor.ty * 2.9;
    const hk = kanter[l.hoens[0]], [hx, hy, hv] = sted(hk, hk.a, l.hoens[1]), hjem = l.hoens[2], ox = -Math.sin(hv) * hjem, oy = Math.cos(hv) * hjem; hoens = []; // u er meter fra vejens midte, plus mod den side, hønsene bor på
    for (let i = 0; i < 5; i++) { const u = 3.2 - i * 1.9 + r(-.5, .5), la = r(-3.5, 3.5); hoens.push({ x: hx + ox * u + Math.cos(hv) * la, y: hy + oy * u + Math.sin(hv) * la, ox, oy, u, u0: u, hjemme: 8.5 + i * .9 + r(0, .6), flygt: 0, f: r(0, 7), brun: i % 2 === 1, hop: 0 }); }
  }
  function trin1(dt) {
    koerTid += dt; stoedT -= dt;
    const n = naermest(bil.x, bil.y), rest = restVej(n); bil.vej = n;
    // hvad vil spilleren: fingeren eller musen peger på et sted, piletasterne giver en retning
    let hd = bil.h, gas = 0;
    if (tastStyr) { const dx = (tast.ArrowRight ? 1 : 0) - (tast.ArrowLeft ? 1 : 0), dy = (tast.ArrowUp ? 1 : 0) - (tast.ArrowDown ? 1 : 0); if (dx || dy) { hd = Math.atan2(dy / SIN, dx); gas = 1; } }
    else {
      const m = finger.nede || (finger.mus && finger.set) ? fraSkaerm(finger.x, finger.y) : punkt;
      if (m) { const dx = m[0] - bil.x, dy = m[1] - bil.y, d = Math.hypot(dx, dy); if (d > 4) { hd = Math.atan2(dy, dx); gas = clamp((d - 3) / FULD, .15, 1); } if (punkt && !finger.nede && d < 7) punkt = null; }
    }
    if (gas > 0) stat.roert = true;
    // peger man skarpt til siden eller bagud, letter chaufføren selv på gassen, så bilen kan nå rundt
    { const skarp = Math.abs(vinkel(hd - bil.h)); if (skarp > SKARP) gas *= clamp(1 - (skarp - SKARP) * .75, .45, 1); }
    // en lille hjælp: vil man nogenlunde samme vej som vejen, trækker bilen selv ind mod midten
    const td0 = Math.atan2(n.ty, n.tx), td = Math.cos(hd - td0) >= 0 ? td0 : td0 + Math.PI;
    if (gas > 0 && n.d < 9 && Math.abs(vinkel(hd - td)) < .75) { const lat = (bil.x - n.x) * -Math.sin(td) + (bil.y - n.y) * Math.cos(td); hd += vinkel(td - clamp(lat / 11, -.32, .32) - hd) * (tastStyr ? .65 : .3); }
    // kniber det med at nå frem, tager bilen selv over og følger vejen
    if (rest / (VMAX * .8) > KOER_MAX - koerTid - 1.5) auto = Math.min(1, auto + dt * 1.2);
    if (auto > 0) { const fr = rute(n, 30, 15); if (traktor) for (const q of fr) { const la = (q[0] - traktor.cx) * traktor.tx + (q[1] - traktor.cy) * traktor.ty, si = -(q[0] - traktor.cx) * traktor.ty + (q[1] - traktor.cy) * traktor.tx; if (Math.abs(la) < traktor.hl + 14 && Math.abs(si) < 8.2) { const ryk = (si < 0 ? -8.2 : 8.2) - si; q[0] -= traktor.ty * ryk; q[1] += traktor.tx * ryk; } } // uden om traktoren
      const p1 = fr[Math.min(1, fr.length - 1)], p2 = fr[fr.length - 1], hdA = Math.atan2(p1[1] - bil.y, p1[0] - bil.x) - clamp(((bil.x - n.x) * -Math.sin(hd) + (bil.y - n.y) * Math.cos(hd)) / 30, -.1, .1), sving = Math.abs(vinkel(Math.atan2(p2[1] - bil.y, p2[0] - bil.x) - bil.h));
      hd = bil.h + vinkel(hd - bil.h) * (1 - auto) + vinkel(hdA - bil.h) * auto; gas = lerp(gas, clamp(1.2 - sving * .9, .5, 1), auto); }
    // rattet: en tung bil drejer ikke på stedet, og ved høj fart kan dækkene ikke holde et skarpt sving
    const dh = vinkel(hd - bil.h), om = Math.min(2.5, Math.max(bil.v, 3) / 7);
    if (gas > 0 || bil.v > 1) bil.h += clamp(dh * 6, -om, om) * dt;
    bil.ror = lerp(bil.ror, gas > 0 ? clamp(dh * 1.6, -1, 1) : 0, Math.min(1, dt * 9));
    bil.ude = n.d > VEJ && auto < .6;
    const greb = (bil.ude ? SIDEGREB * .7 : SIDEGREB) / Math.max(bil.v, 5), drej = clamp(vinkel(bil.h - bil.c) * 7, -greb, greb);
    bil.c += drej * dt; bil.side = lerp(bil.side, drej * bil.v, Math.min(1, dt * 8)); bil.skrid = Math.abs(vinkel(bil.h - bil.c));
    const sx = NET.n[maalet.stop], dm = Math.hypot(bil.x - sx[0], bil.y - sx[1]), top = Math.min(VMAX * (bil.ude ? RABAT : 1), Math.max(7, dm * .6), 6.5 + (stat.vej || 0) * .3), oensket = gas * top; // en tung bil er længe om at komme op i fart ud fra garagen
    bil.v = bil.v < oensket ? Math.min(oensket, bil.v + ACC * dt) : Math.max(oensket, bil.v - (bil.ude ? BREMS : gas > .05 ? 11 : 16) * dt);
    bil.v *= 1 - Math.min(.9, bil.skrid * 1.1) * dt; // et skrid koster fart
    bil.x += Math.cos(bil.c) * bil.v * dt; bil.y += Math.sin(bil.c) * bil.v * dt;
    if (bil.ude) { bil.udeT += dt; stat.ude = (stat.ude || 0) + dt; if (bil.udeT > .25 && bil.udeT - dt <= .25) { stat.udeN = (stat.udeN || 0) + 1; mig().gys(.5); anden().gys(.7); } } else bil.udeT = 0;
    // hækken: længere ud end rabatten kommer man ikke
    const n2 = naermest(bil.x, bil.y);
    if (n2.d > KANT) { const k = KANT / n2.d; bil.x = n2.x + (bil.x - n2.x) * k; bil.y = n2.y + (bil.y - n2.y) * k; const t0 = Math.atan2(n2.ty, n2.tx), frem = Math.cos(bil.c - t0) >= 0 ? t0 : t0 + Math.PI; if (Math.abs(vinkel(bil.c - frem)) > .5 && bil.v > 6) { bil.v *= .55; stoed(true); } bil.c += vinkel(frem - bil.c) * Math.min(1, dt * 8); bil.h += vinkel(frem - bil.h) * Math.min(1, dt * 3); }
    // traktoren: man glider af på den og taber fart
    if (traktor) { const q = traktor, la = clamp((bil.x - q.cx) * q.tx + (bil.y - q.cy) * q.ty, -q.hl, q.hl), qx = q.cx + q.tx * la, qy = q.cy + q.ty * la, d = Math.hypot(bil.x - qx, bil.y - qy); q.ryst = Math.max(0, q.ryst - dt);
      if (d < q.r) { const ux = (bil.x - qx) / (d || 1), uy = (bil.y - qy) / (d || 1), vn = Math.cos(bil.c) * ux + Math.sin(bil.c) * uy; bil.x = qx + ux * q.r; bil.y = qy + uy * q.r;
        if (vn < 0) { const vx = (Math.cos(bil.c) - vn * ux) * bil.v, vy = (Math.sin(bil.c) - vn * uy) * bil.v; if (vn < -.3 && stoedT <= 0 && bil.v > 5) { stoed(true); q.ryst = .6; stat.traktor = (stat.traktor || 0) + 1; bil.v *= .5; } else bil.v = Math.hypot(vx, vy); bil.c = Math.atan2(vy, vx); } } }
    // hønsene går på vejen og løber hjem, når brandbilen kommer. Kommer man for hurtigt, når de sidste ikke over, og så bremser chaufføren hårdt op: ingen høne bliver ramt.
    let forHoens = false; const cx = Math.cos(bil.c), cy = Math.sin(bil.c);
    for (const h of hoens) {
      const dx = h.x - bil.x, dy = h.y - bil.y, d = Math.hypot(dx, dy);
      if (!h.flygt && d < HOENS_SER && bil.v > 3) { h.flygt = 1; if (!stat.hoens) { stat.hoens = 1; for (let i = 0; i < 5; i++) tone(r(700, 1000), i * .09 + r(0, .04), .07, .03, 'square', r(500, 640)); anden().gys(.5); } if (!rolig && !sim) for (let i = 0; i < 2; i++) { const [fx, fy] = px(h.x, h.y, 1.5); puf(fx, fy, r(-14, 14), r(-22, -6), 3.2, r(.5, .9), 1); } }
      if (h.flygt === 1) { const skr = HOENS_FART * dt; h.u += skr; h.x += h.ox * skr; h.y += h.oy * skr; h.hop += dt * 22; if (h.u >= h.hjemme) h.flygt = 2; }
      else if (!h.flygt) { const skr = Math.sin(koerTid * .7 + h.f) * .5 * dt; h.u += skr; h.x += h.ox * skr; h.y += h.oy * skr; }
      const frem = dx * cx + dy * cy, side = Math.abs(-dx * cy + dy * cx);
      if (h.flygt < 2 && h.u < VEJ + 1 && frem > 0 && frem < 9 + bil.v * .55 && side < 3.7 && auto < .6) forHoens = true;
      if (d < 7) { const k = 7 / (d || 1); h.x = bil.x + dx * k; h.y = bil.y + dy * k; }
    }
    if (forHoens && bil.v > 4) { bil.v = Math.max(4, bil.v - 46 * dt); stat.hoensT = (stat.hoensT || 0) + dt; if (!(bil.forHoens > 0)) { stat.hoensBrems = (stat.hoensBrems || 0) + 1; bil.ryst = .3; mig().gys(.7); anden().gys(.9); tone(310, 0, .16, .035, 'square', 300); tone(392, 0, .16, .03, 'square', 380); } bil.forHoens = 1.2; } else bil.forHoens = (bil.forHoens || 0) - dt;
    // spor på vejen, støv i rabatten og lyd
    if (!sim) {
      const bag = [bil.x - Math.cos(bil.h) * 6, bil.y - Math.sin(bil.h) * 6];
      if (bil.skrid > .2 && bil.v > 8 && !bil.ude) { for (const sd of [-1, 1]) { const q = [bag[0] - Math.sin(bil.h) * 2.3 * sd, bag[1] + Math.cos(bil.h) * 2.3 * sd], g = bil['sp' + sd]; if (g) spor.push([g[0], g[1], q[0], q[1], 1]); bil['sp' + sd] = q; } if (spor.length > 150) spor.splice(0, spor.length - 150); if (!rolig && Math.random() < dt * 20) { const [fx, fy] = px(bag[0], bag[1], 1); puf(fx, fy, r(-8, 8), r(-16, -6), 5, r(.4, .7), 1); } } else bil.sp1 = bil['sp-1'] = null;
      if (bil.ude && bil.v > 4 && Math.random() < dt * (rolig ? 6 : 26)) { const [fx, fy] = px(bag[0] + r(-2, 2), bag[1] + r(-2, 2), .5); puf(fx, fy, r(-12, 12), r(-20, -6), r(4, 7), r(.5, .9), 2); }
      for (const q of spor) q[4] -= dt * .12;
      styrke(skridG, bil.skrid > .2 && bil.v > 8 && !bil.ude ? Math.min(.035, bil.skrid * .06) : 0); styrke(rabatG, bil.ude ? .11 * bil.v / VMAX + .03 : 0);
      if ((sireneT -= dt) < 0) { sireneT = 1.04; tone(466, 0, .5, .02, 'triangle'); tone(622, .52, .5, .02, 'triangle'); }
    }
    stat.vej = (stat.vej || 0) + bil.v * dt;
    if (dm < 13 || koerTid > KOER_MAX + 2.5) { fase = 'skift'; faseT = 0; if (!sim) { S.boble(null); lyd('find'); stilleAlt(); mig().jubel(false, .8); anden().jubel(false, .8); } }
  }
  function tegnKort(c) {
    const W = S.W, H = S.H, v = visning(), sk = p => [(p[0] - v.sx) * Z, (p[1] - v.sy) * Z], ms = KM * Z;
    c.drawImage(B.by, v.sx, v.sy, W / Z, H / Z, 0, 0, W, H);
    return { sk, ms, v };
  }
  function tegn1(c) {
    const W = S.W, H = S.H, { sk, ms, v } = tegnKort(c), [tx, ty] = sk(px(bil.x, bil.y)), koerer = fase === 'koer';
    // dækspor
    c.lineCap = 'round'; c.lineWidth = Math.max(1.5, 1.1 * ms); for (const q of spor) { if (q[4] <= 0) continue; const a = sk(px(q[0], q[1])), b = sk(px(q[2], q[3])); c.strokeStyle = `rgba(52,48,44,${.3 * q[4]})`; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    // her skal man holde: en ring på vejen ved brandstedet
    if (maalet && fase !== 'hvile') { const s0 = NET.n[maalet.stop], [gx, gy] = sk(px(s0[0], s0[1])), pu = rolig ? 0 : Math.sin(S.ur * 4) * .08; c.save(); c.translate(gx, gy); c.scale(1, SIN); c.lineWidth = 2.2 * ms; c.setLineDash([3.2 * ms, 2.4 * ms]); c.lineDashOffset = rolig ? 0 : -S.ur * 5 * ms; c.strokeStyle = 'rgba(178,52,37,.85)'; c.beginPath(); c.arc(0, 0, 8.5 * ms * (1 + pu), 0, 7); c.stroke(); c.restore(); c.setLineDash([]); }
    // den korteste vej er mærket med små vinkler på vejen
    if (koerer && bil.vej) { const pk = rute(bil.vej, 96, 8), fl = rolig ? 0 : (S.ur * 1.6) % 1; c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = Math.max(2, .95 * ms);
      for (let i = 1; i < pk.length - 1; i++) { const a = pk[i], b = pk[i + 1], u = (i + fl) / pk.length, q = [lerp(a[0], b[0], fl), lerp(a[1], b[1], fl)], [x, y] = sk(px(q[0], q[1])), ret = a[2], m = 2.3 * ms; if (Math.hypot(q[0] - bil.x, q[1] - bil.y) < 9) continue;
        c.save(); c.translate(x, y); c.scale(1, SIN); c.rotate(-ret); c.strokeStyle = `rgba(178,52,37,${.8 * Math.min(1, (1 - u) * 2.2)})`; c.beginPath(); c.moveTo(-m * .55, -m); c.lineTo(m * .55, 0); c.lineTo(-m * .55, m); c.stroke(); c.restore(); } }
    // ilden og røgen på marken
    const il = maalet ? sk(px(maalet.x, maalet.y, 3)) : null, sent = clamp((koerTid - (maalet ? maalet.par : 0)) / 8, 0, 1);
    if (il && fase !== 'hvile') { baal(c, il[0], il[1] + 4 * ms, (11 + 4 * sent) * ms, S.ur, 1); baal(c, il[0] + 6 * ms, il[1] + 5 * ms, (7 + 5 * sent) * ms, S.ur * 1.1, 3); if (sent > .4) baal(c, il[0] + 14 * ms, il[1] + 6 * ms, 9 * sent * ms, S.ur * 1.2, 5); }
    // høns, traktor og brandbil, bagfra og frem
    const ting = [];
    for (const h of hoens) { const [x, y] = sk(px(h.x, h.y)); ting.push([y, () => tegnHoene(c, x, y, h, ms)]); }
    if (traktor) { const [x, y] = sk(px(traktor.x, traktor.y)); ting.push([y, () => { const n = ((Math.round(traktor.h / (Math.PI / 12)) % 24) + 24) % 24, s = .9 * Z, ry = traktor.ryst > 0 && !rolig ? Math.sin(traktor.ryst * 60) * 1.5 : 0; c.drawImage(B.traktor, n % 6 * 132, Math.floor(n / 6) * 120, 132, 120, x - 66 * s + ry, y - 60 * s - 8.7 * s, 132 * s, 120 * s); }]); }
    ting.push([ty, () => {
      const n = ((Math.round(bil.h / (Math.PI / 12)) % 24) + 24) % 24, cw = 132, ch = 120, s = .9 * Z, ry = !rolig && bil.ude && bil.v > 3 ? Math.sin(S.ur * 55) * 1.3 : 0;
      c.drawImage(B['bil-oppe'], n % 6 * cw, Math.floor(n / 6) * ch, cw, ch, tx - cw * s / 2, ty - ch * s / 2 - 8.7 * s + ry, cw * s, ch * s);
      if (fase !== 'hvile' && Math.floor(S.ur * 5) % 2 === 0 && !rolig) { const g = c.createRadialGradient(tx, ty - 26 * s, 0, tx, ty - 26 * s, 34 * s); g.addColorStop(0, 'rgba(90,170,255,.75)'); g.addColorStop(1, 'rgba(90,170,255,0)'); c.fillStyle = g; c.fillRect(tx - 40 * s, ty - 66 * s, 80 * s, 80 * s); }
    }]);
    ting.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    if (fase !== 'hvile') tegnRoeg(c, Z, -v.sx * Z, -v.sy * Z);
    // har man ikke rørt bilen endnu, viser en ring, hvor man kan sætte fingeren
    if (koerer && !stat.roert && faseT > .8 && bil.vej) { const pk = rute(bil.vej, 26, 26), q = pk[pk.length - 1], [x, y] = sk(px(q[0], q[1])), u = rolig ? .5 : (S.ur * .9) % 1; c.lineWidth = 3; for (const f of [u, (u + .5) % 1]) { c.strokeStyle = `rgba(251,248,241,${.95 * (1 - f)})`; c.beginPath(); c.arc(x, y, 10 + 26 * f, 0, 7); c.stroke(); } c.fillStyle = 'rgba(251,248,241,.95)'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.fillStyle = '#B23425'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); haand(c, x, y, 30, rolig ? 1 : Math.min(1, Math.abs(Math.sin(S.ur * 2.8)) * 1.6)); }
    // et tryk sætter et mærke, som bilen kører hen til
    if (koerer && punkt && !finger.nede && !tastStyr) { const [x, y] = sk(px(punkt[0], punkt[1])); c.save(); c.translate(x, y); c.scale(1, SIN); c.lineWidth = 2.5; c.strokeStyle = 'rgba(251,248,241,.9)'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.stroke(); c.restore(); }
    // er røgen uden for billedet, viser en lille røgsky i kanten, hvilken vej det er
    if (il && koerer) {
      const K = kabine(), m = 48, x0 = m, x1 = W - m, y0 = 112, y1 = H - m - 6;
      if (il[0] < x0 - 20 || il[0] > x1 + 20 || il[1] < y0 - 30 || il[1] > y1 + 20) {
        const dx = il[0] - tx, dy = il[1] - ty; let f = 1e9; if (dx > 0) f = Math.min(f, (x1 - tx) / dx); if (dx < 0) f = Math.min(f, (x0 - tx) / dx); if (dy > 0) f = Math.min(f, (y1 - ty) / dy); if (dy < 0) f = Math.min(f, (y0 - ty) / dy);
        let kx = tx + dx * f, ky = ty + dy * f; if (kx > K.x - 34 && ky > K.y - 34) { if (K.x - 34 - kx > K.y - 34 - ky) ky = K.y - 34; else kx = K.x - 34; }
        const vv = Math.atan2(dy, dx), b = 1 + (rolig ? 0 : .08 * Math.sin(S.ur * 5));
        c.save(); c.translate(kx, ky); c.shadowColor = 'rgba(20,30,20,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.fillStyle = '#FBF8F1'; c.beginPath(); c.arc(0, 0, 27 * b, vv + .5, vv - .5 + Math.PI * 2); c.lineTo(Math.cos(vv) * 40 * b, Math.sin(vv) * 40 * b); c.closePath(); c.fill(); c.shadowColor = 'transparent';
        c.fillStyle = '#5b5957'; for (const [qx, qy, qr] of [[-8, 0, 8], [1, -6, 10], [9, 1, 7], [0, 4, 8]]) { c.beginPath(); c.arc(qx, qy - 7, qr, 0, 7); c.fill(); } flamme(c, 0, 19, 17, S.ur, 2); c.restore();
      }
    }
    if (fase === 'koer' || fase === 'skift' || (fase === 'alarm' && (faseT > 1.2 || !fraFilmen))) tegnKabine(c);
  }
  function tegnHoene(c, x, y, h, ms) {
    const m = Math.max(4.2, ms * 1.3), hop = h.flygt === 1 && !rolig ? Math.abs(Math.sin(h.hop)) * m * 1.2 : 0, vend = (h.flygt === 1 || Math.sin(koerTid * .7 + h.f) > 0) === (h.ox >= 0) ? 1 : -1, nik = h.flygt === 1 ? 0 : Math.max(0, Math.sin(koerTid * 3 + h.f * 3)) * m * .5;
    c.fillStyle = 'rgba(30,40,25,.25)'; c.beginPath(); c.ellipse(x, y + m * .3, m * 1.1, m * .45, 0, 0, 7); c.fill();
    c.save(); c.translate(x, y - m * .9 - hop); c.scale(vend, 1);
    c.fillStyle = h.brun ? '#a8672f' : '#f7f3e8'; c.beginPath(); c.ellipse(0, 0, m * 1.05, m * .85, -.2, 0, 7); c.fill(); c.beginPath(); c.moveTo(-m * .7, -m * .3); c.lineTo(-m * 1.6, -m * 1.0); c.lineTo(-m * .9, m * .3); c.fill(); // krop og hale
    if (h.flygt === 1 && !rolig) { c.beginPath(); c.ellipse(-m * .1, -m * .7 - Math.sin(h.hop * 2) * m * .4, m * .8, m * .4, -.5, 0, 7); c.fill(); } // vingen basker
    c.beginPath(); c.arc(m * .95, -m * .8 + nik, m * .5, 0, 7); c.fill(); c.fillStyle = '#c8281e'; c.beginPath(); c.arc(m * .9, -m * 1.3 + nik, m * .3, 0, 7); c.fill(); c.fillStyle = '#e8a020'; c.beginPath(); c.moveTo(m * 1.35, -m * .85 + nik); c.lineTo(m * 1.9, -m * .65 + nik); c.lineTo(m * 1.35, -m * .5 + nik); c.fill();
    c.restore();
  }
  // Førerhuset set forfra, nederst i hjørnet: den ene gnom ved rattet, den anden ved siden af. De læner sig i svingene, holder fast og farer sammen.
  function tegnKabine(c) {
    const K = kabine(), g = mig(), a = anden(), s = K.h / 900, fart = bil.v / VMAX, ryst = !rolig && (bil.ude && bil.v > 3 || bil.ryst > 0), rx = ryst ? Math.sin(S.ur * 61) * 2 : 0, ry = ryst ? Math.sin(S.ur * 47) * 2.4 : rolig ? 0 : Math.sin(S.ur * 13) * .7 * fart, rul = rolig ? 0 : clamp(-bil.side * .0035, -.07, .07), ind = fase === 'alarm' && fraFilmen ? glid(clamp((faseT - 1.2) / .5, 0, 1)) : 1;
    c.save(); c.translate(K.x + K.w / 2 + rx, K.y + K.h / 2 + ry + (1 - ind) * (K.h + 30)); c.rotate(rul); c.translate(-K.w / 2, -K.h / 2);
    c.save(); c.shadowColor = 'rgba(20,30,20,.4)'; c.shadowBlur = 12; c.shadowOffsetY = 4; rund(c, -4, -4, K.w + 8, K.h + 8, 18); c.fillStyle = '#FBF8F1'; c.fill(); c.restore();
    c.save(); rund(c, 0, 0, K.w, K.h, 14); c.clip();
    const q = c.createLinearGradient(0, 0, 0, K.h); q.addColorStop(0, '#93231d'); q.addColorStop(1, '#5d1612'); c.fillStyle = q; c.fillRect(0, 0, K.w, K.h);
    c.fillStyle = '#bfe0f2'; rund(c, K.w * .36, K.h * .1, K.w * .28, K.h * .34, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(K.w * .36, K.h * .1, K.w * .28, K.h * .06); // bagruden
    c.fillStyle = '#2c2f33'; for (const x of [.27, .73]) { rund(c, K.w * (x - .17), K.h * .34, K.w * .34, K.h * .9, 12); c.fill(); } // sæderne
    const gx = K.w * .27, ax = K.w * .73, by = K.h * 1.1, rat = [gx, K.h * .8], rr = K.w * .14, dr = bil.ror * 1.1 + (rolig ? 0 : Math.sin(S.ur * 7) * .03 * fart);
    g.haeld = clamp(bil.side * .011, -.3, .3); a.haeld = clamp(bil.side * .014, -.36, .36);
    g.greb = g.glad > 0 && g.stor ? null : [[rat[0] + Math.cos(dr - .5) * rr, rat[1] + Math.sin(dr - .5) * rr * .62], [rat[0] + Math.cos(dr + Math.PI + .5) * rr, rat[1] + Math.sin(dr + Math.PI + .5) * rr * .62]];
    a.tegn(c, ax, by, s); g.tegn(c, gx, by, s, 'krop');
    c.fillStyle = '#1d2023'; c.fillRect(0, K.h * .88, K.w, K.h * .14); c.fillStyle = '#34383d'; c.fillRect(0, K.h * .88, K.w, 3); // instrumentbrættet
    c.save(); c.translate(rat[0], rat[1]); c.scale(1, .62); c.rotate(dr); c.lineWidth = Math.max(5, K.w * .035); c.strokeStyle = '#17191b'; c.beginPath(); c.arc(0, 0, rr, 0, 7); c.stroke(); c.lineWidth = Math.max(4, K.w * .028); c.beginPath(); c.moveTo(-rr, 0); c.lineTo(rr, 0); c.moveTo(0, 0); c.lineTo(0, rr); c.stroke(); c.fillStyle = '#B23425'; c.beginPath(); c.arc(0, 0, rr * .22, 0, 7); c.fill(); c.restore();
    g.tegn(c, gx, by, s, 'arme');
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(K.w * .08, 0); c.lineTo(K.w * .3, 0); c.lineTo(K.w * .12, K.h); c.lineTo(-K.w * .1, K.h); c.fill(); c.beginPath(); c.moveTo(K.w * .36, 0); c.lineTo(K.w * .42, 0); c.lineTo(K.w * .24, K.h); c.lineTo(K.w * .18, K.h); c.fill(); // genskin i forruden
    if (!rolig && Math.floor(S.ur * 5) % 2 === 0) { const gl = c.createRadialGradient(K.w * .5, 0, 0, K.w * .5, 0, K.w * .5); gl.addColorStop(0, 'rgba(110,180,255,.5)'); gl.addColorStop(1, 'rgba(110,180,255,0)'); c.fillStyle = gl; c.fillRect(0, 0, K.w, K.h * .6); } // det blå blink
    c.restore(); c.restore();
  }
  function figurer1(dt) { // gnomerne i førerhuset reagerer på kørslen
    const g = mig(), a = anden(), K = kabine(), il = maalet ? tilSkaerm(maalet.x, maalet.y, 3) : null, [tx, ty] = tilSkaerm(bil.x, bil.y);
    g.kig = [clamp(bil.ror * 1.2, -1, 1), -.1]; g.hold = false; g.peg = null;
    const vild = bil.v > VMAX * .62 || bil.skrid > .25 || bil.ude; a.hold = fase === 'koer' && vild;
    if (il) { const dx = il[0] - tx, dy = il[1] - ty, l = Math.hypot(dx, dy) || 1; a.kig = bil.ude ? [0, .5] : [clamp(dx / l, -1, 1), clamp(dy / l, -1, .6)]; a.peg = fase === 'koer' && !vild && a.gysT <= 0 && a.sted ? [a.sted[0] + dx / l * 200, a.sted[1] - 400 * a.sted[2] + dy / l * 200] : fase === 'alarm' ? [K.w * .5, -K.h] : null; }
    bil.ryst = Math.max(0, (bil.ryst || 0) - dt);
  }

  // ---------- Anden del: stakken (eller skuret) står i flammer og kan ikke reddes. Vinden bærer gnister over på de seks baller ved siden af.
  // Våd halm tager ikke ild, så det kloge er at gøre ballerne våde, før gnisterne lander. Der er kun én tank vand.
  function plads() { // hvor tingene står. Stående telefon: bilen nederst, marken over den. Liggende: bilen til venstre, ballerne i to rækker til højre
    const W = S.W, H = S.H, hoej = W < H * .95, hy = H * (hoej ? .33 : .4), tw = hoej ? Math.min(W * 1.06, H * .62) : Math.min(W * .42, H * 1.0), th = tw * BIL.h / BIL.w, bx = hoej ? -tw * .3 : W * .02, by = H * (hoej ? .91 : .94) - th * BIL.jord / BIL.h;
    const D = hoej ? clamp(W * .17, 50, 124) : clamp(Math.min(W * .064, H * .17), 42, 124);
    const P = hoej ? [[.285, .47, 1], [.655, .425, .8], [.625, .52, .9], [.67, .62, 1], [.875, .41, .78], [.885, .505, .88], [.87, .605, .98]] : [[.505, .705, 1], [.61, .62, .82], [.655, .735, 1], [.705, .625, .82], [.75, .74, 1], [.80, .63, .82], [.845, .745, 1]];
    return { hoej, hy, tw, bx, by, bs: tw / BIL.w, D, P: P.map(([x, y, sc]) => [x * W, y * H, sc]) };
  }
  const bilP = (L, p) => [L.bx + p[0] * L.bs, L.by + p[1] * L.bs];
  const sodet = {};
  function sodTegning(navn) { // den sodede udgave laves på stedet
    if (sodet[navn]) return sodet[navn]; const b = B[navn], k = document.createElement('canvas'), c = k.getContext('2d'); k.width = b.width; k.height = b.height; c.drawImage(b, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(24,17,13,.7)'; c.fillRect(0, 0, k.width, k.height);
    let fr = 7; const tal = () => (fr = (fr * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const x = tal() * k.width, y = tal() * k.height, rr = 18 + tal() * 46, g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(8,6,5,.5)'); g.addColorStop(1, 'rgba(8,6,5,0)'); c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    return sodet[navn] = k;
  }
  function laegSluk() { // tingene sættes på marken
    L2 = plads(); const L = L2, K = KILDE[maalet.slags], [kx, ky] = L.P[0], ks = L.D * K.bred / K.w;
    Object.assign(kilde, { x: kx, y: ky, s: ks, K, x0: kx - K.w * ks / 2, y0: ky - K.jord * ks });
    const efter = L.P.slice(1).map((p, i) => ({ p, i, d: Math.hypot(p[0] - kx, (p[1] - ky) * 1.6) })).sort((a, b) => a.d - b.d);
    efter.forEach((q, nr) => { const b = baller[q.i], [x, y, sc] = q.p; Object.assign(b, { x, y, sc, nr, D: L.D * sc, cx: x, cy: y - L.D * sc * .5 }); });
  }
  function startSluk() {
    fase = 'sluk'; faseT = 0; t2 = 0; tNed = T_NED; roeg = []; draaber = []; gnister = []; straa = []; gloeder = []; ryst2 = 0; vand = 1; vind = .3; vindT = 0; sproejt = sproejtTast = false; straale = [0, 0]; valgt = -1; tomT = 0; vist = false; finger.nede = false;
    kilde = { ild: 1, daemp: 0, ude: false, gnistT: 1.5, sod: .12, ramtT: 0 };
    baller = []; for (let i = 0; i < 6; i++) baller.push({ i, form: i % 2 ? 2 : 0, vaad: 0, ild: 0, braendt: 0, tabt: false, ramtT: 0, gnistT: r(1.5, 3), f: i * 1.7, glimt: 0 });
    laegSluk();
    // kom man sent, har ilden allerede fat i den nærmeste balle
    const sent = koerTid - maalet.par, efter = [...baller].sort((a, b) => a.nr - b.nr); stat.sent = sent;
    kilde.gnistT = lerp(1, FORSPRING, clamp(-sent / 5, 0, 1)); // kom man hurtigt frem, når man at gøre noget halm vådt, før den første gnist flyver
    if (sent > 2) { efter[0].ild = .5; efter[0].braendt = sent > 7 ? .3 : .12; } if (sent > 7) efter[1].ild = .35;
    sigte = sigteMaal = [kilde.x + L2.D, kilde.y - L2.D * 2]; elTal.textContent = 6;
    if (!sim) { mig().kig = [.8, -.2]; mig().hold = false; mig().peg = null; mig().haeld = 0; mig().spil('op'); const a = anden(); a.peg = null; a.hold = false; a.haeld = 0; a.greb = null; }
  }
  const reddet = () => baller.filter(b => !b.tabt).length;
  function gnist(fra, til, fart = 1) { // en gnist flyver med vinden fra ét sted til en balle (eller ud af billedet)
    const x1 = til ? til.cx + r(-.2, .2) * til.D : fra[0] + L2.D * r(4, 7), y1 = til ? til.cy - til.D * .2 : fra[1] + r(-1, 1) * L2.D, l = Math.hypot(x1 - fra[0], y1 - fra[1]);
    gnister.push({ x0: fra[0], y0: fra[1], x1, y1, t: 0, T: clamp(l / (L2.D * 3.4), .55, 1.5) / fart, til, h: l * r(.22, .4) + L2.D * .4, f: r(0, 7) }); stat.gnister = (stat.gnister || 0) + 1;
  }
  function lander(g) {
    const b = g.til; if (!b || b.tabt || b.ild > 0) return;
    if (b.vaad > .12) { b.vaad = Math.max(0, b.vaad - GNIST_TOER); b.glimt = .5; stat.fus = (stat.fus || 0) + 1; sus(.25, .035, 2400, 6000); for (let i = 0; i < 3; i++) puf(g.x1 + r(-6, 6), g.y1, r(-10, 20), r(-50, -24), r(4, 7) * L2.D / 66, r(.4, .7), 1); }
    else { b.ild = .22; b.vaad = 0; ryst2 = .3; stat.taendt = (stat.taendt || 0) + 1; tone(190, 0, .28, .05, 'triangle', 330); if (!sim) { const a = anden(); a.gys(.8); a.pegT = 1.3; a.pegPaa = b; mig().gys(.35); } }
  }
  function ramtAf(x, y) { // hvad rammer strålen
    let bedst = null, bd = 1e9; for (const b of baller) { if (b.tabt) continue; const d = Math.hypot(x - b.cx, (y - b.cy) * .9) / b.D; if (d < .68 && d < bd) { bd = d; bedst = b; } }
    if (bedst) return bedst; const k = kilde, w = k.K.w * k.s, h = k.K.jord * k.s; return x > k.x - w * .52 && x < k.x + w * .52 && y > k.y - h * 1.15 && y < k.y + h * .1 ? k : null;
  }
  const maalListe = () => [kilde, ...[...baller].sort((a, b) => a.x - b.x)];
  function trin2(dt) {
    const L = L2; t2 += dt; ryst2 = Math.max(0, ryst2 - dt);
    if (vand <= 0) tNed = Math.min(tNed, t2 + TOM_NED); // er tanken tom, er der ikke mere at gøre: så brænder stakken hurtigere ned
    const ramp = clamp((t2 - T_VIND) / (T_VILD - T_VIND), 0, 1), ned = clamp((t2 - tNed) / 2.6, 0, 1), vild = ramp * (1 - ned);
    vindT += dt; vind = lerp(.3, 1, vild) * (rolig ? 1 : 1 + .12 * Math.sin(vindT * 2.3) + .08 * Math.sin(vindT * 5.1));
    // sigtet følger fingeren, musen eller den valgte ting (tasterne)
    if (valgt >= 0) { const m = maalListe()[valgt]; sigteMaal = m === kilde ? [m.x + L.D * .2, m.y - L.D * .9] : [m.cx, m.cy]; }
    const kf = Math.min(1, dt * 14); sigte = [lerp(sigte[0], sigteMaal[0], kf), lerp(sigte[1], sigteMaal[1], kf)];
    const vil = (sproejt || sproejtTast) && fase === 'sluk', sproejter = vil && vand > 0;
    if (sproejter) { vand = Math.max(0, vand - dt / TANK); stat.vand = (stat.vand || 0) + dt; straale[0] = 0; straale[1] = Math.min(1, straale[1] + dt * 3.4); if (vand <= 0) { tomT = .01; if (!sim) { mig().gys(.7); anden().gys(.9); tone(240, 0, .18, .04, 'triangle', 120); } } }
    else { straale[0] = Math.min(1, straale[0] + dt * 3.4); if (straale[0] >= 1) straale = [0, 0]; }
    if (tomT > 0) { tomT += dt; if (!sim && fase === 'sluk' && Math.floor(tomT / 1.3) !== Math.floor((tomT - dt) / 1.3) && baller.some(b => b.ild > 0)) { mig().gys(.5); anden().gys(.6); } } // tanken er tom, og det brænder stadig
    const b0 = bane(L), rammer = sproejter && straale[1] >= 1, ramt = rammer ? ramtAf(b0.slut[0], b0.slut[1]) : null;
    // stakken: brænder for fuld kraft, til den er brændt ned. Vand holder den kun nede et øjeblik.
    const k = kilde, kraft = ned < 1 ? lerp(1 + .2 * ramp, .24, ned) : .24; k.ramtT -= dt;
    if (!k.ude) {
      if (ramt === k) { k.daemp = Math.min(1, k.daemp + dt / 1.2); k.ramtT = .3; stat.paaStak = (stat.paaStak || 0) + dt; if (Math.random() < dt * 16) puf(b0.slut[0] + r(-12, 12), b0.slut[1], r(-10, 14), r(-70, -40), r(5, 9) * L.D / 60, r(.5, .9), 1); } else k.daemp = Math.max(0, k.daemp - dt / 2.5);
      k.ild = kraft * (1 - .7 * k.daemp); k.sod = Math.min(.84, k.sod + dt * k.ild * .034);
      if ((ned >= 1 && k.daemp > .9) || t2 > tNed + 4.6) { k.ude = true; k.ild = 0; if (ramt === k) stat.sidste = 1; sus(.6, .06); lyd('find'); if (!sim) for (let i = 0; i < 12; i++) puf(k.x + r(-1, 1) * L.D, k.y - r(.3, 1.6) * L.D, r(-18, 22), r(-80, -34), r(6, 12) * L.D / 60, r(.7, 1.3), 1); }
      // gnister fra stakken: tæt på i stille vejr, langt og tit, når vinden tager til
      if (ned < .5 && (k.gnistT -= dt * k.ild) <= 0) { k.gnistT = lerp(1.7, .55, vild) * r(.8, 1.2); const w = [5, 3, 1.2, .3, 0, 0].map(q => lerp(q, 2, vild)); let u = Math.random() * w.reduce((a, b) => a + b, 0), nr = 0; while (nr < 5 && (u -= w[nr]) > 0) nr++; const fl = k.K.ild[Math.floor(Math.random() * k.K.ild.length)]; gnist([k.x0 + fl[0] * k.s, k.y0 + fl[1] * k.s - L.D * .4], baller.find(b => b.nr === nr), 1 + vild * .5); }
    }
    // ballerne
    let hede = k.ild * 2, braender = 0;
    for (const b of baller) {
      if (b.tabt) continue; b.ramtT -= dt; b.glimt = Math.max(0, b.glimt - dt);
      if (b.ild > 0) {
        if (ramt === b) { b.ild -= dt / SLUK_TID; b.ramtT = .35; if (Math.random() < dt * 14) puf(b.cx + r(-.3, .3) * b.D, b.cy - b.D * .3, r(-10, 14), r(-70, -40), r(5, 9) * b.D / 66, r(.5, .9), 1);
          if (b.ild <= 0) { b.ild = 0; b.vaad = .7; stat.slukket = (stat.slukket || 0) + 1; sus(.5, .05); lyd('find'); if (!sim) { for (let i = 0; i < 8; i++) puf(b.cx + r(-.4, .4) * b.D, b.cy - r(0, .5) * b.D, r(-18, 22), r(-80, -34), r(6, 11) * b.D / 66, r(.7, 1.2), 1); mig().jubel(false, .5); anden().jubel(false, .7); } continue; } }
        else if (b.ramtT <= 0) b.ild = Math.min(1, b.ild + dt * .38 * (1 + vild));
        b.braendt += dt * b.ild / BRAND_TID * (1 + .5 * vild + ned * 1.5);
        if (b.braendt >= 1) { b.tabt = true; b.ild = 0; b.vaad = 0; stat.tabt = (stat.tabt || 0) + 1; elTal.textContent = reddet(); tone(150, 0, .4, .06, 'triangle', 70); if (!sim) { elPoint.classList.remove('plus'); void elPoint.offsetWidth; elPoint.classList.add('plus'); for (let i = 0; i < 10; i++) puf(b.cx + r(-.5, .5) * b.D, b.cy + r(-.3, .4) * b.D, r(-10, 30), r(-70, -30), r(8, 14) * b.D / 66, r(1, 1.8), 0); anden().gys(1); mig().gys(.6); } continue; }
        hede += b.ild; braender++;
        // en brændende balle sender selv gnister videre med vinden
        if (ned < .8 && (b.gnistT -= dt * b.ild * (.5 + vild)) <= 0) { b.gnistT = r(1.6, 2.6); const laes = baller.filter(q => q.nr > b.nr && q.x > b.x - b.D * .5); gnist([b.cx, b.cy - b.D * .6], laes.length && Math.random() < .85 ? laes[Math.floor(Math.random() * Math.min(laes.length, 2 + Math.round(vild)))] : null, 1 + vild * .5); }
        if (!sim && Math.random() < dt * (rolig ? 2 : 5) * b.ild) puf(b.cx + r(-6, 6), b.cy - b.D * (.5 + .5 * b.ild), r(4, 16), r(-58, -36), r(6, 10) * b.D / 60, r(1.4, 2.2), 0);
      } else if (ramt === b) { if (b.vaad < .5 && b.vaad + dt / VAAD_TID >= .5) stat.gjortVaad = (stat.gjortVaad || 0) + 1; b.vaad = Math.min(1, b.vaad + dt / VAAD_TID); b.ramtT = .2; vist = true; }
      else b.vaad = Math.max(0, b.vaad - dt * lerp(.025, .07, vild));
    }
    // gnisterne flyver
    for (const g of gnister) { g.t += dt / g.T; if (g.t >= 1 && !g.landet) { g.landet = true; lander(g); } } gnister = gnister.filter(g => g.t < 1.25);
    // røg, dråber, halmstrå i vinden og lyd
    if (!sim) {
      if (!k.ude) for (const fl of k.K.ild) if (Math.random() < dt * (rolig ? 1.5 : 4 + 3 * vild) * k.ild) puf(k.x0 + fl[0] * k.s + r(-6, 6), k.y0 + fl[1] * k.s - L.D * .7 * k.ild, r(4, 16), r(-58, -36), r(7, 12) * L.D / 50, r(1.6, 2.6), 0);
      if (rammer && !rolig) for (let i = 0; i < 2; i++) draaber.push({ x: b0.slut[0], y: b0.slut[1], vx: r(-90, 90), vy: r(-170, -30), liv: r(.25, .5) });
      if (tomT > 0 && vil && !rolig && Math.random() < dt * 9) draaber.push({ x: b0.m[0], y: b0.m[1], vx: r(10, 60), vy: r(-30, 20), liv: r(.3, .5) });
      for (const d of draaber) { d.liv -= dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 620 * dt; } draaber = draaber.filter(d => d.liv > 0);
      if (!rolig && vild > .15 && straa.length < 26 && Math.random() < dt * 22 * vild) straa.push({ x: -20, y: r(L.hy - 20, S.H * .86), vx: r(.9, 1.5) * S.W * (.5 + vild), vy: r(-30, 30), l: r(6, 13), f: r(0, 7), streg: Math.random() < .4 });
      if (!rolig && !k.ude && gloeder.length < 34 && Math.random() < dt * (3 + 30 * vild) * k.ild) { const fl = k.K.ild[Math.floor(Math.random() * k.K.ild.length)]; gloeder.push({ x: k.x0 + fl[0] * k.s + r(-8, 8), y: k.y0 + fl[1] * k.s - L.D * r(.5, 1.1), vx: L.D * r(1.2, 3) * (.4 + vind), vy: -L.D * r(.5, 1.6), liv: r(.7, 1.5), f: r(0, 7) }); }
      for (const q of gloeder) { q.liv -= dt; q.x += q.vx * dt; q.y += q.vy * dt + Math.sin(vindT * 7 + q.f) * L.D * .5 * dt; q.vy += L.D * .5 * dt; } gloeder = gloeder.filter(q => q.liv > 0);
      for (const q of straa) { q.x += q.vx * dt; q.y += q.vy * dt + Math.sin(vindT * 6 + q.f) * 40 * dt; } straa = straa.filter(q => q.x < S.W + 40);
      styrke(vandG, sproejter ? .05 : 0); styrke(ildG, Math.min(.09, .02 * hede * (.7 + .3 * Math.sin(S.ur * 23)))); styrke(vindG, .012 + .075 * vild * (.8 + .2 * Math.sin(vindT * 2.3)));
      figurer2(dt, sproejter);
    }
    // slut: stakken er brændt ned og slukket, og ingen baller brænder mere. Senest efter T_SLUT sekunder.
    if (fase === 'sluk' && ((k.ude && !braender && !gnister.length) || t2 >= T_SLUT || tid >= TID)) {
      for (const b of baller) if (b.ild > 0) { if (b.braendt > .5) { b.tabt = true; stat.tabt = (stat.tabt || 0) + 1; } b.ild = 0; } k.ude = true; k.ild = 0;
      const n = reddet(), ae = n >= GRAENSE[1] ? 3 : n >= GRAENSE[0] ? 2 : 1; resultat = { aebler: ae, reddet: n, koerTid, t2, tid, vandTilbage: vand, maal: maalet.id, ...stat };
      fase = 'faerdig'; faseT = 0; sproejt = sproejtTast = false; elTal.textContent = n;
      if (!sim) { stilleAlt(); lyd(ae > 1 ? 'stor' : 'find'); mig().jubel(ae > 1, ae > 1 ? 1.6 : .8); anden().jubel(ae > 1, ae > 1 ? 1.6 : .8); anden().vink = ae > 1 ? 2 : 0; anden().hold = false; anden().peg = null; }
    }
  }
  function figurer2(dt, sproejter) {
    const L = L2, g = mig(), a = anden(), ramp = clamp((t2 - T_VIND) / (T_VILD - T_VIND), 0, 1) * (1 - clamp((t2 - tNed) / 2.6, 0, 1));
    g.kig = [clamp((sigte[0] - L.bx - L.tw * .5) / 200, -1, 1), clamp((sigte[1] - L.by) / 200, -1, .6)];
    { const d = bilP(L, BIL.drej), kw = 216 * L.bs * 1.45, ry = sproejter && !rolig ? Math.sin(S.ur * 46) * kw * .006 : 0, co = Math.cos(vinkelK), si = Math.sin(vinkelK), paaRoer = (u, n) => [d[0] + co * u * kw - si * n * kw + ry, d[1] + si * u * kw + co * n * kw + ry];
      g.greb = g.glad > 0 && g.stor ? null : [paaRoer(.16, .012), paaRoer(-.02, .012)]; g.haeld = (sproejter ? .1 : .04) + clamp(-vinkelK - .3, -.3, .6) * -.07 + ramp * .05 + (sproejter && !rolig ? Math.sin(S.ur * 46) * .006 : 0); }
    // makkeren: peger på en balle, der lige er gået ild i, holder på æblet i blæsten og kigger på måleren, når vandet er ved at være brugt
    a.pegT = Math.max(0, (a.pegT || 0) - dt); a.peg = a.pegT > 0 && a.pegPaa && fase === 'sluk' ? [a.pegPaa.cx, a.pegPaa.cy] : null; a.hold = !a.peg && ramp > .45 && fase === 'sluk'; a.haeld = ramp * .1;
    const braend = baller.find(b => b.ild > 0), m = bilP(L, [BIL.maaler[0] + 57, BIL.maaler[1] + 70]); a.kig = vand < .22 && vand > 0 && Math.sin(S.ur * 3) > 0 ? [clamp((m[0] - S.W) / 300, -1, 0), .3] : braend ? [clamp((braend.cx - S.W * .9) / 200, -1, .4), -.4] : [-.7, -.5];
  }
  function bane(L) { // vandets bue fra mundingen til sigtet
    const d = bilP(L, BIL.drej), maalx = Math.max(sigte[0], d[0] + 24), dx = maalx - d[0], dy = sigte[1] - d[1], l = Math.hypot(dx, dy), top = [d[0] + dx * .5, Math.min(d[1], sigte[1]) - l * .28 - 18];
    vinkelK = clamp(Math.atan2(top[1] - d[1], top[0] - d[0]), -1.42, .25); const rr = BIL.kanon * L.bs * 1.45 * .96, m = [d[0] + Math.cos(vinkelK) * rr, d[1] + Math.sin(vinkelK) * rr];
    return { m, top: [lerp(m[0], maalx, .5), top[1]], slut: [maalx, sigte[1]] };
  }
  const paaBane = (b, u) => { const v = 1 - u; return [v * v * b.m[0] + 2 * v * u * b.top[0] + u * u * b.slut[0], v * v * b.m[1] + 2 * v * u * b.top[1] + u * u * b.slut[1]]; };
  // Marken ligger stille. Den tegnes én gang i skærmens størrelse og kun om, når skærmen skifter.
  const grund = document.createElement('canvas'); let grundNoegle = '';
  function laegGrund(L, sb) {
    const noegle = [S.W, S.H, S.dpr].join(); if (noegle === grundNoegle) return; grundNoegle = noegle; grund.width = S.ler.width; grund.height = S.ler.height;
    const c = grund.getContext('2d'); c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.imageSmoothingQuality = 'medium'; c.drawImage(B.mark, (S.W - 1400 * sb) / 2, L.hy - 962 * HOR * sb, 1400 * sb, 962 * sb);
  }
  function tegnBalle(c, b) {
    const sk = b.D / HALM.d, x0 = b.x - HALM.jord[0] * sk, y0 = b.y - HALM.jord[1] * sk, w = HALM.w * sk, h = HALM.h * sk, felt = n => c.drawImage(B.halm2, n * HALM.w, 0, HALM.w, HALM.h, x0, y0, w, h);
    if (b.tabt) { felt(4); if (!rolig) { c.fillStyle = `rgba(255,120,30,${.35 + .25 * Math.sin(S.ur * 5 + b.f)})`; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(b.x + Math.sin(b.f * 3 + i * 2.1) * b.D * .34, b.y - b.D * (.1 + .08 * i), b.D * .03, 0, 7); c.fill(); } } return; }
    if (b.vaad > .05) { c.fillStyle = `rgba(70,110,140,${.22 * b.vaad})`; c.beginPath(); c.ellipse(b.x, b.y + b.D * .02, b.D * (.5 + .25 * b.vaad), b.D * .09, 0, 0, 7); c.fill(); } // våd plet på jorden
    felt(b.form);
    if (b.vaad > .02) { c.globalAlpha = Math.min(1, b.vaad * 1.15); felt(b.form + 1); c.globalAlpha = 1; }
    if (b.braendt > .02) { c.globalAlpha = Math.min(.9, b.braendt * 1.1); c.drawImage(sodTegning('halm2'), b.form * HALM.w, 0, HALM.w, HALM.h, x0, y0, w, h); c.globalAlpha = 1; }
    if (b.vaad > .25 && !b.ild) { // dråber, der løber af, og et par glimt
      c.fillStyle = 'rgba(214,238,252,.9)'; for (let i = 0; i < 3; i++) { const u = rolig ? .4 : (S.ur * (.8 + i * .13) + b.f + i * .37) % 1, dx = (i - 1) * b.D * .27 + Math.sin(b.f + i) * b.D * .06; c.globalAlpha = b.vaad * (1 - u); c.beginPath(); c.ellipse(b.x + dx, b.y - b.D * .16 + u * b.D * .2, b.D * .022, b.D * .04, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
      c.fillStyle = '#fff'; for (let i = 0; i < 2; i++) { const bl = rolig ? .6 : Math.max(0, Math.sin(S.ur * 3.1 + b.f * 2 + i * 2.4)); c.globalAlpha = b.vaad * bl * .85; const gx = b.cx + (i ? .2 : -.24) * b.D, gy = b.cy - (i ? .22 : .05) * b.D, q = b.D * .06 * bl; c.beginPath(); c.moveTo(gx - q, gy); c.lineTo(gx, gy - q * 1.6); c.lineTo(gx + q, gy); c.lineTo(gx, gy + q * 1.6); c.fill(); } c.globalAlpha = 1;
    }
    if (b.glimt > 0) { c.fillStyle = `rgba(240,250,255,${b.glimt})`; c.beginPath(); c.arc(b.cx, b.cy - b.D * .3, b.D * .22 * (1.2 - b.glimt), 0, 7); c.fill(); }
    if (b.ild > 0) baal(c, b.cx, b.cy + b.D * .12, b.D * (.35 + .75 * b.ild), S.ur + b.f, b.f, rolig ? 0 : vind * .45);
  }
  function tegn2(c) {
    const W = S.W, H = S.H, L = L2, sb = Math.max(W / 1400, (H - L.hy) / (962 * (1 - HOR)), L.hy / (962 * HOR)), k = kilde, K = k.K, ramp = clamp((t2 - T_VIND) / (T_VILD - T_VIND), 0, 1) * (1 - clamp((t2 - tNed) / 2.6, 0, 1));
    laegGrund(L, sb); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(grund, 0, 0); c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    if (ryst2 > 0 && !rolig) c.translate(Math.sin(ryst2 * 70) * 2.5 * ryst2 / .3, Math.cos(ryst2 * 53) * 2 * ryst2 / .3); // et lille ryk, når en balle går i brand
    if (ramp > .02) { // når vinden tager til, bliver himlen røgfyldt, og ilden lyser marken op
      const hi = c.createLinearGradient(0, 0, 0, L.hy * 1.15); hi.addColorStop(0, `rgba(72,52,44,${.42 * ramp})`); hi.addColorStop(1, 'rgba(120,80,50,0)'); c.fillStyle = hi; c.fillRect(-4, -4, W + 8, L.hy * 1.15 + 4);
      const rr = L.D * 6, gl = c.createRadialGradient(k.x, k.y - L.D, 0, k.x, k.y - L.D, rr); gl.addColorStop(0, `rgba(255,150,50,${.3 * ramp * (rolig ? 1 : .85 + .15 * Math.sin(S.ur * 11))})`); gl.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = gl; c.fillRect(k.x - rr, k.y - L.D - rr, rr * 2, rr * 2);
    }
    // stakken (eller skuret) med sod, der kommer frem, jo længere den brænder, og ballerne bagfra og frem
    const ting = [[k.y, () => { c.drawImage(B[K.navn], k.x0, k.y0, K.w * k.s, K.h * k.s); c.globalAlpha = k.sod; c.drawImage(sodTegning(K.navn), k.x0, k.y0, K.w * k.s, K.h * k.s); c.globalAlpha = 1;
      if (!k.ude) for (const [fx, fy, st] of K.ild) baal(c, k.x0 + fx * k.s, k.y0 + fy * k.s, L.D * .62 * st * (.3 + .7 * k.ild) * (1 + .4 * ramp), S.ur * (1 + .3 * ramp) + fx, fx * .01, rolig ? 0 : vind * .45); }]];
    for (const b of baller) ting.push([b.y, () => tegnBalle(c, b)]);
    ting.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    // et vink i starten: den nærmeste balle kan gøres våd
    if (fase === 'sluk' && !vist && t2 > .6 && t2 < 6) { const b = baller.find(q => q.nr === 0 && !q.ild && !q.tabt) || baller.find(q => !q.ild && !q.tabt); if (b) { const u = rolig ? .5 : (S.ur * .9) % 1; c.lineWidth = 3; for (const f of [u, (u + .5) % 1]) { c.strokeStyle = `rgba(214,238,252,${.95 * (1 - f)})`; c.beginPath(); c.arc(b.cx, b.cy, b.D * (.3 + .5 * f), 0, 7); c.stroke(); } draabe(c, b.cx, b.cy, b.D * .2); if (!sproejt && !sproejtTast) haand(c, b.cx + b.D * .1, b.cy + b.D * .22, Math.max(26, b.D * .42), rolig ? 1 : Math.min(1, Math.abs(Math.sin(S.ur * 2.8)) * 1.6)); } }
    tegnRoeg(c);
    // gnisterne: en glød med hale
    for (const g of gnister) { if (g.t >= 1) continue; for (let i = 0; i < 5; i++) { const u = g.t - i * .035; if (u < 0) break; const x = lerp(g.x0, g.x1, u), y = lerp(g.y0, g.y1, u) - Math.sin(u * Math.PI) * g.h + Math.sin(u * 9 + g.f) * 3, rr = L.D * (.075 - i * .012); c.fillStyle = i ? `rgba(255,${150 - i * 14},40,${.8 - i * .16})` : '#fff2b0'; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); if (!i) { const gl = c.createRadialGradient(x, y, 0, x, y, rr * 4.5); gl.addColorStop(0, 'rgba(255,190,60,.55)'); gl.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = gl; c.fillRect(x - rr * 5, y - rr * 5, rr * 10, rr * 10); } } }
    for (const q of gloeder) { c.globalAlpha = Math.min(1, q.liv * 2.2); c.fillStyle = q.f > 3.5 ? '#ffb040' : '#ff7a2a'; c.beginPath(); c.arc(q.x, q.y, Math.max(1.2, L.D * .022), 0, 7); c.fill(); } c.globalAlpha = 1;
    // vinden: streger og halmstrå, der flyver forbi
    for (const q of straa) { if (q.streg) { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(q.x, q.y); c.quadraticCurveTo(q.x - q.l * 5, q.y - 4, q.x - q.l * 10, q.y + 2); c.stroke(); } else { c.strokeStyle = '#d9b656'; c.lineWidth = 2; const vv = vindT * 9 + q.f; c.beginPath(); c.moveTo(q.x - Math.cos(vv) * q.l / 2, q.y - Math.sin(vv) * q.l / 2); c.lineTo(q.x + Math.cos(vv) * q.l / 2, q.y + Math.sin(vv) * q.l / 2); c.stroke(); } }
    // brandbilen med vimpel, vandmåler, gnomen i lugen og kanonen
    tegnVimpel(c, L, ramp);
    c.drawImage(B.bil, L.bx, L.by, L.tw, L.tw * BIL.h / BIL.w);
    if (!rolig && Math.floor(S.ur * 4) % 2 === 0) for (const q of BIL.blink) { const [x, y] = bilP(L, q), rr = 46 * L.bs, gl = c.createRadialGradient(x, y, 0, x, y, rr); gl.addColorStop(0, 'rgba(110,180,255,.7)'); gl.addColorStop(1, 'rgba(110,180,255,0)'); c.fillStyle = gl; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    tegnMaaler(c, L);
    const lu = bilP(L, BIL.luge), fs = .37 * L.tw / 885; mig().tegn(c, lu[0], lu[1] + 16 * L.bs, fs, 'krop');
    const b = bane(L), d = bilP(L, BIL.drej), kw = 216 * L.bs * 1.45;
    // vandet: en bue i tre lag og dråber, der sprøjter
    if (straale[1] > straale[0]) {
      const n = 22, pk = []; for (let i = 0; i <= n; i++) pk.push(paaBane(b, lerp(straale[0], straale[1], i / n))); const u = L.bs * 1.9;
      const streg = (bred, farve, prik) => { c.lineWidth = bred * u; c.strokeStyle = farve; c.setLineDash(prik ? [9 * u, 12 * u] : []); c.lineDashOffset = -S.ur * 420 * u; c.beginPath(); pk.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); };
      c.lineCap = c.lineJoin = 'round'; streg(13, 'rgba(120,190,235,.5)'); streg(8, '#bfe3fa'); streg(3.4, '#ffffff', !rolig); c.setLineDash([]);
      if (straale[1] >= 1 && vand > 0 && (sproejt || sproejtTast)) { c.fillStyle = 'rgba(235,248,255,.75)'; c.beginPath(); c.arc(b.slut[0], b.slut[1], 11 * u * (1 + (rolig ? 0 : .2 * Math.sin(S.ur * 30))), 0, 7); c.fill(); }
    }
    c.fillStyle = '#dff1fd'; for (const q of draaber) { c.globalAlpha = Math.min(1, q.liv * 4); c.beginPath(); c.arc(q.x, q.y, 2.6 * L.bs * 1.9, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.save(); c.translate(d[0], d[1]); c.rotate(vinkelK); c.drawImage(B.kanon, -kw / 2, -kw / 2, kw, kw); c.restore();
    mig().tegn(c, lu[0], lu[1] + 16 * L.bs, fs, 'arme'); // hænderne ligger oven på strålerøret
    // sigtet (mus og taster): en lille ring, så man kan se, hvor vandet lander
    if (fase === 'sluk' && (valgt >= 0 || (finger.mus && !finger.nede))) { c.lineWidth = 2.5; c.strokeStyle = 'rgba(251,248,241,.9)'; c.beginPath(); c.arc(sigte[0], sigte[1], L.D * .2, 0, 7); c.stroke(); }
  }
  function haand(c, x, y, m, u) { // en pegende hånd, der trykker på (x, y). m er størrelsen, u (0-1) er, hvor langt den er nede
    const loft = (1 - u) * m * .5; c.save(); c.translate(x + m * .12 + loft * .3, y + m * .1 + loft); c.rotate(-.42); c.lineJoin = 'round'; c.lineWidth = Math.max(2, m * .11); c.strokeStyle = '#3a2f27'; c.fillStyle = '#FBF8F1';
    c.beginPath(); c.moveTo(-m * .17, m * .5); c.lineTo(-m * .17, -m * .02); c.arc(0, -m * .02, m * .17, Math.PI, 0); c.lineTo(m * .17, m * .42); c.arc(m * .33, m * .42, m * .16, Math.PI, 0); c.arc(m * .62, m * .5, m * .15, Math.PI * 1.1, 0); c.lineTo(m * .77, m * .95); c.quadraticCurveTo(m * .7, m * 1.45, m * .25, m * 1.45); c.quadraticCurveTo(-m * .2, m * 1.45, -m * .42, m * 1.0); c.lineTo(-m * .6, m * .72); c.quadraticCurveTo(-m * .5, m * .5, -m * .17, m * .72); c.closePath();
    c.shadowColor = 'rgba(20,30,20,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fill(); c.shadowColor = 'transparent'; c.stroke(); c.restore();
  }
  function draabe(c, x, y, s) { c.fillStyle = '#8fd0f6'; c.strokeStyle = '#FBF8F1'; c.lineWidth = Math.max(1.5, s * .14); c.beginPath(); c.moveTo(x, y - s * 1.25); c.bezierCurveTo(x + s * .3, y - s * .6, x + s * .85, y - s * .1, x + s * .85, y + s * .35); c.arc(x, y + s * .35, s * .85, 0, Math.PI); c.bezierCurveTo(x - s * .85, y - s * .1, x - s * .3, y - s * .6, x, y - s * 1.25); c.fill(); c.stroke(); }
  function tegnVimpel(c, L, ramp) { // vimplen på bilens tag viser vinden: slap i stille vejr, stiv og blafrende i blæst
    const [x, y] = bilP(L, BIL.vimpel), h = 150 * L.bs, top = y - h, l = 96 * L.bs, n = 9, slap = (1 - Math.min(1, vind)) * .9 + .12, fl = rolig ? 0 : 1;
    c.strokeStyle = '#d8d3c6'; c.lineWidth = Math.max(2, 5 * L.bs); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 6 * L.bs); c.lineTo(x, top - 4 * L.bs); c.stroke();
    const over = [], under = []; for (let i = 0; i <= n; i++) { const u = i / n, bx = x + u * l * (1 - slap * .35), fald = u * u * l * slap * .75, bl = Math.sin(vindT * (5 + vind * 9) - u * 6) * l * (.03 + .07 * vind) * u * fl, by = top + 8 * L.bs + fald + bl, hh = 26 * L.bs * (1 - u * .88); over.push([bx, by - hh / 2]); under.push([bx, by + hh / 2]); }
    c.fillStyle = '#B23425'; c.beginPath(); over.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); under.reverse().forEach(q => c.lineTo(q[0], q[1])); c.closePath(); c.fill();
    c.fillStyle = '#FBF8F1'; c.beginPath(); c.moveTo(over[3][0], over[3][1]); c.lineTo(over[5][0], over[5][1]); c.lineTo(under[n - 5][0], under[n - 5][1]); c.lineTo(under[n - 3][0], under[n - 3][1]); c.closePath(); c.fill();
  }
  function tegnMaaler(c, L) { // vandmåleren på bilens side: et glas med vandstanden i tanken
    const [mx, my, mw, mh] = BIL.maaler, [x, y] = bilP(L, [mx, my]), w = mw * L.bs, h = mh * L.bs, rr = 9 * L.bs, lav = vand < .22, p = !rolig && lav && vand > 0 ? .5 + .5 * Math.sin(S.ur * 9) : 0;
    c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 5; c.shadowOffsetY = 2; rund(c, x, y, w, h, rr); c.fillStyle = lav ? `rgb(${251 - p * 60},${248 - p * 150},${241 - p * 160})` : '#FBF8F1'; c.fill(); c.restore();
    const ix = x + 6 * L.bs, iy = y + 6 * L.bs, iw = w - 12 * L.bs, ih = h - 12 * L.bs; c.save(); rund(c, ix, iy, iw, ih, rr * .6); c.clip(); c.fillStyle = '#1c2a36'; c.fillRect(ix, iy, iw, ih);
    const top = iy + ih * (1 - vand), bl = rolig ? 0 : Math.sin(S.ur * 4) * 1.6 * L.bs; c.fillStyle = lav ? '#e0863a' : '#4aa8e8'; c.beginPath(); c.moveTo(ix, iy + ih); c.lineTo(ix, top + bl); c.quadraticCurveTo(ix + iw * .25, top - bl * 2, ix + iw * .5, top); c.quadraticCurveTo(ix + iw * .75, top + bl * 2, ix + iw, top - bl); c.lineTo(ix + iw, iy + ih); c.fill();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(ix + iw * .12, iy, iw * .16, ih); c.restore();
    c.strokeStyle = 'rgba(251,248,241,.8)'; c.lineWidth = Math.max(1, 2 * L.bs); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(ix + iw * .62, iy + ih * i / 4); c.lineTo(ix + iw, iy + ih * i / 4); c.stroke(); }
    draabe(c, x + w / 2, y - 12 * L.bs, 9 * L.bs);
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
    const vogn = () => {
      if (f > FILM.op - .05) { const [lx, ly] = P(ST.bil.luge[0], yf + ST.bil.luge[1], ST.bil.luge[2]); mig().tegn(c, lx, ly + 34 * q + hop, .0031 * ST.f / (d + ST.bil.luge[1])); }
      c.drawImage(B['station-bil'], ax - ST.bil.anker[0] * q, ay - ST.bil.anker[1] * q + hop, ST.bil.w * q, ST.bil.h * q);
      const glo = (x, y, z, rr, farve) => { const [gx, gy] = P(x, yf + y, z), g = c.createRadialGradient(gx, gy + hop, 0, gx, gy + hop, rr * q); g.addColorStop(0, farve + '.85)'); g.addColorStop(1, farve + '0)'); c.fillStyle = g; c.fillRect(gx - rr * q, gy + hop - rr * q, rr * q * 2, rr * q * 2); };
      for (const sx of [-1, 1]) glo(sx * .86, 0, 1.32, 46, 'rgba(255,244,200,');                                             // forlygterne
      if (!rolig) glo(Math.floor(f * 5) % 2 ? .5 : -.5, 1.15, 3.5, 60, 'rgba(110,180,255,');                                  // de blå blink skiftes
    };
    c.save(); c.beginPath(); c.rect(px0, py0, px1 - px0, py1 - py0); c.clip();
    if (yf > 0) { vogn(); c.fillStyle = `rgba(16,18,22,${.5 * clamp(yf / 2.4, 0, 1)})`; c.fillRect(px0, py0, px1 - px0, py1 - py0); }    // inde i garagen står bilen i halvmørke
    if (aaben < 1) c.drawImage(B['station-port'], ST.portb.x, ST.portb.y - aaben * (ST.portb.h + 4), ST.portb.w, ST.portb.h);
    c.restore();
    if (f < FILM.ud[0] + .3 && !rolig && Math.floor(f * 6) % 2 === 0) { const [lx, ly] = ST.lampe, g = c.createRadialGradient(lx, ly, 0, lx, ly, 70); g.addColorStop(0, 'rgba(255,90,60,.8)'); g.addColorStop(1, 'rgba(255,90,60,0)'); c.fillStyle = g; c.fillRect(lx - 70, ly - 70, 140, 140); } // lampen over porten
    if (yf <= 0) vogn();
    c.restore();
    if (f < .4) { c.fillStyle = `rgba(251,248,241,${1 - glid(f / .4)})`; c.fillRect(0, 0, S.W, S.H); }
  }

  // ---------- Fælles forløb
  const sig = (tekst, tid_ = 2.6, sted_ = hjStd) => { if (sim) return; sidstBoble = S.ur; S.boble(tekst, sted_, tid_); };
  const ALARM = 2.5; let fraFilmen = false;
  function nulFigurer() { for (const g of [S.fig.a, S.fig.l]) { g.greb = null; g.haeld = 0; g.peg = null; g.hold = false; g.pegT = 0; } }
  function forfra() {
    fase = 'hvile'; maalet = null; roeg = []; draaber = []; gnister = []; spor = []; hoens = []; traktor = null; punkt = null; baller = []; kilde = null; sproejt = sproejtTast = false; tid = koerTid = 0; auto = 0; stat = {}; resultat = null; S.ler.style.cursor = ''; nulFigurer();
    bil = nyBil(); Z = zoom0(); const n = NET.n[NET.g]; kam = px(n[0], n[1] - 30); if (elTid) elTid.textContent = TID; if (elUr) elUr.classList.remove('knap'); stilleAlt();
  }
  function vaelgMaal(id) { const m = NET.maal.find(q => q[0] === id) || NET.maal[Math.floor(Math.random() * NET.maal.length)]; maalet = { id: m[0], stop: m[1], x: m[2], y: m[3], slags: m[4] }; dist = afstande(maalet.stop); maalet.vej = dist[NET.g]; maalet.par = maalet.vej / VMAX * 1.3 + 3; laegLiv(); }
  function start() {
    lydKlar(); forfra(); vaelgMaal(new URLSearchParams(location.search).get('maal')); elTal.textContent = 6; finger.set = finger.nede = false; tastStyr = false;
    if (!filmSet && !rolig && B.station) { filmSet = true; fase = 'film'; faseT = 0; kam = px(maalet.x, maalet.y + 20); anden().kig = [-.7, -.3]; } else startAlarm(false);
  }
  function startAlarm(fraFilm) { fase = 'alarm'; faseT = 0; fraFilmen = fraFilm; if (fraFilm && !sim) S.boble(null); kam = px(maalet.x, maalet.y + 20); mig().vink = 0; if (!fraFilm) { sig(t.brand, 2.4, () => { const K = kabine(); return [K.x + K.w * .72, K.y + K.h * .16]; }); anden().gys(.5); } sidstBoble = S.ur; }
  function skridt(dt) { // ét skridt af selve spillet (også brugt af prøvespillerne)
    faseT += dt;
    if (fase === 'koer' || fase === 'sluk') { tid += dt; if (!sim && elTid && (urT -= dt) <= 0) { urT = .2; const s = Math.max(0, Math.ceil(TID - tid)); elTid.textContent = s; elUr.classList.toggle('knap', s <= 10); } }
    if (fase === 'koer') trin1(dt);
    else if (fase === 'skift') { bil.v = Math.max(0, bil.v - 26 * dt); bil.x += Math.cos(bil.c) * bil.v * dt; bil.y += Math.sin(bil.c) * bil.v * dt; if (faseT > .9 && (sim || S.har(DEL2))) startSluk(); }
    else if (fase === 'sluk' || fase === 'faerdig') {
      trin2(dt);
      if (fase === 'faerdig' && faseT > 1.9 && !sim) { stilleAlt(); const q = resultat; S.slut(t.slut, t.tekst[q.aebler - 1](q.reddet), t.fakta, { aebler: q.aebler, kilde: [t.kilde, 'oebo.html#beredskab'] }); }
    }
  }
  function trin(dt) {
    rykRoeg(dt); if (S.tilstand !== 'spil') return;
    if (fase === 'film') { faseT += dt; trinFilm(dt); return; }
    if (fase === 'alarm') { faseT += dt; if (Math.floor(faseT / .12) !== Math.floor((faseT - dt) / .12) && faseT < 1.6) tone(1568, 0, .1, .025); if (faseT > ALARM) { fase = 'koer'; faseT = 0; } }
    else skridt(dt);
    if (fase === 'alarm' || fase === 'koer' || fase === 'skift') {
      figurer1(dt);
      const p = px(bil.x, bil.y), f = bil.v / VMAX, m0 = px(maalet.x, maalet.y + 20), g = NET.n[NET.g], g0 = px(g[0], g[1] - 6);
      Z = zoom0() * (rolig ? 1 : 1.05 - .09 * glid(f));
      if (fase === 'alarm') { const u = rolig ? (faseT > 1 ? 1 : 0) : glid(clamp((faseT - 1) / 1.3, 0, 1)); kam = [lerp(m0[0], g0[0], u), lerp(m0[1], g0[1], u)]; }
      else { const k = Math.min(1, dt * 2.8), frem = FREM * KM * f, mx = p[0] + Math.cos(bil.c) * frem, my = p[1] - Math.sin(bil.c) * frem * SIN - 6 * KM; kam = [lerp(kam[0], mx, k), lerp(kam[1], my, k)]; }
      if (Math.random() < dt * (rolig ? 4 : 13)) { const sent = clamp((koerTid - maalet.par) / 8, 0, 1), [fx, fy] = px(maalet.x + r(-3, 3 + 12 * sent), maalet.y, 9); puf(fx, fy, r(2, 12), r(-74, -52), r(12, 19) * (1 + .4 * sent), r(3, 4.2), 0); }
    }
  }
  function tegn(c) {
    if (fase === 'film') tegnFilm(c); else if (fase === 'sluk' || fase === 'faerdig') tegn2(c);
    else if (fase === 'alarm' && fraFilmen && faseT < .7) { const u = 1 - glid(faseT / .7); c.save(); c.translate(S.W / 2, S.H / 2); c.scale(1 + u * .3, 1 + u * .3); c.translate(-S.W / 2, -S.H / 2); tegn1(c); c.restore(); c.fillStyle = `rgba(47,127,214,${u})`; c.fillRect(0, 0, S.W, S.H); } // ned fra himlen til kortet
    else tegn1(c);
    if (fase === 'skift') { c.fillStyle = `rgba(251,248,241,${glid(clamp(faseT / .8, 0, 1))})`; c.fillRect(0, 0, S.W, S.H); }
    if (fase === 'sluk' && faseT < .5) { c.fillStyle = `rgba(251,248,241,${1 - glid(faseT / .5)})`; c.fillRect(0, 0, S.W, S.H); }
    if (S.tilstand === 'spil' && (fase === 'sluk' || fase === 'faerdig' || fase === 'film')) { const [x, y, s] = hjMaal(); anden().tegn(c, x, y, s); }
  }
  function maal() { Z = zoom0(); if (kilde && (fase === 'sluk' || fase === 'faerdig')) laegSluk(); }

  // ---------- Finger, mus og taster
  const spiller = () => S.tilstand === 'spil' && !S.pause;
  S.ler.addEventListener('pointerdown', e => {
    if (!spiller()) return; const [x, y] = S.punkt(e);
    if (fase === 'film') { faseT = Math.max(faseT, FILM.stig); return; } // et tryk springer filmen over
    Object.assign(finger, { x, y, nede: true, mus: e.pointerType === 'mouse', set: true }); tastStyr = false; punkt = null;
    if (fase === 'sluk') { sproejt = true; valgt = -1; sigteMaal = [x, y]; }
    try { S.ler.setPointerCapture(e.pointerId); } catch (f) {}
  });
  S.ler.addEventListener('pointermove', e => {
    if (!spiller() || !(finger.nede || e.pointerType === 'mouse')) return; const [x, y] = S.punkt(e); if (Math.abs(x - finger.x) + Math.abs(y - finger.y) < .5) return;
    Object.assign(finger, { x, y, mus: e.pointerType === 'mouse', set: true }); if (fase === 'koer') tastStyr = false;
    if (fase === 'sluk') { valgt = -1; sigteMaal = [x, y]; }
  });
  const slip = () => { if (finger.nede && fase === 'koer' && !finger.mus) punkt = fraSkaerm(finger.x, finger.y); finger.nede = false; sproejt = false; };
  S.ler.addEventListener('pointerup', slip); S.ler.addEventListener('pointercancel', slip);
  const PIL = { ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', a: 'ArrowLeft', d: 'ArrowRight', w: 'ArrowUp', s: 'ArrowDown', A: 'ArrowLeft', D: 'ArrowRight', W: 'ArrowUp', S: 'ArrowDown' };
  addEventListener('keydown', e => {
    if (!spiller() || e.metaKey || e.ctrlKey || e.altKey) return; const p = PIL[e.key], skyd = e.key === ' ' || e.key === 'Enter';
    if (!p && !skyd) return; e.preventDefault();
    if (fase === 'film') { if (skyd) faseT = Math.max(faseT, FILM.stig); return; }
    if (p) { tast[p] = true; if (fase === 'koer') { tastStyr = true; punkt = null; } else if (fase === 'sluk') { const l = maalListe(), n = l.length; let v = valgt < 0 ? 0 : valgt; for (let i = 0; i < n; i++) { v = (v + (p === 'ArrowLeft' || p === 'ArrowUp' ? n - 1 : 1)) % n; if (!l[v].tabt) break; } if (valgt < 0) v = p === 'ArrowLeft' || p === 'ArrowUp' ? 0 : 1; valgt = v; } }
    if (skyd && fase === 'sluk') { sproejtTast = true; if (valgt < 0) valgt = 1; }
  });
  addEventListener('keyup', e => { const p = PIL[e.key]; if (p) tast[p] = false; if (e.key === ' ' || e.key === 'Enter') sproejtTast = false; });
  addEventListener('blur', () => { for (const k in tast) tast[k] = false; sproejtTast = false; });

  // ---------- Til prøvespillerne (kun med ?proeve): tilstanden, og en hurtig gennemspilning uden tegning, hvor en robot styrer med de samme greb som en finger
  if (/[?&]proeve/.test(location.search)) window.__brandbil = {
    get s() { return { fase, faseT, tid, koerTid, t2, bil, maalet, traktor, hoens, kilde, baller, gnister, vand, vind, auto, stat, resultat, L: L2, sigte, Z, W: S.W, H: S.H, tilstand: S.tilstand }; },
    tilSkaerm, fraSkaerm, rute: (l, skr) => rute(naermest(bil.x, bil.y), l, skr), naermest, kabine, plads, tal: { TID, VMAX, VEJ, KANT, TANK, T_VIND, T_VILD, T_NED, T_SLUT, KOER_MAX },
    tastMaal: () => ({ valgt, liste: maalListe().map(m => m === kilde ? [m.x, m.y - L2.D * .9, 0] : [m.cx, m.cy, m.tabt ? 1 : 0]) }),
    debug: () => ({ NET, LIV, kanter, sted: (ki, m) => sted(kanter[ki], kanter[ki].a, m) }),
    saet(o) { const S_ = { VMAX: v => VMAX = v, ACC: v => ACC = v, BREMS: v => BREMS = v, SIDEGREB: v => SIDEGREB = v, VEJ: v => VEJ = v, KANT: v => KANT = v, RABAT: v => RABAT = v, KOER_MAX: v => KOER_MAX = v, SKARP: v => SKARP = v, ZOOM: v => ZOOM = v, FULD: v => FULD = v, HOENS_SER: v => HOENS_SER = v, HOENS_FART: v => HOENS_FART = v, FREM: v => FREM = v, TANK: v => TANK = v, VAAD_TID: v => VAAD_TID = v, SLUK_TID: v => SLUK_TID = v, BRAND_TID: v => BRAND_TID = v, GNIST_TOER: v => GNIST_TOER = v, T_VIND: v => T_VIND = v, T_VILD: v => T_VILD = v, T_NED: v => T_NED = v, T_SLUT: v => T_SLUT = v, GRAENSE: v => GRAENSE = v, FORSPRING: v => FORSPRING = v, TOM_NED: v => TOM_NED = v }; for (const k in o) S_[k](o[k]); }, // kun til at finde tallene med prøvespillerne
    spring(til) { if (til === 'sluk' && (fase === 'koer' || fase === 'alarm')) { koerTid = maalet.par; fase = 'skift'; faseT = 0; } },
    sim(robot, maalId, W = 390, H = 780) { // spiller en hel mission igennem på et øjeblik. robot(s, dt) sætter finger, punkt, tast og sprøjt gennem "greb"
      const gem = [S.W, S.H, S.tilstand, S.hvem]; S.W = W; S.H = H; sim = true; forfra(); vaelgMaal(maalId); finger.set = finger.nede = false; tastStyr = false; fase = 'koer'; faseT = 0; Z = zoom0(); kam = px(bil.x, bil.y);
      const greb = { finger(x, y, nede) { Object.assign(finger, { x, y, nede, mus: false, set: true }); if (fase === 'sluk') { sproejt = nede; if (nede) { valgt = -1; sigteMaal = [x, y]; } } }, slip, tast(n, ned) { tast[n] = ned; if (ned && fase === 'koer') tastStyr = true; } };
      const dt = 1 / 60; let i = 0;
      for (; i < 60 * 90 && fase !== 'faerdig'; i++) { robot(greb, dt); skridt(dt); if (fase === 'koer' || fase === 'skift') { const p = px(bil.x, bil.y), f = bil.v / VMAX, k = Math.min(1, dt * 2.8), frem = FREM * KM * f; Z = zoom0() * (1.05 - .09 * glid(f)); kam = [lerp(kam[0], p[0] + Math.cos(bil.c) * frem, k), lerp(kam[1], p[1] - Math.sin(bil.c) * frem * SIN - 6 * KM, k)]; } }
      const ud = resultat || { fejl: 'ikke færdig', fase }; sim = false; [S.W, S.H] = gem; forfra(); return ud;
    }
  };
  S.fig.a.toej = S.fig.l.toej = 'brand'; S.fig.a.led = S.fig.l.led = true; // brandjakke (spil-faelles.js, TOEJ) og levende led
  S.koer(['brandbil/station', 'brandbil/station-port', 'brandbil/station-bil', 'brandbil/by', 'brandbil/bil-oppe', 'brandbil/traktor'], DEL2.map(n => 'brandbil/' + n));
})();
