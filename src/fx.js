// Habillage des planches ajoutées : effets d'attaque, décors de combat, objets, icônes de type et de statut, intro du professeur.
// Coordonnées en pixels source : [x, y, largeur, hauteur]. Planche absente : le jeu garde son ancien rendu.
const spr=m=>m&&inSheet(m)?cut(m):null;
const cells=(img,list,o)=>list.map(([sx,sy,sw,sh])=>({img,sx,sy,sw,sh,...o}));
const strip=(n,x,y,w,h,dy)=>Array.from({length:n},(_,i)=>[x,y+i*dy,w,h]);
const imgURL=m=>{const c=spr(m);return c?c.url??=c.toDataURL():''};

// Copie une case d'une planche et efface son fond en partant des bords : la même couleur au milieu du dessin reste en place
function lift(img,sx,sy,w,h){const x0=SHEET[img]?.getContext('2d');if(!x0)return null;return layer(w,h,x=>{const d=x0.getImageData(sx,sy,w,h),p=new Uint32Array(d.data.buffer),bg=p[0],todo=[];
 for(let i=0;i<w;i++)todo.push(i,(h-1)*w+i);for(let i=0;i<h;i++)todo.push(i*w,i*w+w-1);
 while(todo.length){const q=todo.pop();if(p[q]!==bg)continue;p[q]=0;const c=q%w;if(c)todo.push(q-1);if(c<w-1)todo.push(q+1);if(q>=w)todo.push(q-w);if(q<w*(h-1))todo.push(q+w)}x.putImageData(d,0,0)})}

/* ---------- Objets ---------- */
/* Icônes de la planche « objets », grille de 41 px : [ligne, colonne]. Sans la planche, on garde les dessins par code */
const OBJ={lanterne:[0,3],superb:[0,2],hyperb:[0,1],baume:[1,0],superp:[1,2],hyperp:[1,1],rappel:[2,0],soin:[1,10],pfeu:[6,4],peau:[6,6],pfoudre:[6,5],pplante:[6,7],vitpv:[4,3],vitatk:[4,4],vitdef:[4,5],vitspd:[4,6],
 baie:[8,4],prune:[8,10],bandeau:[15,11],plume:[37,0],griffe2:[12,4],pain:[21,9],grelot:[37,4],piece:[13,10],focus:[32,1],braisel:[25,1],perle:[31,7],graine:[44,5],pile:[44,6],galet:[13,3],miroir:[31,8],argile:[47,9],ecaille:[13,9],noire:[38,10],flamme:[44,8],pepite:[7,2]};
