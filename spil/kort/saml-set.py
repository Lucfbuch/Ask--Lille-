# Samler det, der er set på skråfotos hus for hus og mark for mark, til spil/kort/set.json, som kortet læser.
# Kør: python3 spil/kort/saml-set.py /mnt/project-files/spilunivers/kilde/runde-2/huse
# Kilden er omraade-N.json, omraade-N-land.json og omraade-N-rettelser.json (rettelser vinder). Noter bliver i kilden og kommer aldrig med på siden.
import colorsys, glob, json, math, os, re, sys
K = sys.argv[1]; HER = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(HER + '/data.json'))

def frisk(c, slags=None, tag=False):
    """Skråfotos er tåget og blege. Her får farven lys og kulør tilbage uden at skifte tone."""
    r, g, b = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]; h, l, s = colorsys.rgb_to_hls(r, g, b); gr = h * 360
    if tag and slags == 'tegl' and (gr < 42 or gr > 345) and s > 0.12: s, l, h = max(0.3, min(0.42, s * 1.35)), min(0.6, max(0.33, l * 0.88)), h if gr > 345 else min(h, 20 / 360)  # røde teglsten; lyse tage bliver ved med at være lyse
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
    if x.get('tagfarve'): u['tagfarve'] = frisk(x['tagfarve'], x.get('tag'), True)
    v = x.get('vinduer')
    if isinstance(v, str) and re.match(r'#[0-9a-f]{6}$', v, re.I) and v.lower() < '#c': u['vinduer'] = v  # kun mørke rammer er værd at nævne
    if x.get('r'):
        r = x['r']; h = x.get('hoej_side')
        if x.get('form') == 'ensidig' and isinstance(h, list) and len(r) == 4: # læg den høje side først, så r[0]-r[1] altid er den
            m = [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2]; i = min(range(4), key=lambda i: math.hypot((r[i][0] + r[(i + 1) % 4][0]) / 2 - m[0], (r[i][1] + r[(i + 1) % 4][1]) / 2 - m[1])); r = r[i:] + r[:i]
        u['r'] = R1(r)
    return u

ud = {'huse': {}, 'nye': [], 'vaek': [], 'marker': [], 'veje': [], 'veje_ny': [], 'veje_ret': [], 'strand': [], 'vand': [], 'vand_vaek': [], 'moler': [], 'kyst': [], 'ting': [], 'facader': {}, 'traer': {'vaek': [], 'nye': [], 'raekker': [], 'slags': []}}; hvor = {}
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
for fil in sorted(glob.glob(K + '/omraade-?-land.json')) + glob.glob(K + '/hele-oeen-land.json') + sorted(glob.glob(K + '/omraade-?-land-rettelser.json')):
    L = json.load(open(fil))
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
for fil in sorted(glob.glob(K + '/omraade-?-land*.json')):
    for t in json.load(open(fil)).get('pladser', []):
        if t.get('erstatter'): ud['ting'] = [q for q in ud['ting'] if not (q['slags'] == 'grusplads' and math.hypot(q['p'][0] - t['erstatter'][0], q['p'][1] - t['erstatter'][1]) < 1)]
        ud['ting'].append({'slags': 'grusplads', 'p': [round(v, 1) for v in t['r'][0]], 'r': R1(t['r']), **({'farve': '#8f9192'} if t.get('overflade') in ('beton', 'asfalt', 'fliser') else {})})
# træer: hvad der er fældet, enkelte nye træer, læhegn og rækker, og hvor det er graner eller popler
for fil in sorted(glob.glob(K + '/omraade-?-traeer.json')):
    L = json.load(open(fil)); T = ud['traer']
    T['vaek'] += [R1(r['r'] if isinstance(r, dict) else r) for r in L.get('vaek', [])]
    T['nye'] += [[round(q[0], 1), round(q[1], 1), q[2], q[3] if len(q) > 3 else 'loev'] for q in L.get('nye', [])]
    T['raekker'] += [{'linje': R1(q['linje']), 'hoejde': q['hoejde'], 'afstand': max(1.2, q['afstand']), 'slags': q.get('slags', 'loev')} for q in L.get('raekker', [])]
    T['slags'] += [{'slags': q['slags'], 'r': R1(q['r'])} for q in L.get('slags', [])]
# facader: hvor døre, vinduer, porte og skilte sidder på de huse, der er tegnet efter fotos fra jorden
def fri(v):  # noter bliver i kilden
    return {k: fri(w) for k, w in v.items() if k not in ('note', 'beklaedning', '_laes')} if isinstance(v, dict) else [fri(w) for w in v] if isinstance(v, list) else v
for fil in sorted(glob.glob(K + '/omraade-?-detaljer.json')):
    for nr, v in json.load(open(fil)).items():
        if isinstance(v, dict): ud['facader'][nr] = {k: w for k, w in fri(v).items() if k in ('nord', 'syd', 'oest', 'vest', 'terrasse') and isinstance(w, dict)}
def midt(r): return [sum(p[0] for p in r) / len(r), sum(p[1] for p in r) / len(r)]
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
