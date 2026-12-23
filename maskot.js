// Askør og Lilleør, øernes to æblegnomer. Findes på computer og telefon (script.js henter ikke filen på tablets).
// Forsiden: øverst til venstre kigger de sammen over linjen, hvor færgen sejler, med "Hvem er vi?". Trykker man, fortæller de,
// hvem de er. Ruller man ned, ser de færgen komme og dukker sig, og de er væk, til man er i toppen igen.
// Bunden: når man ruller ned til den grønne bund, kommer én af dem (tilfældigt, aldrig begge) op over kanten og siger "Vidste du?".
// Det sker altid på den første side, man lander på, og på cirka hver anden af de næste. Intet bliver gemt på enheden.
// På telefon fylder bunden hele skærmen, så dér kommer de op over den tynde streg inde i bunden.
// Undervejs: når man står stille et sted på siden, kan én af dem kigge frem ved kanten af et billede eller et felt:
// op over kanten, ud fra siden eller hængende med hovedet nedad. Stedet er tilfældigt, men altid hvor der er tomt.
// Er der ingen kant, kigger de ind fra siden af skærmen. Første gang efter 1 minut på hjemmesiden (20 sekunder, hvis man kommer fra en af vores
// andre sider), eller når man har stået samme sted i 20 sekunder, så tidligst 4 minutter efter, og højst to gange (Lucas' ønske). Med ?maskot kommer de med det samme.
// Forhåndsvis bunden og undervejs med ?maskot, ?maskot=askoer eller ?maskot=lilleoer
(function(){
  const bund = document.querySelector('body>footer'), menu = document.querySelector('nav.top');
  const forside = menu && document.querySelector('h1.nedtael');
  const proeve = new URLSearchParams(location.search).has('maskot');
  // Kommer man fra en af vores andre sider, har man allerede været på hjemmesiden et stykke tid
  let videre = false;
  try { videre = !!document.referrer && new URL(document.referrer).host === location.host; } catch (e) {}
  const besoeg = (() => {
    if (!bund) return false;
    if (proeve) return true;
    const nav = performance.getEntriesByType('navigation')[0];
    return ((!nav || nav.type === 'navigate') && !videre) || Math.random() < .5;
  })();
  if (!bund && !forside) return;

  // Hver "Vidste du?" har altid en kilde med link (Lucas' ønske). Fakta er skrevet som [tekst, kildens navn, evt. en kilde mere],
  // og linkene står her i samme rækkefølge som fakta på alle tre sprog
  const KILDER = [
    ['https://lex.dk/Ask%C3%B8'],
    ['https://trap.lex.dk/Klima_i_Lolland_Kommune'],
    ['https://www.dettabteland.dk/lollandfalstermoen/kirkevig.pdf'],
    ['https://lex.dk/Lille%C3%B8'],
    ['https://www.dettabteland.dk/lollandfalstermoen/kirkevig.pdf'],
    ['https://lex.dk/Ask%C3%B8'],
    ['https://www.vikingeskibsmuseet.dk/om-museet/nyheder-og-presse/pressemeddelelser/vikingeskibsmuseet-pressemeddelelser/pressemeddelelse-vikingeskibsmuseet-og-seas-nve-finder-6500-aar-gammel-baad', 'https://lex.dk/Ask%C3%B8-stammeb%C3%A5den'],
    ['https://bookenshelter.dk/naturlandet/shelterplads/askoe/'],
    ['https://www.dedanskesland.dk/askoe-137.html'],
    ['https://lex.dk/Lille%C3%B8'],
    ['https://fejoe.info/wp-content/steenfeldt/Tr%C3%A6k%20af%20livet%20p%C3%A5%20Ask%C3%B8%20i%20svundne%20tider.pdf'],
    ['https://lex.dk/Ask%C3%B8_Kirke'],
    ['https://lex.dk/Ask%C3%B8'],
    ['https://fejoe.info/wp-content/steenfeldt/Tr%C3%A6k%20af%20livet%20p%C3%A5%20Ask%C3%B8%20i%20svundne%20tider.pdf'],
    ['https://web-side.dk/Website/Websites/www.askoe-nyt.dk/file/Ask%C3%B8Nyt/Ask%C3%B8Nyt%20juni%202013.pdf#page=6'],
    ['https://timatkin.com/northern-whites-wine-in-a-cold-climate/'],
    ['https://web-side.dk/Website/Websites/www.askoe-nyt.dk/file/Ask%C3%B8Nyt/Ask%C3%B8Nyt%20marts%202013.pdf#page=1'],
    ['https://kongehuset.dk/foto-video/sommertogt-i-smaalandsfarvandet-ud-for-lolland-kommune'],
    ['https://web-side.dk/Website/Websites/www.askoe-nyt.dk/file/%C3%98-historier%20ved%20Mie%20Lobedanz.pdf#page=28']
  ];
  const T = {
    da: { sig: 'Vidste du?', kilde: 'Kilde', hvem: 'Hvem er vi?', navn: 'Vi er Askør og Lilleør', om: 'Vi bor sammen i æbleplantagerne på Lilleø. Nogle gange dukker en af os op på siden og fortæller noget, du måske ikke vidste om øerne.', hjaelp: ['Du kan også besøge os i ', 'vores spilunivers', '.'], mere: 'Fortæl mig noget', spil: 'Til spiluniverset', luk: 'Luk', til: 'En til', vaek: 'Gå væk', farvel: 'Farvel', smutter: ['Nu må jeg smutte igen.', 'Nu må vi smutte igen.'], fakta: [
      ['I 1524 fik bønderne på Askø besked fra kongen om at plante frugttræer. 500 år senere dyrker man stadig æbler her.', 'Lex, Askø'],
      ['Lolland Kommune er en af de kommuner, hvor det regner mindst, og solen skinner mere end i landet som helhed.', 'Trap Danmark'],
      ['Indtil 1868 gik havet næsten helt op til Askø Kirke. Engen, der ligger der i dag, var en vig.', 'Det tabte land'],
      ['Den første dæmning til Lilleø var lavet af så ujævne kampesten, at vognhjulene gik i stykker på den.', 'Lex, Lilleø'],
      ['Under stormfloden i 1872 søgte folk på Askø tilflugt på lofterne og oppe i kirketårnet.', 'Det tabte land'],
      ['Askøs højeste punkt ligger kun 4 til 5 meter over havet.', 'Lex, Askø'],
      ['En af Danmarks ældste både blev fundet ved Askø i 2014. Den er omkring 6.500 år gammel.', 'Vikingeskibsmuseet', 'Lex'],
      ['De to sheltere ved den gamle skole hedder Askepot og Lillepot.', 'Book en shelter'],
      ['I gamle dage blev køerne sejlet over til Lilleø for at græsse.', 'Achton Friis'],
      ['På Lilleø står der stadig træer med gamle danske æblesorter som Guldborg og Rød Ananas, som næsten ikke kan købes i butikkerne.', 'Lex, Lilleø'],
      ['I 1784 ventede folk i Askø Kirke forgæves på præstens afskedsprædiken. Han var allerede sejlet væk.', 'Niels Stenfeldt, 1931'],
      ['Inde i Askø Kirke er der malet et skib direkte på væggen. Det er fra engang mellem 1620 og 1750.', 'Lex, Askø Kirke'],
      ['Askø betyder formentlig “øen med asketræer”.', 'Lex, Askø'],
      ['I 1231 havde kongen et hus på Askø. Det var sandsynligvis en jagthytte.', 'Niels Stenfeldt, 1931'],
      ['Askø fik sin første helt egen færge i 1963. Den var købt brugt i Norge og havde plads til 10 biler.', 'Askø Nyt, juni 2013'],
      ['Det lave vand omkring Lilleø beskytter vindruerne mod frost om foråret.', 'Tim Atkin'],
      ['Der er set mindst tre slags ugler på Askø: natugle, skovhornugle og mosehornugle.', 'Askø Nyt, marts 2013'],
      ['Dronning Margrethe besøgte Askø og Lilleø den 31. august 2022.', 'Kongehuset, med billeder'],
      ['I 1950’erne gik børnene på Askø kun i skole hver anden dag, fordi de store og de små skiftedes.', 'Mie Lobedanz'] ] },
    en: { sig: 'Did you know?', kilde: 'Source', hvem: 'Who are we?', navn: 'We are Askør and Lilleør', om: 'We live together in the apple orchards on Lilleø. Sometimes one of us pops up on the page and tells you something you may not know about the islands.', hjaelp: ['You can also visit us in ', 'our game world', '.'], mere: 'Tell me something', spil: 'To the game world', luk: 'Close', til: 'Another', vaek: 'Go away', farvel: 'Bye', smutter: ['I have to run now.', 'We have to run now.'], fakta: [
      ['In 1524 the king ordered the farmers on Askø to plant fruit trees. 500 years later, people still grow apples here.', 'Lex, Askø'],
      ['Lolland is one of the municipalities in Denmark with the least rain, and it gets more sun than the country as a whole.', 'Trap Danmark'],
      ['Until 1868 the sea reached almost all the way up to Askø Church. The meadow there today used to be a cove.', 'Det tabte land'],
      ['The first causeway to Lilleø was built of boulders so uneven that they broke the cart wheels.', 'Lex, Lilleø'],
      ['During the storm surge of 1872, people on Askø took refuge in their lofts and up in the church tower.', 'Det tabte land'],
      ['The highest point on Askø is only 4 to 5 metres above the sea.', 'Lex, Askø'],
      ['One of the oldest boats in Denmark was found off Askø in 2014. It is about 6,500 years old.', 'Vikingeskibsmuseet', 'Lex'],
      ['The two shelters by the old school are called Askepot (Cinderella) and Lillepot.', 'Book en shelter'],
      ['In the old days, cows were sailed over to Lilleø to graze.', 'Achton Friis'],
      ['Lilleø still has trees with old Danish apple varieties such as Guldborg and Rød Ananas, which you can hardly find in shops.', 'Lex, Lilleø'],
      ['In 1784 people in Askø Church waited in vain for the priest’s farewell sermon. He had already sailed away.', 'Niels Stenfeldt, 1931'],
      ['Inside Askø Church, a ship is painted directly on the wall. It dates from some time between 1620 and 1750.', 'Lex, Askø Kirke'],
      ['Askø probably means “the island with ash trees”.', 'Lex, Askø'],
      ['In 1231 the king had a house on Askø. It was probably a hunting lodge.', 'Niels Stenfeldt, 1931'],
      ['Askø got its very own ferry for the first time in 1963. It was bought second-hand in Norway and had room for 10 cars.', 'Askø Nyt, June 2013'],
      ['The shallow water around Lilleø protects the grapevines from frost in spring.', 'Tim Atkin'],
      ['At least three kinds of owl have been seen on Askø: tawny owl, long-eared owl and short-eared owl.', 'Askø Nyt, March 2013'],
      ['Queen Margrethe visited Askø and Lilleø on 31 August 2022.', 'The Danish Royal House, with photos'],
      ['In the 1950s the children on Askø only went to school every other day, because the older and younger ones took turns.', 'Mie Lobedanz'] ] },
    de: { sig: 'Schon gewusst?', kilde: 'Quelle', hvem: 'Wer sind wir?', navn: 'Wir sind Askør und Lilleør', om: 'Wir wohnen zusammen in den Apfelplantagen auf Lilleø. Manchmal taucht einer von uns auf der Seite auf und erzählt etwas, das du vielleicht noch nicht über die Inseln wusstest.', hjaelp: ['Du kannst uns auch in ', 'unserer Spielwelt', ' besuchen.'], mere: 'Erzähl mir etwas', spil: 'Spielwelt', luk: 'Schließen', til: 'Noch eins', vaek: 'Geh weg', farvel: 'Tschüss', smutter: ['Jetzt muss ich weiter.', 'Jetzt müssen wir weiter.'], fakta: [
      ['1524 wies der König die Bauern auf Askø an, Obstbäume zu pflanzen. 500 Jahre später werden hier immer noch Äpfel angebaut.', 'Lex, Askø'],
      ['Lolland gehört zu den Kommunen Dänemarks mit dem wenigsten Regen, und die Sonne scheint hier mehr als im Landesdurchschnitt.', 'Trap Danmark'],
      ['Bis 1868 reichte das Meer fast bis an die Kirche von Askø. Die Wiese, die heute dort liegt, war eine Bucht.', 'Det tabte land'],
      ['Der erste Damm nach Lilleø bestand aus so unebenen Feldsteinen, dass die Wagenräder daran zerbrachen.', 'Lex, Lilleø'],
      ['Bei der Sturmflut von 1872 flüchteten die Leute auf Askø auf die Dachböden und in den Kirchturm.', 'Det tabte land'],
      ['Der höchste Punkt von Askø liegt nur 4 bis 5 Meter über dem Meer.', 'Lex, Askø'],
      ['Eines der ältesten Boote Dänemarks wurde 2014 bei Askø gefunden. Es ist etwa 6.500 Jahre alt.', 'Vikingeskibsmuseet', 'Lex'],
      ['Die beiden Shelter an der alten Schule heißen Askepot (Aschenputtel) und Lillepot.', 'Book en shelter'],
      ['Früher wurden die Kühe mit dem Boot zum Grasen nach Lilleø gebracht.', 'Achton Friis'],
      ['Auf Lilleø stehen noch Bäume mit alten dänischen Apfelsorten wie Guldborg und Rød Ananas, die man kaum noch kaufen kann.', 'Lex, Lilleø'],
      ['1784 warteten die Leute in der Kirche von Askø vergeblich auf die Abschiedspredigt des Pfarrers. Er war schon weggesegelt.', 'Niels Stenfeldt, 1931'],
      ['In der Kirche von Askø ist ein Schiff direkt auf die Wand gemalt. Es stammt aus der Zeit zwischen 1620 und 1750.', 'Lex, Askø Kirke'],
      ['Askø bedeutet vermutlich „die Insel mit den Eschen“.', 'Lex, Askø'],
      ['1231 hatte der König ein Haus auf Askø. Es war wahrscheinlich eine Jagdhütte.', 'Niels Stenfeldt, 1931'],
      ['1963 bekam Askø seine erste eigene Fähre. Sie war gebraucht in Norwegen gekauft und hatte Platz für 10 Autos.', 'Askø Nyt, Juni 2013'],
      ['Das flache Wasser um Lilleø schützt die Weinreben im Frühling vor Frost.', 'Tim Atkin'],
      ['Auf Askø wurden mindestens drei Eulenarten gesehen: Waldkauz, Waldohreule und Sumpfohreule.', 'Askø Nyt, März 2013'],
      ['Königin Margrethe besuchte Askø und Lilleø am 31. August 2022.', 'Dänisches Königshaus, mit Fotos'],
      ['In den 1950er-Jahren gingen die Kinder auf Askø nur jeden zweiten Tag zur Schule, weil die Großen und die Kleinen sich abwechselten.', 'Mie Lobedanz'] ] }
  };
  const t = T[(document.documentElement.lang || 'da').slice(0, 2)] || T.da;

  const stil = document.createElement('style');
  stil.textContent = `
.maskot{position:relative;height:0;z-index:2;font-family:'Source Sans 3',system-ui,sans-serif;color:#1B2A2E}
.maskot-plads{position:absolute;bottom:0;width:68px;height:44px;visibility:hidden}
.maskot.op .maskot-plads,.maskot.ned .maskot-plads{visibility:visible}
.maskot button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer}
.maskot button:focus-visible{outline:2px solid #3F6A4C;outline-offset:2px;border-radius:4px}
.maskot svg{display:block}
.maskot-ude{position:absolute;inset:-8px -4px 0;overflow:hidden}
.maskot-fig{position:absolute;left:4px;bottom:-1px;transform:translateY(105%)}
.maskot img{display:block;max-width:none;width:100%;height:auto}
.maskot-fig{width:68px;height:44px}
.maskot-hoved{display:block;position:relative;transform-origin:50% 100%}
.maskot-hoved img{position:relative}
.maskot-hoved .lag{position:absolute;left:32.310%;top:63.380%;width:33.450%}
.maskot-hoved .laag{transform:translateY(-41%)}
.maskot-hoved .blad{position:absolute;left:4.540%;top:0;width:40.820%;transform-origin:98.900% 49.700%}
.maskot-haand{position:absolute;top:39.500px;pointer-events:none;transform:translateY(52%);clip-path:inset(0 0 100% 0)}
.maskot .v{left:0;width:15.600px}.maskot .h{right:.6px;width:14.800px}
.maskot .maskot-sig{position:absolute;right:74px;bottom:4px;white-space:nowrap;font-size:14px;line-height:20px;opacity:0;transition:opacity .25s;pointer-events:none;color:#1B2A2E}
.maskot-sig::after{content:"";position:absolute;inset:-12px -4px -8px -8px}
.maskot.klar .maskot-sig{opacity:1;transition-duration:.6s;pointer-events:auto}
.maskot.aaben .maskot-sig{opacity:0;pointer-events:none}
.maskot .li,.maskot .li .maskot-fig{width:62px}
.li .maskot-hoved .lag{left:33.740%;top:62.680%;width:36.585%}
.li .maskot-hoved .laag{transform:translateY(-44%)}
.li .maskot-hoved .blad{left:4.472%;top:-1.440%;width:41.463%;transform-origin:98% 40.400%}
.maskot .li .v{left:2.260px;top:40.770px;width:16px}.maskot .li .h{right:1.170px;top:41.400px;width:12.850px}
.maskot .li .maskot-sig{right:68px}
.maskot.op .maskot-haand{animation:mk-haand .8s var(--d,0s) both}
.maskot.op .maskot-fig{animation:mk-hoved 3.4s calc(1.45s + var(--d,0s)) both}
.maskot.op .maskot-hoved{animation:mk-nik 7s calc(5.2s + var(--d,0s)) ease-in-out infinite}
.maskot.op .laag{animation:mk-blink 3.9s calc(2.1s + var(--d,0s)*1.6) infinite}
.maskot.op .blad{animation:mk-blad 2.8s calc(1.45s + var(--d,0s)) ease-in-out infinite}
.maskot.op .pupil{animation:mk-kig 10s calc(1.45s + var(--d,0s)) both infinite}
.maskot.op .maskot-haand.h{animation:mk-haand .8s calc(.45s + var(--d,0s)) both,mk-tromme 6.5s calc(5.4s + var(--d,0s)) infinite}
.maskot.foelg .pupil{animation:none;transform:translate(var(--x,-4%),var(--y,0));transition:transform .18s ease-out}
.maskot.ned .maskot-fig{animation:mk-dyk .55s ease-in both}
.maskot.ned .maskot-haand{animation:mk-haand .5s .7s reverse both}
.maskot.ned .v{animation-delay:.95s}
@keyframes mk-haand{0%{transform:translateY(52%);clip-path:inset(0 0 100% 0);animation-timing-function:ease-out}60%{transform:translateY(-48%);clip-path:inset(0)}100%{transform:none;clip-path:inset(0)}}
@keyframes mk-hoved{0%{transform:translateY(105%)}22%,68%{transform:translateY(13%);animation-timing-function:cubic-bezier(.3,.7,.3,1)}100%{transform:none}}
/* Øjnene: først rundt, mens den kun lige kigger op, så hen på "Vidste du?", så lidt op og rundt igen */
@keyframes mk-kig{0%,8%{transform:none}10%,16%{transform:translate(-8%,1%)}18%,23%{transform:none}25%,34%{transform:translate(-4%,-1%)}37%,58%{transform:translate(-8.500%,1.500%)}60%,72%{transform:translate(-4%,0)}74%,84%{transform:translate(-3%,-3.500%)}86%,100%{transform:none}}
@keyframes mk-blink{0%,4.500%,100%{transform:translateY(-41%)}1.500%,3%{transform:none}}
@keyframes mk-blad{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(4deg)}}
@keyframes mk-nik{0%,20%,60%,100%{transform:none}28%,45%{transform:rotate(-2deg)}52%{transform:rotate(1.200deg)}}
@keyframes mk-tromme{0%,8%,100%{transform:none}2%,6%{transform:translateY(-14%)}4%{transform:none}}
@keyframes mk-dyk{from{transform:none}to{transform:translateY(105%)}}
.maskot-kort{position:absolute;right:0;bottom:52px;box-sizing:border-box;width:236px;padding:11px 14px 2px;background:#FBF8F1;border-radius:10px;box-shadow:0 3px 14px rgba(20,41,60,.18)}
.maskot-kort[hidden]{display:none}
.maskot-kort p{margin:0;max-width:none;font-size:15px;line-height:1.4;color:inherit}
.maskot-kort div{display:flex;justify-content:space-between}
.maskot .maskot-kort button{min-height:40px;font-size:14px;font-weight:600;color:#4A5A5E}
.maskot .maskot-kort button:first-child{color:#B23425}
/* Forsiden: over linjen i menuen */
.maskot-top{position:absolute;bottom:0}
.maskot-top .maskot-fig{bottom:-3px}
.maskot-par{position:absolute;left:0;bottom:0;width:110px;height:0;transform-origin:0 100%}
.maskot-par .maskot-plads{left:0}
.maskot-par .li{left:48px;--d:.7s}
.maskot-top.igen .li{--d:.14s}
.maskot.maskot-top .maskot-sig{right:auto;left:0;width:100%;text-align:center;bottom:-28px}
.maskot.maskot-top .maskot-sig:hover{color:#B23425}
.maskot-top.igen .maskot-fig{animation:mk-op .45s calc(.12s + var(--d,0s)) ease-out both}
.maskot-top.igen .maskot-haand{animation-duration:.4s!important;animation-delay:var(--d,0s)!important}
.maskot-top.igen .maskot-haand.h{animation:mk-haand .4s var(--d,0s) both}
.maskot-top.ned .maskot-fig{animation-duration:.2s;animation-timing-function:cubic-bezier(.2,.6,.5,1)}
.maskot-top.ned .maskot-haand{animation:mk-haand .2s .1s reverse both}
.maskot-top.ned .li .maskot-fig{animation-delay:.09s}
.maskot-top.ned .li .maskot-haand{animation-delay:.17s}
/* De ser færgen komme og dukker sig, så den sejler hen over dem */
.maskot-top.ser .pupil{animation:none!important;transform:translate(-9%,1.500%);transition:transform .2s}
.maskot.maskot-top.ser .maskot-sig{opacity:0;transition:none;pointer-events:none}
@keyframes mk-op{from{transform:translateY(105%)}to{transform:none}}
.askoer{position:absolute;top:calc(100% + 14px);box-sizing:border-box;width:572px;min-height:252px;padding:26px 24px 12px 262px;background:#FBF8F1;border-radius:12px;box-shadow:0 10px 34px rgba(20,41,60,.2);font-family:'Source Sans 3',system-ui,sans-serif;color:#1B2A2E;display:flex;flex-direction:column;animation:ak-ind .3s ease-out}
.askoer[hidden]{display:none}
.askoer img{position:absolute;left:18px;bottom:16px;width:120px;height:auto;transform-origin:50% 100%;animation:ak-hop .55s .08s cubic-bezier(.3,1.3,.5,1) both}
.askoer img+img{left:134px;width:113px;animation-delay:.2s}
.askoer h2{margin:0 0 8px;font-size:21px;line-height:1.2;font-weight:600;letter-spacing:-.01em}
.askoer p{margin:0 0 6px;text-wrap:balance;font-size:16px;line-height:1.45;color:inherit;max-width:none}
.askoer div{display:flex;flex-wrap:wrap;gap:0 20px;margin-top:auto}
.askoer p a{color:#B23425;text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.askoer :is(button,div a){display:inline-flex;align-items:center;text-decoration:none;font:inherit;min-height:40px;padding:0;border:0;background:none;cursor:pointer;font-size:15px;font-weight:600;color:#4A5A5E;white-space:nowrap}
.askoer button[hidden]{display:none}
.askoer :is(button:first-child,div a){color:#B23425}
.askoer :is(button,a):hover{text-decoration:underline;text-underline-offset:3px}
.askoer :is(button,a):focus-visible{outline:2px solid #3F6A4C;outline-offset:2px;border-radius:4px}
@keyframes ak-ind{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
@keyframes ak-hop{from{opacity:0;transform:translateY(26px) scale(.94)}to{opacity:1;transform:none}}
/* Kilden under hver "Vidste du?" */
.maskot-kilde{display:block;margin-top:4px;font-size:13px;line-height:1.4;color:#4A5A5E}
:is(.maskot-kort,.askoer) .maskot-kilde a{display:inline-block;padding:4px 0;color:inherit;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}
:is(.maskot-kort,.askoer) .maskot-kilde a:hover{color:#B23425}
.maskot-kort a:focus-visible{outline:2px solid #3F6A4C;outline-offset:2px;border-radius:4px}
.maskot-farvel{display:block;margin-top:6px;color:#4A5A5E}
@media(prefers-reduced-motion:reduce){.askoer,.askoer img{animation:none}}
@media print{.askoer{display:none}}
.maskot.moerk .maskot-sig{color:#F3EDE0}
.maskot.maskot-fri{position:absolute;width:0;height:0}
.maskot-fri .maskot-plads{left:-34px;transform-origin:50% 100%!important;rotate:var(--drej,0deg)}
.maskot-fri .maskot-plads.li{left:-31px}
.maskot.maskot-fri .maskot-sig{right:42px;font-size:14px;line-height:20px}
.maskot-fri.haeng .maskot-sig{right:auto;left:42px;bottom:auto;top:4px}
.maskot-fri.ud-h .maskot-sig{right:auto;left:52px;bottom:-10px}
.maskot-fri.ud-v .maskot-sig{right:52px;bottom:-10px}
/* Ved skærmens side er der intet at holde i, og hænderne ville gøre siden bredere */
.maskot-fri.skaerm .maskot-haand{display:none}
.maskot-fri .maskot-kort{right:auto;bottom:auto;transform:none!important;z-index:1}
@media(prefers-reduced-motion:reduce){.maskot *{animation:none!important}.maskot.op :is(.maskot-fig,.maskot-haand){transform:none;clip-path:none}}
@media(max-width:699px){
.maskot.maskot-fri .maskot-sig{right:34px}.maskot.maskot-fri.haeng .maskot-sig{right:auto;left:34px}
.maskot.maskot-fri.ud-h .maskot-sig{right:auto;left:46px}.maskot.maskot-fri.ud-v .maskot-sig{right:46px}
/* Mindre på telefon; replik og kort beholder læsbar størrelse */
.maskot:not(.maskot-top) .maskot-plads{transform:scale(.78);transform-origin:100% 100%}
.maskot:not(.maskot-top) .maskot-sig{font-size:17px;line-height:24px}
.maskot-kort{transform:scale(1.282);transform-origin:100% 100%}
body.menu-aaben :is(.maskot-top,.askoer){display:none}
.maskot.maskot-top .maskot-sig{font-size:13px;left:-20px;right:-20px;width:auto;bottom:-24px}
.maskot-top .maskot-sig::after{inset:-30px 2px -6px}
.askoer{left:12px;right:12px;width:auto;min-height:0;padding:20px 20px 8px 168px}
.askoer img{width:72px;left:14px;bottom:64px}.askoer img+img{width:68px;left:86px}.askoer div{margin:6px 0 0 -148px;padding-top:4px;gap:0 24px}.askoer h2{font-size:19px}}
@media print{.maskot{display:none}}`;

  const sti = document.currentScript.src.replace(/maskot\.js.*/, 'images/maskot/');
  const billede = (navn, klasse = '') => `<img class="${klasse}" src="${sti}${navn}.webp?v=3" alt="" decoding="async">`;

  const f = t.fakta.map(([tekst, ...navne], i) => ({ tekst, navne, links: KILDER[i] }));
  for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; }
  let nr = 0;
  const fortael = p => {
    const { tekst, navne, links } = f[nr++ % f.length], k = document.createElement('span');
    k.className = 'maskot-kilde'; k.append(t.kilde + ': ');
    navne.forEach((navn, i) => {
      const a = document.createElement('a');
      a.href = links[i]; a.textContent = navn;
      if (i) k.append(', ');
      k.append(a);
    });
    p.replaceChildren(tekst, k);
  };
  // Højst to "Vidste du?" ad gangen (Lucas' ønske). Efter den anden siger de farvel og går selv efter 12 sekunder,
  // lidt senere, hvis musen stadig er på kortet
  const MEST = 2;
  const farvel = (kort, tekst, flere, luk, begge, gaa) => {
    const s = document.createElement('span');
    s.className = 'maskot-farvel'; s.textContent = t.smutter[begge ? 1 : 0];
    tekst.append(s);
    const fokus = document.activeElement === flere;
    flere.hidden = true; luk.textContent = t.farvel;
    if (fokus) luk.focus({ preventScroll: true, focusVisible: false });
    let n = 0;
    const proev = () => {
      if (kort.hidden || !kort.isConnected) return;
      if (n++ < 6 && matchMedia('(hover:hover)').matches && kort.matches(':hover')) return setTimeout(proev, 3000);
      gaa();
    };
    setTimeout(proev, 12000);
  };

  // Hovedet over en kant, med hænderne foran. Lilleørs billeder begynder med li-
  const plads = (li, replik, mere = '') => `<div class="maskot-plads${li ? ' li' : ''}"><div class="maskot-ude"><button type="button" class="maskot-fig" aria-label="${replik}"><span class="maskot-hoved">${billede((li ? 'li-' : '') + 'oejne', 'lag')}${billede((li ? 'li-' : '') + 'pupil', 'lag pupil')}${billede((li ? 'li-' : '') + 'laag', 'lag laag')}${billede((li ? 'li-' : '') + 'hoved')}${billede((li ? 'li-' : '') + 'blad', 'blad')}</span></button></div>
    <span class="maskot-haand v">${billede((li ? 'li-' : '') + 'haand-v')}</span><span class="maskot-haand h">${billede((li ? 'li-' : '') + 'haand-h')}</span>${mere}</div>`;
  const replikKnap = replik => `<button type="button" class="maskot-sig">${replik}</button>`;
  const figur = (navn, indhold) => {
    const el = document.createElement('aside');
    el.className = 'maskot';
    el.setAttribute('aria-label', navn);
    el.innerHTML = indhold;
    return el;
  };
  const indlaest = el => [...el.querySelectorAll('img')].every(i => i.complete && i.naturalWidth);

  // Med mus følger øjnene markøren, når den bevæger sig
  const foelgMus = el => {
    let hvil;
    const mus = e => {
      if (e.pointerType !== 'mouse' || !el.classList.contains('klar')) return;
      for (const en of el.querySelectorAll('.maskot-plads')) {
        const r = en.getBoundingClientRect(), x = e.clientX - r.left - r.width * .5, y = e.clientY - r.top - r.height * .8, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 90), v = -(el.drej || 0) * Math.PI / 180, lx = x * Math.cos(v) - y * Math.sin(v), ly = x * Math.sin(v) + y * Math.cos(v);
        en.style.setProperty('--x', -4.200 + 4.300 * k * lx / d + '%');
        en.style.setProperty('--y', 3.500 * k * ly / d + '%');
      }
      el.classList.add('foelg');
      clearTimeout(hvil); hvil = setTimeout(() => el.classList.remove('foelg'), 2500);
    };
    addEventListener('pointermove', mus, { passive: true });
    return () => removeEventListener('pointermove', mus);
  };

  document.head.appendChild(stil);
  const start = () => {
    if (forside) toppen();
    if (besoeg) bunden();
    if (bund) undervejs();
  };
  // Ligger julegaven (gave.js) over siden, venter de, til den er pakket op
  if (document.querySelector('.gave')) document.addEventListener('gave-aabnet', start, { once: true });
  else start();

  // Er der tekst, billeder eller knapper i feltet?
  function tomt(a, el){
    const rammer = q => q.width && q.left < a.r && q.right > a.l && q.top < a.b && q.bottom > a.o;
    const set = new Set();
    for (let x = a.l; x < a.r; x += 12) for (let y = a.o; y <= a.b; y += 9)
      for (const e of document.elementsFromPoint(x, y)) if (!el || !el.contains(e)) set.add(e);
    for (const e of set) {
      if (e !== document.body && e !== document.documentElement && getComputedStyle(e).backgroundImage.includes('url(')) return false;
      if (e.matches('input,select,textarea,img,video,picture,iframe,.info-modal,.lightbox,.mobilmenu')) return false;
      // Knapper med bund eller kant må ikke dækkes; ved rene tekstlinks er det teksten, der tæller
      if (e.matches('a,button,summary,label')) { const c = getComputedStyle(e); if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(c.borderTopWidth)) return false; }
      if (e.closest('svg') && !e.closest('.gren')) return false;
      for (const n of e.childNodes) if (n.nodeType === 3 && n.data.trim()) {
        const o = document.createRange(); o.selectNodeContents(n);
        if ([...o.getClientRects()].some(rammer)) return false;
      }
    }
    return true;
  }

  // Forsiden: Askør og Lilleør kigger over færgens linje øverst til venstre, så længe siden er rullet helt op
  function toppen(){
    const el = figur('Askør og Lilleør', `<div class="maskot-par">${plads(false, t.hvem)}${plads(true, t.hvem)}</div>${replikKnap(t.hvem)}`);
    const par = el.firstChild, sig = el.querySelector('.maskot-sig'), [fig, fig2] = el.querySelectorAll('.maskot-fig');
    el.classList.add('maskot-top');
    const kort = document.createElement('section');
    kort.className = 'askoer'; kort.hidden = true;
    kort.setAttribute('aria-label', 'Askør og Lilleør');
    kort.innerHTML = `<img src="${sti}askoer.webp?v=2" alt="" width="360" height="668" loading="lazy" decoding="async"><img src="${sti}lilleoer.webp?v=2" alt="" width="340" height="628" loading="lazy" decoding="async"><h2></h2><p aria-live="polite"></p><div><button type="button"></button><a href="univers.html">${t.spil}</a><button type="button">${t.luk}</button></div>`;
    const navn = kort.querySelector('h2'), tekst = kort.querySelector('p'), [mere, luk] = kort.querySelectorAll('button');
    menu.append(el, kort);
    const overfart = document.querySelector('.overfart'), faerge = overfart && overfart.querySelector('.k-faerge');

    // Midt mellem sprogknappen og det næste punkt i menuen (på engelsk og tysk gør styles.css plads ved at rykke
    // sprogknappen mod venstre). Er der alligevel for smalt, så lige til venstre for sprogknappen, lidt mindre hvis nødvendigt
    const BRED = 110;
    function findPlads(){
      // Telefon: ganske små, midt mellem navnet og sprogknappen
      if (innerWidth < 700) {
        const l = menu.querySelector('.brand').getBoundingClientRect().right, h = menu.querySelector('.nav-hoejre').getBoundingClientRect().left, k = Math.max(.44, Math.min(.48, (h - l - 8) / BRED));
        // Er der ikke plads mellem navnet og knapperne (de fleste telefoner, efter søgeknappen kom til), står de helt henne
        // ved knapperne og rækker ind under slutningen af navnet, hvor der er luft ned til linjen
        el.style.left = Math.min((l + h - BRED * k) / 2, h - 10 - BRED * k) + 'px';
        el.style.width = BRED * k + 'px';
        par.style.transform = `scale(${k})`;
        kort.style.left = '';
        return true;
      }
      if (innerWidth < 1101) return false; // her har menuen ingen linje i toppen
      const ting = [...menu.querySelectorAll('.nav-inner a,.nav-inner button')].map(e => e.getBoundingClientRect()).filter(r => r.width).sort((a, b) => a.left - b.left);
      const kant = ting[0].left, slut = ting.filter(r => r.left < ting[0].right).reduce((m, r) => Math.max(m, r.right), 0), naeste = ting.find(r => r.left >= slut);
      // Er der lidt for smalt, bliver de en smule mindre (ned til 80 %) frem for at flytte helt ud til siden
      let k = naeste ? Math.min(1, (naeste.left - slut - 20) / BRED) : 0, x = naeste ? (slut + naeste.left - BRED * k) / 2 : 0;
      if (k < .8) {
        k = Math.min(1, (kant - 44 - 14) / BRED); x = kant - 6 - BRED * k;
        if (k < .72) return false;
      }
      el.style.left = x + 'px';
      el.style.width = BRED * k + 'px';
      par.style.transform = `scale(${k})`;
      kort.style.left = Math.max(16, x - 40) + 'px';
      return true;
    }

    let set = false, oppe = 0, dukket = false, sidst = 0, fortalt = 0, ur, vent;
    const op = () => {
      if (fortalt >= MEST || !indlaest(el) || !findPlads()) return; // har de fortalt to ting, er de gået for denne gang
      clearTimeout(ur);
      el.classList.remove('ned', 'ser'); el.classList.add('op'); el.classList.toggle('igen', set);
      ur = setTimeout(() => { el.classList.add('klar'); }, set ? 350 : 3600);
      oppe = Date.now() + (set ? 400 : 2700);
      set = true;
    };
    const ned = () => {
      if (!el.classList.contains('op')) return;
      clearTimeout(ur);
      el.classList.remove('op', 'klar', 'igen', 'foelg'); el.classList.add('ned');
      ur = setTimeout(() => { el.classList.remove('ned'); rul(); }, 450);
    };
    // Færgen er lige ved dem: de dukker sig, og den sejler hen over
    const duk = () => { dukket = true; ned(); };
    const rul = () => {
      if (scrollY > 60) kort.hidden = true;
      if (scrollY < 8) {
        // Holder færgen lige ved siden af dem (smalle skærme), er der ikke tid til at vente
        if (scrollY > 0 && faerge && el.classList.contains('klar') && fig.getBoundingClientRect().left - faerge.getBoundingClientRect().right < 40) return duk();
        el.classList.remove('ser');
        if (!set || !kort.hidden || el.matches('.op,.ned')) return;
        if (!dukket) return op();
        // Har de dukket sig, skal man være helt oppe, og så venter de lidt, før de tør kigge op igen
        if (scrollY < 1 && !vent) vent = setTimeout(() => { vent = 0; dukket = false; rul(); }, 1500);
        return;
      }
      clearTimeout(vent); vent = 0;
      if (!el.classList.contains('op')) return;
      if (!el.classList.contains('ser') && faerge) sidst = faerge.getBoundingClientRect().right;
      if (!faerge || Date.now() < oppe) return ned();
      el.classList.add('ser');
      // Jo hurtigere færgen sejler, jo før skal de ned
      const snude = faerge.getBoundingClientRect().right, fart = Math.max(0, snude - sidst);
      sidst = snude;
      if (snude + 16 + Math.min(120, fart * 9) > fig.getBoundingClientRect().left) duk();
    };
    const lukKort = () => { if (!kort.hidden) { kort.hidden = true; if (scrollY < 8) op(); } };
    const visKort = () => {
      navn.textContent = t.navn; tekst.innerHTML = `${t.om} ${t.hjaelp[0]}<a href="univers.html">${t.hjaelp[1]}</a>${t.hjaelp[2]}`; mere.textContent = t.mere;
      kort.hidden = false; ned();
      mere.focus({ preventScroll: true, focusVisible: false });
    };
    sig.onclick = fig.onclick = fig2.onclick = visKort;
    mere.onclick = () => {
      navn.textContent = t.sig; fortael(tekst); mere.textContent = t.til;
      if (++fortalt >= MEST) farvel(kort, tekst, mere, luk, true, lukKort);
    };
    luk.onclick = lukKort;
    addEventListener('keydown', e => { if (e.key === 'Escape') lukKort(); });
    document.addEventListener('pointerdown', e => { if (!kort.contains(e.target)) lukKort(); });
    addEventListener('scroll', () => requestAnimationFrame(rul), { passive: true });
    addEventListener('resize', () => { if (!findPlads()) ned(); });
    foelgMus(el);
    const start = setInterval(() => {
      if (document.hidden || !indlaest(el)) return;
      clearInterval(start);
      if (scrollY < 8) op(); else set = true;
    }, 1200);
  }

  function bunden(){
  // Askør eller Lilleør, aldrig begge
  const valg = new URLSearchParams(location.search).get('maskot'), li = valg === 'lilleoer' || (valg !== 'askoer' && Math.random() < .5);
  const el = figur(li ? 'Lilleør' : 'Askør', plads(li, t.sig, replikKnap(t.sig)));
  el.firstChild.insertAdjacentHTML('beforeend', `<div class="maskot-kort" hidden><p aria-live="polite"></p><div><button type="button">${t.til}</button><button type="button">${t.vaek}</button></div></div>`);
  const streg = innerWidth < 700 && bund.querySelector('.foot-bund'), kant = streg || bund;
  if (streg) el.classList.add('moerk');
  const staa = el.firstChild, kort = el.querySelector('.maskot-kort'), tekst = kort.querySelector('p');
  const [til, vaek] = kort.querySelectorAll('button'), sig = el.querySelector('.maskot-sig'), fig = el.querySelector('.maskot-fig');

  // Er der tekst, billeder eller knapper lige over kanten, hvor den vil op?
  function frit(){
    const r = staa.getBoundingClientRect();
    return [{ l: r.left - 4, r: r.right + 2, o: r.top + 3, b: r.bottom - 1 }, { l: r.right - 178, r: r.left - 4, o: r.bottom - 28, b: r.bottom - 1 }].every(a => tomt(a, el));
  }
  // Helst til højre i sidens bredde, ellers længere mod venstre
  function findPlads(){
    if (streg) { staa.style.right = '0px'; return frit(); }
    const w = bund.querySelector('.wrap'), c = w && getComputedStyle(w), r = w ? w.getBoundingClientRect() : bund.getBoundingClientRect();
    const h = Math.max(16, document.documentElement.clientWidth - r.right + (c ? parseFloat(c.paddingRight) : 0));
    for (const ekstra of [0, r.width * .3, r.width * .52]) {
      if (r.width - ekstra < 250) break;
      staa.style.right = h + ekstra + 'px';
      if (frit()) return true;
    }
    return false;
  }

  let rullet = 0, fremme = 0, ur;
  let fortalt = 0;
  const vis = fokus => {
    fortael(tekst);
    kort.hidden = false; el.classList.add('aaben');
    if (fokus) til.focus({ preventScroll: true });
    if (++fortalt >= MEST) farvel(kort, tekst, til, vaek, false, slut);
  };
  const slut = () => {
    clearInterval(ur);
    removeEventListener('scroll', rul); removeEventListener('keydown', esc); slipMus();
    kort.hidden = true;
    el.classList.remove('op', 'klar'); el.classList.add('ned');
    setTimeout(() => el.remove(), 1500);
  };
  const rul = () => { rullet = Date.now(); };
  const esc = e => { if (e.key === 'Escape' && fremme) slut(); };
  sig.onclick = fig.onclick = e => { if (kort.hidden) vis(e.detail === 0); };
  til.onclick = () => vis(false);
  vaek.onclick = slut;

  const TRIN = 250;
  function kig(){
    if (document.hidden) return;
    const y = kant.getBoundingClientRect().top, ses = y > 110 && y < innerHeight - 24;
    if (!fremme) {
      if (!indlaest(el)) return;
      if (!ses || Date.now() - rullet < 250 || !findPlads()) return;
      fremme = 1; el.classList.add('op');
      setTimeout(() => { if (el.classList.contains('op')) el.classList.add('klar'); }, 4700);
      return;
    }
    if (!ses && (y > innerHeight || y < 0)) return slut();
    if (el.classList.contains('aaben') || el.matches(':hover,:focus-within')) return;
    fremme += TRIN;
    if (fremme > 16000) slut();
  }

  kant.before(el);
  addEventListener('scroll', rul, { passive: true }); addEventListener('keydown', esc);
  const slipMus = foelgMus(el);
  ur = setInterval(kig, TRIN);
  }

  // Undervejs på siden: et tilfældigt sted, hvor der er en kant at holde fast i og tomt ved siden af
  function undervejs(){
    const lille = innerWidth < 700, S = lille ? .78 : 1, HALV = 34 * S, HOEJ = 46 * S, SIG = 96;
    const vist = new Set();
    let el, spor, drift, tid = 0, proevet = 0, naeste = proeve ? 500 : videre ? 20000 : 60000, rullet = Date.now(), stille = Date.now(), sted = scrollY, fremme = 0, antal = 0, slipMus;

    const fast = e => { for (; e && e !== document.body; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return true; return false; };
    const kanter = () => [...document.querySelectorAll('body img, body section, body article, body div, body figure, body aside')].filter(e => {
      const q = e.getBoundingClientRect();
      if (q.width < 200 || q.height < 110 || q.bottom < 130 || q.top > innerHeight - 60 || vist.has(e)) return false;
      if (e.closest('nav,footer,.maskot,.askoer,.gave,.julemand,[role=dialog],[aria-hidden=true]')) return false;
      if (!e.matches('img')) {
        const c = getComputedStyle(e);
        if (c.backgroundColor === 'rgba(0, 0, 0, 0)' && !c.backgroundImage.includes('url(')) return false;
      }
      return !fast(e);
    });
    // Er kanten synlig netop her? Lige indenfor skal man ramme elementet, lige udenfor noget andet
    const kant = (e, ix, iy, ux, uy) => {
      const inde = document.elementFromPoint(ix, iy), ude = document.elementFromPoint(ux, uy);
      return inde && ude && (inde === e || e.contains(inde) || (e.matches('img') && inde.contains(e) && !inde.matches('section,body,main'))) && ude !== e && !e.contains(ude);
    };
    // Det felt, man ser bagved (hele figuren skal være på samme bund)
    const bag = (x, y) => document.elementsFromPoint(x, y).find(e => { const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g); return m && (m.length < 4 || +m[3] > .03); });
    const lys = (x, y) => {
      for (const e of document.elementsFromPoint(x, y)) {
        const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
        if (m && (m.length < 4 || +m[3] > .5)) return (+m[0] * 3 + +m[1] * 6 + +m[2]) / 10;
      }
      return 255;
    };
    const ens = f => { const alle = f.flatMap(a => [bag(a.l, a.o), bag(a.r, a.o), bag(a.l, a.b), bag(a.r, a.b)]); return alle.every(e => e === alle[0]); };
    function find(){
      // Aldrig hen over forsidens luftfoto, og heller ikke hængende i dets underkant (Lucas' ønske). Billedet fanger ikke klik, så tomt() ser det ikke
      const top = document.querySelector('.h-forside'), topBund = top ? top.getBoundingClientRect().bottom + 12 : -1e4;
      const fri = m => m.felt.every(a => a.o > topBund);
      const mulige = [], B = document.documentElement.clientWidth, H = innerHeight;
      for (const e of kanter()) {
        const q = e.getBoundingClientRect(), l = Math.max(q.left, 0) + 18 + HALV, h = Math.min(q.right, B) - 18 - HALV;
        for (let n = 0; n < 5 && h > l; n++) {
          const x = l + Math.random() * (h - l);
          if (q.bottom > 150 && q.bottom < H - 190 && x + HALV + SIG < B - 6) mulige.push({ e, slags: 'haeng', drej: 180, x, y: q.bottom, felt: [{ l: x - HALV - 4, r: x + HALV + 4, o: q.bottom + 2, b: q.bottom + HOEJ + 4 }, { l: x + HALV, r: x + HALV + SIG, o: q.bottom + 3, b: q.bottom + 27 }], prik: [x, q.bottom - 4, x, q.bottom + 4] });
          if (q.top > 300 && q.top < H - 40 && x - HALV - SIG > 6) mulige.push({ e, slags: 'op-over', drej: 0, x, y: q.top, felt: [{ l: x - HALV - 4, r: x + HALV + 4, o: q.top - HOEJ - 4, b: q.top - 2 }, { l: x - HALV - SIG, r: x - HALV, o: q.top - 27, b: q.top - 3 }], prik: [x, q.top + 4, x, q.top - 4] });
        }
        const o = Math.max(q.top, 150) + 18 + HALV, u = Math.min(q.bottom, H - 170) - 18 - HALV;
        if (!lille && u > o) {
          const y = o + Math.random() * (u - o);
          if (q.right + HOEJ + SIG < B - 6) mulige.push({ e, slags: 'ud-h', drej: 90, x: q.right, y, felt: [{ l: q.right + 2, r: q.right + HOEJ + 4, o: y - HALV - 4, b: y + HALV + 4 }, { l: q.right + HOEJ, r: q.right + HOEJ + SIG, o: y - 12, b: y + 12 }], prik: [q.right - 4, y, q.right + 4, y] });
          if (q.left - HOEJ - SIG > 6) mulige.push({ e, slags: 'ud-v', drej: -90, x: q.left, y, felt: [{ l: q.left - HOEJ - 4, r: q.left - 2, o: y - HALV - 4, b: y + HALV + 4 }, { l: q.left - HOEJ - SIG, r: q.left - HOEJ, o: y - 12, b: y + 12 }], prik: [q.left + 4, y, q.left - 4, y] });
        }
      }
      const bland = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } };
      bland(mulige);
      // Med hovedet nedad er sjovest, så det bliver prøvet først
      mulige.sort((a, b) => (b.slags === 'haeng') - (a.slags === 'haeng'));
      if (Math.random() < .4) mulige.reverse();
      const fundet = mulige.filter(fri).slice(0, 60).find(m => kant(m.e, ...m.prik) && ens(m.felt) && m.felt.every(a => tomt(a)));
      if (fundet) return fundet;
      // Er der ingen kant at holde i, kigger de ind fra siden af skærmen
      const side = [];
      for (let y = 150 + HALV; y < H - 170 - HALV; y += 22) for (const v of [0, 1])
        side.push({ e: document.body, skaerm: 1, slags: v ? 'ud-h' : 'ud-v', drej: v ? 90 : -90, x: v ? 0 : B, y,
          felt: v ? [{ l: 1, r: HOEJ + 4, o: y - HALV - 4, b: y + HALV + 4 }, { l: HOEJ, r: HOEJ + SIG, o: y - 12, b: y + 12 }]
            : [{ l: B - HOEJ - 4, r: B - 1, o: y - HALV - 4, b: y + HALV + 4 }, { l: B - HOEJ - SIG, r: B - HOEJ, o: y - 12, b: y + 12 }],
          prik: [0, 0, v ? 4 : B - 4, y] });
      bland(side);
      return side.find(m => fri(m) && ens(m.felt) && m.felt.every(a => tomt(a)));
    }
    const ved = () => { const q = spor.e.getBoundingClientRect(); return { x: spor.skaerm ? spor.x : spor.slags === 'ud-h' ? q.right : spor.slags === 'ud-v' ? q.left : q.left + spor.dx, y: spor.slags === 'haeng' ? q.bottom : spor.slags === 'op-over' ? q.top : q.top + spor.dy }; };
    const saet = () => { const p = ved(), o = drift.getBoundingClientRect(); el.style.left = p.x - o.left + 'px'; el.style.top = p.y - o.top + 'px'; };

    function frem(m){
      const q = m.e.getBoundingClientRect(), li = Math.random() < .5;
      spor = m; m.dx = m.x - q.left; m.dy = m.y - q.top; if (!m.skaerm) vist.add(m.e);
      el = figur(li ? 'Lilleør' : 'Askør', plads(li, t.sig) + replikKnap(t.sig) + `<div class="maskot-kort" hidden><p aria-live="polite"></p><div><button type="button">${t.til}</button><button type="button">${t.vaek}</button></div></div>`);
      el.classList.add('maskot-fri', m.slags);
      if (m.skaerm) el.classList.add('skaerm');
      if (lys(m.prik[2], m.prik[3]) < 120) el.classList.add('moerk');
      el.drej = m.drej; el.style.setProperty('--drej', m.drej + 'deg');
      const kort = el.querySelector('.maskot-kort'), tekst = kort.querySelector('p'), [til, vaek] = kort.querySelectorAll('button');
      let fortalt = 0;
      const vis = () => {
        fortael(tekst); kort.hidden = false; el.classList.add('aaben');
        if (++fortalt >= MEST) farvel(kort, tekst, til, vaek, false, () => vaekIgen());
        // Kortet lægger sig ved siden af hovedet og holder sig inde på skærmen
        const p = ved(), b = kort.offsetWidth, h = kort.offsetHeight, B = document.documentElement.clientWidth;
        const x = m.slags === 'ud-h' ? HOEJ + 10 : m.slags === 'ud-v' ? -HOEJ - 10 - b : -b / 2, y = m.slags === 'haeng' ? HOEJ + 10 : m.slags === 'op-over' ? -HOEJ - 10 - h : -h / 2;
        kort.style.left = Math.min(B - 10 - b, Math.max(10, p.x + x)) - p.x + 'px';
        kort.style.top = y + 'px';
      };
      el.querySelector('.maskot-sig').onclick = el.querySelector('.maskot-fig').onclick = e => { if (kort.hidden) { vis(); if (!e.detail) til.focus({ preventScroll: true }); } };
      til.onclick = vis;
      vaek.onclick = () => { if (fortalt < MEST) antal = 9; vaekIgen(); };
      drift.append(el); saet();
      slipMus = foelgMus(el);
      fremme = 1; antal++;
    }
    function vaekIgen(forbi){
      if (!el) return;
      const g = el, saaLaenge = fremme; el = null; fremme = 0; slipMus();
      g.querySelector('.maskot-kort').hidden = true;
      g.classList.remove('op', 'klar'); g.classList.add('ned');
      setTimeout(() => g.remove(), 1500);
      naeste = tid + (proeve ? 2500 : 240000);
      // Rullede man forbi, før man kunne nå at se dem, tæller det ikke, og de prøver igen om lidt
      if (forbi && antal < 9 && saaLaenge < 7000) { antal--; naeste = tid + 8000; }
      if (antal >= 2) { clearInterval(ur); removeEventListener('scroll', rul); removeEventListener('keydown', esc); }
    }
    // Små ryk på siden tæller stadig som samme sted
    const rul = () => { rullet = Date.now(); if (Math.abs(scrollY - sted) > 200) { sted = scrollY; stille = rullet; } };
    const esc = e => { if (e.key === 'Escape') vaekIgen(); };
    const TRIN = 250;
    function kig(){
      if (document.hidden) return; // tiden tæller kun, mens siden er fremme
      tid += TRIN;
      const andre = document.querySelector('.maskot-top.op,.maskot.op:not(.maskot-fri):not(.maskot-top),.askoer:not([hidden])');
      if (!el) {
        const y = bund.getBoundingClientRect().top;
        if (andre || y < innerHeight || Date.now() - rullet < 700 || (tid < naeste && !(antal === 0 && tid >= proevet && Date.now() - stille >= 20000)) || document.body.classList.contains('menu-aaben')) return;
        const m = find();
        if (m) frem(m); else { proevet = tid + 2000; if (tid >= naeste) naeste = tid + 2000; }
        return;
      }
      if (!el.classList.contains('op')) {
        if (indlaest(el)) { const g = el; g.classList.add('op'); setTimeout(() => { if (g.classList.contains('op')) g.classList.add('klar'); }, 4700); }
        return;
      }
      const p = ved();
      if (andre || !spor.e.isConnected || p.y < 90 || p.y > innerHeight + 20) return vaekIgen(true);
      saet();
      if (el.classList.contains('aaben') || el.matches(':hover,:focus-within')) return;
      fremme += TRIN;
      if (fremme > 20000) vaekIgen();
    }
    drift = document.createElement('div');
    drift.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:3';
    document.body.append(drift);
    addEventListener('scroll', rul, { passive: true }); addEventListener('keydown', esc);
    const ur = setInterval(kig, TRIN);
  }
})();