const objCache={},objURL=k=>{const o=OBJ[k];if(!o||!SHEET.objets)return'';return objCache[k]??=lift('objets',5+41*o[1],5+41*o[0],25,25).toDataURL()};
/* Objets. price : prix en coins, need : badges requis en boutique, ball : force de capture, heal : PV rendus */
const ITEM={ // les clés (lanterne, baume) sont celles des anciennes sauvegardes
 lanterne:{n:'Poké Ball',p:'Poké Balls',d:'À lancer en combat sur une créature sauvage affaiblie.',price:200,ball:1,ico:{img:'items',sx:83,sy:42,sw:24,sh:24}},
 superb:{n:'Super Ball',p:'Super Balls',d:'Capture mieux qu’une Poké Ball.',price:600,need:2,ball:1.5,art:['ball','#3f7fc4','#d8483d']},
 hyperb:{n:'Hyper Ball',p:'Hyper Balls',d:'La meilleure pour les créatures rares.',price:1200,need:5,ball:2,art:['ball','#33304a','#ffdc6a']},
 fanal:{n:'Master Ball',p:'Master Balls',d:'Attrape n’importe quelle créature sauvage, à coup sûr.',ball:100,ico:{img:'items',sx:8,sy:42,sw:24,sh:24}},
 baume:{n:'Potion',p:'Potions',d:'Rend 20 PV à une créature.',price:200,heal:20,ico:{img:'items',sx:8,sy:76,sw:24,sh:24}},
 superp:{n:'Super Potion',p:'Super Potions',d:'Rend 50 PV à une créature.',price:600,need:2,heal:50,art:['flask','#e08a3c','#ffd9a0']},
 hyperp:{n:'Hyper Potion',p:'Hyper Potions',d:'Rend 200 PV à une créature.',price:1200,need:5,heal:200,art:['flask','#c4508f','#ffc4e2']},
 rappel:{n:'Rappel',p:'Rappels',d:'Ranime une créature K.O. avec la moitié de ses PV.',price:1500,need:3,art:['star','#e0a21d','#fff3c4']},
 soin:{n:'Total Soin',p:'Total Soins',d:'Guérit brûlure, paralysie, poison, sommeil, gel et confusion.',price:600,need:2,ico:{img:'items',sx:133,sy:76,sw:24,sh:24}},
 pfeu:{n:'Pierre Feu',p:'Pierres Feu',d:'Fait évoluer certaines créatures.',price:2500,gem:['#d2553a','#ff9a5c','#ffe08a']},
 peau:{n:'Pierre Eau',p:'Pierres Eau',d:'Fait évoluer certaines créatures.',price:2500,gem:['#2f86b8','#7cc8ea','#e2f6ff']},
 pfoudre:{n:'Pierre Foudre',p:'Pierres Foudre',d:'Fait évoluer certaines créatures.',price:2500,gem:['#b98a12','#ffdc6a','#fffbe0']},
 plune:{n:'Pierre Lune',p:'Pierres Lune',d:'Fait évoluer certaines créatures.',price:2500,ico:{img:'items',sx:208,sy:135,sw:24,sh:24}},
 pplante:{n:'Pierre Plante',p:'Pierres Plante',d:'Fait évoluer certaines créatures.',price:2500,gem:['#3d8249','#8fcf7e','#e4f7c8']},
 // Vitamines : vit = rang de la statistique. +10 EV, jusqu'à 100 par statistique ; au-delà, seuls les combats comptent
 vitpv:{n:'PV Plus',p:'PV Plus',d:'+10 EV en PV, jusqu’à 100.',price:2500,big:1,vit:0,art:['flask','#4f9a4a','#c7ecb8']},
 vitatk:{n:'Protéine',p:'Protéines',d:'+10 EV en Attaque, jusqu’à 100.',price:2500,big:1,vit:1,art:['flask','#d8483d','#ffc9b8']},
 vitats:{n:'Calcium',p:'Calciums',d:'+10 EV en Attaque Spéciale, jusqu’à 100.',price:2500,big:1,vit:4,ico:{img:'items',sx:108,sy:101,sw:24,sh:24}},
 vitdfs:{...BONUS.objets.vitdfs,big:1,vit:5,ico:{img:'items',sx:158,sy:101,sw:24,sh:24}},
 vitdef:{n:'Fer',p:'Fers',d:'+10 EV en Défense, jusqu’à 100.',price:2500,big:1,vit:2,art:['flask','#b98a12','#ffe9a8']},
 vitspd:{n:'Carbone',p:'Carbones',d:'+10 EV en Vitesse, jusqu’à 100.',price:2500,big:1,vit:3,art:['flask','#2f86b8','#bfe6f7']}
};
const STONE_KEYS=Object.values(STONES);
// Pierres dessinées par code : un cristal taillé
const gemURL=k=>{const g=ITEM[k].gem;return g.url??=layer(24,24,x=>{const p=(c,l)=>{x.fillStyle=c;x.beginPath();l.forEach(([a,b])=>x.lineTo(a,b));x.fill()};
 p('#241f3a',[[7,2],[17,2],[22,9],[12,23],[2,9]]);p(g[0],[[8,4],[16,4],[20,9],[12,20],[4,9]]);p(g[1],[[8,4],[16,4],[15,9],[12,20],[9,9]]);p(g[2],[[8,4],[12,4],[9,9],[4,9]])}).toDataURL()};
