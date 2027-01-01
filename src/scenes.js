// Scènes : coups marquants, dernier Pokémon du champion, entrées en combat, capture, chromatiques, niveaux, légendaires, et petite vie du monde
/* Rien ici ne change les règles. Chaque scène se passe d'un appui, suit la vitesse du jeu, et se réduit à presque rien si l'appareil demande moins d'animations (still)
   Champs de B : zoom {s côté, k échelle}, hold heure figée, rays lignes de vitesse, star éclat chromatique, trans transition d'entrée, last dernier Pokémon du champion, tone sa couleur */

/* ---------- Plein écran (#cine) ---------- */
// Montre html, puis s'efface après ms, ou dès qu'on touche l'écran. ms = 0 : attend l'appui
function cine(cls,html,ms,{tone='#ffdc6a',lock=350,at,pick}={}){if(window.FAST)return Promise.resolve();return new Promise(done=>{const el=$('cine'),t0=performance.now();clearTimeout(cine.w);cine.end?.();el.className=cls+(still()?' calm':'');el.style.setProperty('--tone',tone);el.style.setProperty('--ms',ms+'ms');el.innerHTML=html;el.hidden=false;
 const end=cine.end=v=>{clearTimeout(cine.w);cine.end=null;el.onclick=null;removeEventListener('keydown',skip,true);el.hidden=true;el.innerHTML='';done(v)},skip=e=>{const b=e.target?.closest?.('[data-v]');if(pick&&e.type==='keydown')return e.stopPropagation();e.preventDefault?.();e.stopPropagation?.();if(pick&&!b)return;if(pick&&performance.now()-t0>lock&&!b.dataset.sure)return end(b.dataset.v);if(pick){if(performance.now()-t0>lock){b.textContent=b.dataset.sure;delete b.dataset.sure}return}if(performance.now()-t0>lock)end()};
 if(ms)cine.w=setTimeout(end,ms);el.onclick=skip;addEventListener('keydown',skip,true);at?.(el)})}
const spritePic=im=>im?.toDataURL?`<img alt="" src="${im.url??=im.toDataURL()}">`:'';

/* ---------- 1. Coup critique, super efficace : arrêt sur image, zoom, lignes de vitesse ---------- */
async function hitStop(b,{crit,e,last,t}){const now=performance.now(),quickly=now-(B.stopAt||-1e9)<700;B.stopAt=now;if(still()||window.FAST||quickly)return tween(last?130:80,()=>{});
 const k=1+(crit?.16:0)+(e>1?.1:0),z=B.zoom={s:b,k:1};B.rays={s:b,c:crit?'#fff3a8':TYPES[t]?.[1]||'#ffffff',t:now,d:(crit?420:300)*pace(),n:crit?26:16};if(crit)beep(1100,.07,'square');
 await tween(50,u=>z.k=1+(k-1)*u);B.hold=last_();await tween(crit?190:110,()=>{});if(!B)return;B.hold=0;quake(crit?11:7,crit?430:330);tween(300,u=>z.k=k+(1-k)*easeOut(u)).then(()=>{if(B?.zoom===z)B.zoom=null})}
const last_=()=>last; // heure du dernier rendu (main.js)
function drawRays(x,W,H,at){const r=B.rays;if(!r)return;const u=(performance.now()-r.t)/r.d;if(u>=1){B.rays=null;return}const[a,b]=at(r.s),R=Math.hypot(W,H);x.fillStyle=r.c;x.globalAlpha=.75*(1-u);for(let i=0;i<r.n;i++){const g=i*6.283/r.n+hash(i,r.n)*.2,i0=70+hash(r.n,i)*60+u*70,w=.018+hash(i,3)*.03;x.beginPath();x.moveTo(a+Math.cos(g)*i0,b-50+Math.sin(g)*i0);x.lineTo(a+Math.cos(g-w)*R,b-50+Math.sin(g-w)*R);x.lineTo(a+Math.cos(g+w)*R,b-50+Math.sin(g+w)*R);x.fill()}x.globalAlpha=1}

/* ---------- 2. Dernier Pokémon du champion ---------- */
const bossTone=n=>GYMS.find(g=>g.n===n)?.c||({Blue:'#3f6fb5',Giovanni:'#8a6a2c'})[n]||'#c9402f';
async function lastStand(name){B.last=true;B.tone=bossTone(name);if(window.FAST)return;beep(196,.5,'sawtooth');setTimeout(()=>beep(294,.6,'sawtooth'),180);
 await cine('last',`<div class="band"><i></i>${spritePic(spr(poseOf(name,B.opt.look)))}<p>${name}<b>Dernier Pokémon !</b></p></div>`,1900*Math.max(.3,pace()),{tone:B.tone})}
