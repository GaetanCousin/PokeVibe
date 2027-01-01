// Ambiance : musiques composées par code (aucun fichier son), cycle jour/nuit et météo.

/* ---------- Heure ---------- */
// S.t : minutes écoulées depuis le début de la partie, à partir de minuit. Une seconde de jeu = une minute
const DAY=1440,START=480,hourOf=()=>((S?.t??START)%DAY)/60;
const clockText=()=>{const h=hourOf();return`${Math.floor(h)} h ${String(Math.floor(h%1*60)).padStart(2,'0')}`};
const phase=()=>{const h=hourOf();return h<5||h>=21.5?'Nuit':h<7.5?'Aube':h<18?'Jour':'Crépuscule'};
// Couleur du ciel selon l'heure, appliquée en multiplication sur le décor
const SKY=[[0,[112,124,192]],[4.6,[112,124,192]],[6,[226,178,186]],[7.8,[255,255,255]],[17,[255,255,255]],[19,[255,200,158]],[20.4,[172,142,196]],[21.8,[112,124,192]],[24,[112,124,192]]];
const skyColor=h=>{let i=1;while(SKY[i][0]<h)i++;const[a,p]=SKY[i-1],[b,q]=SKY[i],f=(h-a)/(b-a);return p.map((v,j)=>v+(q[j]-v)*f)};
const nightness=()=>{const h=hourOf();return h<5||h>21.5?1:h<7?(7-h)/2:h>19?(h-19)/2.5:0};

/* ---------- Météo ---------- */
// Elle change toutes les 3 heures de jeu, selon le climat du lieu. Elle joue sur les rencontres et sur la force des attaques
const WEATHER={clair:'temps clair',pluie:'pluie',orage:'orage',neige:'neige',brume:'brume',cendres:'pluie de cendres'};
const CLIMATE={plaine:{clair:66,pluie:20,brume:7,orage:7},foret:{clair:48,brume:30,pluie:17,orage:5},cote:{clair:58,pluie:24,orage:10,brume:8},mont:{clair:50,neige:38,brume:12},volcan:{clair:45,cendres:45,orage:10}};
const climateOf=id=>({v2:'mont',r3:'mont',r4:'mont',sommet:'mont',foret:'foret',parc:'foret',v6:'foret',volcan:'volcan',village:'cote',v5:'cote',v7:'cote'})[id]||(ZONES[id].kind==='sea'?'cote':'plaine');
const openAir=()=>['town','route','sea'].includes(ZONE?.kind);
const weatherOf=(id,t=S.t)=>{if(t<START+240)return'clair';const c=climateOf(id),w=seasonSky(CLIMATE[c],seasonAt(t));let r=hash(Math.floor(t/180)*13+Object.keys(CLIMATE).indexOf(c)*101,(S.seed|0)%5000)*100;return Object.keys(w).find(k=>(r-=w[k])<0)||'clair'};
// out : 1 dehors, 0 à l'abri. mix : intensité de la météo affichée. Tout change en fondu
const sky={out:1,kind:'clair',mix:0,last:0,flash:0,next:0},calmView=matchMedia('(prefers-reduced-motion:reduce)');
function skyTick(t){const dt=Math.min(100,t-sky.last)/1000;sky.last=t;const on=S.sky!==false,go=(v,to,s)=>v<to?Math.min(to,v+dt/s):Math.max(to,v-dt/s),want=on&&openAir()?weatherOf(ZONE.id):'clair';
 sky.out=go(sky.out,on&&openAir()?1:0,.8);if(want!==sky.kind){sky.mix=go(sky.mix,0,1.2);if(!sky.mix)sky.kind=want}else sky.mix=go(sky.mix,want==='clair'?0:1,2.5);
 if(sky.kind==='orage'&&sky.mix>.8&&t>sky.next){if(sky.next&&!calmView.matches)sky.flash=t;if(sky.next)thunder();sky.next=t+9000+Math.random()*14000}
 rainSound(sky.kind==='pluie'?sky.mix:sky.kind==='orage'?sky.mix*1.4:0)}
