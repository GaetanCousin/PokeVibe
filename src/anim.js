// Animations de combat : entrées, élans, impacts, K.O. Elles déplacent et déforment les images existantes, sans les modifier.
/* Champs d'un côté (voir side) : x, y décalage ; s taille ; sx, sy étirement ; o opacité ; white, dark voile ; sink enfoncement sous le sol.
   Une animation se termine toujours sur une pose neutre. En mode rapide (S.quick), tout dure un peu plus de la moitié du temps */
// Vitesse du jeu : ×5 quand le bouton est allumé. Elle prime sur le mode rapide
// S.turbo : faux, 2 ou 5 (vrai = 5, anciennes parties)
const TURBO=5,boost=()=>!S?.turbo?1:S.turbo===true?TURBO:S.turbo,gait=()=>190/boost();
const pace=()=>S?.slow||(S?.turbo?1/boost():S?.quick?.55:1),still=()=>calmView.matches;
const NEUTRAL={x:0,y:0,s:1,sx:1,sy:1,white:0,dark:0,sink:0};
function tween(ms,f){if(window.FAST||document.hidden){f(1);return Promise.resolve()}const t0=performance.now(),d=ms*pace();return new Promise(r=>{const go=()=>{const u=Math.min(1,(performance.now()-t0)/d);f(u);if(u<1)setTimeout(go,15);else r()};go()})}
const easeOut=u=>1-(1-u)**3,easeIn=u=>u*u,back=u=>1+2.7*(u-1)**3+1.7*(u-1)**2,away=s=>s===B.me?-1:1;
// Silhouette unie d'une image, gardée en mémoire
const veils=new WeakMap();
function veil(im,c){const w=im.naturalWidth??im.width,h=im.naturalHeight??im.height;if(!w||!h)return null;let v=veils.get(im);if(!v)veils.set(im,v={});return v[c]??=layer(w,h,g=>{g.drawImage(im,0,0,w,h);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,w,h)})}
const quake=(p,ms)=>{if(!still()&&!window.FAST)B.shake={p,t:performance.now(),d:ms*pace()}};
const pop=(s,txt,c,big)=>{if(!window.FAST)B.pops.push({s,txt,c,big,t:performance.now(),d:900*Math.max(.7,pace()),dx:(Math.random()-.5)*24})};
function dust(s,n=12,c=['#fff6d8','#d9cdb4']){for(let i=0;i<n;i++)B.fx.push({s,x:(Math.random()-.5)*70,y:44,vx:(Math.random()-.5)*3.4,vy:-Math.random()*1.4,l:22+Math.random()*10|0,c:c[i%c.length]})}
function sparks(s,c,up=1,n=14){for(let i=0;i<n;i++)B.fx.push({s,x:(Math.random()-.5)*76,y:up>0?40-Math.random()*20:-40+Math.random()*20,vx:0,vy:-up*(1.6+Math.random()*1.6),g:0,l:24+Math.random()*14|0,c:i%3?c:'#fff6d8'})}

// Créature sauvage : elle arrive en silhouette par le côté, puis se révèle
async function slideIn(s){const d=away(s);Object.assign(s,{o:1,dark:1,x:still()?0:170*d});await tween(430,u=>s.x=still()?0:170*d*(1-easeOut(u)));dust(s,8);cry(s.c.id,{who:'foe'});await tween(200,u=>{s.dark=1-u;s.sy=1+.1*Math.sin(u*3.14);s.sx=1-.06*Math.sin(u*3.14)});Object.assign(s,NEUTRAL)}
// Créature envoyée : la balle décrit un arc, s'ouvre, et la créature en sort
async function tossIn(s){s.o=0;B.toss={s,u:0,k:0};son('lance',300,.1);await tween(360,u=>B.toss.u=u);B.toss.k=2;son('sort',900,.09);cry(s.c.id,{who:s===B.me?'me':'foe'});Object.assign(s,{o:1,s:.1,white:1});burst(s);
 await tween(300,u=>{s.s=Math.max(.05,back(u));s.white=1-easeIn(u);if(u>.35)B.toss=null});B.toss=null;dust(s,8);Object.assign(s,NEUTRAL,{o:1})}
// Retour dans la balle
async function recall(s){son('rappel',500,.1);await tween(240,u=>{s.white=Math.min(1,u*2);s.s=1-easeIn(u)*.95;s.y=-30*u});Object.assign(s,NEUTRAL,{o:0})}
// Élan : au contact, elle recule puis fond sur la cible ; à distance, elle se ramasse puis se détend
async function windup(a,contact){const d=-away(a);if(still())return;
 if(contact){await tween(120,u=>{a.x=-12*d*easeOut(u);a.sx=1+.07*u;a.sy=1-.07*u});await tween(110,u=>{a.x=d*(-12+92*easeIn(u));a.y=-d*40*easeIn(u)-12*Math.sin(u*3.14);a.sx=1.07-.13*u;a.sy=.93+.13*u})}
 else{await tween(130,u=>{a.sy=1-.1*u;a.sx=1+.08*u});await tween(110,u=>{a.sy=.9+.18*u;a.sx=1.08-.14*u;a.y=-9*u})}}
