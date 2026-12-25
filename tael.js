// Tæller besøg og klik på "Book færgen" i PostHog (EU, Frankfurt).
// Ingen cookies, og intet bliver gemt i gæstens browser. Scriptet ligger hos os selv, så der hentes ingen
// kode udefra. PostHog tæller gæster med en kode, der skifter hver dag ("cookieless" skal være slået til
// under Settings, Project, Web analytics). Teksten til gæsterne står på privatliv.html (da/en/de): ret den,
// hvis der bliver sendt andet end det, der står her.
(() => {
  const NOEGLE = 'phc_kVs8edoJ9ywRFL7DZKUA3tZedsbQKv93Num6fWKr5w6U'; // Projektets offentlige nøgle (phc_...). Den må gerne ligge her, for den kan kun sende tal ind.
  const n = navigator;
  // Tæller kun på den rigtige side, ikke for robotter og ikke for dem, der har bedt om ikke at blive talt.
  if (!NOEGLE || !/^(www\.)?askoe-lilleoe\.dk$/.test(location.hostname) || n.webdriver || n.globalPrivacyControl || n.doNotTrack === '1') return;

  const domaene = a => { try { return new URL(a).hostname; } catch (e) { return ''; } };
  const send = (event, ekstra) => {
    const fra = domaene(document.referrer);
    fetch('https://eu.i.posthog.com/i/v0/e/', {
      method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'text/plain' }, // simpel forespørgsel, så browseren ikke skal spørge to gange
      body: JSON.stringify({
        api_key: NOEGLE, event, distinct_id: '$posthog_cookieless', timestamp: new Date().toISOString(),
        properties: {
          $cookieless_mode: true, $process_person_profile: false,
          $raw_user_agent: n.userAgent, $host: location.hostname, $pathname: location.pathname,
          $current_url: location.origin + location.pathname, // uden det, der står efter ? og #
          $referring_domain: fra || '$direct', $referrer: fra ? 'https://' + fra + '/' : '$direct',
          $device_type: matchMedia('(hover: none) and (pointer: coarse)').matches ? (Math.min(screen.width, screen.height) < 600 ? 'Mobile' : 'Tablet') : 'Desktop',
          sprog: (document.documentElement.lang || 'da').slice(0, 2), ...ekstra
        }
      })
    }).catch(() => {}); // Kan tallet ikke sendes, mærker gæsten intet
  };

  // utm_source viser, hvilket skilt eller opslag gæsten kom fra
  const kilde = (new URLSearchParams(location.search).get('utm_source') || '').slice(0, 40);
  send('$pageview', kilde && { utm_source: kilde });
  const klik = e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (e.type === 'auxclick' && e.button !== 1) return;
    if (a && a.hostname === 'lolland-ferry.teambooking.dk') send(/booking/.test(a.pathname) ? 'book_faergen' : 'sejlplan');
  };
  document.addEventListener('click', klik, true);
  document.addEventListener('auxclick', klik, true);
})();
