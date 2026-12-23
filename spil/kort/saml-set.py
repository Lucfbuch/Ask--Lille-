# Samler det, der er set på skråfotos hus for hus og mark for mark, til spil/kort/set.json, som kortet læser.
# Kør: python3 spil/kort/saml-set.py /mnt/project-files/spilunivers/kilde/runde-2/huse
# Kilden er omraade-N.json, omraade-N-land.json og omraade-N-rettelser.json (rettelser vinder). Noter bliver i kilden og kommer aldrig med på siden.
import colorsys, glob, json, math, os, re, sys
K = sys.argv[1]; HER = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(HER + '/data.json'))

def frisk(c, slags=None, tag=False):
    """Skråfotos er tåget og blege. Her får farven lys og kulør tilbage uden at skifte tone."""
    r, g, b = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]; h, l, s = colorsys.rgb_to_hls(r, g, b); gr = h * 360
    if tag and slags == 'tegl' and (gr < 42 or gr > 345) and s > 0.12: s, l, h = max(0.3, min(0.42, s * 1.35)), min(0.6, max(0.33, l * 0.88)), h if gr > 345 else min(h, 20 / 360)  # røde teglsten; lyse tage bliver ved med at være lyse
    elif tag and slags == 'plade' and (gr < 40 or gr > 340) and l <= 0.7: s, l = min(0.4, s * 1.1), min(0.8, 0.02 + l * 1.02)  # rustbrune pladetage er brune, ikke orange
    elif slags == 'straa': s, l = max(0.22, s * 1.5), min(0.62, l * 1.05)
    elif l > 0.7: l, s = min(0.96, l * 1.12), min(0.6, s * 1.15)  # hvide og lyse mure
    elif tag and 0.5 < h < 0.75: l, s = min(0.92, 0.02 + l * 1.04), min(0.3, s * 0.75)  # sorte og grå tage er ikke marineblå
    else: l, s = min(0.92, 0.02 + l * 1.04), min(0.5 if gr < 20 or gr > 340 else 0.34 if 60 < gr < 170 else 0.62, s * (1.15 if s < 0.12 or 0.45 < h < 0.75 else 1.45))
    return '#%02x%02x%02x' % tuple(round(max(0, min(1, v)) * 255) for v in colorsys.hls_to_rgb(h, l, s))
R1 = lambda ring: [[round(p[0], 1), round(p[1], 1)] for p in ring]

def hus(x):
    u = {}
    for k in ('mur', 'tag', 'form', 'fh', 'rh', 'skorsten', 'solceller', 'udestue', 'terrasse', 'flagstang', 'rund', 'aaben', 'valm_ender', 'valm_dybde'):
        if x.get(k) not in (None, False, ''): u[k] = x[k]
    if x.get('skorsten') == 0: u['skorsten'] = 0
    if x.get('murfarve'): u['murfarve'] = frisk(x['murfarve'], x.get('mur'))
    if x.get('gavlfarve'): u['gavlfarve'] = frisk(x['gavlfarve'])
    if x.get('tagfarve'): u['tagfarve'] = frisk(x['tagfarve'], x.get('tag'), True)
    v = x.get('vinduer')
    if isinstance(v, str) and re.match(r'#[0-9a-f]{6}$', v, re.I) and v.lower() < '#c': u['vinduer'] = v  # kun mørke rammer er værd at nævne
    if x.get('fac'): u['fac'] = x['fac']
    if x.get('r'):
        r = x['r']; h = x.get('hoej_side')
        if x.get('form') == 'ensidig' and isinstance(h, list) and len(r) == 4: # læg den høje side først, så r[0]-r[1] altid er den
            m = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2]; i = min(range(4), key=lambda i: math.hypot((r[i][0] + r[(i + 1) % 4][0]) / 2 - m[0], (r[i][1] + r[(i + 1) % 4][1]) / 2 - m[1])); r = r[i:] + r[:i]
        u['r'] = R1(r)
    return u

