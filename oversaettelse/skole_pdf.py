"""Bygger de tre PDF'er med regler for leje af Askø Skole (dansk, engelsk, tysk).

Ret priser, kontakt eller tekst herunder, og kør fra repoets rod:
    python3 oversaettelse/skole_pdf.py
Kræver Chromium; sæt CHROME, hvis den ikke ligger i /opt/pw-browsers/chromium.
"""
import os
import pathlib
import subprocess
import tempfile

ROD = pathlib.Path(__file__).resolve().parent.parent
CHROME = os.environ.get("CHROME", "/opt/pw-browsers/chromium")

MAIL = "lejboelle_2@hotmail.com"
MOBILEPAY = "406036"
KONTO = "0682 - 000 312 1615"
SENG, SENG_MEDLEM, KOEKKEN = 200, 150, 500

SPROG = {
    "da": dict(
        fil="udlejning-askoe-skole-da.pdf",
        forening="Askø/Lilleø Beboerforening",
        titel="Regler for udlejning af Askø Skole",
        intro="Den gamle skole på Askø Skolevej 8 udlejes af beboerforeningen. Du kan leje senge i værelserne eller køkken og spisestue.",
        book="Sådan booker du",
        booktekst=[
            f"Skolen udlejes ved henvendelse til Jeanette Lejbølle på mail <b>{MAIL}</b> (husk understregen foran 2-tallet) eller mobil <b>2947 3918</b>.",
            f"Lejen indbetales på MobilePay <b>{MOBILEPAY}</b> eller på konto <b>{KONTO}</b>, senest 2 dage før ankomst. Skriv dit navn og udlejningsdatoen i teksten.",
        ],
        leje="Lejen",
        raekker=[
            ("Senge", f"<b>{SENG} kr.</b> pr. person pr. nat.<br><b>{SENG_MEDLEM} kr.</b> pr. person pr. nat for medlemmer af beboerforeningen.<br>Du får anvist et værelse med det antal senge, du har lejet, med adgang til toilet og bad."),
            ("Køkken og spisestue", f"<b>{KOEKKEN} kr.</b> pr. døgn, når der ikke lejes værelser."),
            ("Et døgn", "Fra kl. 12.00 til kl. 10.00 næste dag."),
            ("Længste leje", "5 døgn i træk."),
            ("Øens foreninger", "Kan holde møder og bruge skolen gratis, men skal gøre rent efter sig."),
        ],
        orden="Husorden",
        regler=[
            "Værelserne skal være ryddet op og sengene redt, når du rejser.",
            "Har du lejet køkken og spisestue, skal der være ryddet op, støvsuget og vasket gulv. Støvsuger og rengøringsmidler står i højskabet i stuen.",
            "Al service skal være vasket op og ovnen gjort ren. Den sidste opvask må gerne bare være sat i gang.",
            "Affald sorteres i containerne ved gavlen.",
        ],
        bund="Efter beboerforeningens regler. Priser og kontakt kan ændre sig.",
    ),
    "en": dict(
        fil="renting-askoe-school-en.pdf",
        forening="Askø/Lilleø Residents' Association",
        titel="Rules for renting Askø School",
        intro="The old school at Askø Skolevej 8 is rented out by the residents' association. You can rent beds in the bedrooms, or the kitchen and dining room.",
        book="How to book",
        booktekst=[
            f"To rent the school, contact Jeanette Lejbølle by email at <b>{MAIL}</b> (note the underscore before the 2) or by mobile on <b>+45 2947 3918</b>.",
            f"Pay the rent by MobilePay to <b>{MOBILEPAY}</b> or by bank transfer to account <b>{KONTO}</b>, no later than 2 days before arrival. Include your name and the dates of your stay.",
        ],
        leje="Prices and terms",
        raekker=[
            ("Beds", f"<b>DKK {SENG}</b> per person per night.<br><b>DKK {SENG_MEDLEM}</b> per person per night for members of the residents' association.<br>You are given a room with the number of beds you have rented, with access to a toilet and shower."),
            ("Kitchen and dining room", f"<b>DKK {KOEKKEN}</b> per day when no bedrooms are rented."),
            ("One night", "From 12 noon until 10 am the next day."),
            ("Longest stay", "5 nights in a row."),
            ("Island associations", "May hold meetings and use the school free of charge, but must clean up afterwards."),
        ],
        orden="House rules",
        regler=[
            "Rooms must be tidied and beds made when you leave.",
            "If you have rented the kitchen and dining room, tidy up, vacuum and wash the floors. The vacuum cleaner and cleaning products are in the tall cupboard in the living room.",
            "All dishes must be washed and the oven cleaned. The last dishwasher load may simply be left running.",
            "Sort all rubbish into the containers by the gable end.",
        ],
        bund="Translated from the residents' association's rules. Prices and contact details may change.",
    ),
    "de": dict(
        fil="vermietung-askoe-schule-de.pdf",
        forening="Bewohnerverein Askø/Lilleø",
        titel="Regeln für die Vermietung der Schule auf Askø",
        intro="Die alte Schule am Askø Skolevej 8 wird vom Bewohnerverein vermietet. Sie können Betten in den Zimmern mieten oder Küche und Speiseraum.",
        book="So buchen Sie",
        booktekst=[
            f"Die Schule wird auf Anfrage bei Jeanette Lejbølle vermietet: per E-Mail an <b>{MAIL}</b> (Unterstrich vor der 2 beachten) oder per Handy unter <b>+45 2947 3918</b>.",
            f"Die Miete wird per MobilePay an <b>{MOBILEPAY}</b> oder auf das Konto <b>{KONTO}</b> überwiesen, spätestens 2 Tage vor der Ankunft. Bitte Namen und Mietdatum im Verwendungszweck angeben.",
        ],
        leje="Preise und Bedingungen",
        raekker=[
            ("Betten", f"<b>{SENG} DKK</b> pro Person und Nacht.<br><b>{SENG_MEDLEM} DKK</b> pro Person und Nacht für Mitglieder des Bewohnervereins.<br>Sie bekommen ein Zimmer mit der gemieteten Anzahl Betten, mit Zugang zu Toilette und Dusche."),
            ("Küche und Speiseraum", f"<b>{KOEKKEN} DKK</b> pro Tag, wenn keine Zimmer gemietet werden."),
            ("Eine Nacht", "Von 12 Uhr bis 10 Uhr am nächsten Tag."),
            ("Längste Miete", "5 Nächte am Stück."),
            ("Vereine der Insel", "Können die Schule kostenlos für Treffen nutzen, müssen aber danach putzen."),
        ],
        orden="Hausordnung",
        regler=[
            "Bei der Abreise müssen die Zimmer aufgeräumt und die Betten gemacht sein.",
            "Wer Küche und Speiseraum gemietet hat, räumt auf, saugt Staub und wischt die Böden. Staubsauger und Putzmittel stehen im Hochschrank im Wohnzimmer.",
            "Alles Geschirr muss abgewaschen und der Backofen gereinigt sein. Die letzte Spülmaschine darf einfach laufen.",
            "Der Müll wird in den Containern am Giebel getrennt.",
        ],
        bund="Übersetzt nach den Regeln des Bewohnervereins. Preise und Kontakt können sich ändern.",
    ),
}