// Teinte qui bat sur les bords de l'écran tant que le dernier Pokémon est debout
function drawEdge(x,W,H,t){if(!B.last)return;const g=x.createRadialGradient(W/2,H*.45,Math.min(W,H)*.38,W/2,H*.45,Math.max(W,H)*.68);g.addColorStop(0,B.tone+'00');g.addColorStop(1,B.tone);x.globalAlpha=still()?.45:.5+.18*Math.sin(t/260);x.fillStyle=g;x.fillRect(0,0,W,H);x.globalAlpha=1}

/* ---------- 3. Entrée en combat ---------- */
const LEGENDS=[144,145,146,150,151];
const entryOf=(c,o)=>LEGENDS.includes(c.id)&&!o.name?'legend':o.gym?'boss':o.name?'trainer':'wild';
async function openScene(k,name){if(window.FAST){B.wipe=0;return}document.body.classList.add('enter');B.trans={k:still()?'fade':k,u:0,c:k==='boss'?bossTone(name):'#ffdc6a'};if(k==='boss')beep(147,.7,'sawtooth');if(k==='legend')beep(55,.9,'sawtooth');
 await tween({wild:620,trainer:560,boss:820,legend:950}[k],u=>B.trans.u=u);B.wipe=0}
function revealScene(){document.body.classList.remove('enter');const q=B.trans;if(!q)return;q.out=true;q.u=0;tween(360,u=>q.u=u).then(()=>{if(B?.trans===q)B.trans=null})}
function drawTrans(x,W,H){const{k,u,out,c}=B.trans,v=out?1-u:u,ink='#241f3a';x.save();x.setTransform(1,0,0,1,0,0);
 const flash=(n,end,a)=>{if(!out&&u<end){x.globalAlpha=a*Math.sin(u/end*n*3.1416)**2;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.globalAlpha=1}};
 if(k==='fade'){x.globalAlpha=v;x.fillStyle=ink;x.fillRect(0,0,W,H)}
 else if(k==='wild'){flash(2,.45,.5);const w=out?v:Math.max(0,(u-.35)/.65),s=Math.ceil(W/11);x.fillStyle=ink;for(let j=0;j*s<H;j++)for(let i=0;i*s<W;i++){const a=(i+.5)*s-W/2,b=(j+.5)*s-H/2,d=((Math.atan2(b,a)/6.2832+1)%1)*.45+Math.hypot(a/W,b/H)*.77;if(w>=1||d<w*1.001)x.fillRect(i*s,j*s,s,s)}}
 else if(k==='trainer'){const h=H/2*easeOut(v)+1;x.fillStyle='#c9402f';x.fillRect(0,0,W,h);x.fillStyle='#f6f2e8';x.fillRect(0,H-h,W,h);x.fillStyle=ink;x.fillRect(0,h-12,W,12);x.fillRect(0,H-h,W,12);
  if(v>.55){const r=Math.min(1,(v-.55)/.4)*W*.2;for(const[q,f]of[[ink,1],['#f6f2e8',.76],[ink,.5],['#f6f2e8',.38]]){x.fillStyle=q;x.beginPath();x.arc(W/2,H/2,r*f,0,7);x.fill()}}}
 else if(k==='boss'){flash(2,.4,.45);const n=8,h=H/n;for(let i=0;i<n;i++){const w=Math.max(0,Math.min(1,v*1.7-(i%4)*.2))*(W+h*2);x.fillStyle=i%2?ink:c;x.beginPath();if(i%2){x.moveTo(0,i*h);x.lineTo(w,i*h);x.lineTo(w-h,i*h+h+1);x.lineTo(0,i*h+h+1)}else{x.moveTo(W,i*h);x.lineTo(W-w,i*h);x.lineTo(W-w+h,i*h+h+1);x.lineTo(W,i*h+h+1)}x.fill()}}
 else{flash(1,.25,.6);const R=Math.hypot(W,H)/2,r=R*(1-easeIn(v)),j=out?0:Math.sin(u*70)*8*u;x.fillStyle='#0d0a18';x.beginPath();x.rect(0,0,W,H);x.arc(W/2+j,H*.45,Math.max(0,r),0,6.2832,true);x.fill();if(r>2){x.strokeStyle=c;x.lineWidth=5;x.globalAlpha=.8;x.beginPath();x.arc(W/2+j,H*.45,r,0,6.2832);x.stroke()}}
 x.restore()}

