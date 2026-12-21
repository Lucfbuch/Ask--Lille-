# (dansk, engelsk, tysk)
BOOK = "https://lolland-ferry.teambooking.dk/new-booking?lang=da-DK"

NAV = {}
NAV["en"] = f'''<nav class="top">
  <div class="overfart" aria-hidden="true"><svg class="k-faerge" viewBox="0 0 80 30" width="80" height="30" aria-hidden="true"><line x1="42" y1="0.5" x2="42" y2="4" stroke="#1D3B64" stroke-width="1"/><rect x="29" y="3.5" width="26" height="2.2" rx=".8" fill="#E8892B"/><rect x="30.5" y="5.4" width="23" height="6" fill="#fff" stroke="#1D3B64" stroke-width=".7"/><rect x="33" y="6.8" width="18" height="1.9" fill="#1D3B64"/><rect x="6" y="11" width="68" height="5.2" fill="#fff" stroke="#1D3B64" stroke-width=".7"/><path d="M1.5 16 H78.5 L74.5 24.5 H5.5 Z" fill="#2C6FA8" stroke="#1D3B64" stroke-width=".7"/><path d="M3.6 20.5 H76.4 L74.5 24.5 H5.5 Z" fill="#1D3B64"/><line x1="5.5" y1="24.6" x2="74.5" y2="24.6" stroke="#C13B2A" stroke-width="1.4"/><path d="M6 11 L2 15.5 M74 11 L78 15.5" stroke="#1D3B64" stroke-width=".8"/></svg></div>
  <div class="wrap nav-inner nav-delt">
    <ul class="nav-links nav-venstre">
      <li><a href="turist.html">Visitors</a></li>
      <li><a href="sejlere.html">Sailors</a></li>
      <li><a href="oebo.html">Residents</a></li>
      <li><a href="oe-liv.html">Island life</a></li>
    </ul>
    <a class="brand" href="index.html">Askø <span class="og"><svg class="aeble-o" width="12" height="14" viewBox="0 0 20 22" preserveAspectRatio="none" role="img" aria-label="o" focusable="false"><path class="blad" fill="#5E9E46" d="M11.4 4.3C12.9 1.5 15.9.8 18.3 1.5 17.3 4 14.5 5.4 11.4 4.3Z"/><path class="krop" fill="#C13B2A" fill-rule="evenodd" d="M10 7.2C8.2 5.8 5.6 5.6 3.6 7 1.2 8.7.6 12 1.6 15.2 2.6 18.4 5 21 7.4 21c1 0 1.7-.5 2.6-.5s1.6.5 2.6.5c2.4 0 4.8-2.6 5.8-5.8 1-3.2.4-6.5-2-8.2-2-1.4-4.6-1.2-6.4.2ZM10 9.3a3.5 4.5 0 1 0 0 9 3.5 4.5 0 1 0 0-9Z"/></svg>g</span> Lilleø</a>
    <div class="nav-hoejre">
      <ul class="nav-links nav-hoejre-links">
        <li><a href="historie.html">History</a></li>
        <li><a href="kalender.html">Activities</a></li>
      </ul>
      {{SPROG}}
      <a class="nav-cta" href="{BOOK}">Book the ferry</a>
      <button class="burger" aria-label="Menu" aria-expanded="false">☰</button>
    </div>
  </div>
</nav>'''
NAV["de"] = f'''<nav class="top">
  <div class="overfart" aria-hidden="true"><svg class="k-faerge" viewBox="0 0 80 30" width="80" height="30" aria-hidden="true"><line x1="42" y1="0.5" x2="42" y2="4" stroke="#1D3B64" stroke-width="1"/><rect x="29" y="3.5" width="26" height="2.2" rx=".8" fill="#E8892B"/><rect x="30.5" y="5.4" width="23" height="6" fill="#fff" stroke="#1D3B64" stroke-width=".7"/><rect x="33" y="6.8" width="18" height="1.9" fill="#1D3B64"/><rect x="6" y="11" width="68" height="5.2" fill="#fff" stroke="#1D3B64" stroke-width=".7"/><path d="M1.5 16 H78.5 L74.5 24.5 H5.5 Z" fill="#2C6FA8" stroke="#1D3B64" stroke-width=".7"/><path d="M3.6 20.5 H76.4 L74.5 24.5 H5.5 Z" fill="#1D3B64"/><line x1="5.5" y1="24.6" x2="74.5" y2="24.6" stroke="#C13B2A" stroke-width="1.4"/><path d="M6 11 L2 15.5 M74 11 L78 15.5" stroke="#1D3B64" stroke-width=".8"/></svg></div>
  <div class="wrap nav-inner nav-delt">
    <ul class="nav-links nav-venstre">
      <li><a href="turist.html">Besucher</a></li>
      <li><a href="sejlere.html">Segler</a></li>
      <li><a href="oebo.html">Bewohner</a></li>
      <li><a href="oe-liv.html">Inselleben</a></li>
    </ul>
    <a class="brand" href="index.html">Askø <span class="og"><svg class="aeble-o" width="12" height="14" viewBox="0 0 20 22" preserveAspectRatio="none" role="img" aria-label="o" focusable="false"><path class="blad" fill="#5E9E46" d="M11.4 4.3C12.9 1.5 15.9.8 18.3 1.5 17.3 4 14.5 5.4 11.4 4.3Z"/><path class="krop" fill="#C13B2A" fill-rule="evenodd" d="M10 7.2C8.2 5.8 5.6 5.6 3.6 7 1.2 8.7.6 12 1.6 15.2 2.6 18.4 5 21 7.4 21c1 0 1.7-.5 2.6-.5s1.6.5 2.6.5c2.4 0 4.8-2.6 5.8-5.8 1-3.2.4-6.5-2-8.2-2-1.4-4.6-1.2-6.4.2ZM10 9.3a3.5 4.5 0 1 0 0 9 3.5 4.5 0 1 0 0-9Z"/></svg>g</span> Lilleø</a>
    <div class="nav-hoejre">
      <ul class="nav-links nav-hoejre-links">
        <li><a href="historie.html">Geschichte</a></li>
        <li><a href="kalender.html">Aktivitäten</a></li>
      </ul>
      {{SPROG}}
      <a class="nav-cta" href="{BOOK}">Fähre buchen</a>
      <button class="burger" aria-label="Menü" aria-expanded="false">☰</button>
    </div>
  </div>
</nav>'''

FOOT = {}
FOOT["en"] = f'''<footer>
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="brand" href="index.html">Askø <span class="og"><svg class="aeble-o" width="12" height="14" viewBox="0 0 20 22" preserveAspectRatio="none" role="img" aria-label="o" focusable="false"><path class="blad" fill="#5E9E46" d="M11.4 4.3C12.9 1.5 15.9.8 18.3 1.5 17.3 4 14.5 5.4 11.4 4.3Z"/><path class="krop" fill="#C13B2A" fill-rule="evenodd" d="M10 7.2C8.2 5.8 5.6 5.6 3.6 7 1.2 8.7.6 12 1.6 15.2 2.6 18.4 5 21 7.4 21c1 0 1.7-.5 2.6-.5s1.6.5 2.6.5c2.4 0 4.8-2.6 5.8-5.8 1-3.2.4-6.5-2-8.2-2-1.4-4.6-1.2-6.4.2ZM10 9.3a3.5 4.5 0 1 0 0 9 3.5 4.5 0 1 0 0-9Z"/></svg>g</span> Lilleø</a>
        <p>Published by Askø/Lilleø Beboerforening, the islands' residents' association.<br>Two small islands in Smålandsfarvandet, and we love visitors.</p>
      </div>
      <div>
        <h3 class="foot-h">Pages</h3>
        <ul>
          <li><a href="turist.html">Visitors</a></li>
          <li><a href="sejlere.html">Sailors</a></li>
          <li><a href="oebo.html">Residents & summer residents</a></li>
          <li><a href="oe-liv.html">Island life & associations</a></li>
          <li><a href="historie.html">History</a></li>
          <li><a href="kalender.html">Activities</a></li>
        </ul>
      </div>
      <div>
        <h3 class="foot-h">Stay in touch</h3>
        <ul>
          <li><a href="kalender.html#grupper">Facebook groups</a></li>
          <li><a href="https://danske-smaaoer.dk">Danske Småøer</a></li>
          <li><a href="https://www.visitlolland-falster.com/island-holidays">Æbleøerne, the Apple Islands</a></li>
        </ul>
      </div>
    </div>
    <div class="foot-bund">
      <span>© Askø/Lilleø Beboerforening · <a class="foot-privat" href="privatliv.html">Privacy and cookies</a></span>
    </div>
  </div>
</footer>'''
FOOT["de"] = f'''<footer>
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="brand" href="index.html">Askø <span class="og"><svg class="aeble-o" width="12" height="14" viewBox="0 0 20 22" preserveAspectRatio="none" role="img" aria-label="o" focusable="false"><path class="blad" fill="#5E9E46" d="M11.4 4.3C12.9 1.5 15.9.8 18.3 1.5 17.3 4 14.5 5.4 11.4 4.3Z"/><path class="krop" fill="#C13B2A" fill-rule="evenodd" d="M10 7.2C8.2 5.8 5.6 5.6 3.6 7 1.2 8.7.6 12 1.6 15.2 2.6 18.4 5 21 7.4 21c1 0 1.7-.5 2.6-.5s1.6.5 2.6.5c2.4 0 4.8-2.6 5.8-5.8 1-3.2.4-6.5-2-8.2-2-1.4-4.6-1.2-6.4.2ZM10 9.3a3.5 4.5 0 1 0 0 9 3.5 4.5 0 1 0 0-9Z"/></svg>g</span> Lilleø</a>
        <p>Herausgegeben von Askø/Lilleø Beboerforening, dem Bewohnerverein der Inseln.<br>Zwei kleine Inseln im Smålandsfahrwasser, und wir lieben Besucher.</p>
      </div>
      <div>
        <h3 class="foot-h">Seiten</h3>
        <ul>
          <li><a href="turist.html">Besucher</a></li>
          <li><a href="sejlere.html">Segler</a></li>
          <li><a href="oebo.html">Bewohner & Ferienhausbesitzer</a></li>
          <li><a href="oe-liv.html">Inselleben & Vereine</a></li>
          <li><a href="historie.html">Geschichte</a></li>
          <li><a href="kalender.html">Aktivitäten</a></li>
        </ul>
      </div>
      <div>
        <h3 class="foot-h">Auf dem Laufenden</h3>
        <ul>
          <li><a href="kalender.html#grupper">Facebook-Gruppen</a></li>
          <li><a href="https://danske-smaaoer.dk">Danske Småøer</a></li>
          <li><a href="https://www.visitlolland-falster.de/inselleben">Æbleøerne, die Apfelinseln</a></li>
        </ul>
      </div>
    </div>
    <div class="foot-bund">
      <span>© Askø/Lilleø Beboerforening · <a class="foot-privat" href="privatliv.html">Datenschutz und Cookies</a></span>
    </div>
  </div>
</footer>'''

def _fb(label, h2, lede, kort, aabn, note):
    urls = ["https://www.facebook.com/groups/41350540776",
            "https://www.facebook.com/groups/274171836434132",
            "https://www.facebook.com/groups/146740974084389"]
    ikoner = ["💬", "🏘", "📷"]
    k = "\n".join(f'''      <a class="kort reveal" href="{u}">
        <span class="ikon">{ik}</span>
        <h3>{t}</h3>
        <p>{p}</p>
        <span class="pil">{aabn}</span>
      </a>''' for u, ik, (t, p) in zip(urls, ikoner, kort))
    return f'''<section class="tight" id="facebook">
  <div class="wrap">
    <p class="sek-label reveal">{label}</p>
    <h2 class="reveal">{h2}</h2>
    <p class="sek-lede reveal">{lede}</p>
    <div class="grid-3">
{k}
    </div>
    <p class="kort-note reveal" style="margin-top:20px">{note}</p>
  </div>
</section>'''

FB_SEKTION = {
 "en": _fb("News & events", "What's happening on the islands",
           "Events, news and everyday island chat are posted in the islands' Facebook groups. The posts are mostly in Danish, but everyone is welcome to ask questions in English.",
           [("Askø & Lilleø", "The big shared group for everyone with a connection to the islands."),
            ("Hygge og info", "Everyday posts about nature, animals, help and everything else on the islands."),
            ("Island nature", "Share sightings and photos of the wildlife and plants on Askø, Lilleø, Fejø, Femø and Møn.")],
           "Open the group →",
           "The groups are run by their own admins, so the descriptions here are only a guide."),
 "de": _fb("Neuigkeiten & Veranstaltungen", "Was auf den Inseln los ist",
           "Veranstaltungen, Neuigkeiten und der Inselalltag werden in den Facebook-Gruppen der Inseln geteilt. Die Beiträge sind meist auf Dänisch, aber Fragen auf Deutsch oder Englisch sind herzlich willkommen.",
           [("Askø & Lilleø", "Die große gemeinsame Gruppe für alle, die mit den Inseln verbunden sind."),
            ("Hygge og info", "Alltagsbeiträge über Natur, Tiere, Hilfe und alles andere auf den Inseln."),
            ("Natur der Inseln", "Beobachtungen und Fotos von Tieren und Pflanzen auf Askø, Lilleø, Fejø, Femø und Møn teilen.")],
           "Gruppe öffnen →",
           "Die Gruppen werden von ihren eigenen Administratoren betreut, die Beschreibungen hier sind daher nur ein Anhaltspunkt."),
}

# Fælles tekster (vejviser-kortet findes på både turist og sejlere). Køres EFTER sidens egne par.
VV = [
 ('<button class="vi-luk" type="button" aria-label="Luk">', '<button class="vi-luk" type="button" aria-label="Close">', '<button class="vi-luk" type="button" aria-label="Schließen">'),
 ('alt="Kort over Askø og Lilleø med havnen, Askø By og vejnettet"', 'alt="Map of Askø and Lilleø showing the harbour, Askø village and the roads"', 'alt="Karte von Askø und Lilleø mit Hafen, dem Dorf Askø und dem Straßennetz"'),
 ('data-maal="koebmand">Købmanden · 2,1 km', 'data-maal="koebmand">The grocery shop · 2.1 km', 'data-maal="koebmand">Kaufmannsladen · 2,1 km'),
 ('data-maal="kirke">Askø Kirke · 2,3 km', 'data-maal="kirke">Askø Church · 2.3 km', 'data-maal="kirke">Kirche von Askø · 2,3 km'),
 ('data-maal="krukken">Askø-Krukken (café) · 2,3 km', 'data-maal="krukken">Askø Krukken (café) · 2.3 km', 'data-maal="krukken">Askø Krukken (Café) · 2,3 km'),
 ('data-maal="shelter">Shelterpladsen · 2,3 km', 'data-maal="shelter">Shelter site · 2.3 km', 'data-maal="shelter">Shelterplatz · 2,3 km'),
 ('data-maal="gaardbutik">Gårdbutikken på Lilleø · 3,7 km', 'data-maal="gaardbutik">Farm shop on Lilleø · 3.7 km', 'data-maal="gaardbutik">Hofladen auf Lilleø · 3,7 km'),
 ('id="vv-stiknap">Vandrestier', 'id="vv-stiknap">Walking trails', 'id="vv-stiknap">Wanderwege'),
 ('· Gåruter og afstande fra Askø Havn', '· Walking routes and distances from Askø harbour', '· Fußwege und Entfernungen ab dem Hafen von Askø'),
 ('Kort: © <a', 'Map: © <a', 'Karte: © <a'),
 ("koebmand:   {titel:'Købmanden', tekst:'Dagligvarer, lokale produkter, kaffe og kage.', link:'http://www.askoe-koebmand.dk/%c3%a5bningstider', linktekst:'Se åbningstider →'}",
  "koebmand:   {titel:'The grocery shop', tekst:'Groceries, local produce, coffee and cake.', link:'http://www.askoe-koebmand.dk/%c3%a5bningstider', linktekst:'Opening hours (in Danish) →'}",
  "koebmand:   {titel:'Kaufmannsladen', tekst:'Lebensmittel, regionale Produkte, Kaffee und Kuchen.', link:'http://www.askoe-koebmand.dk/%c3%a5bningstider', linktekst:'Öffnungszeiten (auf Dänisch) →'}"),
 ("kirke:      {titel:'Askø Kirke', tekst:'Den lille kirke med den gotiske altertavle.'",
  "kirke:      {titel:'Askø Church', tekst:'The little church with the Gothic altarpiece.'",
  "kirke:      {titel:'Kirche von Askø', tekst:'Die kleine Kirche mit dem gotischen Altarbild.'"),
 ("tekst:'Øens café med frokost, kaffe og kage.'", "tekst:'The island café: lunch, coffee and cake.'", "tekst:'Das Inselcafé: Mittagessen, Kaffee und Kuchen.'"),
 ("{titel:'Shelterpladsen', img:'images/shelter.jpg', tekst:'Overnat i det fri ved den gamle skole.'", "{titel:'Shelter site', img:'images/shelter.jpg', tekst:'Sleep under the open sky by the old school.'", "{titel:'Shelterplatz', img:'images/shelter.jpg', tekst:'Übernachten unter freiem Himmel an der alten Schule.'"),
 ("{titel:'Gårdbutikken på Lilleø', img:'images/gaardbutik.jpg', tekst:'Æbler, most og vin fra plantagerne.'", "{titel:'Farm shop on Lilleø', img:'images/gaardbutik.jpg', tekst:'Apples, juice and wine from the orchards.'", "{titel:'Hofladen auf Lilleø', img:'images/gaardbutik.jpg', tekst:'Äpfel, Saft und Wein aus den Obstplantagen.'"),
 ("a.textContent = d.linktekst || 'Læs mere →'", "a.textContent = d.linktekst || 'Read more →'", "a.textContent = d.linktekst || 'Mehr lesen →'"),
 ('<a id="vv-link" href="">Læs mere →</a>', '<a id="vv-link" href="">Read more →</a>', '<a id="vv-link" href="">Mehr lesen →</a>'),
]

