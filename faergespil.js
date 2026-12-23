// "Sejl til Bandholm" på faergespil.html (da/en/de). Beskrivelse i HANDOVER.md.
// Man styrer færgen op og ned, samler æblekasser, holder sig fra omkørslen til Kragenæs og møder Lolland Kommune til sidst.
// Havet tegnes af grafikkortet (WebGL) på det bageste lærred, resten på det forreste.
(() => {
  const { lav, B, clamp, lerp, glid, r, valg, rolig, sprog } = SpilFaelles;
  const T = {
    da: {
      min: 'min.', slut: n => `${n} minutter`, godt: 'Så hurtigt kom I til Bandholm. Turen til Kragenæs tager 45.', tab: 'Åh nej, vi ender i Kragenæs!', tabt: 'Du tabte', tabtTekst: 'Der gik 45 minutter. Så kunne I lige så godt have sejlet til Kragenæs. Prøv igen!', marsvin: 'Se, marsvin!', rekord: 'Det er din hurtigste tur indtil nu.', bedst: n => `Din hurtigste tur er ${n} minutter.`,
      klar: 'Så sejler vi til Bandholm!', kasse: 'Æbler! Dem får vi brug for.', av: ['Av!', 'Hov, undskyld!', 'Den så jeg ikke.'], oer: ['Uhh, jeg bliver helt ør!', 'Nej, vi skulle jo til Bandholm!', 'Nu er vi begge to helt øre.'], forbi: ['Kragenæs? Nej tak.', 'Den vej tager 45 minutter.', 'Kragenæs må vente.', 'Vi kører ikke den omvej.'],
      bossInd: 'Stop! Har I søgt om lov?', kast: ['Sagen skal i udvalg!', 'Vi sender den i høring!', 'Udfyld blanket 7B!', 'Der er 12 ugers svartid!', 'Sejl til Kragenæs!', 'Vi skal lige spare lidt.'], ramt: ['Av, mit bilag!', 'Ikke i arkivet!', 'Det skal jeg have på skrift!'], tom: 'Saml flere æbler!', kastnu: 'Kast æbler på den!', bossDoed: 'Okay, okay! Godkendt!', hjem: 'Der er Bandholm!', ankommet: 'Hej Bandholm!', stempel: 'GODKENDT'
    },
    en: {
      min: 'min', slut: n => `${n} minutes`, godt: 'That is how fast you got to Bandholm. The trip to Kragenæs takes 45.', tab: 'Oh no, we are ending up in Kragenæs!', tabt: 'You lost', tabtTekst: 'It took 45 minutes. You might as well have sailed to Kragenæs. Try again!', marsvin: 'Look, porpoises!', rekord: 'That is your fastest trip so far.', bedst: n => `Your fastest trip is ${n} minutes.`,
      klar: 'Off to Bandholm!', kasse: 'Apples! We will need those.', av: ['Ouch!', 'Oops, sorry!', 'I did not see that one.'], oer: ['Ooh, my head is spinning!', 'No, we were going to Bandholm!', 'Now we are both dizzy.'], forbi: ['Kragenæs? No thanks.', 'That way takes 45 minutes.', 'Kragenæs can wait.', 'We are not taking that detour.'],
      bossInd: 'Stop! Do you have a permit?', kast: ['This needs a committee!', 'We need a public hearing!', 'Fill in form 7B!', 'Allow 12 weeks for a reply!', 'Sail to Kragenæs!', 'We have to save a little.'], ramt: ['Ow, my appendix!', 'Not the archive!', 'I want that in writing!'], tom: 'Collect more apples!', kastnu: 'Throw apples at it!', bossDoed: 'Okay, okay! Approved!', hjem: 'There is Bandholm!', ankommet: 'Hello Bandholm!', stempel: 'APPROVED'
    },
    de: {
      min: 'Min.', slut: n => `${n} Minuten`, godt: 'So schnell wart ihr in Bandholm. Die Fahrt nach Kragenæs dauert 45.', tab: 'Oh nein, wir landen in Kragenæs!', tabt: 'Verloren', tabtTekst: 'Es sind 45 Minuten vergangen. Da hättet ihr auch nach Kragenæs fahren können. Versuch es noch einmal!', marsvin: 'Guck mal, Schweinswale!', rekord: 'Das ist deine schnellste Fahrt bisher.', bedst: n => `Deine schnellste Fahrt: ${n} Minuten.`,
      klar: 'Auf nach Bandholm!', kasse: 'Äpfel! Die brauchen wir.', av: ['Aua!', 'Huch, Entschuldigung!', 'Den habe ich nicht gesehen.'], oer: ['Uii, mir ist ganz schwindelig!', 'Nein, wir wollten doch nach Bandholm!', 'Jetzt ist uns beiden schwindelig.'], forbi: ['Kragenæs? Nein danke.', 'Da entlang dauert es 45 Minuten.', 'Kragenæs kann warten.', 'Den Umweg fahren wir nicht.'],
      bossInd: 'Halt! Habt ihr das beantragt?', kast: ['Das muss in den Ausschuss!', 'Erst die Anhörung!', 'Formular 7B ausfüllen!', '12 Wochen Bearbeitungszeit!', 'Fahrt nach Kragenæs!', 'Wir müssen etwas sparen.'], ramt: ['Aua, meine Anlage!', 'Nicht ins Archiv!', 'Das will ich schriftlich!'], tom: 'Sammelt mehr Äpfel!', kastnu: 'Bewerft sie mit Äpfeln!', bossDoed: 'Schon gut! Genehmigt!', hjem: 'Da ist Bandholm!', ankommet: 'Hallo Bandholm!', stempel: 'GENEHMIGT'
    }
  }, t = T[sprog] || T.da;

  // Spillets minutter pr. sekund (langsommere hos kommunen), minutter for hvert sammenstød, grænsen, sekunder til kommunen og dens liv.
  // En ren tur tager cirka 24 minutter, så man kan nå det med tre sammenstød. Fire giver over 45, og så har man tabt.
  const MIN = .44, MIN_BOSS = .15, STRAF = 6, MAKS = 45, VEJ = 46, HP = 10;
  let W, H, HY, yMin, yMax, FW, fx, V, off = 0;
  const sk = y => .12 + .98 * Math.pow(clamp((y - HY) / (H - HY), 0, 1.2), .55);
  const f = { y: 0, til: 0, v: 0, vip: 0, ryst: 0, saar: 0, drej: 0, frem: 0, vaek: 0 };
  let ting = [], aebler = [], papir = [], skum = [], tekst = [], boss = null, fase = 'sejl', faseT = 0, minutter = 0, kasser = 0, naeste = 0, omveje = 0, forbiNr = 0, fart = 1, havn = 0, bedst = 0, taster = new Set(), sidsteY = 0, kasseVent = 0, sagtKasse = false, dyster = 0;

  // I universet (åbnet fra kortet, se mission.js) kan man ikke tabe: Kragenæs giver 1 æble, Bandholm 2, og Bandholm på højst 30 minutter 3.
  const UNI = Mission.til && {
    da: { ind: 'Sejl fra Askø til Bandholm på under 45 minutter, ellers ender I i Kragenæs. Lige før havnen venter Lolland Kommune.', kragenaes: 'Kragenæs', tekst: 'Der gik 45 minutter, og I endte i Kragenæs. Du får et æble for turen.', fakta: 'Askø fik sin første helt egen færge i 1963. Den var købt brugt i Norge og havde plads til 10 biler.', kilde: 'Askø Nyt, juni 2013' },
    en: { ind: 'Sail from Askø to Bandholm in under 45 minutes, or you end up in Kragenæs. Lolland Municipality is waiting just before the harbour.', kragenaes: 'Kragenæs', tekst: 'It took 45 minutes, and you ended up in Kragenæs. You get an apple for the trip.', fakta: 'Askø got its very own ferry for the first time in 1963. It was bought second-hand in Norway and had room for 10 cars.', kilde: 'Askø Nyt, June 2013' },
    de: { ind: 'Fahr in unter 45 Minuten von Askø nach Bandholm, sonst landet ihr in Kragenæs. Kurz vor dem Hafen wartet die Kommune Lolland.', kragenaes: 'Kragenæs', tekst: 'Es sind 45 Minuten vergangen, und ihr seid in Kragenæs gelandet. Für die Fahrt bekommst du einen Apfel.', fakta: '1963 bekam Askø seine erste eigene Fähre. Sie war gebraucht in Norwegen gekauft und hatte Platz für 10 Autos.', kilde: 'Askø Nyt, Juni 2013' }
  }[sprog];
  const uni = n => UNI && { aebler: n, kilde: [UNI.kilde, 'https://web-side.dk/Website/Websites/www.askoe-nyt.dk/file/Ask%C3%B8Nyt/Ask%C3%B8Nyt%20juni%202013.pdf#page=6'] };
  const MELODI = { bpm: 104, mel: 'd5 . f5 a5 . g5 f5 . e5 d5 . . a4 . d5 f5 . e5 d5 . c5 d5 . . f5 . a5 c6 . a5 g5 . f5 e5 . . d5 . f5 e5 . d5 c5 . e5 d5 . .', bas: 'd3 . . a3 . . d3 . . a3 . . d3 . . a3 . . c3 . . g3 . . f3 . . c3 . . c3 . . g3 . . d3 . . a3 . . a2 . . d3 . .' };
  const S = lav({ start, trin, tegn, maal, forfra, melodi: UNI && MELODI });
  if (UNI) S.$('.spil-start p').textContent = UNI.ind;
  const elMin = S.$('.hav-min b'), elAeb = S.$('.spil-point b'), elVej = S.$('.hav-vej i'), elVejB = S.$('.hav-vej'), elBoss = S.$('.hav-boss'), elLiv = S.$('.hav-boss i');
  const hos = n => () => { const g = plads(n); return [g[0], g[1] - 640 * g[2]]; };
  const kapt = () => S.hvem, makker = () => S.hvem === 'a' ? 'l' : 'a';

  function maal(gW, gH) {
    W = S.W; H = S.H; HY = Math.round(H * (W < 700 ? .23 : .27)); yMin = lerp(HY, H, .30); yMax = lerp(HY, H, .93);
    FW = clamp(W * .25, 158, 400) * Math.min(1, H / 620); fx = W < 700 ? W * .27 : W * .20; V = 95 + W * .25;
    if (gW) { const k = q => lerp(yMin, yMax, clamp((q - lerp(gY0, gH, .30)) / (lerp(gY0, gH, .93) - lerp(gY0, gH, .30)), 0, 1)); f.y = k(f.y); f.til = k(f.til); for (const q of ting) { q.y = k(q.y); q.x *= W / gW; } if (boss) boss.y = k(boss.y); }
    gY0 = HY; hav.maal(); land();
  }
  let gY0 = 0;
  function forfra() { f.vaek = 0; dyr = []; ting = []; aebler = []; papir = []; tekst = []; boss = null; fase = 'start'; havn = 0; dyster = 0; fart = .45; f.til = lerp(yMin, yMax, W < 700 ? .97 : .80); f.y = f.til; f.drej = f.saar = 0; f.frem = 0; elVejB.hidden = elBoss.hidden = true; }
  function start() {
    f.vaek = 0; dyr = []; marVent = 4; ting = []; aebler = []; papir = []; tekst = []; boss = null; fase = 'sejl'; faseT = 0; minutter = 0; kasser = 5; naeste = 1.4; omveje = 0; havn = 0; f.saar = f.drej = 0; f.frem = 0; dyster = 0; kasseVent = 3.2; sagtKasse = sagtMar = false; taster.clear(); ptr = null; f.til = lerp(yMin, yMax, .55);
    elAeb.textContent = kasser; elVejB.hidden = false; elBoss.hidden = true; if (new URLSearchParams(location.search).has('boss')) { faseT = VEJ; kasser = 15; } S.lyd('horn'); S.boble(t.klar, hos(kapt()));
  }

  // ---------- Hvad der kommer flydende
  const SLAGS = { 'boeje-roed': [.20, .82, .93], 'boeje-groen': [.20, .82, .93], sejlbaad: [.52, .62, .965], omkoersel: [.44, .9, .95], kasse: [.27, .95, .86] }; // bredde i forhold til færgen, hvor bred den er i vandet, vandlinjen
  function nyTing(slags, y, x = W + FW * .5) { ting.push({ slags, x, y, f: r(0, 6), vy: slags === 'sejlbaad' ? r(-1, 1) * H * .035 : 0, vx: slags === 'sejlbaad' ? .22 : 0, t: 0 }); }
  const lane = () => { let y, n = 0; do y = r(yMin, yMax); while (Math.abs(y - sidsteY) < (yMax - yMin) * .26 && n++ < 9); return sidsteY = y; };
  let omkVent = 0;
  function spawn(dt) {
    naeste -= dt; kasseVent -= dt; omkVent -= dt;
    if (naeste > 0) return;
    const g = clamp(faseT / VEJ, 0, 1); naeste = lerp(1.2, .72, g) * r(.85, 1.15);
    if (fase === 'boss') { naeste = 1; if (kasseVent < 0 && !ting.some(q => q.slags === 'kasse')) { nyTing('kasse', lane()); kasseVent = kasser < 5 ? 1.2 : 4; } return; }
    if (kasseVent < 0) { nyTing('kasse', lane()); kasseVent = r(4.2, 6); }
    else if (omkVent < 0 && faseT > 6) { nyTing('omkoersel', Math.random() < .6 ? clamp(f.y + r(-1, 1) * H * .06, yMin, yMax) : lane()); omkVent = lerp(8.5, 6, g); }
    else nyTing(valg(['boeje-roed', 'boeje-groen', 'sejlbaad', 'boeje-roed', 'boeje-groen']), lane());
  }

  const plus = (n, x, y, farve = '#B23425') => tekst.push({ s: '+' + n + ' ' + t.min, x, y, t: 0, farve });
  function boed(n) { minutter += n; plus(n, fx + FW * .1, f.y - FW * .62 * sk(f.y)); elMin.parentNode.parentNode.classList.remove('straf'); void elMin.offsetWidth; elMin.parentNode.parentNode.classList.add('straf'); }
  function ramt(q) {
    if (q.slags === 'kasse') { q.vaek = 1; kasser = Math.min(30, kasser + 5); elAeb.textContent = kasser; const p = elAeb.parentNode; p.classList.remove('plus'); void p.offsetWidth; p.classList.add('plus'); S.lyd('find'); S.fig[makker()].jubel(); tekst.push({ s: '+5', x: q.x, y: q.y - FW * .3 * sk(q.y), t: 0, farve: '#3F6A2C' }); if (!sagtKasse) { sagtKasse = true; S.boble(t.kasse, hos(makker())); } return; }
    if (f.saar > 0 || f.drej > 0) return;
    if (q.slags === 'omkoersel') {
      q.vaek = 1; f.drej = 2.6; boed(STRAF); S.lyd('oer'); S.fig.a.oer = S.fig.l.oer = 3.2; S.boble(t.oer[omveje % 3], hos(omveje % 2 ? makker() : kapt()), 2.8); omveje++;
    } else { q.stoed = 1; q.vyk = Math.sign(q.y - f.y || 1) * H * .32; q.vxk = V * .7; f.saar = 1.5; f.ryst = 1; boed(STRAF); S.lyd('bump'); S.boble(valg(t.av), hos(kapt()), 1.5); plask(q.x, q.y, 10); }
  }

  // ---------- Marsvin og svaner: kun til pynt, dem kan man ikke ramme
  let dyr = [], marVent = 4, svaneVent = 1;
  const SPRING = 1.25, DYK = .7;   // sekunder over og under vandet
  function dyrTrin(dt, v) {
    marVent -= dt; svaneVent -= dt;
    if (marVent < 0 && (fase === 'sejl' || fase === 'hjem')) { // to eller tre følges med færgen et stykke
      marVent = r(9, 13); const oppe = f.y > lerp(yMin, yMax, .5), y = oppe ? lerp(yMin, yMax, r(0, .16)) : lerp(yMin, yMax, r(.84, 1)), n = valg([2, 2, 3]), x = Math.min(W * .84, fx + FW * r(1.2, 1.9));
      for (let i = 0; i < n; i++) dyr.push({ slags: 'marsvin', x: x - i * FW * .34, y: clamp(y + (i % 2 ? 1 : -1) * H * .02, yMin * .98, yMax), t: -i * .38, nr: 3, oppe: false });
      if (S.tilstand === 'spil' && !S.taler() && !sagtMar) { sagtMar = true; S.boble(t.marsvin, hos(makker())); }
    }
    if (svaneVent < 0 && fase !== 'havn') { // svanerne ligger enten langt ude eller helt tæt på, uden for færgens vej
      svaneVent = r(9, 14); const y = Math.random() < .55 ? lerp(HY, H, r(.13, .20)) : H * .985, n = valg([1, 2, 2, 3]);
      for (let i = 0; i < n; i++) dyr.push({ slags: 'svane', x: W + FW * (.3 + i * .36 * sk(y)), y: y + (i % 2 ? -1 : 0) * H * .014, t: 0, f: r(0, 6), st: i ? r(.8, .95) : 1 });
    }
    for (const q of dyr) {
      const s = sk(q.y); q.t += dt;
      if (q.slags === 'svane') { q.x -= v * .85 * s * dt; continue; }
      q.x -= v * .22 * s * dt; const k = q.t % (SPRING + DYK), oppe = q.t > 0 && k < SPRING;
      if (oppe !== q.oppe) { q.oppe = oppe; const p = marSted(q); plask(oppe ? p.x0 : p.x1, q.y, 7); if (!oppe) { q.x += FW * .25 * s; if (!--q.nr) q.vaek = 1; } }
    }
    dyr = dyr.filter(q => !q.vaek && q.x > -FW);
  }
  let sagtMar = false;
  const marSted = q => { const s = sk(q.y), b = FW * .50 * s, k = clamp((q.t % (SPRING + DYK)) / SPRING, 0, 1), l = b * 1.15; return { b, k, x0: q.x - l * .5, x1: q.x + l * .5, x: q.x + (k - .5) * l, h: Math.sin(k * Math.PI) * b * .62 - b * .30 }; };
  function dyrTegn(c, q) {
    const s = sk(q.y);
    if (q.slags === 'svane') { const b = FW * .30 * s * q.st, vip = rolig ? 0 : Math.sin(S.ur * 1.8 + q.f); flyd(c, B.svane, q.x, q.y + vip * 1.3 * s, b, .93, vip * .02); kant(c, q.x - b * .08, q.y, b * .7, s); return; }
    if (!q.oppe) return; const p = marSted(q), i = B.marsvin, h = p.b * i.height / i.width;
    ellipse(c, p.x, q.y, p.b * .36, p.b * .05, 'rgba(8,40,62,.28)');
    c.save(); c.beginPath(); c.rect(p.x - p.b, q.y - p.b * 2, p.b * 2, p.b * 2); c.clip(); c.translate(p.x, q.y - p.h); c.rotate(lerp(-.75, .75, p.k)); c.drawImage(i, -p.b / 2, -h / 2, p.b, h); c.restore();
  }

  // ---------- Lolland Kommune
  function bossTrin(dt) {
    const b = boss, bw = FW * 1.18, hjem = W - bw * (W < 700 ? .40 : .62); b.t += dt; b.ramt = Math.max(0, b.ramt - dt * 3.2); b.arm = Math.max(0, b.arm - dt * 2.4);
    if (b.doed) { b.doed += dt; b.x += V * .12 * dt; if (b.doed < 2.2 && Math.random() < dt * 26) sagspapir(b.x + r(-.3, .3) * bw, b.y - bw * r(.2, .8), 1); if (b.doed > 3.1) { boss = null; fase = 'hjem'; faseT = 0; elBoss.hidden = true; S.lyd('horn'); S.boble(t.hjem, hos(kapt())); S.fig.a.jubel(true, 1.2); S.fig.l.jubel(true, 1.2); } return; }
    b.x = lerp(b.x, hjem, 1 - Math.exp(-1.7 * dt));
    if (b.t < 4) return;
    const vred = 1 - b.hp / HP; b.til -= dt; if (b.til < 0) { b.til = r(1.1, 2.0); b.maal = Math.random() < .55 ? f.y : r(yMin, yMax); }
    b.y += clamp((b.maal - b.y) * 1.6, -H * .20, H * .20) * dt;
    b.kast -= dt;
    if (b.kast < 0) {
      b.kast = lerp(1.85, 1.2, vred) * r(.9, 1.1); b.arm = 1; b.nr++; const n = vred > .5 && b.nr % 3 === 0 ? 2 : 1;
      for (let i = 0; i < n; i++) ting.push({ slags: 'sag', x: b.x - bw * .42, y: clamp(b.y + (n > 1 ? (i ? 1 : -1) * H * .12 : r(-1, 1) * H * .02), yMin, yMax), h: bw * .62, vh: 0, f: r(0, 6), vx: lerp(.55, .8, vred), t: 0 });
      if (b.nr % 2 === 1 && !S.taler()) S.boble(t.kast[b.ord++ % t.kast.length], () => [b.x - bw * .12, b.y - bw * .98 * sk(b.y)], 1.9);
    }
  }
  function sagspapir(x, y, n) { for (let i = 0; i < n; i++) papir.push({ x, y, vx: r(-170, 130), vy: r(-330, -120), rot: r(0, 6), vr: r(-5, 5), f: r(0, 6), t: 0, s: r(.6, 1.1), farve: valg(['#fffdf6', '#fffdf6', '#fffdf6', '#f7e7b0', '#d9e8f2']) }); }
  function bossRamt(a) {
    const b = boss; b.hp--; b.ramt = 1; S.lyd('ram'); sagspapir(a.x, a.y, 4); elLiv.style.width = b.hp / HP * 100 + '%';
    for (let i = 0; i < 7; i++) skum.push({ x: a.x, y: a.y, vx: r(-120, 120), vy: r(-190, 30), t: 0, s: r(2, 4.5), farve: a.slags === 'groen' ? '#8dbb3c' : '#d23a2c', g: 600 });
    if (b.hp <= 0) { b.doed = .01; elBoss.hidden = true; ting = ting.filter(q => q.slags !== 'sag'); aebler = []; S.lyd('stor'); S.boble(t.bossDoed, () => [b.x - FW * .1, b.y - FW * 1.05 * sk(b.y)], 2.6); }
    else if (b.hp % 3 === 0) S.boble(valg(t.ramt), () => [b.x - FW * .1, b.y - FW * 1.05 * sk(b.y)], 1.5);
  }
  let kastUr = 0;
  function kastTrin(dt) {
    kastUr -= dt; if (!boss || boss.doed || boss.t < 4 || f.drej > 0 || kastUr > 0) return;
    if (!kasser) { if (!S.taler()) S.boble(t.tom, hos(makker()), 1.6); kastUr = .3; return; }
    kastUr = .52; kasser--; elAeb.textContent = kasser; const g = S.fig[kapt()], p = plads(kapt()); g.kast = 1; S.lyd('kast');
    aebler.push({ slags: Math.random() < .3 ? 'groen' : 'roed', x: p[0] + 20, y0: f.y, h: f.y - p[1] + 380 * p[2], vh: H * .30, vx: Math.max(V * 1.5, W * .62), rot: 0 });
  }

  // ---------- Ét skridt
  let ptr = null;
  function trin(dt) {
    faseT += dt; const d = (taster.has('ArrowDown') || taster.has('s') ? 1 : 0) - (taster.has('ArrowUp') || taster.has('w') ? 1 : 0), spil = S.tilstand === 'spil';
    if (spil && fase !== 'havn' && fase !== 'tabt') { if (d) { f.til = clamp(f.y + d * H * .16, yMin, yMax); ptr = null; } else if (ptr !== null) f.til = clamp(ptr, yMin, yMax); }
    const vm = f.drej > 0 ? .12 : 1; f.v += (clamp((f.til - f.y) * 6, -H * .85, H * .85) * vm - f.v) * Math.min(1, dt * 9); f.y += f.v * dt;
    f.saar = Math.max(0, f.saar - dt); f.ryst = Math.max(0, f.ryst - dt * 2); f.drej = Math.max(0, f.drej - dt);
    let maalFart = fase === 'start' ? .45 : fase === 'boss' ? .55 : fase === 'tabt' ? 0 : fase === 'havn' ? clamp((.98 - havn) * 3, 0, 1) : lerp(1, 1.4, clamp(faseT / VEJ, 0, 1)); if (f.drej > 0) maalFart = fase === 'tabt' ? 0 : -.35; else if (f.saar > .9) maalFart *= .4;
    fart = lerp(fart, maalFart, Math.min(1, dt * 3)); const v = V * fart; off += v * dt; dyster = lerp(dyster, fase === 'boss' ? 1 : 0, Math.min(1, dt * 1.2)); dyrTrin(dt, v);
    if (spil) {
      if (fase !== 'havn' && fase !== 'tabt') { minutter += dt * (fase === 'boss' ? MIN_BOSS : MIN) * (f.drej > 0 ? 0 : 1); if (minutter >= MAKS) tab(); }
      if (fase === 'sejl') { spawn(dt); if (faseT > VEJ && S.har(['boss', 'havn'])) { fase = 'boss'; faseT = 0; ting = ting.filter(q => q.x < W * .8); boss = { x: W + FW, y: lerp(yMin, yMax, .45), t: 0, hp: HP, ramt: 0, arm: 0, kast: 1, til: 0, maal: lerp(yMin, yMax, .4), nr: 0, ord: 0 }; kasseVent = 3; elBoss.hidden = false; elLiv.style.width = '100%'; S.boble(null); S.lyd('boss'); } }
      else if (fase === 'boss') { if (boss.t > 2.6) spawn(dt); if (boss.t < 1.5 && boss.t + dt >= 1.5) S.boble(t.bossInd, () => [boss.x - FW * .1, boss.y - FW * 1.1 * sk(boss.y)], 1.7); if (!boss.sagt && boss.t > 4) { boss.sagt = 1; S.boble(t.kastnu, hos(kapt()), 1.6); } bossTrin(dt); kastTrin(dt); }
      else if (fase === 'hjem') { if (faseT > 2.4) { fase = 'havn'; faseT = 0; f.til = havnY(); } }
      else if (fase === 'havn') { havn = Math.min(1, havn + dt / 3.6); f.til = havnY(); f.frem = lerp(f.frem, 1, Math.min(1, dt * .9)); if (havn >= 1 && !f.fremme) { f.fremme = 1; S.lyd('horn'); S.boble(t.ankommet, hos(kapt()), 2.2); S.fig.a.jubel(true, 1.4); S.fig.l.jubel(true, 1.4); } if (faseT > 6) faerdig(); }
      else if (fase === 'tabt') { f.vaek = glid(clamp((faseT - 1) / 2.6, 0, 1)); if (faseT > 3.8) tabt(); }
      if (fase !== 'havn') f.fremme = 0;
      elMin.textContent = Math.min(MAKS, Math.floor(minutter)); elMin.parentNode.parentNode.classList.toggle('knap', minutter >= MAKS - STRAF); elVej.style.left = (fase === 'sejl' ? faseT / VEJ * 66 : fase === 'boss' ? 68 : fase === 'hjem' ? 70 + faseT * 4 : fase === 'tabt' ? vejStop : lerp(80, 97, havn)) + '%';
    }
    for (const q of ting) {
      q.t += dt; const s = sk(q.y);
      if (q.slags === 'sag') { q.x -= (v + V * q.vx * 1.9) * s * dt; q.vh -= FW * 2.2 * dt; q.h = Math.max(FW * .10, q.h + q.vh * dt); q.f += dt * 4; }
      else { q.x -= v * (1 + q.vx) * s * dt; q.y += q.vy * dt; if (q.y < yMin || q.y > yMax) { q.vy *= -1; q.y = clamp(q.y, yMin, yMax); } if (q.stoed) { q.x += q.vxk * dt; q.y = clamp(q.y + q.vyk * dt, yMin, yMax + 20); q.vxk *= Math.exp(-2.4 * dt); q.vyk *= Math.exp(-2.4 * dt); } }
      if (spil && !q.stoed && fase !== 'havn' && fase !== 'tabt') {
        const b = SLAGS[q.slags], hb = q.slags === 'sag' ? FW * .09 : FW * b[0] * b[1] * .5, dx = q.x - fx, tol = FW * .5 * .9 * sk(f.y) + hb * s, ty = H * (q.slags === 'kasse' ? .075 : q.slags === 'sag' ? .05 : .046);
        if (Math.abs(dx) < tol && Math.abs(q.y - f.y) < ty) { if (q.slags === 'sag') { if (f.saar <= 0) { q.vaek = 1; f.saar = 1.2; f.ryst = 1; boed(STRAF); S.lyd('bump'); sagspapir(q.x, q.y - FW * .2, 6); } } else ramt(q); }
        else if (q.slags === 'omkoersel' && !q.forbi && q.x < fx - FW * .5) { q.forbi = 1; if (!S.taler()) { S.boble(t.forbi[forbiNr++ % t.forbi.length], hos(forbiNr % 2 ? kapt() : makker()), 1.9); S.fig[kapt()].jubel(); } }
      }
      if (!rolig && Math.random() < dt * 3 && q.x > -20 && q.x < W + 20 && q.slags !== 'sag') skum.push({ x: q.x + r(-.1, .3) * FW * s, y: q.y + 2, vx: -v * s, vy: 0, t: 0, s: r(4, 9) * s, flad: 1 });
    }
    ting = ting.filter(q => !q.vaek && q.x > -FW && q.x < W + FW * 3);
    for (const a of aebler) { a.x += a.vx * dt; a.vh -= H * .62 * dt; a.h += a.vh * dt; a.rot += dt * 9; if (boss && !boss.doed && Math.abs(a.x - boss.x) < FW * .30 * sk(boss.y) && Math.abs(a.y0 - boss.y) < H * .115) { a.vaek = 1; a.y = Math.max(a.y0 - a.h, boss.y - FW * .8 * sk(boss.y)); bossRamt(a); } else if (a.h < 0) { a.vaek = 1; plask(a.x, a.y0, 5); } }
    aebler = aebler.filter(a => !a.vaek && a.x < W + 60);
    for (const p of papir) { p.t += dt; p.f += dt * 5; p.vy += (90 - p.vy) * dt * 1.8; p.vx += (Math.cos(p.f) * 60 - v * .3 - p.vx) * dt * 1.5; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; } papir = papir.filter(p => p.t < 3);
    // skum fra bov og hæk
    const s = sk(f.y); if (!rolig && Math.random() < dt * 46 * Math.max(.15, Math.abs(fart))) skum.push({ x: fx - FW * .5 * s + r(-6, 10), y: f.y + r(-7, 3) * s, vx: -v * s * .9, vy: r(-5, 5), t: 0, s: r(5, 13) * s, flad: 1, l: 1.7 });
    if (!rolig && Math.random() < dt * 30 * Math.max(0, fart)) skum.push({ x: fx + FW * r(.30, .47) * s, y: f.y + r(-1, 4) * s, vx: -v * s * .8, vy: r(2, 14), t: 0, s: r(3, 8) * s, flad: 1, l: .9 });
    for (const q of skum) { q.t += dt / (q.l || .7); q.x += q.vx * dt; q.y += q.vy * dt; if (q.g) q.vy += q.g * dt; } skum = skum.filter(q => q.t < 1);
    for (const q of tekst) q.t += dt / 1.2; tekst = tekst.filter(q => q.t < 1);
    const n = boss || ting.filter(q => q.x > fx).sort((a, b) => a.x - b.x)[0]; for (const g of [S.fig.a, S.fig.l]) g.kig = n ? [clamp((n.x - fx) / W * 2, -1, 1), clamp((n.y - f.y) / H * 2.4 + .1, -1, 1)] : [.5, 0];
  }
  const havnX = b => W < 700 ? W * .43 : W - b * .93;
  const havnY = () => lerp(yMin, yMax, .22);
  function plask(x, y, n) { for (let i = 0; i < n; i++) skum.push({ x: x + r(-14, 14), y, vx: r(-70, 70), vy: r(-190, -50), t: 0, s: r(1.5, 4), g: 620 }); }
  // 45 minutter er gået: færgen driver af mod Kragenæs
  let vejStop = 0;
  function tab() { vejStop = parseFloat(elVej.style.left) || 0; minutter = MAKS; fase = 'tabt'; faseT = 0; f.vaek = 0; f.drej = 3.8; f.saar = 0; aebler = []; ting = ting.filter(q => q.slags !== 'sag'); S.lyd('oer'); S.fig.a.oer = S.fig.l.oer = 6; S.boble(t.tab, hos(kapt()), 3); }
  function tabt() { S.lyd('bump'); if (UNI) S.slut(UNI.kragenaes, UNI.tekst, UNI.fakta, uni(1)); else S.slut(t.tabt, t.tabtTekst); elVejB.hidden = elBoss.hidden = true; fase = 'fremme'; }
  function faerdig() {
    const m = Math.max(1, Math.floor(minutter)), rek = bedst && m < bedst; S.lyd('slut');
    S.slut(t.slut(m), t.godt + (rek ? ' ' + t.rekord : bedst ? ' ' + t.bedst(Math.min(m, bedst)) : ''), UNI && UNI.fakta, uni(m <= 30 ? 3 : 2)); bedst = bedst ? Math.min(bedst, m) : m; elVejB.hidden = true; S.fig.a.vink = S.fig.l.vink = 60; fase = 'fremme';
  }

  // ---------- Tegning
  const FH = 639 / 900, VL = .945; // færgens højde og vandlinje i billedet
  const fpos = () => { const s = sk(f.y), b = FW * s; return { s, b, x: fx + f.frem * Math.max(0, havnX(W < 700 ? W * 1.32 : Math.max(W * .58, 640)) - b * .47 - fx) - f.vaek * (fx + b * .7), y: f.y + (rolig ? 0 : Math.sin(S.ur * 2.1) * 2.2 * s) }; };
  function plads(n) { const p = fpos(), bov = n === kapt(), k = p.b / 900; return [p.x + (bov ? 306 : -297) * k, p.y - (VL * 639 - (bov ? 505 : 470)) * k, k * .265]; }
  function ellipse(c, x, y, a, b, farve) { c.fillStyle = farve; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); }
  function spejl(c, i, x, y, b, vl, al = .20) { const h = b * i.height / i.width; c.save(); c.globalAlpha *= al; c.translate(x, y); c.scale(1, -.42); c.drawImage(i, 0, 0, i.width, i.height * vl, -b / 2, -h * vl, b, h * vl); c.restore(); }
  function flyd(c, i, x, y, b, vl, rot = 0) { // ting i vandet: spejling, skygge, selve tingen og en kant af skum
    const h = b * i.height / i.width; ellipse(c, x + b * .03, y + b * .01, b * .52, b * .085, 'rgba(8,40,62,.30)'); spejl(c, i, x, y, b, vl); c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(i, 0, 0, i.width, i.height * vl, -b / 2, -h * vl, b, h * vl); c.restore();
  }
  const kant = (c, x, y, b, s) => { c.save(); c.strokeStyle = 'rgba(240,250,252,.62)'; c.lineWidth = Math.max(1.5, 2.6 * s); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 16; i++) { const k = i / 16, xx = x - b / 2 + b * k, yy = y + Math.sin(k * Math.PI) * b * .022 + Math.sin(k * 21 + S.ur * 5) * 1.1 * s; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.restore(); };
  function faergeTegn(c) {
    const p = fpos(), i = B.faerge, h = p.b * FH, blink = f.saar > 0 && f.drej <= 0 && Math.sin(S.ur * 28) > .2; let dr = 1;
    if (f.drej > 0) { const k = 1 - f.drej / (fase === 'tabt' ? 3.8 : 2.6); dr = Math.cos(glid(k) * Math.PI * 4); for (let j = 0; j < 4; j++) { c.strokeStyle = `rgba(240,250,252,${.5 * Math.sin(k * Math.PI)})`; c.lineWidth = 3; c.beginPath(); const a0 = -S.ur * 7 + j * 1.6; c.ellipse(p.x, p.y, p.b * (.40 + j * .09), p.b * (.10 + j * .026), 0, a0, a0 + 3.6); c.stroke(); } }
    c.save(); c.translate(p.x + (f.ryst ? Math.sin(S.ur * 60) * 5 * f.ryst : 0), p.y); if (Math.abs(dr) < .16) dr = .16 * (Math.sign(dr) || 1);
    ellipse(c, p.b * .02, p.b * .012, p.b * .53, p.b * .075, 'rgba(8,40,62,.36)'); spejl(c, i, 0, 0, p.b * dr, VL, .22);
    c.scale(dr, 1); c.rotate((rolig ? 0 : Math.sin(S.ur * 1.7) * .010) - f.v / H * .05 - (fart - .8) * .010); if (blink) c.globalAlpha = .55;
    c.drawImage(i, 0, 0, i.width, i.height * VL, -p.b / 2, -h * VL, p.b, h * VL);
    for (const n of [makker(), kapt()]) { const [gx, gy, gs] = plads(n), x = gx - p.x, y = gy - p.y; S.fig[n].tegn(c, x, y, gs); }
    c.drawImage(B['faerge-for'], 0, 0, i.width, i.height * VL, -p.b / 2, -h * VL, p.b, h * VL); // rælingen foran
    c.restore(); kant(c, p.x + p.b * .005, p.y - p.b * .008, p.b * .87 * Math.abs(dr), p.s);
  }
  function bossTegn(c) {
    const b = boss, s = sk(b.y), bw = FW * 1.18 * s, i = B.boss, synk = b.doed ? glid(clamp((b.doed - 1.5) / 1.5, 0, 1)) : 0, vl = .955 * (1 - synk), h = bw * i.height / i.width, x = b.x + (b.ramt ? Math.sin(S.ur * 55) * 6 * b.ramt : 0) + (b.doed && b.doed < 1.6 ? Math.sin(S.ur * 50) * 4 : 0), y = b.y + (rolig ? 0 : Math.sin(S.ur * 1.8 + 1) * 3 * s);
    ellipse(c, x, y + bw * .01, bw * .52 * (1 - synk * .5), bw * .10, 'rgba(8,40,62,.36)'); if (vl < .02) return; if (!synk) spejl(c, i, x, y, bw, vl, .18);
    c.save(); c.translate(x, y); const kn = b.ramt * .03; c.rotate((rolig ? 0 : Math.sin(S.ur * 1.5) * .018) - b.arm * .05 + synk * .1); c.scale(1 + kn, 1 - kn); const y0 = -h * .955 + h * .955 * synk;
    c.beginPath(); c.rect(-bw, -h * 1.3, bw * 2, h * 1.3); c.clip(); c.drawImage(i, -bw / 2, y0, bw, h); if (b.ramt > .5) { c.globalAlpha = .35; c.globalCompositeOperation = 'lighter'; c.drawImage(i, -bw / 2, y0, bw, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    // øjnene følger færgen
    const k = bw / 820, dx = fx - b.x, dy = f.y - b.y, l = Math.hypot(dx, dy) || 1; for (const [ex, ey, er] of OEJNE) { const px = -bw / 2 + ex * k, py = y0 + ey * k; if (b.ramt > .25 || b.doed) { c.strokeStyle = '#12181c'; c.lineWidth = 9 * k; c.lineCap = 'round'; const q = er * .42 * k; c.beginPath(); c.moveTo(px - q, py - q); c.lineTo(px + q, py + q); c.moveTo(px + q, py - q); c.lineTo(px - q, py + q); c.stroke(); } else { ellipse(c, px + dx / l * er * .34 * k, py + (dy / l * er * .4 + 6) * k, er * .36 * k, er * .40 * k, '#12181c'); ellipse(c, px + (dx / l * er * .34 - er * .12) * k, py + (dy / l * er * .4 - er * .1) * k, er * .11 * k, er * .11 * k, '#fff'); } }
    c.restore(); if (synk < .8) kant(c, x, y, bw * .9, s);
  }
  function stempelTegn(c) {
    const b = boss, bw = FW * 1.18 * sk(b.y), x = b.x, y = b.y, synk = glid(clamp((b.doed - 1.5) / 1.5, 0, 1));
    const k2 = clamp(b.doed * 4, 0, 1), st = lerp(2.2, 1, glid(k2)), fs = clamp(FW * .17, 26, 54); c.save(); c.translate(Math.min(x, W - fs * 3.1), Math.max(y - bw * .52, HY * .8)); c.rotate(-.16); c.scale(st, st); c.globalAlpha = k2 * (1 - synk * .3); c.font = `800 ${fs}px "Source Sans 3",system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const b2 = c.measureText(t.stempel).width + fs * .7; c.fillStyle = 'rgba(251,248,241,.92)'; c.strokeStyle = c.shadowColor = '#2f7a3a'; c.lineWidth = fs * .1; c.beginPath(); c.roundRect(-b2 / 2, -fs * .72, b2, fs * 1.4, fs * .2); c.fill(); c.stroke(); c.fillStyle = '#2f7a3a'; c.fillText(t.stempel, 0, fs * .04); c.restore();
  }
  const OEJNE = [[305, 212, 54], [422, 226, 52]];

  let bakker = null;
  function land() { // Lollands kyst i det fjerne
    const b = Math.max(1400, W * 1.5), k = document.createElement('canvas'); k.width = b; k.height = 60; const c = k.getContext('2d'), h = (x, a, q) => Math.sin(x / b * 6.283 * 3 + q) * .4 + Math.sin(x / b * 6.283 * 7 + q * 2) * .3 + Math.sin(x / b * 6.283 * 17 + q) * .16 + a;
    for (const [a, q, farve, m] of [[1.3, 1, '#9dbcc4', 15], [1.1, 4, '#6f9d94', 10]]) { c.fillStyle = farve; c.beginPath(); c.moveTo(0, 60); for (let x = 0; x <= b; x += 6) c.lineTo(x, 60 - h(x, a, q) * m - 2 - Math.abs(Math.sin(x * .31 + q) * 1.6)); c.lineTo(b, 60); c.fill(); }
    bakker = k;
  }
  function moelle(c, x, h, fase) { const y = HY + 1; c.strokeStyle = 'rgba(250,252,253,.92)'; c.lineCap = 'round'; c.lineWidth = Math.max(1.4, h * .03); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); c.lineWidth = Math.max(1.2, h * .024); for (let i = 0; i < 3; i++) { const v = (rolig ? .4 : S.ur * .9) + fase + i * 2.094; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + Math.cos(v) * h * .55, y - h + Math.sin(v) * h * .55); c.stroke(); } }
  function tegn(c) {
    hav.tegn(); const bb = bakker.width, lx = -(((off * .05) % bb) + bb) % bb; c.globalAlpha = 1 - dyster * .25; for (let x = lx; x < W; x += bb) { c.drawImage(bakker, x, HY - 58); for (const [m, h] of [[.12, 40], [.155, 46], [.19, 41], [.62, 34], [.65, 38]]) moelle(c, x + bb * m, h * clamp(H / 700, .8, 1.3), m * 30); } c.globalAlpha = 1;
    for (const q of dyr) if (q.y < yMin * .98) dyrTegn(c, q); // langt ude, bag havnen
    if (havn > 0) { // Bandholm glider ind fra højre
      const i = B.havn, y = lerp(yMin, yMax, .06), bred = W < 700 ? W * 1.32 : Math.max(W * .58, 640), x = lerp(W + 20, havnX(bred), 1 - Math.pow(1 - havn, 2)), h = bred * i.height / i.width;
      const yy = y + h * .16; ellipse(c, x + bred * .55, yy - h * .02, bred * .55, h * .06, 'rgba(8,40,62,.35)'); c.drawImage(i, 0, 0, i.width, i.height * .93, x, yy - h * .93, bred, h * .93); kant(c, x + bred * .5, yy - h * .03, bred * .9, 1);
    }
    const alle = ting.map(q => [q.y, () => tingTegn(c, q)]); for (const q of dyr) if (q.y >= yMin * .98) alle.push([q.y, () => dyrTegn(c, q)]); if (boss) alle.push([boss.y, () => bossTegn(c)]); alle.push([f.y, () => { for (const q of skum) if (q.flad) skumTegn(c, q); faergeTegn(c); }]); alle.sort((a, b) => a[0] - b[0]); for (const q of alle) q[1]();
    for (const a of aebler) { const s = sk(a.y0), d = FW * .10 * s; ellipse(c, a.x, a.y0, d * .5, d * .14, 'rgba(8,40,62,.28)'); c.save(); c.translate(a.x, a.y0 - a.h); c.rotate(a.rot); c.drawImage(B[a.slags], -d * .6, -d * .6, d * 1.2, d * 1.2); c.restore(); }
    for (const q of skum) if (!q.flad) skumTegn(c, q);
    for (const p of papir) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, .35 + .65 * Math.abs(Math.cos(p.f))); c.globalAlpha = clamp((3 - p.t) * 1.5, 0, 1); const q = FW * .055 * p.s; c.fillStyle = p.farve; c.shadowColor = 'rgba(8,40,62,.25)'; c.shadowBlur = 5; c.fillRect(-q, -q * 1.3, q * 2, q * 2.6); c.shadowBlur = 0; c.fillStyle = 'rgba(70,90,100,.45)'; for (let i = 0; i < 4; i++) c.fillRect(-q * .7, -q * .9 + i * q * .5, q * (i === 3 ? .8 : 1.4), q * .13); c.restore(); }
    if (boss && boss.doed) stempelTegn(c);
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; for (const q of tekst) { c.save(); c.translate(q.x, q.y - (1 - (1 - q.t) ** 3) * 46); c.globalAlpha = q.t > .65 ? (1 - q.t) / .35 : 1; c.font = '700 27px "Source Sans 3",system-ui,sans-serif'; c.lineWidth = 6; c.strokeStyle = '#FBF8F1'; c.strokeText(q.s, 0, 0); c.fillStyle = q.farve; c.fillText(q.s, 0, 0); c.restore(); }
  }
  function skumTegn(c, q) { const a = (1 - q.t) * (q.flad ? .55 : .95); if (q.farve) { c.globalAlpha = a; ellipse(c, q.x, q.y, q.s, q.s, q.farve); c.globalAlpha = 1; } else ellipse(c, q.x, q.y, q.s * (q.flad ? 1.3 + q.t * 1.8 : 1), q.s * (q.flad ? .34 + q.t * .3 : 1), `rgba(243,251,252,${a})`); }
  function tingTegn(c, q) {
    const s = sk(q.y), i = B[q.slags], vip = rolig ? 0 : Math.sin(S.ur * 2.2 + q.f);
    if (q.slags === 'sag') { const b = FW * .20 * s; ellipse(c, q.x, q.y, b * .5, b * .10, 'rgba(8,40,62,.30)'); c.save(); c.translate(q.x, q.y - q.h * s - b * .3); c.rotate(Math.sin(q.f) * .22 - .1); c.drawImage(i, -b / 2, -b * .4, b, b * i.height / i.width); c.restore(); return; }
    const [br, , vl] = SLAGS[q.slags], b = FW * br * s; flyd(c, i, q.x, q.y + vip * 1.6 * s, b, vl, vip * (q.slags === 'sejlbaad' ? .035 : .055) + (q.stoed ? .25 * Math.sin(S.ur * 9) * Math.exp(-q.t * .1) : 0)); kant(c, q.x, q.y, b * (q.slags === 'sejlbaad' ? .8 : .72), s);
  }

  // ---------- Havet
  const hav = (() => {
    let gl = null, p, u = {}, kv = 1; const k = S.bag; try { gl = k.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); } catch (e) {}
    const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const FS = `precision highp float;uniform vec2 r;uniform float t,o,hy,m,k;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
void main(){vec2 q=vec2(gl_FragCoord.x/k,r.y-gl_FragCoord.y/k);vec3 c;
if(q.y<hy){float v=q.y/hy;c=mix(vec3(.36,.64,.86),vec3(.80,.91,.95),pow(v,1.3));vec2 s=vec2((q.x+o*.03)/210.+t*.006,(q.y)/62.);float d=fb(s+fb(s*1.7)*.5);float sk=smoothstep(.50,.74,d)*smoothstep(0.,.35,v)*(1.-smoothstep(.75,1.,v)*.6);c=mix(c,vec3(1.,.995,.98),sk*.85);c=mix(c,vec3(.50,.57,.62)*(.85+.3*d),m*.55);}
else{float y=(q.y-hy)/(r.y-hy);float s=.12+.98*pow(y,.55);vec2 w=vec2((q.x-r.x*.5)/s+o,(q.y-hy)/(s*.30));
float a=fb(w/vec2(150.,120.)+vec2(t*.10,t*.16)),b=fb(w/vec2(46.,40.)+vec2(-t*.22,t*.30)+a*1.6),e=n(w/vec2(30.,8.)+vec2(t*.5,-t*.7)+b*3.);
vec3 far=vec3(.52,.77,.84),mid=vec3(.20,.55,.70),dy=vec3(.10,.40,.57);c=mix(far,mid,smoothstep(0.,.28,y));c=mix(c,dy,smoothstep(.2,1.,y)*.75);
float l=(a*.55+b*.45-.47);c+=l*vec3(.50,.62,.62)*(.35+.65*min(1.,y*3.));
float kam=smoothstep(.60,.70,b)*smoothstep(.45,.8,e)*smoothstep(.03,.2,y);c=mix(c,vec3(.93,.985,1.),kam*.30);
float gl=smoothstep(.80,.93,e*.55+b*.6)*exp(-pow((q.x/r.x-.72)*2.3,2.));c+=gl*vec3(1.,.95,.78)*.45*(1.-m);
c=mix(vec3(.80,.91,.95),c,smoothstep(0.,.035,y)*.6+.4);c=mix(c,c*vec3(.62,.70,.76),m*.75);}
gl_FragColor=vec4(c,1.);}`;
    if (gl) { const lavS = (ty, s) => { const q = gl.createShader(ty); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(q)); return q; }; p = gl.createProgram(); gl.attachShader(p, lavS(gl.VERTEX_SHADER, VS)); gl.attachShader(p, lavS(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) gl = null; else { gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0); for (const n of ['r', 't', 'o', 'hy', 'm', 'k']) u[n] = gl.getUniformLocation(p, n); } }
    if (!gl) S.boks.classList.add('uden-gl');
    return { maal() { kv = W < 700 ? 1 : .8; k.width = Math.round(W * kv); k.height = Math.round(H * kv); }, tegn() { if (!gl) return; gl.viewport(0, 0, k.width, k.height); gl.uniform2f(u.r, W, H); gl.uniform1f(u.t, rolig ? 3 : S.ur); gl.uniform1f(u.o, off); gl.uniform1f(u.hy, HY); gl.uniform1f(u.m, dyster); gl.uniform1f(u.k, kv); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
  })();

  // ---------- Styring
  const fingerY = e => S.punkt(e)[1] - (e.pointerType === 'mouse' ? -FW * .1 : W < 700 ? 34 : 10);
  S.ler.addEventListener('pointerdown', e => { if (S.tilstand !== 'spil' || S.pause) return; if (e.pointerType !== 'mouse') e.preventDefault(); try { S.ler.setPointerCapture(e.pointerId); } catch (_) {} ptr = fingerY(e); });
  S.ler.addEventListener('pointermove', e => { if (S.tilstand === 'spil' && !S.pause && (e.pointerType === 'mouse' || e.buttons)) ptr = fingerY(e); });
  const tast = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
  addEventListener('keydown', e => { const k = tast(e); if (S.tilstand === 'spil' && !S.pause && !e.metaKey && !e.ctrlKey && ['ArrowUp', 'ArrowDown', 'w', 's'].includes(k)) { taster.add(k); e.preventDefault(); } });
  addEventListener('keyup', e => { const k = tast(e); if (taster.delete(k) && !taster.size) { f.til = f.y + f.v * .08; ptr = null; } }); addEventListener('blur', () => taster.clear());

  S.koer(['hav/faerge', 'hav/faerge-for', 'hav/marsvin', 'hav/svane', 'hav/omkoersel', 'hav/boeje-roed', 'hav/boeje-groen', 'hav/sejlbaad', 'hav/kasse', 'hav/sag', 'roed', 'groen'], ['hav/boss', 'hav/havn']);
})();