/* ---------- 4. Capture ---------- */
// Dernière secousse au ralenti, caméra sur la Ball
async function lastShake(){if(still()||window.FAST){B.lan.g=1;son('touche',540,.12);await sleep(280);B.lan.g=0;return sleep(330)}
 const z=B.zoom={s:B.foe,k:1};B.iris=1;await tween(380,u=>z.k=1+.3*easeOut(u));beep(70,.16);await sleep(260);if(!B.lan)return;B.lan.g=1;son('touche',540,.12);await sleep(520);B.lan.g=0;beep(70,.16);await sleep(620)}
const closeUp=()=>{const z=B.zoom,k=z?.k;if(!B)return;B.iris=0;if(z)tween(260,u=>z.k=k+(1-k)*easeOut(u)).then(()=>{if(B?.zoom===z)B.zoom=null})};
function caught(){if(window.FAST)return;closeUp();B.rays={s:B.foe,c:'#ffdc6a',t:performance.now(),d:520*pace(),n:20};for(let i=0;i<34;i++){const a=i*.3696,v=2.2+i%3*.9;B.fx.push({s:B.foe,x:0,y:10,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.4,l:34+i%5*4,c:['#ffdc6a','#fff6d8','#f2a93b'][i%3]})}}
function drawIris(x,W,H,[a,b]){if(!B.iris)return;const k=(B.zoom?.k||1)-1,g=x.createRadialGradient(a,b-20,50,a,b-20,Math.max(W,H)*.6);g.addColorStop(0,'rgba(16,12,30,0)');g.addColorStop(1,`rgba(16,12,30,${Math.min(.85,k*2.9)})`);x.fillStyle=g;x.fillRect(0,0,W,H)}
// Après chaque capture : la page du Pokédex, les statistiques, et le choix de la garder ou non. Renvoie faux si on la relâche
async function dexCard(c,first){if(window.FAST)return true;if(!sfx('pcok'))beep(880,.2);const d=dex(c.id),v=statRow(c),own=[...S.team,...S.box].filter(q=>q.id===c.id).length,full=S.team.length>5&&S.box.length>=BOX_MAX,n=NATURES[c.nature],sum=c.ivs.reduce((a,b)=>a+b,0),sure=c.shiny?'Il est chromatique ! Relâcher ?':B?.opt.unique?'Il est unique ! Relâcher ?':'';
 const where=S.team.length<6?'Il rejoindra ton équipe.':full?'Ton PC est plein : impossible de le garder.':`Il ira dans le PC (${S.box.length} sur ${BOX_MAX}).`;
 const r=await cine('dexcard',`<article><header>${first?'Nouveau dans le Pokédex':'Capturé !'}</header><div class="pic">${portrait(c.id,c.shiny)}</div><h3><small>N° ${String(d.id).padStart(3,'0')} · Niv. ${c.l}</small>${label(c)}</h3><div class="ty">${typeTags(c.id)}</div><p>${d.d}</p>
  <ul>${[0,3,1,4,2,5].map(i=>`<li><span>${STATS[i]}</span><b>${v[i]}</b><small class="${c.ivs[i]===IV_MAX?'max':''}">IV ${c.ivs[i]}</small></li>`).join('')}</ul><p class="in">Nature ${n.n}${n.up?` : ${STATS[n.up]} +, ${STATS[n.down]} −`:''}.<br>IV : ${sum} sur ${IV_MAX*STATS.length}.<br>${own?`Tu en as déjà ${own}. `:''}${where}</p>
  <footer><button data-v="keep" ${full?'disabled':''}>Conserver</button><button data-v="free" class="free" ${sure?`data-sure="${sure}"`:''}>Relâcher</button></footer></article>`,0,{tone:TYPES[d.ts[0]]?.[1],lock:500,pick:true});return r!=='free'}

/* ---------- 5. Chromatique ---------- */
async function shinyShow(s){if(window.FAST)return;[1319,1568,1976,2637,2093,2637].forEach((f,i)=>setTimeout(()=>beep(f,.32,'sine'),i*95));
 B.star={s,t:performance.now(),d:1500*pace()};const z=B.zoom=still()?null:{s,k:1};sparks(s,'#ffdc6a',1,26);burst(s);const fx=playFx('around','shine','',s,s);if(z)await tween(420,u=>z.k=1+.16*easeOut(u));await fx;sparks(s,'#bfe8ff',1,18);await sleep(260);if(z)await tween(260,u=>z.k=1.16-.16*easeOut(u));B.zoom=null}
