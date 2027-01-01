// Habillage des planches ajoutées : effets d'attaque, décors de combat, objets, icônes de type et de statut, intro du professeur.
// Coordonnées en pixels source : [x, y, largeur, hauteur]. Planche absente : le jeu garde son ancien rendu.
const spr=m=>m&&inSheet(m)?cut(m):null;
const cells=(img,list,o)=>list.map(([sx,sy,sw,sh])=>({img,sx,sy,sw,sh,...o}));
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
 else if(kind==='ct'){ // disque net, pixel par pixel : bord sombre, reflets en deux éventails, étiquette claire et trou central
  const n=parseInt(c.slice(1),16),tone=k=>`rgb(${[n>>16,n>>8&255,n&255].map(v=>Math.round(k<0?v*(1+k):v+(255-v)*k))})`,dark=tone(-.32),soft=tone(.3),bright=tone(.62);
  for(let b=0;b<24;b++)for(let a=0;a<24;a++){const u=a-11.5,v=b-11.5,r=Math.hypot(u,v);if(r>11.2)continue;const w=Math.abs(Math.atan2(u+v,u-v)),s=Math.min(w,Math.PI-w); // s : écart à la diagonale du reflet
   R(r>10.1?'#241f3a':r<1.6?'#241f3a':r<2.5?'#fffdf7':r<4.3?l:r<5.2?dark:r>9.1&&u+v>0?dark:s<.2?bright:s<.45?soft:c,a,b,1,1)}}
 else if(kind==='flask'){R('#241f3a',8,1,8,6);R('#e8e2d2',10,2,4,4);R('#241f3a',4,6,16,17);R(c,6,8,12,13);R(l,7,9,3,8);R('#fff',12,12,2,6);R('#fff',10,14,6,2)}
 else{x.fillStyle='#241f3a';const s=(q,r)=>{x.fillStyle=q;x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.45:r;x.lineTo(12+Math.cos(a)*d,12.5+Math.sin(a)*d)}x.fill()};s('#241f3a',12);s(c,9);s(l,4)}}).toDataURL()};
const BALLS=Object.keys(ITEM).filter(k=>ITEM[k].ball),POTIONS=Object.keys(ITEM).filter(k=>ITEM[k].heal);
const itemImg=k=>{const u=GEAR[k]?gearURL(k):objURL(k)||(ITEM[k].art?artURL(k):ITEM[k].gem?gemURL(k):imgURL(ITEM[k].ico));return u?`<img class="it" alt="" src="${u}">`:''};
const BALL=cells('balls',[[34,21,12,12],[34,38,12,13],[34,55,12,16]]); // fermée, entrouverte, ouverte

/* ---------- Types et statuts ---------- */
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

// Résumé d'une attaque, pour les fiches et l'apprentissage
const CAT={p:'Physique',s:'Spéciale',x:'Statut'},STAGE={atk:'Attaque',def:'Défense',spa:'Att. Spé.',spd:'Déf. Spé.',spe:'Vitesse',acc:'Précision',eva:'Esquive'},cran=s=>[s.slice(0,3),+s.slice(3)];
const INFLICT={slp:'Endort la cible',psn:'Empoisonne la cible',tox:'Empoisonne de plus en plus fort',par:'Paralyse la cible',brn:'Brûle la cible',cnf:'Rend la cible confuse'},MAYBE={fl:'d’apeurer',brn:'de brûler',frz:'de geler',par:'de paralyser',psn:'d’empoisonner',cnf:'de rendre confus',tri:'de brûler, geler ou paralyser'};
const SPECIALFX={leech:'Vole des PV à chaque tour',roar:'Chasse l’adversaire',focus:'Critiques plus fréquents',mirror:'Copie la dernière attaque adverse',mimic:'Remplacée par la dernière attaque adverse, pour ce combat',bide:'Encaisse 2 tours, puis rend le double',ls:'Divise par 2 les attaques spéciales, 5 tours',rf:'Divise par 2 les attaques physiques, 5 tours',metro:'Lance une attaque au hasard',disable:'Bloque la dernière attaque adverse',rest:'Dort et rend tous les PV',haze:'Annule tous les changements de statistiques',flee:'Quitte un combat sauvage',heal:'Rend la moitié des PV',sub:'Crée un clone avec un quart des PV',splash:'Ne fait rien du tout',mist:'Empêche les baisses de statistiques',form:'Prend la forme de l’adversaire',conv:'Prend le type de sa première attaque',counter:'Rend au double un coup physique'};
const moveFx=k=>{const m=MOVES[k],l=[];if(m.up)l.push(m.up.split(' ').map(s=>{const[a,n]=cran(s);return`${STAGE[a]} +${n}`}).join(', '));if(m.dn){const[a,n]=cran(m.dn);l.push(`${STAGE[a]} adverse −${n}`)}if(m.st)l.push(INFLICT[m.st]);if(m.f)l.push(SPECIALFX[m.f]);
 if(m.fix)l.push({ohko:'K.O. en un coup',lvl:'dégâts égaux au niveau',psy:'dégâts de 0,5 à 1,5 fois le niveau',half:'enlève la moitié des PV'}[m.fix]||`toujours ${m.fix} dégâts`);if(m.hits)l.push(m.hits[0]===m.hits[1]?'frappe 2 fois':'frappe 2 à 5 fois');if(m.crit)l.push('critiques fréquents');if(m.pr===1)l.push('frappe en premier');if(m.ch)l.push('se prépare un tour');if(m.tired)l.push('repos au tour suivant');if(m.ramp)l.push('dure 2 ou 3 tours, puis confusion');if(m.trap)l.push('blesse 4 ou 5 tours');if(m.asleep)l.push('cible endormie seulement');if(m.drain)l.push('rend des PV');if(m.recoil)l.push('blesse le lanceur');if(m.crash)l.push('blesse le lanceur si elle rate');if(m.boom)l.push('met le lanceur K.O.');if(m.rage)l.push('l’Attaque monte à chaque coup reçu');if(m.pay)l.push('rapporte des coins');
 if(m.se){const[c,w]=m.se;l.push(MAYBE[w]?`${c} % ${MAYBE[w]}`:`${c===100?'':c+' % : '}${STAGE[w.slice(0,3)]} adverse −1`)}return l};
const moveInfo=k=>{const m=MOVES[k];return[CAT[m.c],m.kg?'puissance 20 à 120, selon le poids adverse':m.p&&`puissance ${m.p}`,m.a?`précision ${m.a}`:m.c==='x'?0:'ne rate jamais',...moveFx(k)].filter(Boolean).join(' · ')};
const moveRow=(k,pp,max=MOVES[k].u)=>`<b>${MOVES[k].n}</b><small>${typeTag(MOVES[k].t)} ${pp===undefined?max:pp+'/'+max} PP</small><small>${moveInfo(k)}</small>`;
/* ---------- Décors de combat : 10 vues de 240 x 112 ---------- */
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
