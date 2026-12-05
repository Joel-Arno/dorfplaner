"""Erzeugt docs/spiel.js (reine Spieldaten, nichts Persönliches).
Aufruf: python3 -I build.py <ordner daten/data>"""
import json,glob,os,sys
HIER=os.path.dirname(os.path.abspath(sys.argv[0]));PUB=os.path.join(HIER,'..','docs')
data=sys.argv[1]
DE={"Town Hall":"Rathaus","Army Camp":"Armeelager","Barracks":"Kaserne","Dark Barracks":"Dunkle Kaserne","Laboratory":"Labor","Spell Factory":"Zauberfabrik","Dark Spell Factory":"Dunkle Zauberfabrik","Workshop":"Werkstatt","Pet House":"Tierhaus","Blacksmith":"Schmiede","Hero Hall":"Heldenhalle","Clan Castle":"Clanburg",
"Gold Mine":"Goldmine","Elixir Collector":"Elixiersammler","Dark Elixir Drill":"Dunkler Bohrer","Gold Storage":"Goldlager","Elixir Storage":"Elixierlager","Dark Elixir Storage":"Dunkles Lager","Wall":"Mauer",
"Cannon":"Kanone","Archer Tower":"Bogenschützenturm","Wizard Tower":"Magierturm","Air Defense":"Luftabwehr","Mortar":"Mörser","Hidden Tesla":"Versteckter Tesla","X-Bow":"X-Bogen","Inferno Tower":"Infernoturm","Air Sweeper":"Luftfeger","Bomb Tower":"Bombenturm","Builder's Hut":"Bauhütte","Eagle Artillery":"Adlerartillerie","Scattershot":"Streukatapult",
"Spell Tower":"Zauberturm","Monolith":"Monolith","Multi-Gear Tower":"Multi-Entwicklungs-Turm","Multi-Archer Tower":"Multi-Bogenschützenturm","Ricochet Cannon":"Querschläger-Kanone","Revenge Tower":"Vergeltungsturm","Firespitter":"Feuerspeier","Super Wizard Tower":"Supermagier-Turm","Helper Hut":"Helferhütte","Crafting Station":"Werkbank","B.O.B's Hut":"B.O.B.s Hütte",
"Bomb":"Bombe","Spring Trap":"Sprungfalle","Giant Bomb":"Riesenbombe","Air Bomb":"Luftbombe","Seeking Air Mine":"Luftsuchmine","Skeleton Trap":"Skelettfalle","Tornado Trap":"Tornadofalle","Giga Bomb":"Gigabombe",
"Barbarian":"Barbar","Archer":"Bogenschützin","Goblin":"Kobold","Giant":"Riese","Wall Breaker":"Mauerbrecher","Balloon":"Ballon","Wizard":"Magier","Healer":"Heilerin","Dragon":"Drache","Minion":"Lakai","Hog Rider":"Schweinereiter","Valkyrie":"Walküre","Witch":"Hexe","Lava Hound":"Lavahund","Baby Dragon":"Drachenbaby","Miner":"Minenarbeiter","Electro Dragon":"Elektrodrache","Yeti":"Yeti","Ice Golem":"Eisgolem","Dragon Rider":"Drachenreiter","Headhunter":"Kopfjägerin","Electro Titan":"Elektrotitan","Root Rider":"Wurzelreiter","Druid":"Druide",
"Lightning Spell":"Blitzzauber","Healing Spell":"Heilzauber","Rage Spell":"Wutzauber","Jump Spell":"Sprungzauber","Freeze Spell":"Frostzauber","Poison Spell":"Giftzauber","Earthquake Spell":"Erdbebenzauber","Haste Spell":"Hastzauber","Clone Spell":"Klonzauber","Skeleton Spell":"Skelettzauber","Bat Spell":"Fledermauszauber","Invisibility Spell":"Unsichtbarkeitszauber","Recall Spell":"Rückholzauber","Overgrowth Spell":"Wucherzauber","Revive Spell":"Wiederbelebungszauber","Ice Block Spell":"Eisblockzauber",
"Barbarian King":"Barbarenkönig","Archer Queen":"Bogenschützen-Königin","Grand Warden":"Großer Wächter","Royal Champion":"Königliche Gladiatorin","Minion Prince":"Lakaienprinz","Dragon Duke":"Drachenfürst",
"Mighty Yak":"Mächtiges Yak","Electro Owl":"Elektroeule","Unicorn":"Einhorn","Poison Lizard":"Giftechse",
"Barbarian Puppet":"Barbarenpuppe","Rage Vial":"Wutflasche","Archer Puppet":"Bogenschützinnen-Puppe","Invisibility Vial":"Unsichtbarkeitsflasche","Eternal Tome":"Ewiger Wälzer","Life Gem":"Lebensjuwel","Seeking Shield":"Zielsuchender Schild","Royal Gem":"Königliches Juwel","Earthquake Boots":"Erdbebenstiefel","Hog Rider Puppet":"Schweinereiter-Puppe","Giant Gauntlet":"Riesenhandschuh","Vampstache":"Vampirschnurrbart","Haste Vial":"Tempoflasche","Rocket Spear":"Raketenspeer","Spiky Ball":"Stachelball","Frozen Arrow":"Frostpfeil","Monolith Arrow":"Monolithpfeil","Giant Arrow":"Riesenpfeil","Heroic Torch":"Heroische Fackel","Healer Puppet":"Heilerinnenpuppe","Fireball":"Feuerball","Rage Gem":"Wutjuwel","Snake Bracelet":"Schlangenarmband","Healing Tome":"Buch der Besserung","Dark Crown":"Dunkle Krone","Magic Mirror":"Zauberspiegel","Electro Boots":"Elektrostiefel","Lavaloon Puppet":"Ballonhund-Puppe","Henchmen Puppet":"Schergenpuppe","Dark Orb":"Dunkle Sphäre","Metal Pants":"Metallhose","Noble Iron":"Edelhantel","Action Figure":"Actionfigur","Meteor Staff":"Meteorstab","Frost Flake":"Frostflocke","Stick Horse":"Steckenpferd","Fire Heart":"Feuerherz","Rocket Backpack":"Raketenrucksack","Stun Blaster":"Betäubungs-Blaster","Flame Blower":"Flammengebläse","Electro Fangs":"Elektrozähne","Revenge Deck":"Rachedeck","Portal Pendant":"Portal Pendant"}
NEU={1000105:("Beschützerschrein","geb"),1000106:("Squad-Kaserne","geb"),1000107:("Stachelturm","geb"),1000108:("Feuerwerkerin-Turm","geb"),4000195:("Barbarenschützen-Squad","truppe"),4000196:("Riesen-Magier-Squad","truppe")}
HELD={"barbarian-king":"König","archer-queen":"Königin","grand-warden":"Wächter","royal-champion":"Gladiatorin","minion-prince":"Prinz","dragon-duke":"Fürst"}
KAT={"hero":"held","pet":"tier","troop":"truppe","spell":"zauber","siege-machine":"maschine","trap":"falle","hero-equipment":"ausr","guardian":"geb"}
sec=lambda t:(t or {}).get('days',0)*86400+(t or {}).get('hours',0)*3600+(t or {}).get('minutes',0)*60+(t or {}).get('seconds',0)
def eintrag(l):
    c=l.get('buildCost',l.get('upgradeCost',l.get('researchCost')));r=l.get('buildCostResource',l.get('upgradeCostResource',l.get('researchCostResource')))
    req={}
    for k,n in (('townHallRequired','th'),('heroHallLevelRequired','hh'),('petHouseLevelRequired','ph'),('laboratoryRequired','lab')):
        if l.get(k): req[n]=l[k]
    return [c,r,sec(l.get('buildTime') or l.get('upgradeTime') or l.get('researchTime')),req,l.get('capacity') or 0]
