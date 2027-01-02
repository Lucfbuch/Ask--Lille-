"""Henter nye opslag fra øernes åbne Facebook-grupper og Askø-Krukkens side (via Apify), lader en
sprogmodel (Google Gemini, gratis-niveauet) finde arrangementerne og skriver data/kalender.json.
Bagefter skriver skriv_html.py dem direkte ind i kalender.html på da/en/de.

Mange arrangementer står kun på en plakat, så opslagenes billeder sendes med til modellen.
Er der oprettet en rigtig Facebook-begivenhed, hentes dens dato, tid og sted for sig (se hent_begivenheder).

Køres hver nat af .github/workflows/kalender.yml. Kræver:
  APIFY_TOKEN   (repo-hemmelighed fra Lucas' gratis Apify-konto)
  GEMINI_API_KEY (repo-hemmelighed, gratis nøgle fra aistudio.google.com)

Lokalt kan man prøve uden netværk:
  python3 kalender-robot/hent.py --opslag fil.json --svar fil.json
--bred læser fem uger tilbage i stedet for fem dage (sker selv hver mandag).
"""
import argparse, base64, datetime as dt, json, os, pathlib, re, sys, time, urllib.error, urllib.parse, urllib.request
from zoneinfo import ZoneInfo

from skriv_html import skriv

GRUPPER = [
    "https://www.facebook.com/groups/41350540776",        # Askø & Lilleø
    "https://www.facebook.com/groups/2340616252724182",   # Askø Købmandshandel
]
# Grundejerforeningen (ASG) hentes for sig, så dens få opslag ikke bliver klemt ud af de travle grupper.
ASG_GRUPPE = "https://www.facebook.com/groups/askoestrandviggrundejerforening"
KRUKKENS_SIDE = "https://www.facebook.com/Askoe.Krukken/"
# Holder forbruget under Apifys gratis 5 dollar om måneden. Målt i dec 2026: ca. 0,7 cent pr. opslag og 1,3 cent pr.
# begivenhed. Rammes alle lofter hver gang, er opslagene ca. 4,4 dollar i en måned med fem mandage, og begivenheder
# hentes kun, når nogen lige har oprettet eller delt en. Hver nat læses kun de nyeste opslag, og om mandagen læses fem
# uger tilbage, så arrangementer, der er slået op i god tid, også kommer med, og aflysninger i ældre opslag bliver set.
NAT = {"dage": 5, "pr_gruppe": 8, "i_alt": 8, "asg_dage": 3, "asg": 3, "side_dage": 2, "side": 2, "begivenhed_dage": 3}
BRED = {"dage": 35, "pr_gruppe": 25, "i_alt": 45, "asg_dage": 35, "asg": 8, "side_dage": 35, "side": 6, "begivenhed_dage": 35}
BEGIVENHEDER_PR_GRUPPE = 4  # Facebook viser også de overståede, og de koster det samme
BEGIVENHEDER_I_ALT = 8
# Billeder sendes direkte med i spørgsmålet; Gemini tager højst 20 MB i alt.
BILLEDER_PR_OPSLAG = 3
MAX_BILLEDE = 3_000_000
MAX_BILLEDER_I_ALT = 12_000_000
AKTOR_GRUPPER = "apify~facebook-groups-scraper"
AKTOR_SIDER = "apify~facebook-posts-scraper"  # gruppe-aktøren kan ikke læse sider
AKTOR_BEGIVENHEDER = "apify~facebook-events-scraper"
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
    def grupper(urls, dage, pr_gruppe, i_alt):
        return koer_apify(AKTOR_GRUPPER, {
            "startUrls": [{"url": u} for u in urls],
            "resultsLimit": pr_gruppe,
            "viewOption": "CHRONOLOGICAL",
            "onlyPostsNewerThan": f"{dage} days",
        }, i_alt)

    def krukken():
        return koer_apify(AKTOR_SIDER, {
            "startUrls": [{"url": KRUKKENS_SIDE}],
            "resultsLimit": omfang["side"],
            "onlyPostsNewerThan": f"{omfang['side_dage']} days",
        }, omfang["side"])

    opslag = grupper(GRUPPER, omfang["dage"], omfang["pr_gruppe"], omfang["i_alt"])
    # De store grupper skal med, selv om en af de andre kilder driller.
    for navn, hent in (("grundejerforeningens gruppe", lambda: grupper([ASG_GRUPPE], omfang["asg_dage"], omfang["asg"], omfang["asg"])),
                       ("Askø-Krukkens side", krukken),
                       ("Facebook-begivenheder", lambda: hent_begivenheder(opslag, omfang["begivenhed_dage"]))):
        try:
            nye = hent()
            print(f"{len(nye)} fra {navn}")
            opslag += nye
        except (RuntimeError, OSError, ValueError, KeyError) as e:
            print(f"::warning::{navn} kunne ikke læses: {e}")
    return opslag


