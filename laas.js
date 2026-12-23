// Låsen før lanceringen: indtil den 24. december 2026 kl. 12 dansk tid viser alle sider kun julegaven med en nedtælling.
// Den åbner af sig selv; der skal ikke udgives noget kl. 12. Låser kun på askoe-lilleoe.dk, ikke lokalt.
// Forhåndsvis med ?laas (eller ?laas=5, så åbner den efter 5 sekunder). Lucas' egen vej ind er ?ind=<nøgle>;
// her står kun et aftryk af nøglen. Søgemaskiner slipper ind, så de ikke tror, at siderne er tomme.
(function(){
  const NOEGLE = '1e9aylg16va3yr';
  const q = new URLSearchParams(location.search);
  const proev = q.has('laas');
  let aabner = Date.UTC(2026, 11, 24, 11);
  if (proev) aabner = Date.now() + (Number(q.get('laas')) || 66245) * 1000;
  else {
    if (!/(^|\.)askoe-lilleoe\.dk$/.test(location.hostname) || Date.now() >= aabner) return;
    if (/googlebot|google-inspectiontool|bingbot|duckduckbot|applebot|yandexbot|gptbot|searchbot|claudebot|perplexitybot|crawler|spider/i.test(navigator.userAgent)) return;
    try {
      if (q.has('ind') && aftryk(q.get('ind').trim()) === NOEGLE) {
        history.replaceState(null, '', location.pathname + location.hash);
        localStorage.setItem('laas-ind', NOEGLE);
        return;
      }
      if (localStorage.getItem('laas-ind') === NOEGLE || sessionStorage.getItem('laas-aaben')) return;
    } catch (e) { if (q.has('ind') && aftryk(q.get('ind').trim()) === NOEGLE) return; }
  }

  const her = document.currentScript.src, rod = new URL('.', her);
  const sprog = document.documentElement.lang;
  // Resten af siden bliver til skjult, død tekst: intet blinker frem, og spil og kort starter ikke bag gaven.
  // (window.stop() duer ikke her: så tegner Chrome aldrig noget.)
  document.write('<plaintext>');
  const stil = document.createElement('style');
  stil.textContent = 'html{background:#21402F!important;overflow:hidden}body{display:none!important}';
  const maerke = Object.assign(document.createElement('meta'), { name: 'referrer', content: 'no-referrer' });
  const skrift = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('fonts/fonts.css?v=2', rod).href });
  const vp = Object.assign(document.createElement('meta'), { name: 'viewport', content: 'width=device-width, initial-scale=1' });
  document.head.append(vp, maerke, stil, skrift);
  document.title = { en: 'Opens at 12 noon on 24 December', de: 'Öffnet am 24. Dezember um 12 Uhr' }[sprog] || 'Åbner den 24. december kl. 12';
  document.title += ' · Askø & Lilleø';

  window.gaveLaas = {
    aabner,
    // Når tiden er gået: forsiden, hvor den samme gave nu kan pakkes op
    aabn(){
      try { if (!proev) sessionStorage.setItem('laas-aaben', '1'); } catch (e) {}
      location.replace(new URL((sprog === 'da' ? '' : sprog + '/') + (proev ? 'index.html?gave' : ''), rod).href);
    }
  };
  document.head.append(Object.assign(document.createElement('script'), { src: new URL('gave.js?v=5', rod).href }));

  // Går besøgendes ur forkert, så brug serverens tid
  if (!proev) fetch(her, { method: 'HEAD', cache: 'no-store' }).then(r => {
    const skaev = new Date(r.headers.get('date')) - Date.now();
    if (Math.abs(skaev) > 90000) window.gaveLaas.aabner -= skaev;
  }).catch(() => {});

  function aftryk(s){
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909);
    b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
    return (b >>> 0).toString(36) + (a >>> 0).toString(36);
  }
})();
