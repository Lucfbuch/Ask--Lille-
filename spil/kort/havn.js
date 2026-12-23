// Askø Havn, tegnet af efter det lodrette skråfoto (Dataforsyningen, udsnit 3-05 og 3-19 i project-files spilunivers/kilde/runde-2/fotos).
// Alle tal er meter på kortet (x mod øst, z mod syd). Skal noget flyttes, så læg gitteret oven på fotoet med vaerktoej/gitter.py og læs af.
import * as THREE from 'three';

export const HAVN = { x0: -773, x1: -660, z0: 1400, z1: 1558 };
export const iHavn = (x, z) => x > HAVN.x0 && x < HAVN.x1 && z > HAVN.z0 && z < HAVN.z1;

const GRAES = [[-765, 1431], [-771, 1424], [-752, 1415], [-740, 1410], [-699, 1406], [-696.5, 1464], [-716, 1465], [-721, 1428.5], [-727, 1425.5], [-744, 1428], [-749, 1427.5], [-756, 1431]];
const ASFALT = [[-698.6, 1404], [-697.4, 1430], [-697, 1450], [-698, 1462.5], [-704, 1464.5], [-716, 1463.6], [-717.6, 1466], [-716.5, 1474], [-718.2, 1484], [-700, 1481.8], [-697.6, 1491], [-689, 1490], [-687.5, 1500], [-684.5, 1501], [-680.6, 1491], [-681.6, 1480], [-684.6, 1460], [-688.2, 1435], [-691.4, 1404]];
const GRUSMOLE = [[-687.5, 1500.2], [-685.8, 1503], [-678.8, 1549.5], [-675, 1552.4], [-666.5, 1550.6], [-664.3, 1547], [-672, 1495.5], [-680, 1493]];
const GRUSVEJ = [[-751, 1416.4], [-746, 1412.4], [-738, 1411.2], [-716, 1409.6], [-699.5, 1405.6], [-699.5, 1409.4], [-716, 1413.2], [-738, 1415.2], [-745, 1416.4], [-757, 1421], [-766, 1427], [-767.5, 1425.4], [-758, 1419.4]];
// træbroer: [punkter, bredde]
const BROER = [[[[-766.6, 1433], [-756.6, 1499.2], [-709.8, 1534]], 2.3], [[[-725.8, 1426.8], [-719.4, 1465.6]], 2.3], [[[-717.4, 1464.9], [-742.6, 1468.6]], 1.9], [[[-745, 1424], [-744, 1440.4]], 1.3], [[[-743.6, 1434.4], [-738, 1434.8]], 1.7]];
// både: [x, z, længde, vinkel, mast]
const BAADE = [[-754, 1477.6, 9.2, 0.04, 1], [-752.8, 1487.6, 8.2, 0.08, 1], [-753.2, 1492.2, 6.2, 0.5, 1], [-746.4, 1500.2, 6.6, 1.15, 1], [-735, 1463.4, 4.7, 0, 0], [-735.6, 1470.8, 6.2, 1.75, 0], [-689.6, 1531, 0, 0, 0]].filter(b => b[2]);
// stensætninger: [punkter, bredde, stenenes størrelse]
const STEN = [[[[-768.4, 1462], [-762.6, 1489], [-759.4, 1501.6], [-744, 1513.4], [-709, 1539.4]], 3, 0.75], [[[-706.6, 1537.6], [-702.6, 1543], [-701.6, 1549.6]], 3, 0.85], [[[-689.6, 1404], [-686.8, 1428], [-682.6, 1458], [-679.4, 1482], [-678.4, 1491]], 1.6, 0.55], [[[-677, 1492.4], [-671.4, 1494.6], [-667, 1520], [-663.6, 1546]], 2.4, 0.75],
  [[[-765.6, 1432.4], [-756, 1431.6], [-750, 1428.6], [-743, 1429.4], [-728, 1427.2]], 1.8, 0.4], [[[-723.2, 1429], [-717.2, 1463]], 1.7, 0.4], [[[-717.8, 1467], [-718.6, 1475]], 1.3, 0.5]];
