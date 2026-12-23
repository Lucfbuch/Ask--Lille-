// Fælles for "Sejl til Bandholm" (faergespil.js) og "Find vættelys" (vaettelysspil.js): figurerne, lyden, panelerne og uret.
// Æblespillet har sin egen kode i aeblespil.js. Beskrivelse i HANDOVER.md. Intet bliver gemt på enheden.
const SpilFaelles = (() => {
  const RIG = {"a":{"lag":{"hoved":[0,0,322,269,72,40],"benV":[324,0,115,233,166,860],"benH":[441,0,117,233,388,860],"arm":[560,0,84,232,540,526],"krop":[0,271,205,211,184,500],"vink":[207,271,129,158,-2,456],"blad":[338,271,130,63,102,-2]},"h":1318,"akse":393,"skulder":[592,600],"haand":[640,925],"vinkled":[222,640],"hofte":885,"knae":1085,"saal":1312,"hals":[395,560],"blad":[352,56],"ojne":[[[285.1,392.1],[286.5,379.1],[293.2,364.3],[304.0,356.2],[316.2,354.8],[328.3,359.7],[336.4,371.0],[340.2,385.0],[331.0,388.8],[309.4,389.9]],[[430.4,366.7],[431.4,353.5],[437.7,338.6],[445.8,329.2],[456.6,325.1],[468.7,329.2],[476.8,340.0],[481.1,350.5],[466.0,353.5],[449.8,360.7],[439.0,367.8]]],"iris":[[321.6,374.2,17.5],[456.6,343.5,19]],"mund":[[313.5,438.0],[331.0,448.0],[358.0,456.9],[385.0,457.9],[412.0,453.4],[439.0,445.3],[466.0,429.1],[487.6,406.6]],"hud":"#dc9a78"},"l":{"lag":{"hoved":[0,0,302,249,-2,18],"benV":[304,0,110,220,98,804],"benH":[416,0,109,220,312,804],"arm":[527,0,93,206,438,510],"krop":[0,251,192,190,132,464],"vink":[194,251,108,157,460,392],"fletH":[304,251,50,132,428,386],"fletV":[356,251,63,127,68,392],"blad":[421,251,134,80,8,-2]},"h":1239,"akse":318.2,"skulder":[490.2,575.6],"haand":[552.2,859.9],"vinkled":[485.5,585],"hofte":819,"knae":1024.9,"saal":1230.8,"hals":[318.2,505.4],"blad":[264.4,49.1],"ojne":[[[215.0,348.0],[216.6,335.1],[224.5,324.0],[235.5,315.5],[248.2,314.6],[259.2,320.9],[267.1,333.5],[270.0,345.5],[251.3,347.1],[232.4,346.8]],[[354.0,330.0],[354.9,316.1],[358.7,301.9],[368.2,293.4],[384.0,291.8],[396.6,298.8],[405.5,309.8],[407.4,316.4],[390.3,318.3],[371.4,324.0]]],"iris":[[254.5,332.6,14.5],[390.3,306.0,14.5]],"mund":[[247.5,399.8],[267.1,407.7],[289.2,412.8],[311.3,413.4],[333.5,410.9],[355.6,403.0],[377.7,388.8],[395.1,373.6]],"hud":"#e0a07c","fletV":[146.2,403.6],"fletH":[479.7,397.8]}};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, glid = x => x * x * (3 - 2 * x), r = (a, b) => a + Math.random() * (b - a), valg = l => l[Math.floor(Math.random() * l.length)];
  const rolig = matchMedia('(prefers-reduced-motion:reduce)').matches, sprog = document.documentElement.lang, rod = document.currentScript.src.replace(/spil-faelles\.js.*/, 'images/spil/');
  const B = {}, NYT = { askoer: 2, lilleoer: 2 }; // billeder, der er lavet om siden første udgave (næserne, 23. dec 2026)
  const hent = (navne, v = 1) => Promise.all(navne.map(n => new Promise((ok, nej) => { const i = B[n.split('/').pop()] = new Image(); i.onload = ok; i.onerror = nej; i.src = rod + n + '.webp?v=' + (NYT[n] || v); })));

  // Billeder, der først skal bruges senere i missionen. De hentes, når startskærmen står der. Går det galt, prøves der én gang til, og ellers bliver billedet tomt.
  const hentSenere = (navne, v) => Promise.all(navne.map(n => hent([n], v).catch(() => hent([n], v)).catch(() => { const k = document.createElement('canvas'); k.width = k.height = 1; B[n.split('/').pop()] = k; })));

  // ---------- Askør og Lilleør fra livet og op
  // Tøj til en mission: krop og arme malet om (kilde: project-files spilunivers/kilde/toej/). Aldrig hat eller hjelm: de beholder æblet på hovedet (Lucas, 23. dec 2026). Missionen henter 'toej/askoer-<navn>' og 'toej/lilleoer-<navn>' og sætter S.fig.a.toej = S.fig.l.toej = '<navn>'.
  const V_TOEJ = 2; // tæl op, når billederne i images/spil/toej/ ændres
  const TOEJ = {"brand":{"a":{"krop":[0,0,410,422,184,500],"arm":[414,0,168,464,540,526],"vink":[586,0,258,316,-2,456],"skulder":["#34405c","#1c2334"]},"l":{"krop":[0,0,384,380,132,464],"arm":[388,0,186,412,438,510],"vink":[578,0,216,314,460,392],"skulder":["#34405c","#1c2334"]}},"regn":{"a":{"krop":[0,0,410,422,184,500],"arm":[414,0,168,464,540,526],"vink":[586,0,258,316,-2,456],"skulder":["#dca71e","#b87f0f"]},"l":{"krop":[0,0,384,380,132,464],"arm":[388,0,186,412,438,510],"vink":[578,0,216,314,460,392],"skulder":["#dca71e","#b87f0f"]}},"kaptajn":{"a":{"krop":[0,0,410,422,184,500],"arm":[414,0,168,464,540,526],"vink":[586,0,258,316,-2,456],"skulder":["#202a4d","#111830"]},"l":{"krop":[0,0,384,380,132,464],"arm":[388,0,186,412,438,510],"vink":[578,0,216,314,460,392],"skulder":["#202a4d","#111830"]}},"nisse":{"a":{"krop":[0,0,410,422,184,500],"arm":[414,0,168,464,540,526],"vink":[586,0,258,316,-2,456],"skulder":["#ac1f1e","#7e1214"]},"l":{"krop":[0,0,384,380,132,464],"arm":[388,0,186,412,438,510],"vink":[578,0,216,314,460,392],"skulder":["#ac1f1e","#7e1214"]}}};
  const fjeder = (o, n, maal, stiv, daemp, dt) => { const v = n + 'v'; o[v] = (o[v] || 0) + ((maal - o[n]) * stiv - (o[v] || 0) * daemp) * dt; o[n] += o[v] * dt; };
  const formOeje = p => { const q = new Path2D(), n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; q.moveTo(...m(p[n - 1], p[0])); for (let i = 0; i < n; i++) q.quadraticCurveTo(...p[i], ...m(p[i], p[(i + 1) % n])); return q; };
  for (const R of Object.values(RIG)) { R.form = R.ojne.map(formOeje); R.ramme = R.ojne.map(p => { const x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; }); }
  function figur(navn) {
    const R = RIG[navn], ark = navn === 'a' ? 'askoer' : 'lilleoer';
    const g = { navn, tid: r(0, 9), hoved: 0, blad: 0, flet: 0, hop: 0, hopv: 0, ix: 0, iy: 0, luk: 0, mund: 0, blink: r(1, 4), lukker: 0, glad: 0, stor: false, oer: 0, kast: 0, kig: [0, 0], vink: 0, ben: false, toej: null, snak: 0, gysT: 0, laen: 0, haeld: 0, klem: 0, greb: null, haand: [[...R.haand], [2 * R.akse - R.haand[0], R.haand[1]]], sted: null }; // ben: tegn også benene (oversigten)
    let c;
    const paa = () => g.toej && B[ark + '-' + g.toej] && TOEJ[g.toej][navn];
    const lag = n => { const t = paa(); if (t && t[n]) return c.drawImage(B[ark + '-' + g.toej], ...t[n].slice(0, 4), t[n][4], t[n][5], t[n][2], t[n][3]); const [x, y, w, h, X, Y] = R.lag[n]; c.drawImage(B[ark], x, y, w, h, X, Y, w * 2, h * 2); };
    const om = (x, y, rot, f) => { c.save(); c.translate(x, y); c.rotate(rot); c.translate(-x, -y); f(); c.restore(); };
    function arm(mx, my, spejl, lang) {
      const [sx, sy] = R.skulder, [hx, hy] = R.haand, k0 = Math.atan2(hy - sy, hx - sx), l0 = Math.hypot(hx - sx, hy - sy), sp = 2 * R.akse + (navn === 'a' ? 20 : 4);
      const x = spejl ? sp - mx : mx, k1 = Math.atan2(my - sy, x - sx), l1 = Math.hypot(x - sx, my - sy);
      c.save(); if (spejl) { c.translate(sp, 0); c.scale(-1, 1); }
      const t = paa(); if (t && t.skulder) { const q = c.createRadialGradient(sx - 10, sy + 18, 4, sx - 2, sy + 32, 40); q.addColorStop(0, t.skulder[0]); q.addColorStop(1, t.skulder[1]); c.fillStyle = q; c.beginPath(); c.arc(sx - 2, sy + 32, 38, 0, 7); c.fill(); }
      c.translate(sx, sy); c.rotate(k1); c.scale(clamp(l1 / l0, lang ? .5 : .72, lang ? 1.3 : 1.08), 1); c.rotate(-k0); c.translate(-sx, -sy); lag('arm'); c.restore();
    }
    function ansigt() {
      R.ojne.forEach((p, i) => {
        const [x0, y0, x1, y1] = R.ramme[i], ir = R.iris[i][2] * (g.gysT > 0 ? .76 : 1), cx = (x0 + x1) / 2 + g.ix * (x1 - x0) * .20, cy = (y0 + y1) / 2 + 1 + g.iy * (y1 - y0) * .17;
        c.save(); c.clip(R.form[i]);
        if (g.oer > 0) { // helt ør: øjnene kører rundt
          c.strokeStyle = '#3a1d10'; c.lineWidth = 5; c.beginPath(); const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; for (let k = 0; k < 34; k++) { const v = k * .42 + g.tid * 9 * (i ? 1 : -1), l = k * .72; c.lineTo(mx + Math.cos(v) * l, my + Math.sin(v) * l); } c.stroke(); c.restore(); return;
        }
        const q = c.createRadialGradient(cx, cy + ir * .3, ir * .2, cx, cy, ir); q.addColorStop(0, '#24110a'); q.addColorStop(.5, '#3a1d10'); q.addColorStop(.85, '#5b3018'); q.addColorStop(1, '#1d0d07');
        c.fillStyle = q; c.beginPath(); c.arc(cx, cy, ir, 0, 7); c.fill(); c.fillStyle = '#0a0504'; c.beginPath(); c.arc(cx, cy, ir * .5, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(cx - ir * .34, cy - ir * .36, ir * .25, 0, 7); c.fill();
        const lu = Math.max(g.luk, g.glad > .55 && g.stor ? 1 : 0);
        if (lu > .03) { c.fillStyle = R.hud; c.fillRect(x0 - 4, y0 - 4, x1 - x0 + 8, (y1 - y0 + 8) * lu); }
        c.restore();
        if (lu > .6) { c.strokeStyle = 'rgba(60,26,16,.9)'; c.lineWidth = 4.5; c.lineCap = 'round'; const a = p[0], b = p.reduce((m, q) => q[0] > m[0] ? q : m), op = g.stor && g.glad > 0 ? -24 : 9; c.beginPath(); c.moveTo(a[0] + 2, a[1] - 5); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + op, b[0] - 3, b[1] - 5); c.stroke(); }
      });
      if (g.mund > .04) {
        const p = R.mund, n = p.length - 1, ned = g.mund * 44, a = p[1], b = p[n - 1], m = p[Math.round(n / 2)];
        const top = () => { c.moveTo(...a); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(...b); };
        c.save(); c.beginPath(); top(); c.bezierCurveTo(b[0] - 12, b[1] + ned, m[0] + 34, m[1] + ned * 1.25, m[0] - 4, m[1] + ned * 1.2); c.bezierCurveTo(m[0] - 40, m[1] + ned * 1.15, a[0] + 6, a[1] + ned * .75, a[0], a[1]); c.closePath();
        c.fillStyle = '#5a1518'; c.fill(); c.save(); c.clip(); c.fillStyle = '#d9716a'; c.beginPath(); c.ellipse(m[0] - 2, m[1] + ned * 1.25, 38, ned * .55, -.08, 0, 7); c.fill();
        c.strokeStyle = '#fbf3e6'; c.lineWidth = 9 * Math.min(1, g.mund * 1.6); c.beginPath(); top(); c.stroke(); c.restore(); c.strokeStyle = 'rgba(110,36,28,.85)'; c.lineWidth = 3; c.stroke(); c.restore();
      }
    }
    // ---------- Levende led (prøve, dec 2026). Slås til med g.led = true. Samme billeder som før, men armene har albuer, benene knæ,
    // og kroppen kan flytte vægten. Bevægelserne er små "klip" (jubel, gys, gang, vink, peg), som lægges oven på hvilen.
    // Hænder regnes fra egen skulder: x udad fra kroppen, y nedad, i tegningens mål. Fødder: x udad, y opad, drejning.
    const L = (() => {
      const [sx, sy] = R.skulder, [hx, hy] = R.haand, arm = Math.hypot(hx - sx, hy - sy), sp = 2 * R.akse + (navn === 'a' ? 20 : 4), H = R.haand_aaben = navn === 'a'
        ? { led: [98, 622], ret: -1.72, spejl: true, form: [[-6, 452], [172, 452], [172, 598], [44, 640], [-6, 640]], aerme: .80 }
        : { led: [600, 560], ret: -1.5, spejl: false, form: [[505, 390], [680, 390], [680, 552], [540, 546], [505, 540]], aerme: .75 };
      const ben = ['benV', 'benH'].map(n => { const [, , w, h, X, Y] = R.lag[n]; return { n, cx: X + w, top: Y, bund: Y + h * 2 }; });
      return { sx, sy, arm, sp, k0: Math.atan2(hy - sy, hx - sx), hvil: [hx - sx, hy - sy - 16], H, ben, over: arm * .43 };
    })();
    const nul = () => ({ px: 0, py: 0, rk: 0, rh: 0, sq: 0, h: [[...L.hvil], [...L.hvil]], aab: [0, 0], f: [[0, 0, 0], [0, 0, 0]] });
    const P = nul(), V = {}; // den stilling, der tegnes, og fjedrenes fart
    let klip = null, gang = 0, gangF = 0, pjat = r(3, 6), pjatT = 0, pjatN = 0, boej = [1, 1];
    g.led = false; g.gang = 0; g.peg = null; g.hold = false; // gang: -1..1 (løb ud over 1,3). peg: [x, y] på skærmen. hold: en hånd på æblet
    g.spil = (n, o = {}) => { klip = { n, t: 0, ...o }; };
    function maalStilling(dt) {
      const M = nul(), t = g.tid, [rx, ry] = L.hvil;
      if (!rolig) { // hvile: vægten vandrer fra ben til ben, armene dingler lidt hver for sig
        const w = Math.sin(t * .55) + .35 * Math.sin(t * 1.3 + 2); M.px = w * 9; M.rk = -w * .012;
        M.h[0] = [rx + Math.sin(t * 1.5) * 6, ry + Math.cos(t * 1.1) * 5]; M.h[1] = [rx + Math.sin(t * 1.3 + 2) * 6, ry + Math.cos(t * 1.2 + 1) * 5];
        if ((pjat -= dt) < 0) { pjat = r(4, 8); pjatT = 1.6; pjatN = Math.floor(Math.random() * 3); }
        if (pjatT > 0 && !klip && !g.gang) { pjatT -= dt; const u = Math.sin(clamp(pjatT / 1.6, 0, 1) * Math.PI);
          if (pjatN === 0) { M.f[0][2] = -u * .22; M.f[1][2] = u * .22; M.py -= u * 6; M.rk += u * .02; } // vipper på hælene
          else if (pjatN === 1) { M.h[1] = [lerp(rx, 18, u), lerp(ry, 222, u)]; M.px += u * 16; M.rk -= u * .035; M.f[0][1] = u * 10; M.f[0][2] = u * .12; } // hånden i siden
          else { M.py += Math.sin(u * Math.PI * 2) * 14; M.h[0][1] -= u * 26; M.h[1][1] -= u * 26; } } // lille gyng i knæene
      }
      // gang: vralter fra side til side, løfter fødderne og svinger armene modsat
      gang = lerp(gang, g.gang, Math.min(1, dt * 8));
      if (Math.abs(gang) > .03) {
        const a = Math.min(1.6, Math.abs(gang)), ret = Math.sign(gang), loeb = clamp((a - 1) * 2.5, 0, 1); gangF += dt * (5.6 + a * 4.4); const si = Math.sin(gangF), co = Math.cos(gangF), u = Math.min(1, a * 1.6);
        M.px += -si * 15 * u; M.py += (-Math.abs(co) * 9 + 5) * u; M.rk += (ret * (.05 + .07 * loeb) + si * .04) * u; M.rh -= si * .03 * u;
        [0, 1].forEach(i => { const op = Math.max(0, i ? -si : si), sd = i ? -1 : 1; M.f[i] = [co * sd * ret * 12 * u * (i ? -1 : 1), op * (52 + 30 * loeb) * u, op * .2 * ret * sd * u];
          const sv = (i ? si : -si) * u; M.h[i] = [lerp(rx + 8, 96, loeb) + sv * 16, lerp(ry - 24 - Math.max(0, sv) * 78, 196 - sv * 74, loeb)]; });
      }
      if (g.hold) { const sdr = 1; M.h[sdr] = [-8, -392]; M.aab[sdr] = 1; M.rh += .03; } // den ene hånd holder på æblet
      if (g.vink > 0) { const i = navn === 'l' ? 0 : 1; M.h[i] = [132 + Math.sin(t * 9.5) * 44, -196 - Math.abs(Math.sin(t * 9.5)) * 14]; M.aab[i] = 1; M.rk += (i ? .03 : -.03); M.rh += (i ? -.04 : .04) + Math.sin(t * 9.5) * .012; M.px += i ? 8 : -8; }
      if (g.kast > 0) { const u = 1 - g.kast, op = u < .3 ? -glid(u / .3) * .5 : Math.sin(Math.min(1, (u - .3) * 1.9) * Math.PI); M.h[0] = [lerp(rx, 170, Math.max(0, op)) - Math.min(0, op) * 60, lerp(ry, -170, Math.max(0, op)) - Math.min(0, op) * -40]; M.rk += op * .07; M.aab[0] = op > .5 ? 1 : 0; M.h[1] = [rx + 40 * Math.abs(op), ry - 50 * Math.abs(op)]; }
      if (g.gysT > 0) { M.rk -= .07; M.py -= 12; M.h[0] = [122, -92]; M.h[1] = [112, -120]; M.aab = [1, 1]; M.f[1] = [14, 34, .22]; M.rh -= .04; }
      if (klip) { klip.t += dt; const k = klip, u = k.t;
        if (k.n === 'jubel') { // går ned i knæ, springer med armene i vejret, lander blødt, og bliver ved med at juble, så længe g.glad varer
          const ned = u < .16 ? glid(u / .16) : 0;
          if (ned) { M.py += ned * 58; M.sq = ned * .05; M.h[0] = [rx + 46, ry - 96]; M.h[1] = [rx + 46, ry - 96]; }
          else { if (!k.sat) { k.sat = true; if (!rolig) { g.hop = .01; g.hopv = k.stor ? 1080 : 760; } }
            const luft = g.hop > 0, v = u * (k.stor ? 15 : 0);
            M.h[0] = k.stor ? [128 + Math.sin(v) * 22, -282 + Math.cos(v) * 30] : [84, -272]; M.h[1] = k.stor ? [128 - Math.sin(v) * 22, -282 - Math.cos(v) * 30] : [26, 214]; M.aab = k.stor ? [1, 1] : [0, 0];
            if (luft) { M.f[0] = [26, 34, -.3]; M.f[1] = [26, 34, .3]; } else if (k.stor) { M.rk += Math.sin(u * 8) * .05; M.px += Math.sin(u * 8) * 14; if (!rolig && g.glad > .5 && u - (k.sidst || 0) > .42) { k.sidst = u; g.hop = .01; g.hopv = 520; } }
            if (g.glad <= 0 && !luft) klip = null; }
        } else if (k.n === 'op') { // dukker op (af en luge): kommer nedefra og strækker sig
          const v = clamp(u / .5, 0, 1); M.py += (1 - glid(v)) * 300; M.h[0] = [lerp(40, rx, v), lerp(60, ry, v)]; M.h[1] = [lerp(40, rx, v), lerp(60, ry, v)]; if (u > .9) klip = null;
        } else klip = null;
      }
      if (g.peg && g.sted) { const [x, y, s] = g.sted, dx = (g.peg[0] - x) / s, dy = (g.peg[1] - y) / s, i = dx > 0 ? 0 : 1, sd = i ? -1 : 1, ox = (i ? L.sp - L.sx : L.sx) - R.akse, oy = L.sy - R.hofte, l = Math.hypot(dx - ox, dy - oy) || 1; // peger med den arm, der er nærmest, den anden hånd i siden
        M.h[i] = [(dx - ox) / l * L.arm * 1.04 * sd, (dy - oy) / l * L.arm * 1.04]; M.h[1 - i] = [18, 222]; M.rk += sd * .05; M.px += sd * 12; }
      return M;
    }
    function ledTrin(dt) {
      const M = maalStilling(dt), fj = (o, n, m, k, d) => { const key = n; if (rolig) { o[n] = m; return; } const vv = V[key + (o.id || '')] || 0, a = (m - o[n]) * k - vv * d, v2 = vv + a * dt; V[key + (o.id || '')] = v2; o[n] += v2 * dt; };
      for (const n of ['px', 'py', 'rk', 'rh', 'sq']) fj(P, n, M[n], n === 'py' ? 260 : 150, n === 'py' ? 20 : 15);
      [0, 1].forEach(i => { const h = P.h[i], f = P.f[i]; h.id = 'h' + i; f.id = 'f' + i; const hk = klip || g.gysT > 0 ? 300 : 190, hd = klip || g.gysT > 0 ? 19 : 15; fj(h, 0, M.h[i][0], hk, hd); fj(h, 1, M.h[i][1], hk, hd); fj(f, 0, M.f[i][0], 380, 26); fj(f, 1, M.f[i][1], 380, 26); fj(f, 2, M.f[i][2], 300, 22); P.aab[i] = M.aab[i]; });
    }
    // En arm som en bøjelig slange: billedet skæres i skiver langs armen og lægges ud ad en bane skulder-albue-hånd med rund albue
    function armLed(i, T, kun) { // kun: 'for' tegner kun hånden og ærmets kant (når resten af armen ligger bag hovedet)
      const { sx, sy, arm, sp, k0, H } = L, spejl = i === 1, sk = T(spejl ? sp - sx : sx, sy), S0 = [spejl ? sp - sk[0] : sk[0], sk[1]];
      let hx, hy; const gr = g.greb && g.sted && g.greb[i];
      if (gr) { const [x, y, s] = g.sted, dx = (gr[0] - x) / s, dy = (gr[1] - y) / s + g.hop, co = Math.cos(-g.laen), si = Math.sin(-g.laen), fx = R.akse + dx * co - dy * si, fy = R.hofte + dx * si + dy * co; const o = g['gr' + i] || (g['gr' + i] = { x: fx, y: fy }); o.x = lerp(o.x, fx, .5); o.y = lerp(o.y, fy, .5); hx = spejl ? sp - o.x : o.x; hy = o.y; }
      else { g['gr' + i] = null; hx = S0[0] + P.h[i][0]; hy = S0[1] + P.h[i][1]; }
      // skulderen følger hånden lidt op
      const loeft = clamp((S0[1] - hy) / arm, 0, 1) * 16, S = [S0[0], S0[1] - loeft]; let dx = hx - S[0], dy = hy - S[1], d = Math.hypot(dx, dy) || 1; const maxl = arm * (gr || g.hold && i === 1 ? 1.3 : 1.1);
      if (d > maxl) { dx *= maxl / d; dy *= maxl / d; d = maxl; }
      const str = Math.max(1, d / arm), l1 = L.over * str, l2 = (arm - L.over) * str, dd = clamp(d, Math.abs(l1 - l2) + 2, l1 + l2), a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), ux = dx / d, uy = dy / d;
      const E1 = [S[0] + ux * a - uy * h, S[1] + uy * a + ux * h], E2 = [S[0] + ux * a + uy * h, S[1] + uy * a - ux * h], sc = e => e[0] * .5 + e[1]; // albuen vil udad og nedad
      if (sc(E1) - sc(E2) > 24) boej[i] = 1; else if (sc(E2) - sc(E1) > 24) boej[i] = -1; const E = boej[i] > 0 ? E1 : E2, Hd = [S[0] + dx, S[1] + dy];
      // banen: lige stykke, rund albue, lige stykke
      const rund = Math.min(l1 * .62, l2 * .5), A = [lerp(E[0], S[0], rund / l1), lerp(E[1], S[1], rund / l1)], Bp = [lerp(E[0], Hd[0], rund / l2), lerp(E[1], Hd[1], rund / l2)], pk = [S, A];
      for (let k = 1; k <= 8; k++) { const q = k / 8, w = 1 - q; pk.push([w * w * A[0] + 2 * w * q * E[0] + q * q * Bp[0], w * w * A[1] + 2 * w * q * E[1] + q * q * Bp[1]]); } pk.push(Hd);
      const ln = [0]; for (let k = 1; k < pk.length; k++) ln.push(ln[k - 1] + Math.hypot(pk[k][0] - pk[k - 1][0], pk[k][1] - pk[k - 1][1])); const tot = ln[ln.length - 1];
      const paa = u => { const s2 = u / arm * tot; let k = 1; while (k < pk.length - 1 && ln[k] < s2) k++; const a0 = pk[k - 1], b0 = pk[k], q = (s2 - ln[k - 1]) / (ln[k] - ln[k - 1] || 1); return [lerp(a0[0], b0[0], q), lerp(a0[1], b0[1], q), Math.atan2(b0[1] - a0[1], b0[0] - a0[0])]; };
      const cr = Math.cos(k0), sr = Math.sin(k0), aaben = P.aab[i] > .5, slut = aaben ? H.aerme : .74, N = 13;
      c.save(); if (spejl) { c.translate(sp, 0); c.scale(-1, 1); }
      if (aaben && kun !== 'bag') { const [wx, wy, wv] = paa(arm * (H.aerme - .05)); c.save(); c.translate(wx, wy); c.rotate(wv - H.ret * (H.spejl ? -1 : 1) + (H.spejl ? Math.PI : 0)); if (H.spejl) c.scale(-1, 1); c.rotate(0); c.translate(-H.led[0], -H.led[1]); c.beginPath(); H.form.forEach((q, k) => k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.clip(); const [x, y, w, hh, X, Y] = R.lag.vink; c.drawImage(B[ark], x, y, w, hh, X, Y, w * 2, hh * 2); c.restore(); }
      let forrige = null;
      for (let k = 0; k <= N; k++) {
        if (kun === 'for' && k < N - 1) { forrige = paa(k / N * slut * arm)[2]; continue; }
        const u0 = k / N * slut * arm, u1 = (k + 1) / N * slut * arm, sidste = k === N, um = sidste ? u0 : (u0 + u1) / 2, [x, y, v] = paa(Math.min(um, arm * (aaben ? H.aerme : 1)));
        const dv = forrige === null ? 0 : Math.abs(Math.atan2(Math.sin(v - forrige), Math.cos(v - forrige))), ov = 2 + 70 * dv; forrige = v;
        c.save(); c.translate(x, y); c.rotate(v); c.scale(str, 1); c.beginPath();
        if (k === 0) { c.rect(-70, -160, 70 + (u1 - um) + 1, 320); } else if (sidste) c.rect(-ov, -160, aaben ? ov + .5 : 400, 320); else c.rect(-(um - u0) - ov, -160, (u1 - u0) + ov + 1, 320);
        c.clip(); if (k === 0) { c.beginPath(); c.arc(8, 0, 66, 0, 7); c.rect(20, -160, 200, 320); c.clip(); } // rund skulder i stedet for ærmets spids
        c.rotate(-k0); c.translate(-(sx + cr * um), -(sy + sr * um));
        if (k === 0) { const t = paa2(); if (t && t.skulder) { const q = c.createRadialGradient(sx - 10, sy + 18, 4, sx - 2, sy + 32, 40); q.addColorStop(0, t.skulder[0]); q.addColorStop(1, t.skulder[1]); c.fillStyle = q; c.beginPath(); c.arc(sx - 2, sy + 32, 38, 0, 7); c.fill(); } }
        lag('arm'); c.restore();
      }
      c.restore();
    }
    const paa2 = () => paa();
    function benLed(i) {
      const b = L.ben[i], sd = i ? 1 : -1, f = P.f[i], top = b.top + P.py, hx = b.cx + P.px, ax = b.cx + sd * f[0], ay = R.knae - f[1], [x, y, w, h, X, Y] = R.lag[b.n], kn = (R.knae - Y) / 2, hh = Math.max(30, ay - top), sy = hh / (R.knae - Y), bred = 1 + clamp(1 - sy, -.1, .5) * .22;
      c.save(); c.translate(ax, ay); c.rotate(f[2]); c.translate(-b.cx, -R.knae); c.drawImage(B[ark], x, y + kn - 4, w, h - kn + 4, X, R.knae - 8, w * 2, (h - kn + 4) * 2); c.restore(); // støvlen
      c.save(); c.transform(bred, 0, (ax - hx) / hh, sy, hx, top); c.translate(-b.cx, -Y); c.drawImage(B[ark], x, y, w, kn + 5, X, Y, w * 2, (kn + 5) * 2); c.restore(); // buksebenet
    }
    function tegnLed(del) {
      const aand = rolig ? 0 : Math.sin(g.tid * 2.1) * 4.5, bx = R.akse + P.px, by = R.hofte + P.py, co = Math.cos(P.rk), si = Math.sin(P.rk), kx = 1 + P.sq, ky = 1 - P.sq * 1.4;
      const T = (x, y) => { const dx = (x - R.akse) * kx, dy = (y - R.hofte) * ky; return [bx + dx * co - dy * si, by + dx * si + dy * co]; };
      const holdBag = g.hold && !del && !(g.greb && g.greb[1]) && !klip && g.gysT <= 0 && P.h[1][1] < -250; // holder på æblet: armen går bag om hovedet, kun hånden ligger foran
      const ind = f => { c.save(); c.translate(bx, by); c.rotate(P.rk); c.scale(kx, ky); c.translate(-R.akse, -R.hofte); f(); c.restore(); };
      if (del !== 'arme') {
        if (g.ben) { benLed(0); benLed(1); }
        if (holdBag) { c.save(); c.translate(0, -aand * .8); armLed(1, T, 'bag'); c.restore(); }
        ind(() => {
          c.save(); c.translate(g.ix * 7, -aand + g.iy * 4);
          om(...R.hals, g.hoved + P.rh + Math.sin(g.tid * 1.3) * .012, () => { om(...R.blad, g.blad, () => lag('blad')); lag('hoved'); ansigt(); });
          c.restore();
          c.save(); c.translate(R.akse, R.hofte); c.scale(1 + aand * .0012, 1 + aand / (R.hofte - R.hals[1])); c.translate(-R.akse, -R.hofte); lag('krop'); c.restore();
          if (R.fletV) for (const [n, f] of [['fletV', 1], ['fletH', .9]]) om(...R[n], g.flet * f + g.hoved * .5 - P.rk * .8 + Math.sin(g.tid * 1.6 + f * 9) * .015, () => lag(n));
        });
      }
      if (del !== 'krop') { c.save(); c.translate(0, -aand * .8); armLed(0, T); armLed(1, T, holdBag ? 'for' : undefined); c.restore(); }
    }
    g.jubel = (stor = false, t = .7) => { g.glad = t; g.stor = stor; if (g.led) { if (!klip || klip.n !== 'jubel' || stor && !klip.stor || !g.hop && klip.t > .5) g.spil('jubel', { stor, sat: g.hop > 0 }); return; } if (!rolig && !g.hop) g.hopv = stor ? 900 : 560; };
    g.gys = (t = .7) => { g.gysT = t; if (!rolig && !g.hop) g.hopv = 430; }; // et lille sæt: store øjne og åben mund
    g.trin = dt => {
      g.tid += dt; g.oer = Math.max(0, g.oer - dt); g.glad = Math.max(0, g.glad - dt); g.kast = Math.max(0, g.kast - dt / .34); g.vink = Math.max(0, g.vink - dt); g.lukker = Math.max(0, g.lukker - dt); g.snak = Math.max(0, g.snak - dt); g.gysT = Math.max(0, g.gysT - dt);
      if ((g.blink -= dt) < 0) { g.blink = Math.random() < .2 ? .22 : r(1.8, 5); g.lukker = .15; }
      if (g.hop > 0 || g.hopv > 0) { g.hop += g.hopv * dt; g.hopv -= 4200 * dt; if (g.hop <= 0) { g.klemv = Math.min(g.klemv || 0, g.hopv * .0017); g.hop = g.hopv = 0; } }
      fjeder(g, 'klem', 0, 300, 14, dt); fjeder(g, 'laen', g.haeld + g.ix * .025 + (rolig ? 0 : Math.sin(g.tid * .9) * .013 + Math.sin(g.tid * .53 + 1) * .009), 60, 9, dt);
      const rok = g.oer > 0 ? Math.sin(g.tid * 5) * .22 : g.kig[0] * .09 + (rolig ? 0 : Math.sin(g.tid * .7) * .024) - (g.gysT > 0 ? .09 : 0);
      fjeder(g, 'hoved', rok, 120, 11, dt); fjeder(g, 'blad', Math.sin(g.tid * 1.9) * .06 - g.hopv * .0003, 150, 7, dt); fjeder(g, 'flet', -g.hoved * .8 - g.hopv * .0002, 90, 6.5, dt);
      g.luk = lerp(g.luk, g.lukker > 0 ? 1 : 0, Math.min(1, dt * 38)); g.mund = lerp(g.mund, g.glad > 0 ? Math.min(1, g.glad * 3) : g.oer > 0 ? .5 : g.gysT > 0 ? .7 : g.snak > 0 ? (rolig ? .28 : .1 + .5 * Math.max(0, Math.sin(g.tid * 14)) * (.55 + .45 * Math.sin(g.tid * 4.7))) : 0, Math.min(1, dt * (g.snak > 0 ? 24 : 15)));
      haender(dt); if (g.led) ledTrin(dt);
      const k = Math.min(1, dt * 10); g.ix = lerp(g.ix, g.kig[0], k); g.iy = lerp(g.iy, g.kig[1], k);
    };
    // Hænderne. g.greb = [[x, y] eller null, [x, y] eller null] på skærmen får dem til at række derhen (først den arm, der sidder til højre i billedet)
    function haender(dt) {
      const [hx, hy] = R.haand, side = 2 * R.akse - hx, op = g.kast > 0 ? Math.sin(Math.min(1, (1 - g.kast) * 1.5) * Math.PI) : g.glad > 0 && g.stor ? 1 : 0, stor = g.glad > 0 && g.stor;
      const sving = rolig ? 0 : Math.sin(g.tid * 1.5) * 9, loeft = Math.min(60, Math.abs(g.hopv) * .05) + (g.gysT > 0 ? 150 : 0), ud = (g.laenv || 0) * 260;
      const maal = [[lerp(hx, hx + 150, op) + sving - ud + (g.gysT > 0 ? 60 : 0), lerp(hy, 380, op) - loeft], [(stor ? side - 150 : side) + sving - ud - (g.gysT > 0 ? 60 : 0), (stor ? 380 : hy) - loeft]];
      g.rakt = [false, false];
      if (g.greb && g.sted) g.greb.forEach((p, i) => { if (!p) return; const [x, y, s] = g.sted, dx = (p[0] - x) / s, dy = (p[1] - y) / s + g.hop, co = Math.cos(-g.laen), si = Math.sin(-g.laen); maal[i] = [R.akse + dx * co - dy * si, R.hofte + dx * si + dy * co]; g.rakt[i] = true; });
      maal.forEach((m, i) => { const h = g.haand[i], o = g['hf' + i] || (g['hf' + i] = { x: h[0], y: h[1] }); if (g.kast > 0 || rolig) { o.x = m[0]; o.y = m[1]; o.xv = o.yv = 0; } else { fjeder(o, 'x', m[0], 170, 15, dt); fjeder(o, 'y', m[1], 170, 15, dt); } h[0] = o.x; h[1] = o.y; });
    }
    // x, y er livet; s er skalaen fra tegningens mål
    // del: 'krop' tegner alt undtagen armene, 'arme' kun armene (når noget skal ligge imellem, fx det, hænderne holder om)
    g.tegn = (cc, x, y, s, del) => {
      g.sted = [x, y, s]; g.tegnet = g.tid;
      c = cc; c.save(); c.translate(x, y - g.hop * s); c.scale(s * (1 - g.klem * .5), s * (1 + g.klem));
      if (g.ben) { c.translate(0, R.saal - R.hofte); c.rotate(g.laen * .5); c.translate(0, R.hofte - R.saal); } else c.rotate(g.laen); // læner sig fra livet, eller fra sålerne når benene er med
      c.translate(-R.akse, -R.hofte);
      if (g.led) { tegnLed(del); c.restore(); return; }
      const aand = rolig ? 0 : Math.sin(g.tid * 2.1) * 4.5;
      const vinker = g.vink > 0; if (del !== 'arme') { if (vinker) om(...R.vinkled, (navn === 'a' ? 1 : -1) * (Math.sin(g.tid * 9) * .12 + .02), () => lag('vink'));
      c.save(); c.translate(g.ix * 7, -aand + g.iy * 4);
      om(...R.hals, g.hoved + Math.sin(g.tid * 1.3) * .012, () => { om(...R.blad, g.blad, () => lag('blad')); lag('hoved'); ansigt(); });
      c.restore(); if (g.ben) { lag('benV'); lag('benH'); }
      c.save(); c.translate(R.akse, R.hofte); c.scale(1 + aand * .0012, 1 + aand / (R.hofte - R.hals[1])); c.translate(-R.akse, -R.hofte); lag('krop'); c.restore(); // kroppen ånder
      if (R.fletV) for (const [n, f] of [['fletV', 1], ['fletH', .9]]) om(...R[n], g.flet * f + g.hoved * .5 + Math.sin(g.tid * 1.6 + f * 9) * .015, () => lag(n)); }
      c.save(); c.translate(0, -aand * .8); if (del !== 'krop') {
      if (!(vinker && navn === 'l')) arm(g.haand[0][0], g.haand[0][1], false, g.rakt && g.rakt[0]);
      if (!(vinker && navn === 'a')) arm(g.haand[1][0], g.haand[1][1], true, g.rakt && g.rakt[1]); }
      c.restore(); c.restore();
    };
    return g;
  }

  // ---------- Lyd: små toner, lavet på stedet
  let ac = null, stille = false;
  function tone(f, t0, l, v, type = 'sine', f2 = f) { if (stille || !ac || ac.state !== 'running') return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + l); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.0004, n + l); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + l + .03); }
  const lyde = {
    find: () => { tone(659, 0, .12, .06); tone(988, .07, .22, .06); }, stor: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .07, .26, .06)), bump: () => { tone(180, 0, .16, .12, 'triangle', 90); tone(120, .1, .2, .09, 'triangle', 60); },
    oer: () => { for (let i = 0; i < 5; i++) tone(520 - i * 50, i * .16, .2, .05, 'sine', 330 - i * 20); }, kast: () => tone(420, 0, .09, .04, 'triangle', 640), ram: () => { tone(260, 0, .1, .1, 'triangle', 150); tone(720, .01, .06, .03); }, sten: () => tone(240, 0, .05, .07, 'triangle', 170), tik: () => tone(880, 0, .05, .035),
    boss: () => [196, 185, 175, 131].forEach((f, i) => tone(f, i * .2, i === 3 ? .7 : .2, .10, 'triangle')), horn: () => { tone(147, 0, .9, .09, 'triangle'); tone(185, 0, .9, .06, 'triangle'); }, slut: () => [659, 784, 1047].forEach((f, i) => tone(f, i * .14, .4, .06)), boelge: () => { for (let i = 0; i < 7; i++) tone(r(140, 260), i * .13, .3, .02, 'sine', 90); }
  };

  // ---------- Rammen om et spil: paneler, pause, mål og uret
  function lav(sp) {
    const boks = document.querySelector('.spil'), $ = q => boks.querySelector(q), [bag, ler] = boks.querySelectorAll('canvas');
    const S = { boks, $, bag, ler, W: 0, H: 0, dpr: 1, ur: 0, tilstand: 'start', pause: false, hvem: 'a', fig: { a: figur('a'), l: figur('l') } }; S.fig.a.led = S.fig.l.led = true; // levende led i alle missioner (dec 2026)
    const t = { da: ['Slå lyden til', 'Slå lyden fra'], en: ['Turn sound on', 'Turn sound off'], de: ['Ton einschalten', 'Ton ausschalten'] }[sprog] || ['', ''], hud = $('.spil-hud'), startP = $('.spil-start'), slutP = $('.spil-slut'), pauseP = $('.spil-pause'), lydK = $('.spil-lyd');
    const fokus = el => el.focus({ preventScroll: true, focusVisible: false });
    S.lyd = n => lyde[n](); S.tone = tone; // S.tone(hz, start, længde, styrke, bølge, slut-hz): en missions egne lyde
    const mus = Mission.musik(() => ac, () => stille || S.pause || S.tilstand !== 'spil'); // sp.melodi: se mission.js
    S.saetPause = p => { if (p && S.tilstand !== 'spil') return; S.pause = p; pauseP.hidden = !p; if (p) fokus($('.spil-videre')); };
    let hentet = false, venter = null; // trykker man på Start, før billederne er hentet, går missionen i gang, så snart de er der
    S.start = hvem => {
      if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume();
      if (!hentet) { venter = hvem; boks.classList.add('venter'); return; }
      S.hvem = hvem; S.tilstand = 'spil'; if (sp.melodi) mus.start(sp.melodi); startP.hidden = slutP.hidden = true; hud.hidden = false; boks.classList.add('koerer'); S.saetPause(false); boks.scrollIntoView({ block: 'end', behavior: 'instant' }); ler.focus({ preventScroll: true }); sp.start();
    };
    // ekstra = { aebler: 1-3, kilde: [navn, adresse] } giver æbler og "Vidste du?" med kilde og melder resultatet til kortet
    S.slut = (h, p, fakta, ekstra) => { S.tilstand = 'slut'; hud.hidden = true; S.boble(null); $('.spil-slut h2').textContent = h; $('.spil-slut p').textContent = p; const f = $('.spil-fakta'); if (f) f.textContent = fakta || ''; if (ekstra && ekstra.aebler) Mission.slut({ aebler: ekstra.aebler, fakta, kilde: ekstra.kilde }); slutP.hidden = false; boks.classList.remove('koerer'); fokus($('.spil-igen')); };
    S.tilStart = () => { S.tilstand = 'start'; S.boble(null); hud.hidden = slutP.hidden = true; startP.hidden = false; boks.classList.remove('koerer'); sp.forfra(); fokus($('.spil-valg button,.spil-startknap')); };
    // taleboble: sted() giver spidsen i billedet
    const bob = $('.spil-boble'); let bobTid = 0, bobSted = null;
    S.boble = (tekst, sted, tid = 2.2) => { bob.hidden = !tekst; if (!tekst) { bobTid = 0; return; } bob.textContent = tekst; bobSted = sted; bobTid = tid; bob.classList.remove('ny'); void bob.offsetWidth; bob.classList.add('ny'); bobFlyt(); const [tx, ty] = sted(); let hvem = null, bedst = 1e9; for (const f of [S.fig.a, S.fig.l]) { if (!f.sted || f.tid - f.tegnet > .4) continue; const d = Math.hypot(f.sted[0] - tx, f.sted[1] - 520 * f.sted[2] - ty); if (d < bedst) { bedst = d; hvem = f; } } if (hvem && bedst < 80 + 800 * hvem.sted[2]) hvem.snak = Math.min(tid, .7 + tekst.length * .045); };
    const bobFlyt = () => { const [x, y] = bobSted(), b = bob.offsetWidth, bx = clamp(x - b * .3, 10, S.W - b - 10), by = Math.max(boks.querySelector('.hav-boss:not([hidden])') && bx + b > S.W * .4 ? (S.W < 700 ? 156 : 142) : 64, y - bob.offsetHeight - 14); bob.style.transform = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px)`; bob.style.setProperty('--spids', clamp(x - bx, 18, b - 18).toFixed(1) + 'px'); };
    S.taler = () => bobTid > 0;
    boks.querySelectorAll('.spil-valg button').forEach(k => { k.onclick = () => S.start(k.dataset.hvem); });
    $('.spil-igen').onclick = () => S.start(S.hvem); $('.spil-videre').onclick = () => { S.saetPause(false); ler.focus({ preventScroll: true }); }; $('.spil-stop').onclick = () => { S.saetPause(false); S.tilStart(); };
    $('.spil-pauseknap').onclick = () => S.saetPause(true); const lydVis = () => { lydK.setAttribute('aria-pressed', stille); lydK.setAttribute('aria-label', t[stille ? 0 : 1]); }; if (!Mission.lyd) { stille = true; lydVis(); }
    lydK.onclick = () => { stille = !stille; lydVis(); Mission.send('lyd', { til: !stille }); };
    ler.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('pointerdown', () => { if (ac && ac.state === 'suspended') ac.resume(); }, true); // en side, der starter af sig selv (hulen), får først lyd ved det første tryk
    addEventListener('keydown', e => { if (S.tilstand === 'spil' && !e.metaKey && !e.ctrlKey && (e.key === 'Escape' || e.key === 'p')) { S.saetPause(!S.pause); e.preventDefault(); } });
    addEventListener('blur', () => S.saetPause(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) S.saetPause(true); });
    S.punkt = e => { const b = boks.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const maal = () => { const b = boks.getBoundingClientRect(), gW = S.W, gH = S.H; S.W = Math.round(b.width); S.H = Math.round(b.height); S.dpr = Math.min(2, devicePixelRatio || 1); ler.width = S.W * S.dpr; ler.height = S.H * S.dpr; sp.maal(gW, gH); };
    let sidst = 0, ses = true;
    // Et billede pakkes først ud, når det tegnes, og et stort billede kan få telefonen til at hakke. Derfor tegnes billederne usynligt ét ad gangen på startskærmen.
    let varme = [], varmNr = 0;
    const varm = () => { if (++varmNr % 5) return; const i = B[varme.shift()], c = ler.getContext('2d'); if (!i || !(i.naturalWidth || i.width)) return; c.setTransform(1, 0, 0, 1, 0, 0); c.save(); c.beginPath(); c.rect(0, 0, 1, 1); c.clip(); c.globalAlpha = .01; c.imageSmoothingQuality = 'medium'; c.drawImage(i, 0, 0); c.restore(); };
    const loekke = n => {
      requestAnimationFrame(loekke); const dt = Math.min(.05, (n - sidst) / 1000); sidst = n; if (!ses || S.pause || document.hidden) return;
      S.ur += dt; if (bobTid > 0) { bobTid -= dt; if (bobTid <= 0) bob.hidden = true; else bobFlyt(); }
      if (varme.length && (S.tilstand === 'start' || sp.varmSenere)) varm(); S.fig.a.trin(dt); S.fig.l.trin(dt); sp.trin(dt); const c = ler.getContext('2d'); c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.clearRect(0, 0, S.W, S.H); c.imageSmoothingQuality = 'medium'; sp.tegn(c);
    };
    // Tøj købt i hulen følger med ind i missionen (kortet sender ?toej=<navn>). Kun den valgte figur har det på, og en mission med sit eget tøj går forud.
    { const valgt = new URLSearchParams(location.search).get('toej'); if (Mission.til && TOEJ[valgt]) S.fig[Mission.hvem].toej = valgt; }
    const toejArk = () => [...new Set([S.fig.a.toej, S.fig.l.toej].filter(n => TOEJ[n]))].flatMap(n => ['toej/askoer-' + n, 'toej/lilleoer-' + n]);
    S.senere = navne => hentSenere(navne, boks.dataset.v || 1);
    S.har = navne => navne.every(n => { const i = B[n]; return !!i && (i.complete ? i.naturalWidth > 0 : i instanceof HTMLCanvasElement); });
    // senere: billeder, der først bruges et stykke inde i missionen. Spørg med S.har(['navn']), før de bliver brugt
    S.koer = (navne, senere = []) => { Mission.forbered(boks, S.start); return Promise.all([hent(['askoer', 'lilleoer']), hent(navne, boks.dataset.v || 1), hent(toejArk(), V_TOEJ)]).then(() => { // data-v er v_billeder fra missionens .py
      maal(); sp.forfra(); new ResizeObserver(() => { const b = boks.getBoundingClientRect(); if (Math.round(b.width) !== S.W || Math.round(b.height) !== S.H) maal(); }).observe(boks);
      new IntersectionObserver(e => { ses = e[0].isIntersecting; if (!ses) S.saetPause(true); }).observe(boks); boks.classList.add('klar'); Mission.klar(boks, S.start); sidst = performance.now(); requestAnimationFrame(loekke);
      varme = navne.map(n => n.split('/').pop()); S.senere(senere).then(() => { if (sp.varmSenere) varme.push(...senere.map(n => n.split('/').pop())); }); hentet = true; if (venter) { boks.classList.remove('venter'); S.start(venter); }
    }).catch(e => { console.error(e); boks.classList.add('fejl'); }); };
    return S;
  }
  return { lav, figur, RIG, TOEJ, hent, B, clamp, lerp, glid, r, valg, rolig, sprog };
})();
