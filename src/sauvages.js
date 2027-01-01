// Créatures visibles dans les hautes herbes : elles s'y promènent, et le combat commence quand on en touche une
/* Réglage S.roam (Options). Dehors seulement : grottes, surf et cannes gardent les rencontres d'avant. Rien n'est enregistré : elles réapparaissent autour du joueur
   Une entrée de HERD : { c créature, x, y, d direction, from déplacement en cours, next heure du prochain pas, born apparition, shade ombre } */
const HERD=[],HERD_MAX=4,HERD_FAR=13;let herdNext=0;
const roamOn=()=>S.roam!==false&&bg===null&&S.team.length>0;
const herdAt=(x,y)=>HERD.find(r=>r.x===x&&r.y===y);
const herdCell=(x,y)=>map[y]?.[x]==='h'&&regionAt(x,y)===S.z&&!thingAt(x,y)&&!NPC.some(n=>n.x===x&&n.y===y)&&!herdAt(x,y);
/* ---------- Caractères ----------
   Fixés par espèce : agressif (fonce sur toi), peureux (s'enfuit puis disparaît), calme pour toutes les autres.
   Les espèces rares dans la zone ne se montrent pas : une ombre au sol, qui file quand elle t'entend. Le Radar à Ombres (S.f.radar) les repère de loin
   r.st : état (rien, 'alert', 'run' course ou fuite, 'gone' disparition). r.until : fin de l'état. r.dash : cases de fuite restantes d'une ombre, r.tired : ses fuites déjà faites */
const FIERCE=new Set([15,20,22,23,24,33,34,51,56,57,58,59,62,66,67,68,88,89,95,99,105,106,107,109,110,111,112,115,123,125,126,127,128,130,142]);
const SHY=new Set([25,26,27,29,35,36,37,39,40,43,46,50,63,64,77,78,84,98,102,113,122,129,133]);
const HERD_SEE=4,SHADE_NEAR=2,SHADE_RADAR=6,SHADE_DASHES=3;let herdLast=0,herdRest=0;
const shadeSort=c=>{const w=(wildTable()[S.z]?.land||[]).filter(w=>w[0]===c.id);return S.rand===true||!w.length?CATCH[c.id-1]<=45:w.every(w=>w[3]==='rare'||w[3]==='veryRare')};
const temper=c=>{const top=S.team.find(c=>c.hp>0)?.l||0;return FIERCE.has(c.id)&&top<c.l+10?'fierce':SHY.has(c.id)&&!c.shiny?'shy':''};
const herdDist=(x,y)=>Math.abs(x-S.x)+Math.abs(y-S.y),inGrass=()=>map[S.y]?.[S.x]==='h';
// Voit le joueur : à 4 cases, devant ou sur les côtés, jamais dans son dos
const herdSees=(r,far=HERD_SEE)=>{const a=S.x-r.x,b=S.y-r.y,ahead=a*DIR[r.d][0]+b*DIR[r.d][1],side=Math.abs(a)+Math.abs(b)-Math.abs(ahead);return herdDist(r.x,r.y)<=far&&(ahead>=0||side>-ahead)};
const nearShade=()=>HERD.filter(r=>r.shade).sort((a,b)=>herdDist(a.x,a.y)-herdDist(b.x,b.y))[0];
function herdSpawn(t){const l=[];for(let y=S.y-9;y<=S.y+9;y++)for(let x=S.x-9;x<=S.x+9;x++)if(herdDist(x,y)>2&&herdCell(x,y))l.push([x,y]);
 if(HERD.length>=Math.min(HERD_MAX,Math.ceil(l.length/8)))return;const c=rollWild('land');if(!c||repels(c))return;const shade=shadeSort(c),ok=l.filter(([x,y])=>(!shade||herdDist(x,y)>4)&&HERD.every(r=>Math.abs(r.x-x)+Math.abs(r.y-y)>2)),[x,y]=pick(ok.length?ok:l);
 HERD.push({c,x,y,d:Math.random()*4|0,next:t+500+Math.random()*1500,born:t,shade,tired:0});if(shade){if(S.f.radar)son('quete',520,.12)}else if(c.shiny)son('quete',1180,.2)}
