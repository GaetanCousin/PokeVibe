// Région : zones reliées entre elles, 8 villes à arène, rencontres et habitants. Tuiles 32x32 : planches de textures (tilesetConfig.js), sinon dessin par code.
const T=32;
let seed=71;
const rnd=()=>(seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0,((seed^seed>>>13)>>>0)/4294967296);
const layer=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c};
// Petit pinceau : R = rectangle, P = polygone ombré en trois tons (sombre, moyen, clair)
const pix=(w,h,_,fn)=>layer(w,h,x=>fn({
 R:(a,b,c,d,col)=>{x.fillStyle=col;x.fillRect(a,b,c,d)},
 P:(pts,pal)=>{const ys=pts.map(p=>p[1]);for(let y=Math.min(...ys);y<Math.max(...ys);y+=2){const xs=[];
  pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];if((p[1]<=y)!==(q[1]<=y))xs.push(p[0]+(y-p[1])*(q[0]-p[0])/(q[1]-p[1]))});
  if(xs.length<2)continue;const l=Math.min(...xs)|0,n=Math.max(2,Math.max(...xs)-l|0);
  x.fillStyle=pal[1];x.fillRect(l,y,n,2);x.fillStyle=pal[2];x.fillRect(l,y,Math.ceil(n*.3),2);x.fillStyle=pal[0];x.fillRect(l+Math.ceil(n*.7),y,Math.floor(n*.3),2)}}}));

/* Planches de textures. tile() renvoie false tant que la texture n'est pas utilisable : l'appelant dessine alors l'ancien décor.
   X = bord gauche, Y = bord bas, w = largeur de l'emprise, part = portion basse à dessiner (1 = tout). */
const SHEET={},PX=T/16;
// Rend une couleur transparente dans un canvas (petite tolérance)
const clearColor=(x,hex)=>{if(Array.isArray(hex))return hex.forEach(h=>clearColor(x,h));const[r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),d=x.getImageData(0,0,x.canvas.width,x.canvas.height),p=d.data;
 for(let i=0;i<p.length;i+=4)if(Math.abs(p[i]-r)+Math.abs(p[i+1]-g)+Math.abs(p[i+2]-b)<=8)p[i+3]=0;x.putImageData(d,0,0)};
// Nettoie une planche : recolle les tuiles séparées par des lignes vides, puis efface la couleur de fond
const colorAt=(x,[a,b])=>'#'+[...x.getImageData(a,b,1,1).data].slice(0,3).map(v=>v.toString(16).padStart(2,'0')).join('');
function cleanSheet(im,{gap,clear,clearAt}){const runs=(n,at)=>{const o=[];for(let s=0,e;s<n;s=e+1){e=s+(at-s%gap.every+gap.every)%gap.every;o.push([s,Math.min(e,n)-s])}return o.filter(r=>r[1])},
  xs=gap?runs(im.naturalWidth,gap.x):[[0,im.naturalWidth]],ys=gap?runs(im.naturalHeight,gap.y):[[0,im.naturalHeight]],sum=a=>a.reduce((t,r)=>t+r[1],0);
 return layer(sum(xs),sum(ys),x=>{let Y=0;for(const[sy,h]of ys){let X=0;for(const[sx,w]of xs){x.drawImage(im,sx,sy,w,h,X,Y,w,h);X+=w}Y+=h}if(clearAt)clear=colorAt(x,clearAt);if(clear)clearColor(x,clear);else x.getImageData(0,0,1,1)})} // lève une erreur si le navigateur bloque la lecture (page ouverte sans serveur)
const SHEET_ERR={};
for(const k in TILE_SHEETS){const im=new Image(),c=TILE_SHEETS[k],fail=t=>{SHEET_ERR[k]=t;console.warn(t)};
 im.onerror=()=>fail('Planche introuvable : '+c.src);
 im.onload=()=>{try{SHEET[k]=cleanSheet(im,c)}catch{return fail('Planche bloquée par le navigateur, lance le jeu par un serveur local : '+c.src)}if(ZONE)repaint()};im.src=c.src}
const inSheet=m=>{const im=SHEET[m?.img];return!!im&&m.sw>0&&m.sh>0&&m.sx>=0&&m.sy>=0&&m.sx+m.sw<=im.width&&m.sy+m.sh<=im.height},tileOK=k=>inSheet(TILE_MAP[k]);
// Découpe d'une tuile, sans sa couleur de fond si l'entrée a un champ clear
const CUT={},cut=m=>CUT[JSON.stringify(m)]??=layer(m.sw,m.sh,x=>{x.drawImage(SHEET[m.img],m.sx,m.sy,m.sw,m.sh,0,0,m.sw,m.sh);if(m.clear||m.clearAt)clearColor(x,m.clear||colorAt(x,m.clearAt));if(m.erase)x.clearRect(...m.erase)});
const hash=(i,j)=>((Math.imul(i+7,374761393)^Math.imul(j+3,668265263))>>>5)%997/997; // tirage fixe par case
const frameOf=(m,t)=>{const f=m.frames;if(!f||!t)return m;const n=Math.floor(t/(m.ms||260)),a={...m,sx:Array.isArray(f)?f[n%f.length]:m.sx+n%f*m.step};return inSheet(a)?a:m};
function tile(x,k,X,Y,w=T,part=1,t=0,flip=false){if(!tileOK(k))return false;let m=frameOf(TILE_MAP[k],t);
 if(m.variants)m={...m,sx:m.variants[Math.floor(hash(X/T,Y/T)*m.variants.length)]};
 const im=cut(m),h=Math.round(m.sh*part),W=m.sw*PX;x.imageSmoothingEnabled=false;
 if(m.repeat){for(let b=0;b<T;b+=m.sh*PX)for(let a=0;a<w;a+=W)x.drawImage(im,X+a,Y-T+b,W,m.sh*PX);return true}
 const l=Math.round(X+(w-W)/2+(m.dx||0)*PX),y=Math.round(Y-h*PX+(m.dy||0)*PX);
 if(flip){x.save();x.translate(2*l+W,0);x.scale(-1,1)}
 x.drawImage(im,0,m.sh-h,m.sw,h,l,y,W,h*PX);if(flip)x.restore();return true}
const H=T/2,around=[[-1,-1],[1,-1],[-1,1],[1,1]],inBuild=(a,b)=>BUILD.some(o=>a>=o.x&&a<o.x+o.w&&b>=o.y&&b<o.y+o.h);
const grassy=(a,b)=>'gfhkty'.includes(map[b]?.[a]??'p')&&!inBuild(a,b);
// Même chose pour les sols de caves.png : bloc de 5 x 3 tuiles de 16 px, dont on prend le bon quart
function blockTile(x,p,i,j){x.imageSmoothingEnabled=false;
 for(const[dx,dy]of around){const v=grassy(i,j+dy),h=grassy(i+dx,j),d=grassy(i+dx,j+dy),R=dx>0,B=dy>0;
  const[c,r]=v&&h?(B?[R?2:1,1]:[R?4:3,1]):v?[B?4:3,0]:h?[R?2:1,0]:d?(B?[R?1:2,2]:[R?3:4,2]):[0,0];
  x.drawImage(cut({...p,sx:p.sx+c*16+(R?8:0),sy:p.sy+r*16+(B?8:0),sw:8,sh:8}),i*T+(R?H:0),j*T+(B?H:0),H,H)}
 return true}
// Paroi rocheuse : la tuile dépend des côtés ouverts, moitié gauche et moitié droite séparément pour les murs d'une case
function rockWall(x,k,c,i,j){const m=TILE_MAP[k];if(!tileOK(k)||!m.parts)return false;const same=(a,b)=>(map[b]?.[a]??c)===c,u=same(i,j-1),d=same(i,j+1),l=same(i-1,j),r=same(i+1,j),se=!same(i+1,j+1),sw=!same(i-1,j+1);x.imageSmoothingEnabled=false;
 for(const h of[0,1]){const s=!l&&(!h||r)?0:!r&&(h||l)?2:1;
  const n=!d?['bl','face','br'][s]:!u?['tl','top','tr'][s]:s!==1?['left','','right'][s]:se&&sw?(h?'se':'sw'):se?'se':sw?'sw':'inner',[a,b]=m.parts[n];
  x.drawImage(cut({...m,parts:0,sx:a*16+h*8,sy:b*16,sw:8}),i*T+h*H,j*T,H,T)}
 return true}
