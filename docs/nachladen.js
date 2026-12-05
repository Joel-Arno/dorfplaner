// Sucht selbst nach neueren Spieldaten (Sammlung ClashKingAssets auf GitHub) und legt sie über die eingebauten.
// Es werden nur Daten abgerufen, nichts über dich oder dein Dorf gesendet.
const NL={
  v:1, // hochzählen, wenn sich die Umwandlung ändert
  api:'https://api.github.com/repos/ClashKingInc/ClashKingAssets/commits?path=assets/static_data.json&per_page=1',
  roh:sha=>`https://raw.githubusercontent.com/ClashKingInc/ClashKingAssets/${sha}/assets/`,
  abstand:24*3600e3,
};
const KAT={buildings:'geb',traps:'falle',troops:'truppe',guardians:'geb',spells:'zauber',heroes:'held',pets:'tier',equipment:'ausr'};
const VORAUS={required_townhall:'th',required_hero_tavern_level:'hh',required_pet_house_level:'ph',required_lab_level:'lab'};
const WERTE={hitpoints:'Lebenspunkte',dps:'Schaden pro Sekunde',damage:'Schaden',death_damage:'Schaden beim Besiegen',duration:'Wirkdauer (s)',radius:'Radius'};
const WERTNAMEN=[...Object.values(WERTE),'Heilung'];

