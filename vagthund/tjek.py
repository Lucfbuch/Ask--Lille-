#!/usr/bin/env python3
"""Vagthund: tjekker hver dag, at askoe-lilleoe.dk virker, og siger til på GitHub, når noget er i stykker.

Den tjekker fem ting:
  1. Siderne: svarer de alle, og er certifikatet (hængelåsen) gyldigt?
  2. Robotterne: har vejret og kalenderen kørt for nylig?
  3. Links: findes de sider, billeder og hjemmesider, vi henviser til?
  4. Sprog: har den engelske og den tyske side de samme afsnit som den danske?
  5. Sortlister: står adressen på en liste over farlige hjemmesider? (sortlister.py)

Finder den noget, opretter den en sag (issue) og nævner ejeren i den. GitHub sender så en mail.
Der er højst én åben sag ad gangen. Nye fejl kommer som en kommentar, og sagen lukkes, når alt virker igen.
Et link til en fremmed hjemmeside skal have været nede i mindst DAGE_NEDE dage i træk, før det tæller.

Kør uden GITHUB_TOKEN for kun at få listen skrevet ud. Ingen pakker ud over Python selv.
"""
import json, os, re, socket, ssl, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone
from html import unescape
from pathlib import Path

from sortlister import tjek_sortlister

ROD = Path(__file__).resolve().parent.parent
TILSTAND = ROD / "vagthund" / "tilstand.json"
SITE = "https://askoe-lilleoe.dk/"
DAGE_NEDE = 3
# Robotterne: fil under .github/workflows, navn i mailen, hvor mange timer der højst må gå mellem to gode koersler.
ROBOTTER = [("lige-nu.yml", "Vejret", 30), ("kalender.yml", "Kalenderen", 72)]
# Facebook, Instagram og LinkedIn afviser robotter, så dem kan den ikke bedømme.
# De tre andre virker fint for mennesker, men svarer slet ikke GitHubs maskiner (tjekket 22. dec 2026).
SPRING_OVER = ("facebook.com", "instagram.com", "fejoe.info", "oepas.dk", "bevarbandholm.dk", "linkedin.com")
# Tegn på, at et domæne er solgt videre (det skete for askoe-museum.dk, som blev en casinoside).
OVERTAGET = re.compile(r"casino|betting|domain (?:is )?for sale|domænet er til salg", re.I)
HOVED = {"User-Agent": "Mozilla/5.0 (compatible; vagthund-linktjek/1.0)", "Accept-Language": "da,en;q=0.7"}


def hent(url):
    """Giver (statuskode, starten af siden). Statuskoden er 0, når der slet ikke er noget svar."""
    dele = urllib.parse.urlsplit(url)
    url = urllib.parse.urlunsplit((dele.scheme, dele.netloc.encode("idna").decode(), urllib.parse.quote(dele.path, safe="/%:@!$&'()*+,;=~"),
                                   urllib.parse.quote(dele.query, safe="=&%/?:@!$'()*+,;~"), ""))
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=HOVED), timeout=25) as svar:
            return svar.status, svar.read(60000).decode("utf-8", "replace")
    except urllib.error.HTTPError as fejl:
        return fejl.code, ""
    except (OSError, ValueError) as fejl:
        return 0, str(getattr(fejl, "reason", fejl))


def hent_igen(url, forsoeg=3, pause=20):
    for nr in range(forsoeg):
        kode, tekst = hent(url)
        if kode == 200 or nr == forsoeg - 1:
            return kode, tekst
        time.sleep(pause)


def sider():
    """De sider, der står i sitemap.xml, som stier i repoet."""
    ud = []
    for adresse in re.findall(r"<loc>(.*?)</loc>", (ROD / "sitemap.xml").read_text(encoding="utf-8")):
        sti = adresse.replace(SITE, "")
        ud.append(sti + "index.html" if sti == "" or sti.endswith("/") else sti)
    return ud


