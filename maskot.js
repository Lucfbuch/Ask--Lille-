// Æblehovedet kigger op i hjørnet, siger "Vidste du?" og fortæller noget om øerne, hvis man trykker.
// Højst én gang pr. besøg: kun på den første side, man lander på. Intet bliver gemt på enheden.
// Det viser sig kun, når hjørnet er frit, og går selv igen. Hentes af script.js. Forhåndsvis med ?maskot
(function(){
  const proev = new URLSearchParams(location.search).has('maskot');
  if (!proev) {
    const nav = performance.getEntriesByType('navigation')[0];
    if (nav && nav.type !== 'navigate') return;
    try { if (document.referrer && new URL(document.referrer).host === location.host) return; } catch (e) {}
    if (document.querySelector('.gave,.julemand')) return;
  }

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
.maskot{position:fixed;right:8px;bottom:0;z-index:39;display:flex;flex-direction:column;align-items:flex-end;font-family:'Source Sans 3',system-ui,sans-serif;color:#1B2A2E;visibility:hidden;pointer-events:none;transition:visibility 0s .5s}
.maskot.inde{visibility:visible;transition-delay:0s}
.maskot button{position:relative;font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer}
.maskot.inde button,.maskot-kort{pointer-events:auto}
.maskot button:focus-visible{outline:2px solid #3F6A4C;outline-offset:2px;border-radius:4px}
.maskot-raekke{display:flex;align-items:flex-end;gap:3px;overflow:hidden;padding:3px 3px 0}
.maskot-fig{height:32px;transform:translateY(110%);transition:transform .5s ease-in}
.maskot-fig svg{display:block;height:32px;width:auto}
.maskot.inde .maskot-fig{transform:none;transition:transform 1.1s cubic-bezier(.3,.7,.3,1)}
.maskot-sig{display:flex;align-items:center;margin-bottom:7px;background:#FBF8F1;border-radius:9px;font-size:13px;line-height:18px;opacity:0;transition:opacity .2s}
.maskot.inde .maskot-sig{opacity:1;transition:opacity .5s .9s}
.maskot-sig button{white-space:nowrap}
.maskot-sig button:first-child{padding:1px 3px 1px 8px}
.maskot-sig button:last-child{padding:5px 7px 5px 4px;color:#5B676A}
.maskot-sig svg{display:block}
.maskot-sig button::after{content:"";position:absolute;inset:-14px 0 -10px}
.maskot-sig button:last-child::after{inset:-14px -2px -10px 0}
.maskot.aaben .maskot-sig{display:none}
.maskot-kort{box-sizing:border-box;width:236px;margin:0 3px 4px 0;padding:11px 14px 2px;background:#FBF8F1;border-radius:10px;box-shadow:0 3px 14px rgba(20,41,60,.16)}
.maskot-kort[hidden]{display:none}
.maskot-kort p{margin:0;max-width:none;font-size:15px;line-height:1.4;color:inherit}
.maskot-kort div{display:flex;justify-content:space-between}
.maskot-kort button{min-height:40px;font-size:14px;font-weight:600;color:#4A5A5E}
.maskot-kort button:first-child{color:#B23425}
.maskot .oejne{transform-origin:70px 58px;animation:maskot-blink 5s infinite}
@keyframes maskot-blink{0%,95%,100%{transform:none}97.5%{transform:scaleY(.1)}}
@media(prefers-reduced-motion:reduce){.maskot *{animation:none!important;transition:none!important}}
@media print{.maskot{display:none}}`;

  const figur = `<svg viewBox="24 -2 98 122" width="26" height="32" aria-hidden="true" focusable="false">
    <path d="M95 112C108 108 113 99 114 91" fill="none" stroke="#1D3B64" stroke-width="10" stroke-linecap="round"/><circle cx="114" cy="86" r="7" fill="#FFFEFA" stroke="#CBD0CF" stroke-width="1.400"/>
    <path d="M45 110C36 114 32 121 31 132" fill="none" stroke="#1D3B64" stroke-width="10" stroke-linecap="round"/>
    <path d="M44 134C43 110 50 88 70 88S97 110 96 134Z" fill="#FBF8F1"/><path d="M48 101H92M45.500 113H94.500" stroke="#1D3B64" stroke-width="5.500"/>
    <path d="M70 27C69 19 71 14 75 9" fill="none" stroke="#5E3B24" stroke-width="4.600" stroke-linecap="round"/><path d="M74 15C79 3 93-1 106 3 101 15 88 21 74 15Z" fill="#5E9E46"/>
    <path d="M70 27C60 20 46 19 36 28 25 38 24 56 30 72 35 85 45 94 55 94 61 94 65 91 70 91S79 94 85 94C95 94 105 85 110 72 116 56 115 38 104 28 94 19 80 20 70 27Z" fill="#C13B2A"/>
    <path d="M38 35C31 43 31 57 36 68 35 54 37 44 45 33 42 32 40 33 38 35Z" fill="#E4705C"/>
    <g class="oejne" fill="#24160D"><circle cx="55" cy="57" r="6.200"/><circle cx="85" cy="57" r="6.200"/><circle cx="57.300" cy="54.700" r="2.100" fill="#fff"/><circle cx="87.300" cy="54.700" r="2.100" fill="#fff"/></g>
    <path d="M59 71C64 78 76 78 81 71" fill="none" stroke="#4D0F08" stroke-width="3.600" stroke-linecap="round"/></svg>`;

  const el = document.createElement('aside');
  el.className = 'maskot';
  el.setAttribute('aria-label', t.sig);
  el.innerHTML = `<div class="maskot-kort" hidden><p aria-live="polite"></p><div><button type="button">${t.til}</button><button type="button">${t.vaek}</button></div></div>
    <div class="maskot-raekke"><div class="maskot-sig"><button type="button">${t.sig}</button><button type="button" aria-label="${t.vaek}"><svg viewBox="0 0 10 10" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M1.500 1.500 8.500 8.500M8.500 1.500 1.500 8.500"/></svg></button></div><button type="button" class="maskot-fig" aria-label="${t.sig}">${figur}</button></div>`;
  const kort = el.querySelector('.maskot-kort'), tekst = kort.querySelector('p'), raekke = el.querySelector('.maskot-raekke');
  const [til, vaek] = kort.querySelectorAll('button'), [sig, luk] = el.querySelectorAll('.maskot-sig button'), fig = el.querySelector('.maskot-fig');

  // Er der tekst, billeder eller knapper dér, hvor den vil stå?
  function frit(){
    const r = raekke.getBoundingClientRect(), a = { l: r.left - 10, r: r.right, o: r.top - 4, b: innerHeight };
    const rammer = q => q.width && q.left < a.r && q.right > a.l && q.top < a.b && q.bottom > a.o;
    const set = new Set();
    for (let x = a.l + 2; x < a.r; x += 14) for (const y of [a.o + 2, a.o + 11, a.o + 20, a.o + 29, a.b - 1])
      for (const e of document.elementsFromPoint(x, y)) if (!el.contains(e)) set.add(e);
    for (const e of set) {
      if (e.matches('a,button,input,select,textarea,summary,label,img,video,picture,iframe,.info-modal,.lightbox,.mobilmenu')) return false;
      if (e.closest('svg') && !e.closest('.gren')) return false;
      for (const n of e.childNodes) if (n.nodeType === 3 && n.data.trim()) {
        const o = document.createRange(); o.selectNodeContents(n);
        if ([...o.getClientRects()].some(rammer)) return false;
      }
    }
    return true;
  }

  const f = t.fakta.slice();
  for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; }
  let nr = 0, rullet = 0, synlig = 0, gange = 0, ur;
  const vis = fokus => {
    tekst.textContent = f[nr++ % f.length];
    kort.hidden = false; el.classList.add('aaben');
    if (fokus) til.focus({ preventScroll: true });
  };
  const slut = () => {
    clearInterval(ur);
    removeEventListener('scroll', rul); removeEventListener('keydown', esc);
    kort.hidden = true; el.classList.remove('inde');
    setTimeout(() => el.remove(), 700);
  };
  const rul = () => { rullet = Date.now(); };
  const esc = e => { if (e.key === 'Escape' && el.classList.contains('inde')) slut(); };
  sig.onclick = fig.onclick = e => { if (kort.hidden) vis(e.detail === 0); };
  til.onclick = () => vis(false);
  vaek.onclick = luk.onclick = slut;

  const TRIN = 250;
  function kig(){
    if (document.hidden || el.classList.contains('aaben')) return;
    const inde = el.classList.contains('inde');
    if (inde && el.matches(':hover,:focus-within')) return;
    if (inde) {
      synlig += TRIN;
      if (synlig > 14000) return slut();
      if (!frit()) { el.classList.remove('inde'); if (gange >= 3) slut(); }
    } else if (Date.now() - rullet > 900 && frit()) { gange++; el.classList.add('inde'); }
  }

  setTimeout(() => {
    document.head.appendChild(stil);
    document.body.appendChild(el);
    addEventListener('scroll', rul, { passive: true }); addEventListener('keydown', esc);
    ur = setInterval(kig, TRIN);
  }, proev ? 800 : 12000 + Math.random() * 25000);
})();