// Fremde Texte landen im HTML, deshalb ohne Sonderzeichen
const sauber=s=>String(s).replace(/[<>&"`]/g,'').replace(/'/g,'’').slice(0,80);
const zahl=x=>typeof x==='number'&&Number.isFinite(x)?x:null;

// Rohdaten in das Format der App umwandeln (gleiche Regeln wie werkzeug/build.py)
function wandle(D,DE){
  const g={},w={};
  for(const [kat,k] of Object.entries(KAT))for(const e of D[kat]){
    if((e.village??'home')!=='home')continue;
    const id=zahl(e._id);if(!id)continue;
    const eintrag={n:sauber(DE[e.TID?.name]??e.name),k:e.production_building==='Workshop'?'maschine':k};
    g[id]=eintrag;
    if(k==='ausr')continue;
    const L={},W={};let vor=null;
    for(const l of [...e.levels].sort((a,b)=>a.level-b.level)){
      const n=zahl(l.level);if(n===null)continue;
      let res=e.upgrade_resource,preis,zeit;
      if('build_cost' in l||kat==='buildings'||kat==='traps'){ // Preis steht beim Ziel-Level
        preis=l.build_cost;zeit=l.build_time;if(l.alt_upgrade_resource)res='Gold or Elixir';
      }else{                                                   // Preis steht beim Level davor
        preis=vor?vor.upgrade_cost:0;zeit=vor?vor.upgrade_time:0;
      }
      const req={};for(const [lang,kurz] of Object.entries(VORAUS))if(zahl(l[lang]))req[kurz]=l[lang];
      L[n]=[zahl(preis),res?sauber(res):null,zahl(zeit)||0,req,0];vor=l;
      const s={};for(const [feld,titel] of Object.entries(WERTE))if(zahl(l[feld]))s[titel]=l[feld];
      if(kat==='spells'&&l.damage<0){delete s.Schaden;s.Heilung=-l.damage}
      if(Object.keys(s).length)W[n]=s;
    }
    eintrag.l=L;w[id]=W;
  }
  return {g,w};
}

// Nur übernehmen, wenn die neuen Daten vollständig aussehen
function plausibel(neu,alt){
  const mass=g=>{let eintraege=0,stufen=0,preise=0;for(const e of Object.values(g)){eintraege++;for(const l of Object.values(e.l||{})){stufen++;if(l[0]!==null)preise++}}return {eintraege,stufen,preise}};
  const a=mass(alt),n=mass(neu),rathaus=g=>Math.max(0,...Object.keys(g[1000001]?.l||{}).map(Number));
  return rathaus(neu)>=rathaus(alt)&&['eintraege','stufen','preise'].every(k=>n[k]>=a[k]*.9);
}

if(typeof module!=='undefined')module.exports={wandle,plausibel,WERTNAMEN};
else{
  const BASIS={g:SPIEL.g,details:{...DETAILS},sha:SPIEL.sha,stand:SPIEL.stand};
  var datenInfo={sha:BASIS.sha,stand:BASIS.stand,geprueft:lies('dp.geprueft',0),meldung:'',laeuft:false};

  // Neue Daten über die eingebauten legen: Bilder, Texte und Zusatzwerte bleiben erhalten
  const uebernimm=c=>{
    const g={...BASIS.g};
    for(const [id,e] of Object.entries(c.g))g[id]={b:null,...BASIS.g[id],...e};
    for(const [id,w] of Object.entries(c.w)){
      const alt=BASIS.details[id]||{w:{}},zusammen={...alt.w};
      for(const L of new Set([...Object.keys(alt.w),...Object.keys(w)])){
        const zusatz=Object.fromEntries(Object.entries(alt.w[L]||{}).filter(([k])=>!WERTNAMEN.includes(k)));
        const s={...w[L],...zusatz};if(Object.keys(s).length)zusammen[L]=s;else delete zusammen[L];
      }
      DETAILS[id]={...alt,w:zusammen};
    }
    SPIEL.g=g;datenInfo.sha=c.sha;datenInfo.stand=c.stand;
  };

  // Schon geladene Daten sofort verwenden
  const gemerkt=lies('dp.spieldaten',null);
  if(gemerkt){
    if(gemerkt.v===NL.v&&gemerkt.stand>BASIS.stand)try{uebernimm(gemerkt)}catch{localStorage.removeItem('dp.spieldaten')}
    else localStorage.removeItem('dp.spieldaten'); // veraltet, z. B. weil die App selbst neuere Daten mitbringt
  }

  const hole=async(url,ms)=>{const r=await fetch(url,{signal:AbortSignal.timeout?.(ms),referrerPolicy:'no-referrer'});if(!r.ok)throw new Error(r.status);return r.json()};

  var pruefeDaten=async function(vonHand){
    if(datenInfo.laeuft||(!vonHand&&Date.now()-datenInfo.geprueft<NL.abstand))return;
    datenInfo.laeuft=true;datenInfo.meldung=vonHand?'Suche läuft …':'';if(vonHand)neuZeichnen();
    try{
      const [c]=await hole(NL.api,15000),sha=c?.sha,stand=c?.commit?.committer?.date;
      if(!/^[0-9a-f]{40}$/.test(sha)||!/^\d{4}-\d\d-\d\dT/.test(stand))throw new Error('Antwort');
      // Ab hier erst morgen wieder, auch wenn das Laden scheitert (spart mobile Daten)
      datenInfo.geprueft=Date.now();localStorage.setItem('dp.geprueft',datenInfo.geprueft);
      const marke=`${NL.v}:${sha}`; // unbrauchbaren Stand nur von Hand erneut laden
      if(sha!==datenInfo.sha&&stand>datenInfo.stand&&(vonHand||lies('dp.abgelehnt',null)!==marke)){
        const [D,DE]=await Promise.all([hole(NL.roh(sha)+'static_data.json',90000),hole(NL.roh(sha)+'translations/DE.json',60000)]);
        let neu;
        try{neu={v:NL.v,sha,stand,...wandle(D,DE)};if(!plausibel(neu.g,BASIS.g))throw new Error('unvollständig')}
        catch(err){localStorage.setItem('dp.abgelehnt',JSON.stringify(marke));throw err}
        uebernimm(neu);
        try{localStorage.setItem('dp.spieldaten',JSON.stringify(neu))}catch{} // Speicher voll: gilt dann nur bis zum Schließen
        datenInfo.meldung='Neue Spieldaten geladen.';
      }else datenInfo.meldung=vonHand?'Du hast schon die neuesten Daten.':'';
    }catch{datenInfo.meldung=vonHand?'Das hat nicht geklappt. Die bisherigen Daten bleiben.':''}
    datenInfo.laeuft=false;neuZeichnen();
  };
  // Nicht neu zeichnen, solange etwas im Eingabefeld steht
  var neuZeichnen=()=>{if(!document.getElementById('exporttext')?.value)zeichne()};
}