// Distance à pied, dans l'herbe, de chaque case jusqu'au joueur
function herdTrail(){const m=new Map([[S.x+','+S.y,0]]),q=[[S.x,S.y]];for(let i=0;i<q.length&&i<260;i++){const[x,y]=q[i],n=m.get(x+','+y);for(const[a,b]of DIR){const X=x+a,Y=y+b,k=X+','+Y;if(!m.has(k)&&map[Y]?.[X]==='h'&&regionAt(X,Y)===S.z&&!thingAt(X,Y)&&!NPC.some(n=>n.x===X&&n.y===Y)){m.set(k,n+1);q.push([X,Y])}}}return m}
const herdGo=(r,d,t,ms)=>{r.d=d;r.from={x:r.x,y:r.y,t,ms};r.x+=DIR[d][0];r.y+=DIR[d][1];r.next=t+ms};
const herdFree=r=>[0,1,2,3].filter(d=>{const x=r.x+DIR[d][0],y=r.y+DIR[d][1];return herdCell(x,y)&&!(x===S.x&&y===S.y)});
// Fuite : la case la plus loin du joueur, en gardant des issues. Renvoie faux si elle est coincée
function herdFlee(r,t,ms){const now=herdDist(r.x,r.y),o=herdFree(r).map(d=>{const x=r.x+DIR[d][0],y=r.y+DIR[d][1];return[d,herdDist(x,y)+.3*DIR.filter(([a,b])=>herdCell(x+a,y+b)).length+(d===r.d?.2:0),herdDist(x,y)]}).filter(q=>q[2]>=now).sort((a,b)=>b[1]-a[1])[0];if(!o)return false;herdGo(r,o[0],t,ms);return true}
// À chaque image, pendant qu'on marche. t : heure de l'écran
function herdTick(t){if(!roamOn()){HERD.length=0;return}const fast=boost();
 // Retour d'un combat, d'un dialogue ou d'un menu : trois secondes de répit
 if(t-herdLast>400){herdRest=t+3000;for(const r of HERD)if(r.st!=='gone')r.st=null}herdLast=t;
 for(let i=HERD.length;i--;){const r=HERD[i];if(Math.abs(r.x-S.x)>HERD_FAR||Math.abs(r.y-S.y)>HERD_FAR||repels(r.c)||r.st==='gone'&&t>r.until)HERD.splice(i,1)}
 if(t>herdNext){herdNext=t+(HERD.length<2?250:1600);herdSpawn(t)}
 let trail=null;const calmNow=t<herdRest;
 for(const r of HERD){if(r.from&&t-r.from.t>=r.from.ms)r.from=null;if(r.st==='gone')continue;const kind=r.shade?'':temper(r.c),here=r.x===S.x&&r.y===S.y;
  // Un agressif vient d'arriver sur la case du joueur
  if(here){if(r.st==='run'&&kind==='fierce'&&!r.from&&!mv&&mode==='world'){const q=herdHit();if(q)void wildFight(q.c,'h',q.how);return}continue}
  if(!r.st&&!calmNow&&t-r.born>600&&!r.from){
   if(kind==='fierce'&&inGrass()&&!HERD.some(q=>q.st&&temper(q.c)==='fierce')&&herdSees(r)&&(trail??=herdTrail()).get(r.x+','+r.y)<=7||kind==='shy'&&herdSees(r)){r.st='alert';r.until=t+450;r.mood=t;son(kind==='shy'?'onglet':'alerte',kind==='shy'?900:330,.09)}
   else if(r.shade&&!r.dash&&r.tired<SHADE_DASHES&&t>(r.wait||0)&&(mv&&(run||biking())?herdDist(r.x,r.y)<=HERD_SEE:herdSees(r,SHADE_NEAR)&&Math.random()<.035)){r.dash=4;r.tired++}}
  if(r.st==='alert'){if(t<r.until)continue;r.st='run';r.until=t+(kind==='shy'?4500:5000)/Math.sqrt(fast);r.next=t}
  if(r.st==='run'){
   if(kind==='shy'){if(t>r.until&&!r.from){r.st='gone';r.until=t+450;r.left=t;continue}if(t>=r.next&&!r.from&&!herdFlee(r,t,165/fast))r.next=t+120;continue}
   if(kind!=='fierce'||t>r.until||!inGrass()){r.st=null;r.next=t+900;continue}
   if(t<r.next||r.from)continue;const m=trail??=herdTrail(),n=m.get(r.x+','+r.y),d=[0,1,2,3].filter(d=>{const x=r.x+DIR[d][0],y=r.y+DIR[d][1];return m.get(x+','+y)===n-1&&!herdAt(x,y)});if(n===undefined||!d.length){r.next=t+150;continue}herdGo(r,d.includes(r.d)?r.d:pick(d),t,185/fast);continue}
  if(r.dash){if(t<r.next||r.from)continue;if(!herdFlee(r,t,115/fast)||!--r.dash){r.dash=0;r.wait=t+1400/fast;r.next=t+1400}continue}
  if(r.from||t<r.next)continue;r.next=t+700+Math.random()*2200;const o=herdFree(r);if(!o.length)continue;
  const d=o.includes(r.d)&&Math.random()<.45?r.d:pick(o),n=r.next;herdGo(r,d,t,430);r.next=n}}