const wallSet=()=>ZONE.kind==='cave'?'wall'+ZONE.set:'wallMount';
const floorTile=()=>{const k=ZONE.kind==='cave'?'floor'+ZONE.set:ZONE.floor;return k&&tileOK(k)?k:ZONE.kind==='cave'?'floor':ZONE.kind==='gym'||ZONE.kind==='room'?'gymFloor':'grass'};
// Escaliers aux passages : en travers de la falaise en montagne, au bord de la carte dans les grottes
function stairs(x){const s=ZONE.kind==='cave'?ZONE.set:ZONE.rock?'Mount':'';if(!s)return;
 for(const j of ZONE.kind==='cave'?[ZONE.links.n&&0,ZONE.links.s&&MH-1]:[1])if(map[j])for(let i=0;i<MW;i++)if('pc'.includes(map[j][i]))tile(x,'stairs'+s+('pc'.includes(map[j][i-1])?'R':'L'),i*T,j*T+T)}
// Mur du fond d'une pièce : tranche de façade répétée sur les deux rangées du haut
function backWall(x){const k=ZONE.wall||'wallGym';if(!tileOK(k))return false;const m=TILE_MAP[k],im=cut(m),W=m.sw*PX,h=m.sh*PX;x.imageSmoothingEnabled=false;x.save();x.beginPath();x.rect(T,0,(MW-2)*T,2*T);x.clip();
 for(let a=T;a<(MW-1)*T;a+=W)x.drawImage(im,a,2*T-h,W,h);x.restore();for(const[w,i]of ZONE.win||[])tile(x,w,i*T,24,2*T);return true}
// Sol bordé d'herbe : chaque quart de case choisit sa tuile selon ses trois voisins. Pas de bordure contre un bâtiment ou la sortie de carte.
function groundTile(x,k,i,j){const p=TILE_MAP[k],e=p?.edges,q=e&&{...p,sx:e.sx,sy:e.sy,sw:4*e.step+p.sw,sh:2*e.step+p.sh};
 if(p?.block&&tileOK(k))return blockTile(x,p,i,j);
 if(!tileOK(k)||!e||!inSheet(q)||p.sw*PX!==H||p.sh*PX!==H)return tile(x,k,i*T,j*T+T);
 x.imageSmoothingEnabled=false;
 for(const[dx,dy]of around){const v=grassy(i,j+dy),h=grassy(i+dx,j),d=grassy(i+dx,j+dy),c=h?(dx<0?0:4):v?2:(dx<0?1:3),r=v||!h?(dy<0?0:2):1;
  x.drawImage(cut(v||h||d?{...p,sx:e.sx+c*e.step,sy:e.sy+r*e.step}:p),i*T+(dx>0?H:0),j*T+(dy>0?H:0),H,H)}
 return true}
// Rivage animé, par-dessus une case de sable : même principe, avec trois tuiles retournées selon le côté
const wet=(a,b)=>'we'.includes(map[b]?.[a]??'s');
function shoreTile(x,i,j,t){if(!tileOK('shore'))return;const m=frameOf(TILE_MAP.shore,t);x.imageSmoothingEnabled=false;
 for(const[dx,dy]of around){const v=wet(i,j+dy),h=wet(i+dx,j),d=wet(i+dx,j+dy);if(!v&&!h&&!d)continue;
  x.save();x.translate(i*T+H,j*T+H);x.scale(dx,dy);if(v&&!h)x.transform(0,1,1,0,0,0); // bord horizontal = bord vertical basculé
  x.drawImage(cut({...m,sy:m.sy+(v&&h?18:v||h?9:0)}),0,0,H,H);x.restore()}}
// Massif rocheux : bords arrondis à l'extérieur, plateau clair au centre, pied sombre en bas
function cliffTile(x,c,i,j){const m=TILE_MAP.cliff;if(!tileOK('cliff')||!m.step)return false;const same=(a,b)=>(map[b]?.[a]??c)===c,u=same(i,j-1),d=same(i,j+1),l=same(i-1,j),r=same(i+1,j);x.imageSmoothingEnabled=false;
 const rows=!u&&!d?[0,5]:!u?[0,1]:!d?[4,5]:[2,3];
 for(const h of[0,1])rows.forEach((row,n)=>{const col=h?(r?(l?1:0):2):(l?(r?1:2):0),q={...m,sx:m.sx+col*m.step[0]+h*8,sy:m.sy+row*m.step[1],sw:8};if(inSheet(q))x.drawImage(cut(q),i*T+h*H,j*T+n*H,H,H)});return true}
// Arbres : grands arbres sur les blocs de 2 x 2, puis arbres simples, et petits modèles pour les isolés
let TREES=[];
function plantTrees(){TREES=[];const used=new Set(),is=(i,j)=>map[j]?.[i]==='t'&&!used.has(i+','+j);
 for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){if(!is(i,j))continue;
  if(tileOK('bigTree')&&is(i+1,j)&&is(i,j+1)&&is(i+1,j+1)){for(const k of[[i,j],[i+1,j],[i,j+1],[i+1,j+1]])used.add(k+'');TREES.push([i,j+1,2,'bigTree']);continue}
  used.add(i+','+j);const alone=!around.concat([[0,-1],[0,1],[-1,0],[1,0]]).some(([a,b])=>map[j+b]?.[i+a]==='t');
  TREES.push([i,j,1,alone?['smallTree','bush','cutTree','tree'][Math.floor(hash(i,j)*4)]:'tree'])}}
function hedge(x,i,j){const y=(a,b)=>map[b]?.[a]==='y',u=y(i,j-1),d=y(i,j+1),l=y(i-1,j),r=y(i+1,j);
 const k=l&&r?'hedgeH':r&&d?'hedgeTL':l&&d?'hedgeTR':u&&r?'hedgeBL':u&&l?'hedgeBR':u&&d?'hedgeV':l||r?'hedgeEndR':u?'hedgeEndB':'hedgeEndT';return tile(x,k,i*T,j*T+T,T,1,0,r&&!l&&k==='hedgeEndR')}
const seaRock=(i,j)=>hash(i,j)<.05&&[-1,0,1].every(a=>[-1,0,1].every(b=>map[j+b]?.[i+a]==='w'));
const rockTile=()=>ZONE.kind==='cave'?tileOK('rock'+ZONE.set)&&tileOK('floor'+ZONE.set)?'rock'+ZONE.set:'rockCave':ZONE.kind==='gym'?'statue':ZONE.rock?'rockCliff':'rock';
const pathTile=()=>ZONE.kind==='town'?'pathTown':ZONE.rock&&tileOK('pathMount')?'pathMount':ZONE.rock||ZONE.pal===CLAY?'pathEarth':'path';
const dockTile=(i,j)=>{const d=a=>map[j]?.[a]==='d';return d(i-1)===d(i+1)?'dock':d(i+1)?'dockLeft':'dockRight'};
const buildingTile=b=>b.soin?'center':b.k==='house'&&TILE_MAP[b.v]?b.v:b.k;