def er_begivenhedsopslag(o):
    """Opretter man en begivenhed i en gruppe, får vi kun et opslag uden tekst og med forsidebilledet: hverken
    titel, dato eller link. Billedet har så en anden type end et almindeligt foto."""
    return not (o.get("text") or "").strip() and any(
        isinstance(b, dict) and b.get("__typename") == "ProfilePicAttachmentMedia" for b in o.get("attachments") or [])


def begivenheds_links(opslag, dage):
    """De Facebook-sider, hvor opslagenes begivenheder kan læses: begivenheden selv, når der er et link til den,
    ellers listen over gruppens begivenheder."""
    fra = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=dage)).isoformat()
    links = {}
    for o in opslag:
        if (o.get("time") or "") < fra:
            continue
        for nr in re.findall(r"facebook\.com/events/(\d{8,})", json.dumps([o.get(f) for f in ("text", "link", "attachments", "sharedPost")])):
            links[f"https://www.facebook.com/events/{nr}"] = 1
        gruppe = str(o.get("facebookUrl") or o.get("inputUrl") or "").split("?")[0].rstrip("/")
        if er_begivenhedsopslag(o) and gruppe.startswith("https://www.facebook.com/groups/"):
            links[gruppe + "/events"] = 1
    return list(links)


def hent_begivenheder(opslag, dage):
    links = begivenheds_links(opslag, dage)
    if not links:
        return []
    fundet = koer_apify(AKTOR_BEGIVENHEDER, {"startUrls": links, "maxEvents": BEGIVENHEDER_PR_GRUPPE}, BEGIVENHEDER_I_ALT)
    return [b for b in fundet if b.get("utcStartDate") and not b.get("isPast")]


def begivenheds_tid(b):
    """Dato og klokkeslæt i dansk tid. Længden står som fx "3 hr", "2 hr 30 min" eller "2 days"."""
    start = dt.datetime.fromisoformat(b["utcStartDate"].replace("Z", "+00:00"))
    laengde = {enhed: int(tal) for tal, enhed in re.findall(r"(\d+)\s*(day|hr|min)", b.get("duration") or "")}
    slut = start + dt.timedelta(days=laengde.get("day", 0), hours=laengde.get("hr", 0), minutes=laengde.get("min", 0))
    start, slut = start.astimezone(TZ), slut.astimezone(TZ)
    # En fest til kl. 2 om natten er stadig én dag.
    flere_dage = (slut - dt.timedelta(hours=6)).date() > start.date()
    return {"dato": start.date().isoformat(), "slut": slut.date().isoformat() if flere_dage else None,
            "tid": start.strftime("%H:%M"), "sluttid": slut.strftime("%H:%M") if slut > start and not flere_dage else None}


def koer_apify(aktoer, indhold, maks):
    token = os.environ["APIFY_TOKEN"]
    auth = {"Authorization": f"Bearer {token}"}
    run = http(f"https://api.apify.com/v2/acts/{aktoer}/runs?maxItems={maks}", indhold, auth)["data"]
    for _ in range(40):  # højst ca. 20 minutter
        if run["status"] in ("SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"):
            break
        run = http(f"https://api.apify.com/v2/actor-runs/{run['id']}?waitForFinish=30", headers=auth, timeout=60)["data"]
        time.sleep(1)
    if run["status"] != "SUCCEEDED":
        raise RuntimeError(f"Apify-kørslen {aktoer} endte som {run['status']}")
    return http(f"https://api.apify.com/v2/datasets/{run['defaultDatasetId']}/items?clean=true&format=json",
                headers=auth)


