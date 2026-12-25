# Håndover — Askø & Lilleø hjemmeside

> Status pr. 15. juli 2026. Skrevet til at blive læst af en ny Claude-session.
> Sig fx: *"Læs HANDOVER.md, så fortsætter vi derfra."*

---

## 1. Hvad er projektet

Hjemmesiden for **Askø/Lilleø Beboerforening** — to små øer i Smålandshavet, forbundet af en dæmning fra 1914.

- **Mappe:** `/Users/lucasbuch/Desktop/Askø-Lillø hjemmeside`
- **Repo:** https://github.com/Lucfbuch/Ask--Lille- (branch `main`)
- **Live:** https://lucfbuch.github.io/Ask--Lille-/ (GitHub Pages, deployer automatisk ved push til `main`)
- **Teknik:** Almindelig statisk HTML/CSS/JS. Ingen framework, ingen build. Man retter i filen, committer, pusher — så er det live efter ~1 min.

**Alt er committet og pushet. Arbejdstræet er rent.** Seneste commit: `53eac89 Gør seværdighedskort klikbare med læs mere-modal`.

---

## 2. Sider

| Fil | Rolle |
|---|---|
| `index.html` | Forside: hero med luftfoto, stats, 4 indgange, havnekort-teaser, årstider, kalender-teaser, CTA |
| `turist.html` | Dagsturisten. Seværdigheder (8 klikbare kort m. modal) → dagsprogram → kort → sejler-CTA → praktisk |
| `sejlere.html` | **Flagskibet.** Interaktivt havnekort, faciliteter, priser, kom i land |
| `oebo.html` | Alt for øboer, sommerhusbeboere og folk, der overvejer at flytte hertil: praktisk, beredskab, alle foreninger, hverdagen, færgesituationen. ALB og ASG står øverst ved siden af hinanden, resten i tre grupper under; skriv aldrig, at nogen er vigtigere |
| `oe-liv.html` | **Kun en viderestilling** til `oebo.html` (slået sammen dec 2026). Også på en/ og de/ |
| `historie.html` | Øernes historie |
| `billedarkiv.html` | Museumsarkivet: gamle billeder, avisudklip, bøger, fortællinger, film og rapporter med søgning og ti emner (link fra toppen af Historie). Bygges på da/en/de af `billedarkiv/arkiv.py`, se 12 |
| `kalender.html` | **"Kalender"** (dec 2026; før "Følg med" og "Aktiviteter"): automatisk kalender fra de åbne Facebook-grupper og Askø-Krukkens side (Krukkens åbningsdage skal med, andre steders almindelige åbningstider ikke) plus links til øernes Facebook-grupper/-sider, sejlplan, sogn, købmand. Filnavnet er bevaret, så gamle links virker. `#grupper` er den fulde liste |
| `foreninger.html` | **Kun en viderestilling** til `oebo.html#foreninger`. Rør den ikke — den holder gamle links i live |

Navigationen har 5 punkter: Turist · Sejlere · Øbo · Historie · Kalender.

---

## 3. Vigtige arbejdsregler (lært på den hårde måde)

1. **Cache-busting er obligatorisk.** Alle sider linker til `styles.css?v=18`. **Ret du i `styles.css`, så tæl `v` op på ALLE html-filer** — ellers ser Lucas den gamle CSS, og vi har haft en grim bug ud af netop det (kæmpe sort kamera-ikon på live-siden).
   ```bash
   sed -i '' 's/styles.css?v=18/styles.css?v=19/' index.html turist.html sejlere.html oebo.html oe-liv.html historie.html kalender.html
   ```
2. **Deploy, så Lucas kan se det.** Min lokale `python3 -m http.server` kører kun på min maskine — han kan ikke se mit preview. Verificér lokalt, og **push så**, og bed ham hard-reloade (**Cmd + Shift + R**).
3. **Screenshots i preview er upålidelige** efter programmatisk scroll (blanke billeder). Verificér i stedet DOM'en med `javascript_exec`.
4. **Inline SVG skal have eksplicitte `width`/`height`/`fill`/`stroke`-attributter** — ikke kun CSS. Ellers eksploderer de, hvis CSS'en er cachet.
5. **zsh word-splitter ikke variabler** som bash. `sed ... $FILER` virker ikke — skriv filnavnene ud.
6. **Verificér fakta mod kilden, og gæt aldrig på tal.** Vi har spurgt Lucas direkte, når vi var i tvivl (fx havnetaksterne).
7. **Kopiér ikke Askø Sejlklubs fotos** — vi har bevidst ladet være uden tilladelse.
8. Alt indhold er på **dansk**, i en varm og ligefrem tone. Ingen udråbstegn-salg.
9. **Links til andre hjemmesider åbner i ny fane, vores egne sider i samme fane** (Lucas, dec 2026). `script.js` klarer det for alle links, også nye, så du skal ikke skrive `target` på dem.

## 3b. Vedligeholdelsesfri side (Lucas' regel, dec 2026)

Lucas vil **ikke selv skulle opdatere noget**. Derfor:
- **Ingen datoer, kalendere, priser, åbningstider, telefonnumre eller navne på formænd** på siden. Link i stedet til kilden, der selv holder det opdateret.
- Arrangementer: henvis tydeligt til Facebook (`kalender.html#grupper`). Faste traditioner må nævnes med årstid, aldrig dato.
- Havnetakster: link til https://lollandhavne.lolland.dk/lystbaadehavne (de laver en ny takstside hvert år). Havnefoged-kontakt: https://lollandhavne.lolland.dk/lystbaadehavne/askoe
- Færgen: sejlplan https://lolland-ferry.teambooking.dk/timetable · booking https://lolland-ferry.teambooking.dk/new-booking?lang=da-DK
- Shelter: book via https://bookenshelter.dk/naturlandet/shelterplads/askoe/
- Askø Museum: https://askoemuseum.dk/ (skal ikke linkes, se afsnit 12; den gamle `askø-museum.dk` er udløbet, og **`askoe-museum.dk` er overtaget af en casinoside — link aldrig dertil**).
- Askø-Krukken: åbningsdage slås op på https://www.facebook.com/Askoe.Krukken/

### Facebook-grupper og -sider (tjekket 19. dec 2026)
Askø & Lilleø (offentlig, ~1.600) `groups/41350540776` · Askø - Lilleø 4942 Hygge og info `groups/274171836434132` · Askø Købmandshandel `groups/2340616252724182` · Askø-Krukken `Askoe.Krukken` · Askø-Lilleø Loppemarked `groups/103579156489514` · Askø Strandvig Grundejerforening og Vandværk `groups/askoestrandviggrundejerforening` · flora og fauna `groups/146740974084389` · Nabohjælp til os med robotplæneklippere på Askø (privat, 38) `groups/282604969311334` · (ikke vist på siden: Nyheder fra Askø og Lilleø `groups/581956602891388`, som Lucas skiftede ud med robotplæneklipperne 22. dec 2026, men som kalender-robotten stadig læser, Støt færgefarten `groups/126718857351123`, og Askø/Lilleø Kalender, som Lucas fjernede i dec 2026, fordi den er inaktiv).

### Billeder fra nettet
Kun billeder med fri licens, med kreditering ved billedet. Wikimedia Commons har næsten intet fra Askø. Brugt: færgefoto (turist.html, stemningsbånd), Thomas Dahlstrøm Nielsen, CC BY 4.0, hotlinket fra upload.wikimedia.org. Visit Lolland-Falsters og Book en Shelters fotos har **ingen fri licens** og er ikke brugt.

---

## 4. Design