// Rareté : poids dans le tirage d'une zone, et nom affiché dans le carnet
const RARITY={common:50,uncommon:30,rare:15,veryRare:5},RARITY_NAME={common:'Commune',uncommon:'Peu commune',rare:'Rare',veryRare:'Très rare'};
/* Rencontres : [numéro, niveau min, niveau max, rareté] */
const WILD={
 r1:{land:[[16,2,4,'common'],[19,2,4,'common'],[21,3,5,'uncommon']]},
 foret:{land:[[10,4,6,'common'],[13,4,6,'common'],[11,5,7,'uncommon'],[14,5,7,'uncommon'],[25,4,7,'rare']]},
 r2:{land:[[29,8,11,'common'],[32,8,11,'common'],[39,8,11,'rare'],[43,8,12,'uncommon'],[52,9,12,'uncommon'],[69,8,12,'uncommon']]},
 r3:{land:[[43,13,16,'common'],[69,13,16,'common'],[52,13,17,'uncommon'],[56,14,18,'uncommon'],[58,14,18,'uncommon'],[77,15,18,'rare'],[39,13,16,'rare']]},
 r4:{land:[[77,27,32,'common'],[84,27,32,'common'],[102,28,33,'uncommon'],[111,28,33,'uncommon'],[58,27,32,'rare'],[123,30,34,'veryRare'],[56,27,32,'rare']]},
 r5:{land:[[111,44,48,'common'],[128,44,48,'uncommon'],[84,44,47,'common'],[102,44,48,'uncommon'],[127,45,48,'rare'],[123,45,48,'rare'],[77,44,48,'uncommon']]},
 grotte:{land:[[41,10,14,'common'],[74,10,14,'common'],[66,11,15,'uncommon'],[104,12,15,'rare'],[95,13,16,'veryRare']]},
 abime:{land:[[41,18,22,'common'],[74,18,23,'common'],[66,19,23,'uncommon'],[104,19,24,'uncommon'],[95,21,25,'rare']]},
 mont:{land:[[74,15,19,'common'],[66,15,19,'common'],[41,15,18,'uncommon'],[104,16,20,'uncommon'],[95,17,21,'rare']]},
 parc:{land:[[113,25,33,'rare'],[115,26,34,'uncommon'],[137,25,33,'common'],[143,30,35,'veryRare'],[147,25,32,'common']],water:[[129,20,25,'common'],[147,25,32,'rare'],[60,20,26,'uncommon']]},
 port:{water:[[129,10,10,'common']]},
 v2:{water:[[129,10,14,'common'],[60,12,16,'uncommon'],[54,12,16,'uncommon'],[118,12,16,'uncommon'],[116,12,16,'veryRare']]},
 mer1:{land:[[72,36,39,'common'],[54,36,39,'uncommon'],[60,36,39,'uncommon'],[118,36,39,'uncommon'],[120,36,40,'rare']],water:[[129,34,38,'common'],[118,36,40,'uncommon'],[116,36,40,'uncommon'],[120,36,40,'rare'],[60,36,40,'rare']]},
 v6:{water:[[129,37,41,'common'],[72,37,41,'uncommon'],[116,37,41,'uncommon'],[120,37,42,'rare']]},
 mer2:{land:[[72,40,43,'common'],[116,40,43,'uncommon'],[120,40,43,'uncommon'],[54,40,43,'rare'],[131,42,44,'veryRare']],water:[[129,39,43,'common'],[116,40,44,'uncommon'],[118,40,44,'uncommon'],[120,40,44,'rare'],[131,42,44,'veryRare']]},
 v7:{water:[[129,42,44,'common'],[72,43,45,'uncommon'],[116,43,45,'uncommon'],[131,44,45,'rare']]}
};

/* Arènes, dans l'ordre conseillé */
const GYMS=[
 {b:'Roche',  type:'Roche',  town:'v1',n:'Champion Basalte',    c:'#8a7360',team:[[74,10],[95,12]],say:'La pierre ne plie pas. Et toi ?'},
 {b:'Cascade',type:'Eau',    town:'v2',n:'Championne Nérée',    c:'#2f86b8',team:[[120,18],[121,21]],say:'La marée monte toujours plus vite qu’on ne croit.'},
 {b:'Foudre', type:'Électrik',town:'v3',n:'Champion Ampère',    c:'#d9a520',team:[[26,28]],say:'Un seul combattant me suffit. Attention au courant !'},
 {b:'Prisme', type:'Plante', town:'v4',n:'Championne Fougère',  c:'#4f9a4a',team:[[114,30],[70,32],[44,32]],say:'Mon jardin a poussé tout autour de toi pendant que tu parlais.'},
 {b:'Âme',    type:'Poison', town:'v5',n:'Champion Ciguë',      c:'#8a52a8',team:[[48,44],[48,46],[48,48],[49,50]],say:'Respire doucement. L’air d’ici est… particulier.'},
 {b:'Marais', type:'Psy',    town:'v6',n:'Championne Astrale',  c:'#d0628f',team:[[63,50],[64,50],[65,50]],say:'Je savais que tu viendrais aujourd’hui.'},
 {b:'Volcan', type:'Feu',    town:'v7',n:'Champion Fournaise',c:'#d2553a',team:[[38,48],[78,50],[59,54]],say:'Ici, même les murs transpirent. En piste !'},
 {b:'Terre',  type:'Sol',    town:'v8',n:'Champion Argile',     c:'#a8763e',team:[[51,50],[53,53],[31,53],[34,55],[112,55]],say:'Tu as traversé toute la région. Voyons si tu tiens debout.'}
];

const GRASS=['#8dbb78','#7fae6e','#a1ca86'],DEEP=['#6da169','#5f945e','#82b57a'],ROCKY=['#b3a58c','#a19379','#c6b99f'],ASH=['#a99a94','#988883','#bcafa8'],GOLD=['#b9bb72','#a9ab62','#cbcd88'],CLAY=['#c4a274','#b39164','#d6b689'];
const sign=(x,y,t)=>({k:'sign',x,y,t}),chest=(id,x,y,it,q)=>({k:'chest',id,x,y,it,q});