const settle=a=>{const x=a.x,y=a.y,sx=a.sx,sy=a.sy;return tween(180,u=>{const k=1-easeOut(u);a.x=x*k;a.y=y*k;a.sx=1+(sx-1)*k;a.sy=1+(sy-1)*k})};
// Statistique qui change : des chevrons de sa couleur défilent dans la créature, vers le haut si elle monte, vers le bas si elle baisse. Attend d'abord la fin de l'attaque en cours
const STATC={atk:'#ff3b30',def:'#3d8bff',spa:'#b84dff',spd:'#22c55e',spe:'#ffc400',acc:'#ff8a1f',eva:'#19d3e6'};
async function statShow(s,k,d){if(window.FAST||!B)return;const now=performance.now(),rest=Math.max(0,...(B.shows||[]).map(q=>q.t0+q.d-now));if(rest)await new Promise(r=>setTimeout(r,Math.min(rest,2600)));if(!B)return;const n=Math.abs(d),t=(n>1?1150:950)*pace(),q=s.chev={c:STATC[k]||STATC.atk,d:Math.sign(d),n,t:performance.now(),ms:t};sfx('statut',{rate:d>0?1.35:.7});await new Promise(r=>setTimeout(r,t));if(s.chev===q)s.chev=null}
// Les chevrons, découpés à la forme de l'image
let CHEV=null;function chevrons(im,q){const W=im.naturalWidth??im.width,H=im.naturalHeight??im.height,u=Math.min(1,(performance.now()-q.t)/q.ms);if(CHEV?.width!==W||CHEV.height!==H)CHEV=layer(W,H,()=>{});const g=CHEV.getContext('2d'),z=H/64,gap=19*z,e=7*z,rise=13*z,m=W/2,r=W*.44,off=still()?0:u*gap*(q.n>1?4.4:3)%gap;g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H);
 const v=(y,h,c)=>{g.fillStyle=c;for(let i=0;i<r;i+=z){const o=Math.round(i/r*rise/z)*z*q.d;g.fillRect(Math.round(m-i-z),Math.round(y+o),Math.ceil(z),h);g.fillRect(Math.round(m+i),Math.round(y+o),Math.ceil(z),h)}};
 for(let y=-gap*2;y<H+gap*2;y+=gap){const Y=y-off*q.d;v(Y,e,q.c);v(q.d>0?Y:Y+e-2*z,2*z,'#ffffff')}g.globalCompositeOperation='destination-in';g.drawImage(im,0,0,W,H);return[CHEV,.78*Math.min(1,u*6,(1-u)*5)]}
// Impact : arrêt bref, secousse, recul et dégâts affichés. part = part des PV enlevée
async function impact(b,dm,{e=1,crit,t,last}){const part=Math.min(1,dm/maxHp(b.c)),d=away(b),heavy=last||crit||e>1||part>.4,w=still()?0:Math.min(26,8+part*30+(crit?6:0));
 pop(b,String(dm),e>1?'#ffdc6a':e<1?'#cfd3dc':'#ffffff',crit||e>1);b.white=still()?.4:1;quake(Math.min(9,1.5+part*9+(crit?2:0)+(e>1?1.5:0)),heavy?380:230);if(heavy)burst(b,t);if(!sfx(e>1?'fort':e<1?'faible':'normal')){beep(e>1?140:200,.12,'square');if(heavy)beep(80,.22,'sawtooth')}if(b===B.me)lowHp();
 await(crit||e>1?hitStop(b,{crit,e,last,t}):tween(last?130:heavy?80:45,()=>{}));await tween(310,u=>{const k=(1-u)**2;b.x=d*w*Math.sin(Math.min(1,u*3)*1.57)*(1-easeIn(u));b.white=Math.max(0,1-u*3.2)*(still()?.4:1);b.sx=1-.12*k;b.sy=1+.06*k});Object.assign(b,NEUTRAL)}
// Esquive
const dodge=b=>still()?Promise.resolve():tween(320,u=>b.x=away(b)*34*Math.sin(u*3.14));
// K.O. : un sursaut, puis elle s'enfonce derrière le sol dans un nuage de poussière
async function faint(s){s.up=0;const sung=cry(s.c.id,{who:s===B.me?'me':'foe',rate:.82});if(!sfx('ko',{wait:.35})&&!sung)[330,262,196,131].forEach((f,i)=>setTimeout(()=>B&&beep(f,.14),i*110*pace()));if(still()){await tween(350,u=>s.o=1-u)}
 else{await tween(260,u=>{s.x=5*Math.sin(u*25)*(1-u);s.white=.7*(1-u)});dust(s,16);await tween(430,u=>{s.sink=easeIn(u);s.sx=1+.12*u;s.sy=1-.18*u});quake(2.5,160);dust(s,10)}
 Object.assign(s,NEUTRAL,{o:0})}
