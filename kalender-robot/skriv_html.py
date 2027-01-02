#!/usr/bin/env python3
"""Skriver de kommende arrangementer fra data/kalender.json direkte ind i kalender.html (da/en/de).

Søgemaskiner og AI-tjenester kører som regel ikke JavaScript og så ellers en tom kalender. I browseren tegner
script.js listen igen ud fra data/kalender.json, så punkterne her skal se ens ud med dem, script.js laver.
hent.py kalder skriv() hver nat. Kan også køres alene:
    python3 kalender-robot/skriv_html.py
"""
import datetime as dt, html, json, pathlib, re
from zoneinfo import ZoneInfo

ROD = pathlib.Path(__file__).resolve().parent.parent
SIDER = {"da": "kalender.html", "en": "en/kalender.html", "de": "de/kalender.html"}
# Kilden er et Facebook-opslag eller Krukkens egen side med åbningstider (samme regel i script.js).
KRUKKENS_TIDER = "https://askoe-krukken.dk/aabningstider/"
VIS = 8  # samme antal som i script.js
T = {
    "da": {"md": "jan feb mar apr maj jun jul aug sep okt nov dec".split(),
           "mdl": "januar februar marts april maj juni juli august september oktober november december".split(),
           "ug": "mandag tirsdag onsdag torsdag fredag lørdag søndag".split(),
           "til": " til ", "se": "Se opslaget", "tider": "Se åbningstiderne", "fb": "Se opslaget på Facebook", "aflyst": "Aflyst"},
    "en": {"md": "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(),
           "mdl": "January February March April May June July August September October November December".split(),
           "ug": "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split(),
           "til": " to ", "se": "See the post", "tider": "See the opening hours", "fb": "See the post on Facebook", "aflyst": "Cancelled"},
    "de": {"md": "Jan Feb Mär Apr Mai Jun Jul Aug Sep Okt Nov Dez".split(),
           "mdl": "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split(),
           "ug": "Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag".split(),
           "til": " bis ", "se": "Zum Beitrag", "tider": "Öffnungszeiten ansehen", "fb": "Zum Beitrag auf Facebook", "aflyst": "Abgesagt"},
}


def dag(d, sprog, navne, aar=False):
    return f"{d.day}{'' if sprog == 'en' else '.'} {T[sprog][navne][d.month - 1]}" + (f" {d.year}" if aar else "")


def tidsrum(a, sprog):
    s = a["tid"] + (f"-{a['sluttid']}" if a.get("sluttid") else "")
    return "kl. " + s.replace(":", ".") if sprog == "da" else s + " Uhr" if sprog == "de" else s


def punkt(a, nr, sprog, idag):
    t = T[sprog]
    tekst = lambda felt: html.escape((a.get(felt) or {}).get(sprog) or (a.get(felt) or {}).get("da") or "")
    start = dt.date.fromisoformat(a["dato"])
    slut = dt.date.fromisoformat(a["slut"]) if a.get("slut") else None
    vist = max(start, idag)
    # Hele datoen med årstal ses ikke på siden, men læses af skærmlæsere, søgemaskiner og AI.
    hel = dag(start, sprog, "mdl", True) + (t["til"] + dag(slut, sprog, "mdl", True) if slut else "")
    meta = [html.escape(dag(start, sprog, "md") + t["til"] + dag(slut, sprog, "md") if slut else t["ug"][start.weekday()])
            + f'<span class="v-skjult"> {hel}</span>']
    if a.get("tid"):
        meta.append(html.escape(tidsrum(a, sprog)))
    if a.get("sted"):
        meta.append(tekst("sted"))
    aflyst = bool(a.get("aflyst"))
    kort = f"<span>{tekst('kort')}</span> " if a.get("kort") else ""
    se, fb = (t["tider"], t["tider"]) if a["link"].startswith(KRUKKENS_TIDER) else (t["se"], t["fb"])
    return (
        f'          <li class="kal-punkt{" aflyst" if aflyst else ""}"{" hidden" if nr >= VIS else ""}>'
        f'<div class="kal-blad"><span class="kal-dag">{vist.day}{"" if sprog == "en" else "."}</span>'
        f'<span class="kal-md">{t["md"][vist.month - 1]}</span></div>'
        f'<div class="kal-tekst"><h3>{f"""<span class="kal-aflyst-tag">{t["aflyst"]}</span>""" if aflyst else ""}'
        f'<span class="kal-titel">{tekst("titel")}</span></h3>'
        f'<p class="kal-meta">{" · ".join(meta)}</p>'
        f'<p class="kal-kort">{kort}<a href="{html.escape(a["link"])}" rel="noopener" '
        f'aria-label="{fb}: {tekst("titel")}">{se}</a></p></div></li>'
    )


def skriv(idag=None):
    """Retter kun listen på hver side. Returnerer de sider, der blev ændret."""
    idag = idag or dt.datetime.now(ZoneInfo("Europe/Copenhagen")).date()
    alle = json.loads((ROD / "data/kalender.json").read_text(encoding="utf-8"))["arrangementer"]
    alle = sorted((a for a in alle if a["link"].startswith(("https://www.facebook.com/", KRUKKENS_TIDER))
                   and dt.date.fromisoformat(a.get("slut") or a["dato"]) >= idag), key=lambda a: a["dato"])
    rettet = []
    for sprog, side in SIDER.items():
        fil = ROD / side
        gammel = fil.read_text(encoding="utf-8")
        liste = "".join("\n" + punkt(a, i, sprog, idag) for i, a in enumerate(alle)) + ("\n        " if alle else "")
        ny, n = re.subn(r"(<ol [^>]*\bdata-kalender=[^>]*>).*?(</ol>)", lambda m: m[1] + liste + m[2], gammel, count=1, flags=re.S)
        if not n:
            raise SystemExit(f"Fandt ikke kalenderlisten i {side}")
        if ny != gammel:
            fil.write_text(ny, encoding="utf-8")
            rettet.append(side)
    return rettet


if __name__ == "__main__":
    print("rettet:", ", ".join(skriv()) or "ingen")