def tjek_sider(filer):
    fejl = {}
    with ThreadPoolExecutor(6) as pulje:
        for fil, (kode, _) in zip(filer, pulje.map(lambda f: hent_igen(SITE + f), filer)):
            if kode != 200:
                fejl["side:" + fil] = f"Siden {SITE}{fil} virker ikke ({svar_tekst(kode)})."
    if len(fejl) == len(filer):
        fejl = {"side:alt": f"Hele hjemmesiden er nede. {SITE} svarer ikke."}
    try:
        vaert = urllib.parse.urlsplit(SITE).netloc
        with socket.create_connection((vaert, 443), timeout=20) as s, ssl.create_default_context().wrap_socket(s, server_hostname=vaert) as t:
            dage = (ssl.cert_time_to_seconds(t.getpeercert()["notAfter"]) - time.time()) / 86400
        if dage < 10:
            fejl["certifikat"] = f"Sidens certifikat (hængelåsen) udløber om {int(dage)} dage og er ikke blevet fornyet."
    except OSError:
        pass  # er siden nede, står det allerede ovenfor
    return fejl


def tjek_robotter():
    fejl = {}
    for fil, navn, timer in ROBOTTER:
        koersler = github("GET", f"actions/workflows/{fil}/runs?status=success&per_page=1")["workflow_runs"]
        alder = (datetime.now(timezone.utc) - datetime.fromisoformat(koersler[0]["run_started_at"].replace("Z", "+00:00"))).total_seconds() / 3600 if koersler else None
        if alder is None or alder > timer:
            siden = f"i {round(alder / 24)} dage" if alder else "endnu"
            fejl["robot:" + fil] = f"{navn} er ikke blevet opdateret {siden}. Robotten, der henter tallene, er gået i stå."
    return fejl


def anker_findes(html, anker):
    # turist.html#se-kirke åbner boksen data-emne="kirke".
    navn = f'data-emne="{anker[3:]}"' if anker.startswith("se-") else f'id="{anker}"'
    return navn in html.replace("'", '"')


def find_links(filer):
    """Giver (fejl i egne links, {fremmed adresse: [sider den står på]})."""
    fejl, ude, tekster = {}, {}, {}

    def tekst(sti):
        if sti not in tekster:
            tekster[sti] = (ROD / sti).read_text(encoding="utf-8")
        return tekster[sti]

    for fil in filer:
        html = tekst(fil)
        # Både almindelige links og dem, der ligger i boksene (url: "...").
        for link in re.findall(r"""(?:\bhref|\bsrc|\burl)\s*[=:]\s*["']([^"'\s]+)["']""", html):
            link = unescape(link)
            if link.startswith(("http://", "https://")):
                if link.startswith(SITE):
                    link = "/" + link[len(SITE):]
                elif not urllib.parse.urlsplit(link).netloc.endswith(SPRING_OVER):
                    ude.setdefault(link.split("#")[0], []).append(fil)
                    continue
                else:
                    continue
            if re.match(r"[a-z]+:|//", link) or "${" in link:
                continue
            sti, _, anker = link.partition("#")
            sti = urllib.parse.unquote(sti.split("?")[0])
            maal = os.path.normpath(sti.lstrip("/") if sti.startswith("/") else os.path.join(os.path.dirname(fil), sti)) if sti else fil
            if (ROD / maal).is_dir():
                maal = os.path.normpath(os.path.join(maal, "index.html"))
            if not (ROD / maal).is_file():
                fejl[f"intern:{fil}:{link}"] = f"På {fil} er der et link eller billede, der ikke findes: {link}"
            elif anker and maal.endswith(".html") and not anker_findes(tekst(maal), urllib.parse.unquote(anker)):
                fejl[f"intern:{fil}:{link}"] = f"På {fil} peger et link på et afsnit, der ikke findes: {link}"
    # Links, som script.js selv skriver ind på siderne, fx radaren i vejrlinjen.
    for link in re.findall(r'href="(https?://[^"\s]+)"', tekst("script.js")):
        if not urllib.parse.urlsplit(link).netloc.endswith(SPRING_OVER):
            ude.setdefault(unescape(link).split("#")[0], []).append("script.js")
    # Årets havnetakster: script.js bygger adressen ud fra årstallet, så den står ikke i nogen fil.
    ude.setdefault(f"https://lollandhavne.lolland.dk/lystbaadehavne/takster-{date.today().year}-for-lystsejlere", []).append("sejlere.html (knappen Se taksterne)")
    # Kilderne til Askørs og Lilleørs "Vidste du?".
    for link in re.findall(r"'(https?://[^'\s]+)'", tekst("maskot.js")):
        if not urllib.parse.urlsplit(link).netloc.endswith(SPRING_OVER):
            ude.setdefault(link.split("#")[0], []).append("maskot.js")
    return fejl, ude