def forenkl(opslag):
    ud = []
    for o in opslag:
        if o.get("utcStartDate"):
            ud.append(forenkl_begivenhed(o))
            continue
        if er_begivenhedsopslag(o):
            continue  # selve begivenheden er hentet for sig
        url = o.get("url") or o.get("postUrl") or ""
        # Opslag på en side: linket med tal er det samme hver gang, "pfbid"-linket kan skifte.
        if "/groups/" not in url and str(o.get("topLevelUrl") or "").startswith("https://www.facebook.com/"):
            url = o["topLevelUrl"]
        tekst = (o.get("text") or "").strip()
        billeder = billed_links(o)
        if not url.startswith("https://www.facebook.com/") or not (tekst or billeder):
            continue
        kommentarer = [k.get("text", "").strip() for k in (o.get("topComments") or []) if k.get("text")]
        ud.append({
            "id": url,
            "gruppe": o.get("groupTitle") or o.get("pageName") or "",
            # Hvem der slog op (fx en café eller købmanden) og evt. delt opslag/sted giver modellen konteksten.
            "slaaet_op_af": ((o.get("user") or {}).get("name") or "")[:80],
            "ekstra": ekstra_tekst(o),
            "slaaet_op": o.get("time") or "",
            "slaaet_op_ugedag": UGEDAGE[slaaet.weekday()] if (slaaet := slaaet_op_dag(o.get("time"))) else "",
            "tekst": tekst[:2500],
            "kommentarer": [k[:300] for k in kommentarer[:8]],
            "billeder": billeder,
        })
    return ud


def forenkl_begivenhed(b):
    tid = begivenheds_tid(b)
    sted = b.get("location") or {}
    return {
        "id": f"https://www.facebook.com/events/{b['id']}/",
        "begivenhed": {**tid, "aflyst": bool(b.get("isCanceled"))},
        "slaaet_op": "",
        "titel": (b.get("name") or "")[:200],
        "sted": (sted.get("name") or b.get("address") or "")[:200],
        "tekst": (b.get("description") or "")[:2500],
        "billeder": [],
    }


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
I dag er det {idag} (dansk tid). Nedenfor står nye opslag fra øernes Facebook-grupper og fra caféen Askø-Krukkens egen side som JSON.

Find de opslag, der annoncerer et arrangement med en bestemt dato, som folk på eller omkring øerne kan komme til:
fx fællesspisning, koncert, foredrag, loppemarked, generalforsamling, gudstjeneste, café-dag, banko, arbejdsdag, udflugt.
Spring over: køb og salg, bortløbne dyr, spørgsmål, debat, nyheder uden arrangement, almindelige åbningstider (undtagen Askø-Krukkens, se nedenfor),
og alt hvor datoen ikke kan bestemmes. Regn relative datoer ("i morgen", "på lørdag") ud fra, hvornår opslaget
blev slået op ("slaaet_op" og "slaaet_op_ugedag"), aldrig ud fra i dag. En ugedag uden dato er den første af slagsen efter opslaget,
også selv om den dag for længst er gået. Flyt den aldrig til en senere uge.
Mange opslag har en plakat som billede: læs den, for datoer og klokkeslæt står ofte kun dér. Billederne følger efter opslagene,
hver med id'et på det opslag, det hører til. Brug kun tekst på billedet, og gæt aldrig ud fra selve motivet.
Åbningstider: Caféen Askø-Krukkens åbningsdage SKAL med. Lav ét arrangement for hver dag, caféen skriver, den har åbent (også "i dag"
og "i morgen"), med titlen "Åbent på Askø-Krukken", "sted" "Askø-Krukken" og åbningstiden i "tid" og "sluttid". Er der ingen klokkeslæt, så skriv null.
Serverer de noget bestemt den dag (fx gløgg og æbleskiver eller tapas), så skriv det i "kort", men lad titlen være den samme.
Er der åbent hver dag med samme tid i mere end en uge, så lav ét arrangement med "slut" i stedet. Skriver de kun faste ugedage uden
bestemte datoer eller slutdato, så spring det over. Lukker de på en dag, hvor de ellers havde skrevet åbent, så sæt "aflyst": true for den dato.
Har Krukken et særligt arrangement med sit eget tidspunkt (fx koncert), er det et arrangement for sig med sin egen titel.
Alle andre steders almindelige åbningstider (fx købmandens) hører ikke til i kalenderen. Eneste undtagelse: holder et sted ekstraordinært
åbent på en særlig dag, hvor der normalt er lukket (fx en time juleaftensdag, nytårsaften eller en helligdag), så tag det med og sæt
"saerligt_aabent": true og en titel som "Købmanden har åbent juleaftensdag" / "The grocery store is open on Christmas Eve" /
"Der Kaufmann hat an Heiligabend geöffnet". Er du i tvivl, så spring det over.
Har et punkt feltet "begivenhed", er det en rigtig Facebook-begivenhed. Dato, tid og aflysning er sikre: brug dem præcis, og lav
ét arrangement. Tag den med, hvis den foregår på eller omkring øerne. ASG er Askø Strandvig Grundejerforening, og ASV er Askø
Strandvig Vandværk: skriv det ud, så alle forstår titlen, fx "Generalforsamling i grundejerforeningen og vandværket".
Nævner et opslag flere datoer, så lav et arrangement for hver eneste dato med samme id, også datoerne på plakaten.
Kig også i kommentarerne: er det aflyst, så sæt "aflyst": true.
Er det flyttet, så skriv både den gamle dato med "aflyst": true og den nye dato som et arrangement for sig.

