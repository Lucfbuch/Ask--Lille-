# En ny mission til universet

Læs spilbiblen først: https://claude.ai/artifact/DYDdR2E2JguKkPS7pxe6rw. Den bestemmer, hvad missionen er, og hvad den skal bestå, før den er færdig.

En mission består kun af sine egne filer. Ret ikke i `spil-faelles.js`, `mission.js`, `spil.css`, `certifikat.js` eller `spil/byg.py`. Mangler der noget i de fælles dele, så sig det til tråden med spilbiblen.

## Filerne

| Fil | Indhold |
|---|---|
| `spil/missioner/<navn>.py` | Tekster på da/en/de og det, siden skal bygges med (se nedenfor) |
| `<navn>.js` | Selve missionen |
| `<navn>.css` | Kun hvis missionen har brug for sit eget udseende. Sæt så `v_css` |
| `images/spil/<navn>/*.webp` | Billederne. Lavet til os, aldrig fotos fra Facebook, Google eller arkiver |

`<navn>` er `koebmand`, `brandbil`, `hoest`, `losseplads` eller `sommerhus`. Kør `python3 spil/byg.py`, så bygges `<navn>.html`, `en/<navn>.html` og `de/<navn>.html` med sidens menu og bund.

## `spil/missioner/<navn>.py`

```python
M = dict(
    v_js=1, v_css=None, v_billeder=1,   # tæl op, når filerne ændres
    ikon='koebmand/vare',                # billedet ved tælleren øverst (images/spil/<ikon>.webp)
    tid=120,                             # sekunder på uret. Udelad, hvis missionen ikke har tid
    da=dict(titel='Købmanden', beskr='Til Google og når siden deles.',
            ind='Én eller to korte sætninger om, hvad man skal.',
            regler=[('koebmand/regel1', 'Giv kunden varen'), ('koebmand/regel2', 'Fyld hylden op')],  # tegninger på startskærmen
            hvem='Hvem skal passe butikken?', pc='Sådan styrer man med mus og taster.', mobil='Sådan styrer man med fingeren.',
            point='Kunder', tid='Tid tilbage'),
    en=dict(...), de=dict(...),
)
```

## `<navn>.js`

```js
(() => {
  const { lav, hent, B, clamp, lerp, glid, r, valg, rolig, sprog } = SpilFaelles;
  const MELODI = { bpm: 100, mel: 'c5 e5 g5 . e5 . c5 -', bas: 'c3 . . . g3 . . .' };  // én tone pr. ottendedel, "." holder, "-" er pause
  const S = lav({ start, trin, tegn, maal, forfra, melodi: MELODI });
  function forfra() {}          // gør klar til startskærmen
  function start() {}           // spilleren har trykket Start. S.hvem er 'a' (Askør) eller 'l' (Lilleør)
  function maal(gW, gH) {}      // banen har fået ny størrelse: S.W og S.H
  function trin(dt) {}          // ét skridt i tiden. Slut med S.slut(...)
  function tegn(c) {}           // tegn på lærredet. S.fig.a.tegn(c, x, y, skala) tegner Askør fra livet og op
  S.koer(['koebmand/baggrund', 'koebmand/varer']);  // billederne hentes, og missionen går i gang
})();
```

Det får man fra `S`: `S.W`, `S.H`, `S.ur`, `S.tilstand` (`start`, `spil`, `slut`), `S.pause`, `S.hvem`, `S.fig.a` og `S.fig.l` (figurerne: `.jubel()`, `.vink`, `.kig`, `.oer`), `S.lyd(navn)`, `S.tone(...)`, `S.boble(tekst, sted)`, `S.punkt(e)` og `S.$(vælger)`.

- **Tryk og taster** lytter missionen selv på: `S.ler.addEventListener('pointerdown', e => { const [x, y] = S.punkt(e); ... })` og `addEventListener('keydown', ...)`. Tjek `S.tilstand === 'spil' && !S.pause` først. Alt skal kunne klares med én finger og med tastaturet.
- **Lyde**: de faste hedder `find`, `stor`, `bump`, `kast`, `ram`, `tik`, `sten`, `slut`. Egne lyde laves med `S.tone(hz, start, længde, styrke, bølge, slutHz)`, fx `S.tone(1320, 0, .5, .05)` for et ding. De følger selv lydknappen.
- **Billeder**: `S.koer([...])` henter dem med `?v=` fra `v_billeder`. Billeder, der først skal bruges senere, gives som liste nummer to: `S.koer([...], ['navn/senere'])`. De hentes efter startskærmen og ligger så i `B` under filnavnet; spørg med `S.har(['senere'])`, før de bruges.
- **Tekst i billedet**: `S.boble` er den eneste tekstboble. Lucas bryder sig ikke om tekstbokse, så brug den sparsomt, og tegn hellere det, der skal siges, som billeder på lærredet.

Missionen slutter med:

```js
S.slut('Overskrift', 'Hvad der skete.', 'Vidste du-teksten, højst ca. 100 tegn.', { aebler: 2, kilde: ['Lex, Askø', 'https://lex.dk/Ask%C3%B8'] });
```

Så viser slutskærmen æblerne og "Vidste du?", og kortet får besked. Man kan ikke tabe: `aebler` er altid 1, 2 eller 3.

## Sådan prøver man

```
python3 -m http.server 8765
```

- Alene: `http://127.0.0.1:8765/<navn>.html`
- Som fra kortet: `http://127.0.0.1:8765/spil/proevekort.html` (vælg figur, lyd og sprog, og se beskederne nederst)

`faergespil.js` og `vaettelysspil.js` er gode at kigge i. De er bygget på samme måde.

## Spilmotor

Lossepladsen bruger Phaser 4 (`spil/motor/phaser.min.js`, MIT) til at tegne pladsen og effekterne. Missionen henter den selv, og resten af rammen er den samme. Se HANDOVER.md under "Lossepladsen med spilmotor".
