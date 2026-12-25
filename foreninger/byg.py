#!/usr/bin/env python3
"""Bygger en underside til hver forening på da, en og de.

Teksterne står i foreninger/indhold.py. Beboerforeningens bestyrelse og dokumenter står i
foreninger/beboerforeningen.json, og pdf'erne ligger i dokumenter/alb/.
Menu, footer og versionsnumre tages fra privatliv.html, så byg igen, hvis de ændres:
    python3 foreninger/byg.py
Listen på oebo.html (#foreninger) er skrevet i hånden og peger på siderne herfra.
"""
import html, json, re, sys
from pathlib import Path

ROD = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from indhold import FORENINGER, T  # noqa: E402

ALB = json.loads((ROD / 'foreninger/beboerforeningen.json').read_text())
PIL = '<span aria-hidden="true">→</span>'


def en(s, *a, **k):
    ny, n = re.subn(*a, s, **k)
    assert n, f'Fandt ikke: {a[0]}'
    return ny


def dok_href(d, p):
    return f'{p}dokumenter/alb/{d["fil"]}' if (ROD / 'dokumenter/alb' / d['fil']).exists() else d['gammel']


def bestyrelse(t):
    r = ''
    for b in ALB['bestyrelse']:
        valg = f' <span>{t["valg"].format(b["valg"])}</span>' if b.get('valg') else ''
        r += f'<div><dt>{t["roller"][b["rolle"]]}</dt><dd>{html.escape(b["navn"])}{valg}</dd></div>'
    return f'<dl class="fo-raekker">{r}</dl>'


def dokumenter(t, p):
    aar = {}
    for d in ALB['dokumenter']:
        navn = t['typer'][d['type']].format(d['fil'][:4])
        aar.setdefault(d['aar'], []).append(f'<a href="{dok_href(d, p)}">{navn}</a>')
    r = ''.join(f'<li><span class="fo-aar">{a}</span><span class="fo-dl">{"".join(l)}</span></li>' for a, l in sorted(aar.items(), reverse=True))
    return f'<ul class="fo-dok">{r}</ul>'


def links(liste, sprog):
    return '<ul class="fo-links">' + ''.join(f'<li><a href="{h}">{n[sprog]} {PIL}</a></li>' for h, n in liste) + '</ul>'


def betal(t):
    return ('<dl class="betal">'
            f'<div><dt>MobilePay</dt><dd>872921</dd><button type="button" class="kopier" data-kopier="872921" aria-label="{t["kopier_mp"]}">{t["kopier"]}</button></div>'
            f'<div><dt>{t["bank"]}</dt><dd>{t["reg"]}</dd><button type="button" class="kopier" data-kopier="0682 0003121615" aria-label="{t["kopier_bank"]}">{t["kopier"]}</button></div>'
            '</dl>')


def maal(sti):
    """Bredde og højde på et jpg-billede, læst direkte fra filen."""
    d = sti.read_bytes()
    i = 2
    while i < len(d):
        m, l = d[i + 1], int.from_bytes(d[i + 2:i + 4], 'big')
        if 0xC0 <= m <= 0xCF and m not in (0xC4, 0xC8, 0xCC):
            return int.from_bytes(d[i + 7:i + 9], 'big'), int.from_bytes(d[i + 5:i + 7], 'big')
        i += 2 + l
    raise ValueError(sti)


def billede(foto, sprog, p, sizes, top=False):
    """Billede fra images/ med webp, hvis det findes. Toppens billede har ingen billedtekst og hentes først."""
    navn, alt = foto[:2]
    pos = f' style="object-position:{foto[2]}"' if top else ''
    b, h = maal(ROD / f'images/{navn}.jpg')
    kilder = [f'{p}images/{navn}{e}.webp {w}w' for e, w in (('-m', 800), ('', b)) if (ROD / f'images/{navn}{e}.webp').exists()]
    source = f'<source srcset="{", ".join(kilder)}" sizes="{sizes}" type="image/webp">' if kilder else ''
    hent = 'fetchpriority="high"' if top else 'loading="lazy"'
    img = f'<picture>{source}<img src="{p}images/{navn}.jpg" alt="{html.escape(alt[sprog])}" width="{b}" height="{h}" {hent}{pos}></picture>'
    return img if top else f'<figure>{img}<figcaption>{html.escape(alt[sprog])}</figcaption></figure>'


