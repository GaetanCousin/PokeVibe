/* Sons des attaques, composés par code : chaque attaque mélange la matière de son type (feu, eau, glace…) et un geste (griffe, morsure, coup, rayon, chute, tempête).
   Rien sous 140 Hz : un haut-parleur de téléphone ne le rendrait pas. Calculés une fois par partie, ramenés au même volume, puis rejoués. */
const GESTURE={slash:'cut aerial-ace scratch slash fury-swipes razor-leaf drill-peck wing-attack vice-grip guillotine karate-chop peck pin-missile twineedle clamp sky-attack',bite:'bite hyper-fang super-fang leech-life lick',punch:'strength fly brick-break quick-attack tackle pound body-slam slam stomp headbutt horn-attack horn-drill take-down double-edge thrash rage double-kick low-kick jump-kick high-jump-kick rolling-kick mega-kick mega-punch fire-punch ice-punch thunder-punch comet-punch dizzy-punch double-slap submission seismic-toss counter skull-bash waterfall crabhammer wrap bind constrict vine-whip bone-club fury-attack egg-bomb',beam:'surf bubble-beam thunderbolt flamethrower hydro-pump solar-beam ice-beam aurora-beam psybeam hyper-beam dragon-rage thunder-shock water-gun tri-attack sonic-boom',fall:'rock-tomb rock-throw rock-slide earthquake dig bonemerang barrage'};
const gestureOf=k=>Object.keys(GESTURE).find(g=>GESTURE[g].split(' ').includes(k))||(MOVES[k].p>=95?'storm':'shot');
const MOVEKEY=new Map(Object.entries(MOVES).map(([k,m])=>[m,k])),moveKey=m=>MOVEKEY.get(m)||Object.keys(MOVES).find(k=>MOVES[k].n===m?.n);
// Partition d'une attaque dans le contexte c. T = note, N = souffle filtré. Temps en secondes
function scoreMove(c,k){const m=MOVES[k],g=m.c!=='x'?gestureOf(k):'aura',h=hash(k.length*31+k.charCodeAt(0),k.charCodeAt(k.length-1)*7+k.charCodeAt(1)),rnd=(s=>()=>{s=s*16807%2147483647;return s/2147483647})(1+(h*1e6|0)),q=.86+h*.3,D={slash:.5,bite:.5,punch:.45,beam:.85,fall:.8,storm:1.45,shot:.65,aura:.8}[g],out=c.createGain(),nb=c.createBuffer(1,c.sampleRate,c.sampleRate),nd=nb.getChannelData(0);const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=140;out.connect(hp).connect(c.destination);for(let i=0;i<nd.length;i++)nd[i]=rnd()*2-1;
 const env=(G,t,d,v,a)=>{G.gain.setValueAtTime(.0001,t);G.gain.linearRampToValueAtTime(v,t+Math.min(a,d*.8));G.gain.exponentialRampToValueAtTime(.0008,t+d)};
 const T=(type,f0,f1,t,d,v,{a=.006,vf=0,vd=0}={})=>{const o=c.createOscillator(),G=c.createGain();o.type=type;o.frequency.setValueAtTime(f0*q,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1*q),t+d);if(vf){const l=c.createOscillator(),w=c.createGain();l.frequency.value=vf;w.gain.value=vd;l.connect(w).connect(o.frequency);l.start(t);l.stop(t+d)}env(G,t,d,v,a);o.connect(G).connect(out);o.start(t);o.stop(t+d+.02)};
 const N=(type,f0,f1,Q,t,d,v,a=.01)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),G=c.createGain();s.buffer=nb;s.loop=true;f.type=type;f.Q.value=Q;f.frequency.setValueAtTime(f0*q,t);f.frequency.exponentialRampToValueAtTime(f1*q,t+d);env(G,t,d,v,a);s.connect(f).connect(G).connect(out);s.start(t,rnd()*.8);s.stop(t+d+.02)};
 const some=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i/n)},big=g==='storm';
 // Matière de chaque type : t = départ, d = durée
 const M={
  normal:(t,d)=>{N('bandpass',500,1700,1,t,d*.5,.5,d*.3);T('triangle',240,110,t+d*.3,d*.4,.4)},
  braise:(t,d)=>{N('bandpass',420,1500,.7,t,d,.9,d*.35);T('sawtooth',95,55,t,d,.16,{a:d*.3});some(d*26|0,()=>N('highpass',2600,1800,1,t+rnd()*d*.9,.03,.35,.002))},
  maree:(t,d)=>{N('bandpass',1300,420,1.1,t,d,.8,d*.25);some(d*13|0,()=>{const f=260+rnd()*500;T('sine',f,f*2.1,t+rnd()*d*.85,.08,.35)})},
  seve:(t,d)=>{some(Math.max(2,d*7|0),(i,u)=>N('highpass',2400+u*1500,5200,1,t+u*d,.13,.55,.05));T('triangle',430,760,t,d,.25,{a:d*.3})},
  foudre:(t,d)=>{some(d*34|0,()=>{const f=90+rnd()**2*1900;T(rnd()<.5?'sawtooth':'square',f,f*(.5+rnd()),t+rnd()*d*.9,.045,.42,{a:.002})});N('highpass',3000,5200,.8,t,d,.4,.004);T('sawtooth',120,70,t,d,.2)},
  glace:(t,d)=>{some(d*13|0,(i,u)=>{const f=[1568,1976,2349,2637,3136][rnd()*5|0];T('sine',f,f*.99,t+u*d,.28,.3,{a:.003})});N('highpass',6500,3800,.8,t,d,.35,d*.3)},
  combat:(t,d)=>{N('bandpass',380,1500,1.2,t,d*.35,.7,d*.2);T('sine',190,55,t+d*.3,d*.5,1,{a:.003});N('lowpass',900,260,.7,t+d*.3,.1,.8,.002)},
  poison:(t,d)=>{some(d*11|0,(i,u)=>{const f=130+rnd()*170;T('sine',f,f*2.4,t+u*d,.12,.6,{a:.01})});N('lowpass',700,260,3,t,d,.45,d*.2)},
  sol:(t,d)=>{N('bandpass',520,240,1,t,d,1.6,d*.12);T('triangle',210,95,t,d,.8,{a:.01,vf:13,vd:28});some(d*9|0,()=>N('bandpass',900,500,2,t+rnd()*d*.85,.06,.7,.003))},
  vent:(t,d)=>{N('bandpass',420,2300,1.6,t,d*.6,.9,d*.4);N('bandpass',2100,520,1.6,t+d*.45,d*.55,.8,.05)},
  psy:(t,d)=>{T('sine',330,920,t,d,.5,{a:d*.3,vf:9,vd:46});T('sine',498,1370,t,d,.32,{a:d*.3,vf:9,vd:60})},
  insecte:(t,d)=>{some(Math.max(2,d*6|0),(i,u)=>T('sawtooth',210+rnd()*60,260,t+u*d,.11,.45,{a:.02,vf:58,vd:90}));N('highpass',3800,4600,1,t,d,.2,.02)},
  roche:(t,d)=>{some(Math.max(2,d*5|0),(i,u)=>{const z=t+u*d+rnd()*.03;T('sine',150-u*30,48,z,.17,.95,{a:.002});N('lowpass',1100,300,.8,z,.12,1,.002)})},
  spectre:(t,d)=>{T('sine',760,170,t,d,.5,{a:d*.25,vf:5.5,vd:40});T('triangle',385,92,t+.05,d*.9,.3,{a:d*.3,vf:6,vd:16});N('bandpass',900,340,4,t,d,.5,d*.4)},
  dragon:(t,d)=>{T('sawtooth',92,190,t,d*.55,.45,{a:.05,vf:27,vd:22});T('sawtooth',190,64,t+d*.5,d*.5,.45,{vf:27,vd:22});N('bandpass',620,980,1.2,t,d,.7,d*.3)},
  tenebres:(t,d)=>{N('lowpass',240,1500,2,t,d*.6,.9,d*.5);T('sawtooth',250,52,t+d*.3,d*.65,.42);T('square',125,31,t+d*.3,d*.6,.14)},
  acier:(t,d)=>{for(const[f,v]of[[810,.4],[1370,.3],[2210,.22],[3190,.14]])T('sine',f,f*.995,t,Math.max(.4,d),v,{a:.002});N('highpass',4000,3000,1,t,.05,.7,.001)},
  brume:(t,d)=>{some(Math.max(4,d*10|0),(i,u)=>{const f=[1047,1319,1568,2093,2637][i%5];T('sine',f,f,t+u*d*.8,.26,.3,{a:.004});T('triangle',f*2,f*2,t+u*d*.8,.12,.07)})}};
 const mat=(t,d)=>(M[m.t]||M.normal)(t,d),thud=(t,v=1)=>{T('sine',170,46,t,.2,v,{a:.002});N('lowpass',1300,350,.7,t,.07,v*.9,.001)},cutAir=(t,v=.8)=>N('bandpass',1800,7200,1.4,t,.11,v,.03),snap=t=>{N('bandpass',2300,900,1.5,t,.045,1.3,.001);T('square',310,85,t,.07,.4,{a:.001})};
 if(m.c==='x'){// soutien et statuts
  const up=[523,659,784,1047],scale=(l,w,s=.24)=>l.forEach((f,i)=>{T('triangle',f,f,i*w,s,.5);T('sine',f*2,f*2,i*w,s,.16)});
  if(['heal','rest'].includes(m.f))scale([659,784,988,1319,1568],.11,.4);else if(/atk|spa|spe/.test(m.up)){scale(up,.075);T('sawtooth',130,390,0,.4,.16)}else if(m.up||['ls','rf','sub','mist'].includes(m.f)){scale([392,523,784],.1,.3);M.acier(.24,.4)}
  else if(m.dn)scale([784,622,466,349],.095);else if(m.st==='slp')[659,523,587,440].forEach((f,i)=>T('sine',f,f*.98,i*.17,.4,.5,{a:.05,vf:5,vd:7}));else mat(0,.8);return}
 if(g==='slash'){cutAir(0);cutAir(.12,1);mat(.08,.4)}
 if(g==='bite'){mat(0,.24);snap(.2);snap(.3)}
 if(g==='punch'){N('bandpass',420,1900,1.1,0,.16,.7,.12);if(m.t!=='normal'&&m.t!=='combat')mat(.02,.36);thud(.15,1);if(m.hits)thud(.31,1);if(m.p>=95)N('lowpass',420,90,1,.16,.45,1.2,.005)}
 if(g==='beam'){T('sawtooth',300,900,0,.18,.16,{a:.1});mat(.1,.75);T('triangle',520,460,.14,.6,.16,{vf:30,vd:26})}
 if(g==='fall'){mat(0,.7);for(const t of[.18,.36,.52])thud(t,.6)}
 if(g==='shot')mat(0,D);
 if(big){mat(0,.75);mat(.4,.95);N('lowpass',300,80,1,.05,1.25,.9,.5);thud(.62,.8)}}
