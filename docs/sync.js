// Speicher + Abgleich über eine Datei in einem privaten GitHub-Repo.
// Jedes Feld hat einen Zeitstempel; pro Feld gewinnt die neueste Änderung.
const lies=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const API=['localhost','127.0.0.1'].includes(location.hostname)?'/gh-api':'https://api.github.com'; // lokal: Nachbau in lokal.mjs
const DATEI='stand.json';
let FELDER=lies('dp.felder',{}), GH=lies('dp.github',null);
const S={status:GH?'wartet':'aus',zeit:0,fehler:'',beiAenderung:()=>{}};
const merke=()=>localStorage.setItem('dp.felder',JSON.stringify(FELDER));
const wert=(k,d)=>FELDER[k]?FELDER[k].v:d;
function setze(k,v){FELDER[k]={v,t:Math.max(Date.now(),(FELDER[k]?.t||0)+1)};merke();plane()}

const b64=text=>{let s='';for(const b of new TextEncoder().encode(text))s+=String.fromCharCode(b);return btoa(s)};
const ausB64=x=>new TextDecoder().decode(Uint8Array.from(atob(x.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function gh(cfg,pfad,opt={}){
  try{return await fetch(`${API}/repos/${cfg.owner}/${cfg.repo}${pfad}`,{...opt,cache:'no-store',headers:{accept:'application/vnd.github+json',authorization:'Bearer '+cfg.token,'x-github-api-version':'2022-11-28',...(opt.body?{'content-type':'application/json'}:{})}})}
  catch{throw new Error('Keine Verbindung zu GitHub')}
}
function fehlerText(r){
  if(r.status===401)return 'Token falsch oder abgelaufen. Bitte unter Mehr neu verbinden.';
  if(r.status===403||r.status===429)return 'GitHub verweigert den Zugriff. Hat der Token „Contents: Read and write“?';
  if(r.status===404)return 'Repo nicht gefunden oder der Token darf nicht darauf zugreifen.';
  return 'GitHub antwortet mit '+r.status;
}
async function pruefeRepo(cfg){
  const r=await gh(cfg,'');if(!r.ok)throw new Error(fehlerText(r));
  if((await r.json()).private!==true)throw new Error('Das Daten-Repo ist öffentlich. Bitte auf GitHub auf „privat“ stellen.');
}
// führt fremde Felder mit den eigenen zusammen; true, wenn die eigenen etwas Neueres haben
function mische(fern){
  let neu=false;
  for(const [k,f] of Object.entries(fern)){
    if(!/^[a-z0-9_.-]{1,60}$/i.test(k)||k==='__proto__'||!f||!Number.isFinite(f.t)||f.v===undefined)continue;
    if(!Object.hasOwn(FELDER,k)||f.t>FELDER[k].t){FELDER[k]={v:f.v,t:f.t};neu=true}
  }
  const hochladen=Object.entries(FELDER).some(([k,f])=>!Object.hasOwn(fern,k)||f.t>fern[k].t);
  return {neu,hochladen};
}
async function runde(cfg){
  await pruefeRepo(cfg); // nie in ein öffentliches Repo schreiben
  let neu=false;
  for(let versuch=0;versuch<4;versuch++){
    const r=await gh(cfg,'/contents/'+DATEI);let sha,fern={};
    if(r.ok){const j=await r.json();sha=j.sha;try{fern=JSON.parse(ausB64(j.content)).felder||{}}catch{throw new Error('stand.json im Daten-Repo ist beschädigt.')}}
    else if(r.status!==404)throw new Error(fehlerText(r));
    if(cfg!==GH)return false; // inzwischen getrennt
    const m=mische(fern);neu=neu||m.neu;merke();
    if(!m.hochladen)return neu;
    const w=await gh(cfg,'/contents/'+DATEI,{method:'PUT',body:JSON.stringify({message:'Stand aktualisiert',content:b64(JSON.stringify({felder:FELDER})),...(sha?{sha}:{})})});
    if(w.ok)return neu;
    if(w.status!==409&&w.status!==422)throw new Error(fehlerText(w));
    await new Promise(ok=>setTimeout(ok,300+Math.random()*700)); // anderes Gerät war schneller: neu lesen
  }
  throw new Error('Das andere Gerät speichert gerade. Gleich noch einmal versuchen.');
}
let timer,laeuft=false,nochmal=false;
function plane(){if(!GH)return;clearTimeout(timer);timer=setTimeout(abgleich,5000)} // jede Speicherung ist ein Commit
async function abgleich(){
  clearTimeout(timer);timer=0;
  if(!GH)return; if(laeuft){nochmal=true;return} laeuft=true;const cfg=GH;
  try{const neu=await runde(cfg);if(cfg===GH){S.status='ok';S.zeit=Date.now();S.fehler='';S.beiAenderung(neu)}}
  catch(e){if(cfg===GH){S.status='fehler';S.fehler=e.message;S.beiAenderung(false)}}
  finally{laeuft=false;if(nochmal){nochmal=false;plane()}}
}
async function verbinde(owner,repo,token){
  const cfg={owner:owner.trim(),repo:repo.trim(),token:token.trim()};
  if(!/^[A-Za-z0-9-]{1,39}$/.test(cfg.owner)||!/^[A-Za-z0-9_.-]{1,100}$/.test(cfg.repo)||cfg.repo.startsWith('.')||!cfg.token)throw new Error('Bitte GitHub-Name, Repo und Token ausfüllen.');
  await pruefeRepo(cfg);GH=cfg;localStorage.setItem('dp.github',JSON.stringify(cfg));S.status='wartet';abgleich();
}
function trenne(){GH=null;localStorage.removeItem('dp.github');S.status='aus'}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'||timer)abgleich()});
setInterval(()=>{if(document.visibilityState==='visible')abgleich()},60000);
