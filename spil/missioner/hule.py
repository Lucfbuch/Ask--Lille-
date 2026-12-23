# Hulen: Askør og Lilleørs hjem under æbletræerne på Lilleø. Ikke en mission: her bruges æblerne fra missionerne på at sætte den faldefærdige hule i stand (se hule.js).
# Siden bygges som en mission, så den får samme ramme, men den står ikke blandt de otte steder og giver ingen æbler.
LISTE = '\n  <ul class="hule-liste"></ul>'
M = dict(
    v_js=3, v_css=1, v_billeder=2,
    ikon='roed',
    ekstra=dict(da=LISTE, en=LISTE, de=LISTE),
    da=dict(titel='Hulen', beskr='Askør og Lilleørs hjem under æbletræerne på Lilleø. Hulen er faldefærdig, og æblerne fra missionerne bruges på at sætte den i stand.',
            ind='Her bor Askør og Lilleør, under æbletræerne på Lilleø. Hulen er faldefærdig, og æblerne fra missionerne bruges på at sætte den i stand.',
            hvem='Hvem vil du være?', pc='Tryk på det, du vil lave eller købe.', mobil='Tryk på det, du vil lave eller købe. Træk til siden for at se hele hulen.', point='Æbler'),
    en=dict(titel='The burrow', beskr='Askør and Lilleør’s home under the apple trees on Lilleø. The burrow is falling apart, and the apples from the missions are spent on fixing it up.',
            ind='This is where Askør and Lilleør live, under the apple trees on Lilleø. The burrow is falling apart, and the apples from the missions are spent on fixing it up.',
            hvem='Who do you want to be?', pc='Click what you want to fix or buy.', mobil='Tap what you want to fix or buy. Drag sideways to see the whole burrow.', point='Apples'),
    de=dict(titel='Die Höhle', beskr='Das Zuhause von Askør und Lilleør unter den Apfelbäumen auf Lilleø. Die Höhle ist baufällig, und mit den Äpfeln aus den Missionen wird sie wieder hergerichtet.',
            ind='Hier wohnen Askør und Lilleør, unter den Apfelbäumen auf Lilleø. Die Höhle ist baufällig, und mit den Äpfeln aus den Missionen wird sie wieder hergerichtet.',
            hvem='Wer möchtest du sein?', pc='Klick auf das, was du reparieren oder kaufen möchtest.', mobil='Tipp auf das, was du reparieren oder kaufen möchtest. Zieh zur Seite, um die ganze Höhle zu sehen.', point='Äpfel'),
)
