// Æblegnomen: når man ruller helt ned til den grønne bund, tager to hænder fat i kanten, hovedet kommer op,
// og den siger "Vidste du?". Trykker man, fortæller den noget om øerne. Ellers dykker den selv ned igen.
// Højst én gang pr. besøg: kun på den første side, man lander på. Intet bliver gemt på enheden.
// Hentes af script.js. Forhåndsvis med ?maskot og rul ned i bunden
(function(){
  const proev = new URLSearchParams(location.search).has('maskot');
  if (!proev) {
    const nav = performance.getEntriesByType('navigation')[0];
    if (nav && nav.type !== 'navigate') return;
    try { if (document.referrer && new URL(document.referrer).host === location.host) return; } catch (e) {}
    if (document.querySelector('.gave,.julemand')) return;
  }

  const bund = document.querySelector('body>footer');
  if (!bund) return;

  const T = {
    da: { sig: 'Vidste du?', til: 'En til', vaek: 'Gå væk', fakta: [
      'I 1524 fik bønderne på Askø besked fra kongen om at plante frugttræer. 500 år senere dyrker man stadig æbler her.',
      'Lolland Kommune er en af de kommuner, hvor det regner mindst, og solen skinner mere end i landet som helhed.',
      'Indtil 1868 gik havet næsten helt op til Askø Kirke. Engen, der ligger der i dag, var en vig.',
      'Den første dæmning til Lilleø var lavet af så ujævne kampesten, at vognhjulene gik i stykker på den.',
      'Under stormfloden i 1872 søgte folk på Askø tilflugt på lofterne og oppe i kirketårnet.',
      'Askøs højeste punkt ligger kun 4 til 5 meter over havet.',
      'På havbunden ud for Askø har man fundet en båd fra stenalderen. Den var blevet repareret i den ene ende.',
      'De to sheltere ved den gamle skole hedder Askepot og Lillepot.',
      'I gamle dage blev køerne sejlet over til Lilleø for at græsse.',
      'På Lilleø står der stadig træer med gamle danske æblesorter som Guldborg og Rød Ananas, som næsten ikke kan købes i butikkerne.' ] },
    en: { sig: 'Did you know?', til: 'Another', vaek: 'Go away', fakta: [
      'In 1524 the king ordered the farmers on Askø to plant fruit trees. 500 years later, people still grow apples here.',
      'Lolland is one of the municipalities in Denmark with the least rain, and it gets more sun than the country as a whole.',
      'Until 1868 the sea reached almost all the way up to Askø Church. The meadow there today used to be a cove.',
      'The first causeway to Lilleø was built of boulders so uneven that they broke the cart wheels.',
      'During the storm surge of 1872, people on Askø took refuge in their lofts and up in the church tower.',
      'The highest point on Askø is only 4 to 5 metres above the sea.',
      'A Stone Age boat was found on the seabed off Askø. It had been repaired at one end.',
      'The two shelters by the old school are called Askepot (Cinderella) and Lillepot.',
      'In the old days, cows were sailed over to Lilleø to graze.',
      'Lilleø still has trees with old Danish apple varieties such as Guldborg and Rød Ananas, which you can hardly find in shops.' ] },
    de: { sig: 'Schon gewusst?', til: 'Noch eins', vaek: 'Geh weg', fakta: [
      '1524 wies der König die Bauern auf Askø an, Obstbäume zu pflanzen. 500 Jahre später werden hier immer noch Äpfel angebaut.',
      'Lolland gehört zu den Kommunen Dänemarks mit dem wenigsten Regen, und die Sonne scheint hier mehr als im Landesdurchschnitt.',
      'Bis 1868 reichte das Meer fast bis an die Kirche von Askø. Die Wiese, die heute dort liegt, war eine Bucht.',
      'Der erste Damm nach Lilleø bestand aus so unebenen Feldsteinen, dass die Wagenräder daran zerbrachen.',
      'Bei der Sturmflut von 1872 flüchteten die Leute auf Askø auf die Dachböden und in den Kirchturm.',
      'Der höchste Punkt von Askø liegt nur 4 bis 5 Meter über dem Meer.',
      'Auf dem Meeresgrund vor Askø wurde ein Boot aus der Steinzeit gefunden. Es war an einem Ende repariert worden.',
      'Die beiden Shelter an der alten Schule heißen Askepot (Aschenputtel) und Lillepot.',
      'Früher wurden die Kühe mit dem Boot zum Grasen nach Lilleø gebracht.',
      'Auf Lilleø stehen noch Bäume mit alten dänischen Apfelsorten wie Guldborg und Rød Ananas, die man kaum noch kaufen kann.' ] }
  };
  const t = T[(document.documentElement.lang || 'da').slice(0, 2)] || T.da;

  const stil = document.createElement('style');
  stil.textContent = `
.maskot{position:relative;height:0;z-index:2;font-family:'Source Sans 3',system-ui,sans-serif;color:#1B2A2E}
.maskot-plads{position:absolute;bottom:0;width:68px;height:44px;visibility:hidden}
.maskot.op .maskot-plads,.maskot.ned .maskot-plads{visibility:visible}
.maskot button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer}
.maskot button:focus-visible{outline:2px solid #3F6A4C;outline-offset:2px;border-radius:4px}
.maskot svg{display:block}
.maskot-ude{position:absolute;inset:0;overflow:hidden}
.maskot-fig{position:absolute;left:0;bottom:-1px;transform:translateY(105%)}
.maskot img{display:block;max-width:none;width:100%;height:auto}
.maskot-fig{width:68px;height:44px}
.maskot-haand{position:absolute;top:39.500px;pointer-events:none;transform:translateY(52%);clip-path:inset(0 0 100% 0)}
.maskot .v{left:0;width:15.600px}.maskot .h{right:.6px;width:14.800px}
.maskot-sig{position:absolute;right:74px;bottom:4px;white-space:nowrap;font-size:14px;line-height:20px;opacity:0;transition:opacity .25s;pointer-events:none}
.maskot-sig::after{content:"";position:absolute;inset:-12px -4px -8px -8px}
.maskot.klar .maskot-sig{opacity:1;transition-duration:.6s;pointer-events:auto}
.maskot.aaben .maskot-sig{opacity:0;pointer-events:none}
.maskot.op .maskot-haand{animation:mk-haand .8s both}
.maskot.op .h{animation-delay:.45s}
.maskot.op .maskot-fig{animation:mk-hoved 2.3s 1.45s both}
.maskot.ned .maskot-fig{animation:mk-dyk .55s ease-in both}
.maskot.ned .maskot-haand{animation:mk-haand .5s .7s reverse both}
.maskot.ned .v{animation-delay:.95s}
@keyframes mk-haand{0%{transform:translateY(52%);clip-path:inset(0 0 100% 0);animation-timing-function:ease-out}60%{transform:translateY(-48%);clip-path:inset(0)}100%{transform:none;clip-path:inset(0)}}
@keyframes mk-hoved{0%{transform:translateY(105%)}30%,60%{transform:translateY(38%);animation-timing-function:cubic-bezier(.3,.7,.3,1)}100%{transform:none}}
@keyframes mk-dyk{from{transform:none}to{transform:translateY(105%)}}
.maskot-kort{position:absolute;right:0;bottom:52px;box-sizing:border-box;width:236px;padding:11px 14px 2px;background:#FBF8F1;border-radius:10px;box-shadow:0 3px 14px rgba(20,41,60,.18)}
.maskot-kort[hidden]{display:none}
.maskot-kort p{margin:0;max-width:none;font-size:15px;line-height:1.4;color:inherit}
.maskot-kort div{display:flex;justify-content:space-between}
.maskot-kort button{min-height:40px;font-size:14px;font-weight:600;color:#4A5A5E}
.maskot-kort button:first-child{color:#B23425}
@media(prefers-reduced-motion:reduce){.maskot.op *{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important}}
@media print{.maskot{display:none}}`;

  const sti = document.currentScript.src.replace(/maskot\.js.*/, 'images/maskot/');
  const billede = navn => `<img src="${sti}${navn}.webp?v=1" alt="" decoding="async">`;

  const el = document.createElement('aside');
  el.className = 'maskot';
  el.setAttribute('aria-label', t.sig);
  el.innerHTML = `<div class="maskot-plads"><div class="maskot-ude"><button type="button" class="maskot-fig" aria-label="${t.sig}">${billede('hoved')}</button></div>
    <span class="maskot-haand v">${billede('haand-v')}</span><span class="maskot-haand h">${billede('haand-h')}</span>
    <button type="button" class="maskot-sig">${t.sig}</button>
    <div class="maskot-kort" hidden><p aria-live="polite"></p><div><button type="button">${t.til}</button><button type="button">${t.vaek}</button></div></div></div>`;
  const plads = el.firstChild, kort = el.querySelector('.maskot-kort'), tekst = kort.querySelector('p');
  const [til, vaek] = kort.querySelectorAll('button'), sig = el.querySelector('.maskot-sig'), fig = el.querySelector('.maskot-fig');

  // Er der tekst, billeder eller knapper lige over kanten, hvor den vil op?
  function frit(){
    const r = plads.getBoundingClientRect();
    return [{ l: r.left - 4, r: r.right + 2, o: r.top + 3, b: r.bottom - 1 }, { l: r.right - 178, r: r.left - 4, o: r.bottom - 28, b: r.bottom - 1 }].every(tomt);
  }
  function tomt(a){
    const rammer = q => q.width && q.left < a.r && q.right > a.l && q.top < a.b && q.bottom > a.o;
    const set = new Set();
    for (let x = a.l; x < a.r; x += 12) for (let y = a.o; y <= a.b; y += 9)
      for (const e of document.elementsFromPoint(x, y)) if (!el.contains(e)) set.add(e);
    for (const e of set) {
      if (e.matches('input,select,textarea,img,video,picture,iframe,.info-modal,.lightbox,.mobilmenu')) return false;
      // Knapper med bund eller kant må ikke dækkes; ved rene tekstlinks er det teksten, der tæller
      if (e.matches('a,button,summary,label')) { const c = getComputedStyle(e); if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(c.borderTopWidth)) return false; }
      if (e.closest('svg') && !e.closest('.gren')) return false;
      for (const n of e.childNodes) if (n.nodeType === 3 && n.data.trim()) {
        const o = document.createRange(); o.selectNodeContents(n);
        if ([...o.getClientRects()].some(rammer)) return false;
      }
    }
    return true;
  }
  // Helst til højre i sidens bredde, ellers længere mod venstre
  function findPlads(){
    const w = bund.querySelector('.wrap'), c = w && getComputedStyle(w), r = w ? w.getBoundingClientRect() : bund.getBoundingClientRect();
    const h = Math.max(16, document.documentElement.clientWidth - r.right + (c ? parseFloat(c.paddingRight) : 0));
    for (const ekstra of [0, r.width * .3, r.width * .52]) {
      if (r.width - ekstra < 250) break;
      plads.style.right = h + ekstra + 'px';
      if (frit()) return true;
    }
    return false;
  }

  const f = t.fakta.slice();
  for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; }
  let nr = 0, rullet = 0, fremme = 0, ur;
  const vis = fokus => {
    tekst.textContent = f[nr++ % f.length];
    kort.hidden = false; el.classList.add('aaben');
    if (fokus) til.focus({ preventScroll: true });
  };
  const slut = () => {
    clearInterval(ur);
    removeEventListener('scroll', rul); removeEventListener('keydown', esc);
    kort.hidden = true;
    el.classList.remove('op', 'klar'); el.classList.add('ned');
    setTimeout(() => el.remove(), 1500);
  };
  const rul = () => { rullet = Date.now(); };
  const esc = e => { if (e.key === 'Escape' && fremme) slut(); };
  sig.onclick = fig.onclick = e => { if (kort.hidden) vis(e.detail === 0); };
  til.onclick = () => vis(false);
  vaek.onclick = slut;

  const TRIN = 250;
  function kig(){
    if (document.hidden) return;
    const y = bund.getBoundingClientRect().top, ses = y > 110 && y < innerHeight - 24;
    if (!fremme) {
      if (![...el.querySelectorAll('img')].every(i => i.complete && i.naturalWidth)) return;
      if (!ses || Date.now() - rullet < 250 || !findPlads()) return;
      fremme = 1; el.classList.add('op');
      setTimeout(() => { if (el.classList.contains('op')) el.classList.add('klar'); }, 3500);
      return;
    }
    if (!ses && (y > innerHeight || y < 0)) return slut();
    if (el.classList.contains('aaben') || el.matches(':hover,:focus-within')) return;
    fremme += TRIN;
    if (fremme > 14000) slut();
  }

  document.head.appendChild(stil);
  bund.before(el);
  addEventListener('scroll', rul, { passive: true }); addEventListener('keydown', esc);
  ur = setInterval(kig, TRIN);
})();
