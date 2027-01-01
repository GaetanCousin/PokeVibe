// Région : zones reliées entre elles, 8 villes à arène, rencontres et habitants. Tuiles 32x32 : planches de textures (tilesetConfig.js), sinon dessin par code.
const T=32;
let seed=71;
const rnd=()=>(seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0,((seed^seed>>>13)>>>0)/4294967296);
// read : canvas qu'on relit pixel par pixel, gardé hors de la carte graphique (sinon chaque lecture la fait attendre)
const layer=(w,h,fn,read)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d',read?{willReadFrequently:true}:undefined));return c};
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
function cleanSheet(im,{gap,clear,clearAt,make,read}){const runs=(n,at)=>{const o=[];for(let s=0,e;s<n;s=e+1){e=s+(at-s%gap.every+gap.every)%gap.every;o.push([s,Math.min(e,n)-s])}return o.filter(r=>r[1])},
  xs=gap?runs(im.naturalWidth,gap.x):[[0,im.naturalWidth]],ys=gap?runs(im.naturalHeight,gap.y):[[0,im.naturalHeight]],sum=a=>a.reduce((t,r)=>t+r[1],0);
 const done=layer(sum(xs),sum(ys),x=>{let Y=0;for(const[sy,h]of ys){let X=0;for(const[sx,w]of xs){x.drawImage(im,sx,sy,w,h,X,Y,w,h);X+=w}Y+=h}if(clearAt)clear=colorAt(x,clearAt);if(clear)clearColor(x,clear);else x.getImageData(0,0,1,1)},read);return make?make(done):done} // lève une erreur si le navigateur bloque la lecture (page ouverte sans serveur)
const SHEET_ERR={};
function loadSheet(k){const im=new Image(),c=TILE_SHEETS[k],fail=t=>{SHEET_ERR[k]=t;console.warn(t)};
 im.onerror=()=>fail('Planche introuvable : '+c.src);
 im.onload=()=>{try{SHEET[k]=cleanSheet(im,c)}catch{return fail('Planche bloquée par le navigateur, lance le jeu par un serveur local : '+c.src)}if(ZONE&&!c.lazy)repaint()};im.src=c.src} // les planches tardives ne servent pas au sol
const asked={},wantSheet=k=>{if(!asked[k]){asked[k]=1;loadSheet(k)}return SHEET[k]};for(const k in TILE_SHEETS)if(!TILE_SHEETS[k].lazy)wantSheet(k);
const inSheet=m=>{const im=SHEET[m?.img];return!!im&&m.sw>0&&m.sh>0&&m.sx>=0&&m.sy>=0&&m.sx+m.sw<=im.width&&m.sy+m.sh<=im.height},tileOK=k=>inSheet(TILE_MAP[k]);
// Découpe d'une tuile, sans sa couleur de fond si l'entrée a un champ clear
const CUT={},cut=m=>CUT[`${m.img},${m.sx},${m.sy},${m.sw},${m.sh},${m.clear||''},${m.clearAt||''},${m.erase||''}`]??=layer(m.sw,m.sh,x=>{x.drawImage(SHEET[m.img],m.sx,m.sy,m.sw,m.sh,0,0,m.sw,m.sh);if(m.clear||m.clearAt)clearColor(x,m.clear||colorAt(x,m.clearAt));if(m.erase)x.clearRect(...m.erase)});
const hash=(i,j)=>((Math.imul(i+7,374761393)^Math.imul(j+3,668265263))>>>5)%997/997; // tirage fixe par case
// Copies d'une entrée décalées en x (animation, variante) : faites une fois, puis gardées
const SHIFTED=new WeakMap(),shiftTo=(m,sx)=>{let g=SHIFTED.get(m);if(!g)SHIFTED.set(m,g=new Map());let a=g.get(sx);if(!a)g.set(sx,a={...m,sx});return a};
const frameOf=(m,t)=>{const f=m.frames;if(!f||!t)return m;const n=Math.floor(t/(m.ms||260)),a=shiftTo(m,Array.isArray(f)?f[n%f.length]:m.sx+n%f*m.step);return inSheet(a)?a:m};
function tile(x,k,X,Y,w=T,part=1,t=0,flip=false){if(seasonTile(x,k,X,Y,w,part))return true;if(!tileOK(k))return false;let m=frameOf(TILE_MAP[k],t);
 if(m.variants)m=shiftTo(m,m.variants[Math.floor(hash(X/T,Y/T)*m.variants.length)]);
 const im=snowTile(k,cut(m)),h=Math.round(m.sh*part),W=m.sw*PX;x.imageSmoothingEnabled=false;
 if(m.repeat){for(let b=0;b<T;b+=m.sh*PX)for(let a=0;a<w;a+=W)x.drawImage(im,X+a,Y-T+b,W,m.sh*PX);return true}
 const l=Math.round(X+(w-W)/2+(m.dx||0)*PX),y=Math.round(Y-h*PX+(m.dy||0)*PX);
 if(flip){x.save();x.translate(2*l+W,0);x.scale(-1,1)}
 x.drawImage(im,0,m.sh-h,m.sw,h,l,y,W,h*PX);if(flip)x.restore();return true}
const H=T/2,around=[[-1,-1],[1,-1],[-1,1],[1,1]],inBuild=(a,b)=>a>=0&&b>=0&&a<MW&&b<MH&&!!builtOn[b*MW+a];
let builtOn=[];function markBuild(){builtOn=new Uint8Array(MW*MH);for(const o of BUILD)for(let b=o.y;b<o.y+o.h;b++)for(let a=o.x;a<o.x+o.w;a++)if(a>=0&&b>=0&&a<MW&&b<MH)builtOn[b*MW+a]=1}
const grassy=(a,b)=>'gfhktylz'.includes(map[b]?.[a]??'p')&&!inBuild(a,b);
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
const wallSet=z=>z.kind==='cave'?'wall'+z.set:'wallMount';
const floorTile=z=>{const k=z.kind==='cave'?'floor'+z.set:z.floor;return k&&tileOK(k)?k:z.kind==='cave'?'floor':['gym','room','hall'].includes(z.kind)?'gymFloor':'grass'};
// Escaliers aux passages : en travers de la falaise en montagne, au bord de la carte dans les grottes
function stairs(x,z=ZONE,ox=0,oy=0){const s=z.kind==='cave'?z.set:z.rock?'Mount':'',[w,h]=dims(z);if(!s)return;
 for(const j of z.kind==='cave'?[z.links.n&&oy,z.links.s&&oy+h-1]:[oy+1])if(map[j])for(let i=ox;i<ox+w;i++)if('pc'.includes(map[j][i]))tile(x,'stairs'+s+('pc'.includes(map[j][i-1])?'R':'L'),i*T,j*T+T)}
// Mur du fond d'une pièce : tranche de façade répétée sur les deux rangées du haut
function backWall(x){const k=ZONE.wall||'wallGym';if(!tileOK(k))return false;const m=TILE_MAP[k],im=cut(m),W=m.sw*PX,h=m.sh*PX;x.imageSmoothingEnabled=false;x.save();x.beginPath();x.rect(T,0,(MW-2)*T,2*T);x.clip();
 for(let a=T;a<(MW-1)*T;a+=W)x.drawImage(im,a,2*T-h,W,h);x.restore();for(const[w,i]of ZONE.win||[])tile(x,w,i*T,24,2*T);return true}
// Sol bordé d'herbe : chaque quart de case choisit sa tuile selon ses trois voisins. Pas de bordure contre un bâtiment ou la sortie de carte.
function groundTile(x,k,i,j){if(seasonGround(x,k,i,j))return true;const p=TILE_MAP[k],e=p?.edges,q=e&&{...p,sx:e.sx,sy:e.sy,sw:4*e.step+p.sw,sh:2*e.step+p.sh};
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
let TREES=[]; // TREES[j] : arbres dont le pied est sur la rangée j
function plantTrees(){TREES=Array.from({length:MH},()=>[]);const used=new Set(),is=(i,j)=>map[j]?.[i]==='t'&&!used.has(i+','+j);
 for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){if(!is(i,j))continue;
  if((tileOK('bigTree')||SHEET.saisons)&&is(i+1,j)&&is(i,j+1)&&is(i+1,j+1)){for(const k of[[i,j],[i+1,j],[i,j+1],[i+1,j+1]])used.add(k+'');TREES[j+1].push([i,j+1,2,'bigTree']);continue}
  used.add(i+','+j);const alone=!around.concat([[0,-1],[0,1],[-1,0],[1,0]]).some(([a,b])=>map[j+b]?.[i+a]==='t');
  TREES[j].push([i,j,1,alone?['smallTree','bush','cutTree','tree'][Math.floor(hash(i,j)*4)]:'tree'])}}
function hedge(x,i,j){const y=(a,b)=>map[b]?.[a]==='y',u=y(i,j-1),d=y(i,j+1),l=y(i-1,j),r=y(i+1,j);
 const k=l&&r?'hedgeH':r&&d?'hedgeTL':l&&d?'hedgeTR':u&&r?'hedgeBL':u&&l?'hedgeBR':u&&d?'hedgeV':l||r?'hedgeEndR':u?'hedgeEndB':'hedgeEndT';return tile(x,k,i*T,j*T+T,T,1,0,r&&!l&&k==='hedgeEndR')}
const seaRock=(i,j)=>bg===null&&(j===REEF_Y&&i>WX+89||i===REEF_X&&j>WY+158)&&map[j]?.[i]==='w'||hash(i,j)<.05&&[-1,0,1].every(a=>[-1,0,1].every(b=>map[j+b]?.[i+a]==='w'));
const rockTile=z=>z.kind==='cave'?tileOK('rock'+z.set)&&tileOK('floor'+z.set)?'rock'+z.set:'rockCave':z.kind==='gym'||z.kind==='hall'?'statue':z.rock?'rockCliff':'rock';
const pathTile=z=>z.kind==='town'?'pathTown':z.rock&&z.pal===ROCKY&&tileOK('pathMount')?'pathMount':z.rock&&z.pal===ROCKY||z.pal===CLAY?'pathEarth':'path';
const dockTile=(i,j)=>{const d=a=>map[j]?.[a]==='d';return d(i-1)===d(i+1)?'dock':d(i+1)?'dockLeft':'dockRight'};
const buildingTile=b=>b.soin?'center':TILE_MAP[b.v]?b.v:b.k;

// Rareté : poids dans le tirage d'une zone, et nom affiché dans le carnet
const RARITY={common:50,uncommon:30,rare:15,veryRare:5},RARITY_NAME={common:'Commune',uncommon:'Peu commune',rare:'Rare',veryRare:'Très rare'};
/* Rencontres. La base vient de src/donnees.js, les ajouts du jeu (nuit, météo) de src/rencontres-perso.js : les deux sont réunis ici.
   Une entrée : [numéro, niveau min, niveau max, rareté affichée, condition, poids en %]. land marche, water surf, old / good / super les trois cannes */
const WHEN={j:'le jour',n:'la nuit',p:'sous la pluie',o:'pendant l’orage',s:'sous la neige',b:'dans la brume'};
const comesOut=(w,night,sky)=>{const k=w[4];return!k||k==='n'&&night||k==='j'&&!night||k==='p'&&(sky==='pluie'||sky==='orage')||k==='o'&&sky==='orage'||k==='s'&&sky==='neige'||k==='b'&&sky==='brume'};
const rarityOf=p=>p>=20?'common':p>=10?'uncommon':p>=4?'rare':'veryRare';
const WILD={};
for(const z in ENC_BASE){WILD[z]={};for(const t in ENC_BASE[z])WILD[z][t]=ENC_BASE[z][t].map(([id,lo,hi,p])=>[id,lo,hi,rarityOf(p),undefined,p])}
// Un ajout prend les niveaux de sa zone. Dans l'eau, il va au surf s'il y en a, sinon à la Méga Canne
for(const[z,m,id,when,p]of ENC_PERSO){const l=WILD[z]?.[m]||WILD[z]?.super;if(l&&!l.some(w=>w[0]===id))l.push([id,Math.min(...l.map(w=>w[1])),Math.max(...l.filter(w=>!w[4]).map(w=>w[2])),rarityOf(p),when,p])}
WILD.tunnel2=WILD.tunnel;WILD.vroute=WILD.finale;WILD.tourpk4=WILD.tourpk5=WILD.tourpk2;
const RODS=['old','good','super'],canFish=z=>RODS.some(t=>WILD[z]?.[t]);

/* Arènes, dans l'ordre des badges */
const GYMS=[
 {b:'Roche',  type:'Roche',  town:'v2',n:'Pierre',    c:'#8a7360',team:TEAMS['brock'],say:'La pierre ne plie pas. Et toi ?'},
 {b:'Cascade',type:'Eau',    town:'v3',n:'Ondine',    c:'#2f86b8',team:TEAMS['misty'],say:'La marée monte toujours plus vite qu’on ne croit.'},
 {b:'Foudre', type:'Électrik',town:'v5',n:'Major Bob',    c:'#d9a520',team:TEAMS['lt-surge'],say:'Tu as passé la haie. Reste à passer le courant !'},
 {b:'Prisme', type:'Plante', town:'v6',n:'Erika',  c:'#4f9a4a',team:TEAMS['erika'],say:'Mon jardin a poussé tout autour de toi pendant que tu parlais.'},
 {b:'Âme',    type:'Poison', town:'v7',n:'Koga',      c:'#8a52a8',team:TEAMS['koga'],say:'Respire doucement. L’air d’ici est… particulier.'},
 {b:'Marais', type:'Psy',    town:'v4',n:'Morgane',  c:'#d0628f',team:TEAMS['sabrina'],say:'Je savais que tu viendrais aujourd’hui.'},
 {b:'Volcan', type:'Feu',    town:'volcan',n:'Auguste',c:'#d2553a',team:TEAMS['blaine'],say:'Ici, même les murs transpirent. En piste !'},
 {b:'Terre',  type:'Sol',    town:'v1',n:'Giovanni',     c:'#a8763e',team:TEAMS['giovanni'],say:'Tu as traversé toute la région. Voyons si tu tiens debout.'}
];
// Équipe de Blue, selon le starter qu'il a pris
const blueTeam=k=>BLUE[k][rivalPick(4)];
/* Ligue : quatre maîtres puis la rivale, à battre d'affilée */
const LIGUE=[
 {k:'petite',s:'olga',  n:'Olga',type:'Glace',  team:TEAMS.lorelei,say:'Le froid ne pardonne pas les gestes brusques.'},
 {k:'pecheur',s:'aldo',n:'Aldo', type:'Combat', team:TEAMS.bruno,say:'Pas de ruse ici. Seulement la force !'},
 {k:'mamie',s:'agatha',    n:'Agatha',type:'Spectre',team:TEAMS.agatha,say:'Tu entends ces murmures ? Ils parient contre toi.'},
 {k:'don',s:'peter',    n:'Peter', type:'Dragon', team:TEAMS.lance,say:'Peu de gens sont arrivés jusqu’aux dragons.'},
 {k:'timea',s:'blue',     n:'Blue',    type:'Rival', get team(){return blueTeam('champion')},say:'Salut ! J’ai battu le Conseil 4 avant toi. Le maître de la Ligue, le dresseur le plus fort du monde, c’est moi !'}
];

