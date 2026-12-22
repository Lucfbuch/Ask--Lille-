#!/usr/bin/env python3
"""Bygger aeblespil.html på da, en og de.

Menu, footer og versionsnumre tages fra billedarkiv.html, så byg igen, hvis de ændres:
    python3 spil/byg.py
"""
import re
from pathlib import Path

ROD = Path(__file__).resolve().parent.parent
V_JS, V_CSS = 1, 1
SPROG = {
    'da': dict(titel='Grib æblerne', beskr='Et lille spil med Askør og Lilleør. Grib æblerne fra træerne på Lilleø, før de rammer græsset.',
               ind='Askør og Lilleør plukker æbler på Lilleø. Grib så mange, du kan, på ét minut.', hvem='Hvem vil du være?', begge='Begge to (to spillere)',
               pc='Styr med musen eller piletasterne. Er I to, bruger Askør A og D, og Lilleør bruger pilene.', mobil='Træk med fingeren. Er I to, bruger I en finger hver.',
               regler='Point', igen='Spil igen', skift='Vælg en anden', pause='Pause', videre='Spil videre', stop='Stop spillet', lyd='Slå lyden fra', tid='Tid tilbage', point='Point',
               fejl='Spillet kunne ikke hentes. Prøv at åbne siden igen.', bane='Æblespillet', ens='Røde og grønne æbler', guld='Guldæbler', raad='Rådne æbler'),
    'en': dict(titel='Catch the apples', beskr='A little game with Askør and Lilleør. Catch the apples from the trees on Lilleø before they hit the grass.',
               ind='Askør and Lilleør are picking apples on Lilleø. Catch as many as you can in one minute.', hvem='Who do you want to be?', begge='Both (two players)',
               pc='Use the mouse or the arrow keys. With two players, Askør uses A and D, and Lilleør uses the arrows.', mobil='Drag with your finger. With two players, use one finger each.',
               regler='Points', igen='Play again', skift='Choose another', pause='Paused', videre='Carry on', stop='Stop the game', lyd='Turn sound off', tid='Time left', point='Points',
               fejl='The game could not be loaded. Try opening the page again.', bane='The apple game', ens='Red and green apples', guld='Golden apples', raad='Rotten apples'),
    'de': dict(titel='Fang die Äpfel', beskr='Ein kleines Spiel mit Askør und Lilleør. Fang die Äpfel von den Bäumen auf Lilleø, bevor sie ins Gras fallen.',
               ind='Askør und Lilleør pflücken Äpfel auf Lilleø. Fang in einer Minute so viele, wie du kannst.', hvem='Wer möchtest du sein?', begge='Beide (zwei Spieler)',
               pc='Steuere mit der Maus oder den Pfeiltasten. Zu zweit nimmt Askør A und D, und Lilleør nimmt die Pfeile.', mobil='Zieh mit dem Finger. Zu zweit nimmt jeder einen Finger.',
               regler='Punkte', igen='Noch einmal', skift='Andere Figur', pause='Pause', videre='Weiterspielen', stop='Spiel beenden', lyd='Ton ausschalten', tid='Verbleibende Zeit', point='Punkte',
               fejl='Das Spiel konnte nicht geladen werden. Bitte öffne die Seite noch einmal.', bane='Das Apfelspiel', ens='Rote und grüne Äpfel', guld='Goldene Äpfel', raad='Faule Äpfel'),
}


def en(s, *a, **k):
    ny, n = re.subn(*a, s, **k)
    assert n, f'Fandt ikke: {a[0]}'
    return ny


def byg(sprog):
    t = SPROG[sprog]
    mappe = ROD if sprog == 'da' else ROD / sprog
    p = '' if sprog == 'da' else '../'
    s = (mappe / 'billedarkiv.html').read_text()
    s = en(s, r'<title>.*?</title>', f'<title>{t["titel"]} · Askø & Lilleø</title>')
    s = en(s, r'(<meta property="og:title" content=")[^"]*', rf'\g<1>{t["titel"]} · Askø & Lilleø')
    s = en(s, r'(<meta (?:name|property)="(?:og:)?description" content=")[^"]*', rf'\g<1>{t["beskr"]}')
    s = en(s, r'images/del/[a-z-]+\.jpg', 'images/del/aeblespil.jpg')
    s = s.replace('billedarkiv.html', 'aeblespil.html')
    s = en(s, r'<a class="aktiv" href=', '<a href=')
    s = en(s, r'(<link rel="stylesheet" href="[^"]*styles\.css\?v=\d+">)', rf'\g<1>\n<link rel="stylesheet" href="{p}aeblespil.css?v={V_CSS}">')
    img = lambda n: f'<img src="{p}images/spil/{n}.webp?v=1" alt="" width="160" height="160">'
    main = f'''<main>
<div class="spil" role="region" aria-label="{t['bane']}">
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
  </div>

  <div class="spil-panel spil-slut" role="status" hidden>
    <h2></h2>
    <p></p>
    <div class="spil-raekke"><button type="button" class="spil-knap spil-igen">{t['igen']}</button><button type="button" class="spil-knap lys spil-skift">{t['skift']}</button></div>
  </div>

  <div class="spil-panel spil-pause" hidden>
    <h2>{t['pause']}</h2>
    <div class="spil-raekke"><button type="button" class="spil-knap spil-videre">{t['videre']}</button><button type="button" class="spil-knap lys spil-stop">{t['stop']}</button></div>
  </div>
  <p class="spil-panel spil-fejl">{t['fejl']}</p>
</div>
</main>'''.replace('.500', '.5').replace('.200', '.2').replace('.600', '.6').replace('.800', '.8')
    a, z = s.index('<main>'), s.index('</main>') + 7
    s = s[:a] + main + s[z:]
    s = en(s, r'billedarkiv\.js\?v=\d+', f'aeblespil.js?v={V_JS}')
    (mappe / 'aeblespil.html').write_text(s)


for sprog in SPROG:
    byg(sprog)
print('Byggede 3 sider')
