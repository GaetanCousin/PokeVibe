// Monde continu : toutes les zones extérieures sont posées sur une seule grande carte, reliées par des chemins et entourées de forêt, de montagne ou de mer.
// Les intérieurs (maisons, arènes, grottes à l'écart) restent des cartes à part, chargées par loadZone.
/* Position du coin haut-gauche de chaque zone, en cases. Deux zones voisines se touchent, sauf si un chemin les relie */
const AT={cap:[6,-138],r25:[34,-138],
 v2:[-138,-110],r3:[-110,-108],mont1:[-74,-110],mont2:[-50,-110],r4:[-26,-108],v3:[4,-110],r9:[34,-108],r10:[64,-100],
 plateau:[-164,-116],foret:[-139,-84],r5:[6,-84],
 finale:[-164,-94],r23:[-165,-68],r2:[-136,-52],r16:[-83,-57],v6:[-59,-60],r7:[-23,-57],v4:[1,-62],r8:[35,-57],lav:[61,-60],
 r22:[-166,-22],v1:[-138,-24],piste:[-81,-35],r6:[6,-30],cote:[63,-32],
 r1:[-136,2],v5:[3,0],r11:[36,4],r13:[64,12],parc:[-34,8],
 village:[-139,32],r14:[60,34],r15:[28,44],v7:[-14,40],r18:[-56,42],
 ch21:[-139,54],volcan:[-141,78],chenal:[-70,60],ch19:[-14,70]};
const WX=176,WY=148,WW=277,WH=262,REEF_Y=AT.cote[1]+20+WY; // décalage vers des coordonnées positives, taille du monde, ligne de récifs
for(const id in AT)AT[id]=[AT[id][0]+WX,AT[id][1]+WY];
const outdoor=id=>Object.hasOwn(AT,id),toWorld=(id,x,y)=>outdoor(id)?[x+AT[id][0],y+AT[id][1]]:[x,y];
let WORLDMAP=null;
// Relief : bruit lissé, entre 0 et 1
const bump=(x,y,s,k=0)=>{const u=x/s,v=y/s,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,q=t=>t*t*(3-2*t),h=(a,b)=>hash(a+k*31,b+k*17);
 return(h(i,j)*(1-q(f))+h(i+1,j)*q(f))*(1-q(g))+(h(i,j+1)*(1-q(f))+h(i+1,j+1)*q(f))*q(g)};
// Anciennes places, pour retrouver sa position dans une partie d'avant le nouveau sud (version 3 du monde)
// Avant la Route 23 (version 5), la Route Victoire et le Plateau étaient 46 cases plus bas
const R23_UP=46;
const OLD_AT={r10:[64,-86],v5:[61,-60],v7:[0,0],parc:[-30,-31]};
// Terres du sud, de la Route 18 à la Route 13. Entre Carmin sur Mer et Parmanie s'ouvre une baie
const south=(x,y,n)=>x>-58+n&&x<94+n&&y>6+n*.5&&y<66+n*.6&&!(x>-3+n*.4&&x<57+n*.4&&y>23+n*.3&&y<41+n*.3);
// Mer, montagne ou forêt entre les zones (x, y comptés depuis le coin de Carmin sur Mer)
const LINE=[[-999,51],[-115,51],[-96,20],[-88,-30],[-54,-30],[-52,17],[0,27],[56,26],[61,-12],[62,-33],[999,-33]];
function biome(x,y){const n=(bump(x,y,7,1)-.5)*6;
 if(y<-111+n*.4&&x>-7+n)return'w';
 if(south(x,y,n))return bump(x,y,9,2)>.8?'r':'t';
 let i=1;while(x>LINE[i][0])i++;const[a,b]=LINE[i-1],[c,d]=LINE[i];if(y>b+(d-b)*(x-a)/(c-a)+n*.6)return'w';
 return y<-86+n||x<-140&&y<-22+n?'r':bump(x,y,9,2)>.8?'r':'t'}

