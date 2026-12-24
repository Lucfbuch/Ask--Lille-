# Genbrugspladsen (hed Lossepladsen til 23/12; filerne hedder stadig losseplads): missionens tekster og det, siden bygges med. Se LAESMIG.md. Billederne er tegnet i Blender; kilden ligger i projektmappen under spilunivers/kilde/losseplads/.
# Missionen tegnes med spilmotoren Phaser (spil/motor/phaser.min.js), som losseplads.js selv henter.
M = dict(
    v_js=4, v_css=1, v_billeder=2,
    ikon='losseplads/ikon',
    tid=60,
    da=dict(titel='Genbrugspladsen', beskr='En mission med Askør og Lilleør. Kast affaldet i de rigtige containere på genbrugspladsen på Askø, før den sure mand bliver for sur.',
            ind='Traileren er fuld, og det hele skal kastes i den rigtige container. Den sure mand går rundt og holder øje.',
            regler=[('losseplads/regel1', 'Kast tingen i den rigtige container'), ('losseplads/regel2', 'Fejl gør ham sur'), ('losseplads/regel3', 'Helt sur? Så tager han et billede')],
            hvem='Hvem skal kaste?', pc='Træk tingen bagud med musen, sigt, og slip. Klik på det, der lander ved siden af. Du kan også sigte med piletasterne, kaste med mellemrum og samle op med X.',
            mobil='Træk tingen bagud med fingeren, sigt, og slip. Tryk på det, der lander ved siden af.', point='I den rigtige container', tid='Tid tilbage'),
    en=dict(titel='The recycling centre', beskr='A mission with Askør and Lilleør. Throw the rubbish into the right containers at the recycling centre on Askø before the grumpy man gets too grumpy.',
            ind='The trailer is full, and everything has to be thrown into the right container. The grumpy man walks around and keeps an eye on you.',
            regler=[('losseplads/regel1', 'Throw the thing into the right container'), ('losseplads/regel2', 'Mistakes make him grumpy'), ('losseplads/regel3', 'Too grumpy? He takes a picture')],
            hvem='Who is going to throw?', pc='Pull the thing back with the mouse, aim, and let go. Click whatever lands on the ground. You can also aim with the arrow keys, throw with space and pick up with X.',
            mobil='Pull the thing back with your finger, aim, and let go. Tap whatever lands on the ground.', point='In the right container', tid='Time left'),
    de=dict(titel='Der Wertstoffhof', beskr='Eine Mission mit Askør und Lilleør. Wirf den Abfall auf dem Containerplatz auf Askø in die richtigen Container, bevor der mürrische Mann zu sauer wird.',
            ind='Der Anhänger ist voll, und alles muss in den richtigen Container geworfen werden. Der mürrische Mann läuft herum und passt auf.',
            regler=[('losseplads/regel1', 'Wirf das Ding in den richtigen Container'), ('losseplads/regel2', 'Fehler machen ihn sauer'), ('losseplads/regel3', 'Zu sauer? Dann macht er ein Foto')],
            hvem='Wer wirft?', pc='Zieh das Ding mit der Maus nach hinten, ziele und lass los. Klick an, was danebenfällt. Es geht auch mit den Pfeiltasten (zielen), der Leertaste (werfen) und X (aufheben).',
            mobil='Zieh das Ding mit dem Finger nach hinten, ziele und lass los. Tipp an, was danebenfällt.', point='Im richtigen Container', tid='Verbleibende Zeit'),
)
