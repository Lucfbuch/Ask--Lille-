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


def byg(sprog, f):
    t = T[sprog]
    mappe = ROD if sprog == 'da' else ROD / sprog
    p = '' if sprog == 'da' else '../'
    navn, side = f['navn'][sprog], f['fil']
    s = (mappe / 'privatliv.html').read_text()
    titel = html.escape(navn, quote=False)
    beskr = html.escape(f['lede'][sprog])
    s = en(s, r'<title>.*?</title>', f'<title>{titel} · Askø & Lilleø</title>')
    s = en(s, r'(<meta property="og:title" content=")[^"]*', rf'\g<1>{titel} · Askø & Lilleø')
    s = en(s, r'(<meta (?:name|property)="(?:og:)?description" content=")[^"]*', rf'\g<1>{beskr}')
    s = en(s, r'images/del/[a-z-]+\.jpg', 'images/del/oebo.jpg')
    s = s.replace('privatliv.html', f'{side}.html')
    s = en(s, r'<a class="foot-privat" href="[^"]*"', '<a class="foot-privat" href="privatliv.html"')
    s = en(s, r'<li><a href="oebo\.html">', '<li><a class="aktiv" href="oebo.html">', count=1)
    oebo = re.search(r'<a class="aktiv" href="oebo\.html">(.*?)</a>', s)[1]

    fakta = ''
    for x in f['fakta'][sprog]:
        v = f'<a class="fakta-link" href="{x[2]}">{x[1]}</a>' if len(x) > 2 else x[1]
        fakta += f'<div><small>{x[0]}</small>{v}</div>'
    fakta = f'\n    <div class="h-sub-fakta">{fakta}</div>' if fakta else ''
    knap = f'\n      <div class="hero-actions"><a class="btn btn-ghost" href="{f["knap"]["href"]}">{f["knap"][sprog]} {PIL}</a></div>' if f.get('knap') else ''

    afsnit = ''
    for a in f['afsnit']:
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
        afsnit += f'''      <div class="privat-afsnit reveal" id="{a['id']}">
        <h2>{a['h'][sprog]}</h2>
        <div>{krop}</div>
      </div>
'''
    andre = ''.join(f'<li><a href="{g["fil"]}.html">{g["navn"][sprog]}</a></li>' for g in FORENINGER if g is not f)
    main = f'''<main>
<header class="h-mag h-sub h-privat h-fo">
  <div class="wrap">
    <div class="h-sub-tekst">
      <p class="brod"><a href="index.html">{t['forside']}</a> / <a href="oebo.html">{oebo}</a> / <a href="oebo.html#foreninger">{t['foreninger']}</a></p>
      <p class="sek-label">{f['label'][sprog]}</p>
      <h1>{titel}</h1>
      <p class="hero-lede">{f['lede'][sprog]}</p>{knap}
    </div>{fakta}
  </div>
</header>

<section class="privat fo">
  <div class="wrap">
    <div class="privat-tekst">
{afsnit}    </div>
  </div>
</section>

<section class="fo-andre">
  <div class="wrap">
    <h2>{t['andre']}</h2>
    <ul class="fo-andre-liste">{andre}</ul>
    <p class="fo-tilbage"><a href="oebo.html#foreninger"><span aria-hidden="true">←</span> {t['tilbage'].format(oebo)}</a></p>
  </div>
</section>
</main>'''
    a, z = s.index('<main>'), s.index('</main>') + 7
    (mappe / f'{side}.html').write_text(s[:a] + main + s[z:])


for sprog in T:
    for f in FORENINGER:
        byg(sprog, f)
print(f'Byggede {len(T) * len(FORENINGER)} sider')