def byg(sprog, f):
    t = T[sprog]
    mappe = ROD if sprog == 'da' else ROD / sprog
    p = '' if sprog == 'da' else '../'
    navn, side = f['navn'][sprog], f['fil']
    s = (mappe / 'privatliv.html').read_text()
    titel = html.escape(navn, quote=False)
    beskr = html.escape(f['lede'][sprog])
    # Fanens titel: øernes navne sættes bagpå, medmindre foreningens navn allerede har dem med
    fane = titel if 'Askø' in titel and 'Lilleø' in titel else titel + ', ' + {'da': 'Askø og Lilleø', 'en': 'Askø and Lilleø', 'de': 'Askø und Lilleø'}[sprog]
    s = en(s, r'<title>.*?</title>', f'<title>{fane}</title>')
    s = en(s, r'(<meta property="og:title" content=")[^"]*', rf'\g<1>{fane}')
    s = en(s, r'(<meta (?:name|property)="(?:og:)?description" content=")[^"]*', rf'\g<1>{beskr}')
    s = en(s, r'images/del/[a-z-]+\.jpg', 'images/del/oebo.jpg')
    s = s.replace('privatliv.html', f'{side}.html')
    s = en(s, r'<a class="foot-privat" href="[^"]*"', '<a class="foot-privat" href="privatliv.html"')
    s = en(s, r'<li><a href="oebo\.html">', '<li><a class="aktiv" href="oebo.html">', count=1)
    oebo = re.search(r'<a class="aktiv" href="oebo\.html">(.*?)</a>', s)[1]

    knap = f'\n    <div class="hero-actions"><a class="btn btn-ghost" href="{f["knap"]["href"]}">{f["knap"][sprog]} {PIL}</a></div>' if f.get('knap') else ''

    def tekst(a):
        krop = a[sprog].replace('{P}', p)
        if '{BESTYRELSE}' in krop:
            krop = krop.replace('{BESTYRELSE}', bestyrelse(t)).replace('{VALGT}', ALB['valgt'][sprog])
        if '{VEDTAEGTER}' in krop:
            krop = krop.replace('{VEDTAEGTER}', links([(dok_href(ALB['vedtaegter'], p), {sprog: f'{t["vedt"]} ({t["pdf"]})'})], sprog))
        if '{DOKUMENTER}' in krop:
            krop = krop.replace('{DOKUMENTER}', dokumenter(t, p))
        if '{LINKS}' in krop:
            krop = krop.replace('{LINKS}', links(a['links'], sprog))
        krop = krop.replace('{BETAL}', betal(t))
        assert '{' not in krop, krop
        return krop

    # Afsnit med billede bliver en række med billede og tekst side om side, skiftevis til venstre og højre.
    # Afsnit uden billede og foldere samles i blokke med streger imellem.
    blokke, blok, n_foto = '', [], 0

    def luk():
        nonlocal blokke, blok
        if not blok:
            return
        indre = '\n'.join(blok)
        if f.get('side') and any('fo-fold' in b for b in blok):
            side = ''.join(billede(x, sprog, p, '(max-width:860px) 30vw, 340px') for x in f['side'])
            blokke += f'    <div class="fo-to">\n      <div class="privat-tekst">\n{indre}\n      </div>\n      <aside class="fo-side">{side}</aside>\n    </div>\n'
        else:
            blokke += f'    <div class="privat-tekst">\n{indre}\n    </div>\n'
        blok = []

    for a in f['afsnit']:
        krop = tekst(a)
        if a.get('fold'):
            blok.append(f"""        <details class="privat-afsnit fo-fold reveal" id="{a['id']}">
          <summary><h2>{a['h'][sprog]}</h2><i aria-hidden="true"></i></summary>
          <div>{krop}</div>
        </details>""")
        elif a.get('foto'):
            luk()
            n_foto += 1
            blokke += f"""    <div class="fo-raekke{' fo-raekke--h' if n_foto % 2 == 0 else ''} reveal" id="{a['id']}">
      {billede(a['foto'], sprog, p, '(max-width:860px) 92vw, 520px')}
      <div class="fo-raekke-tekst">
        <h2>{a['h'][sprog]}</h2>
        {krop}
      </div>
    </div>
"""
        else:
            blok.append(f"""        <div class="privat-afsnit reveal" id="{a['id']}">
          <h2>{a['h'][sprog]}</h2>
          <div>{krop}</div>
        </div>""")
    luk()

    andre = ''.join(f'<li><a href="{g["fil"]}.html">{g["navn"][sprog]}</a></li>' for g in FORENINGER if g is not f)
    main = f"""<main>
<header class="fo-top">
  {billede(f['top'], sprog, p, '100vw', top=True)}
  <div class="wrap">
    <p class="brod"><a href="index.html">{t['forside']}</a> / <a href="oebo.html">{oebo}</a> / <a href="oebo.html#foreninger">{t['foreninger']}</a></p>
    <div>
      <p class="sek-label">{f['label'][sprog]}</p>
      <h1>{titel}</h1>
    </div>
  </div>
</header>

<section class="fo-intro">
  <div class="wrap">
    <p class="fo-lede">{f['lede'][sprog]}</p>{knap}
  </div>
</section>

<section class="privat fo">
  <div class="wrap">
{blokke}  </div>
</section>

<section class="fo-andre">
  <div class="wrap">
    <h2>{t['andre']}</h2>
    <ul class="fo-andre-liste">{andre}</ul>
    <p class="fo-tilbage"><a href="oebo.html#foreninger"><span aria-hidden="true">←</span> {t['tilbage'].format(oebo)}</a></p>
  </div>
</section>
</main>"""
    a, z = s.index('<main>'), s.index('</main>') + 7
    (mappe / f'{side}.html').write_text(s[:a] + main + s[z:])


for sprog in T:
    for f in FORENINGER:
        byg(sprog, f)
print(f'Byggede {len(T) * len(FORENINGER)} sider')