// Heure et météo telles que les règles les voient (à l'abri, le ciel ne compte pas)
const isNight=()=>phase()==='Nuit',skyNow=()=>openAir()&&S.sky!==false?weatherOf(ZONE.id):'clair';
const SKYBOOST={pluie:{maree:1.2,braise:.8},orage:{maree:1.2,braise:.8,foudre:1.2},neige:{glace:1.2},cendres:{braise:1.2,seve:.8},nuit:{spectre:1.15,tenebres:1.15}},FOGGY=.9;
const skyBoost=t=>{if(!B?.sky)return 1;return(SKYBOOST[B.sky.w]?.[t]||1)*(B.sky.night?SKYBOOST.nuit[t]||1:1)};
const wrap=(v,m)=>((v%m)+m)%m;
let FOG=null;
function drawWeather(x,W,H,t,X=0,Y=0){const k=sky.kind,m=sky.mix;if(!m||k==='clair')return;x.save();
 if(k==='pluie'||k==='orage'){x.strokeStyle=`rgba(190,220,245,${.55*m})`;x.lineWidth=1;x.beginPath();const n=W*H/(k==='orage'?1500:2300)*m|0,sl=k==='orage'?.38:.2;for(let i=0;i<n;i++){const v=430+i%5*50,y=wrap(i*97.3+t*v/1000-Y,H+30)-20,a=wrap(i*61.7-t*v*sl/1000-X,W+30)-10,l=9+i%4*2;x.moveTo(a|0,y|0);x.lineTo(a-l*sl|0,y+l|0)}x.stroke();
  x.fillStyle=`rgba(220,238,250,${.5*m})`;for(let i=0;i<n/5;i++){const c=(t/260+i*.37)%1,q=Math.floor(t/260+i*.37);x.fillRect(wrap(hash(i,q%977)*W*3-X,W)|0,wrap(hash(q%977,i)*H*3-Y,H)|0,c<.5?2:4,1)}}
 if(k==='neige'||k==='cendres'){const n=W*H/2600*m|0;for(let i=0;i<n;i++){const v=k==='neige'?34+i%4*12:22+i%3*8,s=1+i%3,y=wrap(i*83.1+t*v/1000-Y,H+8)-4,a=wrap(i*47.9+Math.sin(t/1400+i)*14-t*.008-X,W+8)-4;x.fillStyle=k==='neige'?`rgba(255,255,255,${.55+i%3*.15})`:i%6?`rgba(96,88,98,${.6})`:'rgba(238,120,80,.8)';x.fillRect(a|0,y|0,s,s)}
  x.fillStyle=k==='neige'?`rgba(225,236,255,${.12*m})`:`rgba(90,60,60,${.14*m})`;x.fillRect(0,0,W,H)}
 if(k==='brume'){FOG??=layer(256,128,f=>{for(let i=0;i<9;i++){const a=30+hash(i,3)*196,b=34+hash(3,i)*60,r=24+hash(i,i)*26,g=f.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'rgba(236,242,246,.5)');g.addColorStop(1,'rgba(236,242,246,0)');f.fillStyle=g;f.fillRect(0,0,256,128)}});
  x.fillStyle=`rgba(226,234,240,${.2*m})`;x.fillRect(0,0,W,H);x.globalAlpha=.75*m;x.imageSmoothingEnabled=true;for(let j=0;j<H/90+1;j++)for(let i=0;i<3;i++){const a=wrap(i*230+j*97+t*(.008+j%3*.004)-X,W+520)-260,b=j*90+Math.sin(t/3000+j)*8-wrap(Y,90);x.drawImage(FOG,a|0,b|0,300,150)}}
 x.restore();const f=t-sky.flash;if(sky.flash&&f<420){x.fillStyle=`rgba(235,240,255,${.32*(1-f/420)})`;x.fillRect(0,0,W,H)}}
