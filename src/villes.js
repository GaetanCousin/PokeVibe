// Villes à la bonne taille : on écarte leurs quartiers en doublant des colonnes et des lignes sans bâtiment
/* Chaque ville reste dessinée sur son petit plan (map.js). GROW : [dernière case avant l'élargissement, cases ajoutées]. Tout ce qui s'y trouve ou y mène est déplacé d'autant, une seule fois, au chargement */
const GROW={v1:{x:[[11,6],[15,6]],y:[[9,4],[16,3],[23,3]]},v2:{x:[[12,6],[24,6]],y:[[2,3],[16,4],[22,3]]},v3:{x:[[12,6],[15,6]],y:[[5,4],[14,3],[21,3]]},v4:{x:[[15,3],[18,3]],y:[[12,2],[25,2]]},
 v5:{x:[[13,5],[17,5]],y:[[10,2]]},v6:{x:[[3,4],[12,5],[23,5]],y:[[11,4],[16,4]]},v7:{x:[[13,4]],y:[[5,2],[16,4]]}};
const grown=(z,k,v)=>GROW[z][k].reduce((s,[c,n])=>s+(v>c?n:0),v);
function stretchMap(z){const ext=(l,k,f)=>l.flatMap((v,i)=>{const n=GROW[z][k].find(([c])=>c===i)?.[1]||0;return[v,...Array.from({length:n},()=>f(v))]}),lawn=c=>'fk'.includes(c)?'g':c;
 map=ext(map.map(r=>ext(r,'x',lawn)),'y',r=>r.map(lawn));[MH,MW]=[map.length,map[0].length];
 for(let y=3;y<MH-3;y++)for(let x=3;x<MW-3;x++)if(map[y][x]==='g'&&hash(x+5,y+9)<.035)map[y][x]='f';
 // Bosquets et parterres : au milieu d'une pelouse libre, toujours avec une case pour en faire le tour
 const busy=(x,y)=>BUILD.some(b=>x>=b.x-2&&x<b.x+b.w+2&&y>=b.y-3&&y<b.y+b.h+2)||[...NPC,...THING].some(o=>Math.abs(o.x-x)<2&&Math.abs(o.y-y)<2);
 for(let i=0,n=0;i<900&&n<11;i++){const w=n%3===2?4:2+(rnd()*3|0),h=n%3===2?2:2+(rnd()*2|0),x=3+rnd()*(MW-6-w)|0,y=3+rnd()*(MH-6-h)|0;let free=true;for(let b=-1;b<=h&&free;b++)for(let a=-1;a<=w;a++)if(!'gf'.includes(map[y+b]?.[x+a])||busy(x+a,y+b)){free=false;break}
  if(free){rect(x,y,w,h,n%3===2?'f':'t');n++}}}
for(const z in GROW){const Z=ZONES[z],X=v=>grown(z,'x',v),Y=v=>grown(z,'y',v),[w,h]=Z.size;Z.small=Z.size;Z.size=[X(w-1)+1,Y(h-1)+1];
 const ex={};for(const d in Z.links){const v=d==='n'||d==='s',g=Z.ex?.[d]??((v?w:h)>>1)-1;ex[d]=v?X(g):Y(g)}Z.ex=ex;
 for(const o of[...Z.npc||[],...Z.thing||[],...Z.warps||[]]){o.x=X(o.x);o.y=Y(o.y)}
 for(const b of Z.build||[]){const[a,c]=b.door;b.x+=X(a)-a;b.y+=Y(c)-c;b.door=[X(a),Y(c)]}
 if(Z.posts)Z.posts=Z.posts.map(([x,y,d])=>[X(x),Y(y),d]);
 for(const q in ZONES){for(const l of Object.values(ZONES[q].links||{}))if(l?.z===z){l.x=X(l.x);l.y=Y(l.y)}for(const l of ZONES[q].warps||[])if(l.z===z){l.tx=X(l.tx);l.ty=Y(l.ty)}}
 for(const r of RIVAL)if(r.zone===z){const[x,y,a,b]=r.at;r.at=[X(x),Y(y),X(x+a-1)-X(x)+1,Y(y+b-1)-Y(y)+1]}}
