// Fenster von unten mit Einzelheiten zu einem Eintrag
const blatt=document.createElement('div');blatt.id='blatt';blatt.hidden=true;document.body.append(blatt);
let wahl=null;
const RESNAME={'Gold':'Gold','Elixir':'Elixier','Dark Elixir':'Dunkles Elixier','Gold or Elixir':'Gold/Elixier'};
const RESBILD={'Gold':'x_gold','Elixir':'x_elixir','Dark Elixir':'x_dark-elixir','Gold or Elixir':'x_gold'};
const REQ={th:'Rathaus',lab:'Labor',hh:'Heldenhalle',ph:'Tierhaus'};
const wertText=v=>typeof v==='number'?f(v):esc(v);
function exemplare(id){
  const x=wert('export'),l=[];
  for(const t of TEILE)for(const e of x[t]||[])if(e.data===id)l.push({lvl:e.lvl,n:e.cnt||1,rest:e.timer||0});
  return l.sort((a,b)=>b.lvl-a.lvl);
}
// Reihenfolge wie die Liste EV in app.js; nur Angaben aus den verlinkten Supercell-Beiträgen
const WH='https://supercell.com/en/games/clashofclans/blog/news/the-winter-hunt-has-begun/';
const AUSR='https://supercell.com/en/games/clashofclans/blog/news/an-all-new-equipment-rarity-is-coming-to-clash-of-clans-2/';
const EVINFO=[
 ['🎄','Ein weihnachtlicher Baum steht als Dekoration in deinem Dorf. Mehr nennt Supercell dazu nicht.'],
 ['⚔️','Dein Clan tritt in der Clankriegsliga gegen andere Clans an. Belohnungen nennt der Beitrag nicht.'],
 ['👑','Der Gold Pass der Winter-Jagd schaltet Belohnungen frei und beschleunigt deinen Fortschritt. Dazu gehört der Skin „Grouch Duke“ für den Drachenfürsten, den es nur in dieser Saison gibt.'],
 ['❄️','Der Frost-Yeti kommt für kurze Zeit zu deiner normalen Armee dazu.'],
 ['🪓','Du sammelst und tauschst Materialien, erfüllst Aufträge und kommst auf einer Belohnungsleiste voran. So hilfst du dem Runenriesen, neue legendäre Ausrüstung zu schmieden. Die Blizzard-Axt für den Barbarenkönig gibt es dabei kostenlos ab Rathaus 8. Bis Level 33 kostet sie 79.760 Glanz-, 5.100 Leucht- und 705 Sternenerz.',AUSR],
 ['🛍️','Kosmetik vom letzten Dezember, die du verpasst hast, kommt zurück in den Shop.'],
 ['🏆','Dein Clan erledigt gemeinsam Aufgaben und bekommt dafür Belohnungen.'],
 ['🎯','Eine Herausforderung mit mehreren Levels, in der du deine Helden direkt selbst steuerst.'],
 ['🍪','Zeitlich begrenzte Verstärkung, die du gegen die gegnerische Verteidigung schickst.']];
