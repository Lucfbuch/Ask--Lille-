#!/usr/bin/env python3
"""Billedarkivet (billedarkiv.html + en/ + de/).

billeder.json er listen over de billeder, der VISES. Kun billeder, vi må vise, må stå i den.
Siderne bygges ud fra listen, så ret aldrig direkte mellem ARKIV-mærkerne i html-filerne.

  python3 billedarkiv/arkiv.py byg
      Bygger de tre sider igen ud fra billeder.json.

  python3 billedarkiv/arkiv.py tilfoej --data MAPPE --kilde "Maribo" --tilladelse "Ja fra arkivet, mail 5/1-2027"
  python3 billedarkiv/arkiv.py tilfoej --data MAPPE --numre 10,29,46-48 --tilladelse "..."
      Henter billeder fra den samlede oversigt (mappen med data.json og gamle-billeder-525.zip),
      lægger dem i images/arkiv/ og bygger siderne. --kilde og --numre kan bruges sammen, så skal
      begge passe. --uden 11,12 springer numre over. --proev viser kun, hvad der ville ske.

  python3 billedarkiv/arkiv.py fjern --numre 10,29
      Tager billeder af siden igen og sletter filerne.

Billeder beskæres aldrig: arkivernes vandmærke skal kunne ses, og KB's billeder skal vises hele.
"""
import argparse, html, io, json, re, sys, zipfile
from pathlib import Path

ROD = Path(__file__).resolve().parent.parent
LISTE = ROD / 'billedarkiv' / 'billeder.json'
MAPPE = ROD / 'images' / 'arkiv'
SPROG = {'da': '', 'en': '../', 'de': '../'}

TEMAER = {
    'faerge':  ('Havn og færge', 'Harbour and ferry', 'Hafen und Fähre'),
    'vinter':  ('Is og vinter', 'Ice and winter', 'Eis und Winter'),
    'kirke':   ('Kirken', 'The church', 'Die Kirche'),
    'skole':   ('Skolen', 'The school', 'Die Schule'),
    'butik':   ('Købmand og mejeri', 'Shop and dairy', 'Kaufmann und Molkerei'),
    'land':    ('Gårde og landskab', 'Farms and landscape', 'Höfe und Landschaft'),
    'brand':   ('Brand og redning', 'Fire and rescue', 'Feuerwehr und Rettung'),
    'folk':    ('Mennesker', 'People', 'Menschen'),
    'luft':    ('Luftfotos', 'Aerial photos', 'Luftbilder'),
}
# Ord i titel og beskrivelse, der giver et emne, når et billede tilføjes. Kan rettes i billeder.json.
REGLER = {
    'faerge': r'færge|havn\b|havnen|dampskib|dampbåd|femøsund|frigga|kvick|skibsfører|kaptajn',
    'vinter': r'\bis\b|isen\b|isvinter|vinter|isbryder|isdannelse|isfyldt',
    'kirke':  r'kirke|præst|konfirm',
    'skole':  r'skole(?!vej)',
    'butik':  r'købmand|brugsforening|mejeri|qvade',
    'land':   r'bondegård|plantage|dæmning|gadekær|langdysse|oversvømm',
    'brand':  r'brand|falck|sprøjte|redning',
    'folk':   r'gårdejer|sognefoged|sognepræst|postbud|missionær|centralbestyrer|elever|konfirmand|bestyrer'
              r'|kaptajn|skibsfører|karbo|jørgensen|frederiksen|rasmussen|mænd|folketingsmedlem',
}
UI = {
    'alle': ('Alle', 'All', 'Alle'),
    'emner': ('Vælg emne', 'Choose a topic', 'Thema wählen'),
    'udenaar': ('Uden årstal', 'Undated', 'Ohne Jahr'),
    'billede': ('billede', 'picture', 'Bild'),
    'billeder': ('billeder', 'pictures', 'Bilder'),
    'visalle': ('Vis alle {n} billeder', 'Show all {n} pictures', 'Alle {n} Bilder zeigen'),
    'ca': ('ca. ', 'c. ', 'ca. '),
    'foto': ('Foto', 'Photo', 'Foto'),
    'tegning': ('Tegning', 'Drawing', 'Zeichnung'),
    'postkort': ('Postkort', 'Postcard', 'Postkarte'),
    'ukendt': ('fotograf ukendt', 'photographer unknown', 'Fotograf unbekannt'),
    'spring': ('Gå til', 'Go to', 'Gehe zu'),
}
LANG = list(SPROG)
FOERST = 24   # så mange billeder vises pr. periode, før man trykker "Vis alle"


def ui(n, s): return UI[n][LANG.index(s)]
def esc(t): return html.escape(str(t), quote=True)


# ---------- tilføj / fjern ----------
def numre(tekst):
    ud = set()
    for del_ in filter(None, (tekst or '').replace(' ', '').split(',')):
        a, _, b = del_.partition('-')
        ud |= set(range(int(a), int(b or a) + 1))
    return ud


