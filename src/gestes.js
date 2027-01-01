// Attaques dessinées par code, à la place des images de la planche d'effets (fx.js). Chaque geste peint sur une petite toile aux gros pixels, comme les créatures
/* SHOWS[attaque] : ms durée totale, hit moment où les dégâts tombent, draw(g, q) avec q = {u avancée 0-1, t temps en ms, A bouche du lanceur, E cible, F sol sous la cible, dir sens} */
const DISCS={},disc=(g,x,y,r,c)=>{r=Math.max(0,Math.round(r*2)/2);const k=r+c,n=Math.ceil(r)*2+1,d=DISCS[k]??=layer(n,n,p=>{p.fillStyle=c;const m=n>>1;for(let j=0;j<n;j++)for(let i=0;i<n;i++)if((i-m)**2+(j-m)**2<=r*r+.3)p.fillRect(i,j,1,1)});g.drawImage(d,Math.round(x)-(n>>1),Math.round(y)-(n>>1))};
// Goutte : cernée, avec un reflet
const drop=(g,x,y,r,[ink,body,,white])=>{disc(g,x,y,r+1,ink);disc(g,x,y,r,body);if(r>=1)disc(g,x-r*.35,y-r*.35,r*.3,white)};
const ramp01=(u,a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)));
// Anneau plat, pixel par pixel
const ringAt=(g,x,y,rx,ry,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;const n=Math.ceil(rx*5);for(let i=0;i<n;i++){const k=i/n*6.2832;g.fillRect(Math.round(x+Math.cos(k)*rx),Math.round(y+Math.sin(k)*ry),1,1)}g.globalAlpha=1};
const WATER_INK=['#1c4b96','#3c92e4','#86cffb','#f2fdff'];
/* Jet sous pression : il se charge à la bouche, file en s'élargissant, éclate sur la cible, puis s'égoutte */
function waterJet(g,{u,t,A,E,F,dir},size=1){const C=WATER_INK,dx=E[0]-A[0],dy=E[1]-A[1],len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len,head=easeOut(ramp01(u,.2,.36)),tail=easeIn(ramp01(u,.68,.84)),n=Math.ceil(len/1.6);
 const at=v=>{const w=Math.sin(v*10-t*.022)*1.5*v*size,s=Math.sin(v*3.1416)*-len*.07;return[A[0]+dx*v+nx*w,A[1]+dy*v+ny*w+s]},wide=v=>(2.3+2.4*v+Math.sin(v*24-t*.045)*.55)*size;
 // charge
 const c=ramp01(u,0,.2);if(c>0&&u<.24){for(let i=0;i<9;i++){const k=(c*1.5+hash(i,3))%1,a=i*.698+1,r=(1-k)*17*size;disc(g,A[0]+Math.cos(a)*r,A[1]+Math.sin(a)*r*.8,.5+k,C[i%2+1])}drop(g,A[0],A[1],(1+c*3.4)*size,C)}
 // jet : contour, corps, reflet, cœur blanc haché qui défile
 if(head>0&&tail<1){const l=[];for(let i=0;i<=n;i++){const v=i/n;if(v>=tail&&v<=head)l.push([v,...at(v)])}
  for(const[v,x,y]of l)disc(g,x,y,wide(v)+1,C[0]);for(const[v,x,y]of l)disc(g,x,y,wide(v),C[1]);for(const[v,x,y]of l)disc(g,x-nx*.9*dir,y-Math.abs(ny)*.9,Math.max(.5,wide(v)-1.4),C[2]);for(const[v,x,y]of l)if(Math.sin(v*34-t*.06)>-.15)disc(g,x-nx*.6*dir,y-Math.abs(ny)*.6,Math.max(0,wide(v)-2.9),C[3]);
  if(head<1){const[x,y]=at(head);drop(g,x,y,wide(head)+1.2,C)}
  // embruns le long du jet
  for(let i=0;i<14;i++){const k=(t*.0032+i/14)%1,v=.12+hash(i,9)*.8;if(v>head||v<tail)continue;const[x,y]=at(v),s=i%2?1:-1;disc(g,x+nx*s*(3+k*9)*size+dx/len*k*8,y+ny*s*(3+k*9)*size+k*k*9,1-k*.6,C[i%3?2:3])}}
 // choc : écume, onde, gerbe de gouttes
 const hit=ramp01(u,.34,.84);if(hit>0){const on=u<.8;
  if(on){const b=Math.sin(t*.05)*.8;for(let i=0;i<7;i++){const a=i*.9+Math.floor(t/60)*.7,r=(5+hash(i,Math.floor(t/60)%9)*6)*size;disc(g,E[0]+Math.cos(a)*r,E[1]+Math.sin(a)*r*.9,(3+b+i%3)*size,C[i%3===0?2:3])}disc(g,E[0],E[1],(4+b)*size,C[3])}
  const w=ramp01(u,.35,.52);if(w>0&&w<1){ringAt(g,E[0],E[1],(5+w*24)*size,(5+w*20)*size,C[3],1-w);ringAt(g,E[0],E[1],(3+w*21)*size,(3+w*17)*size,C[2],1-w)}
  for(let i=0;i<46;i++){const b=.35+i/46*.4,k=(u-b)/.2;if(k<=0||k>=1)continue;const a=Math.atan2(-dy,-dx)+(hash(i,1)-.5)*3.5,v=(22+hash(i,2)*30)*size,x=E[0]+Math.cos(a)*v*k,y=E[1]+Math.sin(a)*v*k*.9-14*k+44*k*k;if(y>F+3)continue;i%3?drop(g,x,y,(hash(i,4)*1.8+.4)*(1-k*.45)*size,C):disc(g,x,y,(1+hash(i,4))*(1-k*.5)*size,C[i%2?2:3])}}
 // flaque : des ronds au sol
 for(let i=0;i<3;i++){const k=ramp01(u,.5+i*.11,.78+i*.11);if(k>0&&k<1)ringAt(g,E[0]+(i-1)*9,F,(3+k*17)*size,(1+k*4)*size,i%2?C[3]:C[2],.9*(1-k))}}