// Créature touchée : elle quitte la carte. how : arrivée particulière, et off si un peureux est pris par surprise (il perd son premier tour)
function herdHit(){const i=HERD.findIndex(r=>r.x===S.x&&r.y===S.y&&r.st!=='gone');if(i<0)return null;const[r]=HERD.splice(i,1),kind=r.shade?'':temper(r.c);
 return{c:r.c,how:r.shade?{arrive:'surgit de l’ombre'}:kind==='fierce'&&r.st==='run'?{arrive:'te fonce dessus'}:kind==='shy'&&!r.st&&r.d===S.d?{arrive:'sursaute',off:true}:{}}}
// Première ombre croisée sans radar : on apprend où en trouver un
function shadeHint(){if(S.f.radar||S.f.vuombre)return null;const r=nearShade();if(!r||herdDist(r.x,r.y)>SHADE_NEAR)return null;S.f.vuombre=1;save();return dialog(['Une ombre glisse sous les hautes herbes… Quelque chose de rare s’y cache !','Elle file dès qu’elle t’entend courir. Approche en marchant.','À Argenta, devant le musée, un chercheur étudie ces ombres.'])}
QACT.radar=n=>S.badges.length||S.f.radar?give(n,'radar',['Le Badge Roche ! Tu sais te défendre. Alors écoute : les Pokémon rares ne se montrent pas. Ils se cachent sous l’herbe, comme une ombre.','Mon radar t’indique leur direction dans les hautes herbes. Plus il y a d’ondes, plus tu es près.','Tu reçois le Radar à Ombres !'],'Ces ombres détalent si tu cours. Approche en marchant, par-derrière. Après trois fuites, elles sont épuisées.'):dialog([`${n.n} : J’étudie les ombres des hautes herbes. Des Pokémon rares, j’en suis sûr ! Gagne le Badge Roche, et je te confierai mon radar.`]);
// Bulle au-dessus d'une créature : ! rouge ou goutte bleue
function herdMood(x,y,shy){cx.fillStyle='#241f3a';cx.fillRect(x+6,y,20,22);cx.fillStyle='#fff3d9';cx.fillRect(x+8,y+2,16,18);if(shy){cx.fillStyle='#2F86B8';cx.fillRect(x+15,y+4,2,3);cx.fillRect(x+13,y+7,6,4);cx.fillRect(x+12,y+10,8,5);cx.fillRect(x+14,y+15,4,2)}else{cx.fillStyle='#d8483d';cx.fillRect(x+14,y+4,4,8);cx.fillRect(x+14,y+14,4,4)}}
// Radar : une flèche tourne autour du héros, avec une à trois ondes selon la distance
function drawRadar(E,t){if(!S.f.radar||mode!=='world')return;const r=nearShade();if(!r)return;const a=Math.atan2(r.y-S.y,r.x-S.x),d=herdDist(r.x,r.y),n=d<=3?3:d<=7?2:1,hue=['#8fd0e8','#ffdc6a','#ee6b62'][n-1];
 E.push([1e8,()=>{const q=mv?1-mv.t:0,X=(S.x+(mv?(mv.x-S.x)*q:0))*T+16,Y=(S.y+(mv?(mv.y-S.y)*q:0))*T+4;cx.save();cx.translate(X,Y);cx.rotate(a);cx.lineCap='round';
  for(let i=0;i<n;i++)for(const[c,w]of[['#241f3a',6],[hue,3]]){cx.globalAlpha=still()?1:.65+.35*Math.max(0,Math.sin(t/(260-n*50)-i*.9));cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.arc(0,0,30+i*8,-.34,.34);cx.stroke()}cx.restore()}])}
