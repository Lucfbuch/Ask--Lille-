// Juleskattejagten (december 2026): fem små julegaver, én på hver af siderne Turist, Sejlere, Øbo,
// Historie og Kalender. Hver gave giver ét ord og et spor til den næste. Den første, der sender alle
// fem ord til Lucas, vinder. script.js henter kun denne fil, mens jagten er i gang (se SKATTEJAGT dér).
// Ordene står ikke i klar tekst, så de ikke kan findes ved at søge i kildekoden.
// Forhåndsvis efter fristen med ?skattejagt.
(function () {
  const SIDER = ['turist', 'sejlere', 'oebo', 'historie', 'kalender'];
  const fil = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  const nr = SIDER.indexOf(fil);
  if (nr < 0) return;

  // Hvor gaven sidder på hver side (samme opbygning på dansk, engelsk og tysk).
  const sted = [
    () => document.querySelector('#overnatning h2'),
    () => document.querySelector('#priser h2'),
    () => document.querySelector('#hverdagen h2'),
    () => { const a = [...document.querySelectorAll('.aar-stop .aar')].find(e => e.textContent.trim() === '2010'); return a && a.parentNode.querySelector('h3'); },
    () => { const s = document.querySelectorAll('section.moerk h2'); return s[s.length - 1]; }
  ][nr]();
  if (!sted) return;

  const K = [[195, 74, 71, 75, 83, 88, 88, 87, 78, 52], [82, 214, 82, 92, 94, 77, 45], [95, 216, 44, 42, 46, 36, 42], [53, 61, 35, 61, 63, 51, 52, 52, 58], [34, 53, 57, 49, 41, 8, 2, 8, 26]];
  const ordet = () => K[nr].map((n, j) => String.fromCharCode(n ^ (37 + nr * 11 + j * 3))).join('');

  const sprog = (document.documentElement.lang || 'da').slice(0, 2);
  const T = {
    da: {
      knap: 'En julegave',
      nummer: n => `Gave ${n} af 5`,
      titel: 'Du har fundet en julegave',
      ord: 'Ordet i gaven er',
      regler: 'Der ligger en gave på hver af siderne Turist, Sejlere, Øbo, Historie og Kalender. Skriv ordene ned, og send alle fem til Lucas på',
      praemie: 'Den første, der sender dem, vinder 200 kr. til at handle for hos købmanden på Askø. Sidste frist er søndag 3. januar 2027.',
      spor: 'Spor til den næste gave',
      sporene: [
        'Kig på Turist, der hvor man kan blive en nat eller to.',
        'Kig på Sejlere, der hvor der står, hvad en plads i havnen koster.',
        'Kig på Øbo, der hvor det handler om hverdagen på øerne.',
        'Kig på Historie, ved året hvor købmanden blev drevet af frivillige.',
        'Kig på Kalender, nede ved de faste traditioner.'
      ],
      sider: ['Turist', 'Sejlere', 'Øbo', 'Historie', 'Kalender'],
      videre: s => `Gå til ${s}`,
      luk: 'Luk'
    },
    en: {
      knap: 'A Christmas present',
      nummer: n => `Present ${n} of 5`,
      titel: 'You found a Christmas present',
      ord: 'The word in this present is',
      regler: 'There is one present on each of the pages Visitors, Sailors, Residents, History and Calendar. Write the words down and send all five to Lucas at',
      praemie: 'The first person to send them wins 200 kroner to spend at the grocery shop on Askø. The deadline is Sunday 3 January 2027. The words are in Danish, so send them as they are.',
      spor: 'Clue to the next present',
      sporene: [
        'Look on Visitors, where it is about staying a night or two.',
        'Look on Sailors, where it says what a berth in the harbour costs.',
        'Look on Residents, where it is about everyday life on the islands.',
        'Look on History, at the year the grocery shop was taken over by volunteers.',
        'Look on Calendar, down by the traditions that come back every year.'
      ],
      sider: ['Visitors', 'Sailors', 'Residents', 'History', 'Calendar'],
      videre: s => `Go to ${s}`,
      luk: 'Close'
    },
    de: {
      knap: 'Ein Weihnachtsgeschenk',
      nummer: n => `Geschenk ${n} von 5`,
      titel: 'Du hast ein Weihnachtsgeschenk gefunden',
      ord: 'Das Wort in diesem Geschenk ist',
      regler: 'Auf jeder der Seiten Besucher, Segler, Inselbewohner, Geschichte und Kalender liegt ein Geschenk. Schreib die Wörter auf und schick alle fünf an Lucas:',
      praemie: 'Wer sie als Erster schickt, gewinnt 200 Kronen für den Einkauf im Kaufmannsladen auf Askø. Einsendeschluss ist Sonntag, der 3. Januar 2027. Die Wörter sind dänisch, schick sie einfach so, wie sie sind.',
      spor: 'Hinweis auf das nächste Geschenk',
      sporene: [
        'Schau auf Besucher, dort, wo es ums Übernachten geht.',
        'Schau auf Segler, dort, wo steht, was ein Platz im Hafen kostet.',
        'Schau auf Inselbewohner, dort, wo es um den Alltag auf den Inseln geht.',
        'Schau auf Geschichte, bei dem Jahr, in dem Freiwillige den Kaufmannsladen übernahmen.',
        'Schau auf Kalender, unten bei den festen Traditionen.'
      ],
      sider: ['Besucher', 'Segler', 'Inselbewohner', 'Geschichte', 'Kalender'],
      videre: s => `Zu ${s}`,
      luk: 'Schließen'
    }
  }[sprog] || null;
  if (!T) return;

  const css = document.createElement('style');
  css.textContent = `
.sj-gave{position:relative;display:inline-block;vertical-align:baseline;width:.82em;height:.86em;min-width:22px;min-height:23px;margin-left:.38em;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;transform-origin:50% 90%;transition:transform .2s}
.sj-gave::after{content:"";position:absolute;inset:-10px}
.sj-gave svg{display:block;width:100%;height:100%;overflow:visible}
.sj-gave:hover,.sj-gave:focus-visible{transform:rotate(-7deg) scale(1.12)}
.sj-gave:focus-visible{outline:2px solid currentColor;outline-offset:5px;border-radius:4px}
.sj-boks{border:0;padding:0;margin:auto;width:min(460px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;border-radius:18px;background:#fff;color:#1B2A2E;box-shadow:0 30px 80px rgba(0,0,0,.35);font-family:'Source Sans 3',system-ui,sans-serif;letter-spacing:0;text-align:left}
.sj-boks::backdrop{background:rgba(8,20,25,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
.sj-top{position:relative;background:#F1F5EE;padding:30px 30px 26px;text-align:center;border-bottom:1px solid rgba(20,51,60,.1)}
.sj-top svg{display:block;width:54px;height:57px;margin:0 auto 14px}
.sj-nr{font-size:14px;font-weight:650;color:#3F6A4C;margin:0 0 6px}
.sj-top h2{font-family:'Source Sans 3',system-ui,sans-serif;font-size:25px;line-height:1.15;font-weight:600;letter-spacing:-.02em;color:#1B2A2E;margin:0}
.sj-luk{position:absolute;top:10px;right:10px;width:40px;height:40px;border:0;border-radius:50%;background:none;color:#4A5A5E;font-size:26px;line-height:1;cursor:pointer}
.sj-luk:hover{background:rgba(20,51,60,.08)}
.sj-ind{padding:24px 30px 28px}
.sj-ordl{font-size:15px;color:#4A5A5E;margin:0 0 4px;text-align:center}
.sj-ord{font-family:'Source Serif 4',Georgia,serif;font-size:36px;line-height:1.1;font-weight:600;color:#2F5A3D;margin:0 0 20px;text-align:center;-webkit-user-select:all;user-select:all;overflow-wrap:anywhere}
.sj-ind p.sj-t{font-size:16px;line-height:1.55;color:#3A4A4E;margin:0 0 10px}
.sj-ind a.sj-mail{color:#2F5A3D;font-weight:600;white-space:nowrap}
.sj-spor{margin-top:20px;padding-top:18px;border-top:1px solid rgba(20,51,60,.14)}
.sj-spor h3{font-family:'Source Sans 3',system-ui,sans-serif;font-size:14px;font-weight:650;letter-spacing:0;color:#3F6A4C;margin:0 0 4px}
.sj-spor p{font-size:16px;line-height:1.5;color:#1B2A2E;margin:0 0 16px}
.sj-videre{display:inline-block;background:#C13B2A;color:#fff;text-decoration:none;font-weight:600;font-size:16px;padding:12px 24px;border-radius:999px}
.sj-videre:hover{background:#A5301F}
@media(max-width:480px){.sj-top{padding:20px 22px 18px}.sj-top svg{width:42px;height:44px;margin-bottom:10px}.sj-ord{margin-bottom:16px}.sj-spor{margin-top:16px;padding-top:14px}.sj-ind{padding:20px 22px 24px}.sj-top h2{font-size:22px}.sj-ord{font-size:31px}}
@media(prefers-reduced-motion:reduce){.sj-gave{transition:none}}`;
  document.head.appendChild(css);

  // Gaven: lys æske med grøn kant og rødt bånd, tegnet i sidens farver.
  const tegning = `<svg viewBox="0 0 40 42" aria-hidden="true" focusable="false"><path d="M20 11C15 2 6 3 8 8.5 9.5 12 16 11.5 20 11Z M20 11C25 2 34 3 32 8.5 30.5 12 24 11.5 20 11Z" fill="#C13B2A"/><rect x="5" y="19" width="30" height="20" rx="2" fill="#FBF7EE" stroke="#3F6A4C" stroke-width="2"/><rect x="2.5" y="11" width="35" height="9" rx="2" fill="#FBF7EE" stroke="#3F6A4C" stroke-width="2"/><rect x="17" y="10" width="6" height="30" fill="#C13B2A"/></svg>`;

  const knap = document.createElement('button');
  knap.type = 'button';
  knap.className = 'sj-gave';
  knap.setAttribute('aria-label', T.knap);
  knap.innerHTML = tegning;
  sted.appendChild(knap);

  let boks = null;
  const byg = () => {
    const naeste = (nr + 1) % 5;
    boks = document.createElement('dialog');
    boks.className = 'sj-boks';
    boks.setAttribute('aria-labelledby', 'sj-titel');
    boks.innerHTML = `<div class="sj-top"><button type="button" class="sj-luk" aria-label="${T.luk}">×</button>${tegning}<p class="sj-nr">${T.nummer(nr + 1)}</p><h2 id="sj-titel">${T.titel}</h2></div>
<div class="sj-ind"><p class="sj-ordl">${T.ord}</p><p class="sj-ord"></p>
<p class="sj-t">${T.regler} <a class="sj-mail" href="mailto:lucfbuch@gmail.com">lucfbuch@gmail.com</a>.</p><p class="sj-t">${T.praemie}</p>
<div class="sj-spor"><h3>${T.spor}</h3><p>${T.sporene[naeste]}</p><a class="sj-videre" href="${SIDER[naeste]}.html">${T.videre(T.sider[naeste])}</a></div></div>`;
    boks.querySelector('.sj-ord').textContent = ordet();
    boks.querySelector('.sj-luk').addEventListener('click', () => boks.close());
    boks.addEventListener('click', e => { if (e.target === boks) boks.close(); });
    document.body.appendChild(boks);
  };
  knap.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    if (!boks) byg();
    if (boks.showModal) boks.showModal(); else boks.setAttribute('open', '');
  });
})();
