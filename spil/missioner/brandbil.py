# Brandbilen: kør efter røgen gennem Askø by og sluk ilden. Se LAESMIG.md. Teksterne i selve missionen står øverst i brandbil.js.
AEBLER = '\n  <div class="brand-aebler" aria-hidden="true" hidden><i></i><i></i><i></i></div>'  # de æbler, man har tilbage at køre om

M = dict(
    v_js=2, v_css=1, v_billeder=2,
    ikon='brandbil/flamme',
    ekstra=dict(da=AEBLER, en=AEBLER, de=AEBLER),
    da=dict(titel='Brandbilen', beskr='Alarmen går på Askø. Kør brandbilen efter røgen gennem byen, og sluk ilden med vandkanonen. En mission i Askør og Lilleørs univers.',
            ind='Alarmen går! Det brænder på en mark uden for byen. Jo hurtigere du er, jo flere æbler får du.',
            regler=[('brandbil/regel1', 'Kør efter røgen'), ('brandbil/regel2', 'Tryk på pilen i krydset'), ('brandbil/regel3', 'Sprøjt på flammerne')],
            hvem='Hvem skal køre brandbilen?', pc='Tryk på pilene med musen eller piletasterne. Hold musen nede for at sprøjte.', mobil='Tryk på pilene. Hold fingeren på flammerne for at sprøjte.',
            point='Flammer tilbage'),
    en=dict(titel='The fire engine', beskr='The alarm goes off on Askø. Drive the fire engine through the village, follow the smoke and put out the fire with the water cannon. A mission in Askør and Lilleør’s world.',
            ind='The alarm goes off! There is a fire in a field outside the village. The faster you are, the more apples you get.',
            regler=[('brandbil/regel1', 'Follow the smoke'), ('brandbil/regel2', 'Tap the arrow at the junction'), ('brandbil/regel3', 'Spray the flames')],
            hvem='Who drives the fire engine?', pc='Click the arrows or use the arrow keys. Hold the mouse button down to spray.', mobil='Tap the arrows. Hold your finger on the flames to spray.',
            point='Flames left'),
    de=dict(titel='Das Feuerwehrauto', beskr='Auf Askø geht der Alarm los. Fahr mit dem Feuerwehrauto dem Rauch nach durchs Dorf und lösch das Feuer mit der Wasserkanone. Eine Mission in der Welt von Askør und Lilleør.',
            ind='Alarm! Auf einem Feld vor dem Dorf brennt es. Je schneller du bist, desto mehr Äpfel bekommst du.',
            regler=[('brandbil/regel1', 'Fahr dem Rauch nach'), ('brandbil/regel2', 'Tippe an der Kreuzung auf den Pfeil'), ('brandbil/regel3', 'Spritz auf die Flammen')],
            hvem='Wer fährt das Feuerwehrauto?', pc='Klicke auf die Pfeile oder nimm die Pfeiltasten. Halte die Maustaste gedrückt, um zu spritzen.', mobil='Tippe auf die Pfeile. Halte den Finger auf die Flammen, um zu spritzen.',
            point='Flammen übrig'),
)