// Teinte du ciel sur tout l'écran ; k réduit l'effet (combats)
function drawTint(x,W,H,k=1){const o=sky.out*k;if(!o)return;const dim=1-.16*sky.mix*(['pluie','orage'].includes(sky.kind)?sky.kind==='orage'?1.6:1:0),c=skyColor(hourOf()).map(v=>Math.round(255+(v*dim-255)*o));if(c.every(v=>v>=254))return;x.save();x.globalCompositeOperation='multiply';x.fillStyle=`rgb(${c})`;x.fillRect(0,0,W,H);x.restore()}
// Halos des portes et du joueur, la nuit
let GLOW=null;
function drawLights(x,list,t){const n=nightness()*sky.out;if(n<=0)return;GLOW??=layer(128,128,g=>{const r=g.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'rgba(255,206,120,.85)');r.addColorStop(.4,'rgba(255,180,90,.32)');r.addColorStop(1,'rgba(255,160,70,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
 x.save();x.globalCompositeOperation='lighter';for(const[a,b,r,k]of list){x.globalAlpha=n*k*(.94+Math.sin(t/330+a)*.06);x.drawImage(GLOW,a-r,b-r,r*2,r*2)}x.restore()}

/* ---------- Musique ---------- */
/* Un thème = une gamme, une suite d'accords (un par mesure) et un caractère. La mélodie est tirée d'une graine fixe :
   elle pose des notes de l'accord sur les temps forts et avance par degrés voisins entre deux. Toujours la même pour un lieu donné */
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],DOR=[0,2,3,5,7,9,10],LYD=[0,2,4,6,7,9,11];
const THEMES={
 titre:   {bpm:88, root:62,mode:MAJ,prog:[0,4,5,3,0,4,3,4],seed:11,lead:'triangle',bass:'long',arp:1,drum:0},
 village: {bpm:96, root:65,mode:MAJ,prog:[0,3,0,4,5,3,4,0],seed:23,lead:'triangle',bass:'bounce',arp:1,drum:1},
 ville:   {bpm:112,root:60,mode:MAJ,prog:[0,5,3,4,0,5,1,4],seed:37,lead:'square',bass:'bounce',arp:1,drum:2},
 route:   {bpm:126,root:67,mode:MAJ,prog:[0,4,5,3,0,4,3,4],seed:41,lead:'square',bass:'walk',arp:0,drum:3},
 montagne:{bpm:104,root:62,mode:DOR,prog:[0,3,6,0,2,3,6,4],seed:53,lead:'square',bass:'walk',arp:0,drum:2},
 foret:   {bpm:92, root:64,mode:DOR,prog:[0,3,0,6,0,3,4,0],seed:67,lead:'triangle',bass:'long',arp:1,drum:1},
 mer:     {bpm:84, root:65,mode:LYD,prog:[0,1,0,4,5,1,4,0],seed:71,lead:'triangle',bass:'long',arp:1,drum:1},
 volcan:  {bpm:100,root:57,mode:MIN,prog:[0,5,6,0,3,5,4,0],seed:83,lead:'square',bass:'walk',arp:0,drum:2},
 grotte:  {bpm:72, root:57,mode:MIN,prog:[0,5,3,0,0,6,3,4],seed:97,lead:'sine',bass:'long',arp:1,drum:0},
 maison:  {bpm:90, root:67,mode:MAJ,prog:[0,3,1,4,0,3,4,0],seed:101,lead:'triangle',bass:'bounce',arp:0,drum:0},
 soin:    {bpm:104,root:69,mode:MAJ,prog:[0,5,3,4,0,3,4,0],seed:113,lead:'triangle',bass:'bounce',arp:1,drum:1},
 arene:   {bpm:120,root:60,mode:DOR,prog:[0,6,3,4,0,6,5,4],seed:127,lead:'square',bass:'walk',arp:0,drum:3},
 ligue:   {bpm:84, root:58,mode:MIN,prog:[0,5,2,6,3,0,5,4],seed:131,lead:'square',bass:'long',arp:1,drum:2},
 sauvage: {bpm:152,root:57,mode:MIN,prog:[0,0,5,6,0,0,3,4],seed:149,lead:'square',bass:'walk',arp:0,drum:4},
 dresseur:{bpm:148,root:62,mode:DOR,prog:[0,3,6,4,0,3,5,4],seed:151,lead:'square',bass:'walk',arp:0,drum:4},
 champion:{bpm:160,root:59,mode:MIN,prog:[0,5,6,4,0,3,5,4],seed:163,lead:'square',bass:'walk',arp:1,drum:4},
 fin:     {bpm:66, root:57,mode:MIN,prog:[0,3,5,4,0,3,4,0],seed:173,lead:'triangle',bass:'long',arp:0,drum:0}};
// Partition : [temps en doubles croches, note midi, durée, voix], sur 16 mesures (A A B A)
function compose(th){let s=th.seed*7919;const r=()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,((s^s>>>13)>>>0)/4294967296),pickR=a=>a[r()*a.length|0],
  pitch=d=>th.root+12*Math.floor(d/7)+th.mode[wrap(d,7)],notes=[],slow=th.bpm<95,
  RH=slow?[[4,4],[6,2],[2,2,4],[4,2,2],[3,1,4]]:[[2,2,2,2],[3,1,2,2],[2,1,1,4],[1,1,2,2,2],[2,2,4],[3,3,2]];
 const phrase=()=>[0,1,2,3].map(b=>({rh:b===3?pickR([[4,4],[2,2,4],[6,2]]):pickR(RH),mv:Array.from({length:8},()=>pickR([-1,1,-1,1,2,-2])),up:r()})),A=phrase(),Bp=phrase();
 [A,A,Bp,A].forEach((ph,part)=>{let d=part===2?9:7;for(let b=0;b<4;b++){const bar=part*4+b,deg=th.prog[(part%2*4+b)%8],chord=[0,2,4].map(k=>deg+k),t0=bar*16,cell=ph[b];
   // mélodie
   let e=0;cell.rh.forEach((len,i)=>{const strong=e%4===0;if(strong){const opts=[-7,0,7,14].flatMap(o=>chord.map(c=>c+o)).filter(v=>v>=4&&v<=14);const aim=d+(cell.up>.5?1:-1);d=opts.sort((a,c)=>Math.abs(a-aim)-Math.abs(c-aim))[0]}else{d+=cell.mv[i];if(d>14)d-=2;if(d<4)d+=2}
    const last=b===3&&i===cell.rh.length-1;if(!(cell.rh.length>4&&i===2&&part===1))notes.push([t0+e*2,pitch(d),len*2*(last?.95:.85),'lead']);e+=len});
   // basse, arpège, percussions
   const low=pitch(deg)-24,b5=pitch(deg+4)-24,L=low<34?12:0;
   if(th.bass==='long')notes.push([t0,low+L,14,'bass'],[t0+12,b5+L,3.5,'bass']);
   if(th.bass==='bounce')for(const[p,n]of[[0,low],[4,b5],[8,low],[12,b5]])notes.push([t0+p,n+L,2.6,'bass']);
   if(th.bass==='walk')for(let p=0;p<16;p+=2)notes.push([t0+p,(p%8===6?b5:p%4===2?low+12:low)+L,1.6,'bass']);
   if(th.arp)for(let p=0;p<16;p+=2)notes.push([t0+p,pitch(chord[[0,1,2,1][p/2%4]]),1.7,'arp']);
   if(th.drum)for(let p=0;p<16;p+=2){if(p%8===0||th.drum>3&&p===10)notes.push([t0+p,0,1,'kick']);if(p%8===4&&th.drum>1)notes.push([t0+p,0,1,'snare']);if(th.drum>2||p%4===2)notes.push([t0+p,0,1,'hat'])}}});
 return notes.sort((a,b)=>a[0]-b[0])}