const MVSND={buf:{},ask:{}};
// Calcule le son d'une attaque et le met au volume commun
function bakeMove(k){return MVSND.ask[k]??=(async()=>{try{const C=self.OfflineAudioContext||self.webkitOfflineAudioContext,R=22050,c=new C(1,R*1.7|0,R);scoreMove(c,k);const b=await new Promise((ok,no)=>{c.oncomplete=e=>ok(e.renderedBuffer);const p=c.startRendering();p?.then(ok,no)}),d=b.getChannelData(0),w=R*.06|0;let s=0,top=0,pk=0;
 for(let i=0;i<d.length;i++){s+=d[i]*d[i]-(i>=w?d[i-w]**2:0);top=Math.max(top,s);pk=Math.max(pk,Math.abs(d[i]))}const v=Math.min(.24/Math.sqrt(top/w||1),.95/(pk||1));for(let i=0;i<d.length;i++)d[i]*=v;return MVSND.buf[k]=b}catch{return null}})()}
// Prépare les attaques des créatures présentes
const warmMoves=(...l)=>{if(S?.snd&&!window.FAST)for(const c of l)for(const k of c?.mv||[])bakeMove(k)};
function moveSound(k){if(!k||!S?.snd||window.FAST||document.hidden||!audio())return false;const play=b=>{if(!b)return;const n=ac.createBufferSource(),g=ac.createGain(),old=MVSND.on;if(old){old.g.gain.setTargetAtTime(0,ac.currentTime,.02);try{old.n.stop(ac.currentTime+.1)}catch{}}n.buffer=b;n.playbackRate.value=Math.min(1.8,1/(B?Math.max(.55,pace()):1));g.gain.value=.3;n.connect(g).connect(soundBus());n.start();MVSND.on={n,g};MVSND.last=k};
 MVSND.buf[k]?play(MVSND.buf[k]):bakeMove(k).then(play);return true}