const GRASS=['#8dbb78','#7fae6e','#a1ca86'],DEEP=['#6da169','#5f945e','#82b57a'],ROCKY=['#b3a58c','#a19379','#c6b99f'],ASH=['#a99a94','#988883','#bcafa8'],GOLD=['#b9bb72','#a9ab62','#cbcd88'],CLAY=['#c4a274','#b39164','#d6b689'];
const deco0=(pic,x,y,t,o)=>({k:'deco',pic,x,y,t,...o});
const sign=(x,y,t)=>({k:'sign',x,y,t}),chest=(id,x,y,it,q)=>({k:'chest',id,x,y,it,q});
// Bâtiments : la porte est sur la dernière rangée. big = grand bâtiment dessiné par code
const soinB=(x,y)=>({k:'house',soin:1,x,y,w:5,h:3,c:1,door:[x+2,y+2]}),shopB=(x,y)=>({k:'shop',x,y,w:4,h:3,c:0,door:[x+2,y+2]});
const homeB=(v,x,y,who)=>({k:'house',v,x,y,w:5,h:3,c:who%3,door:[x+TILE_MAP[v].door,y+2],who});
const gymB=(i,x,y,o)=>({k:'gym',x,y,w:7,h:5,door:[x+3,y+4],to:'arene'+i,col:GYMS[i-1].c,...o});
const bigB=(room,x,y,w,h,art,o)=>({k:'big',room,x,y,w,h,art,v:art.v,door:[x+(w>>1),y+h-1],...o});
const npc=(k,s,x,y,d,n,t,o)=>({k,s,x,y,d,n,t,...o}),guard=(x,y,t)=>npc('don','police',x,y,0,'Garde',t);
/* Obstacles. cut = arbuste, boss = créature unique, barrier = barrière ouverte à partir de need badges */
const shrub=(id,x,y)=>({k:'cut',id,x,y,pic:'cutTree'}),boss=(id,x,y,sp,l,o)=>({k:'boss',id,x,y,w:2,sp,l,...o}),barrier=(x,y,need,t)=>({k:'barrier',x,y,w:2,need,t});

/* Le monde. g : case sur la carte région (20 x 16). size : largeur, hauteur. links : zone voisine par direction. ex : passage décentré.
   hub : carrefour des chemins. hg : hautes herbes [x, y, l, h]. led : rebords [x, y, largeur], on les saute vers le bas seulement.
   posts : postes de garde [x, y, sens du passage]. plan : dessin sur mesure, à la place du tracé automatique des routes. */