function drawStar(x,W,H,at){const q=B.star;if(!q)return;const u=(performance.now()-q.t)/q.d;if(u>=1){B.star=null;return}const[a,b]=at(q.s),Y=b-50;x.save();x.globalCompositeOperation='lighter';if(!still()){x.translate(a,Y);x.rotate(u*1.6);for(let i=0;i<12;i++){x.rotate(.5236);const l=(i%2?90:190)*Math.sin(Math.min(1,u*1.6)*3.1416/1.6);x.globalAlpha=.34*(1-u);x.fillStyle=i%2?'#bfe8ff':'#ffe79a';x.beginPath();x.moveTo(0,0);x.lineTo(-13,l);x.lineTo(13,l);x.fill()}}x.restore();
 if(u<.3){x.globalAlpha=(still()?.3:.8)*(1-u/.3);x.fillStyle='#fffdf2';x.fillRect(0,0,W,H);x.globalAlpha=1}}

/* ---------- 6. Montée de niveau ---------- */
const statRow=c=>STATS.map((_,i)=>i?Math.floor(stat(c,i)):maxHp(c));
// Attend toujours un appui. c.evl : EV au dernier niveau gagné, pour montrer ce qui a été gagné depuis. Les IV ne changent jamais
function levelCard(c,l0,was){const got=c.evs.map((v,i)=>Math.max(0,v-(c.evl?.[i]??v)));c.evl=[...c.evs];if(window.FAST)return;const now=statRow(c),step=150*Math.max(.3,pace()),order=[0,1,2,4,5,3];return cine('level',`<article><h3><img alt="" src="${iconURL(c.id)}">${label(c)}<b>Niv. ${l0} → ${c.l}</b></h3><table><tr class="top"><th></th><td>Valeur</td><td></td><td>IV</td><td>EV</td><td></td></tr>${order.map((i,n)=>`<tr style="--n:${n}"><th>${STATS[i]}</th><td data-i="${i}">${was[i]}</td><td class="up">${now[i]>was[i]?'+'+(now[i]-was[i]):''}</td><td class="iv${c.ivs[i]===IV_MAX?' max':''}">${c.ivs[i]}</td><td>${c.evs[i]}</td><td class="up">${got[i]?'+'+got[i]:''}</td></tr>`).join('')}</table><p>EV : ${got.some(v=>v)?'en vert, le gain depuis le niveau précédent':'aucun gain depuis le niveau précédent'}.<br>IV : potentiel de naissance, sur ${IV_MAX}, il ne change jamais.</p><footer>Touche l’écran pour continuer</footer></article>`,0,{lock:450,at:el=>{el.style.setProperty('--step',step+'ms');
  order.forEach((i,n)=>{const td=el.querySelector(`[data-i="${i}"]`),t0=performance.now()+n*step,go=()=>{if(!td.isConnected)return;const u=Math.max(0,Math.min(1,(performance.now()-t0)/(step*1.3)));td.textContent=Math.round(was[i]+(now[i]-was[i])*u);if(u<1)requestAnimationFrame(go)};go();setTimeout(()=>td.isConnected&&beep(520+n*70,.05),n*step+step)})}})}

