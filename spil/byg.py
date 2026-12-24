#!/usr/bin/env python3
"""Bygger spillene på da, en og de: spil.html (oversigten), aeblespil.html, faergespil.html og vaettelysspil.html,
og de nye missioner til universet, som hver har sin egen fil i spil/missioner/ (se spil/missioner/LAESMIG.md).

Menu, footer og versionsnumre tages fra billedarkiv.html, så byg igen, hvis de ændres:
    python3 spil/byg.py
"""
import importlib.util
import re
from pathlib import Path

ROD = Path(__file__).resolve().parent.parent
V_JS, V_CSS = 4, 2  # aeblespil.js og aeblespil.css
V_FAELLES, V_NYE, V_SPILCSS = 10, 8, 10  # spil-faelles.js, faergespil.js + vaettelysspil.js, spil.css
V_UNI, V_KORT = 1, 3  # univers.js og billederne univers*.webp på oversigten
V_MISSION = 2  # mission.js: leddet til universets kort, hentes i <head> på alle spil og missioner
SPROG = {
    'da': dict(titel='Grib æblerne', beskr='Et lille spil med Askør og Lilleør. Grib æblerne fra træerne på Lilleø, før de rammer græsset.',
               ind='Askør og Lilleør plukker æbler på Lilleø. Grib så mange, du kan, på ét minut.', hvem='Hvem vil du være?', begge='Begge to (to spillere)',
               pc='Styr med musen eller piletasterne. Er I to, bruger Askør A og D, og Lilleør bruger pilene.', mobil='Træk med fingeren. Er I to, bruger I en finger hver.',
               regler='Point', igen='Spil igen', skift='Vælg en anden', pause='Pause', videre='Spil videre', stop='Stop spillet', lyd='Slå lyden fra', tid='Tid tilbage', point='Point',
               fejl='Spillet kunne ikke hentes. Prøv at åbne siden igen.', bane='Æblespillet', alle='Alle spil', ens='Røde og grønne æbler', guld='Guldæbler', raad='Rådne æbler'),
    'en': dict(titel='Catch the apples', beskr='A little game with Askør and Lilleør. Catch the apples from the trees on Lilleø before they hit the grass.',
               ind='Askør and Lilleør are picking apples on Lilleø. Catch as many as you can in one minute.', hvem='Who do you want to be?', begge='Both (two players)',
               pc='Use the mouse or the arrow keys. With two players, Askør uses A and D, and Lilleør uses the arrows.', mobil='Drag with your finger. With two players, use one finger each.',
               regler='Points', igen='Play again', skift='Choose another', pause='Paused', videre='Carry on', stop='Stop the game', lyd='Turn sound off', tid='Time left', point='Points',
               fejl='The game could not be loaded. Try opening the page again.', bane='The apple game', alle='All games', ens='Red and green apples', guld='Golden apples', raad='Rotten apples'),
    'de': dict(titel='Fang die Äpfel', beskr='Ein kleines Spiel mit Askør und Lilleør. Fang die Äpfel von den Bäumen auf Lilleø, bevor sie ins Gras fallen.',
               ind='Askør und Lilleør pflücken Äpfel auf Lilleø. Fang in einer Minute so viele, wie du kannst.', hvem='Wer möchtest du sein?', begge='Beide (zwei Spieler)',
               pc='Steuere mit der Maus oder den Pfeiltasten. Zu zweit nimmt Askør A und D, und Lilleør nimmt die Pfeile.', mobil='Zieh mit dem Finger. Zu zweit nimmt jeder einen Finger.',
               regler='Punkte', igen='Noch einmal', skift='Andere Figur', pause='Pause', videre='Weiterspielen', stop='Spiel beenden', lyd='Ton ausschalten', tid='Verbleibende Zeit', point='Punkte',
               fejl='Das Spiel konnte nicht geladen werden. Bitte öffne die Seite noch einmal.', bane='Das Apfelspiel', alle='Alle Spiele', ens='Rote und grüne Äpfel', guld='Goldene Äpfel', raad='Faule Äpfel'),
}


def en(s, *a, **k):
    ny, n = re.subn(*a, s, **k)
    assert n, f'Fandt ikke: {a[0]}'
    return ny


def hoved(sprog, fil, titel, beskr, css, js, del_billede=None, mission=True):
    """Menu, hoved og footer fra billedarkiv.html, klar til et nyt <main>."""
    mappe, p = (ROD, '') if sprog == 'da' else (ROD / sprog, '../')
    s = (mappe / 'billedarkiv.html').read_text()
    s = en(s, r'<title>.*?</title>', f'<title>{titel} · Askø & Lilleø</title>')
    s = en(s, r'(<meta property="og:title" content=")[^"]*', rf'\g<1>{titel} · Askø & Lilleø')
    s = en(s, r'(<meta (?:name|property)="(?:og:)?description" content=")[^"]*', rf'\g<1>{beskr}')
    s = en(s, r'images/del/[a-z-]+\.jpg', f'images/del/{del_billede or fil}.jpg')
    s = s.replace('billedarkiv.html', fil + '.html')
    s = en(s, r'<a class="aktiv" href=', '<a href=')
    s = en(s, r'(<link rel="stylesheet" href="[^"]*styles\.css\?v=\d+">)', r'\g<1>' + ''.join(f'\n<link rel="stylesheet" href="{p}{c}">' for c in css) + (f'\n<script src="{p}mission.js?v={V_MISSION}"></script>' if mission else ''))
    s = en(s, r'<script src="[^"]*billedarkiv\.js\?v=\d+"></script>\n?', ''.join(f'<script src="{p}{q}"></script>\n' for q in js))
    s = re.sub(r'<script src="[^"]*arkivsoeg\.js\?v=\d+"></script>\n?', '', s)  # arkivets søgning hører kun til billedarkiv.html
    if mission:  # menuen, søgningen og årstiderne ses ikke inde i universet, så der hentes script.js ikke, og ellers først efter spillet
        m = re.search(r'<script src="([^"]*script\.js\?v=\d+)"></script>\n', s)
        s = s.replace(m[0], '').replace('</body>', f"<script>Mission.til || document.write('<script src=\"{m[1]}\"><\\/script>')</script>\n</body>")
    return mappe / (fil + '.html'), p, s


