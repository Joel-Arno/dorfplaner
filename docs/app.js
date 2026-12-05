let tab=new URLSearchParams(location.search).get('tab')||'bau';const offen=new Set();let meldung='',syncMeldung='';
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
  const d={zeit:num(x.timestamp),grenze,ups:[],lauf:[],helden:[],ausr:[],unbekannt:[],ohnePreis:0,bisMax:{},bisMaxOffen:{},cap:{gold:0,elixier:0,dunkel:0}};
  const RES={'Gold':'gold','Elixir':'elixier','Dark Elixir':'dunkel','Gold or Elixir':'mauer'};
  const CAP={1000005:'gold',1000003:'elixier',1000024:'dunkel'};
  const TYP={geb:'Bauarbeiter',falle:'Bauarbeiter',truppe:'Labor',zauber:'Labor',maschine:'Labor',held:'Held',tier:'Tierhaus'};
  for(const teil of TEILE)for(const e of x[teil]||[]){
    const id=num(e.data),lvl=num(e.lvl),n=num(e.cnt)||1,rest=num(e.timer),g=SPIEL.g[id];
    if(!g){d.unbekannt.push(id);if(rest)d.lauf.push({name:`Unbekannt (ID ${id})`,ers:'hammer',typ:'',lvl,rest,dauer:0});continue}
    if(g.k==='ausr'){d.ausr.push({id,g,lvl});continue}
    const basis={name:g.n,bild:g.b,ers:id===1000010?'mauer':ERSATZ[g.k],typ:TYP[g.k],lvl};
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

// ---------- Lager ----------
const L=k=>num(wert('lager.'+k,0));
const ITEMS={'builder-potion':'Bautrank','research-potion':'Forschungstrank','hero-potion':'Heldentrank','pet-potion':'Tiertrank','power-potion':'Machttrank','super-potion':'Supertrank','resource-potion':'Rohstofftrank','clock-tower-potion':'Uhrenturmtrank','book-of-building':'Buch des Bauens','book-of-fighting':'Buch des Kampfes','book-of-heroes':'Buch der Helden','book-of-spells':'Buch der Zauber','book-of-everything':'Buch für alles','hammer-of-building':'Bauhammer','hammer-of-fighting':'Kampfhammer','hammer-of-heroes':'Heldenhammer','hammer-of-spells':'Zauberhammer','wall-ring':'Mauerringe','shovel-of-obstacles':'Schaufel','builder-star-jar':'Bausternglas','builder-bite':'Baumeister-Häppchen','study-soup':'Lernsuppe','mighty-morsel':'Heldenhappen','power-pancakes':'Power-Pfannkuchen','clan-castle-cake':'Clanburg-Kuchen'};
const zahl=(k,name,bild,cap)=>`<div class="cell">${ic(bild||bildVon[k],k)}<small>${name}</small><input inputmode="numeric" data-k="${k}" value="${L(k)?f(L(k)):''}" placeholder="0" aria-label="${name}">${cap?`<div class="bar"><i style="width:${Math.min(100,L(k)/cap*100)}%"></i></div><em>von ${kurz(cap)}</em>`:''}</div>`;
const stk=i=>`<div class="cell">${ic(i.b,'zauber')}<small>${ITEMS[i.id]||i.id}</small><div class="step"><button data-k="${i.id}" data-d="-1">−</button><b>${L(i.id)}</b><button data-k="${i.id}" data-d="1" data-m="${i.max||''}">+</button></div><em>${i.max?'max. '+i.max:'&nbsp;'}</em></div>`;
const erzFelder=()=>grid([zahl('glanz','Glänzendes Erz'),zahl('leucht','Leuchtendes Erz'),zahl('stern','Sternenerz')]);
function lager(d){
  const items=SPIEL.items.map(stk);
  return sec('Ressourcen','selbst eintragen',grid([zahl('gold','Gold',0,d.cap.gold),zahl('elixier','Elixier',0,d.cap.elixier),zahl('dunkel','Dunkles Elixier',0,d.cap.dunkel),zahl('juwel','Juwelen'),zahl('baugold','Bauarbeiter-Gold'),zahl('bauelix','Bauarbeiter-Elixier')]))
  +sec('Erze','',erzFelder())
  +sec('Medaillen','',grid([zahl('liga','Liga-Medaillen'),zahl('raid','Raid-Medaillen'),zahl('rang','Ranglisten-Medaillen'),zahl('hauptstadt','Hauptstadtgold')]))
  +sec('Magische Gegenstände','',klappe('items',[...chunk(items,3).map(grid)].map(g=>`<div style="margin-bottom:8px">${g}</div>`),3),'wide');
}
const chunk=(a,n)=>a.length?[a.slice(0,n),...chunk(a.slice(n),n)]:[];

// ---------- Bauplan ----------
function upRow(u){
  const have=u.res==='mauer'?Math.max(L('gold'),L('elixier')):L(u.res);
  const pill=u.kosten===null?'<span class="pill no">Preis fehlt</span>':have>=u.kosten?'<span class="pill">reicht</span>':`<span class="pill no">fehlt ${kurz(u.kosten-have)}</span>`;
  return `<div class="row item">${ic(u.bild,u.ers)}<div><div class="top"><b>${u.name}${u.n>1?` ×${u.n}`:''}</b>${pill}</div><div class="meta">${u.typ} · Level ${u.lvl} → ${u.lvl+1}${u.dauer?' · '+dauer(u.dauer):''}</div><div class="meta"><b>${u.kosten===null?'Kosten noch unbekannt':kurz(u.kosten)+(u.n>1?' je Stück':'')}</b></div></div></div>`;
}
function bau(d){
  const jetzt=Date.now()/1000;
  const gr=[['gold','Gold'],['elixier','Elixier'],['dunkel','Dunkles Elixier'],['mauer','Mauern (Gold oder Elixier)']].map(([k,name])=>{
    const u=d.ups.filter(x=>x.res===k).sort((a,b)=>(a.kosten??Infinity)-(b.kosten??Infinity));if(!u.length)return'';
    const s=u.reduce((a,x)=>a+(x.kosten||0)*x.n,0),fehlt=u.filter(x=>x.kosten===null).reduce((a,x)=>a+x.n,0);
    return sec(name,`${u.reduce((a,x)=>a+x.n,0)} Upgrades`,`<div class="sum">${icR(k)}<div><b>${kurz(s)}</b><div class="meta">nächste Stufe von allem${fehlt?` (ohne ${fehlt} ohne Preis)`:''}<br>bis Max ${d.bisMaxOffen[k]?`mindestens ${kurz(d.bisMax[k]||0)} · ${f(d.bisMaxOffen[k])} Stufen ohne Preis`:kurz(d.bisMax[k]||0)}</div></div></div>`+klappe(k,u.map(upRow),3));
  }).join('');
  const lauf=[...d.lauf].sort((a,b)=>a.rest-b.rest).map(r=>{const rest=Math.max(0,d.zeit+r.rest-jetzt);
    return `<div class="row item">${ic(r.bild,r.ers)}<div><div class="top"><b>${r.name}</b><span class="pill ${rest?'':'gelb'}">${rest?dauer(rest):'fertig'}</span></div><div class="meta">${r.typ} · ${r.lvl?`Level ${r.lvl} → ${r.lvl+1}`:'Neubau'} · ${rest?'fertig':'seit'} ${datum((d.zeit+r.rest)*1000)}${rest?'':' · neuen Export einfügen'}</div>${r.dauer?`<div class="bar"><i class="gr" style="width:${(1-rest/r.dauer)*100}%"></i></div>`:''}</div></div>`});
  return sec('Läuft gerade',`${lauf.length}`,lauf.length?klappe('lauf',lauf,4):'<div class="meta">Im Export läuft nichts.</div>','wide')+gr
  +sec('Helden','',d.helden.map(h=>`<div class="row item">${ic(h.bild,h.ers)}<div><div class="top"><b>${h.name}</b><span>${h.lvl} / ${h.max}</span></div><div class="bar"><i style="width:${h.lvl/h.max*100}%"></i></div></div></div>`).join(''))
  +sec('Datenlücken','',`<div class="text">Rathaus 19 ist neu. ${d.ohnePreis?`Für ${d.ohnePreis} Upgrade-Stufen kenne ich den Preis noch nicht; sie fehlen in den Summen.`:''} Manche neue Stufen können ganz fehlen, zum Beispiel beim Großen Wächter, bei Tieren und Zaubern.${d.unbekannt.length?` Nicht erkannt: ID ${[...new Set(d.unbekannt)].join(', ')}.`:''}</div>`);
}

// ---------- Erze ----------
const ziele=()=>(Array.isArray(wert('ziele'))?wert('ziele'):[]).map(z=>({id:num(z.id),bis:num(z.bis)}));
function erz(d){
  const have=[L('glanz'),L('leucht'),L('stern')],inc=['inc_glanz','inc_leucht','inc_stern'].map(L);
  const maxVon=a=>Math.max(a.lvl,...Object.keys(a.g.erz).map(Number).filter(l=>a.g.erz[l][3]<=d.grenze.schmiede));
  const kosten=(a,bis)=>{const c=[0,0,0];for(let l=a.lvl+1;l<=bis;l++)(a.g.erz[l]||[]).slice(0,3).forEach((v,i)=>c[i]+=v);return c};
  let sum=[0,0,0];const z=ziele();
  const rows=z.map((zi,i)=>{const a=d.ausr.find(x=>x.id===zi.id);if(!a)return'';const max=maxVon(a),bis=Math.min(max,Math.max(zi.bis,a.lvl)),c=kosten(a,bis);sum=sum.map((v,j)=>v+c[j]);
    const w=Math.max(...sum.map((v,j)=>v<=have[j]?0:inc[j]?(v-have[j])/inc[j]:Infinity));
    const wann=a.lvl>=bis?'erreicht':w===0?'jetzt möglich':w===Infinity?'Einkommen fehlt':datum(Date.now()+Math.ceil(w*7)*864e5,true);
    return `<div class="row item">${ic(a.g.b,'hammer')}<div><div class="top"><b>${i+1}. ${a.g.n}</b><span class="pill ${w===Infinity?'no':''}">${wann}</span></div><div class="meta">${a.g.held} · Level ${a.lvl} → ${bis} · Glanz ${f(c[0])} · Leucht ${f(c[1])}${a.g.episch?` · Stern ${f(c[2])}`:''}</div><div class="zielknopf"><select data-ziel="${i}" aria-label="Ziellevel">${Array.from({length:max-a.lvl},(_,k)=>a.lvl+k+1).map(l=>`<option value="${l}" ${l===bis?'selected':''}>bis Level ${l}</option>`).join('')}</select><button class="mini" data-hoch="${i}" aria-label="nach oben">▲</button><button class="mini" data-weg="${i}" aria-label="entfernen">✕</button></div></div></div>`}).join('');
  const frei=d.ausr.filter(a=>maxVon(a)>a.lvl&&!z.some(x=>x.id===a.id)).sort((a,b)=>a.g.held.localeCompare(b.g.held)||a.g.n.localeCompare(b.g.n));
  const all=d.ausr.reduce((s,a)=>kosten(a,maxVon(a)).map((v,i)=>v+s[i]),[0,0,0]);
  return sec('Dein Erzlager','',erzFelder(),'wide')
  +sec('Deine Ziele','oben = zuerst',`<select id="neuziel"><option value="">+ Ausrüstung als Ziel wählen …</option>${frei.map(a=>`<option value="${a.id}">${a.g.held}: ${a.g.n} (Level ${a.lvl})</option>`).join('')}</select>${rows}`)
  +sec('Erz pro Woche','deine Schätzung',grid([zahl('inc_glanz','Glänzend',bildVon.glanz),zahl('inc_leucht','Leuchtend',bildVon.leucht),zahl('inc_stern','Sterne',bildVon.stern)])+`<h2 style="margin-top:14px">Alles bis Max</h2>`+grid([['glanz','Glänzend'],['leucht','Leuchtend'],['stern','Sterne']].map(([k,n],i)=>`<div class="cell">${icR(k)}<small>${n}</small><b>${f(all[i])}</b></div>`))+'<div class="note">Ohne legendäre und noch unbekannte Ausrüstung.</div>')
  +sec('Legendäre Ausrüstung','ab 9. Dez.','<div class="text">Die <b>Blizzard-Axt</b> (Barbarenkönig) geht bis Level 33 und kostet insgesamt 79.760 Glanz-, 5.100 Leucht- und 705 Sternenerz. Die Kosten je Level sind noch nicht bekannt.</div>');
}

// ---------- Events ----------
const EV=[['Weihnachtsbaum (Clashmas)','2026-12-01','2027-01-01'],['Clankriegsliga','2026-12-01','2026-12-11'],['Gold Pass: Winter Hunt','2026-12-01','2027-01-01'],['Truppen-Event: Frost-Yeti','2026-12-04','2026-12-05'],['Craft-Event + Blizzard-Axt','2026-12-09','2026-12-23'],['Frost-Zeitalter-Kosmetik ab','2026-12-15'],['Clanspiele','2026-12-22','2026-12-28'],['Helden-Jagd (Challenge)','2026-12-23','2027-01-01'],['Truppen-Event: Mega C.O.O.K.I.E','2026-12-28','2026-12-29']];
function events(){
  const t=new Date();t.setHours(0,0,0,0);
  const rows=EV.map(([n,a,b])=>{const A=new Date(a+'T00:00'),B=new Date((b||a)+'T00:00'),d=Math.round((A-t)/864e5),live=t>=A&&t<=B;return `<div class="row"><div class="top"><b>${n}</b><span class="pill ${live?'':'no'}">${live?'läuft':t>B?'vorbei':d===1?'morgen':`in ${d} Tagen`}</span></div><div class="meta">${datum(+A)}${b?' – '+datum(+B):''}</div></div>`}).join('');
  return sec('Dezember 2026','Stand 5. Dez.',rows+'<div class="note">Quelle: <a href="https://supercell.com/en/games/clashofclans/blog/news/the-winter-hunt-has-begun/">Supercell, „The Winter Hunt Has Begun“</a>. Raid-Wochenenden stehen dort nicht. Der Kalender aktualisiert sich nicht von selbst.</div>')
  +sec('Neu mit Rathaus 19','seit 16. Nov.','<div class="text">Stachelturm, Feuerwerkerin-Turm, Beschützerschrein, Squad-Kaserne mit Squads, Heroischer Zauber, Mauern bis Level 20 und legendäre Ausrüstung.</div><div class="note">Quelle: <a href="https://supercell.com/en/games/clashofclans/blog/release-notes/the-clash-of-titans-update-is-rolling-out/">Supercell Release Notes</a></div>');
}

// ---------- Mehr ----------
const exportBox=()=>`<div class="text">Im Spiel: <b>Einstellungen → Weitere Einstellungen → Datenexport → Kopieren</b>. Dann hier einfügen.</div><textarea id="exporttext" placeholder="Export hier einfügen" style="margin-top:8px"></textarea><button class="knopf" id="einlesen">Dorf einlesen</button>${meldung?`<div class="fehler">${esc(meldung)}</div>`:''}`;
const vorgabeName=()=>location.hostname.endsWith('.github.io')?location.hostname.split('.')[0]:'';
function syncBox(){
  if(!GH)return `<div class="text">Handy und iPad teilen sich den Stand über dein <b>privates</b> GitHub-Repo. Den Token gibst du nur hier ein.</div><input class="txt" id="ghname" placeholder="Dein GitHub-Name" value="${esc(vorgabeName())}" autocapitalize="off" autocorrect="off" style="margin-top:8px"><input class="txt" id="ghrepo" value="dorfplaner-daten" aria-label="Daten-Repo" autocapitalize="off" autocorrect="off" style="margin-top:8px"><input class="txt" id="ghtoken" type="password" placeholder="Token (github_pat_…)" autocomplete="off" style="margin-top:8px"><button class="knopf" id="verbinden">Verbinden</button>${syncMeldung?`<div class="fehler" id="syncfehler">${esc(syncMeldung)}</div>`:''}`;
  const st=S.status==='ok'?`✅ Abgeglichen um ${new Date(S.zeit).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})}`:S.status==='fehler'?`⚠️ Kein Abgleich: ${esc(S.fehler)}`:'⏳ Wird abgeglichen …';
  return `<div class="text">${st}</div><div class="meta" style="margin-top:6px">Daten-Repo: ${esc(GH.owner)}/${esc(GH.repo)}</div><button class="knopf grau" id="jetzt">Jetzt abgleichen</button><button class="knopf grau" id="trennen">Gerät trennen</button><div class="note">Änderungen kommen nach einigen Sekunden hoch. Das andere Gerät holt sie beim Öffnen.</div>`;
}
const mehr=()=>sec('Dorf-Export','',exportBox())+sec('Sync','',syncBox())+sec('Als App ablegen','','<div class="text">In Safari auf <b>Teilen</b> und dann <b>Zum Home-Bildschirm</b> tippen. Erst in der abgelegten App den Sync einrichten.</div>');

// ---------- Zeichnen & Bedienen ----------
function zeichne(){
  const d=dorf();
  document.getElementById('sub').textContent=d?`Rathaus ${d.grenze.th} · Stand: Export vom ${datum(d.zeit*1000,true)}`:'Noch kein Dorf eingelesen';
  const m=document.getElementById('inhalt');
  m.innerHTML=tab==='mehr'?mehr():tab==='events'?events():!d?sec('Willkommen','',exportBox(),'wide')+sec('Schon auf einem anderen Gerät eingerichtet?','',syncBox(),'wide'):({lager,bau,erz}[tab]||bau)(d);
  document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
}
const $=id=>document.getElementById(id);
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const ds=b.dataset;
  if(ds.t){tab=ds.t;meldung='';scrollTo(0,0)}
  else if(ds.d){const k=ds.k,m=+ds.m||Infinity;setze('lager.'+k,Math.max(0,+ds.d>0?Math.min(m,L(k)+1):L(k)-1))}
  else if(ds.hoch!==undefined){const z=ziele(),i=+ds.hoch;if(i>0)[z[i-1],z[i]]=[z[i],z[i-1]];setze('ziele',z)}
  else if(ds.weg!==undefined){const z=ziele();z.splice(+ds.weg,1);setze('ziele',z)}
  else if(b.id==='einlesen'){try{setze('export',liesExport($('exporttext').value));meldung='';tab='bau';scrollTo(0,0)}catch(err){meldung=err.message}}
  else if(b.id==='verbinden'){b.disabled=true;b.textContent='Prüfe …';verbinde($('ghname').value,$('ghrepo').value,$('ghtoken').value).then(()=>{syncMeldung='';zeichne()},err=>{syncMeldung=err.message;b.disabled=false;b.textContent='Verbinden';let m=$('syncfehler');if(!m){m=document.createElement('div');m.id='syncfehler';m.className='fehler';b.after(m)}m.textContent=err.message});return}
  else if(b.id==='jetzt'){abgleich();return}
  else if(b.id==='trennen'){if(!confirm('Dieses Gerät vom Sync trennen? Die Daten bleiben hier gespeichert.'))return;trenne()}
  else return;
  zeichne();
});
document.addEventListener('change',e=>{
  const el=e.target,ds=el.dataset;
  if(el.matches('input[data-k]'))setze('lager.'+ds.k,+el.value.replace(/\D/g,'').slice(0,12)||0);
  else if(el.id==='neuziel'&&el.value){const d=dorf(),a=d.ausr.find(x=>x.id===+el.value);const bis=Math.max(...Object.keys(a.g.erz).map(Number).filter(l=>a.g.erz[l][3]<=d.grenze.schmiede));setze('ziele',[...ziele(),{id:a.id,bis}])}
  else if(ds.ziel!==undefined){const z=ziele();z[+ds.ziel].bis=+el.value;setze('ziele',z)}
  else return;
  // erst nach dem Fokuswechsel neu zeichnen, damit das nächste Feld antippbar bleibt
  setTimeout(()=>{if(!tippt())zeichne();else spaeter=true},0);
});
let spaeter=false;
const tippt=()=>document.activeElement?.matches('input,textarea,select');
document.addEventListener('focusout',()=>setTimeout(()=>{if(spaeter&&!tippt()){spaeter=false;zeichne()}},50));
document.addEventListener('toggle',e=>{const i=e.target.dataset?.id;if(i)e.target.open?offen.add(i):offen.delete(i)},true);
const eingabeOffen=()=>tippt()||$('exporttext')?.value||$('ghtoken')?.value;
S.beiAenderung=neu=>{if(!neu&&tab!=='mehr')return;if(eingabeOffen())spaeter=true;else zeichne()};
setInterval(()=>{if(tab==='bau'&&!eingabeOffen())zeichne()},60000);
zeichne();abgleich();