const SONG={};let master=null,noise=null,now_=null,rain=null;
function audio(){try{ac??=new AudioContext();if(!master){const c=ac.createDynamicsCompressor();master=ac.createGain();master.gain.value=.8;master.connect(c).connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state==='suspended'&&!document.hidden)ac.resume();return ac}catch{return null}}
const VOICE={lead:[.05,.012],bass:[.085,.01],arp:[.022,.006]};
// Le gain part de 0 : sans cela, le premier échantillon claque
function note(out,th,[,m,,v],at,len){
 if(v==='kick'){const o=ac.createOscillator(),g=ac.createGain();g.gain.value=0;o.frequency.setValueAtTime(130,at);o.frequency.exponentialRampToValueAtTime(42,at+.11);g.gain.setValueAtTime(.13,at);g.gain.exponentialRampToValueAtTime(.001,at+.14);o.connect(g).connect(out);o.start(at);o.stop(at+.16);return}
 if(v==='snare'||v==='hat'){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),l=v==='hat'?.035:.11;n.buffer=noise;g.gain.value=0;f.type='highpass';f.frequency.value=v==='hat'?7500:1700;g.gain.setValueAtTime(v==='hat'?.016:.045,at);g.gain.exponentialRampToValueAtTime(.001,at+l);n.connect(f).connect(g).connect(out);n.start(at,Math.random()*.8);n.stop(at+l+.02);return}
 const[vol,att]=VOICE[v],o=ac.createOscillator(),g=ac.createGain(),k=v==='lead'&&th.lead==='square'?.55:v==='lead'&&th.lead!=='square'?1.25:1;g.gain.value=0;o.type=v==='lead'?th.lead:v==='bass'?'triangle':'square';o.frequency.value=440*2**((m-69)/12);
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(vol*k,at+att);g.gain.setTargetAtTime(vol*k*.55,at+att,.12);g.gain.setTargetAtTime(.0001,at+len*.85,.04);o.connect(g).connect(out);o.start(at);o.stop(at+len+.2)}
function play(key){if(now_?.key===key)return;const old=now_;now_=null;if(old){old.g.gain.cancelScheduledValues(ac.currentTime);old.g.gain.setTargetAtTime(0,ac.currentTime,key==='sauvage'||key==='dresseur'||key==='champion'?.05:.25);setTimeout(()=>old.g.disconnect(),1800)}
 if(!key||!audio())return;const th=THEMES[key],g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=3800;g.gain.value=0;g.gain.setTargetAtTime(1,ac.currentTime+.05,.3);f.connect(g).connect(musicBus());
 now_={key,th,g,f,song:SONG[key]??=compose(th),i:0,t0:ac.currentTime+.12}}
