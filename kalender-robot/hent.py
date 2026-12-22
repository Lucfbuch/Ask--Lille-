"""Henter nye opslag fra øernes åbne Facebook-grupper (via Apify), lader en
sprogmodel (Google Gemini, gratis-niveauet) finde arrangementerne og skriver data/kalender.json.

Mange arrangementer står kun på en plakat, så opslagenes billeder sendes med til modellen.

Køres hver nat af .github/workflows/kalender.yml. Kræver:
  APIFY_TOKEN   (repo-hemmelighed fra Lucas' gratis Apify-konto)
  GEMINI_API_KEY (repo-hemmelighed, gratis nøgle fra aistudio.google.com)

Lokalt kan man prøve uden netværk:
  python3 kalender-robot/hent.py --opslag fil.json --svar fil.json
--bred læser fem uger tilbage i stedet for fem dage (sker selv hver mandag).
"""
import argparse, base64, datetime as dt, json, os, pathlib, re, sys, time, urllib.error, urllib.parse, urllib.request
from zoneinfo import ZoneInfo

GRUPPER = [
    "https://www.facebook.com/groups/41350540776",        # Askø & Lilleø
    "https://www.facebook.com/groups/2340616252724182",   # Askø Købmandshandel
    "https://www.facebook.com/groups/581956602891388",    # Nyheder fra Askø og Lilleø
]
# Holder forbruget under Apifys gratis 5 dollar om måneden (ca. 500 opslag):
# hver nat læses kun de nyeste opslag, og om mandagen læses fem uger tilbage, så arrangementer,
# der er slået op i god tid, også kommer med, og aflysninger i ældre opslag bliver set.
NAT = {"dage": 5, "pr_gruppe": 10, "i_alt": 10}
BRED = {"dage": 35, "pr_gruppe": 25, "i_alt": 45}
# Billeder sendes direkte med i spørgsmålet; Gemini tager højst 20 MB i alt.
BILLEDER_PR_OPSLAG = 3
MAX_BILLEDE = 3_000_000
MAX_BILLEDER_I_ALT = 12_000_000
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


def hent_opslag(omfang):
    token = os.environ["APIFY_TOKEN"]
    auth = {"Authorization": f"Bearer {token}"}
    indhold = {
        "startUrls": [{"url": u} for u in GRUPPER],
        "resultsLimit": omfang["pr_gruppe"],
        "viewOption": "CHRONOLOGICAL",
        "onlyPostsNewerThan": f"{omfang['dage']} days",
    }
    run = http(f"https://api.apify.com/v2/acts/{AKTOR}/runs?maxItems={omfang['i_alt']}", indhold, auth)["data"]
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
        billeder = billed_links(o)
        if not url.startswith("https://www.facebook.com/") or not (tekst or billeder):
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
            "billeder": billeder,
        })
    return ud


def billed_links(o):
    """Find opslagets billeder (også i delte opslag). Kun Facebooks egne billedservere."""
    fundet, smaa = [], []
    def gaa(v, dybde=0):
        if dybde > 6:
            return
        if isinstance(v, dict):
            for k, x in v.items():
                if k in ("photo_image", "image", "full_image") and isinstance(x, dict):
                    x = x.get("uri")
                if k in ("photo_image", "image", "full_image", "thumbnail") and isinstance(x, str):
                    (smaa if k == "thumbnail" else fundet).append(x)
                elif k not in ("user", "topComments") and isinstance(x, (dict, list)):
                    gaa(x, dybde + 1)
        elif isinstance(v, list):
            for x in v[:10]:
                gaa(x, dybde + 1)
    gaa(o)
    ud = {}
    for u in fundet + smaa:  # den store udgave først, så plakaten kan læses
        d = urllib.parse.urlparse(u)
        if d.scheme == "https" and (d.hostname or "").endswith(".fbcdn.net"):
            ud.setdefault(d.path.rsplit("/", 1)[-1], u)  # samme billede i flere størrelser tæller én gang
    return list(ud.values())[:BILLEDER_PR_OPSLAG]


