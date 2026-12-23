// Reserve uden 3D: kan browseren ikke tegne kortet, vises det som et færdigt billede med de samme steder at trykke på.
// Billederne og stedernes pladser laves af flad-billeder.js. Her er der ingen flyvetur og intet kamera, men resten virker som på det rigtige kort.
import flad from './flad-data.json';

export function fladtKort(aarstid) {
  const tid = { jul: 'vinter', vinter: 'vinter', foraar: 'foraar', efteraar: 'efteraar' }[aarstid] || 'sommer';
  const laerred = document.getElementById('kort'), rod = laerred.dataset.rod || '', img = new Image();
  img.id = 'kort'; img.className = 'u-fladt'; img.alt = laerred.getAttribute('aria-label') || ''; img.dataset.rod = rod; img.draggable = false;
  let nu = null, efter = null;
  const vaelg = () => { const n = innerHeight > innerWidth ? 'flad-hoej' : 'flad'; if (n !== nu) { nu = n; img.src = `${rod}images/spil/kort/${n}-${tid}.webp?v=1`; } };
  vaelg(); laerred.replaceWith(img); document.body.classList.add('fladt');
  addEventListener('resize', vaelg);
  const loekke = () => { if (efter && !document.hidden) efter(performance.now() / 1000); requestAnimationFrame(loekke); }; requestAnimationFrame(loekke);
  const straks = f => { if (f) setTimeout(f, 0); };
  return {
    flad: true, hjemme: true, flyttet: false, paaVej: false, flyver: false, aften: false, afstand: 1,
    flyvNed: straks, landStraks: straks, flyvTil(x, z, a, el, tid, saa) { straks(saa); }, hele(tid, saa) { straks(saa); },
    // Billedet dækker hele skærmen og skæres til i kanterne, så pladserne regnes om fra billedets egne mål.
    paaSkaerm(x, y, z, ud, sted) { const d = flad[nu], p = d.steder[sted]; if (!p) { ud.synlig = false; return ud; } const s = Math.max(innerWidth / d.b, innerHeight / d.h); ud.x = (innerWidth - d.b * s) / 2 + p[0] * d.b * s; ud.y = (innerHeight - d.h * s) / 2 + p[1] * d.h * s; ud.synlig = ud.x > 8 && ud.x < innerWidth - 8 && ud.y > 8 && ud.y < innerHeight - 8; return ud; },
    pause() {}, laas() {}, efterHvertBillede(f) { efter = f; },
  };
}