Designet er lavet efter inspiration fra **Visit Ærø** og **Lithuania Travel** (Lucas' egne ord: *"Jeg elsker visit ærø og lithuania"*). Navy-domineret.

`:root` i `styles.css` — skift `--hav`, og det slår igennem overalt:
```css
--hav:#1D3B64;        /* navy */
--hav-dyb:#14294C;    /* dyb navy */
--soeglas:#EFF3F0; --skum:#FFFFFF;
--aeble:#C13B2A;      /* rød accent (knapper, pile) */
--blomst:#E9C3BC; --tang:#4E6E5D;
--blaek:#1B2A2E; --graa:#4A5A5E;
```
Æblegrøn `#AED98C` bruges til `<em>` i foto-heroes (fx *"På én dag."*).

**Nøglekomponenter:** `.foto-kort` (billedkort m. hover-zoom) · `.ph` (placeholder-boks) · `.info-modal` (læs mere) · `.lightbox` (havnekort) · `.reveal` → `.vist` (scroll-fade via IntersectionObserver i `script.js`) · `.moerk` (mørke sektioner) · `.pris-grid` · `.foto-annoteret`/`.foto-tag` (havnekortets labels).

---

## 5. Placeholder-systemet — vigtigt at forstå

Der hvor vi mangler fotos, står en **markeret stiplet boks** (`.ph`) med præcis besked om, hvilket billede der skal tages. Det var Lucas' eget ønske: *"så smutter jeg ud og tager nogle billeder"* — så **fjern dem ikke**, de er hans arbejdsseddel.

Når et foto kommer ind, konverteres det sådan:
```bash
sips -s format jpeg -Z 1600 -s formatOptions 80 "/Users/lucasbuch/Desktop/Foto.HEIC" --out "images/navn.jpg"
```
…og `.ph`-boksen erstattes med `<img src="images/navn.jpg" alt="..." loading="lazy">`.

### Fotolisten der stadig mangler
**Heroes:**
- `historie.html` — gammelt foto fra Askø Museum (fx færgen eller mejeriet)
- `kalender.html` — sommerudflugt, julebanko eller fællesspisning
- `oebo.html` — landsbyen, et sommerhus eller færgen der lægger til

**Kort på `index.html`:** landsbyen · æbleblomstring (maj) · æblepluk (sept–okt) · vinterstille havn/trækfugle

**Kort på `turist.html`:** Askø Kirke · Askø Museum · Kirkestien · æbleplantagerne · fugle over strandengen

*(Bemærk: modalens tekster i `turist.html` har deres egen `note:`-tekst i JS'en, som også skal skiftes til `img:` når fotoet kommer.)*

---

## 6. Det vi lige har lavet (seneste tre commits)

1. **Café Askø-Krukken + Askøs gårdbutik** tilføjet under seværdigheder med rigtige fotos (`images/krukken.jpg`, `images/gaardbutik.jpg`).
2. **Seværdigheder flyttet op over dagsprogrammet** — først *hvad* man skal opleve, så *hvordan* dagen skrues sammen.
3. **"Læs mere"-modal** (nyeste). Alle 8 seværdighedskort er nu `<button data-emne="...">` og åbner et vindue med stort billede, 2 afsnit uddybende tekst og en handlingsknap. Inspireret af Ærøs kort. Lukkes med kryds, **Esc** eller klik udenfor. Data ligger i objektet `emner` i et inline `<script>` nederst i `turist.html`. Kort uden foto viser placeholderen inde i modalen.

> ⚠️ **Teksterne i modalerne bør Lucas læse korrektur på.** Især Krukken og gårdbutikken er skrevet ud fra hans beskrivelser og skiltning, ikke fra en officiel kilde. Kirkens historie (altertavlen, kirkeskibet *"Askø's Enighed"* fra 1867, pest-tjørnen fra 1710-11) stammer fra research undervejs.

---

## 6b. Vejviser-kortet (juli 2026 — sidens nye signatur-feature)

Interaktivt kort på **både sejlere.html (#vejviser) og turist.html (#kort)**: tryk på et mål, og en rød rute tegner sig fra havnen; når den er fremme, glider en info-boks frem (foto + "Læs mere" der åbner seværdigheds-modalen). Knappen "Vandrestier" tænder/slukker Kirkestien + kystruten som rød stiplet lag.

- **Grundkort:** `images/kort-askoe.png` — OSM-fliser (zoom 15) syet sammen. Kildeangivelse "© OpenStreetMap contributors" er obligatorisk og står under kortet.
- **Geometri:** ruterne er OSRM-gåruter (følger vejene), afstandene er ægte. Mål-koordinater er slået op via Nominatim/Overpass; Lucas har leveret adresserne (Gårdbutik: Lilleøvej 27 · Købmand: Konemadevej 45 · Shelterplads: Askø Skolevej 8).
- **Vandrestierne** er OSM-stier, som Lucas har kurateret hårdt (mange segmenter fjernet som "ikke stier"), plus to håndlagte stykker efter hans anvisning: Kirkesti-forbindelsen langs grøften og kystruten om Østerhoved (følger kystlinje-polygonen + engens nordkant).
- **Genbyg/udvid:** scripts ligger i scratchpad (byg_kort.py, byg_ruter2.py m.fl.) — men geometrien er indbagt i HTML'ens SVG, så nye mål kræver at køre pipeline igen (Nominatim → OSRM → pixels via web-mercator, Z=15, NV-hjørne 54.9170/11.4690).
- **Dybe links:** `turist.html#se-<emne>` åbner seværdigheds-modalen direkte (hash-handler + hashchange i turist.html).
- Pas på: `.reveal` + rutetegning kræver synlig fane — i throttled/occluded browser-pane fryser animationer (0 rAF); det er miljøet, ikke koden.

## 6c. Billedkort på ø-liv, øbo og historie (dec 2026)

Hver af de tre sider har nu 6 klikbare `.foto-kort` med læs mere-modal (`#hverdag` på oe-liv, `#livet` på oebo, `#steder` på historie). Modal-koden er fælles og ligger i `script.js`; teksterne ligger som JSON i `<script type="application/json" id="emne-data">` nederst på hver side (felter: titel, img/alt eller note, valgfri pos, tekst, link). turist.html har stadig sin egen modal-kode. Siderne linker `script.js?v=28` — tæl op ved ændringer i script.js.

## 6d. Forsiden i magasin-look + færgen langs menuen (dec 2026)
- Forsiden (index.html, `body.mag`) sælger øerne i stedet for at være en menu: collage (5 fotos tæt sammen) → "Du ankommer altid sejlende" → oplevelser i magasinstil → "Fra færge til færge" (dagstur) → dæmnings-stemning → "Der er styr på det praktiske" → havnekort → fællesskab → Facebook. Cremet papir (#F5EFE4), Fraunces-serif til overskrifter, svage stregtegnede æblegrene (`.gren`). CSS-blok "Forside (magasin)" sidst i styles.css.
- De fire målgrupper står kun som en lille række under collagen (`.h-mag-valg`). Lucas: den store "Hvem er du på øen?"-blok dublerede bare menuen.
- Færgen langs menuen: `.overfart` i `nav.top` på alle sider (også en/de via NAV i tekster.py); JS i script.js sætter `--p` = sideprogression. Lucas elsker den: behold den. Siden 23. dec 2026 har den M/F Askøs rigtige form set fra styrbord (Lucas valgte den enkle af fire udgaver): to skorstene agter, langt hus, styrehus med orange tag og mast. Samme SVG står på alle sider og i tekster.py. `script.js` kloner den til linjen Kragenæs-Askø på forsiden. Den er 54 px bred på pc og 43 px på telefon, og bunden skal ligge oven på menuens streg, ikke nede i billedet under (Lucas). Bliver den over ca. 66 px på pc eller 50 px på telefon, rammer masten menuordene. Menuens højde styres af `--nh` øverst i styles.css (76 px, telefon 72 px): og `--ned` rykker indholdet ned mod midten, præcis så langt at færgens mast går fri af knapperne og stregen under det aktive punkt (Lucas).
- Afvist undervejs: fastlåst fuldskærms-søkort, hero-video med stockfærge, rute-streg uden kort, detaljeret søkort ("alt for meget"), 4 "Hvem er du?"-varianter (kort/rute/billetter/faner) og dæmningsfotoet som topbillede. Forslagssiderne forslag-1..10.html er kun til sammenligning (noindex) og kan slettes.
- rejse.js og images/rejse-kort.jpg samt CSS-blokken for søkortet bruges ikke længere.

## 7. Verificerede fakta (brug disse — de er tjekket)

- **Havnetakster 2026** (Lolland Havnes takstblad, bekræftet af Lucas): 0–7,99 m = 205 kr · 8–10,99 m = 225 kr · 11–13,99 m = 270 kr · 14–16,99 m = 320 kr · 17–19,99 m = 385 kr · 20 m+ = 22 kr/m · strøm 26 kr/døgn.
- **Overnatning** (dec 2026, Lucas vil vise det): intet hotel, men tre muligheder, vist i `#overnatning` på turist.html: teltpladsen ved havnehuset (collage af 4 fotos), to sheltere ved den gamle skole (Askepot og Lillepot, 5 pladser hver, book via Book en Shelter) senge på den gamle skole, som Askø/Lilleø Beboerforening lejer ud (regler og kontakt: dokumenter/ (PDF på da/en/de, efter visitaskoe.dk, som Lucas er ved at erstatte). Endagsturen er stadig hovedbudskabet. Skriv ingen priser, tlf. eller navne; link til kilden. Plus sommerhusleje (links til Airbnb, Vrbo og Landfolk; Novasol har ingen Askø-områdeside). Lov aldrig senge, vi ikke har.
- **Færgen:** Kragenæs ⇄ Askø, ca. 45 min. **Færgetider må IKKE skrives på siden** — Lucas fik dem fjernet, fordi de ikke passede. Link altid til booking i stedet.
- **Købmandens åbningstider:** link til http://www.askoe-koebmand.dk/åbningstider — aldrig skriv dem af.
- Sejlerhero'ens slogan er **"Læg til. Mærk roen."** — *ikke* "Kast fortøjningen" (det betyder, at man sejler væk; Lucas fangede den).

---

## 8. Ideer på hylden (Lucas' egne, ikke afvist — bare udskudt)

- **Live-webcam i havnen** — *"det var bare en god ide. Den gemmer vi til senere."*
- Cykeløerne (68 km øhop)-kort
- Til sejlersiden: dybgang ~2,5 m · kun indsejling i dagslys (Lindholm Dyb er ubelyst) · sæler på "Den Toppede Sten"

---

## 9. Ting der er blevet afvist — foreslå dem ikke igen

- **Håndtegnet SVG-skitse af havnen** — *"Er det den bedste skitse du kan lave af en havn? Hvis ikke du kan gøre det bedre så bare fjern det."* Vi bruger nu labels oven på det rigtige luftfoto. Det virker.
- **Æble-blad på "o"-et i "roen"** — forsøgt to gange, kunne ikke se intentionelt ud i den størrelse. Droppet i enighed.
- **Højrestillet hero-tekst** på forsiden — *"Nej tilbage igen."*
- **Cremefarvet/mørk basis-palet** — *"lidt for mørkt/basic"*, de mørke baggrunde var *"mah"*. Derfor navy.
- **Bornholm-agtig topbjælke** (skråt logofelt + farvet bjælke med store ikon-knapper, juli 2026) — *"Ingen af delene, syntes det ser rodet ud."* Prøvet i grøn og navy variant. Bemærk dog: ønsket bag den (store, ældre-venlige knapper) står stadig — måske via større forsidekort i stedet.
- **Logomærke af øernes silhuetter + navy navigationsbjælke** (juli 2026) — *"Det er virkeligt dårligt det du har lavet der, bare drop det."* Forsøgt som tegnede ø-former (både frit abstraheret og tegnet efter luftfotoet), i segl-cirkel og set fra siden, kombineret med en navy bjælke og rød "Book færgen". Ingen af delene holdt. **Bemærk:** Lucas synes stadig, bjælken og ordmærket "Askø & Lilleø" er kedelige — problemet er ikke løst, men *det her* er ikke svaret. Prøv en anden vej end et tegnet mærke.

---

## 10. Standard-workflow

```bash
cd "/Users/lucasbuch/Desktop/Askø-Lillø hjemmeside"
# 1. ret filerne
# 2. hvis styles.css er rørt: tæl v= op på alle html-filer
python3 -m http.server 8801 &          # 3. preview
# 4. verificér DOM'en med javascript_exec (ikke screenshots)
pkill -f "http.server 8801"            # 5. luk
git add -A && git commit -m "..." && git push origin main
# 6. sig til Lucas: hard-refresh med Cmd+Shift+R
```

Commit-beskeder er på dansk, i bydeform: *"Gør seværdighedskort klikbare med læs mere-modal"*.

Tilladelser ligger i `.claude/settings.local.json` (gitignored) — `acceptEdits` + brede allows, så der ikke skal trykkes "allow" hele tiden. Det var et udtrykkeligt ønske.

---

## 11. Engelsk og tysk version (dec 2026)

- `en/` og `de/` har oversatte udgaver af **index, turist og sejlere**. Øvrige sider findes kun på dansk; de engelske/tyske sider linker til dem med "(in Danish)" / "(auf Dänisch)".
- **Kør ikke `oversaettelse/oversaet.py` (25. dec 2026).** Siderne blev i starten dannet fra de danske filer med det script og teksterne i `oversaettelse/tekster.py`, men siden er der rettet direkte i `en/` og `de/`, og scriptet er ikke fulgt med. Kørt nu melder det en lang række tekster som "ikke fundet" og skriver ti engelske og tyske sider tilbage til en ældre udgave. Ret derfor engelsk og tysk i hånden i `en/` og `de/`, indtil nogen har bragt `tekster.py` på linje med siderne igen.
- De andre byggescripts passer med siderne og kan køres: `foreninger/byg.py`, `billedarkiv/museum.py` og `aarstider/byg.py` giver ingen forskel. `spil/byg.py` og `billedarkiv/arkiv.py byg` giver små forskelle (rækkefølgen af `tael.js`, som mangler helt på `univers.html` efter et byg, og et versionsmærke på arkivets data), så se forskellen igennem, før du gemmer.
- Kalender-teaseren på forsiden er erstattet af Facebook-grupperne på en/de (ingen datoer at vedligeholde).
- Sprogskifter (`.sprog`) i navigationen på alle sider + hreflang-tags på de tre oversatte sider. På mobil (<560px) flytter "Book færgen" ind i burger-menuen for at give plads.

## 11b. Gennemgangen 25. dec 2026

- **Linket "Æbleøerne" i footeren bliver stående** (Lucas, 25. dec 2026), selv om Visit Lolland-Falsters side stadig skriver, at færgen sejler fra Bandholm. Det var taget ud i gennemgangen og er sat ind igen.
- **Engelsk og tysk booking.** Lolland Færgefarts booking og sejlplan kan vises på engelsk og tysk, så alle links på `en/` slutter på `?lang=en-GB` og på `de/` på `?lang=de-DE`. Nye links skal have det samme. `tael.js` tæller efter værtsnavn og sti, så sproget i adressen ændrer ikke tallene.
- **Museets tekster rettes ikke, men kan få en note.** `NOTER` i `billedarkiv/museum.py` sætter en kort note fra redaktionen øverst på en museumsside (`.mu-note`). Den bruges på "Færgen og havnen", hvor museets tekst slutter med ruten Bandholm-Askø.
- **Mastekranen** er taget af havnen på 3D-kortet (`spil/kort/havn.js`); den findes ikke længere. De otte reservebilleder er ikke lavet om, for kranen fylder under tre billedpunkter på dem.
- **Tysk siger "du" på hele siden.** Turist, Sejlere, privatlivssiden og søgefeltet sagde "Sie", mens resten sagde "du". Nu er de ens. Skriv "du" i nye tyske tekster.
- **Helligdagshilsenen** (`.hilsen`, sat ind af `script.js`) står på sin egen linje på årstidssiderne og strækkes ikke længere i toppen af Museumsarkivet og museumssiderne. Prøv nye toppe med `?dato=2026-12-25`, før de lægges op.
- Formandens mail på beboerforeningens side er nu den, Lucas bekræftede 22. dec 2026 (den samme som i skolens PDF'er). Den gamle havde et ø i adressen og kunne ikke virke.

## 12. Museumsarkivet (dec 2026)

- Navn, undermenu og tak (Lucas, 23/12-2026): Arkivet hedder nu Museumsarkivet, Historie har undermenu som Turist og Øbo, og nederst i arkivet står afsnittet `#tak` om Askø Museum og Bent Hansen. Det skal blive stående.
- Lav ikke links til `askoemuseum.dk`: Lucas regner med at lukke den. Museet har sagt ja til, at vi lægger dets materiale hos os (Lucas, 23/12-2026).
- Museets tekster: teksten ligger i `billedarkiv/museum/`, dokumenterne i `dokumenter/museum/` og de gamle kort i `images/museum/`. `python3 billedarkiv/museum.py` bygger de 12 sider `museum-*.html` (kun på dansk) og tager menu, footer og versionsnumre fra `billedarkiv.html`, så byg igen, når de ændres. Ret aldrig direkte i `museum-*.html`.
- Museets ja dækker ikke det, andre har skrevet. Kort uden `link` i `ting.json` er derfor kun henvisninger ("Findes hos Askø Museum"): aviser efter 1955, Mie Lobedanz' fortællinger, Høgsteds bog, kirkens brochure m.m. Slægtstavlerne med nulevende personer og de fire dødsulykker er heller ikke lagt ud. Får vi lov, så læg filen i `dokumenter/museum/` og sæt `link` på.

- Søgningen (Lucas, 23/12-2026: "top-notch" og lokal) leder i titler, beskrivelser og selve teksten i alle museets sider, pdf'er, bøger og aviser, og sorterer efter, hvor meget der står om ordet. Motoren er `arkivsoeg.js`, visningen `billedarkiv.js`; på Historie viser feltet de fire bedste. Intet sendes ud af browseren. Ord, der betyder det samme, og engelske og tyske ord for de danske står øverst i `arkivsoeg.js`.
- Teksten ligger i `billedarkiv/tekst/` (se `billedarkiv/soegetekst.py`), og `arkiv.py byg` laver `data/arkiv-tekst.json` og `data/arkiv-boeger.json` af den. Nyt dokument: læg pdf'en i `dokumenter/museum/`, teksten i `billedarkiv/tekst/` med samme navn, og byg. De scannede bøger er læst maskinelt (tesseract), så enkelte ord kan være forkerte.
- `billedarkiv/tekst/kun-ord.json` er kun løse ord i alfabetisk rækkefølge fra det, vi ikke må vise. Læg aldrig hele teksten fra den slags i repoet.
- Lucas valgte 23/12-2026 en sektion øverst på Historie med alle ti emner som små billeder og et søgefelt; de fører til Museumsarkivet, som stadig ligger på adressen `billedarkiv.html` (`?emne=storm`, `?q=mejeri`).
- `billedarkiv/ting.json` er alt det, der ikke er billeder: avisudklip, bøger, fortællinger, film, rapporter og Askø Museums sider. Kun en titel og en linje med **vores egne ord** på da/en/de plus et link. Kopiér aldrig museets eller avisernes tekst eller filer herind uden et ja.
- Dødsulykker og stamtavler med nulevende står ikke som egne kort; der linkes kun til museets oversigter.
- `python3 billedarkiv/arkiv.py byg` bygger både arkivsiderne og de ti emner på `historie.html` (mellem EMNER-mærkerne) på alle tre sprog. Kør den efter hver ændring i listerne, og efter `oversaet.py`.
- `spil/byg.py` og `aarstider/byg.py` bruger `billedarkiv.html`, så behold adressen, `#aar-1950` og `.ark-hoved h2`.

- `billedarkiv.html` (også i `en/` og `de/`) viser kun de billeder, der står i `billedarkiv/billeder.json`. Læg **aldrig** et billede ind, før der er lov til det; skriv hvem der sagde ja i `--tilladelse`.
- Når et arkiv siger ja: `python3 billedarkiv/arkiv.py tilfoej --data <mappe med data.json og zip> --kilde "Maribo" --tilladelse "..."`. Prøv først med `--proev`. Scriptet henter billederne, sorterer dem efter årti og emne, skriver kreditering og bygger alle tre sprog. `fjern --numre 10,29` tager dem af igen.
- Billederne beskæres aldrig, så arkivernes vandmærke kan ses. Titler uden oversættelse vises på dansk på en/de; skriv dem ind under `titel` i `billeder.json` og kør `byg`.

## 13. Årstiderne (dec 2026)

- `foraar.html`, `sommer.html`, `efteraar.html` og `vinter.html` (også i `en/` og `de/`) er rene billedgallerier med link fra Naturen på Øbo og fra billedbåndet "Øerne året rundt" på Turist (`.aar-baand`, billeder i `images/aarstider/baand-<årstid>.webp`, 840x1000). Lucas vil have billeder og næsten ingen tekst.
- Siderne bygges af `python3 aarstider/byg.py` ud fra `aarstider/billeder.json`. Menu, footer og versionsnumre kommer fra `billedarkiv.html`, så byg igen, når de ændres.
- Brug kun billeder, vi har lov til at vise. `kilde` i `billeder.json` er filnavnet på originalen.
- Årstiden er tjekket 21. dec 2026 ud fra den dato, kameraet har gemt i originalerne (EXIF `DateTimeOriginal`). 45 af de 81 er læst direkte; resten er placeret efter samme fotografs billednumre eller motivet. Marts-maj er forår, juni-august sommer, september-november efterår, december-februar vinter. Snemanden er fra 28. november, men ligger under vinter, fordi der er sne. Filerne i `indsendte-billeder/` har mistet datoen, så slå op i originalen i mailen, når et nyt billede skal ind.

## 14. Links til foreninger (dec 2026)

- Foreninger, købmand, kirke og café skal linke til deres egen hjemmeside: `askoe-nyt.dk` (grundejerforening, vandværk og Kirkevig), `www.askoe-koebmand.dk`, `askø-sejlklub.dk` (skrives `xn--ask-sejlklub-xjb.dk`), `sogn.dk/askoe` og `askoe-krukken.dk`. Facebook kun, når der ikke er en hjemmeside (jagtforeningen). Beboerforeningen har kun denne side. Museets side, `askoemuseum.dk`, viser en fejl og må ikke linkes, før den virker.

---

## 15. Undermenu på Turist, Sejlere og Øbo (dec 2026)

Hopknapperne i toppen (`.hop`) og den klæbende undermenu (`.ubar`) hører sammen. Hvert link i `.ubar` skal pege på et `id` på en `<section>` og stå i samme rækkefølge som på siden, ellers markerer script.js det forkerte punkt. Får en side et nyt afsnit, så ret begge steder på da/en/de.

## 16. "Askø for børn" på Turist (dec 2026)

- `turist.html#boern` (da/en/de): legeplads, træningsbane, fodbold, volleyball, badebro og krabber. Det hele ligger samlet ved Østerhovedvej på nordsiden (kilde: OpenStreetMap og AskøNyt). Legepladsen er offentlig og drives af grundejerforeningen. Linjen om badevandet gælder målestedet ved havnen ("udmærket" hvert år siden 2015) og linker til Lolland Kommunes strandside. Mister stranden den karakter, skal linjen rettes.
- Målet "Legeplads og badebro" er også på vejviser-kortet (Turist og Sejlere, alle sprog). `data-vis-maal` på et link til `#kort` vælger et mål.
- Billederne `images/boern-*` er Lucas' egne, sendt ind til siden eller givet lov til af Per Skov Madsen (fodbold, volleyball, træning). Volleyballbilledet er med vilje lille, så man ikke kan genkende børnene. Brug ikke billeder med børn uden lov fra forældrene.

---

## Skrifter (21. dec 2026)
- Source Serif 4 til overskrifter, Source Sans 3 til alt andet. Begge ligger i `fonts/` (OFL). Fraunces, Inter, IBM Plex Mono og Bricolage Grotesque bruges ikke mere.
- Ingen kursiv og ingen versaler uden for pc-menuen. Etiketter (`.sek-label`) er grønne, oprette og 18px. Mindste tekst i styles.css er 13-14px.
- `ch`-bredder er ganget med 1,18, fordi nullet er smallere i de nye skrifter.

---

## Julepynten i december

`julepynt.js` tegner lidt gran, bær og en rød sløjfe i øverste højre hjørne af billederne på forsiden og undersiderne. `script.js` henter den kun i december, så den kommer og går af sig selv hvert år. Forhåndsvis med `?aarstid=jul`. Lucas valgte den rolige version; en hel krans rundt om billederne var alt for meget.

## Julegaven til lanceringen (24.-26. december 2026)

`gave.js` pakker forsiden (da/en/de) ind i julepapir, som rives op ved et tryk. Den vises kun 24.-26. december 2026 og slukker sig selv. Forhåndsvis med `index.html?gave`. Den vises ikke, når man genindlæser eller klikker rundt internt på siden, og gemmer intet på enheden. Efter jul kan `gave.js` og `<script src="gave.js...">` lige efter `<body>` på de tre forsider slettes, men de gør ingen skade.

## Juleskattejagten (til 3. januar 2027)

`skattejagt.js` sætter fem røde julegaver, der ryster lidt, på fem sider, man skal lede efter (da/en/de): siden om Lucas (ved navnet), Købmandens foreninger ("Sådan kan du være med"), Vinter, tidslinjen på Historie (1952, "Den sidste skole") og forsiden (i toppen, ved siden af "Book færgen"). Lucas' ønske: gaven skal være nem at se, det svære er at finde siderne. Et tryk åbner en boks med en bid af en sætning (svaret står ikke her, for repoet er offentligt); den første, der mailer hele sætningen til Lucas, vinder 200 kr. til købmanden. De rigtige bidder står kodet og regnes først ud ved et rigtigt tryk. Det, der står læseligt i filen (`ORD`), er en lokkedue med en forkert sætning til dem, der læser koden eller lader en robot gøre det; sender nogen den, ved Lucas hvorfor. Den usynlige tekst til AI-assistenter blev fjernet 24. dec 2026, fordi skjult tekst kan få antivirusprogrammer til at reagere. Gaverne sættes ind af scriptet, så sidens søgning ikke finder dem. `script.js` henter kun filen til og med 3. januar 2027. Når Lucas har en vinder: sæt `VINDER` til `true` øverst i `skattejagt.js` (eller til navnet, hvis det må stå der), og tæl `skattejagt.js?v=` op i `script.js` og `script.js?v=` op på alle sider. Så står gaverne der stadig, men viser "Vinderen er fundet" i stedet for ordene. Skal gaverne helt væk, så sæt `SKATTEJAGT` til `false` i `script.js`. Forhåndsvis efter fristen med `?skattejagt`. Bagefter kan filen og de få linjer i `script.js` slettes.

Den tegnede julemand, der fløj hen over alle sider (`julemand.js`), er fjernet 24. dec 2026: Lucas synes, det er nok med ham på forsiden (se "Julekanen i luftfotoet").

## Askør og Lilleør, øernes æblegnomer (21. dec 2026)
- To maskotter: **Askør** (rødt æble, dreng) og **Lilleør** (grønt æble, pige). De bor begge to i æbleplantagerne på Lilleø. Ansigterne er lavet af Lucas' far med ChatGPT, kroppene i Lucas' Canva ud fra dem. Originaler og hele figurer: project-files `maskot/gnom/`.
- **Næsen** (Lucas, 23. dec 2026): den runde, røde kuglenæse lignede en bolle, og han valgte selv en blød, bred trekant, lidt mørkere end huden. Kun næsen er ændret, resten af fars ansigter er urørt. Hovederne findes i 13 billeder, som alle skal følges ad, hvis næsen ændres igen: `images/spil/askoer.webp` og `lilleoer.webp` (arkene til spillene, universet, hulen og certifikatet), `images/maskot/askoer.webp`, `lilleoer.webp`, `hoved.webp` og `li-hoved.webp` (menuen, bunden af siderne og figurerne på 3D-kortet), `images/spil/begge.webp` (Turist), `images/spil/univers.webp`, `-m` og `-hoej` (oversigten på Spil) og delebillederne `images/del/univers.jpg`, `aeblespil.jpg` og `vaettelysspil.jpg`. Tøjarkene i `images/spil/toej/` har ingen hoveder. Kilde: project-files `spilunivers/kilde/naese/` (`skift.py` finder hovedet i et færdigt billede og bytter kun næsefeltet). Helfigurerne med den nye næse ligger i `maskot/gnom/`, de gamle som `*-gammel-naese.png`. Husk at tælle billedernes `?v=` op (`NYT` i `spil-faelles.js`, `maskot.js`, `aeblespil.js`, `spil/kort/kort.js`, `V_KORT` i `spil/byg.py`).
- **På computer og telefon** (Lucas' valg): `script.js` henter ikke `maskot.js` på tablets (700 til 1023 px, eller større uden mus). På telefon er de mindre: parret er ca. 52 px bredt og står mellem navnet og sprogknappen. De er der hele året, også i julen: ligger julegaven over forsiden, venter de, til den er pakket op.
- **Øverst på forsiden** (da/en/de) kigger de sammen over linjen, hvor færgen sejler, med "Hvem er vi?". Trykker man, kommer et kort med dem begge to i hel figur. Ruller man ned, ser de færgen komme og dukker sig uden at sige noget, så den sejler hen over dem (Lucas' ønske). De kommer først op igen, når man er helt oppe i toppen, og efter halvandet sekund. Hvornår de dukker sig, afgøres af færgens faktiske plads og fart på linjen. De står midt mellem sprogknappen og det første menupunkt (Lucas' ønske). Er der for smalt, som på engelsk og tysk, står de før sprogknappen, og fra 700 til 1100 px er de der ikke.
- **Undervejs på siderne** (`undervejs()` i `maskot.js`, Lucas' idé) kigger én af dem frem ved et tilfældigt billede eller felt: hængende med hovedet nedad, op over kanten eller ud fra siden (kun computer). Koden finder selv stedet og vælger kun kanter, hvor der er tomt og ens bund ved siden af, så der er intet at vedligeholde, når siderne ændres. Er der ingen kant, kigger de ind fra siden af skærmen (så er der plads næsten overalt). Første gang efter 1 minut på hjemmesiden, eller når man har stået samme sted i 20 sekunder, så 4 minutters pause, og højst to gange pr. side (Lucas' valg). Vi gemmer ikke noget, så tiden kan ikke tælles på tværs af sider. Kommer man fra en af vores andre sider, venter de derfor kun 20 sekunder. Ruller man forbi, før de når at sige noget, tæller det ikke, og de prøver igen efter 8 sekunder. "Gå væk" stopper dem på den side. De går selv efter 20 sekunder. Prøv med `?maskot`, så kommer de hurtigt.
- **Højst to "Vidste du?" ad gangen** (Lucas' ønske, `MEST` i `maskot.js`): efter den anden siger de farvel og går selv efter 12 sekunder. Parret øverst på forsiden kommer først igen, når siden åbnes på ny.
- **Nederst på siderne** kommer én af dem, tilfældigt valgt og aldrig begge, op over den grønne kant og siger "Vidste du?". Altid på den første side, man lander på, og på cirka hver anden af de næste, tilfældigt (Lucas kunne ikke finde dem, da det kun var den første). Det afgøres ud fra, om man kom fra en af vores egne sider, så intet gemmes, og `privatliv.html` passer stadig. Den dykker selv ned efter 16 sekunder. Er der tekst eller knapper lige over kanten, flytter den sig mod venstre eller bliver væk. På telefon fylder bunden hele skærmen, så dér kommer den op over den tynde streg inde i bunden (`.foot-bund`).
- `images/maskot/` er ansigterne klippet i lag (hoved, øjne, pupiller, øjenlåg, blad og to hænder), så de kan kigge rundt, blinke og følge musen. Lilleørs filer begynder med `li-`.
- Forhåndsvis bunden med `?maskot`, `?maskot=askoer` eller `?maskot=lilleoer`.
- Fakta står i `maskot.js` på da/en/de, højst ca. 100 tegn hver. **Hver "Vidste du?" har altid en kilde med link** (Lucas' ønske): kildens navn står sammen med teksten, og linket står i `KILDER` i samme rækkefølge. Vagthunden tjekker linkene. Flere fakta med kilder ligger i dokumentet "30 nye Vidste du?". "Danmarks varmeste sted" passer ikke (DMI: Frederiksberg og Langeland).

## Sortlister (24. dec 2026)
- En besøgendes antivirus (TotalAV) blokerede kalenderen, fire dage efter at domænet var købt. Vagthunden tjekker derfor hver dag fem gratis kilder (`vagthund/sortlister.py`) og melder et træf som de andre fejl. Kør kun det tjek med `python3 vagthund/sortlister.py`.
- Undgå ting, som sikkerhedsprogrammer kan reagere på: usynlig tekst, sider der viser noget andet til søgemaskiner end til mennesker, og scripts fra fremmede adresser.

## Æblespillet "Grib æblerne" (dec 2026)
- `aeblespil.html` (også `en/` og `de/`): grib æblerne med kurven på ét minut. Rød og grøn giver 1 point, guld 5, rådden -3. Man vælger Askør eller Lilleør, og den anden hænger i træet. To kan spille sammen (A/D og piletaster, eller en finger hver). Bedste resultat huskes kun, mens siden er åben; intet gemmes på enheden, så `privatliv.html` passer stadig.
- Spillet findes kun inde i universet (se næste afsnit).
- Siderne bygges af `python3 spil/byg.py` (menu og footer kommer fra `billedarkiv.html`, så byg igen, når de ændres). Tekster står i `spil/byg.py` og øverst i `aeblespil.js`. Tæl `V_JS`/`V_CSS` op i `spil/byg.py` ved ændringer.
- Figurerne er de samme billeder, klippet i led (`images/spil/askoer.webp`, `lilleoer.webp`; mål i `RIG` i `aeblespil.js`). Skal de have nyt tøj, skal de klippes igen med `rig.py`. Den og `ting.py` (æbler, kurv, løv, græs) ligger i project-files `aeblespil/kilde/`. Baggrunden er Belindas foto af plantagen (`foraar-10`) uden fasanen.
- `maskot.js` hentes ikke på spillets side.

## Askør og Lilleørs spil (dec 2026)
- **Den gamle oversigt med tre spil er væk (Lucas, 24. dec 2026: "de skal ikke findes længere på noget sted på siden").** `spil.html` sender videre til `univers.html`, så gamle links stadig virker, og åbner man en mission for sig selv (uden `?univers`), sender `mission.js` også til kortet. Kun `univers.html` står i `sitemap.xml`; missionerne har `noindex`. Til afprøvning kan en mission åbnes alene med `?proeve` eller `?univers`. Linjen under "Askø for børn" på Turist, kortet "Hvem er vi?" (`maskot.js`) og taleboblen på forsidens vinkort peger på `univers.html`. Den er med vilje ikke i menuen.
- `faergespil.html` "Sejl til Bandholm": man styrer færgen op og ned, samler æblekasser og sejler uden om bøjer og både. Kragenæs er fælden (Lucas): omkørselsskiltet får færgen til at snurre rundt og koster 6 minutter ligesom alle andre sammenstød, og så siger de "Uhh, jeg bliver helt ør!" (Lucas' ordspil). Ved 45 minutter har man tabt, og tallene øverst i `faergespil.js` passer til, at man kan klare tre sammenstød, men ikke fire (kun to var for svært, Lucas 22. dec 2026). Marsvin og svaner er kun pynt og kan ikke rammes. Til sidst kommer Lolland Kommune (Lucas' ønske, men ordene "Final boss" må ikke stå der): et ringbind, der kaster med sager. Man skal være ud for den, så kastes æblerne af sig selv. Resultatet er minutter, sammenlignet med de 45 til Kragenæs. Hold det til kommunen som ringbind, aldrig rigtige personer eller kommunens våben. Hop direkte til kommunen med `faergespil.html?univers&boss`.
- `vaettelysspil.html` "Find vættelys": bygget om 24. dec 2026, se "De ombyggede missioner" under universet. Fakta er fra GEUS ("Danske forsteninger") og lex.dk (belemnitter, tordensten) og står i `fakta` i `vaettelysspil.js`; teksterne står i `spil/byg.py`. At de kan findes på Askø og Lilleø, har vi fra Lucas (22. dec 2026).
- Koden: `spil-faelles.js` (figurer, lyd, paneler, ur) bruges af de to nye spil, `spil.css` af alle. Siderne bygges af `python3 spil/byg.py`. Tæl `V_FAELLES`/`V_NYE`/`V_SPILCSS` op dér ved ændringer. Intet gemmes på enheden.
- Billederne i `images/spil/hav` og `images/spil/strand` er lavet i Blender til os, så ingen fotorettigheder. Kilderne ligger i project-files `spilunivers/kilde/`.

## Askør og Lilleørs univers (dec 2026)

Universet er live fra 23. dec 2026 og er det eneste sted, spillene findes. Rammen står i spilbiblen: https://claude.ai/artifact/DYDdR2E2JguKkPS7pxe6rw.

- Universet er et 3D-kort over øerne (`univers.html`, se "Kortet" længere nede), hvor man trykker på steder og løser missioner. Otte missioner: `aebler`, `faerge`, `vaettelys` (de tre spil, vi har) og `koebmand`, `brandbil`, `hoest`, `losseplads`, `sommerhus` (nye, én fil pr. mission i `spil/missioner/`, se `LAESMIG.md` dér).
- **Aftalen mellem kort og mission.** Kortet åbner missionen i en ramme over hele skærmen: `mission.html?univers&hvem=a|l&lyd=1|0`. `mission.js` (hentes i `<head>` på alle spil) skjuler så menu og bund, springer valget af figur over og sender beskeder til kortet med `postMessage` til vores egen adresse: `{univers:1, mission, type}` hvor `type` er `klar`, `resultat` (med `aebler` 1-3), `lyd` (med `til`) eller `luk`. Kortet beholder det højeste antal æbler pr. mission i hukommelsen. Intet gemmes på enheden.
- I universet kan man ikke tabe. Grænserne for 2 og 3 æbler: æblespillet 20 og 40 point, vættelys 8 og 16 point, færgen: Kragenæs giver 1, Bandholm 2, Bandholm på højst 30 minutter 3. De er sat efter skøn og ikke prøvet på børn.
- Musikken er små melodier, der laves i browseren (`Mission.musik` i `mission.js`). Jeg har ikke kunnet høre dem, kun tjekket, at de spiller. Lyt dem igennem, før det går live.
- `certifikat.js`: certifikatet "en sand Askø-Lilleøer", som kortet viser med `UniversCertifikat.vis({hvem, aebler, sprog})`, når der er et æble fra alle otte. Tegnes på et lærred og kan gemmes som billede. Navnet, man kan skrive, gemmes ikke.
- `spil/proevekort.html` er et prøvekort uden 3D til at prøve missionerne med. Det skal ikke linkes nogen steder og kan slettes, når det rigtige kort er færdigt.
- Universets navn står ét sted: `NAVN` øverst i `mission.js` (og `univers` i `certifikat.js`). Navnet er valgt af Claude og kan ændres af Lucas.
- Tæl `V_MISSION`, `V_FAELLES` (også i `certifikat.js`), `V_NYE`, `V_JS` og `V_SPILCSS` op i `spil/byg.py` ved ændringer.
- **Hastighed (23. dec 2026).** Det, der ligger stille, tegnes én gang i et lærred og lægges ind som ét billede: stenene i Vættelys (`lag`), marken i Høsten (`laegMark`), rummet i hulen (`fastRum`) og marken i Brandbilen (`laegGrund`). Ændrer noget stillestående udseende, skal laget tegnes om, ellers ses det ikke. Billeder, der først bruges senere, hentes efter startskærmen: `S.koer(først, senere)`, og spørg med `S.har(['navn'])`, før de bruges. Trykker man på Start, før billederne er hentet, husker `S.start` valget og går i gang bagefter. `sand-smal.webp` er midten af `sand.webp` til telefoner på højkant; lav begge, hvis stranden ændres. Inde i universet hentes `script.js` ikke (menuen ses ikke dér). Målt uden gevinst: AVIF, `img.decode()` og at samle armenes små tegninger. Måleværktøjer: project-files `spilunivers/kilde/maaling/`.
- **De nye missioner (dec 2026):** `koebmand`, `brandbil`, `hoest`, `losseplads` og `sommerhus` er bygget, hver i sin egen tråd, og flettet ind her. Hver mission har sit `v_js`, `v_css` og `v_billeder` i `spil/missioner/<navn>.py`; tæl dem op ved ændringer (billederne hentes med `v_billeder`).
- **Genbrugspladsen (hed Lossepladsen til 23. dec; filerne hedder stadig `losseplads`) med spilmotor (dec 2026, prøve på Lucas' ønske om sjovere missioner):** `losseplads.js` henter selv Phaser 4.3.0 (`spil/motor/phaser.min.js`, MIT, licensen ligger ved siden af) og lader den tegne pladsen, containerne, manden, Fejø og effekterne i sit eget lærred, som lægges ind under missionens lærred. Uden WebGL tegner Phaser på almindeligt lærred. Askør, Lilleør, traileren, måleren og telefonen tegnes stadig oven på med de fælles dele. Kastet er regnet i filen selv (`skridt()`), i de samme mål som kameraet i baggrundsbilledet (`KAM`, fra `bg.py`), så tingene står og flyver rigtigt i billedet. Phaser sættes på pause sammen med missionen (`S.saetPause` er pakket ind). Gotcha: et felt i et Phaser-billede må ikke hedde `0`, for så viser Phaser det første felt i stedet. Prøvespiller: `?proeve` giver `window.__losseplads` (`find(i)` regner et kast ud, der rammer container `i`); robotten ligger i projektmappen under `spilunivers/kilde/proevespillere/losseplads-kast.js`. Kæmpen, der fejer Fejø (tryk på øen), er en gemt spøg og giver ingenting.
- Billederne til de nye missioner er tegnet med Blender som Python-modul (`pip install bpy`), aldrig fotos. Kilderne ligger i projektmappen, ikke i repoet: `spilunivers/kilde/koebmand/`, `spilunivers/hoest/kilde/` (kør `render.py`, `mark.py` og `pak.py`; tallene for sværhedsgrad står øverst i `hoest.js`) og `spilunivers/kilde/sommerhus/`.
- **Renovér et sommerhus** (`sommerhus.js`): huset er 32 lag fra samme kamera (`hus.py` tegner dem, `pak.py` beskærer, pakker og skriver lagenes plads ind i linjen `const DATA` i `sommerhus.js`). Vægge og dør er hvide billeder, som farves i browseren, så en ny farve kun er en farvekode i `VAEG` eller `DOER`. Et nyt valg er et nyt lag i `hus.py` (i `PLAN`), et navn i `GRUPPER` og en tekst på da/en/de. Man kan ikke tabe og der er ingen tid: 1 æble for at blive færdig, 2 for mindst 4 af de 7 slags, 3 for alle 7.
- (Forældet fra 24. dec 2026, se "De ombyggede missioner".) **Sommerhuset har modstand (dec 2026, efter Lucas' "skal nok bare piftes lidt op i sværhedsgraden"):** idéen er den samme, men et valg er ikke lavet, før arbejdet er gjort. `vaelg()` sætter et `job` med ringe på huset (`pkt` i `GRUPPER`, 3 tryk pr. ring = `SLAG`; væg og tag har tre ringe, vinduer to, hegn tre, haveting én). Det gamle billede (`gammelt`) tones ud, efterhånden som der trykkes. Et nyt valg fortryder det halve arbejde. Gæsterne kommer med færgen efter `TID` = 90 sekunder (uret i panelets hoved), og så slutter missionen af sig selv; Færdig-knappen slutter stadig før tid. En måge lander på taget op til tre gange: tryk på den inden `SIDDER` sekunder, ellers klatter den på noget, der er lavet, og den gruppe tæller først igen, når klatten er tørret af (to tryk). Ringe og måge holdes fri af knapperne øverst og figuren (`inde()`). Tastatur: samme valg igen er et tryk på næste ring, og knappen `.sh-ekstra` (ses kun med fokus) jager mågen eller tørrer klatten. `?proeve` giver `window.shProeve` til prøvespilleren. Æblerne er uændrede (7 grupper = 3, mindst 4 = 2). Kun prøvet med prøvespiller i Chromium, ikke på børn, og en prøvespiller klarer alt på 15 sekunder, så de 90 sekunder er et skøn.
- (Forældet fra 24. dec 2026, se "De ombyggede missioner".) **Købmanden skifter undervejs (dec 2026):** efter de fem første kunder følger ordrens størrelse spilleren (`snit` = sekunder pr. vare: hurtig 2-3 varer, langsom 1-2). Højst `FORTRYD` = 3 kunder skifter mening, når de har fået den første vare (`fortryd()`: et ønske bliver til en anden vare og popper i boblen). De sidste `MYLDER` = 35 sekunder har færgen lagt til (horn, døren står åben): kunderne går hurtigere ind og ud og venter kun en vis tid, vist som en streg i ønskeboblen (`taal`, lodret i den høje boble på telefon). Løber den ud, går kunden uden varer (`gik()`), og man får ingen kunde for det. Tålmodigheden følger også `snit`. Æblerne er uændrede (6 kunder = 2, 10 = 3). `?proeve` giver `window.kbProeve`. Husk: `koebmand.js` bygges af `koebmand.src.js` i projektmappen (`spilunivers/kilde/koebmand/`), som er skrevet tilbage med de samme ændringer.
- Missionernes egne lyde laves med `S.tone(...)`. Start- og slutskærmen strammes selv på en liggende telefon i universet (nederst i `spil.css`).
- **Figurerne skal leve** (Lucas, 23. dec 2026: de stod for stift). `S.fig.a`/`S.fig.l` i `spil-faelles.js` ånder, vipper og svinger armene af sig selv, og den, der står nærmest talebolens spids, bevæger munden. En mission kan desuden sætte `haeld` (læn, i radianer), `greb = [[x, y], [x, y]]` (hænderne rækker hen til to punkter på skærmen, fx et rat eller et strålerør; `null` slipper), kalde `gys()` (farer sammen) og `jubel()`, og tegne i to omgange med `tegn(c, x, y, s, 'krop')` og `'arme'`, når noget skal ligge mellem krop og hænder.
- **Levende led (23. dec 2026, slået til i alle missioner og hulen; æblespillet og certifikatet har stadig de gamle figurer).** Figurerne er fars malede billeder i lag, ikke 3D, så de har ikke fået et skelet i Blender. I stedet kan `spil-faelles.js` bøje de samme billeder: `g.led = true` giver armene albuer (ærmet skæres i skiver og lægges ud ad en bane skulder-albue-hånd), benene knæ, og kroppen flytter vægten. Ansigtet røres ikke. Oven på hvilen lægges små bevægelser: `g.gang` (-1 til 1, over 1,3 er løb), `g.jubel()` (går ned i knæ og springer), `g.gys()`, `g.vink`, `g.peg = [x, y]` (peger på et punkt på skærmen, den anden hånd i siden), `g.hold = true` (en hånd på æblet) og `g.spil('op')` (dukker op nedefra). `g.greb` virker som før, nu med albuer. Uden `g.led` tegnes figurerne præcis som før. `led-proeve.html` viser alle bevægelser (`?led=0` er den gamle udgave, `?vis=gaa,jubel`, `?toej=brand`, `?live`). `lav()` sætter `led` på `S.fig.a` og `S.fig.l`; en figur lavet direkte med `figur()` har det ikke, før man selv sætter det. Når de holder på æblet, går armen bag om hovedet, og kun hånden ligger foran, så ansigtet er frit. Svaghed: de kan kun ses forfra, så gang er et vralt. Lucas bad om "lidt mere kapow" over figurerne og har fået filmen, men har ikke selv set det i missionerne endnu.
- **Filmen i starten af Brandbilen (Lucas' ønske 23. dec 2026).** Første gang man trykker Start, ser man brandstationen forfra, porten går op, brandbilen kører ud, gnomen dukker op af lugen, og så stiger man op til kortet (`FILM`, `trinFilm` og `tegnFilm` i `brandbil.js`; 5,6 sekunder, et tryk springer den over, og den vises ikke med "mindre bevægelse" eller i næste omgang). Garagen er tegnet efter fotoet fra 2012: hvide blokke, rød plade i gavlen, bred port. Tre billeder (`station`, `station-port`, `station-bil`) laves af `r_station.py` og `pak_station.py` i project-files `spilunivers/brandbil/kilde/`; målene (`ST`) står i `brandbil.js`. Kameraet ser lige ind, så bilen bare kan gøres større, som den kommer nærmere.
- **Tøj.** Tabellen `TOEJ` i `spil-faelles.js` har fire sæt: `brand`, `regn`, `kaptajn`, `nisse` (billederne `images/spil/toej/<askoer|lilleoer>-<navn>.webp`, hentes selv i `S.koer`; ret `V_TOEJ`, når de ændres). En mission kan selv sætte `S.fig.a.toej = 'brand'`, og kortet sender spillerens valgte tøj med som `&toej=<navn>`, så figuren har det på i alle missioner. Hovedet røres aldrig, og de får **aldrig hat eller hjelm**: de skal beholde æblet på hovedet (Lucas, 23. dec 2026, da han så brandhjelmen). Kun krop og ærmer males om. Nyt tøj laves med `toej.py` i project-files `spilunivers/kilde/toej/` (tabellen `STIL`); `rig-proeve.html` samme sted viser figurerne i alle stillinger.
- **Hulen (`hule.html`, `hule.js`, `spil/missioner/hule.py`).** Askør og Lilleørs hjem under jorden i plantagen på Lilleø (Lucas' idé 23. dec 2026). Hulen er faldefærdig, når man kommer første gang (Lucas: "alt er faldfærdigt, og der løber vand ind"), og æblerne bruges på at sætte den i stand. `VARER` i `hule.js` har tre slags: syv skader (`slags: 'skade'`: tag 2, dør 2, gøre rent 1, gulv 2, pejs 3, rådne æbler 1, knagerække 1), fire sæt tøj (først når knagerækken hænger, `efter: 'garderobe'`) og fire ting til hulen (tæppe og gyngestol efter gulvet, billede og lyskæde efter rengøringen). Det koster 24 æbler i alt, præcis det man kan tjene i de otte missioner; ret priserne samlet, hvis en mission kommer til eller går fra. Første tryk viser prisen, andet tryk køber. Lyset er koldt, til pejsen er muret op; så tones der over til det varme rum. Hulen er ikke en mission og giver ingen æbler. Kortet åbner den med `&ae=<æbler tilbage>&har=<købt, kommadelt>`, og hulen svarer med `koeb {ting, pris}` og `toej {toej}` gennem `Mission.send`. Kortet husker det købte, så længe siden er åben; intet gemmes. På kortet vipper hulens mærke med en lille rød prik (`.prik.hule.kan`), når der er æbler at bruge; `HULESKADER` og `HULEALT` i `spil/kort/kilde.js` skal følge `VARER`. Billederne er tegnet i Blender (project-files `spilunivers/kilde/hule/`): `hule.py` tegner det færdige rum i varmt og koldt lys (`bund`, `bund-kold`) og hver ting og hver skade for sig i begge lys; `pak.py` skærer det ud, der er anderledes end rummet, lægger det i `images/spil/hule/` og skriver alle mål (`MAAL`) ind i `hule.js`. En skade er altså et billede, der ligger oven på det færdige rum, til den er lavet. Dryp, vandet ned ad væggen, fluer, støvskyen og ildens skær tegnes i browseren. På smalle skærme kan rummet trækkes til siden. Med `?proeve` findes `window.huleProeve` (prøvespiller: project-files `spilunivers/kilde/proevespillere/hule2.js`).
- (Forældet fra 24. dec 2026, se "De ombyggede missioner".) **Missionerne må ikke være ens hele vejen** (Lucas, 23. dec 2026: de blev kedelige). Høsten er lavet om som prøve og viser de tre greb: noget ændrer sig undervejs (30 sekunder før tid trækker regnen op fra venstre, himlen bliver mørk, og mejetærskeren kører hurtigere), der sker noget uventet (torden 12 sekunder før tid, så de sidste dyr løber hjem; vognen kører hjem, når den har fået to tanke, og en tom kommer ind fra højre), og kortet husker det (se "Spor" under kortet). Tallene står øverst i `hoest.js`: `TID` 85 sekunder, `REGN` 30, `N` 56, `TANK` .34. Målt med prøvespillere: første gennemkørsel giver ca. 85 % på et minut, resten er oprydning i regnen. De andre missioner er ikke lavet om endnu.
- **De ombyggede missioner (natten til 24. dec 2026, Lucas: "lidt kedelige" og "spillet skal vare 1 min maks").** Stederne er de samme, det, man gør, er nyt. Hver har en bevægelse, man kan blive god til, et valg med risiko og en vildere slutning, og varer højst 60 sekunder. Tallene til at skrue på står samlet øverst i hver fil, og `?proeve` giver en krog til prøvespillere (`window.__<navn>`). Prøvespillerne og kilderne ligger i projektmappen (`spilunivers/kilde/...`, se hukommelsen). Æblespillet og Færgen er ikke ændret (Lucas: æblespillet er "sødt nok i sig selv").
  - **Genbrugspladsen** (`losseplads.js`, Phaser): træk bagud, sigt, slip. 12 ting i tre læs, containerne flytter sig, den sure mand går efter det, der ligger på jorden. Fejø i horisonten er en gemt spøg. På stående telefon står containerne i bånd, der ikke dækker hinanden (`OPST.hoej`: tre eller to bagerst ved hegnet, to helt fremme, højst én imellem), fordi Lucas 24. dec ikke kunne se de bagerste bag de forrestes skilte. Reglen: et skilt foran må ikke nå op over kanten på en container bagved.
  - **Høsten** (`hoest.js`): man styrer selv (fingeren holdes, hvor mejetærskeren skal hen; slip = stop). Lige baner langs det høstede giver fart, og så tømmer traktoren i farten. De sidste 18 sek. (`REGN`) går en regnfront hen over marken; vådt korn er mørkt og kan ikke høstes. `TID 60`, `N 64`, `TANK .2`, æbler ved `TO 50` og `TRE 80` % i vognen. Dyrene løber bare væk.
  - **Vættelys** (`vaettelysspil.js`): stranden glider forbi i 54 sek., intet ur (en streg viser, hvor langt man er). Tryk på det, man tror er et vættelys; det vendes i et nærbillede (rigtigt 0,9 sek., forkert 1,7), og imens kan man ikke samle andet op. Bølgen kommer hvert 6,4 sek. og gør farverne tydelige. Ét søpindsvin til sidst. `AEBLER = [6, 14]` point. Nye billeder: `bund*`, `ting*`, `naer`, `ikoner` i `images/spil/strand/` (de gamle `sten` og `sand*` bruges ikke mere).
  - **Brandbilen** (`brandbil.js`): man styrer selv bilen (mod fingeren eller piletaster); for hurtigt i svinget = ud i rabatten. Den kører selv resten, hvis kørslen nærmer sig 30 sek. Slukning: vand til 24 sek. (glas på bilen; var 15, men Lucas 24. dec: "løber tør for vand så hurtigt at det stort set er umuligt", så `TANK 24`, `SLUK_TID 1.5`, `BRAND_TID 10`), vinden bærer gnister til seks halmballer, våd halm tager ikke ild. Æbler efter reddede baller (3 og 5 af 6). Filmen i starten er uændret. `flamme.webp` og `halm.webp` bruges ikke mere.
  - **Købmanden** (`koebmand.js`): op til tre kunder ad gangen med tålmodighedsstreg; varen går til den mest utålmodige, der mangler den. Ovnen passes (tryk ind, tryk ud; gyldne = tre boller, for sent = brændt), tre kasser fra færgen fylder hylderne, og de sidste 15 sek. har færgen lagt til. `TO 10`, `TRE 24` glade kunder. Kildefilen i projektmappen er repoets fil med `/*ARK*/null/*ARK*/`.
  - **Sommerhuset** (`sommerhus.js`): fem arbejder med hver sin bevægelse (male i strøg, sømme taget, trække vinduer på plads, slå pæle i, slå græs i baner). Sjusk kan ses og koster det sidste æble. Færgen sejler i en stribe i panelet, og gæsten (den anden nisse) kommer de sidste 15 sek. Dør følger malingen, terrasse og hegn deler fane, haveting tæller ikke i æblerne.

### Kortet (`univers.html`)

- Siden bygges af `spil/byg.py` (`byg_kort`) på dansk, engelsk og tysk. Den har ingen menu og ingen sidefod. Tekster, de otte missioners pladser og de små steder med "Vidste du?" står i `KORT`, `KORT_MISSIONER` og `KORT_STEDER` i `byg.py`. Fakta hentes fra de godkendte i `maskot.js`.
- Selve kortet er three.js, pakket til én fil: `universkort.js`. Kilden ligger i `spil/kort/`: `kort.js` (scenen, kameraet, turen ned), `kilde.js` (alt, man trykker på: æbler, linjen nederst, rammen til missionerne, certifikatet), `stilarter.js` (farver og lys: Højsommer om dagen, Blå time fra kl. 20 til 6), `tekstur.js`, `natur.js`, `film.js`, `lyd.js` (bølger, måger og vind, lavet i browseren) og `flad.js` (reserven). Byg med `cd spil/kort && npm install && sh byg.sh`. Ret aldrig i `universkort.js`.
- Kortdata (`spil/kort/data.json`) laves af `python3 data.py data.json` ud fra stedsdatabasen i projektmappen (`spilunivers/stedsdatabase/`). Kun steder på listen `BRUGT` kommer med, og kun med id og plads, så ingen navne eller noter fra databasen ender på siden.
- Husene i Askø by: højde, væg og tag kommer fra BBR (`bygningsdata.json` i projektmappen), og `spil/kort/huse-set.json` retter væg og tag for de 60 huse, der kan ses tydeligt på skråfotos (koderne står i `data.py`). Skråfotos er kun forlæg og må ikke vises. Efter en ændring: `python3 data.py data.json`, `sh byg.sh` og nye reservebilleder.
- **Reserven.** Kan browseren ikke tegne 3D, eller er enheden alt for langsom (målt, før man flyver ned), vises kortet som et billede (`images/spil/kort/flad-<årstid>.webp` og `flad-hoej-<årstid>.webp`, otte i alt) med de samme steder at trykke på. Billederne og stedernes pladser laves af `node spil/kort/flad-billeder.js` (kræver en lokal server på port 8765 og Playwright) og skal laves om, når kortet ændrer udseende. `?fladt` tvinger reserven frem.
- Til afprøvning: `?proeve` (stopper animationer og giver `window.proeve` og `window.proeveUnivers`), `?dag`, `?aften` og `?aarstid=`. I en browser uden grafikkort skal Chromium startes med `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
- Har man slået "mindre bevægelse" til, flyver man ikke ned. Kortet toner bare frem.
- Linjen nederst (`.u-linje`) er med vilje en anelse gennemsigtig. En helt dækkende bjælke oven på lærredet gav et fladt bånd øverst på kortet i Chromium uden grafikkort.
- `certifikat.js` lægger ikke `UniversCertifikat` på `window` (det er en `const`), så kortet spørger med `typeof`.
- **Årstider.** Kortet følger sidens årstid med samme måneder som `script.js` (`aarstidNu` i `stilarter.js`; jul vises som vinter). Sommer er stilen, som den står. Vinter, forår og efterår er kun andre farver oven på (`AARSTID` i `stilarter.js`): sne og nøgne træer, raps og æbleblomster, gule og røde træer. Om aftenen regnes farverne om, så sneen bliver blålig. `?aarstid=vinter`, `foraar`, `sommer` eller `efteraar` viser en bestemt årstid.
- **Spor efter missionerne.** `kort.spor(id)` kaldes fra `luk()` i `kilde.js`, når en mission med æbler lukkes. Alle otte har et (`levende.spor` i `kort.js`): `hoest` gør marken ved Lindholm-siden til stubmark med halmballer, og de andre sætter en lille ting af enkle klodser ved stedet (brandbilen holder ude, flag og kasser ved købmanden, fyldte æblekurve i plantagen, sandslot på stranden, tom trailer på lossepladsen, flag ved sommerhusene, flagguirlande på havnen). Er alle otte klaret, kaldes `fest`: guirlander og flag i Askø by. Det gælder kun den omgang, intet gemmes, og reserven uden 3D viser det ikke.
- **Startskærmens tekst (dec 2026, Lucas bad om den).** To korte afsnit under overskriften: hvem Askør og Lilleør er (`om`), og hvad man skal (`ind`), i `KORT` i `spil/byg.py` på da/en/de. Hold dem korte: skærmen skal kunne ses uden at rulle på en telefon med browserens bjælker fremme (390x664, 360x640) og liggende (844x390); reglerne nederst i `univers.css` gør figurerne mindre dér. Mål med `proevespillere/start.js`.
- **Liv i Askø by (altid, dec 2026).** `levende.liv` i `kort.js` er en liste af funktioner, som `tegn()` kalder med tiden: en rød traktor med halmvogn kører de to lange veje, der mødes i byen, frem og tilbage (ruten findes ud fra vejdata, ikke faste numre), en drage står over skolens plæne og stære kredser over tagene (kun om dagen), og en sejlbåd sejler en runde på åbent vand fri af land og færgeruten. Bygget af de samme klodser som sporene (`boks`, `cyl`). Gadekær og søer har fået en lysere farve. Reservebillederne er lavet om bagefter.
- **Færgen på kortet ligner M/F Askø (Lucas, 23. dec 2026: "Få færgen til at ligne den rigtige askø færge").** Bygget i `kort.js` efter `images/faerge-paa-vandet.jpg` og `faerge-kragenaes.jpg`: blåt skrog med hvid stribe og rød bund, åbent gråt vogndæk, klappen i stævnen slået op, det lange hvide hus i den ene side med "ASKØ - BANDHOLM", styrehus med orange tag og mast med bom, to hvide skorstene med blå spids, redningsflåder og tre køretøjer på dækket. Navnene er lærreder lagt på som flader. Modellen er ca. 44 enheder lang, x er fremad, og den vendes en halv omgang på hjemturen.
- **Sælstenen ligger i vandet vest for havnen (Lucas viste stedet på et skærmbillede 23. dec 2026).** Stedsdatabasens nål stod nord for byen; pladsen rettes i `spil/kort/data.py` (og står i `data.json`), ikke i stedsdatabasen. Pladsen er aflæst efter hans billede og kan være 100 m forkert. På kortet er den en grå sten med to små ved siden af og en sæl, der af og til løfter hovedet (`levende.sael`). Sejlbådens runde holder mindst 95 m afstand.
- **Fri flyvning (dec 2026).** Kameraet på 3D-kortet styres af `spil/kort/styring.js` (ikke længere three.js' OrbitControls, som kun kunne dreje om øens midte). Man tager fat i jorden og trækker kortet rundt (det punkt, man tog fat i, bliver under fingeren, og kortet glider lidt videre, når man slipper), hjulet eller et knib zoomer mod det sted, man peger, helt ned til 75 m (`minDistance`), højre museknap eller Skift og træk drejer og vipper, to fingre drejer, og to fingre side om side op eller ned vipper. Piletaster/WASD flytter, Q og E drejer, plus og minus zoomer, og to hurtige tryk flyver tættere på. Til mus er der to runde knapper under lydknappen, der drejer kortet (`.u-drej`, skjult på telefon). `styr.land` holder sigtepunktet i nærheden af land (højst 60 m ude, når man er helt tæt på, og ellers en femtedel af afstanden til jorden), så man ikke ender på åbent hav; steder med en prik på havet tæller som land (`kort.kend`). `flyvTil` og `heleKortet` flytter stadig kameraet selv; styringen læser stillingen af kameraet bagefter (`synk`). Et tryk i kortet afbryder en flyvning til et sted, men ikke dykket ned i en mission. Nederste linje fortæller, hvordan man flyver, indtil man selv har prøvet (`kort.selv`). Traktoren er stor på afstand og i rigtig størrelse tæt på. Prøves med `spilunivers/kilde/proevespillere/fly.js` i projektmappen (rigtige muse- og fingerbevægelser; `window.proeve.styr.stilling` og `.paaJord(x, y)`).
- **Hulen på kortet.** `HULE` i `stilarter.js` er hulens plads i forhold til stedet `lilleoe-plantagerne`. `kort.js` rydder en lysning i æbletræerne og bygger græshøjen med stengang, rød dør og skorsten; Askør og Lilleør står foran. Prikken (`.prik.hule`) er aldrig med i en klynge; ligger den for tæt på et æble, rykkes den til siden.
- **Røde prikker med historie.** Teksterne skrives uden for repoet i project-files `spilunivers/steder-historier.json` (tråden "Saml historier til stederne på kortet"). `python3 spil/kort/historier.py <filen> /mnt/project-files/` henter kun det, siden må vise, ind i `spil/kort/historier.json`: tekst, kilder og billeder med `lov: true` (billeder uden for repoet kopieres uændret til `images/spil/steder/`; arkiv.dk-vandmærket må ikke beskæres væk). Kilder uden link (en bog eller en avis) vises som almindelig tekst. Billeder fra Askø Museum er webp uden nummer i navnet; de tre af Ellehammer på Lindholm er fra Lolland-Falsters Historiske Samfunds årbog 1987. Kun billeder, der viser netop stedet, må lægges på. `byg_kort` lægger historien på stedet, og `historie()` i `kilde.js` viser den i en `<dialog>`: tekst til venstre, billeder til højre (dengang først, så i dag), kilder nederst, smal boks uden billeder, stablet på telefon. Steder med mission har linket "Læs historien" i linjen nederst. Steder uden for hele kortet (Lindholm, bopladsen på havbunden) står i kanten med navn. Kør `node spil/kort/flad-billeder.js` igen, når der kommer nye steder, ellers mangler de i reserven.
- **Figenplantagen bag Askø-Krukken** er i OpenStreetMap en skov. `data.py` flytter den til plantagerne med mærket `figen` (Lucas, 23. dec 2026), og `kort.js` planter lave træer i rækker dér.
- **Kirken** er bygget for sig i `bygKirke()` i `huse.js` efter skråfotos og BBR: tårn i vest med kamtakker og glamhuller, skib, lavere kor mod øst, våbenhus mod nord. Den følger ikke de almindelige husregler, og målene står som rigtige meter i funktionen.
- **Husene (dec 2026)** bygges i `spil/kort/huse.js`, ét ad gangen: grundridset deles i længer, der hver får tag med rygning, og højder, farver, tagform, skorstene og solceller kommer fra feltet `s` på huset i `data.json`, når det er set på skråfotos, ellers fra BBR og til sidst et gæt. `OP` i `kort.js` (1,15) er det eneste, der gør huse og træer højere end i virkeligheden.
- **Træerne (dec 2026)** står, hvor de gør i virkeligheden. `spil/kort/traer.py` finder 15.489 trækroner i Metas og World Resources Institutes åbne højdekort (CC BY 4.0, skal krediteres; det står øverst på kortet) og skriver `traer.json`. `skov.js` tegner dem: rigtige træer tæt på kameraet og enkle klynger langt væk. Æbletræer og figentræer plantes stadig i rækker af `kort.js`. Poppelrækken ved Østerhovedvej er fjernet, fordi den ikke findes på fotos.
- **Havnen (dec 2026)** er tegnet af efter det lodrette skråfoto i `spil/kort/havn.js` (kaj, færgeleje, broer, stenmoler, pæle og både; alle tal er meter på kortet). Veje og broer fra kortdata inden for `HAVN` tegnes ikke, så ret havnen dér.
- **Målt hus for hus (runde 2, dec 2026).** Øerne blev delt i otte områder, og hvert hus er sat efter skråfotos fra flere sider. Resultaterne ligger i project-files `spilunivers/kilde/runde-2/huse/` (`omraade-N.json` = huse, `-land`, `-traeer`, `-detaljer`, `-rettelser`). `python3 spil/kort/saml-set.py <mappen>` samler dem til `spil/kort/set.json`, som er det eneste, siden bruger; ret aldrig `set.json` i hånden. Private noter kommer ikke med. Skråfotos er kun tegneforlæg og må ikke vises.
- **Filerne til det:** `ting.js` (containere, haveaffald, hække, både, bistader), `facader.js` (målte vinduer, døre, porte og skilte), `saerlige.js` (købmandens butiksfront, shelters), `dyr.js` (hulens høj, Askør og Lilleør, heste, surfere). Figurernes stillinger på kortet laves af `node spil/kort/figurer.js` til `images/spil/kort/figurer.webp`; ansigterne er fars og ændres ikke.
- **Lucas' rettelser 23. dec 2026, som ikke må forsvinde igen:** cykelskuret ved havnehuset har samme farve som havnehuset, der har glasgavl mod havnen; de tre huse ved plantagen på Lilleø (543-545) er gule; containerpladsen har præcis tre blå containere og bunker af haveaffald ud mod vandet; hestene går ved Gosmers gård; der er figenplantage bag Krukken; brandstationen har den store port fra portfilmen; æbletræerne på Lilleø står i tætte rækker nord-syd med læhegn imellem.
- **Kompasset** nederst til højre drejer kortet: pilene drejer, man kan trække i skiven, og et tryk på den vender nord opad (`styring.js` og `kilde.js`).
- **Hastighed (dec 2026).** `film.js` samler alle lyseffekter i ét sidste gennemløb (glød i halv størrelse), skyggen tegnes én gang, og kortet tegnes højst ca. 60 gange i sekundet. Nye effekter skal ind i samme gennemløb, ikke som et ekstra, for det var dem, der gjorde kortet langsomt på Lucas' MacBook (31 ms pr. billede før).

## Leje af den gamle skole (PDF)

Priser, kontakt og husregler står kun i de tre PDF'er i `dokumenter/`. Ret dem i `oversaettelse/skole_pdf.py`, og kør `python3 oversaettelse/skole_pdf.py`, så bygges dansk, engelsk og tysk på én gang.

## Film og affald (22. dec 2026)

- "Askø på film" (`#film` på Turist, da/en/de) er kun links til TV Midtvest og YouTube. Indlejr ikke afspillerne, for de sætter cookies.
- "Affald" under "Det praktiske" på Øbo linker til REFA's side om Askø Containerplads. Skriv ikke åbningstider eller regler; den frie adgang er en forsøgsordning hos REFA.

## Forsidens top på pc: luftfotoet (22. dec 2026)

- På pc (fra 901 px) er de fem billeder i toppen skiftet ud med luftfotoet af begge øer. Teksten står i havet til venstre, øerne til højre, menuen er den samme lyse bjælke. Lucas valgte det blandt mange skitser (project-files `pc-top-luftfoto/`, nr. 6). Telefon og tablet (til og med 900 px) er uændret. CSS-blokken "Forsidens top på pc" står sidst i styles.css.
- Billedet (`images/front-oer-pc.webp/.jpg`) og `front-oer-pc-xl.webp` (3200 px, hentes kun på store, skarpe skærme) laves af `forside-top/luftfoto_pc.py` ud fra Folketidendes større udgave af fotoet, der ligger i projektets filer (`luftfoto-kvalitet/kilde/luftfoto-stor-bred.jpg`, ikke i repoet, da den ellers ville ligge offentligt). `images/hero-luftfoto-oer.jpg` bruges kun til at regne masken. Scriptet laver også telefonens `front-oer`. Scriptet toner havet ud mod venstre i billedets egne kantfarver, men holder Askø og havnen skarpe. Farvelisten `KV` i scriptet og `--kv` i styles.css SKAL være ens, ellers ses en kant.
- Havet tegnes videre til venstre (og til højre på meget brede skærme) med gradienter. Fotoet vises højst 2200 px bredt. Øen har luft til højre for Østerhoved (Lucas valgte det 23. dec 2026): `--w` er bredden på fotoets gamle udsnit og fylder 93 % af pladsen, og filen er `--f` (1,0181) gange så bred, fordi den også har det sidste vand til højre. Dér toner scriptet fotoet ud i `--kh`, som CSS tegner videre med. Ændres `--kh`, skal scriptet køres igen. Tjek altid 1280x650, 1385x740 (Lucas' MacBook), 1920x1000 og 3440 px.
- Det blå lag bag teksten er havblå med `mix-blend-mode:multiply` i 48 %. Lucas ville se mest muligt af det oprindelige billede, så gør det ikke mørkere. Kontrasten er målt lige omkring bogstaverne (mindst 4,5:1, overskriften mindst 3:1) på dansk, engelsk og tysk. Flyttes teksten eller fotoet, skal den måles igen.
- Den lille etiket ("Smålandshavet") må ikke stå i den lyse himmel. De to tomme felter i `.h-mag-grid` holder den nede i det mørke vand, også når teksten er længere på engelsk og tysk.
- Overskriften har ingen synlige kommaer og punktum (heller ikke på telefon). De står stadig i teksten i `<span class="tegn">`, så Google og skærmlæsere får "2 øer, 1 dæmning, 0 stress."
- De fem collagebilleder hentes ikke på pc, og pc-fotoet hentes ikke på telefon (`<source media>` med et tomt billede).
- Julegranen og påskeharen (som sidder på collagen) vises ikke i pc-toppen. Sneen falder ikke lige oven på teksten, fordi de hvide fnug lignede tegn ved siden af den hvide overskrift.
- Luften ned til "Med færgen" (96 px) ligger nu på `.h-forside+.s6-ankomst`, fordi toppen ikke har luft forneden.
- Luftfotoet er Anders Knudsens (Folketidende). Lov er der spurgt om, se billedrettigheder i projektets noter.

## Julekanen i luftfotoet (24.-26. december)

- På forsiden på pc (fra 901 px) og på telefon (til 620 px) flyver julekanen inde i selve luftfotoet i ca. 35 sekunder: ind fra øst, lavt hen over sommerhusene og Askø by med stjernestøv efter sig, en runde over Lilleø, tilbage øst om Askø, lavt og langsomt hen over det mørke hav foran øen, og til sidst væk i horisonten mellem Femø og Fejø. 24 gaver kastes ned (gården øst for sommerhusene, sommerhusene, Askø by, Lilleø og rækken af huse fra færgehavnen og op langs vestkysten) og bliver liggende, til turen er slut. Mens kanen flyver lavt forbi, står der "God jul til alle på Askø og Lilleø" og "Ho ho ho!" i det mørke hav (skrevet, siden har ingen lyd; engelsk og tysk tekst i `HILS_TEKST`). Lucas bad selv om gaven til gården, Lilleø-gaverne, gaverne til husene fra færgen og op, den længere tur, hilsenen og turen væk ved Fejø og Femø. Turen gentages højst tre gange. Tablet (621-900 px) og undersiderne har ingen julemand. `script.js` henter kun filen, hvor den skal bruges. Forhåndsvis med `?julekane`.
- `julekane.js` i roden er en dannet fil (ca. 600 KB, 160 KB pakket) med three.js pakket ind, så siden ikke henter noget udefra. Kilden er `forside-top/julekane/kilde.js`. Byg: `cd forside-top/julekane && npm install && sh byg.sh`.
- Kane, julemand og rensdyr er en 3D-model, der tegnes oven på fotoet med et kamera, der svarer til fotografens (horisonten `VH`, brændvidden `F`). Derfor passer størrelse, drejning og skygge af sig selv. Ruten står i `VEJ` (sekund, X, D, højde). Hold svingene bløde (højst ca. 45 grader i sekundet): Lucas syntes, den første udgave drejede underligt, da den vendte for skarpt. Hilsenen må ikke ramme sidens tekst til venstre eller vejrlinjen nederst; tjek 1024, 1280x650, 1385x740, 1920 og 3440 samt engelsk og tysk, hvis den flyttes.
- Hver enhed (kanen, tre par rensdyr, Rudolf) følger ruten for sig, så spandet bøjer i svinget, og de krænger ind i kurven.
- Uden 3D i browseren og ved `prefers-reduced-motion` vises ingen julekane.
- Flyttes fotoet eller skiftes det ud, skal `VH`, `MAAL` (hvor gaverne lander) og `VEJ` passes til.
- Telefon (Lucas bad om samme animation dér): fotoet i `.h-top` er samme udsnit som på pc, så ruten og gavernes mål genbruges. Forskelle, alle bag `lille` i kilden: kanen og gaverne er lidt større, runden øst om Askø er trukket ind (kun midten af fotoet ses), og hilsenen står midt på skærmen mellem øen og knapperne og kommer først, når kanen er fløjet forbi. Hilsenen holdes på én linje, hvis den kan (mindre skrift på engelsk og tysk). Tjek 320, 360, 390 og 430 px og engelsk/tysk, hvis toppen på telefon ændres.

## Søgningen i toppen (dec 2026)

Forstørrelsesglasset ved "Book færgen" (på telefon ved siden af menuknappen). Knappen laves i `script.js`, resten ligger i `soeg.js`, og udseendet står sidst i `styles.css`.

- **Der er ingen søgeliste at vedligeholde.** Når søgningen åbnes, henter den siderne fra `sitemap.xml` på gæstens sprog og finder selv overskrifter, foldere og kort med teksten under, også "Læs mere"-teksterne og de kommende arrangementer i `data/kalender.json`. En ny side skal bare stå i `sitemap.xml`.
- Kun forslagene (`proev`, pr. side) og ord, der betyder det samme (`ens`), er skrevet i hånden, øverst i `soeg.js` på da/en/de. Skift kun et forslag til et ord, der giver gode resultater.
- Resultaterne hopper til det præcise sted med `side.html?afsnit=<overskrift>`. Folderen eller fanen åbnes, og der er en grøn ramme om stedet i fire sekunder.
- Alt sker i browseren. Intet af det, folk skriver, gemmes eller sendes, så der er stadig ikke brug for cookiebanner.
- Ret `?v=` på `soeg.js` inde i `script.js`, når filen ændres.

## Lave pc-vinduer (dec 2026)

- Lucas' MacBook viser ca. 1385 x 740 px. Sidst i `styles.css` står en regel for pc-vinduer under 840 px i højden, som gør undersidernes top lidt tættere, så "På denne side" kan ses uden at rulle. Turist har otte punkter og viser derfor kun navnene dér. Tjek toppen i 1385 x 740, når den ændres.

## Foreningernes egne sider (dec 2026)

- Hver forening på Øbo har sin egen underside: `beboerforeningen`, `grundejerforeningen`, `koebmandens-foreninger`, `sognet`, `sejlklubben`, `jagtforeningen`, `digelaget` og `pumpelaget` (`.html`, også i `en/` og `de/`). Listen under `#foreninger` på `oebo.html` er links (`.fold-a`), ikke foldere.
- Siderne bygges af `python3 foreninger/byg.py`. Teksterne på tre sprog står i `foreninger/indhold.py`. Menu, footer og versionsnumre kommer fra `privatliv.html`, så byg igen, når de ændres. **Ret aldrig direkte i de 24 filer.**
- **Beboerforeningen er den ene undtagelse fra reglen om, at siden ikke skal vedligeholdes** (Lucas, 22. dec 2026): den har ingen anden hjemmeside, så bestyrelse, vedtægter, referater og kontingent står her. Folk mailer nyt til Lucas, han sender det til en tråd, og tråden retter `foreninger/beboerforeningen.json` og bygger igen. Nye pdf'er lægges i `dokumenter/alb/` med filnavnet fra json-filen.
- **Layoutet er magasin** (Lucas valgte det 23. dec 2026 blandt fem forslag): et billede helt ud til kanten med navnet ovenpå (`.fo-top`), indledningen i stor skrift (`.fo-intro`), og afsnit med billede står som rækker med billede og tekst skiftevis til venstre og højre (`.fo-raekke`). Afsnit uden billede står med overskrift til venstre og tekst til højre som før. Billederne vælges i `indhold.py`: `top` på foreningen (med udsnittets punkt), `foto` på et afsnit og `side` ved siden af Beboerforeningens foldere. Brug kun billeder, der allerede ligger i `images/`. Jagtforeningen, digelaget og pumpelaget har kun billedet øverst, for der findes ingen billeder af dem.
- Toppen (23. dec 2026, Lucas syntes siderne var for zoomet ind): fra 861 px står navnet på en mørkegrøn flade til venstre og billedet til højre helt ud til kanten, så næsten hele billedet ses. På telefon ligger navnet oven på et lavt billede. Overskrift og indledning har samme størrelse som de andre undersider. Gør dem ikke større igen.
- For alle andre foreninger gælder reglen stadig: ingen bestyrelsesnavne, priser eller datoer, men link til deres egen side.
- Beboerforeningens pdf'er (vedtægter, referater, beretninger, regnskab) er kopieret fra den gamle side til `dokumenter/alb/` den 22. dec 2026. `gammel` i json-filen er kun kilden, de kom fra.

## Frugtavl og Landbrug på Øbo (23. dec 2026)

- `#frugtavl` og `#landbrug` på `oebo.html` (da/en/de) er Lucas' ønske: frugtavlere og landmænd er også øboere. I "På denne side" står Frugtavl til venstre og Landbrug til højre på samme linje. `hop-r--fuld` gør, at underteksterne også vises på lave pc-skærme, selv om listen har otte punkter.
- Siderne rettes i hånden på alle tre sprog. Nævn ingen gårde eller personer ved navn uden et ja, og hæng ikke kommunen ud i teksten om roerne.
- Kilder: lex.dk (Askø og Lilleø), VisitDenmark om Lilleø-vinen, Folketidende 10/8-2023 (afgrøder på Askø, kornhøsten på færgen) og 27/11-2024 (roerne er opgivet, frø dyrkes stadig).
- Mejetærskeren (`images/mejetaersker.webp`) er Lisa Birgitte Mulvads billede fra Facebook-gruppen Askø & Lilleø. Lucas valgte 23/12-2026 at bruge det; fotografen er ikke spurgt. Kommer der et nej, så sæt `mosaik-hest-gaard` tilbage som det store billede. Der er ikke længere roer på Askø, så brug ikke roeoptageren.

## Færgesiden og kalenderen for søgemaskiner og AI (24. dec 2026)
- `faergen.html` (da/en/de) handler kun om færgen og bruger foreningssidernes klasser (`fo-*`) plus `.fa-top`/`.fa-intro` sidst i `styles.css`. Ingen sejlplan, priser eller telefonnumre: der henvises til Lolland Færgefart. Siderne er skrevet i hånden, ret dem direkte. Den skal ligge lidt gemt (Lucas, 24. dec 2026): kun link fra Turist og footeren, ikke i menuen eller på forsiden, og "Book færgen" peger stadig direkte på bookingen.
- `kalender-robot/skriv_html.py` skriver arrangementerne ind i `<ol data-kalender>` på kalender.html (da/en/de) hver nat. Ret aldrig listen i hånden. `script.js` tømmer den og tegner den igen fra `data/kalender.json`, så ændres udseendet af et punkt, skal det ændres begge steder. Teksten "ingen arrangementer" står i `data-tekst`, så den ikke læses, når der er nogen.

## Cykelsiden (24. dec 2026)
- `cykel.html` (da/en/de) viser én rute på cirka 13 km rundt på begge øer med kort og ni stop. Der er link fra Turist ("Kan jeg leje en cykel?") og fra færgesiden. Den står ikke i menuen.
- Afstandene er målt på OpenStreetMaps veje fra cykelskuret ved havnen. Ruten følger kun navngivne veje og vender på Lilleø, hvor asfalten holder op. Ingen priser eller åbningstider: der linkes til købmanden og Krukken.
- Kortet er `images/cykelkort.*` (øerne fra 3D-kortet set skråt fra syd). Ruten og tallene ligger ovenpå som SVG med samme udsnit (1370 x 940), så billedet og SVG'en skal skiftes sammen.
- Billederne er de indsendte (Belinda, Bui, Kurt). Lejecyklerne har vi kun et Facebook-billede af, så det er ikke brugt her.

## Lettere billeder og svar til gæster (24. december 2026)
- Billeder på Turist, Øbo, forsiden, Sejlere, Cykel og Færgen har `sizes`, der passer til, hvor stort billedet faktisk vises, og nogle har en mellemudgave (`-l.webp`, 1160 px) eller en telefonudgave (`-m.webp`, 800 px). Telefoner får bevidst cirka dobbelt opløsning i stedet for tredobbelt; forskellen kan ikke ses.
- "Godt at vide" på Turist svarer også på: uden bil, hund og kørestol. Tysk siger "du" på alle sider undtagen Privatliv.
- Bus og tog står uden linjenummer og tider, fordi de skifter. Der henvises til Rejseplanen.

## Gåturen gennem Askø by (24. december 2026)
- `byvandring.html` (da/en/de) er en gåtur på 1 km med ni stop og gamle billeder. Der er link fra Historie ("Før og nu"), Turist (dagsprogrammet), Færgen og Cykel. Den står ikke i menuen.
- Kortet er `images/bykort.*` (byen fra 3D-kortet, set skråt fra syd) med ruten som SVG ovenpå i samme udsnit (1370 x 940). Posthuset er med vilje ikke et stop, fordi det er privat og ligger for enden af en indkørsel.
- Billederne kommer fra Askø Museum, Det Kgl. Bibliotek og Maribo Lokalhistoriske Arkiv, og hvert billede har sin kilde under sig. Vandmærket "arkivdk" skal blive, til arkivet sender scanningerne. Siden bygges af `gaa.py` i projektets filer (byvandring/kilde).

## Pressesiden (24. december 2026)
- `presse.html` (da/en/de) har tekster i tre længder med en knap, der kopierer dem, fakta, ting der tit skrives forkert, og billeder og kort i `images/presse/`. Der er link fra bunden af alle sider.
- Pressepakken ligger i `dokumenter/presse/`: ZIP med det hele, ZIP med logoet, logovejledning og faktaark på da/en/de og fire logoer som SVG, PDF og PNG. Alt bygges af scripts i projektets filer (pressemappe/pakke, se LAESMIG.md). Skifter en tekst, et foto eller logoet, så byg pakken igen, så siden og ZIP-filen passer sammen.
- Logoet er tegnet som kurver efter `.aeble-o` i `styles.css`. Æblet er o'et i "og", aldrig ø'et i Askø. CMYK-værdierne er vejledende, indtil et trykkeri har lavet en prøve.
- Kun rigtige fotos (Lucas 25/12-2026: ingen 3D- eller spilbilleder her). Lucas' egne og færgen fra Wikimedia (CC BY 4.0, navn og licens SKAL stå under billedet). Kortet må gerne være tegnet. Læg aldrig andres fotografier ind uden fotografens ja til, at andre må bruge dem.
- Indbyggertallet står ikke på siden, fordi det skifter hvert år: der er link til Lex.
- `faergen.html` nævner Dodekalitten ved Kragenæs med link til VisitDenmark på hvert sprog.

## Besøgstal med PostHog (25. dec 2026)
- `tael.js` ligger nederst på alle sider (da/en/de) og sender tre slags tal til PostHog i EU: `$pageview`, `book_faergen` og `sejlplan`. Ingen cookies, intet gemt i browseren og ingen kode hentet udefra. Den tæller kun på askoe-lilleoe.dk, og ikke for gæster med Do Not Track eller Global Privacy Control.
- Kræver, at "Enable cookieless tracking" er slået til i PostHog (Settings, Project, Web analytics). Ellers bliver tallene ikke talt med.
- Skilte og opslag kan få `?utm_source=navn` på adressen, så man kan se, hvor gæsten kom fra.
- Sender `tael.js` andet end i dag, skal `privatliv.html` rettes på alle tre sprog. Nye sider skal have linjen med `tael.js`.

## Sidernes titler i Google og ved deling (25. dec 2026)
- Ingen prik (·) eller andre særtegn i `<title>` og `og:title` (Lucas: det ligner AI). Skriv det som almindelig tekst: forsiden hedder kun "Askø og Lilleø" (Lucas), "Efterår på Askø og Lilleø", "Brandbilen, et spil fra Askø og Lilleø". Skriv "og", ikke "&".
- `soeg.js` bruger titlen frem til første komma, kolon eller "på/til Askø og Lilleø" som sidens navn i søgningen, så navnet skal stå først og må ikke selv indeholde komma.