def hent_billeder(opslag):
    """[(opslagets id, billedtype, base64)]. Et billede, der ikke kan hentes, springes over."""
    ud, i_alt = [], 0
    for o in opslag:
        for u in o["billeder"]:
            try:
                with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=30) as r:
                    art = r.headers.get_content_type()
                    data = r.read(MAX_BILLEDE + 1)
            except (OSError, ValueError) as e:
                print(f"billede sprunget over ({type(e).__name__})")
                continue
            if art not in ("image/jpeg", "image/png", "image/webp") or len(data) > MAX_BILLEDE:
                continue
            if i_alt + len(data) > MAX_BILLEDER_I_ALT:
                return ud
            i_alt += len(data)
            ud.append((o["id"], art, base64.b64encode(data).decode()))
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
Spring over: køb og salg, bortløbne dyr, spørgsmål, debat, nyheder uden arrangement, almindelige åbningstider,
og alt hvor datoen ikke kan bestemmes. Regn relative datoer ("i morgen", "på lørdag") ud fra hvornår opslaget blev slået op.
Mange opslag har en plakat som billede: læs den, for datoer og klokkeslæt står ofte kun dér. Billederne følger efter opslagene,
hver med id'et på det opslag, det hører til. Brug kun tekst på billedet, og gæt aldrig ud fra selve motivet.
Kalenderen er kun for særlige ting. Almindelige åbningstider hører ikke til i den, og det gør en liste over caféens (Askø-Krukken)
eller købmandens åbningsdage i en periode heller ikke. Eneste undtagelse: holder et sted ekstraordinært åbent på en særlig dag,
hvor der normalt er lukket (fx en time juleaftensdag, nytårsaften eller en helligdag), så tag det med og sæt "saerligt_aabent": true.
Er du i tvivl, så spring det over. Sker der noget særligt (fx gløgg og æbleskiver, smagning, musik), er det et almindeligt arrangement.
Nævner et opslag flere datoer, så lav et arrangement for hver eneste dato med samme id, også datoerne på plakaten.
Kig også i kommentarerne: er det aflyst, så sæt "aflyst": true.
Er det flyttet, så skriv både den gamle dato med "aflyst": true og den nye dato som et arrangement for sig.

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
  "aflyst": false,
  "saerligt_aabent": false
}}]}}

Titlen er højst 6 ord og siger konkret, hvad der sker og gerne hvor, fx "Gløgg og æbleskiver på Krukken" eller
"Julebanko i forsamlingshuset". Det hedder "på Krukken", ikke "i Krukken", og hele navnet skrives altid "Askø-Krukken" med bindestreg. Undgå tomme titler som "Åbent hus", "Åbent på øen" eller "Arrangement", og skriv ingen datoer i titlen.
Find stedet i opslaget, kommentarerne, "ekstra", gruppens navn (Askø Købmandshandel = købmanden) eller i "slaaet_op_af",
når det er en forretning eller forening (fx Askø-Krukken = caféen Krukken). Skriv aldrig privatpersoners navne.
"sted" er et konkret sted (fx "Askø-Krukken", "Købmanden", "Forsamlingshuset"), ikke bare "Askø og Lilleø"; ellers null. "kort" er én almindelig sætning på højst 110 tegn.
På engelsk skrives klokkeslæt som "1 to 5 pm", på dansk og tysk som "13 til 17" / "13 bis 17 Uhr". Skriv naturligt og nøgternt,
som en nabo ville sige det. Ingen reklamesprog, ingen udråbstegn, ingen tankestreger, ingen emojis, ingen personnavne.
Opfind intet, der ikke står i opslaget. Tyske tekster bruger "du".

