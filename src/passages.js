// Passages : ce que l'on voit et entend d'un lieu à l'autre, à la fin d'un combat, et en quittant l'écran d'accueil
/* Un passage ferme l'image (u de 0 à 1), change de lieu une fois l'écran couvert, puis la rouvre en rendant aussitôt la main.
   Il suit la vitesse du jeu. Si l'appareil demande moins d'animations (still), tout devient un simple fondu */

/* ---------- Sons, fabriqués sur place ---------- */
const fxOn=()=>S?.snd&&!window.FAST&&!document.hidden&&audio();
// Souffle : du bruit filtré qui glisse de la fréquence a à la fréquence b en d secondes
function gust(a,b,d,vol,{wait=0,q=.8,type='bandpass',att=.35}={}){if(!fxOn())return;const t=ac.currentTime+wait,n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise;n.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+d);
 g.gain.value=0;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+d*att);g.gain.exponentialRampToValueAtTime(.0005,t+d);n.connect(f).connect(g).connect(soundBus());n.start(t,Math.random()*.5);n.stop(t+d+.05)}
// Note qui glisse de a à b
function glide(a,b,d,vol,{wait=0,type='triangle',att=.02}={}){if(!fxOn())return;const t=ac.currentTime+wait,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
 g.gain.value=0;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+d*att);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(soundBus());o.start(t);o.stop(t+d+.05)}
const chimes=(l,step,d,vol,o={})=>l.forEach((f,i)=>glide(f,f,d,vol,{...o,wait:(o.wait||0)+i*step}));
const thump=(wait=0,vol=.3)=>{glide(120,38,.4,vol,{wait,type:'sine'});gust(900,120,.28,vol*.5,{wait,type:'lowpass',att:.03})};
const PASSND={porte(){},
 grotte(){gust(520,90,.8,.2,{type:'lowpass'});glide(78,46,.9,.12,{type:'sine',att:.3})},
 jour(){gust(500,3600,.6,.05);glide(392,588,.5,.03,{att:.4})},
 escalier(){},
 arene(){thump(.16,.26);chimes([147,220,294],.07,.55,.035,{type:'sawtooth',wait:.16})},
 ligue(){gust(160,70,.45,.24,{type:'lowpass'});thump(.34,.38);chimes([98,147,196],.02,.9,.04,{type:'sawtooth',wait:.36})},
 dalle(){glide(360,1500,.34,.07);chimes([1047,1319,1568,2093],.05,.25,.03,{wait:.2})},
 corde(){gust(300,2600,.45,.1);chimes([523,659,784,1047],.07,.3,.04)},
 nuage(){gust(260,1900,.7,.14);gust(1700,300,.8,.1,{wait:.5})},
 defaite(){chimes([392,330,262,196],.19,.5,.06);glide(110,42,1.3,.1,{type:'sine',att:.3})},
 combat(){}};

/* ---------- Passage d'un lieu à l'autre ---------- */
let PASS=null,HEROAT=[0,0];const PASSMS={porte:230,grotte:330,jour:330,escalier:210,arene:380,ligue:430,dalle:330,corde:420,nuage:300,defaite:950,combat:200};
async function passClose(k,c){if(window.FAST)return;const p=PASS={k,c,u:PASS?.u||0,from:PASS?.u||0,at:performance.now()};PASSND[k]?.();await tween(PASSMS[k],u=>p.u=p.from+(1-p.from)*u);p.u=1}
function passOpen(){const p=PASS;if(!p)return;p.out=true;tween(PASSMS[p.k]*(p.k==='defaite'?.5:1.1),u=>p.u=1-u).then(()=>{if(PASS===p)PASS=null})}
// Ferme, appelle go (qui change de lieu), rouvre. after : mode rendu au jeu
async function passage(k,go,{c,after='world'}={}){if(window.FAST)return go();mode='door';held=null;if(pad)pad.dataset.d='';try{await passClose(k,c)}finally{mode=after;go();passOpen()}}
// Le passage qui convient à une sortie e, prise depuis la case x,y
function passFor(e,x,y){const a=ZONE.kind,b=ZONES[e.z].kind,w=WARPS.find(w=>w.x===x&&w.y===y),g=/^arene(\d)$/.exec(e.z);
 return w?.pad||a==='gym'&&b==='gym'?['dalle']:g?['arene',GYMS[g[1]-1]?.c]:b==='hall'||e.z==='ligue'||e.z==='pantheon'?['ligue']:freeAir(ZONE.id)&&b==='cave'?['grotte']:a==='cave'&&freeAir(e.z)?['jour']:!freeAir(ZONE.id)&&!freeAir(e.z)?['escalier']:['porte']}
