// Lyden på kortet: bølger, måger, vind og små klokker på turen ned. Alt laves i browseren, intet hentes.
// Lyden starter først ved det første tryk (browsere tillader det ikke før).
let ac = null, ud = null, hav = null, til = true, dukket = false, maageUr = 0;
const STYRKE = 0.55;

function stoej(sek, brun) { // et stykke sus, der kan spilles i ring
  const n = Math.floor(ac.sampleRate * sek), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let sidst = 0;
  for (let i = 0; i < n; i++) { const h = Math.random() * 2 - 1; if (brun) { sidst = (sidst + 0.02 * h) / 1.02; d[i] = sidst * 3.5; } else d[i] = h; }
  for (let i = 0, k = Math.floor(ac.sampleRate * 0.05); i < k; i++) { const f = i / k; d[i] *= f; d[n - 1 - i] *= f; } // ingen klik, når stykket begynder forfra
  return b;
}
const kilde = (buf) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; return s; };
const nu = () => ac.currentTime;
const hoerbar = () => ac && ac.state === 'running' && til && !dukket;
function saetUd(t = 0.25) { if (ud) ud.gain.setTargetAtTime(til && !dukket ? STYRKE : 0, nu(), t); }
function tone(hz, start, laengde, styrke, type = 'sine', slutHz = hz) {
  if (!hoerbar()) return; const o = ac.createOscillator(), g = ac.createGain(), t0 = nu() + start; o.type = type;
  o.frequency.setValueAtTime(hz, t0); if (slutHz !== hz) o.frequency.exponentialRampToValueAtTime(slutHz, t0 + laengde);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(styrke, t0 + Math.min(0.02, laengde / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + laengde);
  o.connect(g).connect(ud); o.start(t0); o.stop(t0 + laengde + 0.05);
}

export const lyd = {
  // Kaldes ved det første tryk.
  start(erTil) {
    til = erTil;
    try { if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); ud = ac.createGain(); ud.gain.value = 0; ud.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; return; }
    saetUd(0.05);
  },
  saet(erTil) { til = erTil; if (ac && til && ac.state === 'suspended') ac.resume(); saetUd(); },
  // Mens en mission er åben, tier kortet. Missionen har sin egen lyd.
  duk(b) { dukket = b; saetUd(b ? 0.15 : 0.6); },
  // Havet: dybt sus, der ruller op og ned som bølger, og en måge en gang imellem.
  hav() {
    if (!ac || hav) return;
    const s = kilde(stoej(4, true)), lav = ac.createBiquadFilter(), g = ac.createGain(), rul = ac.createOscillator(), rulG = ac.createGain();
    lav.type = 'lowpass'; lav.frequency.value = 520; g.gain.value = 0; rul.frequency.value = 0.11; rulG.gain.value = 0.09;
    s.connect(lav).connect(g).connect(ud); rul.connect(rulG).connect(g.gain); s.start(); rul.start();
    g.gain.setTargetAtTime(0.2, nu(), 2.5); hav = g;
    const naeste = () => { maageUr = setTimeout(() => { lyd.maage(); naeste(); }, 9000 + Math.random() * 14000); }; naeste();
  },
  maage() { if (!hoerbar() || document.hidden) return; const n = 2 + Math.floor(Math.random() * 3), h = 1250 + Math.random() * 250; for (let i = 0; i < n; i++) tone(h, i * 0.26, 0.2, 0.035, 'triangle', h * 0.62); },
  // Turen ned: vind, der tager til og lægger sig, og små klokker som eventyrstøv.
  vind(sek) {
    if (!ac) return;
    const s = kilde(stoej(3, false)), baand = ac.createBiquadFilter(), g = ac.createGain(), t0 = nu();
    baand.type = 'bandpass'; baand.Q.value = 0.7; baand.frequency.setValueAtTime(260, t0); baand.frequency.linearRampToValueAtTime(900, t0 + sek * 0.55); baand.frequency.linearRampToValueAtTime(320, t0 + sek);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.16, t0 + sek * 0.45); g.gain.linearRampToValueAtTime(0.05, t0 + sek * 0.85); g.gain.linearRampToValueAtTime(0, t0 + sek + 0.6);
    s.connect(baand).connect(g).connect(ud); s.start(t0); s.stop(t0 + sek + 0.8);
    const skala = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51]; // c-dur uden f og h, så alt klinger sammen
    for (let t = 0.4; t < sek - 0.6; t += 0.32 + Math.random() * 0.5) tone(skala[Math.floor(Math.random() * skala.length)] * (Math.random() < 0.4 ? 2 : 1), t, 0.9, 0.028);
    for (const [i, hz] of [392, 523.25, 659.25, 783.99].entries()) tone(hz, sek - 0.5 + i * 0.13, 1.6, 0.05); // fremme
  },
  klik() { tone(660, 0, 0.16, 0.06, 'triangle', 880); },
  vaelg() { tone(523.25, 0, 0.22, 0.05); tone(783.99, 0.07, 0.3, 0.045); },
  aebler(n) { for (let i = 0; i < n; i++) { tone([659.25, 783.99, 1046.5][i], 0.5 + i * 0.22, 0.5, 0.07); tone([659.25, 783.99, 1046.5][i] * 2, 0.5 + i * 0.22, 0.3, 0.02); } },
  stop() { clearTimeout(maageUr); },
};