const itemName=(k,q)=>q>1?ITEM[k].p:ITEM[k].n;
// Balles, flacons et étoiles dessinés par code
const artURL=k=>{const m=ITEM[k],[kind,c,l]=m.art;if(kind==='px')return m.url??=pixIcon(c,l);return m.url??=layer(24,24,x=>{const R=(q,a,b,w,h)=>{x.fillStyle=q;x.fillRect(a,b,w,h)},O=(q,a,b,r)=>{x.fillStyle=q;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
 if(kind==='ball'){O('#241f3a',12,12,11);O('#f4f0e6',12,12,9);x.save();x.beginPath();x.rect(0,0,24,12);x.clip();O(c,12,12,9);R(l,4,5,4,5);R(l,16,5,4,5);x.restore();R('#241f3a',3,11,18,2);O('#241f3a',12,12,4);O('#fff',12,12,2)}
 else if(kind==='ct'){O('#241f3a',12,12,11);O(c,12,12,9.5);x.globalAlpha=.45;x.fillStyle='#fff';x.beginPath();x.moveTo(12,12);x.arc(12,12,9.5,-2.2,-1.2);x.fill();x.beginPath();x.moveTo(12,12);x.arc(12,12,9.5,.95,1.95);x.fill();x.globalAlpha=1;O(l,12,12,4.6);O('#241f3a',12,12,2)}
 else if(kind==='flask'){R('#241f3a',8,1,8,6);R('#e8e2d2',10,2,4,4);R('#241f3a',4,6,16,17);R(c,6,8,12,13);R(l,7,9,3,8);R('#fff',12,12,2,6);R('#fff',10,14,6,2)}
 else{x.fillStyle='#241f3a';const s=(q,r)=>{x.fillStyle=q;x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.45:r;x.lineTo(12+Math.cos(a)*d,12.5+Math.sin(a)*d)}x.fill()};s('#241f3a',12);s(c,9);s(l,4)}}).toDataURL()};
const BALLS=Object.keys(ITEM).filter(k=>ITEM[k].ball),POTIONS=Object.keys(ITEM).filter(k=>ITEM[k].heal);
const itemImg=k=>{const u=GEAR[k]?gearURL(k):objURL(k)||(ITEM[k].art?artURL(k):ITEM[k].gem?gemURL(k):imgURL(ITEM[k].ico));return u?`<img class="it" alt="" src="${u}">`:''};
const BAG={hero:{img:'bag',sx:192,sy:32,sw:64,sh:64},leaf:{img:'bag',sx:32,sy:32,sw:64,sh:64}};
const BALL=cells('balls',[[34,21,12,12],[34,38,12,13],[34,55,12,16]]); // fermée, entrouverte, ouverte

/* ---------- Types et statuts ---------- */
const TYPE_ICON={normal:[0,2],combat:[32,2],vent:[64,2],poison:[96,2],sol:[0,18],roche:[32,18],insecte:[64,18],spectre:[96,18],acier:[0,34],braise:[64,34],maree:[96,34],seve:[0,50],foudre:[32,50],psy:[64,50],glace:[96,50],dragon:[0,66],tenebres:[32,66]};
// Le type Fée n'est pas dans la planche : étiquette 32 x 12 dessinée dans le même style
const FAIRY=[['11111','10000','11110','10000','10000','10000','10000'],['01110','10001','10001','11111','10001','10001','10001'],['111','010','010','010','010','010','111'],['11110','10001','10001','11110','10100','10010','10001'],['10001','10001','01010','00100','00100','00100','00100']];
let fairyURL='';
const fairyTag=()=>fairyURL||=layer(32,12,x=>{x.fillStyle='#e89ac4';x.fillRect(1,0,30,12);x.fillRect(0,1,32,10);x.fillStyle='#c8649a';x.fillRect(1,11,30,1);
 for(const[c,d]of[['#6b2f50',1],['#ffffff',0]]){x.fillStyle=c;let X=3;for(const g of FAIRY){g.forEach((r,j)=>[...r].forEach((v,i)=>v==='1'&&x.fillRect(X+i+d,2+j+d,1,1)));X+=g[0].length+1}}}).toDataURL();