def svar_tekst(kode):
    return {0: "intet svar", 404: "siden findes ikke", 410: "siden er fjernet"}.get(kode, f"fejl {kode}")


def tjek_fremmede(ude):
    """Et link tæller først, når det har været nede i DAGE_NEDE dage i træk. Datoerne gemmes i tilstand.json."""
    foer = json.loads(TILSTAND.read_text(encoding="utf-8")) if TILSTAND.exists() else {}
    i_dag, nu, fejl = date.today(), {}, {}
    adresser = sorted(ude)
    with ThreadPoolExecutor(8) as pulje:
        svar = list(pulje.map(lambda u: hent_igen(u, 2, 10), adresser))
    if all(kode == 0 for kode, _ in svar):
        print("Ingen fremmede sider svarer, så det er nok robottens eget net. Springer over i dag.")
        return {}
    for url, (kode, side) in zip(adresser, svar):
        overtaget = kode == 200 and OVERTAGET.search("".join(re.findall(r"<title[^>]*>(.*?)</title>", side, re.S | re.I)[:1]))
        # 401, 403, 429 og lignende betyder som regel bare, at siden ikke vil tale med robotter.
        if not (kode in (0, 404, 410) or kode >= 500 or overtaget):
            continue
        nu[url] = foer.get(url, i_dag.isoformat())
        dage = (i_dag - date.fromisoformat(nu[url])).days
        print(f"  {svar_tekst(kode) if not overtaget else 'ligner en solgt side'}: {url} (siden {nu[url]})")
        if dage >= DAGE_NEDE:
            steder = ", ".join(sorted(set(ude[url])))
            hvad = "ser ud til at være overtaget af nogen andre" if overtaget else f"har ikke virket i {dage} dage ({svar_tekst(kode)})"
            fejl["link:" + url] = f"Linket {url} {hvad}. Det står på {steder}."
    if nu != foer:
        TILSTAND.write_text(json.dumps(nu, ensure_ascii=False, indent=1, sort_keys=True) + "\n", encoding="utf-8")
    return fejl


def github(metode, sti, data=None):
    krop = json.dumps(data).encode() if data is not None else None
    kald = urllib.request.Request(f"https://api.github.com/repos/{os.environ['GITHUB_REPOSITORY']}/{sti}", krop, method=metode, headers={
        "Authorization": "Bearer " + os.environ["GITHUB_TOKEN"], "Accept": "application/vnd.github+json", "User-Agent": "vagthund"})
    # GitHub svarer af og til 502 eller 503. Prøv igen, men ikke når noget oprettes, så der ikke kommer to mails.
    forsoeg = 1 if metode == "POST" else 5
    for nr in range(1, forsoeg + 1):
        try:
            with urllib.request.urlopen(kald, timeout=30) as svar:
                return json.load(svar)
        except OSError as fejl:
            if nr == forsoeg or (isinstance(fejl, urllib.error.HTTPError) and fejl.code < 500):
                raise
            time.sleep(15 * nr)