function buildWorld(){const W={map:Array.from({length:WH},()=>Array(WW).fill('t')),build:[],npc:[],thing:[],warps:[],posts:[]},ids=Object.keys(AT),box=ids.map(id=>[...AT[id],...dims(ZONES[id])]);
 // 1. terrain de remplissage et région de chaque case (la zone la plus proche)
 W.region=Array.from({length:WH},()=>new Uint8Array(WW));W.fill=Array.from({length:WH},()=>new Uint8Array(WW));
 for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){let best=1e9,r=0;for(let n=0;n<box.length;n++){const[a,b,w,h]=box[n],dx=x<a?a-x:x>=a+w?x-a-w+1:0,dy=y<b?b-y:y>=b+h?y-b-h+1:0,d=dx*dx+dy*dy;if(d<best){best=d;r=n;if(!d)break}}
  W.region[y][x]=r;if(best){W.fill[y][x]=best>9?2:1;W.map[y][x]=biome(x-WX,y-WY)}}
 // 2. les zones elles-mêmes
 for(const id of ids){genZone(id);const[ox,oy]=AT[id],put=o=>({...o,x:o.x+ox,y:o.y+oy,...o.k==='rock'&&{x0:o.x0+ox,y0:o.y0+oy,area:[o.area[0]+ox,o.area[1]+oy,o.area[2]+ox,o.area[3]+oy]}});map.forEach((l,y)=>l.forEach((c,x)=>W.map[y+oy][x+ox]=c));
  W.build.push(...BUILD.map(b=>({...put(b),door:[b.door[0]+ox,b.door[1]+oy]})));W.npc.push(...NPC.map(put));W.thing.push(...THING.map(put));
  W.warps.push(...(ZONE.warps||[]).map(put));W.posts.push(...(ZONE.posts||[]).map(([x,y,d])=>[x+ox,y+oy,d]))}
 // 3. chemins entre les sorties : plus court trajet hors des zones, avec le moins de virages possible
 const mouthOf=(id,d)=>{ZONE=ZONES[id];[MW,MH]=dims(ZONE);const[x,y]=mouth(d);return toWorld(id,x,y)},links=[[mouthOf('parc','s'),toWorld('v7',2,0)]],trail=[];
 for(const id of ids)for(const d of['n','e'])for(const[a,b,k]of[[id,ZONES[id].links[d],d]])if(typeof b==='string'&&![a,b].some(z=>['ch21','chenal','ch19'].includes(z)))links.push([mouthOf(a,k),mouthOf(b,OPP[k])]);
 for(const[p,q]of links){const inMouth=(x,y)=>[p,q].some(([a,b])=>x>=a&&x<a+2&&y>=b&&y<b+2),free=(x,y)=>x>3&&y>3&&x<WW-5&&y<WH-5&&[[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>W.fill[y+b][x+a]||inMouth(x+a,y+b));
  const key=(x,y,d)=>(y*WW+x)*4+d,cost=new Map(),from=new Map(),heap=[[]],D=[[0,1],[0,-1],[-1,0],[1,0]];let end=null;
  const add=(x,y,d,c,f)=>{const k=key(x,y,d);if(c<(cost.get(k)??1e9)){cost.set(k,c);from.set(k,f);(heap[c]??=[]).push([x,y,d])}};for(let d=0;d<4;d++)add(...p,d,0,null);
  for(let c=0;c<heap.length&&!end;c++)for(const[x,y,d]of heap[c]||[]){if(cost.get(key(x,y,d))!==c)continue;if(x===q[0]&&y===q[1]){end=key(x,y,d);break}
   D.forEach(([a,b],e)=>{if(free(x+a,y+b))add(x+a,y+b,e,c+1+(e===d?0:4)+(W.fill[y+b][x+a]===2?0:1),key(x,y,d))})}
  if(end===null){console.warn('Chemin introuvable',p,q);continue}
  for(let k=end;k!==null;k=from.get(k)){const n=k>>2,x=n%WW,y=n/WW|0;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])if(W.fill[y+b][x+a]){W.map[y+b][x+a]=biome(x+a-WX,y+b-WY)==='w'?'d':'p';trail.push([x+a,y+b])}}}
 // 4. bas-côtés herbeux, plages, clairières. Rien près de la ligne de récifs, qui doit rester fermée
 const near=(x,y,r,s)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(s.includes(W.map[y+b]?.[x+a]))return true;return false},reef=(y,x)=>Math.abs(y-REEF_Y)<2||x>=WX+61&&x<WX+90&&y>=WY+7&&y<WY+12; // et le bois qui empêche de passer de la Route 11 à la Route 13 par la plage
 for(const[x,y]of trail)if(W.map[y][x]==='p')for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if(W.fill[y+b][x+a]&&'tr'.includes(W.map[y+b][x+a])&&!reef(y+b,x+a)&&hash(x+a,y+b)<(Math.max(Math.abs(a),Math.abs(b))>1?.12:.9))W.map[y+b][x+a]=bump(x+a,y+b,5,3)>.62?'h':hash(x+a+9,y+b)<.12?'f':'g';
 const sand=[];for(let y=1;y<WH-1;y++)for(let x=1;x<WW-1;x++)if(W.fill[y][x]&&'trgfh'.includes(W.map[y][x])&&!reef(y,x)&&near(x,y,bump(x,y,6,4)>.5?2:1,'w'))sand.push([x,y]);for(const[x,y]of sand)W.map[y][x]='s';
 for(let y=6;y<WH-6;y++)for(let x=6;x<WW-6;x++)if(W.fill[y][x]===2&&W.map[y][x]==='t'&&bump(x,y,8,5)>.8&&!near(x,y,3,'wspdc')&&W.fill[y-4][x]&&W.fill[y+4][x]&&W.fill[y][x-4]&&W.fill[y][x+4])W.map[y][x]=hash(x,y)<.15?'f':'g';
 // 5. décor du remplissage : couleur d'herbe de la région, jamais celle d'une grotte
 W.ids=ids;W.styles=ids.map(id=>({kind:'route',pal:ZONES[id].kind==='cave'?ROCKY:ZONES[id].pal,rock:1}));return W}