// Étiquettes dessinées en CSS : même langue et même taille partout
const TYPE_SHORT={foudre:'Élec'};
function typeTag(t){const[n,c]=TYPES[t]||['—','#7a7468'];return`<u class="ty" style="background:${c}" title="${n}">${TYPE_SHORT[t]||n}</u>`}
const typeTags=id=>dex(id).ts.map(typeTag).join(' ');
// safe : types insensibles
const STATUS={
 brn:{n:'Brûlé',safe:['braise'],at:[6,88],got:'est brûlé !'},
 par:{n:'Paralysé',safe:['foudre'],at:[38,80],got:'est paralysé !'},
 psn:{n:'Poison',safe:['poison','acier'],at:[6,80],got:'est empoisonné !'},
 frz:{n:'Gelé',safe:['glace'],at:[102,80],got:'est gelé !'},
 slp:{n:'Endormi',safe:[],at:[70,80],got:'s’endort !'}
};
const STATUS_TONE={brn:'#C8512F',par:'#A87A0E',psn:'#8A4A9C',frz:'#3E8E9A',slp:'#66627E'};
function statusTag(c){const s=STATUS[c.st];return s?`<u class="ty st" style="background:${STATUS_TONE[c.st]}">${s.n}</u>`:''}

/* ---------- Effets d'attaque ---------- */
const FRAMES={
 impact:cells('fx',[[757,250,16,15],[750,216,25,29],[744,350,29,25],[746,389,15,16]]),
 slash:cells('fx',[[51,562,17,15],[50,594,24,27],[53,631,28,25],[60,679,21,10]]),
 flame:cells('fx',strip(8,6,216,30,32,32)),
 blaze:cells('fx2',strip(4,151,734,31,31,32),{clear:'#000000'}),
 ember:cells('fx',[[92,304,12,17],[87,332,24,22],[87,362,21,23],[91,396,14,19]]),
 boom:cells('fx',strip(5,7,503,32,31,32)),
 bolt:cells('fx',strip(5,321,617,31,32,32)),
 spark:cells('fx',[[596,446,17,15],[591,466,26,19],[592,496,27,14],[596,524,19,13]]),
 jet:cells('fx',[[6,99,14,32],[7,138,13,30],[6,174,15,31]]),
 bubble:cells('fx',[[63,7,24,24]]),
 pop:cells('fx',[[60,36,30,30],[65,72,22,21]]),
 splash:cells('fx',[[24,67,32,13],[27,85,26,14],[29,106,22,6],[25,121,31,3]]),
 rock:cells('fx',[[799,101,25,25],[800,134,22,24],[800,173,20,16],[805,205,14,15]]),
 leaf:cells('fx2',[[3,383,8,11],[3,399,11,8],[3,416,13,7],[4,430,12,10],[9,443,7,13]],{clear:'#c0f0f0'}),
 whip:cells('fx',[[326,488,13,19],[327,520,31,18],[327,552,43,18],[327,571,60,30]]),
 ring:cells('fx',strip(4,877,99,30,30,31)),
 heart:cells('fx',[[431,530,13,11],[429,561,17,14],[427,592,21,17]]),
 star:cells('fx',[[588,406,8,8],[587,389,10,10],[587,373,10,10]]),
 shine:cells('fx',[[279,269,9,11],[276,298,14,16],[268,325,30,30],[268,357,30,28],[268,390,29,24],[275,424,20,19]]),
 note:cells('fx',[[241,686,14,14],[241,702,14,14],[241,717,14,15]]),
 finger:cells('fx',[[636,449,25,22],[633,474,20,30],[633,504,20,29]]),
 cloud:cells('fx2',strip(4,407,627,31,31,32),{clear:'#000000'}),
 tornado:cells('fx',[[341,4,32,64]],{clearAt:[0,0]}),
 shield:cells('fx',[[566,589,30,30]]),
 toxic:cells('fx',[[381,473,16,14],[381,489,16,15]]),
 jawT:cells('fx',[[385,90,62,17]]),jawB:cells('fx',[[385,109,62,17]]),
 ice:cells('fx',[[227,7,59,86]])
};
// Pour chaque attaque : mouvement, images, images à l'arrivée
// Par défaut, selon le type : [physique, spéciale]. Quelques attaques ont leur propre effet
const FXT={normal:['hit impact','shot star impact'],braise:['swirl blaze','shot ember boom'],maree:['hit impact splash','shot bubble pop'],seve:['hit whip','shot leaf slash'],foudre:['around spark','around spark'],glace:['around shine','shot shine shine'],combat:['hit impact','hit impact'],poison:['shot toxic pop','stream toxic pop'],sol:['shot rock impact','shot rock impact'],vent:['hit slash','whirl tornado'],psy:['swirl ring','swirl ring'],insecte:['hit slash','swirl leaf'],roche:['fall rock impact','fall rock impact'],spectre:['fog cloud','shot toxic boom'],dragon:['shot blaze boom','shot blaze boom'],tenebres:['bite','fog cloud'],acier:['hit slash','shot star shine'],brume:['shot heart star','magic star shine']};
const FXM=Object.fromEntries(Object.entries({'hit slash':'scratch slash fury-swipes cut karate-chop guillotine aerial-ace crabhammer vice-grip clamp sky-attack drill-peck','bite':'bite hyper-fang super-fang leech-life','hit whip':'vine-whip wrap bind constrict slam body-slam','shot leaf slash':'razor-leaf','swirl leaf':'absorb mega-drain petal-dance leech-seed','stream star boom':'solar-beam hyper-beam laser','pillars flame':'flamethrower fire-blast','swirl blaze':'fire-spin','stream jet splash':'hydro-pump','stream splash splash':'surf waterfall','bolt bolt':'thunder thunderbolt','fog shine':'blizzard','fall rock boom':'earthquake self-destruct explosion rock-slide','fall rock impact':'dig','whirl tornado':'gust fly whirlwind','shot star impact':'swift tri-attack spike-cannon barrage pay-day','around ring':'supersonic sonic-boom','around note':'growl screech roar','rise note':'sing','fog leaf':'sleep-powder spore stun-spore','fog cloud':'smokescreen haze mist poison-gas smog sand-attack night-shade','swirl ring':'hypnosis confuse-ray disable psychic psybeam','around spark':'thunder-wave','shot toxic pop':'toxic poison-powder','shot ember pop':'will-o-wisp','around shine':'flash glare leer','shot heart star':'lovely-kiss','aura shield':'light-screen reflect substitute','rise star':'recover rest','magic finger shine':'metronome mirror-move transform conversion'}).flatMap(([k,l])=>l.split(' ').map(m=>[m,k.split(' ')])));
const fxOf=k=>{const m=MOVES[k];if(!m)return['hit','impact'];return FXM[k]||(m.c==='x'?m.dn?['around','star']:['aura',/def|spd/.test(m.up)?'shield':'ring']:FXT[m.t][m.c==='s'?1:0].split(' '))};
// Résumé d'une attaque, pour les fiches et l'apprentissage
const CAT={p:'Physique',s:'Spéciale',x:'Statut'},STAGE={atk:'Attaque',def:'Défense',spa:'Att. Spé.',spd:'Déf. Spé.',spe:'Vitesse',acc:'Précision',eva:'Esquive'},cran=s=>[s.slice(0,3),+s.slice(3)];
const INFLICT={slp:'Endort la cible',psn:'Empoisonne la cible',tox:'Empoisonne de plus en plus fort',par:'Paralyse la cible',brn:'Brûle la cible',cnf:'Rend la cible confuse'},MAYBE={fl:'d’apeurer',brn:'de brûler',frz:'de geler',par:'de paralyser',psn:'d’empoisonner',cnf:'de rendre confus',tri:'de brûler, geler ou paralyser'};
const SPECIALFX={leech:'Vole des PV à chaque tour',roar:'Chasse l’adversaire',focus:'Critiques plus fréquents',mirror:'Copie la dernière attaque adverse',mimic:'Remplacée par la dernière attaque adverse, pour ce combat',bide:'Encaisse 2 tours, puis rend le double',ls:'Divise par 2 les attaques spéciales, 5 tours',rf:'Divise par 2 les attaques physiques, 5 tours',metro:'Lance une attaque au hasard',disable:'Bloque la dernière attaque adverse',rest:'Dort et rend tous les PV',haze:'Annule tous les changements de statistiques',flee:'Quitte un combat sauvage',heal:'Rend la moitié des PV',sub:'Crée un clone avec un quart des PV',splash:'Ne fait rien du tout',mist:'Empêche les baisses de statistiques',form:'Prend la forme de l’adversaire',conv:'Prend le type de sa première attaque',counter:'Rend au double un coup physique'};
const moveFx=k=>{const m=MOVES[k],l=[];if(m.up)l.push(m.up.split(' ').map(s=>{const[a,n]=cran(s);return`${STAGE[a]} +${n}`}).join(', '));if(m.dn){const[a,n]=cran(m.dn);l.push(`${STAGE[a]} adverse −${n}`)}if(m.st)l.push(INFLICT[m.st]);if(m.f)l.push(SPECIALFX[m.f]);
 if(m.fix)l.push({ohko:'K.O. en un coup',lvl:'dégâts égaux au niveau',psy:'dégâts de 0,5 à 1,5 fois le niveau',half:'enlève la moitié des PV'}[m.fix]||`toujours ${m.fix} dégâts`);if(m.hits)l.push(m.hits[0]===m.hits[1]?'frappe 2 fois':'frappe 2 à 5 fois');if(m.crit)l.push('critiques fréquents');if(m.pr===1)l.push('frappe en premier');if(m.ch)l.push('se prépare un tour');if(m.tired)l.push('repos au tour suivant');if(m.ramp)l.push('dure 2 ou 3 tours, puis confusion');if(m.trap)l.push('blesse 4 ou 5 tours');if(m.asleep)l.push('cible endormie seulement');if(m.drain)l.push('rend des PV');if(m.recoil)l.push('blesse le lanceur');if(m.crash)l.push('blesse le lanceur si elle rate');if(m.boom)l.push('met le lanceur K.O.');if(m.rage)l.push('l’Attaque monte à chaque coup reçu');if(m.pay)l.push('rapporte des coins');
 if(m.se){const[c,w]=m.se;l.push(MAYBE[w]?`${c} % ${MAYBE[w]}`:`${c===100?'':c+' % : '}${STAGE[w.slice(0,3)]} adverse −1`)}return l};
