// Villes à la bonne taille : on écarte leurs quartiers en doublant des colonnes et des lignes sans bâtiment
/* Chaque ville reste dessinée sur son petit plan (map.js). GROW : [dernière case avant l'élargissement, cases ajoutées]. Tout ce qui s'y trouve ou y mène est déplacé d'autant, une seule fois, au chargement */
const GROW={v1:{x:[[8,3],[15,3]],y:[[9,2],[16,1],[23,1]]},v2:{x:[[12,3],[24,6]],y:[[2,1],[16,2],[22,1]]},v3:{x:[[12,3],[15,3]],y:[[5,2],[14,1],[21,1]]},v4:{x:[],y:[]},
 v5:{x:[[13,2],[17,2]],y:[]},v6:{x:[[3,1],[12,2],[23,3]],y:[[11,1],[16,1]]},v7:{x:[],y:[]},
 // un nombre négatif retire des cases
 lav:{x:[[16,-2],[25,-2]],y:[[14,-1],[22,-2]]},volcan:{x:[],y:[[4,-1],[14,-1],[20,-1]]}};
const grown=(z,k,v)=>GROW[z][k].reduce((s,[c,n])=>s+(v>c?Math.max(n,c-v):0),v);
function stretchMap(z){const ext=(l,k,f)=>l.flatMap((v,i)=>{const n=GROW[z][k].find(([c])=>c===i)?.[1]||0;if(GROW[z][k].some(([c,q])=>q<0&&i>c&&i<=c-q))return[];return[v,...Array.from({length:Math.max(0,n)},()=>f(v))]}),lawn=c=>'fk'.includes(c)?'g':c;
 map=ext(map.map(r=>ext(r,'x',lawn)),'y',r=>r.map(lawn));[MH,MW]=[map.length,map[0].length];
 for(let y=3;y<MH-3;y++)for(let x=3;x<MW-3;x++)if(map[y][x]==='g'&&hash(x+5,y+9)<.035)map[y][x]='f';}
/* Garniture des villes et des routes : vergers, jardins, mares, bosquets, rochers, posés sur les pelouses nues.
   Un motif garde toujours une case libre tout autour : on peut donc en faire le tour, et rien ne se retrouve enfermé. Les plus grands passent d'abord */
const GARDEN=[['yyyyyyy','yfffffy','yfffffy','yyy.yyy'],['zzzzzz','fttfft','fttfft','ffffff'],['.wwww.','wwwwww','wwwwww','.wwww.'],['zzzzz','fffff','fffff'],['tt..tt','tt..tt','......','ffffff'],['tttttt','tttttt'],['yyyyy','yfffy','yy.yy'],['tt.tt','tt.tt'],['ffff','fttf','fttf'],['zzzz','ffff'],['tttt','tttt'],['yyyy'],['fff','fff'],['tt','tt'],['tt']],
 WILDS=[['ttttttt','ttttttt','.tttt..'],['..tttt','tttttt','tttt..'],['tttttt','tttttt'],['tttt','tttt','tttt'],['fffff','fttff','fttff'],['tttt','tttt'],['tt.tt','tt.tt'],['yyyyy'],['ffff','ffff'],['tt','tt','tt'],['tt','tt'],['tt']],
 CRAGS=[['rrrrrr','rrrrrr'],['rrrr','rrrr'],['tttt','tttt'],['k.k','.kk'],['kk','kk'],['ffff','ffff'],['tt','tt'],['kk'],['k']];
function dress(id){const town=ZONE.kind==='town',l=town?GARDEN:ZONE.rock?CRAGS:WILDS,goal=town?.33:.24,rd=(k=>()=>hash(k=k*13+7|0,MW*3+MH))([...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,11));
 const near=town?2:1,busy=(x,y)=>BUILD.some(b=>x>=b.x-1&&x<b.x+b.w+1&&y>=b.y-2&&y<b.y+b.h+2)||[...NPC,...THING].some(o=>Math.abs(o.x-x)<=near&&Math.abs(o.y-y)<=near)||(ZONE.warps||[]).some(o=>Math.abs(o.x-x)<=3&&Math.abs(o.y-y)<=3);
 const open=c=>c!==undefined&&'gfphs'.includes(c),fits=(s,x,y)=>{const w=s[0].length,h=s.length;for(let b=-1;b<=h;b++)for(let a=-1;a<=w;a++){const c=map[y+b]?.[x+a],in_=a>=0&&b>=0&&a<w&&b<h;if(in_?c!=='g'&&c!=='f'||busy(x+a,y+b):!open(c))return false}return true};
 let pond=map.some(r=>r.includes('w'));const bare=()=>map.flat().filter(c=>c==='g').length/(MW*MH),put=(s,most)=>{const wet=s.join('').includes('w');for(let n=0;n<most;n++){if(wet&&pond||bare()<goal)return;const l=[];for(let y=2;y<MH-1-s.length;y++)for(let x=2;x<MW-1-s[0].length;x++)if(fits(s,x,y))l.push([x,y]);if(!l.length)return;const[x,y]=l[rd()*l.length|0];if(wet)pond=true;s.forEach((r,b)=>[...r].forEach((c,a)=>{if(c!=='.')map[y+b][x+a]=c}))}};
 for(const s of l)put(s,s.length*s[0].length>9?town?1:3:town?2:6);for(const s of l.slice(-5))put(s,town?4:6)}
for(const z in GROW){const Z=ZONES[z],X=v=>grown(z,'x',v),Y=v=>grown(z,'y',v),[w,h]=Z.size;Z.small=Z.size;Z.size=[X(w-1)+1,Y(h-1)+1];
 const ex={};for(const d in Z.links){const v=d==='n'||d==='s',g=Z.ex?.[d]??((v?w:h)>>1)-1;ex[d]=v?X(g):Y(g)}Z.ex=ex;
 for(const o of[...Z.npc||[],...Z.thing||[],...Z.warps||[]]){o.x=X(o.x);o.y=Y(o.y)}
 for(const b of Z.build||[]){const[a,c]=b.door;b.x+=X(a)-a;b.y+=Y(c)-c;b.door=[X(a),Y(c)]}
 if(Z.posts)Z.posts=Z.posts.map(([x,y,d])=>[X(x),Y(y),d]);
 for(const q in ZONES){for(const l of Object.values(ZONES[q].links||{}))if(l?.z===z){l.x=X(l.x);l.y=Y(l.y)}for(const l of ZONES[q].warps||[])if(l.z===z){l.tx=X(l.tx);l.ty=Y(l.ty)}}
 for(const r of RIVAL)if(r.zone===z){const[x,y,a,b]=r.at;r.at=[X(x),Y(y),X(x+a-1)-X(x)+1,Y(y+b-1)-Y(y)+1]}}