FAELLES = [
 ('?lang=da-DK">Book færgen nu</a>', '?lang=da-DK">Book the ferry now</a>', '?lang=da-DK">Jetzt Fähre buchen</a>'),
 ('?lang=da-DK">Book færgen</a>', '?lang=da-DK">Book the ferry</a>', '?lang=da-DK">Fähre buchen</a>'),
 ('<p class="brod"><a href="index.html">Forside</a>', '<p class="brod"><a href="index.html">Home</a>', '<p class="brod"><a href="index.html">Startseite</a>'),
]

SIDE = {}

SIDE["index.html"] = [
 ('<strong>Æbler og <em style="font-style:normal;white-space:nowrap">Lilleø-vin</em></strong><span>Blomstring i maj, høst i efteråret, og vin fra Lilleø i gårdbutikken.</span>', '<strong>Apples and <em style="font-style:normal;white-space:nowrap">Lilleø wine</em></strong><span>Blossom in May, harvest in autumn, and wine from Lilleø in the farm shop.</span>', '<strong>Äpfel und <em style="font-style:normal;white-space:nowrap">Lilleø-Wein</em></strong><span>Blüte im Mai, Ernte im Herbst, und Wein von Lilleø im Hofladen.</span>'),
 ('<title>Askø & Lilleø · Smålandshavets perler</title>', '<title>Askø & Lilleø · Two islands in Smålandsfarvandet, Denmark</title>', '<title>Askø & Lilleø · Zwei Inseln im Smålandsfahrwasser, Dänemark</title>'),
 ('content="Askø og Lilleø i Smålandshavet: færge fra Kragenæs, æbleplantager, marsvin og ø-liv. Officiel side fra Askø/Lilleø Beboerforening."', 'content="Askø and Lilleø in Smålandsfarvandet, Denmark: ferry from Kragenæs, apple orchards, porpoises and island life. The official site of the islands\' residents\' association."', 'content="Askø und Lilleø im Smålandsfahrwasser, Dänemark: Fähre ab Kragenæs, Apfelplantagen, Schweinswale und Inselleben. Die offizielle Seite des Bewohnervereins der Inseln."'),
 ('alt="Luftfoto af Askø og Lilleø i Smålandshavet, forbundet af dæmningen"', 'alt="Aerial photo of Askø and Lilleø, joined by the causeway"', 'alt="Luftbild von Askø und Lilleø, verbunden durch den Damm"'),
 ('alt="Badebro i spejlblankt vand i den blå time"', 'alt="Bathing jetty in mirror-calm water at blue hour"', 'alt="Badesteg in spiegelglattem Wasser zur blauen Stunde"'),
 ('alt="Svaner på vandet i solnedgang ved Askø"', 'alt="Swans on the water at sunset off Askø"', 'alt="Schwäne bei Sonnenuntergang vor Askø"'),
 ('alt="En hest på en græsmark ved en gård på Askø"', 'alt="A horse in a field by a farm on Askø"', 'alt="Ein Pferd auf einer Weide bei einem Hof auf Askø"'),
 ('alt="Orange høgeurt i blomst på en eng ved Askø"', 'alt="Orange hawkweed flowering in a meadow on Askø"', 'alt="Orangerotes Habichtskraut auf einer Wiese bei Askø"'),
 ('<p class="sek-label">Smålandshavet · 54.9° N</p>', '<p class="sek-label">Smålandsfarvandet · 54.9° N</p>', '<p class="sek-label">Smålandsfahrwasser · 54.9° N</p>'),
 ('Velkommen til Askø og Lilleø, hvor man vinker til alle, man møder. Her er æbleplantager, købmand og café, og vin fra Lilleø.', 'Welcome to Askø and Lilleø, where people wave to everyone they pass. There are apple orchards, a village shop and a café, and wine from Lilleø.', 'Willkommen auf Askø und Lilleø, wo man jedem zuwinkt. Es gibt Apfelplantagen, einen Dorfladen und ein Café, und Wein von Lilleø.'),
 ('href="turist.html">Planlæg dit besøg</a>', 'href="turist.html">Plan your visit</a>', 'href="turist.html">Besuch planen</a>'),
 ('<figcaption>Askø og Lilleø fra luften</figcaption>', '<figcaption>Askø and Lilleø from the air</figcaption>', '<figcaption>Askø und Lilleø aus der Luft</figcaption>'),
 ('<p class="sek-label reveal">Med færgen</p>', '<p class="sek-label reveal">By ferry</p>', '<p class="sek-label reveal">Mit der Fähre</p>'),
 ('<h2 class="reveal">Du ankommer altid sejlende</h2>', '<h2 class="reveal">You always arrive by sea</h2>', '<h2 class="reveal">Du kommst immer übers Wasser</h2>'),
 ('Askø og Lilleø ligger midt i Smålandshavet, og man kommer kun hertil med færgen fra Kragenæs eller i egen båd. Hold øje med vandet på vej over. Der er tit marsvin.', 'Askø and Lilleø lie in the middle of Smålandsfarvandet, and the only way here is the ferry from Kragenæs or your own boat. Keep an eye on the water on the way over. There are often porpoises.', 'Askø und Lilleø liegen mitten im Smålandsfahrwasser, und man kommt nur mit der Fähre ab Kragenæs oder mit dem eigenen Boot hierher. Halte auf der Überfahrt Ausschau. Oft sind Schweinswale zu sehen.'),
 ('href="sejlere.html">Kommer du i egen båd?</a>', 'href="sejlere.html">Coming by boat?</a>', 'href="sejlere.html">Mit dem eigenen Boot?</a>'),
 ('alt="Askø-færgen med signalflag i aftensolen"', 'alt="The Askø ferry with signal flags in the evening sun"', 'alt="Die Askø-Fähre mit Signalflaggen in der Abendsonne"'),
 ('<figcaption>Aftensol på færgen</figcaption>', '<figcaption>Evening sun on the ferry</figcaption>', '<figcaption>Abendsonne auf der Fähre</figcaption>'),
 ('alt="Askø-færgen på vej over vandet"', 'alt="The Askø ferry crossing the water"', 'alt="Die Askø-Fähre auf dem Weg über das Wasser"'),
 ('alt="Askø-færgen sejler ind gennem isen en klar vinterdag"', 'alt="The Askø ferry coming in through the ice on a clear winter day"', 'alt="Die Askø-Fähre fährt an einem klaren Wintertag durch das Eis ein"'),
 ('<p class="sek-label reveal">Oplevelser</p>', '<p class="sek-label reveal">Things to do</p>', '<p class="sek-label reveal">Erlebnisse</p>'),
 ('<h2 class="reveal">Det bedste ved øerne</h2>', '<h2 class="reveal">The best of the islands</h2>', '<h2 class="reveal">Das Schönste an den Inseln</h2>'),
 ('alt="Hættemåger letter fra dæmningen mellem Askø og Lilleø"', 'alt="Black-headed gulls taking off from the causeway between Askø and Lilleø"', 'alt="Lachmöwen fliegen vom Damm zwischen Askø und Lilleø auf"'),
 ('<strong>Dæmningen og fuglene</strong><span>Gå eller cykl over dæmningen til Lilleø. Vadefugle i strandengene, rovfugle over markerne. Tag kikkerten med.</span>', '<strong>The causeway and the birds</strong><span>Walk or cycle across the causeway to Lilleø. Waders on the salt meadows, birds of prey over the fields. Bring binoculars.</span>', '<strong>Der Damm und die Vögel</strong><span>Geh oder radle über den Damm nach Lilleø. Watvögel auf den Strandwiesen, Greifvögel über den Feldern. Nimm ein Fernglas mit.</span>'),
 ('alt="Frugttræer i en af øernes plantager"', 'alt="Fruit trees in one of the islands\' orchards"', 'alt="Obstbäume in einer der Plantagen der Inseln"'),
 ('alt="Kajakroer på blikstille vand ud for Askø"', 'alt="Kayaker on glassy water off Askø"', 'alt="Kajakfahrer auf spiegelglattem Wasser vor Askø"'),
 ('<strong>Kajak rundt om øerne</strong><span>Padl rundt og se øerne fra vandet.</span>', '<strong>Kayak around the islands</strong><span>Paddle around and see the islands from the water.</span>', '<strong>Mit dem Kajak um die Inseln</strong><span>Paddle rund um die Inseln und sieh sie vom Wasser aus.</span>'),
 ('alt="Værterne foran Café Askø Krukkens gule gavl"', 'alt="The hosts in front of the yellow gable of Café Askø Krukken"', 'alt="Die Gastgeber vor dem gelben Giebel des Café Askø Krukken"'),
 ('<span>Frokost, kaffe og kage, og marmelade med hjem.</span>', '<span>Lunch, coffee and cake, and jam to take home.</span>', '<span>Mittagessen, Kaffee und Kuchen, und Marmelade zum Mitnehmen.</span>'),
 ('alt="Askø Kirke med trappegavle set over marken"', 'alt="Askø Church with stepped gables seen across the fields"', 'alt="Die Kirche von Askø mit Treppengiebeln, über die Felder gesehen"'),
 ('<strong>Kirken og kirkestien</strong><span>Den gotiske altertavle og en afmærket sti gennem enge og marker.</span>', '<strong>The church and the church path</strong><span>The Gothic altarpiece and a marked trail through meadows and fields.</span>', '<strong>Die Kirche und der Kirchenpfad</strong><span>Der gotische Altar und ein markierter Weg durch Wiesen und Felder.</span>'),
 ('>Se alle seværdigheder</a>', '>See all the sights</a>', '>Alle Sehenswürdigkeiten</a>'),
 ('<p class="sek-label reveal">Godt at vide</p>', '<p class="sek-label reveal">Good to know</p>', '<p class="sek-label reveal">Gut zu wissen</p>'),
 ('<h2 class="reveal">Der er styr på det praktiske</h2>', '<h2 class="reveal">The practical side is sorted</h2>', '<h2 class="reveal">Für das Praktische ist gesorgt</h2>'),
 ('<strong>Færgen</strong><span>Sejler fra Kragenæs på Lolland. Book på færgens egen side.</span><em>Book færgen →</em>', "<strong>The ferry</strong><span>Sails from Kragenæs on Lolland. Book on the ferry's own site.</span><em>Book the ferry →</em>", '<strong>Die Fähre</strong><span>Fährt ab Kragenæs auf Lolland. Buchung auf der Seite der Fähre.</span><em>Fähre buchen →</em>'),
 ('<strong>Cyklen</strong><span>Den bedste måde at se begge øer på. Tag den med på færgen eller lej en cykel på Askø Havn.</span><em>Lej en cykel →</em>', '<strong>The bike</strong><span>The best way to see both islands. Bring it on the ferry or rent one at Askø Harbour.</span><em>Rent a bike →</em>', '<strong>Das Fahrrad</strong><span>Die beste Art, beide Inseln zu sehen. Nimm es mit auf die Fähre oder leih dir eins am Hafen von Askø.</span><em>Fahrrad leihen →</em>'),
 ('<strong>Købmanden</strong><span>Drives af frivillige og har det, du mangler til dagen.</span><em>Købmanden på Facebook →</em>', '<strong>The village shop</strong><span>Run by volunteers, with whatever you need for the day.</span><em>The shop on Facebook →</em>', '<strong>Der Dorfladen</strong><span>Von Freiwilligen geführt, mit allem, was du für den Tag brauchst.</span><em>Der Laden auf Facebook →</em>'),
 ('<strong>Havnen</strong><span>Gæstepladser, havnehus og badested lige ved molen.</span><em>Se havnen →</em>', '<strong>The harbour</strong><span>Guest berths, a harbour house and a bathing spot right by the pier.</span><em>See the harbour →</em>', '<strong>Der Hafen</strong><span>Gastliegeplätze, Hafenhaus und Badestelle direkt an der Mole.</span><em>Zum Hafen →</em>'),
]

