// Julepynten om billederne i toppen: en grankrans hele vejen rundt med lyskæde, kugler, kogler, bær og sløjfe.
// Hentes af script.js i december. Kransen tegnes én gang på et lærred og kun igen, hvis billederne skifter størrelse.
// Forsiden får guirlanden i to buer foroven med julehjerte og kugler. På undersiderne ligger den langs kanten,
// så intet hænger ned foran ansigterne på billederne.
(function () {
  const collage = document.querySelector('header.h-mag .h-mag-collage');
  if (!collage || document.querySelector('.jul-krans')) return;
  const forside = !collage.classList.contains('h-sub-collage');

  const holder = document.createElement('div');
  holder.className = 'krans-holder';
  collage.before(holder);
  holder.appendChild(collage);
  const krans = document.createElement('div');
  krans.className = 'jul-krans';
  krans.setAttribute('aria-hidden', 'true');
  const laerred = document.createElement('canvas');
  const lyslag = document.createElement('div');
  krans.append(laerred, lyslag);
  holder.appendChild(krans);

  const KANT = 60; // så langt rækker lærredet ud over billederne
  const TAU = Math.PI * 2;
  let c, s, fro;
  // Faste "tilfældige" tal, så kransen ser ens ud hver gang
  const rnd = () => ((fro = (fro * 9301 + 49297) % 233280) / 233280);
  const mellem = (a, b) => a + (b - a) * rnd();

  // ---- Gran ----
  const TONER = [
    ['#14301F', '#1A3A26', '#10281A'],
    ['#24502F', '#1E4529', '#2C5B37'],
    ['#3C7044', '#4B8150', '#34663D', '#6C9A66']
  ];
  function kvist(x, y, v, laengde, lag) {
    const krum = mellem(-0.35, 0.35), n = Math.round(laengde / (1.35 * s)), toner = TONER[lag];
    let px = x, py = y;
    const punkter = [];
    for (let i = 0; i <= n; i++) {
      const w = v + krum * i / n;
      px += Math.cos(w) * laengde / n; py += Math.sin(w) * laengde / n;
      punkter.push([px, py, w]);
    }
    c.strokeStyle = lag === 2 ? '#6B4A2C' : '#3A2A1A';
    c.lineWidth = 1.3 * s;
    c.beginPath(); c.moveTo(x, y); punkter.forEach(p => c.lineTo(p[0], p[1])); c.stroke();
    c.lineWidth = (lag === 2 ? 0.85 : 1.05) * s;
    // Nålene samles pr. farve, så hver kvist kun kræver få strøg
    const farver = toner.map(() => new Path2D());
    punkter.forEach(([ax, ay, w], i) => {
      const l = 8.5 * s * (1 - 0.55 * i / n);
      for (const side of [-1, 1]) {
        const a = w + side * mellem(0.6, 1.05), r = l * mellem(0.75, 1.1);
        const f = farver[Math.floor(rnd() * toner.length)];
        f.moveTo(ax, ay); f.lineTo(ax + Math.cos(a) * r, ay + Math.sin(a) * r);
      }
    });
    farver.forEach((f, i) => { c.strokeStyle = toner[i]; c.stroke(f); });
  }

  // ---- Pynt ----
  function skygge(paa) {
    c.shadowColor = paa ? 'rgba(10,20,12,.42)' : 'transparent';
    c.shadowBlur = paa ? 7 * s : 0; c.shadowOffsetY = paa ? 3 * s : 0;
  }
  function kugle(x, y, r, farver) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#C9A45A'; c.fillRect(-r * .24, -r * 1.24, r * .48, r * .34);
    skygge(true);
    const g = c.createRadialGradient(-r * .35, -r * .4, r * .08, 0, 0, r * 1.05);
    g.addColorStop(0, farver[0]); g.addColorStop(.42, farver[1]); g.addColorStop(1, farver[2]);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    skygge(false);
    // genskin forneden og højlys foroven
    c.strokeStyle = 'rgba(255,235,205,.28)'; c.lineWidth = r * .12;
    c.beginPath(); c.arc(0, 0, r * .84, .35, 1.5); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.beginPath(); c.ellipse(-r * .38, -r * .45, r * .2, r * .12, -.7, 0, TAU); c.fill();
    c.restore();
  }
  const ROED = ['#F08A74', '#C13B2A', '#6E1A12'], GULD = ['#FBE7AE', '#D0A146', '#7D5A1C'];

  function snor(x, y0, y1) {
    c.strokeStyle = '#C9A45A'; c.lineWidth = 1.1 * s;
    c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
  }
  function baer(x, y) {
    [[-5, 2], [4, 4], [0, -5]].forEach(([dx, dy]) => {
      const r = 4.1 * s, bx = x + dx * s, by = y + dy * s;
      const g = c.createRadialGradient(bx - r * .3, by - r * .4, r * .1, bx, by, r);
      g.addColorStop(0, '#F2806C'); g.addColorStop(.4, '#C4301F'); g.addColorStop(1, '#7C170E');
      skygge(true); c.fillStyle = g; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); skygge(false);
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(bx - r * .35, by - r * .4, r * .2, 0, TAU); c.fill();
    });
  }
  function kogle(x, y, v, st) {
    c.save(); c.translate(x, y); c.rotate(v); c.scale(s * st, s * st);
    const omrids = () => { c.beginPath(); c.moveTo(0, 17); c.bezierCurveTo(-8, 12, -12, 0, -8, -9); c.bezierCurveTo(-5, -14, 5, -14, 8, -9); c.bezierCurveTo(12, 0, 8, 12, 0, 17); };
    skygge(true); c.fillStyle = '#2E1A0D'; omrids(); c.fill(); skygge(false);
    // skællene lægges nedefra og op, så de øverste dækker de nederste
    for (let r = 0; r < 8; r++) {
      const yy = 14 - r * 3.3, b = [2, 4.6, 6.8, 8.4, 9.2, 9, 7.8, 5.6][r], n = [1, 2, 3, 3, 4, 3, 3, 2][r], w = b * 2 / n;
      for (let i = 0; i < n; i++) {
        const xx = -b + w * (i + .5), ud = xx / 9 * 2.2;
        const g = c.createLinearGradient(0, yy - 4, 0, yy + 3.5);
        g.addColorStop(0, '#4A2C17'); g.addColorStop(.6, '#8B5A32'); g.addColorStop(1, '#CFA06C');
        c.fillStyle = g; c.beginPath(); c.moveTo(xx - w * .5, yy - 3.4);
        c.quadraticCurveTo(xx - w * .55 + ud, yy + 2, xx + ud, yy + 3.6);
        c.quadraticCurveTo(xx + w * .55 + ud, yy + 2, xx + w * .5, yy - 3.4); c.fill();
        c.strokeStyle = 'rgba(40,22,10,.75)'; c.lineWidth = .7; c.stroke();
      }
    }
    c.restore();
  }
  // Flettet julehjerte
  function hjerte(x, y, st) {
    c.save(); c.translate(x, y); c.scale(s * st, s * st);
    c.strokeStyle = '#C13B2A'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-4, -13); c.quadraticCurveTo(0, -34, 4, -13); c.stroke();
    c.rotate(Math.PI / 4);
    const a = 11, h = 4, f = 2 * a / h; // fletningen er en firkant på højkant, buerne sidder på de to øverste sider
    skygge(true);
    c.fillStyle = '#B93424'; c.beginPath(); c.arc(-a, 0, a, Math.PI / 2, Math.PI * 1.5); c.lineTo(0, -a); c.lineTo(0, a); c.fill();
    c.fillStyle = '#FBF6EA'; c.beginPath(); c.arc(0, -a, a, Math.PI, 0); c.lineTo(a, 0); c.lineTo(-a, 0); c.fill();
    skygge(false);
    for (let i = 0; i < h; i++) for (let j = 0; j < h; j++) {
      c.fillStyle = (i + j) % 2 ? '#FBF6EA' : '#C13B2A';
      c.fillRect(-a + i * f, -a + j * f, f + .3, f + .3);
    }
    c.restore();
  }
  function sloejfe(x, y, st, v) {
    c.save(); c.translate(x, y); c.rotate(v || 0); c.scale(s * st, s * st);
    const baand = (sti, a, b, x0, x1) => {
      const g = c.createLinearGradient(x0, -14, x1, 16);
      g.addColorStop(0, a); g.addColorStop(1, b);
      c.fillStyle = g; c.beginPath(); sti(); c.closePath(); c.fill();
    };
    skygge(true);
    for (const d of [-1, 1]) { // haler
      baand(() => { c.moveTo(d * 1, 2); c.bezierCurveTo(d * 8, 16, d * 9, 28, d * 19, 45); c.lineTo(d * 21.5, 36); c.lineTo(d * 30, 39); c.bezierCurveTo(d * 20, 26, d * 18, 12, d * 7, 0); }, '#A32A1C', '#CC4532', 0, d * 24);
    }
    for (const d of [-1, 1]) { // løkker
      baand(() => { c.moveTo(0, 0); c.bezierCurveTo(d * 10, -20, d * 32, -26, d * 36, -12); c.bezierCurveTo(d * 39, 1, d * 30, 13, d * 20, 11); c.bezierCurveTo(d * 12, 10, d * 5, 5, 0, 0); }, '#DD5641', '#A32A1C', d * 36, 0);
    }
    skygge(false);
    for (const d of [-1, 1]) { // indersiden af løkkerne og en fold
      c.fillStyle = '#7E1C12'; c.beginPath(); c.moveTo(d * 6, -2); c.bezierCurveTo(d * 15, -13, d * 28, -17, d * 30, -9); c.bezierCurveTo(d * 30, -2, d * 17, 0, d * 6, -2); c.fill();
      c.strokeStyle = 'rgba(255,205,185,.45)'; c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(d * 9, -13); c.bezierCurveTo(d * 18, -21, d * 31, -22, d * 34.5, -11); c.stroke();
    }
    skygge(true); c.fillStyle = '#C43E2C'; c.beginPath(); c.roundRect(-6, -7, 12, 14, 4.5); c.fill(); skygge(false);
    c.strokeStyle = 'rgba(110,20,12,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-2, -5); c.lineTo(-1.2, 5); c.moveTo(2.4, -5); c.lineTo(1.8, 5); c.stroke();
    c.restore();
  }

  function tegn() {
    const B = collage.offsetWidth, H = collage.offsetHeight;
    if (!B || !H) return;
    s = Math.max(.62, Math.min(1, B / 540));
    fro = 7;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    laerred.width = (B + 2 * KANT) * dpr; laerred.height = (H + 2 * KANT) * dpr;
    laerred.style.width = B + 2 * KANT + 'px'; laerred.style.height = H + 2 * KANT + 'px';
    c = laerred.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, KANT * dpr, KANT * dpr);
    c.lineCap = 'round';

    // Kransens linje med uret fra øverste venstre hjørne: [x, y, retning, tykkelse]
    const linje = [], trin = 6 * s, haeng = forside ? 30 * s : 0;
    // På undersiderne ligger kransen lidt længere ude, så den ikke dækker ansigter eller arkivets navn på billederne
    const u = forside ? 0 : 11 * s;
    const langs = (n, f) => { for (let i = 0; i < n; i++) linje.push(f(i / n)); };
    const bue = t => haeng * Math.sin(Math.PI * ((t * 2) % 1)); // to buer
    langs(Math.round(B / trin), t => [-u + t * (B + 2 * u), bue(t) - u, Math.atan2(bue(Math.min(.999, t + .005)) - bue(t), B * .005) * (forside ? 1 : 0), 1]);
    langs(Math.round(H / trin), t => [B + u, -u + t * (H + 2 * u), Math.PI / 2, 1 - .3 * t]);
    langs(Math.round(B / trin), t => [B + u - t * (B + 2 * u), H + u, Math.PI, .7]);
    langs(Math.round(H / trin), t => [-u, H + u - t * (H + 2 * u), -Math.PI / 2, .7 + .3 * t]);

    // Gran i tre lag: mørkt bagest, lyst forrest
    c.save(); skygge(true); c.lineWidth = 11 * s; c.lineJoin = 'round'; c.strokeStyle = TONER[0][0];
    c.beginPath(); linje.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.stroke(); c.restore();
    for (let lag = 0; lag < 3; lag++) {
      linje.forEach(([x, y, v, tyk], i) => {
        if (lag === 2 && i % 2) return;
        const side = (i + lag) % 2 ? 1 : -1;
        kvist(x + mellem(-2, 2) * s, y + mellem(-2, 2) * s, v + side * mellem(.3, lag === 2 ? .7 : .95), mellem(14, 26) * s * tyk, lag);
      });
    }

    // Pynt på selve kransen, spredt så det aldrig ligger på række
    const paa = (side, t) => side === 'o' ? [t * B, bue(t) - u] : side === 'h' ? [B + u, t * H] : side === 'n' ? [t * B, H + u] : [-u, t * H];
    const optaget = [];
    const saet = (f, side, t, ...r) => { const p = paa(side, t); optaget.push([p[0], p[1], 13 * s]); f(p[0], p[1], ...r); };
    [['o', .12], ['o', .4], ['o', .63], ['o', .9], ['h', .3], ['h', .62], ['v', .2], ['v', .52], ['v', .8], ['n', .2], ['n', .52], ['n', .8]].forEach(p => saet(baer, ...p));
    [['h', .16, .3], ['h', .8, -.4], ['v', .36, -.3], ['n', .36, 1.3], ['n', .68, 1.8]].forEach(([a, t, v]) => saet(kogle, a, t, v, .85));
    [['h', .46, 9, ROED], ['v', .66, 9, GULD], ['v', .1, 8, ROED], ['h', .92, 8, GULD], ['n', .06, 8, ROED]].forEach(([a, t, r, f]) => saet(kugle, a, t, r * s, f));

    if (forside) {
      // Det, der hænger under de to buer
      const haengende = (t, ned, f) => { const [x, y] = paa('o', t); snor(x, y, y + ned * s); f(x, y + ned * s); };
      haengende(.17, 38, (x, y) => kugle(x, y + 12 * s, 12 * s, GULD));
      haengende(.26, 20, (x, y) => hjerte(x, y + 22 * s, 1.05));
      haengende(.72, 34, (x, y) => kugle(x, y + 15 * s, 15 * s, ROED));
      haengende(.81, 26, (x, y) => kugle(x, y + 11 * s, 11 * s, GULD));
      saet(kogle, 'o', .19, .5, .85);
      saet(kogle, 'o', .775, -.6, .85);
      sloejfe(B / 2, 2 * s, 1.05); optaget.push([B / 2, 2 * s, 36 * s]);
    } else {
      saet(kogle, 'o', .27, 1.2, .85); saet(kugle, 'o', .52, 9 * s, GULD); saet(kogle, 'o', .76, 1.9, .85);
      sloejfe(B, -4 * s, .85, .12); optaget.push([B, 0, 34 * s]);
    }

    // Lyskæden: små pærer, der ånder langsomt
    lyslag.textContent = '';
    const afstand = Math.round(46 * s / trin);
    for (let i = Math.round(afstand / 2), n = 0; i < linje.length; i += afstand, n++) {
      const v = linje[i][2], ud = (n % 2 ? 7 : -7) * s;
      const x = linje[i][0] - Math.sin(v) * ud, y = linje[i][1] + Math.cos(v) * ud;
      if (optaget.some(([ox, oy, r]) => Math.hypot(ox - x, oy - y) < r)) continue;
      const l = document.createElement('i');
      l.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;animation-delay:${-(n * 1.7 % 5).toFixed(1)}s`;
      lyslag.appendChild(l);
    }
  }

  let ventende = 0, maal = '';
  new ResizeObserver(() => {
    const nu = collage.offsetWidth + 'x' + collage.offsetHeight;
    if (nu === maal) return;
    maal = nu;
    cancelAnimationFrame(ventende);
    ventende = requestAnimationFrame(tegn);
  }).observe(collage);
})();