// Zone dont dépend l'apparence d'une case
const zoneOf=(i,j)=>{const W=WORLDMAP;if(!W||map!==W.map)return ZONE;const r=W.region[j]?.[i];return r===undefined?ZONE:W.fill[j][i]?W.styles[r]:ZONES[W.ids[r]]};
const regionAt=(x,y)=>WORLDMAP.ids[WORLDMAP.region[y][x]];
// Rochers du monde : ils reprennent leur place dès qu'on change de zone
const homeRocks=()=>{for(const o of WORLDMAP.thing)if(o.k==='rock'){o.x=o.x0;o.y=o.y0;o.from=null}};
function enterWorld(id){const W=WORLDMAP??=buildWorld();ZONE=ZONES[id];ZONE.id=id;[MW,MH]=[WW,WH];map=W.map;homeRocks();BUILD=W.build;penNpc(W.npc);NPC=shownNpc(W.npc);THING=W.thing;WARPS=W.warps;POSTS=W.posts;markBuild();if(!W.trees){plantTrees();W.trees=TREES}TREES=W.trees;bg=null}

/* Sol peint par blocs de 16 cases, gardés en mémoire autour du joueur */
const BLOCK=16,blocks=new Map();
function block(a,b){const k=a+','+b;let c=blocks.get(k);if(c)blocks.delete(k);else{seed=a*7919+b*104729+71|0;c=layer(BLOCK*T,BLOCK*T,x=>{x.translate(-a*BLOCK*T,-b*BLOCK*T);paintCells(x,a*BLOCK,b*BLOCK,Math.min(WW,(a+1)*BLOCK),Math.min(WH,(b+1)*BLOCK))})}
 blocks.set(k,c);if(blocks.size>40)blocks.delete(blocks.keys().next().value);return c}
// Dessine le sol visible, puis prépare au plus un bloc voisin par image : on ne voit jamais de chargement
let shownSeason=-1;
function drawGround(x,X,Y,W,H){if(bg)return void x.drawImage(bg,0,0);if(shownSeason!==season()){shownSeason=season();blocks.clear()}const S=BLOCK*T,a0=Math.floor(X/S),a1=Math.floor((X+W-1)/S),b0=Math.floor(Y/S),b1=Math.floor((Y+H-1)/S),ok=(a,b)=>a>=0&&b>=0&&a*BLOCK<WW&&b*BLOCK<WH;
 for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++)if(ok(a,b))x.drawImage(block(a,b),a*S,b*S);
 for(let b=b0-1;b<=b1+1;b++)for(let a=a0-1;a<=a1+1;a++)if(ok(a,b)&&!blocks.has(a+','+b)){block(a,b);return}}