const frame=(c='t')=>{rect(0,0,MW,2,c);rect(0,MH-2,MW,2,c);rect(0,0,2,MH,c);rect(MW-2,0,2,MH,c)},P=(...l)=>l.forEach(a=>rect(...a,'p'));
const ZONES={
 village:{name:'Bourg Palette',g:[4,11],kind:'town',size:[24,22],links:{n:'r1',s:'ch21'},ex:{n:14},
  plan(){rect(0,0,24,2,'t');rect(0,0,2,18,'t');rect(22,0,2,18,'t');rect(2,2,20,2,'h');rect(2,4,20,1,'z');rect(0,18,24,1,'s');rect(0,19,24,3,'w');P([14,0,2,10],[4,9,12,2],[11,10,2,8],[8,17,11,1],[17,16,1,1])},
  build:[homeB('rouge',3,6,0),homeB('sombre',9,6,1),{k:'lab',x:14,y:12,w:7,h:4,door:[17,15]}],
  npc:[npc('solveig','solveig',19,17,0,'Prof. Chen'),npc('pecheur','pecheur',5,18,0,'Goulven'),npc('petite','petite',7,13,3,'Naïg')],
  thing:[{...sign(16,8,'BOURG PALETTE. Au nord, la Route 1. Au sud, le Chenal 21.'),pic:'signTown'}]},
 r1:{name:'Route 1',g:[4,9],kind:'route',size:[24,36],links:{s:'village',n:'v1'},
  plan(){frame();road([[11,34],[11,29],[17,29],[17,21],[5,21],[5,13],[14,13],[14,7],[11,7],[11,0]]);for(const y of[25,17,10])rect(2,y,20,1,'l','g');
   for(const a of[[3,26,7,4],[14,31,7,3],[9,18,8,3],[17,8,4,7],[3,3,7,5],[15,3,6,3]])rect(...a,'h','g');scatter(25,()=>'f')},
  npc:[{...npc('timea','blue',13,5,2,'Blue'),si:()=>S.f.met&&!S.f.win},npc('timea','jeune',8,27,3,'Jeune','Les rebords, c’est pratique pour rentrer. Pour monter à Jadielle, il faut faire le tour.'),npc('petite','fillette',12,15,0,'Promeneuse','Reste sur le chemin si ton équipe est fatiguée. Dans l’herbe, on ne fait pas toujours ce qu’on veut.')],
  thing:[sign(13,32,'ROUTE 1. Au nord, Jadielle. Les rebords se sautent vers le sud, jamais dans l’autre sens.'),chest('w1',20,23,'baume',2),chest('w2',3,19,'lanterne',4),chest('w3',20,2,'baume',3)]},
 v1:{name:'Jadielle',g:[4,7],kind:'town',size:[28,26],links:{s:'r1',n:'r2',w:'r22'},
  plan(){frame();P([13,0,2,26],[0,12,15,2],[13,10,9,2],[20,9,1,1],[13,15,7,1],[6,20,8,1]);rect(17,18,7,4,'w');scatter(40,()=>'f')},
  build:[soinB(4,17),shopB(17,12),gymB(8,17,4,{lock:7}),homeB('grise',4,5,2),homeB('olive',9,5,6)],
  npc:[npc('petite','blond',10,15,3,'Habitant','L’arène d’ici n’ouvre qu’aux porteurs de sept badges. Commence par la Forêt, au nord.'),npc('petite','fillette',20,23,1,'Fillette','Mon reflet dans la mare est plus grand que moi. Je ne sais pas comment il fait.'),npc('mamie','ancien',6,13,0,'Vieil homme','Il me faut mon café le matin. Sans lui, je bloque la route et je grogne.'),npc('timea','garcon',21,15,2,'Élève','À l’école des dresseurs, on apprend les types par cœur. L’Eau bat le Feu, le Feu bat la Plante, et moi je rate le contrôle.')]},
 r22:{name:'Route 22',g:[1,7],kind:'route',size:[36,22],links:{e:'v1',n:'r23'},
  plan(){frame();rect(2,4,32,1,'t');road([[34,10],[27,10],[27,15],[17,15],[17,0]]);rect(21,8,4,4,'t');for(const a of[[4,6,10,5],[4,14,10,5],[20,18,12,2],[29,13,5,4],[21,5,10,3]])rect(...a,'h','g');rect(4,12,10,1,'l','g');rect(28,12,6,1,'l','g');scatter(30,()=>'f')},
  posts:[[17,4,'v']],npc:[guard(20,6,'Le Badge Roche suffit pour passer ici. Plus haut, sur la Route 23, chaque garde en demande un de plus.')],
  thing:[barrier(17,4,1,'Barrière fermée. Il faut un badge pour entrer sur la Route 23.'),sign(29,9,'ROUTE 22. Au nord : la Route 23, la Route Victoire et le Plateau Indigo.'),chest('w4',4,18,'baume',3)]},
 // Sept contrôles de badges, du deuxième au huitième, dont deux sur l'eau
 r23:{name:'Route 23',g:[1,6],kind:'route',rock:1,size:[26,46],links:{s:'r22',n:'vroute'},
  plan(){frame();for(const y of[42,38,34,15,6])rect(2,y,22,1,'t');rect(2,21,22,11,'w');rect(2,20,22,1,'s');rect(2,32,22,1,'s');for(const y of[24,28])rect(2,y,22,1,'r');rect(12,24,2,1,'w');rect(12,28,2,1,'w');P([12,0,2,21],[12,32,2,14]);
   rect(3,16,8,4,'h');rect(15,16,8,4,'h');rect(3,8,7,6,'h');rect(16,8,7,6,'h');rect(4,35,6,3,'h');scatter(30,()=>'f')},
  npc:[[42,2],[38,3],[34,4],[28,5],[24,6],[15,7],[6,8]].map(([y,n],i)=>npc('don',i===3||i===4?'nageur':'police',i===3||i===4?11:14,y+1,i===3||i===4?3:2,'Garde',`${n} badges pour passer ici. ${['Les règles de la Ligue sont les mêmes pour tout le monde.','Tu avances bien. Continue !','Après moi, il faudra nager.','Je garde ce passage à la nage. Oui, toute la journée.','Encore un effort, la rive est toute proche.','Plus que deux contrôles, celui-ci compris.','Derrière moi, la Route Victoire. Bonne chance !'][i]}`)),
  thing:[...[[42,2],[38,3],[34,4],[28,5],[24,6],[15,7],[6,8]].map(([y,n])=>barrier(12,y,n,`Contrôle des badges. Il en faut ${n} pour passer.`)),sign(15,4,'ROUTE 23. Au nord, la Route Victoire, puis le Plateau Indigo.'),chest('r23a',22,10,'guerison',1),chest('r23b',3,18,'hyperb',2),chest('r23c',22,36,'huilemax',1)]},
 // Entrée de la Route Victoire : un éboulis coupe la grotte en deux, on le contourne par l'étage (vroute2, etages.js)
 vroute:{name:'Route Victoire · Entrée',kind:'cave',set:'Green',at:'finale',size:[26,24],links:{s:'r23',n:'finale'},
  plan(){for(const a of[[11,20,4,4],[4,14,18,7],[5,11,3,3],[3,5,8,6],[13,3,9,7],[12,0,2,4]])rect(...a,'c');for(const a of[[9,19,2,1],[8,7,1,2],[16,7,2,1]])rect(...a,'k')},
  warps:[{x:5,y:8,z:'vroute2',tx:5,ty:13,d:0},{x:19,y:5,z:'vroute2',tx:24,ty:5,d:0}],thing:[chest('w61',20,8,'rappel',2)]},
 finale:{name:'Route Victoire',g:[1,4],kind:'cave',set:'Green',roc:[[19,13],[18,8],[15,9],[18,12],[18,10],[6,18],[5,17],[7,18],[4,18]],links:{s:'vroute',n:'plateau'},thing:[chest('w5',19,20,'soin',4),chest('w6',19,9,'baume',8)]},
 plateau:{name:'Plateau Indigo',g:[1,1],kind:'town',size:[24,22],links:{s:'finale'},
  plan(){frame();P([11,11,3,11],[5,16,14,1]);scatter(30,()=>'f')},
  build:[bigB('',6,4,12,7,{roof:'#5a48a8',wall:'#e8e2f2',v:'plateau'},{to:'ligue'}),soinB(3,13),shopB(16,13),bigB('',19,3,3,8,{roof:'#c8453f',wall:'#f2ecdf',light:1},{to:'phare',shut:()=>S.f.ligue?null:'Un phare immense, éteint. Une plaque : « S’allumera pour qui remportera la Ligue. »'})],
  npc:[npc('petite','dandy',9,13,3,'Fan','Cinq combats de suite, sans repasser au centre ! Fais le plein avant d’entrer.')]},
 // Une pièce par adversaire, de bas en haut. Leur porte s'ouvre après la victoire (openDoors)
 ligue:{name:'Salle de la Ligue',kind:'hall',col:'#5a48a8',pic:{img:'salles',sx:0,sy:0},entry:[6,68],exits:[6],links:{s:{z:'plateau',x:12,y:11}},npc:LIGUE.map(({k,s,n,type,say},i)=>({k,s,n,type,say,x:6,y:i<4?60-i*13:8,d:0,l4:i})),
  grid:[...Array(5).fill('#'.repeat(13)),'###.......###',...Array(5).fill('##.........##'),'###.......###','###.......###','####.....####',...Array(3).fill('######.######'),...Array(4).fill([...Array(3).fill('#'.repeat(13)),...Array(7).fill('###.......###'),...Array(3).fill('######.######')]).flat()]},
 // Dimensions reprises de la région d'origine, tracé original
 r2:{name:'Route 2',g:[4,5],kind:'route',size:[24,44],links:{s:'v1',n:'foret'},warps:[{x:18,y:4,z:'taupe',tx:5,ty:6,d:0,cave:1}],
  plan(){frame();rect(2,11,9,2,'t');rect(9,23,4,3,'t');rect(8,32,5,3,'t');road([[11,42],[11,37],[4,37],[4,28],[15,28],[15,20],[6,20],[6,9],[11,9],[11,0]]);
   for(const a of[[13,31,8,5],[2,22,7,5],[9,13,10,5],[2,2,8,5],[17,21,5,6],[14,37,8,4]])rect(...a,'h','g');rect(13,30,9,1,'l','g');rect(2,27,2,1,'l','g');
   rect(16,2,6,3,'r');rect(15,2,1,7,'y');rect(15,8,7,1,'y');rect(16,5,6,3,'g');P([18,5,1,4]);rect(18,9,1,3,'g');scatter(25,()=>'f')},
  thing:[shrub('haie2',18,8),sign(9,39,'ROUTE 2. Au nord, la Forêt de Jade.'),chest('w7',20,35,'baume',2)],npc:[npc('petite','assistant',8,18,2,'Assistant','',{act:'flash'})]},
 foret:{name:'Forêt de Jade',g:[4,4],kind:'route',pal:DEEP,size:[34,48],links:{s:'r2',n:'v2'},
  plan(){rect(0,0,34,48,'t');for(const a of[[5,38,24,6],[4,26,6,13],[4,25,25,6],[23,15,7,12],[5,13,24,6],[5,5,7,9],[12,3,12,5],[12,33,13,3],[20,31,2,2],[12,21,9,3],[14,19,2,2]])rect(...a,'g');
   for(const a of[[22,40,3,2],[9,33,1,3],[14,27,3,2],[20,16,2,2],[26,21,2,2],[17,4,2,1]])rect(...a,'t');
   road([[16,46],[16,40],[6,40],[6,28],[26,28],[26,16],[7,16],[7,6],[16,6],[16,0]]);
   for(const a of[[18,38,4,6],[25,38,4,4],[4,31,2,6],[9,25,5,3],[18,25,7,3],[12,33,13,2],[23,18,3,7],[9,13,10,3],[12,21,9,2],[9,8,3,5],[18,3,6,3]])rect(...a,'h','g');scatter(40,()=>'f')},
  npc:[npc('petite','fillette',12,42,1,'Promeneuse','Tous les sentiers finissent par mener au nord. Ou presque.')],
  thing:[sign(18,44,'FORÊT DE JADE. Argenta est au nord.'),chest('w8',24,35,'lanterne',4),chest('w9',20,23,'soin',2)]},
 v2:{name:'Argenta',g:[4,2],kind:'town',pal:ROCKY,size:[28,26],links:{s:'foret',e:'r3'},
  plan(){frame();P([13,8,2,18],[13,12,15,2],[6,14,8,2],[7,13,1,1],[13,9,6,1],[18,8,1,1],[13,20,8,1],[7,21,7,1]);scatter(40,()=>'f')},
  build:[gymB(1,4,8),bigB('musee',14,3,9,5,{roof:'#6b7f96',wall:'#efe8da',v:'musee'}),soinB(18,17),shopB(5,18),homeB('brune',4,3,3),homeB('olive',9,3,7)],
  npc:[npc('don','garde',11,17,0,'Éleveur','',{gift:1}),npc('don','assistant',16,10,0,'Chercheur','',{act:'radar'}),npc('petite','rousse',21,10,0,'Habitante','Pierre ? Ses créatures de pierre détestent la Plante, l’Eau et le Combat. Cherche dans la forêt ! La Route 3 commence à l’est, vers la montagne.'),npc('mamie','jardiniere',16,23,0,'Jardinière','Ici, tout pousse entre deux cailloux. Il faut juste être plus têtu qu’eux.'),npc('pecheur','costaud',8,15,0,'Carrier','On taille la pierre depuis mon arrière-grand-père. Elle, elle s’en moque.'),npc('petite','visiteuse',23,10,2,'Visiteuse','Deux heures au musée, et j’ai encore envie d’y retourner. Le fossile me regarde, je t’assure.')]},
 r3:{name:'Route 3',g:[7,2],kind:'route',pal:ROCKY,rock:1,size:[70,20],links:{w:'v2',e:'mont1'},
  plan(){frame('r');for(const a of[[11,8,8,7],[24,2,7,9],[37,9,7,9],[50,2,6,10]])rect(...a,'r');
   road([[0,9],[8,9],[8,5],[20,5],[20,13],[33,13],[33,6],[46,6],[46,14],[58,14],[58,9],[68,9]]);P([64,7,2,2]);
   for(const a of[[3,13,8,4],[20,15,12,3],[35,2,10,3],[47,16,11,2],[59,12,8,5],[10,2,9,2]])rect(...a,'h','g');rect(2,11,6,1,'l','gh');rect(24,12,8,1,'l','gh');rect(60,11,7,1,'l','gh');scatter(25,()=>'k');scatter(40,()=>'f')},
  build:[soinB(62,4)],thing:[sign(4,7,'ROUTE 3. À l’est, la montagne et ses deux étages.'),chest('w10',44,3,'baume',3)]},
 mont1:{name:'Mont Sélénite · 1er étage',g:[9,2],kind:'cave',set:'Red',size:[40,36],links:{w:'r3'},warps:[{x:27,y:17,z:'mont2',tx:6,ty:10,d:3}],
  plan(){for(const a of[[0,17,5,2],[4,12,11,10],[4,25,14,8],[20,24,15,9],[19,3,17,9],[3,3,13,6],[20,14,15,7],[7,21,3,5],[17,28,4,3],[8,8,3,5],[15,5,5,3],[30,11,3,4],[22,20,3,5]])rect(...a,'c');
   for(const a of[[7,15,2,2],[12,19,2,1],[11,28,3,2],[26,27,2,2],[31,30,2,1],[24,8,2,2],[32,5,2,2],[6,5,2,1],[23,16,2,2],[31,18,2,1]])rect(...a,'k')},thing:[chest('w11',33,31,'lanterne',5)]},
 mont2:{name:'Mont Sélénite · 2e étage',kind:'cave',set:'Grey',size:[40,36],links:{e:'r4'},at:'mont1',warps:[{x:5,y:10,z:'mont1',tx:26,ty:17,d:2},{x:8,y:4,z:'sommet',tx:5,ty:10,d:0}],
  plan(){for(const a of[[3,4,12,10],[3,18,13,13],[19,22,16,10],[20,4,15,11],[30,17,10,2],[6,13,3,6],[15,25,5,3],[14,7,7,3],[31,14,3,4],[30,18,3,5]])rect(...a,'c');
   for(const a of[[10,10,2,2],[7,23,2,2],[11,27,2,2],[23,25,2,2],[28,28,3,1],[23,11,2,2],[32,6,1,2]])rect(...a,'k')},thing:[chest('w12',4,13,'baume',4),chest('w13',34,30,'lanterne',5),{k:'fossil',fos:'dome',x:27,y:6,si:()=>!S.f.fossil},{k:'fossil',fos:'nautile',x:29,y:6,si:()=>!S.f.fossil}]},
 sommet:{name:'Sommet du Mont Sélénite',kind:'route',pal:ROCKY,rock:1,at:'mont1',size:[22,18],links:{},warps:[{x:5,y:9,z:'mont2',tx:8,ty:5,d:0,cave:1}],
  plan(){frame('r');rect(3,6,5,4,'r');P([4,10,9,2],[11,6,2,5]);rect(14,11,6,1,'l');scatter(8,()=>'k');scatter(14,()=>'f')},
  thing:[boss('oiseau146',11,5,146,50),sign(8,13,'SOMMET DU MONT SÉLÉNITE. L’air y est brûlant. Ne réveille pas ce qui niche ici sans une équipe solide.')]},
 secrete:{name:'Caverne Azurée',kind:'cave',set:'Grey',at:'r4',links:{s:{z:'r4',x:50,y:2}},thing:[boss('unique150',5,6,150,70),chest('w32',19,20,'soin',5)]},
 r4:{name:'Route 4',g:[11,2],kind:'route',pal:ROCKY,rock:1,size:[90,20],links:{w:'mont2',e:'v3'},
  plan(){frame('r');for(const a of[[14,16,10,2],[30,2,9,3],[44,15,13,3],[66,2,8,4]])rect(...a,'r');
   road([[0,9],[10,9],[10,13],[26,13],[26,6],[42,6],[42,12],[60,12],[60,7],[76,7],[76,9],[88,9]]);rect(50,2,2,9,'g');
   for(const a of[[61,14,18,4],[28,11,13,6],[12,3,13,5],[44,3,5,6],[54,3,5,7],[2,13,7,4]])rect(...a,'h','g');rect(12,11,13,1,'l','gh');rect(28,9,13,1,'l','gh');rect(44,10,5,1,'l','gh');rect(53,10,6,1,'l','gh');rect(63,12,25,1,'l','gh');scatter(30,()=>'k');scatter(50,()=>'f')},
  warps:[{x:50,y:1,z:'secrete',tx:12,ty:24,d:1,cave:1}],thing:[barrier(50,2,8,'Une grotte scellée. Une inscription : « Seuls entrent ceux qui ont vaincu les huit arènes. »'),sign(4,7,'ROUTE 4. À l’est, Azuria. À l’ouest, la montagne.'),chest('w14',40,4,'soin',2)]},
 v3:{name:'Azuria',g:[13,2],kind:'town',size:[28,26],links:{w:'r4',n:'cap',s:'r5',e:'r9'},
  plan(){frame();rect(2,3,24,2,'w');P([13,0,2,3],[13,5,2,21],[0,12,28,2],[21,11,1,1],[9,11,1,1],[13,20,8,1]);rect(13,3,2,2,'d');scatter(40,()=>'f')},
  build:[soinB(7,8),gymB(2,18,6),shopB(18,17),homeB('sarcelle',5,16,4)],
  npc:[npc('don','randonneur',16,15,0,'Éleveur','',{gift:4}),npc('petite','jeune',10,14,3,'Habitant','Le pont au nord mène aux Routes 24 et 25. Léo, le grand collectionneur, habite tout au bout.')],
  thing:[shrub('haie9a',26,12),shrub('haie9b',26,13)]},
 cap:{name:'Route 24',g:[13,0],kind:'sea',size:[24,36],links:{s:'v3',e:'r25'},ex:{e:9},
  plan(){rect(4,2,17,13,'s');rect(5,3,15,11,'g');rect(2,16,8,18,'s');rect(3,17,6,16,'g');rect(7,29,12,7,'s');rect(8,30,10,6,'g');rect(8,34,3,2,'t');rect(14,34,3,2,'t');P([11,29,2,7]);rect(11,14,2,16,'d');P([11,9,2,5],[12,9,8,2]);rect(19,9,5,2,'d');
   rect(3,18,6,7,'h','g');rect(14,4,5,4,'h','g');rect(5,10,5,4,'h','g');scatter(20,()=>'f')},
  thing:[sign(14,12,'ROUTE 24. À l’est, la Route 25 et la maison de Léo.'),chest('w15',16,33,'lanterne',5)]},
 r25:{name:'Route 25',g:[15,0],kind:'route',size:[60,18],links:{w:'cap'},
  plan(){frame();for(const a of[[12,7,6,6],[23,3,6,6],[34,8,6,7],[44,2,3,7]])rect(...a,'r');road([[0,8],[9,8],[9,4],[20,4],[20,11],[31,11],[31,5],[41,5],[41,10],[50,10],[50,7]]);
   for(const a of[[3,11,7,5],[10,14,9,2],[22,13,9,3],[33,2,8,3],[42,13,12,3],[54,9,4,5]])rect(...a,'h','g');rect(3,10,5,1,'l','g');rect(43,12,10,1,'l','g');scatter(40,()=>'f')},
  build:[{...homeB('beige',48,4,0),room:'collection'}],thing:[sign(47,9,'ROUTE 25. Maison de Léo, le collectionneur.'),chest('w41',18,13,'superp',2),chest('mexp1',56,15,'multiexp',1)]},
 r9:{name:'Route 9',g:[15,2],kind:'route',pal:ROCKY,rock:1,size:[60,18],links:{w:'v3',e:'r10'},
  plan(){frame('r');for(const a of[[11,7,7,6],[22,3,7,7],[34,8,8,6],[46,3,6,6]])rect(...a,'r');road([[0,8],[8,8],[8,4],[19,4],[19,12],[30,12],[30,5],[43,5],[43,11],[53,11],[53,8],[58,8]]);
   for(const a of[[3,11,7,4],[21,14,11,2],[32,2,10,3],[44,14,11,2],[10,2,8,2]])rect(...a,'h','g');rect(3,10,5,1,'l','gh');rect(45,13,9,1,'l','gh');scatter(20,()=>'k');scatter(35,()=>'f')},
  thing:[sign(4,6,'ROUTE 9. À l’est, la Grotte et la Centrale.'),chest('w42',56,14,'superb',4)]},
 r5:{name:'Route 5',g:[13,4],kind:'route',size:[24,36],links:{n:'v3',s:'v4'},hub:[6,18],hg:[[12,4,8,5],[12,14,9,7],[13,24,8,7],[2,24,4,6]],led:[[9,12,13],[9,22,13]],thing:[sign(13,32,'ROUTE 5. Au sud, Safrania.'),chest('w16',20,28,'baume',3)]},
 v4:{name:'Safrania',g:[13,5],kind:'town',size:[34,32],links:{n:'r5',w:'r7',e:'r8',s:'r6'},
  plan(){frame();P([16,0,2,32],[0,15,34,2],[18,10,12,2],[28,9,1,1],[21,9,1,1],[4,9,13,1],[10,22,13,1]);scatter(50,()=>'f')},
  posts:[[16,3,'v'],[16,28,'v'],[3,15,'h'],[30,15,'h']],
  build:[gymB(6,25,4),bigB('dojo',19,5,5,4,{roof:'#a8402f',wall:'#e8d8b0',v:'dojo'}),soinB(8,19),shopB(20,19),homeB('violette',4,5,8),homeB('mauve',10,5,10),bigB('',24,18,7,7,{roof:'#7390ab',wall:'#d8dfe8',v:'sylphe'},{t:'Tour Sylphe. Bureaux fermés au public.'})],
  npc:[guard(19,4,'Poste nord. La Route 5 mène à Azuria.'),guard(19,27,'Poste sud. La Route 6 descend vers Carmin sur Mer.'),guard(4,18,'Poste ouest. La Route 7 mène à Céladopole.'),guard(29,13,'Poste est. La Route 8 mène à Lavanville.'),npc('petite','rousse',13,13,0,'Éleveuse','',{gift:133,gl:25,key:'don133v4'}),npc('petite','elegant',13,17,3,'Habitant','Quatre routes, quatre postes de garde. Ici, on finit toujours par repasser.')]},
 r8:{name:'Route 8',g:[15,5],kind:'route',pal:GOLD,size:[60,18],links:{w:'v4',e:'lav'},
  plan(){frame();for(const a of[[13,5,8,5],[27,8,8,4],[41,3,7,5]])rect(...a,'t');road([[0,8],[10,8],[10,13],[24,13],[24,5],[38,5],[38,11],[50,11],[50,8],[58,8]]);
   for(const a of[[3,3,8,4],[3,11,5,4],[26,14,11,2],[40,14,13,2],[52,3,6,4],[13,2,9,3]])rect(...a,'h','g');rect(13,11,9,1,'l','g');rect(26,13,11,1,'l','g');scatter(40,()=>'f')},
  thing:[sign(4,7,'ROUTE 8. À l’est, Lavanville.'),chest('w17',56,14,'lanterne',5)]},
 lav:{name:'Lavanville',g:[17,5],kind:'town',size:[30,28],links:{w:'r8',n:'r10',s:'cote'},
  plan(){frame();P([14,0,2,28],[0,13,16,2],[6,9,9,1],[16,12,7,1],[16,20,6,1],[5,21,10,1]);rect(3,11,8,1,'f','g');scatter(45,()=>'f')},
  build:[soinB(4,6),bigB('',19,3,7,9,{roof:'#6d5a8c',wall:'#b9aec9',v:'tour'},{to:'tourpk1'}),shopB(19,17),{...homeB('mauve',4,18,10),room:'fuji'}],
  npc:[npc('petite','fillette',11,16,3,'Habitante','Dans la Tour, on vient saluer les Pokémon qui nous ont quittés. En ce moment, plus personne n’ose monter.'),npc('mamie','ancien',24,14,2,'Ancien','M. Fuji recueille les petits abandonnés. Un cœur d’or, cet homme-là.')],
  thing:[deco0('statue',16,10,'« Reposez en paix. »')]},
 r10:{name:'Route 10',g:[17,4],kind:'route',pal:ROCKY,rock:1,size:[24,72],links:{w:'r9',s:'lav'},ex:{w:5},
  // deux moitiés séparées par la montagne : au nord le Centre, la Centrale et l'entrée de la Grotte ; au sud, sa sortie vers Lavanville
  plan(){frame('r');P([0,5,18,2],[11,6,2,11],[5,15,13,2],[6,12,1,3],[17,13,2,3],[11,17,2,12]);rect(13,2,9,3,'r');rect(2,31,20,8,'r');road([[11,39],[11,44],[5,44],[5,52],[16,52],[16,61],[11,61],[11,70]]);
   for(const a of[[2,8,3,6],[3,19,7,9],[14,19,7,9],[13,40,8,6],[8,47,12,4],[3,54,9,5],[3,63,6,6],[14,64,7,5]])rect(...a,'h','g');rect(3,60,8,1,'l','g');rect(14,62,7,1,'l','g');rect(8,46,13,1,'l','gh');scatter(25,()=>'k');scatter(35,()=>'f')},
  build:[bigB('',13,8,8,5,{roof:'#7a7f4a',wall:'#c9c4a8',v:'centrale'},{to:'centrale'}),soinB(4,9)],
  warps:[{x:16,y:4,z:'tunnel',tx:5,ty:6,d:0,cave:1},{x:11,y:38,z:'tunnel',tx:32,ty:30,d:1,cave:1}],
  thing:[sign(20,14,'CENTRALE. Danger : installations encore sous tension.'),sign(18,6,'GROTTE. Un long passage sous la montagne, jusqu’à Lavanville.'),sign(14,69,'ROUTE 10. Au sud, Lavanville.')]},
 // La moitié ouest et la moitié est ne se rejoignent que par le sous-sol
 tunnel:{name:'Grotte',kind:'cave',set:'Red',at:'r10',size:[40,36],links:{},warps:[{x:5,y:5,z:'r10',tx:16,ty:5,d:0},{x:18,y:20,z:'tunnel2',tx:9,ty:6,d:0},{x:32,y:31,z:'r10',tx:11,ty:39,d:0},{x:28,y:5,z:'tunnel2',tx:32,ty:29,d:1}],
  plan(){for(const a of[[3,4,8,6],[14,8,7,6],[3,16,7,6],[14,17,7,5],[6,8,3,10],[9,18,7,2],[16,12,3,7],[12,20,2,7],[9,27,12,6],[26,3,12,9],[30,12,4,4],[25,16,13,8],[28,24,4,3],[25,27,13,6]])rect(...a,'c');for(const a of[[13,30,2,1],[18,29,1,2],[33,8,2,2],[28,19,2,2],[35,21,1,2],[27,30,2,1],[36,29,1,2]])rect(...a,'k')},
  thing:[chest('w43',19,9,'superp',3),chest('w44',4,20,'soin',3)]},
 tunnel2:{name:'Grotte · Sous-sol',kind:'cave',set:'Red',at:'r10',size:[40,36],links:{},warps:[{x:9,y:5,z:'tunnel',tx:18,ty:19,d:1},{x:32,y:30,z:'tunnel',tx:28,ty:6,d:0}],
  plan(){for(const a of[[4,4,12,8],[18,4,16,7],[30,11,4,5],[22,16,14,8],[6,14,12,8],[8,12,3,2],[16,7,2,2],[18,18,4,3],[10,22,4,4],[6,26,14,7],[20,28,4,3],[24,26,12,7],[28,24,3,2]])rect(...a,'c');for(const a of[[7,8,2,1],[21,7,2,2],[28,6,1,2],[25,20,2,2],[32,18,2,2],[10,17,2,2],[9,29,2,2],[16,30,1,2],[27,28,2,1]])rect(...a,'k')},thing:[]},
 centrale:{name:'Centrale',g:[17,3],kind:'cave',set:'Grey',size:[40,36],entry:[5,34],links:{s:{z:'r10',x:17,y:13}},
  plan(){for(const a of[[4,30,3,6],[3,24,12,7],[9,15,3,9],[3,9,10,6],[13,11,5,2],[18,8,10,9],[22,17,3,7],[17,24,12,8],[15,27,2,2],[29,28,4,2],[32,24,6,9],[34,15,2,9],[29,4,9,11],[4,2,12,5],[7,7,2,2],[18,2,8,4],[21,6,2,2]])rect(...a,'c');for(const a of[[6,26,2,1],[11,28,2,1],[5,11,2,2],[20,10,2,1],[25,13,1,2],[20,26,1,2],[25,28,2,1],[34,27,2,1],[32,8,2,1],[8,4,2,1]])rect(...a,'k')},
  thing:[boss('oiseau145',34,6,145,50),chest('w18',5,3,'lanterne',6),chest('w19',4,25,'baume',5),chest('w70',24,3,'ppplus',1),...[[9,20,100,40],[36,18,100,40],[20,29,100,40],[26,15,101,43],[28,25,100,40],[13,29,100,40],[19,15,101,43],[33,31,100,40]].map(([x,y,sp,l],i)=>({k:'boss',trap:1,w:1,id:'piege'+i,x:x===36?35:x,y,sp,l}))]},
 cote:{name:'Route 12',g:[17,8],kind:'sea',size:[26,108],links:{n:'lav',w:'r11',s:'r13'},ex:{w:49},// des récifs (REEF_Y, dans world.js) ferment la mer autour du dormeur
  plan(){for(const y of[9,25])rect(8,y,10,5,'s'),rect(9,y+1,8,3,'g');rect(8,62,10,7,'s');rect(9,63,8,5,'g');rect(7,82,13,9,'s');rect(8,83,11,7,'g');for(const a of[[9,10,3,2],[14,10,3,3],[9,26,3,3],[14,26,3,3],[9,63,3,5],[14,65,3,3],[8,83,4,3],[15,84,4,6]])rect(...a,'h');road([[12,0],[12,106]],'d');road([[12,49],[0,49]],'d')},
  npc:[npc('pecheur','pecheur',16,11,3,'Pêcheur','Plus au sud, une grosse bête dort sur le ponton depuis des jours. M. Fuji, à Lavanville, aurait une flûte qui réveille tout le monde.')],
  thing:[boss('dormeur1',12,56,143,30,{sleep:1}),sign(10,12,'ROUTE 12. Au nord, Lavanville. À l’ouest, la Route 11. Au sud, la Route 13.'),chest('w20',16,28,'baume',6)]},
 r13:{name:'Route 13',g:[17,10],kind:'route',size:[60,18],links:{n:'cote',s:'r14'},ex:{n:47,s:4},
  plan(){frame();for(const a of[[24,3,8,7],[36,10,16,3],[12,7,7,6]])rect(...a,'t');road([[47,0],[47,8],[33,8],[33,12],[20,12],[20,5],[8,5],[8,12],[4,12],[4,16]]);
   for(const a of[[50,3,7,5],[46,13,11,3],[22,14,11,2],[2,2,5,6],[35,3,7,4]])rect(...a,'h','g');rect(36,9,10,1,'l','g');scatter(40,()=>'f')},
  thing:[sign(50,9,'ROUTE 13. Au nord, la Route 12. Au sud, la Route 14.'),chest('w46',56,14,'hyperp',1)]},
 r14:{name:'Route 14',g:[16,11],kind:'route',size:[24,54],links:{n:'r13',w:'r15'},ex:{n:8,w:40},
  plan(){frame();for(const a of[[3,11,10,5],[10,21,10,6],[3,32,11,3]])rect(...a,'t');road([[8,0],[8,8],[16,8],[16,18],[6,18],[6,29],[17,29],[17,36],[10,36],[10,40],[0,40]]);
   for(const a of[[2,3,5,6],[19,9,3,9],[2,20,4,8],[12,43,10,8],[3,44,7,6],[11,3,9,3]])rect(...a,'h','g');rect(8,31,8,1,'l','g');rect(2,42,14,1,'l','g');scatter(40,()=>'f')},
  thing:[sign(4,38,'ROUTE 14. À l’ouest, la Route 15 et Parmanie.')]},
 r15:{name:'Route 15',g:[14,12],kind:'route',size:[60,18],links:{e:'r14',w:'v7'},
  plan(){frame();for(const a of[[41,7,8,5],[28,3,9,7],[14,9,10,4]])rect(...a,'t');road([[58,8],[50,8],[50,4],[38,4],[38,12],[25,12],[25,6],[12,6],[12,8],[0,8]]);
   for(const a of[[52,11,6,5],[40,14,12,2],[26,14,12,2],[3,11,9,5],[3,3,8,4],[52,3,6,4],[14,2,10,3]])rect(...a,'h','g');rect(14,13,10,1,'l','g');rect(41,12,8,1,'l','g');scatter(40,()=>'f')},
  thing:[sign(3,7,'ROUTE 15. À l’ouest, Parmanie.'),chest('w47',56,15,'hyperb',2)],npc:[npc('don','assistant',6,10,1,'Assistant du Prof. Chen','',{act:'multiexp'})]},
 r7:{name:'Route 7',g:[11,5],kind:'route',size:[24,22],links:{w:'v6',e:'v4'},hub:[11,14],hg:[[4,4,7,5],[13,4,7,6],[14,16,6,3]],led:[[3,12,7]],thing:[sign(5,9,'ROUTE 7. À l’ouest, Céladopole.'),chest('w21',20,18,'lanterne',5)]},
 v6:{name:'Céladopole',g:[8,5],kind:'town',pal:DEEP,size:[36,28],links:{e:'r7',w:'r16'},
  plan(){frame();P([0,13,36,2],[8,10,1,3],[18,10,1,3],[28,11,1,2],[14,15,2,9],[7,23,8,1],[7,22,1,1],[24,15,1,6],[24,20,5,1],[27,20,1,6],[27,25,6,1]);rect(20,22,7,4,'s');rect(21,23,5,2,'w');scatter(50,()=>'f')},
  build:[gymB(4,4,17),bigB('magasin',4,3,8,7,{roof:'#c8649a',wall:'#f3ecdd',v:'magasin'}),bigB('manoir',15,4,7,6,{roof:'#5d4334',wall:'#dcc9a4',v:'manoir'}),soinB(26,8),shopB(26,17),homeB('jaune',18,17,6),bigB('',28,21,6,4,{roof:'#c9402f',wall:'#f0d9a8',v:'casino'},{to:'casino'})],
  npc:[npc('mamie','ancien',22,11,0,'Musicien','',{act:'flute'}),npc('petite','rousse',26,23,3,'Joueuse','Le Casino ? On y gagne rarement. Et ces types en noir qui montent la garde devant une affiche, c’est louche.'),npc('petite','fillette',11,16,3,'Habitante','Le grand magasin est au nord-ouest. Le manoir, juste à côté, a une petite créature à confier.')]},
 r16:{name:'Route 16',g:[7,5],kind:'route',size:[40,18],links:{e:'v6',s:'piste'},ex:{s:10},
  plan(){frame();rect(2,13,36,1,'t');rect(17,7,8,3,'t');road([[38,8],[26,8],[26,4],[14,4],[14,9],[10,9],[10,16]]);for(const a of[[28,2,9,4],[4,4,8,4],[28,11,9,2],[16,10,10,3]])rect(...a,'h','g');scatter(30,()=>'f')},
  npc:[npc('petite','campeuse',21,2,0,'Aélys','',{act:'vol'})],thing:[boss('dormeur2',10,13,143,30,{sleep:1}),boss('dormeur3',4,11,143,30,{sleep:1,si:()=>S.f.dormeur1&&S.f.dormeur2&&S.seen[143]!==2}),sign(28,10,'ROUTE 16. Au sud, la Piste Cyclable.'),chest('w22',36,3,'soin',3)]},
 piste:{name:'Route 17 · Piste Cyclable',g:[7,8],kind:'sea',fast:1,size:[20,144],links:{n:'r16',s:'r18'},
  plan(){rect(4,0,12,144,'s');rect(5,0,10,144,'g');P([7,0,6,142],[9,142,2,2]);for(let y=6;y<134;y+=16)rect(5,y,2,8,'h'),rect(13,y+8,2,8,'h');rect(5,142,4,2,'t');rect(11,142,4,2,'t')},
  thing:[sign(13,3,'ROUTE 17, PISTE CYCLABLE. Tout y va plus vite. Au bout, la Route 18.'),chest('w23',5,70,'lanterne',6)]},
 r18:{name:'Route 18',g:[9,12],kind:'route',size:[50,18],links:{n:'piste',e:'v7'},ex:{n:5},
  plan(){frame();for(const a of[[21,8,9,4],[9,3,7,4]])rect(...a,'t');road([[5,0],[5,9],[18,9],[18,5],[32,5],[32,11],[42,11],[42,8],[48,8]]);for(const a of[[8,12,10,4],[20,13,12,3],[36,2,11,4],[34,14,13,2]])rect(...a,'h','g');rect(20,12,12,1,'l','g');scatter(35,()=>'f')},
  thing:[sign(7,7,'ROUTE 18. À l’est, Parmanie. Au nord, la Piste Cyclable.'),chest('w48',46,13,'soin',3)]},
 r6:{name:'Route 6',g:[13,7],kind:'route',size:[24,30],links:{n:'v4',s:'v5'},hub:[16,14],hg:[[4,4,6,5],[4,18,7,5],[19,12,3,8],[13,21,3,3]],led:[[3,11,11],[3,16,11]],thing:[sign(9,26,'ROUTE 6. Au sud, Carmin sur Mer et son port.'),chest('w24',3,24,'baume',5)]},
 v5:{name:'Carmin sur Mer',g:[13,8],kind:'town',pal:GOLD,size:[30,34],links:{n:'r6',e:'r11'},ex:{e:13},
  plan(){frame();rect(0,24,30,1,'s');rect(0,25,30,9,'w');P([14,0,2,25],[5,13,25,2],[6,9,9,1],[14,9,8,1]);rect(14,25,2,3,'d');rect(2,15,11,1,'y');rect(12,16,1,8,'y');rect(2,23,10,1,'y');scatter(35,()=>'f')},
  build:[soinB(4,6),shopB(19,6),gymB(3,4,16),homeB('house',19,16,5),{k:'ship',x:8,y:28,w:14,h:5,door:[14,28],to:'oceane1',sea:1,shut:()=>S.f.passe||S.f.secateur?null:'Un marin barre la passerelle : « Le Passe Bateau, s’il te plaît. Léo en distribue, au bout de la Route 25. »'}],
  npc:[npc('mamie','matelot',17,23,0,'Marin','L’Océane est à quai ! Tout le gratin des dresseurs est à bord. Il faut un Passe Bateau pour monter.'),npc('don','matelot',24,12,0,'Éleveur','',{gift:7}),npc('petite','voyageur',10,11,3,'Habitant','La haie a encore poussé devant l’arène. Le capitaine de L’Océane a de quoi tailler.')],
  thing:[shrub('haie3',12,22)]},
 r11:{name:'Route 11',g:[15,8],kind:'route',size:[58,20],links:{w:'v5',e:'cote'},warps:[{x:16,y:4,z:'taupe',tx:18,ty:19,d:0,cave:1}],
  plan(){frame();for(const a of[[17,8,8,3],[30,8,7,4],[42,3,8,5]])rect(...a,'t');road([[0,9],[14,9],[14,13],[27,13],[27,5],[39,5],[39,13],[48,13],[48,9],[56,9]]);
   for(const a of[[3,3,8,4],[3,13,9,4],[20,2,6,5],[29,14,9,3],[41,16,12,2],[52,3,4,5],[16,16,9,2]])rect(...a,'h','g');rect(17,15,8,1,'l','g');rect(30,13,7,1,'l','g');
   rect(14,2,6,3,'r');rect(15,5,4,2,'g');P([16,5,1,4],[15,9,2,2]);scatter(40,()=>'f')},
  thing:[sign(4,8,'ROUTE 11. À l’est, la Route 12. Au nord, la Cave Taupiqueur.'),chest('w45',54,16,'superb',3)]},
 taupe:{name:'Cave Taupiqueur',kind:'cave',set:'Grey',at:'r11',links:{},warps:[{x:5,y:5,z:'r2',tx:18,ty:5,d:0},{x:18,y:20,z:'r11',tx:16,ty:5,d:0}]},
 v7:{name:'Parmanie',g:[12,12],kind:'town',size:[36,30],links:{e:'r15',w:'r18',s:'ch19'},
  plan(){rect(0,0,36,2,'t');rect(0,0,2,25,'t');rect(34,0,2,25,'t');rect(0,25,36,2,'s');rect(0,27,36,3,'w');P([17,12,2,14],[0,14,36,2],[2,0,2,14],[7,12,1,2],[24,12,1,2],[31,12,1,2]);scatter(50,()=>'f')},
  build:[gymB(5,4,7),soinB(22,9),shopB(29,9),homeB('carmin',5,18,7),homeB('verte',22,18,2)],
  npc:[npc('petite','cuisinier',14,17,3,'Habitant','Le Parc Safari est au nord-ouest. On y offre une CS pour partir en mer.')]},
 parc:{name:'Parc Safari',g:[11,11],kind:'route',pal:DEEP,size:[56,48],links:{s:'v7'},ex:{s:12},
  plan(){frame();for(const a of[[14,29,8,12],[2,22,16,2],[30,28,8,8],[18,14,14,6],[38,12,2,10]])rect(...a,'t');rect(25,41,8,4,'w');rect(44,28,7,6,'w');rect(6,12,7,5,'w');road([[12,46],[12,41],[6,41],[6,26],[24,26],[24,38],[41,38],[41,24],[34,24],[34,10],[16,10],[16,4]]);road([[34,10],[49,10],[49,6]]);
   for(const a of[[3,42,7,4],[2,26,4,9],[9,29,5,10],[27,31,3,6],[34,41,14,4],[44,35,9,5],[43,16,9,8],[20,3,11,6],[3,3,11,7],[3,18,14,4],[41,3,7,6],[26,21,7,4]])rect(...a,'h','g');scatter(120,()=>'f')},
  npc:[npc('mamie','jardiniere',48,5,0,'Gardienne du Parc','',{act:'planche'}),npc('don','garde',11,47,3,'Garde du Parc','',{act:'safari'}),npc('petite','cuisinier',26,29,2,'Barnabé','Jette un caillou, et il s’énerve. Jette un appât, et il se calme. Moi, je jette surtout mes provisions.'),npc('petite','visiteuse',52,7,2,'Ophélie','La gardienne est juste à côté. Elle offre la CS Surf à ceux qui arrivent jusqu’ici.')],thing:[{...barrier(12,46,99,''),safari:1,si:()=>!S.saf},sign(14,44,'PARC SAFARI. Bureau de la gardienne tout au nord-est.'),chest('w25',3,3,'lanterne',10)]},
 ch19:{name:'Chenal 19',g:[12,14],kind:'sea',size:[36,44],links:{n:'v7',w:'chenal'},
  plan(){rect(24,8,6,5,'s');rect(25,9,4,3,'g');rect(6,12,4,3,'s');rect(9,27,8,6,'s');rect(10,28,6,4,'h')},thing:[sign(26,10,'CHENAL 19. Au nord, Parmanie. À l’ouest, les Îles Écume.'),chest('w49',8,13,'hyperp',2)]},
 chenal:{name:'Chenal 20',g:[8,14],kind:'sea',size:[100,26],links:{e:'ch19',w:'volcan'},
  plan(){rect(40,6,15,12,'s');rect(41,7,13,10,'g');rect(42,7,10,4,'r');rect(47,6,2,12,'r');rect(70,17,5,4,'s');rect(10,4,5,4,'s')},rock:1,// la falaise et une ligne de récifs (seaRock) coupent la route : on passe par la grotte
  warps:[{x:44,y:10,z:'ecume0',tx:7,ty:14,d:1,cave:1},{x:50,y:10,z:'ecume0',tx:22,ty:14,d:1,cave:1}],thing:[sign(52,13,'ÎLES ÉCUME. La grotte traverse l’île, jusqu’à Cramois’Île.'),sign(42,13,'ÎLES ÉCUME. La grotte traverse l’île, jusqu’au Chenal 19.'),chest('w26',12,5,'baume',6),chest('w27',72,18,'lanterne',8)]},
 grottes:{name:'Îles Écume · Grotte du courant',g:[10,14],kind:'cave',set:'Grey',eau:[[8,4,3,3],[6,10,3,6]],roc:[[11,18],[15,20],[16,17],[20,18]],links:{s:{z:'ecume2',x:5,y:6}},thing:[boss('oiseau144',5,6,144,50),chest('w28',19,9,'soin',4)]},
 volcan:{name:'Cramois’Île',g:[4,14],kind:'town',pal:ASH,size:[28,26],links:{e:'chenal',n:'ch21'},
  plan(){rect(0,0,28,26,'w');rect(2,3,24,20,'s');rect(3,4,22,18,'g');P([4,12,21,2],[20,11,1,1],[8,11,1,1],[13,3,2,10],[12,13,2,7],[8,19,9,1]);scatter(35,()=>'f')},
  build:[gymB(7,17,6,{shut:()=>S.f.cles||S.badges.includes(6)?null:'La porte est fermée à clé. Un mot : « J’ai perdu ma clé dans le manoir, à l’ouest. Auguste »'}),bigB('',4,6,8,5,{roof:'#4a4456',wall:'#8d8172',v:'ruine'},{to:'ruine'}),soinB(6,16),shopB(14,16),{...homeB('brique',19,16,9),room:'genese'}],
  npc:[npc('pecheur','forgeron',10,14,0,'Habitant','Le sol est tiède toute l’année. Le manoir à l’ouest a brûlé, et il y a encore du monde dedans.')]},
 ruine:{name:'Manoir Pokémon',kind:'cave',set:'Red',entry:[12,24],links:{s:{z:'volcan',x:8,y:11}},thing:[sign(9,7,'Journal, 5 juillet. « Au fond de la jungle, en Guyane, nous avons découvert un Pokémon inconnu. »'),sign(17,10,'Journal, 6 février. « Mew a donné naissance à un petit. Nous l’avons baptisé Mewtwo. »'),chest('w29',5,6,'baume',8),chest('w30',19,20,'lanterne',8)]},
 ch21:{name:'Chenal 21',g:[4,13],kind:'sea',size:[24,90],links:{n:'village',s:'volcan'},
  plan(){rect(4,8,5,5,'s');rect(15,12,6,5,'s');rect(16,13,4,3,'h');rect(4,32,8,6,'s');rect(5,33,6,4,'h');rect(13,55,8,7,'s');rect(14,56,6,5,'g');rect(15,57,4,3,'h');rect(5,74,6,5,'s')},thing:[chest('w31',6,10,'baume',6),sign(17,14,'CHENAL 21. Au nord, Bourg Palette. Au sud, Cramois’Île.')]}
};
const OPP={n:'s',s:'n',e:'w',w:'e'},SIDE={n:'Au nord',s:'Au sud',e:'À l’est',w:'À l’ouest'};
GYMS.forEach((g,i)=>{const v=ZONES[g.town],b=v.build.find(b=>b.to==='arene'+(i+1)),[x,y]=b.door;
 v.thing=[...(v.thing||[]),{pic:'signGym',...sign(x+3,y+1,`Arène ${i+1}, type ${g.type}. ${g.n}.${b.lock?` Ouverte à partir de ${b.lock} badges.`:''}`)},
  ...[-2,2].map(d=>({k:'deco',pic:'statue',x:x+d,y:y+1,t:`Statue de l’arène. Badge ${g.b}.`}))];
 ZONES[b.to]={name:`Arène ${i+1} · ${g.type}`,kind:'gym',col:g.c,size:[12,Math.max(13,GYM_TEAMS[b.to].length*2+7)],links:{s:{z:g.town,x,y:y+1}},npc:[{k:'champ'+i,x:5,y:3,d:0,n:g.n,gym:i}]}});