def luft_titel(x):
    """'Luftfoto: Askø, Askø' og 'Lodfoto: (1993)' bliver til en rigtig titel på tre sprog."""
    steder = [s.strip() for s in re.sub(r'^(Luftfoto|Lodfoto):', '', x['t']).split(',')]
    steder += [s.strip() for s in x['d'].split(',')]
    oer = [o for o in ('Lilleø', 'Lindholm', 'Askø') if o in steder] or ['Askø']
    if set(oer) >= {'Lilleø', 'Askø'}:
        return {'da': 'Luftfoto af Askø og Lilleø', 'en': 'Aerial photo of Askø and Lilleø', 'de': 'Luftbild von Askø und Lilleø'}
    o = oer[0]
    return {'da': f'Luftfoto af {o}', 'en': f'Aerial photo of {o}', 'de': f'Luftbild von {o}'}


def ny_post(x, tilladelse):
    luft = x['g'] in ('skraa', 'lod')
    alt = (x['t'] + ' ' + x['d']).lower()
    tema = ['luft'] if luft else [k for k, r in REGLER.items() if re.search(r, alt)]
    if 'luftfoto' in alt and 'luft' not in tema:
        tema.append('luft')
    titel = luft_titel(x) if luft else {'da': re.sub(r'\.?\s*Billedserie$', '', x['t']).strip(' .,')}
    f = x['f'].lower()
    foto = 'ukendt' if f in ('ukendt', 'ubekendt') else '' if f == 'postkort' else x['f']
    art = 'postkort' if 'postkort' in (x['f'] + x['t']).lower() else 'tegning' if 'tegning' in x['t'].lower() else 'foto'
    m = re.match(r'(.+?) \(arkiv\.dk\), (\S+)', x['k'])
    post = {'n': x['n'], 'aar': x['a'], 'fra': x['y'], 'tema': tema, 'titel': titel, 'art': art, 'foto': foto,
            'kilde': f'{m[1]}, arkiv.dk ({m[2]})' if m else x['k'], 'link': x['u'], 'tilladelse': tilladelse}
    if x['d'] and not luft and x['d'].strip().lower() != titel['da'].lower():
        post['tekst'] = {'da': x['d'].strip()}
    return post


def tilfoej(a):
    from PIL import Image, ImageOps
    if not (a.kilde or a.numre):
        sys.exit('Skriv --kilde eller --numre.')
    data = json.loads((Path(a.data) / 'data.json').read_text())
    liste = json.loads(LISTE.read_text())
    har, vil, uden = {b['n'] for b in liste}, numre(a.numre), numre(a.uden)
    valgt = [x for x in data if x['n'] not in har and x['n'] not in uden
             and (not vil or x['n'] in vil) and (not a.kilde or a.kilde.lower() in x['k'].lower())]
    print(f'{len(valgt)} nye billeder')
    if a.proev:
        for x in valgt:
            print(f"  {x['n']:>3}  {x['a'] or '?':<10} {x['t']}  [{', '.join(ny_post(x, '')['tema'])}]")
        return
    MAPPE.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(next(Path(a.data).glob('gamle-billeder*.zip'))) as z:
        for x in valgt:
            post = ny_post(x, a.tilladelse)
            im = ImageOps.exif_transpose(Image.open(io.BytesIO(z.read(f"i/{x['n']:03}.jpg")))).convert('RGB')
            gem(im, post)
            liste.append(post)
    skriv(liste)
    byg()


def gem(im, post):
    """Stor udgave og en lille til oversigten. Aldrig beskåret."""
    post['w'], post['h'] = im.size
    im.save(MAPPE / f"{post['n']:03}.webp", quality=82)
    lille = im.copy(); lille.thumbnail((640, 560))
    lille.save(MAPPE / f"{post['n']:03}-s.webp", quality=76)


def fjern(a):
    vaek = numre(a.numre)
    for n in vaek:
        for f in (f'{n:03}.webp', f'{n:03}-s.webp'):
            (MAPPE / f).unlink(missing_ok=True)
    skriv([b for b in json.loads(LISTE.read_text()) if b['n'] not in vaek])
    byg()


def skriv(liste):
    liste.sort(key=lambda b: (b['fra'] or 9999, b['n']))
    LISTE.write_text(json.dumps(liste, ensure_ascii=False, indent=1) + '\n')


# ---------- byg ----------
def periode(b, s):
    y = b['fra']
    if not y: return 'uden', ui('udenaar', s)
    if y < 1900:
        c = y // 100
        return f'{c}00', {'da': f'{c}00-tallet', 'en': f'{c + 1}th century', 'de': f'{c + 1}. Jahrhundert'}[s]
    d = y // 10 * 10
    return str(d), {'da': f"{d}'erne", 'en': f'{d}s', 'de': f'{d}er'}[s]