/* links : zone voisine dans chaque direction (n, s, e, w). ex : colonne ou ligne du passage si elle n'est pas centrale. */
const ZONES={
 port:{name:'Port-Lanterne',kind:'port',links:{n:'r1'},ex:{n:11},
  build:[{k:'lab',x:15,y:3,w:4,h:4,door:[17,6]},{k:'house',v:'rouge',x:4,y:3,w:5,h:3,c:0,door:[6,5]},{k:'house',v:'sombre',x:4,y:12,w:5,h:3,c:1,door:[6,14]},{k:'house',v:'verte',x:15,y:12,w:5,h:3,c:2,door:[17,14]}],
  npc:[{k:'solveig',x:16,y:8,d:0,n:'Solveig'},{k:'pecheur',x:12,y:18,d:3,n:'Goulven'},{k:'petite',x:9,y:8,d:3,n:'Naïg'}],
  thing:[{...sign(10,3,'PORT-LANTERNE. Au nord, la Route 1.'),pic:'signTown'}]},
 r1:{name:'Route 1 · Sentier des Bruyères',kind:'r1',links:{s:'port',n:'foret'},ex:{s:11,n:8},
  npc:[{k:'timea',x:10,y:4,d:0,n:'Timéa'}],
  thing:[sign(14,9,'ROUTE 1. Au nord, la Forêt des Aiguilles.'),chest('c1',18,21,'baume',2),chest('c2',3,12,'lanterne',4),chest('c3',19,3,'baume',3)]},
 foret:{name:'Forêt des Aiguilles',kind:'route',pal:DEEP,trees:.13,bend:[6,12],links:{s:'r1',n:'v1'},thing:[sign(13,22,'FORÊT DES AIGUILLES. Pierrebrune est au nord.'),chest('f1',20,3,'lanterne',4)]},
 r2:{name:'Route 2 · Plaine des Genêts',kind:'route',bend:[11,7],links:{w:'v1',e:'v2',s:'grotte'},thing:[sign(13,10,'ROUTE 2. À l’est, Rive-Claire. Au sud, la Grotte des Échos.'),chest('r2',3,3,'baume',3)]},
 grotte:{name:'Grotte des Échos',kind:'cave',set:'Red',links:{n:'r2',s:'abime'},thing:[chest('g1',4,20,'lanterne',5)]},
 abime:{name:'Grotte des Échos · Profondeurs',kind:'cave',set:'Grey',links:{n:'grotte'},thing:[chest('g2',19,20,'baume',6),chest('g3',4,20,'lanterne',8)]},
 r3:{name:'Route 3 · Plaine du Vent',kind:'route',pal:GOLD,bend:[11,17],links:{w:'v2',e:'v3'},thing:[sign(3,10,'ROUTE 3. À l’est, Voltane.'),chest('r3',20,21,'lanterne',5)]},
 mont:{name:'Montagne du Guet',kind:'route',pal:ROCKY,rock:1,trees:.05,bend:[16,12],links:{n:'v3',s:'v4'},thing:[sign(13,3,'MONTAGNE DU GUET. Au sud, Vertefeuille.'),chest('m1',3,12,'baume',5)]},
 r4:{name:'Route 4 · Grandes Plaines',kind:'route',bend:[11,6],links:{e:'v4',w:'v5'},thing:[sign(20,10,'ROUTE 4. À l’ouest, Brumeval.'),chest('r4',3,21,'lanterne',5)]},
 parc:{name:'Parc des Merveilles',kind:'route',pal:DEEP,flowers:1,pond:1,links:{s:'v5'},thing:[sign(13,22,'PARC DES MERVEILLES. Espèces rares : marchez doucement.'),chest('p1',3,3,'lanterne',10)]},
 mer1:{name:'Route maritime Nord',kind:'sea',links:{n:'v5',s:'v6'},thing:[chest('s1',4,20,'baume',5)]},
 mer2:{name:'Route maritime Est',kind:'sea',links:{w:'v6',e:'v7'},thing:[chest('s2',4,20,'lanterne',8)]},
 r5:{name:'Route 5 · Sentier d’Ocre',kind:'route',pal:CLAY,trees:.05,links:{s:'v7',e:'v8'},thing:[sign(13,22,'ROUTE 5. À l’est, Terre-Haute, dernière arène.'),chest('r5',3,3,'baume',8)]},
 v1:{name:'Pierrebrune',kind:'town',links:{s:'foret',e:'r2'},gift:1,talk:'La Forêt est au sud, la Route 2 à l’est. Mais l’arène, c’est ici !'},
 v2:{name:'Rive-Claire',kind:'town',pond:1,links:{w:'r2',e:'r3'},gift:4,talk:'Place-toi face à l’eau et appuie sur A : ça mord souvent.'},
 v3:{name:'Voltane',kind:'town',pal:GOLD,links:{w:'r3',s:'mont'},gift:7,talk:'La montagne au sud est pleine d’éboulis. Fais soigner ton équipe avant.'},
 v4:{name:'Vertefeuille',kind:'town',pal:DEEP,links:{n:'mont',w:'r4'},talk:'Les Grandes Plaines commencent juste à l’ouest.'},
 v5:{name:'Brumeval',kind:'town',links:{e:'r4',n:'parc',s:'mer1'},talk:'L’arène d’ici est redoutable. Entraîne-toi au Parc au nord, puis sur les routes maritimes au sud.'},
 v6:{name:'Île-aux-Songes',kind:'town',pond:1,links:{n:'mer1',e:'mer2'},talk:'On dit que la championne connaît la fin du combat avant le début.'},
 v7:{name:'Cendrebourg',kind:'town',pal:ASH,pond:1,links:{w:'mer2',n:'r5'},talk:'Le sol est tiède toute l’année. Pratique pour les pieds.'},
 v8:{name:'Terre-Haute',kind:'town',pal:CLAY,links:{w:'r5'},talk:'Huit badges ? Peu de gens peuvent en dire autant.'}
};
const OPP={n:'s',s:'n',e:'w',w:'e'},FOLK=['petite','pecheur','timea'],SIDE={n:'au nord',s:'au sud',e:'à l’est',w:'à l’ouest'};
const PASSANT=['blond','rousse','jeune','fillette','dandy','elegant','voyageur','cuisinier']; // passant de chaque ville
const MODEL=['grise','house','sarcelle','beige','mauve','violette','grange','brique']; // maison de chaque ville
GYMS.forEach((g,i)=>{const v=ZONES[g.town],a='arene'+(i+1),houses=[{k:'house',x:4,y:7,w:5,h:3,c:1,door:[6,9],soin:1},v.pond?{k:'house',v:MODEL[i],x:4,y:17,w:5,h:3,c:0,door:[6,19]}:{k:'shop',x:4,y:17,w:4,h:3,c:0,door:[6,19]}];
 if(!v.pond)houses.push({k:'house',v:MODEL[i],x:15,y:17,w:5,h:3,c:2,door:[17,19]});
 v.build=[{k:'gym',x:14,y:5,w:7,h:5,door:[17,9],to:a,col:g.c},...houses];
 v.npc=[{k:FOLK[i%3],s:PASSANT[i],x:9,y:16,d:3,n:'Habitant',t:v.talk}];
 if(v.gift)v.npc.push({k:'don',s:{1:'garde',4:'randonneur',7:'matelot'}[v.gift],x:14,y:15,d:0,n:'Éleveur',gift:v.gift});
 v.thing=[{pic:'signGym',...sign(13,10,`${v.name.toUpperCase()}. Arène ${i+1}, type ${g.type}. ${Object.entries(v.links).map(([d,z])=>`${SIDE[d][0].toUpperCase()+SIDE[d].slice(1)} : ${ZONES[z].name}`).join('. ')}.`)}];
 ZONES[a]={name:`Arène ${i+1} · ${g.type}`,kind:'gym',col:g.c,links:{s:{z:g.town,x:17,y:10}},npc:[{k:'champ'+i,x:5,y:3,d:0,n:g.n,gym:i}]}});

// Intérieurs : une pièce par bâtiment, reliée à sa porte. deco = meuble (pic : tuile, t : texte, w : largeur, over : on parle par-dessus)
const deco=(pic,x,y,t,o)=>({k:'deco',pic,x,y,t,...o}),counter=(x,y,t,o)=>['L','M','R'].map((s,i)=>deco('counter'+s,x+i,y,t,o));
// hid : meuble déjà visible dans l'image de la pièce, on ne fait que l'examiner
const hid=(xs,y,t,o)=>xs.map(x=>deco('',x,y,t,{hid:1,...o}));
const HOME=[
 ['mamie','Mamie','La mer apporte de tout ici. Hier, une botte. Avant-hier, l’autre botte.'],['garcon','Voisin','Appuie sur A devant l’eau : ça mord souvent.'],['voisine','Voisine','Solveig soigne ton équipe gratuitement, profites-en.'],
 ['costaud','Tailleur de pierre','Notre champion aime la Roche. Viens avec de l’Eau ou de la Plante.'],['capitaine','Marin','Nérée ne jure que par l’Eau. Un peu d’électricité devrait la réveiller.'],['ouvrier','Électricien','Contre Ampère, évite surtout les créatures aquatiques.'],
 ['jardiniere','Jardinière','Fougère passe voir mes plantes tous les matins. Elle leur parle, et elles répondent.'],['ermite','Ermite','Le Parc au nord cache des espèces rares. Marche doucement.'],['reveuse','Rêveuse','J’ai rêvé que tu entrais ici sans frapper.'],['forgeron','Forgeron','Ici, je n’ai jamais eu besoin d’allumer ma forge.'],['ancien','Ancien','La Terre-Haute est la dernière arène. Après, il ne reste que la vue.']];