// Panneau de chaque ville, au bord du chemin principal, avec ses sorties
for(const[id,x,y]of[['v1',12,22],['v2',12,23],['v3',12,18],['v4',15,24],['v5',13,16],['lav',13,17],['v6',32,12],['v7',16,12],['volcan',15,11],['plateau',10,18]]){const v=ZONES[id];
 (v.thing??=[]).push({pic:'signTown',...sign(x,y,`${v.name.toUpperCase()}. ${Object.entries(v.links).map(([d,z])=>`${SIDE[d]} : ${ZONES[z].name}`).join('. ')}.`)})}

// Intérieurs : une pièce par bâtiment, reliée à sa porte. deco = meuble (pic : tuile, t : texte, w : largeur, over : on parle par-dessus)
const deco=(pic,x,y,t,o)=>({k:'deco',pic,x,y,t,...o}),counter=(x,y,t,o)=>['L','M','R'].map((s,i)=>deco('counter'+s,x+i,y,t,o));
// hid : meuble déjà visible dans l'image de la pièce, on ne fait que l'examiner
const hid=(xs,y,t,o)=>xs.map(x=>deco('',x,y,t,{hid:1,...o}));
const HOME=[
 ['mamie','Mamie','La mer apporte de tout ici. Hier, une botte. Avant-hier, l’autre botte.'],['garcon','Voisin','Touche le bouton d’action devant l’eau : ça mord souvent.'],['voisine','Voisine','Le Prof. Chen soigne ton équipe gratuitement, profites-en.'],
 ['costaud','Tailleur de pierre','Notre champion aime la Roche. Viens avec de l’Eau ou de la Plante.'],['capitaine','Marin','Ondine ne jure que par l’Eau. Un peu d’électricité devrait la réveiller.'],['ouvrier','Électricien','Contre Major Bob, évite surtout les créatures aquatiques.'],
 ['jardiniere','Jardinière','Erika passe voir mes plantes tous les matins. Elle leur parle, et elles répondent.'],['ermite','Ermite','Le Parc, au nord-ouest, cache des espèces rares. Marche doucement.'],['reveuse','Rêveuse','J’ai rêvé que tu entrais ici sans frapper.'],['forgeron','Forgeron','Ici, je n’ai jamais eu besoin d’allumer ma forge.'],['ancien','Ancien','Jadielle est la dernière arène. Après, il ne reste que la vue.']];