/* ---------- Évolution ---------- */
// stop : gagnée avec un niveau, on peut l'empêcher ; elle se représentera au niveau suivant. Une pierre ou un échange ne se refuse pas. Renvoie vrai si la créature a évolué
async function evolve(c,to,stop){const from=c.id,change=()=>{const h=maxHp(c);c.id=to;if(c.hp>0)c.hp=Math.max(1,c.hp+maxHp(c)-h);S.seen[to]=2;if(c.shiny)S.shiny[to]=2;save()};if(!stop||window.FAST)change();if(window.FAST)return true;const ok=await evoScene(from,to,c.shiny,stop);if(stop&&ok)change();return ok}
// La silhouette passe de l'une à l'autre, de plus en plus vite, puis un éclair révèle la nouvelle créature
function evoScene(from,to,shiny,stop){return new Promise(done=>{cry(from);const was=mode,x=$('profc').getContext('2d'),t0=performance.now(),calm=still(),k=Math.sqrt(boost()),IN=1300,RUN=calm?3500:8200,R0=1.1,R1=15,q=Math.log(R1/R0);mode='talk';talk=null;held=null;let over=0,no=false,beat=-1;
 const flat=id=>{const im=creature(id,false,shiny),z=im.width===96?96:64;return layer(z,z,g=>{g.drawImage(im,0,0,z,z);g.globalCompositeOperation='source-in';g.fillStyle='#fff6d8';g.fillRect(0,0,z,z)})},pale={[from]:flat(from),[to]:flat(to)};
 const put=(im,o=1,s=1)=>{const z=(im.width===96?96:128)*s;x.globalAlpha=o;x.drawImage(im,120-z/2,144-z,z,z);x.globalAlpha=1};
 const end=ok=>{over=performance.now();no=!ok;box.remove();next.hidden=false;if(ok){cry(to);setTimeout(()=>son('capture',880,.35),700)}else son('refuse',180,.25);$('proft').textContent=ok?`${dex(from).n} a évolué en ${dex(to).n} !`:`Hein ? ${dex(from).n} n’évolue plus ! Il réessaiera au prochain niveau.`};
 const draw=()=>{const now=performance.now(),t=(now-t0)*k,u=Math.max(0,Math.min(1,(t-IN)/RUN));if(!over&&u>=1)end(true);x.imageSmoothingEnabled=false;x.fillStyle=over?no?'#33456b':'#a9dcc4':`rgb(${[51,69,107].map((v,i)=>Math.round(v+([110,132,176][i]-v)*u*u)).join()})`;x.fillRect(0,0,240,160);
  const n=over?12:12+u*22|0;if(!no)for(let i=0;i<n;i++){const a=i*.52+now/(2600-1500*u),r=over?70:90-(t/(14-7*u)+i*23)%80;x.fillStyle=i%2?'#ffdc6a':'#fff6d8';x.fillRect(120+Math.cos(a)*r*1.3|0,82+Math.sin(a)*r*.8|0,3,3)}
  if(over){put(creature(no?from:to,false,shiny));const f=1-(now-over)/650;if(!no&&f>0){x.globalAlpha=f;x.fillStyle='#fffdf2';x.fillRect(0,0,240,160);x.globalAlpha=1}return}
  if(t<IN){put(creature(from,false,shiny));put(pale[from],Math.max(0,t/IN*1.4-.4));return}
  if(calm){const v=.5-.5*Math.cos((t-IN)/RUN*9.42);put(pale[from],1-v);put(pale[to],v);return}
  const N=R0*RUN/1000/q*(Math.exp(q*u)-1),j=N|0,f=N-j;if(j!==beat){beat=j;if(R0*Math.exp(q*u)<9)beep(300+j*14,.05)}put(pale[j%2?to:from],1,1-.1*(1-Math.min(1,f*3))*(1-u))};
 const next=$('prof').querySelector('button'),box=document.createElement('button');next.hidden=true;box.className='halt';box.textContent='Empêcher l’évolution';box.onclick=e=>{e.stopPropagation();if(!over)end(false)};if(stop)next.after(box);
 $('proft').textContent=`Quoi ? ${dex(from).n} évolue !`;beep(440,.3);const w=setInterval(draw,16);draw();$('prof').hidden=false;
 $('prof').onclick=()=>{if(!over||performance.now()-over<500)return;clearInterval(w);$('prof').hidden=true;mode=was;done(!no)}})}

/* ---------- 7. Légendaires ---------- */
async function legendScene(id){if(window.FAST)return;const cv=$('cv'),k=Math.sqrt(boost()),tone=TYPES[dex(id).ts[0]]?.[1]||'#ffdc6a',was=mode;mode='talk';talk=null;held=null;if(!still())cv.classList.add('tremble');[0,330,660].forEach(d=>setTimeout(()=>beep(48,.34,'sawtooth'),d/k));await new Promise(r=>setTimeout(r,(still()?200:1050)/k));cv.classList.remove('tremble');
 setTimeout(()=>cry(id,{rate:.9,vol:.3}),700/k);await cine('legend',`<i class="halo"></i>${spritePic(veil(creature(id,false),'#0b0816'))}`,2500/k,{tone});mode=was}