Svar KUN med JSON i denne form:
{{"arrangementer": [{{
  "id": "opslagets id præcis som givet",
  "datotekst": "de ord i opslaget eller på plakaten, der siger hvilken dag det er, ordret, med dato hvis den står der, men uden klokkeslæt, fx 'på lørdag' eller 'lørdag d. 2. januar'",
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

Titlen er højst 6 ord og siger konkret, hvad der sker og gerne hvor, fx "Koncert på Askø-Krukken" eller
"Julebanko i forsamlingshuset". Det hedder "på Krukken", ikke "i Krukken", og hele navnet skrives altid "Askø-Krukken" med bindestreg. Undgå tomme titler som "Åbent hus", "Åbent på øen" eller "Arrangement", og skriv ingen datoer i titlen.
Find stedet i opslaget, kommentarerne, "ekstra", gruppens navn (Askø Købmandshandel = købmanden) eller i "slaaet_op_af",
når det er en forretning eller forening (fx Askø-Krukken = caféen Krukken). Skriv aldrig privatpersoners navne.
"sted" er et konkret sted (fx "Askø-Krukken", "Købmanden", "Forsamlingshuset"), ikke bare "Askø og Lilleø"; ellers null. "kort" er én almindelig sætning på højst 110 tegn og
gentager ikke klokkeslættet, for det står allerede ved siden af (fx bare "Caféen har åbent.").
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


UGEDAGE = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"]
MAANEDER = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"]
KUN_UGEDAG = re.compile(r"(?:(?:nu|her|på|førstkommende|kommende|denne)\s+)*(" + "|".join(UGEDAGE) + r")", re.I)


def slaaet_op_dag(s):
    """Den danske dag, et opslag blev slået op (Facebook giver tiden i UTC)."""
    try:
        return dt.datetime.fromisoformat(str(s).replace("Z", "+00:00")).astimezone(TZ).date()
    except ValueError:
        return None


def ret_ugedag(d, datotekst, opslag):
    """Står der kun en ugedag ("på lørdag"), er det den første efter opslaget. Modellen har flyttet den til en senere
    uge (Krukkens gløgg 19. dec 2026 blev til 2. jan), så den dato regnes ud her og ikke af modellen."""
    m = KUN_UGEDAG.fullmatch(re.sub(r"[\s,.!:]+", " ", str(datotekst or "")).strip())
    slaaet = slaaet_op_dag(opslag.get("slaaet_op"))
    if not m or not slaaet:
        return d
    # Nævner opslaget selv modellens dato ("d. 2. jan", "2/1"), har modellen bare glemt den i "datotekst".
    if re.search(rf"(?<!\d)0?{d.day}(?:\.\s*|\s*/\s*|\s+)(?:0?{d.month}(?!\d)|{MAANEDER[d.month - 1]})|\b(?:d\.|den)\s*0?{d.day}(?!\d)",
                 opslag.get("tekst") or "", re.I):
        return d
    frem = (UGEDAGE.index(m[1].lower()) - slaaet.weekday()) % 7
    if not frem and (d - slaaet).days in (0, 7):
        return d  # "lørdag" skrevet på en lørdag kan være begge dele
    return slaaet + dt.timedelta(days=frem)


def klokke(v):
    if isinstance(v, str) and len(v) == 5 and v[2] == ":" and v[:2].isdigit() and v[3:].isdigit():
        return v
    return None


# Caféen skrives altid med bindestreg, også når opslaget ikke gør det.
KRUKKEN = re.compile(r"\baskø[\s\-–]*krukken", re.I)


def tekst3(v, maks):
    if isinstance(v, str):  # modellen skriver nogle gange et stednavn som ren tekst i stedet for på tre sprog
        v = {"da": v if v.strip().lower() not in ("null", "none") else ""}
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


def paa_krukken(a):
    return "krukken" in (a["sted"] or a["titel"])["da"].lower()


# Fast titel, så den er ens hver dag og god på alle tre sprog.
KRUKKEN_AABEN = {"da": "Åbent på Askø-Krukken", "en": "Askø-Krukken is open", "de": "Askø-Krukken hat geöffnet"}


def uden_aabningstider(nye):
    """Askø-Krukkens åbningstider skal med (Lucas, 22. dec 2026). Andre steder: behold kun en åbningstid, når modellen kalder den ekstraordinær, og opslaget ikke er en liste med flere åbningsdage."""
    dage = {}
    for a in nye:
        if er_aabningstid(a):
            dage.setdefault(a["link"], set()).add(a["dato"])
    ud = [a for a in nye if not er_aabningstid(a) or paa_krukken(a) or (a["saerligt_aabent"] and len(dage[a["link"]]) == 1)]
    for a in ud:
        if er_aabningstid(a) and paa_krukken(a):
            a["titel"] = dict(KRUKKEN_AABEN)
    return [{k: v for k, v in a.items() if k != "saerligt_aabent"} for a in ud]


def rens(fundne, opslag):
    slaaet_op = {o["id"]: o["slaaet_op"] for o in opslag}
    efter_id = {o["id"]: o for o in opslag}
    begivenheder = {o["id"]: o["begivenhed"] for o in opslag if o.get("begivenhed")}
    # Har begivenheden ingen beskrivelse, ville den korte tekst bare gentage titlen.
    uden_tekst = {o["id"] for o in opslag if o.get("begivenhed") and not o["tekst"]}
    ud = []
    for a in fundne:
        a = {**a, **begivenheder.get(a.get("id"), {})}  # Facebooks egne tider vinder over modellens
        d = dato(a.get("dato"))
        titel = tekst3(a.get("titel"), 70)
        if a.get("id") not in slaaet_op or not d or not titel:
            continue
        if a["id"] not in begivenheder:
            rigtig = ret_ugedag(d, a.get("datotekst"), efter_id[a["id"]])
            print(f"  dato: {a.get('datotekst')!r} i opslag fra {slaaet_op[a['id']][:10]} -> {rigtig}"
                  + (f" (modellen sagde {d})" if rigtig != d else ""))
            if rigtig != d:
                a["slut"], d = None, rigtig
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
            "kort": None if a["id"] in uden_tekst else tekst3(a.get("kort"), 140),
            "aflyst": bool(a.get("aflyst")),
            "saerligt_aabent": a.get("saerligt_aabent") is True,
            "link": a["id"],
            "slaaet_op": slaaet_op[a["id"]],
        })
    return uden_aabningstider(ud)


def opslags_nr(link):
    # Samme opslag kan hedde både /permalink/123/ og /posts/123. Tal inde i et "pfbid"-link tæller ikke.
    tal = re.findall(r"(?<=/)\d+(?=/|$)", urllib.parse.urlparse(link).path)
    return tal[-1] if tal else link


def saml_krukken(alle):
    """Krukken skriver ofte de samme åbningsdage flere steder. Vis hver dag én gang: det nyeste opslag gælder,
    og mangler det klokkeslættet, tages det fra det ældre."""
    ud, dage = [], {}
    for a in sorted(alle, key=lambda a: a.get("slaaet_op") or "", reverse=True):
        if not (paa_krukken(a) and er_aabningstid(a)):
            ud.append(a)
        elif a["dato"] not in dage:
            dage[a["dato"]] = a = dict(a)
            ud.append(a)
        else:
            nyest = dage[a["dato"]]
            if not nyest["tid"]:
                nyest["tid"], nyest["sluttid"] = a["tid"], a["sluttid"]
            nyest["kort"] = nyest["kort"] or a["kort"]
    return ud


# Ord, der ikke siger noget om, hvilket arrangement det er.
FYLDORD = {"askø", "lilleø", "øen", "øerne", "kirke", "kirken", "forsamlingshuset", "krukken", "købmanden", "havnen",
           "skolen", "med", "for", "hos", "ved", "til", "fra", "den", "det", "der", "som", "stor", "store", "årets"}


def noegleord(a):
    return {o for o in re.findall(r"[a-zæøå]{4,}", a["titel"]["da"].lower()) if o not in FYLDORD}


def samme_titel(a, b):
    """Handler de to titler om det samme? Alle ordene i den korteste skal gå igen i den anden, så "Julegudstjeneste
    i Askø Kirke" og "Gudstjeneste" er ens, men generalforsamlingen i digelaget og den i beboerforeningen er to ting."""
    kort, lang = sorted((noegleord(a), noegleord(b)), key=len)
    ens = lambda x, y: x == y or (min(len(x), len(y)) >= 6 and (x.endswith(y) or y.endswith(x)))
    return bool(kort) and all(any(ens(x, y) for y in lang) for x in kort)


def sted_navn(a):
    return re.sub(r"[^a-zæøå]", "", a["sted"]["da"].lower()) if a["sted"] else ""


def samme_arrangement(a, b):
    """Er det samme arrangement, slået op to gange (i to grupper eller som en påmindelse)?"""
    if a["dato"] != b["dato"] or (a.get("slut") or a["dato"]) != (b.get("slut") or b["dato"]):
        return False
    sa, sb = sted_navn(a), sted_navn(b)
    if a["tid"] and a["tid"] == b["tid"] and sa and sa == sb:
        return True  # samme sted på samme klokkeslæt
    tid_passer = not a["tid"] or not b["tid"] or a["tid"] == b["tid"]
    sted_passer = not sa or not sb or sa in sb or sb in sa
    return tid_passer and sted_passer and samme_titel(a, b)


def saml_ens(alle):
    """Det samme arrangement bliver tit slået op flere gange. Vis det én gang: det nyeste opslag gælder,
    og mangler det klokkeslæt, sted eller tekst, tages det fra det ældre."""
    ud = []
    for a in sorted(alle, key=lambda a: a.get("slaaet_op") or "", reverse=True):
        nyest = next((n for n in ud if samme_arrangement(n, a)), None)
        if nyest is None:
            ud.append(dict(a))
            continue
        if not nyest["tid"]:
            nyest["tid"], nyest["sluttid"] = a["tid"], a["sluttid"]
        elif not nyest["sluttid"] and nyest["tid"] == a["tid"]:
            nyest["sluttid"] = a["sluttid"]
        nyest["sted"] = nyest["sted"] or a["sted"]
        nyest["kort"] = nyest["kort"] or a["kort"]
    return ud


def flet(gamle, nye, idag):
    nye = [dict(a) for a in nye]
    for a in nye:  # et klokkeslæt, der er hentet fra et andet opslag, må ikke gå tabt, når det nyeste læses igen
        if paa_krukken(a) and er_aabningstid(a) and not a["tid"]:
            for g in gamle:
                if g["dato"] == a["dato"] and paa_krukken(g) and er_aabningstid(g) and g["tid"]:
                    a["tid"], a["sluttid"] = g["tid"], g["sluttid"]
    # Har modellen denne gang glemt stedet, beholdes det, der blev fundet før i samme opslag.
    steder = {(opslags_nr(g["link"]), g["dato"]): g["sted"] for g in gamle if g["sted"]}
    for a in nye:
        a["sted"] = a["sted"] or steder.get((opslags_nr(a["link"]), a["dato"]))
    # Et arrangement, der først er fundet, forsvinder aldrig, bare fordi modellen overser det en dag: det rettes kun,
    # når modellen melder samme opslag og dato igen (fx aflyst eller nyt klokkeslæt), og ryger ud, når dagen er gået.
    fundet = {(opslags_nr(a["link"]), a["dato"]) for a in nye}
    # En Facebook-begivenhed har kun én dato. Er den flyttet, skal den gamle dato væk.
    begivenheder = {a["link"] for a in nye if "/events/" in a["link"]}
    alle = [a for a in gamle if (opslags_nr(a["link"]), a["dato"]) not in fundet and a["link"] not in begivenheder] + nye
    alle = [a for a in alle if dato(a.get("slut") or a["dato"]) and dato(a.get("slut") or a["dato"]) >= idag]
    unikke = {(opslags_nr(a["link"]), a["dato"], a["tid"]): a for a in saml_ens(saml_krukken(alle))}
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
    nye = rens(fundne.get("arrangementer") or [], opslag)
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
    print("sider rettet:", ", ".join(skriv(idag)) or "ingen")


if __name__ == "__main__":
    main()