const ROOM={
 center:()=>({title:'Centre de soins',floor:'floorCenter',wall:'wallCenter',win:[['window',1],['window',3],['window',5]],npc:[{k:'soin',x:5,y:2,d:0,n:'Soigneuse'},{k:'petite',s:'visiteuse',x:8,y:5,d:2,n:'Visiteuse',t:'La soigneuse remet toute l’équipe sur pied, même les créatures laissées au laboratoire.'}],
  thing:[...counter(4,3,'',{over:1}),deco('drawers',3,2,'Des dossiers de soins, classés par espèce.'),deco('screenPC',7,2,'L’écran affiche des courbes de santé.'),deco('bouquet',1,2),deco('machine',8,2,'La machine de soin ronronne doucement.',{w:2}),deco('vase',1,7),deco('bouquet',9,7)]}),
 shop:()=>({title:'Boutique',floor:'floorShop',wall:'wallShop',npc:[{k:'vendeur',x:2,y:2,d:0,n:'Vendeur',shop:1},{k:'pecheur',s:'client',x:5,y:5,d:3,n:'Client',t:'Tout est offert ici. Je ne sais pas comment il tient.'}],
  thing:[...counter(1,3,'',{over:1}),deco('drawers',4,2,'Le stock de potions.'),...[7,8,9].map(x=>deco('crate',x,2,'Des caisses de Poké Balls.')),...[7,8,9].map(x=>deco('crate',x,5,'Des provisions pour la route.')),deco('vase',1,7),deco('screenMap',6,2,'Une carte de la région.')]}),
 lab:()=>({title:'Laboratoire',...PLANS.labo,npc:[{k:'assistant',x:4,y:6,d:0,n:'Assistant',t:'Solveig travaille dehors aujourd’hui. Elle dit que les créatures s’étudient mieux au grand air.'}],
  thing:[...hid([0,1],2,'Des appareils de mesure. Ça clignote.'),...hid([2,3],2,'L’écran affiche : « Capture, essai n° 151 ».'),...hid([4,5],2,'Un bureau couvert de notes.'),...hid([9,10,11,12],2,'Des encyclopédies de créatures.'),...hid([1,2],5,'Une machine à analyser les Poké Balls.'),...hid([8,9,10],5,'Une grande table d’examen, vide pour l’instant.'),...hid([0,1,2,3,4,8,9,10,11,12],8,'Des rayonnages entiers de recherches.'),...hid([0,1,2,3,4,8,9,10,11,12],9,'Des rayonnages entiers de recherches.')]}),
 chambre:()=>({title:'Chambre',...PLANS.chambre,warps:[{x:9,y:2,z:'port_house1',tx:10,ty:2,d:2}],npc:[],thing:[...hid([1,2],2,'L’ordinateur est en veille.'),...hid([3],2,'Des vêtements bien pliés.'),...hid([4,5],2,'Des bandes dessinées et des guides de voyage.'),...hid([6],5,'La télévision passe un combat d’arène.'),...hid([6],6,'Une console de jeux. Encore une partie ? Plus tard.'),...hid([2,3],5,'',{rest:1}),...hid([2,3],6,'',{rest:1})]}),
 house:n=>{const[s,who,t]=HOME[n%HOME.length],first=!n;return{title:'Maison',...(first?PLANS.famille:PLANS.maison),warps:first?[{x:11,y:2,z:'port_chambre',tx:10,ty:2,d:3}]:null,npc:[{k:['mamie','petite','pecheur','timea'][n%4],s,...(first?{x:10,y:6}:[{x:3,y:5},{x:10,y:5},{x:9,y:7},{x:2,y:6}][n%4]),d:0,n:who,t}],
  thing:first?[...hid([1,2],2,'L’évier brille.'),...hid([3,4],2,'Un vaisselier bien garni.'),...hid([6],2,'La télévision passe la météo marine.'),...hid([6,7],4,'La table est mise.'),...hid([6,7],5,'La table est mise.')]:[...hid([0,1],2,'L’évier brille.'),...hid([2,3],2,'Un vaisselier bien garni.'),...hid([5],2,n%3?'La télévision passe un combat d’arène.':'La télévision passe la météo marine.'),...hid([11,12],2,'Des livres sur les créatures de la région.'),...hid([6,7],4,'La table est mise.'),...hid([6,7],5,'La table est mise.')]}}
};
let homes=0;
ZONES.port_chambre={...ROOM.chambre(),name:'Chambre · Port-Lanterne',kind:'room',links:{}};
for(const[id,z]of Object.entries(ZONES))(z.build||[]).forEach((b,i)=>{if(b.to)return;const type=b.soin?'center':b.k,r=ROOM[type](type==='house'?homes++:0);b.to=id+'_'+type+i;
 ZONES[b.to]={...r,name:r.title+' · '+z.name,kind:'room',links:{s:{z:id,x:b.door[0],y:b.door[1]+1}}}});

