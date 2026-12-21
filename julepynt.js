// Julepynten på billederne i toppen: lidt gran, bær og en rød sløjfe i øverste højre hjørne.
// Hentes af script.js i december. Tegnes én gang på et lærred og kun igen, hvis billederne skifter størrelse.
// Lucas valgte den her rolige version; en hel krans med kugler og lys var alt for meget.
(function () {
  const collage = document.querySelector('header.h-mag .h-mag-collage');
  if (!collage || document.querySelector('.jul-kvist')) return;

  const holder = document.createElement('div');
  holder.className = 'kvist-holder';
  collage.before(holder);
  holder.appendChild(collage);
  const kvistlag = document.createElement('div');
  kvistlag.className = 'jul-kvist';
  kvistlag.setAttribute('aria-hidden', 'true');
  const laerred = document.createElement('canvas');
  kvistlag.append(laerred);
  holder.appendChild(kvistlag);

  const KANT = 60; // så langt rækker lærredet ud over billederne
  const TAU = Math.PI * 2;
  let c, s, fro;
  // Faste "tilfældige" tal, så granen ser ens ud hver gang
  const rnd = () => ((fro = (fro * 9301 + 49297) % 233280) / 233280);
  const mellem = (a, b) => a + (b - a) * rnd();

  // ---- Gran ----
  const TONER = [
    ['#14301F', '#1A3A26', '#10281A'],
    ['#24502F', '#1E4529', '#2C5B37'],
    ['#3C7044', '#4B8150', '#34663D', '#6C9A66']
  ];
  function kvist(x, y, v, laengde, lag, naal) {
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
      const l = 8.5 * s * naal * (1 - 0.55 * i / n);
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
  function baer(x, y) {
    [[-5, 2], [4, 4], [0, -5]].forEach(([dx, dy]) => {
      const r = 4.1 * s, bx = x + dx * s, by = y + dy * s;
      const g = c.createRadialGradient(bx - r * .3, by - r * .4, r * .1, bx, by, r);
      g.addColorStop(0, '#F2806C'); g.addColorStop(.4, '#C4301F'); g.addColorStop(1, '#7C170E');
      skygge(true); c.fillStyle = g; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); skygge(false);
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(bx - r * .35, by - r * .4, r * .2, 0, TAU); c.fill();
    });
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

    // Granen er tykkest i hjørnet og løber ud i spidser til venstre og nedad: [x, y, retning, tykkelse]
    const linje = [], trin = 6 * s, ud = .42 * B, ned = .3 * H;
    for (let l = ud; l > 0; l -= trin) linje.push([B - l, 0, Math.PI, 1 - l / ud]);
    for (let l = 0; l < ned; l += trin) linje.push([B, l, Math.PI / 2, 1 - l / ned]);
    for (let lag = 0; lag < 3; lag++) linje.forEach(([x, y, v, tyk], i) => {
      if (tyk <= .02 || (lag === 2 && i % 2)) return;
      const side = (i + lag) % 2 ? 1 : -1;
      kvist(x + mellem(-2, 2) * s, y + mellem(-2, 2) * s, v + side * mellem(.2, .75) * (.4 + .6 * tyk), mellem(15, 25) * s * (.35 + .65 * tyk), lag, .45 + .55 * tyk);
    });
    baer(.84 * B, 0);
    sloejfe(B - 3 * s, s, .8, .12);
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