function eventBlatt(i){
  const [n,a,b]=EV[i],[bild,text,extra]=EVINFO[i],A=new Date(a+'T00:00'),B=new Date((b||a)+'T00:00'),t=new Date();t.setHours(0,0,0,0);
  const status=t<A?`beginnt in ${Math.round((A-t)/864e5)} Tag(en)`:t>B?'vorbei':b?`läuft, noch ${Math.round((B-t)/864e5)} Tag(e) nach heute`:'läuft';
  return `<div class="kopf"><div class="gross emoji">${bild}</div><h3>${n}</h3><div class="meta">${datum(+A,true)}${b?' – '+datum(+B,true):''} · ${status}</div></div><p class="text">${text}</p><p class="note">Quelle: <a href="${WH}" target="_blank" rel="noopener">Supercell, Winter Hunt</a>${extra?` und <a href="${extra}" target="_blank" rel="noopener">Supercell, neue Ausrüstungsstufe</a>`:''}. Uhrzeiten stehen dort nicht.</p>`;
}
function inhaltBlatt(){
  if(wahl.ev!==undefined)return eventBlatt(wahl.ev);
  const d=dorf(),{id,lvl,rest}=wahl,g=SPIEL.g[id],info=DETAILS[id]||{w:{}};if(!g)return'';
  const ex=exemplare(id),bild=info.g?`bilder/gross/d${id}.png`:g.b?`bilder/${g.b}.png`:'';
  const restSek=rest?Math.max(0,d.zeit+rest-Date.now()/1000):0;
  let h=`<div class="kopf">${bild?`<img class="gross" src="${bild}" alt="">`:`<svg class="gross" viewBox="0 0 64 64">${ART[ERSATZ[g.k]]||ART.hammer}</svg>`}<h3>${g.n}</h3><div class="meta">Level ${lvl}${rest?` → ${lvl+1} · ${restSek?'noch '+dauer(restSek):'fertig'}`:''}</div></div>`;
  if(info.t)h+=`<p class="text">${esc(info.t)}</p>`;
  // Werte alt -> neu
  const a=info.w[lvl]||{},b=info.w[lvl+1];
  if(Object.keys(a).length||b){
    h+=`<h4>Das bringt Level ${lvl+1}</h4>`;
    h+=b?`<table>${Object.keys(b).filter(k=>a[k]!==b[k]).map(k=>{const alt=a[k],neu=b[k],diff=typeof alt==='number'&&typeof neu==='number'?neu-alt:0;return `<tr><td>${k}</td><td>${alt===undefined?'–':wertText(alt)} → <b>${wertText(neu)}</b>${diff>0?` <span class="plus">+${f(+diff.toFixed(1))}</span>`:''}</td></tr>`}).join('')}</table>`
      :`<div class="meta">${g.l?.[lvl+1]?'Werte noch unbekannt.':'Höchstes bekanntes Level.'}</div>`;
  }
  // alle Stufen
  const stufen=Object.keys(g.l||{}).map(Number).filter(L=>L>lvl).sort((x,y)=>x-y);
  if(stufen.length){
    const sum={},alle={};let zeit=0,offen=0;
    const zeilen=stufen.map(L=>{const [c,r,t,req]=g.l[L];
      const fehlt=Object.entries(req||{}).find(([k,v])=>d.grenze[k]<v);
      const bezahlt=rest&&L===lvl+1;
      if(!fehlt&&!bezahlt){if(c===null)offen++;else if(c){sum[r]=(sum[r]||0)+c;zeit+=t}}
      if(!fehlt&&c){const n=ex.reduce((s,e)=>s+(e.lvl<L&&!(e.rest&&L===e.lvl+1)?e.n:0),0);if(n)alle[r]=(alle[r]||0)+c*n}
      return `<tr class="${fehlt?'spaeter':''}"><td>Level ${L}${bezahlt?' <small>läuft</small>':''}${fehlt?` <small>ab ${REQ[fehlt[0]]} ${fehlt[1]}</small>`:''}</td><td>${c===null?'Preis unbekannt':`<img class="mini-ic" src="bilder/${RESBILD[r]||'x_gold'}.png" alt="${RESNAME[r]||''}">${kurz(c||0)}`}</td><td>${t?dauer(t):'–'}</td></tr>`});
    const text=s=>Object.entries(s).map(([r,v])=>`${kurz(v)} ${RESNAME[r]||r}`).join(' + ')||'nichts weiter zu bezahlen';
    h+=`<h4>Alle Stufen bis Max</h4><div class="gesamt">Dieses bis Max: <b>${text(sum)}</b>${zeit?`<br>Zeit nacheinander: <b>${dauer(zeit)}</b>`:''}${ex.reduce((s,e)=>s+e.n,0)>1?`<br>Alle deine zusammen: <b>${text(alle)}</b>`:''}${offen?`<br>Ohne ${offen} Stufen mit unbekanntem Preis.`:''}</div><table class="stufen">${zeilen.join('')}</table>`;
  }
  // alle Exemplare
  h+=`<h4>Deine Exemplare (${ex.reduce((s,e)=>s+e.n,0)})</h4><div class="chips">${ex.map(e=>`<span class="chip">${e.n}× Level ${e.lvl}${e.rest?' 🔨':''}</span>`).join('')}</div>`;
  return h;
}
function zeigeBlatt(){
  blatt.innerHTML=`<div class="grund" data-zu></div><div class="karte" role="dialog" aria-modal="true"><button class="zu" data-zu aria-label="Schließen">✕</button>${inhaltBlatt()}</div>`;
  blatt.hidden=false;document.body.style.overflow='hidden';
}
function oeffne(w){wahl=w;zeigeBlatt();history.pushState({blatt:1},'')}
function versteckeBlatt(){blatt.hidden=true;wahl=null;document.body.style.overflow=''}
addEventListener('popstate',versteckeBlatt);
addEventListener('keydown',e=>{if(e.key==='Escape'&&wahl)history.back();else if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.tipp')){e.preventDefault();e.target.click()}});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-zu]'))return history.back();
  if(e.target.closest('a'))return;
  const z=e.target.closest('[data-item],[data-ev]');if(!z)return;
  oeffne(z.dataset.ev!==undefined?{ev:+z.dataset.ev}:{id:+z.dataset.item,lvl:+z.dataset.lvl,rest:+z.dataset.rest||0});
});
