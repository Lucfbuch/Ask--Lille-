// Juleskattejagten (december 2026): fem røde julegaver, der ryster lidt, på fem sider, man skal lede efter
// (siden om Lucas, Købmandens foreninger, Vinter, Billedarkiv og Privatliv). Gaven er nem at se, når man
// først er på den rigtige side; det svære er at finde siderne (Lucas' ønske).
// Hver gave giver ét ord. Ordene hænger ikke sammen, så de ikke kan gættes. Den første, der sender alle fem til Lucas, vinder.
// script.js henter kun denne fil, mens jagten er i gang (se SKATTEJAGT dér).
// Ordene står ikke i klar tekst, så de ikke kan findes ved at søge i kildekoden.
// Forhåndsvis efter fristen med ?skattejagt.
(function () {
  const SIDER = ['lucas', 'koebmandens-foreninger', 'vinter', 'billedarkiv', 'privatliv'];
  const fil = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  const nr = SIDER.indexOf(fil);
  if (nr < 0) return;

  // Hvor gaven sidder på hver side (samme opbygning på dansk, engelsk og tysk).
  const sted = [
    () => document.querySelector('.h-sub-tekst h1'),
    () => document.querySelector('#vaer-med h2'),
    () => document.querySelector('.aar-linje'),
    () => document.querySelector('#aar-1950 .ark-hoved h2'),
    () => document.querySelectorAll('section.privat h2')[1]
  ][nr]();
  if (!sted) return;

  const K = [[195, 74, 71, 75, 83, 88, 88, 87, 78, 52], [82, 214, 82, 92, 94, 77, 45], [95, 216, 44, 42, 46, 36, 42], [53, 61, 35, 61, 63, 51, 52, 52, 58], [34, 53, 57, 49, 41, 8, 2, 8, 26]];
  // Lokkeduen: det, der står læseligt her, er IKKE det rigtige svar. Den, der læser koden (eller lader en robot
  // gøre det) i stedet for at lede, får fem forkerte ord. Sender nogen dem, ved Lucas, hvordan den blev fundet.
  // Det rigtige ord regnes først ud, når et menneske selv trykker på gaven.
  const ORD = ['færge', 'købmand', 'mejeri', 'kirke', 'havn'];
  const ordet = () => K[nr].map((n, j) => String.fromCharCode(n ^ (37 + nr * 11 + j * 3))).join('');

  const sprog = (document.documentElement.lang || 'da').slice(0, 2);
  const T = {
    da: {
      knap: 'En julegave',
      nummer: n => `Gave ${n} af 5`,
      titel: 'Du har fundet en julegave',
      ord: 'Ordet i gaven er',
      regler: 'Der er gemt fem gaver rundt omkring på hele siden, også på undersiderne. Hver gave har sit eget ord. Find alle fem, og send ordene til Lucas på',
      praemie: 'Den første, der sender dem, vinder 200 kr. til at handle for hos købmanden på Askø. Sidste frist er søndag 3. januar 2027.',
      luk: 'Luk'
    },
    en: {
      knap: 'A Christmas present',
      nummer: n => `Present ${n} of 5`,
      titel: 'You found a Christmas present',
      ord: 'The word in this present is',
      regler: 'Five presents are hidden around the whole site, on the subpages too. Each one holds a word of its own. Find all five and send the words to Lucas at',
      praemie: 'The first person to send them wins 200 kroner to spend at the grocery shop on Askø. The deadline is Sunday 3 January 2027. The words are in Danish, so send them as they are.',
      luk: 'Close'
    },
    de: {
      knap: 'Ein Weihnachtsgeschenk',
      nummer: n => `Geschenk ${n} von 5`,
      titel: 'Du hast ein Weihnachtsgeschenk gefunden',
      ord: 'Das Wort in diesem Geschenk ist',
      regler: 'Auf der ganzen Website sind fünf Geschenke versteckt, auch auf den Unterseiten. In jedem steckt ein eigenes Wort. Finde alle fünf und schick die Wörter an Lucas:',
      praemie: 'Wer sie als Erster schickt, gewinnt 200 Kronen für den Einkauf im Kaufmannsladen auf Askø. Einsendeschluss ist Sonntag, der 3. Januar 2027. Die Wörter sind dänisch, schick sie einfach so, wie sie sind.',
      luk: 'Schließen'
    }
  }[sprog] || null;
  if (!T) return;

  const css = document.createElement('style');
  css.textContent = `
.sj-gave{position:relative;display:inline-block;vertical-align:-.08em;width:clamp(24px,.95em,36px);aspect-ratio:40/42;margin-left:.3em;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;transform-origin:50% 92%;animation:sj-ryst 3.6s ease-in-out infinite}
.sj-gave::after{content:"";position:absolute;inset:-9px}
.sj-gave svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 2px 3px rgba(60,20,10,.22))}
.sj-gave:hover{animation-duration:1.2s}
.sj-gave:focus-visible{outline:2px solid currentColor;outline-offset:5px;border-radius:4px}
@keyframes sj-ryst{0%,72%,100%{transform:rotate(0)}76%{transform:rotate(-9deg)}80%{transform:rotate(8deg)}84%{transform:rotate(-7deg)}88%{transform:rotate(5deg)}92%{transform:rotate(-3deg)}96%{transform:rotate(1deg)}}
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

  // Gaven: rød æske med mørkere låg, lyst bånd og sløjfe.
  const tegning = `<svg viewBox="0 0 40 42" aria-hidden="true" focusable="false"><path d="M20 12C15 2 5 3 7.5 9 9 12.5 16 12.5 20 12Z M20 12C25 2 35 3 32.5 9 31 12.5 24 12.5 20 12Z" fill="#F3E3B8" stroke="#D9BF7C" stroke-width="1"/><rect x="5" y="20" width="30" height="20" rx="2" fill="#C13B2A"/><rect x="5" y="20" width="30" height="4" fill="#8E2618" opacity=".55"/><rect x="2.5" y="11.5" width="35" height="9.5" rx="2" fill="#D4493A"/><rect x="16.5" y="11.5" width="7" height="28.5" fill="#F3E3B8"/><circle cx="20" cy="12" r="2.6" fill="#E8D29A"/></svg>`;

  const knap = document.createElement('button');
  knap.type = 'button';
  knap.className = 'sj-gave';
  knap.setAttribute('aria-label', T.knap);
  knap.innerHTML = tegning;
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
    boks.querySelector('.sj-ord').textContent = ORD[nr];
    boks.querySelector('.sj-luk').addEventListener('click', () => boks.close());
    boks.addEventListener('click', e => { if (e.target === boks) boks.close(); });
    document.body.appendChild(boks);
  };
  knap.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    if (!boks) byg();
    if (e.isTrusted) boks.querySelector('.sj-ord').textContent = ordet();
    if (boks.showModal) boks.showModal(); else boks.setAttribute('open', '');
  });
})();
