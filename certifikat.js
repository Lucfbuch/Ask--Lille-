// Certifikatet i universet: "du er nu en sand Askø-Lilleøer" (Lucas' idé, 23. dec 2026). Vises af kortet, når der er et æble fra alle otte missioner:
//   UniversCertifikat.vis({ hvem: 'a' | 'l', aebler: 8-24, sprog: 'da' | 'en' | 'de' })
// Tegnes på et lærred, så det kan gemmes som billede, hvis man selv vil. Navnet, man skriver, bliver på siden og gemmes ingen steder.
const UniversCertifikat = (() => {
  const T = {
    da: { univers: 'Askør og Lilleørs univers', titel: 'Certifikat', l1: 'Askør og Lilleør bekræfter, at', du: 'du', l2: () => 'nu er en sand', stor: 'Askø-Lilleøer', alle: n => `Alle otte steder på øerne er besøgt, og der er samlet ${n} æbler.`, sted: d => `Lilleø, den ${d}`, navn: 'Dit navn, hvis du vil have det på', gem: 'Gem som billede', luk: 'Luk', fil: 'certifikat' },
    en: { univers: 'Askør and Lilleør’s world', titel: 'Certificate', l1: 'Askør and Lilleør confirm that', du: 'you', l2: n => n ? 'is now a true' : 'are now a true', stor: 'Askø-Lilleø islander', alle: n => `All eight places on the islands have been visited, and ${n} apples collected.`, sted: d => `Lilleø, ${d}`, navn: 'Your name, if you want it on', gem: 'Save as picture', luk: 'Close', fil: 'certificate' },
    de: { univers: 'Die Welt von Askør und Lilleør', titel: 'Urkunde', l1: 'Askør und Lilleør bestätigen:', du: 'Du', l2: n => n ? 'ist jetzt ein echtes' : 'bist jetzt ein echtes', stor: 'Inselkind von Askø und Lilleø', alle: n => `Alle acht Orte auf den Inseln sind besucht, und ${n} Äpfel sind gesammelt.`, sted: d => `Lilleø, den ${d}`, navn: 'Dein Name, wenn du magst', gem: 'Als Bild speichern', luk: 'Schließen', fil: 'urkunde' }
  };
  const rod = document.currentScript.src.replace(/certifikat\.js.*/, ''), V_FAELLES = 10; // samme nummer som V_FAELLES i spil/byg.py
  const W = 1200, H = 1600, GROEN = '#21352B', ROED = '#B23425', PAPIR = '#FBF8F1', SERIF = '"Source Serif 4",Georgia,serif', SANS = '"Source Sans 3",system-ui,sans-serif';
  const CSS = `.cert{position:fixed;inset:0;z-index:1000;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px 12px max(16px,env(safe-area-inset-bottom));background:rgba(16,36,46,.86);font-family:'Source Sans 3',system-ui,sans-serif;animation:cert-ind .4s ease-out}
.cert canvas{display:block;width:min(100%,calc((100vh - 150px)*.75));width:min(100%,calc((100dvh - 150px)*.75));aspect-ratio:3/4;border-radius:6px;box-shadow:0 14px 50px rgba(0,0,0,.45);background:${PAPIR}}
.cert-bund{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;width:min(100%,520px)}
.cert input{flex:1 1 100%;box-sizing:border-box;min-height:48px;padding:8px 18px;border:0;border-radius:999px;background:${PAPIR};color:#1B2A2E;font:500 17px/1.2 'Source Sans 3',system-ui,sans-serif;text-align:center}
.cert input::placeholder{color:#4A5A5E;opacity:1}
.cert button{flex:1 1 0;min-height:48px;padding:10px 20px;border:0;border-radius:999px;background:${ROED};color:#fff;font:600 17px/1.2 'Source Sans 3',system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.cert button:hover{background:#962A1D}
.cert .cert-luk{background:none;color:${PAPIR};box-shadow:inset 0 0 0 1.5px ${PAPIR}}.cert .cert-luk:hover{background:rgba(251,248,241,.14)}
.cert :is(button,input):focus-visible{outline:3px solid #fff;outline-offset:3px}
@keyframes cert-ind{from{opacity:0}}
@media(prefers-reduced-motion:reduce){.cert{animation:none}}
@media print{.cert{position:static;background:none}.cert-bund{display:none}.cert canvas{width:100%;box-shadow:none}}`;
  let lag = null, stop = null;

  const hentFaelles = () => typeof SpilFaelles !== 'undefined' ? Promise.resolve() : new Promise((ok, nej) => { const s = document.createElement('script'); s.src = `${rod}spil-faelles.js?v=${V_FAELLES}`; s.onload = ok; s.onerror = nej; document.head.append(s); });
  const midt = (c, s, y, font, farve, bred, spatie = 0) => { // tekst på midten, som skrumper, hvis den er for bred
    c.font = font; c.fillStyle = farve; c.textAlign = 'center'; let maal = c.measureText(s).width + spatie * s.length;
    c.save(); c.translate(W / 2, y); if (bred && maal > bred) c.scale(bred / maal, bred / maal);
    if (!spatie) c.fillText(s, 0, 0); else { c.textAlign = 'left'; let x = -maal / 2 + spatie / 2; for (const b of s) { c.fillText(b, x, 0); x += c.measureText(b).width + spatie; } }
    c.restore();
  };
  const bryd = (c, ord, bred) => { const ud = ['']; for (const o of ord) { const p = ud[ud.length - 1] + (ud[ud.length - 1] ? ' ' : '') + o; if (c.measureText(p).width > bred && ud[ud.length - 1]) ud.push(o); else ud[ud.length - 1] = p; } return ud; };
  const brudt = (c, s, y, font, farve, bred, linje) => { c.font = font; const ord = s.split(' '); let ud = bryd(c, ord, bred); for (let b = bred - 20; b > 200; b -= 20) { const n = bryd(c, ord, b); if (n.length > ud.length) break; ud = n; } ud.forEach((l, i) => midt(c, l, y + i * linje, font, farve)); return y + ud.length * linje; }; // linjerne bliver nogenlunde lige lange

  // Alt det, der står stille: papiret, rammen, teksten og æblerne
  function papir(t, navn, aebler, hvem, B, sprog) {
    const k = document.createElement('canvas'); k.width = W; k.height = H; const c = k.getContext('2d');
    c.fillStyle = PAPIR; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(W / 2, H * .45, 300, W / 2, H / 2, 1050); g.addColorStop(0, 'rgba(239,230,211,0)'); g.addColorStop(1, 'rgba(226,212,182,.75)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const ramme = (d, hul) => { c.beginPath(); c.moveTo(d + 40, d); c.lineTo(W / 2 - hul, d); c.moveTo(W / 2 + hul, d); c.lineTo(W - d - 40, d); c.moveTo(W - d, d + 40); c.lineTo(W - d, H - d - 40); c.moveTo(W - d - 40, H - d); c.lineTo(d + 40, H - d); c.moveTo(d, H - d - 40); c.lineTo(d, d + 40); c.stroke(); };
    c.strokeStyle = GROEN; c.lineWidth = 6; ramme(46, 96); c.strokeStyle = ROED; c.lineWidth = 2; ramme(64, 96);
    // et æble midt på rammen foroven, og små blade i hjørnerne
    c.drawImage(B.roed, W / 2 - 84, 22, 84, 84); c.drawImage(B.groen, W / 2, 22, 84, 84);
    for (const [x, y, v] of [[64, 64, 0], [W - 64, 64, 1], [W - 64, H - 64, 2], [64, H - 64, 3]]) { c.save(); c.translate(x, y); c.translate(-9, -9); c.rotate(v * Math.PI / 2); c.fillStyle = '#3F6A2C'; for (const r of [.25, 1.32]) { c.save(); c.rotate(r); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(26, -16, 54, 0); c.quadraticCurveTo(26, 16, 0, 0); c.fill(); c.restore(); } c.fillStyle = ROED; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.restore(); }
    midt(c, t.univers.toUpperCase(), 196, `600 27px ${SANS}`, '#2F5A3A', 900, 5);
    midt(c, t.titel, 356, `600 156px ${SERIF}`, GROEN, 940);
    c.fillStyle = ROED; c.fillRect(W / 2 - 60, 404, 120, 3);
    let y = 500;
    if (navn) { midt(c, t.l1, y, `400 40px ${SANS}`, '#1B2A2E', 940); y += 118; midt(c, navn, y, `600 96px ${SERIF}`, ROED, 940); y += 86; }
    else { midt(c, t.l1 + ' ' + t.du, y + 24, `400 40px ${SANS}`, '#1B2A2E', 940); y += 92; }
    midt(c, t.l2(navn), y, `400 40px ${SANS}`, '#1B2A2E', 940); y += 124;
    midt(c, t.stor, y, `600 112px ${SERIF}`, GROEN, 960); y += navn ? 84 : 104;
    y = brudt(c, t.alle(aebler), y, `400 31px ${SANS}`, '#4A5A5E', 760, 42) + 6;
    // æblerne, man har samlet: højst 12 i en række
    const n = Math.max(1, Math.min(24, aebler)), s = 44, pr = Math.min(12, n);
    for (let i = 0; i < n; i++) { const r = Math.floor(i / 12), iR = i % 12, antal = r === Math.floor((n - 1) / 12) ? n - r * 12 : pr; c.drawImage(B[(i + (hvem === 'l' ? 1 : 0)) % 3 === 1 ? 'groen' : 'roed'], W / 2 - antal * s / 2 + iR * s, y + r * (s + 2), s, s); }
    // underskrifter og dato mellem de to
    const by = 1392; c.strokeStyle = '#B9AD92'; c.lineWidth = 2;
    for (const [x, navnet] of [[W / 2 - 116, 'Askør'], [W / 2 + 116, 'Lilleør']]) { c.save(); c.translate(x, by); c.rotate(-.05); c.font = `italic 600 50px ${SANS}`; c.fillStyle = GROEN; c.textAlign = 'center'; c.fillText(navnet, 0, -12); c.restore(); c.beginPath(); c.moveTo(x - 90, by + 8); c.lineTo(x + 90, by + 8); c.stroke(); }
    midt(c, t.sted(new Date().toLocaleDateString(sprog, { day: 'numeric', month: 'long', year: 'numeric' })), by + 62, `400 27px ${SANS}`, '#4A5A5E', 420);
    return k;
  }

  function vis({ hvem = 'a', aebler = 8, sprog } = {}) {
    luk(); sprog = T[sprog] ? sprog : T[document.documentElement.lang] ? document.documentElement.lang : 'da'; const t = T[sprog], foer = document.activeElement;
    if (!document.getElementById('cert-css')) { const s = document.createElement('style'); s.id = 'cert-css'; s.textContent = CSS; document.head.append(s); }
    lag = document.createElement('div'); lag.className = 'cert'; lag.setAttribute('role', 'dialog'); lag.setAttribute('aria-modal', 'true'); lag.setAttribute('aria-label', t.titel);
    const ler = document.createElement('canvas'); ler.width = W; ler.height = H; ler.setAttribute('role', 'img');
    const bund = document.createElement('div'); bund.className = 'cert-bund';
    const felt = document.createElement('input'); felt.type = 'text'; felt.maxLength = 22; felt.placeholder = t.navn; felt.setAttribute('aria-label', t.navn); felt.autocomplete = 'off'; felt.spellcheck = false;
    const gem = document.createElement('button'); gem.type = 'button'; gem.textContent = t.gem;
    const lukK = document.createElement('button'); lukK.type = 'button'; lukK.className = 'cert-luk'; lukK.textContent = t.luk;
    bund.append(felt, gem, lukK); lag.append(ler, bund); document.body.append(lag);
    let koerer = true, ark = null, figurer = null;
    const tast = e => { if (e.key === 'Escape') luk(); };
    stop = () => { koerer = false; removeEventListener('keydown', tast); if (foer && foer.focus) foer.focus({ preventScroll: true }); };
    addEventListener('keydown', tast); lukK.onclick = luk; lukK.focus({ preventScroll: true });
    return hentFaelles().then(() => Promise.all([SpilFaelles.hent(['askoer', 'lilleoer', 'roed', 'groen']), document.fonts.load(`600 100px ${SERIF}`), document.fonts.load(`400 40px ${SANS}`), document.fonts.load(`italic 600 50px ${SANS}`)])).then(() => {
      if (!koerer) return;
      const { B, figur, rolig } = SpilFaelles, c = ler.getContext('2d'), a = figur('a'), l = figur('l'); a.ben = l.ben = true; figurer = [a, l];
      const ny = () => { const navn = felt.value.trim(); ark = papir(t, navn, aebler, hvem, B, sprog); ler.setAttribute('aria-label', [t.titel + '.', t.l1, navn || t.du, t.l2(navn), t.stor + '.', t.alle(aebler)].join(' ')); };
      const tegn = (glade) => { c.drawImage(ark, 0, 0); if (glade) for (const g of figurer) { g.glad = .5; g.stor = true; g.hop = 0; g.luk = 0; g.mund = 1; } a.tegn(c, 232, 1338, .30); l.tegn(c, W - 232, 1340, .32); };
      felt.oninput = ny; ny();
      gem.onclick = () => { tegn(true); ler.toBlob(b => { const u = URL.createObjectURL(b), k = document.createElement('a'); k.href = u; k.download = t.fil + '.png'; document.body.append(k); k.click(); k.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }, 'image/png'); };
      let sidst = performance.now(), ur = 0, naeste = .6;
      const loekke = n => {
        if (!koerer) return; requestAnimationFrame(loekke); const dt = Math.min(.05, (n - sidst) / 1000); sidst = n; if (document.hidden) return; ur += dt;
        if (!rolig && ur > naeste) { const g = Math.random() < .6 ? (hvem === 'l' ? l : a) : (hvem === 'l' ? a : l); if (Math.random() < .5) g.jubel(true, 1.1); else g.vink = 1.6; naeste = ur + 1.4 + Math.random() * 2.2; }
        a.kig = [.5, -.2]; l.kig = [-.5, -.2]; a.trin(dt); l.trin(dt); tegn(false);
      };
      a.jubel(true, 1.4); l.jubel(true, 1.4); requestAnimationFrame(loekke);
    });
  }
  function luk() { if (stop) stop(); stop = null; if (lag) lag.remove(); lag = null; }
  return { vis, luk };
})();
