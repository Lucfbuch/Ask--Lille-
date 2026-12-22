// Oversigten spil.html (da/en/de): figurerne og træerne rykker sig, når man kører musen eller fingeren over dem, og æblerne falder, når man ryster træerne.
// Billedet på siden er helt færdigt i sig selv. Her tegnes det samme billede i lag på et lærred oven på. KORT laves af kort.py (project-files spilunivers/kilde).
(() => {
  const { figur, RIG, hent, B, clamp, lerp, glid, r, valg, rolig } = SpilFaelles, uni = document.querySelector('.uni'), boks = uni.querySelector('.uni-kort');
  if (rolig) return;
  // lag, bagfra: [x, y, bredde, højde i arket, x, y på kortet, træets fod, æbler [x, y, radius, grønt, jorden]]. Husene har ingen fod. fig: fødderne og højden
  const KORT = {"bred":{"b":2200,"h":1240,"fig":[[1130,800,215],[1275,815,200]],"lag":[[187,0,159,159,289,337,[389,488],[[318,391,9.6,0,519],[357,415,9.7,1,536],[366,386,9.7,0,524],[340,437,9.6,1,541],[306,420,9.6,0,530],[305,425,9.6,1,533],[347,476,9.6,0,557],[373,461,9.6,0,555],[388,440,9.6,0,543],[328,449,9.6,0,544],[387,412,9.6,0,532],[399,414,9.6,0,532],[422,411,9.6,1,525]]],[0,0,185,168,169,340,[283,495],[[277,389,9.6,0,521],[237,427,9.6,0,540],[302,378,9.5,0,500],[261,450,9.7,0,557],[293,463,9.6,1,556]]],[348,0,185,156,390,347,[495,495],[[470,420,9.7,0,539],[466,394,9.7,0,530],[443,417,9.6,0,535],[446,393,9.7,0,527],[455,461,9.7,0,561],[428,428,9.6,0,540]]],[713,0,169,157,477,391,[577,535],[[566,436,9.8,0,570],[579,444,9.8,0,570],[548,433,9.8,0,570],[538,497,9.8,0,598],[508,482,9.8,0,593],[506,506,9.8,0,599],[561,529,9.8,0,609],[524,523,9.7,0,600],[531,498,9.8,0,600],[627,485,9.7,0,573],[606,486,9.7,0,581],[610,457,9.7,1,569]]],[535,0,176,165,116,401,[221,558],[[219,474,9.9,1,593],[142,456,9.8,0,583],[125,499,9.8,0,600],[144,509,9.9,1,614],[144,504,9.9,0,611],[204,506,9.9,0,616],[192,539,9.9,0,630],[207,527,9.9,0,624],[154,522,9.9,0,620],[273,496,9.8,1,589],[241,501,9.8,1,604]]],[0,170,112,111,1180,438,[1238,542],[]],[114,170,93,106,1372,458,[1422,558],[]],[884,0,118,126,943,475,[1011,594],[]],[400,170,562,248,1012,431],[209,170,102,97,904,562,[964,653],[]],[313,170,85,86,1526,617,[1569,697],[]]]},"hoej":{"b":1100,"h":1760,"fig":[[470,1330,250],[650,1345,232]],"lag":[[189,0,188,181,169,265,[276,438],[[300,337,10.8,1,479],[302,305,10.8,0,463],[196,323,10.7,0,467],[281,376,10.8,0,502],[289,359,10.8,1,494],[309,356,10.8,0,492],[317,380,10.8,0,498]]],[0,0,187,181,46,278,[145,451],[[128,344,10.9,0,496],[176,351,10.8,0,487],[179,326,10.8,1,474],[59,341,10.7,0,466],[168,388,10.8,0,507],[178,369,10.8,0,494]]],[379,0,185,183,303,276,[404,451],[[426,347,10.8,1,495],[396,329,10.9,0,491],[406,352,10.9,0,500],[345,369,10.8,1,497],[324,400,10.7,0,500],[395,396,10.8,0,515],[397,384,10.8,0,510],[408,377,10.8,1,506]]],[727,0,185,183,379,338,[468,512],[[500,397,11.0,1,546],[452,396,11.0,0,551],[390,418,10.8,1,521],[418,432,11.0,0,569],[436,434,11.0,1,568],[437,462,11.0,1,576],[486,447,11.1,0,583],[449,421,11.1,0,566]]],[566,0,159,187,12,336,[105,515],[[57,410,11.0,1,559],[70,389,11.1,1,553],[117,381,11.0,0,545],[36,448,11.0,1,572],[44,471,11.0,0,583],[39,438,11.0,1,567],[76,495,11.0,0,592],[102,497,11.0,0,591],[83,448,11.1,1,580],[142,477,11.0,0,580]]],[0,189,122,139,517,951,[588,1081],[]],[124,189,112,130,764,981,[827,1103],[]],[914,0,147,159,196,1005,[289,1154],[]],[0,330,702,317,286,958],[238,189,123,129,142,1118,[224,1238],[]],[363,189,105,105,924,1204,[980,1301],[]]]}};
  const ler = document.createElement('canvas'), c = ler.getContext('2d'), hoej = matchMedia('(max-aspect-ratio:1/1)'), fig = [figur('a'), figur('l')];
  let D = null, navn = '', lag = [], k = 1, ses = true, vaagen = 0, naeste = 5, sidst = 0, mus = null, koerer = false;
  ler.className = 'uni-ler'; ler.setAttribute('aria-hidden', 'true'); for (const g of fig) { g.ben = true; g.energi = 0; g.ro = 0; }

  async function skift() {
    const n = hoej.matches ? 'hoej' : 'bred', f = hoej.matches ? 'univers-hoej' : 'univers'; await hent(['askoer', 'lilleoer', 'univers-aebler', f + '-bund', f + '-lag']);
    if (n !== (hoej.matches ? 'hoej' : 'bred')) return;
    D = KORT[n]; navn = f; mus = null;
    lag = D.lag.map(([sx, sy, b, h, x, y, fod, ae]) => ({ sx, sy, b, h, x, y, fod, v: 0, vv: 0, energi: 0, inde: false, ae: (ae || []).map(([x, y, rad, groen, jord]) => ({ x, y, rad, groen, jord, f: r(0, 6), t: 0, til: 'haenger' })) }));
    maal(); if (!ler.isConnected) { boks.querySelector('picture').after(ler); fig[0].vink = fig[1].vink = 3; } vaek(3.2);
  }
  function maal() { if (!D) return; const b = boks.clientWidth; ler.width = Math.min(D.b, Math.round(b * Math.min(2, devicePixelRatio || 1))); ler.height = Math.round(ler.width * D.h / D.b); k = ler.width / D.b; tegn(); }
  const vaek = t => { vaagen = Math.max(vaagen, t); if (!koerer && ses && !document.hidden && D) { koerer = true; sidst = performance.now(); requestAnimationFrame(loekke); } };

  // ---------- Musen og fingeren
  const iEllipse = (x, y, x0, y0, b, h) => ((x - x0 - b / 2) / (b / 2)) ** 2 + ((y - y0 - h / 2) / (h / 2)) ** 2 < 1;
  function flyt(e) {
    if (!D) return; const q = boks.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * D.b, y = (e.clientY - q.top) / q.height * D.h, foer = mus && e.type !== 'pointerdown' ? mus : [x, y], dx = x - foer[0], dy = y - foer[1], vej = Math.hypot(dx, dy); mus = [x, y];
    for (const t of lag) {
      if (!t.fod) continue; const inde = iEllipse(x, y, t.x, t.y, t.b, t.h);
      if (inde) { t.vv += clamp(dx / t.b, -.5, .5) * 3.4; if (!t.inde) t.vv += (dx < 0 ? -1 : 1) * .35; t.energi += vej / t.b; if (t.energi > 2.6) { t.energi -= .7; slip(t); } }
      t.inde = inde;
    }
    fig.forEach((g, i) => {
      const [fx, fy, h] = D.fig[i], inde = iEllipse(x, y, fx - h * .32, fy - h, h * .64, h * 1.04);
      if (inde) { g.energi += vej / h; if (g.energi > 5 && g.oer <= 0) { g.energi = 0; g.oer = 2.6; } else if (!g.inde && g.ro <= 0) { g.ro = .8; g.glad = .9; g.vink = 1.5; g.hopv = 820; } }
      g.inde = inde;
    });
    vaek(2.5);
  }
  const slip = t => { const a = valg(t.ae.filter(a => a.til === 'haenger')); if (!a) return; const [x, y] = sted(t, a); Object.assign(a, { til: 'falder', px: x, py: y, vx: r(-35, 35) + t.vv * 30, vy: 0, bund: Math.max(y + 12, a.jord + r(-4, 26)), rot: 0, t: 0 }); };
  uni.addEventListener('pointermove', flyt); uni.addEventListener('pointerdown', e => { ned = [e.clientX, e.clientY]; flyt(e); }); uni.addEventListener('pointerleave', () => { mus = null; lag.forEach(t => t.inde = false); fig.forEach(g => g.inde = false); });
  // man må gerne holde knappen nede og ryste uden at komme til at åbne spillet
  let ned = null; uni.addEventListener('dragstart', e => e.preventDefault()); uni.addEventListener('click', e => { if (ned && e.detail && Math.hypot(e.clientX - ned[0], e.clientY - ned[1]) > 14) e.preventDefault(); }, true);

  // ---------- Ét skridt
  const sted = (t, a) => [a.x + (t.fod[1] - a.y) * t.v, a.y + Math.abs(t.v) * 10];
  function trin(dt) {
    for (const t of lag) {
      if (!t.fod) continue; t.vv += (-t.v * 150 - t.vv * 5) * dt; t.v = clamp(t.v + t.vv * dt, -.16, .16); t.energi = Math.max(0, t.energi - dt * 1.1); if (Math.abs(t.v) > .002 || Math.abs(t.vv) > .02) vaagen = Math.max(vaagen, .2);
      for (const a of t.ae) {
        if (a.til === 'haenger') continue; a.t += dt; vaagen = Math.max(vaagen, .2);
        if (a.til === 'falder') { a.vy += 1300 * dt; a.py += a.vy * dt; a.px += a.vx * dt; a.rot += a.vx * dt * .08; if (a.py > a.bund) { a.py = a.bund; if (a.vy > 90) { a.vy *= -.36; a.vx *= .7; } else { a.vy = 0; a.vx *= Math.exp(-3 * dt); } } if (a.t > 7) { a.til = 'gror'; a.t = -r(2, 6); } }
        else if (a.t > 1) { a.til = 'haenger'; a.t = 0; }
      }
    }
    fig.forEach((g, i) => { const [fx, fy, h] = D.fig[i]; g.ro -= dt; g.energi = Math.max(0, g.energi - dt * 1.4); g.kig = mus ? [clamp((mus[0] - fx) / 300, -1, 1), clamp((mus[1] - fy + h * .7) / 260, -1, 1)] : [0, 0]; g.trin(dt); if (g.oer > 0 || g.vink > 0 || g.hop > 0) vaagen = Math.max(vaagen, .5); });
  }
  function tegn() {
    if (!D) return; c.setTransform(k, 0, 0, k, 0, 0); c.drawImage(B[navn + '-bund'], 0, 0, D.b, D.h); const ark = B[navn + '-lag'];
    for (const t of lag) {
      if (!t.fod) { c.drawImage(ark, t.sx, t.sy, t.b, t.h, t.x, t.y, t.b, t.h); continue; }
      c.save(); c.translate(t.fod[0], t.fod[1]); c.transform(1, 0, -t.v, 1 - Math.abs(t.v) * .1, 0, 0); c.drawImage(ark, t.sx, t.sy, t.b, t.h, t.x - t.fod[0], t.y - t.fod[1], t.b, t.h); c.restore();
      for (const a of t.ae) if (a.til !== 'falder') { const st = a.til === 'gror' ? glid(clamp(a.t, 0, 1)) : 1, [x, y] = sted(t, a); if (st > 0) aeble(a, x + Math.sin(sidst / 90 + a.f) * t.v * 14, y, a.rad * st, 0); }
      for (const a of t.ae) if (a.til === 'falder') { const st = clamp((7 - a.t) / .5, 0, 1), h = a.bund - a.py; c.fillStyle = `rgba(22,44,18,${.34 * st * clamp(1 - h / 160, .25, 1)})`; c.beginPath(); c.ellipse(a.px + a.rad * .4, a.bund + a.rad * .7, a.rad * 1.15, a.rad * .5, 0, 0, 7); c.fill(); aeble(a, a.px, a.py, a.rad * 1.1 * st, a.rot); }
    }
    fig.forEach((g, i) => { const [x, y, h] = D.fig[i], R = RIG[g.navn], s = h / R.h; g.tegn(c, x, y - (R.saal - R.hofte) * s, s); });
  }
  function aeble(a, x, y, rad, rot) { const d = rad * 2.1; c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(B['univers-aebler'], a.groen ? 64 : 0, 0, 64, 64, -d / 2, -d / 2, d, d); c.restore(); }
  function loekke(n) {
    const dt = Math.min(.04, Math.max(0, (n - sidst) / 1000)); sidst = n; vaagen -= dt; trin(dt); tegn();
    if (vaagen > 0 && ses && !document.hidden) requestAnimationFrame(loekke); else koerer = false;
  }
  // en gang imellem sker der lidt af sig selv
  setInterval(() => { if (koerer || !ses || document.hidden || !D) return; const g = valg(fig); if (Math.random() < .4) g.vink = 1.6; else g.blink = 0; const t = valg(lag.filter(t => t.fod)); t.vv += valg([-1, 1]) * .22; vaek(1.6); }, 5000);
  new IntersectionObserver(e => { ses = e[0].isIntersecting; if (ses) vaek(1); }).observe(uni); new ResizeObserver(maal).observe(boks); document.addEventListener('visibilitychange', () => { if (!document.hidden) vaek(1); });
  const klar = () => skift().catch(() => { D = null; ler.remove(); }); hoej.addEventListener('change', klar); klar();
})();