def bild(k): return k if os.path.exists(os.path.join(PUB,'bilder',k+'.png')) else None
G={}
for f in glob.glob(os.path.join(data,'home','**','*.json'),recursive=True):
    d=json.load(open(f))
    if not isinstance(d,dict) or 'dataId' not in d or '/helpers/' in f: continue
    i=d['dataId'];e=dict(n=DE.get(d['name'],d['name']),k=KAT.get(d.get('category'),'geb'),b=bild(f'd{i}'))
    if e['k']=='ausr':
        e.update(episch=d['rarity']!='Common',held=HELD.get(d['hero'],''),erz={l['level']:[l['upgradeShinyOre'],l['upgradeGlowingOre'],l['upgradeStarryOre'],l['blacksmithLevelRequired']] for l in d['levels']})
    else: e['l']={l['level']:eintrag(l) for l in d.get('levels',[])}
    G[i]=e
for k,v in json.load(open(os.path.join(HIER,'th19.json'))).items():
    if k.startswith('_'): continue
    i=int(k)
    if i not in G:
        if i not in NEU: continue
        G[i]=dict(n=NEU[i][0],k=NEU[i][1],b=None,l={})
    for L,(c,r,s) in v.items():
        req={'th':19}
        if i in(4000195,4000196): req['lab']=17
        if G[i]['k']=='held': req['hh']=13  # Annahme: Halle 12 endete beim alten Heldenmaximum
        G[i]['l'].setdefault(int(L),[c,r,s,req,0])
items=[]
for f in sorted(glob.glob(os.path.join(data,'magic-items','*','*.json'))):
    d=json.load(open(f));items.append(dict(id=d['id'],max=d.get('maxCapacity'),b=bild('x_'+d['id']),art=d['itemType']))
open(os.path.join(PUB,'spiel.js'),'w').write('const SPIEL='+json.dumps(dict(g=G,items=items),ensure_ascii=False,separators=(',',':'))+';')
print(len(G),'Einträge,',len(items),'Gegenstände')