// Programme les notes un peu à l'avance ; la nuit, le son est plus doux et plus lent
function musicTick(){const p=now_;if(!p||ac.state!=='running')return;const night=openAir()&&!B?nightness():0;if(p.i===0||p.step===undefined){p.fast=B?.last?1.18:1;p.step=60/(p.th.bpm*p.fast*(1-.08*night))/4;p.f.frequency.setTargetAtTime(3800-2200*night,ac.currentTime,.5)}
 if(p.fast!==(B?.last?1.18:1)){const k=p.fast;p.fast=B?.last?1.18:1;const was=p.step;p.step*=k/p.fast;p.t0=ac.currentTime-(ac.currentTime-p.t0)*p.step/was} // dernier Pokémon du champion : la musique accélère
 if(ac.currentTime-p.t0>p.step*300)p.t0=ac.currentTime-p.step*(p.song[p.i]?.[0]??0)+.05; // retour d'une longue pause
 for(let n=0;n<80;n++){const e=p.song[p.i],at=p.t0+e[0]*p.step;if(at>ac.currentTime+.35)return;if(at>ac.currentTime-.03)note(p.f,p.th,e,Math.max(at,ac.currentTime),e[2]*p.step);if(++p.i>=p.song.length){p.i=0;p.t0+=256*p.step;p.step=undefined;return}}}