Opslag:
{opslag}"""


def spoerg_model(opslag, billeder, idag):
    rene = [{k: v for k, v in o.items() if k != "billeder"} for o in opslag]
    dele = [{"text": PROMPT.format(idag=idag, opslag=json.dumps(rene, ensure_ascii=False))}]
    for opslag_id, art, data in billeder:
        dele += [{"text": f"Billede fra opslaget {opslag_id}:"}, {"inline_data": {"mime_type": art, "data": data}}]
    krop = {"contents": [{"parts": dele}],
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
    if billeder:
        print("prøver igen uden billeder")
        return spoerg_model(opslag, [], idag)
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


# Caféen skrives altid med bindestreg, også når opslaget ikke gør det.
KRUKKEN = re.compile(r"\baskø[\s\-–]*krukken", re.I)


def tekst3(v, maks):
    if not isinstance(v, dict):
        return None
    ud = {k: KRUKKEN.sub("Askø-Krukken", str(v.get(k) or "")).strip()[:maks] for k in ("da", "en", "de")}
    if not ud["da"]:
        return None
    for k in ("en", "de"):
        ud[k] = ud[k] or ud["da"]
    return ud


# Sikkerhedsnet mod åbningstider. "Åbent hus" er et rigtigt arrangement.
AABNINGSTID = re.compile(r"^((ekstra|særlige?|vinter|jule|ferie)[ -]?)?(åben(?!t? (hus|værksted|atelier|have))|åbningstid|åbningsdag)", re.I)


def er_aabningstid(a):
    titel = a["titel"]["da"]
    return bool(AABNINGSTID.match(titel) or re.search(r"\b(har|holder)( \w+)? åbent\b(?! hus)", titel, re.I))


def uden_aabningstider(nye):
    """Behold kun en åbningstid, når modellen kalder den ekstraordinær, og opslaget ikke er en liste med flere åbningsdage."""
    dage = {}
    for a in nye:
        if er_aabningstid(a):
            dage.setdefault(a["link"], set()).add(a["dato"])
    ud = [a for a in nye if not er_aabningstid(a) or (a["saerligt_aabent"] and len(dage[a["link"]]) == 1)]
    return [{k: v for k, v in a.items() if k != "saerligt_aabent"} for a in ud]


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
            "saerligt_aabent": a.get("saerligt_aabent") is True,
            "link": a["id"],
        })
    return uden_aabningstider(ud)


def opslags_nr(link):
    # Samme opslag kan hedde både /permalink/123/ og /posts/123.
    tal = re.findall(r"\d+", urllib.parse.urlparse(link).path)
    return tal[-1] if tal else link


def flet(gamle, nye, idag):
    # Et arrangement, der først er fundet, forsvinder aldrig, bare fordi modellen overser det en dag: det rettes kun,
    # når modellen melder samme opslag og dato igen (fx aflyst eller nyt klokkeslæt), og ryger ud, når dagen er gået.
    fundet = {(opslags_nr(a["link"]), a["dato"]) for a in nye}
    alle = [a for a in gamle if (opslags_nr(a["link"]), a["dato"]) not in fundet] + nye
    alle = [a for a in alle if dato(a.get("slut") or a["dato"]) and dato(a.get("slut") or a["dato"]) >= idag]
    unikke = {(opslags_nr(a["link"]), a["dato"], a["tid"]): a for a in alle}
    return sorted(unikke.values(), key=lambda a: (a["dato"], a["tid"] or "", a["titel"]["da"]))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--opslag", help="brug gemte Apify-data i stedet for at hente")
    p.add_argument("--svar", help="brug gemt modelsvar i stedet for at spørge")
    p.add_argument("--bred", action="store_true", help="læs fem uger tilbage")
    args = p.parse_args()
    idag = dt.datetime.now(TZ).date()

    raa = json.loads(pathlib.Path(args.opslag).read_text()) if args.opslag else hent_opslag(BRED if args.bred or idag.weekday() == 0 else NAT)
    opslag = forenkl(raa)
    print(f"{len(raa)} opslag hentet, {len(opslag)} med tekst eller billede")
    fundne = {"arrangementer": []}
    if opslag:
        fundne = json.loads(pathlib.Path(args.svar).read_text()) if args.svar else None
        if fundne is None:
            billeder = hent_billeder(opslag)
            print(f"{len(billeder)} billeder læst")
            fundne = spoerg_model(opslag, billeder, idag.isoformat())
    sete = {o["id"] for o in opslag}
    nye = rens(fundne.get("arrangementer") or [], sete)
    for a in nye:
        print(" ", a["dato"], a["tid"] or "", a["titel"]["da"], "(AFLYST)" if a["aflyst"] else "")

    gamle = json.loads(FIL.read_text())["arrangementer"] if FIL.exists() else []
    resultat = {"arrangementer": flet(gamle, nye, idag)}
    ny_tekst = json.dumps(resultat, ensure_ascii=False, indent=1) + "\n"
    if not FIL.exists() or FIL.read_text() != ny_tekst:
        FIL.write_text(ny_tekst)
        print(f"data/kalender.json opdateret: {len(resultat['arrangementer'])} arrangementer")
    else:
        print("ingen ændringer")


if __name__ == "__main__":
    main()
