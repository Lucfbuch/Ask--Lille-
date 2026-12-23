# Laver data.json til kortet (i meter: x = øst, z = syd) ud fra stedsdatabasen i projektmappen.
# Kør: python3 data.py data.json
import json,math,sys
K='/mnt/project-files/spilunivers/stedsdatabase/'
LAT0,LON0=54.898,11.494
kx=math.cos(math.radians(LAT0))*111320; kz=110574
def P(c): return [round((c[0]-LON0)*kx,1), round(-(c[1]-LAT0)*kz,1)]
def inb(c): return 11.44<c[0]<11.535 and 54.876<c[1]<54.92
def ring(r):
    r=[P(c) for c in r]
    if r[0]==r[-1]: r=r[:-1]
    return r
def load(n): return json.load(open(K+f'kortdata/{n}.geojson'))['features']
out={}
land=[];skov=[];traer=[]
for f in load('land'):
    g=f['geometry'];c=f['properties'].get('class');
    if g['type']=='Polygon':
        if not inb(g['coordinates'][0][0]): continue
        rr=[ring(r) for r in g['coordinates']]
        if c in('island','islet'): land.append(rr)
        elif c in('forest','scrub','grassland'): skov.append({'c':c,'r':rr[0]})
        else: print('land?',c,f['properties'],len(rr[0]),file=sys.stderr)
    elif c=='tree': traer.append(P(g['coordinates']))
    else: print('pt',c,f['properties'],file=sys.stderr)
out['land']=land;out['skov']=skov;out['traer']=traer
out['arealer']=[{'c':f['properties'].get('class'),'r':ring(f['geometry']['coordinates'][0])} for f in load('arealer') if inb(f['geometry']['coordinates'][0][0])]
# Lucas 23/12-2026: skoven bag Askø-Krukken er i virkeligheden deres figenplantage. Den flyttes fra skov til plantage med mærket 'figen'.
for i,a in enumerate(skov):
    if a['c']=='forest' and abs(sum(q[0] for q in a['r'])/len(a['r'])-54)<5 and abs(sum(q[1] for q in a['r'])/len(a['r'])+122)<5:
        out['arealer'].append({'c':'orchard','figen':True,'r':skov.pop(i)['r']}); break
else: print('figenplantagen bag Krukken blev ikke fundet',file=sys.stderr)
out['bygninger']=[{'c':f['properties'].get('class') or f['properties'].get('subtype') or '', 'r':ring(f['geometry']['coordinates'][0])} for f in load('bygninger')]
# Højder, tag og væg fra bygningsdata.json (BBR + Skråfoto) lægges på de grundrids, der ligger samme sted.
try:
    HB=json.load(open(K+'bygningsdata.json'))['hoejder']['bygninger']
except Exception as e:
    HB=[]; print('ingen bygningsdata',e,file=sys.stderr)
def inde(x,z,r):
    i=False
    for k in range(len(r)):
        a,b=r[k],r[k-1]
        if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]: i=not i
    return i
ramt=0
for h in HB:
    x,z=P([h['lon'],h['lat']]); bedst=None
    for b in out['bygninger']:
        cx=sum(q[0] for q in b['r'])/len(b['r']); cz=sum(q[1] for q in b['r'])/len(b['r']); d=math.hypot(cx-x,cz-z)
        if inde(x,z,b['r']): d=0
        if d<6 and (bedst is None or d<bedst[0]): bedst=(d,b)
    if not bedst: continue
    m=h.get('bbr_match') or {}; ramt+=1
    bedst[1]['m']={k:v for k,v in {'fh':h['facadehoejde_m'],'rh':h['ryghoejde_m'],'tag':m.get('tag'),'vaeg':m.get('ydervaeg'),'sted':h.get('sted')}.items() if v}
