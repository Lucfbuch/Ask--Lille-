#!/usr/bin/env python3
"""Bygger billedgallerierne foraar/sommer/efteraar/vinter.html på da, en og de.

Billederne står i aarstider/billeder.json og ligger i images/aarstider/ som
<fil>.webp (stor), <fil>-s.webp (lille) og <fil>-m.webp (ca. 800 px bred, til telefoner). Læg kun billeder ind, vi har lov til at bruge.
Menu, footer og versionsnumre tages fra billedarkiv.html, så byg igen, hvis de ændres:
    python3 aarstider/byg.py
"""
import html, json, re
from pathlib import Path

ROD = Path(__file__).resolve().parent.parent
BILLEDER = json.loads((ROD / 'aarstider/billeder.json').read_text())
RAEKKE = ['foraar', 'sommer', 'efteraar', 'vinter']
SPROG = {
    'da': dict(oeerne='på Askø og Lilleø', navne=['Forår', 'Sommer', 'Efterår', 'Vinter'], forside='Forside', oebo='Øbo', natur='Naturen',
               linje='Billeder fra Askø og Lilleø, taget af folk på øerne.', beskr='{} på Askø og Lilleø i billeder, taget af folk på øerne.',
               vaelg='Vælg årstid', naeste='Se også', galleri='Billeder', forrige='Forrige billede', frem='Næste billede', luk='Luk'),
    'en': dict(oeerne='on Askø and Lilleø', navne=['Spring', 'Summer', 'Autumn', 'Winter'], forside='Home', oebo='Islander', natur='Nature',
               linje='Pictures from Askø and Lilleø, taken by people on the islands.', beskr='{} on Askø and Lilleø in pictures, taken by people on the islands.',
               vaelg='Choose a season', naeste='See also', galleri='Pictures', forrige='Previous picture', frem='Next picture', luk='Close'),
    'de': dict(oeerne='auf Askø und Lilleø', navne=['Frühling', 'Sommer', 'Herbst', 'Winter'], forside='Startseite', oebo='Bewohner', natur='Natur',
               linje='Bilder von Askø und Lilleø, aufgenommen von Menschen auf den Inseln.', beskr='{} auf Askø und Lilleø in Bildern, aufgenommen von Menschen auf den Inseln.',
               vaelg='Jahreszeit wählen', naeste='Siehe auch', galleri='Bilder', forrige='Vorheriges Bild', frem='Nächstes Bild', luk='Schließen'),
}


def en(s, *a, **k):
    ny, n = re.subn(*a, s, **k)
    assert n, f'Fandt ikke: {a[0]}'
    return ny


def byg(sprog, nr):
    t, side, navn = SPROG[sprog], RAEKKE[nr], SPROG[sprog]['navne'][nr]
    mappe = ROD if sprog == 'da' else ROD / sprog
    p = '' if sprog == 'da' else '../'
    s = (mappe / 'billedarkiv.html').read_text()
    beskr = t['beskr'].format(navn)
    fane = f'{navn} {t["oeerne"]}'
    # Hoved
    s = en(s, r'<title>.*?</title>', f'<title>{fane}</title>')
    s = en(s, r'(<meta property="og:title" content=")[^"]*', rf'\g<1>{fane}')
    s = en(s, r'(<meta (?:name|property)="(?:og:)?description" content=")[^"]*', rf'\g<1>{beskr}')
    s = en(s, r'images/del/[a-z-]+\.jpg', f'images/del/{side}.jpg')
    s = s.replace('billedarkiv.html', f'{side}.html')
    # Menuen: Øbo er den aktive
    s = en(s, r'<a class="aktiv" href=', '<a href=')
    s = en(s, r'<li><a href="oebo\.html">', '<li><a class="aktiv" href="oebo.html">', count=1)
    oebo = re.search(r'<a class="aktiv" href="oebo\.html">(.*?)</a>', s)[1]
    # Indhold
    valg = ''.join(f'<a href="{r}.html"' + (' aria-current="page"' if r == side else '') + f'>{n}</a>' for r, n in zip(RAEKKE, t['navne']))
    fig = ''
    for i, b in enumerate(BILLEDER[side]):
        alt = html.escape(b[sprog])
        ivrig = 'fetchpriority="high"' if i == 0 else '' if i < 3 else 'loading="lazy"'
        fig += (f'    <a href="{p}images/aarstider/{b["fil"]}.webp" style="--r:{b["b"] / b["h"]:.3f}"><picture style="display:contents"><source media="(max-width:620px)" srcset="{p}images/aarstider/{b["fil"]}-m.webp" type="image/webp"><img src="{p}images/aarstider/{b["fil"]}-s.webp" '
                f'width="{b["b"]}" height="{b["h"]}" alt="{alt}" {ivrig} decoding="async"></picture></a>\n')
    n2 = (nr + 1) % 4
    pil = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'
    main = f'''<main>
<header class="h-mag h-sub h-aar">
  <div class="wrap">
    <p class="brod"><a href="index.html">{t['forside']}</a> / <a href="oebo.html">{oebo}</a> / <a href="oebo.html#fane-natur">{t['natur']}</a></p>
    <div class="aar-top">
      <h1>{navn}</h1>
      <nav class="aar-valg" aria-label="{t['vaelg']}">{valg}</nav>
    </div>
    <p class="aar-linje">{t['linje']}</p>
  </div>
</header>

<section class="aar-galleri" aria-label="{t['galleri']}">
  <div class="aar-net" id="aarNet">
{fig}  </div>
  <p class="aar-naeste"><a href="{RAEKKE[n2]}.html">{t['naeste']} <em>{t['navne'][n2].lower() if sprog == 'da' else t['navne'][n2]}</em> <span aria-hidden="true">→</span></a></p>
</section>

<dialog class="ark-boks aar-boks" id="aarBoks" aria-label="{navn}">
  <div class="ab-billede"><img alt=""></div>
  <span class="ab-nr"></span>
  <button type="button" class="ab-forrige" aria-label="{t['forrige']}">{pil('M15 5l-7 7 7 7')}</button>
  <button type="button" class="ab-naeste" aria-label="{t['frem']}">{pil('M9 5l7 7-7 7')}</button>
  <button type="button" class="ab-luk" aria-label="{t['luk']}">{pil('M6 6l12 12M18 6L6 18')}</button>
</dialog>
</main>'''
    a, z = s.index('<main>'), s.index('</main>') + 7
    s = s[:a] + main + s[z:]
    s = en(s, r'billedarkiv\.js\?v=\d+', 'aarstider.js?v=1')
    (mappe / f'{side}.html').write_text(s)


for sprog in SPROG:
    for nr in range(4):
        byg(sprog, nr)
print('Byggede 12 sider')
