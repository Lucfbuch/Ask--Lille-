// Julegaven (lanceringen juleaften 2026): forsiden er pakket ind i julepapir. Et tryk løsner sløjfen,
// papiret rives op, og siden ligger inde bagved. Vises kun 24.-26. december 2026 og forsvinder af sig selv.
// Forhåndsvis med ?gave (eller ?dato=2026-12-24). Der gemmes intet på enheden: gaven vises,
// når man kommer udefra, og ikke når man genindlæser eller klikker rundt på selve siden.
// Før åbningen (laas.js) viser den samme gave en nedtælling i stedet for knappen og kan ikke pakkes op.
(function(){
  if (window.gaveVist) return;
  window.gaveVist = true;
  const laas = window.gaveLaas;
  const q = new URLSearchParams(location.search);
  const nu = new Date();
  const to = n => String(n).padStart(2, '0');
  const dato = q.get('dato') || nu.getFullYear() + '-' + to(nu.getMonth() + 1) + '-' + to(nu.getDate());
  const nav = performance.getEntriesByType('navigation')[0];
  if (!laas && nav && nav.type !== 'navigate') return; // genindlæst eller tilbage-knap: gaven er set
  if (!laas && !q.has('gave')) {
    if (dato < '2026-12-24' || dato > '2026-12-26' || location.hash) return;
    if (document.referrer && new URL(document.referrer).origin === location.origin) return;
  }

  const T = {
    da: { til: 'Til dig', fra: 'fra Lucas', ny: 'Øerne har fået ny hjemmeside.', knap: 'Pak den op', tak: 'Tak til alle, der har sendt billeder til siden.', hjalp: 'Det har været en stor hjælp.',
      snart: 'Øernes nye hjemmeside åbner juleaftensdag kl. 12.', enhed: ['timer', 'min.', 'sek.'], faerge: 'Skal du med færgen?', book: 'Book færgen' },
    en: { til: 'For you', fra: 'from Lucas', ny: 'The islands have a new website.', knap: 'Unwrap it', tak: 'Thank you to everyone who sent photos for the site.', hjalp: 'It has been a great help.',
      snart: 'The islands’ new website opens on 24 December at 12 noon, Danish time.', enhed: ['hours', 'min', 'sec'], faerge: 'Taking the ferry?', book: 'Book the ferry' },
    de: { til: 'Für dich', fra: 'von Lucas', ny: 'Die Inseln haben eine neue Website.', knap: 'Auspacken', tak: 'Danke an alle, die Bilder für die Seite geschickt haben.', hjalp: 'Das war eine große Hilfe.',
      snart: 'Die neue Website der Inseln öffnet am 24. Dezember um 12 Uhr.', enhed: ['Std.', 'Min.', 'Sek.'], faerge: 'Mit der Fähre unterwegs?', book: 'Fähre buchen' }
  }[document.documentElement.lang] || null;
  if (!T) return;

  const stil = document.createElement('style');
  stil.textContent = `
.gave{position:fixed;inset:0 0 auto 0;height:100vh;height:100lvh;z-index:1000;cursor:pointer;overflow:hidden;touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.gave canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.gave-kort{position:absolute;box-sizing:border-box;width:272px;padding:48px 24px 24px;text-align:center;color:#21352B;
  background:#F8F2E6;border-radius:10px;transform-origin:50% var(--knude);transform:rotate(-3deg);
  filter:drop-shadow(0 2px 2px rgba(8,18,12,.3)) drop-shadow(0 16px 22px rgba(8,18,12,.34));
  animation:gave-sving 1.5s cubic-bezier(.3,.6,.3,1) both}
.gave-kort::before{content:"";position:absolute;left:50%;top:14px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#1B2E24;box-shadow:0 0 0 4px #D9C9A4}
.gave-kort::after{content:"";position:absolute;left:50%;bottom:calc(100% - 21px);width:2px;margin-left:-1px;height:var(--snor);background:#D9C9A4;border-radius:1px}
.gave-kort p{margin:0;font-family:'Source Serif 4',Georgia,serif;line-height:1.15}
.gave-kort .g-til{font-size:36px;font-weight:600;letter-spacing:-.01em}
.gave-kort .g-fra{font-size:21px;margin-top:3px}
.gave-kort .g-ny{font-family:'Source Sans 3',system-ui,sans-serif;font-size:16px;line-height:1.4;color:#4A5A5E;margin-top:12px}
.gave-kort button{margin-top:16px;border:0;border-radius:999px;background:#C13B2A;color:#fff;font:600 17px/1 'Source Sans 3',system-ui,sans-serif;padding:15px 26px;cursor:pointer}
.gave-kort button:hover{background:#A5301F}
.gave-kort button:focus-visible{outline:3px solid #21352B;outline-offset:3px}
.gave-tak{position:absolute;box-sizing:border-box;width:248px;padding:18px 20px;text-align:center;background:#EFE3CB;color:#21352B;border-radius:8px;transform:rotate(2.5deg);
  filter:drop-shadow(0 2px 2px rgba(8,18,12,.3)) drop-shadow(0 12px 18px rgba(8,18,12,.3))}
.gave-tak p{margin:0}
.gave-tak .g-tak{font:600 19px/1.28 'Source Serif 4',Georgia,serif;text-wrap:balance}
.gave-tak .g-hj{font:400 16px/1.4 'Source Sans 3',system-ui,sans-serif;color:#4A5A5E;margin-top:5px}
.gave.aabner{cursor:default}
.gave.aabner .gave-tak{animation:gave-fald-tak .95s .08s cubic-bezier(.5,0,.9,.5) both}
.gave.aabner .gave-kort{animation:gave-fald .95s cubic-bezier(.5,0,.9,.5) both;pointer-events:none}
@keyframes gave-sving{0%{transform:rotate(7deg)}35%{transform:rotate(-8deg)}65%{transform:rotate(-1deg)}100%{transform:rotate(-3deg)}}
@keyframes gave-fald{0%{transform:rotate(-3deg)}18%{transform:translateY(-10px) rotate(-1deg)}100%{transform:translate(-40px,115vh) rotate(-32deg)}}
@keyframes gave-fald-tak{0%{transform:rotate(2.5deg)}18%{transform:translateY(-8px) rotate(4deg)}100%{transform:translate(50px,115vh) rotate(34deg)}}
.gave.laast,.gave.laast .gave-kort{cursor:default}
.gave.laast .g-ny{text-wrap:balance}
.gave.laast .gave-tak{margin-top:9px}
.gave-ur{display:flex;justify-content:center;gap:14px;margin-top:16px}
.gave-ur span{width:58px;font:400 15px/1.2 'Source Sans 3',system-ui,sans-serif;color:#4A5A5E}
.gave-ur b{display:block;font:600 38px/1 'Source Serif 4',Georgia,serif;font-variant-numeric:lining-nums tabular-nums;color:#C13B2A;margin-bottom:4px}
.gave-tak a{display:inline-block;padding:7px 4px 3px;color:#A5301F;font:600 17px/1.3 'Source Sans 3',system-ui,sans-serif;text-underline-offset:3px}
.gave-tak a:focus-visible{outline:3px solid #21352B;outline-offset:2px}
@media(max-width:620px){.gave-tak{padding:14px 18px}.gave-tak .g-tak{font-size:18px}.gave-kort{width:248px}.gave-kort .g-til{font-size:33px}}
@media(max-height:680px) and (max-width:779px){.gave-kort{padding:38px 20px 16px}.gave-kort .g-ny{margin-top:6px}.gave-kort button{margin-top:10px;padding:13px 24px}.gave-tak{padding:12px 16px}.gave-tak .g-hj{margin-top:2px}}
@media(max-height:560px){.gave-kort{padding:34px 20px 14px}.gave-kort .g-ny{margin-top:6px}.gave-kort button{margin-top:9px;padding:12px 22px}}
@media(prefers-reduced-motion:reduce){.gave-kort,.gave.aabner .gave-kort,.gave.aabner .gave-tak{animation:none}.gave{transition:opacity .4s}.gave.aabner{opacity:0}}
@media print{.gave{display:none}}`;

  const gave = document.createElement('div');
  gave.className = 'gave';
  gave.setAttribute('role', 'dialog');
  gave.setAttribute('aria-modal', 'true');
  gave.setAttribute('aria-label', T.til + ' ' + T.fra);
  gave.innerHTML = `<canvas aria-hidden="true"></canvas><div class="gave-kort"><p class="g-til">${T.til}</p><p class="g-fra">${T.fra}</p><p class="g-ny">${T.ny}</p><button type="button">${T.knap}</button></div><div class="gave-tak"><p class="g-tak">${T.tak}</p><p class="g-hj">${T.hjalp}</p></div>`;
  if (laas) {
    gave.classList.add('laast');
    gave.querySelector('.g-ny').textContent = T.snart;
    gave.querySelector('.gave-kort button').outerHTML = `<div class="gave-ur" role="timer">${T.enhed.map(e => `<span><b>00</b>${e}</span>`).join('')}</div>`;
    gave.querySelector('.gave-tak').innerHTML = `<p class="g-tak">${T.faerge}</p><a href="https://lolland-ferry.teambooking.dk/new-booking?lang=da-DK">${T.book}</a>`;
  }
  document.head.appendChild(stil);
  if (laas) document.documentElement.append(gave); else document.body.prepend(gave);

  const laerred = gave.querySelector('canvas'), kort = gave.querySelector('.gave-kort'), tak = gave.querySelector('.gave-tak');
  const c = laerred.getContext('2d');
  const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const del = (t, a, b) => klem((t - a) / (b - a));
  const blidt = x => x * x * (3 - 2 * x);
  // Faste "tilfældige" tal, så gaven ser ens ud hver gang.
  const slump = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

  let B, H, px, mx, my, R, baand, papir, start = 0;

  /* ---------- papiret ---------- */
  const STREG = '#E6D9BC', DAEMPET = '#5E8069';
  const sti = d => new Path2D(d);
  const AEBLE = sti('M10 7.2C8.2 5.8 5.6 5.6 3.6 7 1.2 8.7.6 12 1.6 15.2 2.6 18.4 5 21 7.4 21c1 0 1.7-.5 2.6-.5s1.6.5 2.6.5c2.4 0 4.8-2.6 5.8-5.8 1-3.2.4-6.5-2-8.2-2-1.4-4.6-1.2-6.4.2Z');
  const BLAD = sti('M11.4 4.3C12.9 1.5 15.9.8 18.3 1.5 17.3 4 14.5 5.4 11.4 4.3Z');
  const motiver = [
    g => { // færgen
      g.translate(-40, -14);
      g.fillStyle = STREG;
      g.fill(sti('M1.5 16H78.5L74.5 24.5H5.5Z')); g.fillRect(6, 11.4, 68, 3.4); g.fillRect(29, 3, 26, 2);
      g.fill(sti('M31 5.6H53V10.6H31ZM33.5 7V9H50.5V7Z'), 'evenodd'); g.fillRect(41.4, 0, 1.2, 3);
      g.strokeStyle = DAEMPET; g.lineWidth = 1.6; g.lineCap = 'round';
      g.stroke(sti('M2 30q6-4 12 0t12 0 12 0 12 0 12 0 12 0'));
    },
    g => { g.scale(1.55, 1.55); g.translate(-10, -12); g.fillStyle = STREG; g.fill(AEBLE); g.fillStyle = DAEMPET; g.fill(BLAD); }, // æblet
    g => { // flettet julehjerte
      g.rotate(Math.PI / 4); const s = 28, n = 4, f = s / n;
      g.translate(-s / 2 + 3, -s / 2 + 3);
      g.fillStyle = STREG; g.beginPath(); g.arc(0, s / 2, s / 2, Math.PI / 2, -Math.PI / 2); g.fill();
      g.fillStyle = DAEMPET; g.beginPath(); g.arc(s / 2, 0, s / 2, Math.PI, 0); g.fill();
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { g.fillStyle = (a + b) % 2 ? DAEMPET : STREG; g.fillRect(a * f, b * f, f + .2, f + .2); }
    },
    g => { // snefnug
      g.strokeStyle = STREG; g.lineWidth = 1.7; g.lineCap = 'round';
      for (let i = 0; i < 6; i++) { g.stroke(sti('M0 0V-18M0-11l-5-5M0-11l5-5M0-6l-3-3M0-6l3-3')); g.rotate(Math.PI / 3); }
    },
    g => { // grankvist
      g.rotate(.5); g.strokeStyle = DAEMPET; g.lineWidth = 1.9; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, 22); g.quadraticCurveTo(-3, 0, 1, -22);
      for (let i = 0; i < 9; i++) { const y = 15 - i * 4.4, l = 12 - i * .7; g.moveTo(-1, y); g.lineTo(-l, y - l * .8); g.moveTo(-1, y); g.lineTo(l, y - l * .8); }
      g.stroke();
    }
  ];

  function lavPapir(){
    const p = document.createElement('canvas');
    p.width = laerred.width; p.height = laerred.height;
    const g = p.getContext('2d');
    g.scale(px, px);
    g.fillStyle = '#21402F'; g.fillRect(0, 0, B, H);
    const f = B < 620 ? 88 : 116, skala = B < 620 ? .78 : 1;
    const x0 = mx - Math.ceil(mx / f) * f, y0 = my - Math.ceil(my / f) * f;
    for (let r = 0, y = y0; y < H + f; r++, y += f) for (let k = 0, x = x0 - f / 2; x < B + f; k++, x += f) {
      g.save(); g.translate(x + (r % 2 ? f / 2 : 0), y + f / 2); g.scale(skala, skala);
      g.save(); motiver[(k + r * 2) % 5](g); g.restore();
      g.fillStyle = DAEMPET; g.beginPath(); g.arc(f / skala / 2, 0, 2.3, 0, 7); g.fill();
      g.restore();
    }
    // Lys fra øverste venstre hjørne
    const lys = g.createRadialGradient(B * .28, H * .16, 0, B * .4, H * .4, Math.hypot(B, H) * .72);
    lys.addColorStop(0, 'rgba(255,248,225,.17)'); lys.addColorStop(.5, 'rgba(255,248,225,0)'); lys.addColorStop(1, 'rgba(4,14,8,.46)');
    g.fillStyle = lys; g.fillRect(0, 0, B, H);
    return p;
  }

  /* ---------- båndet ---------- */
  const SATIN = [[0, '#8A2116'], [.1, '#B23425'], [.3, '#D2503D'], [.42, '#C74130'], [.72, '#B53425'], [.9, '#A62D1F'], [1, '#7C1C12']];
  function satin(g, x0, y0, x1, y1, trin = SATIN){
    const s = g.createLinearGradient(x0, y0, x1, y1); trin.forEach(([a, f]) => s.addColorStop(a, f)); return s;
  }
  function strimmel(x, y, b, h, lodret){
    c.save(); c.shadowColor = 'rgba(4,12,8,.5)'; c.shadowBlur = 14 * px; c.shadowOffsetY = 4 * px;
    c.fillStyle = lodret ? satin(c, x, 0, x + b, 0) : satin(c, 0, y, 0, y + h);
    c.fillRect(x, y, b, h); c.restore();
    c.fillStyle = 'rgba(255,214,196,.35)';
    if (lodret) { c.fillRect(x + 3, y, 1, h); c.fillRect(x + b - 4, y, 1, h); } else { c.fillRect(x, y + 3, b, 1); c.fillRect(x, y + h - 4, b, 1); }
  }
  const SLOEJFE = sti('M0-.13C.2-.5.72-.92 1.13-.86 1.46-.8 1.52-.36 1.3-.1 1.05.17.4.2 0 .13Z');
  const HUL = sti('M.6-.27C.76-.52 1.06-.7 1.23-.62 1.38-.52 1.33-.28 1.17-.17 1-.06.76-.12.6-.27Z');
  const LAEG = sti('M.1-.1C.32-.34.55-.52.85-.68M.12-.03C.35-.16.5-.22.62-.26M.12.05C.4.06.7.05 1.02-.03');
  function sloejfe(side, st){
    if (st < .02) return;
    c.save(); c.scale(side * R * st, R * (.45 + .55 * st));
    c.save(); c.shadowColor = 'rgba(4,12,8,.5)'; c.shadowBlur = 24 * px; c.shadowOffsetY = 12 * px;
    c.fillStyle = satin(c, .1, -.95, .75, .3, [[0, '#E0634F'], [.3, '#CC4634'], [.62, '#B93728'], [1, '#8C2317']]); c.fill(SLOEJFE); c.restore();
    const inde = c.createLinearGradient(.6, -.3, 1.35, -.5);
    inde.addColorStop(0, '#54110A'); inde.addColorStop(1, '#8E2519'); c.fillStyle = inde; c.fill(HUL);
    c.lineWidth = .012; c.strokeStyle = 'rgba(255,190,170,.6)'; c.stroke(HUL);
    c.lineWidth = .022; c.lineCap = 'round'; c.strokeStyle = 'rgba(92,18,10,.42)'; c.stroke(LAEG);
    c.translate(.012, .026); c.lineWidth = .012; c.strokeStyle = 'rgba(255,200,180,.32)'; c.stroke(LAEG);
    c.restore();
  }
  function hale(side, lang){
    const b = baand * .82, l = R * lang, ud = side * R * .62;
    c.save(); c.shadowColor = 'rgba(4,12,8,.45)'; c.shadowBlur = 16 * px; c.shadowOffsetY = 8 * px;
    c.beginPath(); c.moveTo(-b * .3, 0);
    c.bezierCurveTo(ud * .5 - b / 2, l * .3, ud * 1.25 - b / 2, l * .5, ud - b / 2, l);
    c.lineTo(ud + side * b * .05, l - b * .42); c.lineTo(ud + b / 2, l + side * b * .12);
    c.bezierCurveTo(ud * 1.25 + b / 2, l * .5, ud * .5 + b / 2, l * .3, b * .3, 0); c.closePath();
    c.fillStyle = satin(c, 0, 0, ud * .4, l, [[0, '#7C1C12'], [.2, '#B53425'], [.45, '#D2503D'], [.65, '#B93728'], [1, '#A62D1F']]); c.fill(); c.restore();
  }
  function knude(st){
    if (st < .02) return;
    const b = baand * .98 * st, h = baand * .9 * st;
    c.save(); c.shadowColor = 'rgba(4,12,8,.5)'; c.shadowBlur = 12 * px; c.shadowOffsetY = 4 * px;
    c.beginPath(); c.moveTo(-b * .5, -h * .42); c.quadraticCurveTo(0, -h * .62, b * .5, -h * .42); c.quadraticCurveTo(b * .62, 0, b * .5, h * .44);
    c.quadraticCurveTo(0, h * .62, -b * .5, h * .44); c.quadraticCurveTo(-b * .62, 0, -b * .5, -h * .42);
    c.fillStyle = satin(c, -b * .5, 0, b * .55, 0, [[0, '#9C2A1D'], [.3, '#DC5E4A'], [.55, '#C43E2D'], [1, '#861F14']]); c.fill(); c.restore();
    c.strokeStyle = 'rgba(92,18,10,.38)'; c.lineWidth = 1.4; c.lineCap = 'round';
    [-.2, .2].forEach(k => { c.beginPath(); c.moveTo(k * b, -h * .4); c.quadraticCurveTo(k * b * .5, 0, k * b * 1.1, h * .4); c.stroke(); });
  }
  function tegnBaand(t){
    const loes = blidt(del(t, 0, .62)), vaek = del(t, .55, 1.05), ud = vaek * vaek * vaek;
    if (vaek >= 1) return;
    const ox = ud * (mx + 60), oy = ud * (Math.max(my, H - my) + 60);
    // Vandret og lodret bånd deler sig ved knuden og glider ud over kanten
    strimmel(-ox, my - baand / 2, mx + 1, baand, false); strimmel(mx + ox, my - baand / 2, B - mx, baand, false);
    strimmel(mx - baand / 2, -oy, baand, my + 1, true); strimmel(mx - baand / 2, my + oy, baand, H - my, true);
    c.save(); c.translate(mx, my + ud * H);
    hale(-1, 1.12 + loes * 1.1); hale(1, 1.24 + loes * 1.3);
    sloejfe(-1, 1 - loes); sloejfe(1, 1 - loes); knude(1 - .35 * loes);
    c.restore();
  }

  /* ---------- papiret rives op: hver halvdel ruller ud til sin side ---------- */
  const TRIN = 3;
  let rul, skygge, flaenge;
  function lavRul(){
    const lav = (b, farver) => {
      const k = document.createElement('canvas'); k.width = b; k.height = 1;
      const g = k.getContext('2d'), s = g.createLinearGradient(0, 0, b, 0);
      farver.forEach(([a, f]) => s.addColorStop(a, f)); g.fillStyle = s; g.fillRect(0, 0, b, 1); return k;
    };
    // Set fra venstre halvdel: papirets lyse bagside, rundet som et rør
    rul = lav(128, [[0, '#E9E0CD'], [.25, '#F7F1E4'], [.5, '#E8DECA'], [.78, '#BEB199'], [.94, '#8D816B'], [1, '#6F6552']]);
    // Skyggen fra rullen, på papiret til venstre og på siden til højre
    skygge = lav(256, [[0, 'rgba(6,14,9,0)'], [.3, 'rgba(6,14,9,.42)'], [.68, 'rgba(6,14,9,.42)'], [.78, 'rgba(6,14,9,.2)'], [1, 'rgba(6,14,9,0)']]);
    // Den flossede kant
    flaenge = []; let a = 0;
    for (let y = 0; y <= H + TRIN; y += TRIN) {
      const n = y / TRIN;
      a = a * .86 + (slump(n) - .5) * 7;
      flaenge.push(a + Math.sin(y / 47) * 7 + Math.sin(y / 19 + 2) * 3 + (slump(n + 900) - .5) * 3);
    }
  }
  function tegnRevet(t){
    const bred = klem(B * .11, 46, 120), langt = mx + bred * 2;
    const n = flaenge.length, fold = [], bredde = [], kant = [], lys = [];
    for (let i = 0; i < n; i++) {
      const p = del(t, .5 * i / n, .5 * i / n + .5), d = langt * (p * p * (1.9 - .9 * p));
      const w = bred * (1 - Math.exp(-d / bred));
      fold.push(d); bredde.push(w);
      kant.push(d ? d + Math.max(0, w + flaenge[i] * klem(d / 26)) : 0);
      lys.push(d ? 2 + slump(i + 300) * 3.5 : 0);
    }
    for (const side of [-1, 1]) {
      c.save(); c.translate(mx, 0); c.scale(-side, 1); // tegnes som venstre halvdel; højre spejles
      const vej = (g, liste, k = 1) => { for (let i = 0; i < n; i++) g.lineTo(-liste[i] * k, i * TRIN); };
      c.save(); c.beginPath(); c.moveTo(-B, 0); vej(c, fold); c.lineTo(-B, H); c.closePath(); c.clip();
      c.scale(-side, 1); c.drawImage(papir, -mx, 0, B, H); c.restore();
      for (let i = 0; i < n; i++) {
        const w = bredde[i]; if (w < 1) continue;
        c.drawImage(skygge, -fold[i] - w * 1.5, i * TRIN, w * 2.3, TRIN);
      }
      c.save(); c.beginPath(); vej(c, fold);
      for (let i = n - 1; i >= 0; i--) c.lineTo(-kant[i], i * TRIN);
      c.closePath(); c.clip();
      for (let i = 0; i < n; i++) { const w = bredde[i] + 14; if (kant[i] > fold[i]) c.drawImage(rul, -fold[i] - w, i * TRIN, w + 1, TRIN + .5); }
      c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(-kant[i], i * TRIN);
      for (let i = n - 1; i >= 0; i--) c.lineTo(-kant[i] + lys[i], i * TRIN);
      c.fillStyle = '#FFFDF7'; c.fill(); c.restore();
      c.restore();
    }
  }
  // Små stumper papir, der drysser ned, hvor der bliver revet
  function tegnStumper(t){
    const antal = B < 620 ? 16 : 26;
    for (let i = 0; i < antal; i++) {
      const y0 = slump(i + 7) * .8, s = t - (.1 + y0 * .75); if (s <= 0) continue;
      const x = mx + (slump(i + 21) - .5) * (120 + s * B * .5), y = y0 * H + s * 90 + s * s * 620;
      if (y > H + 30) continue;
      const r = 5 + slump(i + 33) * 8, v = slump(i + 50) * 6 + s * (4 + slump(i + 61) * 5), vend = Math.cos(s * (5 + slump(i + 70) * 6) + i);
      c.save(); c.translate(x, y); c.rotate(v); c.scale(1, vend);
      c.fillStyle = vend > 0 ? '#2B513C' : '#EDE4D2';
      c.beginPath(); c.moveTo(-r, -r * .5); c.lineTo(r * .2, -r * .8); c.lineTo(r, r * .1); c.lineTo(r * .3, r * .7); c.lineTo(-r * .7, r * .6); c.fill(); c.restore();
    }
  }

  function tegn(t){
    c.setTransform(px, 0, 0, px, 0, 0); c.clearRect(0, 0, B, H);
    const revet = (t - .95) / 1.55;
    if (revet <= 0) c.drawImage(papir, 0, 0, B, H);
    else { tegnRevet(klem(revet)); tegnStumper(t - .95); }
    tegnBaand(t);
  }

  function maal(){
    B = gave.clientWidth; H = gave.clientHeight;
    const syn = Math.min(innerHeight, H);
    px = Math.min(devicePixelRatio || 1, 2);
    laerred.width = Math.round(B * px); laerred.height = Math.round(H * px);
    R = klem(Math.min(B * .27, syn * .19), 58, 165); baand = R * .4;
    mx = B / 2;
    // Sløjfe og kort skal tilsammen stå midt på skærmen
    const ved = B >= 900 || (syn < 500 && B > syn);
    tak.style.width = ved ? Math.min(248, B / 2 - kort.offsetWidth / 2 - 40) + 'px' : '';
    const kh = kort.offsetHeight + (ved ? 0 : tak.offsetHeight - 4), afstand = R * .62;
    my = Math.max(R * .95, (syn - (R * .9 + afstand + kh)) / 2 + R * .9);
    kort.style.left = (mx - kort.offsetWidth / 2) + 'px';
    kort.style.top = (my + afstand) + 'px';
    // Takkekortet: ved siden af på brede skærme, ellers lige under
    tak.style.left = (ved ? mx + kort.offsetWidth / 2 + 26 : mx - tak.offsetWidth / 2 + 6) + 'px';
    tak.style.top = (my + afstand + (ved ? Math.max(20, kort.offsetHeight - tak.offsetHeight - 12) : kort.offsetHeight - 4)) + 'px';
    kort.style.setProperty('--knude', -afstand + 'px');
    kort.style.setProperty('--snor', (afstand + 21 - baand * .4) + 'px');
    papir = lavPapir(); lavRul(); tegn(0);
  }

  /* ---------- pak op ---------- */
  const faerdig = () => {
    if (!gave.isConnected) return;
    gave.remove(); stil.remove();
    document.dispatchEvent(new Event('gave-aabnet'));
    removeEventListener('keydown', tast, true); removeEventListener('resize', nyStr);
  };
  function pakOp(){
    if (start) return;
    start = performance.now();
    gave.classList.add('aabner');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setTimeout(faerdig, 420); return; }
    const billede = nuTid => {
      const t = Math.max(0, nuTid - start) / 1000;
      if (t > 2.9) return faerdig();
      try { tegn(t); } catch (e) { return faerdig(); }
      requestAnimationFrame(billede);
    };
    requestAnimationFrame(billede);
    setTimeout(() => { if (gave.isConnected) faerdig(); }, 6000);
  }
  // Tryk, tast eller forsøg på at scrolle: alt pakker gaven op, så ingen kan sidde fast.
  function tast(e){
    if (e.metaKey || e.ctrlKey || e.altKey || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
    e.preventDefault(); pakOp();
  }
  function nyStr(){ if (!start) maal(); }
  if (laas) {
    // Låst: et tryk får kun mærkesedlen til at gynge
    const tal = gave.querySelectorAll('.gave-ur b');
    let vis = 0;
    const tael = () => {
      const s = Math.ceil((laas.aabner - Date.now()) / 1000);
      if (s <= 0) { clearInterval(vis); return laas.aabn(); }
      [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].forEach((n, i) => { tal[i].textContent = to(n); });
    };
    vis = setInterval(tael, 250); tael();
    gave.addEventListener('click', e => {
      if (e.target.closest('a')) return;
      kort.style.animation = 'none'; kort.offsetWidth; kort.style.animation = '';
    });
    addEventListener('resize', maal); maal();
    if (document.fonts) { document.fonts.ready.then(maal); document.fonts.addEventListener('loadingdone', maal); }
    return;
  }
  gave.addEventListener('click', pakOp);
  gave.addEventListener('wheel', e => { e.preventDefault(); pakOp(); }, { passive: false });
  gave.addEventListener('touchmove', e => { e.preventDefault(); pakOp(); }, { passive: false });
  addEventListener('keydown', tast, true);
  addEventListener('resize', nyStr);
  try { maal(); } catch (e) { faerdig(); return; }
  if (document.fonts) document.fonts.ready.then(nyStr);
})();
