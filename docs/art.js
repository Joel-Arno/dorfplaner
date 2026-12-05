// Eigene Zeichnungen (Variante B)
const K='stroke="#2b1708" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${K} ${x}/>`, C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${K}/>`;
const E=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${K}/>`;
const H=(d,o=.55)=>`<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width="3.5" stroke-linecap="round"/>`;
const coin=(x,y)=>E(x,y+4,17,8,'#b86f08')+E(x,y,17,8,'#ffc928')+H(`M${x-9} ${y-2}q8 -5 17 -1`);
const drop=(a,b)=>P('M32 5C32 5 12 28 12 41a20 19 0 0 0 40 0C52 28 32 5 32 5Z',a)+P('M17 45a15 13 0 0 0 30 0c-8 5-20-6-30 0Z',b,'stroke="none"')+H('M21 38q2-9 8-17');
const ore=(a,b,c)=>P('M10 52L14 28L24 36L30 8L42 30L52 20L56 52Q33 62 10 52Z',a)+P('M30 8L33 56L22 55L24 36Z',b)+P('M52 20L56 52L44 56L42 30Z',c)+H('M17 36l1 11M30 18l-3 15');
const medal=(a,s)=>P('M18 4h12l6 22H24Z','#d8362f')+P('M34 4h12L40 26H28Z','#2e73c9')+C(32,40,19,a)+C(32,40,12,'#fff3')+`<text x="32" y="47" font-size="19" font-weight="900" text-anchor="middle" fill="#2b1708">${s}</text>`;
const potion=(f,s)=>P('M25 6h14v14q15 8 15 23q0 16-22 16T10 43q0-15 15-23Z','#dff4ff')+P('M13 38q10-6 19 0t19 0q2 5 0 12q-5 8-19 8t-19-8q-2-7 0-12Z',f)+P('M23 4h18v8H23Z','#a9713f')+`<text x="32" y="52" font-size="16" font-weight="900" text-anchor="middle" fill="#fff">${s}</text>`+H('M17 36q2-7 9-10');
const face=(skin,extra,hair,top)=>C(32,32,30,extra)+hair+E(32,36,16,17,skin)+C(26,34,2,'#2b1708')+C(38,34,2,'#2b1708')+top;
const ART={
gold:coin(26,44)+coin(40,36)+coin(25,28)+coin(37,18),
elixier:drop('#e651d8','#b42bb0'), dunkel:drop('#4b3a63','#241933'),
juwel:P('M18 10h28l13 16L32 57L5 26Z','#46d66b')+P('M18 10l5 16L32 57L41 26l5-16L32 26Z','#8df0a0')+P('M5 26h54','none')+H('M14 23l7-9'),
glanz:ore('#7fd6f7','#c9f1ff','#3a9fd0'), leucht:ore('#c06ae8','#e8b6ff','#8434b5'), stern:ore('#ffb21e','#ffe37a','#e0700c'),
liga:medal('#ffc928','★'), raid:medal('#c9763a','⚔'), rang:medal('#b9c6d6','R'),
hauptstadt:coin(26,44)+coin(38,34)+P('M20 8l8 8 6-11 6 11 8-8v18H20Z','#9fd0ff'),
baugold:coin(32,44)+coin(30,32)+P('M14 20l22-12 8 10-22 12Z','#8b97a8'),
bauelix:drop('#ff7ac8','#d0418f')+P('M34 8l20 4-4 12-20-4Z','#8b97a8'),
bautrank:potion('#35b8e8','B'), forschtrank:potion('#9c52d9','F'),
baubuch:P('M12 8h36q6 0 6 6v42H16q-6 0-6-6V10Z','#c8432f')+P('M16 48h38v8H16q-5-4 0-8Z','#f4e6c4')+C(32,27,10,'#ffc928')+H('M17 14v25'),
bauhammer:P('M27 24l10 0 4 36H23Z','#a9713f')+P('M8 8h44l6 8v12l-6 6H8Z','#ffc928')+H('M14 15h30'),
mauerring:C(32,38,21,'#ffc928')+C(32,38,11,'#5a3a1e')+P('M24 8h16l6 9-14 10-14-10Z','#46d66b'),
schaufel:P('M38 6l18 18-6 5-5-5-18 20-9-9 20-18-5-5Z','#a9713f')+P('M16 32l16 16q-8 14-24 12Q6 44 16 32Z','#b9c6d6'),
koenig:face('#f0b183','#c9822a',P('M13 34q0 30 19 28t19-28Z','#f2c230'),P('M16 22l2-18 9 9 5-11 5 11 9-9 2 18Z','#ffc928')+P('M20 43q12 8 24 0l-4 10q-8 6-16 0Z','#f2c230')),
koenigin:face('#f3c3a0','#7d3fb0',P('M12 30Q12 8 32 8t20 22v26l-9-6H21l-9 6Z','#6b2c9a'),P('M18 24q14-14 28 0l-4-12-6 5-4-9-4 9-6-5Z','#ffc928')+P('M27 45q5 4 10 0','none')),
waechter:face('#d99f77','#2f7fb8',P('M14 56q0-18 18-18t18 18Z','#fff'),P('M14 28Q16 6 32 6t18 22q-18-10-36 0Z','#e9eef5')+C(32,15,5,'#46c8f0')+P('M22 43q10 22 20 0q-10 6-20 0Z','#fff')),
gladiatorin:face('#b97a50','#b8372d',P('M13 28Q14 6 32 8t19 22l-2 26-8-8H23l-8 8Z','#3a2214'),P('M15 28Q16 10 32 10t17 18q-17-9-34 0Z','#d9dee6')+P('M28 12q4-14 20-8-10 2-12 12Z','#e0443a')+P('M27 45q5 4 10 0','none')),
prinz:face('#8fb7ee','#33406e',P('M4 20l16 8v14Zm56 0l-16 8v14Z','#5d7fc4'),P('M20 22l3-14 6 8 3-10 3 10 6-8 3 14Z','#b9c6d6')+P('M24 45q8 8 16 0Z','#fff')),
fuerst:face('#eab08a','#2f8a63',P('M12 6l14 14-12 8Zm40 0L38 20l12 8Z','#f4e6c4'),P('M16 28q4-20 16-18t16 18l-10-5-6 6-6-6Z','#d0432f')+P('M27 46q6 3 11-2','none')),
handschuh:P('M16 30V14q0-5 5-5t5 5q0-8 6-8t6 8q6-6 10 0v6q7-3 9 4L46 50H20Z','#c98a4b')+P('M18 48h30v12H18Z','#ffc928')+H('M22 16v14'),
stiefel:P('M20 6h20v30l16 8q6 6 2 14H16V6Z','#3a7bd5')+P('M16 50h43v8H16Z','#2b1708')+P('M35 14L22 34h9l-5 16 18-24h-10l6-12Z','#ffe34d'),
feuerball:P('M34 3q4 13 16 21q10 10 6 22q-6 15-24 15T8 44q-2-13 10-22q0 9 7 10Q20 15 34 3Z','#f0561d')+P('M33 27q15 11 12 22q-3 9-13 9t-13-9q-1-9 7-14q0 6 4 6q-2-8 3-14Z','#ffd02e'),
spiegel:E(32,25,19,22,'#ffc928')+E(32,25,12,15,'#bfeaff')+P('M27 45h10l3 17H24Z','#ffc928')+H('M25 24q1-8 8-11'),
xbogen:E(32,50,26,10,'#8b97a8')+P('M24 26h16v24H24Z','#a9713f')+P('M4 30Q32 0 60 30L52 30Q32 14 12 30Z','#7d3fb0')+P('M32 6l7 12h-4v26h-6V18h-4Z','#ffc928'),
luftabwehr:E(32,53,24,8,'#8b97a8')+P('M16 52l6-18h20l6 18Z','#a9713f')+P('M22 36L16 14l7-10 7 10 0 22Zm20 0l6-22-7-10-7 10v22Z','#d0432f'),
mauer:P('M6 24h24v16H6Zm28 0h24v16H34ZM6 42h12v16H6Zm16 0h22v16H22Zm26 0h10v16H48Z','#c9b8a0')+P('M20 8h24v14H20Z','#ffc928'),
hammer:P('M29 26h9l-12 34-9-4Z','#a9713f')+P('M16 8l36 6 4 8-4 12-36-8-4-10Z','#b9c6d6')+H('M20 15l26 5'),
falle:C(30,40,20,'#3d3d49')+P('M38 22l8-10 8 8-9 9Z','#8b97a8')+P('M50 14q6-12 12-4','none')+C(60,10,3,'#ffb21e')+H('M18 36q3-8 11-10'),
truppe:P('M44 6h14v14L28 50l-14-14Z','#d9dee6')+P('M8 36l20 20-7 6-6-9-9-6Z','#ffc928')+H('M22 36l26-26'),
maschine:P('M8 22h40l8 10v14H8Z','#a9713f')+P('M44 14h12v14H44Z','#b9c6d6')+C(18,50,10,'#6b4426')+C(46,50,10,'#6b4426'),
zauber:potion('#46d66b','✦'),
tier:E(32,44,15,13,'#d99a4e')+C(14,30,7,'#d99a4e')+C(26,17,7,'#d99a4e')+C(40,17,7,'#d99a4e')+C(51,30,7,'#d99a4e')
};