const moveInfo=k=>{const m=MOVES[k];return[CAT[m.c],m.kg?'puissance 20 à 120, selon le poids adverse':m.p&&`puissance ${m.p}`,m.a?`précision ${m.a}`:m.c==='x'?0:'ne rate jamais',...moveFx(k)].filter(Boolean).join(' · ')};
const moveRow=(k,pp,max=MOVES[k].u)=>`<b>${MOVES[k].n}</b><small>${typeTag(MOVES[k].t)} ${pp===undefined?max:pp+'/'+max} PP</small><small>${moveInfo(k)}</small>`;
// Joue l'effet : a = lanceur, b = cible. Renvoie false si la planche n'est pas prête
async function playFx(kind,k,k2,a,b){const F=FRAMES[k]||FRAMES.jawT,G=FRAMES[k2];if(!B||!spr(F[0]))return false;
 const now=performance.now(),L=[];let end=0;
 const add=(f,t,d,s0,x0,y0,o={})=>{L.push({f,t:now+t*pace(),d:d*pace(),s0,x0,y0,s1:o.s1||s0,x1:o.x1??x0,y1:o.y1??y0,...o});end=Math.max(end,t+d)};
 const R=v=>(Math.random()-.5)*v,burstAt=(t,s)=>{if(G)add(G,t,320,s,0,0)};
 if(kind==='hit')add(F,0,380,b,0,0);
 if(kind==='shot'){for(let i=0;i<4;i++)add(F,i*90,380,a,20,-6,{s1:b,x1:R(34),y1:R(30),loop:90});burstAt(380,b);burstAt(560,b)}
 if(kind==='stream'){for(let i=0;i<14;i++)add(F,i*40,300,a,20,-10,{s1:b,x1:R(10),y1:R(12),loop:60,rot:1});burstAt(320,b);burstAt(620,b)}
 if(kind==='fall'){for(let i=0;i<7;i++){const x=R(80);add([F[i%F.length]],i*90,360,b,x,-110,{x1:x,y1:20,spin:1})}burstAt(380,b);burstAt(640,b)}
 if(kind==='bolt')for(let i=0;i<3;i++)add([F[i%2?1:2]],i*150,110,b,R(20),0,{column:1});
 if(kind==='around')for(let i=0;i<9;i++)add(F,i*60,240,b,R(70),R(70));
 if(kind==='rise')for(let i=0;i<9;i++){const x=R(80);add([F[i%F.length]],i*70,520,a,x,30,{x1:x+R(20),y1:-50})}
 if(kind==='aura'){add(F,0,700,a,0,0,{z:3,loop:80,fade:1})}
 if(kind==='pillars')for(let i=0;i<5;i++)add(F,i*90,560,b,-48+i*24,26,{loop:70});
 if(kind==='swirl')for(let i=0;i<8;i++)add(F,i*60,620,b,0,0,{loop:70,orbit:i*.785});
 if(kind==='fog')for(let i=0;i<7;i++)add(F,i*90,520,b,R(80),R(60));
 if(kind==='whirl')add(F,0,820,b,-30,0,{x1:30,z:2,wobble:1});
 if(kind==='magic'){add(F,0,640,a,0,-20,{loop:160});burstAt(700,b);end+=250}
 if(kind==='bite')for(const[q,s]of[['jawT',-1],['jawB',1]])add(FRAMES[q],0,380,b,0,s*46,{y1:s*13,z:2});
 if(kind==='bite')add(FRAMES.impact,340,240,b,0,0);
 B.anims.push(...L);await sleep(end+40);return true}