SIDE["turist.html"] = [
 ('<title>Turist · Askø & Lilleø</title>', '<title>Visitors · Askø & Lilleø</title>', '<title>Besucher · Askø & Lilleø</title>'),
 ('content="Oplev to øer på én dag: tag morgenfærgen fra Kragenæs til Askø og Lilleø, cykl begge øer rundt og vær hjemme til aften. Dagsprogram, seværdigheder og alt det praktiske."',
  'content="Two islands in one day: take the morning ferry from Kragenæs to Askø and Lilleø, cycle around both islands and be home by evening. Day plan, sights and practical information."',
  'content="Zwei Inseln an einem Tag: mit der Morgenfähre von Kragenæs nach Askø und Lilleø, beide Inseln mit dem Rad umrunden und abends wieder zu Hause sein. Tagesplan, Sehenswürdigkeiten und Praktisches."'),
 ('Forside</a> / Turist</p>', 'Home</a> / Visitors</p>', 'Startseite</a> / Besucher</p>'),
 ('<p class="sek-label">For turister</p>', '<p class="sek-label">For visitors</p>', '<p class="sek-label">Für Besucher</p>'),
 ('alt="Æbletræer i høstfarver på Lilleø"', 'alt="Apple trees in autumn colours on Lilleø"', 'alt="Apfelbäume in Herbstfarben auf Lilleø"'),
 ('alt="Sejlbåde ved broerne i Askø Havn en stille dag"', 'alt="Sailing boats at the jetties in Askø harbour on a still day"', 'alt="Segelboote an den Stegen im Hafen von Askø an einem stillen Tag"'),
 ('alt="Svaner på vandet i solnedgang ud for Askø"', 'alt="Swans on the water at sunset off Askø"', 'alt="Schwäne auf dem Wasser bei Sonnenuntergang vor Askø"'),
 ('<h1>Oplev to øer.<br><em>På én dag.</em></h1>', '<h1>Two islands.<br><em>In one day.</em></h1>', '<h1>Zwei Inseln.<br><em>An einem Tag.</em></h1>'),
 ('Tag morgenfærgen fra Kragenæs og vær hjemme igen til aften. Øerne er lige tilpas store til en dagstur: cykl begge øer rundt, se kirken, og nå kaffen hos købmanden inden færgen retur.',
  'Take the morning ferry from Kragenæs and be home again by evening. The islands are just the right size for a day trip: cycle around both islands, see the church, and have coffee at the grocery shop before the ferry back.',
  'Nehmen Sie die Morgenfähre ab Kragenæs und seien Sie abends wieder zurück. Die Inseln haben genau die richtige Größe für einen Tagesausflug: beide Inseln mit dem Rad umrunden, die Kirche ansehen und vor der Rückfähre noch einen Kaffee beim Kaufmann trinken.'),
 ('href="#overnatning">Bliv en nat eller to</a>', 'href="#overnatning">Stay a night or two</a>', 'href="#overnatning">Eine Nacht oder zwei bleiben</a>'),
 ('<span class="pil">Læs mere →</span>', '<span class="pil">Read more →</span>', '<span class="pil">Mehr lesen →</span>'),
 ('<p class="sek-label reveal">Seværdigheder</p>', '<p class="sek-label reveal">Sights</p>', '<p class="sek-label reveal">Sehenswertes</p>'),
 ('<h2 class="reveal">Det kan du se og opleve</h2>', '<h2 class="reveal">What to see and do</h2>', '<h2 class="reveal">Was es zu sehen und zu erleben gibt</h2>'),
 ('alt="Askø Kirke med trappegavle set over marken" loading', 'alt="Askø Church with its stepped gables, seen across the field" loading', 'alt="Die Kirche von Askø mit Treppengiebeln, über das Feld gesehen" loading'),
 ('<h3>Askø Kirke</h3>\n          <p>Den lille kirke med den gotiske altertavle er et besøg værd, og et af øens ældste samlingspunkter.</p>',
  '<h3>Askø Church</h3>\n          <p>The little church with its Gothic altarpiece is well worth a visit, and one of the island\'s oldest gathering places.</p>',
  '<h3>Kirche von Askø</h3>\n          <p>Die kleine Kirche mit dem gotischen Altarbild ist einen Besuch wert und einer der ältesten Treffpunkte der Insel.</p>'),
 ('alt="Askø Museum i den gule sidebygning ved Præstegården, med åben dør og stole udenfor"', 'alt="Askø Museum in the yellow outbuilding by the rectory, with the door open and chairs outside"', 'alt="Das Askø Museum im gelben Nebengebäude am Pfarrhof, mit offener Tür und Stühlen davor"'),
 ('<h3>Askø Museum</h3>\n          <p>Gamle fotos, redskaber og fortællinger fra øen, samlet af frivillige. Har kun åbent få dage om året.</p>',
  '<h3>Askø Museum</h3>\n          <p>Old photos, tools and stories from the island, collected by volunteers. Only open a few days a year.</p>',
  '<h3>Askø Museum</h3>\n          <p>Alte Fotos, Werkzeuge und Geschichten von der Insel, gesammelt von Freiwilligen. Nur an wenigen Tagen im Jahr geöffnet.</p>'),
 ('alt="Grøn sti mellem levende hegn på Askø" loading', 'alt="Green path between hedgerows on Askø" loading', 'alt="Grüner Pfad zwischen Hecken auf Askø" loading'),
 ('<h3>Askø Kirkesti</h3>\n          <p>Afmærket vandrerute under Spor i Landskabet, gennem enge, marker og forbi de bedste udsigter.</p>',
  '<h3>Askø Church Path</h3>\n          <p>A waymarked walking route in the Danish "Spor i Landskabet" network, through meadows and fields and past the best views.</p>',
  '<h3>Kirchenpfad von Askø</h3>\n          <p>Markierter Wanderweg des dänischen Netzes „Spor i Landskabet“, durch Wiesen und Felder und vorbei an den schönsten Aussichten.</p>'),
 ('alt="Frugttræer i en af øernes plantager" loading', 'alt="Fruit trees in one of the islands\' orchards" loading', 'alt="Obstbäume in einer der Plantagen der Inseln" loading'),
 ('<h3>Lilleøs plantager</h3>\n          <p>Øerne er en del af Æbleøerne. Blomstring i maj, høst i september-oktober, og æblemost året rundt.</p>',
  '<h3>The orchards of Lilleø</h3>\n          <p>The islands are part of Æbleøerne, the Apple Islands. Blossom in May, harvest in September and October, and apple juice all year round.</p>',
  '<h3>Die Plantagen von Lilleø</h3>\n          <p>Die Inseln gehören zu den Æbleøerne, den Apfelinseln. Blüte im Mai, Ernte im September und Oktober und Apfelsaft das ganze Jahr.</p>'),
 ('alt="Værterne foran Café Askø Krukkens gule gavl" loading', 'alt="The hosts in front of the yellow gable of Café Askø Krukken" loading', 'alt="Die Gastgeber vor dem gelben Giebel des Café Askø Krukken" loading'),
 ('<h3>Café Askø Krukken</h3>\n          <p>Øens café serverer frokost, kaffe og hjemmebagt kage, og laver sin egen marmelade, blandt andet af figner.</p>',
  '<h3>Café Askø Krukken</h3>\n          <p>The island café serves lunch, coffee and home-baked cake, and makes its own jam, including one from figs.</p>',
  '<h3>Café Askø Krukken</h3>\n          <p>Das Inselcafé serviert Mittagessen, Kaffee und selbstgebackenen Kuchen und macht eigene Marmelade, unter anderem aus Feigen.</p>'),
 ('alt="Gårdbutikken på Lilleø indenfor, med Lilleø-vin i trækasser" loading', 'alt="Inside the farm shop, with Lilleø wine in wooden crates" loading', 'alt="Im Hofladen, mit Lilleø-Wein in Holzkisten" loading'),
 ('<h3>Gårdbutikken på Lilleø</h3>\n          <p>Lokale varer fra øerne, og eneste forhandler af Lilleø-vinen, der produceres på Lilleø.</p>',
  '<h3>The farm shop on Lilleø</h3>\n          <p>Local produce from the islands, and the only place to buy Lilleø wine, made right here on Lilleø.</p>',
  '<h3>Der Hofladen auf Lilleø</h3>\n          <p>Regionale Produkte von den Inseln und der einzige Ort, an dem es Lilleø-Wein gibt, gemacht hier auf Lilleø.</p>'),
 ('alt="Hættemåger letter fra dæmningen mellem Askø og Lilleø" loading', 'alt="Black-headed gulls taking off from the causeway between Askø and Lilleø" loading', 'alt="Lachmöwen fliegen vom Damm zwischen Askø und Lilleø auf" loading'),
 ('<h3>Fugleparadiset</h3>\n          <p>Vadefugle i de flade strandenge og rovfugle, der kredser efter bytte. Tag kikkerten med.</p>',
  '<h3>Birdlife</h3>\n          <p>Waders on the flat salt meadows and birds of prey circling for food. Bring your binoculars.</p>',
  '<h3>Vogelparadies</h3>\n          <p>Watvögel auf den flachen Salzwiesen und kreisende Greifvögel. Fernglas nicht vergessen.</p>'),
 ('alt="Kajakroer på blikstille vand ud for Askø" loading', 'alt="Kayaker on glassy water off Askø" loading', 'alt="Kajakfahrer auf spiegelglattem Wasser vor Askø" loading'),
 ('<h3>Kajak rundt om øerne</h3>\n          <p>På en rolig dag kan du padle begge øer rundt og se dem fra vandet.</p>',
  '<h3>Kayak around the islands</h3>\n          <p>On a calm day you can paddle around both islands and see them from the water.</p>',
  '<h3>Mit dem Kajak um die Inseln</h3>\n          <p>An einem ruhigen Tag können Sie beide Inseln umpaddeln und sie vom Wasser aus sehen.</p>'),
 ('"De to sheltere på græsset ved den gamle skole på Askø"', '"The two shelters on the grass by the old school on Askø"', '"Die zwei Shelter auf der Wiese an der alten Schule auf Askø"'),
 ('alt="Teltpladsens græs med havnehuset i baggrunden"', 'alt="The grass of the tent site with the harbour house behind"', 'alt="Die Wiese des Zeltplatzes mit dem Hafenhaus im Hintergrund"'),
 ('alt="Stien langs havnen ved teltpladsen"', 'alt="The path along the harbour by the tent site"', 'alt="Der Weg am Hafen beim Zeltplatz"'),
 ('alt="Den store græsplæne på teltpladsen"', 'alt="The large lawn at the tent site"', 'alt="Die große Rasenfläche des Zeltplatzes"'),
 ('alt="Borde og bænke på teltpladsen ved havnehuset på Askø"', 'alt="Picnic tables at the tent site by the harbour house on Askø"', 'alt="Picknicktische auf dem Zeltplatz am Hafenhaus auf Askø"'),
 ('<figcaption>Teltpladsen ved havnen</figcaption>', '<figcaption>Tent site by the harbour</figcaption>', '<figcaption>Zeltplatz am Hafen</figcaption>'),
 ('alt="Den gamle skole på Askø med gule mursten og røde tegl i forårssol"', 'alt="The old school on Askø, yellow brick and red tiles in spring sunshine"', 'alt="Die alte Schule auf Askø, gelber Backstein und rote Ziegel in der Frühlingssonne"'),
 ('<figcaption>Den gamle skole</figcaption>', '<figcaption>The old school</figcaption>', '<figcaption>Die alte Schule</figcaption>'),
 ('alt="Sort træhus med rødt tegltag og stor terrasse ud mod vandet på Lilleø"', 'alt="Black wooden house with a red tiled roof and a large deck facing the water on Lilleø"', 'alt="Schwarzes Holzhaus mit rotem Ziegeldach und großer Terrasse zum Wasser auf Lilleø"'),
 ('<figcaption>Sommerhus på Lilleø · Foto: Landfolk</figcaption>', '<figcaption>Holiday cottage on Lilleø · Photo: Landfolk</figcaption>', '<figcaption>Ferienhaus auf Lilleø · Foto: Landfolk</figcaption>'),
 ('<h3><button type="button" class="on-knap" aria-expanded="false">Sommerhus</button></h3>\n          <p>Flere af øernes sommerhuse lejes ud, især om sommeren. Du finder dem hos udlejningsportalerne.</p>\n          <p class="on-portaler"><span>Lej på</span> <a href="https://www.airbnb.dk/s/Ask%C3%B8--Danmark/homes?ne_lat=54.935&amp;ne_lng=11.535&amp;sw_lat=54.872&amp;sw_lng=11.455&amp;search_by_map=true">Airbnb</a> <a href="https://www.vrbo.com/search?mapBounds=54.872%2C11.455&amp;mapBounds=54.935%2C11.535&amp;adults=2">Vrbo</a> <a href="https://landfolk.com/en/holiday-homes/p/48c859bd/denmark/danish-islands/lolland/maribo/asko">Landfolk</a></p>',
  '<h3><button type="button" class="on-knap" aria-expanded="false">A holiday cottage</button></h3>\n          <p>Several of the islands\' holiday cottages are rented out, mostly in summer. You will find them on the rental platforms.</p>\n          <p class="on-portaler"><span>Book on</span> <a href="https://www.airbnb.com/s/Ask%C3%B8--Denmark/homes?ne_lat=54.935&amp;ne_lng=11.535&amp;sw_lat=54.872&amp;sw_lng=11.455&amp;search_by_map=true">Airbnb</a> <a href="https://www.vrbo.com/search?mapBounds=54.872%2C11.455&amp;mapBounds=54.935%2C11.535&amp;adults=2">Vrbo</a> <a href="https://landfolk.com/en/holiday-homes/p/48c859bd/denmark/danish-islands/lolland/maribo/asko">Landfolk</a></p>',
  '<h3><button type="button" class="on-knap" aria-expanded="false">Ferienhaus</button></h3>\n          <p>Mehrere Ferienhäuser auf den Inseln werden vermietet, vor allem im Sommer. Sie finden sie bei den Vermietungsportalen.</p>\n          <p class="on-portaler"><span>Buchen bei</span> <a href="https://www.airbnb.de/s/Ask%C3%B8--D%C3%A4nemark/homes?ne_lat=54.935&amp;ne_lng=11.535&amp;sw_lat=54.872&amp;sw_lng=11.455&amp;search_by_map=true">Airbnb</a> <a href="https://www.vrbo.com/search?mapBounds=54.872%2C11.455&amp;mapBounds=54.935%2C11.535&amp;adults=2">Vrbo</a> <a href="https://landfolk.com/en/holiday-homes/p/48c859bd/denmark/danish-islands/lolland/maribo/asko">Landfolk</a></p>'),
 ('<figcaption>Shelterne</figcaption>', '<figcaption>The shelters</figcaption>', '<figcaption>Die Shelter</figcaption>'),
 ('<p class="sek-label reveal">Overnatning</p>\n      <h2 class="reveal">Bliv en nat eller to</h2>\n      <p class="sek-lede reveal">Du kan nå det meste på en dag, men du kan også godt blive. Der er ikke noget hotel på øerne, men der er flere måder at overnatte på.</p>',
  '<p class="sek-label reveal">Where to stay</p>\n      <h2 class="reveal">Stay a night or two</h2>\n      <p class="sek-lede reveal">You can see most of it in a day, but you can also stay. There is no hotel on the islands, but there are several ways to stay.</p>',
  '<p class="sek-label reveal">Übernachten</p>\n      <h2 class="reveal">Bleiben Sie eine Nacht oder zwei</h2>\n      <p class="sek-lede reveal">Das meiste schaffen Sie an einem Tag, aber Sie können auch bleiben. Ein Hotel gibt es auf den Inseln nicht, aber mehrere Möglichkeiten zu übernachten.</p>'),
 ('<h3><button type="button" class="on-knap" aria-expanded="false">Telt ved havnen</button></h3>\n          <p>Teltpladsen ligger på græsset ved havnehuset, et par minutter fra færgen. Der er borde og bænke, og du kan bruge bad og toilet i havnehuset.</p>\n          <a href="sejlere.html#havnekort">Se pladsen på havnekortet →</a>',
  '<h3><button type="button" class="on-knap" aria-expanded="false">A tent by the harbour</button></h3>\n          <p>The tent site is on the grass by the harbour house, a couple of minutes from the ferry. There are picnic tables, and you can use the showers and toilets in the harbour house.</p>\n          <a href="sejlere.html#havnekort">See it on the harbour map →</a>',
  '<h3><button type="button" class="on-knap" aria-expanded="false">Zelt am Hafen</button></h3>\n          <p>Der Zeltplatz liegt auf der Wiese am Hafenhaus, ein paar Minuten von der Fähre. Es gibt Tische und Bänke, und Sie können Duschen und Toiletten im Hafenhaus nutzen.</p>\n          <a href="sejlere.html#havnekort">Auf dem Hafenplan ansehen →</a>'),
 ('<h3><button type="button" class="on-knap" aria-expanded="false">Shelter ved den gamle skole</button></h3>\n          <p>To sheltere med plads til fem i hver. Der er bålplads, drikkevand og adgang til skolens toilet. Shelterne bookes på forhånd.</p>\n          <a href="https://bookenshelter.dk/naturlandet/shelterplads/askoe/">Book en shelter →</a>',
  '<h3><button type="button" class="on-knap" aria-expanded="false">A shelter by the old school</button></h3>\n          <p>Two shelters that sleep five each, with a fire pit, drinking water and access to the school\'s toilet. The shelters must be booked in advance.</p>\n          <a href="https://bookenshelter.dk/naturlandet/shelterplads/askoe/">Book a shelter (in Danish) →</a>',
  '<h3><button type="button" class="on-knap" aria-expanded="false">Shelter an der alten Schule</button></h3>\n          <p>Zwei Shelter für je fünf Personen, mit Feuerstelle, Trinkwasser und Zugang zur Toilette der Schule. Die Shelter werden im Voraus gebucht.</p>\n          <a href="https://bookenshelter.dk/naturlandet/shelterplads/askoe/">Shelter buchen (auf Dänisch) →</a>'),
 ('<h3><button type="button" class="on-knap" aria-expanded="false">Seng på den gamle skole</button></h3>\n          <p>Beboerforeningen lejer senge ud på skolen, i værelser med adgang til bad og toilet. Er I en gruppe, kan I også leje køkken og spisestue.</p>\n          <a href="dokumenter/udlejning-askoe-skole-da.pdf">Sådan lejer du skolen (PDF) →</a>',
  '<h3><button type="button" class="on-knap" aria-expanded="false">A bed at the old school</button></h3>\n          <p>The residents\' association rents out beds at the school, in rooms with access to a shower and toilet. Groups can also rent the kitchen and dining room.</p>\n          <a href="../dokumenter/renting-askoe-school-en.pdf">How to rent the school (PDF) →</a>',
  '<h3><button type="button" class="on-knap" aria-expanded="false">Ein Bett in der alten Schule</button></h3>\n          <p>Der Bewohnerverein vermietet Betten in der Schule, in Zimmern mit Zugang zu Dusche und Toilette. Gruppen können auch Küche und Speiseraum mieten.</p>\n          <a href="../dokumenter/vermietung-askoe-schule-de.pdf">So mieten Sie die Schule (PDF) →</a>'),
 ('<span class="sted">Valmuemarkerne · juni</span>\n    <p class="citat">Valmuer i vejkanten hver sommer.</p>',
  '<span class="sted">Poppy fields · June</span>\n    <p class="citat">Poppies by the roadside every summer.</p>',
  '<span class="sted">Mohnfelder · Juni</span>\n    <p class="citat">Jeden Sommer Mohn am Wegrand.</p>'),
 ('<p class="sek-label reveal">Dagsprogram</p>', '<p class="sek-label reveal">Day plan</p>', '<p class="sek-label reveal">Tagesplan</p>'),
 ('<h2 class="reveal">Sådan kunne din tur se ud</h2>', '<h2 class="reveal">What your trip could look like</h2>', '<h2 class="reveal">So könnte Ihr Ausflug aussehen</h2>'),
 ('Vælg, hvordan du kommer, og få et forslag til turen. Tiderne afhænger af sejlplanen, så tjek den aktuelle, inden du tager afsted.',
  'Choose how you are coming and get a suggested plan. Times depend on the ferry timetable, so check the current one before you set off.',
  'Wählen Sie, wie Sie kommen, und sehen Sie einen Vorschlag für den Ausflug. Die Zeiten hängen vom Fahrplan ab, prüfen Sie also den aktuellen, bevor Sie losfahren.'),
 ('<span class="klok">Morgen · Kragenæs Havn</span>\n        <h3>Ombord på færgen</h3>\n        <p>Tag cyklen med: det er den bedste måde at se øerne på. Hold øje med vandet undervejs: marsvinene følger tit med, og sælerne hviler sig ofte i havnen.</p>',
  '<span class="klok">Morning · Kragenæs harbour</span>\n        <h3>On board the ferry</h3>\n        <p>Bring your bike: it is the best way to see the islands. Keep an eye on the water on the way over: porpoises often swim alongside, and seals like to rest in the harbour.</p>',
  '<span class="klok">Morgens · Hafen Kragenæs</span>\n        <h3>An Bord der Fähre</h3>\n        <p>Nehmen Sie das Fahrrad mit: So sieht man die Inseln am besten. Behalten Sie unterwegs das Wasser im Blick: Schweinswale schwimmen oft mit, und Robben ruhen gern im Hafen.</p>'),
 ('<span class="klok">Formiddag · 2 km fra havnen</span>\n        <h3>Kaffe hos købmanden</h3>\n        <p>Start hos øens købmand, hvor frivillige står klar med kaffe, kage, lokale produkter og et godt råd om dagens rute.</p>',
  '<span class="klok">Late morning · 2 km from the harbour</span>\n        <h3>Coffee at the grocery shop</h3>\n        <p>Start at the island\'s grocery shop, where volunteers are ready with coffee, cake, local produce and good advice on the day\'s route.</p>',
  '<span class="klok">Vormittags · 2 km vom Hafen</span>\n        <h3>Kaffee beim Kaufmann</h3>\n        <p>Beginnen Sie beim Kaufmannsladen der Insel, wo Freiwillige mit Kaffee, Kuchen, regionalen Produkten und einem guten Tipp für die Route bereitstehen.</p>'),
 ('<span class="klok">Middag · Askø Møllevej</span>\n        <h3>Frokost på Krukken</h3>\n        <p>Café Askø Krukken laver frokost, kaffe og hjemmebagt kage, og du kan købe deres egen marmelade med hjem. Åbningsdagene skifter med sæsonen, så <a href="https://www.facebook.com/Askoe.Krukken/">tjek Krukkens Facebook-side</a>, inden du cykler derhen.</p>',
  '<span class="klok">Midday · Askø Møllevej</span>\n        <h3>Lunch at Krukken</h3>\n        <p>Café Askø Krukken serves lunch, coffee and home-baked cake, and you can buy their own jam to take home. Opening days change with the season, so <a href="https://www.facebook.com/Askoe.Krukken/">check Krukken\'s Facebook page</a> before you cycle over.</p>',
  '<span class="klok">Mittags · Askø Møllevej</span>\n        <h3>Mittagessen im Krukken</h3>\n        <p>Das Café Askø Krukken bietet Mittagessen, Kaffee und selbstgebackenen Kuchen, und Sie können die hauseigene Marmelade mitnehmen. Die Öffnungstage wechseln mit der Saison, schauen Sie also <a href="https://www.facebook.com/Askoe.Krukken/">auf die Facebook-Seite des Krukken</a>, bevor Sie hinradeln.</p>'),
 ('<span class="klok">Efter frokost · Askø Kirke</span>\n        <h3>Kirken, museet og kirkestien</h3>\n        <p>Den lille kirke med den gotiske altertavle og Askø Museum ligger tæt på hinanden. Museet har kun åbent få dage om året. Følg bagefter Askø Kirkesti, en afmærket rute under Spor i Landskabet.</p>',
  '<span class="klok">After lunch · Askø Church</span>\n        <h3>The church, the museum and the church path</h3>\n        <p>The little church with its Gothic altarpiece and Askø Museum are close to each other. The museum is only open a few days a year. Afterwards, follow Askø Church Path, a waymarked route in the "Spor i Landskabet" network.</p>',
  '<span class="klok">Nach dem Mittagessen · Kirche von Askø</span>\n        <h3>Kirche, Museum und Kirchenpfad</h3>\n        <p>Die kleine Kirche mit dem gotischen Altarbild und das Askø Museum liegen nah beieinander. Das Museum hat nur an wenigen Tagen im Jahr geöffnet. Folgen Sie danach dem Kirchenpfad von Askø, einem markierten Weg des Netzes „Spor i Landskabet“.</p>'),
 ('<span class="klok">Eftermiddag · Dæmningen</span>\n        <h3>Over til Lilleø</h3>\n        <p>Cykl over dæmningen til Lilleø og gennem æbleplantagerne. I foråret blomstrer alt; i efteråret hænger træerne tunge af frugt.</p>',
  '<span class="klok">Afternoon · The causeway</span>\n        <h3>Over to Lilleø</h3>\n        <p>Cycle across the causeway to Lilleø and through the apple orchards. In spring everything is in blossom; in autumn the trees hang heavy with fruit.</p>',
  '<span class="klok">Nachmittags · Der Damm</span>\n        <h3>Hinüber nach Lilleø</h3>\n        <p>Radeln Sie über den Damm nach Lilleø und durch die Apfelplantagen. Im Frühling blüht alles, im Herbst hängen die Bäume voller Früchte.</p>'),
 ('<span class="klok">Sen eftermiddag</span>\n        <h3>En bænk med vandudsigt</h3>\n        <p>Overalt på øerne står borde og bænke, de fleste med udsigt over Smålandshavet. Find din, inden færgen sejler retur.</p>',
  '<span class="klok">Late afternoon</span>\n        <h3>A bench with a sea view</h3>\n        <p>All over the islands you will find tables and benches, most of them looking out over the sea. Find yours before the ferry sails back.</p>',
  '<span class="klok">Später Nachmittag</span>\n        <h3>Eine Bank mit Meerblick</h3>\n        <p>Überall auf den Inseln stehen Tische und Bänke, die meisten mit Blick aufs Meer. Suchen Sie sich Ihre, bevor die Fähre zurückfährt.</p>'),
 ('<span class="klok">Morgen · Kragenæs Havn</span>\n        <h3>Med færgen uden cykel</h3>\n        <p>Du kan sagtens klare dagen til fods. De fleste steder på Askø ligger 2 til 3 km fra havnen. Vil du alligevel have en cykel, kan du leje en ved havnen.</p>',
  '<span class="klok">Morning · Kragenæs harbour</span>\n        <h3>On the ferry without a bike</h3>\n        <p>You can easily do the day on foot. Most places on Askø are 2 to 3 km from the harbour. If you want a bike after all, you can rent one at the harbour.</p>',
  '<span class="klok">Morgens · Hafen Kragenæs</span>\n        <h3>Mit der Fähre, ohne Rad</h3>\n        <p>Den Tag schaffen Sie gut zu Fuß. Die meisten Orte auf Askø liegen 2 bis 3 km vom Hafen entfernt. Wer doch ein Rad möchte, kann eins am Hafen leihen.</p>'),
 ('<span class="klok">Formiddag · Askø</span>\n        <h3>Gå op til købmanden</h3>\n        <p>Der er cirka 2 km fra havnen til købmanden, omkring 25 minutter at gå. Køb kaffe og noget til frokosten med.</p>',
  '<span class="klok">Late morning · Askø</span>\n        <h3>Walk up to the grocery shop</h3>\n        <p>It is about 2 km from the harbour to the grocery shop, around 25 minutes on foot. Pick up coffee and something for lunch.</p>',
  '<span class="klok">Vormittags · Askø</span>\n        <h3>Zu Fuß zum Kaufmann</h3>\n        <p>Vom Hafen zum Kaufmannsladen sind es etwa 2 km, rund 25 Minuten zu Fuß. Kaufen Sie Kaffee und etwas fürs Mittagessen.</p>'),
 ('<span class="klok">Middag · Askø Kirke</span>\n        <h3>Kirken, museet og caféen</h3>\n        <p>Kirken, Askø Museum og Café Askø Krukken ligger tæt på hinanden. Museet har kun åbent få dage om året. Spis frokost på caféen eller på en bænk ved kirken.</p>',
  '<span class="klok">Midday · Askø Church</span>\n        <h3>The church, the museum and the café</h3>\n        <p>The church, Askø Museum and Café Askø Krukken are close to each other. The museum is only open a few days a year. Have lunch at the café or on a bench by the church.</p>',
  '<span class="klok">Mittags · Kirche von Askø</span>\n        <h3>Kirche, Museum und Café</h3>\n        <p>Die Kirche, das Askø Museum und das Café Askø Krukken liegen nah beieinander. Das Museum hat nur an wenigen Tagen im Jahr geöffnet. Essen Sie im Café zu Mittag oder auf einer Bank an der Kirche.</p>'),
 ('<span class="klok">Eftermiddag · Askø Kirkesti</span>\n        <h3>Gå kirkestien</h3>\n        <p>Den afmærkede rute går gennem enge og marker og forbi nogle af de bedste udsigter. Slå vandrestierne til på kortet længere nede, så kan du se, hvor de går.</p>',
  '<span class="klok">Afternoon · Askø Church Path</span>\n        <h3>Walk the church path</h3>\n        <p>The waymarked route runs through meadows and fields and past some of the best views. Switch on the walking trails on the map further down to see where they go.</p>',
  '<span class="klok">Nachmittags · Kirchenpfad von Askø</span>\n        <h3>Den Kirchenpfad gehen</h3>\n        <p>Der markierte Weg führt durch Wiesen und Felder und an einigen der schönsten Aussichten vorbei. Blenden Sie weiter unten auf der Karte die Wanderwege ein, dann sehen Sie, wo sie verlaufen.</p>'),
 ('<span class="klok">Sen eftermiddag · Askø Havn</span>\n        <h3>Tilbage til havnen</h3>\n        <p>Gå tilbage i god tid. Er der tid til overs, så sæt dig ved vandet og se færgen komme ind.</p>',
  '<span class="klok">Late afternoon · Askø harbour</span>\n        <h3>Back to the harbour</h3>\n        <p>Head back in good time. If you have time to spare, sit by the water and watch the ferry come in.</p>',
  '<span class="klok">Später Nachmittag · Hafen Askø</span>\n        <h3>Zurück zum Hafen</h3>\n        <p>Gehen Sie rechtzeitig zurück. Bleibt Zeit, setzen Sie sich ans Wasser und sehen Sie die Fähre einlaufen.</p>'),
 ('<span class="klok">Dag 1 · Eftermiddag</span>\n        <h3>Med færgen og pakningen</h3>\n        <p>Tag en senere færge, og slå dig ned først: i telt ved havnen, i et shelter ved den gamle skole, i en seng på skolen eller i et sommerhus. <a href="#overnatning">Se mulighederne</a>.</p>',
  '<span class="klok">Day 1 · Afternoon</span>\n        <h3>On the ferry with your bags</h3>\n        <p>Take a later ferry and settle in first: in a tent by the harbour, in a shelter at the old school, in a bed at the school or in a holiday cottage. <a href="#overnatning">See the options</a>.</p>',
  '<span class="klok">Tag 1 · Nachmittags</span>\n        <h3>Mit Fähre und Gepäck</h3>\n        <p>Nehmen Sie eine spätere Fähre und richten Sie sich zuerst ein: im Zelt am Hafen, in einem Shelter an der alten Schule, in einem Bett in der Schule oder in einem Ferienhaus. <a href="#overnatning">Die Möglichkeiten</a>.</p>'),
 ('<span class="klok">Dag 1 · Aften</span>\n        <h3>Solnedgang fra stranden</h3>\n        <p>Tænd op i grillen ved havnen eller på bålpladsen ved shelterne, og gå ned på stranden, når solen går ned.</p>',
  '<span class="klok">Day 1 · Evening</span>\n        <h3>Sunset from the beach</h3>\n        <p>Light the barbecue by the harbour or the fire pit by the shelters, and walk down to the beach when the sun goes down.</p>',
  '<span class="klok">Tag 1 · Abends</span>\n        <h3>Sonnenuntergang am Strand</h3>\n        <p>Zünden Sie den Grill am Hafen oder die Feuerstelle an den Sheltern an, und gehen Sie zum Strand, wenn die Sonne untergeht.</p>'),
 ('<span class="klok">Dag 2 · Morgen</span>\n        <h3>Kaffe hos købmanden</h3>\n        <p>Start dagen hos købmanden med kaffe og et godt råd om ruten. <a href="http://www.askoe-koebmand.dk/%c3%a5bningstider">Tjek åbningstiderne</a>, inden du går derhen.</p>',
  '<span class="klok">Day 2 · Morning</span>\n        <h3>Coffee at the grocery shop</h3>\n        <p>Start the day at the grocery shop with coffee and good advice on the route. <a href="http://www.askoe-koebmand.dk/%c3%a5bningstider">Check the opening hours</a> before you go.</p>',
  '<span class="klok">Tag 2 · Morgens</span>\n        <h3>Kaffee beim Kaufmann</h3>\n        <p>Beginnen Sie den Tag beim Kaufmann mit Kaffee und einem guten Tipp für die Route. <a href="http://www.askoe-koebmand.dk/%c3%a5bningstider">Prüfen Sie die Öffnungszeiten</a>, bevor Sie hingehen.</p>'),
 ('<span class="klok">Dag 2 · Formiddag</span>\n        <h3>Kirken, museet og kirkestien</h3>\n        <p>Kirken med den gotiske altertavle og Askø Museum ligger tæt på hinanden. Museet har kun åbent få dage om året. Bagefter kan du gå Askø Kirkesti.</p>',
  '<span class="klok">Day 2 · Late morning</span>\n        <h3>The church, the museum and the church path</h3>\n        <p>The church with its Gothic altarpiece and Askø Museum are close to each other. The museum is only open a few days a year. Afterwards you can walk Askø Church Path.</p>',
  '<span class="klok">Tag 2 · Vormittags</span>\n        <h3>Kirche, Museum und Kirchenpfad</h3>\n        <p>Die Kirche mit dem gotischen Altarbild und das Askø Museum liegen nah beieinander. Das Museum hat nur an wenigen Tagen im Jahr geöffnet. Danach können Sie den Kirchenpfad von Askø gehen.</p>'),
 ('<span class="klok">Dag 2 · Middag</span>\n        <h3>Frokost på Krukken</h3>\n        <p>Café Askø Krukken ligger tæt ved kirken og laver frokost, kaffe og kage. <a href="https://www.facebook.com/Askoe.Krukken/">Se åbningsdagene på Facebook</a>.</p>',
  '<span class="klok">Day 2 · Midday</span>\n        <h3>Lunch at Krukken</h3>\n        <p>Café Askø Krukken is close to the church and serves lunch, coffee and cake. <a href="https://www.facebook.com/Askoe.Krukken/">See the opening days on Facebook</a>.</p>',
  '<span class="klok">Tag 2 · Mittags</span>\n        <h3>Mittagessen im Krukken</h3>\n        <p>Das Café Askø Krukken liegt nah an der Kirche und bietet Mittagessen, Kaffee und Kuchen. <a href="https://www.facebook.com/Askoe.Krukken/">Öffnungstage auf Facebook</a>.</p>'),
 ('<span class="klok">Dag 2 · Eftermiddag</span>\n        <h3>Over til Lilleø</h3>\n        <p>Over dæmningen og gennem æbleplantagerne til gårdbutikken på Lilleø. Køb en flaske Lilleø-vin med hjem, inden færgen sejler retur.</p>',
  '<span class="klok">Day 2 · Afternoon</span>\n        <h3>Over to Lilleø</h3>\n        <p>Across the causeway and through the apple orchards to the farm shop on Lilleø. Pick up a bottle of Lilleø wine to take home before the ferry sails back.</p>',
  '<span class="klok">Tag 2 · Nachmittags</span>\n        <h3>Hinüber nach Lilleø</h3>\n        <p>Über den Damm und durch die Apfelplantagen zum Hofladen auf Lilleø. Nehmen Sie eine Flasche Lilleø-Wein mit nach Hause, bevor die Fähre zurückfährt.</p>'),
 ('<span class="klok">Ankomst · Askø Havn</span>\n        <h3>Læg til</h3>\n        <p>Havnen har 60 pladser. Du betaler for pladsen i HarbaApp, på harba.co eller med QR-koden ved havnehuset. <a href="sejlere.html">Alt om havnen</a>.</p>',
  '<span class="klok">Arrival · Askø harbour</span>\n        <h3>Moor up</h3>\n        <p>The harbour has 60 berths. Pay for your berth in HarbaApp, at harba.co or with the QR code at the harbour house. <a href="sejlere.html">All about the harbour</a>.</p>',
  '<span class="klok">Ankunft · Hafen Askø</span>\n        <h3>Anlegen</h3>\n        <p>Der Hafen hat 60 Liegeplätze. Sie bezahlen per HarbaApp, auf harba.co oder über den QR-Code am Hafenhaus. <a href="sejlere.html">Alles zum Hafen</a>.</p>'),
 ('<span class="klok">Første aften · Havnehuset</span>\n        <h3>Bad, vask og aftensmad</h3>\n        <p>Havnehuset står åbent for gæstesejlere, med køkken, bad, toilet og vaskemaskine. Grillpladsen ligger lige syd for huset.</p>',
  '<span class="klok">First evening · The harbour house</span>\n        <h3>Shower, laundry and dinner</h3>\n        <p>The harbour house is open to visiting sailors, with a kitchen, showers, toilets and a washing machine. The barbecue area is just south of the house.</p>',
  '<span class="klok">Erster Abend · Das Hafenhaus</span>\n        <h3>Duschen, Wäsche, Abendessen</h3>\n        <p>Das Hafenhaus steht Gastseglern offen, mit Küche, Dusche, Toilette und Waschmaschine. Der Grillplatz liegt gleich südlich des Hauses.</p>'),
 ('<span class="klok">Næste morgen · Havnen</span>\n        <h3>Lej en cykel</h3>\n        <p>Cyklerne står ved havnen med selvbetjening. Kør op til købmanden og fyld forrådet op; det er cirka 2 km.</p>',
  '<span class="klok">Next morning · The harbour</span>\n        <h3>Rent a bike</h3>\n        <p>The self-service bikes are at the harbour. Ride up to the grocery shop and restock; it is about 2 km.</p>',
  '<span class="klok">Am nächsten Morgen · Der Hafen</span>\n        <h3>Ein Rad leihen</h3>\n        <p>Die Leihräder stehen zur Selbstbedienung am Hafen. Radeln Sie zum Kaufmann und füllen Sie die Vorräte auf; es sind etwa 2 km.</p>'),
 ('<span class="klok">Eftermiddag · Askø og Lilleø</span>\n        <h3>Øerne rundt</h3>\n        <p>Kirken, museet, frokost på Café Askø Krukken og over dæmningen til Lilleøs plantager. Begge øer kan cykles rundt på en eftermiddag.</p>',
  '<span class="klok">Afternoon · Askø and Lilleø</span>\n        <h3>Around the islands</h3>\n        <p>The church, the museum, lunch at Café Askø Krukken and across the causeway to the orchards on Lilleø. You can cycle around both islands in an afternoon.</p>',
  '<span class="klok">Nachmittags · Askø und Lilleø</span>\n        <h3>Rund um die Inseln</h3>\n        <p>Kirche, Museum, Mittagessen im Café Askø Krukken und über den Damm zu den Plantagen auf Lilleø. Beide Inseln lassen sich an einem Nachmittag umradeln.</p>'),
 ('<span class="klok">Aften · Molen</span>\n        <h3>En dukkert og solnedgang</h3>\n        <p>Hop i vandet fra molen, eller sæt dig på stranden ved havnen og se solen gå ned.</p>',
  '<span class="klok">Evening · The pier</span>\n        <h3>A swim and the sunset</h3>\n        <p>Jump in from the pier, or sit on the beach by the harbour and watch the sun go down.</p>',
  '<span class="klok">Abends · Die Mole</span>\n        <h3>Ein Bad und Sonnenuntergang</h3>\n        <p>Springen Sie von der Mole ins Wasser, oder setzen Sie sich an den Strand beim Hafen und schauen Sie der Sonne beim Untergehen zu.</p>'),
 ('aria-label="Hvordan kommer du?"',
  'aria-label="How are you coming?"',
  'aria-label="Wie kommen Sie?"'),
 ('aria-selected="true">På cykel</button>',
  'aria-selected="true">By bike</button>',
  'aria-selected="true">Mit dem Rad</button>'),
 ('tabindex="-1">Til fods</button>',
  'tabindex="-1">On foot</button>',
  'tabindex="-1">Zu Fuß</button>'),
 ('tabindex="-1">Natten over</button>',
  'tabindex="-1">Staying the night</button>',
  'tabindex="-1">Mit Übernachtung</button>'),
 ('tabindex="-1">I egen båd</button>',
  'tabindex="-1">By boat</button>',
  'tabindex="-1">Mit dem Boot</button>'),
 ('<p class="sek-label reveal">Kortet</p>', '<p class="sek-label reveal">The map</p>', '<p class="sek-label reveal">Die Karte</p>'),
 ('<h2 class="reveal">Find rundt på øerne</h2>', '<h2 class="reveal">Find your way around</h2>', '<h2 class="reveal">Orientierung auf den Inseln</h2>'),
 ('Færgen lander ved havnen på Askøs sydspids. Tryk på et sted og se vejen dertil fra havnen, med afstand. Slå vandrestierne til, hvis du vil gå.',
  'The ferry arrives at the harbour on the southern tip of Askø. Tap a place to see the way there from the harbour, with the distance. Switch on the walking trails if you want to walk.',
  'Die Fähre legt im Hafen an der Südspitze von Askø an. Tippen Sie auf einen Ort und sehen Sie den Weg vom Hafen dorthin, mit Entfernung. Blenden Sie die Wanderwege ein, wenn Sie zu Fuß gehen möchten.'),
 ('<p>60 bådpladser, eget havnehus, gratis mastekran og cykler klar til at tage dig rundt på øen. Se alt det praktiske på sejlernes egen side.</p>\n      </div>\n      <a class="btn" href="sejlere.html">Til sejlersiden →</a>',
  '<p>60 berths, a harbour house, a free mast crane and bikes ready to take you around the island. Everything practical is on the sailors\' page.</p>\n      </div>\n      <a class="btn" href="sejlere.html">To the sailors\' page →</a>',
  '<p>60 Liegeplätze, ein eigenes Hafenhaus, ein kostenloser Mastkran und Fahrräder für die Inselrunde. Alles Praktische steht auf der Seglerseite.</p>\n      </div>\n      <a class="btn" href="sejlere.html">Zur Seglerseite →</a>'),
 ('<h2>Kommer du sejlende?</h2>', '<h2>Arriving by boat?</h2>', '<h2>Kommen Sie mit dem Boot?</h2>'),
 ('<p class="sek-label reveal">Praktisk for turister</p>', '<p class="sek-label reveal">Practical information</p>', '<p class="sek-label reveal">Praktisches</p>'),
 ('<h2 class="reveal">Godt at vide inden turen</h2>', '<h2 class="reveal">Good to know before you go</h2>', '<h2 class="reveal">Gut zu wissen vor der Reise</h2>'),
 ('<h3>Hvordan kommer jeg derover?</h3>\n        <p>Færgen sejler fra Kragenæs Havn på Lolland og tager cirka 45 minutter. Se den gældende <a href="https://lolland-ferry.teambooking.dk/timetable">sejlplan hos Lolland Færgefart</a>, og <a href="https://lolland-ferry.teambooking.dk/new-booking?lang=da-DK">book plads på forhånd</a>, især i højsæsonen og hvis du har bil med.</p>',
  '<h3>How do I get there?</h3>\n        <p>The ferry sails from Kragenæs harbour on Lolland and takes about 45 minutes. See the current <a href="https://lolland-ferry.teambooking.dk/timetable">timetable from Lolland Færgefart</a>, and <a href="https://lolland-ferry.teambooking.dk/new-booking?lang=da-DK">book in advance</a>, especially in high season and if you are bringing a car.</p>',
  '<h3>Wie komme ich hin?</h3>\n        <p>Die Fähre fährt vom Hafen Kragenæs auf Lolland und braucht etwa 45 Minuten. Den aktuellen <a href="https://lolland-ferry.teambooking.dk/timetable">Fahrplan finden Sie bei Lolland Færgefart</a>. <a href="https://lolland-ferry.teambooking.dk/new-booking?lang=da-DK">Buchen Sie vorab</a>, besonders in der Hochsaison und wenn Sie mit dem Auto kommen.</p>'),
 ('<h3>Skal jeg have bil med?</h3>\n        <p>Nej. Øerne er små og flade, så cyklen er det perfekte transportmiddel, og du kan nå begge øer rundt på en eftermiddag.</p>',
  '<h3>Do I need a car?</h3>\n        <p>No. The islands are small and flat, so a bike is the perfect way to get around, and you can cycle around both islands in an afternoon.</p>',
  '<h3>Brauche ich ein Auto?</h3>\n        <p>Nein. Die Inseln sind klein und flach, das Fahrrad ist also ideal, und beide Inseln lassen sich an einem Nachmittag umrunden.</p>'),
 ('<h3>Kan jeg købe mad og drikke?</h3>\n        <p>Ja, to steder. <a href="http://www.askoe-koebmand.dk">Øens købmand</a> drives af frivillige og har dagligvarer, morgenbrød, lokale produkter og æblemost, og postkort og T-shirts, hvis du vil have et minde med hjem. <a href="http://www.askoe-koebmand.dk/%c3%a5bningstider">Tjek åbningstiderne</a> inden afgang. Frokost, kaffe og hjemmebagt kage får du på Café Askø Krukken tæt ved kirken. Caféens åbningsdage skifter med sæsonen og står på <a href="https://www.facebook.com/Askoe.Krukken/">Krukkens Facebook-side</a>.</p>',
  '<h3>Can I buy food and drink?</h3>\n        <p>Yes, in two places. <a href="http://www.askoe-koebmand.dk">The island\'s grocery shop</a> is run by volunteers and has groceries, fresh bread, local produce and apple juice, and postcards and T-shirts if you want a souvenir. <a href="http://www.askoe-koebmand.dk/%c3%a5bningstider">Check the opening hours</a> (in Danish) before you leave. For lunch, coffee and home-baked cake, go to Café Askø Krukken near the church. The café\'s opening days change with the season and are posted on <a href="https://www.facebook.com/Askoe.Krukken/">Krukken\'s Facebook page</a>.</p>',
  '<h3>Kann ich Essen und Getränke kaufen?</h3>\n        <p>Ja, an zwei Stellen. Der <a href="http://www.askoe-koebmand.dk">Kaufmannsladen der Insel</a> wird von Freiwilligen geführt und hat Lebensmittel, frisches Brot, regionale Produkte und Apfelsaft sowie Postkarten und T-Shirts als Andenken. <a href="http://www.askoe-koebmand.dk/%c3%a5bningstider">Öffnungszeiten</a> (auf Dänisch) am besten vor der Abfahrt prüfen. Mittagessen, Kaffee und hausgemachten Kuchen gibt es im Café Askø Krukken bei der Kirche. Die Öffnungstage des Cafés wechseln mit der Saison und stehen auf der <a href="https://www.facebook.com/Askoe.Krukken/">Facebook-Seite von Krukken</a>.</p>'),
 ('<h3>Hvornår er øerne smukkest?</h3>\n        <p>I maj, når æbletræerne blomstrer. Om efteråret er der brombær, hyld og havtorn, og om vinteren er her helt stille.</p>',
  '<h3>When are the islands at their best?</h3>\n        <p>In May, when the apple trees blossom. In autumn there are blackberries, elder and sea buckthorn, and in winter it is completely quiet.</p>',
  '<h3>Wann sind die Inseln am schönsten?</h3>\n        <p>Im Mai, wenn die Apfelbäume blühen. Im Herbst gibt es Brombeeren, Holunder und Sanddorn, und im Winter ist es ganz still.</p>'),
 ('<h3>Kan jeg overnatte?</h3>\n        <p>Ja. Der er ikke noget hotel, men du kan sove i telt ved havnen, i en af de to sheltere ved den gamle skole, i en seng på skolen eller i et lejet sommerhus. <a href="#overnatning">Se mulighederne</a>.</p>',
  '<h3>Can I stay overnight?</h3>\n        <p>Yes. There is no hotel, but you can sleep in a tent by the harbour, in one of the two shelters by the old school, in a bed at the school or in a rented holiday cottage. <a href="#overnatning">See the options</a>.</p>',
  '<h3>Kann ich übernachten?</h3>\n        <p>Ja. Ein Hotel gibt es nicht, aber Sie können im Zelt am Hafen, in einem der zwei Shelter an der alten Schule, in einem Bett in der Schule oder in einem gemieteten Ferienhaus schlafen. <a href="#overnatning">Die Möglichkeiten ansehen</a>.</p>'),
 ('<h3>Hvad hvis der sker noget?</h3>\n        <p>Ring 112, ligesom alle andre steder. Øen har sine egne akuthjælpere, en brandbil og to hjertestartere. <a href="#beredskab">Læs om beredskabet</a>.</p>',
  '<h3>What if something happens?</h3>\n        <p>Call 112, just as anywhere else in Denmark. The island has its own first responders, a fire engine and two defibrillators. <a href="#beredskab">Read about the emergency crew</a>.</p>',
  '<h3>Was ist, wenn etwas passiert?</h3>\n        <p>Rufen Sie 112 an, wie überall in Dänemark. Die Insel hat eigene Ersthelfer, ein Feuerwehrauto und zwei Defibrillatoren. <a href="#beredskab">Mehr zur Notfallhilfe</a>.</p>'),
 ('<h2>Tag cyklen med</h2>\n        <p>Book plads på færgen fra Kragenæs. Med cykel når du begge øer på en dag.</p>',
  '<h2>Bring your bike</h2>\n        <p>Book a place on the ferry from Kragenæs. By bike you can see both islands in a day.</p>',
  '<h2>Nehmen Sie das Fahrrad mit</h2>\n        <p>Buchen Sie einen Platz auf der Fähre ab Kragenæs. Mit dem Rad schaffen Sie beide Inseln an einem Tag.</p>'),
 ('<button class="im-luk" type="button" aria-label="Luk">', '<button class="im-luk" type="button" aria-label="Close">', '<button class="im-luk" type="button" aria-label="Schließen">'),
 # modal-data
 ('titel: "Askø Kirke",\n      img: "images/kirke.jpg", alt: "Askø Kirke med trappegavle set over marken"',
  'titel: "Askø Church",\n      img: "images/kirke.jpg", alt: "Askø Church with its stepped gables, seen across the field"',
  'titel: "Kirche von Askø",\n      img: "images/kirke.jpg", alt: "Die Kirche von Askø mit Treppengiebeln, über das Feld gesehen"'),
 ('"Den lille, hvidkalkede kirke blev opført omkring år 1500 i sengotisk stil og ligger kun to meter over havet, tæt ved den tørlagte Kirkevig. Indenfor finder du den gotiske altertavle fra Lübeck med Sankt Nikolaus, skippernes og fiskernes helgen, i midten, og kirkeskibet \\"Askø\'s Enighed\\", en fuldrigget fregat skænket af en søn af øen i 1867.",\n        "På kirkegården står flere gamle sortmalede jernkors og pest-tjørnen, et levende minde om 1710-11, hvor Askø var karantænestation under den store pestepidemi. Kirken ligger på Askø Kirkevej 1."',
  '"The small whitewashed church was built around 1500 in late Gothic style and stands just two metres above sea level, close to the drained inlet of Kirkevig. Inside you will find the Gothic altarpiece from Lübeck, with Saint Nicholas, patron saint of sailors and fishermen, at its centre, and the votive ship \\"Askø\'s Enighed\\", a fully rigged frigate given by a son of the island in 1867.",\n        "In the churchyard you will find several old black-painted iron crosses and the plague hawthorn, a living reminder of 1710-11, when Askø served as a quarantine station during the great plague epidemic. The church is at Askø Kirkevej 1."',
  '"Die kleine, weiß gekalkte Kirche wurde um 1500 im spätgotischen Stil erbaut und liegt nur zwei Meter über dem Meer, nahe der trockengelegten Bucht Kirkevig. Im Inneren finden Sie das gotische Altarbild aus Lübeck mit dem heiligen Nikolaus, dem Schutzpatron der Seeleute und Fischer, in der Mitte, und das Kirchenschiff \\"Askø\'s Enighed\\", eine vollgetakelte Fregatte, die ein Sohn der Insel 1867 stiftete.",\n        "Auf dem Friedhof stehen mehrere alte, schwarz gestrichene Eisenkreuze und der Pest-Weißdorn, eine lebende Erinnerung an 1710-11, als Askø während der großen Pestepidemie Quarantänestation war. Die Kirche liegt am Askø Kirkevej 1."'),
 ('link: { url: "https://sogn.dk/askoe", txt: "Se gudstjenester hos Askø Sogn →" }', 'link: { url: "https://sogn.dk/askoe", txt: "Church services, Askø parish (in Danish) →" }', 'link: { url: "https://sogn.dk/askoe", txt: "Gottesdienste der Gemeinde Askø (auf Dänisch) →" }'),
 ('"Askø Museum i den gule sidebygning ved Præstegården, med åben dør og stole udenfor"', '"Askø Museum in the yellow outbuilding by the rectory, with the door open and chairs outside"', '"Das Askø Museum im gelben Nebengebäude am Pfarrhof, mit offener Tür und Stühlen davor"'),
 ('"Askø Museum drives af frivillige og samler øens historie: fotografier, redskaber og fortællinger fra dengang øen havde mejeri, skole og snesevis af landbrug.",\n        "Museet ligger i sidebygningen ved Præstegården, tæt på kirken, men har kun åbent få dage om året, mest om sommeren. Åbningsdagene bliver slået op i øens Facebook-gruppe."',
  '"Askø Museum is run by volunteers and collects the island\'s history: photographs, tools and stories from the days when the island had a dairy, a school and dozens of farms.",\n        "The museum is in the outbuilding by the rectory, close to the church, but is only open a few days a year, mostly in summer. Opening days are posted in the island\'s Facebook group (in Danish)."',
  '"Das Askø Museum wird von Freiwilligen betrieben und bewahrt die Geschichte der Insel: Fotos, Werkzeuge und Erzählungen aus der Zeit, als die Insel eine Meierei, eine Schule und Dutzende Höfe hatte.",\n        "Das Museum liegt im Nebengebäude am Pfarrhof, nah an der Kirche, hat aber nur wenige Tage im Jahr geöffnet, meist im Sommer. Die Öffnungstage werden in der Facebook-Gruppe der Insel angekündigt (auf Dänisch)."'),
 ('link: { url: "https://www.facebook.com/groups/274171836434132", txt: "Spørg om åbningsdage i Facebook-gruppen →" }', 'link: { url: "https://www.facebook.com/groups/274171836434132", txt: "Ask about opening days in the Facebook group →" }', 'link: { url: "https://www.facebook.com/groups/274171836434132", txt: "Nach Öffnungstagen in der Facebook-Gruppe fragen →" }'),
 ('titel: "Askø Kirkesti",\n      img: "images/kirkesti.jpg", alt: "Grøn sti mellem levende hegn på Askø"', 'titel: "Askø Church Path",\n      img: "images/kirkesti.jpg", alt: "Green path between hedgerows on Askø"', 'titel: "Kirchenpfad von Askø",\n      img: "images/kirkesti.jpg", alt: "Grüner Pfad zwischen Hecken auf Askø"'),
 ('"Kirkestien er en afmærket vandrerute under ordningen Spor i Landskabet. Den fører dig gennem enge og marker, forbi gamle gårde og ud til nogle af øens bedste udsigter over Smålandshavet.",\n        "Ved stien står tre infotavler om øens historie: stormfloden i 1872, tørlægningen af Kirkevigen og pumpehuset, der stadig holder engen tør. Ruten er flad, men trampestien bliver kun slået en gang imellem, så den passer ikke til cykel og barnevogn. Hold hunden i snor, og gå uden om markerne."',
  '"The Church Path is a waymarked walking route in the Danish \\"Spor i Landskabet\\" network. It takes you through meadows and fields, past old farms and out to some of the island\'s best views over the sea.",\n        "Along the path stand three information boards about the island\'s history: the storm surge of 1872, the draining of Kirkevig and the pumping station that still keeps the meadow dry. The route is flat, but the footpath is only mown now and then, so it is not suitable for bikes or pushchairs. Keep dogs on a lead and stay off the fields."',
  '"Der Kirchenpfad ist ein markierter Wanderweg des dänischen Netzes \\"Spor i Landskabet\\". Er führt durch Wiesen und Felder, vorbei an alten Höfen und zu einigen der schönsten Aussichten der Insel aufs Meer.",\n        "Am Weg stehen drei Infotafeln zur Geschichte der Insel: die Sturmflut von 1872, die Trockenlegung der Kirkevig und das Pumpenhaus, das die Wiese bis heute trocken hält. Der Weg ist flach, aber der Trampelpfad wird nur ab und zu gemäht und eignet sich daher nicht für Fahrräder oder Kinderwagen. Hunde an die Leine, und bitte nicht über die Felder gehen."'),
 ('txt: "Find den på kortet →"', 'txt: "Find it on the map →"', 'txt: "Auf der Karte zeigen →"'),
 ('titel: "Lilleøs plantager",\n      img: "images/plantage.jpg", alt: "Frugttræer i en af øernes plantager"', 'titel: "The orchards of Lilleø",\n      img: "images/plantage.jpg", alt: "Fruit trees in one of the islands\' orchards"', 'titel: "Die Plantagen von Lilleø",\n      img: "images/plantage.jpg", alt: "Obstbäume in einer der Plantagen der Inseln"'),
 ('"Askø og Lilleø er en del af Æbleøerne, som også omfatter Fejø og Femø. På Askø og Lilleø ligger plantagerne med æbler, pærer og blommer, og træerne sætter årets rytme: hvidt og lyserødt flor i maj og tunge grene i september og oktober.",\n        "Cykl over dæmningen fra 1914 og køb frugt, most og andre lokale varer ved vejboderne, når sæsonen er til det."',
  '"Askø and Lilleø are part of Æbleøerne, the Apple Islands, together with Fejø and Femø. The orchards on Askø and Lilleø grow apples, pears and plums, and the trees set the rhythm of the year: white and pink blossom in May and branches heavy with fruit in September and October.",\n        "Cycle across the causeway from 1914 and buy fruit, juice and other local produce at the roadside stalls when the season allows."',
  '"Askø und Lilleø gehören zu den Æbleøerne, den Apfelinseln, zu denen auch Fejø und Femø zählen. Auf Askø und Lilleø liegen die Plantagen mit Äpfeln, Birnen und Pflaumen, und die Bäume geben den Rhythmus des Jahres vor: weiße und rosa Blüte im Mai, schwer behangene Äste im September und Oktober.",\n        "Radeln Sie über den Damm von 1914 und kaufen Sie in der Saison Obst, Saft und andere regionale Produkte an den Verkaufsständen am Straßenrand."'),
 ('url: "https://www.visitlolland-falster.dk/oe-ferie-i-smaalandsfarvandet"', 'url: "https://www.visitlolland-falster.com/island-holidays"', 'url: "https://www.visitlolland-falster.de/inselleben"'),
 ('txt: "Læs om Æbleøerne →"', 'txt: "About the Apple Islands →"', 'txt: "Über die Apfelinseln →"'),
 ('img: "images/krukken.jpg", alt: "Værterne foran Café Askø Krukkens gule gavl"', 'img: "images/krukken.jpg", alt: "The hosts in front of the yellow gable of Café Askø Krukken"', 'img: "images/krukken.jpg", alt: "Die Gastgeber vor dem gelben Giebel des Café Askø Krukken"'),
 ('"Øens café ligger på Askø Møllevej og serverer frokost, kaffe og hjemmebagt kage i hyggelige rammer. Værterne laver også deres egen marmelade og syltetøj, blandt andet figenmarmelade af figner fra deres egen plantage. Det kan du købe med hjem, og der er takeaway, hvis du hellere vil spise på en bænk med vandudsigt.",\n        "Åbningsdagene skifter med sæsonen og slås op på caféens Facebook-side, så tjek den, inden du lægger vejen forbi."',
  '"The island café is on Askø Møllevej and serves lunch, coffee and home-baked cake in cosy surroundings. The hosts also make their own jams and preserves to take home, including fig jam from their own fig trees. There is also takeaway if you would rather enjoy it on a bench with a sea view.",\n        "Opening days change with the season and are posted on the café\'s Facebook page, so check it before you drop by."',
  '"Das Inselcafé liegt am Askø Møllevej und serviert in gemütlicher Atmosphäre Mittagessen, Kaffee und selbstgebackenen Kuchen. Die Gastgeber machen auch eigene Marmeladen und Konfitüren zum Mitnehmen, darunter Feigenmarmelade aus der eigenen Feigenplantage. Es gibt auch alles zum Mitnehmen, falls Sie lieber auf einer Bank mit Meerblick genießen.",\n        "Die Öffnungstage wechseln mit der Saison und werden auf der Facebook-Seite des Cafés angekündigt. Schauen Sie dort nach, bevor Sie vorbeikommen."'),
 ('link: { url: "https://www.facebook.com/Askoe.Krukken/", txt: "Se åbningsdage på Facebook →" }',
  'link: { url: "https://www.facebook.com/Askoe.Krukken/", txt: "Opening days on Facebook →" }',
  'link: { url: "https://www.facebook.com/Askoe.Krukken/", txt: "Öffnungstage auf Facebook →" }'),
 ('titel: "Gårdbutikken på Lilleø",\n      img: "images/gaardbutik.jpg", alt: "Gårdbutikken på Lilleø med Lilleø-vin i trækasser"', 'titel: "The farm shop on Lilleø",\n      img: "images/gaardbutik.jpg", alt: "The farm shop with Lilleø wine in wooden crates"', 'titel: "Der Hofladen auf Lilleø",\n      img: "images/gaardbutik.jpg", alt: "Der Hofladen mit Lilleø-Wein in Holzkisten"'),
 ('"I gårdbutikken finder du lokale varer fra øerne, og så er den eneste forhandler af Lilleø-vinen: vin lavet på druer dyrket på Lilleø, midt i Smålandshavet.",\n        "En flaske Lilleø-vin er nok øernes bedste souvenir. Kig forbi og smag, hvad to små øer kan."',
  '"The farm shop sells local produce from the islands, and it is the only place that sells Lilleø wine: wine made from grapes grown on Lilleø, out in the middle of the sea.",\n        "A bottle of Lilleø wine is probably the best souvenir the islands have. Drop by and taste what two small islands can do."',
  '"Im Hofladen finden Sie regionale Produkte von den Inseln, und er ist der einzige Händler des Lilleø-Weins: Wein aus Trauben, die auf Lilleø mitten im Meer wachsen.",\n        "Eine Flasche Lilleø-Wein ist wohl das schönste Andenken der Inseln. Schauen Sie vorbei und probieren Sie, was zwei kleine Inseln können."'),
 ('txt: "Læs om Lilleø-vinen →"', 'txt: "About Lilleø wine →"', 'txt: "Über den Lilleø-Wein →"'),
 ('titel: "Fugleparadiset",\n      img: "images/fugle-daemning.jpg", alt: "Hættemåger letter fra dæmningen mellem Askø og Lilleø"', 'titel: "Birdlife",\n      img: "images/fugle-daemning.jpg", alt: "Black-headed gulls taking off from the causeway between Askø and Lilleø"', 'titel: "Vogelparadies",\n      img: "images/fugle-daemning.jpg", alt: "Lachmöwen fliegen vom Damm zwischen Askø und Lilleø auf"'),
 ('"De flade strandenge omkring øerne er et spisekammer for vadefugle, og over markerne kredser rovfuglene efter bytte. Forår og efterår passerer trækfuglene i store tal. Havørnen ses tit, og tårnfalke har ynglet i kirketårnet. Ude ved Østerhoved er der god chance for at se sæler og marsvin.",\n        "Tag kikkerten med og find en bænk med udsigt. Det bedste lys er tidlig morgen og sen eftermiddag."',
  '"The flat salt meadows around the islands are a larder for waders, and birds of prey circle over the fields. In spring and autumn, migrating birds pass through in large numbers. White-tailed eagles are a common sight, and kestrels have nested in the church tower. Out at Østerhoved you have a good chance of seeing seals and harbour porpoises.",\n        "Bring binoculars and find a bench with a view. The best light is early morning and late afternoon."',
  '"Die flachen Salzwiesen rund um die Inseln sind eine Speisekammer für Watvögel, und über den Feldern kreisen Greifvögel. Im Frühjahr und Herbst ziehen Zugvögel in großer Zahl durch. Seeadler sieht man oft, und im Kirchturm haben Turmfalken gebrütet. Draußen bei Østerhoved stehen die Chancen gut, Robben und Schweinswale zu sehen.",\n        "Nehmen Sie ein Fernglas mit und suchen Sie sich eine Bank mit Aussicht. Das schönste Licht gibt es frühmorgens und am späten Nachmittag."'),
 ('titel: "Kajak rundt om øerne",\n      img: "images/kajak.jpg", alt: "Kajakroer på blikstille vand ud for Askø"', 'titel: "Kayak around the islands",\n      img: "images/kajak.jpg", alt: "Kayaker on glassy water off Askø"', 'titel: "Mit dem Kajak um die Inseln",\n      img: "images/kajak.jpg", alt: "Kajakfahrer auf spiegelglattem Wasser vor Askø"'),
 ('"På en rolig dag kan du padle hele vejen rundt om begge øer og se dem fra vandet. Undervejs passerer du strandenge, stenrev og måske en nysgerrig sæl.",\n        "I havnen er der flydebro til kano og kajak, så isætning er nem. Hold øje med færgen ved ind- og udsejling."',
  '"On a calm day you can paddle all the way around both islands and see them from the water. Along the way you pass salt meadows, stony reefs and perhaps a curious seal.",\n        "The harbour has a floating jetty for canoes and kayaks, so launching is easy. Watch out for the ferry when entering and leaving the harbour."',
  '"An einem ruhigen Tag können Sie einmal ganz um beide Inseln paddeln und sie vom Wasser aus sehen. Unterwegs passieren Sie Salzwiesen, Steinriffe und vielleicht eine neugierige Robbe.",\n        "Im Hafen gibt es einen Schwimmsteg für Kanus und Kajaks, das Einsetzen ist also einfach. Achten Sie bei der Ein- und Ausfahrt auf die Fähre."'),
 ('txt: "Om havnen →"', 'txt: "About the harbour →"', 'txt: "Über den Hafen →"'),
 ('titel: "Shelterpladsen",', 'titel: "The shelter site",', 'titel: "Der Shelterplatz",'),
 ('"Ved den gamle skole på Askø Skolevej ligger øens shelterplads med to sheltere, der hedder Askepot og Lillepot. Her kan du overnatte i det fri med Askø By, købmanden og kirken lige om hjørnet, og hele øen inden for gåafstand.",\n        "Pladsen er et fint basecamp, hvis endagsturen ikke føles lang nok. Medbring liggeunderlag og sovepose, og tag dit affald med hjem, så pladsen er klar til de næste gæster. Shelterne bookes og betales på forhånd via Book en Shelter."',
  '"The island\'s shelter site is by the old school on Askø Skolevej, with two shelters named Askepot and Lillepot. Here you can sleep under the open sky with Askø village, the grocery shop and the church just around the corner, and the whole island within walking distance.",\n        "It makes a good base if a day trip doesn\'t feel long enough. Bring a sleeping mat and sleeping bag, and take your rubbish home so the site is ready for the next guests. The shelters are booked and paid for in advance through Book en Shelter."',
  '"An der alten Schule am Askø Skolevej liegt der Shelterplatz der Insel mit zwei Sheltern namens Askepot und Lillepot. Hier übernachten Sie unter freiem Himmel, mit dem Dorf Askø, dem Kaufmann und der Kirche gleich um die Ecke und der ganzen Insel in Gehweite.",\n        "Der Platz ist ein gutes Basislager, wenn ein Tag nicht reicht. Bringen Sie Isomatte und Schlafsack mit und nehmen Sie Ihren Müll wieder mit, damit der Platz für die nächsten Gäste bereit ist. Die Shelter werden vorab über Book en Shelter gebucht und bezahlt."'),
 ("<span class=\"ph-navn\">Foto mangler</span><span class=\"ph-note\">' + (e.note || '') + '</span>", "<span class=\"ph-navn\">Photo coming soon</span><span class=\"ph-note\">' + (e.note || '') + '</span>", "<span class=\"ph-navn\">Foto folgt</span><span class=\"ph-note\">' + (e.note || '') + '</span>"),
 ('txt: "Book shelteren →"',
  'txt: "Book the shelter (in Danish) →"',
  'txt: "Shelter buchen (auf Dänisch) →"'),
 ('<span class="sted">Sådan kommer du til Askø og Lilleø</span>\n    <p class="citat">Færgen sejler fra Kragenæs på Lolland.</p>\n    <p class="under">Overfarten tager cirka 45 minutter. Du kan tage bil eller cykel med.</p>',
  '<span class="sted">Getting to Askø and Lilleø</span>\n    <p class="citat">The ferry sails from Kragenæs on Lolland.</p>\n    <p class="under">The crossing takes about 45 minutes. You can bring a car or a bike.</p>',
  '<span class="sted">So kommst du nach Askø und Lilleø</span>\n    <p class="citat">Die Fähre fährt ab Kragenæs auf Lolland.</p>\n    <p class="under">Die Überfahrt dauert etwa 45 Minuten. Auto oder Fahrrad können mit.</p>'),
 ('>Foto: Thomas Dahlstrøm Nielsen, <a',
  '>Photo: Thomas Dahlstrøm Nielsen, <a',
  '>Foto: Thomas Dahlstrøm Nielsen, <a'),
 ('alt="Loppemarked foran et hvidt hus på Konemadevej med kander, porcelæn og gamle stole" loading',
  'alt="Flea market in front of a white house on Konemadevej, with jugs, china and old chairs" loading',
  'alt="Flohmarkt vor einem weißen Haus am Konemadevej mit Kannen, Porzellan und alten Stühlen" loading'),
 ('alt="Kasser med røde æbler i græsset ved vejen" loading',
  'alt="Crates of red apples on the grass by the road" loading',
  'alt="Kisten mit roten Äpfeln im Gras am Straßenrand" loading'),
 ('<span class="fk-maerke">Om sommeren</span>',
  '<span class="fk-maerke">Summer only</span>',
  '<span class="fk-maerke">Nur im Sommer</span>'),
 ('<h3>Vejboder og loppemarkeder</h3>\n          <p>Om sommeren står der ofte borde ved vejen med loppefund og med grøntsager og frugt fra haverne.</p>',
  "<h3>Roadside stalls and flea markets</h3>\n          <p>In summer, tables often appear by the road with flea-market finds and vegetables and fruit from people's gardens.</p>",
  '<h3>Straßenstände und Flohmärkte</h3>\n          <p>Im Sommer stehen oft Tische am Straßenrand, mit Flohmarktfunden und mit Gemüse und Obst aus den Gärten.</p>'),
 ('alt="Glas med figensyltetøj fra Askø-Krukken stablet på en bænk i haven" loading',
  'alt="Jars of fig jam from Askø-Krukken stacked on a garden bench" loading',
  'alt="Gläser mit Feigenkonfitüre von Askø-Krukken, gestapelt auf einer Gartenbank" loading'),
 ('alt="Flasker med Lundgaards Lilleø most" loading',
  'alt="Bottles of Lundgaard\'s Lilleø apple juice" loading',
  'alt="Flaschen mit Lundgaards Lilleø-Apfelsaft" loading'),
 ('<h3>Lokale produkter</h3>\n          <p>Figensyltetøj fra Askø-Krukkens egne figentræer og æblemost fra Lundgaards plantage på Lilleø.</p>',
  "<h3>Local produce</h3>\n          <p>Fig jam from Askø-Krukken's own fig trees and apple juice from Lundgaard's orchard on Lilleø.</p>",
  '<h3>Produkte von der Insel</h3>\n          <p>Feigenkonfitüre von den eigenen Feigenbäumen von Askø-Krukken und Apfelsaft aus Lundgaards Plantage auf Lilleø.</p>'),
 ('titel: "Vejboder og loppemarkeder"',
  'titel: "Roadside stalls and flea markets"',
  'titel: "Straßenstände und Flohmärkte"'),
 ('alt: "Loppemarked foran et hvidt hus og kasser med æbler ved vejen"',
  'alt: "A flea market in front of a white house and crates of apples by the road"',
  'alt: "Flohmarkt vor einem weißen Haus und Apfelkisten am Straßenrand"'),
 ('"Om sommeren sætter flere øboere og sommerhusbeboere ofte et bord ud ved vejen. Nogle sælger lopper, gammelt porcelæn og tøj, andre sælger kartofler, grøntsager og frugt fra deres egen have. Sidst på sommeren og i efteråret er der også selvpluk af æbler og pærer i plantagerne på Lilleø.",\n        "Det er sæsonbetonet, og hvad der står ude, skifter fra uge til uge. Så cykl stille og roligt og hold øje med borde og skilte ved vejkanten. Tag MobilePay eller kontanter med. Loppemarkeder og selvpluk bliver som regel slået op i øens Facebook-gruppe."',
  '"In summer, several islanders and holiday-home owners often put a table out by the road. Some sell bric-a-brac, old china and clothes, others sell potatoes, vegetables and fruit from their own gardens. In late summer and autumn there is also pick-your-own apples and pears in the orchards on Lilleø.",\n        "It is seasonal, and what is out changes from week to week. So cycle slowly and look out for tables and signs at the roadside. Bring MobilePay or cash. Flea markets and pick-your-own are usually announced in the island\'s Facebook group (in Danish)."',
  '"Im Sommer stellen mehrere Inselbewohner und Ferienhausbesitzer oft einen Tisch an die Straße. Manche verkaufen Trödel, altes Porzellan und Kleidung, andere Kartoffeln, Gemüse und Obst aus dem eigenen Garten. Im Spätsommer und Herbst kann man in den Plantagen auf Lilleø außerdem Äpfel und Birnen selbst pflücken.",\n        "Das ist saisonabhängig, und was draußen steht, wechselt von Woche zu Woche. Fahren Sie also gemütlich Rad und achten Sie auf Tische und Schilder am Straßenrand. Nehmen Sie Bargeld oder MobilePay mit. Flohmärkte und Selbstpflücken werden meist in der Facebook-Gruppe der Insel angekündigt (auf Dänisch)."'),
 ('txt: "Se opslag i Facebook-gruppen →"',
  'txt: "See posts in the Facebook group →"',
  'txt: "Beiträge in der Facebook-Gruppe →"'),
 ('titel: "Lokale produkter"',
  'titel: "Local produce"',
  'titel: "Produkte von der Insel"'),
 ('alt: "Figensyltetøj fra Askø-Krukken og flasker med Lundgaards Lilleø most"',
  'alt: "Fig jam from Askø-Krukken and bottles of Lundgaard\'s Lilleø apple juice"',
  'alt: "Feigenkonfitüre von Askø-Krukken und Flaschen mit Lundgaards Lilleø-Apfelsaft"'),
 ('"<strong>Figensyltetøj fra Askø-Krukken.</strong> Bag caféen på Askø Møllevej 11 har Askø-Krukken sin egen figenlund med omkring 85 figentræer. Fignerne bliver til syltetøj i små portioner, også med rom eller gin, og produktionen er certificeret økologisk. Syltetøjet sælges i caféen, når den har åbent.",\n        "<strong>Lundgaards Lilleø most.</strong> Hans Lund Hansen dyrker æbler på sin plantage på godt fire hektar på Lilleø. Æblerne bliver til ufiltreret, koldpresset æblemost med frugt fra hans egen plantage. Mosten sælges hos købmanden på Askø, der er drevet af frivillige."',
  '"<strong>Fig jam from Askø-Krukken.</strong> Behind the café at Askø Møllevej 11, Askø-Krukken has its own fig grove with around 85 fig trees. The figs are made into jam in small batches, also with rum or gin, and the production is certified organic. The jam is sold in the café when it is open.",\n        "<strong>Lundgaard\'s Lilleø apple juice.</strong> Hans Lund Hansen grows apples in his orchard of just over four hectares on Lilleø. The apples become unfiltered, cold-pressed apple juice made with fruit from his own orchard. The juice is sold at the shop on Askø, which is run by volunteers."',
  '"<strong>Feigenkonfitüre von Askø-Krukken.</strong> Hinter dem Café am Askø Møllevej 11 hat Askø-Krukken einen eigenen Feigenhain mit rund 85 Feigenbäumen. Aus den Feigen wird in kleinen Mengen Konfitüre gekocht, auch mit Rum oder Gin, und die Herstellung ist bio-zertifiziert. Die Konfitüre gibt es im Café, wenn es geöffnet hat.",\n        "<strong>Lundgaards Lilleø-Apfelsaft.</strong> Hans Lund Hansen baut auf seiner gut vier Hektar großen Plantage auf Lilleø Äpfel an. Daraus wird naturtrüber, kaltgepresster Apfelsaft, nur mit Obst aus der eigenen Plantage. Der Saft wird im Laden auf Askø verkauft, der von Freiwilligen betrieben wird."'),
] + VV

