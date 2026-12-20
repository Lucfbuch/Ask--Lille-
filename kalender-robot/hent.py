"""Henter nye opslag fra øernes åbne Facebook-grupper (via Apify), lader en
sprogmodel (Google Gemini, gratis-niveauet) finde arrangementerne og skriver data/kalender.json.

Køres hver nat af .github/workflows/kalender.yml. Kræver:
  APIFY_TOKEN   (repo-hemmelighed fra Lucas' gratis Apify-konto)
  GEMINI_API_KEY (repo-hemmelighed, gratis nøgle fra aistudio.google.com)

Lokalt kan man prøve uden netværk:
  python3 kalender-robot/hent.py --opslag fil.json --svar fil.json
"""
import argparse, datetime as dt, json, os, pathlib, sys, time, urllib.error, urllib.request
from zoneinfo import ZoneInfo

GRUPPER = [
    "https://www.facebook.com/groups/41350540776",        # Askø & Lilleø
    "https://www.facebook.com/groups/2340616252724182",   # Askø Købmandshandel
    "https://www.facebook.com/groups/581956602891388",    # Nyheder fra Askø og Lilleø
]
# Holder forbruget langt under Apifys gratis 5 dollar om måneden:
# kun opslag fra de sidste 10 dage, højst 15 pr. gruppe og 40 i alt pr. kørsel.
DAGE_TILBAGE = 10
PR_GRUPPE = 15
MAX_I_ALT = 40
AKTOR = "apify~facebook-groups-scraper"
# Gemini-navne skifter; prøv i rækkefølge, til én svarer.
# Lite-modellerne først: de er hurtige og rigeligt gode til at læse opslag.
MODELLER = ["gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-flash-latest", "gemini-3.6-flash"]
FIL = pathlib.Path(__file__).resolve().parent.parent / "data" / "kalender.json"
TZ = ZoneInfo("Europe/Copenhagen")


def http(url, data=None, headers=None, timeout=120):
    req = urllib.request.Request(url, data=json.dumps(data).encode() if data is not None else None,
                                 headers={"Content-Type": "application/json", **(headers or {})},
                                 method="POST" if data is not None else "GET")
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode())


def hent_opslag():
    token = os.environ["APIFY_TOKEN"]
    auth = {"Authorization": f"Bearer {token}"}
    indhold = {
        "startUrls": [{"url": u} for u in GRUPPER],
        "resultsLimit": PR_GRUPPE,
        "viewOption": "CHRONOLOGICAL",
        "onlyPostsNewerThan": f"{DAGE_TILBAGE} days",
    }
    run = http(f"https://api.apify.com/v2/acts/{AKTOR}/runs?maxItems={MAX_I_ALT}", indhold, auth)["data"]
    for _ in range(40):  # højst ca. 20 minutter
        if run["status"] in ("SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"):
            break
        run = http(f"https://api.apify.com/v2/actor-runs/{run['id']}?waitForFinish=30", headers=auth, timeout=60)["data"]
        time.sleep(1)
    if run["status"] != "SUCCEEDED":
        sys.exit(f"Apify-kørslen endte som {run['status']}")
    return http(f"https://api.apify.com/v2/datasets/{run['defaultDatasetId']}/items?clean=true&format=json",
                headers=auth)


def forenkl(opslag):
    ud = []
    for o in opslag:
        url = o.get("url") or o.get("postUrl") or ""
        tekst = (o.get("text") or "").strip()
        if not url.startswith("https://www.facebook.com/") or not tekst:
            continue
        kommentarer = [k.get("text", "").strip() for k in (o.get("topComments") or []) if k.get("text")]
        ud.append({
            "id": url,
            "gruppe": o.get("groupTitle") or "",
            # Hvem der slog op (fx en café eller købmanden) og evt. delt opslag/sted giver modellen konteksten.
            "slaaet_op_af": ((o.get("user") or {}).get("name") or "")[:80],
            "ekstra": ekstra_tekst(o),
            "slaaet_op": o.get("time") or "",
            "tekst": tekst[:2500],
            "kommentarer": [k[:300] for k in kommentarer[:8]],
        })
    return ud


