// "Lossepladsen" på losseplads.html (da/en/de): en mission i Askør og Lilleørs univers. Se spil/missioner/LAESMIG.md.
// Tingene kommer op af traileren én ad gangen og skal hen i den rigtige container. Den sure mand holder øje:
// hans surhedsmål stiger ved fejl, og i top tager han et billede og lægger det på "Facebook" (en tegnet spøg, intet forlader enheden).
(() => {
  const { lav, figur, B, clamp, lerp, glid, r, valg, rolig, sprog } = SpilFaelles;
  const TID = 120, ANTAL = 20, GRAENSER = [9, 16]; // rigtige i første forsøg, der giver 2 og 3 æbler
  const GRUPPER = ['pap', 'glas', 'metal', 'trae', 'have']; // rækkefølgen i containere.webp
  // fire ting pr. gruppe, i samme rækkefølge som felterne i ting.webp (5 x 4 felter)
  const TING = ['papkasse', 'fladpap', 'aeggebakke', 'paproer', 'groenflaske', 'klarflaske', 'oelflaske', 'syltetoej', 'cykelhjul', 'gryde', 'roer', 'spand', 'braedder', 'palle', 'stol', 'traekasse', 'grene', 'loev', 'blomster', 'gran'];
  const KILDE = ['Wikipedia, Glass recycling', 'https://en.wikipedia.org/wiki/Glass_recycling'];
  const T = {
    da: {
      skilt: ['Pap', 'Glas', 'Metal', 'Træ', 'Haveaffald'],
      ting: ['En papkasse', 'Pap', 'En æggebakke', 'Paprør', 'En flaske', 'En flaske', 'Flasker', 'Et syltetøjsglas', 'Et cykelhjul', 'En gryde', 'Et rør', 'En spand', 'Brædder', 'En palle', 'En stol', 'En trækasse', 'Grene', 'Visne blade', 'Visne blomster', 'Et grantræ'],
      opslag: (ting, g) => `${ting} i containeren til ${g.toLowerCase()}. Helt ærligt!`, navn: 'Den sure mand', sted: 'Lige nu på lossepladsen', surt: n => `${n} synes, det er surt`,
      klar: 'Træk tingen hen til den rigtige container.', brum: ['Hrmf!', 'Nej, nej, nej.', 'Kan du ikke se skiltet?', 'Det er da løgn.'], raab: ['Nu er det nok! Du ryger på Facebook!', 'Så er det nu! Det her skal på Facebook!'], naa: ['Hm.', 'Nå.', 'Det var da rigtigt.'],
      tip: ['Det er pap.', 'Det er glas.', 'Det er metal.', 'Det er træ.', 'Det hører til haveaffald.'], pyt: 'Pyt. Det sker for alle.', godt: ['Flot!', 'Lige i containeren!', 'Sådan!'],
      slut: n => `${n} af ${ANTAL} rigtige`, efter: ['Det var en hård dag på pladsen. Den sure mand skal lige falde ned.', 'Godt sorteret. Den sure mand brummer kun lidt.', 'Den sure mand kan næsten ikke finde noget at brokke sig over.'], fotos: n => n === 1 ? 'Han nåede at lægge ét billede på Facebook.' : `Han nåede at lægge ${n} billeder på Facebook.`,
      fakta: 'Glas kan smeltes om til nyt glas igen og igen. Derfor får det sin egen container.'
    },
    en: {
      skilt: ['Cardboard', 'Glass', 'Metal', 'Wood', 'Garden waste'],
      ting: ['A cardboard box', 'Cardboard', 'An egg carton', 'Cardboard tubes', 'A bottle', 'A bottle', 'Bottles', 'A jam jar', 'A bicycle wheel', 'A pot', 'A pipe', 'A bucket', 'Planks', 'A pallet', 'A chair', 'A wooden crate', 'Branches', 'Dead leaves', 'Wilted flowers', 'A fir tree'],
      opslag: (ting, g) => `${ting} in the container for ${g.toLowerCase()}. Honestly!`, navn: 'The grumpy man', sted: 'Just now at the tip', surt: n => `${n} think this is sour`,
      klar: 'Drag the thing to the right container.', brum: ['Hrmph!', 'No, no, no.', 'Can you not see the sign?', 'Unbelievable.'], raab: ['That does it! You are going on Facebook!', 'Right! This is going on Facebook!'], naa: ['Hm.', 'Well.', 'That was right.'],
      tip: ['That is cardboard.', 'That is glass.', 'That is metal.', 'That is wood.', 'That is garden waste.'], pyt: 'Never mind. It happens to everyone.', godt: ['Nice!', 'Right in the container!', 'There you go!'],
      slut: n => `${n} of ${ANTAL} right`, efter: ['A tough day at the tip. The grumpy man needs a moment to calm down.', 'Well sorted. The grumpy man only grumbles a little.', 'The grumpy man can hardly find anything to complain about.'], fotos: n => n === 1 ? 'He managed to put one picture on Facebook.' : `He managed to put ${n} pictures on Facebook.`,
      fakta: 'Glass can be melted into new glass again and again. That is why it gets its own container.'
    },
    de: {
      skilt: ['Pappe', 'Glas', 'Metall', 'Holz', 'Gartenabfall'],
      ting: ['Ein Karton', 'Pappe', 'Ein Eierkarton', 'Papprollen', 'Eine Flasche', 'Eine Flasche', 'Flaschen', 'Ein Marmeladenglas', 'Ein Fahrradreifen', 'Ein Topf', 'Ein Rohr', 'Ein Eimer', 'Bretter', 'Eine Palette', 'Ein Stuhl', 'Eine Holzkiste', 'Äste', 'Welke Blätter', 'Welke Blumen', 'Ein Tannenbaum'],
      opslag: (ting, g) => `${ting} im Container für ${g}. Also wirklich!`, navn: 'Der mürrische Mann', sted: 'Gerade eben am Wertstoffhof', surt: n => `${n} finden das sauer`,
      klar: 'Zieh das Ding zum richtigen Container.', brum: ['Hmpf!', 'Nein, nein, nein.', 'Siehst du das Schild nicht?', 'Das gibt es doch nicht.'], raab: ['Jetzt reicht es! Du kommst auf Facebook!', 'Na warte! Das kommt auf Facebook!'], naa: ['Hm.', 'Na gut.', 'Das war richtig.'],
      tip: ['Das ist Pappe.', 'Das ist Glas.', 'Das ist Metall.', 'Das ist Holz.', 'Das ist Gartenabfall.'], pyt: 'Macht nichts. Das passiert jedem.', godt: ['Gut!', 'Genau in den Container!', 'So geht das!'],
      slut: n => `${n} von ${ANTAL} richtig`, efter: ['Ein harter Tag am Wertstoffhof. Der mürrische Mann muss sich erst beruhigen.', 'Gut sortiert. Der mürrische Mann brummt nur ein bisschen.', 'Der mürrische Mann findet kaum etwas zum Meckern.'], fotos: n => n === 1 ? 'Ein Bild hat er auf Facebook gestellt.' : `${n} Bilder hat er auf Facebook gestellt.`,
      fakta: 'Glas kann immer wieder zu neuem Glas geschmolzen werden. Darum hat es einen eigenen Container.'
    }
  }, t = T[sprog] || T.da;
  const MELODI = { bpm: 92, mel: 'e4 . g4 e4 a4 . g4 - d4 . f4 d4 g4 . e4 - e4 . g4 e4 c5 . a4 - g4 f4 e4 d4 c4 . . -', bas: 'c3 . g2 . c3 . g2 . d3 . a2 . g2 . h2 . c3 . g2 . f2 . c3 . g2 . h2 . c3 . g2 .' };
  // mål i billederne (billederne er tegnet i Blender; kilden ligger i projektmappen under spilunivers/kilde/losseplads/)
  const BG = { w: 1400, h: 1225, hegn: .357 }, CONT = { w: 300, h: 330, skilt: [59, 5, 241, 93], kant: [150, 172], bund: 319 }, FELT = 140;
  const MAND = { w: 420, h: 300, hals: [210, 70], hoved: 248, nakke: [124, 199] }, TRAILER = { w: 434, h: 231, lad: [173, 412, 86], bund: 191 }, MAALER = { w: 195, h: 450, plade: [56, 58, 139, 313], bund: 420 };
  const SKRIFT = "'Source Sans 3',system-ui,sans-serif", SERIF = "'Source Serif 4',Georgia,serif";

  const S = lav({ start, trin, tegn, maal, forfra, melodi: MELODI }), elPoint = S.$('.spil-point b'), elTid = S.$('.spil-tid b');
  const model = { a: figur('a'), l: figur('l') }; // den forskrækkede udgave i opslaget
  let L = null, koe = [], nr = 0, nu = null, vent = 0, sur = 0, surVist = 0, rigtige = 0, fotos = 0, tid = TID, sidsteTal = 0, scene = null, valgt = -1, over = -1, traek = null, tryk = null, mus = null;
  let hop = [0, 0, 0, 0, 0], ryst = [0, 0, 0, 0, 0], vip = [0, 0, 0, 0, 0], glimt = [], damp = [], brum = 0, nik = 0, tipVent = 0, tipNr = -1, sidsteTip = -9, slutAebler = 0, dampTid = 0, raabNr = 0;
  const spiller = () => S.fig[S.hvem], hjaelper = () => S.fig[S.hvem === 'a' ? 'l' : 'a'];
  const midt = i => { const k = L.cont[i]; return [k.x + CONT.kant[0] / CONT.w * k.w, k.y + CONT.kant[1] / CONT.h * k.h]; };
  const hosSpiller = () => [L.spiller.x + 30 * L.spiller.s, L.spiller.y - 930 * L.spiller.s], hosHjaelper = () => [L.hjaelper.x, L.hjaelper.y - 930 * L.hjaelper.s], hosMand = () => [L.mand.x - 60 * L.mand.s, L.mand.bund - 460 * L.mand.s];

  function forfra() { nu = null; scene = null; sur = surVist = 0; valgt = over = -1; traek = tryk = null; glimt = []; damp = []; slutAebler = 0; hop.fill(0); ryst.fill(0); vip.fill(0); S.fig.a.ben = S.fig.l.ben = false; }
  function start() {
    forfra(); koe = TING.map((_, i) => i); for (let i = koe.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[koe[i], koe[j]] = [koe[j], koe[i]]; }
    nr = 0; rigtige = fotos = 0; tid = TID; sidsteTal = 0; vent = .5; tipVent = 0; sidsteTip = -9; elPoint.textContent = 0; elTid.textContent = TID; elTid.parentNode.classList.remove('knap'); hjaelper().ben = L.hoej;
    S.boble(t.klar, hosSpiller, 3.2);
  }

  // ---------- opstillingen: liggende har fem containere på række, stående har tre bagest og to forrest
  function maal() {
    const W = S.W, H = S.H, hoej = W < 620 && H > W * 1.05; L = { hoej }; let cw, ch;
    if (!hoej) {
      cw = Math.min((W - 20) / 5, 250, H * .38 / 1.1); ch = cw * 1.1; const g = Math.min((W - cw * 5) / 6, cw * .1), x0 = (W - cw * 5 - g * 4) / 2, yb = Math.min(Math.max(H * .5, 70 + ch), Math.max(70 + ch, H - 150));
      L.cont = GRUPPER.map((_, i) => ({ x: x0 + i * (cw + g), y: yb - ch, w: cw, h: ch })); L.bund = yb; L.hegn = yb - ch * .2;
    } else {
      cw = Math.min((W - 8) / 3, 190, (H - 290) / 1.9 / 1.1); ch = cw * 1.1; const x0 = (W - cw * 3) / 2, w2 = cw * 1.08, g = cw * .14, top = 66, ned = clamp(H - top - 300 - w2 * 1.1, ch * .78, ch * 1.04);
      L.cont = [0, 1, 2].map(i => ({ x: x0 + i * cw, y: top, w: cw, h: ch })).concat([0, 1].map(i => ({ x: W / 2 - w2 - g / 2 + i * (w2 + g), y: top + ned, w: w2, h: w2 * 1.1 })));
      L.bund = top + ned + w2 * 1.1; L.hegn = top + ch * .8;
    }
    const zh = H - L.bund, ms = hoej ? Math.min(W * .5 / MAND.w, zh * .62 / 437) : Math.min(H * .3 / MAND.h, zh * .92 / 437, W * .21 / MAND.w);
    L.mand = { x: W - MAND.w * ms * (hoej ? .36 : .58), bund: H + MAND.h * ms * .1, s: ms };
    const tw = hoej ? Math.min(W * .56, 300, zh * .9) : clamp(W * .24, 180, 380), ts = tw / TRAILER.w; L.trailer = { x: hoej ? W * .02 : W * .4 - tw / 2, y: H - 200 * ts, s: ts };
    const ps = Math.min(zh * .55 / 885, tw * .44 / 790); L.spiller = { x: L.trailer.x + 232 * ts, y: L.trailer.y + 104 * ts, s: ps };
    L.is = clamp(tw * .4, 62, 132); L.hjem = [L.trailer.x + 345 * ts, L.trailer.y + 84 * ts - L.is * .3];
    const mh = hoej ? Math.min(zh * .46, 437 * ms * .9) : 437 * ms * 1.1; L.maaler = hoej ? { x: Math.min(W - mh * .16, L.mand.x + MAND.w * ms * .08), bund: H - 437 * ms * .86 + (MAALER.h - MAALER.bund) * mh / MAALER.bund, s: mh / MAALER.bund } : { x: L.mand.x - MAND.w * ms * .66, bund: H + 26 * mh / MAALER.bund, s: mh / MAALER.bund };
    L.hjaelper = hoej ? { x: W * .17, y: L.bund + zh * .2, s: ps * .78 } : { x: clamp(L.trailer.x * .45, 52, 190), y: H - 6, s: ps * .94 };
    if (S.tilstand === 'spil') hjaelper().ben = hoej;
    // skiltenes ord: samme størrelse på alle fem, og kun hvis alle kan være der. Ellers kun tegnene
    const k = S.ler.getContext('2d'), f = L.cont[0].w / CONT.w, bw = (CONT.skilt[2] - CONT.skilt[0]) * f, bh = (CONT.skilt[3] - CONT.skilt[1]) * f; let fs = Math.min(bh * .34, 22); k.font = `600 100px ${SKRIFT}`;
    for (const o of t.skilt) fs = Math.min(fs, (bw - bh * .86 * .8 - bh * .22) / k.measureText(o).width * 100); L.fs = fs >= 11.5 ? fs : 0;
    L.raekke = L.cont.map((_, i) => i).sort((a, b) => L.cont[a].y + L.cont[a].h - L.cont[b].y - L.cont[b].h);
    if (nu && nu.fase !== 'flyv') { nu.x = L.hjem[0]; nu.y = L.hjem[1]; if (nu.fase !== 'ind') nu.fase = 'klar'; traek = null; }
    tegnBag();
  }
  function tegnBag() {
    const c = S.bag, W = S.W, H = S.H; c.width = W * S.dpr; c.height = H * S.dpr; const k = c.getContext('2d'); k.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    const s = Math.max(W / BG.w, (H - L.hegn) / (BG.h * (1 - BG.hegn))), oy = L.hegn - BG.hegn * BG.h * s; k.fillStyle = '#2f7fd6'; k.fillRect(0, 0, W, H); k.imageSmoothingQuality = 'high'; k.drawImage(B.bg, (W - BG.w * s) / 2, oy, BG.w * s, BG.h * s);
    L.bg = { s, x: (W - BG.w * s) / 2, y: oy };
    const skygge = (x, y, rx, ry, a) => { const g = k.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(60,48,30,${a})`); g.addColorStop(.6, `rgba(60,48,30,${a * .7})`); g.addColorStop(1, 'rgba(60,48,30,0)'); k.save(); k.translate(x, y); k.scale(rx, ry); k.fillStyle = g; k.beginPath(); k.arc(0, 0, 1, 0, 7); k.fill(); k.restore(); };
    for (const q of L.cont) skygge(q.x + q.w * .52, q.y + q.h * .955, q.w * .56, q.h * .075, .5);
    const tr = L.trailer; skygge(tr.x + 300 * tr.s, tr.y + 196 * tr.s, 190 * tr.s, 20 * tr.s, .45); const m = L.maaler; skygge(m.x, m.bund - (MAALER.h - MAALER.bund) * m.s - 4 * m.s, 70 * m.s, 14 * m.s, .45);
  }

  // ---------- spillets gang
  function nyTing() { if (nr >= ANTAL) return faerdig(); const id = koe[nr]; nu = { id, g: Math.floor(id / 4), x: L.hjem[0], y: L.hjem[1], fase: 'ind', t: 0, foerste: true, rot: r(-.12, .12), st: 1 }; }
  function kast(i) {
    if (!nu || scene || (nu.fase !== 'klar' && nu.fase !== 'traek')) return; traek = null; over = -1; nu.fase = 'flyv'; nu.t = 0; nu.fra = [nu.x, nu.y]; nu.maal = i; spiller().kast = 1; S.lyd('kast');
  }
  function land() {
    const i = nu.maal;
    if (i === nu.g) {
      if (nu.foerste) { rigtige++; elPoint.textContent = rigtige; const p = elPoint.parentNode; p.classList.remove('plus'); void p.offsetWidth; p.classList.add('plus'); }
      sur = Math.max(0, sur - .1); hop[i] = 1; nik = .5; S.lyd('find'); const [x, y] = midt(i); for (let n = 0; n < (rolig ? 0 : 7); n++) glimt.push({ x: x + r(-.3, .3) * L.cont[i].w, y, vx: r(-70, 70), vy: r(-190, -90), t: 0, l: r(.5, .9), s: r(5, 10) });
      spiller().jubel(false, .5); if (nu.foerste && rigtige % 5 === 0 && !S.taler()) S.boble(valg(t.godt), hosSpiller, 1.5); else if (sur < .2 && Math.random() < .18 && !S.taler()) S.boble(valg(t.naa), hosMand, 1.3);
      nr++; nu = null; vent = .22;
    } else {
      nu.foerste = false; sur = Math.min(1, sur + .34); ryst[i] = 1; vip[nu.g] = 1; brum = .7; S.lyd('bump'); nu.fase = 'retur'; nu.t = 0; nu.fra = midt(i); nu.straf = true;
      if (sur < 1) { S.boble(valg(t.brum), hosMand, 1.3); if (S.ur - sidsteTip > 8) { tipVent = 1.5; tipNr = nu.g; } }
    }
  }
  function startScene() { scene = { t: 0, ting: nu ? nu.id : 0, cont: nu ? nu.maal : 0, blitz: 0, tal: Math.round(r(4, 38)), raabt: false }; traek = null; over = valgt = -1; tipVent = 0; }
  function sceneTrin(dt) {
    const q = scene, foer = q.t; q.t += dt; q.blitz = Math.max(0, q.blitz - dt / .55);
    if (!q.raabt) { q.raabt = true; S.boble(t.raab[raabNr++ % t.raab.length], hosMand, 2.1); S.lyd('boss'); }
    if (foer < 2.2 && q.t >= 2.2) { q.blitz = 1; fotos++; S.lyd('stor'); spiller().oer = 1.5; S.boble(null); }
    if (q.t >= 6) { scene = null; sur = 0; if (S.ur - sidsteTip > 8) { S.boble(t.pyt, hosHjaelper, 2.2); sidsteTip = S.ur; hjaelper().vink = 1.2; } }
  }
  function faerdig() {
    const a = rigtige >= GRAENSER[1] ? 3 : rigtige >= GRAENSER[0] ? 2 : 1; slutAebler = a; nu = null; traek = null; scene = null; over = valgt = -1; elTid.parentNode.classList.remove('knap');
    S.slut(t.slut(rigtige), t.efter[a - 1] + (fotos ? ' ' + t.fotos(fotos) : ''), t.fakta, { aebler: a, kilde: KILDE }); spiller().jubel(a === 3, 1.2); hjaelper().vink = 2; S.lyd('slut');
  }
  function trin(dt) {
    for (let i = 0; i < 5; i++) { hop[i] = Math.max(0, hop[i] - dt / .45); ryst[i] = Math.max(0, ryst[i] - dt / .5); vip[i] = Math.max(0, vip[i] - dt / 1.6); }
    brum = Math.max(0, brum - dt); nik = Math.max(0, nik - dt); surVist = lerp(surVist, sur, Math.min(1, dt * 5));
    glimt = glimt.filter(q => (q.t += dt) < q.l); for (const q of glimt) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 420 * dt; }
    damp = damp.filter(q => (q.t += dt) < 1); for (const q of damp) { q.x += q.vx * dt; q.y -= 46 * L.mand.s * dt * 2.4; }
    if (!rolig && S.tilstand === 'spil' && (surVist > .6 || (scene && scene.t < 2)) && (dampTid -= dt) < 0) { dampTid = .16; const m = L.mand, side = Math.random() < .5 ? -1 : 1; damp.push({ x: m.x + side * 92 * m.s, y: m.bund - 372 * m.s, vx: side * r(8, 26), t: 0, s: r(9, 15) * m.s * 1.6 }); }
    if (S.tilstand !== 'spil') return;
    const p = spiller(), h = hjaelper();
    if (nu) { p.kig = [clamp((nu.x - L.spiller.x) / 160, -1, 1), clamp((nu.y - (L.spiller.y - 500 * L.spiller.s)) / 160, -1, 1)]; h.kig = [clamp((nu.x - L.hjaelper.x) / 300, -1, 1), clamp((nu.y - L.hjaelper.y) / 300, -1, 0)]; }
    if (scene) return sceneTrin(dt);
    tid -= dt; const s = Math.max(0, Math.ceil(tid)); if (s !== sidsteTal) { elTid.textContent = s; elTid.parentNode.classList.toggle('knap', s <= 10 && s > 0); if (s <= 5 && s > 0) S.lyd('tik'); sidsteTal = s; }
    if (tid <= 0) return faerdig();
    if (tipVent > 0 && (tipVent -= dt) <= 0 && nu && !S.taler()) { S.boble(t.tip[tipNr], hosHjaelper, 2); sidsteTip = S.ur; }
    if (!nu) { if ((vent -= dt) <= 0) nyTing(); return; }
    const q = nu;
    if (q.fase === 'ind') { q.t += dt / .28; q.st = q.t >= 1 ? 1 : 1 + Math.sin(q.t * Math.PI) * .18 - (1 - q.t) * .9; if (q.t >= 1) q.fase = 'klar'; }
    else if (q.fase === 'traek') { const k = Math.min(1, dt * 26); q.x = lerp(q.x, traek.x, k); q.y = lerp(q.y, traek.y, k); q.st = lerp(q.st, 1.14, Math.min(1, dt * 12)); over = contVed(q.x, q.y); }
    else if (q.fase === 'flyv') {
      q.t += dt / .4; const k = glid(Math.min(1, q.t)), [mx, my] = midt(q.maal); q.x = lerp(q.fra[0], mx, k); q.y = lerp(q.fra[1], my, k) - Math.sin(k * Math.PI) * Math.max(40, Math.abs(my - q.fra[1]) * .25); q.st = lerp(1.1, .62, k); q.rot += dt * 5;
      if (q.t >= 1) land();
    } else if (q.fase === 'retur') {
      q.t += dt / (q.straf ? .55 : .25); const k = glid(Math.min(1, q.t)); q.x = lerp(q.fra[0], L.hjem[0], k); q.y = lerp(q.fra[1], L.hjem[1], k) - (q.straf ? Math.sin(k * Math.PI) * 70 : 0); q.st = lerp(q.straf ? .62 : q.st, 1, k); if (q.straf) q.rot -= dt * 6;
      if (q.t >= 1) { q.fase = 'klar'; q.rot = r(-.12, .12); q.straf = false; if (sur >= 1) startScene(); }
    } else q.st = lerp(q.st, 1, Math.min(1, dt * 12));
  }
  function contVed(x, y) { for (let n = 4; n >= 0; n--) { const i = L.raekke[n], k = L.cont[i]; if (x > k.x - 4 && x < k.x + k.w + 4 && y > k.y - 4 && y < k.y + k.h + 10) return i; } return -1; }

  // ---------- tegningen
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
  function tegnCont(c, i) {
    const k = L.cont[i], lys = i === over || i === valgt, a = rolig ? 0 : 1, hp = Math.sin((1 - hop[i]) * Math.PI) * (hop[i] > 0 ? 1 : 0), dx = Math.sin(ryst[i] * 28) * ryst[i] * 5 * a, vp = vip[i] > 0 ? Math.abs(Math.sin(vip[i] * 9.4)) * vip[i] : 0;
    const sk = 1 + (lys ? .045 : 0) + vp * .05 * a; c.save(); c.translate(k.x + k.w / 2 + dx, k.y + k.h * .96); c.scale(sk * (1 + hp * .03 * a), sk * (1 - hp * .05 * a)); c.translate(-k.w / 2, -k.h * .96 - vp * 5 * a);
    if (lys || vp > .05) { c.shadowColor = `rgba(255,250,225,${lys ? .95 : Math.min(1, vp * 1.4)})`; c.shadowBlur = 20; }
    c.drawImage(B.containere, i * CONT.w, 0, CONT.w, CONT.h, 0, 0, k.w, k.h); c.shadowBlur = 0; c.shadowColor = 'transparent';
    const f = k.w / CONT.w, [x0, y0, x1, y1] = CONT.skilt.map(v => v * f), bw = x1 - x0, bh = y1 - y0, ps = bh * .86, fs = L.fs * k.w / L.cont[0].w;
    if (fs) { c.font = `600 ${fs}px ${SKRIFT}`; const tw = c.measureText(t.skilt[i]).width, alt = ps * .8 + bh * .08 + tw, sx = x0 + (bw - alt) / 2; pikto(c, i, sx + ps * .4, y0 + bh / 2, ps); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(t.skilt[i], sx + ps * .8 + bh * .08, y0 + bh / 2 + fs * .04); }
    else pikto(c, i, x0 + bw / 2, y0 + bh / 2, ps * 1.05);
    c.restore();
  }
  function tegnTing(c, id, x, y, st, rot, skygge) {
    const s = L.is * st;
    if (skygge) { c.fillStyle = 'rgba(40,34,24,.22)'; c.beginPath(); c.ellipse(x, y + s * .36, s * .34, s * .08, 0, 0, 7); c.fill(); }
    c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(B.ting, (id % 5) * FELT, Math.floor(id / 5) * FELT, FELT, FELT, -s / 2, -s / 2, s, s); c.restore();
  }
  function citron(c, x, y, rr, k) { // sur citron øverst på måleren. k er surheden fra 0 til 1
    c.save(); c.translate(x, y); c.rotate(-.18); c.fillStyle = '#f3d02f'; c.strokeStyle = '#a9821a'; c.lineWidth = rr * .09; c.lineJoin = 'round'; c.beginPath();
    c.moveTo(-rr * 1.22, 0); c.quadraticCurveTo(-rr * 1.02, -rr * .86, 0, -rr * .86); c.quadraticCurveTo(rr * 1.02, -rr * .86, rr * 1.22, 0); c.quadraticCurveTo(rr * 1.02, rr * .86, 0, rr * .86); c.quadraticCurveTo(-rr * 1.02, rr * .86, -rr * 1.22, 0); c.closePath(); c.fill(); c.stroke();
    c.rotate(.18); c.strokeStyle = c.fillStyle = '#3a2a0c'; c.lineCap = 'round'; c.lineWidth = rr * .11;
    for (const q of [-1, 1]) { c.beginPath(); c.arc(q * rr * .36, -rr * .08, rr * .09, 0, 7); c.fill(); c.beginPath(); c.moveTo(q * rr * .58, -rr * (.42 + k * .12)); c.lineTo(q * rr * .16, -rr * (.42 - k * .22)); c.stroke(); }
    c.beginPath(); c.moveTo(-rr * .34, rr * .38); c.quadraticCurveTo(0, rr * (.38 + .2 - k * .52), rr * .34, rr * .38); c.stroke(); c.restore();
  }
  function tegnMaaler(c) {
    const m = L.maaler, s = m.s, x0 = m.x - MAALER.w * s / 2, y0 = m.bund - MAALER.h * s; c.drawImage(B.maaler, x0, y0, MAALER.w * s, MAALER.h * s);
    const [a, b, d, e] = MAALER.plade, px = x0 + a * s, py = y0 + b * s, pw = (d - a) * s, ph = (e - b) * s, k = clamp(surVist, 0, 1), top = scene && scene.t < 2.2;
    const rr = pw * .27, ry = !rolig && (k > .72 || top) ? Math.sin(S.ur * 42) * pw * .025 : 0; citron(c, px + pw / 2 + ry, py + pw * .36, rr, top ? 1 : k);
    const rx = px + pw * .5, rt = py + pw * .82, rb = py + ph - pw * .2, rw = pw * .3, hh = rb - rt; c.lineCap = 'round';
    c.strokeStyle = '#21352B'; c.lineWidth = rw; c.beginPath(); c.moveTo(rx, rt); c.lineTo(rx, rb); c.stroke(); c.strokeStyle = '#EFE6D3'; c.lineWidth = rw * .74; c.beginPath(); c.moveTo(rx, rt); c.lineTo(rx, rb); c.stroke();
    const g = c.createLinearGradient(0, rb, 0, rt); g.addColorStop(0, '#5c9a42'); g.addColorStop(.5, '#e9c22c'); g.addColorStop(1, '#B23425'); c.strokeStyle = g; c.beginPath(); c.moveTo(rx, rb); c.lineTo(rx, rb - Math.max(.001, (top ? 1 : k) * hh)); c.stroke();
    c.strokeStyle = '#21352B'; c.lineWidth = Math.max(1, pw * .03); c.lineCap = 'butt'; for (const q of [1 / 3, 2 / 3]) { c.beginPath(); c.moveTo(rx - rw * .5, rb - hh * q); c.lineTo(rx - rw * .18, rb - hh * q); c.stroke(); }
  }
  function tegnMand(c) {
    const m = L.mand, s = m.s, foto = scene && scene.t > 1.5 && scene.t < 5.7, raab = scene && scene.t < 2.2, glad = S.tilstand === 'slut' && slutAebler >= 2;
    const aand = 1 + Math.sin(S.ur * 1.7) * .008, rst = !rolig && (raab || brum > 0) ? Math.sin(S.ur * 46) * (raab ? 3 : 2.2 * brum) * s : 0, x = m.x + rst, top = m.bund - MAND.h * s;
    c.save(); c.translate(x, m.bund); c.scale(1, aand); c.drawImage(B.mand, foto ? MAND.w : 0, 0, MAND.w, MAND.h, -MAND.w * s / 2, -MAND.h * s, MAND.w * s, MAND.h * s); c.restore();
    const v = glad ? 3 : raab ? 2 : scene ? 1 : surVist > .55 ? 1 : 0, maalX = nu ? clamp((nu.x - m.x) / S.W, -.5, .2) : -.12;
    const vinkel = (brum > 0 && !rolig ? Math.sin(brum * 24) * .09 * Math.min(1, brum * 3) : 0) + maalX * .22 + Math.sin(S.ur * .9) * .012 - (nik > 0 ? Math.sin(nik * 2 * Math.PI) * .05 : 0);
    c.save(); c.translate(x, top + MAND.hals[1] * s * aand + 14 * s); c.rotate(vinkel); c.drawImage(B.mand, v * MAND.hoved, MAND.h, MAND.hoved, MAND.hoved, -MAND.nakke[0] * s, -MAND.nakke[1] * s, MAND.hoved * s, MAND.hoved * s); c.restore();
    if (foto) { const k = glid(clamp((scene.t - 1.5) / .35, 0, 1)) * (1 - glid(clamp((scene.t - 5.4) / .3, 0, 1))); c.drawImage(B.mand, MAND.w * 2, 0, MAND.w, MAND.h, x - MAND.w * s / 2, top + (1 - k) * 110 * s, MAND.w * s, MAND.h * s); }
    for (const q of damp) { c.fillStyle = `rgba(255,255,255,${(1 - q.t) * .75})`; c.beginPath(); c.arc(q.x, q.y, q.s * (.5 + q.t * .8), 0, 7); c.fill(); }
  }
  function ombryd(c, tekst, bred) { const ud = []; let l = ''; for (const o of tekst.split(' ')) { const n = l ? l + ' ' + o : o; if (l && c.measureText(n).width > bred) { ud.push(l); l = o; } else l = n; } ud.push(l); return ud; }
  function rund(c, x, y, w, h, rr) { c.beginPath(); c.moveTo(x + rr, y); c.arcTo(x + w, y, x + w, y + h, rr); c.arcTo(x + w, y + h, x, y + h, rr); c.arcTo(x, y + h, x, y, rr); c.arcTo(x, y, x + w, y, rr); c.closePath(); }
  function tegnOpslag(c) { // mandens telefon med opslaget. Tegnet, uden logoer
    const q = scene, ind = glid(clamp((q.t - 2.45) / .35, 0, 1)), ud = glid(clamp((q.t - 5.55) / .35, 0, 1)); if (ind <= 0 || ud >= 1) return;
    const W = S.W, H = S.H, w = Math.min(W * .8, 340, (H - 40) / 1.5), u = w / 300, m = 11 * u, sw = w - 2 * m; c.font = `400 ${15.5 * u}px ${SKRIFT}`; const linjer = ombryd(c, t.opslag(t.ting[q.ting], t.skilt[q.cont]), sw - 30 * u).slice(0, 3), bh = sw * .8, h = m + (98 + linjer.length * 20 - 6) * u + bh + 46 * u + m, cx = W / 2, cy = H / 2 + (1 - ind) * H * .9 + ud * H * .9;
    c.save(); c.fillStyle = `rgba(22,48,61,${.5 * ind * (1 - ud)})`; c.fillRect(0, 0, W, H); c.translate(cx, cy); c.rotate(rolig ? 0 : -.035 + (1 - ind) * .2); c.translate(-w / 2, -h / 2);
    c.shadowColor = 'rgba(10,20,26,.45)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.fillStyle = '#1d2226'; rund(c, 0, 0, w, h, 30 * u); c.fill(); c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    const sh = h - 2 * m; c.save(); rund(c, m, m, sw, sh, 21 * u); c.clip(); c.fillStyle = '#FBF8F1'; c.fillRect(m, m, sw, sh);
    c.fillStyle = '#1d2226'; rund(c, w / 2 - 26 * u, m + 7 * u, 52 * u, 12 * u, 6 * u); c.fill();
    // hvem der har lagt det op
    const ax = m + 34 * u, ay = m + 54 * u, ar = 19 * u; c.save(); c.beginPath(); c.arc(ax, ay, ar, 0, 7); c.fillStyle = '#e0ab1c'; c.fill(); c.clip(); c.drawImage(B.mand, 2 * MAND.hoved, MAND.h, MAND.hoved, MAND.hoved, ax - ar * 1.25, ay - ar * 1.32, ar * 2.5, ar * 2.5); c.restore();
    c.fillStyle = '#21352B'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = `700 ${16 * u}px ${SKRIFT}`; c.fillText(t.navn, ax + ar + 9 * u, ay - 2 * u); c.fillStyle = '#4A5A5E'; c.font = `400 ${12.5 * u}px ${SKRIFT}`; c.fillText(t.sted, ax + ar + 9 * u, ay + 14 * u);
    // teksten
    c.fillStyle = '#1B2A2E'; c.font = `400 ${15.5 * u}px ${SKRIFT}`; let y = m + 98 * u; for (const l of linjer) { c.fillText(l, m + 15 * u, y); y += 20 * u; }
    // billedet: figuren i blitzlyset foran containerne
    const bx = m, by = y - 6 * u, bw = sw; c.save(); c.beginPath(); c.rect(bx, by, bw, bh); c.clip();
    c.drawImage(B.bg, BG.w * .32, BG.h * .16, BG.w * .36, BG.w * .36 * bh / bw, bx, by, bw, bh);
    const cs = bw * .62 / CONT.w; c.drawImage(B.containere, q.cont * CONT.w, 0, CONT.w, CONT.h, bx + bw * .5, by + bh * .12, CONT.w * cs, CONT.h * cs);
    const f = model[S.hvem]; f.mund = .7; f.oer = 1; f.glad = .5; f.stor = true; f.tid = 2.2; f.hoved = -.08; const fs = bh * .82 / 885; f.tegn(c, bx + bw * .36, by + bh * 1.02, fs);
    const s2 = bw * .2; c.save(); c.translate(bx + bw * .66, by + bh * .8); c.rotate(-.5); c.drawImage(B.ting, (q.ting % 5) * FELT, Math.floor(q.ting / 5) * FELT, FELT, FELT, -s2 / 2, -s2 / 2, s2, s2); c.restore();
    const bl = c.createRadialGradient(bx + bw * .4, by + bh * .45, 0, bx + bw * .4, by + bh * .45, bw * .8); bl.addColorStop(0, 'rgba(255,255,255,.34)'); bl.addColorStop(.5, 'rgba(255,255,255,.06)'); bl.addColorStop(1, 'rgba(20,30,40,.3)'); c.fillStyle = bl; c.fillRect(bx, by, bw, bh); c.restore();
    // hvor mange der synes, det er surt
    const ry = by + bh + 24 * u; citron(c, m + 26 * u, ry - 1 * u, 9 * u, 1); c.fillStyle = '#4A5A5E'; c.font = `600 ${14 * u}px ${SKRIFT}`; c.fillText(t.surt(q.tal), m + 43 * u, ry + 4 * u);
    c.restore(); c.restore();
  }
  function tegn(c) {
    if (!L) return; const spil = S.tilstand === 'spil', p = L.spiller, h = L.hjaelper, tr = L.trailer;
    for (const i of L.raekke) tegnCont(c, i);
    const a = spiller(), b = hjaelper(); b.tegn(c, h.x, h.y, h.s); tegnMaaler(c);
    a.tegn(c, p.x, p.y, p.s); c.drawImage(B.trailer, tr.x, tr.y, TRAILER.w * tr.s, TRAILER.h * tr.s);
    const bagved = nu && (nu.fase === 'klar' || nu.fase === 'ind' || (nu.fase === 'retur' && !nu.straf)); if (nu && bagved) tegnTing(c, nu.id, nu.x, nu.y, Math.max(.01, nu.st), nu.rot, false);
    tegnMand(c);
    if (nu && !bagved) tegnTing(c, nu.id, nu.x, nu.y, nu.st, nu.rot, nu.fase === 'traek');
    for (const q of glimt) { const k = 1 - q.t / q.l; c.fillStyle = `rgba(255,236,150,${k})`; c.save(); c.translate(q.x, q.y); c.rotate(q.t * 6); c.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? q.s * .4 : q.s; c.lineTo(Math.cos(i * Math.PI / 4) * rr, Math.sin(i * Math.PI / 4) * rr); } c.fill(); c.restore(); }
    if (spil && scene) { tegnOpslag(c); if (scene.blitz > 0) { c.fillStyle = `rgba(255,255,255,${scene.blitz * (rolig ? .45 : .95)})`; c.fillRect(0, 0, S.W, S.H); } }
  }

  // ---------- styring: træk tingen, tryk på en container, eller brug tasterne
  const ler = S.ler;
  ler.addEventListener('pointerdown', e => {
    if (S.pause || S.tilstand !== 'spil') return; const [x, y] = mus = S.punkt(e); if (e.pointerType !== 'mouse') e.preventDefault();
    if (scene) { if (scene.t > 3.4 && scene.t < 5.55) scene.t = 5.55; return; }
    if (nu && (nu.fase === 'klar' || nu.fase === 'ind') && Math.hypot(x - nu.x, y - nu.y) < L.is * .8) { const loeft = e.pointerType === 'mouse' ? 0 : L.is * .5; traek = { id: e.pointerId, dx: nu.x - x, dy: nu.y - y, loeft, x: nu.x, y: nu.y - loeft * .4, x0: x, y0: y }; nu.fase = 'traek'; valgt = -1; try { ler.setPointerCapture(e.pointerId); } catch (f) { } }
    else { const i = contVed(x, y); if (i >= 0) tryk = { i, id: e.pointerId }; }
  });
  ler.addEventListener('pointermove', e => {
    const [x, y] = mus = S.punkt(e);
    if (traek && e.pointerId === traek.id) { const k = clamp(Math.hypot(x - traek.x0, y - traek.y0) / 40, .4, 1); traek.x = x + traek.dx * (1 - k); traek.y = y + traek.dy * (1 - k) - traek.loeft * k; }
    ler.style.cursor = S.tilstand !== 'spil' || scene ? '' : traek ? 'grabbing' : nu && nu.fase === 'klar' && Math.hypot(x - nu.x, y - nu.y) < L.is * .8 ? 'grab' : contVed(x, y) >= 0 ? 'pointer' : '';
  });
  const slip = (e, afbrudt) => {
    if (traek && e.pointerId === traek.id) { const i = afbrudt || !nu ? -1 : contVed(nu.x, nu.y); if (nu && nu.fase === 'traek') { nu.fase = 'klar'; if (i >= 0) kast(i); else { nu.fase = 'retur'; nu.t = 0; nu.fra = [nu.x, nu.y]; nu.straf = false; } } traek = null; over = -1; }
    else if (tryk && e.pointerId === tryk.id && !afbrudt) { const [x, y] = S.punkt(e); if (contVed(x, y) === tryk.i) kast(tryk.i); }
    tryk = null;
  };
  ler.addEventListener('pointerup', e => slip(e, false)); ler.addEventListener('pointercancel', e => slip(e, true));
  addEventListener('keydown', e => {
    if (S.tilstand !== 'spil' || S.pause || e.metaKey || e.ctrlKey || e.altKey) return;
    if (scene) { if ((e.key === ' ' || e.key === 'Enter') && scene.t > 3.4 && scene.t < 5.55) { scene.t = 5.55; e.preventDefault(); } return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { valgt = valgt < 0 ? 2 : (valgt + (e.key === 'ArrowLeft' ? 4 : 1)) % 5; e.preventDefault(); }
    else if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') && e.target === ler) { if (valgt >= 0) kast(valgt); e.preventDefault(); }
    else if (e.key >= '1' && e.key <= '5') { valgt = +e.key - 1; kast(valgt); }
  });

  if (new URLSearchParams(location.search).has('proeve')) window.__losseplads = { S, get L() { return L; }, get nu() { return nu; }, get scene() { return scene; }, saet: o => { if ('sur' in o) sur = o.sur; if ('tid' in o) tid = o.tid; if ('nr' in o) nr = o.nr; if ('rigtige' in o) rigtige = o.rigtige; }, kast, startScene, midt };
  S.koer(['losseplads/bg', 'losseplads/containere', 'losseplads/ting', 'losseplads/mand', 'losseplads/trailer', 'losseplads/maaler']);
})();