// Prend la sortie e. Devant un bâtiment, la porte s'ouvre pendant que l'image se ferme
function enterBy(e,x,y){if(window.FAST)return travel(e);const[k,c]=passFor(e,x,y),from=ZONE.kind,ms=230/boost();if(k!=='dalle')doorSound(from,ZONES[e.z].kind);const go=()=>{DOOR=null;travel({...e,mute:1})};
 if(!doorAt(x,y)||still())return void passage(k,go,{c});mode='door';held=null;S.d=1;DOOR={x,y,t:performance.now(),d:ms};setTimeout(()=>passage(k,go,{c}),ms*.55)}
// Fin d'un combat : l'image se ferme sur le combat et se rouvre sur le monde (battle.js, safari.js)
const fightOut=()=>{document.body.classList.add('enter');return passClose('combat')},fightGone=()=>{document.body.classList.remove('enter');passOpen()};
function drawPass(x,W,H){const{k,u,c,out}=PASS,ink='#15101f',R=Math.hypot(W,H),[a,b]=HEROAT[0]?HEROAT:[W/2,H*.45];if(u<=0)return;x.save();x.setTransform(1,0,0,1,0,0);
 if(still()||k==='combat'){x.globalAlpha=u;x.fillStyle=ink;x.fillRect(0,0,W,H)}
 else if(k==='porte'||k==='grotte'||k==='defaite'){ // l'image se referme autour du héros ; les bords sont rocheux pour une grotte
  const r=R*.72*(1-(out?easeOut(u):easeIn(u)*.35+u*.65));if(k==='defaite'){x.globalAlpha=Math.min(1,u*1.5)*.5;x.fillStyle='#3a1030';x.fillRect(0,0,W,H);x.globalAlpha=1}
  x.fillStyle=ink;x.beginPath();x.rect(0,0,W,H);if(r>1){if(k==='grotte')for(let i=36;i>=0;i--){const g=i/36*6.2832,q=r*(.82+.3*hash(i%36,7));i===36?x.moveTo(a+Math.cos(g)*q,b+Math.sin(g)*q):x.lineTo(a+Math.cos(g)*q,b+Math.sin(g)*q)}else{x.moveTo(a+r,b);x.arc(a,b,r,0,6.2832,true)}}x.fill('evenodd')}
 else if(k==='jour'||k==='nuage'){ // lumière du dehors, ou nuages traversés en vol
  if(k==='jour'){const g=x.createRadialGradient(a,b,0,a,b,R*(.15+u));g.addColorStop(0,`rgba(255,253,240,${Math.min(1,u*2)})`);g.addColorStop(.6,`rgba(255,250,226,${Math.min(1,u*1.4)})`);g.addColorStop(1,`rgba(255,244,205,${u})`);x.fillStyle=g;x.fillRect(0,0,W,H)}
  else{x.fillStyle='#f4fbff';const n=9;for(let i=0;i<n*7;i++){const X=(i%n+.5)/n*W,Y=((i/n|0)+.5)/7*H,q=Math.max(0,u*1.5-hash(i,3)*.5)*W/n*1.25;if(q>1){x.beginPath();x.arc(X+(hash(i,5)-.5)*20,Y+(hash(5,i)-.5)*20,q,0,7);x.fill()}}if(u>=1)x.fillRect(0,0,W,H)}}
 else if(k==='escalier'){const n=8,h=H/n;x.fillStyle=ink;for(let i=0;i<n;i++){const w=Math.max(0,Math.min(1,u*1.8-i*.1))*W;x.fillRect(out?W-w:0,i*h|0,w+1,h+2)}}
 else if(k==='arene'){const n=6,h=H/n;for(let i=0;i<n;i++){const w=Math.max(0,Math.min(1,u*1.6-i%3*.2))*(W+h);x.fillStyle=i%2?ink:c||'#c9402f';x.beginPath();if(i%2){x.moveTo(0,i*h);x.lineTo(w,i*h);x.lineTo(w-h,i*h+h+1);x.lineTo(0,i*h+h+1)}else{x.moveTo(W,i*h);x.lineTo(W-w,i*h);x.lineTo(W-w+h,i*h+h+1);x.lineTo(W,i*h+h+1)}x.fill()}}
 else if(k==='ligue'){ // deux lourds battants, qui cognent en se rejoignant
  const w=Math.ceil(W/2*(out?easeIn(u):Math.min(1,easeIn(u)*1.12)));for(const s of[0,1]){const X=s?W-w:0;x.fillStyle='#2b2350';x.fillRect(X,0,w,H);x.fillStyle='#1c1638';for(let j=0;j<4;j++)x.fillRect(s?X+14:X+w-W/2+14,H*(.06+j*.235),W/2-28,H*.19);x.fillStyle='#e0b04a';x.fillRect(s?X:X+w-4,0,4,H);x.fillRect(s?X+12:X+w-18,H/2-16,6,32)}}
 else{ // dalle de téléportation et Corde Sortie : des anneaux de lumière avalent le héros, qui tourne sur lui-même
  const blue=k==='dalle';x.globalAlpha=u*u;x.fillStyle=blue?'#dff6ff':'#fff6d8';x.fillRect(0,0,W,H);x.lineWidth=5;for(let i=0;i<6;i++){const q=((1-u)*1.6+i/6)%1;x.globalAlpha=(1-q)*Math.min(1,u*2);x.strokeStyle=i%2?'#ffffff':blue?'#6fc8f2':'#ffce5a';x.beginPath();x.ellipse(a,b,q*W*.7+4,q*W*.5+3,0,0,7);x.stroke()}}
 x.restore()}