function drawFx(x,pos,now){B.anims=B.anims.filter(p=>now<p.t+p.d);for(const p of B.anims){if(now<p.t)continue;const u=(now-p.t)/p.d,[ax,ay]=pos(p.s0),[bx,by]=pos(p.s1);
  const im=spr(p.f[p.loop?Math.floor((now-p.t)/p.loop)%p.f.length:Math.min(p.f.length-1,Math.floor(u*p.f.length))]);if(!im)continue;
  const z=p.z||2,w=im.width*z,h=im.height*z;let X=ax+p.x0+(bx+p.x1-ax-p.x0)*u,Y=ay+p.y0+(by+p.y1-ay-p.y0)*u;
  if(p.orbit!==undefined){const g=p.orbit+u*5;X=bx+Math.cos(g)*52;Y=by+Math.sin(g)*24+10}
  if(p.wobble)X+=Math.sin(u*20)*8;
  if(p.column){for(let y=by+56-h;y>-h;y-=h)x.drawImage(im,X-w/2|0,y|0,w,h);continue}
  x.save();if(p.fade)x.globalAlpha=.85*Math.sin(Math.PI*u);x.translate(X|0,Y|0);
  if(p.spin)x.rotate(Math.floor(u*8)*Math.PI/4);if(p.rot)x.rotate(Math.atan2(by-ay,bx-ax)+Math.PI/2);
  x.drawImage(im,-w/2|0,-h/2|0,w,h);x.restore()}}