// Quel thème pour la situation actuelle ?
function themeNow(){if(mode==='title')return'titre';if(mode==='over')return'fin';if(B){const o=B.opt;return o.unique||o.gym?'champion':o.name?'dresseur':'sauvage'}const k=ZONE.kind,id=ZONE.id;
 return k==='gym'?'arene':k==='hall'||id==='etage'?'ligue':k==='cave'?'grotte':k==='room'?/_(center|shop|magasin)/.test(id)?'soin':'maison':id==='village'?'village':id==='volcan'?'volcan':id==='plateau'?'ligue':['foret','parc','v6'].includes(id)?'foret':['v2','r3','r4','sommet'].includes(id)?'montagne':k==='sea'&&id!=='piste'?'mer':k==='town'?'ville':'route'}
let gesture=false,wanted='',since=0;
setInterval(()=>{if(!gesture||window.FAST||!S||document.hidden)return;if(setVolumes.at!==S.vsnd+'/'+S.vmus)setVolumes();if(S.music===false){if(now_)play(null);return}const k=themeNow(),t=performance.now();if(k!==wanted){wanted=k;since=t}
 if(now_?.key!==k&&(t-since>(B||!now_?0:700))&&t>hush)play(k);musicTick()},90); // le thème d'un lieu attend un peu, pour ne pas changer à chaque frontière frôlée
let hush=0;
// Petite fanfare de victoire, contre un dresseur seulement, puis la musique du lieu reprend
function fanfare(){if(!gesture||window.FAST||S.music===false||!audio()||ac.state!=='running')return;play(null);hush=performance.now()+1700;const th={lead:'square'},g=ac.createGain();g.connect(musicOut());[[0,67,.12],[.13,67,.12],[.26,67,.12],[.39,72,.34],[.74,69,.18],[.93,74,.6]].forEach(([t,m,l])=>{note(g,th,[0,m,0,'lead'],ac.currentTime+.05+t,l);note(g,th,[0,m-12,0,'bass'],ac.currentTime+.05+t,l)});setTimeout(()=>g.disconnect(),2500)}
function rainSound(v){if(!gesture||window.FAST||!ac||!master)return;if(S.snd===false||document.hidden)v=0;if(!rain){if(!v)return;const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise;n.loop=true;f.type='bandpass';f.frequency.value=2600;f.Q.value=.4;g.gain.value=0;n.connect(f).connect(g).connect(soundBus());n.start();rain=g}
 const to=B?v*.4:v;if(Math.abs((rain.v||0)-to)>.02||!to&&rain.v){rain.v=to;rain.gain.setTargetAtTime(to*.028,ac.currentTime,.4)}}
function thunder(){if(!gesture||window.FAST||!ac||!master||S.snd===false||document.hidden)return;const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+.5+Math.random();n.buffer=noise;n.loop=true;g.gain.value=0;f.type='lowpass';f.frequency.setValueAtTime(240,t);f.frequency.exponentialRampToValueAtTime(60,t+1.8);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16,t+.06);g.gain.exponentialRampToValueAtTime(.001,t+2);n.connect(f).connect(g).connect(soundBus());n.start(t);n.stop(t+2.1)}
// Le navigateur n'autorise le son qu'après un geste
for(const ev of['pointerup','keydown'])addEventListener(ev,()=>{gesture=true;if(S&&(S.music!==false||S.snd))audio()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!ac)return;document.hidden?ac.suspend():ac.resume()});
