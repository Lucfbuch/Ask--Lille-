// "Find vættelys" på vaettelysspil.html (da/en/de). Beskrivelse i HANDOVER.md.
// Stranden set oppefra: tryk på vættelysene mellem stenene. Når alle er fundet, skyller en bølge nye sten op.
(() => {
  const { lav, B, clamp, lerp, glid, r, valg, rolig, sprog } = SpilFaelles;
  const T = {
    da: {
      slut: n => `${n} point`, slut1: '1 point', fandt: (v, s) => `Du fandt ${v} vættelys` + (s ? ` og ${s} ${s === 1 ? 'forstenet søpindsvin' : 'forstenede søpindsvin'}.` : '.'), rekord: 'Det er dit bedste indtil nu.', bedst: n => `Dit bedste indtil nu er ${n} point.`,
      klar: 'Kig efter noget, der ligner små lys.', foerste: 'Et vættelys!', soe: 'Et forstenet søpindsvin!', pind: ['Det er bare en pind.', 'Endnu en pind.'], musling: ['Det er en blåmusling.', 'En musling mere.'], oer: 'Så mange sten. Jeg bliver helt ør!', flot: ['Flot fundet!', 'Dem var der mange af!', 'Der kommer en bølge!'],
      fakta: ['Vættelyset sad inde i spidsen af en blæksprutte med ti arme. Den levede, da der var dinosaurer.', 'Vættelys kan ikke brænde. De har fået navnet, fordi de ligner små lys, og vætter er små væsner i gamle sagn.', 'I gamle dage troede man, at forstenede søpindsvin var faldet ned fra himlen. De blev kaldt tordensten.', 'Isen førte vættelysene med sig under istiden. Derfor kan man finde dem på Askø og Lilleø, hvis man kigger godt efter.', 'Man troede engang, at et vættelys kunne beskytte huset mod lynet.']
    },
    en: {
      slut: n => `${n} points`, slut1: '1 point', fandt: (v, s) => `You found ${v} ${v === 1 ? 'belemnite' : 'belemnites'}` + (s ? ` and ${s} fossil sea ${s === 1 ? 'urchin' : 'urchins'}.` : '.'), rekord: 'That is your best so far.', bedst: n => `Your best so far is ${n} points.`,
      klar: 'Look for something like small candles.', foerste: 'A belemnite!', soe: 'A fossil sea urchin!', pind: ['That is just a stick.', 'Another stick.'], musling: ['That is a mussel.', 'One more mussel.'], oer: 'So many stones. My head is spinning!', flot: ['Well spotted!', 'That was a lot of them!', 'Here comes a wave!'],
      fakta: ['The belemnite sat inside the tip of a squid-like animal with ten arms. It lived at the time of the dinosaurs.', 'In Danish they are called “vættelys”, wight candles. They look like small candles, and wights are little beings in old tales.', 'People once believed that fossil sea urchins had fallen from the sky. They called them thunderstones.', 'The ice carried the belemnites along during the ice age. That is why you can find them on Askø and Lilleø if you look closely.', 'People once believed that a belemnite could protect the house from lightning.']
    },
    de: {
      slut: n => `${n} Punkte`, slut1: '1 Punkt', fandt: (v, s) => `Du hast ${v} ${v === 1 ? 'Donnerkeil' : 'Donnerkeile'}` + (s ? ` und ${s} ${s === 1 ? 'versteinerten Seeigel' : 'versteinerte Seeigel'}` : '') + ' gefunden.', rekord: 'Das ist dein bestes Ergebnis bisher.', bedst: n => `Dein bestes Ergebnis bisher: ${n} Punkte.`,
      klar: 'Such etwas, das wie kleine Kerzen aussieht.', foerste: 'Ein Donnerkeil!', soe: 'Ein versteinerter Seeigel!', pind: ['Das ist nur ein Stock.', 'Noch ein Stock.'], musling: ['Das ist eine Miesmuschel.', 'Noch eine Muschel.'], oer: 'So viele Steine. Mir ist ganz schwindelig!', flot: ['Gut gefunden!', 'Das waren viele!', 'Da kommt eine Welle!'],
      fakta: ['Der Donnerkeil saß in der Spitze eines Tintenfischs mit zehn Armen. Er lebte zur Zeit der Dinosaurier.', 'Auf Dänisch heißen sie „vættelys“, Wichtelkerzen, weil sie wie kleine Kerzen aussehen.', 'Früher glaubte man, versteinerte Seeigel seien vom Himmel gefallen. Man nannte sie Donnersteine.', 'Das Eis hat die Donnerkeile in der Eiszeit mitgebracht. Darum kann man sie auf Askø und Lilleø finden, wenn man genau hinschaut.', 'Früher glaubte man, ein Donnerkeil könne das Haus vor Blitzen schützen.']
    }
  }, t = T[sprog] || T.da;

  // I universet (se mission.js): 8 point giver 2 æbler, 16 giver 3. Kilderne står i samme rækkefølge som fakta.
  const KILDER = [['Lex, belemnitter', 'https://lex.dk/belemnitter'], ['Lex, belemnitter', 'https://lex.dk/belemnitter'], ['GEUS, Danske forsteninger', 'https://data.geus.dk/pure-pdf/Kort%20fortalt%203%20-%20Danske%20forsteninger.pdf'], ['GEUS, Danske forsteninger', 'https://data.geus.dk/pure-pdf/Kort%20fortalt%203%20-%20Danske%20forsteninger.pdf'], ['GEUS, Danske forsteninger', 'https://data.geus.dk/pure-pdf/Kort%20fortalt%203%20-%20Danske%20forsteninger.pdf']];
  const MELODI = { bpm: 84, mel: 'a4 . c5 . e5 . d5 c5 a4 . . . g4 . a4 . c5 . d5 . e5 . . . g5 . e5 . d5 . c5 a4 c5 . . . d5 . c5 . a4 . g4 . a4 . . . . . - .', bas: 'a2 . . . e3 . . . a2 . . . e3 . . . f2 . . . c3 . . . g2 . . . d3 . . . a2 . . . e3 . . . a2 . . . . . . .' };
  const TID = 60, C = 190, STEN = 21; // felterne i images/spil/strand/sten.webp: 0-20 sten, 21-22 muslinger, 23-26 pinde
  let W, H, ST = 80, ting = [], flyver = [], glimt = [], tekst = [], ringe = [], runde = 0, tid = TID, point = 0, antalV = 0, antalS = 0, boelge = 0, byttet = false, vaad = 0, hint = 0, sidsteTal = 0, bedst = 0, faktaNr = Math.floor(Math.random() * 5), saaet = {}, sagtOer = false, efter = 0, mus = null, stille = 0;
  const S = lav({ start, trin, tegn, maal, forfra, melodi: Mission.til && MELODI }), elPoint = S.$('.spil-point b'), elTid = S.$('.spil-tid b');
  const makker = () => S.hvem === 'a' ? 'l' : 'a', smal = () => W < 700;
  // figurerne står i hjørnerne: x, livets højde og skala
  const plads = n => { const h = S.tilstand === 'spil' || S.tilstand === 'slutter', s = clamp(H / 3300, .14, .28) * (smal() ? .85 : 1), v = h ? (n === S.hvem) : n === 'a', b = 330 * s; if (h && !v && smal()) return null; return [v ? b + (smal() ? 2 : 34) : W - b - (smal() ? 2 : 34), H + (smal() ? 60 : 40) * s, s]; };
  const optaget = (x, y, m = 0) => { if (y < 74 + ST * .5) return true; for (const n of ['a', 'l']) { const p = plads(n); if (p && Math.abs(x - p[0]) < 330 * p[2] + m && y > p[1] - 900 * p[2] - m) return true; } return false; };

  // Sandet er 1800 x 1260 punkter. En telefon på højkant ser kun den midterste tredjedel og henter derfor et smallere udsnit (900 x 1260).
  const sandSkala = (w, h, st) => Math.max(w / 1800, h / 1260, clamp(st / 105, .62, 1.1)), smaltSand = (w, h, st) => w / sandSkala(w, h, st) <= 890, stenMaal = (w, h) => clamp(Math.sqrt(w * h) * .125, 62, 118);
  const maalOm = () => maal();
  function maal(gW, gH) {
    W = S.W; H = S.H; lagNyt = true; const gST = ST; ST = stenMaal(W, H);
    if (gW) for (const q of ting) { q.x *= W / gW; q.y *= H / gH; q.s *= ST / gST; }
    const k = S.bag, c = k.getContext('2d'); k.width = W * S.dpr; k.height = H * S.dpr; c.scale(S.dpr, S.dpr); c.imageSmoothingQuality = 'high'; const sk = sandSkala(W, H, ST);
    if (!S.har(['sand']) && !smaltSand(W, H, ST)) S.senere(['strand/sand']).then(maalOm); // telefonen er vendt om: nu er der brug for hele stranden
    const i = S.har(['sand']) ? B.sand : B['sand-smal']; c.drawImage(i, (W - i.width * sk) / 2, (H - i.height * sk) / 2, i.width * sk, i.height * sk);
    if (gW && S.tilstand === 'start') forfra();
  }
  const nySten = (x, y, s, nr) => ({ slags: nr >= 23 ? 'pind' : nr >= 21 ? 'musling' : 'sten', nr, x, y, s, rot: r(-.16, .16), hx: 0, hy: 0, z: Math.random() });
  function strand(antal, soe, taet) {
    lagNyt = true; ting = []; const maalene = [], n = antal + soe; let fors = 0;
    while (maalene.length < n && fors++ < 4000) { const er = maalene.length >= antal, x = r(ST * .7, W - ST * .7), y = r(ST * .8, H - ST * .7); if (S.tilstand !== 'start' && optaget(x, y, ST * .5)) continue; if (maalene.some(q => Math.hypot(q.x - x, q.y - y) < ST * (fors > 2500 ? 1 : 1.7))) continue; maalene.push({ slags: er ? 'soe' : 'vaet', nr: er ? 16 + Math.floor(r(0, 2)) : Math.floor(r(0, 16)), x, y, s: ST * (er ? .92 : r(1.0, 1.2)), rot: 0, hx: 0, hy: 0, z: 0 }); }
    const a = ST * lerp(1.0, .72, taet), sten = [];
    for (let y = -a * .2; y < H + a; y += a * .84) for (let x = (Math.round(y / a) % 2) * a * .5 - a * .2; x < W + a; x += a) { if (Math.random() > lerp(.80, .97, taet)) continue; const u = Math.random(); let nr = u < .04 ? 21 + Math.floor(r(0, 2)) : u < .04 + .05 + taet * .04 ? 23 + Math.floor(r(0, 4)) : Math.floor(r(0, STEN)); sten.push(nySten(x + r(-.3, .3) * a, y + r(-.3, .3) * a, ST * (nr >= 21 ? r(.8, 1.05) : r(.62, 1.22)), nr)); }
    // hvert fund skal kunne ses: sten, der ligger lige oveni, skubbes ud til kanten af det
    for (const q of sten) for (const m of maalene) { const d = Math.hypot(q.x - m.x, q.y - m.y) || 1, min = q.s * .30 + m.s * lerp(.26, .13, taet); if (d < min) { q.x = m.x + (q.x - m.x) / d * min; q.y = m.y + (q.y - m.y) / d * min; } }
    for (const m of maalene) m.z = r(.05, .35); ting = [...maalene, ...sten].sort((p, q) => p.z - q.z);
    // og ligger der stadig for meget ovenpå, fjernes de øverste sten, til godt halvdelen er fri
    for (const m of maalene) {
      const v = m.slags === 'soe' ? null : -((m.nr % 8) * 45 + 12 + (m.nr > 7 ? 20 : 0)) * Math.PI / 180, prik = [];
      if (v === null) for (let i = 0; i < 9; i++) prik.push([m.x + Math.cos(i * .785) * (i < 8) * m.s * .26, m.y + Math.sin(i * .785) * (i < 8) * m.s * .26]); else for (let i = -4; i <= 4; i++) prik.push([m.x + Math.cos(v) * i * m.s * (m.nr > 7 ? .095 : .13), m.y + Math.sin(v) * i * m.s * (m.nr > 7 ? .095 : .13)]);
      const over = q => q.z > m.z && !fund(q), daekket = () => prik.filter(p => ting.some(q => over(q) && Math.hypot(q.x - p[0], q.y - p[1]) < q.s * .40)).length;
      while (daekket() > lerp(3, 5, taet)) { const q = ting.filter(over).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) / a.s - Math.hypot(b.x - m.x, b.y - m.y) / b.s)[0]; ting = ting.filter(p => p !== q); }
    }
  }
  function nyRunde() { runde++; strand(Math.min(8, 2 + runde), runde % 2 === 0 ? 1 : 0, clamp((runde - 1) / 5, 0, 1)); hint = 0; }
  function forfra() { flyver = []; glimt = []; tekst = []; ringe = []; runde = 0; boelge = 0; vaad = 0; strand(smal() ? 5 : 9, smal() ? 1 : 3, .3); }
  function start() { flyver = []; glimt = []; tekst = []; ringe = []; runde = 0; tid = TID; point = antalV = antalS = 0; boelge = 0; vaad = 0; saaet = {}; sagtOer = false; efter = 0; sidsteTal = 0; elPoint.textContent = 0; nyRunde(); S.boble(t.klar, hos(S.hvem), 2.8); }
  const hos = n => () => { const p = plads(n) || plads(S.hvem); return [p[0], p[1] - 880 * p[2]]; };
  const fund = q => q.slags === 'vaet' || q.slags === 'soe';

  function tryk(x, y) {
    if (boelge > 0 || S.tilstand !== 'spil') return; stille = 0;
    const m = ting.filter(q => fund(q) && !q.taget).map(q => [Math.hypot(q.x + q.hx - x, q.y + q.hy - y), q]).sort((a, b) => a[0] - b[0])[0];
    if (m && m[0] < m[1].s * (m[1].slags === 'soe' ? .42 : .46)) return tag(m[1]);
    for (let i = ting.length - 1; i >= 0; i--) {
      const q = ting[i]; if (fund(q) || q.vaek || Math.hypot(q.x + q.hx - x, q.y + q.hy - y) > q.s * .40) continue;
      // stenen triller væk fra det, den måske dækker
      const d = m && m[0] < ST * 1.4 ? Math.atan2(q.y + q.hy - m[1].y, q.x + q.hx - m[1].x) : r(0, 6.28); q.fx = q.hx; q.fy = q.hy; q.tx = q.hx + Math.cos(d) * ST * .62; q.ty = q.hy + Math.sin(d) * ST * .62; q.hop = 1; S.lyd('sten');
      if ((q.slags === 'pind' || q.slags === 'musling') && !S.taler()) { const k = saaet[q.slags] || 0; if (k < 2) S.boble(t[q.slags][k], hos(S.hvem), 1.6); saaet[q.slags] = k + 1; } return;
    }
    ringe.push({ x, y, t: 0 });
  }
  function tag(q) {
    q.taget = 1; ting = ting.filter(p => p !== q); plet(q); const v = q.slags === 'soe' ? 3 : 1; point += v; if (v === 3) antalS++; else antalV++; hint = 0; tekst.push({ s: '+' + v, x: q.x, y: q.y - ST * .3, t: 0 }); flyver.push({ ...q, t: 0, x0: q.x + q.hx, y0: q.y + q.hy });
    for (let i = 0; i < 12; i++) { const a = r(0, 6.3), k = r(40, 170); glimt.push({ x: q.x, y: q.y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: 0, s: r(.6, 1.2) }); }
    S.lyd(v === 3 ? 'stor' : 'find'); S.fig[S.hvem].jubel(v === 3, v === 3 ? 1 : .5); S.fig[makker()].jubel(false, .5);
    if (!saaet[q.slags]) { saaet[q.slags] = 1; S.boble(q.slags === 'soe' ? t.soe : t.foerste, hos(S.hvem), 1.9); }
    if (!ting.some(fund)) { boelge = .001; byttet = false; if (tid > 4) S.boble(t.flot[Math.min(2, runde - 1)] || valg(t.flot), hos(S.hvem), 1.7); setTimeout(() => { if (boelge > 0) S.lyd('boelge'); }, 350); }
  }

  function trin(dt) {
    if (S.tilstand === 'spil') {
      if (boelge > 0) { boelge += dt / 2.1; if (boelge > .5 && !byttet) { byttet = true; nyRunde(); } if (boelge >= 1) { boelge = 0; vaad = 1; if (runde === 4 && !sagtOer) { sagtOer = true; S.fig[S.hvem].oer = 2.4; S.boble(t.oer, hos(S.hvem), 2.6); } } }
      else { tid -= dt; hint += dt; stille += dt; }
      const s = Math.max(0, Math.ceil(tid)); if (s !== sidsteTal) { elTid.textContent = s; elTid.parentNode.classList.toggle('knap', s <= 10 && s > 0); if (s <= 5 && s > 0) S.lyd('tik'); sidsteTal = s; }
      if (hint > 6) { hint = 3.6; const q = valg(ting.filter(fund)); if (q) q.blink = 1; }
      if (tid <= 0 && boelge === 0) { tid = 0; S.tilstand = 'slutter'; efter = 1.5; S.lyd('slut'); for (const q of ting) if (fund(q)) q.vis = 1; }
    } else if (S.tilstand === 'slutter' && (efter -= dt) < 0) faerdig();
    vaad = Math.max(0, vaad - dt * .22);
    for (const q of ting) { if (q.hop > 0) { q.hop = Math.max(0, q.hop - dt / .26); const k = glid(1 - q.hop); q.hx = lerp(q.fx, q.tx, k); q.hy = lerp(q.fy, q.ty, k); } if (q.blink > 0) q.blink = Math.max(0, q.blink - dt * .8); }
    for (const q of flyver) q.t += dt / .62; const f = flyver.filter(q => q.t >= 1); if (f.length) { elPoint.textContent = point; const p = elPoint.parentNode; p.classList.remove('plus'); void p.offsetWidth; p.classList.add('plus'); } flyver = flyver.filter(q => q.t < 1);
    for (const q of glimt) { q.t += dt * 1.8; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - dt * 3; q.vy *= 1 - dt * 3; } glimt = glimt.filter(q => q.t < 1);
    for (const q of tekst) q.t += dt / .95; tekst = tekst.filter(q => q.t < 1); for (const q of ringe) q.t += dt * 3; ringe = ringe.filter(q => q.t < 1);
    for (const n of ['a', 'l']) { const p = plads(n); if (!p) continue; const m = mus || [W / 2, H * .4], dx = m[0] - p[0], dy = m[1] - (p[1] - 600 * p[2]), l = Math.hypot(dx, dy) || 1; S.fig[n].kig = [dx / l * Math.min(1, l / 90), dy / l * Math.min(1, l / 90)]; }
  }
  function faerdig() {
    const rek = point > bedst && bedst > 0; elPoint.textContent = point; S.slut(point === 1 ? t.slut1 : t.slut(point), t.fandt(antalV, antalS) + (rek ? ' ' + t.rekord : bedst ? ' ' + t.bedst(Math.max(bedst, point)) : ''), t.fakta[faktaNr % t.fakta.length], Mission.til && { aebler: point >= 16 ? 3 : point >= 8 ? 2 : 1, kilde: KILDER[faktaNr % KILDER.length] }); faktaNr++; bedst = Math.max(bedst, point); S.fig.a.jubel(true, 1.2); S.fig.l.jubel(true, 1.2);
  }

  const felt = (c, ark, nr, x, y, s, rot) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(B[ark], nr % 8 * C, Math.floor(nr / 8) * C, C, C, -s / 2, -s / 2, s, s); c.restore(); };
  const stjerne = (c, x, y, s, k, v) => { c.save(); c.translate(x, y); c.rotate(v); c.globalAlpha = k; c.fillStyle = '#fff8d6'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i % 2 ? s * .24 : s; c.lineTo(Math.cos(a) * l, Math.sin(a) * l); } c.fill(); c.restore(); };
  // Stenene ligger stille det meste af tiden, så de tegnes én gang i deres eget lærred. Når en sten triller, eller et fund bliver taget, tegnes kun pletten omkring den om.
  const lag = document.createElement('canvas'), lagC = lag.getContext('2d'); let lagNyt = true, pletter = [];
  const plet = q => { const R = q.s + ST * .16 + 3; for (const [x, y] of [[q.x + q.hx, q.y + q.hy], [q.px, q.py]]) pletter.push([x - R, y - R, x + R, y + R]); };
  function opdaterLag() {
    const d = S.dpr; if (lagNyt) { lag.width = S.ler.width; lag.height = S.ler.height; lagC.imageSmoothingQuality = 'medium'; pletter = [[0, 0, W, H]]; lagNyt = false; for (const q of ting) q.rullet = q.hop > 0; }
    else for (const q of ting) if (q.hop > 0 || q.rullet) { plet(q); q.rullet = q.hop > 0; }
    for (const [x0, y0, x1, y1] of pletter) {
      const a = Math.floor(x0 * d), b = Math.floor(y0 * d), bw = Math.ceil(x1 * d) - a, bh = Math.ceil(y1 * d) - b; lagC.setTransform(1, 0, 0, 1, 0, 0); lagC.clearRect(a, b, bw, bh); lagC.save(); lagC.beginPath(); lagC.rect(a, b, bw, bh); lagC.clip(); lagC.setTransform(d, 0, 0, d, 0, 0);
      for (const q of ting) { const X = q.x + q.hx, Y = q.y + q.hy, R = q.s + ST * .16; if (X + R < x0 || X - R > x1 || Y + R < y0 || Y - R > y1) continue; const h = q.hop > 0 ? Math.sin(q.hop * Math.PI) : 0; felt(lagC, fund(q) ? 'fund' : 'sten', q.nr, X, Y - h * ST * .16, q.s * 1.28 * (1 + h * .10), q.rot + h * .25); }
      lagC.restore();
    }
    for (const q of ting) { q.px = q.x + q.hx; q.py = q.y + q.hy; } pletter = [];
  }
  function tegn(c) {
    if (vaad > 0) { c.fillStyle = `rgba(92,64,28,${.26 * vaad})`; c.fillRect(0, 0, W, H); }
    opdaterLag(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(lag, 0, 0); c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    for (const q of ting) if (q.blink > 0 || q.vis) { const k = q.vis ? .8 + .2 * Math.sin(S.ur * 8) : Math.sin(q.blink * Math.PI); stjerne(c, q.x + q.hx + q.s * .12, q.y + q.hy - q.s * .12, ST * (q.vis ? .13 : .26) * k, k, S.ur * .8); if (q.vis) { c.strokeStyle = 'rgba(178,52,37,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(q.x + q.hx, q.y + q.hy, ST * .55, 0, 7); c.stroke(); } }
    for (const q of ringe) { c.strokeStyle = `rgba(110,78,36,${.5 * (1 - q.t)})`; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 6 + q.t * 18, 0, 7); c.stroke(); }
    if (boelge > 0) boelgeTegn(c);
    for (const n of ['a', 'l']) { const p = plads(n); if (p) S.fig[n].tegn(c, ...p); }
    for (const q of flyver) { const k = glid(q.t), x1 = 40, y1 = 38, op = Math.sin(q.t * Math.PI) * 60; felt(c, 'fund', q.nr, lerp(q.x0, x1, k), lerp(q.y0, y1, k) - op, q.s * 1.28 * lerp(1.35, .45, k), k * 1.2); }
    for (const q of glimt) stjerne(c, q.x, q.y, 8 * q.s, 1 - q.t, q.t * 2);
    c.textAlign = 'center'; c.lineJoin = 'round'; for (const q of tekst) { c.save(); c.translate(q.x, q.y - (1 - (1 - q.t) ** 3) * 46); c.globalAlpha = q.t > .65 ? (1 - q.t) / .35 : 1; c.font = `700 ${q.s === '+3' ? 36 : 28}px "Source Sans 3",system-ui,sans-serif`; c.lineWidth = 6; c.strokeStyle = '#FBF8F1'; c.strokeText(q.s, 0, 0); c.fillStyle = '#B23425'; c.fillText(q.s, 0, 0); c.restore(); }
  }
  // bølgen skyller ind oppefra, dækker stranden og trækker sig tilbage
  function boelgeTegn(c) {
    const k = boelge < .5 ? 1 - Math.pow(1 - boelge * 2, 2) : 1 - Math.pow((boelge - .5) * 2, 1.7), y = lerp(-90, H + 110, k), ud = boelge > .5;
    const kant = (d, a, q) => { c.lineTo(W + 20, -20); for (let x = W + 20; x >= -20; x -= 14) c.lineTo(x, y + d + Math.sin(x * .011 + q) * a + Math.sin(x * .031 + q * 2.3 + S.ur) * a * .4 + Math.sin(x * .083 + q) * a * .13); };
    if (ud) { c.fillStyle = 'rgba(92,64,28,.26)'; c.fillRect(0, 0, W, H); }
    c.beginPath(); c.moveTo(-20, -20); kant(26, 26, 1); c.closePath(); c.fillStyle = 'rgba(255,255,255,.34)'; c.fill();
    const g = c.createLinearGradient(0, y - 420, 0, y + 30); g.addColorStop(0, 'rgba(44,128,158,.985)'); g.addColorStop(.6, 'rgba(84,170,184,.97)'); g.addColorStop(1, 'rgba(160,216,212,.90)'); c.beginPath(); c.moveTo(-20, -20); kant(0, 26, 1.2); c.closePath(); c.fillStyle = g; c.fill();
    // bløde skumstriber bag forkanten
    c.lineCap = 'round'; for (const [d, q, al, br] of [[-34, 1.5, .34, 5], [-78, 2.2, .22, 4], [-138, 3.1, .15, 3], [-215, 4.2, .10, 3]]) { c.strokeStyle = `rgba(255,255,255,${al})`; c.lineWidth = br; c.setLineDash([90 + d * -.3, 34, 40, 60]); c.lineDashOffset = d * 3 - S.ur * 14; c.beginPath(); for (let x = -20; x <= W + 20; x += 14) c.lineTo(x, y + d + Math.sin(x * .011 + q) * 22 + Math.sin(x * .027 + q * 2 + S.ur) * 7); c.stroke(); } c.setLineDash([]);
    c.beginPath(); kant(0, 26, 1.2); c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 9; c.lineJoin = 'round'; c.save(); c.beginPath(); for (let x = -20; x <= W + 20; x += 14) c.lineTo(x, y + Math.sin(x * .011 + 1.2) * 26 + Math.sin(x * .031 + 2.76 + S.ur) * 10.4 + Math.sin(x * .083 + 1.2) * 3.4); c.stroke(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < W / 9; i++) { const x = (i * 97.3) % (W + 20), z = (i * 53.7) % 74, yy = y + Math.sin(x * .011 + 1.2) * 26 + Math.sin(x * .031 + 2.76 + S.ur) * 10.4 - z; c.globalAlpha = .75 * (1 - z / 80); c.beginPath(); c.arc(x, yy, 1.5 + (i * 7 % 5) * (1 - z / 100), 0, 7); c.fill(); } c.globalAlpha = 1;
  }

  S.ler.addEventListener('pointerdown', e => { if (S.pause) return; const p = S.punkt(e); mus = p; if (S.tilstand === 'spil') { if (e.pointerType !== 'mouse') e.preventDefault(); tryk(...p); } });
  S.ler.addEventListener('pointermove', e => { mus = S.punkt(e); S.ler.style.cursor = S.tilstand === 'spil' ? 'pointer' : ''; });
  { const { width: w, height: h } = S.boks.getBoundingClientRect(); S.koer([smaltSand(w, h, stenMaal(w, h)) ? 'strand/sand-smal' : 'strand/sand', 'strand/sten', 'strand/fund']); }
})();
