// Juleskattejagten (december 2026): fem små julegaver gemt for enden af en tekst på fem forskellige sider
// (Turist, Sejlere, Historie, Købmandens foreninger og siden om Lucas). De er små og grå, så man skal lede.
// Hver gave giver en bid af en sætning. Den første, der sender hele sætningen til Lucas, vinder.
// script.js henter kun denne fil, mens jagten er i gang (se SKATTEJAGT dér).
// Ordene står ikke i klar tekst, så de ikke kan findes ved at søge i kildekoden.
// Forhåndsvis efter fristen med ?skattejagt.
(function () {
  const SIDER = ['turist', 'sejlere', 'historie', 'koebmandens-foreninger', 'lucas'];
  const fil = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  const nr = SIDER.indexOf(fil);
  if (nr < 0) return;

  // Hvor gaven sidder på hver side (samme opbygning på dansk, engelsk og tysk).
  const sted = [
    () => document.querySelector('.on-liste li[data-emne="shelter"] p'), // først synlig, når "Shelter" foldes ud
    () => document.querySelector('#kom-i-land .ktl-boks p'),
    () => { const a = [...document.querySelectorAll('.aar-stop .aar')].find(e => e.textContent.trim() === '1872'); return a && a.parentNode.querySelector('p'); },
    () => document.querySelector('#vaer-med .fo-raekke-tekst p'),
    () => document.querySelector('.lucas-start-ind')
  ][nr]();
  if (!sted) return;

  const K = [[111, 77, 76], [200, 93, 69, 82, 89, 77], [95, 87, 38, 100, 34, 36], [33, 37, 170, 43, 55, 57, 49, 60], [59, 33, 59]];
  const ordet = () => K[nr].map((n, j) => String.fromCharCode(n ^ (37 + nr * 11 + j * 3))).join('');

  const sprog = (document.documentElement.lang || 'da').slice(0, 2);
  const T = {
    da: {
      knap: 'En julegave',
      nummer: n => `Gave ${n} af 5`,
      titel: 'Du har fundet en julegave',
      ord: 'I gaven står der',
      regler: 'Der er gemt fem gaver rundt omkring på hele siden, også på undersiderne. Hver gave har en bid af en sætning. Find alle fem, sæt dem sammen, og send sætningen til Lucas på',
      praemie: 'Den første, der sender den, vinder 200 kr. til at handle for hos købmanden på Askø. Sidste frist er søndag 3. januar 2027.',
      luk: 'Luk'
    },
    en: {
      knap: 'A Christmas present',
      nummer: n => `Present ${n} of 5`,
      titel: 'You found a Christmas present',
      ord: 'This present says',
      regler: 'Five presents are hidden around the whole site, on the subpages too. Each one holds a piece of a sentence. Find all five, put them together and send the sentence to Lucas at',
      praemie: 'The first person to send it wins 200 kroner to spend at the grocery shop on Askø. The deadline is Sunday 3 January 2027. The sentence is in Danish, so send it as it is.',
      luk: 'Close'
    },
    de: {
      knap: 'Ein Weihnachtsgeschenk',
      nummer: n => `Geschenk ${n} von 5`,
      titel: 'Du hast ein Weihnachtsgeschenk gefunden',
      ord: 'In diesem Geschenk steht',
      regler: 'Auf der ganzen Website sind fünf Geschenke versteckt, auch auf den Unterseiten. In jedem steckt ein Stück von einem Satz. Finde alle fünf, setz sie zusammen und schick den Satz an Lucas:',
      praemie: 'Wer ihn als Erster schickt, gewinnt 200 Kronen für den Einkauf im Kaufmannsladen auf Askø. Einsendeschluss ist Sonntag, der 3. Januar 2027. Der Satz ist dänisch, schick ihn einfach so, wie er ist.',
      luk: 'Schließen'
    }
  }[sprog] || null;
  if (!T) return;

  const css = document.createElement('style');
  css.textContent = `
.sj-gave{position:relative;display:inline-block;vertical-align:-.12em;width:.9em;height:.95em;margin-left:.35em;padding:0;border:0;background:none;color:inherit;opacity:.42;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .2s}
.sj-gave::after{content:"";position:absolute;inset:-9px}
.sj-gave svg{display:block;width:100%;height:100%;overflow:visible}
.sj-gave:hover,.sj-gave:focus-visible{opacity:1}
.sj-gave:focus-visible{outline:2px solid currentColor;outline-offset:4px;border-radius:3px}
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
.sj-ind p.sj-t:last-child{margin-bottom:0}
.sj-ind a.sj-mail{color:#2F5A3D;font-weight:600;white-space:nowrap}
@media(max-width:480px){.sj-top{padding:20px 22px 18px}.sj-top svg{width:42px;height:44px;margin-bottom:10px}.sj-ord{margin-bottom:16px}.sj-ind{padding:20px 22px 24px}.sj-top h2{font-size:22px}.sj-ord{font-size:31px}}
`;
  document.head.appendChild(css);

  // Gaven: lys æske med grøn kant og rødt bånd, tegnet i sidens farver.
  const tegning = `<svg viewBox="0 0 40 42" aria-hidden="true" focusable="false"><path d="M20 11C15 2 6 3 8 8.5 9.5 12 16 11.5 20 11Z M20 11C25 2 34 3 32 8.5 30.5 12 24 11.5 20 11Z" fill="#C13B2A"/><rect x="5" y="19" width="30" height="20" rx="2" fill="#FBF7EE" stroke="#3F6A4C" stroke-width="2"/><rect x="2.5" y="11" width="35" height="9" rx="2" fill="#FBF7EE" stroke="#3F6A4C" stroke-width="2"/><rect x="17" y="10" width="6" height="30" fill="#C13B2A"/></svg>`;

  const lille = `<svg viewBox="0 0 40 42" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M20 11C15 2 6 3 8 8.5 9.5 12 16 11.5 20 11Z M20 11C25 2 34 3 32 8.5 30.5 12 24 11.5 20 11Z"/><rect x="5" y="20" width="30" height="19" rx="2"/><rect x="2.5" y="11" width="35" height="9" rx="2"/><path d="M20 11V39"/></svg>`;

  const knap = document.createElement('button');
  knap.type = 'button';
  knap.className = 'sj-gave';
  knap.setAttribute('aria-label', T.knap);
  knap.innerHTML = lille;
  sted.appendChild(knap);

  let boks = null;
  const byg = () => {
    boks = document.createElement('dialog');
    boks.className = 'sj-boks';
    boks.setAttribute('aria-labelledby', 'sj-titel');
    boks.innerHTML = `<div class="sj-top"><button type="button" class="sj-luk" aria-label="${T.luk}">×</button>${tegning}<p class="sj-nr">${T.nummer(nr + 1)}</p><h2 id="sj-titel">${T.titel}</h2></div>
<div class="sj-ind"><p class="sj-ordl">${T.ord}</p><p class="sj-ord"></p>
<p class="sj-t">${T.regler} <a class="sj-mail" href="mailto:lucfbuch@gmail.com">lucfbuch@gmail.com</a>.</p><p class="sj-t">${T.praemie}</p>
</div>`;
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