/* ---------- 8. Le monde ---------- */
// Traces de pas, herbe qui s'écarte, brins qui volent, portes qui s'ouvrent. Rien n'est enregistré
const FOOTMARKS=[],RUSTLE=[],BLADES=[];let trod=null,DOOR=null;
const TRACK_MS=9000;
function treadWorld(t){const at=trod;if(at&&at.m===map&&at.x===S.x&&at.y===S.y)return;trod={m:map,x:S.x,y:S.y};if(!at||at.m!==map||Math.abs(at.x-S.x)+Math.abs(at.y-S.y)>2){FOOTMARKS.length=RUSTLE.length=BLADES.length=0;return}
 const c=map[at.y]?.[at.x],snow=inSnow()&&'gfph'.includes(c);if(c==='s'||snow){FOOTMARKS.push({x:at.x,y:at.y,d:S.d,t,snow,n:(at.x+at.y)%2,b:biking()});if(FOOTMARKS.length>60)FOOTMARKS.shift()}
 if(still())return;for(const[x,y]of[[at.x,at.y],[S.x,S.y]])if(map[y]?.[x]==='h'){RUSTLE.push({x,y,t,k:S.d===2?-1:S.d===3?1:(x+y)%2?1:-1});if(RUSTLE.length>8)RUSTLE.shift()}
 if(map[S.y]?.[S.x]==='h')for(let i=0;i<4;i++)BLADES.push({x:S.x*T+6+Math.random()*20,y:S.y*T+24,vx:(Math.random()-.5)*90,vy:-50-Math.random()*50,t,c:snow?'#f4fbff':['#3f8a46','#6dbb58','#a6dd7c'][i%3]})}
function drawTracks(x,t){for(let i=FOOTMARKS.length;i--;){const q=FOOTMARKS[i],u=(t-q.t)/TRACK_MS;if(u>=1){FOOTMARKS.splice(i,1);continue}x.fillStyle=q.snow?`rgba(112,142,176,${.5*(1-u)})`:`rgba(122,82,34,${.62*(1-u)})`;const X=q.x*T,Y=q.y*T,up=q.d<2;
  if(q.b){up?x.fillRect(X+14,Y,3,T):x.fillRect(X,Y+24,T,3);continue}for(const k of[0,1]){const s=(k^q.n)?-5:5;up?x.fillRect(X+14+s,Y+6+k*15,4,7):x.fillRect(X+5+k*15,Y+22+s*.5,7,4)}}}
// Inclinaison d'une touffe qu'on vient de traverser
const sway=(i,j,t)=>{for(const q of RUSTLE)if(q.x===i&&q.y===j){const u=(t-q.t)/520;if(u<1)return q.k*Math.sin(u*9)*.42*(1-u)}return 0};
function grassFront(x,i,j,t,put){const k=sway(i,j,t);if(!k)return put();x.save();x.transform(1,0,k,1,-k*(j*T+T),0);put();x.restore()}
function drawBlades(x,t){for(let i=BLADES.length;i--;){const q=BLADES[i],u=(t-q.t)/1000;if(u>.6||u<0){BLADES.splice(i,1);continue}x.fillStyle=q.c;x.fillRect(q.x+q.vx*u|0,q.y+q.vy*u+190*u*u|0,Math.sin(u*20+i)>0?4:2,2)}}
// Porte d'un bâtiment : elle s'ouvre devant toi, et se referme quand tu sors
const doorAt=(x,y)=>bg===null&&BUILD.some(b=>b.to&&b.door[0]===x&&b.door[1]===y);
function enterBy(e,x,y){if(!doorAt(x,y)||still()||window.FAST)return travel(e);const ms=230/boost();mode='door';held=null;S.d=1;DOOR={x,y,t:performance.now(),d:ms};setTimeout(()=>{DOOR=null;if(mode==='door'){mode='world';travel(e)}},ms+70/boost())}
const leftBy=()=>{if(!still()&&!window.FAST&&doorAt(S.x,S.y-1))DOOR={x:S.x,y:S.y-1,t:performance.now(),d:300/boost(),shut:1}};
function drawDoor(x,E){const q=DOOR;if(!q)return;const u=Math.min(1,(performance.now()-q.t)/q.d),w=Math.round(11*(q.shut?1-u:u));if(q.shut&&u>=1){DOOR=null;return}if(w<1)return;const X=q.x*T+16,Y=q.y*T;E.push([Y+T+.1,()=>{x.fillStyle='#1b1622';x.fillRect(X-w,Y+4,w*2,28);x.fillStyle='rgba(255,214,132,.55)';x.fillRect(X-w,Y+22,w*2,10);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(X-w-1,Y+4,1,28);x.fillRect(X+w,Y+4,1,28)}])}