const walk=c=>'gfhpsdcei'.includes(c),MEET='hce';
let MW,MH,map,BUILD,NPC,THING,bg,ZONE,paintSeed;
const rect=(x,y,w,h,c,only)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(map[j]?.[i]&&(!only||only.includes(map[j][i])))map[j][i]=c};
const road=(pts,c='p',s=2)=>{for(let i=1;i<pts.length;i++){let[x,y]=pts[i-1];const[a,b]=pts[i];for(;;){rect(x,y,s,s,c);if(x===a&&y===b)break;if(x!==a)x+=Math.sign(a-x);else y+=Math.sign(b-y)}}};
const gate=d=>ZONE.ex?.[d]??((d==='n'||d==='s'?MW:MH)>>1)-1; // première des deux cases du passage
const mouth=d=>({n:[gate(d),0],s:[gate(d),MH-2],w:[0,gate(d)],e:[MW-2,gate(d)]})[d];
const scatter=(n,c)=>{for(let i=0;i<n;i++){const x=2+rnd()*(MW-4)|0,y=2+rnd()*(MH-4)|0;if(map[y][x]==='g')map[y][x]=c()}};
const roads=(hub,c,s)=>{for(const d in ZONE.links){const[x,y]=mouth(d),v=d==='n'||d==='s',q=d==='n'?4:d==='s'?MH-6:d==='w'?4:MW-6;road(v?[[x,y],[x,q],[hub[0],q],hub]:[[x,y],[q,y],[q,hub[1]],hub],c,s)}};
const KIND={
 // le village de départ : mer à l'est, anse et ponton au sud
 port(){for(let y=0;y<MH;y++){const s=22+Math.round(Math.sin((y+27)*.45)*1.2);rect(s-1,y,1,1,'s');rect(s,y,MW-s,1,'w')}
  rect(10,16,16,5,'w');rect(8,15,13,1,'s');rect(8,16,2,5,'s');rect(0,0,2,MH,'t');rect(2,0,18,1,'t','g');rect(2,19,6,2,'t');
  road([[11,0],[11,13]]);rect(5,10,14,2,'p');scatter(30,()=>rnd()<.7?'f':'k');rect(12,16,2,4,'d')},
 r1(){for(let y=0;y<MH;y++){const s=22+Math.round(Math.sin(y*.45)*1.2);rect(s-1,y,1,1,'s');rect(s,y,MW-s,1,'w')}
  rect(0,0,2,MH,'t');rect(0,0,22,2,'t','gs');rect(2,MH-1,18,1,'t','g');rect(2,15,10,1,'y','g');rect(10,16,1,6,'y','g');rect(13,6,8,1,'y','g');
  road([[11,MH-2],[11,24],[6,24],[6,18],[15,18],[15,10],[8,10],[8,0]]);
  rect(4,20,6,3,'h','gp');rect(12,11,8,5,'h','gp');rect(3,7,8,2,'h','gp');rect(13,20,6,5,'h','g');rect(3,11,5,3,'h','g');rect(14,2,6,3,'h','g');
  scatter(45,()=>rnd()<.7?'f':'k')},
 route(){const e=ZONE.rock?'r':'t';rect(0,0,MW,2,e);rect(0,MH-2,MW,2,e);rect(0,0,2,MH,e);rect(MW-2,0,2,MH,e);
  roads(ZONE.bend||[11,12],'p');
  rect(4,4,6,4,'h','g');rect(14,4,6,5,'h','g');rect(3,16,6,5,'h','g');rect(15,16,6,5,'h','g');const[bx,by]=ZONE.bend||[11,12];rect(bx-3,by-1,7,4,'h','gp');
  if(ZONE.pond){rect(15,10,6,6,'s','gh');rect(16,11,4,4,'w')}
  if(ZONE.flowers)scatter(120,()=>'f');scatter(MW*MH*(ZONE.trees??.03)|0,()=>ZONE.rock?'k':'t');scatter(60,()=>rnd()<.8?'f':'k')},
 cave(){roads([11,12],'c',3);rect(3,4,8,6,'c');rect(14,8,7,6,'c');rect(3,16,7,6,'c');rect(14,17,7,5,'c');rect(6,8,3,10,'c');rect(9,18,7,2,'c');rect(16,12,3,7,'c');
  for(let i=0;i<18;i++){const x=3+rnd()*18|0,y=4+rnd()*18|0;if(map[y][x]==='c'&&![-1,0,1].some(a=>[-1,0,1].some(b=>map[y+b][x+a]!=='c')))map[y][x]='k'}},
 sea(){for(const[x,y,w,h]of[[3,3,6,5],[15,4,6,5],[3,17,7,5],[15,16,6,6]]){rect(x-1,y-1,w+2,h+2,'e');rect(x+1,y+1,w-2,h-2,'s')}
  rect(3,8,3,10,'e');rect(18,8,3,9,'e');rect(3,11,18,4,'e');roads([11,12],'d');rect(9,11,6,4,'e')},
 town(){rect(0,0,MW,2,'t');rect(0,MH-2,MW,2,'t');rect(0,0,2,MH,'t');rect(MW-2,0,2,MH,'t');
  roads([11,12],'p');rect(4,11,16,4,'p');rect(17,10,1,1,'p');rect(6,10,1,1,'p');rect(6,20,6,1,'p');rect(11,14,2,7,'p');
  if(ZONE.pond){rect(15,17,7,6,'s');rect(16,18,5,4,'w')}else rect(12,20,6,1,'p');
  scatter(50,()=>'f')},
 room(){if(ZONE.grid)return ZONE.grid.forEach((l,y)=>[...l].forEach((c,x)=>map[y][x]=c==='#'?'x':'i'));rect(1,2,MW-2,MH-3,'i');rect(5,MH-1,1,1,'i')},
 gym(){rect(1,2,MW-2,MH-2,'i');for(const y of[4,6,8])for(const x of[2,3,8,9])map[y][x]='k'}
};
const DIMS={port:[26,21],r1:[26,27],gym:[12,12],room:[11,9]},BASE={cave:'x',sea:'w',gym:'x',room:'x'};
const dims=z=>z.grid?[z.grid[0].length,z.grid.length]:DIMS[z.kind]||[24,26],picOK=()=>!!ZONE.pic&&!!SHEET[ZONE.pic.img];
function loadZone(id){ZONE=ZONES[id];ZONE.id=id;[MW,MH]=dims(ZONE);map=Array.from({length:MH},()=>Array(MW).fill(BASE[ZONE.kind]||'g'));
 BUILD=ZONE.build||[];NPC=ZONE.npc||[];THING=ZONE.thing||[];
 seed=71;for(const c of id)seed=seed*31+c.charCodeAt(0)|0;
 KIND[ZONE.kind]();
 if(ZONE.kind==='gym')rect(5,MH-1,2,1,'i');
 const floor=c=>walk(c)?c:({cave:'c',sea:'s',gym:'i',room:'i'})[ZONE.kind]||'g';
 for(const b of BUILD){const m=TILE_MAP[buildingTile(b)];if(m?.door!==undefined){b.x=b.door[0]-m.door;b.w=Math.ceil(m.sw*PX/T)} // l'emprise suit le modèle
  rect(b.x,b.y,b.w,b.h,'g');const[x,y]=b.door;map[y+1][x]=floor(map[y+1][x])}
 for(const o of[...NPC,...THING]){map[o.y][o.x]=o.k==='pecheur'?map[o.y][o.x]:floor(map[o.y][o.x]);if(o.k!=='deco'&&(!NPC.includes(o)||o.k!=='pecheur'))if(map[o.y+1]&&!walk(map[o.y+1][o.x]))map[o.y+1][o.x]=floor('x')}
 paintSeed=seed;plantTrees();bg=paint()}
const thingAt=(x,y)=>THING.find(n=>x>=n.x&&x<n.x+(n.w||1)&&n.y===y&&!taken(n));
const taken=o=>o.k==='chest'&&!!S?.f[o.id]; // objet déjà ramassé
function repaint(){seed=paintSeed;plantTrees();bg=paint()} // même tirage, avec les textures arrivées entre-temps
function blocked(x,y){return x<0||y<0||x>=MW||y>=MH||!walk(map[y][x])||BUILD.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)||NPC.some(n=>n.x===x&&n.y===y)||!!thingAt(x,y)}
// Destination quand on sort de la carte ou qu'on pousse la porte d'une arène, sinon null
function exitAt(x,y){const b=BUILD.find(b=>b.to&&b.door[0]===x&&b.door[1]===y);if(b){const t=ZONES[b.to],[ex,ey]=t.entry||[5,dims(t)[1]-(t.kind==='room'?1:2)];return{z:b.to,x:ex,y:ey,d:1}}
 const wp=ZONE.warps?.find(w=>w.x===x&&w.y===y);if(wp)return{z:wp.z,x:wp.tx,y:wp.ty,d:wp.d};
 if(y>=MH&&ZONE.exits&&!ZONE.exits.includes(x))return null;
 const d=y<0?'n':y>=MH?'s':x<0?'w':x>=MW?'e':null,l=d&&ZONE.links[d];if(!l)return null;if(l.z)return{...l,d:0};
 const t=ZONES[l],o=OPP[d],[w,h]=dims(t),v=d==='n'||d==='s',g=t.ex?.[o]??((v?w:h)>>1)-1,p=g+Math.max(0,Math.min(1,(v?x:y)-gate(d)));
 return{z:l,x:v?p:d==='e'?0:w-1,y:v?(d==='n'?h-1:0):p,d:{s:0,n:1,w:2,e:3}[d]}}
const weigh=l=>l.reduce((a,w)=>a+RARITY[w[3]],0);
// Toutes les zones où une espèce apparaît, avec sa vraie probabilité par rencontre
const TERRAIN={land:z=>({cave:'Grotte',sea:'Hauts-fonds'})[z.kind]||'Hautes herbes',water:()=>'Pêche'};
const habitats=id=>Object.entries(WILD).flatMap(([z,ts])=>Object.entries(ts).flatMap(([t,l])=>l.filter(w=>w[0]===id).map(w=>({zone:ZONES[z].name,where:TERRAIN[t](ZONES[z]),min:w[1],max:w[2],rarity:w[3],pct:100*RARITY[w[3]]/weigh(l)}))));
function rollWild(terrain){const l=WILD[ZONE.id]?.[terrain];if(!l)return null;let r=Math.random()*weigh(l);const w=l.find(w=>(r-=RARITY[w[3]])<0)||l[0];return make(w[0],w[1]+Math.floor(Math.random()*(w[2]-w[1]+1)),true)}