const PAELE = (() => { const ud = [], r = (a, b, n) => { for (let i = 0; i < n; i++) ud.push([a[0] + (b[0] - a[0]) * i / (n - 1), a[1] + (b[1] - a[1]) * i / (n - 1), 0.12, 1.5]); };
  r([-757.4, 1436], [-749.6, 1474], 16); r([-733.8, 1431.6], [-727.6, 1461], 11); r([-748.6, 1484], [-719, 1517], 12); r([-740, 1474.6], [-726, 1472], 6); for (const z of [1511, 1517, 1523]) ud.push([-698.4 + (z - 1511) * 0.14, z, 0.32, 3.2]); for (let z = 1504; z < 1549; z += 6.2) ud.push([-686.2 + (z - 1503) * 0.152, z, 0.24, 2.6]); return ud; })();

export function bygHavn({ scene, mat, S, F, Samler, boks, tilfaeldig }) {
  const G = new Samler(), J = new Samler(), sne = S.aarstid === 'vinter', k = new THREE.Color(), nat = new THREE.Color(0.8, 0.75, 0.68), hvid = new THREE.Color(0xe4eaf0);
  const f = (c, s = 0.6) => { k.set(c); if (sne) k.lerp(hvid, s); if (S.aften) k.multiply(nat); return k.getHex(); };
  const plan = (ring, y, c, lys) => { J.saet(c, lys); for (const [i, j, n] of THREE.ShapeUtils.triangulateShape(ring.map(q => new THREE.Vector2(q[0], q[1])), [])) { const P = m => [ring[m][0], y, ring[m][1]]; J.tri(P(i), P(n), P(j)); } };
  const mur = (ring, y0, y1, c, luk = true) => { G.saet(c); for (let i = 0; i < ring.length - (luk ? 0 : 1); i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; G.firkant([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); } };
  plan(GRAES, 1.05, new THREE.Color(F.eng).getHex()); plan(GRUSVEJ, 1.09, f(0xcfc9ba)); plan(ASFALT, 1.1, f(0xa9aaa8, 0.12)); plan(GRUSMOLE, 1.1, f(0xc9c2b2, 0.4));
  // striber til bilerne, der venter på færgen
  J.saet(f(0xf4f2ea, 0.1)); for (const [a, b] of [[[-696.6, 1467.6], [-693.6, 1467.6]], [[-695.4, 1412], [-693.4, 1467.4]], [[-691.4, 1438], [-692.8, 1465]]]) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * 0.13, nz = (b[0] - a[0]) / d * 0.13; J.firkant([a[0] - nx, 1.16, a[1] - nz], [b[0] - nx, 1.16, b[1] - nz], [b[0] + nx, 1.16, b[1] + nz], [a[0] + nx, 1.16, a[1] + nz]); }
  const TRAE = f(0x9c9488, 0.25), TRAEM = f(0x6f675c, 0.15);
  for (const [p, b] of BROER) for (let i = 0; i < p.length - 1; i++) { const [x0, z0] = p[i], [x1, z1] = p[i + 1], L = Math.hypot(x1 - x0, z1 - z0), v = Math.atan2(z1 - z0, x1 - x0), y = 1.22 + i * 0.01; boks(G.saet(TRAE), (x0 + x1) / 2, y, (z0 + z1) / 2, L + 0.6, 0.24, b, v); // dæk, planker på tværs og pæle under
    G.saet(TRAEM); for (let t = 0.6; t < L; t += 1.6) boks(G, x0 + (x1 - x0) * t / L, y + 0.125, z0 + (z1 - z0) * t / L, 0.09, 0.02, b, v); for (let t = 1; t < L; t += 5) for (const s of [-1, 1]) boks(G, x0 + (x1 - x0) * t / L - (z1 - z0) / L * s * b * 0.5, 0.5, z0 + (z1 - z0) * t / L + (x1 - x0) / L * s * b * 0.5, 0.28, 2.6, 0.28, v); }
  const DAEK = [[-724.6, 1477], [-718.6, 1475.8], [-718.2, 1484.2], [-722.4, 1488.4], [-723.4, 1488.2]]; plan(DAEK, 1.24, TRAE); mur(DAEK, -0.6, 1.24, TRAEM); // trædækket ved kajen
  const LEJE = [[-697.8, 1491], [-689.4, 1490], [-687.8, 1500.2], [-695.6, 1501.4]]; plan(LEJE, 1.2, f(0x9aa0a2, 0.3)); G.saet(f(0xa3563f, 0.2)).firkant([-695.7, 1.24, 1500.4], [-687.9, 1.24, 1499.3], [-687.6, 1.24, 1500.7], [-695.4, 1.24, 1501.9]); // færgelejet med klappen
  boks(G.saet(f(0xc4c3bd)), -746.9, 1.13, 1423.2, 3.7, 0.14, 8.8, -0.02); // slæbestedet
  mur([[-718.2, 1484.2], [-700, 1481.9], [-697.8, 1491], [-695.6, 1501.4], [-687.8, 1500.2], [-685.8, 1503], [-678.8, 1549.5], [-675, 1552.4], [-666.5, 1550.6]], -0.8, 1.1, f(0x8b857b, 0.1), false); // kajens spuns
  for (const [x, z, r, h] of PAELE) boks(G.saet(TRAEM), x, h / 2 - 0.3, z, r * 2, h + 0.6, r * 2, 0);
  boks(G.saet(f(0xe8e8e4, 0.1)), -705.6, 2.7, 1479.4, 0.35, 3.4, 0.35, 0); boks(G, -703.3, 4.3, 1479.2, 5, 0.3, 0.3, 0); // mastekranen
  for (const [x, z, L, v, mast] of BAADE) { // skroget er spidst for og lidt smallere agter
    const c = Math.cos(v), s = Math.sin(v), P = (u, w, y) => [x + u * c - w * s, y, z + u * s + w * c], b = L * 0.16, o = [[-0.5, 0], [-0.3, 0.72], [0, 1], [0.3, 0.92], [0.5, 0.62], [0.5, -0.62], [0.3, -0.92], [0, -1], [-0.3, -0.72]], y = L * 0.1 + 0.15, HV = f(0xf6f4ee, 0), DK = f(0xd9d0bd, 0.4);
    for (let i = 0; i < o.length; i++) { const A = o[i], B = o[(i + 1) % o.length]; G.saet(HV).firkant(P(A[0] * L * 0.92, A[1] * b * 0.7, -0.2), P(B[0] * L * 0.92, B[1] * b * 0.7, -0.2), P(B[0] * L, B[1] * b, y), P(A[0] * L, A[1] * b, y)); G.saet(DK).tri(P(0, 0, y + 0.02), P(A[0] * L, A[1] * b, y), P(B[0] * L, B[1] * b, y)); }
    boks(G.saet(HV), ...P(0.02 * L, 0, y + 0.25), L * 0.34, 0.5, b * 1.15, v); boks(G.saet(f(0x33485e, 0)), ...P(0.02 * L, 0, y + 0.32), L * 0.3, 0.2, b * 1.19, v);
    if (mast) { boks(G.saet(f(0xe5e3dc, 0)), ...P(-0.06 * L, 0, y + L * 0.62), 0.13, L * 1.24, 0.13, v); boks(G.saet(f(0x3c5f86, 0.2)), ...P(0.15 * L, 0, y + 1.25), L * 0.42, 0.24, 0.22, v); } }
  const net = G.net(mat({ vertexColors: true, side: THREE.DoubleSide })), jord = J.net(mat({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })); net.castShadow = net.receiveShadow = jord.receiveShadow = true; scene.add(net, jord);
  // stenene i molerne: [x, y, z, størrelse], sættes sammen med kystens sten i kort.js
  const sten = [], r = tilfaeldig(83); for (const [p, b, str] of STEN) for (let i = 0; i < p.length - 1; i++) { const [x0, z0] = p[i], [x1, z1] = p[i + 1], L = Math.hypot(x1 - x0, z1 - z0); for (let n = 0; n < L * b / (str * str * 1.7); n++) { const t = r(), w = r() - 0.5; sten.push([x0 + (x1 - x0) * t - (z1 - z0) / L * w * b, 0.45 + (0.5 - Math.abs(w)) * 1.3, z0 + (z1 - z0) * t + (x1 - x0) / L * w * b, str * (0.75 + r() * 0.6)]); } }
  return sten;
}