def ind(s, main):
    a, z = s.index('<main>'), s.index('</main>') + 7
    return s[:a] + main + s[z:]


CSS = [f'aeblespil.css?v={V_CSS}', f'spil.css?v={V_SPILCSS}']


def byg(sprog):
    t = SPROG[sprog]
    fil, p, s = hoved(sprog, 'aeblespil', t['titel'], t['beskr'], CSS, [f'aeblespil.js?v={V_JS}'])
    img = lambda n: f'<img src="{p}images/spil/{n}.webp?v=1" alt="" width="160" height="160">'
    main = f'''<main>
<div class="spil" data-mission="aebler" role="region" aria-label="{t['bane']}">
  <canvas aria-hidden="true"></canvas>
  <canvas tabindex="-1" aria-label="{t['bane']}"></canvas>

  <div class="spil-hud" hidden>
    <div class="spil-point" role="img" aria-label="{t['point']}">{img('roed')}<b>0</b></div>
    <div class="spil-tid" role="img" aria-label="{t['tid']}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.500" r="8"/><path d="M12 9v4.500l3 2M9.500 2.500h5"/></svg><b>60</b></div>
    <button type="button" class="spil-lyd" aria-pressed="false" aria-label="{t['lyd']}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="til" d="M15.500 9.200a4 4 0 0 1 0 5.600M18.200 6.600a7.600 7.600 0 0 1 0 10.800"/><path class="fra" d="M16 9.500l5 5M21 9.500l-5 5"/></svg></button>
    <button type="button" class="spil-pauseknap" aria-label="{t['pause']}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg></button>
  </div>

  <div class="spil-panel spil-start">
    <h1>{t['titel']}</h1>
    <p>{t['ind']}</p>
    <ul class="spil-regler" aria-label="{t['regler']}">
      <li>{img('roed')}{img('groen')}<span class="sr">{t['ens']}:</span> 1</li>
      <li>{img('guld')}<span class="sr">{t['guld']}:</span> 5</li>
      <li>{img('raadden')}<span class="sr">{t['raad']}:</span> −3</li>
    </ul>
    <p class="spil-hvem">{t['hvem']}</p>
    <div class="spil-valg">
      <button type="button" class="spil-knap" data-hvem="a">Askør</button>
      <button type="button" class="spil-knap groen" data-hvem="l">Lilleør</button>
      <button type="button" class="spil-knap lys" data-hvem="begge">{t['begge']}</button>
    </div>
    <p class="spil-smaa"><span class="spil-pc">{t['pc']}</span><span class="spil-mobil">{t['mobil']}</span></p>
    <a class="spil-alle" href="spil.html">{t['alle']}</a>
  </div>

  <div class="spil-panel spil-slut" role="status" hidden>
    <h2></h2>
    <p></p>
    <div class="spil-raekke"><button type="button" class="spil-knap spil-igen">{t['igen']}</button><button type="button" class="spil-knap lys spil-skift">{t['skift']}</button></div>
    <a class="spil-alle" href="spil.html">{t['alle']}</a>
  </div>

  <div class="spil-panel spil-pause" hidden>
    <h2>{t['pause']}</h2>
    <div class="spil-raekke"><button type="button" class="spil-knap spil-videre">{t['videre']}</button><button type="button" class="spil-knap lys spil-stop">{t['stop']}</button></div>
  </div>
  <p class="spil-panel spil-fejl">{t['fejl']}</p>
</div>
</main>'''.replace('.500', '.5').replace('.200', '.2').replace('.600', '.6').replace('.800', '.8')
    fil.write_text(ind(s, main))


