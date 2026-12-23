// De fem stilarter. Alt, der skifter mellem dem, står her:
// lys, himmel, dis, vand, farver, husenes højde og de ekstra lag (papir, lys i vinduer osv.).
// Solens retning: az 0 = nord, 90 = øst. el = højde over horisonten i grader.

export const STILARTER = [
  {
    id: 1, navn: 'Morgendis',
    film: { gloed: 0.35, gloedRadius: 0.7, gloedFra: 0.92, straaler: 0.9, straalerFra: 0.62, hjoerner: 0.32, korn: 0.035, maetning: 1.05 },
    tekst: 'Tidlig morgen. Solen står lavt, disen ligger over vandet, og farverne er dem, øerne har i virkeligheden.',
    tone: 'aces', eksponering: 1.1,
    sol: { az: 27, el: 13, farve: 0xffd3a4, styrke: 2.6 },
    himmellys: { op: 0xbfd0e6, ned: 0x6a6048, styrke: 1.15 },
    himmel: { top: 0x6f93c4, horisont: 0xf3d9bf, exp: 0.42, gloed: 1.5, gloedP: 9, skive: 6 },
    dis: { farve: 0xf1d3b0, styrke: 1.0 },
    vand: { farve: 0x2a5266, sol: 0xffd9a8, krus: 0.55, str: 0.55, boelge: 1.6, spejl: 0.14 },
    lavvande: { farve: '110,170,165', alfa: 0.34 },
    hx: 2.1, trae: { form: 'facet', str: 1.0 },
    farver: {
      land: 0x96a45e, sand: 0xe6d6ac, marker: [0xd8c070, 0xa2b25c, 0xc9ad68, 0x86a652], eng: 0x7ea458, plantage: 0x6f9a4c,
      gaard: 0xb9a98c, sommerhus: 0x8aa062, vej: 0xe6dfd2, sti: 0xc9b894, soe: 0x3e6f86,
      vaeg: [0xf2ece0, 0xe3c46a, 0xb4533a, 0x3a3532], tag: [0xb5482e, 0x4a4a4c, 0xa8925c, 0x2e2e30, 0x9a8068],
      trae: [0x4f7a3a, 0x5d8a40, 0x426b35, 0x6c9448], poppel: 0x5f8a3c, sky: 0xfff0e0,
    },
    skygger: 0.9, morgendis: true, skyer: 0,
  },
  {
    id: 2, navn: 'Modelbane',
    film: { gloed: 0.15, gloedRadius: 0.5, gloedFra: 0.95, straaler: 0.0, straalerFra: 1.0, hjoerner: 0.22, korn: 0.0, maetning: 1.08 },
    tekst: 'Øerne som en lille model på et bord. Klare farver, høje huse, runde træer og uskarpe kanter som på et miniaturefoto.',
    tone: 'ingen', eksponering: 1.0,
    sol: { az: 235, el: 42, farve: 0xfff1d8, styrke: 2.3 },
    himmellys: { op: 0xdcecff, ned: 0x8a9a6a, styrke: 1.5 },
    himmel: { top: 0x58a6e6, horisont: 0xd4ecf8, exp: 0.55, gloed: 0.25, gloedP: 30, skive: 0 },
    dis: { farve: 0xd4ecf8, styrke: 0.55 },
    vand: { farve: 0x1d83b0, sol: 0xffffff, krus: 0.5, str: 0.8, boelge: 1.4, spejl: 0.10 },
    lavvande: { farve: '110,225,215', alfa: 0.55 },
    hx: 2.9, trae: { form: 'rund', str: 1.45 },
    farver: {
      land: 0x8fc356, sand: 0xf2deaa, marker: [0xf0cf5a, 0x9fd05c, 0xe8c070, 0x6fbb4c], eng: 0x7ccb5c, plantage: 0x62b548,
      gaard: 0xe0c9a0, sommerhus: 0x93cc62, vej: 0xffffff, sti: 0xeed9a8, soe: 0x38a6d8,
      vaeg: [0xffffff, 0xffd24d, 0xe2573a, 0x4a4038], tag: [0xe0452a, 0x505860, 0xc9a04a, 0x39393c, 0xb89a78],
      trae: [0x3f9a3c, 0x4fb046, 0x2f8a3a, 0x66bd4a], poppel: 0x4caa40, sky: 0xffffff,
    },
    skygger: 1.0, miniature: true, skyer: 5, skyskygger: true,
  },
  {
    id: 3, navn: 'Billedbog',
    film: { gloed: 0.12, gloedRadius: 0.8, gloedFra: 0.9, straaler: 0.0, straalerFra: 1.0, hjoerner: 0.0, korn: 0.0, maetning: 0.96 },
    tekst: 'Som et malet opslag i en børnebog. Bløde farver på papir, tynde streger om huse og kyst, og navnene skrevet på kortet.',
    tone: 'ingen', eksponering: 1.0,
    sol: { az: 130, el: 50, farve: 0xfff4e2, styrke: 1.05 },
    himmellys: { op: 0xfff6e8, ned: 0xcbb994, styrke: 2.25 },
    himmel: { top: 0xb9d4dc, horisont: 0xf6ecd8, exp: 0.7, gloed: 0.0, gloedP: 10, skive: 0 },
    dis: { farve: 0xf6ecd8, styrke: 0.95 },
    vand: { farve: 0x8fc0c4, sol: 0xfff6e0, krus: 0.2, str: 0.5, boelge: 0.9, spejl: 0.03 },
    lavvande: { farve: '190,225,205', alfa: 0.6 },
    hx: 2.5, trae: { form: 'facet', str: 1.25 },
    farver: {
      land: 0xc9cf9a, sand: 0xf1e2bd, marker: [0xecdc9c, 0xc6d69c, 0xe6d2a4, 0xb2cc96], eng: 0xb2d1a0, plantage: 0xa3c890,
      gaard: 0xe6d6bb, sommerhus: 0xbfd3a2, vej: 0xfbf5e8, sti: 0xe8d6b4, soe: 0x8fc0c8,
      vaeg: [0xfdf8ec, 0xf0d58c, 0xd98a6e, 0x7a6a5c], tag: [0xd97a5c, 0x7f8790, 0xcdb680, 0x6a6460, 0xc4aa90],
      trae: [0x7fae78, 0x93bd82, 0x6fa074, 0xa3c68a], poppel: 0x86b47a, sky: 0xffffff,
    },
    skygger: 0.35, billedbog: true, skyer: 4, navnePaaKortet: true,
  },
  {
    id: 4, navn: 'Blå time',
    film: { gloed: 0.7, gloedRadius: 0.75, gloedFra: 0.84, straaler: 0.5, straalerFra: 0.55, hjoerner: 0.4, korn: 0.04, maetning: 1.05 },
    tekst: 'Lige efter solnedgang. Himlen gløder i vest, månen spejler sig i vandet, og der er lys i vinduerne.',
    tone: 'aces', eksponering: 1.5,
    sol: { az: 28, el: 20, farve: 0xa9c4ff, styrke: 2.2 },
    himmellys: { op: 0x7088c8, ned: 0x2a3048, styrke: 3.2 },
    himmel: { top: 0x0c1838, horisont: 0x5a5f92, exp: 0.5, gloed: 0.35, gloedP: 60, skive: 0,
      efterglod: { az: 318, farve: 0xff8a4a, styrke: 1.1 } },
    dis: { farve: 0x565a8e, styrke: 0.8 },
    vand: { farve: 0x0a1c33, sol: 0x7f8fc4, krus: 0.6, str: 0.6, boelge: 3.2, spejl: 0.16 },
    lavvande: { farve: '70,120,150', alfa: 0.22 },
    hx: 2.3, trae: { form: 'facet', str: 1.05 },
    farver: {
      land: 0x5f7a66, sand: 0xb0aea8, marker: [0x8a8a68, 0x66806a, 0x7e7660, 0x5a7a62], eng: 0x5c8068, plantage: 0x4c705a,
      gaard: 0x86837a, sommerhus: 0x587864, vej: 0xc2c6d8, sti: 0x9a968c, soe: 0x24446c,
      vaeg: [0xe2e6f2, 0xd0c090, 0xa86a60, 0x44424a], tag: [0x9a5248, 0x444856, 0x8e8264, 0x2e2e36, 0x7a6a64],
      trae: [0x345a48, 0x3e6650, 0x2c5040, 0x467058], poppel: 0x3a6048, sky: 0x8a86b4,
    },
    skygger: 0.6, aften: true, skyer: 0,
  },
  {
    id: 5, navn: 'Højsommer',
    film: { gloed: 0.25, gloedRadius: 0.6, gloedFra: 0.95, straaler: 0.35, straalerFra: 0.8, hjoerner: 0.25, korn: 0.025, maetning: 1.06 },
    tekst: 'En klar julidag. Blåt hav, lyst lavvande langs kysten, gule marker og hvide skyer, der driver hen over øerne.',
    tone: 'aces', eksponering: 1.05,
    sol: { az: 160, el: 52, farve: 0xfff6e6, styrke: 3.0 },
    himmellys: { op: 0xbfdcff, ned: 0x7c8a58, styrke: 1.25 },
    himmel: { top: 0x2f7fd6, horisont: 0xc4e2f4, exp: 0.5, gloed: 0.3, gloedP: 40, skive: 0 },
    dis: { farve: 0xc4e2f4, styrke: 0.5 },
    vand: { farve: 0x0e5f8c, sol: 0xffffff, krus: 0.8, str: 0.9, boelge: 2.2, spejl: 0.08 },
    lavvande: { farve: '90,215,205', alfa: 0.5 },
    hx: 2.2, trae: { form: 'facet', str: 1.1 },
    farver: {
      land: 0x86a850, sand: 0xf0e0b0, marker: [0xe4c75c, 0x8fb850, 0xd2b068, 0x6fa646], eng: 0x74ae52, plantage: 0x5c9a42,
      gaard: 0xcdbb98, sommerhus: 0x86b05a, vej: 0xf4efe6, sti: 0xdcc8a0, soe: 0x2c86b8,
      vaeg: [0xfaf6ec, 0xedc85a, 0xc2553a, 0x3a3430], tag: [0xc74a2c, 0x4a4c50, 0xb39a5c, 0x2c2c2e, 0xa98c70],
      trae: [0x3f7f34, 0x4c9040, 0x35702e, 0x5fa048], poppel: 0x4c8c3a, sky: 0xffffff,
    },
    skygger: 1.0, skyer: 6, skyskygger: true,
  },
];

