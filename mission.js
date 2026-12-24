// Universet: leddet mellem en mission og kortet (univers.html). Hentes i <head> på alle spil og missioner.
// Aftalen står i HANDOVER.md under "Askør og Lilleørs univers". Intet bliver gemt på enheden.
const Mission = (() => {
  const NAVN = { da: 'Askør og Lilleørs univers', en: 'Askør and Lilleør’s world', de: 'Die Welt von Askør und Lilleør' }; // universets navn står kun her
  const q = new URLSearchParams(location.search), til = q.has('univers'), sprog = document.documentElement.lang || 'da';
  const hvem = q.get('hvem') === 'l' ? 'l' : 'a';
  // Spillene findes kun inde i universet (Lucas, 24. dec 2026). Åbner nogen en mission for sig selv, fx fra et gammelt link, kommer de til kortet.
  if (!til && !q.has('proeve')) location.replace('univers.html');
  if (til) document.documentElement.classList.add('i-univers');
  const T = {
    da: { start: 'Start', kort: 'Tilbage til kortet', igen: 'Prøv igen', vidste: 'Vidste du?', kilde: 'Kilde', aebler: n => `${n} af 3 æbler` },
    en: { start: 'Start', kort: 'Back to the map', igen: 'Try again', vidste: 'Did you know?', kilde: 'Source', aebler: n => `${n} of 3 apples` },
    de: { start: 'Start', kort: 'Zurück zur Karte', igen: 'Noch einmal', vidste: 'Schon gewusst?', kilde: 'Quelle', aebler: n => `${n} von 3 Äpfeln` }
  }, t = T[sprog] || T.da;
  const rod = document.currentScript.src.replace(/mission\.js.*/, '');
  const el = (navn, kl, tekst) => { const e = document.createElement(navn); if (kl) e.className = kl; if (tekst) e.textContent = tekst; return e; };
  let boks = null, navn = '';

  // Besked til kortet. Uden for en ramme er der intet kort at sende til, så "luk" går til kortets side.
  function send(type, ekstra) {
    if (!til) return;
    if (parent !== window) parent.postMessage({ univers: 1, mission: navn, type, ...ekstra }, location.origin === 'null' ? '*' : location.origin); // 'null': en forhåndsvisning i en lukket ramme har ingen adresse at sende til
    else if (type === 'luk') location.href = 'univers.html';
  }

  // Kaldes, så snart missionens kode kører: panelet får universets knapper med det samme, også mens billederne hentes. start(hvem) sætter missionen i gang.
  function forbered(b, start) {
    if (boks) return; boks = b; navn = b.dataset.mission || '';
    if (til) {
      const valg = b.querySelector('.spil-valg'), sp = b.querySelector('.spil-hvem');
      if (valg) { const k = el('button', 'spil-knap spil-startknap', t.start); k.type = 'button'; k.onclick = () => start(hvem); valg.replaceWith(k); if (sp) sp.remove(); }
      b.querySelectorAll('a[href$="univers.html"]').forEach(a => { const k = el('button', a.className, t.kort); k.type = 'button'; k.classList.add('spil-tilkort'); k.onclick = () => send('luk'); a.replaceWith(k); });
      const skift = b.querySelector('.spil-skift'); if (skift) skift.remove();
      // på slutskærmen er vejen tilbage til kortet det vigtigste
      const slut = b.querySelector('.spil-slut'), igen = slut && slut.querySelector('.spil-igen'), kort = slut && slut.querySelector('.spil-tilkort');
      if (igen && kort) { igen.textContent = t.igen; igen.classList.add('lys'); kort.className = 'spil-knap spil-tilkort'; igen.after(kort); const lev = slut.querySelector('.spil-raekke'); if (lev && kort.parentNode !== lev) lev.append(kort); }
    }
  }
  // Kaldes, når missionen er hentet
  function klar(b, start) { forbered(b, start); send('klar'); }

  // Slutskærmen: 1 til 3 æbler og en "Vidste du?" med kilde. kilde = [navn, adresse].
  function slut({ aebler, fakta, kilde }) {
    const p = boks.querySelector('.spil-slut'), n = Math.max(1, Math.min(3, Math.round(aebler || 1)));
    p.querySelectorAll('.spil-aebler,.spil-vidste').forEach(e => e.remove());
    const r = el('div', 'spil-aebler'); r.setAttribute('role', 'img'); r.setAttribute('aria-label', t.aebler(n));
    for (let i = 0; i < 3; i++) { const b = new Image(160, 160); b.src = rod + 'images/spil/' + (hvem === 'l' && til ? 'groen' : 'roed') + '.webp?v=1'; b.alt = ''; if (i >= n) b.className = 'tom'; else b.style.animationDelay = (.25 + i * .28) + 's'; r.append(b); }
    p.querySelector('h2').after(r);
    const gl = p.querySelector('.spil-fakta'); if (gl) gl.hidden = true;
    if (fakta) {
      const v = el('p', 'spil-vidste'); v.append(el('b', '', t.vidste), ' ', fakta);
      if (kilde) { const a = el('a', '', kilde[0]); a.href = kilde[1]; a.target = '_blank'; a.rel = 'noopener'; v.append(el('span', 'spil-kilde', t.kilde + ': ')); v.lastChild.append(a); }
      p.querySelector('.spil-raekke').before(v);
    }
    send('resultat', { aebler: n });
    return n;
  }

  // ---------- Musik: en lille melodi, lavet på stedet og spillet i ring.
  // mel og bas er toner med mellemrum imellem, én pr. ottendedel: "c4", "f#5", "." holder tonen, "-" er pause.
  const HALV = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, h: 11, b: 11 };
  const hz = s => { const m = /^([a-h])(#?)(\d)$/.exec(s); return m ? 440 * 2 ** ((HALV[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12) : 0; };
  const spor = s => { const ud = []; let sidst = null; for (const x of s.trim().split(/\s+/)) { if (x === '.') { if (sidst) sidst[1]++; ud.push(null); } else ud.push(sidst = [hz(x), 1]); } return ud; };
  function musik(hentAc, erStille) {
    let m = null, trin = 0, naeste = 0, ur = 0;
    const tone = (ac, f, n, l, v, type) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .02); g.gain.setValueAtTime(v, n + l * .55); g.gain.exponentialRampToValueAtTime(.0004, n + l); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + l + .03); };
    const tik = () => {
      const ac = hentAc(); if (!m || !ac || ac.state !== 'running') return;
      if (erStille() || document.hidden) { naeste = 0; return; }
      if (naeste < ac.currentTime) naeste = ac.currentTime + .06;
      while (naeste < ac.currentTime + .3) {
        for (const [s, v, type] of [[m.mel, .034, 'triangle'], [m.bas, .05, 'sine']]) { const x = s[trin % s.length]; if (x && x[0]) tone(ac, x[0], naeste, x[1] * m.trin * .96, v * (m.styrke || 1), type); }
        naeste += m.trin; trin++;
      }
    };
    return {
      start(melodi) { m = { mel: spor(melodi.mel), bas: spor(melodi.bas || '-'), trin: 30 / (melodi.bpm || 100), styrke: melodi.styrke }; trin = 0; naeste = 0; clearInterval(ur); ur = setInterval(tik, 90); },
      stop() { clearInterval(ur); m = null; }
    };
  }

  return { til, hvem, lyd: q.get('lyd') !== '0', sprog, navn: NAVN[sprog] || NAVN.da, tekst: t, forbered, klar, slut, send, musik };
})();
