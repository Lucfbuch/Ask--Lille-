#!/usr/bin/env python3
"""Museumsarkivet (billedarkiv.html + en/ + de/) og de ti emner øverst på Historie.

billeder.json er listen over de billeder, der VISES. Kun billeder, vi må vise, må stå i den.
ting.json er alt det andet: avisudklip, bøger, fortællinger, film, rapporter og museets sider. De ligger hos
dem, der ejer dem; vi skriver kun en titel og en linje med egne ord og linker.
Siderne bygges ud fra de to lister, så ret aldrig direkte mellem ARKIV- og EMNER-mærkerne i html-filerne.

  python3 billedarkiv/arkiv.py byg
      Bygger siderne igen ud fra de to lister. Kør den også, hvis oversaet.py har været kørt.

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

import soegetekst

ROD = Path(__file__).resolve().parent.parent
LISTE = ROD / 'billedarkiv' / 'billeder.json'
TING = ROD / 'billedarkiv' / 'ting.json'
MAPPE = ROD / 'images' / 'arkiv'
SPROG = {'da': '', 'en': '../', 'de': '../'}

# De ti emner: navn på tre sprog og nummeret på det billede, der står på emnets kort.
TEMAER = {
    'storm':   ('Stormflod og diger', 'Floods and dykes', 'Sturmflut und Deiche', 117),
    'faerge':  ('Færgen og havnen', 'Ferry and harbour', 'Fähre und Hafen', 114),
    'kirke':   ('Kirken', 'The church', 'Die Kirche', 14),
    'skole':   ('Skolen', 'The school', 'Die Schule', 35),
    'butik':   ('Købmand og mejeri', 'Shop and dairy', 'Laden und Molkerei', 110),
    'gaard':   ('Gårde og slægter', 'Farms and families', 'Höfe und Familien', 2),
    'brand':   ('Brande og ulykker', 'Fires and accidents', 'Brände und Unfälle', 54),
    'hverdag': ('Hverdag på øen', 'Everyday island life', 'Alltag auf der Insel', 65),
    'vinter':  ('Is og vinter', 'Ice and winter', 'Eis und Winter', 105),
    'plan':    ('Kort og planer', 'Maps and plans', 'Karten und Pläne', 69),
}
# Slags: ental (på kortet) og flertal (på knapperne). Rækkefølgen er knappernes.
ARTER = {
    'billede':     (('Billede', 'Picture', 'Bild'), ('Billeder', 'Pictures', 'Bilder')),
    'avis':        (('Avis', 'Newspaper', 'Zeitung'), ('Avisudklip', 'Newspapers', 'Zeitungen')),
    'fortaelling': (('Fortælling', 'Story', 'Erzählung'), ('Fortællinger', 'Stories', 'Erzählungen')),
    'bog':         (('Bog', 'Book', 'Buch'), ('Bøger', 'Books', 'Bücher')),
    'film':        (('Film', 'Film', 'Film'), ('Film', 'Films', 'Filme')),
    'rapport':     (('Rapport', 'Report', 'Bericht'), ('Rapporter', 'Reports', 'Berichte')),
    'museum':      (('Askø Museum', 'Askø Museum', 'Askø Museum'), ('Askø Museum', 'Askø Museum', 'Askø Museum')),
}
# Ord i titel og beskrivelse, der giver et emne, når et billede tilføjes. Kan rettes i billeder.json.
REGLER = {
    'storm':   r'dæmning|\bdige|pumpehus|oversvømm|stormflod',
    'faerge':  r'færge|havn\b|havnen|dampskib|dampbåd|femøsund|frigga|kvick|skibsfører|kaptajn',
    'vinter':  r'\bis\b|isen\b|isvinter|vinter|isbryder|isdannelse|isfyldt',
    'kirke':   r'kirke|præst|konfirm',
    'skole':   r'skole(?!vej)',
    'butik':   r'købmand|brugsforening|mejeri|qvade',
    'gaard':   r'bondegård|gårdejer|plantage|langdysse',
    'brand':   r'brand|falck|sprøjte|redning',
    'hverdag': r'gadekær|sognefoged|sognepræst|postbud|missionær|centralbestyrer|elever|konfirmand|bestyrer'
               r'|kaptajn|skibsfører|karbo|jørgensen|frederiksen|rasmussen|mænd|folketingsmedlem',
}
UI = {
    'overskrift': ('Museumsarkivet', 'The museum archive', 'Das Museumsarchiv'),
    'spm': ('Hvad vil du vide mere om?', 'What would you like to know more about?', 'Worüber möchtest du mehr wissen?'),
    'soeg': ('Søg i arkivet', 'Search the archive', 'Im Archiv suchen'),
    'felt': ('Et ord, et navn eller et årstal', 'A word, a name or a year', 'Ein Wort, ein Name oder ein Jahr'),
    'knap': ('Søg', 'Search', 'Suchen'),
    'hele': ('Se hele arkivet', 'See the whole archive', 'Das ganze Archiv ansehen'),
    'alt': ('Alt', 'All', 'Alles'),
    'emner': ('Vælg emne', 'Choose a topic', 'Thema wählen'),
    'slags': ('Vælg slags', 'Choose a type', 'Art wählen'),
    'udenaar': ('Uden årstal', 'Undated', 'Ohne Jahr'),
    'museet': ('Læs videre hos Askø Museum', 'Read on at Askø Museum', 'Weiterlesen beim Askø Museum'),
    'ca': ('ca. ', 'c. ', 'ca. '),
    'foto': ('Foto', 'Photo', 'Foto'),
    'tegning': ('Tegning', 'Drawing', 'Zeichnung'),
    'postkort': ('Postkort', 'Postcard', 'Postkarte'),
    'ukendt': ('fotograf ukendt', 'photographer unknown', 'Fotograf unbekannt'),
    'fra': ('Fra', 'From', 'Vom'),
    'findes': ('Findes hos', 'Kept at', 'Liegt im'),
    'laes': ('Læs hos', 'Read at', 'Lesen bei'),
    'se': ('Se hos', 'Watch at', 'Ansehen bei'),
    'dansk': ('', ' (in Danish)', ' (auf Dänisch)'),
    'nul': ('Det har vi ikke noget om endnu. Prøv et andet ord, eller', 'We have nothing on that yet. Try another word, or',
            'Dazu haben wir noch nichts. Versuche ein anderes Wort, oder'),
    'nulstil': ('vis hele arkivet', 'show the whole archive', 'zeige das ganze Archiv'),
}
LANG = list(SPROG)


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
    tema = ['plan'] if luft else [k for k, r in REGLER.items() if re.search(r, alt)]
    if 'luftfoto' in alt and 'plan' not in tema:
        tema.append('plan')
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
def periode(y, s):
    if y < 1900:
        c = int(y // 100)
        return f'{c}00', {'da': f'{c}00-tallet', 'en': f'{c + 1}th century', 'de': f'{c + 1}. Jahrhundert'}[s]
    d = int(y // 10 * 10)
    return str(d), {'da': f"{d}'erne", 'en': f'{d}s', 'de': f'{d}er'}[s]


def aar(b, s):
    a = b['aar'].replace('-', '–')
    a = a if s == 'da' else a.replace("'erne", 's' if s == 'en' else 'er')
    return ui('ca', s) + a if '-' in b['aar'] and b.get('art') not in ARTER else a


def kredit(b, s):
    art = ui(b['art'], s)
    navn = art if not b['foto'] or (b['foto'] == 'ukendt' and b['art'] == 'postkort') \
        else f"{art}: {ui('ukendt', s) if b['foto'] == 'ukendt' else b['foto']}"
    return f"{navn}. {b['kilde']}"


def paa(felt, s):
    """Teksten på sproget, ellers den danske med lang="da", så skærmlæsere læser den rigtigt."""
    if s in felt: return felt[s], ''
    return felt['da'], ' lang="da"'


def emneord(b, s):
    """Emnernes navne, så man også kan søge på dem."""
    return ' '.join(TEMAER[t][LANG.index(s)] for t in b['tema'])


def billede(b, s):
    p, n = SPROG[s], f"{b['n']:03}"
    titel, lg = paa(b['titel'], s)
    tekst, _ = paa(b['tekst'], s) if b.get('tekst') else ('', '')
    data = f' data-tekst="{esc(tekst)}"' if tekst else ''
    data += f' data-link="{esc(b["link"])}"' if b.get('link') else ''
    return (f'<a class="ak" data-id="b{b["n"]}" href="{p}images/arkiv/{n}.webp" data-art="billede" data-emne="{" ".join(b["tema"])}" data-ord="{esc(emneord(b, s))}"'
            f' style="--r:{b["w"] / b["h"]:.3f}"{data}>'
            f'<span class="ak-b"><img src="{p}images/arkiv/{n}-s.webp" width="{b["w"]}" height="{b["h"]}" alt="" loading="lazy" decoding="async"></span>'
            f'<span class="ak-m">{ARTER["billede"][0][LANG.index(s)]} · <span class="ak-aar">{esc(aar(b, s))}</span></span>'
            f'<b{lg}>{esc(titel)}</b><small>{esc(kredit(b, s))}</small></a>')


def ting(b, s, nr):
    """Et kort, der fører til teksten eller filmen: hos os selv eller hos den, der ejer den."""
    i, a = LANG.index(s), aar(b, s)
    tekst = f'<span class="ak-d">{esc(paa(b["tekst"], s)[0])}</span>' if b.get('tekst') else ''
    link = b.get('link')
    egen = link and not link.startswith('http')  # museets filer og tekster ligger hos os selv
    if not link: hvor = f'{ui("findes", s)} {b["kilde"]}'
    elif egen: hvor = f'{ui("fra", s)} {b["kilde"]}{ui("dansk", s)}'
    else: hvor = f'{ui("se" if b["art"] == "film" else "laes", s)} {b["kilde"]}{ui("dansk", s)}'
    foerst, _, sidst = hvor.rpartition(' ')  # pilen må ikke stå alene på en linje
    pil = f'<span aria-hidden="true"> {"→" if egen else "↗"}</span>' if link else ''
    navn = ARTER[b['art']][0][i]
    hl = '' if s == 'da' else ' hreflang="da"'
    maerke = f'<i>{esc(a.split("–")[0])}</i>' if a else ''
    # Uden link er kortet en henvisning: vi må ikke lægge teksten ud, og den ligger ikke andre steder på nettet
    start = f'<a class="ak ak-p" href="{SPROG[s] if egen else ""}{esc(link)}"{hl}' if link else '<div class="ak ak-p ak-u"'
    return (f'{start} data-id="t{nr}" data-art="{b["art"]}" data-emne="{" ".join(b["tema"])}" data-ord="{esc(emneord(b, s))}">'
            f'<span class="ak-b" aria-hidden="true"><span class="ak-ark ak-{b["art"]}">{maerke}</span></span>'
            f'<span class="ak-m">{navn}{" · " + esc(a) if a else ""}</span>'
            f'<b>{esc(paa(b["titel"], s)[0])}</b>{tekst}<span class="ak-h">{esc(foerst)} <span class="ak-pil">{esc(sidst)}{pil}</span></span>{"</a>" if link else "</div>"}')


def soegefelt(s, tekst):
    return (f'<form class="as" action="billedarkiv.html" role="search" data-arkivtekst="{tekst}"><label class="as-l" for="arkSoeg">{ui("soeg", s)}</label><span class="as-f">'
            '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">'
            '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>'
            f'<input id="arkSoeg" name="q" type="search" placeholder="{ui("felt", s)}" autocomplete="off" enterkeyhint="search"><button>{ui("knap", s)}</button></span></form>')


def emner(alle, s):
    p, ud = SPROG[s], []
    for t, navn in TEMAER.items():
        n = sum(t in b['tema'] for b in alle)
        ud.append(f'<a class="em-k" href="billedarkiv.html?emne={t}" data-emne="{t}"><img src="{p}images/arkiv/{navn[3]:03}-s.webp" alt="" loading="lazy" decoding="async">'
                  f'<span><b>{navn[LANG.index(s)]}</b><i>{n}</i></span></a>')
    return f'<div class="em" aria-label="{ui("emner", s)}" role="group">' + '\n'.join(ud) + '</div>'


def forside(alle, s, tekst):
    """Sektionen øverst på Historie."""
    return (f'<section class="ind" id="arkivet"><div class="wrap"><div class="ind-h"><div><p class="sek-label">{ui("overskrift", s)}</p><h2>{ui("spm", s)}</h2></div>'
            f'{soegefelt(s, tekst)}</div>\n{emner(alle, s)}\n<p class="ind-m"><a href="billedarkiv.html">{ui("hele", s)}<span aria-hidden="true"> →</span></a></p></div></section>')


def indhold(billeder, andet, s, tekst):
    alle = [(b['fra'], billede(b, s), b) for b in billeder] + [(b['fra'], ting(b, s, n), b) for n, b in enumerate(andet)]
    grupper = {}
    for fra, kort, b in sorted(alle, key=lambda x: x[0] or 9999):
        k = periode(fra, s) if fra else ('museet', ui('museet', s)) if b.get('art') == 'museum' else ('uden', ui('udenaar', s))
        grupper.setdefault(k, []).append(kort)
    if (m := ('museet', ui('museet', s))) in grupper: grupper[m] = grupper.pop(m)  # museets egne sider står til sidst
    antal = {a: sum((b['art'] if b['art'] in ARTER else 'billede') == a for _, _, b in alle) for a in ARTER}
    ud = [soegefelt(s, tekst), emner([b for *_, b in alle], s),
          f'<div class="af"><div class="af-t" role="group" aria-label="{ui("slags", s)}">'
          f'<button type="button" data-art="" aria-pressed="true">{ui("alt", s)} <i>{len(alle)}</i></button>'
          + ''.join(f'<button type="button" data-art="{a}" aria-pressed="false">{ARTER[a][1][LANG.index(s)]} <i>{n}</i></button>' for a, n in antal.items() if n)
          + '</div><p class="af-n" aria-live="polite"></p></div>', '<div class="ak-alle">']
    for (k, navn), kort in grupper.items():
        ud += [f'<div class="ak-per" id="aar-{k}"><div class="ark-hoved"><h2>{esc(navn)}</h2></div><div class="ak-net">', *kort, '</div></div>']
    ud += ['</div>', '<ol class="sr" hidden></ol>', f'<p class="af-0" hidden>{ui("nul", s)} <button type="button">{ui("nulstil", s)}</button>.</p>']
    return '\n'.join(ud)


def skift(fil, maerke, nyt):
    gl = fil.read_text()
    ny, antal = re.subn(rf'(<!-- {maerke}:START[^>]*-->).*?(<!-- {maerke}:SLUT -->)', lambda m: m[1] + '\n' + nyt + '\n' + m[2], gl, flags=re.S)
    if antal != 1: sys.exit(f'Fandt ikke {maerke}-mærkerne i {fil}')
    fil.write_text(ny)


def byg():
    liste, andet = json.loads(LISTE.read_text()), json.loads(TING.read_text())
    for b in liste + andet:
        if ukendt := set(b['tema']) - set(TEMAER): sys.exit(f'Ukendt emne {ukendt} på {b["titel"]["da"]}')
    tekst = soegetekst.byg(andet)
    for s in SPROG:
        mappe = ROD / ('' if s == 'da' else s)
        skift(mappe / 'billedarkiv.html', 'ARKIV', indhold(liste, andet, s, tekst))
        skift(mappe / 'historie.html', 'EMNER', forside(liste + andet, s, tekst))
    print(f'{len(liste)} billeder og {len(andet)} andre ting i arkivet')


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