SIDE["sejlere.html"] = [
 ('<title>Sejlere · Askø & Lilleø</title>', '<title>Sailors · Askø harbour · Askø & Lilleø</title>', '<title>Segler · Hafen Askø · Askø & Lilleø</title>'),
 ('content="Askø Havn for gæstesejlere: interaktivt havnekort, havnehus og cykler til øen. Sejl i havn og mærk roen i Smålandshavet."',
  'content="Askø harbour for visiting sailors: interactive harbour map, harbour house, prices and bikes for exploring the island. Sail in and feel the calm in Smålandsfarvandet, Denmark."',
  'content="Der Hafen von Askø für Gastsegler: interaktive Hafenkarte, Hafenhaus, Preise und Fahrräder für die Insel. Einlaufen und die Ruhe im Smålandsfahrwasser genießen."'),
 ('Forside</a> / Sejlere</p>', 'Home</a> / Sailors</p>', 'Startseite</a> / Segler</p>'),
 ('<p class="sek-label">For gæstesejlere</p>', '<p class="sek-label">For visiting sailors</p>', '<p class="sek-label">Für Gastsegler</p>'),
 ('alt="Askø Havn i stille vejr med broer og både"', 'alt="Askø harbour in calm weather with jetties and boats"', 'alt="Hafen Askø bei ruhigem Wetter mit Stegen und Booten"'),
 ('<figcaption>Askø Havn</figcaption>', '<figcaption>Askø harbour</figcaption>', '<figcaption>Hafen Askø</figcaption>'),
 ('alt="Havnehuset med både ved broen"', 'alt="The harbour house with boats at the jetty"', 'alt="Das Hafenhaus mit Booten am Steg"'),
 ('alt="En lille grøn båd trukket op i sivene"', 'alt="A small green boat pulled up in the reeds"', 'alt="Ein kleines grünes Boot im Schilf"'),
 ('aria-label="Havnefakta"', 'aria-label="Harbour facts"', 'aria-label="Hafenfakten"'),
 ('<small>Bådpladser i alt</small>', '<small>Berths in total</small>', '<small>Liegeplätze gesamt</small>'),
 ('<small>Sejlbådspladser</small>', '<small>Sailing-boat berths</small>', '<small>Plätze für Segelboote</small>'),
 ('<small>Jolle- & bådpladser</small>', '<small>Dinghy & small-boat berths</small>', '<small>Jollen & kleine Boote</small>'),
 ('<small>Havnefoged</small>', '<small>Harbour master</small>', '<small>Hafenmeister</small>'),
 ('<h1>Sejl i havn.<br><em>Mærk roen.</em></h1>', '<h1>Sail in.<br><em>Feel the calm.</em></h1>', '<h1>Einlaufen.<br><em>Ruhe spüren.</em></h1>'),
 ('En lille, rolig havn i Smålandsfarvandet. Lej en cykel på havnen og udforsk øerne, hop i vandet fra molen eller nyd solnedgangen fra stranden.',
  'A small, quiet harbour in Smålandsfarvandet. Rent a bike at the harbour and explore the islands, jump in from the pier or enjoy the sunset from the beach.',
  'Ein kleiner, ruhiger Hafen im Smålandsfahrwasser. Leihen Sie am Hafen ein Fahrrad und erkunden Sie die Inseln, springen Sie von der Mole ins Wasser oder genießen Sie den Sonnenuntergang am Strand.'),
 ('href="#havnekort">Se havnen på kort</a>', 'href="#havnekort">See the harbour map</a>', 'href="#havnekort">Hafenkarte ansehen</a>'),
 ('href="#kontakt">Kontakt havnefoged</a>', 'href="#kontakt">Contact the harbour master</a>', 'href="#kontakt">Hafenmeister kontaktieren</a>'),
 ('<p class="sek-label reveal">Havnen på kort</p>', '<p class="sek-label reveal">Harbour map</p>', '<p class="sek-label reveal">Hafenkarte</p>'),
 ('<h2 class="reveal">Sådan ligger tingene</h2>', '<h2 class="reveal">Where everything is</h2>', '<h2 class="reveal">Wo was liegt</h2>'),
 ('Luftfoto af Askø Havn med de vigtigste faciliteter markeret. Ikke et søkort. Brug altid et opdateret søkort og havnelods til selve indsejlingen og dybgangsforhold.',
  'Aerial photo of Askø harbour with the main facilities marked. Not a nautical chart. Always use an up-to-date chart and harbour pilot for the approach and depths.',
  'Luftbild des Hafens von Askø mit den wichtigsten Einrichtungen. Keine Seekarte. Verwenden Sie für die Ansteuerung und Wassertiefen immer eine aktuelle Seekarte und ein Hafenhandbuch.'),
 ('<span><strong>Interaktivt kort</strong> · tryk på et punkt og se billeder fra havnen</span>', '<span><strong>Interactive map</strong> · tap a point to see photos from the harbour</span>', '<span><strong>Interaktive Karte</strong> · tippen Sie auf einen Punkt und sehen Sie Bilder vom Hafen</span>'),
 ('alt="Luftfoto af Askø Havn med bådpladser, havnehus og mole"', 'alt="Aerial photo of Askø harbour with berths, harbour house and pier"', 'alt="Luftbild des Hafens von Askø mit Liegeplätzen, Hafenhaus und Mole"'),
 ('aria-label="Se billeder af stranden">Strand<svg', 'aria-label="See photos of the beach">Beach<svg', 'aria-label="Bilder vom Strand ansehen">Strand<svg'),
 ('aria-label="Se billeder af campingområdet">Campingområde<svg', 'aria-label="See photos of the camping area">Camping area<svg', 'aria-label="Bilder vom Zeltplatz ansehen">Zeltplatz<svg'),
 ('<span class="foto-tag" style="top:17%;left:41%">Cykeludlejning</span>', '<span class="foto-tag" style="top:17%;left:41%">Bike rental</span>', '<span class="foto-tag" style="top:17%;left:41%">Fahrradverleih</span>'),
 ('aria-label="Se billeder af havnehuset">Havnehuset<svg', 'aria-label="See photos of the harbour house">Harbour house<svg', 'aria-label="Bilder vom Hafenhaus ansehen">Hafenhaus<svg'),
 ('aria-label="Se billeder af jolle- og bådpladserne">Jolle- &amp; bådpladser<svg', 'aria-label="See photos of the dinghy and small-boat berths">Dinghy &amp; small-boat berths<svg', 'aria-label="Bilder der Jollen- und Bootsplätze ansehen">Jollen- &amp; Bootsplätze<svg'),
 ('aria-label="Se billeder af sejlbådspladserne">Sejlbådspladser<svg', 'aria-label="See photos of the sailing-boat berths">Sailing-boat berths<svg', 'aria-label="Bilder der Segelbootplätze ansehen">Segelbootplätze<svg'),
 ('aria-label="Se billede af færgelejet">Færgeleje<svg', 'aria-label="See a photo of the ferry berth">Ferry berth<svg', 'aria-label="Bild vom Fähranleger ansehen">Fähranleger<svg'),
 ('aria-label="Se billeder af badestedet">Badested<svg', 'aria-label="See photos of the bathing spot">Bathing spot<svg', 'aria-label="Bilder der Badestelle ansehen">Badestelle<svg'),
 ('Askø Havn set fra luften. 17 sejlbådspladser og 43 jolle- &amp; bådpladser ligger i det lukkede bassin til venstre.', 'Askø harbour from the air. The 17 sailing-boat berths and 43 dinghy &amp; small-boat berths are in the enclosed basin on the left.', 'Der Hafen von Askø aus der Luft. Die 17 Segelbootplätze und 43 Jollen- &amp; Bootsplätze liegen im geschlossenen Becken links.'),
 ('<p class="sek-label reveal">Find vej fra havnen</p>', '<p class="sek-label reveal">Finding your way from the harbour</p>', '<p class="sek-label reveal">Vom Hafen aus</p>'),
 ('<h2 class="reveal">Hvor vil du hen?</h2>', '<h2 class="reveal">Where would you like to go?</h2>', '<h2 class="reveal">Wohin möchten Sie?</h2>'),
 ('Tryk på et sted og se vejen dertil fra havnen, med afstand. Slå vandrestierne til, hvis du vil gå.',
  'Tap a place to see the way there from the harbour, with the distance. Switch on the walking trails if you want to walk.',
  'Tippen Sie auf einen Ort und sehen Sie den Weg vom Hafen dorthin, mit Entfernung. Blenden Sie die Wanderwege ein, wenn Sie zu Fuß gehen möchten.'),
 ('<p class="sek-label reveal">Faciliteter</p>', '<p class="sek-label reveal">Facilities</p>', '<p class="sek-label reveal">Ausstattung</p>'),
 ('<h2 class="reveal">Alt hvad du skal bruge i havn</h2>', '<h2 class="reveal">Everything you need in port</h2>', '<h2 class="reveal">Alles, was Sie im Hafen brauchen</h2>'),
 ('Havnehuset står åbent for alle tilsejlende gæster, ikke kun medlemmer. Her er, hvad du finder i og omkring havnen.', 'The harbour house is open to all visiting sailors, not just members. Here is what you will find in and around the harbour.', 'Das Hafenhaus steht allen Gastseglern offen, nicht nur Mitgliedern. Das finden Sie im und rund um den Hafen.'),
 ('<h3>Havnehuset</h3><p>Køkken med komfur, køle- og fryseskab og opvaskemaskine, spisepladser og bøger og legetøj til ventetiden.</p>', '<h3>Harbour house</h3><p>Kitchen with cooker, fridge, freezer and dishwasher, a dining area, and books and toys for rainy hours.</p>', '<h3>Hafenhaus</h3><p>Küche mit Herd, Kühl- und Gefrierschrank und Spülmaschine, Essplätze sowie Bücher und Spielzeug für Regenstunden.</p>'),
 ('<h3>Bad & toilet</h3><p>To toiletter og et handicaptoilet. Bad med møntindkast.</p>',
  '<h3>Showers & toilets</h3><p>Two toilets and an accessible toilet. Coin-operated showers.</p>',
  '<h3>Duschen & WC</h3><p>Zwei Toiletten und eine barrierefreie Toilette. Münzduschen.</p>'),
 ('<h3>Vaskemaskine</h3><p>Vask tøjet undervejs. Betales med mønter.</p>',
  '<h3>Washing machine</h3><p>Do your laundry on the way. Coin-operated.</p>',
  '<h3>Waschmaschine</h3><p>Wäsche waschen unterwegs. Mit Münzbetrieb.</p>'),
 ('<h3>Vand & strøm</h3><p>Aftapningshaner med rent drikkevand og strøm ved bådpladserne.</p>', '<h3>Water & power</h3><p>Taps with clean drinking water and shore power at the berths.</p>', '<h3>Wasser & Strom</h3><p>Zapfstellen mit sauberem Trinkwasser und Landstrom an den Liegeplätzen.</p>'),
 ('<h3>Wifi</h3><p>Trådløst netværk dækker hele havnen.</p>', '<h3>Wi-Fi</h3><p>Wireless internet covers the whole harbour.</p>', '<h3>WLAN</h3><p>Das WLAN deckt den ganzen Hafen ab.</p>'),
 ('<h3>Ophalerplads</h3><p>Gratis at benytte. Flydebro til kano og kajak i tilknytning til havnen.</p>', '<h3>Slipway</h3><p>Free to use. Floating jetty for canoes and kayaks next to the harbour.</p>', '<h3>Slipanlage</h3><p>Kostenlos nutzbar. Schwimmsteg für Kanus und Kajaks direkt am Hafen.</p>'),
 ('<h3>Teltplads & grill</h3><p>Teltplads nord for havnehuset, grillplads mod syd.</p>', '<h3>Tent site & barbecue</h3><p>Tent site north of the harbour house, barbecue area to the south.</p>', '<h3>Zeltplatz & Grill</h3><p>Zeltplatz nördlich des Hafenhauses, Grillplatz im Süden.</p>'),
 ('<h3>Hjertestarter</h3><p>Der hænger en hjertestarter i havnehuset.</p>', '<h3>Defibrillator</h3><p>There is a defibrillator (AED) in the harbour house.</p>', '<h3>Defibrillator</h3><p>Im Hafenhaus gibt es einen Defibrillator (AED).</p>'),
 ('<p class="sek-label reveal">Priser & betaling</p>', '<p class="sek-label reveal">Prices & payment</p>', '<p class="sek-label reveal">Preise & Bezahlung</p>'),
 ('<h2 class="reveal">Hvad koster det at ligge her?</h2>', '<h2 class="reveal">What does it cost to stay?</h2>', '<h2 class="reveal">Was kostet ein Liegeplatz?</h2>'),
 ('Taksterne fastsættes hvert år af Lolland Havne. Se de gældende priser for gæstesejlere, fastliggere og autocampere direkte hos dem, så er du sikker på, at tallene passer.',
  'Harbour fees are set each year by Lolland Havne, the municipal harbour authority. See the current prices for visiting boats, seasonal berths and motorhomes on their website, so you know the figures are right.',
  'Die Hafengebühren legt Lolland Havne, die kommunale Hafenverwaltung, jedes Jahr fest. Die aktuellen Preise für Gastlieger, Dauerlieger und Wohnmobile finden Sie direkt dort, so stimmen die Zahlen garantiert.'),
 ('<h3 style="margin-bottom:10px">Gældende havnetakster</h3>\n        <p style="color:var(--graa);margin-bottom:20px">Prisen afhænger af bådens længde. Strøm betales pr. døgn, og havnepengene giver adgang til havnehusets toilet og bad.</p>\n        <a class="btn btn-primary" href="https://lollandhavne.lolland.dk/lystbaadehavne">Se taksterne hos Lolland Havne</a>',
  '<h3 style="margin-bottom:10px">Current harbour fees</h3>\n        <p style="color:var(--graa);margin-bottom:20px">The price depends on the length of your boat. Shore power is charged per night, and the harbour fee includes use of the toilets and showers in the harbour house.</p>\n        <a class="btn btn-primary" href="https://lollandhavne.lolland.dk/lystbaadehavne">See the fees (in Danish)</a>',
  '<h3 style="margin-bottom:10px">Aktuelle Hafengebühren</h3>\n        <p style="color:var(--graa);margin-bottom:20px">Der Preis richtet sich nach der Bootslänge. Strom wird pro Nacht berechnet, und die Hafengebühr umfasst Toiletten und Duschen im Hafenhaus.</p>\n        <a class="btn btn-primary" href="https://lollandhavne.lolland.dk/lystbaadehavne">Zu den Gebühren (auf Dänisch)</a>'),
 ('<summary>Sådan betaler du</summary>', '<summary>How to pay</summary>', '<summary>So bezahlen Sie</summary>'),
 ('<p>Du betaler for din plads online på en af disse måder:</p>', '<p>You pay for your berth online. Choose whichever way suits you:</p>', '<p>Sie bezahlen Ihren Liegeplatz online. Wählen Sie den Weg, der Ihnen passt:</p>'),
 ('<li>Hent <strong>HarbaApp</strong> gratis i App Store eller Google Play, find Askø Havn og følg vejledningen på skærmen.</li>', '<li>Download <strong>HarbaApp</strong> for free from the App Store or Google Play, find Askø Havn and follow the instructions on screen.</li>', '<li>Laden Sie die <strong>HarbaApp</strong> kostenlos im App Store oder bei Google Play, suchen Sie Askø Havn und folgen Sie den Anweisungen.</li>'),
 ('<li>Gå til <strong>harba.co/book</strong>, find Askø Havn og betal direkte i browseren.</li>', '<li>Go to <strong>harba.co/book</strong>, find Askø Havn and pay directly in your browser.</li>', '<li>Gehen Sie auf <strong>harba.co/book</strong>, suchen Sie Askø Havn und bezahlen Sie direkt im Browser.</li>'),
 ('<li>Scan <strong>QR-koden</strong> ved havnehuset med telefonens kamera og følg vejledningen.</li>', '<li>Scan the <strong>QR code</strong> at the harbour house with your phone camera and follow the instructions.</li>', '<li>Scannen Sie den <strong>QR-Code</strong> am Hafenhaus mit der Handykamera und folgen Sie den Anweisungen.</li>'),
 ('<p>Bekræftelse og kvittering sendes til din e-mail. Der kan også betales med kreditkort og MobilePay ved selvbetjeningsterminalen.</p>', '<p>Confirmation and receipt are sent to your email. You can also pay by credit card or MobilePay at the self-service terminal.</p>', '<p>Bestätigung und Quittung kommen per E-Mail. Am Selbstbedienungsterminal können Sie auch mit Kreditkarte oder MobilePay zahlen.</p>'),
 ('Spørgsmål om havnen? Havnefogeden er <a href="#kontakt">Askø Sejlklub</a>.',
  'Questions about the harbour? The harbour master is <a href="#kontakt">Askø Sejlklub</a>, the local sailing club.',
  'Fragen zum Hafen? Hafenmeister ist <a href="#kontakt">Askø Sejlklub</a>, der örtliche Segelclub.'),
 ('<p class="sek-label reveal">Kom i land</p>', '<p class="sek-label reveal">Going ashore</p>', '<p class="sek-label reveal">An Land</p>'),
 ('<h2 class="reveal">Cykler, indkøb og øen rundt</h2>', '<h2 class="reveal">Bikes, shopping and the island</h2>', '<h2 class="reveal">Fahrräder, Einkaufen und die Insel</h2>'),
 ('Askø og Lilleø er flade og små nok til at cykle rundt på en eftermiddag. Lej en cykel ved havnen, og handl ind hos øens købmand. Begge dele passes af beboerforeningens frivillige.',
  'Askø and Lilleø are flat and small enough to cycle around in an afternoon. Rent a bike at the harbour and shop at the island\'s grocery shop. Both are looked after by volunteers from the residents\' association.',
  'Askø und Lilleø sind flach und klein genug, um sie an einem Nachmittag mit dem Rad zu umrunden. Leihen Sie am Hafen ein Fahrrad und kaufen Sie beim Kaufmann der Insel ein. Um beides kümmern sich Freiwillige des Bewohnervereins.'),
 ('<h3>Cykeludlejning</h3>\n        <p>Selvbetjening ved havnen. Cyklerne er mærket med et lille skilt på styret, og din betaling går til vedligehold og nye cykler.</p>',
  '<h3>Bike rental</h3>\n        <p>Self-service at the harbour. The bikes have a small sign on the handlebars, and your payment goes towards upkeep and new bikes.</p>',
  '<h3>Fahrradverleih</h3>\n        <p>Selbstbedienung am Hafen. Die Räder tragen ein kleines Schild am Lenker, und Ihre Zahlung fließt in Wartung und neue Räder.</p>'),
 ('Pris og betaling står på skuret ved havnen. Du kan betale kontant i postkassen på skurets væg eller med MobilePay.',
  'Prices and payment details are on the shed at the harbour. You can pay cash in the letterbox on the shed wall or with MobilePay.',
  'Preise und Zahlungshinweise stehen am Schuppen am Hafen. Sie können bar im Briefkasten an der Schuppenwand oder per MobilePay bezahlen.'),
 ('<h3>Købmanden</h3>\n        <p>Ja, du kan handle på øen. Askø Købmand har dagligvarer, lokale produkter, kaffe og kage, og varer kan forudbestilles på telefon eller mail. Cirka 2 km fra havnen: ca. 25 min at gå, eller få minutter på cykel.</p>',
  '<h3>The grocery shop</h3>\n        <p>Yes, you can shop on the island. Askø Købmand has groceries, local produce, coffee and cake, and you can order ahead by phone or email. About 2 km from the harbour: around 25 minutes on foot, or a few minutes by bike.</p>',
  '<h3>Der Kaufmannsladen</h3>\n        <p>Ja, man kann auf der Insel einkaufen. Askø Købmand hat Lebensmittel, regionale Produkte, Kaffee und Kuchen, und Waren lassen sich telefonisch oder per E-Mail vorbestellen. Etwa 2 km vom Hafen: rund 25 Minuten zu Fuß oder wenige Minuten mit dem Rad.</p>'),
 ('<span class="lab">Fra havnen</span>', '<span class="lab">From the harbour</span>', '<span class="lab">Vom Hafen</span>'),
 ('<a class="ktl-link" href="http://www.askoe-koebmand.dk/%c3%a5bningstider">Se åbningstider →</a>', '<a class="ktl-link" href="http://www.askoe-koebmand.dk/%c3%a5bningstider">Opening hours (in Danish) →</a>', '<a class="ktl-link" href="http://www.askoe-koebmand.dk/%c3%a5bningstider">Öffnungszeiten (auf Dänisch) →</a>'),
 ('Og når du er i land, så <a href="turist.html#sevaerdigheder" style="color:var(--blomst)">se øens seværdigheder →</a>', 'And once you are ashore, <a href="turist.html#sevaerdigheder" style="color:var(--blomst)">see the island\'s sights →</a>', 'Und wenn Sie an Land sind: <a href="turist.html#sevaerdigheder" style="color:var(--blomst)">die Sehenswürdigkeiten der Insel →</a>'),
 ('<h2>Spørgsmål til havnen?</h2>\n        <p>Askø Sejlklub er havnefoged. Skriv til klubben, eller find det aktuelle telefonnummer hos <a href="https://lollandhavne.lolland.dk/lystbaadehavne/askoe" style="color:#fff;text-decoration:underline">Lolland Havne</a>.</p>\n      </div>\n      <a class="btn" href="mailto:askoesejlklub@gmail.com">Skriv til sejlklubben</a>',
  '<h2>Questions about the harbour?</h2>\n        <p>Askø Sejlklub, the local sailing club, is the harbour master. Email the club, or find the current phone number at <a href="https://lollandhavne.lolland.dk/lystbaadehavne/askoe" style="color:#fff;text-decoration:underline">Lolland Havne</a>.</p>\n      </div>\n      <a class="btn" href="mailto:askoesejlklub@gmail.com">Email the sailing club</a>',
  '<h2>Fragen zum Hafen?</h2>\n        <p>Hafenmeister ist Askø Sejlklub, der örtliche Segelclub. Schreiben Sie dem Club, oder finden Sie die aktuelle Telefonnummer bei <a href="https://lollandhavne.lolland.dk/lystbaadehavne/askoe" style="color:#fff;text-decoration:underline">Lolland Havne</a>.</p>\n      </div>\n      <a class="btn" href="mailto:askoesejlklub@gmail.com">Dem Segelclub schreiben</a>'),
 ('aria-label="Billedgalleri"', 'aria-label="Photo gallery"', 'aria-label="Bildergalerie"'),
 ('aria-label="Luk galleri"', 'aria-label="Close gallery"', 'aria-label="Galerie schließen"'),
 ('aria-label="Forrige billede"', 'aria-label="Previous photo"', 'aria-label="Vorheriges Bild"'),
 ('aria-label="Næste billede"', 'aria-label="Next photo"', 'aria-label="Nächstes Bild"'),
 ('strand:     {titel:"Strand",              n:3},\n    camping:    {titel:"Campingområde",       n:4},\n    havnehuset: {titel:"Havnehuset",          n:9},\n    jolle:      {titel:"Jolle- & bådpladser", n:3},\n    sejlbaad:   {titel:"Sejlbådspladser",     n:6},\n    faergeleje: {titel:"Færgeleje",           n:1},\n    badested:   {titel:"Badested",            n:4}',
  'strand:     {titel:"Beach",              n:3},\n    camping:    {titel:"Camping area",       n:4},\n    havnehuset: {titel:"Harbour house",          n:9},\n    jolle:      {titel:"Dinghy & small-boat berths", n:3},\n    sejlbaad:   {titel:"Sailing-boat berths",     n:6},\n    faergeleje: {titel:"Ferry berth",           n:1},\n    badested:   {titel:"Bathing spot",            n:4}',
  'strand:     {titel:"Strand",              n:3},\n    camping:    {titel:"Zeltplatz",       n:4},\n    havnehuset: {titel:"Hafenhaus",          n:9},\n    jolle:      {titel:"Jollen- & Bootsplätze", n:3},\n    sejlbaad:   {titel:"Segelbootplätze",     n:6},\n    faergeleje: {titel:"Fähranleger",           n:1},\n    badested:   {titel:"Badestelle",            n:4}'),
 ('imgEl.alt = galleri[aktiv].titel + " – billede " + (idx+1);', 'imgEl.alt = galleri[aktiv].titel + " – photo " + (idx+1);', 'imgEl.alt = galleri[aktiv].titel + " – Bild " + (idx+1);'),
] + VV