def ekstra_tekst(o):
    """Saml tekst fra delte opslag, vedhæftninger og steder, hvis Apify har den med."""
    stykker = []
    def gaa(v, dybde=0):
        if dybde > 3 or len(stykker) > 12:
            return
        if isinstance(v, dict):
            for k, x in v.items():
                if k in ("text", "title", "name", "description", "caption", "placeName", "locationName") and isinstance(x, str) and x.strip():
                    stykker.append(x.strip()[:300])
                elif isinstance(x, (dict, list)):
                    gaa(x, dybde + 1)
        elif isinstance(v, list):
            for x in v[:5]:
                gaa(x, dybde + 1)
    for felt in ("sharedPost", "attachments", "location", "place", "checkin", "taggedLocation", "event"):
        if o.get(felt):
            gaa(o[felt])
    return " | ".join(dict.fromkeys(stykker))[:1200]


PROMPT = """Du hjælper hjemmesiden for øerne Askø og Lilleø med en lille kalender.
I dag er det {idag} (dansk tid). Nedenfor står nye opslag fra øernes Facebook-grupper som JSON.

Find de opslag, der annoncerer et arrangement med en bestemt dato, som folk på eller omkring øerne kan komme til:
fx fællesspisning, koncert, foredrag, loppemarked, generalforsamling, gudstjeneste, café-dag, banko, arbejdsdag, udflugt.
Spring over: køb og salg, bortløbne dyr, spørgsmål, debat, nyheder uden arrangement, faste åbningstider uden særlig anledning,
og alt hvor datoen ikke kan bestemmes. Regn relative datoer ("i morgen", "på lørdag") ud fra hvornår opslaget blev slået op.
Kig også i kommentarerne: står der, at det er aflyst eller flyttet, så sæt "aflyst": true, eller brug den nye dato.

Svar KUN med JSON i denne form:
{{"arrangementer": [{{
  "id": "opslagets id præcis som givet",
  "dato": "YYYY-MM-DD",
  "slut": "YYYY-MM-DD eller null hvis kun én dag",
  "tid": "HH:MM eller null (starttidspunkt)",
  "sluttid": "HH:MM eller null (hvornår det slutter, fx 17:00 ved 'kl. 13-17')",
  "titel": {{"da": "...", "en": "...", "de": "..."}},
  "sted": {{"da": "...", "en": "...", "de": "..."}} eller null,
  "kort": {{"da": "...", "en": "...", "de": "..."}},
  "aflyst": false
}}]}}

Titlen er højst 6 ord og siger konkret, hvad der sker og gerne hvor, fx "Gløgg og æbleskiver på Krukken" eller
"Julebanko i forsamlingshuset". Undgå tomme titler som "Åbent hus", "Åbent på øen" eller "Arrangement", og skriv ingen datoer i titlen.
Find stedet i opslaget, kommentarerne, "ekstra", gruppens navn (Askø Købmandshandel = købmanden) eller i "slaaet_op_af",
når det er en forretning eller forening (fx Askø-Krukken = caféen Krukken). Skriv aldrig privatpersoners navne.
"sted" er et konkret sted (fx "Askø-Krukken", "Købmanden", "Forsamlingshuset"), ikke bare "Askø og Lilleø"; ellers null. "kort" er én almindelig sætning på højst 110 tegn.
På engelsk skrives klokkeslæt som "1 to 5 pm", på dansk og tysk som "13 til 17" / "13 bis 17 Uhr". Skriv naturligt og nøgternt,
som en nabo ville sige det. Ingen reklamesprog, ingen udråbstegn, ingen tankestreger, ingen emojis, ingen personnavne.
Opfind intet, der ikke står i opslaget. Tyske tekster bruger "du".

Opslag:
{opslag}"""


