#!/usr/bin/env python3
"""Bygger siderne med Askø Museums tekster (museum-*.html, kun på dansk).

Teksterne ligger i billedarkiv/museum/. De er museets egne og overtaget med museets ja (december 2026).
Dokumenterne ligger i dokumenter/museum/, kortene i images/museum/.
Menu, footer og versionsnumre tages fra billedarkiv.html, så byg igen, hvis de ændres:
    python3 billedarkiv/museum.py
"""
import html, json, re
from pathlib import Path

ROD = Path(__file__).resolve().parent.parent
BILLEDER = {b['n']: b for b in json.loads((ROD / 'billedarkiv/billeder.json').read_text())}
# fil: (titel, ledetekst, nummer på billedet i arkivet, tekstens forfatter)
SIDER = {
    'oernes-historie': ('Øernes historie', 'Fra stenalderens jægere til sommerhusene i Askø Strandvig, kort fortalt.', 65),
    'stormfloder': ('Stormfloderne', 'Vandet er gået ind over øerne i 1625, 1677 og 1872, og i 2006 var det tæt på igen.', 117),
    'kirkevig': ('Kirkevigen', 'Vigen ved kirken blev til marker og siden til sommerhusgrunde. Det kostede manden bag alt, hvad han ejede.', 69),
    'faergen': ('Færgen og havnen', 'Dampskibene, de tre Femøsund og de to færger, der har heddet Askø.', 114),
    'kirken': ('Askø Kirke', 'Altertavlen fra Lübeck, bibelen fra 1550 og kirkeskibet, som en skipper fra Askø byggede.', 14),
    'skolen': ('Skolen', 'Fra den første degn i 1573, til skolen lukkede i 1988.', 35),
    'koebmanden': ('Købmanden', 'Købmænd, uddelere og frivillige bag disken fra 1880 til i dag.', 110),
    'brande': ('Brandene', 'De brande på Askø og Lilleø, der er skrevet om siden 1676.', 54),
    'fra-avisen': ('Fra avisen', 'Stort og småt om øerne fra gamle aviser.', None),
    'kort': ('Gamle kort', 'Øerne tegnet gennem 300 år. Tryk på et kort for at se det stort.', None),
    'kilder': ('Kilder', 'Bøger, årbøger og arkiver til dig, der vil grave videre.', None),
    'bogen': ('Bogen om øernes historie', 'Bent Hansen fortæller, hvordan bogen og museets digitale arkiv blev til.', None),
}
KORT = [
    ('1670-johannes-mejer', '1670', 'Johannes Mejers kort over øerne'), ('soekort-1750', '1750', 'Søkort'),
    ('1776-kobberstik-k', '1776', 'Kobberstik'), ('soekort-1787', '1787', 'Søkort'),
    ('soekort-jens-fisker', 'Uden årstal', 'Søkort af Jens Fisker'), ('soekort-1791', '1791', 'Søkort'),
    ('1808-matrikelkort', '1808', 'Matrikelkort over Askø By'), ('1808-marknavne', '1808', 'Marknavnene'),
    ('1809-1862-askoe', '1809-1862', 'Askø'), ('1809-1862-lilleoe', '1809-1862', 'Lilleø'),
    ('1819-askoe-sognekort', '1819', 'Askø Sogn'), ('1819-sognekort-2', '1819', 'Askø Sogn, formindsket kort'),
    ('1862-1883-askoe', '1862-1883', 'Askø'), ('1862-1883-lilleoe', '1862-1883', 'Lilleø'),
    ('1883-1932-askoe', '1883-1932', 'Askø og Lilleø'), ('1883-1932-lilleoe', '1883-1932', 'Lilleø'),
    ('1932-1964', '1932-1964', 'Askø og Lilleø'),
]


# Korte noter fra redaktionen øverst på en side, når museets tekst slutter før noget vigtigt. Museets egen tekst røres ikke.
NOTER = {
    'faergen': 'Museets tekst slutter før 2025. Det år blev færgen flyttet, så den i dag sejler mellem Askø og Kragenæs og ikke længere til Bandholm. <a href="faergen.html">Sådan kommer du til øerne i dag</a>',
}


def en(s, *a, **k):
    ny, n = re.subn(*a, s, **k)
    assert n, f'Fandt ikke: {a[0]}'
    return ny


def maal(sti):
    """Bredde og højde på en webp-fil uden gennemsigtighed."""
    d = sti.read_bytes()
    assert d[12:16] == b'VP8 ', sti
    return int.from_bytes(d[26:28], 'little') & 0x3FFF, int.from_bytes(d[28:30], 'little') & 0x3FFF


def kort():
    ud = []
    for fil, aar, navn in KORT:
        b, h = maal(ROD / f'images/museum/kort-{fil}-s.webp')
        ud.append(f'<a href="images/museum/kort-{fil}.webp"><img src="images/museum/kort-{fil}-s.webp" alt="{navn}, {aar}" width="{b}" height="{h}" loading="lazy" decoding="async">'
                  f'<b>{aar}</b><span>{navn}</span></a>')
    return f'<div class="mu-kort">{"".join(ud)}</div>'