const ROOM={
 center:()=>({title:'Centre de soins',...PLANS.centre,floor:'floorCenter',wall:'wallCenter',npc:[{k:'soin',x:7,y:2,d:0,n:'Soigneuse'},{k:'assistant',s:'rousse',x:4,y:2,d:0,n:'Hôtesse',act:'liaison'},{k:'petite',s:'visiteuse',x:10,y:6,d:3,n:'Visiteuse',t:'La soigneuse remet toute l’équipe sur pied, même les créatures laissées au laboratoire.'}],
  thing:[...hid([6,7,8],3,'',{over:1}),...hid([2,3],2,'Des dossiers de soins, classés par espèce.'),...hid([4],3,'',{over:1}),...hid([5,9,10],3,'Des fleurs fraîches, sur le comptoir.'),...hid([11],2,'Un distributeur de boissons.'),...hid([11,12],6,'Des magazines, un peu datés.'),...hid([1],6,'L’escalier est réservé au personnel.')]}),
 shop:()=>({title:'Boutique',...PLANS.magasin,floor:'floorShop',wall:'wallShop',npc:[{k:'vendeur',x:2,y:3,d:3,n:'Vendeur',shop:1},{k:'pecheur',s:'client',x:6,y:5,d:3,n:'Client',t:'Chaque ville a son propre stock, et de nouveaux articles arrivent avec tes badges. Tu peux aussi y vendre tes objets.'}],
  thing:[...hid([3],3,'',{over:1}),...hid([1,2],4,'',{over:1}),...hid([7,8,9],2,'Des boissons fraîches.'),...hid([7,8],4,'Des Potions, bien alignées.'),...hid([7,8],5,'Des Potions, bien alignées.'),...hid([7,8],6,'Des Poké Balls par cartons.'),...hid([1,2],6,'Une vitrine. Les articles y sont hors de prix.')]}),
 musee:()=>({title:'Musée',floor:'floorLab',wall:'wallLab',win:[['porthole',3],['porthole',5]],npc:[{k:'assistant',x:8,y:4,d:0,n:'Conservatrice',s:'visiteuse',act:'ambre'},{k:'petite',s:'client',x:4,y:6,d:1,n:'Visiteur',t:'Ces pierres étaient vivantes, il y a très longtemps. Ça donne le tournis.'}],
  thing:[deco('rockRed',2,3,'Une coquille en spirale, prise dans la pierre.'),deco('rockGrey',4,3,'Une empreinte de carapace. Très ancienne.'),deco('rockCliff',6,3,'Un éclat de roche tombé du ciel, dit l’étiquette.'),deco('machine',8,2,'Un appareil qui date les fossiles.',{w:2}),deco('vase',1,7),deco('vase',9,7)]}),
 magasin:()=>({title:'Grand magasin',floor:'floorShop',wall:'wallShop',npc:[{k:'vendeur',x:2,y:2,d:0,n:'Vendeur',shop:.9},{k:'vendeur',x:8,y:2,d:0,n:'Vendeur de CT',shop:'ct'},{k:'mamie',x:5,y:5,d:0,n:'Cliente',t:'Dix pour cent de moins que partout ailleurs ! Je viens pour un article et je repars avec douze.'}],
  thing:[...counter(1,3,'',{over:1}),...counter(7,3,'',{over:1}),...[4,5,6].map(x=>deco('drawers',x,2,'Des rayons bien garnis.')),...[1,2,3,7,8,9].map(x=>deco('crate',x,6,'Des promotions empilées avec soin.'))]}),
 manoir:()=>({title:'Manoir',floor:'floorHouse',wall:'wallHouse',npc:[{k:'mamie',s:'dandy',x:5,y:4,d:0,n:'Châtelain',gift:133,gl:25}],
  thing:[deco('drawers',1,2,'Des lettres jamais ouvertes.'),deco('screenPC',3,2,'Un vieil écran, encore tiède.'),deco('bouquet',7,2),deco('vase',9,2,'Un vase hors de prix. Recule doucement.'),...counter(1,6,'Le couvert est mis pour douze.'),deco('bouquet',9,7)]}),
 dojo:()=>({title:'Dojo',floor:'floorHouse',wall:'wallGym',npc:[{k:'pecheur',s:'costaud',x:5,y:3,d:0,n:'Maître du Dojo',act:'dojo'},{k:'timea',s:'garcon',x:2,y:5,d:3,n:'Élève',t:'Le maître n’enseigne qu’à ceux qui lui tiennent tête.'}],
  thing:[deco('statue',1,3,'« La force sans calme n’est que du bruit. »'),deco('statue',9,3,'« Tombe sept fois, relève-toi huit. »')]}),
 genese:()=>({title:'Laboratoire',floor:'floorLab',wall:'wallLab',npc:[{k:'assistant',s:'assistant',x:5,y:4,d:0,n:'Savant',act:'revive'},{k:'don',s:'forgeron',x:2,y:6,d:3,n:'Technicien',t:'On réveille des Pokémon endormis depuis des millions d’années. Le café est un peu moins vieux.'}],
  thing:[deco('machine',7,2,'La machine à réveiller les fossiles. Elle bourdonne.',{w:2}),deco('screenPC',3,2,'« Séquence ADN : 98 % ».'),deco('drawers',1,2,'Des éclats de roche étiquetés.'),deco('rockGrey',9,6,'Une empreinte de coquille.'),deco('vase',1,7)]}),
 fuji:()=>({title:'Maison de M. Fuji',...PLANS.fuji,npc:[{k:'mamie',s:'ancien',x:3,y:5,d:0,n:'M. Fuji',act:'fuji',si:()=>S.f.nt},{k:'petite',s:'fillette',x:10,y:5,d:0,n:'Petite fille',t:'M. Fuji s’occupe des Pokémon abandonnés. Il est monté prier à la Tour, et la Team Rocket l’a suivi…',si:()=>!S.f.nt},{k:'petite',s:'fillette',x:10,y:5,d:0,n:'Petite fille',t:'M. Fuji est rentré ! Merci, merci !',si:()=>S.f.nt}],thing:[...hid([5,6],4,'Des gamelles pour toutes les tailles.'),...hid([5,6],5,'Des gamelles pour toutes les tailles.'),...hid([3,4],2,'Des lettres de remerciement.')]}),
 collection:()=>({title:'Maison de Léo',...PLANS.maison,npc:[{k:'don',s:'elegant',x:3,y:5,d:0,n:'Léo',act:'collection'}],thing:[...hid([2,3],2,'Des boîtes étiquetées, rangées par numéro.'),...hid([11,12],2,'Trois exemplaires de chaque livre. Au cas où.'),...hid([6,7],4,'Des dessins de créatures partout.'),...hid([6,7],5,'Des dessins de créatures partout.')]}),
 lab:()=>({title:'Laboratoire',...PLANS.labo,npc:[{k:'assistant',x:4,y:6,d:0,n:'Assistant',t:'Le Prof. Chen travaille dehors aujourd’hui. Il dit que les Pokémon s’étudient mieux au grand air.'}],
  thing:[...hid([0,1],2,'Des appareils de mesure. Ça clignote.'),...hid([2,3],2,'L’écran affiche : « Capture, essai n° 151 ».'),...hid([4,5],2,'Un bureau couvert de notes.'),...hid([9,10,11,12],2,'Des encyclopédies de créatures.'),...hid([1,2],5,'Une machine à analyser les Poké Balls.'),...starterBalls(),...hid([0,1,2,3,4,8,9,10,11,12],8,'Des rayonnages entiers de recherches.'),...hid([0,1,2,3,4,8,9,10,11,12],9,'Des rayonnages entiers de recherches.')]}),
 chambre:()=>({title:'Chambre',...PLANS.chambre,warps:[{x:9,y:2,z:'village_house0',tx:10,ty:2,d:2}],npc:[],thing:[...hid([1,2],2,'L’ordinateur est en veille.'),...hid([3],2,'Des vêtements bien pliés.'),...hid([4,5],2,'Des bandes dessinées et des guides de voyage.'),...hid([6],5,'La télévision passe un combat d’arène.'),...hid([6],6,'Une console de jeux. Encore une partie ? Plus tard.'),...hid([2,3],5,'',{rest:1}),...hid([2,3],6,'',{rest:1})]}),
 house:(n,first)=>{const[s,who,t]=HOME[n%HOME.length];return{title:'Maison',...(first?PLANS.famille:PLANS.maison),warps:first?[{x:11,y:2,z:'village_chambre',tx:10,ty:2,d:3}]:null,npc:[{k:['mamie','petite','pecheur','timea'][n%4],s,...(first?{x:10,y:6}:[{x:3,y:5},{x:10,y:5},{x:9,y:7},{x:2,y:6}][n%4]),d:0,n:who,t}],
  thing:first?[...hid([1,2],2,'L’évier brille.'),...hid([3,4],2,'Un vaisselier bien garni.'),...hid([6],2,'La télévision passe la météo marine.'),...hid([6,7],4,'La table est mise.'),...hid([6,7],5,'La table est mise.')]:[...hid([0,1],2,'L’évier brille.'),...hid([2,3],2,'Un vaisselier bien garni.'),...hid([5],2,n%3?'La télévision passe un combat d’arène.':'La télévision passe la météo marine.'),...hid([11,12],2,'Des livres sur les créatures de la région.'),...hid([6,7],4,'La table est mise.'),...hid([6,7],5,'La table est mise.')]}}
};
ZONES.village_chambre={...ROOM.chambre(),name:'Chambre · Bourg Palette',kind:'room',links:{}};
for(const[id,z]of Object.entries(ZONES))(z.build||[]).forEach((b,i)=>{if(b.to||b.t)return;const type=b.soin?'center':b.room||b.k,r=ROOM[type](b.who||0,id==='village'&&!i);b.to=id+'_'+type+i;
 ZONES[b.to]={...r,name:r.title+' · '+z.name,kind:'room',links:{s:{z:id,x:b.door[0],y:b.door[1]+1}}}});