# Beredskabet (akuthjælpere, brandbil, hjertestartere), dec 2026
BEREDSKAB = ('<section id="beredskab" class="beredskab">\n  <div class="wrap">\n    <p class="sek-label reveal">Beredskab</p>\n    <h2 class="reveal">Du kan føle dig tryg på Askø</h2>\n    <p class="sek-lede reveal">Ring 112, ligesom alle andre steder i landet. Ambulancen skal med færgen, så øerne har deres eget beredskab af folk, der bor her.</p>\n    <div class="beredskab-kort">\n      <article class="bk reveal">\n        <div class="bk-medie"><picture style="display:contents"><source srcset="images/akuthjaelpere.webp" type="image/webp"><img src="images/akuthjaelpere.jpg" alt="To akuthjælpere i gule jakker måler blodtryk på en kvinde under den årlige opdatering" loading="lazy" width="952" height="714"></picture></div>\n        <h3>Akuthjælperne</h3>\n        <p>Når du ringer 112, sender alarmcentralen øens akuthjælpere ud til dig. De bor på øen, er uddannet i udvidet førstehjælp af Region Sjælland og bliver hos dig, til ambulancen eller lægehelikopteren er fremme. Ringer du til vagtlægen, bliver de ikke kaldt ud.</p>\n      </article>\n      <article class="bk reveal">\n        <div class="bk-medie"><picture style="display:contents"><source srcset="images/brandbil.webp" type="image/webp"><img src="images/brandbil.jpg" alt="Øens røde brandbil i garagen med en frivillig brandmand i orange dragt foran" loading="lazy" width="1200" height="900"></picture></div>\n        <h3>Brandbilen</h3>\n        <p>Askø har sin egen brandbil og frivillige brandfolk, der kan tage de mindre brande. Til større brande kommer brandvæsenet fra Lolland med færgen, og derfor er bål forbudt i sommerhusområdet.</p>\n      </article>\n      <article class="bk reveal">\n        <div class="bk-medie bk-kort"><svg viewBox="84 690 860 645" role="img" aria-label="Kort over Askø med de to hjertestartere: ved vandværket nær Askø By og i Havnehuset ved havnen"><image href="images/kort-askoe.webp" x="0" y="0" width="1258" height="1463"/><circle class="aed-ref" cx="567" cy="778" r="10"/><text class="aed-ref-navn" x="550" y="766" text-anchor="end">Købmanden</text><g class="aed-pin" transform="translate(629 802)"><circle r="30"/><path d="M0 9 C-3 6 -12 1 -12 -5 C-12 -10 -6 -12 0 -6 C6 -12 12 -10 12 -5 C12 1 3 6 0 9Z" transform="scale(1.5)"/></g><text class="aed-navn" x="673" y="815" text-anchor="start">Vandværket</text><g class="aed-pin" transform="translate(318 1290)"><circle r="30"/><path d="M0 9 C-3 6 -12 1 -12 -5 C-12 -10 -6 -12 0 -6 C6 -12 12 -10 12 -5 C12 1 3 6 0 9Z" transform="scale(1.5)"/></g><text class="aed-navn" x="362" y="1303" text-anchor="start">Havnehuset</text></svg></div>\n        <h3>Hjertestarterne</h3>\n        <p>Der hænger en hjertestarter ved vandværket på Østerhovedvej, tæt på købmanden, og en i Havnehuset ved havnen. Appen Hjertestart viser vej til den nærmeste.</p>\n      </article>\n    </div>\n  </div>\n</section>\n', '<section id="beredskab" class="beredskab">\n  <div class="wrap">\n    <p class="sek-label reveal">Emergencies</p>\n    <h2 class="reveal">You can feel safe on Askø</h2>\n    <p class="sek-lede reveal">Call 112, as anywhere else in Denmark. The ambulance has to come by ferry, so the islands have their own emergency crew of people who live here.</p>\n    <div class="beredskab-kort">\n      <article class="bk reveal">\n        <div class="bk-medie"><picture style="display:contents"><source srcset="images/akuthjaelpere.webp" type="image/webp"><img src="images/akuthjaelpere.jpg" alt="Two first responders in yellow jackets taking a woman’s blood pressure during their yearly training" loading="lazy" width="952" height="714"></picture></div>\n        <h3>First responders</h3>\n        <p>When you call 112, the emergency centre sends the island’s first responders to you. They live on the island, are trained in advanced first aid by Region Zealand and stay with you until the ambulance or the air ambulance arrives. Calling the out-of-hours doctor does not alert them.</p>\n      </article>\n      <article class="bk reveal">\n        <div class="bk-medie"><picture style="display:contents"><source srcset="images/brandbil.webp" type="image/webp"><img src="images/brandbil.jpg" alt="The island’s red fire engine in its garage with a volunteer firefighter in orange overalls in front" loading="lazy" width="1200" height="900"></picture></div>\n        <h3>The fire engine</h3>\n        <p>Askø has its own fire engine and volunteer firefighters who can handle smaller fires. For bigger fires the fire service comes from Lolland by ferry, which is why open fires are not allowed in the holiday cottage area.</p>\n      </article>\n      <article class="bk reveal">\n        <div class="bk-medie bk-kort"><svg viewBox="84 690 860 645" role="img" aria-label="Map of Askø showing the two defibrillators: by the waterworks near Askø By and in the harbour house"><image href="images/kort-askoe.webp" x="0" y="0" width="1258" height="1463"/><circle class="aed-ref" cx="567" cy="778" r="10"/><text class="aed-ref-navn" x="550" y="766" text-anchor="end">Shop</text><g class="aed-pin" transform="translate(629 802)"><circle r="30"/><path d="M0 9 C-3 6 -12 1 -12 -5 C-12 -10 -6 -12 0 -6 C6 -12 12 -10 12 -5 C12 1 3 6 0 9Z" transform="scale(1.5)"/></g><text class="aed-navn" x="673" y="815" text-anchor="start">Waterworks</text><g class="aed-pin" transform="translate(318 1290)"><circle r="30"/><path d="M0 9 C-3 6 -12 1 -12 -5 C-12 -10 -6 -12 0 -6 C6 -12 12 -10 12 -5 C12 1 3 6 0 9Z" transform="scale(1.5)"/></g><text class="aed-navn" x="362" y="1303" text-anchor="start">Harbour house</text></svg></div>\n        <h3>Defibrillators</h3>\n        <p>There is a defibrillator by the waterworks on Østerhovedvej, close to the shop, and one in the harbour house. The Hjertestart app shows the way to the nearest one.</p>\n      </article>\n    </div>\n  </div>\n</section>\n', '<section id="beredskab" class="beredskab">\n  <div class="wrap">\n    <p class="sek-label reveal">Notfall</p>\n    <h2 class="reveal">Auf Askø können Sie sich sicher fühlen</h2>\n    <p class="sek-lede reveal">Rufen Sie 112 an, wie überall in Dänemark. Der Krankenwagen muss mit der Fähre kommen, deshalb haben die Inseln eigene Helfer, die hier wohnen.</p>\n    <div class="beredskab-kort">\n      <article class="bk reveal">\n        <div class="bk-medie"><picture style="display:contents"><source srcset="images/akuthjaelpere.webp" type="image/webp"><img src="images/akuthjaelpere.jpg" alt="Zwei Ersthelfer in gelben Jacken messen bei der jährlichen Schulung den Blutdruck einer Frau" loading="lazy" width="952" height="714"></picture></div>\n        <h3>Ersthelfer</h3>\n        <p>Wenn Sie 112 anrufen, schickt die Notrufzentrale die Ersthelfer der Insel zu Ihnen. Sie wohnen auf der Insel, sind von der Region Seeland in erweiterter Erster Hilfe ausgebildet und bleiben bei Ihnen, bis der Krankenwagen oder der Rettungshubschrauber da ist. Beim ärztlichen Bereitschaftsdienst werden sie nicht alarmiert.</p>\n      </article>\n      <article class="bk reveal">\n        <div class="bk-medie"><picture style="display:contents"><source srcset="images/brandbil.webp" type="image/webp"><img src="images/brandbil.jpg" alt="Das rote Feuerwehrauto der Insel in seiner Garage, davor ein freiwilliger Feuerwehrmann in orangem Overall" loading="lazy" width="1200" height="900"></picture></div>\n        <h3>Das Feuerwehrauto</h3>\n        <p>Askø hat ein eigenes Feuerwehrauto und freiwillige Feuerwehrleute, die kleinere Brände löschen können. Bei größeren Bränden kommt die Feuerwehr mit der Fähre von Lolland. Deshalb ist offenes Feuer im Ferienhausgebiet verboten.</p>\n      </article>\n      <article class="bk reveal">\n        <div class="bk-medie bk-kort"><svg viewBox="84 690 860 645" role="img" aria-label="Karte von Askø mit den zwei Defibrillatoren: am Wasserwerk bei Askø By und im Hafenhaus"><image href="images/kort-askoe.webp" x="0" y="0" width="1258" height="1463"/><circle class="aed-ref" cx="567" cy="778" r="10"/><text class="aed-ref-navn" x="550" y="766" text-anchor="end">Kaufmann</text><g class="aed-pin" transform="translate(629 802)"><circle r="30"/><path d="M0 9 C-3 6 -12 1 -12 -5 C-12 -10 -6 -12 0 -6 C6 -12 12 -10 12 -5 C12 1 3 6 0 9Z" transform="scale(1.5)"/></g><text class="aed-navn" x="673" y="815" text-anchor="start">Wasserwerk</text><g class="aed-pin" transform="translate(318 1290)"><circle r="30"/><path d="M0 9 C-3 6 -12 1 -12 -5 C-12 -10 -6 -12 0 -6 C6 -12 12 -10 12 -5 C12 1 3 6 0 9Z" transform="scale(1.5)"/></g><text class="aed-navn" x="362" y="1303" text-anchor="start">Hafenhaus</text></svg></div>\n        <h3>Defibrillatoren</h3>\n        <p>Ein Defibrillator hängt am Wasserwerk am Østerhovedvej, nahe beim Kaufmann, ein weiterer im Hafenhaus. Die App Hjertestart zeigt den Weg zum nächsten.</p>\n      </article>\n    </div>\n  </div>\n</section>\n')
SIDE["turist.html"].append(BEREDSKAB)
SIDE["sejlere.html"].append(BEREDSKAB)
