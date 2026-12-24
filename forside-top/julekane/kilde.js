// Julekanen inde i forsidens luftfoto på pc og telefon, juleaften og de to juledage. Hentes af script.js i stedet for julemand.js.
// Kilden til julekane.js i roden. Byg med:  cd forside-top/julekane && npm install && npm run byg
//
// Turen: ind fra øst over sommerhusene og Askø by, en runde over Lilleø, lavt hen over det mørke hav med en julehilsen, og væk i horisonten.
// Kane, julemand og rensdyr er en lille 3D-model (three.js), som tegnes oven på fotoet med et kamera, der svarer til fotografens:
// samme horisont og samme perspektiv. Derfor passer størrelse, drejning, krængning og skygge på jorden af sig selv, hele vejen.
// Stjernestøv, gaveskygger og glimt tegnes på et almindeligt lærred nedenunder.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

(function () {
  // Pc (fra 901 px): fotoet i .h-luft. Telefon (til 620 px): fotoet i .h-top. Det er samme foto og samme udsnit, så ruten og målene passer begge steder.
  const SMAL = matchMedia('(max-width:620px)'), BRED = matchMedia('(min-width:901px)'), lille = SMAL.matches;
  const luft = document.querySelector(lille ? '.h-forside .h-top' : '.h-forside .h-luft'), foto = luft && luft.querySelector('picture');
  if (!foto || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // ---- fotoets kamera. Enheden er kameraets højde over havet (1). X er mod højre, D er afstanden ind i billedet.
  const VH = .16;            // horisonten i fotoet (andel af højden fra toppen)
  const F = 1.1;             // brændvidde i forhold til fotoets bredde
  const KM = lille ? .066 : .052;   // så stor er en meter af modellen (kanen er meget større end en rigtig, ellers kunne man ikke se den; på telefon lidt større endnu)
  // Ruten: [sekund, X, D, højde]. Ind fra øst, lavt hen over sommerhusene og Askø by, en runde over Lilleø, tilbage øst om Askø,
  // lavt og langsomt hen over det mørke hav foran øen (her kommer hilsenen), og så væk mod horisonten mellem Femø og Fejø.
  // Lavet med farter pr. punkt, så svingene er bløde (højst ca. 45 grader i sekundet). Ret ikke et enkelt punkt uden at se hele turen.
  const VEJ = [[0, 5.2, 5, .3], [2.6, 2.75, 3.95, .28], [4.44, 1.15, 3.52, .27], [5.68, .22, 3.58, .27], [6.95, -.5, 4.15, .275], [8.39, -1.05, 5.2, .28], [9.78, -1.3, 6.5, .26],
    [11.04, -1.05, 7.7, .24], [12.21, -.15, 8.3, .24], [13.39, .9, 8.15, .24], [14.69, 1.8, 7.3, .27], [16.08, 2.3, 6, .3], [17.46, 1.95, 4.7, .28], [18.76, 1.55, 3.6, .22],
    [19.92, 1.15, 2.8, .15], [21.05, .65, 2.34, .11], [22.58, -.05, 2.28, .105], [23.96, -.6, 2.6, .13], [25.24, -.92, 3.3, .18], [26.46, -.98, 4.3, .24], [27.86, -.85, 5.8, .3],
    [29.81, -.55, 9, .44], [31.92, -.15, 15, .6], [34, .3, 25, .8], [36, .8, 40, 1], [37.91, 1.4, 60, 1.3]];
  // På telefon ses kun fotoets midte (ca. 5-94 % af bredden), så runden øst om Askø trækkes lidt ind, ellers flyver kanen ud af skærmen
  if (lille) [[9, .95], [10, .86], [11, .78], [12, .78], [13, .78], [14, .84], [15, .95]].forEach(([i, f]) => { VEJ[i][1] *= f; });
  const SLUT = 35;
  // Hvor gaverne lander: [u, v i fotoet, og mellem hvilke sekunder kanen er der]. Gården mod øst, sommerhusområdet, Askø by, Lilleø
  // og til sidst rækken af huse fra færgehavnen og op langs vestkysten (Lucas bad selv om dem).
  const MAAL = [[.762, .598, 2, 9],   // gården øst for sommerhusene (Lucas bad selv om den); på plænen foran husene
    [.668, .566, 2, 9], [.634, .538, 2, 9], [.612, .588, 2, 9], [.583, .548, 2, 9], [.556, .578, 2, 9], [.531, .546, 2, 9], [.508, .562, 2, 9],
    [.452, .458, 2, 9], [.436, .472, 2, 9], [.424, .452, 2, 9], [.41, .464, 2, 9], [.398, .447, 2, 9],
    [.34, .366, 9.5, 15], [.385, .362, 9.5, 15], [.43, .36, 9.5, 15], [.49, .356, 9.5, 15], [.55, .357, 9.5, 15],
    [.088, .646, 23.5, 28], [.126, .613, 23.5, 28], [.157, .568, 23.5, 28], [.186, .513, 23.5, 28], [.207, .489, 23.5, 28], [.245, .467, 23.5, 28]];
  // Hilsenen over det mørke hav
  const HILS_T = lille ? 23.3 : 21.7, HILS_TEKST = { da: 'God jul til alle på Askø og Lilleø', en: 'Merry Christmas to everyone on Askø and Lilleø', de: 'Frohe Weihnachten an alle auf Askø und Lilleø' };

  function sted(t) {
    t = Math.max(0, Math.min(VEJ[VEJ.length - 1][0], t));
    let i = 0; while (i < VEJ.length - 2 && t > VEJ[i + 1][0]) i++;
    const a = VEJ[i], b = VEJ[i + 1], f = VEJ[Math.max(0, i - 1)], e = VEJ[Math.min(VEJ.length - 1, i + 2)], d = b[0] - a[0], s = (t - a[0]) / d, ud = [];
    for (let k = 1; k < 4; k++) {
      const ma = (b[k] - f[k]) / (b[0] - f[0]) * d, mb = (e[k] - a[k]) / (e[0] - a[0]) * d, s2 = s * s, s3 = s2 * s;
      ud.push((2 * s3 - 3 * s2 + 1) * a[k] + (s3 - 2 * s2 + s) * ma + (-2 * s3 + 3 * s2) * b[k] + (s3 - s2) * mb);
    }
    return new T.Vector3(ud[0], ud[2], -ud[1]);          // three.js ser ned ad -z
  }
  const retning = (t) => Math.atan2(sted(t + .04).z - sted(t - .04).z, sted(t + .04).x - sted(t - .04).x);
  function frem(t, afstand) {                              // tidspunktet, hvor ruten er "afstand" længere fremme end ved t
    if (!afstand) return t;
    const p = sted(t); let a = t, b = t + 3;
    for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (sted(m).distanceTo(p) < afstand) a = m; else b = m; }
    return (a + b) / 2;
  }

  // ---- modellen (i meter, fronten mod +X)
  let sc, cam, r, sol, jord, enheder = [], dyr = [], led = [], pakker = [];
  function byg() {
    r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setClearColor(0, 0); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true; r.shadowMap.type = T.VSMShadowMap;
    lag3 = r.domElement; lag3.setAttribute('aria-hidden', 'true'); lag3.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none';
    sc = new T.Scene(); sc.fog = new T.Fog(0xacceea, 6.5, 42);        // dis, når kanen er langt ude over havet
    cam = new T.PerspectiveCamera(); cam.position.set(0, 1, 0); cam.updateMatrixWorld();
    sol = new T.DirectionalLight(0xfff3dc, 3.3); sol.castShadow = true;
    Object.assign(sol.shadow.camera, { left: -1.1, right: 1.1, top: 1.1, bottom: -1.1, near: .2, far: 8 }); sol.shadow.camera.updateProjectionMatrix(); sol.shadow.mapSize.set(1024, 1024);
    sol.shadow.bias = -.0004; sol.shadow.normalBias = .003; sol.shadow.radius = 4; sol.shadow.blurSamples = 8;
    const fyld = new T.DirectionalLight(0xbcd8ff, .5); fyld.position.set(6, 4, 10);
    sc.add(sol, sol.target, fyld, new T.HemisphereLight(0xcfe6ff, 0x3f6f6a, 1.5));
    jord = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: .3, fog: false })); jord.rotation.x = -Math.PI / 2; jord.receiveShadow = true; sc.add(jord);

    function stoej(farve, streg, n = 2600, lang = 9) {
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
      g.fillStyle = farve; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < n; i++) {
        const x = Math.random() * 256, y = Math.random() * 256, l = 2 + Math.random() * lang;
        g.strokeStyle = streg[i % streg.length]; g.globalAlpha = .1 + Math.random() * .22; g.lineWidth = .6 + Math.random();
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (Math.random() - .5) * 3); g.stroke();
      }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.repeat.set(3, 2); return t;
    }
    const M = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: .9, metalness: 0 }, o));
    const pels = M({ map: stoej('#7a5235', ['#3f2817', '#a57a52', '#5a3a23']) }), pelsMoerk = M({ map: stoej('#553621', ['#2c1a0e', '#77502f']) });
    const pelsLys = M({ map: stoej('#e9dcc4', ['#fff8ea', '#c7b697']) }), hov = M({ color: '#1d1410', roughness: .5 }), gevir = M({ color: '#d9c9a3', roughness: .7 });
    const sort = M({ color: '#15100d', roughness: .35 }), roed = new T.MeshPhysicalMaterial({ color: '#b3121b', roughness: .32, clearcoat: .8, clearcoatRoughness: .25 });
    const roedStof = M({ map: stoej('#b31a1f', ['#7e0d12', '#d73a35'], 1800, 5), roughness: 1 }), hvidPels = M({ map: stoej('#f6f3ec', ['#ffffff', '#d5d0c4'], 2200, 4), roughness: 1 });
    const guld = M({ color: '#e2b24a', roughness: .28, metalness: .9 }), laeder = M({ color: '#5a1a14', roughness: .6 }), hud = M({ color: '#e9b99a', roughness: .7 });
    const saek = M({ map: stoej('#7b5a34', ['#4f381d', '#a17d4c', '#5f4526'], 3200, 6), roughness: 1 });
    const rudolfNaese = new T.MeshStandardMaterial({ color: '#ff2a1c', emissive: '#ff1a0c', emissiveIntensity: 2.2, roughness: .3 });

    const kugle = (mat, x, y, z, sx, sy = sx, sz = sx) => { const m = new T.Mesh(new T.SphereGeometry(1, 26, 18), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };
    function stang(mat, a, b, ra, rb = ra) {             // kegle mellem to punkter med runde ender
      a = new T.Vector3(...a); b = new T.Vector3(...b); const d = b.clone().sub(a), l = d.length(), g = new T.Group();
      const c = new T.Mesh(new T.CylinderGeometry(rb, ra, l, 12), mat); c.position.y = l / 2;
      const e1 = new T.Mesh(new T.SphereGeometry(ra, 12, 8), mat), e2 = new T.Mesh(new T.SphereGeometry(rb, 12, 8), mat); e2.position.y = l;
      g.add(c, e1, e2); g.position.copy(a); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return g;
    }
    const roer = (mat, pkt, rad) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pkt.map(p => new T.Vector3(...p))), 28, rad, 6), mat);
    const kasse = (mat, x, y, z, sx, sy, sz) => { const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); return m; };
    // Slår alle faste dele i en gruppe sammen til ét stykke pr. materiale (langt færre tegnekald). Grupper mærket "led" bevæger sig og røres ikke.
    function flet(gr) {
      gr.updateMatrixWorld(true); const inv = gr.matrixWorld.clone().invert(), bunker = new Map(), vaek = [];
      (function ned(o) { for (const b of o.children) { if (b.userData.led) continue; if (b.isMesh) { const geo = b.geometry.index ? b.geometry.toNonIndexed() : b.geometry.clone();
        geo.applyMatrix4(b.matrixWorld.clone().premultiply(inv)); for (const n of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(n)) geo.deleteAttribute(n);
        (bunker.get(b.material) || bunker.set(b.material, []).get(b.material)).push(geo); } else ned(b); if (b.parent === gr) vaek.push(b); } })(gr);
      for (const b of vaek) if (!b.userData.led) gr.remove(b);
      for (const [mat, geos] of bunker) { const m = new T.Mesh(mergeGeometries(geos), mat); m.castShadow = m.receiveShadow = true; gr.add(m); }
      return gr;
    }
    const ledd = () => { const g = new T.Group(); g.userData.led = true; return g; };

    function rensdyr(rudolf, forskyd) {
      const g = new T.Group(), krop = new T.Group(); g.add(krop);
      const prof = [[-.8, 0], [-.76, .16], [-.6, .29], [-.3, .33], [.05, .33], [.35, .37], [.6, .35], [.76, .24], [.84, 0]].map(([x, rr]) => new T.Vector2(rr, x));
      const torso = new T.Mesh(new T.LatheGeometry(new T.SplineCurve(prof).getPoints(30), 22), pels); torso.rotation.z = -Math.PI / 2; torso.scale.set(1, 1, .86); torso.position.y = 1.1;
      krop.add(torso, kugle(pelsLys, .12, .9, 0, .56, .16, .22), kugle(pelsLys, -.8, 1.2, 0, .1, .13, .1), kugle(pelsMoerk, -.05, 1.33, 0, .6, .12, .2),
        stang(pels, [.6, 1.2, 0], [1.06, 1.8, 0], .24, .14), stang(pelsLys, [.74, 1.02, 0], [1.04, 1.56, 0], .17, .11));
      const krave = new T.Mesh(new T.TorusGeometry(.26, .05, 8, 22), roedStof); krave.position.set(.72, 1.36, 0); krave.rotation.set(0, Math.PI / 2, 0); krave.rotation.z = -.55;
      const gjord = new T.Mesh(new T.TorusGeometry(.36, .035, 8, 22), roedStof); gjord.position.set(.1, 1.1, 0); gjord.rotation.y = Math.PI / 2; gjord.scale.set(.86, 1, 1);
      krop.add(krave, gjord); for (const a of [-1, 0, 1]) krop.add(kugle(guld, .84 - Math.abs(a) * .04, 1.1 + Math.abs(a) * .07, a * .19, .055));
      const hoved = ledd(); hoved.position.set(1.08, 1.84, 0);
      hoved.add(kugle(pels, .04, .04, 0, .2, .16, .15), stang(pels, [.08, .02, 0], [.4, -.1, 0], .125, .085), kugle(pelsLys, .36, -.15, 0, .1, .045, .07),
        rudolf ? kugle(rudolfNaese, .49, -.1, 0, .08) : kugle(sort, .47, -.1, 0, .055), kugle(sort, .16, .09, .125, .03), kugle(sort, .16, .09, -.125, .03));
      for (const s of [1, -1]) hoved.add(stang(pels, [-.04, .14, s * .1], [-.16, .26, s * .22], .05, .025),
        roer(gevir, [[0, .16, s * .07], [-.12, .42, s * .2], [-.32, .66, s * .36], [-.28, .92, s * .42]], .026), roer(gevir, [[-.12, .42, s * .2], [.06, .6, s * .26], [.12, .78, s * .24]], .02),
        roer(gevir, [[-.3, .64, s * .35], [-.5, .76, s * .4], [-.56, .92, s * .38]], .018), roer(gevir, [[0, .18, s * .07], [.16, .3, s * .1], [.24, .42, s * .09]], .016));
      flet(hoved);
      const ben = [];
      for (const [x, z, forben] of [[.46, .15, 1], [.46, -.15, 1], [-.5, .16, 0], [-.5, -.16, 0]]) {
        const ov = ledd(); ov.position.set(x, .98, z); ov.add(stang(pels, [0, .08, 0], [0, -.44, 0], forben ? .1 : .135, .055));
        const ned = ledd(); ned.position.y = -.44; ned.add(stang(pelsMoerk, [0, 0, 0], [0, -.46, 0], .05, .036), stang(hov, [0, -.46, 0], [.03, -.54, 0], .045, .052));
        flet(ned); flet(ov); ov.add(ned); krop.add(ov); ben.push({ ov, ned, forben, fase: z > 0 ? 0 : .55 });
      }
      flet(krop); krop.add(hoved);
      g.userData.stil = (f) => {                           // f = 0..1 i galoppen
        const p = (f + forskyd) * Math.PI * 2;
        for (const b of ben) {
          const s = Math.sin(p + b.fase), c = Math.cos(p + b.fase);
          if (b.forben) { b.ov.rotation.z = .25 + .95 * s; b.ned.rotation.z = -.15 - .75 * Math.max(0, -c) - .25 * Math.max(0, -s); }
          else { b.ov.rotation.z = -.2 - .9 * s; b.ned.rotation.z = .2 + .8 * Math.max(0, c) + .2 * Math.max(0, s); }
        }
        krop.rotation.z = .05 * Math.sin(p + .6); krop.position.y = .07 * Math.sin(p + 1.2); hoved.rotation.z = -.1 - .08 * Math.sin(p + .9);
      };
      return g;
    }
    function gave(farve, baand, st) {
      const q = new T.Group(), papir = new T.MeshPhysicalMaterial({ color: farve, roughness: .35, clearcoat: .5 }), bm = M({ color: baand, roughness: .4 });
      q.add(kasse(papir, 0, 0, 0, st, st * .8, st), kasse(bm, 0, 0, 0, st * 1.02, st * .82, st * .16), kasse(bm, 0, 0, 0, st * .16, st * .82, st * 1.02),
        kugle(bm, .05 * st / .3, st * .46, 0, st * .16, st * .1, st * .1), kugle(bm, -.05 * st / .3, st * .46, 0, st * .16, st * .1, st * .1));
      return flet(q);
    }
    const GAVER = [['#c8202a', '#ffffff'], ['#1f7a3d', '#f2d27a'], ['#2456a6', '#e8e8f0'], ['#e3b23c', '#b3121b']];
    function kane() {
      const g = new T.Group(), s = new T.Shape();
      s.moveTo(-1.45, .5); s.lineTo(1, .5); s.bezierCurveTo(1.45, .52, 1.62, .85, 1.5, 1.22); s.bezierCurveTo(1.46, 1.38, 1.55, 1.52, 1.72, 1.5);
      s.bezierCurveTo(1.6, 1.68, 1.3, 1.62, 1.22, 1.36); s.bezierCurveTo(1.1, 1.08, .8, 1.02, .5, 1.02); s.lineTo(-.5, 1.06); s.bezierCurveTo(-.95, 1.1, -1.3, 1.4, -1.5, 1.86);
      s.bezierCurveTo(-1.6, 1.98, -1.78, 1.92, -1.74, 1.76); s.bezierCurveTo(-1.6, 1.3, -1.6, .9, -1.45, .5);
      for (const z of [.62, -.68]) { const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .06, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, curveSegments: 16 }), roed); m.position.z = z; g.add(m); }
      const kant = [[-1.74, 1.78], [-1.52, 1.9], [-1.3, 1.44], [-.95, 1.14], [-.5, 1.08], [.5, 1.04], [.85, 1.06], [1.14, 1.22], [1.26, 1.5], [1.5, 1.62], [1.72, 1.52]];
      for (const z of [.66, -.66]) g.add(roer(guld, kant.map(p => [p[0], p[1], z]), .032));
      g.add(kasse(roed, -.2, .56, 0, 2.5, .08, 1.3), kasse(roed, 1.2, .95, 0, .08, .8, 1.3), kasse(roed, -1.5, 1.15, 0, .08, 1.3, 1.3), kasse(laeder, -.25, .9, 0, .7, .14, 1.2), kasse(laeder, -.62, 1.2, 0, .12, .6, 1.2));
      for (const z of [.6, -.6]) {
        g.add(roer(guld, [[1.95, 1.12, z], [2.02, .86, z], [1.84, .36, z], [1.3, .06, z], [.2, .04, z], [-1.4, .04, z], [-1.85, .1, z], [-1.98, .22, z]], .045));
        for (const x of [.9, -.1, -1.1]) g.add(stang(guld, [x, .06, z], [x * .92, .5, z], .03));
      }
      const j = new T.Group(); j.position.set(-.1, 0, 0); g.add(j);     // julemanden
      j.add(kugle(roedStof, -.1, 1.5, 0, .44, .5, .46), kugle(roedStof, .12, 1.12, .2, .3, .2, .2), kugle(roedStof, .12, 1.12, -.2, .3, .2, .2));
      const baelte = new T.Mesh(new T.TorusGeometry(.44, .055, 8, 22), sort); baelte.position.set(-.1, 1.38, 0); baelte.rotation.x = Math.PI / 2; baelte.scale.set(1, 1.05, 1);
      const pelskant = new T.Mesh(new T.TorusGeometry(.3, .08, 8, 20), hvidPels); pelskant.position.set(-.08, 1.9, 0); pelskant.rotation.x = Math.PI / 2;
      const hue = new T.Mesh(new T.ConeGeometry(.2, .52, 16), roedStof); hue.position.set(-.16, 2.46, 0); hue.rotation.z = .75;
      const huekant = new T.Mesh(new T.TorusGeometry(.19, .065, 8, 20), hvidPels); huekant.position.set(-.03, 2.28, 0); huekant.rotation.set(Math.PI / 2, .25, 0);
      j.add(baelte, kasse(guld, .34, 1.38, 0, .05, .14, .16), pelskant, hue, huekant, kugle(hvidPels, -.4, 2.58, 0, .085),
        kugle(hud, -.02, 2.14, 0, .2, .21, .19), kugle(hvidPels, .1, 2, 0, .2, .22, .21), kugle(hvidPels, .16, 1.86, 0, .15, .2, .15), kugle(hud, .2, 2.14, 0, .045), kugle(hvidPels, .15, 2.08, 0, .1, .04, .13));
      for (const z of [.36, -.36]) j.add(stang(roedStof, [-.1, 1.78, z * 1.1], [.3, 1.5, z], .15, .12), stang(roedStof, [.3, 1.5, z], [.72, 1.56, z * .7], .12, .1), kugle(hvidPels, .74, 1.56, z * .7, .12), kugle(sort, .86, 1.57, z * .68, .1),
        stang(sort, [.56, .62, z * .6], [.9, .62, z * .6], .11, .1), stang(roedStof, [.14, 1.08, z * .6], [.56, .72, z * .6], .15, .12));
      g.add(kugle(saek, -1.02, 1.42, 0, .62, .78, .6), kugle(saek, -1, 2.02, 0, .44, .36, .44));          // sækken med gaver
      const snor = new T.Mesh(new T.TorusGeometry(.4, .04, 8, 20), guld); snor.position.set(-1, 2.1, 0); snor.rotation.x = Math.PI / 2; g.add(snor);
      [[1, -1.2, 2.34, .12, .34, .3], [0, -.86, 2.36, -.14, .3, -.4], [2, -1.02, 2.5, -.02, .26, .9], [3, -.78, 2.28, .22, .22, 1.3]].forEach(([n, x, y, z, st, rot]) => {
        const q = gave(GAVER[n][0], GAVER[n][1], st); q.position.set(x, y, z); q.rotation.set(rot * .4, rot, rot * .3); g.add(q); });
      return flet(g);
    }

    // Spandet: kanen bagest, tre par rensdyr og Rudolf forrest. Hver enhed følger ruten for sig, så spandet bøjer med i svinget.
    const enhed = (frem_m) => { const ydre = new T.Group(), indre = new T.Group(); indre.scale.setScalar(KM); ydre.add(indre); sc.add(ydre); const e = { ydre, indre, frem: frem_m * KM, krænge: 0 }; enheder.push(e); return e; };
    const k = enhed(0); k.indre.add(kane());
    [[3.5, 0], [5.7, .52], [7.9, .17]].forEach(([x, f]) => { const e = enhed(x);
      for (const [z, df] of [[.62, 0], [-.62, .31]]) { const d = rensdyr(false, f + df); d.position.set(0, .05, z); e.indre.add(d); dyr.push(d); }
      const stel = new T.Group(); stel.add(stang(laeder, [-1, 1.16, 0], [1.25, 1.16, 0], .03), stang(laeder, [.65, 1.2, .58], [.65, 1.2, -.58], .025)); e.indre.add(flet(stel)); });
    const ru = enhed(10.2); const rd = rensdyr(true, .7); rd.position.y = .05; ru.indre.add(rd); dyr.push(rd);
    // skagler og tømmer mellem enhederne (strækkes hvert billede)
    const snorGeo = new T.CylinderGeometry(1, 1, 1, 6); snorGeo.translate(0, .5, 0);
    const bind = (a, pa, b, pb, tyk, mat) => { const m = new T.Mesh(snorGeo, mat); m.castShadow = true; sc.add(m); led.push({ m, a, pa: new T.Vector3(...pa), b, pb: new T.Vector3(...pb), tyk: tyk * KM }); };
    bind(enheder[0], [1.9, 1.05, 0], enheder[1], [-1, 1.16, 0], .03, laeder); bind(enheder[1], [1.25, 1.16, 0], enheder[2], [-1, 1.16, 0], .03, laeder);
    bind(enheder[2], [1.25, 1.16, 0], enheder[3], [-1, 1.16, 0], .03, laeder); bind(enheder[3], [1.25, 1.16, 0], enheder[4], [-.75, 1.15, 0], .03, laeder);
    for (const z of [1, -1]) bind(enheder[0], [.66, 1.6, z * .26], enheder[1], [.7, 1.45, z * .62], .014, sort);
    // gaverne, der kastes ned
    MAAL.forEach((m, i) => { const q = gave(GAVER[i % 4][0], GAVER[i % 4][1], 1); q.visible = false; sc.add(q); pakker.push(q); });
  }

  // ---- lærrederne
  const lag = document.createElement('canvas'); lag.setAttribute('aria-hidden', 'true'); lag.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  const g = lag.getContext('2d'); let lag3 = null;
  function plet(farve, stjerne) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), rr = k.createRadialGradient(32, 32, 0, 32, 32, 32);
    rr.addColorStop(0, 'rgba(255,255,255,1)'); rr.addColorStop(.18, farve + ',.85)'); rr.addColorStop(.5, farve + ',.22)'); rr.addColorStop(1, farve + ',0)'); k.fillStyle = rr; k.fillRect(0, 0, 64, 64);
    if (stjerne) { k.globalCompositeOperation = 'lighter'; for (const a of [0, Math.PI / 2]) { k.save(); k.translate(32, 32); k.rotate(a); const l = k.createLinearGradient(-32, 0, 32, 0);
      l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.5, 'rgba(255,255,255,.95)'); l.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = l; k.fillRect(-32, -1.4, 64, 2.8); k.restore(); } }
    return c;
  }
  const PLET = [plet('rgba(255,232,170'), plet('rgba(255,205,104'), plet('rgba(255,244,214'), plet('rgba(255,222,140', true)];
  const SKYGGE = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const k = c.getContext('2d'); k.scale(2, 1);
    const rr = k.createRadialGradient(32, 32, 0, 32, 32, 32); rr.addColorStop(0, 'rgba(4,18,26,1)'); rr.addColorStop(.55, 'rgba(4,18,26,.55)'); rr.addColorStop(1, 'rgba(4,18,26,0)'); k.fillStyle = rr; k.fillRect(0, 0, 64, 64); return c; })();

  const sprog = (document.documentElement.lang || 'da').slice(0, 2), hils = document.createElement('div');
  hils.setAttribute('aria-hidden', 'true');
  hils.style.cssText = "position:absolute;left:0;top:0;text-align:center;white-space:nowrap;pointer-events:none;" + (lille ? 'white-space:normal;text-wrap:balance;box-sizing:border-box;padding:0 20px;' : '') + "opacity:0;font-family:'Source Serif 4',Georgia,serif;font-weight:600;line-height:1.15;color:#FFF3D6;text-shadow:0 0 14px rgba(255,200,90,.55),0 2px 10px rgba(0,10,25,.85)" + (lille ? ',0 0 16px rgba(0,10,25,.8),0 0 5px rgba(0,10,25,.7)' : '');
  const l1 = document.createElement('div'), l2 = document.createElement('div'); l1.textContent = HILS_TEKST[sprog] || HILS_TEKST.da; l2.textContent = 'Ho ho ho!';
  l2.style.cssText = 'font-size:1.45em;color:#FFD98A;margin-top:.1em'; hils.append(l1, l2);
  let x0 = 0, y0 = 0, w = 1, h = 1, dpr = 1, CW = 1, CH = 1, knap = 0;
  function maal() {
    const a = luft.getBoundingClientRect(), b = foto.getBoundingClientRect();
    CW = a.width; CH = a.height; x0 = b.left - a.left; y0 = b.top - a.top; h = b.height; w = lille ? b.width : h * 2200 / 1521;   // pc-fotoet har lidt ekstra vand til højre; ruten regnes i det gamle udsnit
   
    dpr = Math.min(devicePixelRatio || 1, 2); if (CW * CH * dpr * dpr > 4.6e6) dpr = Math.sqrt(4.6e6 / (CW * CH));
    lag.width = Math.round(CW * dpr); lag.height = Math.round(CH * dpr);
    r.setPixelRatio(dpr); r.setSize(CW, CH);
    // Kameraet: vandret, i højden 1, med horisonten på fotoets horisont og fotoets perspektiv
    const f = F * w, n = .05, fa = 300;
    cam.projectionMatrix.set(2 * f / CW, 0, -(2 * (x0 + .5 * w) / CW - 1), 0, 0, 2 * f / CH, -(1 - 2 * (y0 + VH * h) / CH), 0, 0, 0, -(fa + n) / (fa - n), -2 * fa * n / (fa - n), 0, 0, -1, 0);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    skrift();
  }
  function skrift() {
    hils.style.fontSize = (lille ? Math.max(15, Math.min(19, CW * .043)) : Math.max(16, Math.min(36, w * .028))) + 'px';
    if (lille) {                                             // på telefon: helst på én linje (lidt mindre skrift til engelsk og tysk), ellers brydes linjen
      hils.style.width = 'auto'; hils.style.whiteSpace = 'nowrap'; const fuld = l1.getBoundingClientRect().width, nu = parseFloat(hils.style.fontSize);
      hils.style.fontSize = Math.max(13.5, Math.min(nu, nu * (CW - 52) / fuld)) + 'px'; hils.style.whiteSpace = 'normal'; hils.style.width = CW + 'px';
      const k = document.querySelector('.h-forside .hero-actions'); knap = k ? k.getBoundingClientRect().top - luft.getBoundingClientRect().top : CH;
    }
  }
  // et punkt i verden (three.js-koordinater) -> sted i fotoet (u, v)
  const iFoto = (p) => ({ u: .5 + F * p.x / -p.z, v: VH + F * (w / h) * (1 - p.y) / -p.z });
  const paaJord = (u, v) => { const D = F * (w / h) / (v - VH); return new T.Vector3((u - .5) * D / F, 0, -D); };

  let stoev = [], kast = [], start = 0, tur = 0, igang = false, sidst = 0, bag0 = null;
  const tilf = (a, b) => a + Math.random() * (b - a), OP = new T.Vector3(0, 1, 0), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), mm = new T.Matrix4(), q1 = new T.Quaternion(), XA = new T.Vector3(1, 0, 0);

  function nyTur(nu) {
    start = nu; sidst = 0; stoev = []; bag0 = null;
    kast = MAAL.map(([u, v, fra, til], i) => {
      const maalet = paaJord(u, v), fald = tilf(1.25, 1.7); let bedst = 0, bd = 1e9;
      for (let t = fra; t < til; t += .05) {              // slip gaven, når den med kanens fart lander nærmest målet
        const p = sted(t), fart = sted(t + .1).sub(p).multiplyScalar(10 * fald * .55), d = Math.hypot(p.x + fart.x - maalet.x, p.z + fart.z - maalet.z);
        if (d < bd) { bd = d; bedst = t; }
      }
      pakker[i].visible = false;
      return { u, v, maalet, stor: Math.max(1, Math.min(1.9, -maalet.z / 4.4)), t0: bedst + tilf(-.1, .1), fald, akse: new T.Vector3(tilf(-1, 1), tilf(-1, 1), tilf(-1, 1)).normalize(), snur: tilf(5, 9), hvil: tilf(0, 6.28), landet: false, fra: null };
    });
  }

  function tegn() {
    if (!igang) return;
    const t = (performance.now() - start) / 1000, dt = Math.min(.05, Math.max(0, t - sidst)); sidst = t;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, CW, CH);
    const px = (u) => x0 + u * w, py = (v) => y0 + v * h;
    const flyver = t <= SLUT, ude = Math.max(0, Math.min(1, (SLUT + 6 - t) / 1.5));          // gaverne bliver liggende lidt og forsvinder så
    const syn = Math.min(1, (SLUT - t) / 2);

    // spandet
    for (const e of enheder) e.ydre.visible = flyver;
    for (const l of led) l.m.visible = flyver;
    let bag = null, naer = 0;
    if (flyver) {
      const fase = (t * 2.6) % 1;
      for (const d of dyr) d.userData.stil(fase);
      for (const e of enheder) {
        const te = frem(t, e.frem), p = sted(te), q = sted(te + .05);
        X.copy(q).sub(p).normalize(); Z.crossVectors(X, OP).normalize(); Y.crossVectors(Z, X);
        let dv = retning(te + .25) - retning(te - .25); dv = Math.atan2(Math.sin(dv), Math.cos(dv)) / .5;       // hvor hurtigt den drejer
        e.krænge += (Math.max(-.5, Math.min(.5, dv * .85)) - e.krænge) * Math.min(1, dt * 5);                   // krænger ind i svinget
        e.ydre.position.copy(p); e.ydre.quaternion.setFromRotationMatrix(mm.makeBasis(X, Y, Z)).multiply(q1.setFromAxisAngle(XA, e.krænge));
        e.ydre.updateMatrixWorld(true);
      }
      enheder[0].indre.rotation.z = .03 * Math.sin(fase * 6.28); enheder[0].indre.position.y = .05 * KM * Math.sin(fase * 6.28 + 1); enheder[0].ydre.updateMatrixWorld(true);
      for (const l of led) {
        const a = l.a.indre.localToWorld(X.copy(l.pa)), b = l.b.indre.localToWorld(Y.copy(l.pb)), d = Z.copy(b).sub(a), len = d.length();
        l.m.position.copy(a); l.m.quaternion.setFromUnitVectors(OP, d.normalize()); l.m.scale.set(l.tyk, len, l.tyk);
      }
      const p0 = enheder[0].ydre.position; naer = Math.min(1.5, 3.9 / -p0.z);
      sol.target.position.copy(p0); sol.position.set(p0.x - 1.1, p0.y + 2.6, p0.z + 1.5); sol.target.updateMatrixWorld();
      jord.material.opacity = .32 * Math.max(0, Math.min(1, (9 - -p0.z) / 3)) * Math.max(0, syn);
      bag = iFoto(enheder[0].indre.localToWorld(X.set(-1.9, 1.1, 0)));
    }
    if (lag3) lag3.style.opacity = flyver ? Math.max(0, syn) : ude;

    // gaverne
    kast.forEach((a, i) => {
      const f = (t - a.t0) / a.fald, pk = pakker[i]; if (f < 0) return;
      if (!a.fra) { a.fra = enheder[0].indre.localToWorld(new T.Vector3(-1, 2.2, 0)); pk.visible = true; }
      const f1 = Math.min(1, f), st = KM * (.9 - .45 * f1) * a.stor * (lille ? 1.35 : 1);        // gaverne på Lilleø er længere væk og gøres lidt større, så de kan ses
      pk.scale.setScalar(st * Math.min(1, ude * 1.2));
      pk.position.set(a.fra.x + (a.maalet.x - a.fra.x) * f1, a.fra.y * (1 - f1 * f1) + st * .4 * f1, a.fra.z + (a.maalet.z - a.fra.z) * f1);
      if (f < 1) pk.quaternion.setFromAxisAngle(a.akse, a.snur * (t - a.t0)); else pk.rotation.set(0, a.hvil, 0);
      const s2 = iFoto(pk.position), x = px(s2.u), y = py(s2.v), bred = w * .0075 * a.stor * 4.2 / -a.maalet.z * (lille ? 1.7 : 1);
      g.save(); g.globalAlpha = .36 * ude * f1 * f1; g.drawImage(SKYGGE, px(a.u) - bred * .6, py(a.v) - bred * .18, bred * 1.5, bred * .5); g.restore();
      if (f < 1 && Math.random() < .5) stoev.push({ u: s2.u, v: s2.v, vu: tilf(-.004, .004), vv: tilf(-.01, .002), liv: 0, max: tilf(.4, .9), st: tilf(.0016, .0032), nr: 1, tv: tilf(0, 6) });
      if (f >= 1 && !a.landet) { a.landet = true; a.tl = t;
        for (let n = 0; n < 16; n++) { const v0 = tilf(0, 6.28), s0 = tilf(.006, .022); stoev.push({ u: a.u, v: a.v, vu: Math.cos(v0) * s0, vv: Math.sin(v0) * s0 * .6 - .012, liv: 0, max: tilf(.5, 1.3), st: tilf(.002, .0045), nr: n % 4, tv: tilf(0, 6), tung: .03 }); } }
      if (a.landet && t - a.tl < .6) { const rr = (t - a.tl) / .6, rs = w * (.012 + .03 * rr); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75 * (1 - rr); g.drawImage(PLET[1], x - rs, y - rs * .6, rs * 2, rs * 1.2); g.restore(); }
      if (a.landet && ude === 1 && Math.random() < .012) stoev.push({ u: a.u + tilf(-.004, .004), v: a.v - .008, vu: 0, vv: -.004, liv: 0, max: tilf(.5, .9), st: .005, nr: 3, tv: 0 });
    });

    // stjernestøv efter kanen
    if (bag && bag0 && dt > 0) {
      const vu = (bag.u - bag0.u) / dt, vv = (bag.v - bag0.v) / dt, n = Math.round(380 * dt * (.3 + .7 * Math.min(1, naer)) * Math.max(0, syn) + Math.random()), bred = .011 * naer;
      stoev.push({ u: bag.u, v: bag.v, vu: 0, vv: 0, liv: 0, max: 1.1, st: .012 * naer, nr: 1, tv: 0, skaer: .1 });
      for (let i = 0; i < n; i++) { const lang = Math.random() * dt;
        stoev.push({ u: bag.u - vu * lang + tilf(-bred, bred), v: bag.v - vv * lang + tilf(-bred, bred) * 1.4, vu: vu * tilf(.02, .16) + tilf(-.004, .004), vv: vv * tilf(.02, .16) + tilf(-.003, .008),
          liv: 0, max: tilf(.5, 1.6) + Math.pow(Math.random(), 2.2) * 3.4, st: tilf(.0011, .0036) * (.45 + .65 * naer), nr: Math.random() < .12 ? 3 : (Math.random() * 3 | 0), tv: tilf(0, 6), tung: .004 }); }
    }
    bag0 = bag;
    // Støvet tegnes to gange: først almindeligt (så det gyldne også ses over lyst vand og sand), så lysende oven på
    stoev = stoev.filter(s => (s.liv += dt) < s.max);
    for (const s of stoev) { s.u += s.vu * dt; s.v += s.vv * dt * (w / h); s.vv += (s.tung || 0) * dt; s.vu *= 1 - 1.2 * dt; }
    g.save();
    for (const lys of [0, 1]) {
      g.globalCompositeOperation = lys ? 'lighter' : 'source-over';
      for (const s of stoev) {
        const rr = s.liv / s.max, blink = .6 + .4 * Math.sin(s.tv + s.liv * 13), st = s.st * w * (s.nr === 3 ? 2.6 : 1) * (1 - .4 * rr) * (lille ? 1.6 : 1);
        g.globalAlpha = (s.skaer ? s.skaer * (1 - rr) * (1 - rr) : Math.min(1, rr * 5) * Math.pow(1 - rr, 1.2) * blink * .85) * (lys ? 1 : .6);
        g.drawImage(PLET[s.nr], px(s.u) - st, py(s.v) - st, st * 2, st * 2);
      }
    }
    g.restore();
    r.render(sc, cam);

    // "God jul ..." står i det mørke hav bag kanen, mens den flyver lavt forbi
    const ht = t - HILS_T, hsyn = Math.max(0, Math.min(1, ht / .9, (7.8 - ht) / 1.2));
    if (hsyn > 0) {
      // Pc: i det mørke hav til højre, over vejrlinjen. Telefon: midt på skærmen mellem øen og knapperne, når kanen er fløjet forbi.
      const hh = hils.offsetHeight, top = lille ? Math.min(y0 + .775 * h, knap - 10 - hh) : Math.min(y0 + .868 * h, CH - 84 - hh);
      const hu = lille ? (CW / 2 - x0) / w : .62, hb = (lille ? Math.min(CW - 40, l1.scrollWidth) : hils.offsetWidth) / w;
      hils.style.transform = 'translate(' + (lille ? 0 : px(hu) - hils.offsetWidth / 2).toFixed(1) + 'px,' + (top + (1 - Math.min(1, ht / .9)) * 10).toFixed(1) + 'px)';
      if (ht < 2.2) for (let n = 0; n < 3; n++) stoev.push({ u: hu + tilf(-.5, .5) * hb, v: (top - y0 + tilf(0, hh)) / h, vu: tilf(-.004, .004), vv: tilf(-.012, .004), liv: 0, max: tilf(.5, 1.3), st: tilf(.0016, .004), nr: Math.random() < .2 ? 3 : 1, tv: tilf(0, 6) });
    }
    hils.style.opacity = hsyn.toFixed(3);

    if (t > SLUT + 6.2) {
      igang = false; g.clearRect(0, 0, CW, CH); pakker.forEach(p => { p.visible = false; }); r.render(sc, cam);
      if (++tur < 3) setTimeout(flyv, 50000);
      return;
    }
    requestAnimationFrame(tegn);
  }

  function flyv() {
    if (document.hidden || !(lille ? SMAL : BRED).matches || luft.getBoundingClientRect().bottom < 120) { setTimeout(flyv, 5000); return; }
    maal(); igang = true; nyTur(performance.now()); requestAnimationFrame(tegn);
  }
  addEventListener('resize', () => { if (igang) maal(); });

  function begynd() {
    try { byg(); } catch (e) {                               // ingen 3D i browseren: så den tegnede julemand som på de andre sider
      const j = document.createElement('script'); j.src = document.querySelector('script[src*="julekane.js"]').src.replace(/julekane\.js.*/, 'julemand.js?v=1'); document.body.appendChild(j); return;
    }
    luft.appendChild(lag); luft.appendChild(lag3); luft.appendChild(hils); flyv();
    if (document.fonts && document.fonts.load) document.fonts.load("600 16px 'Source Serif 4'").then(() => { if (igang) skrift(); }, () => {});   // skriften hentes først nu; mål hilsenen igen, når den er der
  }
  if (document.querySelector('.gave')) document.addEventListener('gave-aabnet', () => setTimeout(begynd, 700), { once: true });
  else setTimeout(begynd, 1500);
})();