# ---------- Sejl til Bandholm og Find vættelys
NYE = {
    'faergespil': {
        'da': dict(titel='Sejl til Bandholm', beskr='Et lille spil med Askør og Lilleør. Sejl færgen fra Askø til Bandholm, og pas på omkørslen til Kragenæs.',
                   ind='Sejl fra Askø til Bandholm på under 45 minutter, ellers har du tabt. Lige før havnen venter Lolland Kommune.',
                   regler=[('hav/kasse', 'Saml æbler'), ('hav/omkoersel', 'Ikke den vej'), ('hav/sejlbaad', 'Sejl udenom')], hvem='Hvem skal være kaptajn?',
                   pc='Styr med musen eller med pil op og ned. Hver ting, du rammer, koster 6 minutter.', mobil='Træk færgen op og ned med fingeren. Hver ting, du rammer, koster 6 minutter.', point='Æbler', min='Minutter undervejs', enhed='min.', boss='Lolland Kommune'),
        'en': dict(titel='Sail to Bandholm', beskr='A little game with Askør and Lilleør. Sail the ferry from Askø to Bandholm and watch out for the detour to Kragenæs.',
                   ind='Sail from Askø to Bandholm in under 45 minutes, or you lose. Lolland Municipality is waiting just before the harbour.',
                   regler=[('hav/kasse', 'Collect apples'), ('hav/omkoersel', 'Not that way'), ('hav/sejlbaad', 'Steer clear')], hvem='Who should be captain?',
                   pc='Steer with the mouse or the up and down arrows. Everything you hit costs 6 minutes.', mobil='Drag the ferry up and down with your finger. Everything you hit costs 6 minutes.', point='Apples', min='Minutes on the way', enhed='min', boss='Lolland Municipality'),
        'de': dict(titel='Auf nach Bandholm', beskr='Ein kleines Spiel mit Askør und Lilleør. Fahr mit der Fähre von Askø nach Bandholm und meide die Umleitung nach Kragenæs.',
                   ind='Fahr in unter 45 Minuten von Askø nach Bandholm, sonst hast du verloren. Kurz vor dem Hafen wartet die Kommune Lolland.',
                   regler=[('hav/kasse', 'Äpfel sammeln'), ('hav/omkoersel', 'Nicht da lang'), ('hav/sejlbaad', 'Ausweichen')], hvem='Wer soll Kapitän sein?',
                   pc='Steuere mit der Maus oder den Pfeilen nach oben und unten. Jeder Zusammenstoß kostet 6 Minuten.', mobil='Zieh die Fähre mit dem Finger nach oben und unten. Jeder Zusammenstoß kostet 6 Minuten.', point='Äpfel', min='Minuten unterwegs', enhed='Min.', boss='Kommune Lolland'),
    },
    'vaettelysspil': {
        'da': dict(titel='Find vættelys', beskr='Et lille spil med Askør og Lilleør. Gå langs stranden og find vættelys og et forstenet søpindsvin mellem stenene.',
                   ind='Et vættelys er den forstenede spids af en blæksprutte, der levede i havet for over 66 millioner år siden. Man kan finde dem på Askø og Lilleø, så kig godt efter.', tegning='Den brune spids er det, der blev til vættelyset.',
                   regler=[('v', 'Vættelys', 'mange'), ('s', 'Forstenet søpindsvin', 'kun ét')], hvem='Hvem skal med på stranden?',
                   pc='Klik på det, du tror er et vættelys. Pinde og aflange sten kan narre dig. Farven ses bedst, lige når en bølge har gjort stenene våde. Med tastatur: piletaster og mellemrum.', mobil='Tryk på det, du tror er et vættelys. Pinde og aflange sten kan narre dig. Farven ses bedst, lige når en bølge har gjort stenene våde.', point='Vættelys', tid='Så langt er du nået'),
        'en': dict(titel='Find the belemnites', beskr='A little game with Askør and Lilleør. Walk along the beach and find belemnites and a fossil sea urchin among the stones.',
                   ind='A belemnite is the fossil tip of a squid-like animal that lived in the sea more than 66 million years ago. You can find them on Askø and Lilleø, so look closely.', tegning='The brown tip is the part that turned into the fossil.',
                   regler=[('v', 'Belemnites', 'many'), ('s', 'Fossil sea urchin', 'just one')], hvem='Who is coming to the beach?',
                   pc='Click what you think is a belemnite. Sticks and long stones can fool you. The colour shows best just after a wave has made the stones wet. Keyboard: arrow keys and space.', mobil='Tap what you think is a belemnite. Sticks and long stones can fool you. The colour shows best just after a wave has made the stones wet.', point='Belemnites', tid='How far you have walked'),
        'de': dict(titel='Finde Donnerkeile', beskr='Ein kleines Spiel mit Askør und Lilleør. Geh am Strand entlang und finde Donnerkeile und einen versteinerten Seeigel zwischen den Steinen.',
                   ind='Ein Donnerkeil ist die versteinerte Spitze eines Tintenfischs, der vor über 66 Millionen Jahren im Meer lebte. Man kann sie auf Askø und Lilleø finden, also schau genau hin.', tegning='Aus der braunen Spitze wurde der Donnerkeil.',
                   regler=[('v', 'Donnerkeile', 'viele'), ('s', 'Versteinerter Seeigel', 'nur einer')], hvem='Wer kommt mit an den Strand?',
                   pc='Klick an, was du für einen Donnerkeil hältst. Stöcke und längliche Steine können dich täuschen. Die Farbe sieht man am besten, kurz nachdem eine Welle die Steine nass gemacht hat. Tastatur: Pfeiltasten und Leertaste.', mobil='Tipp an, was du für einen Donnerkeil hältst. Stöcke und längliche Steine können dich täuschen. Die Farbe sieht man am besten, kurz nachdem eine Welle die Steine nass gemacht hat.', point='Donnerkeile', tid='So weit bist du gekommen'),
    },
}
KOMPAS = '<svg viewBox="0 0 64 64" aria-hidden="true"><g><path class="n" d="M32 15.5 37 32H27z"/><path class="s" d="M32 48.5 27 32h10z"/><text x="32" y="12.6">N</text><text x="56.4" y="35.6">ØØ</text><text x="32" y="59">S</text><text x="7.6" y="35.6">V</text></g></svg>'
DREJ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 14.6a7.2 7.2 0 1 0 1.5-7.4L3.8 10"/><path d="M3.6 5.2V10h4.8"/></svg>'  # pil, der drejer mod venstre; spejles til højre i univers.css
LYD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="til" d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/><path class="fra" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'
UR = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="8"/><path d="M12 9v4.5l3 2M9.5 2.5h5"/></svg>'