const paint=()=>layer(MW*T,MH*T,x=>{
 if(picOK()){x.imageSmoothingEnabled=false;x.drawImage(SHEET[ZONE.pic.img],ZONE.pic.sx,ZONE.pic.sy,MW*16,MH*16,0,0,MW*T,MH*T);x.fillStyle='#17141f';x.fillRect(0,0,MW*T,10);return} // la bande blanche du haut est la marge de la planche
 const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a|0,b|0,w,h)},[G,G1,G2]=ZONE.pal||GRASS,cave=ZONE.kind==='cave',room=ZONE.kind==='room',gym=ZONE.kind==='gym'||room,col=ZONE.col||'#7390ab';
 const get=(i,j)=>map[j]?.[i]??'t';
 const inside=cave||gym,base=floorTile(),floored=inside&&tileOK(base),tint=cave?base==='floor'&&'#75697a':ZONE.pal?.[0],walled=gym&&tileOK(ZONE.wall||'wallGym');
 // 1. sol de base sous toutes les cases, légèrement teinté pour garder l'ambiance de chaque zone
 for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const X=i*T,Y=j*T;
  if(tile(x,base,X,Y+T)){if(tint){x.globalAlpha=.35;R(tint,X,Y,T,T);x.globalAlpha=1}}
  else{R(G,X,Y,T,T);for(let n=0;n<16;n++)R(n%2?G1:G2,X+rnd()*30,Y+rnd()*30,2,n%3?2:4)}}
 // 2. éléments (eau, arbres, hautes herbes et bâtiments sont dessinés à chaque image dans main.js)
 for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const X=i*T,Y=j*T,c=map[j][i];
  if(c==='p'&&groundTile(x,pathTile(),i,j)||c==='s'&&groundTile(x,'sand',i,j)||(c==='r'||cave&&c==='x')&&(rockWall(x,wallSet(),c,i,j)||cliffTile(x,c,i,j)))continue;
  if(walled&&c==='x'){R('#17141f',X,Y,T,T);continue}
  if(c==='f'&&tileOK('flowers')||c==='d'&&tileOK('dock')||c==='k'&&tileOK(rockTile())&&!gym&&(!cave||floored))continue; // dessinés dans main.js
  if(c==='f'){for(let n=0;n<4;n++){const a=X+4+rnd()*22,b=Y+4+rnd()*20,q=['#fff3c4','#f7a6b4','#ffffff'][n%3];R('#5f9458',a+1,b+4,2,5);R(q,a-1,b,6,4);R(q,a+1,b-2,2,8);R('#e6a62e',a+1,b+1,2,2)}}
  if('swde'.includes(c)){R('#ecd9a6',X,Y,T,T);for(let n=0;n<14;n++)R(n%2?'#dcc48b':'#f8ebc4',X+rnd()*30,Y+rnd()*30,2,2)}
  if(c==='e'){R('rgba(84,178,200,.72)',X,Y,T,T);for(let n=0;n<4;n++)R('#bfe8e6',X+rnd()*22,Y+3+n*8,8,2)}
  if(c==='p'){R('#d9b98b',X,Y,T,T);for(let n=0;n<12;n++)R(n%2?'#c7a374':'#e9cfa4',X+rnd()*28,Y+rnd()*29,n%3?2:4,2);
   for(const[a,b]of[[0,-1],[0,1],[-1,0],[1,0]])if('gfkt'.includes(get(i+a,j+b))&&map[j+b]?.[i+a])for(let n=0;n<8;n++){const d=2+rnd()*4|0;a?R(G,a<0?X:X+T-d,Y+n*4,d,4):R(G,X+n*4,b<0?Y:Y+T-d,4,d)}}
  if(c==='h'&&!tileOK('tallGrass'))R(ZONE.pal?G1:'#6f9a68',X,Y,T,T);
  if(!floored&&(c==='c'||cave&&c==='k')){R('#75697a',X,Y,T,T);for(let n=0;n<14;n++)R(n%2?'#685d6e':'#85798a',X+rnd()*28,Y+rnd()*29,n%3?2:5,2)}
  if(c==='i'||gym&&c==='k'){if(!floored)R((i+j)%2?'#e9e1d2':'#ddd3c1',X,Y,T,T);if(room?j===MH-1:i===5||i===6)R(col,X,Y,T,T),R('rgba(255,255,255,.18)',i===5?X:X+T-3,Y,3,T)}
  if(c==='x'){const open=get(i,j+1)!=='x'&&j+1<MH;R(gym?'#4a4456':'#3b3344',X,Y,T,T);if(!gym)for(let n=0;n<6;n++)R('#473e52',X+rnd()*26,Y+rnd()*28,5,3);if(open){R(gym?col:'#574c62',X,Y+8,T,24);R('rgba(255,255,255,.2)',X,Y+8,T,3);R('rgba(0,0,0,.25)',X,Y+28,T,4)}}
  if(c==='r'){R('#8d8172',X,Y,T,T);R('#a89b89',X,Y,T,10);for(let n=0;n<5;n++)R(n%2?'#786c5f':'#9d907f',X+rnd()*24,Y+10+rnd()*18,7,3);R('#6a5f54',X,Y+29,T,3)}
  if(c==='k'&&!tileOK(rockTile())){if(!cave&&!gym)R('#5f8f5c',X+4,Y+24,24,5);if(ZONE.rock)R(G1,X+4,Y+24,24,5);R('#5b6070',X+5,Y+10,22,16);R(gym?col:'#8b929f',X+7,Y+8,17,14);R(gym?'rgba(255,255,255,.35)':'#b7bec6',X+9,Y+9,9,5)}
 }
 stairs(x);if(walled){backWall(x);if(!room){R(col,T,2*T-8,(MW-2)*T,8);R('rgba(255,255,255,.3)',T,2*T-8,(MW-2)*T,2)}R('rgba(20,16,30,.22)',T,2*T,(MW-2)*T,6)}});
const GYMART=col=>layer(160,190,x=>{const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
 R('#3a3650',4,70,152,118);R('#efe8da',7,73,146,112);R('#cfc6b5',7,170,146,15);
 for(let i=0;i<12;i++){const w=160-i*7;R('#3a3650',80-w/2,72-i*5,w,6);R(col,82-w/2,72-i*5,w-4,5);R('rgba(255,255,255,.22)',82-w/2,72-i*5,w-4,2)}
 for(const a of[16,112]){R('#3a3650',a,100,32,34);R('#8fd0d8',a+3,103,26,28);R('#d9f4ee',a+5,105,7,10);R(col,a-2,134,36,5)}
 R('#3a3650',58,82,44,28);R('#fff3d9',61,85,38,22);x.fillStyle=col;x.beginPath();x.moveTo(80,87);x.lineTo(90,96);x.lineTo(80,105);x.lineTo(70,96);x.fill();
 R('#3a3650',62,138,36,50);R(col,65,141,14,47);R(col,81,141,14,47);R('#fff3d9',76,162,2,6);R('#fff3d9',82,162,2,6)});

// Personnages : silhouettes originales, dessinées par code et mises en cache
const LOOK={hero:{h:'#5b3b2e',t:'#ee6b62',b:'#33456b',c:'#ffdc6a'},leaf:{h:'#8d6549',t:'#5cb0c8',b:'#d2553a',c:'#fff3d9'},solveig:{h:'#d9d4de',t:'#35948a',b:'#24504e'},pecheur:{h:'#8d6549',t:'#e0a21d',b:'#3d4f6b',c:'#546b8a'},petite:{h:'#c9791c',t:'#a9dcc4',b:'#7c4f9c'},timea:{h:'#241f3a',t:'#7c4f9c',b:'#3a3650'},
 vendeur:{h:'#33456b',t:'#2f86b8',b:'#3a3650',c:'#5cb0c8'},assistant:{h:'#5d4334',t:'#f3ecdd',b:'#6d6876'},mamie:{h:'#cfc6d8',t:'#c793cf',b:'#7c4f9c'},
 soin:{h:'#8c3f3b',t:'#fff3d9',b:'#d5cbb8',c:'#ee6b62'},don:{h:'#4a4456',t:'#4f9a4a',b:'#86634a',c:'#d8b48c'}};
