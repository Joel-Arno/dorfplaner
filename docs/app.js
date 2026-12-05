let tab=new URLSearchParams(location.search).get('tab')||'bau';const offen=new Set();let meldung='';
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const num=x=>Number.isFinite(+x)?+x:0;
const f=n=>n.toLocaleString('de-DE');
const kurz=n=>n>=1e9?f(+(n/1e9).toFixed(2))+' Mrd':n>=1e6?f(+(n/1e6).toFixed(n>=1e8?0:1))+' Mio':f(n);
const dauer=s=>{const d=s/86400|0,h=s%86400/3600|0,m=s%3600/60|0;return d?`${d} T${h?` ${h} Std`:''}`:h?`${h} Std${m?` ${m} Min`:''}`:`${Math.max(1,m)} Min`};
const datum=(ms,j)=>new Date(ms).toLocaleDateString('de-DE',{day:'numeric',month:'short',...(j?{year:'numeric'}:{})});
const bildVon={gold:'x_gold',elixier:'x_elixir',dunkel:'x_dark-elixir',juwel:'x_gem',glanz:'x_shiny-ore',leucht:'x_glowy-ore',stern:'x_starry-ore'};
// Spielbild, sonst eigene Zeichnung
const ic=(bild,ersatz)=>bild?`<img class="ic" src="bilder/${bild}.png" alt="" loading="lazy">`:`<svg class="ic" viewBox="0 0 64 64">${ART[ersatz]||ART.hammer}</svg>`;
const icR=k=>ic(bildVon[k],k);
const ERSATZ={geb:'hammer',falle:'falle',truppe:'truppe',zauber:'zauber',maschine:'maschine',held:'hammer',tier:'tier',ausr:'hammer'};
const sec=(titel,tag,inhalt,cls='')=>`<section class="${cls}"><h2>${titel}${tag?`<span class="tag">${tag}</span>`:''}</h2>${inhalt}</section>`;
const grid=a=>`<div class="grid">${a.join('')}</div>`;
const klappe=(id,rows,cut)=>rows.slice(0,cut).join('')+(rows.length>cut?`<details data-id="${id}" ${offen.has(id)?'open':''}><summary>${rows.length-cut} weitere anzeigen</summary>${rows.slice(cut).join('')}</details>`:'');

// ---------- Export lesen ----------
const TEILE=['guardians','buildings','traps','units','siege_machines','heroes','spells','pets','equipment'];
function liesExport(text){
  let j;try{j=JSON.parse(text.trim())}catch{throw new Error('Das ist kein vollständiger Export. Bitte im Spiel neu kopieren und komplett einfügen.')}
  if(!j||!Array.isArray(j.buildings)||!num(j.timestamp))throw new Error('In dem Text fehlen die Gebäude oder der Zeitstempel. Ist es wirklich der Dorf-Export?');
  const o={timestamp:num(j.timestamp)};
  for(const t of TEILE)o[t]=(Array.isArray(j[t])?j[t]:[]).filter(e=>e&&num(e.data)&&Number.isFinite(e.lvl)).map(e=>({data:num(e.data),lvl:num(e.lvl),cnt:num(e.cnt)||1,timer:num(e.timer)}));
  return o; // Spielertag, Deko usw. werden bewusst nicht gespeichert
}
function dorf(){
  const x=wert('export');if(!x||!Array.isArray(x.buildings))return null;
  const stufe=id=>Math.max(0,...x.buildings.filter(b=>b.data===id).map(b=>num(b.lvl)));
  const grenze={th:stufe(1000001),lab:stufe(1000007),hh:stufe(1000071),ph:stufe(1000068),schmiede:stufe(1000070)};
  const darf=r=>Object.entries(r||{}).every(([k,v])=>grenze[k]>=v);
  const d={zeit:num(x.timestamp),grenze,ups:[],lauf:[],helden:[],unbekannt:[],ohnePreis:0,bisMax:{},bisMaxOffen:{},cap:{gold:0,elixier:0,dunkel:0}};
  const RES={'Gold':'gold','Elixir':'elixier','Dark Elixir':'dunkel','Gold or Elixir':'mauer'};
  const CAP={1000005:'gold',1000003:'elixier',1000024:'dunkel'};
  const TYP={geb:'Bauarbeiter',falle:'Bauarbeiter',truppe:'Labor',zauber:'Labor',maschine:'Labor',held:'Held',tier:'Tierhaus'};
  for(const teil of TEILE)for(const e of teil==='equipment'?[]:x[teil]||[]){
    const id=num(e.data),lvl=num(e.lvl),n=num(e.cnt)||1,rest=num(e.timer),g=SPIEL.g[id];
    if(!g){d.unbekannt.push(id);if(rest)d.lauf.push({name:`Unbekannt (ID ${id})`,ers:'hammer',typ:'',lvl,rest,dauer:0});continue}
    const basis={id,name:g.n,bild:g.b,ers:id===1000010?'mauer':ERSATZ[g.k],typ:TYP[g.k],lvl};
    if(CAP[id])d.cap[CAP[id]]+=(g.l[lvl]?.[4]||0)*n;
    const stufen=Object.keys(g.l||{}).map(Number).filter(L=>L>lvl&&darf(g.l[L][3])).sort((a,b)=>a-b);
    if(g.k==='held')d.helden.push({...basis,max:Math.max(lvl,...stufen)});
    const next=g.l?.[lvl+1];
    // Summe bis Max: bei laufenden Upgrades ist die nächste Stufe schon bezahlt
    for(const L of stufen){if(rest&&L===lvl+1)continue;const [c,r]=g.l[L],k=RES[r];if(!k)continue;if(c)d.bisMax[k]=(d.bisMax[k]||0)+c*n;else if(c===null){d.bisMaxOffen[k]=(d.bisMaxOffen[k]||0)+n;d.ohnePreis+=n}}
    if(rest){const t=next?.[2]||0;d.lauf.push({...basis,rest,dauer:t>=rest?t:0});continue}
    if(stufen[0]===lvl+1){const [c,r,t]=next,k=RES[r];if(k&&(c||c===null))d.ups.push({...basis,res:k,kosten:c,dauer:t,n})}
  }
  return d;
}

