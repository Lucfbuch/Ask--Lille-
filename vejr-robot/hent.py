"""Henter DMI's prognose for Askø og gemmer den i data/lige-nu.json.

Siden viser selv tallene for den time, gæsten er på siden (script.js, "Lige nu på Askø").
Derfor gør det ikke noget, at GitHub sommetider starter robotten et par timer for sent.
DMI's data er gratis (CC BY 4.0) og kræver ingen nøgle.
"""
import json
import math
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import quote

API = "https://opendataapi.dmi.dk/v1/forecastedr/collections/"
UD = Path(__file__).resolve().parent.parent / "data" / "lige-nu.json"
TIMER = 54

# Vejret måles på øen, vandet ud for kysten (modellens nærmeste punkt i havet).
VEJR = ("harmonie_dini_sf", "11.49 54.89", ["temperature-2m", "wind-speed-10m", "wind-dir-10m", "gust-wind-speed-10m",
         "fraction-of-cloud-cover", "total-precipitation", "total-snowfall-rate-water-equivalent", "visibility"])
VAND = ("dkss_idw", "11.50 54.88", ["water-temperature", "sea-mean-deviation"])


def hent(samling, punkt, felter):
    url = (f"{API}{samling}/position?coords={quote(f'POINT({punkt})')}&crs=crs84"
           f"&parameter-name={','.join(felter)}&f=GeoJSON")
    for forsoeg in range(6):
        try:
            with urllib.request.urlopen(url, timeout=60) as svar:
                data = json.load(svar)
            break
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as fejl:
            if isinstance(fejl, urllib.error.HTTPError) and fejl.code < 500 and fejl.code != 429:
                raise
            if forsoeg == 5:
                raise
            print(f"{samling}: {fejl}. Prøver igen.")
            time.sleep(20 * (forsoeg + 1))
    return {f["properties"]["step"][:13]: f["properties"] for f in data["features"]}


def tal(raekke, felt, mindst, hoejst):
    v = raekke.get(felt)
    if v is None or not math.isfinite(v) or not mindst <= v <= hoejst:
        return None
    return v


def himmel(nu, naeste):
    """Ét ord om himlen, som script.js har en tegning til.

    DMI's nedbør er lagt sammen siden prognosens start (også feltet, der hedder "rate"),
    så timens nedbør i mm er forskellen til næste time.
    """
    def i_timen(felt):
        foer, efter = tal(nu, felt, 0, 1000), tal(naeste, felt, 0, 1000)
        return 0 if foer is None or efter is None else max(0, efter - foer)

    skyer = tal(nu, "fraction-of-cloud-cover", 0, 1.01)
    ialt = i_timen("total-precipitation")
    sne = min(ialt, i_timen("total-snowfall-rate-water-equivalent"))
    sigt = tal(nu, "visibility", 0, 1e6)
    if ialt >= 0.1:
        return "sne" if sne > 0.8 * ialt else "slud" if sne > 0.2 * ialt else "regn"
    if sigt is not None and sigt < 1000:
        return "taage"
    if skyer is None:
        return None
    return "klart" if skyer < 0.25 else "letskyet" if skyer < 0.7 else "skyet"


def main():
    vejr, vand = hent(*VEJR), hent(*VAND)
    nu = datetime.now(timezone.utc).replace(minute=0, second=0, microsecond=0)
    timer = {}
    for i in range(TIMER):
        t, t1 = ((nu + timedelta(hours=n)).strftime("%Y-%m-%dT%H") for n in (i, i + 1))
        a, b = vejr.get(t, {}), vand.get(t, {})
        luft = tal(a, "temperature-2m", 230, 320)
        vind = tal(a, "wind-speed-10m", 0, 70)
        retning = tal(a, "wind-dir-10m", 0, 360)
        if luft is None or vind is None or retning is None:
            continue
        stoed = tal(a, "gust-wind-speed-10m", 0, 100)
        hav = tal(b, "water-temperature", -3, 35)
        stand = tal(b, "sea-mean-deviation", -4, 4)
        timer[t] = {
            "luft": round(luft - 273.15, 1),
            "himmel": himmel(a, vejr.get(t1, {})),
            "vind": round(vind, 1),
            "retning": round(retning),
            "stoed": None if stoed is None else round(stoed, 1),
            "hav": None if hav is None else round(hav, 1),
            "vandstand": None if stand is None else round(stand * 100),
        }
    if len(timer) < 12:
        sys.exit(f"Kun {len(timer)} timer fra DMI. Beholder de gamle tal.")
    UD.write_text(json.dumps({
        "kilde": "DMI, CC BY 4.0",
        "hentet": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "timer": timer,
    }, indent=1) + "\n", encoding="utf-8")
    print(f"Gemte {len(timer)} timer.")


if __name__ == "__main__":
    main()