def meld(fejl):
    """Opretter, opdaterer eller lukker sagen, så den passer til listen af fejl."""
    ejer = os.environ["GITHUB_REPOSITORY_OWNER"]
    aabne = [s for s in github("GET", "issues?state=open&labels=vagthund&per_page=20") if "<!-- vagthund:" in (s["body"] or "")]
    sag = aabne[0] if aabne else None
    if not fejl:
        if sag:
            github("POST", f"issues/{sag['number']}/comments", {"body": "Alt virker igen, så jeg lukker sagen."})
            github("PATCH", f"issues/{sag['number']}", {"state": "closed"})
        return
    liste = "\n".join("- " + t for t in fejl.values())
    krop = (f"@{ejer} Vagthunden har fundet noget på askoe-lilleoe.dk, der skal ses på:\n\n{liste}\n\n"
            "Du kan bede Claude om at rette det. Sagen lukker selv, når alt virker igen.\n\n"
            f"<!-- vagthund:{json.dumps(sorted(fejl))} -->")
    if not sag:
        antal = "1 ting skal ses på" if len(fejl) == 1 else f"{len(fejl)} ting skal ses på"
        github("POST", "issues", {"title": f"Hjemmesiden: {antal}", "body": krop, "labels": ["vagthund"]})
        return
    kendte = set(json.loads(re.search(r"<!-- vagthund:(.*?) -->", sag["body"]).group(1)))
    nye = [t for n, t in fejl.items() if n not in kendte]
    if nye:  # en kommentar giver en ny mail, det gør en rettet tekst ikke
        github("POST", f"issues/{sag['number']}/comments", {"body": f"@{ejer} Der er kommet mere til:\n\n" + "\n".join("- " + t for t in nye)})
    if kendte != set(fejl):
        github("PATCH", f"issues/{sag['number']}", {"body": krop})


def proeve():
    ejer = os.environ["GITHUB_REPOSITORY_OWNER"]
    sag = github("POST", "issues", {"title": "Hjemmesiden: prøvemail fra vagthunden", "labels": ["vagthund"],
                                    "body": f"@{ejer} Det her er kun en prøve. Alt er i orden. Får du den her som mail, virker vagthunden."})
    github("PATCH", f"issues/{sag['number']}", {"state": "closed"})


def afsnit(html):
    """Sidens skelet: alle id'er og antallet af overskrifter. Teksten tæller ikke med."""
    html = re.sub(r"<script.*?</script>", "", html, flags=re.S)
    ider = sorted(set(re.findall(r'<(?:section|article|div|header|h[1-4]|details|nav|a|button|p|li|figure)\b[^>]*\bid="([^"]+)"', html)))
    return ider, len(re.findall(r"<h2\b", html)), len(re.findall(r"<h3\b", html))


def tjek_sprog(filer):
    """Den engelske og den tyske side skal have de samme afsnit som den danske."""
    fejl = {}
    for fil in filer:
        if fil.startswith(("en/", "de/")):
            continue
        dansk = afsnit((ROD / fil).read_text(encoding="utf-8"))
        for sprog, navn in (("en", "engelske"), ("de", "tyske")):
            anden = ROD / sprog / fil
            if not anden.exists():
                continue
            ider, h2, h3 = afsnit(anden.read_text(encoding="utf-8"))
            mangler = sorted(set(dansk[0]) - set(ider))
            ekstra = sorted(set(ider) - set(dansk[0]))
            if mangler or ekstra or (h2, h3) != dansk[1:]:
                dele = []
                if mangler:
                    dele.append("mangler afsnittene " + ", ".join(mangler))
                if ekstra:
                    dele.append("har afsnit, den danske ikke har: " + ", ".join(ekstra))
                if (h2, h3) != dansk[1:]:
                    dele.append(f"har {h2 + h3} overskrifter, den danske har {dansk[1] + dansk[2]}")
                fejl[f"sprog:{sprog}/{fil}"] = f"Den {navn} udgave af {fil} følger ikke den danske: den " + "; ".join(dele) + "."
    return fejl


def main():
    if "--proeve" in sys.argv:
        return proeve()
    paa_github = "GITHUB_TOKEN" in os.environ
    filer = sider()
    fejl = tjek_sider(filer)
    if paa_github:
        fejl.update(tjek_robotter())
    egne, ude = find_links(filer)
    fejl.update(egne)
    fejl.update(tjek_sortlister())
    fejl.update(tjek_sprog(filer))
    print(f"Tjekker {len(filer)} sider og {len(ude)} fremmede links.")
    fejl.update(tjek_fremmede(ude))
    print("\n".join(fejl.values()) or "Alt virker.")
    if paa_github:
        meld(fejl)


if __name__ == "__main__":
    main()