const walk=c=>'gfhpsdcei'.includes(c),MEET='hce';
let MW,MH,map,BUILD,NPC,THING,WARPS=[],POSTS=[],bg,ZONE,paintSeed;
const rect=(x,y,w,h,c,only)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(map[j]?.[i]&&(!only||only.includes(map[j][i])))map[j][i]=c};
const road=(pts,c='p',s=2)=>{for(let i=1;i<pts.length;i++){let[x,y]=pts[i-1];const[a,b]=pts[i];for(;;){rect(x,y,s,s,c);if(x===a&&y===b)break;if(x!==a)x+=Math.sign(a-x);else y+=Math.sign(b-y)}}};
const gate=d=>ZONE.ex?.[d]??((d==='n'||d==='s'?MW:MH)>>1)-1; // première des deux cases du passage
const mouth=d=>({n:[gate(d),0],s:[gate(d),MH-2],w:[0,gate(d)],e:[MW-2,gate(d)]})[d];
const scatter=(n,c)=>{for(let i=0;i<n;i++){const x=2+rnd()*(MW-4)|0,y=2+rnd()*(MH-4)|0;if(map[y][x]==='g'&&map[y-1][x]!=='l')map[y][x]=c()}}; // jamais au pied d'un rebord : on doit pouvoir y atterrir
const roads=(hub,c,s)=>{for(const d in ZONE.links){const[x,y]=mouth(d),v=d==='n'||d==='s',q=d==='n'?4:d==='s'?MH-6:d==='w'?4:MW-6;road(v?[[x,y],[x,q],[hub[0],q],hub]:[[x,y],[q,y],[q,hub[1]],hub],c,s)}};
const out=()=>{if(ZONE.plan)return ZONE.plan();
 // tracé automatique des routes : cadre, chemins jusqu'au carrefour, herbes, rebords, décor
 frame(ZONE.rock?'r':'t');roads(ZONE.hub||[11,12],'p');for(const a of ZONE.hg||[])rect(...a,'h','g');for(const[x,y,w]of ZONE.led||[])rect(x,y,w,1,'l','gh');
 scatter(MW*MH*.03|0,()=>ZONE.rock?'k':'t');scatter(40,()=>rnd()<.8?'f':'k');ZONE.after?.()}; // after : retouches posées par-dessus le tracé automatique
const KIND={town:out,route:out,sea:out,
 cave(){if(ZONE.plan)return ZONE.plan();if(ZONE.grid)return ZONE.grid.forEach((l,y)=>[...l].forEach((c,x)=>map[y][x]=c==='#'?'x':'c'));roads([11,12],'c',3);rect(3,4,8,6,'c');rect(14,8,7,6,'c');rect(3,16,7,6,'c');rect(14,17,7,5,'c');rect(6,8,3,10,'c');rect(9,18,7,2,'c');rect(16,12,3,7,'c');
  for(let i=0;i<18;i++){const x=3+rnd()*18|0,y=4+rnd()*18|0;if(map[y][x]==='c'&&![-1,0,1].some(a=>[-1,0,1].some(b=>map[y+b][x+a]!=='c')))map[y][x]='k'}},
 room(){if(ZONE.grid)return ZONE.grid.forEach((l,y)=>[...l].forEach((c,x)=>map[y][x]=c==='#'?'x':'i'));rect(1,2,MW-2,MH-3,'i');rect(5,MH-1,1,1,'i')},
 hall(){if(ZONE.grid){KIND.room();return ZONE.id==='ligue'&&openDoors()}rect(1,2,MW-2,MH-3,'i');rect(5,MH-1,3,1,'i');for(const y of[29,23,17,11,5]){rect(1,y,MW-2,1,'x');map[y][6]='i';for(const x of[3,9])if(map[y+2])map[y+2][x]='k'}},
 gym(){if(ZONE.grid)return KIND.room();rect(1,2,MW-2,MH-2,'i');for(let y=4;y<MH-3;y+=4)for(const x of[2,3,8,9])map[y][x]='k'}
};
// Ligue : porte du haut de chaque pièce déjà gagnée
const doorRow=i=>56-i*13,openDoors=()=>{for(let i=0;i<Math.min(4,S.run||0);i++)rect(6,doorRow(i),1,3,'i')};
const DIMS={gym:[12,12],room:[11,9]},BASE={cave:'x',sea:'w',gym:'x',room:'x',hall:'x'};
const dims=z=>z.size||z.grid?z.size||[z.grid[0].length,z.grid.length]:DIMS[z.kind]||[24,26],picOK=()=>!!ZONE.pic&&!!SHEET[ZONE.pic.img];
// Dessine le plan d'une zone dans map, à partir de sa description
function genZone(id){ZONE=ZONES[id];ZONE.id=id;[MW,MH]=dims(ZONE);map=Array.from({length:MH},()=>Array(MW).fill(BASE[ZONE.kind]||'g'));
 BUILD=ZONE.build||[];NPC=(ZONE.npc||[]).filter(n=>n.l4===undefined||n.l4>=(S.run||0));THING=ZONE.thing||[];
 seed=71;for(const c of id)seed=seed*31+c.charCodeAt(0)|0;
 if(ZONE.small)[MW,MH]=ZONE.small,map=Array.from({length:MH},()=>Array(MW).fill(BASE[ZONE.kind]||'g'));KIND[ZONE.kind]();if(ZONE.small)stretchMap(id);if(outdoor(id)&&['town','route'].includes(ZONE.kind)&&!['parc','piste','plateau'].includes(id))dress(id);for(const[x,y,w,h]of ZONE.dig||[])rect(x,y,w,h,'c');for(const[x,y,w,h]of ZONE.eau||[])rect(x,y,w,h,'w');for(const[x,y]of ZONE.roc||[])map[y][x]='k';
 if(ZONE.kind==='gym')rect(ZONE.mid??5,MH-1,2,1,'i');
 const floor=c=>walk(c)?c:({cave:'c',sea:'s',gym:'i',room:'i',hall:'i'})[ZONE.kind]||'g';
 for(const[x,y,d]of ZONE.posts||[])for(const k of[-1,2])d==='v'?map[y][x+k]='b':map[y+k][x]='b';
 for(const b of BUILD){const m=TILE_MAP[buildingTile(b)];if(m?.door!==undefined){b.x=b.door[0]-m.door;b.w=Math.ceil(m.sw*PX/T)} // l'emprise suit le modèle
  rect(b.x,b.y,b.w,b.h,b.sea?'w':'g');const[x,y]=b.door;if(!b.sea)map[y+1][x]=floor(map[y+1][x])}
 for(const o of[...NPC,...THING]){if(/^nageu/.test(o.s)||o.k==='barrier'&&map[o.y][o.x]==='w')continue; // les nageurs restent dans l'eau, les barrières flottantes aussi
  map[o.y][o.x]=o.k==='pecheur'&&!o.tr?map[o.y][o.x]:floor(map[o.y][o.x]);if(o.k!=='deco'&&(!NPC.includes(o)||o.k!=='pecheur'))if(map[o.y+1]&&!(ZONE.grid&&o.y+2===MH)&&!walk(map[o.y+1][o.x]))map[o.y+1][o.x]=floor('x')}
 if(ZONE.kind==='cave')for(const w of ZONE.warps||[])for(const k of[-1,0,1])map[w.y][w.x+k]='c';
}
// Prépare une carte : le monde entier pour une zone extérieure, sinon l'intérieur demandé
function loadZone(id){if(outdoor(id)){S.rk=null;return enterWorld(id)}setRocks(id);genZone(id);WARPS=ZONE.warps||[];POSTS=ZONE.posts||[];markBuild();paintSeed=seed;plantTrees();bg=undefined;bg=paint();NPC=shownNpc(NPC)}
const thingAt=(x,y)=>THING.find(n=>x>=n.x&&x<n.x+(n.w||1)&&n.y===y&&!taken(n));
// Objet ramassé, arbuste coupé, créature partie ou barrière ouverte : ne bloque plus et ne s'affiche plus
const taken=o=>o.si&&!o.si()||(o.k==='barrier'?S.badges.length>=o.need:['chest','cut','boss','lost','rock','hole'].includes(o.k)&&!!S.f[o.id]);
const surfable=(x,y)=>map[y]?.[x]==='w'&&!!S.f.surf&&!seaRock(x,y);
function repaint(){if(!map)return;if(!bg){dropBlocks();plantTrees();return void(WORLDMAP.trees=TREES)}seed=paintSeed;plantTrees();bg=undefined;bg=paint()} // même tirage, avec les textures arrivées entre-temps
function blocked(x,y){return x<0||y<0||x>=MW||y>=MH||!walk(map[y][x])&&!surfable(x,y)||BUILD.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)||NPC.some(n=>n.x===x&&n.y===y)||!!thingAt(x,y)}
// Destination quand on sort de la carte ou qu'on pousse la porte d'une arène, sinon null
function exitAt(x,y){const b=BUILD.find(b=>b.to&&b.door[0]===x&&b.door[1]===y);if(b){if(b.lock>S.badges.length||b.shut?.())return null;const t=ZONES[b.to],[ex,ey]=t.entry||[5,dims(t)[1]-(t.kind==='room'?1:2)];return{z:b.to,x:ex,y:ey,d:1}}
 const wp=WARPS.find(w=>w.x===x&&w.y===y);if(wp?.need&&!S.f[wp.need])return null;if(wp)return{z:wp.z,x:wp.tx,y:wp.ty,d:wp.d};
 if(!bg)return null; // dans le monde, on passe d'une zone à l'autre en marchant
 if(y>=MH&&ZONE.exits&&!ZONE.exits.includes(x))return null;
 const d=y<0?'n':y>=MH?'s':x<0?'w':x>=MW?'e':null,l=d&&ZONE.links[d];if(!l)return null;if(l.z)return{...l,d:0};
 const t=ZONES[l],o=OPP[d],[w,h]=dims(t),v=d==='n'||d==='s',g=t.ex?.[o]??((v?w:h)>>1)-1,p=g+Math.max(0,Math.min(1,(v?x:y)-gate(d)));
 return{z:l,x:v?p:d==='e'?0:w-1,y:v?(d==='n'?h-1:0):p,d:{s:0,n:1,w:2,e:3}[d]}}