ud = {'huse': {}, 'nye': [], 'vaek': [], 'marker': [], 'veje': [], 'veje_ny': [], 'veje_ret': [], 'strand': [], 'vand': [], 'vand_vaek': [], 'moler': [], 'kyst': [], 'ting': [], 'facader': {}, 'saerlige': {}, 'traer': {'vaek': [], 'nye': [], 'raekker': [], 'slags': [], 'enkelt': []}}; hvor = {}
for fil in sorted(glob.glob(K + '/omraade-?.json')):
    alle = json.load(open(fil)); ret = fil.replace('.json', '-rettelser.json')
    if os.path.exists(ret):
        for q in json.load(open(ret)):
            if q.get('erstat'): alle = [x for x in alle if x.get('del_af') != q['nr']]  # husets gamle længer går ud, og de nye følger efter i filen
            noegle = 'nr' if 'nr' in q else 'navn'; ram = [x for x in alle if noegle in x and x[noegle] == q[noegle] and x.get('del_af') is None] if noegle in q else []
            if 'ved' in q:  # en længe uden nummer slås op på sin midte
                nh = [(math.hypot(sum(p[0] for p in x['r']) / len(x['r']) - q['ved'][0], sum(p[1] for p in x['r']) / len(x['r']) - q['ved'][1]), i) for i, x in enumerate(alle) if x.get('r') and x.get('del_af') == q.get('del_af')]; d, i = min(nh, default=(9, 0))
                if d > 1.5: print('fandt ikke længen', q)
                else: alle[i].update({k: v for k, v in q.items() if k != 'ved'})
                continue
            if ram: ram[0].update(q)
            else: alle.append(q)
    for x in alle:
        if x.get('vaek'):
            if 'nr' in x: ud['vaek'].append(x['nr'])
        elif 'nr' in x and not x.get('ny'): ud['huse'][str(x['nr'])] = hus(x)
        elif x.get('r'): h = hus(x); h.update({'del': x['del_af']} if x.get('del_af') is not None else {}); ud['nye'].append(h)