// Le héros tourne sur lui-même tant que les anneaux se ferment
const spinHero=()=>{if(PASS&&!PASS.out&&!still()&&(PASS.k==='dalle'||PASS.k==='corde'))S.d=[0,2,1,3][(performance.now()-PASS.at)/70&3]};

/* ---------- Sons d'entrée en combat (scenes.js) ---------- */
const fightCall=k=>{if(k==='wild'){gust(260,2600,.5,.13,{att:.8});glide(180,620,.5,.03,{type:'sawtooth',att:.7})}else if(k==='trainer'){gust(400,1800,.32,.14,{att:.7});thump(.3,.26);glide(247,247,.3,.04,{type:'square',wait:.32})}else if(k==='boss'){thump(0,.32);thump(.3,.32);gust(200,3000,.75,.13,{att:.9});chimes([147,196,233],.1,.5,.035,{type:'sawtooth',wait:.35})}else{glide(58,40,1.2,.22,{type:'sine',att:.5});gust(140,700,.95,.2,{type:'lowpass',att:.8});chimes([311,294,233],.22,.6,.03,{wait:.2})}};

/* ---------- Vitesse du jeu ---------- */
// Un moteur qui s'emballe : plus vite et plus haut à ×5, et qui retombe quand on revient à la vitesse normale
const turboSound=()=>{const n=S.turbo;if(!n){glide(620,210,.28,.06);gust(1800,300,.26,.09);return}const hi=n===5,f=hi?520:380;gust(hi?700:500,hi?4200:2600,hi?.34:.24,.11,{att:.7});for(let i=0;i<(hi?5:2);i++)glide(f*1.19**i,f*1.19**(i+1),.07,.05,{type:'square',wait:i*(hi?.05:.085)})};

/* ---------- Départ de l'écran d'accueil ---------- */
// Les trois jets montent en puissance, explosent, et un éclair blanc mène à la partie ou au discours du Prof. Un appui abrège la montée
let BURST=false;
async function titleBurst(){if(window.FAST||BURST)return;BURST=true;const el=$('flash'),box=$('title'),A=ACCUEIL,calm=still(),charge=calm?0:1700,boom=calm?450:420;let t0=performance.now();
 if(now_)play(null);hush=t0+charge+boom+900;box.classList.add('burst');if(!A.on||calm)box.classList.add('plain');el.hidden=false;el.style.transition='none';el.style.opacity=0;
 if(!calm){ // feu, eau, plante : trois voix qui montent ensemble, sur un souffle qui s'ouvre
  const d=charge/1000;gust(180,2600,d+.12,.2,{att:.94,q:.6});glide(55,165,d+.1,.075,{type:'sawtooth',att:.9});glide(82,247,d+.1,.05,{type:'square',att:.92});glide(330,1320,d+.1,.035,{att:.94})}
 const hurry=e=>{e.preventDefault();e.stopPropagation();const t=performance.now();if(t-t0>350&&t-t0<charge)t0=t-charge};addEventListener('pointerdown',hurry,true);let blown=false;
 await new Promise(done=>{const go=()=>{const t=performance.now()-t0,u=charge?Math.min(1,t/charge):0,v=Math.max(0,Math.min(1,(t-charge)/boom));A.e=u*u*(3-2*u);A.x=v;box.style.setProperty('--e',A.e);
   if(v>0&&!blown){blown=true;if(!calm){thump(0,.55);gust(5200,160,1.5,.34,{type:'lowpass',att:.02});glide(70,28,1.2,.3,{type:'sine'})}chimes([523,659,784,1047,1568],.06,1.1,.045,{wait:calm?0:.2})}
   el.style.opacity=calm?v:Math.max(0,(v-.45)/.55);if(v<1&&!document.hidden)setTimeout(go,15);else{el.style.opacity=1;done()}};go()});
 removeEventListener('pointerdown',hurry,true);
 // L'écran est blanc : la suite s'affiche dessous, puis le blanc s'efface
 setTimeout(()=>{A.e=A.x=0;box.classList.remove('burst','plain');el.style.transition='opacity .75s ease-out';el.style.opacity=0;setTimeout(()=>{el.hidden=true;BURST=false},780)},140)}
