#!/usr/bin/env python3
"""Henter historierne til de røde prikker ind i repoet.

Kilden er steder-historier.json, som skrives uden for repoet (med noter til Lucas og billeder uden lov).
Her bliver kun det, siden må vise: tekster, kilder og billeder med lov: true. Billeder, der ikke ligger
i repoet i forvejen, kopieres uændret til images/spil/steder/ (vandmærker må ikke beskæres væk).

    python3 spil/kort/historier.py /sti/til/steder-historier.json /sti/til/projektfiler/
"""
import json, re, shutil, sys
from pathlib import Path
from PIL import Image

ROD = Path(__file__).resolve().parents[2]
kilde, projekt = Path(sys.argv[1]), Path(sys.argv[2])
# Steder, der ikke står i data.json og ikke har fået 'p' i kilden: [x, z] i kortets meter
EKSTRA_P = {'lindholm': [-2916, 1730]}
# Målt på fotos og mere præcist end kilden
RETTET_P = {'pumpehuset': [423.1, 1103.8]}

ud = []
for s in json.loads(kilde.read_text())['steder']:
    d = dict(id=s['id'], navn=s['navn'], tekst=s['tekst'], kilder=[[k['navn'], k.get('link')] for k in s.get('kilder', [])])  # uden link: bogen eller avisen nævnes kun
    if s.get('aar'):
        d['aar'] = s['aar']
    p = RETTET_P.get(s['id']) or s.get('p') or EKSTRA_P.get(s['id'])
    if p:
        d['p'] = [round(p[0], 1), round(p[1], 1)]
    billeder = []
    for b in s.get('billeder', []):
        if b.get('lov') is not True:
            continue
        slags, sti = b['fil'].split(':', 1)
        if slags == 'projekt':
            fra = projekt / sti
            sti = f'images/spil/steder/{fra.name}'
            (ROD / sti).parent.mkdir(parents=True, exist_ok=True)
            if not (ROD / sti).exists() or (ROD / sti).read_bytes() != fra.read_bytes():
                shutil.copyfile(fra, ROD / sti)
        assert (ROD / sti).exists(), sti
        w, h = Image.open(ROD / sti).size
        x = dict(fil=sti, w=w, h=h, tid=b['tid'], tekst=b['tekst'], kredit=re.sub(r'^Fotos?:\s*', '', b['kredit']))
        if b.get('aar'):
            x['aar'] = b['aar']
        if b.get('link'):
            x['link'] = b['link']
        billeder.append(x)
    billeder.sort(key=lambda x: x['tid'] != 'dengang')  # dengang først, så i dag
    d['billeder'] = billeder
    ud.append(d)
(ROD / 'spil/kort/historier.json').write_text(json.dumps(ud, ensure_ascii=False, indent=1) + '\n')
print(len(ud), 'steder,', sum(len(d['billeder']) for d in ud), 'billeder,', sum(1 for d in ud if not d['billeder']), 'uden billeder')