def spoerg_model(opslag, idag):
    tekst = PROMPT.format(idag=idag, opslag=json.dumps(opslag, ensure_ascii=False))
    krop = {"contents": [{"parts": [{"text": tekst}]}],
            "generationConfig": {"temperature": 0, "responseMimeType": "application/json"}}
    sidste_fejl = None
    for model in MODELLER:
        try:
            svar = http(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                        krop, {"x-goog-api-key": os.environ["GEMINI_API_KEY"]}, timeout=300)
            ud = "".join(d.get("text", "") for d in svar["candidates"][0]["content"]["parts"])
            print(f"model: {model}")
            return json.loads(ud)
        except urllib.error.HTTPError as e:
            sidste_fejl = f"{model}: HTTP {e.code} {e.read().decode(errors='replace')[:300]}"
            print(sidste_fejl)
        except (TimeoutError, urllib.error.URLError) as e:
            sidste_fejl = f"{model}: intet svar ({e})"
            print(sidste_fejl)
        except (KeyError, IndexError, ValueError) as e:
            sidste_fejl = f"{model}: uventet svar ({e})"
            print(sidste_fejl)
    sys.exit(f"Ingen Gemini-model svarede. Sidste fejl: {sidste_fejl}")


def dato(s):
    try:
        return dt.date.fromisoformat(s)
    except (TypeError, ValueError):
        return None


def klokke(v):
    if isinstance(v, str) and len(v) == 5 and v[2] == ":" and v[:2].isdigit() and v[3:].isdigit():
        return v
    return None


def tekst3(v, maks):
    if not isinstance(v, dict):
        return None
    ud = {k: str(v.get(k) or "").strip()[:maks] for k in ("da", "en", "de")}
    if not ud["da"]:
        return None
    for k in ("en", "de"):
        ud[k] = ud[k] or ud["da"]
    return ud


def rens(fundne, kendte_id):
    ud = []
    for a in fundne:
        d = dato(a.get("dato"))
        titel = tekst3(a.get("titel"), 70)
        if a.get("id") not in kendte_id or not d or not titel:
            continue
        slut = dato(a.get("slut"))
        tid = klokke(a.get("tid"))
        sluttid = klokke(a.get("sluttid"))
        ud.append({
            "dato": d.isoformat(),
            "slut": slut.isoformat() if slut and slut > d else None,
            "tid": tid,
            "sluttid": sluttid,
            "titel": titel,
            "sted": tekst3(a.get("sted"), 60),
            "kort": tekst3(a.get("kort"), 140),
            "aflyst": bool(a.get("aflyst")),
            "link": a["id"],
        })
    return ud


def flet(gamle, nye, sete_id, idag):
    # Opslag, vi har læst igen i dag, erstatter deres gamle arrangementer (så aflysninger slår igennem).
    alle = [a for a in gamle if a["link"] not in sete_id] + nye
    alle = [a for a in alle if dato(a.get("slut") or a["dato"]) and dato(a.get("slut") or a["dato"]) >= idag]
    unikke = {(a["link"], a["dato"]): a for a in alle}
    return sorted(unikke.values(), key=lambda a: (a["dato"], a["tid"] or "", a["titel"]["da"]))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--opslag", help="brug gemte Apify-data i stedet for at hente")
    p.add_argument("--svar", help="brug gemt modelsvar i stedet for at spørge")
    args = p.parse_args()
    idag = dt.datetime.now(TZ).date()

    raa = json.loads(pathlib.Path(args.opslag).read_text()) if args.opslag else hent_opslag()
    opslag = forenkl(raa)
    print(f"{len(raa)} opslag hentet, {len(opslag)} med tekst")
    fundne = {"arrangementer": []}
    if opslag:
        fundne = json.loads(pathlib.Path(args.svar).read_text()) if args.svar else spoerg_model(opslag, idag.isoformat())
    sete = {o["id"] for o in opslag}
    nye = rens(fundne.get("arrangementer") or [], sete)
    for a in nye:
        print(" ", a["dato"], a["tid"] or "", a["titel"]["da"], "(AFLYST)" if a["aflyst"] else "")

    gamle = json.loads(FIL.read_text())["arrangementer"] if FIL.exists() else []
    resultat = {"arrangementer": flet(gamle, nye, sete, idag)}
    ny_tekst = json.dumps(resultat, ensure_ascii=False, indent=1) + "\n"
    if not FIL.exists() or FIL.read_text() != ny_tekst:
        FIL.write_text(ny_tekst)
        print(f"data/kalender.json opdateret: {len(resultat['arrangementer'])} arrangementer")
    else:
        print("ingen ændringer")


if __name__ == "__main__":
    main()