print('bygninger med højde:',ramt,'af',len(HB),file=sys.stderr)
# Farver og tage, der er set hus for hus på skråfotos (huse-set.json): vf = vægfarve (0 hvid, 1 gul, 2 rød, 3 mørk),
# sl = slags mur (puds, tegl, trae, bindingsvaerk), tf = tag (0 røde tegl, 1 grå plader, 2 strå, 3 sort, 4 falmede tegl).
import os
sat=0
for e in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'huse-set.json'))):
    b=next((b for b in out['bygninger'] if inde(e['p'][0],e['p'][1],b['r'])),None)
    if not b: b=next((b for b in out['bygninger'] if math.hypot(sum(q[0] for q in b['r'])/len(b['r'])-e['p'][0],sum(q[1] for q in b['r'])/len(b['r'])-e['p'][1])<1.5),None) # grundrids i vinkel: midten ligger udenfor
    if not b: print('huse-set: intet grundrids ved',e['p'],file=sys.stderr); continue
    m=b.setdefault('m',{'fh':2.6,'rh':5.2}); sat+=1
    for k in ('vf','sl','tf'):
        if k in e: m[k]=e[k]
    if 'sted' in e:
        if e['sted']: m['sted']=e['sted']
        else: m.pop('sted',None)
print('huse sat efter skråfotos:',sat,file=sys.stderr)
v=[]
for f in load('veje'):
    cs=[c for c in f['geometry']['coordinates'] if inb(c)]
    if len(cs)>1: v.append({'c':f['properties'].get('class'),'s':f['properties'].get('subtype'),'p':[P(c) for c in cs]})
out['veje']=v
soer=[];groft=[]
for f in load('vand'):
    g=f['geometry'];c=f['properties'].get('class')
    if g['type']=='Polygon' and c!='ocean' and inb(g['coordinates'][0][0]): soer.append(ring(g['coordinates'][0]))
    elif g['type']=='LineString': groft.append([P(c) for c in g['coordinates']])
    elif g['type']=='Point': print('vandpt',f['properties'],file=sys.stderr)
out['soer']=soer;out['groft']=groft
hegn=[];mole=[]
for f in load('anlaeg'):
    g=f['geometry'];c=f['properties'].get('class')
    if c=='hedge': hegn.append([P(c) for c in g['coordinates']])
    elif c in('pier','bridge'):
        mole.append({'t':g['type'],'c':c,'p':[P(c) for c in (g['coordinates'] if g['type']=='LineString' else g['coordinates'][0])]})
    else: print('anl',c,g['type'],file=sys.stderr)
out['hegn']=hegn;out['mole']=mole
st=json.load(open(K+'steder.json'))['steder']
# Kun de steder, kortet bruger, og kun id og plads. Navne og noter fra stedsdatabasen kommer ikke med ud på siden.
BRUGT='askoe-by koebmanden kirken skolen museet askoe-krukken brandbilens-garage havnen faergelejet sommerhusomraadet legepladsen badebroen vejen-med-poplerne daemningen lilleoe-gaardbutik mosteriet lilleoe-plantagerne marken-lindholm-siden oesterhoved containerpladsen saelstenen risbaekstenen stranden-ved-legepladsen roede-sommerhuse-paa-plaenen gadekaeret mejeriet'.split()
out['steder']=[{'id':s['id'],'p':P([s['lon'],s['lat']])} for s in st if s.get('lat') and s['id'] in BRUGT]
# Skolen: nålen i stedsdatabasen står ud for nabohuset. Prikken flyttes til det gule murstenshus, som er sat i huse-set.json.
for s in out['steder']:
    if s['id']=='skolen':
        b=next((b for b in out['bygninger'] if b.get('m',{}).get('sted')=='skolen'),None)
        if b: s['p']=[round(sum(q[0] for q in b['r'])/len(b['r']),1), round(sum(q[1] for q in b['r'])/len(b['r']),1)]
# Sælstenen: stedsdatabasens nål står nord for byen. Lucas viste 23. dec 2026 på kortet, at den ligger ude i vandet vest for havnen.
for s in out['steder']:
    if s['id']=='saelstenen': s['p']=[-960.0,1530.0]
mangler=[i for i in BRUGT if i not in [s['id'] for s in out['steder']]]
if mangler: print('mangler i steder.json:',mangler,file=sys.stderr)
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False,separators=(',',':'))
for k,v in out.items(): print(k,len(v))
