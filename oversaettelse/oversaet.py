# Bygger en/ og de/ versioner af alle sider ud fra de danske filer.
# Kør fra repo-roden:  python3 oversaettelse/oversaet.py
import re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))

BASE = "https://askoe-lilleoe.dk/"
BOOK = "https://lolland-ferry.teambooking.dk/new-booking?lang=da-DK"
# oebo.html er ikke med: en/oebo.html og de/oebo.html rettes direkte (dec 2026).
SIDER = ["index.html", "turist.html", "sejlere.html", "historie.html", "kalender.html"]

from tekster import FAELLES, SIDE, NAV, FOOT, FB_SEKTION
from tekster_sider import SIDER_NY
from tekster_rettelser import RETTELSER, FOER
import json

def hreflang(fil):
    p = "" if fil == "index.html" else fil
    return ("\n".join([
        f'<link rel="alternate" hreflang="da" href="{BASE}{p}">',
        f'<link rel="alternate" hreflang="en" href="{BASE}en/{p}">',
        f'<link rel="alternate" hreflang="de" href="{BASE}de/{p}">',
        f'<link rel="alternate" hreflang="x-default" href="{BASE}{p}">',
    ]))

def sprogskifter(fil, sprog, prefix):
    # prefix: sti fra den aktuelle side til roden ("" for dansk, "../" for en/de)
    out = []
    for kode, sti in (("da", ""), ("en", "en/"), ("de", "de/")):
        if kode == sprog:
            out.append(f'<a href="{fil}" lang="{kode}" aria-current="page">{kode.upper()}</a>')
        else:
            href = prefix + sti + fil
            if sprog != "da" and kode != "da" and kode != sprog:
                href = f"../{kode}/{fil}"
            out.append(f'<a href="{href}" hreflang="{kode}" lang="{kode}">{kode.upper()}</a>')
    navne = {"da": "Sprog", "en": "Language", "de": "Sprache"}
    return f'<div class="sprog" aria-label="{navne[sprog]}">' + "".join(out) + "</div>"

fejl = []

def erstat(html, da, ny, hvor):
    n = html.count(da)
    if n == 0:
        fejl.append(f"[{hvor}] ikke fundet: {da[:70]!r}")
        return html
    return html.replace(da, ny)

def erstat_hel(html, da, ny, hvor):
    # Kun hele tekststykker: en attributværdi, teksten mellem to tags eller en hel JSON-streng.
    m = re.match(r'^([\w-]+)="(.*)"$', da, re.S)
    if m:
        n = html.count(da)
        html = html.replace(da, ny)
    else:
        html, n1 = re.subn(r'(>\s*)' + re.escape(da) + r'(\s*<)', lambda m: m.group(1) + ny + m.group(2), html)
        js = lambda t: json.dumps(t, ensure_ascii=False)
        html, n2 = re.subn(re.escape(js(da)), lambda m: js(ny), html)
        n = n1 + n2
    if n == 0:
        fejl.append(f"[{hvor}] ikke fundet: {da[:70]!r}")
    return html

def ret_dansk(fil):
    # Den danske side skal pege på sine egne en/de-udgaver.
    sti = pathlib.Path(fil)
    html = sti.read_text(encoding="utf-8")
    ny = re.sub(r'<div class="sprog"[^>]*>.*?</div>', lambda m: sprogskifter(fil, "da", ""), html, count=1, flags=re.S)
    if 'hreflang="x-default"' not in ny:
        ny = ny.replace("</title>", "</title>\n" + hreflang(fil), 1)
    if ny != html:
        sti.write_text(ny, encoding="utf-8")

def byg(fil, sprog):
    i = 1 if sprog == "en" else 2
    html = pathlib.Path(fil).read_text(encoding="utf-8")
    hvor = f"{sprog}/{fil}"
    # nav og footer skiftes helt ud
    html = re.sub(r'<nav class="top">.*?</nav>', NAV[sprog].replace("{SPROG}", sprogskifter(fil, sprog, "../")), html, count=1, flags=re.S)
    html = re.sub(r'<footer>.*?</footer>', FOOT[sprog], html, count=1, flags=re.S)
    if fil == "index.html":
        html, n = re.subn(r'<section class="tight" id="foelg-med">.*?</section>', FB_SEKTION[sprog], html, count=1, flags=re.S)
        if n != 1: fejl.append(f"[{hvor}] foelg-med-sektion ikke fundet")
    for row in FOER.get(fil, []):
        html = erstat(html, row[0], row[i], hvor)
    for row in SIDE.get(fil, []):
        html = erstat(html, row[0], row[i], hvor)
    for row in sorted(SIDER_NY.get(fil, []), key=lambda r: -len(r[0])):
        html = erstat_hel(html, row[0], row[i], hvor)
    # nyere danske tekster, som de gamle rækker ikke længere rammer
    for row in sorted(RETTELSER.get(fil, []), key=lambda r: -len(r[0])):
        html = erstat(html, row[0], row[i], hvor)
    for row in FAELLES:
        html = html.replace(row[0], row[i])
    html = html.replace('<html lang="da">', f'<html lang="{sprog}">')
    # stier til fælles filer
    html = html.replace('href="styles.css', 'href="../styles.css').replace('href="fonts/', 'href="../fonts/').replace('src="script.js', 'src="../script.js').replace('src="gave.js', 'src="../gave.js').replace('src="laas.js', 'src="../laas.js')
    html = re.sub(r"(?<![./\w])images/", "../images/", html)
    if "hreflang=\"x-default\"" not in html:
        html = html.replace("</title>", "</title>\n" + hreflang(fil), 1)
    # delingskort (Open Graph): titel, adresse og sprog følger den oversatte side
    titel = re.search(r"<title>(.*?)</title>", html).group(1)
    side = "" if fil == "index.html" else fil
    html = re.sub(r'<meta property="og:title" content="[^"]*">', lambda m: f'<meta property="og:title" content="{titel}">', html)
    html = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{BASE}{sprog}/{side}">', html)
    html = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{BASE}{sprog}/{side}">', html)
    html = html.replace('<meta property="og:locale" content="da_DK">', f'<meta property="og:locale" content="{"en_GB" if sprog == "en" else "de_DE"}">')
    ud = pathlib.Path(sprog) / fil
    ud.parent.mkdir(exist_ok=True)
    ud.write_text(html, encoding="utf-8")

for f in SIDER:
    ret_dansk(f)

for s in ("en", "de"):
    for f in SIDER:
        byg(f, s)

if fejl:
    print("\n".join(fejl)); sys.exit(1)
print("ok")