def byg_ny(sprog, navn):
    f, t = SPROG[sprog], NYE[navn][sprog]
    fil, p, s = hoved(sprog, navn, t['titel'], t['beskr'], CSS, [f'spil-faelles.js?v={V_FAELLES}', f'{navn}.js?v={V_NYE}'])
    hav = navn == 'faergespil'
    if hav:
        regler = ''.join(f'\n      <li><img src="{p}images/spil/{i}.webp?v=1" alt="">{x}</li>' for i, x in t['regler'])
        tegning = fakta = ''
        hud = f'''<div class="spil-point" role="img" aria-label="{t['point']}"><img src="{p}images/spil/roed.webp?v=1" alt="" width="160" height="160"><b>5</b></div>
    <div class="spil-tid hav-min" role="img" aria-label="{t['min']}">{UR}<span><b>0</b> <i>/ 45</i> {t['enhed']}</span></div>'''
        ekstra = f'''
  <div class="hav-vej" aria-hidden="true" hidden><span>Askø</span><div><i></i></div><span>Bandholm</span></div>
  <div class="hav-boss" aria-hidden="true" hidden><span>{t['boss']}</span><div><i></i></div></div>'''
    else:
        regler = ''.join(f'\n      <li><span class="vaet-ikon {i}" aria-hidden="true"></span>{x}: {n}</li>' for i, x, n in t['regler'])
        tegning = f'\n    <figure class="vaet-tegning"><img src="{p}images/spil/strand/blaeksprutte.webp?v=1" alt="" width="640" height="162"><figcaption>{t["tegning"]}</figcaption></figure>'
        fakta = '\n    <p class="spil-fakta"></p>'
        hud = f'''<div class="spil-point" role="img" aria-label="{t['point']}"><span class="vaet-ikon v"></span><b>0</b></div>
    <div class="spil-tid" role="img" aria-label="{t['tid']}">{UR}<b>60</b></div>'''
        ekstra = ''
    main = f'''<main>
<div class="spil {'spil-hav' if hav else 'spil-strand'}" data-mission="{'faerge' if hav else 'vaettelys'}" role="region" aria-label="{t['titel']}">
  <canvas aria-hidden="true"></canvas>
  <canvas tabindex="-1" aria-label="{t['titel']}"></canvas>

  <div class="spil-hud" hidden>
    {hud}
    <button type="button" class="spil-lyd" aria-pressed="false" aria-label="{f['lyd']}">{LYD}</button>
    <button type="button" class="spil-pauseknap" aria-label="{f['pause']}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg></button>
  </div>{ekstra}
  <div class="spil-boble" aria-hidden="true" hidden></div>

  <div class="spil-panel spil-start">
    <h1>{t['titel']}</h1>
    <p>{t['ind']}</p>{tegning}
    <ul class="spil-regler">{regler}
    </ul>
    <p class="spil-hvem">{t['hvem']}</p>
    <div class="spil-valg">
      <button type="button" class="spil-knap" data-hvem="a">Askør</button>
      <button type="button" class="spil-knap groen" data-hvem="l">Lilleør</button>
    </div>
    <p class="spil-smaa"><span class="spil-pc">{t['pc']}</span><span class="spil-mobil">{t['mobil']}</span></p>
    <a class="spil-alle" href="spil.html">{f['alle']}</a>
  </div>

  <div class="spil-panel spil-slut" role="status" hidden>
    <h2></h2>
    <p></p>{fakta}
    <div class="spil-raekke"><button type="button" class="spil-knap spil-igen">{f['igen']}</button><a class="spil-knap lys" href="spil.html">{f['alle']}</a></div>
  </div>

  <div class="spil-panel spil-pause" hidden>
    <h2>{f['pause']}</h2>
    <div class="spil-raekke"><button type="button" class="spil-knap spil-videre">{f['videre']}</button><button type="button" class="spil-knap lys spil-stop">{f['stop']}</button></div>
  </div>
  <p class="spil-panel spil-fejl">{f['fejl']}</p>
</div>
</main>'''
    fil.write_text(ind(s, main))


# ---------- Oversigten med de to øer
UNI = {
    'da': dict(titel='Askør og Lilleørs spil', beskr='Tre små spil om Askø og Lilleø: grib æblerne, sejl færgen til Bandholm og find vættelys på stranden.', ind='Tre små spil om øerne. Vælg et sted på kortet.', stor='Flyv ned over øerne, og vælg mellem otte missioner',
               a=('Grib æblerne', 'I plantagen på Lilleø'), f=('Sejl til Bandholm', 'Uden om Kragenæs'), v=('Find vættelys', 'Mellem stenene på stranden')),
    'en': dict(titel='Games with Askør and Lilleør', beskr='Three little games about Askø and Lilleø: catch the apples, sail the ferry to Bandholm and find belemnites on the beach.', ind='Three little island games. Pick a place on the map.', stor='Fly down over the islands and choose between eight missions',
               a=('Catch the apples', 'In the orchard on Lilleø'), f=('Sail to Bandholm', 'Steer clear of Kragenæs'), v=('Find the belemnites', 'Among the stones on the beach')),
    'de': dict(titel='Spiele mit Askør und Lilleør', beskr='Drei kleine Spiele über Askø und Lilleø: Äpfel fangen, mit der Fähre nach Bandholm fahren und Donnerkeile am Strand finden.', ind='Drei kleine Spiele über die Inseln. Wähl einen Ort auf der Karte.', stor='Flieg über die Inseln und wähl aus acht Missionen',
               a=('Fang die Äpfel', 'In der Plantage auf Lilleø'), f=('Auf nach Bandholm', 'Vorbei an Kragenæs'), v=('Finde Donnerkeile', 'Zwischen den Steinen am Strand')),
}


def byg_uni(sprog):
    t = UNI[sprog]
    fil, p, s = hoved(sprog, 'spil', t['titel'], t['beskr'], CSS[1:], [f'spil-faelles.js?v={V_FAELLES}', f'univers.js?v={V_UNI}'], mission=False)
    link = lambda k, h: f'<a class="uni-spil uni-{k}" href="{h}.html"><span><b>{t[k][0]}</b>{t[k][1]}</span></a>'
    navn = re.search(sprog + r": '([^']*)'", (ROD / 'mission.js').read_text().split('const NAVN = {')[1].split('}')[0]).group(1)  # universets navn står kun i mission.js
    u = f'{p}images/spil/univers'
    fil.write_text(ind(s, f'''<main>
<div class="uni">
  <div class="uni-tekst"><h1>{t['titel']}</h1><p>{t['ind']}</p><a class="uni-stor" href="univers.html"><b>{navn}</b>{t['stor']}</a></div>
  <div class="uni-kort">
    <picture><source media="(max-aspect-ratio: 1/1)" srcset="{u}-hoej.webp?v={V_KORT}" width="1100" height="1760"><img src="{u}.webp?v={V_KORT}" srcset="{u}-m.webp?v={V_KORT} 1200w, {u}.webp?v={V_KORT} 2200w" sizes="100vw" alt="" width="2200" height="1240" fetchpriority="high"></picture>
    {link('a', 'aeblespil')}
    {link('f', 'faergespil')}
    {link('v', 'vaettelysspil')}
  </div>
</div>
</main>'''))


# ---------- Nye missioner til universet: én fil pr. mission i spil/missioner/
def hent_missioner():
    ud = {}
    for f in sorted((ROD / 'spil' / 'missioner').glob('*.py')):
        spec = importlib.util.spec_from_file_location(f.stem, f)
        m = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(m)
        ud[f.stem] = m.M
    return ud