for fil in glob.glob(K + '/hele-oeen-land-alle-marker.json') + sorted(glob.glob(K + '/omraade-?-land.json')) + sorted(glob.glob(K + '/omraade-?-land-rettelser.json')):
    L = json.load(open(fil))
    for q in L.get('dige', []): ud.setdefault('dige', []).append({'p': R1(q['p'])})
    for q in L.get('hegn', []):
        m = (q.get('linje') or q.get('p') or [[-200, 800]]); m = m[len(m) // 2]
        if not (-450 < m[0] < -60 and 680 < m[1] < 1000): ud['traer']['raekker'].append({'linje': R1(q.get('linje') or q['p']), 'hoejde': q.get('hoejde') or 5, 'afstand': max(2.5, q.get('afstand') or 4), 'slags': q.get('slags') if q.get('slags') in ('loev', 'busk', 'poppel', 'gran') else 'loev'})
    for m in L.get('marker', []): ud['marker'].append({k: v for k, v in {'p': m.get('p'), 'slags': m.get('slags') or m.get('afgroede'), 'retning': m.get('retning'), 'raekke': m.get('raekkeafstand'), 'r': R1(m['r']) if m.get('r') else None}.items() if v is not None})
    for v in L.get('veje', []): ud['veje'].append({k: w for k, w in {'p': v['p'], 'overflade': v.get('overflade'), 'bredde': v.get('bredde'), 'vaek': v.get('vaek'), 'til': v.get('til')}.items() if w})
    for v in L.get('veje_ret', []): ud['veje_ret'].append({'p': v['p'], 'ny': R1(v['ny_p'])})
    for v in L.get('veje_ny', []): ud['veje_ny'].append({'c': v.get('c', 'service'), 'overflade': v.get('overflade'), 'bredde': v.get('bredde'), 'p': R1(v['p'])})
    for v in L.get('strand', []): ud['strand'].append({'slags': v.get('slags', 'sand'), 'r': R1(v['r'])})
    for v in L.get('vand_ny', []):
        if 'under vand' not in v.get('note', ''): ud['vand'].append(R1(v['r']))  # en mark, der kun er oversvømmet om vinteren, tæller ikke
    for v in L.get('vand_vaek', []): ud['vand_vaek'].append(v['p'] if isinstance(v, dict) else v)
    for v in L.get('moler_ny', []): ud['moler'].append({'c': v.get('c', 'pier'), 'p': R1(v['p']), 'bredde': v.get('bredde')})
    for v in L.get('kyst', []): ud['kyst'].append(R1(v['r']))
    for t in L.get('ting', []):
        if t.get('vaek'): ud['ting'] = [q for q in ud['ting'] if math.hypot(q['p'][0] - t['p'][0], q['p'][1] - t['p'][1]) > 4]; continue
        if t.get('slags') != 'badebro' or L.get('moler_ny'): ud['ting'].append({k: v for k, v in {'slags': t.get('slags'), 'p': R1([t['p']])[0] if t.get('p') else None, 'r': R1(t['r']) if isinstance(t.get('r'), list) else None, 'farve': None if t.get('slags') in ('grusplads', 'asfaltplads', 'siv') else t.get('farve'), 'retning': t.get('retning'), 'laengde': t.get('laengde'), 'd': t.get('d') or (t['radius'] * 2 if t.get('radius') else None) or (t['r'] * 2 if isinstance(t.get('r'), (int, float)) else None), 'h': t.get('h') or t.get('hoejde'), 'linje': R1(t['linje']) if t.get('linje') else None, 'udlaeg': t.get('udlaeg'), 'antal': t.get('antal')}.items() if v is not None})
# grus- og gårdspladser
for fil in sorted(glob.glob(K + '/omraade-?-land*.json'), key=lambda f: ('rettelser' in f, f)):  # rettelserne til sidst, så de kan erstatte
    for t in json.load(open(fil)).get('pladser', []):
        if t.get('erstatter'): ud['ting'] = [q for q in ud['ting'] if not (q['slags'] == 'grusplads' and math.hypot(q['p'][0] - t['erstatter'][0], q['p'][1] - t['erstatter'][1]) < 1)]
        ud['ting'].append({'slags': 'grusplads', 'p': [round(v, 1) for v in t['r'][0]], 'r': R1(t['r']), **({'farve': frisk(t['farve']) if t.get('farve') else '#8f9192'} if t.get('overflade') in ('beton', 'asfalt', 'fliser') else {})})
# træer: hvad der er fældet, enkelte nye træer, læhegn og rækker, og hvor det er graner eller popler
for fil in sorted(glob.glob(K + '/omraade-?-traeer.json')):
    L = json.load(open(fil)); T = ud['traer']
    T['vaek'] += [R1(r['r'] if isinstance(r, dict) else r) for r in L.get('vaek', [])]
    T['enkelt'] += L.get('vaek_enkelt', [])
    if L.get('figenlund'): T['figen'] = R1(L['figenlund']['ring'])
    T['nye'] += [[round(q[0], 1), round(q[1], 1), q[2], q[3] if len(q) > 3 else 'loev'] for q in L.get('nye', [])]
    T['raekker'] += [{'linje': R1(q['linje']), 'hoejde': q['hoejde'], 'afstand': max(1.2, q['afstand']), 'slags': q.get('slags', 'loev')} for q in L.get('raekker', [])]
    T['slags'] += [{'slags': q['slags'], 'r': R1(q['r'])} for q in L.get('slags', [])]
# facader: hvor døre, vinduer, porte og skilte sidder på de huse, der er tegnet efter fotos fra jorden
def fri(v):  # noter bliver i kilden
    return {k: fri(w) for k, w in v.items() if k not in ('note', 'beklaedning', '_laes')} if isinstance(v, dict) else [fri(w) for w in v] if isinstance(v, list) else v
def midt(r): return [sum(p[0] for p in r) / len(r), sum(p[1] for p in r) / len(r)]
# detaljefilen for Askø by har længerne hver for sig: læg dem på den rigtige længe
def side(v):
    u = {k: w for k, w in v.items() if k in ('bredde', 'vinduer', 'doere', 'porte', 'aabent', 'glasparti', 'lamper', 'niche', 'hvid_baenk', 'gavltrekant', 'felter', 'kasser', 'skilt')}
    u['vinduer'] = v.get('vinduer', []) + v.get('oeverst', [])
    if v.get('port'): u['porte'] = [{**v['port'], 'vandret': 'vandret' in v['port'].get('type', '')}]
    if v.get('baenk'): u['baenk'] = {**v['baenk'], 'bund': 0.5, 'farve': '#8a6a48'}
    for q in v.get('andet', []) if isinstance(v.get('andet'), list) else []:
        if 'dybde' in q: u.setdefault('kasser', []).append({'fra': q['fra'], 'bredde': q['bredde'], 'bund': 0, 'top': q['hoejde'], 'dybde': q['dybde'], 'farve': q['farve']})
        elif 'farve' in q: u.setdefault('felter', []).append({k: q[k] for k in ('fra', 'bredde', 'bund', 'top', 'farve')})
    if isinstance(v.get('varmepumpe'), dict): u.setdefault('kasser', []).append({**v['varmepumpe'], 'dybde': 0.4, 'farve': '#d5d8d8'})
    return u
def sider(v): return {k: side(fri(w)) for k, w in v.items() if k in ('nord', 'syd', 'oest', 'vest') and isinstance(w, dict)}
for u in list(ud['huse'].values()) + ud['nye']:
    if u.get('fac'): u['fac'] = sider(u['fac'])
for fil in sorted(glob.glob(K + '/omraade-?-detaljer.json')):
    D2 = json.load(open(fil))
    for nr, v in D2.items():
        if not nr.isdigit() or nr not in ud['huse']: continue
        h = ud['huse'][nr]
        for k in ('murfarve', 'tagfarve'):
            if v.get(k): h[k] = frisk(v[k], h.get('tag') if k == 'tagfarve' else h.get('mur'), k == 'tagfarve')
        f = sider(v)
        if isinstance(v.get('terrasse'), dict) and v['terrasse'].get('r'): f['terrasse'] = fri(v['terrasse'])
        ud['facader'][nr] = f
    if '444' in D2:
        def laenge(nr, x, z): return min((q for q in ud['nye'] if q.get('del') == nr), key=lambda q: math.hypot(midt(q['r'])[0] - x, midt(q['r'])[1] - z))
        K4 = D2['444']; B4 = K4['butiksfront']; ud['facader']['444'] = sider(K4['vestlaenge'])
        laenge(444, -44, 15)['fac'] = sider(K4['nordlaenge']); laenge(444, -35, 16)['fac'] = {**sider(K4['butikslaenge']), 'syd': {}, 'vest': {}}
        laenge(444, -33.4, 21.3)['saerlig'] = 'butiksfront'; laenge(444, -28.8, 12.8)['saerlig'] = 'overdaekning'
        ud['saerlige'] = {'koebmand': fri({'front': B4, 'foran': K4['foran']}), 'grill': D2['457']['grill']['p']}
        k = ud['facader']['433']; k['nord'] = {}; V = D2['433']['vest']
        for s in ('vest', 'oest'): k[s]['gavltrekant'] = {'bund': 2.55, 'farve': '#8f8b86'}
        k['vest']['skilt'] = [{'fra': 0.55, 'bredde': 1.75, 'bund': 0.95, 'top': 1.75, 'tekst': 'Askø\nKRUKKEN', 'tekstfarve': '#2c2420', 'farve': None}, {'fra': 6.75, 'bredde': 0.42, 'bund': 0.6, 'top': 2.3, 'tekst': 'C\nA\nF\nE', 'tekstfarve': '#2c2420', 'farve': None}]
        k['vest']['kasser'] = [{'fra': u, 'bredde': 0.55, 'bund': 0.2, 'top': 0.95, 'dybde': 0.55, 'ud': 1.7, 'farve': '#6e2f28'} for u in (1.5, 3.4, 6.0, 7.2)] + [{'fra': 1.2, 'bredde': 6.3, 'bund': 0, 'top': 0.2, 'dybde': 2.6, 'farve': '#8d8580'}]
        laenge(433, 22, -91)['fac'] = {'syd': {'bredde': 8.6, 'vinduer': [{'fra': 0.35 + i * 1.35, 'bredde': 1.15, 'bund': 3.0, 'top': 4.65, 'ramme': '#f2f1ec', 'fag': 1} for i in range(6)]}, 'nord': {}, 'oest': {}, 'vest': {}}
        laenge(433, 20, -85.8)['fac'] = {**sider(D2['433']['tilbygning_syd']), 'nord': {}, 'oest': {}, 'vest': {}}
        b = ud['facader']['455']; b['syd']['skilt'] = [{'fra': 0.95, 'bredde': 3.7, 'bund': 2.68, 'top': 3.22, 'tekst': 'BRANDSTATION', 'farve': '#2a2522', 'tekstfarve': '#f7f4ec'}]; b['syd']['porte'][0].update(aaben=1, ramme='#d9dad6'); b['syd']['brandbil'] = {'midt': 2.8}; b['syd']['ringe'] = [{'fra': 5.45, 'y': 1.5, 'r': 0.34, 'farve': '#c4201c'}]; b['syd']['kasser'] = [{'fra': 2.6, 'bredde': 0.4, 'bund': 3.45, 'top': 3.75, 'dybde': 0.3, 'farve': '#2f6fe0'}]; b['syd'].pop('felter', None)
        ud['ting'] = [t for t in ud['ting'] if not (t['slags'] == 'grusplads' and math.hypot(midt(t['r'])[0] + 121.5, midt(t['r'])[1] + 36.5) < 4)]
        ud['ting'].append({'slags': 'asfaltplads', 'p': [-124, -36], 'r': [[-125.2, -39.2], [-120.9, -40.8], [-118.2, -34.5], [-124.0, -32.6]]})  # betonpladsen fra porten ned til vejen
        l = ud['facader']['460']; ud['huse']['460']['slidt'] = 1  # skjolder på murene og lav på taget
        import random; R0 = random.Random(5)
        for s in ('nord', 'syd', 'oest', 'vest'): l[s]['felter'] = [{'fra': round(R0.uniform(0.2, l[s]['bredde'] - 2), 1), 'bredde': round(R0.uniform(0.5, 1.7), 1), 'bund': round(b0, 1), 'top': round(b0 + R0.uniform(0.25, 0.7), 1), 'farve': R0.choice(['#dedbd1', '#e2dfd6', '#d3cfc3'])} for b0 in (0, 0, 0, 0.7, 1.2, 1.6)]
        for n, e in D2['shelters']['aaben_side'].items(): ud['huse'][n]['saerlig'] = 'shelter'; t = [float(q) for q in re.findall(r'-?\d+\.\d+', e)]; ud['huse'][n]['aabner'] = [(t[0] + t[2]) / 2, (t[1] + t[3]) / 2]
# De tre huse ved plantagen på Lilleø er alle gule (Lucas 23/12-2026)
for h in [ud['huse'].get(n) for n in ('543', '544', '545')] + [q for q in ud['nye'] if q.get('del') in (543, 544, 545)]:
    if h and (h.get('murfarve') or 'del' not in h): h['murfarve'] = '#f0da8c'
# Containerpladsen ved Sundsørevej (Lucas 23/12-2026): tre blå containere på en jordplads med haveaffald ud mod vandet
blaa = iter(['#3f6fa8', '#2f5f9c', '#4a7db5'])
for t in ud['ting']:
    if t.get('p') and math.hypot(t['p'][0] + 1113, t['p'][1] - 140) < 45:
        if t['slags'] == 'container' and t.get('r') and max(math.hypot(q[0] - t['r'][0][0], q[1] - t['r'][0][1]) for q in t['r']) > 4: t['farve'] = next(blaa, '#3f6fa8')
        if t['slags'] == 'grusplads': # jordpladsen går helt ud under bunkerne mod vandet
            t['farve'] = '#a98a74' if len(t['r']) > 8 else '#5f5148'
            if len(t['r']) > 8: t['r'] = [[-1132, 108], [-1118, 110]] + t['r'][1:12] + [[-1105, 159], [-1112, 163], [-1124, 166], [-1133, 162], [-1139, 148], [-1138, 128], [-1136, 114]]
# tre stykker af hovedvejen har ingen måling i kortdata, men er asfalt på fotos: Lilleø, ned til havnen og svinget midt i byen
ud['veje'] += [{'p': [-450.0, -1395.1], 'overflade': 'asfalt', 'bredde': 3.4}, {'p': [-790.0, 880.0], 'overflade': 'asfalt', 'bredde': 4.6}, {'p': [-76.0, -2.0], 'overflade': 'asfalt', 'bredde': 4.8}]
ud['veje'] += [{'p': [472, 1013.9], 'til': [884, 895], 'overflade': 'graes', 'bredde': 2.4}, {'p': [1300, 969], 'overflade': 'grus', 'bredde': 3.6}]  # engsporet er græs, og vejen mod Østerhoved er smal
# set ved krydstjekket: to manglende vogne, og den hvide container ved mosteriet er en lukket kasse
ud['ting'] += [{'slags': 'campingvogn', 'p': [-192.3, -268.7], 'farve': '#ecebe6', 'retning': 90, 'laengde': 4}, {'slags': 'campingvogn', 'p': [-937, -1570], 'farve': '#8d8f8c', 'retning': 90, 'laengde': 5}]
for t in ud['ting']:
    if t['slags'] == 'container' and t['p'] == [-616.9, -1422.3]: t['lukket'] = True
    if t['slags'] == 'bassin' and t.get('p') == [1130.5, 784.4]: t['farve'] = '#262b2e'  # sort drikkekar
    if t['slags'] == 'bassin' and 290 < t['p'][0] < 312 and 940 < t['p'][1] < 955: t['farve'] = '#3c4845'  # tankene på renseanlægget har mørkt vand
for v in ud['veje_ny']:
    if v['p'][0] == [-40.5, -122.5]: v['p'][0] = [-37.5, -124.6]  # indkørslen begynder midt på vejen, ikke i hækken
ud['ting'] += [{'slags': 'flagstang', 'p': [537.7, 530.3]}, {'slags': 'flagstang', 'p': [399.9, 557.8]}, {'slags': 'trampolin', 'p': [399, 552.5]}]
# trærækker og træer, der stod ude på vejen, flyttet på plads efter luftfotoet
FLYT = {(484.6, 369): [], (-812.2, 681.8): [[[-812.1, 661.8], [-811.4, 672.3]], [[-810, 677], [-809, 681.5]]], (-799.0, 737.5): [[[-797.7, 738], [-802.4, 707.5]]]}
ud['traer']['raekker'] = [{**r, 'linje': l} for r in ud['traer']['raekker'] for l in FLYT.get(tuple(r['linje'][0]), [r['linje']])]
TRAE = {(556, 757): [555.7, 758.2], (60.5, 55.5): [59.4, 57.9], (-109, -100.8): [-109.8, -102.9], (-176.3, -203): [-176.2, -204.6], (-131.9, 234.3): [-131.9, 233.1]}
ud['traer']['nye'] = [TRAE.get((t[0], t[1]), t[:2]) + t[2:] for t in ud['traer']['nye']]
for nr in ('72', '73', '297'): ud['huse'].get(nr, {}).pop('terrasse', None)  # 72 og 73 har fået målte terrasser, og 297 har ingen
# samme flagstang kan være målt både sammen med huset og for sig selv: behold én inden for 14 m
flag = [h['flagstang'] for h in list(ud['huse'].values()) + ud['nye'] if isinstance(h.get('flagstang'), list)]; nyt = []
for t in ud['ting']:
    if t['slags'] == 'flagstang':
        if any(math.hypot(t['p'][0] - q[0], t['p'][1] - q[1]) < 14 for q in flag): continue
        flag.append(t['p'])
    nyt.append(t)
ud['ting'] = nyt
json.dump(ud, open(HER + '/set.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v) for k, v in ud.items()}, os.path.getsize(HER + '/set.json') // 1024, 'KB'); import collections; print(collections.Counter(t['slags'] for t in ud['ting'])); print(collections.Counter(m['slags'] for m in ud['marker'])); print(collections.Counter(s['slags'] for s in ud['strand']))