const weightOf=w=>w[5]??RARITY[w[3]],weigh=l=>l.reduce((a,w)=>a+weightOf(w),0);
// Toutes les zones où une espèce apparaît, avec sa vraie probabilité par rencontre
const TERRAIN={land:z=>({cave:'Grotte',room:'Étages'})[z.kind]||'Hautes herbes',water:()=>'Surf',old:()=>'Canne',good:()=>'Super Canne',super:()=>'Méga Canne'};
const habitats=id=>Object.entries(wildTable()).flatMap(([z,ts])=>Object.entries(ts).flatMap(([t,l])=>l.filter(w=>w[0]===id).map(w=>({when:WHEN[w[4]],zone:ZONES[z].name,where:TERRAIN[t](ZONES[z]),min:w[1],max:w[2],rarity:w[3],pct:100*weightOf(w)/weigh(l.filter(q=>comesOut(q,w[4]==='n',{p:'pluie',o:'orage',s:'neige',b:'brume'}[w[4]]||'clair')))}))));
/* Mode Aléatoire : toutes les espèces partout, mais aux niveaux prévus */
const anyId=(r=luck)=>1+(r()*DEX.length|0);
// Hasard à graine : dans une même partie, un dresseur garde la même équipe d'un essai à l'autre
const seeded=key=>{let h=S.seed|0;for(const c of key)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// Équipe d'un dresseur : [[numéro, niveau]…]. Au-dessus du niveau 30, 9 fois sur 10 l'espèce est à son dernier stade
const trainerTeam=(key,team)=>withDice(seeded('iv/'+key),()=>{const r=seeded(key);return team.map(([id,l,ms])=>{if(/^(timea|riv|ligue4)/.test(key))id=rivalPick(id);if(S.rand){id=anyId(r);if(l>30&&r()<.9)for(let e;e=EVO[id];)id=e[r()*e.length|0].to}
 const c=make(id,l);if(ms&&!S.rand){c.mv=ms.filter(k=>MOVES[k]);fullPP(c)}c.evs=STATS.map(()=>Math.max(0,Math.min(126,(l-25)*2.5|0)));c.hp=maxHp(c);return c})}); // passé le niveau 25, les créatures des dresseurs sont entraînées aussi, sinon les EV du joueur rendraient la fin trop facile
// Variante « par zone » (S.rand==='zones') : chaque zone tire sa liste au début de la partie et la garde. Les 151 espèces sont toutes quelque part, la plupart dans deux zones ou plus.
// Dans une liste, les formes de base sont les plus courantes, puis les évoluées, puis les créatures uniques. Ni l'heure ni la météo ne comptent
const POOL={land:['common','common','common','uncommon','uncommon','uncommon','rare','rare','veryRare','veryRare'],water:['common','uncommon','rare'],old:['common'],good:['common','uncommon'],super:['common','common','uncommon','rare']};
let pools=null;function zonePools(){if(pools?.seed===S.seed)return pools.t;const r=seeded('zones'),mix=l=>{for(let i=l.length;i>1;){const j=r()*i--|0;[l[i],l[j]]=[l[j],l[i]]}return l},all=()=>mix(DEX.map(c=>c.id)),t={},G=[];
 for(const z in WILD)for(const k in WILD[z])G.push({z,k,ids:[],lo:Math.min(...WILD[z][k].map(w=>w[1])),hi:Math.max(...WILD[z][k].map(w=>w[2]))});
 let deck=all();for(const g of mix(G.flatMap(g=>POOL[g.k].map(()=>g)))){if(!deck.length)deck=all();let i=deck.findIndex(id=>!g.ids.includes(id));if(i<0){deck=all();i=deck.findIndex(id=>!g.ids.includes(id))}g.ids.push(deck.splice(i,1)[0])}
 const rank=id=>id>=144&&id<=146||id>=150?2:EVO_FROM[id]?1:0;
 for(const g of G)(t[g.z]??={})[g.k]=g.ids.sort((a,b)=>rank(a)-rank(b)).map((id,i)=>[id,g.lo,g.hi,POOL[g.k][i]]);
 pools={seed:S.seed,t};return t}
const wildTable=()=>S.rand==='zones'?zonePools():WILD;
const RANDOM_TEXT='Apparition aléatoire (toutes zones)';
/* Sol piégé : flèches (d = direction) et dalles d'arrêt (d = -1), téléporteurs, ascenseur, portes fermées */
const brush=(x,c)=>(a,b,w,h,q=c)=>{x.fillStyle=q;x.fillRect(a,b,w,h)},spinPics={};
const spinArt=d=>spinPics[d]??=layer(32,32,x=>{const R=brush(x,'#c9ced6');R(1,1,30,30,d<0?'#8b94a3':'#5b6070');R(3,3,26,26,d<0?'#dfe3ea':'#f2c14e');if(d<0){R(9,9,14,14,'#8b94a3');R(12,12,8,8,'#dfe3ea');return}
 x.translate(16,16);x.rotate([Math.PI,0,-Math.PI/2,Math.PI/2][d]);x.fillStyle='#a8402f';x.fillRect(-3,-2,6,11);x.beginPath();x.moveTo(0,-11);x.lineTo(9,0);x.lineTo(-9,0);x.fill()});
const padArt=layer(32,32,x=>{const R=brush(x);R(3,3,26,26,'#4d4860');R(5,5,22,22,'#a77bd6');R(8,8,16,16,'#d9c2f0');R(11,11,10,10,'#8a52a8');R(14,14,4,4,'#fff')});
const liftArt=layer(32,32,x=>{const R=brush(x);R(0,0,32,32,'#3a3f4c');R(4,2,24,30,'#e8e2c8');R(4,26,24,6,'#8b94a3');R(8,6,16,2,'#c9b98a')});
const doorArt=lift=>layer(32,32,x=>{const R=brush(x);R(0,0,32,32,'#3a3f4c');R(2,2,13,30,'#aeb6c4');R(17,2,13,30,'#aeb6c4');R(2,2,13,3,'#d7dce5');R(17,2,13,3,'#d7dce5');R(15,2,2,30,'#1b1622');R(lift?13:22,14,lift?6:4,lift?5:7,lift?'#f2c14e':'#ee6b62')}),DOORS=[doorArt(0),doorArt(1)];
// Case fermée : art = dessin, run = ce qui se passe quand on la touche
const shutDoor=(x,y,lift,si,run)=>({k:'deco',x,y,art:DOORS[lift],si,run});
let SPIN=null; // direction de la glissade en cours
// Courant (flow) : il emporte tant qu'on est dessus, et lâche à la première case du bord
const inFlow=(x,y)=>{const f=ZONE.flow;return!!f&&x>=f.x&&x<f.x+f.w&&y>=f.y&&y<f.y+f.h};
const floorAt=(x,y)=>bg===null?undefined:ZONE.flow&&!ZONE.flow.calm()?inFlow(x,y)?ZONE.flow.d:-1:ZONE.spin?.find(s=>s[0]===x&&s[1]===y)?.[2];
function rollWild(terrain,z=ZONE.id){const all=wildTable()[z]?.[terrain];if(!all)return null;const l=all.filter(w=>comesOut(w,isNight(),skyNow()));return withDice(dice(`w/${z}/${terrain}`),()=>{let r=luck()*weigh(l);const w=l.find(w=>(r-=weightOf(w))<0)||l[0];return make(S.rand===true?anyId():w[0],w[1]+Math.floor(luck()*(w[2]-w[1]+1)),true)})}

// Couleurs et sols d'une zone, calculés une fois par dessin
const lookOf=z=>{const[G,G1,G2]=z.pal||GRASS,cave=z.kind==='cave',room=z.kind==='room',hall=z.kind==='hall',gym=z.kind==='gym'||room||hall,inside=cave||gym,base=floorTile(z);
 return{z,G,G1,G2,cave,room,hall,gym,col:z.col||'#7390ab',base,floored:inside&&tileOK(base),tint:cave?base==='floor'&&'#75697a':z.pal?.[0],walled:gym&&tileOK(z.wall||'wallGym')}};
const paint=()=>layer(MW*T,MH*T,x=>{
 if(picOK()){x.imageSmoothingEnabled=false;x.drawImage(SHEET[ZONE.pic.img],ZONE.pic.sx,ZONE.pic.sy,MW*16,MH*16,0,0,MW*T,MH*T);x.fillStyle='#17141f';x.fillRect(0,0,MW*T,10);
  // portes ouvertes de la Ligue : le sol de la pièce passe dessous
  if(ZONE.id==='ligue')for(let i=0;i<Math.min(4,S.run||0);i++)for(let k=0;k<3;k++)x.drawImage(SHEET.salles,96,(doorRow(i)+11)*16,16,16,6*T,(doorRow(i)+k)*T,T,T);return} // la bande blanche du haut est la marge de la planche
 paintCells(x,0,0,MW,MH)});
// Peint les cases de x0,y0 à x1,y1. Le travail s'arrête après chaque rangée (yield), pour pouvoir l'étaler sur plusieurs images (world.js)
const paintCells=(...a)=>{for(const _ of paintSteps(...a));};
function*paintSteps(x,x0,y0,x1,y1){const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a|0,b|0,w,h)},get=(i,j)=>map[j]?.[i]??'t',looks=new Map(),look=(i,j)=>{const z=zoneOf(i,j);return looks.get(z)||looks.set(z,lookOf(z)).get(z)};
 // 1. sol de base sous toutes les cases, légèrement teinté pour garder l'ambiance de chaque zone
 for(let j=y0;j<y1;yield,j++)for(let i=x0;i<x1;i++){const X=i*T,Y=j*T,q=look(i,j),{G,G1,G2,base,tint,cave}=q;
  // entre deux régions, les couleurs d'herbe se mélangent par petits carrés de 8 px
  const blend=bg===null&&!cave&&[[-3,-3],[3,-3],[-3,3],[3,3]].some(([a,b])=>look(i+a,j+b).G!==G),mix=f=>{for(let b=0;b<T;b+=8)for(let a=0;a<T;a+=8){const n=look(i+Math.round((hash(i*4+a/8,j*4+b/8)-.5)*6),j+Math.round((hash(j*4+b/8+50,i*4+a/8)-.5)*6));f(n.cave?q:n,X+a,Y+b)}};
  if(tile(x,base,X,Y+T)){const snowy=season()===3&&openAir();x.globalAlpha=snowy?.1:.35;if(blend)mix((n,a,b)=>n.tint&&R(n.tint,a,b,8,8));else if(tint)R(tint,X,Y,T,T);x.globalAlpha=1}
  else{if(blend)mix((n,a,b)=>R(n.G,a,b,8,8));else R(G,X,Y,T,T);for(let n=0;n<16;n++)R(n%2?G1:G2,X+rnd()*30,Y+rnd()*30,2,n%3?2:4)}}
 // 2. éléments (eau, arbres, hautes herbes et bâtiments sont dessinés à chaque image dans main.js)
 for(let j=y0;j<y1;yield,j++)for(let i=x0;i<x1;i++){const X=i*T,Y=j*T,c=map[j][i],{z,G,G1,cave,room,hall,gym,col,floored,walled}=look(i,j);
  if(c==='p'&&groundTile(x,pathTile(z),i,j)||c==='s'&&groundTile(x,'sand',i,j)||(c==='r'||cave&&c==='x')&&(rockWall(x,wallSet(z),c,i,j)||cliffTile(x,c,i,j)))continue;
  if(walled&&c==='x'){R('#17141f',X,Y,T,T);if(hall&&i&&i<MW-1&&j>1&&j<MH-1){R(col,X,Y,T,T);R('rgba(255,255,255,.35)',X,Y,T,5);R('rgba(0,0,0,.3)',X,Y+T-8,T,8)}continue}
  if(c==='f'&&(tileOK('flowers')||season()>=0)||c==='d'&&tileOK('dock')||c==='k'&&tileOK(rockTile(z))&&!gym&&(!cave||floored))continue; // dessinés dans main.js
  if(c==='l'){const m=z.rock?['#dcd0ba','#94816a','#66573f']:[['#a5e3b4','#a5e3b4','#d8cf92','#ffffff'][season()]||'#a5e3b4','#c39a62','#8a6236'];R(m[0],X,Y+13,T,4);R(m[1],X,Y+17,T,9);R(m[2],X,Y+26,T,4);for(let n=0;n<4;n++)R(m[2],X+2+n*8,Y+19,2,7);continue} // rebord
  if(c==='z'){R('rgba(30,60,50,.25)',X,Y+27,T,3);for(const y of[11,19])R('#f4e6c8',X,Y+y,T,4),R('#b08d63',X,Y+y+4,T,1);for(const a of[4,22])R('#8d6549',X+a-1,Y+6,8,23),R('#f4e6c8',X+a,Y+7,6,20);continue} // barrière
  if(c==='f'){for(let n=0;n<4;n++){const a=X+4+rnd()*22,b=Y+4+rnd()*20,q=['#fff3c4','#f7a6b4','#ffffff'][n%3];R('#5f9458',a+1,b+4,2,5);R(q,a-1,b,6,4);R(q,a+1,b-2,2,8);R('#e6a62e',a+1,b+1,2,2)}}
  if('swde'.includes(c)){R('#ecd9a6',X,Y,T,T);for(let n=0;n<14;n++)R(n%2?'#dcc48b':'#f8ebc4',X+rnd()*30,Y+rnd()*30,2,2)}
  if(c==='e'){R('rgba(84,178,200,.72)',X,Y,T,T);for(let n=0;n<4;n++)R('#bfe8e6',X+rnd()*22,Y+3+n*8,8,2)}
  if(c==='p'){R('#d9b98b',X,Y,T,T);for(let n=0;n<12;n++)R(n%2?'#c7a374':'#e9cfa4',X+rnd()*28,Y+rnd()*29,n%3?2:4,2);
   for(const[a,b]of[[0,-1],[0,1],[-1,0],[1,0]])if('gfkt'.includes(get(i+a,j+b))&&map[j+b]?.[i+a])for(let n=0;n<8;n++){const d=2+rnd()*4|0;a?R(G,a<0?X:X+T-d,Y+n*4,d,4):R(G,X+n*4,b<0?Y:Y+T-d,4,d)}}
  if(c==='h'&&!tileOK('tallGrass')&&season()<0)R(z.pal?G1:'#6f9a68',X,Y,T,T);
  if(!floored&&(c==='c'||cave&&c==='k')){R('#75697a',X,Y,T,T);for(let n=0;n<14;n++)R(n%2?'#685d6e':'#85798a',X+rnd()*28,Y+rnd()*29,n%3?2:5,2)}
  if(c==='i'||gym&&c==='k'){if(!floored)R((i+j)%2?'#e9e1d2':'#ddd3c1',X,Y,T,T);if(room?j===MH-1:hall?i>4&&i<8:i===(z.mid??5)||i===(z.mid??5)+1)R(col,X,Y,T,T),R('rgba(255,255,255,.18)',i===(hall||room?5:z.mid??5)?X:X+T-3,Y,3,T)}
  if(c==='x'){const open=get(i,j+1)!=='x'&&j+1<MH;R(gym?'#4a4456':'#3b3344',X,Y,T,T);if(!gym)for(let n=0;n<6;n++)R('#473e52',X+rnd()*26,Y+rnd()*28,5,3);if(open){R(gym?col:'#574c62',X,Y+8,T,24);R('rgba(255,255,255,.2)',X,Y+8,T,3);R('rgba(0,0,0,.25)',X,Y+28,T,4)}}
  if(c==='r'){R('#8d8172',X,Y,T,T);R('#a89b89',X,Y,T,10);for(let n=0;n<5;n++)R(n%2?'#786c5f':'#9d907f',X+rnd()*24,Y+10+rnd()*18,7,3);R('#6a5f54',X,Y+29,T,3)}
  if(c==='k'&&!tileOK(rockTile(z))){if(!cave&&!gym)R('#5f8f5c',X+4,Y+24,24,5);if(z.rock)R(G1,X+4,Y+24,24,5);R('#5b6070',X+5,Y+10,22,16);R(gym?col:'#8b929f',X+7,Y+8,17,14);R(gym?'rgba(255,255,255,.35)':'#b7bec6',X+9,Y+9,9,5)}
 }
 if(bg===null&&map===WORLDMAP?.map)for(const id in AT){const[a,b]=AT[id],[w,h]=dims(ZONES[id]);if(a<x1&&a+w>x0&&b<y1&&b+h>y0)stairs(x,ZONES[id],a,b)}else stairs(x);
 if(ZONE.spin&&bg!==null)for(const[a,b,d]of ZONE.spin)x.drawImage(spinArt(d),a*T,b*T);
 for(const w of WARPS){if(w.x<x0-1||w.x>x1||w.y<y0-1||w.y>y1)continue;if(w.pad){x.drawImage(padArt,w.x*T,w.y*T);continue}if(w.lift){x.drawImage(liftArt,w.x*T,w.y*T);continue}if(w.step){for(let n=0;n<4;n++)R(n%2?'#c9b8a0':'#8f7f8c',w.x*T+2,w.y*T+n*8,T-4,8),R('rgba(20,16,30,.3)',w.x*T+2,w.y*T+n*8+6,T-4,2);continue}const z=zoneOf(w.x,w.y);if(w.cave){R('#5a4d40',w.x*T-4,w.y*T-6,T+8,T+6);R('#1b1622',w.x*T+2,w.y*T,T-4,T);R('#33293d',w.x*T+2,w.y*T,T-4,4)}else if(z.kind==='cave'&&!tile(x,'stairs'+z.set+'L',w.x*T,w.y*T+T))for(let n=0;n<4;n++)R(n%2?'#c9b8a0':'#8f7f8c',w.x*T+2,w.y*T+n*8,T-4,8)}
 const{walled,room,col}=lookOf(ZONE);if(bg!==null&&walled){backWall(x);if(!room){R(col,T,2*T-8,(MW-2)*T,8);R('rgba(255,255,255,.3)',T,2*T-8,(MW-2)*T,2)}R('rgba(20,16,30,.22)',T,2*T,(MW-2)*T,6)}}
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
function charSprite(k,d,f,running,pose){let m=null;const col=[1,0,2][f];
 if(k==='motard'){const p=MOTARD;m={img:p.img,sx:p.sx+33*(col+(d%2?3:0)),sy:p.sy+(d>1?33:0),sw:p.s,sh:p.s};return inSheet(m)?m:null}
 const h=Object.hasOwn(HEROES,k)&&HEROES[k];
 if(h&&pose){m={img:h.img,sx:h[pose]+33*(pose==='velo'?col:f),sy:h.sy+d*33,sw:32,sh:32};if(inSheet(m))return m}
 if(h)m={img:h.img,sx:h.sx+(running?h.run:0)+col*17,sy:h.sy+d*33,sw:h.sw,sh:h.sh};
 else if(Object.hasOwn(PERSOS,k)){const[y,n]=PERSOS[k];m={img:'chars',sx:9+17*(n===3?d*3+col:d),sy:y,sw:16,sh:24}}
 return m&&inSheet(m)?m:null}