def byg_mission(sprog, navn, M):
    """Den faste side om en mission. M er beskrevet i spil/missioner/LAESMIG.md."""
    f, t = SPROG[sprog], M[sprog]
    css = CSS + ([f"{navn}.css?v={M['v_css']}"] if M.get('v_css') else [])
    fil, p, s = hoved(sprog, navn, t['titel'], t['beskr'], css, [f'spil-faelles.js?v={V_FAELLES}', f"{navn}.js?v={M['v_js']}"], del_billede=M.get('del', 'spil'))
    bil = lambda n: f'{p}images/spil/{n}.webp?v={M.get("v_billeder", 1)}'
    regler = ''.join(f'\n      <li><img src="{bil(i)}" alt="">{x}</li>' for i, x in t.get('regler', []))
    regler = f'\n    <ul class="spil-regler spil-tegnet">{regler}\n    </ul>' if regler else ''
    tid = f'\n    <div class="spil-tid" role="img" aria-label="{t["tid"]}">{UR}<b>{M["tid"]}</b></div>' if M.get('tid') else ''
    main = f'''<main>
<div class="spil spil-{navn}" data-mission="{navn}" data-v="{M.get("v_billeder", 1)}" role="region" aria-label="{t['titel']}">
  <canvas aria-hidden="true"></canvas>
  <canvas tabindex="-1" aria-label="{t['titel']}"></canvas>

  <div class="spil-hud" hidden>
    <div class="spil-point" role="img" aria-label="{t['point']}"><img src="{bil(M['ikon'])}" alt="" width="160" height="160"><b>0</b></div>{tid}
    <button type="button" class="spil-lyd{'' if tid else ' spil-skub'}" aria-pressed="false" aria-label="{f['lyd']}">{LYD}</button>
    <button type="button" class="spil-pauseknap" aria-label="{f['pause']}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg></button>
  </div>{M.get('ekstra', {}).get(sprog, '')}
  <div class="spil-boble" aria-hidden="true" hidden></div>

  <div class="spil-panel spil-start">
    <h1>{t['titel']}</h1>
    <p>{t['ind']}</p>{regler}
    <p class="spil-hvem">{t['hvem']}</p>
    <div class="spil-valg">
      <button type="button" class="spil-knap" data-hvem="a">Askør</button>
      <button type="button" class="spil-knap groen" data-hvem="l">Lilleør</button>
    </div>
    <p class="spil-smaa"><span class="spil-pc">{t['pc']}</span><span class="spil-mobil">{t['mobil']}</span></p>
    <a class="spil-alle" href="spil.html">{f['alle']}</a>
  </div>

  <div class="spil-panel spil-slut" role="status" hidden>
    <h2></h2>
    <p></p>
    <div class="spil-raekke"><button type="button" class="spil-knap spil-igen">{f['igen']}</button><a class="spil-knap lys" href="spil.html">{f['alle']}</a></div>
  </div>

  <div class="spil-panel spil-pause" hidden>
    <h2>{f['pause']}</h2>
    <div class="spil-raekke"><button type="button" class="spil-knap spil-videre">{f['videre']}</button><button type="button" class="spil-knap lys spil-stop">{f['stop']}</button></div>
  </div>
  <p class="spil-panel spil-fejl">{f['fejl']}</p>
</div>
</main>'''
    fil.write_text(ind(s, main))