function shine(s,c='#ffdc6a'){sparks(s,c,1,20);if(!still())tween(420,u=>s.white=.75*Math.sin(u*3.14))}

/* Dessin : appelé par drawBattle */
function shakeXY(){const q=B.shake,u=q?(performance.now()-q.t)/q.d:1;if(u>=1)return[0,0];const k=q.p*(1-u);return[Math.sin(u*47)*k|0,Math.cos(u*39)*k*.6|0]}
// (a, b) : pieds de la créature, z : taille à l'écran
/* pose (attaques, gestes.js) ajoute un décalage et un étirement, et au besoin : o opacité, tint [couleur, force], sheen avancée d'un reflet de 0 à 1,
   aura [couleur, force] halo à la forme de la créature, gh [{x,y,o}] doubles transparents */
let SHEEN=null;
function drawSide(x,s,im,a,b,z,bob){const p=s.pose||NEUTRAL,w=z*s.s*s.sx*p.sx,h=z*s.s*s.sy*p.sy,X=a+s.x+p.x-w/2|0,Y=b+s.y+p.y-h+bob+s.sink*h|0,put=(i,o,dx=0,dy=0,g=0)=>{if(i&&o>0){x.globalAlpha=s.o*(p.o??1)*Math.min(1,o);x.drawImage(i,X+dx-w*g/2,Y+dy-h*g*.7,w*(1+g),h*(1+g))}};x.save();if(s.sink){x.beginPath();x.rect(a-z,0,z*2,b+4);x.clip()}
 if(p.aura?.[1]>0){const[c,f]=p.aura,v=veil(im,c),t=performance.now();put(v,f*.28,0,0,.3+.05*Math.sin(t/60));put(v,f*.5,Math.sin(t/35)*2,0,.15+.03*Math.sin(t/43))}
 for(const g of p.gh||[]){const o=x.globalAlpha;put(im,g.o,g.x,g.y);x.globalAlpha=o}
 put(im,1);if(p.tint?.[1]>0)put(veil(im,p.tint[0]),p.tint[1]);if(p.sheen>0&&p.sheen<1){const W=im.naturalWidth??im.width,H=im.naturalHeight??im.height;if(SHEEN?.width!==W||SHEEN.height!==H)SHEEN=layer(W,H,()=>{});const g=SHEEN.getContext('2d'),m=(p.sheen*2-.5)*(W+H*.6);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.drawImage(im,0,0,W,H);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.beginPath();for(const[i,l]of[[0,W*.17],[W*.25,W*.06]]){g.moveTo(m+i,0);g.lineTo(m+i+l,0);g.lineTo(m+i+l-H*.6,H);g.lineTo(m+i-H*.6,H);g.closePath()}g.fill();put(SHEEN,.9)}
 if(s.chev){const[i,o]=chevrons(im,s.chev);put(veil(im,s.chev.c),o*.3);put(i,o)}
 if(s.white>0)put(veil(im,'#fffdf2'),s.white);if(s.dark>0)put(veil(im,'#241f3a'),s.dark);x.restore()}
function drawToss(x,at,W){const q=B.toss;if(!q)return;const ball=spr(BALL[q.k]),[a,b]=at(q.s),m=q.s===B.me,from=m?-20:W+20,X=from+(a-from)*q.u,Y=b-40+(1-q.u)*(m?10:-20)-Math.sin(q.u*3.14)*(m?90:60);x.save();x.translate(X|0,Y|0);x.rotate((m?1:-1)*q.u*14);
 if(ball)x.drawImage(ball,-ball.width|0,-ball.height|0,ball.width*2,ball.height*2);else{x.fillStyle='#241f3a';x.beginPath();x.arc(0,0,10,0,7);x.fill();x.fillStyle='#fff6d8';x.beginPath();x.arc(0,0,7,0,7);x.fill();x.fillStyle='#ee6b62';x.beginPath();x.arc(0,0,7,3.14,6.28);x.fill()}x.restore()}
function drawPops(x,at){const now=performance.now();B.pops=B.pops.filter(p=>now<p.t+p.d);x.textAlign='center';x.lineJoin='round';for(const p of B.pops){const u=(now-p.t)/p.d,[a,b]=at(p.s),z=(p.big?30:22)*(u<.14?.6+u*4:1.16-Math.min(.16,(u-.14))),y=b-78-Math.sin(Math.min(1,u*1.6)*1.57)*26;x.globalAlpha=u>.7?(1-u)/.3:1;x.font=`700 ${z|0}px "Pixelify Sans",system-ui`;x.lineWidth=6;x.strokeStyle='#241f3a';x.strokeText(p.txt,a+p.dx|0,y|0);x.fillStyle=p.c;x.fillText(p.txt,a+p.dx|0,y|0)}x.globalAlpha=1;x.textAlign='start'}