/* ---------- Décors de combat : 10 vues de 240 x 112 ---------- */
const SCENE={neutre:0,herbe:1,mer:2,grotte:3,etang:4};
const sceneFor=lieu=>ZONE.kind==='gym'?5+(Number(ZONE.id.slice(5))-1)%5:ZONE.kind==='hall'||ZONE.id==='etage'?0:ZONE.kind==='cave'?3:lieu==='peche'?4:lieu==='eau'?2:1;
/* Sols de combat, planche « sols » : cases de 128 x 64 */
const SOL=Object.fromEntries(Object.entries({herbe:[0,0],eau:[1,0],terre:[2,0],glace:[3,0],roche:[0,1],neige:[1,1],beton:[2,1],sable:[3,1],grotte:[0,2],lave:[1,2],tapis:[3,2],psy:[0,3],phare:[3,3],feu:[2,4],foudre:[3,4],poison:[3,5]}).map(([k,[c,r]])=>[k,[272+136*c,8+72*r]]));
const GYMFLOOR=['roche','eau','foudre','herbe','poison','psy','feu','sable'],PALFLOOR=[[ROCKY,'roche'],[ASH,'lave'],[GOLD,'terre'],[CLAY,'terre']],CAVEFLOOR={grottes:'glace',ecume0:'glace',ecume1:'glace',ecume2:'glace',ruine2:'feu',ruine3:'feu',ruine4:'feu',centrale:'beton',ruine:'feu'};
const floorFor=lieu=>{const z=ZONE;if(z.kind==='gym')return GYMFLOOR[Number(z.id.slice(5))-1]||'beton';if(z.kind==='hall')return'tapis';if(z.id==='etage')return'phare';if(z.kind==='cave')return CAVEFLOOR[z.id]||'grotte';if(!openAir())return'beton';
 if(lieu==='eau'||lieu==='peche')return'eau';if(skyNow()==='neige')return'neige';if('ds'.includes(map[S.y]?.[S.x]))return'sable';return PALFLOOR.find(([p])=>p===z.pal)?.[1]||(season()===3?'neige':'herbe')};
