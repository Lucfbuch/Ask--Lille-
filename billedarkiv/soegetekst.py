"""Teksten, som søgningen i Museumsarkivet leder i. Køres af arkiv.py byg, så kald den ikke selv.

billedarkiv/tekst/NAVN.txt     teksten fra dokumenter/museum/NAVN.pdf, én side ad gangen (delt med sideskift, \\f).
                               De scannede bøger er læst maskinelt, så der kan være fejl i enkelte ord.
billedarkiv/tekst/aviser.md    artiklerne om øerne fra de gamle avissider, skrevet af.
billedarkiv/tekst/kun-ord.json ord fra det, vi ikke må vise teksten fra (nyere aviser, andres bøger og fortællinger).
                               Kun ordene i alfabetisk rækkefølge, aldrig sætninger. Nøglen er den danske titel.
museum-*.html                  museets egne sider, delt ved overskrifterne.

Et nyt dokument kommer med i søgningen, når dets tekst lægges i tekst/ med samme navn som pdf'en:
    pdftotext dokumenter/museum/NAVN.pdf billedarkiv/tekst/NAVN.txt
"""
import hashlib, html, json, re
from pathlib import Path

ROD = Path(__file__).resolve().parent.parent
TEKST = ROD / 'billedarkiv' / 'tekst'
UD = ('arkiv-tekst', 'arkiv-boeger')
# De to tykke bøger om hele egnen hentes til sidst, og deres sider om Askø og Lilleø vejer mest
TYKKE = ('1859-De-danske-oeers', '1942-Maribo-og-Fejoe')


def pakket(t):
    t = t.replace('\u00ad\n', '').replace('\u00ad', '')
    t = re.sub(r'(?<=[a-zæøåé])[-¬] *\n+ *(?=[a-zæøåé])', '', t)  # ord delt over to linjer
    return re.sub(r'\s+', ' ', t).strip()


def aviser():
    dele = re.split(r'^## (.+)$', (TEKST / 'aviser.md').read_text(), flags=re.M)[1:]
    return {n.strip(): pakket(t) for n, t in zip(dele[::2], dele[1::2])}


def side(fil):
    """Et afsnit pr. overskrift på en af museets sider."""
    s = (ROD / fil).read_text()
    s = s[s.index('<div class="mu-tekst">'):s.index('<p class="mu-kredit">')]
    s = re.sub(r'<ul class="mu-dok">.*?</ul>', '', s, flags=re.S)
    ren = lambda h: pakket(html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'</(?:p|li|h\d|td|b|a|div|tr)>|<br ?/?>', ' ', h))))
    dele = re.split(r'<h2 id="([^"]+)">(.*?)</h2>', s, flags=re.S)
    ud = [['', '', ren(dele[0])]] + [[ren(n), i, ren(n) + '. ' + ren(t)] for i, n, t in zip(dele[1::3], dele[2::3], dele[3::3])]
    return [d for d in ud if d[2]]


def byg(ting):
    """ting er listen fra ting.json. Returnerer adresserne på filerne med deres version."""
    avis, kun = aviser(), json.loads((TEKST / 'kun-ord.json').read_text())
    ud = {k: {} for k in UD}
    uden = []
    for n, b in enumerate(ting):
        link, titel, i = b.get('link') or '', b['titel']['da'], f't{n}'
        navn = Path(link).name
        if link.startswith('museum-'):
            ud['arkiv-tekst'][i] = {'dele': side(link)}
        elif navn in avis:
            ud['arkiv-tekst'][i] = {'dele': [['', '', avis[navn]]]}
        elif (f := TEKST / f'{Path(navn).stem}.txt').exists() and link.startswith('dokumenter/'):
            sider = [pakket(s) for s in f.read_text().split('\f')]
            tyk = navn.startswith(TYKKE)
            d = {'dele': [[str(s), f'page={s}', t] for s, t in enumerate(sider, 1) if t]}
            if len(sider) < 2: d['dele'][0][:2] = ['', '']
            if tyk: d['stor'] = 1
            ud['arkiv-boeger' if tyk else 'arkiv-tekst'][i] = d
        elif titel in kun:
            ud['arkiv-tekst'][i] = {'ord': kun[titel]}
        else:
            uden.append(titel)
    if uden: print('Kun titel og beskrivelse kan søges på: ' + ', '.join(uden))
    stier = []
    for k, d in ud.items():
        t = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
        (ROD / 'data' / f'{k}.json').write_text(t)
        stier.append(f'data/{k}.json?v={hashlib.md5(t.encode()).hexdigest()[:8]}')
    return ' '.join(stier)
