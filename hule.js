// Hulen: Askør og Lilleørs hjem under æbletræerne på Lilleø (Lucas' idé, 23. dec 2026). Her bruges æblerne fra missionerne på tøj og på ting til hulen.
// Intet gemmes. Kortet (spil/kort/kilde.js) husker æbler og køb, så længe siden er åben, og sender dem med i adressen:
// ?ae=<æbler at købe for>&har=<det, der er købt, med komma>&toej=<det tøj, figuren har på>.
// Hulen melder tilbage med Mission.send('koeb', { ting, pris }) og Mission.send('toej', { toej }).
// Billederne er tegnet i Blender (project-files spilunivers/kilde/hule/). Tallene i MAAL skrives af pak.py samme sted.
(() => {
  const { lav, hent, B, RIG, TOEJ, clamp, lerp, rolig, sprog } = SpilFaelles;
  const MAAL = {"w":1800,"h":1200,"knager":[[586.7,412.5],[725.5,412.5],[864.2,412.5],[1002.9,412.5],[1141.7,412.5]],"doer":[292.5,551.1,176.1],"pejs":[1496.7,834.0],"lanterne":[860.0,166.5],"loft":[[14.1,127.0],[1785.9,127.0]],"ting":{"taeppe":[172,986,1062,1161],"stol":[1107,655,1467,1115],"billede":[1384,270,1629,476]}}; // fra pak.py
  const T = {
    da: { egen: 'Din egen trøje', regn: 'Regnjakken', kaptajn: 'Kaptajnsjakken', brand: 'Brandjakken', nisse: 'Nissetrøjen', taeppe: 'Tæppet', billede: 'Billedet af færgen', lys: 'Lyskæden', stol: 'Gyngestolen',
      pris: (n, p) => `${n} koster ${p} ${p === 1 ? 'æble' : 'æbler'}. Tryk igen for at købe.`, mangler: (n, p, m) => `${n} koster ${p} ${p === 1 ? 'æble' : 'æbler'}. Du mangler ${m}.`, koebt: 'Den er din!', paa: 'Den klæder dig.', af: 'Så er du dig selv igen.',
      hej: n => `Velkommen hjem! Du har ${n} ${n === 1 ? 'æble' : 'æbler'} at købe for.`, tom: 'Velkommen hjem! Hent æbler i missionerne, så kan du købe ting her.', har: 'Den har du allerede.', ud: 'Tilbage til kortet', koster: (n, p) => `${n}, ${p} ${p === 1 ? 'æble' : 'æbler'}`, din: n => `${n}, din` },
    en: { egen: 'Your own jumper', regn: 'The raincoat', kaptajn: 'The captain’s jacket', brand: 'The fire jacket', nisse: 'The Christmas jacket', taeppe: 'The rug', billede: 'The picture of the ferry', lys: 'The fairy lights', stol: 'The rocking chair',
      pris: (n, p) => `${n} costs ${p} ${p === 1 ? 'apple' : 'apples'}. Tap again to buy.`, mangler: (n, p, m) => `${n} costs ${p} ${p === 1 ? 'apple' : 'apples'}. You need ${m} more.`, koebt: 'It’s yours!', paa: 'It suits you.', af: 'Back to your old self.',
      hej: n => `Welcome home! You have ${n} ${n === 1 ? 'apple' : 'apples'} to spend.`, tom: 'Welcome home! Earn apples in the missions, then you can buy things here.', har: 'You already have that.', ud: 'Back to the map', koster: (n, p) => `${n}, ${p} ${p === 1 ? 'apple' : 'apples'}`, din: n => `${n}, yours` },
    de: { egen: 'Dein eigener Pulli', regn: 'Die Regenjacke', kaptajn: 'Die Kapitänsjacke', brand: 'Die Feuerwehrjacke', nisse: 'Die Wichteljacke', taeppe: 'Der Teppich', billede: 'Das Bild von der Fähre', lys: 'Die Lichterkette', stol: 'Der Schaukelstuhl',
      pris: (n, p) => `${n} kostet ${p} ${p === 1 ? 'Apfel' : 'Äpfel'}. Tipp noch einmal zum Kaufen.`, mangler: (n, p, m) => `${n} kostet ${p} ${p === 1 ? 'Apfel' : 'Äpfel'}. Dir fehlen ${m}.`, koebt: 'Das gehört jetzt dir!', paa: 'Steht dir gut.', af: 'Jetzt bist du wieder du.',
      hej: n => `Willkommen zu Hause! Du hast ${n} ${n === 1 ? 'Apfel' : 'Äpfel'} zum Ausgeben.`, tom: 'Willkommen zu Hause! Hol dir Äpfel in den Missionen, dann kannst du hier etwas kaufen.', har: 'Das hast du schon.', ud: 'Zurück zur Karte', koster: (n, p) => `${n}, ${p} ${p === 1 ? 'Apfel' : 'Äpfel'}`, din: n => `${n}, deins` }
  }, t = T[sprog] || T.da;
  const q = new URLSearchParams(location.search);
  let ae = Math.max(0, parseInt(q.get('ae'), 10) || 0);
  const har = new Set((q.get('har') || '').split(',').filter(Boolean));
  // Varerne: tøjet hænger på knagerne (knage 0 er deres egen trøje), tingene står i rummet. Priserne går op i de 24 æbler, man højst kan få.
  const VARER = [
    { id: 'egen', slags: 'toej', pris: 0, knage: 0 }, { id: 'regn', slags: 'toej', pris: 3, knage: 1 }, { id: 'kaptajn', slags: 'toej', pris: 3, knage: 2 }, { id: 'brand', slags: 'toej', pris: 4, knage: 3 }, { id: 'nisse', slags: 'toej', pris: 4, knage: 4 },
    { id: 'taeppe', slags: 'ting', pris: 1 }, { id: 'billede', slags: 'ting', pris: 2 }, { id: 'lys', slags: 'ting', pris: 2 }, { id: 'stol', slags: 'ting', pris: 3 }
  ];
  const ejer = v => v.id === 'egen' || har.has(v.id);
  const S = lav({ start, trin, tegn, maal, forfra });
  S.saetPause = () => { S.pause = false; }; // hulen har ingen tid, så den holder aldrig pause
  let sc = 1, ox = 0, oy = 0, pan = 0, panMaks = 0, valgt = null, valgtTid = 0, fokus = null, flyv = [], glimt = {}, ark = 'askoer', traek = null;
  const mig = () => S.fig[S.hvem], ven = () => S.fig[S.hvem === 'a' ? 'l' : 'a'];
  const sx = x => ox + x * sc, sy = y => oy + y * sc;

  function maal() {
    // Billedet fylder bredden. Er skærmen højere end det, står figurerne på et stykke gulv under billedet; er den lavere, skæres mest af loftet.
    sc = Math.max(S.W / MAAL.w, S.H * .84 / MAAL.h); panMaks = Math.max(0, MAAL.w * sc - S.W);
    const over = MAAL.h * sc - S.H; oy = over > 0 ? -over * (S.H < 500 ? .62 : .8) : 0; pan = clamp(pan || panMaks * .46, 0, panMaks); ox = -pan;
  }
  function forfra() { valgt = null; flyv = []; }
  function start() {
    ark = S.hvem === 'a' ? 'askoer' : 'lilleoer'; pan = panMaks * .46; ox = -pan; taeller();
    hent(VARER.filter(v => v.slags === 'toej' && v.id !== 'egen').map(v => 'toej/' + ark + '-' + v.id), 2).catch(() => {});
    liste(); setTimeout(() => { if (S.tilstand === 'spil') sig(ae ? t.hej(ae) : t.tom, 3.6); mig().vink = 1.6; }, 500);
  }
  const taeller = () => { S.$('.spil-point b').textContent = ae; };
  const sig = (tekst, tid = 3) => S.boble(tekst, () => { const [x, y, s] = figSted(true); return [x + 50 * s, y - 860 * s]; }, tid);
  // Figurerne står forrest i billedet fra livet og op: den, man er, til venstre for midten, og den anden henne ved pejsen
  function figSted(jeg) {
    const s = Math.min(S.H * .37 / 640, S.W * .42 / 560), smal = S.W < 600;
    return jeg ? [S.W * (smal ? .3 : .15), S.H + 30 * s, s] : [S.W * (smal ? .82 : .93), S.H + 40 * s, s * .82];
  }

  // Hvor en vare er i billedet: [x0, y0, x1, y1] i billedets egne mål
  function felt(v) {
    if (v.slags === 'toej') { const [x, y] = MAAL.knager[v.knage], b = (MAAL.knager[1][0] - MAAL.knager[0][0]) * .47; return [x - b, y - 6, x + b, y + b * 2.15]; }
    if (v.id === 'lys') { const [a, b] = MAAL.loft, y = lysY(); return [a[0] + 60, y - 16, b[0] - 60, y + 96]; }
    return MAAL.ting[v.id];
  }
  const lysY = () => clamp((62 - oy) / sc, MAAL.loft[0][1] + 26, MAAL.knager[0][1] - 190); // lyskæden hænger under loftsbjælken, eller lige under knapperne øverst, når loftet er skåret af
  const midt = v => { const f = felt(v); return [(f[0] + f[2]) / 2, (f[1] + f[3]) / 2]; };
  function ramt(px, py) {
    const x = (px - ox) / sc, y = (py - oy) / sc, [dx, dy, dr] = MAAL.doer;
    for (const v of VARER) { const f = felt(v), luft = v.id === 'taeppe' ? 0 : 14; if (v.id === 'taeppe' && Math.hypot((x - (f[0] + f[2]) / 2) / (f[2] - f[0]), (y - (f[1] + f[3]) / 2) / (f[3] - f[1])) > .42) continue; if (x > f[0] - luft && x < f[2] + luft && y > f[1] - luft && y < f[3] + luft) return v; }
    return Math.hypot(x - dx, y - dy) < dr ? 'doer' : null;
  }

  function tryk(v) {
    if (S.tilstand !== 'spil') return;
    if (v === 'doer') return ud();
    const navn = t[v.id];
    if (v.slags === 'toej' && ejer(v)) { // tag det på, eller hæng det tilbage
      const nyt = v.id === 'egen' || mig().toej === v.id ? null : v.id; if ((mig().toej || null) === nyt) return;
      mig().toej = nyt; Mission.send('toej', { toej: nyt || '' }); S.lyd('find'); glimt[v.id] = 1; mig().jubel(); sig(nyt ? t.paa : t.af, 2); valgt = null; return liste();
    }
    if (ejer(v)) { glimt[v.id] = 1; S.lyd('tik'); return sig(t.har, 1.8); }
    if (ae < v.pris) { valgt = v; valgtTid = 4; S.lyd('bump'); mig().gys(.5); return sig(t.mangler(navn, v.pris, v.pris - ae), 3.4); }
    if (valgt !== v) { valgt = v; valgtTid = 5; S.lyd('tik'); mig().kig = kigMod(v); return sig(t.pris(navn, v.pris), 4); }
    // købt: æblerne flyver fra tælleren hen til varen
    ae -= v.pris; har.add(v.id); Mission.send('koeb', { ting: v.id, pris: v.pris }); taeller(); valgt = null; glimt[v.id] = 1; S.lyd('stor'); mig().jubel(); ven().jubel();
    const m = midt(v), fra = S.$('.spil-point').getBoundingClientRect(), b = S.boks.getBoundingClientRect();
    for (let i = 0; i < v.pris; i++) flyv.push({ x0: fra.left - b.left + 26, y0: fra.top - b.top + 22, v, t: -i * .12 });
    if (v.slags === 'toej') { mig().toej = v.id; Mission.send('toej', { toej: v.id }); }
    sig(t.koebt, 2.2); liste();
  }
  const kigMod = v => { const [x, y] = midt(v), [fx, fy, fs] = figSted(true); return [clamp((sx(x) - fx) / 300, -1, 1), clamp((sy(y) - (fy - 560 * fs)) / 300, -1, .4)]; };
  const ud = () => { S.lyd('tik'); if (Mission.til) Mission.send('luk'); else location.href = 'univers.html'; };

  // En rigtig liste med knapper til tastatur og skærmlæser. Den ses ikke, men følger med, når noget købes.
  function liste() {
    const ul = S.$('.hule-liste'); if (!ul) return; ul.textContent = '';
    for (const v of VARER) {
      const li = document.createElement('li'), k = document.createElement('button'); k.type = 'button';
      k.textContent = ejer(v) ? t.din(t[v.id]) : t.koster(t[v.id], v.pris); if (v.slags === 'toej' && ejer(v)) k.setAttribute('aria-pressed', (mig().toej || 'egen') === v.id);
      k.onfocus = () => { if (!k.matches(':focus-visible')) return; fokus = v; const m = midt(v); if (panMaks) { pan = clamp(m[0] * sc - S.W / 2, 0, panMaks); ox = -pan; } }; k.onblur = () => { if (fokus === v) fokus = null; };
      k.onclick = () => { const i = VARER.indexOf(v); tryk(v); const ny = S.$('.hule-liste').children[i]; if (ny && document.activeElement === document.body) ny.firstChild.focus(); }; li.append(k); ul.append(li);
    }
  }

  S.ler.addEventListener('pointerdown', e => { if (S.tilstand !== 'spil') return; const [x, y] = S.punkt(e); traek = { x, y, pan, flyttet: false, id: e.pointerId }; try { S.ler.setPointerCapture(e.pointerId); } catch (f) { /* ikke vigtigt */ } });
  S.ler.addEventListener('pointermove', e => {
    const [x, y] = S.punkt(e);
    if (traek && traek.id === e.pointerId) { if (Math.abs(x - traek.x) > 8) traek.flyttet = true; if (traek.flyttet && panMaks) { pan = clamp(traek.pan - (x - traek.x), 0, panMaks); ox = -pan; } }
    else if (S.tilstand === 'spil') S.ler.style.cursor = ramt(x, y) ? 'pointer' : '';
  });
  const slip = e => { if (!traek || traek.id !== e.pointerId) return; const tr = traek; traek = null; if (tr.flyttet || e.type === 'pointercancel') return; const v = ramt(tr.x, tr.y); if (v) tryk(v); else { valgt = null; } };
  S.ler.addEventListener('pointerup', slip); S.ler.addEventListener('pointercancel', slip);
  addEventListener('keydown', e => { if (S.tilstand !== 'spil') return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { pan = clamp(pan + (e.key === 'ArrowLeft' ? -90 : 90), 0, panMaks); ox = -pan; } });
  // pauseknappen bliver til vejen ud: hulen har ingen pause
  { const k = S.$('.spil-pauseknap'); k.onclick = ud; k.setAttribute('aria-label', t.ud); k.title = t.ud; k.classList.add('hule-ud'); k.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4h6v16h-6M10 8l-4 4 4 4M6 12h9"/></svg>'; }

  function trin(dt) {
    if (valgt && (valgtTid -= dt) <= 0) valgt = null;
    for (const k in glimt) if ((glimt[k] -= dt * 1.6) <= 0) delete glimt[k];
    for (const f of flyv) f.t += dt * 1.9; flyv = flyv.filter(f => f.t < 1);
    const m = mig(), v = ven(); if (!valgt && !S.taler()) m.kig = [lerp(m.kig[0], 0, dt * 3), lerp(m.kig[1], 0, dt * 3)];
    v.kig = [lerp(v.kig[0], -.7, dt * 2), 0];
  }

  // ---------- tegning ----------
  function seddel(c, x, y, pris, kan, stor) { // prisseddel af papir med snor: et æble og et tal
    const k = (S.W < 600 ? .86 : 1) * (stor ? 1.16 : 1), b = 54 * k, h = 30 * k;
    c.save(); c.translate(x, y); c.rotate(-.07); c.strokeStyle = 'rgba(60,40,20,.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -h * .9); c.lineTo(0, -h / 2 + 3); c.stroke();
    c.shadowColor = 'rgba(30,15,5,.45)'; c.shadowBlur = 6; c.shadowOffsetY = 2; c.fillStyle = kan ? '#FBF8F1' : '#E4DBC9'; c.beginPath(); c.roundRect(-b / 2, -h / 2, b, h, 6 * k); c.fill(); c.shadowColor = 'transparent';
    c.drawImage(B.roed, -b / 2 + 5 * k, -h / 2 + 4 * k, 22 * k, 22 * k); c.fillStyle = kan ? '#1B2A2E' : '#7a6f60'; c.font = `700 ${Math.round(19 * k)}px "Source Sans 3", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(pris, b / 2 - 13 * k, 1);
    c.restore();
  }
  function ring(c, f) { // viser, hvad der er valgt med tastaturet
    c.save(); c.strokeStyle = '#FBF8F1'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.roundRect(sx(f[0]) - 6, sy(f[1]) - 6, (f[2] - f[0]) * sc + 12, (f[3] - f[1]) * sc + 12, 12); c.stroke(); c.restore();
  }
  function lyskaede(c, ejet) {
    const [a, b] = MAAL.loft, n = 5, x0 = a[0] + 90, x1 = b[0] - 90, y0 = lysY(), farver = ['#ffd36b', '#ff8f6b', '#ffe9a8', '#9fd6a0', '#ffd36b', '#f6a8c0'];
    c.save(); c.globalAlpha = ejet ? 1 : .32; c.strokeStyle = ejet ? '#2c2018' : '#d8cbb8'; c.lineWidth = Math.max(1.2, 2.4 * sc); c.setLineDash(ejet ? [] : [5, 5]); c.beginPath();
    const pk = []; for (let i = 0; i < n; i++) { const xa = x0 + (x1 - x0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n; c.moveTo(sx(xa), sy(y0)); c.quadraticCurveTo(sx((xa + xb) / 2), sy(y0 + 120), sx(xb), sy(y0)); for (let k = 1; k < 6; k++) { const u = k / 6; pk.push([lerp(xa, xb, u), y0 + 240 * u * (1 - u) * .5 * 2 * .5 * 2]); } }
    c.stroke(); c.setLineDash([]);
    pk.forEach(([x, y], i) => { const f = farver[i % farver.length], blink = ejet && !rolig ? .78 + .22 * Math.sin(S.ur * 2.2 + i * 1.7) : 1, X = sx(x), Y = sy(y + 6), rr = Math.max(3, 9 * sc);
      if (ejet) { const g = c.createRadialGradient(X, Y, 0, X, Y, rr * 5.5); g.addColorStop(0, f + 'aa'); g.addColorStop(1, f + '00'); c.globalAlpha = .55 * blink; c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(X - rr * 6, Y - rr * 6, rr * 12, rr * 12); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
      c.fillStyle = ejet ? f : '#d8cbb8'; c.beginPath(); c.ellipse(X, Y, rr * .75, rr, 0, 0, 7); c.fill(); });
    c.restore();
  }
  function toejPaaKnage(c, v) {
    const [kx, ky] = MAAL.knager[v.knage], bred = (MAAL.knager[1][0] - MAAL.knager[0][0]) * .86 * sc, X = sx(kx), Y = sy(ky), paa = (mig().toej || 'egen') === v.id;
    // bøjlen
    c.save(); c.strokeStyle = '#8a6a44'; c.lineWidth = Math.max(2, 5 * sc); c.lineCap = 'round'; c.beginPath(); c.moveTo(X, Y); c.lineTo(X, Y + 16 * sc); c.moveTo(X - bred * .36, Y + 44 * sc); c.quadraticCurveTo(X, Y + 2 * sc, X + bred * .36, Y + 44 * sc); c.stroke(); c.restore();
    if (paa) return;
    const svaj = rolig ? 0 : Math.sin(S.ur * 1.1 + v.knage * 2) * .012 + (glimt[v.id] ? Math.sin(glimt[v.id] * 20) * .08 * glimt[v.id] : 0);
    let kilde, rekt, skala;
    if (v.id === 'egen') { const L = RIG[S.hvem].lag.krop; kilde = B[ark]; rekt = [L[0], L[1], L[2], L[3]]; }
    else { const L = TOEJ[v.id][S.hvem].krop; kilde = B[ark + '-' + v.id]; rekt = L.slice(0, 4); }
    if (!kilde || !kilde.complete || !kilde.naturalWidth) return;
    skala = bred / rekt[2]; c.save(); c.translate(X, Y + 16 * sc); c.rotate(svaj); if (!ejer(v)) c.filter = 'saturate(.9)';
    c.shadowColor = 'rgba(20,10,5,.5)'; c.shadowBlur = 10 * sc; c.shadowOffsetX = 5 * sc; c.shadowOffsetY = 5 * sc; c.drawImage(kilde, ...rekt, -bred / 2, 2 * sc, bred, rekt[3] * skala); c.restore();
  }
  function tegn(c) {
    c.drawImage(B.bund, ox, oy, MAAL.w * sc, MAAL.h * sc);
    { const bund = sy(MAAL.h); if (bund < S.H) { const n = B.bund.naturalHeight, k = B.bund.naturalWidth / MAAL.w; c.drawImage(B.bund, 0, n - 46 * k, B.bund.naturalWidth, 46 * k, ox, bund - 1, MAAL.w * sc, S.H - bund + 1); } } // gulvet fortsætter ned under billedet
    for (const v of VARER) if (v.slags === 'ting' && v.id !== 'lys') { const f = MAAL.ting[v.id], b = B[v.id], ej = ejer(v); c.save(); c.globalAlpha = ej ? 1 : (valgt === v ? .62 : .3) + (rolig || ej ? 0 : .06 * Math.sin(S.ur * 2.4)); c.drawImage(b, sx(f[0]), sy(f[1]), (f[2] - f[0]) * sc, (f[3] - f[1]) * sc); c.restore(); }
    lyskaede(c, har.has('lys'));
    for (const v of VARER) if (v.slags === 'toej') toejPaaKnage(c, v);
    // ilden blafrer, og lanternen gløder
    { const [x, y] = MAAL.pejs, bl = rolig ? 1 : .86 + .14 * Math.sin(S.ur * 9) * Math.sin(S.ur * 5.3), R = 330 * sc, g = c.createRadialGradient(sx(x), sy(y), 0, sx(x), sy(y), R); g.addColorStop(0, `rgba(255,150,50,${.3 * bl})`); g.addColorStop(1, 'rgba(255,150,50,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(sx(x) - R, sy(y) - R, R * 2, R * 2); c.restore(); }
    // prissedler på det, man ikke har
    for (const v of VARER) if (!ejer(v)) { const f = felt(v), m = midt(v); let x = m[0], y = f[3] - 8; if (v.slags === 'toej') y = f[3] + 6; if (v.id === 'lys') y = f[3] + 14; if (v.id === 'taeppe') y = f[1] + 26; if (v.id === 'stol') y = f[1] + 40; if (v.id === 'billede') y = f[3] + 8; seddel(c, sx(x), sy(y), v.pris, ae >= v.pris, valgt === v); }
    if (fokus) ring(c, felt(fokus));
    // æbler på vej hen til det, der er købt
    for (const f of flyv) if (f.t > 0) { const m = midt(f.v), u = f.t * f.t * (3 - 2 * f.t), x = lerp(f.x0, sx(m[0]), u), y = lerp(f.y0, sy(m[1]), u) - Math.sin(u * Math.PI) * 90, st = 34 * (1 - u * .3); c.drawImage(B.roed, x - st / 2, y - st / 2, st, st); }
    const a = figSted(false), b = figSted(true); ven().tegn(c, ...a); mig().tegn(c, ...b);
    // viser, at der er mere til siden på en smal skærm
    if (panMaks > 4) for (const [kant, ret] of [[pan > 8, -1], [pan < panMaks - 8, 1]]) if (kant) { const x = ret < 0 ? 16 : S.W - 16, y = S.H * .44, d = rolig ? 0 : Math.sin(S.ur * 3) * 3 * ret; c.save(); c.strokeStyle = 'rgba(251,248,241,.85)'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 6 * ret + d, y - 12); c.lineTo(x + 5 * ret + d, y); c.lineTo(x - 6 * ret + d, y + 12); c.stroke(); c.restore(); }
  }

  S.koer(['hule/bund', 'hule/taeppe', 'hule/stol', 'hule/billede', 'roed']).then(() => { if (Mission.til && S.tilstand === 'start' && S.boks.classList.contains('klar')) S.start(Mission.hvem); });
})();