CSS = """
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0}
html{background:#F6F0E4;-webkit-print-color-adjust:exact}
body{width:210mm;height:296mm;padding:20mm 20mm 16mm;background:#F6F0E4;color:#1F2A2B;
  font:400 11pt/1.5 'Source Sans 3',sans-serif;display:flex;flex-direction:column}
h1,h2,dt{font-family:'Source Serif 4',serif;color:#21352B}
.forening{font-weight:600;color:#3F6148;margin-bottom:2mm}
h1{font-size:27pt;line-height:1.12;font-weight:600;letter-spacing:-.01em;text-wrap:balance}
.intro{font-size:12.5pt;margin-top:4mm;max-width:150mm}
section{border-top:1px solid #CDBFA8;margin-top:6.5mm;padding-top:4.5mm}
h2{font-size:15pt;line-height:1.2;font-weight:600;margin-bottom:2.5mm}
p+p{margin-top:2mm}
b{font-weight:650}
dl>div{display:grid;grid-template-columns:50mm 1fr;gap:6mm;padding:2.3mm 0;border-top:1px solid #E3D8C5}
dl>div:first-child{border-top:0;padding-top:0}
dt{font-weight:600}
ul{padding-left:5mm}
li{margin-top:1.3mm;padding-left:1mm}
li::marker{color:#3F6148}
footer{margin-top:auto;padding-top:4mm;border-top:1px solid #CDBFA8;display:flex;justify-content:space-between;gap:8mm;font-size:9pt;color:#55605A}
footer strong{white-space:nowrap;color:#21352B}
"""


def side(lang, t):
    booktekst = "".join(f"<p>{p}</p>" for p in t["booktekst"])
    raekker = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in t["raekker"])
    regler = "".join(f"<li>{r}</li>" for r in t["regler"])
    return f"""<!DOCTYPE html><html lang="{lang}"><head><meta charset="utf-8"><title>{t['titel']}</title>
<link rel="stylesheet" href="{(ROD / 'fonts/fonts.css').as_uri()}"><style>{CSS}</style></head><body>
<p class="forening">{t['forening']}</p><h1>{t['titel']}</h1><p class="intro">{t['intro']}</p>
<section><h2>{t['book']}</h2>{booktekst}</section>
<section><h2>{t['leje']}</h2><dl>{raekker}</dl></section>
<section><h2>{t['orden']}</h2><ul>{regler}</ul></section>
<footer><span>{t['bund']}</span><strong>Askø og Lilleø</strong></footer></body></html>"""


with tempfile.TemporaryDirectory() as tmp:
    for lang, t in SPROG.items():
        html = pathlib.Path(tmp) / f"{lang}.html"
        html.write_text(side(lang, t), encoding="utf-8")
        subprocess.run([CHROME, "--headless", "--no-sandbox", "--allow-file-access-from-files",
                        "--no-pdf-header-footer", "--virtual-time-budget=3000",
                        f"--print-to-pdf={ROD / 'dokumenter' / t['fil']}", html.as_uri()],
                       check=True, stderr=subprocess.DEVNULL)
        print("ok", t["fil"])
