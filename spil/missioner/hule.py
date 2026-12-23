# Hulen: Askør og Lilleørs hjem under æbletræerne på Lilleø. Ikke en mission: her bruges æblerne fra missionerne (se hule.js).
# Siden bygges som en mission, så den får samme ramme, men den står ikke blandt de otte steder og giver ingen æbler.
LISTE = '\n  <ul class="hule-liste"></ul>'
M = dict(
    v_js=1, v_css=1, v_billeder=1,
    ikon='roed',
    ekstra=dict(da=LISTE, en=LISTE, de=LISTE),
    da=dict(titel='Hulen', beskr='Askør og Lilleørs hjem under æbletræerne på Lilleø. Her kan æblerne fra missionerne bruges på tøj og ting til hulen.',
            ind='Her bor Askør og Lilleør, under æbletræerne på Lilleø. Æblerne fra missionerne kan bruges på tøj og på ting til hulen.',
            hvem='Hvem vil du være?', pc='Tryk på det, du vil se nærmere på.', mobil='Tryk på det, du vil se nærmere på. Træk til siden for at se hele hulen.', point='Æbler'),
    en=dict(titel='The burrow', beskr='Askør and Lilleør’s home under the apple trees on Lilleø. Spend the apples from the missions on clothes and things for the burrow.',
            ind='This is where Askør and Lilleør live, under the apple trees on Lilleø. The apples from the missions can be spent on clothes and on things for the burrow.',
            hvem='Who do you want to be?', pc='Click what you want a closer look at.', mobil='Tap what you want a closer look at. Drag sideways to see the whole burrow.', point='Apples'),
    de=dict(titel='Die Höhle', beskr='Das Zuhause von Askør und Lilleør unter den Apfelbäumen auf Lilleø. Hier kannst du die Äpfel aus den Missionen für Kleidung und Sachen für die Höhle ausgeben.',
            ind='Hier wohnen Askør und Lilleør, unter den Apfelbäumen auf Lilleø. Die Äpfel aus den Missionen kannst du für Kleidung und für Sachen für die Höhle ausgeben.',
            hvem='Wer möchtest du sein?', pc='Klick auf das, was du dir ansehen möchtest.', mobil='Tipp auf das, was du dir ansehen möchtest. Zieh zur Seite, um die ganze Höhle zu sehen.', point='Äpfel'),
)