// ---------- Bauplan ----------
function upRow(u){
  return `<div class="row item tipp" data-item="${u.id}" data-lvl="${u.lvl}" role="button" tabindex="0">${ic(u.bild,u.ers)}<div><div class="top"><b>${u.name}${u.n>1?` ×${u.n}`:''}</b></div><div class="meta">${u.typ} · Level ${u.lvl} → ${u.lvl+1}${u.dauer?' · '+dauer(u.dauer):''}</div><div class="meta"><b>${u.kosten===null?'Kosten noch unbekannt':kurz(u.kosten)+(u.n>1?' je Stück':'')}</b></div></div></div>`;
}
function bau(d){
  const jetzt=Date.now()/1000;
  const gr=[['gold','Gold'],['elixier','Elixier'],['dunkel','Dunkles Elixier'],['mauer','Mauern (Gold oder Elixier)']].map(([k,name])=>{
    const u=d.ups.filter(x=>x.res===k).sort((a,b)=>(a.kosten??Infinity)-(b.kosten??Infinity));if(!u.length)return'';
    const s=u.reduce((a,x)=>a+(x.kosten||0)*x.n,0),fehlt=u.filter(x=>x.kosten===null).reduce((a,x)=>a+x.n,0);
    return sec(name,`${u.reduce((a,x)=>a+x.n,0)} Upgrades`,`<div class="sum">${icR(k)}<div><b>${kurz(s)}</b><div class="meta">nächste Stufe von allem${fehlt?` (ohne ${fehlt} mit unbekanntem Preis)`:''}<br>bis Max ${d.bisMaxOffen[k]?`mindestens ${kurz(d.bisMax[k]||0)} · ${f(d.bisMaxOffen[k])} Stufen ohne Preis`:kurz(d.bisMax[k]||0)}</div></div></div>`+klappe(k,u.map(upRow),3));
  }).join('');
  const lauf=[...d.lauf].sort((a,b)=>a.rest-b.rest).map(r=>{const rest=Math.max(0,d.zeit+r.rest-jetzt);
    return `<div class="row item ${r.id?'tipp':''}" ${r.id?`data-item="${r.id}" data-lvl="${r.lvl}" data-rest="${r.rest}" role="button" tabindex="0"`:''}>${ic(r.bild,r.ers)}<div><div class="top"><b>${r.name}</b><span class="pill ${rest?'':'gelb'}">${rest?dauer(rest):'fertig'}</span></div><div class="meta">${r.typ} · ${r.lvl?`Level ${r.lvl} → ${r.lvl+1}`:'Neubau'} · ${rest?'fertig':'seit'} ${datum((d.zeit+r.rest)*1000)}${rest?'':' · neuen Export einfügen'}</div>${r.dauer?`<div class="bar"><i class="gr" style="width:${(1-rest/r.dauer)*100}%"></i></div>`:''}</div></div>`});
  return sec('Läuft gerade',`${lauf.length}`,lauf.length?klappe('lauf',lauf,4):'<div class="meta">Im Export läuft nichts.</div>','wide')+gr
  +sec('Helden','',d.helden.map(h=>`<div class="row item tipp" data-item="${h.id}" data-lvl="${h.lvl}" role="button" tabindex="0">${ic(h.bild,h.ers)}<div><div class="top"><b>${h.name}</b><span>${h.lvl} / ${h.max}</span></div><div class="bar"><i style="width:${h.lvl/h.max*100}%"></i></div></div></div>`).join(''))
  +sec('Datenstand',datum(Date.parse(datenInfo.stand),true),`<div class="text">Preise, Zeiten und Level stammen aus der Sammlung ClashKingAssets. Die App sucht beim Öffnen selbst nach neueren Daten, höchstens einmal am Tag.${datenInfo.geprueft?` Zuletzt geprüft: ${new Date(datenInfo.geprueft).toLocaleString('de-DE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} Uhr.`:''}${d.ohnePreis?` Bei ${d.ohnePreis} Stufen fehlt der Preis.`:''}${d.unbekannt.length?` Nicht erkannt: ID ${[...new Set(d.unbekannt)].join(', ')}.`:''}</div><button class="knopf grau" id="pruefen" ${datenInfo.laeuft?'disabled':''}>Jetzt prüfen</button>${datenInfo.meldung?`<div class="meta">${datenInfo.meldung}</div>`:''}`);
}

// ---------- Events ----------
const EV=[['Weihnachtsbaum (Clashmas)','2026-12-01','2027-01-01'],['Clankriegsliga','2026-12-01','2026-12-11'],['Gold Pass: Winter Hunt','2026-12-01','2027-01-01'],['Truppen-Event: Frost-Yeti','2026-12-04','2026-12-05'],['Craft-Event + Blizzard-Axt','2026-12-09','2026-12-23'],['Frost-Zeitalter-Kosmetik ab','2026-12-15'],['Clanspiele','2026-12-22','2026-12-28'],['Helden-Jagd (Challenge)','2026-12-23','2027-01-01'],['Truppen-Event: Mega C.O.O.K.I.E','2026-12-28','2026-12-29']];
function events(){
  const t=new Date();t.setHours(0,0,0,0);
  const rows=EV.map(([n,a,b],i)=>{const A=new Date(a+'T00:00'),B=new Date((b||a)+'T00:00'),d=Math.round((A-t)/864e5),live=t>=A&&t<=B;return `<div class="row tipp" data-ev="${i}" role="button" tabindex="0"><div class="top"><b>${n}</b><span class="pill ${live?'':'no'}">${live?'läuft':t>B?'vorbei':d===1?'morgen':`in ${d} Tagen`}</span></div><div class="meta">${datum(+A)}${b?' – '+datum(+B):''}</div></div>`}).join('');
  return sec('Dezember 2026','Stand 5. Dez.',rows+'<div class="note">Quelle: <a href="https://supercell.com/en/games/clashofclans/blog/news/the-winter-hunt-has-begun/">Supercell, „The Winter Hunt Has Begun“</a>. Raid-Wochenenden stehen dort nicht. Der Kalender aktualisiert sich nicht von selbst. Tippe auf ein Event für mehr.</div>')
  +sec('Neu mit Rathaus 19','seit 16. Nov.','<div class="text">Stachelturm, Feuerwerkerin-Turm, Beschützerschrein, Squad-Kaserne mit Squads, Heroischer Zauber, Mauern bis Level 20 und legendäre Ausrüstung.</div><div class="note">Quelle: <a href="https://supercell.com/en/games/clashofclans/blog/release-notes/the-clash-of-titans-update-is-rolling-out/">Supercell Release Notes</a></div>');
}

// ---------- Mehr ----------
const exportBox=()=>`<div class="text">Im Spiel: <b>Einstellungen → Weitere Einstellungen → Datenexport → Kopieren</b>. Dann hier einfügen.</div><textarea id="exporttext" placeholder="Export hier einfügen" style="margin-top:8px"></textarea><button class="knopf" id="einlesen">Dorf einlesen</button>${meldung?`<div class="fehler">${esc(meldung)}</div>`:''}`;
const mehr=()=>sec('Dorf-Export','',exportBox())
+sec('Gespeichert','','<div class="text">Dein Export bleibt nur in diesem Browser. Auf einem anderen Gerät fügst du ihn dort ein.</div>'+(dorf()?'<button class="knopf grau" id="loeschen">Dorf von diesem Gerät löschen</button>':''))
+sec('Auf den Home-Bildschirm','','<div class="text">Wenn du magst: in Safari auf <b>Teilen</b> und dann <b>Zum Home-Bildschirm</b> tippen. Den Export dann dort einfügen.</div>');

// ---------- Zeichnen & Bedienen ----------
function zeichne(){
  if(tab!=='mehr'&&tab!=='events')tab='bau';
  const d=dorf();
  document.getElementById('sub').textContent=d?`Rathaus ${d.grenze.th} · Stand: Export vom ${datum(d.zeit*1000,true)}`:'Noch kein Dorf eingelesen';
  const m=document.getElementById('inhalt');
  m.innerHTML=tab==='mehr'?mehr():tab==='events'?events():!d?sec('Willkommen','',exportBox(),'wide'):bau(d);
  document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
}
const $=id=>document.getElementById(id);
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const ds=b.dataset;
  if(ds.t){tab=ds.t;meldung='';scrollTo(0,0)}
  else if(b.id==='einlesen'){try{setze('export',liesExport($('exporttext').value));meldung='';tab='bau';scrollTo(0,0)}catch(err){meldung=err.message}}
  else if(b.id==='pruefen'){pruefeDaten(true);return}
  else if(b.id==='loeschen'){if(!confirm('Gespeichertes Dorf von diesem Gerät löschen?'))return;loesche()}
  else return;
  zeichne();
});
document.addEventListener('toggle',e=>{const i=e.target.dataset?.id;if(i)e.target.open?offen.add(i):offen.delete(i)},true);
setInterval(()=>{if(tab==='bau'&&dorf())zeichne()},60000); // Restzeiten auffrischen
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pruefeDaten()});
zeichne();
pruefeDaten();