const SHOWS={'water-gun':{ms:1150,hit:660,draw:waterJet}};

// Joue le geste de a vers b. Rend la main au moment du choc ; les dernières gouttes retombent pendant que les dégâts s'affichent
async function playShow(k,a,b){const q=SHOWS[k];if(!B||window.FAST)return true;const s=B.show={q,a,b,t0:performance.now(),d:q.ms*pace()},d=away(b);if(!still())setTimeout(()=>{if(B?.show===s)tween(q.hit-q.ms*.36,u=>{b.x=u<1?d*(3+Math.sin(u*60)*2):0;b.white=u<1?.18+.12*Math.sin(u*48):0})},q.ms*.36*pace());await sleep(q.hit);return true}
// Bouche : à l'avant de la créature, vers l'adversaire
let SHOWCV=null;
function drawShow(x,W,H,pos,now){const s=B.show;if(!s)return;const u=(now-s.t0)/s.d;if(u>=1){B.show=null;return}const z=H>=300?2:1,w=Math.ceil(W/z),h=Math.ceil(H/z);if(SHOWCV?.width!==w||SHOWCV.height!==h)SHOWCV=layer(w,h,()=>{});const g=SHOWCV.getContext('2d');g.clearRect(0,0,w,h);
 const me=s.a===B.me,[ax,ay]=pos(s.a),[bx,by]=pos(s.b),m=me?[24,-24]:[-22,2];s.q.draw(g,{u,t:now-s.t0,A:[(ax+m[0])/z,(ay+m[1])/z],E:[bx/z,(by-2)/z],F:(by+46)/z,dir:me?1:-1});x.imageSmoothingEnabled=false;x.drawImage(SHOWCV,0,0,w*z,h*z)}