// Dessine un personnage dans la case X, Y (pixels), avec l'ancien dessin par code en repli
function drawPerson(x,n,d,f,X,Y,running,pose){ const m=charSprite(n.s||n.k,d,f,running,pose);x.imageSmoothingEnabled=false;
 if(m)x.drawImage(cut(m),X+(32-m.sw*PX)/2,Y+T-2-m.sh*PX,m.sw*PX,m.sh*PX);else x.drawImage(person(n.k,LOOK[n.k],d,f),X,Y-10)}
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

// Grands bâtiments dessinés par code : musée, grand magasin, manoirs, Ligue…
const bigCache={};
const bigArt=(w,h,{roof,wall,light})=>bigCache[[w,h,roof]]??=layer(w*T,h*T+16,x=>{const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},L=w*T,B=h*T+16,rh=Math.round(h*T*.36),D=(w>>1)*T;
 if(light){const m=L/2,top=62;for(let y=top;y<B;y+=4){const q=20+(y-top)/(B-top)*20|0,red=((y-top)/34|0)%2;R('#2b2838',m-q-3,y,q*2+6,4);R(red?roof:wall,m-q,y,q*2,4);R('rgba(0,0,0,.16)',m+q*.35|0,y,q*.65|0,4);R('rgba(255,255,255,.22)',m-q+3,y,5,4)} // fût à bandes
  R('#2b2838',m-28,top-6,56,10);R('#6b6880',m-26,top-4,52,5);R('#2b2838',m-19,24,38,34);R('#ffe58a',m-16,27,32,28);R('#fffbe0',m-9,31,18,18);R('#2b2838',m-2,27,3,28);R('#2b2838',m-24,18,48,8);R(roof,m-21,12,42,9);R(roof,m-13,5,26,8);R('#2b2838',m-3,0,6,6); // lanterne
  for(const y of[92,140])R('#2b2838',m-7,y,14,20),R('#8fd0e8',m-5,y+2,10,16),R('#e2f6ff',m-4,y+3,3,7);
  R('#2b2838',D-3,B-42,T+6,42);R('#7a5138',D,B-39,T,39);R('#a87350',D+3,B-36,11,34);R('#a87350',D+18,B-36,11,34);R('#f0ac2c',D+13,B-20,3,4);return}
 R('#2b2838',2,18,L-4,B-18);R(wall,5,rh,L-10,B-rh-4);R('rgba(0,0,0,.12)',5,B-16,L-10,12);
 R('#2b2838',0,2,L,rh);R(roof,3,5,L-6,rh-6);for(let y=11;y<rh-6;y+=8)R('rgba(255,255,255,.16)',3,y,L-6,2);R('rgba(255,255,255,.3)',3,5,L-6,3);R('rgba(0,0,0,.25)',3,rh-6,L-6,5);
 for(let y=rh+10;y<B-34;y+=32)for(let a=12;a<L-26;a+=32){if(y>B-76&&a>D-24&&a<D+T+4)continue;R('#2b2838',a,y,20,18);R('#8fd0e8',a+2,y+2,16,14);R('#e2f6ff',a+3,y+3,5,8)}
 R('#2b2838',D-6,B-46,T+12,46);R(roof,D-4,B-44,T+8,8);R('#dff3f7',D+1,B-34,14,34);R('#dff3f7',D+17,B-34,14,34);R('rgba(60,120,150,.35)',D+1,B-14,14,14);R('rgba(60,120,150,.35)',D+17,B-14,14,14)});

/* ---------- Carte Région : 20 x 16 cases, 16 px par case ---------- */
// . plaine, f forêt, ^ montagne, o récif, v terre volcanique, ~ mer. La position des lieux vient du champ g des zones
const REGION=[
'^^^^^^^^^^^^~...~~~~',
'^.^^^^^^^^^^...^^~~~',
'^.^.....^^......^.~~',
'^.^ff^^^^^^^...^^^.~',
'^^^ff.....^....^^..~',
'^..ff....f.........~',
'^.^..ff............~',
'^.........f..f....~~',
'~^^.....^^........~~',
'~~^.....~~~~~~~..~~~',
'~~~....~~~.~~~~...~~',
'~~~....~..f~~~~...~~',
'~~~~~~..........~~~~',
'~~~~~~~~~~~..~~~~~~~',
'~~~vvv~~~~o~~~~~~~~~',
'~~~~vv~~~~~~~~~~~~~~'];
const LAND={'.':['#8fcf7e','#7fc070'],f:['#4f9a5a','#3d8249'],'^':['#b59a72','#9c825c'],v:['#a8877c','#8d6d64'],o:['#7f7a8c','#65617a']};
// Tracés entre les lieux ; en mer, ils deviennent des pointillés
const TRACKS=[[4,11,4,2,13,2,13,8],[13,0,13,2],[13,0,15,0],[13,2,17,2,17,11,16,11],[16,12,16,11],[7,5,17,5],[13,8,17,8],[7,5,7,12,16,12],[11,12,11,11],[12,12,12,14,4,14,4,11],[4,7,1,7,1,1]];
// Lieu affiché pour une zone : elle-même, ou celle où mène sa sortie
const spotOf=(id,n=0)=>{const z=ZONES[id];if(!z||n>4)return null;if(z.at)return z.at;if(z.g)return id;const l=[...Object.values(z.links||{}),...(z.warps||[])];for(const e of l){const r=spotOf(typeof e==='string'?e:e.z,n+1);if(r)return r}return null};
// Ville (rouge), route ou chenal (jaune), autre lieu (violet)
const placeKind=id=>ZONES[id].kind==='town'?'town':ZONES[id].kind==='cave'||id==='parc'||id==='foret'?'cave':'route';
const regionMap=()=>layer(320,256,x=>{const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},at=(i,j)=>REGION[Math.max(0,Math.min(15,j))][Math.max(0,Math.min(19,i))],
  noise=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5;return v-Math.floor(v)};
 // côtes arrondies : la terre est interpolée entre les cases, puis coupée par pas de 4 px
 const ground=(a,b)=>{const u=(a+.5)/4-.5,v=(b+.5)/4-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,l=(p,q)=>at(p,q)==='~'?0:1;
  return l(i,j)*(1-f)*(1-g)+l(i+1,j)*f*(1-g)+l(i,j+1)*(1-f)*g+l(i+1,j+1)*f*g+(noise(a,b)-.5)*.12>.42};
 const kind=(a,b)=>{const i=a>>2,j=b>>2,c=at(i,j);if(c!=='~')return c;for(const[p,q]of[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,1],[1,-1],[-1,1]])if(at(i+p,j+q)!=='~')return at(i+p,j+q);return'.'};
 for(let b=0;b<64;b++)for(let a=0;a<80;a++){const X=a*4,Y=b*4;
  if(!ground(a,b)){const near=[[1,0],[-1,0],[0,1],[0,-1]].some(([p,q])=>ground(a+p,b+q));R(near?'#a9e0ea':ground(a+2,b)||ground(a-2,b)||ground(a,b+2)||ground(a,b-2)?'#6fbfda':'#4f9fcb',X,Y,4,4);if(!near&&noise(b,a)>.965)R('#86cfe4',X,Y+1,4,1);continue}
  const c=LAND[kind(a,b)];R(c[noise(a*3,b)>.7?1:0],X,Y,4,4);if(!ground(a,b+1))R('#e9d9a0',X,Y+2,4,2)}
 REGION.forEach((l,j)=>[...l].forEach((c,i)=>{const X=i*16,Y=j*16;
  if(c==='^'){for(let n=0;n<6;n++)R('#7d654a',X+7-n,Y+3+n*2,2+n*2,2);for(let n=1;n<6;n++)R('#cdb48c',X+7-n+1,Y+3+n*2,n,2);R('#fff',X+6,Y+3,4,3)}
  if(c==='f')for(const[a,b]of[[1,2],[8,1],[4,8],[11,9]])R('#2f6b3d',X+a,Y+b,5,5),R('#6bb56a',X+a+1,Y+b,2,2),R('#5d4334',X+a+2,Y+b+5,1,2);
  if(c==='v'&&i===4&&j===14){for(let n=0;n<4;n++)R('#5a3f3c',X+6-n,Y-7+n*2,4+n*2,2);R('#ee6b62',X+6,Y-8,4,2)}
  if(c==='o')R('#4d4860',X+4,Y+4,8,8),R('#1b1622',X+6,Y+7,4,5)}));
 for(const t of TRACKS)for(let n=0;n+3<t.length;n+=2){const[a,b,c,d]=t.slice(n,n+4),dx=Math.sign(c-a),dy=Math.sign(d-b),len=Math.max(Math.abs(c-a),Math.abs(d-b))*4;
  for(let k=0;k<=len;k++){const X=a*16+8+dx*k*4,Y=b*16+8+dy*k*4;if(ground(X>>2,Y>>2))R('#fff3d9',X-2,Y-2,4,4);else if(a===17||b===11&&c===12&&a===17)R('#8d6549',X-2,Y-2,4,4);else if(k%2)R('#e2f6ff',X-1,Y-1,3,3)}}
 for(const id in ZONES){const z=ZONES[id];if(!z.g)continue;const X=z.g[0]*16,Y=z.g[1]*16;
  if(z.kind==='town'){R('#2b2838',X+2,Y+2,12,12);R('#ee6b62',X+3,Y+3,10,10);R('#ffb3a6',X+3,Y+3,10,3)}
  else{const c=placeKind(id)==='cave'?['#a77bd6','#d9c2f0']:['#ffcf3f','#fff0b0'];R('#2b2838',X+3,Y+3,10,10);R(c[0],X+4,Y+4,8,8);R(c[1],X+4,Y+4,8,2)}}});
let regionBase=null;
const drawRegion=(cv,pick)=>{regionBase||=regionMap();const x=cv.getContext('2d'),box=(id,c)=>{const g=ZONES[id]?.g;if(!g)return;const X=g[0]*16,Y=g[1]*16;x.strokeStyle='#2b2838';x.lineWidth=4;x.strokeRect(X,Y,16,16);x.strokeStyle=c;x.lineWidth=2;x.strokeRect(X,Y,16,16)};
 x.drawImage(regionBase,0,0);if(pick)box(pick,'#fff');const me=spotOf(S.z),g=ZONES[me]?.g;if(g){box(me,'#ffdc6a');x.imageSmoothingEnabled=false;x.drawImage(person(S.hero,LOOK[S.hero],0,0),0,0,16,14,g[0]*16+1,g[1]*16-1,14,13)}};

/* ---------- Carnet : moyens d'obtention ---------- */
// [moyen, détail]. Les dons et les rencontres uniques sont lus directement sur la carte
const OTHER_WAYS={};
{const add=(id,...w)=>(OTHER_WAYS[id]??=[]).push(w),place=z=>ZONES[spotOf(z)]?.name??ZONES[z].name;
 for(const i of STARTERS)add(i,'Don','Au choix, au laboratoire de Bourg Palette · niv. 5');add(106,'Don','Maître du Dojo, '+ZONES.v4.name+' · niv. 30, au choix');add(107,'Don','Maître du Dojo, '+ZONES.v4.name+' · niv. 30, au choix');add(140,'Fossile','Fossile Dôme, au choix au Mont Sélénite, à réveiller à Cramois’Île');add(138,'Fossile','Fossile Nautile, au choix au Mont Sélénite, à réveiller à Cramois’Île');add(142,'Fossile','Vieil Ambre, au musée d’Argenta, à réveiller à Cramois’Île');add(151,'Don','Prof. Chen, quand les 150 autres sont apprivoisées');
 for(const z in ZONES){for(const n of ZONES[z].npc||[])if(n.gift)add(n.gift,'Don',`${n.n}, ${place(z)} · niv. ${n.gl||10}`);
  for(const o of ZONES[z].thing||[])if(o.k==='boss'&&!o.si)add(o.sp,'Rencontre unique',`${ZONES[z].name} · niv. ${o.l}`)}}
const ways=id=>{const e=EVO_FROM[id];return[...(e?[e.stone?['Pierre',`${ITEM[e.stone].n} sur le n° ${e.from}`]:['Évolution',`n° ${e.from} au niv. ${e.lv}`]]:[]),...OTHER_WAYS[id]||[]]};
// Résumé d'une ligne pour la liste du Carnet
const wayHint=id=>{if(S.rand===true)return RANDOM_TEXT;const h=[...new Set(habitats(id).map(z=>z.zone))],w=ways(id);return[...(h.length?[`Zone sauvage : ${h[0]}${h.length>1?` (+${h.length-1})`:''}`]:[]),...w.map(([k,t])=>k==='Évolution'?`Évolution niv. ${EVO_FROM[id].lv}`:k==='Pierre'?ITEM[EVO_FROM[id].stone].n:k)].filter((t,i,a)=>a.indexOf(t)===i).join(' · ')};
