// Hulen: Askør og Lilleørs hjem under æbletræerne på Lilleø (Lucas' idé, 23. dec 2026). Her bruges æblerne fra missionerne.
// Hulen er faldefærdig, når man kommer første gang: taget er utæt, døren hænger, der er skidt og spindelvæv, hul i gulvet, pejsen er kold,
// æblerne i kurven er rådne, og knagerækken er faldet ned. Hver ting koster æbler at sætte i stand. Først når noget er lavet,
// kan man købe det, der hører til: tæppe og gyngestol kræver gulvet, billede og lyskæde kræver, at der er gjort rent, og tøjet kræver knagerækken.
// Intet gemmes. Kortet (spil/kort/kilde.js) husker æbler og køb, så længe siden er åben, og sender dem med i adressen:
// ?ae=<æbler at købe for>&har=<det, der er lavet og købt, med komma>&toej=<det tøj, figuren har på>.
// Hulen melder tilbage med Mission.send('koeb', { ting, pris }) og Mission.send('toej', { toej }).
// Billederne er tegnet i Blender (project-files spilunivers/kilde/hule/). Tallene i MAAL skrives af pak.py samme sted.
(() => {
  const { lav, hent, B, RIG, TOEJ, clamp, lerp, rolig, sprog } = SpilFaelles;
  const MAAL = {"w":1800,"h":1200,"knager":[[586.7,412.5],[725.5,412.5],[864.2,412.5],[1002.9,412.5],[1141.7,412.5]],"doer":[292.5,551.1,176.1],"pejs":[1496.7,834.0],"lanterne":[860.0,166.5],"loft":[[14.1,127.0],[1785.9,127.0]],"spand":[954.8,887.4],"kurv":[580.5,955.1],"stribe":[[1238.3,60.8],[1225.2,921.0]],"maerke":{"tag":[955.0,797.7],"doer":[298.0,449.7],"rent":[589.5,338.8],"gulv":[1119.5,1073.0],"pejs":[1521.7,650.5],"kurv":[598.5,900.1],"garderobe":[882.4,541.5]},"ting":{"taeppe":[171,983,1062,1161],"stol":[1107,655,1476,1115],"billede":[1384,268,1629,476]},"tingk":{"taeppe":[178,1007,1065,1160],"stol":[1141,656,1518,1075],"billede":[1384,286,1619,471]},"skader":{"doer":{"kold":[39,377,541,750],"varm":[11,375,519,760]},"garderobe":{"kold":[541,391,1239,970],"varm":[509,387,1232,973]},"pejs":{"kold":[1329,618,1736,999]},"kurv":{"kold":[439,819,787,1034],"varm":[394,818,779,1036]},"gulv":{"kold":[786,1022,1472,1200],"varm":[771,1022,1438,1200]},"tag":{"kold":[702,816,1327,1002],"varm":[698,813,1328,1003]},"rent":{"kold":[0,127,1800,1197],"varm":[0,117,1800,1200]}}}; // fra pak.py
  const ae1 = (p, en, fl) => `${p} ${p === 1 ? en : fl}`;
  const T = {
    da: { egen: 'Din egen trøje', regn: 'Regnjakken', kaptajn: 'Kaptajnsjakken', brand: 'Brandjakken', nisse: 'Nissetrøjen', taeppe: 'Tæppet', billede: 'Billedet af færgen', lys: 'Lyskæden', stol: 'Gyngestolen',
      tag: 'At lappe taget', doer: 'At reparere døren', rent: 'At gøre rent', gulv: 'At lægge nyt gulv', pejs: 'At mure pejsen op', kurv: 'At rydde de rådne æbler væk', garderobe: 'At hænge knagerækken op',
      f_tag: 'Så er taget tæt!', f_doer: 'Nu kan døren lukke igen.', f_rent: 'Sikke rent her blev! Nu kan der hænge noget på væggen.', f_gulv: 'Nyt gulv! Nu er der plads til et tæppe og en gyngestol.', f_pejs: 'Der er ild i pejsen. Nu bliver her varmt!', f_kurv: 'Friske æbler i kurven.', f_garderobe: 'Knagerækken hænger igen. Nu kan du købe tøj.',
      pris: (n, p) => `${n} koster ${ae1(p, 'æble', 'æbler')}. Tryk igen for at købe.`, prisS: (n, p) => `${n} koster ${ae1(p, 'æble', 'æbler')}. Tryk igen for at gå i gang.`, mangler: (n, p, m) => `${n} koster ${ae1(p, 'æble', 'æbler')}. Du mangler ${m}. Hent flere i missionerne.`, koebt: 'Den er din!', paa: 'Den klæder dig.', af: 'Så er du dig selv igen.',
      foerste: n => `Føj, her ser ud! Hulen skal sættes i stand. Du har ${ae1(n, 'æble', 'æbler')} at gøre godt med.`, foersteTom: 'Føj, her ser ud! Hulen skal sættes i stand, og det koster æbler. Hent nogle i missionerne.',
      midt: (n, m) => `Velkommen hjem! Der mangler ${m === 1 ? 'én ting' : m + ' ting'}, før hulen er i orden. Du har ${ae1(n, 'æble', 'æbler')}.`, midtTom: m => `Velkommen hjem! Der mangler ${m === 1 ? 'én ting' : m + ' ting'}, før hulen er i orden. Hent flere æbler i missionerne.`,
      hej: n => `Velkommen hjem! Du har ${ae1(n, 'æble', 'æbler')} at købe for.`, tom: 'Velkommen hjem! Hent flere æbler i missionerne, så kan du købe mere til hulen.', fuld: 'Velkommen hjem! Her mangler ikke noget.', alt: 'Nu er hulen sat i stand. Her er hyggeligt!',
      har: 'Den har du allerede.', ud: 'Tilbage til kortet', koster: (n, p) => `${n}, ${ae1(p, 'æble', 'æbler')}`, din: n => `${n}, din`, lavet: n => `${n}, lavet` },
    en: { egen: 'Your own jumper', regn: 'The raincoat', kaptajn: 'The captain’s jacket', brand: 'The fire jacket', nisse: 'The Christmas jacket', taeppe: 'The rug', billede: 'The picture of the ferry', lys: 'The fairy lights', stol: 'The rocking chair',
      tag: 'Mending the roof', doer: 'Fixing the door', rent: 'Cleaning up', gulv: 'Laying a new floor', pejs: 'Rebuilding the fireplace', kurv: 'Clearing away the rotten apples', garderobe: 'Putting the coat rack back up',
      f_tag: 'The roof is watertight again!', f_doer: 'The door closes again.', f_rent: 'So clean! Now there is room for something on the wall.', f_gulv: 'A new floor! Now there is room for a rug and a rocking chair.', f_pejs: 'There is a fire in the fireplace. Now it is getting warm!', f_kurv: 'Fresh apples in the basket.', f_garderobe: 'The coat rack is back up. Now you can buy clothes.',
      pris: (n, p) => `${n} costs ${ae1(p, 'apple', 'apples')}. Tap again to buy.`, prisS: (n, p) => `${n} costs ${ae1(p, 'apple', 'apples')}. Tap again to get started.`, mangler: (n, p, m) => `${n} costs ${ae1(p, 'apple', 'apples')}. You need ${m} more. Earn more in the missions.`, koebt: 'It’s yours!', paa: 'It suits you.', af: 'Back to your old self.',
      foerste: n => `Yuck, what a mess! The burrow needs fixing up. You have ${ae1(n, 'apple', 'apples')} to spend.`, foersteTom: 'Yuck, what a mess! The burrow needs fixing up, and that costs apples. Earn some in the missions.',
      midt: (n, m) => `Welcome home! ${m === 1 ? 'One thing still needs' : m + ' things still need'} fixing. You have ${ae1(n, 'apple', 'apples')}.`, midtTom: m => `Welcome home! ${m === 1 ? 'One thing still needs' : m + ' things still need'} fixing. Earn more apples in the missions.`,
      hej: n => `Welcome home! You have ${ae1(n, 'apple', 'apples')} to spend.`, tom: 'Welcome home! Earn more apples in the missions, then you can buy more for the burrow.', fuld: 'Welcome home! Nothing is missing here.', alt: 'The burrow is fixed up. How cosy it is!',
      har: 'You already have that.', ud: 'Back to the map', koster: (n, p) => `${n}, ${ae1(p, 'apple', 'apples')}`, din: n => `${n}, yours`, lavet: n => `${n}, done` },
    de: { egen: 'Dein eigener Pulli', regn: 'Die Regenjacke', kaptajn: 'Die Kapitänsjacke', brand: 'Die Feuerwehrjacke', nisse: 'Die Wichteljacke', taeppe: 'Der Teppich', billede: 'Das Bild von der Fähre', lys: 'Die Lichterkette', stol: 'Der Schaukelstuhl',
      tag: 'Das Dach flicken', doer: 'Die Tür reparieren', rent: 'Sauber machen', gulv: 'Einen neuen Boden legen', pejs: 'Den Kamin wieder aufmauern', kurv: 'Die faulen Äpfel wegräumen', garderobe: 'Die Garderobe wieder aufhängen',
      f_tag: 'Das Dach ist wieder dicht!', f_doer: 'Die Tür schließt wieder.', f_rent: 'So sauber! Jetzt ist Platz für etwas an der Wand.', f_gulv: 'Ein neuer Boden! Jetzt ist Platz für einen Teppich und einen Schaukelstuhl.', f_pejs: 'Im Kamin brennt ein Feuer. Jetzt wird es warm!', f_kurv: 'Frische Äpfel im Korb.', f_garderobe: 'Die Garderobe hängt wieder. Jetzt kannst du Kleidung kaufen.',
      pris: (n, p) => `${n} kostet ${ae1(p, 'Apfel', 'Äpfel')}. Tipp noch einmal zum Kaufen.`, prisS: (n, p) => `${n} kostet ${ae1(p, 'Apfel', 'Äpfel')}. Tipp noch einmal, dann geht es los.`, mangler: (n, p, m) => `${n} kostet ${ae1(p, 'Apfel', 'Äpfel')}. Dir fehlen ${m}. Hol dir mehr in den Missionen.`, koebt: 'Das gehört jetzt dir!', paa: 'Steht dir gut.', af: 'Jetzt bist du wieder du.',
      foerste: n => `Igitt, wie sieht es hier aus! Die Höhle muss hergerichtet werden. Du hast ${ae1(n, 'Apfel', 'Äpfel')} dafür.`, foersteTom: 'Igitt, wie sieht es hier aus! Die Höhle muss hergerichtet werden, und das kostet Äpfel. Hol dir welche in den Missionen.',
      midt: (n, m) => `Willkommen zu Hause! ${m === 1 ? 'Eine Sache muss' : m + ' Sachen müssen'} noch repariert werden. Du hast ${ae1(n, 'Apfel', 'Äpfel')}.`, midtTom: m => `Willkommen zu Hause! ${m === 1 ? 'Eine Sache muss' : m + ' Sachen müssen'} noch repariert werden. Hol dir mehr Äpfel in den Missionen.`,
      hej: n => `Willkommen zu Hause! Du hast ${ae1(n, 'Apfel', 'Äpfel')} zum Ausgeben.`, tom: 'Willkommen zu Hause! Hol dir mehr Äpfel in den Missionen, dann kannst du mehr für die Höhle kaufen.', fuld: 'Willkommen zu Hause! Hier fehlt nichts mehr.', alt: 'Die Höhle ist hergerichtet. Wie gemütlich!',
      har: 'Das hast du schon.', ud: 'Zurück zur Karte', koster: (n, p) => `${n}, ${ae1(p, 'Apfel', 'Äpfel')}`, din: n => `${n}, deins`, lavet: n => `${n}, erledigt` }
  }, t = T[sprog] || T.da;
  const q = new URLSearchParams(location.search);
  let ae = Math.max(0, parseInt(q.get('ae'), 10) || 0);
  const har = new Set((q.get('har') || '').split(',').filter(Boolean));
  // Alt, der koster æbler. Først de syv skader, så tøjet på knagerne (knage 0 er deres egen trøje) og tingene i rummet.
  // efter = det, der skal være lavet først. Priserne går præcis op i de 24 æbler, man højst kan få: 12 til at sætte i stand, 7 til tøj og 5 til ting.
  const VARER = [
    { id: 'tag', slags: 'skade', pris: 2 }, { id: 'doer', slags: 'skade', pris: 2 }, { id: 'rent', slags: 'skade', pris: 1 }, { id: 'gulv', slags: 'skade', pris: 2 }, { id: 'pejs', slags: 'skade', pris: 3 }, { id: 'kurv', slags: 'skade', pris: 1 }, { id: 'garderobe', slags: 'skade', pris: 1 },
    { id: 'egen', slags: 'toej', pris: 0, knage: 0, efter: 'garderobe' }, { id: 'regn', slags: 'toej', pris: 1, knage: 1, efter: 'garderobe' }, { id: 'kaptajn', slags: 'toej', pris: 2, knage: 2, efter: 'garderobe' }, { id: 'brand', slags: 'toej', pris: 2, knage: 3, efter: 'garderobe' }, { id: 'nisse', slags: 'toej', pris: 2, knage: 4, efter: 'garderobe' },
    { id: 'taeppe', slags: 'ting', pris: 1, efter: 'gulv' }, { id: 'billede', slags: 'ting', pris: 1, efter: 'rent' }, { id: 'lys', slags: 'ting', pris: 1, efter: 'rent' }, { id: 'stol', slags: 'ting', pris: 2, efter: 'gulv' }
  ];
  const SKADER = VARER.filter(v => v.slags === 'skade'), RAEKKE = ['kurv', 'tag', 'garderobe', 'gulv', 'pejs', 'doer', 'rent']; // rækkefølgen, et tryk prøves i: de små først
  const ejer = v => v.id === 'egen' || har.has(v.id), fremme = v => !v.efter || har.has(v.efter), varm = () => har.has('pejs'), mangler = () => SKADER.filter(v => !har.has(v.id)).length;
  const S = lav({ start, trin, tegn, maal, forfra, varmSenere: true }); // varmSenere: hulen har ingen startskærm, så de varme billeder pakkes ud ét ad gangen, mens man ser sig om
  S.saetPause = () => { S.pause = false; }; // hulen har ingen tid, så den holder aldrig pause
  let sc = 1, ox = 0, oy = 0, pan = 0, panMaks = 0, valgt = null, valgtTid = 0, fokus = null, flyv = [], glimt = {}, ark = 'askoer', traek = null;
  const VARME = []; let vaek = {}, skift = 1, stoev = [], draaber = [], draabeT = 0, kuldeT = 4; const masker = {};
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
    liste(); setTimeout(() => { if (S.tilstand !== 'spil') return; sig(hilsen(), 4.6); if (mangler() === SKADER.length) { mig().gys(1.2); ven().gys(1.4); } else mig().vink = 1.6; }, 500);
  }
  function hilsen() {
    const m = mangler(), alt = VARER.every(ejer);
    if (m === SKADER.length) return ae ? t.foerste(ae) : t.foersteTom;
    if (m) return ae ? t.midt(ae, m) : t.midtTom(m);
    return alt ? t.fuld : ae ? t.hej(ae) : t.tom;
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
    if (v.slags === 'skade') { const [x, y] = mk(v.id); return [x - 90, y - 90, x + 90, y + 60]; }
    if (v.slags === 'toej') { const [x, y] = MAAL.knager[v.knage], b = (MAAL.knager[1][0] - MAAL.knager[0][0]) * .47; return [x - b, y - 6, x + b, y + b * 2.15]; }
    if (v.id === 'lys') { const [a, b] = MAAL.loft, y = lysY(); return [a[0] + 60, y - 16, b[0] - 60, y + 96]; }
    return MAAL.ting[v.id];
  }
  const lysY = () => clamp((62 - oy) / sc, MAAL.loft[0][1] + 26, MAAL.knager[0][1] - 190); // lyskæden hænger under loftsbjælken, eller lige under knapperne øverst, når loftet er skåret af
  const midt = v => { const f = felt(v); return [(f[0] + f[2]) / 2, (f[1] + f[3]) / 2]; };
  // En skade rammes der, hvor dens billede har noget i sig. Billedet læses én gang i lille størrelse, så også tynde spindelvæv er til at ramme.
  function maske(id) {
    const e = varm() ? '-varm' : '-kold', n = id + e; if (masker[n]) return masker[n];
    const im = B[n], f = MAAL.skader[id] && MAAL.skader[id][varm() ? 'varm' : 'kold']; if (!im || !im.naturalWidth || !f) return null;
    const w = Math.max(1, Math.round((f[2] - f[0]) / 10)), h = Math.max(1, Math.round((f[3] - f[1]) / 10)), l = document.createElement('canvas'); l.width = w; l.height = h;
    const c = l.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0, w, h);
    try { return (masker[n] = { w, h, f, d: c.getImageData(0, 0, w, h).data }); } catch (fejl) { return (masker[n] = { w, h, f, d: null }); }
  }
  function iSkade(id, x, y) {
    const m = maske(id); if (!m) return false; const u = Math.floor((x - m.f[0]) / 10), v = Math.floor((y - m.f[1]) / 10);
    if (!m.d) { const [ax, ay] = mk(id); return Math.hypot(x - ax, y - ay) < 150; }
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = u + i, b = v + j; if (a >= 0 && b >= 0 && a < m.w && b < m.h && m.d[(b * m.w + a) * 4 + 3] > 70) return true; }
    return false;
  }
  // prissedlen på en skade: dens plads i billedet, holdt inden for det, der kan ses (på en liggende telefon er rummet skåret foroven og forneden)
  const synY = y => clamp(y, (66 - oy) / sc, (S.H - 28 - oy) / sc), mk = id => { const m = MAAL.maerke[id]; return m && [m[0], synY(m[1])]; };
  function ramt(px, py) {
    const x = (px - ox) / sc, y = (py - oy) / sc, [dx, dy, dr] = MAAL.doer;
    for (const id of RAEKKE) { if (har.has(id)) continue; const [ax, ay] = mk(id); if (Math.hypot(x - ax, y - ay) < 32) return VARER.find(v => v.id === id); } // selve prissedlen på en skade går forud for alt andet
    for (const v of VARER) { if (v.slags === 'skade' || !fremme(v)) continue; const f = felt(v), luft = v.id === 'taeppe' ? 0 : 14; if (v.id === 'taeppe' && Math.hypot((x - (f[0] + f[2]) / 2) / (f[2] - f[0]), (y - (f[1] + f[3]) / 2) / (f[3] - f[1])) > .42) continue; if (x > f[0] - luft && x < f[2] + luft && y > f[1] - luft && y < f[3] + luft) return v; }
    for (const id of RAEKKE) { if (har.has(id)) continue; const [ax, ay] = mk(id); if (Math.hypot(x - ax, y - ay) < 60) return VARER.find(v => v.id === id); } // først prissedlerne, så selve skaderne
    for (const id of RAEKKE) if (!har.has(id) && iSkade(id, x, y)) return VARER.find(v => v.id === id);
    return Math.hypot(x - dx, y - dy) < dr ? 'doer' : null;
  }

  function tryk(v) {
    if (S.tilstand !== 'spil') return;
    if (v === 'doer') return ud();
    const navn = t[v.id], sk = v.slags === 'skade';
    if (v.slags === 'toej' && ejer(v)) { // tag det på, eller hæng det tilbage
      const nyt = v.id === 'egen' || mig().toej === v.id ? null : v.id; if ((mig().toej || null) === nyt) return;
      mig().toej = nyt; Mission.send('toej', { toej: nyt || '' }); S.lyd('find'); glimt[v.id] = 1; mig().jubel(); sig(nyt ? t.paa : t.af, 2); valgt = null; return liste();
    }
    if (ejer(v)) { glimt[v.id] = 1; S.lyd('tik'); return sig(t.har, 1.8); }
    if (ae < v.pris) { valgt = v; valgtTid = 4; S.lyd('bump'); mig().gys(.5); return sig(t.mangler(navn, v.pris, v.pris - ae), 4); }
    if (valgt !== v) { valgt = v; valgtTid = 5; S.lyd('tik'); mig().kig = kigMod(v); return sig((sk ? t.prisS : t.pris)(navn, v.pris), 4); }
    // købt: æblerne flyver fra tælleren hen til varen
    ae -= v.pris; har.add(v.id); Mission.send('koeb', { ting: v.id, pris: v.pris }); taeller(); valgt = null; glimt[v.id] = 1; S.lyd('stor'); mig().jubel(); ven().jubel();
    const m = midt(v), fra = S.$('.spil-point').getBoundingClientRect(), b = S.boks.getBoundingClientRect();
    for (let i = 0; i < v.pris; i++) flyv.push({ x0: fra.left - b.left + 26, y0: fra.top - b.top + 22, v, t: -i * .12 });
    if (v.slags === 'toej') { mig().toej = v.id; Mission.send('toej', { toej: v.id }); }
    if (sk) { // skaden forsvinder i en sky af støv, og når pejsen er lavet, går lyset fra koldt til varmt
      vaek[v.id] = 1; if (v.id === 'pejs') skift = 0;
      for (let i = 0; i < 16; i++) stoev.push({ x: m[0] + (Math.random() - .5) * 150, y: m[1] + (Math.random() - .5) * 110, r: 26 + Math.random() * 38, t: -Math.random() * .25, vx: (Math.random() - .5) * 60, vy: -20 - Math.random() * 50 });
      S.tone(392, 0, .12, .12, 'triangle'); S.tone(523, .1, .12, .12, 'triangle'); S.tone(659, .2, .22, .12, 'triangle');
      const sidste = !mangler(); sig(sidste ? t.alt : t['f_' + v.id], sidste ? 4 : 3.4); if (sidste) setTimeout(() => { mig().jubel(true); ven().jubel(true); S.lyd('stor'); }, 700);
    } else sig(t.koebt, 2.2);
    liste();
  }
  const kigMod = v => { const [x, y] = midt(v), [fx, fy, fs] = figSted(true); return [clamp((sx(x) - fx) / 300, -1, 1), clamp((sy(y) - (fy - 560 * fs)) / 300, -1, .4)]; };
  const ud = () => { S.lyd('tik'); if (Mission.til) Mission.send('luk'); else location.href = 'univers.html'; };

  // En rigtig liste med knapper til tastatur og skærmlæser. Den ses ikke, men følger med, når noget laves eller købes.
  function liste() {
    const ul = S.$('.hule-liste'); if (!ul) return; ul.textContent = '';
    for (const v of VARER) {
      if (!fremme(v)) continue;
      const li = document.createElement('li'), k = document.createElement('button'); k.type = 'button'; k.dataset.id = v.id;
      k.textContent = ejer(v) ? (v.slags === 'skade' ? t.lavet : t.din)(t[v.id]) : t.koster(t[v.id], v.pris); if (v.slags === 'toej' && ejer(v)) k.setAttribute('aria-pressed', (mig().toej || 'egen') === v.id); if (v.slags === 'skade' && ejer(v)) k.disabled = true;
      k.onfocus = () => { if (!k.matches(':focus-visible')) return; fokus = v; const m = midt(v); if (panMaks) { pan = clamp(m[0] * sc - S.W / 2, 0, panMaks); ox = -pan; } }; k.onblur = () => { if (fokus === v) fokus = null; };
      k.onclick = () => { tryk(v); const ny = S.$(`.hule-liste [data-id="${v.id}"]`); if (ny && !ny.disabled && document.activeElement === document.body) ny.focus(); }; li.append(k); ul.append(li);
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
    for (const k in vaek) if ((vaek[k] -= dt * 1.5) <= 0) delete vaek[k];
    if (skift < 1 && S.har(VARME)) skift = Math.min(1, skift + dt * .7); // bliver koldt, til de varme billeder er hentet
    for (const f of flyv) f.t += dt * 1.9; flyv = flyv.filter(f => f.t < 1);
    for (const p of stoev) { p.t += dt * 1.25; if (p.t > 0) { p.x += p.vx * dt; p.y += p.vy * dt; } } stoev = stoev.filter(p => p.t < 1);
    // det drypper fra loftet ned i spanden, så længe taget er utæt
    if (!har.has('tag') && !rolig) { if ((draabeT -= dt) <= 0) { draabeT = .55 + Math.random() * .7; draaber.push({ y: Math.min(MAAL.spand[1] - 500, (-oy) / sc - 20), v: 260, ring: 0 }); } }
    for (const d of draaber) { if (d.ring) d.ring += dt * 2.6; else { d.v += 2600 * dt; d.y += d.v * dt; if (d.y >= MAAL.spand[1]) { d.y = MAAL.spand[1]; d.ring = .01; } } } draaber = draaber.filter(d => d.ring < 1);
    const m = mig(), v = ven(); if (!valgt && !S.taler()) m.kig = [lerp(m.kig[0], 0, dt * 3), lerp(m.kig[1], 0, dt * 3)];
    v.kig = [lerp(v.kig[0], -.7, dt * 2), 0];
    if (!varm() && !rolig && (kuldeT -= dt) <= 0) { kuldeT = 5 + Math.random() * 5; v.gys(.9); } // den anden fryser, til der er ild i pejsen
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
    const pk = []; for (let i = 0; i < n; i++) { const xa = x0 + (x1 - x0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n; c.moveTo(sx(xa), sy(y0)); c.quadraticCurveTo(sx((xa + xb) / 2), sy(y0 + 120), sx(xb), sy(y0)); for (let k = 1; k < 6; k++) { const u = k / 6; pk.push([lerp(xa, xb, u), y0 + 240 * u * (1 - u)]); } }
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
    skala = bred / rekt[2]; c.save(); c.translate(X, Y + 16 * sc); c.rotate(svaj);
    c.shadowColor = 'rgba(20,10,5,.5)'; c.shadowBlur = 10 * sc; c.shadowOffsetX = 5 * sc; c.shadowOffsetY = 5 * sc; c.drawImage(kilde, ...rekt, -bred / 2, 2 * sc, bred, rekt[3] * skala); c.restore();
  }
  // Rummet i varmt lys (ild i pejsen) eller koldt: grundbilledet, de skader, der ikke er lavet, og de ting, man kan købe eller har købt.
  // Når intet er på vej til at skifte, lægges rummet ned som ét færdigt billede, der kun tegnes om, når det har ændret sig. fast: 'bag' tegner det, der ligger stille,
  // 'for' kun det, der pulserer: ting, man kan købe, og dem, der ligger oven på dem.
  const faerdigt = document.createElement('canvas'); let bagNoegle = '';
  function fastRum(c, v) {
    const noegle = [v, ox, oy, sc, S.W, S.H, S.dpr, [...har].join()].join('|');
    if (noegle !== bagNoegle) { const k = faerdigt, b = k.getContext('2d'); k.width = S.ler.width; k.height = S.ler.height; b.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); b.imageSmoothingQuality = 'medium'; rum(b, v, 1, 'bag'); bagNoegle = noegle; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(faerdigt, 0, 0); c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); rum(c, v, 1, 'for');
  }
  function rum(c, v, a, fast) {
    const b = B[v ? 'bund' : 'bund-kold'], e = v ? '-varm' : '-kold'; if (!b || !b.naturalWidth) return;
    c.save(); if (fast !== 'for') { c.globalAlpha = a; c.drawImage(b, ox, oy, MAAL.w * sc, MAAL.h * sc);
    { const bund = sy(MAAL.h); if (bund < S.H) { const n = b.naturalHeight, k = b.naturalWidth / MAAL.w; c.drawImage(b, 0, n - 46 * k, b.naturalWidth, 46 * k, ox, bund - 1, MAAL.w * sc, S.H - bund + 1); } } // gulvet fortsætter ned under billedet
    for (const s of SKADER) { const u = har.has(s.id) ? (vaek[s.id] || 0) : 1, f = MAAL.skader[s.id][v ? 'varm' : 'kold'], im = B[s.id + e]; if (u <= 0 || !f || !im || !im.naturalWidth) continue; c.globalAlpha = a * u; c.drawImage(im, sx(f[0]), sy(f[1]), (f[2] - f[0]) * sc, (f[3] - f[1]) * sc); } }
    let stille = true; for (const w of VARER) if (w.slags === 'ting' && w.id !== 'lys' && fremme(w)) { const f = (v ? MAAL.ting : MAAL.tingk)[w.id], im = B[w.id + (v ? '' : '-kold')], ej = ejer(w); if (!ej) stille = false; if (fast === (stille ? 'for' : 'bag')) continue; if (!f || !im || !im.naturalWidth) continue; c.globalAlpha = a * (ej ? 1 : (valgt === w ? .62 : .3) + (rolig ? 0 : .06 * Math.sin(S.ur * 2.4))); c.drawImage(im, sx(f[0]), sy(f[1]), (f[2] - f[0]) * sc, (f[3] - f[1]) * sc); }
    c.restore();
  }
  function tegn(c) {
    const v = varm(), lys = v && B.bund.naturalWidth > 0; // lys: de varme billeder er hentet
    if (lys && skift < 1) { rum(c, false, 1); rum(c, true, skift * skift * (3 - 2 * skift)); } else if (Object.keys(vaek).length) rum(c, lys, 1); else fastRum(c, lys);
    if (fremme(VARER.find(w => w.id === 'lys'))) lyskaede(c, har.has('lys'));
    if (har.has('garderobe')) for (const w of VARER) if (w.slags === 'toej') toejPaaKnage(c, w);
    // vandet: en stribe, der løber ned ad væggen, og dråber fra loftet ned i spanden
    if (!har.has('tag')) {
      const [a, b] = MAAL.stribe, bugt = y => a[0] + Math.sin(y * .011) * 9 + Math.sin(y * .029 + 1) * 4; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      for (const [br, farve] of [[34, 'rgba(22,15,11,.2)'], [18, 'rgba(22,15,11,.24)'], [5, 'rgba(170,205,230,.16)']]) { c.strokeStyle = farve; c.lineWidth = br * sc; c.beginPath(); for (let y = a[1]; y <= b[1]; y += 24) c.lineTo(sx(bugt(y)), sy(y)); c.stroke(); } // væggen er mørk og våd, hvor vandet løber
      c.strokeStyle = 'rgba(200,226,244,.6)'; c.lineWidth = Math.max(1.5, 3 * sc);
      for (let i = 0; i < 5; i++) { const u = ((S.ur * .32 + i / 5) % 1), y = lerp(a[1], b[1], u), x = bugt(y) + Math.sin(i * 2.3) * 4; c.globalAlpha = Math.sin(u * Math.PI) * .8; c.beginPath(); c.moveTo(sx(x), sy(y)); c.lineTo(sx(x + 1), sy(y + 34)); c.stroke(); }
      c.globalAlpha = 1;
      for (const d of draaber) { const X = sx(MAAL.spand[0]), Y = sy(d.y); if (d.ring) { c.globalAlpha = 1 - d.ring; c.strokeStyle = 'rgba(215,235,250,.9)'; c.lineWidth = Math.max(1, 2 * sc); c.beginPath(); c.ellipse(X, Y, (8 + d.ring * 46) * sc, (3 + d.ring * 13) * sc, 0, 0, 7); c.stroke(); c.globalAlpha = 1; } else { c.fillStyle = 'rgba(200,228,246,.9)'; c.beginPath(); c.ellipse(X, Y, 4.5 * sc, 11 * sc, 0, 0, 7); c.fill(); } }
      c.restore();
    }
    // fluer om de rådne æbler
    if (!har.has('kurv')) { const [kx, ky] = MAAL.kurv; c.save(); c.fillStyle = '#17130f'; for (let i = 0; i < 4; i++) { const u = rolig ? i * 1.7 : S.ur * (1.7 + i * .23) + i * 2.1, x = kx + Math.sin(u * 1.3) * (70 + i * 16), y = ky - 46 - i * 14 + Math.sin(u * 2.1 + i) * 30, r = Math.max(1.6, 4 * sc); c.beginPath(); c.arc(sx(x), sy(y), r, 0, 7); c.fill(); c.globalAlpha = .5; c.beginPath(); c.ellipse(sx(x) - r, sy(y) - r, r * 1.2, r * .6, -.6, 0, 7); c.ellipse(sx(x) + r, sy(y) - r, r * 1.2, r * .6, .6, 0, 7); c.fillStyle = '#cfd6dc'; c.fill(); c.fillStyle = '#17130f'; c.globalAlpha = 1; } c.restore(); }
    // ilden blafrer, når pejsen er lavet
    if (v) { const [x, y] = MAAL.pejs, bl = rolig ? 1 : .86 + .14 * Math.sin(S.ur * 9) * Math.sin(S.ur * 5.3), R = 330 * sc, g = c.createRadialGradient(sx(x), sy(y), 0, sx(x), sy(y), R); g.addColorStop(0, `rgba(255,150,50,${.3 * bl * skift})`); g.addColorStop(1, 'rgba(255,150,50,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(sx(x) - R, sy(y) - R, R * 2, R * 2); c.restore(); }
    // støvskyen, når noget bliver lavet
    for (const p of stoev) if (p.t > 0) { const X = sx(p.x), Y = sy(p.y), R = p.r * sc * (1 + p.t * 1.4), g = c.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(240,228,205,${.75 * (1 - p.t)})`); g.addColorStop(1, 'rgba(240,228,205,0)'); c.fillStyle = g; c.fillRect(X - R, Y - R, R * 2, R * 2); }
    // prissedler: på skaderne, og på det, man kan købe, men ikke har
    for (const w of VARER) if (!ejer(w) && fremme(w)) { const f = felt(w), m = midt(w); let x = m[0], y = f[3] - 8; if (w.slags === 'skade') y = mk(w.id)[1]; if (w.slags === 'toej') y = f[3] + 6; if (w.id === 'lys') y = f[3] + 14; if (w.id === 'taeppe') y = f[1] + 26; if (w.id === 'stol') y = f[1] + 40; if (w.id === 'billede') y = f[3] + 8; seddel(c, sx(x), sy(synY(y)), w.pris, ae >= w.pris, valgt === w); }
    if (fokus) ring(c, felt(fokus));
    // æbler på vej hen til det, der er købt
    for (const f of flyv) if (f.t > 0) { const m = midt(f.v), u = f.t * f.t * (3 - 2 * f.t), x = lerp(f.x0, sx(m[0]), u), y = lerp(f.y0, sy(m[1]), u) - Math.sin(u * Math.PI) * 90, st = 34 * (1 - u * .3); c.drawImage(B.roed, x - st / 2, y - st / 2, st, st); }
    const a = figSted(false), b = figSted(true); ven().tegn(c, ...a); mig().tegn(c, ...b);
    // i det kolde lys lægges et blåligt skær over figurerne og kanterne, så de hører til i rummet
    if (!v || skift < 1) { const k = v ? 1 - skift : 1, g = c.createRadialGradient(S.W / 2, S.H * .45, S.H * .2, S.W / 2, S.H * .45, Math.max(S.W, S.H) * .75); g.addColorStop(0, `rgba(18,26,48,${.08 * k})`); g.addColorStop(1, `rgba(8,12,26,${.38 * k})`); c.fillStyle = g; c.fillRect(0, 0, S.W, S.H); }
    // viser, at der er mere til siden på en smal skærm
    if (panMaks > 4) for (const [kant, ret] of [[pan > 8, -1], [pan < panMaks - 8, 1]]) if (kant) { const x = ret < 0 ? 16 : S.W - 16, y = S.H * .44, d = rolig ? 0 : Math.sin(S.ur * 3) * 3 * ret; c.save(); c.strokeStyle = 'rgba(251,248,241,.85)'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 6 * ret + d, y - 12); c.lineTo(x + 5 * ret + d, y); c.lineTo(x - 6 * ret + d, y + 12); c.stroke(); c.restore(); }
  }

  // Først hentes kun de billeder, der kan blive brug for: er pejsen lavet, er alt i varmt lys.
  const kold = !varm(), billeder = ['roed'], varme = ['hule/bund']; // varme: de samme ting i varmt lys. Er pejsen kold, hentes de, når man står i hulen
  if (kold) billeder.push('hule/bund-kold');
  for (const s of SKADER) if (!har.has(s.id)) { if (s.id !== 'pejs') varme.push(`hule/${s.id}-varm`); if (kold) billeder.push(`hule/${s.id}-kold`); }
  for (const n of ['taeppe', 'stol', 'billede']) { varme.push('hule/' + n); if (kold) billeder.push(`hule/${n}-kold`); }
  if (q.has('proeve')) window.huleProeve = { har, VARER, tryk: id => tryk(VARER.find(v => v.id === id)), ramt: (x, y) => { const v = ramt(x, y); return v && (v.id || v); }, sted: id => { const m = MAAL.maerke[id] ? mk(id) : midt(VARER.find(v => v.id === id)); return [sx(m[0]), sy(m[1])]; }, ae: () => ae, giv: n => { ae = n; taeller(); } };
  if (kold) VARME.push(...varme.map(n => n.slice(5))); else billeder.push(...varme);
  S.koer(billeder, kold ? varme : []).then(() => { if (Mission.til && S.tilstand === 'start' && S.boks.classList.contains('klar')) S.start(Mission.hvem); });
})();