GYMS.forEach((g,i)=>LOOK['champ'+i]={h:['#2a2c40','#7390ab','#f0c94c','#3d6b64','#5b4a78','#c793cf','#8c3f3b','#5d4334'][i],t:g.c,b:'#2f2b45',cape:'#fff3d9'});
const crowd={};
// Sprite d'un personnage : k = nom dans HEROES ou PERSOS, d = direction, f = 0 arrêt, 1 et 2 = pas. null si la planche n'est pas prête.
function charSprite(k,d,f,running){let m=null;const col=[1,0,2][f];
 const h=Object.hasOwn(HEROES,k)&&HEROES[k];
 if(h)m={img:h.img,sx:h.sx+(running?h.run:0)+col*17,sy:h.sy+d*33,sw:h.sw,sh:h.sh};
 else if(Object.hasOwn(PERSOS,k)){const[y,n]=PERSOS[k];m={img:'chars',sx:9+17*(n===3?d*3+col:d),sy:y,sw:16,sh:24}}
 return m&&inSheet(m)?m:null}
// Dessine un personnage dans la case X, Y (pixels), avec l'ancien dessin par code en repli
function drawPerson(x,n,d,f,X,Y,running){const m=charSprite(n.s||n.k,d,f,running);x.imageSmoothingEnabled=false;
 if(m)x.drawImage(cut(m),X,Y+T-2-m.sh*PX,m.sw*PX,m.sh*PX);else x.drawImage(person(n.k,LOOK[n.k],d,f),X,Y-10)}
function person(k,o,d,f){return crowd[k+d+f]??=layer(32,42,x=>{const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},K='#2a2438',skin='#f0c49c',side=d>1;
 if(d===3){x.translate(32,0);x.scale(-1,1)}
 const l=f===1?-3:0,r=f===2?-3:0;
 for(const[a,q]of[[10,l],[17,r]]){R(K,a-1,31+q,7,10);R(o.b,a,31+q,5,7);R('#4a3a3a',a,37+q,5,3)}
 if(o.cape&&d!==1){R(K,6,20,20,15);R(o.cape,7,21,18,13)}
 R(K,8,19,16,14);R(o.t,9,20,14,12);R('rgba(255,255,255,.2)',9,20,4,11);
 if(o.cape&&d===1){R(K,6,19,20,16);R(o.cape,7,20,18,14)}else if(side){R(K,13,22,6,10);R(o.t,14,22,4,7);R(skin,14,29,4,2)}else for(const a of[5,23]){R(K,a,20,4,12);R(o.t,a+(a<9),21,3,7);R(skin,a+(a<9),28,3,3)}
 R(K,6,3,20,17);R(skin,7,5,18,14);R(o.h,7,4,18,d===1?14:6);
 if(side){R(o.h,17,4,8,13);R(K,10,11,2,4)}else if(d===0){R(o.h,7,4,3,11);R(o.h,22,4,3,11);R(K,12,11,2,4);R(K,18,11,2,4);R('#d98f7d',10,15,2,1);R('#d98f7d',20,15,2,1)}
 if(o.c){R(K,5,1,22,7);R(o.c,6,2,20,5);if(d!==1)R(o.c,side?2:6,7,side?10:20,2)}})}

// bruyère : dessinée devant les pieds
const HEATH=[0,1,2].map(v=>layer(T,T+4,x=>{for(let r=0;r<3;r++)for(let n=0;n<6;n++){const a=n*5.4+(r%2?2:0),b=4+r*9+((n*7+v*5)%4);x.fillStyle='#3f6f52';x.fillRect(a+2|0,b+4,2,11);x.fillStyle=['#7c4f9c','#93619f','#6c4590'][(n+r+v)%3];x.fillRect(a|0,b,5,7);x.fillStyle='#c793cf';x.fillRect(a+1|0,b,2,3)}}));
const PINE=[0,1].map(v=>pix(40,60,40,g=>{const p=v?['#1f4d47','#2f6f5b','#57a07a']:['#214a50','#30696a','#5a9a90'];g.R(17,44,6,14,'#6b4a3a');g.R(17,44,2,14,'#8d6549');g.P([[20,20],[38,50],[2,50]],p);g.P([[20,11],[35,37],[5,37]],p);g.P([[20,1],[31,24],[9,24]],p)}));
const WATER=[0,1,2,3].map(f=>layer(T,T,x=>{x.fillStyle='#3f93b4';x.fillRect(0,0,T,T);for(let n=0;n<5;n++){const a=(n*13+f*3)%26,b=n*6+2;x.fillStyle=n%2?'#5cb0c8':'#327fa3';x.fillRect(a,b,8,2);x.fillRect(a+3,b+2,6,1)}if(f<2){x.fillStyle='#d8f3ee';x.fillRect(18-f*4,14,5,1)}}));
const HOUSE=[['#3d4f6b','#546b8a','#7390ab'],['#8c3f3b','#b85a4c','#dc8266'],['#3d6b64','#558f80','#7cb59d']].map(r=>layer(128,128,x=>{
 const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};R('#4a4456',6,66,116,62);R('#f3ecdd',8,66,112,60);R('#d5cbb8',8,66,112,7);R('#9c98a4',8,114,112,12);for(let i=0;i<9;i++)R('#7f7b89',10+i*13,119,8,2);
 for(let i=0;i<13;i++){const y=14+i*4.2|0,w=88+i*2.8|0;R('#2a2c40',63-w/2|0,y,w+4,5);R(r[i%3===2?0:1],65-w/2|0,y,w,4);for(let n=0;n<w/12-1;n++)R(r[2],68-w/2+n*12+(i%2)*5|0,y,4,1)}
 R('#6d6876',92,2,14,20);R('#8f8a98',94,2,5,18);
 for(const a of[18,88]){R('#4a4456',a,80,24,24);R('#8fd0d8',a+2,82,20,20);R('#d9f4ee',a+4,84,6,8);R('#4a4456',a+11,82,2,20);R(r[1],a-2,104,28,4);for(let n=0;n<4;n++)R('#ee6b62',a+n*7,101,4,4)}
 R('#4a4456',66,84,24,42);R(r[1],68,86,20,40);R(r[2],70,88,7,16);R('#f0ac2c',83,106,3,3)}));
const LAB=layer(128,208,x=>{const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
 R('#3a3650',4,146,120,62);R('#e8e3d6',6,148,116,58);R('#ee6b62',6,148,116,8);R('#c2bcae',6,194,116,12); // atelier
 for(let i=0;i<30;i++){const w=52-i*.55|0,y=150-i*4;R('#3a3650',36-w/2|0,y,w+4,4);R(i%10<5?'#f6f1e6':'#e0604f',38-w/2|0,y,w,4);R(i%10<5?'#cfc8b8':'#b0433d',38+w/4|0,y,w/4|0,4)}
 R('#3a3650',14,28,48,6);R('#6b6880',16,24,44,4);R('#3a3650',22,8,32,18);R('#ffe58a',24,10,28,14);R('#fffbe0',32,12,10,10);R('#3a3650',18,4,40,5);R('#e0604f',26,0,24,5);R('#5a8f9c',33,66,9,13);R('#5a8f9c',33,106,9,13);
 R('#3a3650',94,164,22,20);R('#8fd0d8',96,166,18,16);R('#d9f4ee',98,168,5,8);R('#3a3650',66,168,24,38);R('#35948a',68,170,20,36);R('#74c9b2',70,172,7,14);R('#f0ac2c',83,188,3,3)});
const SIGN=pix(32,32,32,g=>{g.R(14,18,4,12,'#6b4a3a');g.R(5,7,22,13,'#b18a66');g.R(5,7,22,2,'#d8b48c');g.R(8,11,16,2,'#5d4334');g.R(8,15,11,2,'#5d4334')});
const CHEST=[0,1].map(o=>pix(32,32,32,g=>{g.R(5,14,22,14,'#86634a');g.R(5,14,22,3,o?'#33262a':'#b18a66');if(o)g.R(5,7,22,6,'#b18a66');else g.R(14,16,4,5,'#f0ac2c');g.R(5,24,22,2,'#5d4334')}));
const GYMPIC=Object.fromEntries(GYMS.map(g=>[g.c,GYMART(g.c)]));
loadZone('port');