def aar(b, s):
    a = b['aar']
    return ui('ca', s) + a.replace('-', '–') if '-' in a else a


def kredit(b, s):
    art = ui(b['art'], s)
    navn = art if not b['foto'] or (b['foto'] == 'ukendt' and b['art'] == 'postkort') \
        else f"{art}: {ui('ukendt', s) if b['foto'] == 'ukendt' else b['foto']}"
    return f"{navn}. {b['kilde']}"


def paa(felt, s):
    """Teksten på sproget, ellers den danske med lang="da", så skærmlæsere læser den rigtigt."""
    if s in felt: return felt[s], ''
    return felt['da'], ' lang="da"'


def figur(b, s, skjult):
    p, n = SPROG[s], f"{b['n']:03}"
    titel, lg = paa(b['titel'], s)
    tekst, tlg = paa(b['tekst'], s) if b.get('tekst') else ('', '')
    r = b['w'] / b['h']
    kl = 'ark-fig' + (' staaende' if r < 1 else '') + (' ekstra' if skjult else '')
    data = f' data-tekst="{esc(tekst)}"' if tekst else ''
    data += f' data-link="{esc(b["link"])}"' if b.get('link') else ''
    return (f'<figure class="{kl}" style="--r:{r:.3f}" data-tema="{" ".join(b["tema"])}">'
            f'<a href="{p}images/arkiv/{n}.webp"{data}>'
            f'<img src="{p}images/arkiv/{n}-s.webp" width="{b["w"]}" height="{b["h"]}" alt="{esc(titel)}"{lg} loading="lazy" decoding="async"></a>'
            f'<figcaption><b{lg}>{esc(titel)}</b><span>{esc(aar(b, s))}</span><small>{esc(kredit(b, s))}</small></figcaption></figure>')


def indhold(liste, s):
    perioder = {}
    for b in liste:
        perioder.setdefault(periode(b, s), []).append(b)
    brugt = [t for t in TEMAER if any(t in b['tema'] for b in liste)]
    ud = [f'<div class="ark-valg" role="group" aria-label="{ui("emner", s)}">',
          f'<button type="button" data-tema="" aria-pressed="true">{ui("alle", s)} <i>{len(liste)}</i></button>']
    ud += [f'<button type="button" data-tema="{t}" aria-pressed="false">{TEMAER[t][LANG.index(s)]} '
           f'<i>{sum(t in b["tema"] for b in liste)}</i></button>' for t in brugt]
    ud.append('</div>')
    if len(perioder) > 4:
        ud.append(f'<nav class="ark-spring" aria-label="{ui("spring", s)}">' +
                  ''.join(f'<a href="#aar-{k}">{esc(v)}</a>' for k, v in perioder) + '</nav>')
    for (k, navn), bs in perioder.items():
        bs.sort(key=lambda b: 'luft' in b['tema'])  # luftfotos til sidst, ellers drukner de andre billeder i dem
        antal = f'{len(bs)} {ui("billede" if len(bs) == 1 else "billeder", s)}'
        ud.append(f'<div class="ark-periode" id="aar-{k}"><div class="ark-hoved"><h2>{esc(navn)}</h2><p>{antal}</p></div><div class="ark-hoejre"><div class="ark-net">')
        # Står der kun et par billeder gemt til sidst, er knappen mere i vejen end til gavn
        graense = FOERST if len(bs) > FOERST + 6 else len(bs)
        ud += [figur(b, s, i >= graense) for i, b in enumerate(bs)]
        ud.append('</div>')
        if len(bs) > graense:
            ud.append(f'<button type="button" class="ark-mere">{ui("visalle", s).format(n=len(bs))}</button>')
        ud.append('</div></div>')
    return '\n'.join(ud)


def byg():
    liste = json.loads(LISTE.read_text())
    for s in SPROG:
        fil = ROD / ('' if s == 'da' else s) / 'billedarkiv.html'
        gl = fil.read_text()
        ny, antal = re.subn(r'(<!-- ARKIV:START[^>]*-->).*?(<!-- ARKIV:SLUT -->)',
                            lambda m: m[1] + '\n' + indhold(liste, s) + '\n' + m[2], gl, flags=re.S)
        if antal != 1: sys.exit(f'Fandt ikke ARKIV-mærkerne i {fil}')
        fil.write_text(ny)
    print(f'{len(liste)} billeder på siderne')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    u = p.add_subparsers(dest='hvad', required=True)
    u.add_parser('byg')
    t = u.add_parser('tilfoej')
    t.add_argument('--data', required=True); t.add_argument('--kilde'); t.add_argument('--numre')
    t.add_argument('--uden'); t.add_argument('--tilladelse', required=True); t.add_argument('--proev', action='store_true')
    f = u.add_parser('fjern'); f.add_argument('--numre', required=True)
    a = p.parse_args()
    {'byg': lambda a: byg(), 'tilfoej': tilfoej, 'fjern': fjern}[a.hvad](a)
