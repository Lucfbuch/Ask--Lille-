"""Vagthundens sortlistetjek: står vores adresser på en liste over farlige hjemmesider?

To slags kilder, alle gratis og uden nøgle:
  - Navneservere, der nægter at slå farlige sider op (Cloudflare og Quad9). De samler mange lister hver.
  - Åbne lister, som annonceblokkere og antivirus bygger på. HaGeZi samler et stort antal, bl.a. fra URLhaus.
Et træf meldes med det samme. En kilde, der ikke kan læses, meldes først efter DAGE_TAVS dage, for ellers
kunne tjekket holde op med at virke, uden at nogen opdagede det.

Google er ikke med: finder Google noget farligt, skriver Search Console selv til Lucas.
Antivirusfirmaernes egne lister (fx TotalAV) kan ikke slås op automatisk.
"""
import json, re, secrets, socket, struct, time, urllib.request
from datetime import date
from pathlib import Path

DOMAENER = ("askoe-lilleoe.dk", "visitaskoe.dk")  # den gamle adresse sender videre til den nye
HUSK = Path(__file__).resolve().parent / "sortlister.json"
DAGE_TAVS = 7
# navn: (adresse, hvor mange linjer der mindst skal være, før vi tror på listen)
LISTER = {
    "HaGeZi": ("https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/wildcard/tif-onlydomains.txt", 100000),
    "Phishing.Database": ("https://phish.co.za/latest/phishing-domains-ACTIVE.txt", 10000),
    "OpenPhish": ("https://raw.githubusercontent.com/openphish/public_feed/refs/heads/main/feed.txt", 20),
}
# navn: (navneserver, en prøveadresse, som den altid blokerer)
NAVNESERVERE = {
    "Cloudflare": ("1.1.1.2", "malware.testcategory.com"),
    "Quad9": ("9.9.9.9", "isitblocked.org"),
}
ALMINDELIG = "1.1.1.1"  # Cloudflares navneserver uden filter


def slaa_op(navn, server):
    """Giver (svarkode, [ip-adresser]) fra netop den navneserver."""
    nr = secrets.randbits(16)
    spoerg = struct.pack(">6H", nr, 0x0100, 1, 0, 0, 0) + b"".join(bytes([len(d)]) + d.encode() for d in navn.split(".")) + b"\0" + struct.pack(">2H", 1, 1)
    with socket.create_connection((server, 53), timeout=10) as s:
        s.sendall(struct.pack(">H", len(spoerg)) + spoerg)
        f = s.makefile("rb")
        svar = f.read(struct.unpack(">H", f.read(2))[0])
    if struct.unpack(">H", svar[:2])[0] != nr:
        raise ValueError("forkert svar")
    antal, plads, ip = struct.unpack(">H", svar[6:8])[0], len(spoerg), []
    for _ in range(antal):
        while svar[plads] and svar[plads] < 192:  # navnet foran hvert svar
            plads += svar[plads] + 1
        plads += 2 if svar[plads] else 1
        slags, _, _, laengde = struct.unpack(">2HIH", svar[plads:plads + 10])
        plads += 10
        if slags == 1:
            ip.append(".".join(map(str, svar[plads:plads + laengde])))
        plads += laengde
    return svar[3] & 15, ip


def blokeret(navn, server):
    """Sandt, når adressen findes, men navneserveren svarer, at den ikke gør (NXDOMAIN eller 0.0.0.0)."""
    for forsoeg in range(3):
        kode, ip = slaa_op(navn, server)
        if kode not in (0, 3):  # serveren har selv problemer
            raise ValueError(f"svarkode {kode}")
        if kode == 0 and ip and "0.0.0.0" not in ip:
            return False
        if not slaa_op(navn, ALMINDELIG)[1]:
            return False  # adressen findes slet ikke, så det er ikke en blokering
        time.sleep(2 * forsoeg)
    return True


def paa_listen(tekst, domaener):
    """De af domænerne, der står i teksten, selv eller med en underadresse. Linjerne er adresser eller hele links."""
    ens = "|".join(map(re.escape, domaener))
    return {m.lower() for m in re.findall(rf"^(?:https?://)?(?:[\w-]+\.)*({ens})(?=[:/?#\s]|$)", tekst, re.M | re.I)}


def tjek_sortlister(domaener=DOMAENER, gem=True):
    fejl, tavse = {}, {}

    def traef(domaene, kilde):
        fejl[f"sortliste:{kilde}:{domaene}"] = (f"{domaene} står på en sortliste hos {kilde}, så nogle besøgende kan få en advarsel "
                                                "eller slet ikke komme ind. Bed Claude om at finde årsagen og melde det som en fejl hos dem.")

    for kilde, (server, proeve) in NAVNESERVERE.items():
        try:
            if not blokeret(proeve, server):
                raise ValueError(f"blokerer ikke prøveadressen {proeve}")
            for d in domaener:
                if blokeret(d, server):
                    traef(d, kilde)
        except (OSError, ValueError, struct.error, IndexError) as e:
            tavse[kilde] = e
    for kilde, (adresse, mindst) in LISTER.items():
        try:
            with urllib.request.urlopen(urllib.request.Request(adresse, headers={"User-Agent": "vagthund/1.0"}), timeout=120) as svar:
                tekst = svar.read().decode("utf-8", "replace")
            if tekst.count("\n") < mindst:
                raise ValueError(f"kun {tekst.count(chr(10))} linjer")
            for d in paa_listen(tekst, domaener):
                traef(d, kilde)
        except (OSError, ValueError) as e:
            tavse[kilde] = e

    i_dag = date.today()
    foer = json.loads(HUSK.read_text(encoding="utf-8")) if HUSK.exists() else {}
    nu = {k: foer.get(k, i_dag.isoformat()) for k in tavse}
    for kilde, e in tavse.items():
        print(f"  Sortlisten hos {kilde} kunne ikke læses: {e} (siden {nu[kilde]})")
        dage = (i_dag - date.fromisoformat(nu[kilde])).days
        if dage >= DAGE_TAVS:
            fejl["sortliste-tavs:" + kilde] = f"Vagthunden har ikke kunnet læse sortlisten hos {kilde} i {dage} dage. Hjemmesiden fejler ikke noget, men tjekket skal rettes."
    if gem and nu != foer:
        HUSK.write_text(json.dumps(nu, ensure_ascii=False, indent=1, sort_keys=True) + "\n", encoding="utf-8")
    print(f"Tjekkede {len(NAVNESERVERE) + len(LISTER) - len(tavse)} af {len(NAVNESERVERE) + len(LISTER)} sortlister.")
    return fejl


if __name__ == "__main__":
    print("\n".join(tjek_sortlister(gem=False).values()) or "Ikke på nogen sortliste.")