// Ajoute les créatures à la liste E de ce qui se dessine, triée par hauteur : l'herbe passe devant leurs pieds
function drawHerd(cx,E){if(!HERD.length||bg!==null)return;const t=performance.now();drawRadar(E,t);
 for(const r of HERD){let x=r.x*T,y=r.y*T;if(r.from){const q=Math.min(1,(t-r.from.t)/r.from.ms);x=(r.from.x+(r.x-r.from.x)*q)*T;y=(r.from.y+(r.y-r.from.y)*q)*T}
  if(r.shade){const d=herdDist(r.x,r.y),far=S.f.radar?SHADE_RADAR:SHADE_NEAR,a=Math.min(1,(t-r.born)/600)*(r.dash||r.tired>=SHADE_DASHES?1:d<=far?.85:0);if(a)E.push([y+T+.7,()=>{const w=still()?0:Math.sin(t/(r.dash?60:300)),k=r.from&&r.dash?4:0;cx.save();cx.globalAlpha=a;cx.fillStyle='rgba(28,20,52,.72)';cx.beginPath();cx.ellipse(x+16,y+20,13+w+k,7-w*.6,0,0,7);cx.fill();cx.fillStyle='rgba(28,20,52,.45)';cx.beginPath();cx.ellipse(x+16,y+20,17+w*1.5+k,9.5-w,0,0,7);cx.fill();
   cx.fillStyle=r.c.shiny?'#fff3a8':'#c9b8ff';if((t/1000+r.born|0)%4||r.dash){cx.fillRect(x+10,y+18,4,3);cx.fillRect(x+18,y+18,4,3)}cx.restore()}]);continue}
  E.push([y+T,()=>{const a=Math.min(1,(t-r.born)/350)*(r.st==='gone'?Math.max(0,1-(t-r.left)/450):1),im=roam(r.c.id,r.d,still()?0:(t/(r.from?130:460)|0)%2);cx.save();cx.globalAlpha=a;
   if(im)putRoam(cx,im,x+16,y+25);else cx.drawImage(creature(r.c.id,false,r.c.shiny),x-2,y-6,36,36);
   if(r.c.shiny)for(let n=0;n<3;n++){const u=(t/700+n/3)%1,X=x+16+Math.cos(n*2.1+t/900)*17|0,Y=y-4-n*9|0,k=Math.sin(u*Math.PI)*5|0;cx.fillStyle='#fff3a8';cx.fillRect(X-k,Y,k*2+1,1);cx.fillRect(X,Y-k,1,k*2+1)}
   cx.restore();if(r.st==='alert'||r.st==='run'&&t-r.mood<900)herdMood(x,y-26,temper(r.c)==='shy')}])}}