# ---------- Kortet i universet (univers.html): en side uden menu og bund, hvor 3D-kortet fylder hele skærmen.
# Koden ligger i spil/kort/ og pakkes til universkort.js (se HANDOVER.md). Her står alt, man kan læse på kortet.
V_KORTJS, V_KORTCSS = 19, 9  # universkort.js og univers.css
KORT = {
    'da': dict(beskr='Flyv ned gennem skyerne til Askø og Lilleø, tryk på stederne, og hjælp Askør og Lilleør med otte små missioner.',
               om='Askør og Lilleør er to æblegnomer. De bor i en hule under æbletræerne på Lilleø, og den er ved at falde sammen.',
               ind='Flyv ned, og hjælp dem otte steder på øerne. Du får æbler for det, og for æblerne kan du sætte hulen i stand.', hvem='Hvem vil du være?', lydnote='Der er lyd på. Du kan slå den fra oppe i hjørnet.',
               lydFra='Slå lyden fra', lydTil='Slå lyden til', venter='Henter kortet', velkommen='Velkommen til Askø og Lilleø', tryk='Tryk på et æble eller en rød prik på kortet.', flyvMus='Træk i kortet for at flyve rundt, rul for at komme tættere på, og drej med pilene i hjørnet.', flyvFinger='Træk i kortet for at flyve rundt, spred to fingre for at komme tættere på, og drej med pilene.', drej='Drej kortet', nord='Drej kortet, så nord er opad', oest='Ø', drejV='Drej kortet mod venstre', drejH='Drej kortet mod højre',
               status='{n} af 8 steder besøgt', alle='Du har været alle otte steder.', cert='Se certifikatet', start='Start', igen='Prøv igen', hele='Hele kortet', historie='Læs historien', kilder='Kilder', dengang='Dengang', idag='I dag', luk='Luk', forrige='Forrige billede', naeste='Næste billede', billedeAf='Billede {n} af {m}', foto='Foto', gaaInd='Gå ind', hule='Hulen', huleTekst='Her bor Askør og Lilleør. Hulen er faldefærdig, og det koster æbler at sætte den i stand. Æblerne får du i missionerne.', huleRaad='Her bor Askør og Lilleør. Hulen er faldefærdig, men du har æbler, så du kan gå i gang med at sætte den i stand.', huleKoeb='Hulen er sat i stand. Du har æbler til tøj og ting til den.', huleFin='Her bor Askør og Lilleør. Hulen er sat i stand, og her er hyggeligt.',
               vidste='Vidste du?', kilde='Kilde', afTre='{n} af 3 æbler', aebler='{n} æbler', hjem='Til forsiden', kortdata='Kortdata', traeer='træer', kortlabel='Kort over Askø og Lilleø',
               fejl='Kortet kunne ikke hentes. Prøv at åbne siden igen.', uden='Kortet skal bruge JavaScript.'),
    'en': dict(beskr='Fly down through the clouds to Askø and Lilleø, tap the places and help Askør and Lilleør with eight little missions.',
               om='Askør and Lilleør are two apple gnomes. They live in a burrow under the apple trees on Lilleø, and it is falling apart.',
               ind='Fly down and help them at eight places on the islands. You earn apples for it, and with the apples you can fix up the burrow.', hvem='Who do you want to be?', lydnote='The sound is on. You can turn it off up in the corner.',
               lydFra='Turn sound off', lydTil='Turn sound on', venter='Loading the map', velkommen='Welcome to Askø and Lilleø', tryk='Tap an apple or a red dot on the map.', flyvMus='Drag the map to fly around, scroll to get closer, and turn it with the arrows in the corner.', flyvFinger='Drag the map to fly around, spread two fingers to get closer, and turn it with the arrows.', drej='Turn the map', nord='Turn the map so north is up', oest='E', drejV='Turn the map to the left', drejH='Turn the map to the right',
               status='{n} of 8 places visited', alle='You have been to all eight places.', cert='See the certificate', start='Start', igen='Try again', hele='The whole map', historie='Read the story', kilder='Sources', dengang='Then', idag='Today', luk='Close', forrige='Previous picture', naeste='Next picture', billedeAf='Picture {n} of {m}', foto='Photo', gaaInd='Go in', hule='The burrow', huleTekst='Askør and Lilleør live here. The burrow is falling apart, and fixing it up costs apples. You earn them in the missions.', huleRaad='Askør and Lilleør live here. The burrow is falling apart, but you have apples, so you can start fixing it up.', huleKoeb='The burrow is fixed up. You have apples for clothes and things for it.', huleFin='Askør and Lilleør live here. The burrow is fixed up, and it is cosy inside.',
               vidste='Did you know?', kilde='Source', afTre='{n} of 3 apples', aebler='{n} apples', hjem='To the front page', kortdata='Map data', traeer='trees', kortlabel='Map of Askø and Lilleø',
               fejl='The map could not be loaded. Try opening the page again.', uden='The map needs JavaScript.'),
    'de': dict(beskr='Flieg durch die Wolken hinunter nach Askø und Lilleø, tipp die Orte an und hilf Askør und Lilleør bei acht kleinen Missionen.',
               om='Askør und Lilleør sind zwei Apfelwichtel. Sie wohnen in einer Höhle unter den Apfelbäumen auf Lilleø, und die ist baufällig.',
               ind='Flieg hinunter und hilf ihnen an acht Orten auf den Inseln. Dafür bekommst du Äpfel, und mit den Äpfeln kannst du die Höhle herrichten.', hvem='Wer möchtest du sein?', lydnote='Der Ton ist an. Oben in der Ecke kannst du ihn ausschalten.',
               lydFra='Ton ausschalten', lydTil='Ton einschalten', venter='Die Karte wird geladen', velkommen='Willkommen auf Askø und Lilleø', tryk='Tipp auf einen Apfel oder einen roten Punkt auf der Karte.', flyvMus='Zieh an der Karte, um herumzufliegen, scroll, um näher heranzukommen, und dreh sie mit den Pfeilen in der Ecke.', flyvFinger='Zieh an der Karte, um herumzufliegen, spreiz zwei Finger, um näher heranzukommen, und dreh sie mit den Pfeilen.', drej='Karte drehen', nord='Karte nach Norden ausrichten', oest='O', drejV='Karte nach links drehen', drejH='Karte nach rechts drehen',
               status='{n} von 8 Orten besucht', alle='Du warst an allen acht Orten.', cert='Urkunde ansehen', start='Start', igen='Noch einmal', hele='Die ganze Karte', historie='Die Geschichte lesen', kilder='Quellen', dengang='Damals', idag='Heute', luk='Schließen', forrige='Voriges Bild', naeste='Nächstes Bild', billedeAf='Bild {n} von {m}', foto='Foto', gaaInd='Hineingehen', hule='Die Höhle', huleTekst='Hier wohnen Askør und Lilleør. Die Höhle ist baufällig, und sie herzurichten kostet Äpfel. Die bekommst du in den Missionen.', huleRaad='Hier wohnen Askør und Lilleør. Die Höhle ist baufällig, aber du hast Äpfel und kannst anfangen, sie herzurichten.', huleKoeb='Die Höhle ist hergerichtet. Du hast Äpfel für Kleidung und Sachen für die Höhle.', huleFin='Hier wohnen Askør und Lilleør. Die Höhle ist hergerichtet, und drinnen ist es gemütlich.',
               vidste='Schon gewusst?', kilde='Quelle', afTre='{n} von 3 Äpfeln', aebler='{n} Äpfel', hjem='Zur Startseite', kortdata='Kartendaten', traeer='Bäume', kortlabel='Karte von Askø und Lilleø',
               fejl='Die Karte konnte nicht geladen werden. Bitte öffne die Seite noch einmal.', uden='Die Karte braucht JavaScript.'),
}
# Steder med en mission: (mission, side, sted i spil/kort/data.json, afstand og vinkel for kameraet, navn og én linje på da, en, de)
KORT_MISSIONER = [
    ('aebler', 'aeblespil', 'lilleoe-plantagerne', 330, 30, ('Æbleplantagen', 'The apple orchard', 'Die Apfelplantage'),
     ('Grib æblerne, før de rammer græsset.', 'Catch the apples before they hit the grass.', 'Fang die Äpfel, bevor sie ins Gras fallen.')),
    ('faerge', 'faergespil', 'havnen', 520, 30, ('Havnen', 'The harbour', 'Der Hafen'),
     ('Sejl færgen til Bandholm, og pas på omkørslen til Kragenæs.', 'Sail the ferry to Bandholm, and watch out for the detour to Kragenæs.', 'Fahr mit der Fähre nach Bandholm und meide die Umleitung nach Kragenæs.')),
    ('vaettelys', 'vaettelysspil', 'stranden-ved-legepladsen', 460, 30, ('Stranden', 'The beach', 'Der Strand'),
     ('Gå langs stranden, og find vættelys mellem stenene.', 'Walk along the beach and find belemnites among the stones.', 'Geh am Strand entlang und finde Donnerkeile zwischen den Steinen.')),
    ('koebmand', 'koebmand', 'koebmanden', 300, 36, ('Købmanden', 'The island shop', 'Der Inselladen'),
     ('Købmanden skal ned til færgen efter varer. Pas butikken imens.', 'The grocer has gone to the ferry to fetch goods. Mind the shop meanwhile.', 'Der Kaufmann holt Waren von der Fähre. Pass solange auf den Laden auf.')),
    ('brandbil', 'brandbil', 'brandbilens-garage', 300, 36, ('Brandbilen', 'The fire engine', 'Das Feuerwehrauto'),
     ('Alarmen går. Kør ud, og sluk ilden på marken.', 'The alarm goes off. Drive out and put out the fire in the field.', 'Alarm! Fahr los und lösch das Feuer auf dem Feld.')),
    ('hoest', 'hoest', 'marken-lindholm-siden', 700, 30, ('Marken', 'The field', 'Das Feld'),
     ('Kornet er modent. Kør mejetærskeren, og få det i hus før regnen.', 'The wheat is ripe. Drive the combine and get it in before the rain.', 'Das Korn ist reif. Fahr den Mähdrescher und bring es vor dem Regen ein.')),
    ('losseplads', 'losseplads', 'containerpladsen', 420, 32, ('Genbrugspladsen', 'The recycling centre', 'Der Wertstoffhof'),
     ('Traileren er fuld. Kast det hele i den rigtige container.', 'The trailer is full. Throw everything into the right container.', 'Der Anhänger ist voll. Wirf alles in den richtigen Container.')),
    ('sommerhus', 'sommerhus', 'roede-sommerhuse-paa-plaenen', 520, 32, ('Sommerhusene', 'The summer houses', 'Die Sommerhäuser'),
     ('Det gamle sommerhus bag diget er til salg. Gør det til dit eget.', 'The old summer house behind the dike is for sale. Make it your own.', 'Das alte Sommerhaus hinter dem Deich steht zum Verkauf. Mach es zu deinem.')),
]
# Steder uden mission: (sted, afstand, vinkel, navn på da, en, de, nummer på en godkendt "Vidste du?" i maskot.js eller None)
KORT_STEDER = [
    ('kirken', 320, 34, ('Kirken', 'The church', 'Die Kirche'), 11), ('skolen', 300, 36, ('Den gamle skole', 'The old school', 'Die alte Schule'), 18),
    ('museet', 300, 36, ('Museet', 'The museum', 'Das Museum'), 6), ('askoe-krukken', 300, 36, ('Askø-Krukken', 'Askø-Krukken', 'Askø-Krukken'), None),
    ('daemningen', 650, 28, ('Dæmningen', 'The causeway', 'Der Damm'), 3), ('mosteriet', 330, 32, ('Mosteriet', 'The juice press', 'Die Mosterei'), 9),
    ('lilleoe-gaardbutik', 330, 32, ('Gårdbutikken', 'The farm shop', 'Der Hofladen'), 15), ('badebroen', 420, 30, ('Badebroen', 'The bathing jetty', 'Der Badesteg'), None),
    ('legepladsen', 420, 30, ('Legepladsen', 'The playground', 'Der Spielplatz'), None),
]
# Kameraets afstand og vinkel for steder, der kun har en historie (ellers 300 m og 36 grader)
KORT_HISTORIE_KAMERA = {'askoe-by': (520, 34), 'lindholm': (700, 30), 'stenalderbopladsen': (520, 32), 'sommerhusomraadet': (560, 32), 'oesterhoved': (520, 30),
                        'saelstenen': (420, 30), 'faergelejet': (360, 32), 'pumpehuset': (360, 32)}