def byg(fil, titel, lede, nr):
    s = (ROD / 'billedarkiv.html').read_text()
    krop = (ROD / f'billedarkiv/museum/{fil}.html').read_text().replace('{KORT}', kort())
    navne = []

    def id_(m):
        ren = html.unescape(re.sub('<[^>]+>', '', m[1]))
        i = re.sub('[^a-z0-9]+', '-', ren.lower().translate(str.maketrans({'æ': 'ae', 'ø': 'oe', 'å': 'aa'}))).strip('-')
        i = f'aar-{i}' if i[0].isdigit() else i
        navne.append((i, ren))
        return f'<h2 id="{i}">{m[1]}</h2>'
    krop = re.sub(r'<h2>(.*?)</h2>', id_, krop)
    # Kilderne er ikke noget, man springer til
    hop = [(i, n) for i, n in navne if n != 'Kilder']
    side = ''
    if nr:
        b = BILLEDER[nr]
        aar = f', {b["aar"]}' if b.get('aar') else ''
        foto = b.get('foto') or 'Fotograf ukendt'
        w, h = b['w'], b['h']
        side += (f'<figure><img src="images/arkiv/{nr:03}.webp" alt="{html.escape(b["titel"]["da"])}" width="{w}" height="{h}">'
                 f'<figcaption>{html.escape(b["titel"]["da"])}{aar}. <span>{html.escape(foto)}. {html.escape(b["kilde"])}</span></figcaption></figure>')
    if len(hop) > 2:
        side += '<nav class="mu-hop" aria-label="På denne side"><p>På denne side</p>' + ''.join(f'<a href="#{i}">{n}</a>' for i, n in hop) + '</nav>'
    andre = ''.join(f'<li><a href="museum-{f}.html">{v[0]}</a></li>' for f, v in SIDER.items() if f != fil)
    kredit = 'Teksten er skrevet af Askø Museum.' if fil != 'kort' else 'Kortene er samlet af Askø Museum.'
    if fil == 'kilder': kredit = 'Listen er samlet af Askø Museum.'
    if fil == 'bogen': kredit = 'Teksten er Bent Hansens og kommer fra Askø Museum.'
    note = f'      <p class="mu-note">{NOTER[fil]}</p>\n' if fil in NOTER else ''
    klasse = ' mu--bred' if fil == 'kort' else ' mu--en mu--kilder' if fil == 'kilder' else '' if side else ' mu--en'
    main = f'''<main>
<header class="h-mag h-sub h-arkiv">
  <div class="wrap">
    <div class="h-sub-tekst">
      <p class="brod"><a href="index.html">Forside</a> / <a href="historie.html">Historie</a> / <a href="billedarkiv.html">Museumsarkivet</a></p>
      <p class="sek-label">Fra Askø Museum</p>
      <h1>{titel}</h1>
      <p class="hero-lede">{lede}</p>
    </div>
  </div>
</header>

<section class="mu-sek">
  <div class="wrap mu{klasse}">
    {f'<aside class="mu-side">{side}</aside>' if side else ''}
    <div class="mu-tekst">
{note}{krop.strip()}
      <p class="mu-kredit">{kredit} <a href="billedarkiv.html#tak">Læs om museet og Bent Hansen</a></p>
    </div>
  </div>
</section>

<section class="fo-andre">
  <div class="wrap">
    <h2>Mere fra Askø Museum</h2>
    <ul class="fo-andre-liste">{andre}</ul>
    <p class="fo-tilbage"><a href="billedarkiv.html"><span aria-hidden="true">←</span> Tilbage til Museumsarkivet</a></p>
  </div>
</section>
</main>'''
    s = s[:s.index('<main>')] + main + s[s.index('</main>') + 7:]
    beskr = html.escape(lede)
    s = en(s, r'<title>.*?</title>', f'<title>{titel}, Museumsarkivet for Askø og Lilleø</title>')
    s = en(s, r'(<meta property="og:title" content=")[^"]*', rf'\g<1>{titel}, Askø og Lilleø')
    s = en(s, r'(<meta (?:name|property)="(?:og:)?description" content=")[^"]*', rf'\g<1>{beskr}')
    s = en(s, r'<link rel="alternate" hreflang="[^"]*"[^>]*>\n', '')  # siden findes kun på dansk
    s = en(s, r'(<link rel="canonical" href="https://askoe-lilleoe\.dk/)billedarkiv\.html', rf'\g<1>museum-{fil}.html')
    s = en(s, r'(<meta property="og:url" content="https://askoe-lilleoe\.dk/)billedarkiv\.html', rf'\g<1>museum-{fil}.html')
    s = en(s, r'<script src="(?:billedarkiv|arkivsoeg)\.js[^>]*></script>\n?', '')
    (ROD / f'museum-{fil}.html').write_text(s)


for fil, (titel, lede, nr) in SIDER.items():
    byg(fil, titel, lede, nr)
kortfil = ROD / 'sitemap.xml'
x = kortfil.read_text()
for fil in SIDER:
    linje = f'  <url><loc>https://askoe-lilleoe.dk/museum-{fil}.html</loc></url>\n'
    if linje not in x:
        foer = '  <url><loc>https://askoe-lilleoe.dk/billedarkiv.html</loc></url>\n'
        assert foer in x
        x = x.replace(foer, foer + linje)
kortfil.write_text(x)
print(f'Byggede {len(SIDER)} sider')
