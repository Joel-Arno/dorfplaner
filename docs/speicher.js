// Speichert den Dorf-Export im Browser dieses Geräts.
const lies=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
let FELDER=lies('dp.felder',{});
localStorage.removeItem('dp.github'); // Reste des früheren Syncs (inklusive Token) löschen
const wert=(k,d)=>FELDER[k]?FELDER[k].v:d;
function setze(k,v){FELDER={...FELDER,[k]:{v,t:Date.now()}};localStorage.setItem('dp.felder',JSON.stringify(FELDER))}
function loesche(){FELDER={};localStorage.removeItem('dp.felder')}