def maskot_fakta():
    """De "Vidste du?", Lucas har godkendt til siden, med kilder: {sprog: [(tekst, kildens navn, link), ...]}"""
    m = (ROD / 'maskot.js').read_text()
    links = [x.group(1) for x in re.finditer(r"^\s*\['(https?://[^']*)'", m[m.index('const KILDER = ['):m.index('const T = {')], re.M)]
    ud = {}
    for sprog in SPROG:
        a = m.index('fakta: [', m.index(f'\n    {sprog}: {{ sig:'))
        blok = m[a:re.compile(r'\n    [a-z]{2}: \{ sig:|\n  \};').search(m, a).start()]
        f = re.findall(r"\['((?:[^'\\]|\\.)*)', '((?:[^'\\]|\\.)*)'", blok)
        assert len(f) == len(links), (sprog, len(f), len(links))
        ud[sprog] = [(t.replace("\\'", "'"), k, links[i]) for i, (t, k) in enumerate(f)]
    return ud


def byg_kort(sprog):
    import json
    t, i = KORT[sprog], list(SPROG).index(sprog)
    navn = re.search(sprog + r": '([^']*)'", (ROD / 'mission.js').read_text().split('const NAVN = {')[1].split('}')[0]).group(1)  # universets navn står kun i mission.js
    fil, p, s = hoved(sprog, 'univers', navn, t['beskr'], [f'univers.css?v={V_KORTCSS}'], [], del_billede='spil', mission=False)
    s = en(s, r'<link rel="stylesheet" href="[^"]*styles\.css\?v=\d+">\n', '')
    s = en(s, r'<meta name="viewport"[^>]*>', '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">\n<meta name="robots" content="noindex">')
    fakta = maskot_fakta()[sprog]
    # Historierne til de røde prikker (spil/kort/historier.json, lavet af spil/kort/historier.py): tekst, kilder og billeder dengang og i dag
    hist, UKENDT = {}, dict(da='Fotograf ukendt', en='Photographer unknown', de='Fotograf unbekannt')
    for h in json.loads((ROD / 'spil/kort/historier.json').read_text()):
        hist[h['id']] = dict(h, sprogdel=dict(navn=h['navn'][sprog], tekst=h['tekst'][sprog], kilder=h['kilder'], **({'aar': h['aar']} if h.get('aar') else {}),
                                                billeder=[dict({k: b[k] for k in ('fil', 'w', 'h', 'tid', 'aar', 'link') if k in b}, tekst=b['tekst'][sprog], kredit=b['kredit'].replace('Fotograf ukendt', UKENDT[sprog])) for b in h['billeder']]))
    brugt = set()

    def med_historie(d):
        h = hist.get(d['sted'])
        if h:
            brugt.add(d['sted'])
            d['historie'] = h['sprogdel']
        return d
    steder = [med_historie(dict(id=m, fil=f, sted=st, afstand=a, vinkel=v, navn=n[i], tekst=tx[i])) for m, f, st, a, v, n, tx in KORT_MISSIONER]
    steder.append(dict(id='hule', fil='hule', hule=True, sted='hule', afstand=240, vinkel=34, navn=t['hule'], tekst=t['huleTekst']))  # Askør og Lilleørs hjem: ikke en mission
    for st, a, v, n, nr in KORT_STEDER:
        d = dict(sted=st, afstand=a, vinkel=v, navn=n[i])
        if nr is not None and st not in hist:
            d.update(fakta=fakta[nr][0], kilde=[fakta[nr][1], fakta[nr][2]])
        steder.append(med_historie(d))
    for st, h in hist.items():  # steder, der kun har en historie
        if st not in brugt:
            a, v = KORT_HISTORIE_KAMERA.get(st, (300, 36))
            steder.append(med_historie(dict(sted=st, afstand=a, vinkel=v, navn=h['navn'][sprog], **({'p': h['p']} if h.get('p') else {}))))
    data = json.dumps(dict(sprog=sprog, t={k: v for k, v in t.items() if k != 'beskr'}, steder=steder), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    adr = lambda x: ('../' if sprog != 'da' else '') + ('' if x == 'da' else x + '/') + 'univers.html'
    sprogvalg = ''.join(f'<a href="{"univers.html" if x == sprog else adr(x)}" lang="{x}"' + (' aria-current="true"' if x == sprog else '') + f'>{n}</a>' for x, n in (('da', 'Dansk'), ('en', 'English'), ('de', 'Deutsch')))
    krop = f"""<body class="univers">
<canvas id="kort" data-rod="{p}" role="img" aria-label="{t['kortlabel']}"></canvas>
<div id="hvid"></div>
<div id="prikker"></div>

<div class="u-top">
  <a class="u-hjem" href="{'index.html' if sprog == 'da' else './'}">Askø &amp; Lilleø</a>
  <div class="u-taeller" role="img" aria-label="{t['aebler'].replace('{n}', '0')}"><img src="{p}images/spil/roed.webp?v=1" alt="" width="160" height="160"><b>0</b></div>
  <button type="button" class="u-lyd" aria-pressed="false" aria-label="{t['lydFra']}">{LYD}</button>
</div>
<div class="u-drej"><span>{t['drej']}</span><button type="button" class="u-dv" aria-label="{t['drejV']}">{DREJ}</button><button type="button" class="u-kompas" aria-label="{t['nord']}">{KOMPAS.replace('ØØ', t['oest'])}</button><button type="button" class="u-dh" aria-label="{t['drejH']}">{DREJ}</button></div>

<main class="u-start">
  <h1>{navn}</h1>
  <div class="u-ind"><p>{t['om']}</p><p>{t['ind']}</p></div>
  <p class="u-hvem">{t['hvem']}</p>
  <div class="u-valg">
    <button type="button" data-hvem="a"><img src="{p}images/maskot/askoer.webp?v=2" alt="" width="360" height="668"><span>Askør</span></button>
    <button type="button" data-hvem="l"><img src="{p}images/maskot/lilleoer.webp?v=2" alt="" width="340" height="628"><span>Lilleør</span></button>
  </div>
  <p class="u-lydnote">{t['lydnote']}</p>
  <nav class="u-sprog" aria-label="Sprog / Language / Sprache">{sprogvalg}</nav>
</main>

<p class="u-velkommen" aria-hidden="true">{t['velkommen']}</p>

<div class="u-linje" hidden>
  <div class="u-om" aria-live="polite"><strong class="u-sted" hidden></strong><span class="u-aebler" role="img" hidden></span><span class="u-tekst"></span></div>
  <div class="u-knapper"><button type="button" class="u-gaa" hidden></button><button type="button" class="u-hele" hidden>{t['hele']}</button></div>
</div>

<p class="u-kilde"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">{t['kortdata']} © OpenStreetMap,</a> <a href="https://registry.opendata.aws/dataforgood-fb-forests/" target="_blank" rel="noopener" title="High Resolution Canopy Height Maps, CC BY 4.0">{t['traeer']} © Meta/WRI</a></p>
<p class="u-venter" role="status">{t['venter']}</p>
<noscript><p class="u-uden">{t['uden']}</p></noscript>

<script type="application/json" id="u-data">{data}</script>
<script src="{p}certifikat.js?v=2"></script>
<script src="{p}universkort.js?v={V_KORTJS}"></script>
</body>"""
    a, z = s.index('<body'), s.index('</body>') + 7
    fil.write_text(s[:a] + krop + s[z:])


MISSIONER = hent_missioner()
for sprog in SPROG:
    byg(sprog)
    byg_uni(sprog)
    for navn in NYE:
        byg_ny(sprog, navn)
    for navn, M in MISSIONER.items():
        byg_mission(sprog, navn, M)
    byg_kort(sprog)
print(f'Byggede {15 + 3 * len(MISSIONER)} sider')
