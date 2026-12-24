import sys; sys.dont_write_bytecode=True; sys.path.insert(0,'vagthund')
import sortlister as s
t="0.example\nhttps://www.askoe-lilleoe.dk/x\nxaskoe-lilleoe.dk\naskoe-lilleoe.dk.evil.com\nvisitaskoe.dk\n"
assert s.paa_listen(t,s.DOMAENER)=={"askoe-lilleoe.dk","visitaskoe.dk"}
assert s.paa_listen("xaskoe-lilleoe.dk\naskoe-lilleoe.dk.evil.com\nfoo.dk/askoe-lilleoe.dk\n",s.DOMAENER)==set()
print("matcher ok")
print("Vores:", s.tjek_sortlister(gem=False) or "ingen")
kendt=[]
import urllib.request
for n,(u,_) in s.LISTER.items():
  try:
    l=[x for x in urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"vagthund/1.0"}),timeout=120).read().decode().split("\n") if x and x[0]!="#"]
    print(n,len(l)); d=l[len(l)//2].split("//")[-1].split("/")[0]; kendt.append(d)
  except Exception as e: print(n,e)
print("Kendte:", *s.tjek_sortlister(tuple(kendt)+("malware.testcategory.com","isitblocked.org"),gem=False),sep="\n  ")