const floorCache={},floorIm=k=>SHEET.sols?floorCache[k]??=lift('sols',...SOL[k],128,64):null;
// (a, b) : pieds de la créature
function putFloor(x,k,H,...at){const im=floorIm(k);if(!im)return false;const z=H>=300?2:1;x.imageSmoothingEnabled=false;for(const[a,b]of at)x.drawImage(im,a-64*z|0,b-38*z|0,128*z,64*z);return true}


/* ---------- Intro du professeur ---------- */
const PROF={bg:{img:'intro',sx:5,sy:5,sw:240,sh:160},prof:{img:'intro',sx:5,sy:170,sw:55,sh:86},bete:{img:'intro',sx:65,sy:170,sw:33,sh:32},
 lines:['Bonjour ! Bienvenue parmi nous.','Ce monde est peuplé de créatures. Certains vivent avec elles, d’autres les font combattre.','Moi, je les étudie depuis toujours. Mais assez parlé de moi…']};
function profIntro(){return new Promise(done=>{const c=$('profc'),x=c.getContext('2d');let i=0;
 const draw=()=>{x.imageSmoothingEnabled=false;x.fillStyle='#c8e0d8';x.fillRect(0,0,240,160);const b=spr(PROF.bg),p=spr(PROF.prof),q=spr(PROF.bete);if(b)x.drawImage(b,0,0);if(p)x.drawImage(p,92,28);if(q&&i===1)x.drawImage(q,150,82)};
 const show=()=>{if(i>=PROF.lines.length){$('prof').hidden=true;clearInterval(w);done();return}$('proft').textContent=PROF.lines[i];draw();son('texte',420,.03)};
 const w=setInterval(draw,300);$('prof').onclick=()=>{i++;show()};$('prof').hidden=false;show()})}