// Årstiderne. Kortet følger sidens årstid (samme måneder som script.js): sommer er stilen, som den står,
// de andre lægger deres egne farver oven på. Om aftenen (Blå time) regnes farverne om, så sne bliver blålig i stedet for kridhvid.
const AARSTID = {
  foraar: {
    farver: { land: 0x8fbe58, marker: [0x9fd05c, 0x9a7a54, 0xe6d24c, 0x7cba4e], eng: 0x86c85a, plantage: 0x78ba50, sommerhus: 0x8cc260,
      trae: [0x7dba4c, 0x8ecb5a, 0x6aae44, 0xa6d66a], poppel: 0x86c452, frugt: 0xf6dce6 }, // raps i blomst og æbleblomster
    aebler: false,
  },
  efteraar: {
    farver: { land: 0x93a052, marker: [0xc7a55c, 0x8a6b48, 0xb5975a, 0x86a54e], eng: 0x8fa450, plantage: 0x80943e, sommerhus: 0x94a456,
      trae: [0xd9862c, 0xe0a932, 0x8a8a3a, 0xb55a2a], poppel: 0xe2b934 }, // stub og pløjejord, gule og røde træer
    gloed: 0x3a2408,
  },
  vinter: {
    farver: { land: 0xd8dfe8, sand: 0xdcdad0, marker: [0xdfe5ec, 0xcfd8e3, 0xe4e6e8, 0xc6d1de], eng: 0xd4dce6, plantage: 0xccd6e0, gaard: 0xc6c6c2, sommerhus: 0xd2dae2,
      vej: 0xa9afb8, sti: 0xbfc0bc, soe: 0xa8c4d8, tag: [0xdba99c, 0xa4acb6, 0xd6cba8, 0x8e96a0, 0xcdbcaa], // et tyndt lag sne på tagene, så farven stadig kan anes
      trae: [0x6e665c, 0xd9e0e6, 0xb4bcc4, 0x8c8880], poppel: 0x8a8478 }, // nøgne kroner, nogle med rim
    gloed: 0x1c1c1e, aebler: false,
    dag: { dis: { farve: 0xdde6ee }, vand: { farve: 0x1d4f6e }, lavvande: { farve: '150,190,205', alfa: 0.32 }, himmel: { top: 0x6f9fce, horisont: 0xdde6ee }, himmellys: { ned: 0xb8c4d0 } },
  },
};
export function aarstidNu(d = new Date()) { const m = d.getMonth(); return m === 11 ? 'jul' : m <= 1 ? 'vinter' : m <= 4 ? 'foraar' : m <= 7 ? 'sommer' : 'efteraar'; }
export function medAarstid(stil, navn) {
  const a = AARSTID[navn === 'jul' ? 'vinter' : navn]; if (!a) return stil;
  const dag = STILARTER.find(x => x.id === 5), erDag = stil.id === 5, del = c => [c >> 16 & 255, c >> 8 & 255, c & 255];
  const flyt = (ny, fraDag, fraStil) => { if (erDag || fraDag == null || fraStil == null) return ny; const n = del(ny), d = del(fraDag), t = del(fraStil), c = n.map((v, i) => v * Math.min(1, t[i] / Math.max(d[i], 24))), graa = (c[0] + c[1] + c[2]) / 3; const sne = navn === 'jul' || navn === 'vinter', w = sne ? 0.45 : 0.6, toen = sne ? [0.9, 0.86, 0.75] : [0.82, 0.82, 0.82]; return c.map((v, i) => Math.max(0, Math.min(255, Math.round((v * w + graa * (1 - w)) * toen[i])))).reduce((x, v) => x << 8 | v, 0); }; // aldrig lysere end om dagen, og lidt gråere, så sneen ikke bliver lilla
  const ud = { ...stil, farver: { ...stil.farver }, gloed: a.gloed, aebler: a.aebler, aarstid: navn === 'jul' ? 'vinter' : navn };
  for (const k in a.farver) { const ny = a.farver[k], d = dag.farver[k] ?? dag.farver.trae[0], t = stil.farver[k] ?? stil.farver.trae[0]; ud.farver[k] = Array.isArray(ny) ? ny.map((c, i) => flyt(c, d[i], t[i])) : flyt(ny, d, t); }
  if (erDag && a.dag) for (const k in a.dag) ud[k] = { ...stil[k], ...a.dag[k] };
  return ud;
}

// Hulen ligger så mange meter fra plantagens æble (x mod øst, z mod syd). Bruges af både prikken og huset på kortet.
export const HULE = [107, 11];

// Steder, der får en prik på kortet (id fra steder.json) og et kort navn.
export const PRIKKER = [
  ['havnen', 'Havnen'], ['kirken', 'Kirken'], ['koebmanden', 'Købmanden'], ['skolen', 'Skolen'],
  ['askoe-krukken', 'Krukken'], ['museet', 'Museet'], ['daemningen', 'Dæmningen'],
  ['lilleoe-gaardbutik', 'Gårdbutikken'], ['mosteriet', 'Mosteriet'], ['lilleoe-plantagerne', 'Æbleplantagerne'],
  ['containerpladsen', 'Containerpladsen'], ['sommerhusomraadet', 'Sommerhusene'], ['legepladsen', 'Legepladsen'],
  ['badebroen', 'Badebroen'], ['oesterhoved', 'Østerhoved'], ['brandbilens-garage', 'Brandbilen'],
];
