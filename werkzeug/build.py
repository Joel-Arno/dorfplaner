"""Erzeugt docs/spiel.js und docs/details.js (reine Spieldaten, nichts Persönliches).
Aufruf: python3 -I werkzeug/build.py <ClashKingAssets-Ordner mit static_data.json und DE.json> [clash-of-clans-data/data]
Im ersten Ordner muss auch stand.json liegen: {"sha": Commit, "stand": Commit-Datum} von assets/static_data.json.
Die Umwandlung gibt es zweimal: hier und in docs/nachladen.js (Änderungen an beiden Stellen).
Der zweite Ordner ist optional und liefert Zusatzwerte (z. B. Fassungsvermögen), die in der ersten Quelle fehlen."""
import json,glob,os,sys
HIER=os.path.dirname(os.path.abspath(sys.argv[0]));DOCS=os.path.join(HIER,'..','docs')
neu=sys.argv[1];D=json.load(open(os.path.join(neu,'static_data.json')));DE=json.load(open(os.path.join(neu,'DE.json')))
texte=json.load(open(os.path.join(HIER,'texte.json')))
KAT={'buildings':'geb','traps':'falle','troops':'truppe','guardians':'geb','spells':'zauber','heroes':'held','pets':'tier','equipment':'ausr'}
REQ={'required_townhall':'th','required_hero_tavern_level':'hh','required_pet_house_level':'ph','required_lab_level':'lab'}
WERT={'hitpoints':'Lebenspunkte','dps':'Schaden pro Sekunde','damage':'Schaden','death_damage':'Schaden beim Besiegen','duration':'Wirkdauer (s)','radius':'Radius'}
alt={};UNLOCK={}
if len(sys.argv)>2:
    for f in glob.glob(os.path.join(sys.argv[2],'home','**','*.json'),recursive=True):
        d=json.load(open(f))
        if isinstance(d,dict) and 'dataId' in d: alt[d['dataId']]=d;UNLOCK[d['name']]=None
ZUSATZ={'capacity':'Fassungsvermögen','productionRate':'Produktion pro Stunde','troopCapacity':'Platz für Truppen','spellStorageCapacity':'Platz für Zauber','siegeMachineCapacity':'Belagerungsmaschinen','springCapacity':'Wurfkapazität','maxBuildings':'Gebäude möglich','maxTraps':'Fallen möglich','labLevelCap':'Höchstes Truppenlevel (Clan)','unlockedUnit':'Schaltet Truppe frei','unlockedSpell':'Schaltet Zauber frei','unlockedPet':'Schaltet Tier frei','unlockedSiegeMachine':'Schaltet Maschine frei','unlockedHero':'Schaltet Held frei'}
def name(e): return DE.get(e.get('TID',{}).get('name'),e['name'])
EN_DE={e['name']:name(e) for k in KAT for e in D[k]}
bild=lambda p:p if os.path.exists(os.path.join(DOCS,'bilder',p+'.png')) else None
G={};W={}
for kat,k in KAT.items():
    for e in D[kat]:
        if e.get('village','home')!='home': continue
        i=e['_id']
        if e.get('production_building')=='Workshop': k_="maschine"
        else: k_=k
        eintrag=dict(n=name(e),k=k_,b=bild(f'd{i}'))
        if k=='ausr': G[i]=eintrag;continue
        ls=sorted(e['levels'],key=lambda l:l['level']);L={};w={};vor=None
        for l in ls:
            n=l['level'];res=e.get('upgrade_resource')
            if 'build_cost' in l or kat in('buildings','traps'):   # Preis steht beim Ziel-Level
                preis,zeit=l.get('build_cost'),l.get('build_time')
                if l.get('alt_upgrade_resource'): res='Gold or Elixir'
            else:                                                  # Preis steht beim Level davor
                preis,zeit=(vor.get('upgrade_cost'),vor.get('upgrade_time')) if vor else (0,0)
            req={kurz:l[lang] for lang,kurz in REQ.items() if l.get(lang)}
            L[n]=[preis,res,zeit or 0,req,0];vor=l
            s={t:l[f] for f,t in WERT.items() if l.get(f)}
            if kat=='spells' and l.get('damage',0)<0: s.pop('Schaden',None);s['Heilung']=-l['damage']
            a=next((x for x in alt.get(i,{}).get('levels',[]) if x['level']==n),None)
            if a:
                for f,t in ZUSATZ.items():
                    v=a.get(f)
                    if v in (None,'',0,[]): continue
                    if f.startswith('unlocked'): v=', '.join(str(EN_DE.get(x,x)) for x in (v if isinstance(v,list) else [v]))
                    if isinstance(v,(int,float,str)): s[t]=v
            if s: w[n]=s
        eintrag['l']=L;G[i]=eintrag
        d=dict(w=w)
        if str(i) in texte: d['t']=texte[str(i)]
        if bild(f'gross/d{i}'): d['g']=1
        W[i]=d
js=lambda n,o:open(os.path.join(DOCS,n),'w').write(f'const {n.split(".")[0].upper()}='+json.dumps(o,ensure_ascii=False,separators=(',',':'))+';')
S=json.load(open(os.path.join(neu,'stand.json')))  # {"sha":..., "stand":...} des Datenstands
js('spiel.js',dict(sha=S['sha'],stand=S['stand'],g=G));js('details.js',W)
print(len(G),'Einträge')
