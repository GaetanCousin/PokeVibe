// Créatures visibles dans les hautes herbes : elles s'y promènent, et le combat commence quand on en touche une
/* Réglage S.roam (Options). Dehors seulement : grottes, surf et cannes gardent les rencontres d'avant. Rien n'est enregistré : elles réapparaissent autour du joueur
   Une entrée de HERD : { c créature, x, y, d direction, from déplacement en cours, next heure du prochain pas, born apparition } */
const HERD=[],HERD_MAX=4,HERD_FAR=13;let herdNext=0;
const roamOn=()=>S.roam!==false&&bg===null&&S.team.length>0;
const herdAt=(x,y)=>HERD.find(r=>r.x===x&&r.y===y);
const herdCell=(x,y)=>map[y]?.[x]==='h'&&regionAt(x,y)===S.z&&!thingAt(x,y)&&!NPC.some(n=>n.x===x&&n.y===y)&&!herdAt(x,y);
function herdSpawn(t){const l=[];for(let y=S.y-9;y<=S.y+9;y++)for(let x=S.x-9;x<=S.x+9;x++)if(Math.abs(x-S.x)+Math.abs(y-S.y)>2&&herdCell(x,y))l.push([x,y]);
 if(HERD.length>=Math.min(HERD_MAX,Math.ceil(l.length/8)))return;const c=rollWild('land');if(!c||repels(c))return;const far=l.filter(([x,y])=>HERD.every(r=>Math.abs(r.x-x)+Math.abs(r.y-y)>2)),[x,y]=pick(far.length?far:l);
 HERD.push({c,x,y,d:Math.random()*4|0,next:t+500+Math.random()*1500,born:t});if(c.shiny)son('quete',1180,.2)}
// À chaque image, pendant qu'on marche. t : heure de l'écran
function herdTick(t){if(!roamOn()){HERD.length=0;return}
 for(let i=HERD.length;i--;){const r=HERD[i];if(Math.abs(r.x-S.x)>HERD_FAR||Math.abs(r.y-S.y)>HERD_FAR||repels(r.c))HERD.splice(i,1)}
 if(t>herdNext){herdNext=t+(HERD.length<2?250:1600);herdSpawn(t)}
 for(const r of HERD){if(r.from&&t-r.from.t>=r.from.ms)r.from=null;if(r.from||t<r.next||r.x===S.x&&r.y===S.y)continue;r.next=t+700+Math.random()*2200;
  const o=[0,1,2,3].filter(d=>{const x=r.x+DIR[d][0],y=r.y+DIR[d][1];return herdCell(x,y)&&!(x===S.x&&y===S.y)});if(!o.length)continue;
  const d=o.includes(r.d)&&Math.random()<.45?r.d:pick(o);r.d=d;r.from={x:r.x,y:r.y,t,ms:430};r.x+=DIR[d][0];r.y+=DIR[d][1]}}
// Créature touchée par le joueur : elle quitte la carte et on la renvoie
function herdHit(){const i=HERD.findIndex(r=>r.x===S.x&&r.y===S.y);return i<0?null:HERD.splice(i,1)[0].c}
// Ajoute les créatures à la liste E de ce qui se dessine, triée par hauteur : l'herbe passe devant leurs pieds
function drawHerd(cx,E){if(!HERD.length||bg!==null)return;const t=performance.now();
 for(const r of HERD){let x=r.x*T,y=r.y*T;if(r.from){const q=Math.min(1,(t-r.from.t)/r.from.ms);x=(r.from.x+(r.x-r.from.x)*q)*T;y=(r.from.y+(r.y-r.from.y)*q)*T}
  E.push([y+T,()=>{const a=Math.min(1,(t-r.born)/350),im=roam(r.c.id,r.d,still()?0:(t/(r.from?130:460)|0)%2);cx.save();cx.globalAlpha=a;
   if(im)putRoam(cx,im,x+16,y+25);else cx.drawImage(creature(r.c.id,false,r.c.shiny),x-2,y-6,36,36);
   if(r.c.shiny)for(let n=0;n<3;n++){const u=(t/700+n/3)%1,X=x+16+Math.cos(n*2.1+t/900)*17|0,Y=y-4-n*9|0,k=Math.sin(u*Math.PI)*5|0;cx.fillStyle='#fff3a8';cx.fillRect(X-k,Y,k*2+1,1);cx.fillRect(X,Y-k,1,k*2+1)}
   cx.restore()}])}}
