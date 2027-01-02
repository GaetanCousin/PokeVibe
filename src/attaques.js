/* Sons des attaques. Base : les vrais sons du jeu (coups, lame, souffle, cris), ralentis, filtrés et empilés ; par-dessus, la matière du type (feu, eau, glace…), puis un écho.
   Le son suit le geste (gestes.js) : élan, départ du jet (rel), choc (hit), fin du jet (end). Calculé une fois par partie, ramené au même volume, puis rejoué.
   Rien sous 110 Hz : un haut-parleur de téléphone ne le rendrait pas. */
const GESTURE={slash:'cut aerial-ace scratch slash fury-swipes razor-leaf drill-peck wing-attack vice-grip guillotine karate-chop peck pin-missile twineedle clamp sky-attack',bite:'bite hyper-fang super-fang leech-life lick',punch:'strength fly brick-break quick-attack tackle pound body-slam slam stomp headbutt horn-attack horn-drill take-down double-edge thrash rage double-kick low-kick jump-kick high-jump-kick rolling-kick mega-kick mega-punch fire-punch ice-punch thunder-punch comet-punch dizzy-punch double-slap submission seismic-toss counter skull-bash waterfall crabhammer wrap bind constrict vine-whip bone-club fury-attack egg-bomb',beam:'surf bubble-beam thunderbolt flamethrower hydro-pump solar-beam ice-beam aurora-beam psybeam hyper-beam dragon-rage thunder-shock water-gun tri-attack sonic-boom',fall:'rock-tomb rock-throw rock-slide earthquake dig bonemerang barrage'};
const gestureOf=k=>Object.keys(GESTURE).find(g=>GESTURE[g].split(' ').includes(k))||(MOVES[k].p>=95?'storm':'shot');
const MOVEKEY=new Map(Object.entries(MOVES).map(([k,m])=>[m,k])),moveKey=m=>MOVEKEY.get(m)||Object.keys(MOVES).find(k=>MOVES[k].n===m?.n);
// Partition d'une attaque dans le contexte c. T = note, N = souffle filtré. Temps en secondes
function scoreMove(c,k){const m=MOVES[k],g=m.c!=='x'?gestureOf(k):'aura',h=hash(k.length*31+k.charCodeAt(0),k.charCodeAt(k.length-1)*7+k.charCodeAt(1)),rnd=(s=>()=>{s=s*16807%2147483647;return s/2147483647})(1+(h*1e6|0)),q=.86+h*.3,L=MOVELEN(k),{H,R0,R1,each}=L,f=SHOWF(k),out=c.createGain(),nb=c.createBuffer(1,c.sampleRate,c.sampleRate),nd=nb.getChannelData(0);const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=110;for(let i=0;i<nd.length;i++)nd[i]=rnd()*2-1;
 // Saturation douce, puis écho de grande salle pour les attaques puissantes
 const sat=c.createWaveShaper(),cu=new Float32Array(513);for(let i=0;i<513;i++)cu[i]=Math.tanh((i/256-1)*1.9);sat.curve=cu;out.connect(hp).connect(sat).connect(c.destination);
 const wet=c.createConvolver(),wg=c.createGain(),il=c.sampleRate*(.35+f*.75)|0,ir=c.createBuffer(1,il,c.sampleRate),id=ir.getChannelData(0);for(let i=0;i<il;i++)id[i]=(rnd()*2-1)*(1-i/il)**2.6;wet.buffer=ir;wg.gain.value=each?.08:.16+f*.16;hp.connect(wet).connect(wg).connect(c.destination);
 const env=(G,t,d,v,a)=>{G.gain.setValueAtTime(.0001,t);G.gain.linearRampToValueAtTime(v,t+Math.min(a,d*.8));G.gain.exponentialRampToValueAtTime(.0008,t+d)};
 const T=(type,f0,f1,t,d,v,{a=.006,vf=0,vd=0}={})=>{const o=c.createOscillator(),G=c.createGain();o.type=type;o.frequency.setValueAtTime(f0*q,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1*q),t+d);if(vf){const l=c.createOscillator(),w=c.createGain();l.frequency.value=vf;w.gain.value=vd;l.connect(w).connect(o.frequency);l.start(t);l.stop(t+d)}env(G,t,d,v,a);o.connect(G).connect(out);o.start(t);o.stop(t+d+.02)};
 const N=(type,f0,f1,Q,t,d,v,a=.01)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),G=c.createGain();s.buffer=nb;s.loop=true;f.type=type;f.Q.value=Q;f.frequency.setValueAtTime(f0*q,t);f.frequency.exponentialRampToValueAtTime(f1*q,t+d);env(G,t,d,v,a);s.connect(f).connect(G).connect(out);s.start(t,rnd()*.8);s.stop(t+d+.02)};
 const some=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i/n)};
 // Vrai son du jeu (nom d'effet, ou numéro d'un cri) au temps t : r vitesse, v volume, from départ dans le son, dur durée, lp et hp filtres, a montée
 const X=(name,t,{r=1,r1=r,v=1,from=0,dur=0,lp=0,hp=0,a=.003}={})=>{const cr=typeof name==='number',S0=cr?CRIES:FXSND,l=cr?CRIES.at?.[name-1]:FXSND.at?.[name];if(!l||!S0.pcm)return;const b=c.createBuffer(1,l[1]-l[0],22050),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=S0.pcm[l[0]+i]/32768;const w=cr?CRIES.rate/22050:1,s=c.createBufferSource(),G=c.createGain();s.buffer=b;t=Math.max(0,t);const len=dur||(b.duration-from)/(Math.min(r,r1)*w);s.playbackRate.setValueAtTime(r*w,t);if(r1!==r)s.playbackRate.linearRampToValueAtTime(r1*w,t+len);G.gain.setValueAtTime(.0001,t);G.gain.linearRampToValueAtTime(v,t+a);if(dur){G.gain.setValueAtTime(v,t+Math.max(a,dur*.55));G.gain.linearRampToValueAtTime(.0001,t+dur)}let o=s;for(const[ty,fr]of[['lowpass',lp],['highpass',hp]])if(fr){const q=c.createBiquadFilter();q.type=ty;q.frequency.value=fr;o.connect(q);o=q}o.connect(G).connect(out);s.start(t,from);s.stop(t+len+.03)};
 // Coup : vrai impact ralenti, grave qui tombe, craquement. p : force
 const boom=(t,p=1)=>{X('fort',t,{r:.82-p*.3,v:.75+p*.4,lp:2200+p*1800});X('normal',t,{r:.7,v:.6});X('ko',t,{r:.55-p*.12,v:.35*p,lp:1200});T('sine',190,42,t,.22+p*.3,1,{a:.002});N('lowpass',2600,160,.7,t,.16+p*.34,.9*p,.002)};
 // Élan : lancer qui accélère jusqu'au choc
 const rush=(t,d,v=.6)=>{X('lance',t,{r:.7,r1:1.5,v,dur:Math.max(.1,d),a:d*.5});N('bandpass',380,2600,1.3,t,d,v*.7,d*.85)};
 // Lame : vrai son de coupe, plus ou moins lourd
 const blade=(t,r=1,v=1)=>{X('coupe',t,{r,v});N('highpass',5200,2400,1,t,.1,v*.35,.01)};
 // Montée en puissance avant une grande attaque
 const swell=(t,d)=>{if(d<.15)return;N('bandpass',160,2600,1.4,t,d,.5,d*.94);T('sawtooth',62,250,t,d,.24,{a:d*.9,vf:11,vd:9});X('rappel',t+d*.35,{r:.4,r1:.95,v:.4,dur:d*.65,a:d*.5})};
 // Matière de chaque type : t = départ, d = durée
 const M={
  normal:(t,d)=>{N('bandpass',500,1700,1,t,d*.5,.5,d*.3);T('triangle',240,110,t+d*.3,d*.4,.4)},
  braise:(t,d)=>{X('fort',t,{r:.42,v:.55,lp:1500,dur:Math.min(d,1.6),a:.03});some(Math.ceil(d/.22),(i,u)=>N('bandpass',330+rnd()*260,780+rnd()*700,.6,t+u*d,Math.min(d,.5),.75,.12));T('sawtooth',95,55,t,d,.16,{a:d*.3});some(d*26|0,()=>N('highpass',2600,1800,1,t+rnd()*d*.9,.03,.35,.002))},
  maree:(t,d)=>{some(Math.ceil(d/.26),(i,u)=>{X('fuite',t+u*d,{r:.5+rnd()*.25,v:.5,dur:Math.min(d,.6),a:.08,lp:3200});N('bandpass',1500-rnd()*500,520,.8,t+u*d,Math.min(d,.55),.55,.1)});N('lowpass',420,240,.8,t,d,.7,d*.2);some(d*13|0,()=>{const f=260+rnd()*500;T('sine',f,f*2.1,t+rnd()*d*.85,.08,.35)})},
  seve:(t,d)=>{X('coupe',t,{r:1.35,v:.35,dur:.3});some(Math.max(2,d*7|0),(i,u)=>N('highpass',2400+u*1500,5200,1,t+u*d,.13,.55,.05));T('triangle',430,760,t,d,.25,{a:d*.3})},
  foudre:(t,d)=>{some(Math.ceil(d/.2),(i,u)=>X('coupe',t+u*d+rnd()*.05,{r:.45+rnd()*.5,v:.42,dur:.16,hp:900}));X('fort',t,{r:.66,v:.7,lp:5200});some(d*34|0,()=>{const f=90+rnd()**2*1900;T(rnd()<.5?'sawtooth':'square',f,f*(.5+rnd()),t+rnd()*d*.9,.045,.42,{a:.002})});N('highpass',3000,5200,.8,t,d,.4,.004);T('sawtooth',120,70,t,d,.2)},
  glace:(t,d)=>{some(Math.ceil(d/.3),(i,u)=>X('sonnette',t+u*d,{r:.42+rnd()*.25,v:.34,dur:.34}));X('coupe',t,{r:1.5,v:.35});some(d*13|0,(i,u)=>{const f=[1568,1976,2349,2637,3136][rnd()*5|0];T('sine',f,f*.99,t+u*d,.28,.3,{a:.003})});N('highpass',6500,3800,.8,t,d,.35,d*.3)},
  combat:(t,d)=>{N('bandpass',380,1500,1.2,t,d*.35,.7,d*.2);T('sine',190,55,t+d*.3,d*.5,1,{a:.003});N('lowpass',900,260,.7,t+d*.3,.1,.8,.002)},
  poison:(t,d)=>{X('fuite',t,{r:.4,v:.3,dur:d,a:.1,lp:1600});some(Math.max(1,d*5|0),(i,u)=>X('peche',t+u*d,{r:.5+rnd()*.5,v:.5,lp:1800}));some(d*11|0,(i,u)=>{const f=130+rnd()*170;T('sine',f,f*2.4,t+u*d,.12,.6,{a:.01})});N('lowpass',700,260,3,t,d,.45,d*.2)},
  sol:(t,d)=>{some(Math.max(1,d*4|0),(i,u)=>X('mur',t+u*d+rnd()*.05,{r:.45+rnd()*.3,v:.9}));X('fort',t,{r:.34,v:.7,lp:900,dur:Math.max(.3,d),a:.03});N('bandpass',520,240,1,t,d,1.6,d*.12);T('triangle',210,95,t,d,.8,{a:.01,vf:13,vd:28});some(d*9|0,()=>N('bandpass',900,500,2,t+rnd()*d*.85,.06,.7,.003))},
  vent:(t,d)=>{X('fuite',t,{r:.45,r1:.8,v:.6,dur:d,a:d*.3,lp:4200});N('bandpass',420,2300,1.6,t,d*.6,.9,d*.4);N('bandpass',2100,520,1.6,t+d*.45,d*.55,.8,.05)},
  psy:(t,d)=>{X('sort',t,{r:.5,r1:1.5,v:.45,dur:d,a:d*.25});X('statut',t,{r:.55,v:.35,dur:d});T('sine',330,920,t,d,.5,{a:d*.3,vf:9,vd:46});T('sine',498,1370,t,d,.32,{a:d*.3,vf:9,vd:60})},
  insecte:(t,d)=>{X(15,t,{r:1.3,v:.3,dur:d,hp:900});some(Math.max(2,d*6|0),(i,u)=>T('sawtooth',210+rnd()*60,260,t+u*d,.11,.45,{a:.02,vf:58,vd:90}));N('highpass',3800,4600,1,t,d,.2,.02)},
  roche:(t,d)=>{some(Math.max(2,d*5|0),(i,u)=>X('mur',t+u*d+rnd()*.04,{r:.6+rnd()*.5,v:.9}));some(Math.max(2,d*5|0),(i,u)=>{const z=t+u*d+rnd()*.03;T('sine',150-u*30,48,z,.17,.95,{a:.002});N('lowpass',1100,300,.8,z,.12,1,.002)})},
  spectre:(t,d)=>{X(94,t,{r:.5,r1:.34,v:.4,dur:Math.max(.5,d),a:.1,lp:1400});T('sine',760,170,t,d,.5,{a:d*.25,vf:5.5,vd:40});T('triangle',385,92,t+.05,d*.9,.3,{a:d*.3,vf:6,vd:16});N('bandpass',900,340,4,t,d,.5,d*.4)},
  dragon:(t,d)=>{X(149,t,{r:.55,r1:.42,v:.5,dur:Math.max(.5,d),a:.03,lp:2200});T('sawtooth',92,190,t,d*.55,.45,{a:.05,vf:27,vd:22});T('sawtooth',190,64,t+d*.5,d*.5,.45,{vf:27,vd:22});N('bandpass',620,980,1.2,t,d,.7,d*.3)},
  tenebres:(t,d)=>{X(94,t,{r:.7,r1:.5,v:.3,dur:d,lp:1200});N('lowpass',240,1500,2,t,d*.6,.9,d*.5);T('sawtooth',250,52,t+d*.3,d*.65,.42);T('square',125,31,t+d*.3,d*.6,.14)},
  acier:(t,d)=>{X('coupe',t,{r:.8,v:.6});X('sonnette',t,{r:.3,v:.3,dur:.5});for(const[f,v]of[[810,.4],[1370,.3],[2210,.22],[3190,.14]])T('sine',f,f*.995,t,Math.max(.4,d),v,{a:.002});N('highpass',4000,3000,1,t,.05,.7,.001)},
  brume:(t,d)=>{some(Math.max(4,d*10|0),(i,u)=>{const f=[1047,1319,1568,2093,2637][i%5];T('sine',f,f,t+u*d*.8,.26,.3,{a:.004});T('triangle',f*2,f*2,t+u*d*.8,.12,.07)})}};
 const mat=(t,d)=>(M[m.t]||M.normal)(t,d),crunch=(t,v=1)=>{X('touche',t,{r:.5,v:1.1*v});X('normal',t,{r:1.25,v:.6*v,dur:.16});N('bandpass',2300,800,1.5,t,.06,1.2*v,.001)};
 if(m.c==='x'){// soutien et statuts
  const up=[523,659,784,1047],scale=(l,w,s=.2)=>l.forEach((f,i)=>{T('triangle',f,f,i*w,s,.3);T('sine',f*2,f*2,i*w,s,.12)});
  if(OWNSND[k])OWNSND[k]({X,T,N,mat,boom,rush,blade,swell,some,rnd,L,M});
  else if(['heal','rest'].includes(m.f)){X('soin',0,{v:.9});X('soin',.34,{r:1.25,v:.5});scale([659,784,988,1319,1568],.11,.4)}
  else if(/atk|spa|spe/.test(m.up)){swell(0,H*.8);X('niveau',H*.35,{r:.8,v:.5,dur:.6,a:.05});boom(H*.8,.45)}
  else if(m.up||['ls','rf','sub','mist'].includes(m.f)){X('ouvre',0,{r:.5,v:.5});M.acier(H*.3,.5);M.acier(H*.65,.5);scale([392,523,784],.1,.3)}
  else if(m.dn){X('statut',.05,{r:.8,r1:.5,v:.9,dur:.7});scale([622,466,349],.1,.25);mat(0,H*.8)}
  else{mat(0,Math.max(.5,R1-.1));X('statut',H*.8,{r:.9,v:.5});if(m.st==='slp')[659,523,587,440].forEach((f,i)=>T('sine',f,f*.98,.2+i*.2,.5,.4,{a:.05,vf:5,vd:7}))}return}
 if(each){rush(0,H,.45);if(g==='slash')blade(H*.6,1.25+rnd()*.3,.9);mat(H*.5,.2);boom(H,.25);return}
 if(OWNSND[k])return OWNSND[k]({X,T,N,mat,boom,rush,blade,swell,some,rnd,L,M});
 const long=R1-R0>.55||H>=.9;
 if(g==='slash'){if(H>.6)swell(0,H*.85);rush(Math.max(0,H-.22),.2,.5);blade(H-.1,1.1-f*.35,1.1);blade(H+.05,.85,.8);mat(H,.35+f*.4);if(f>.5)boom(H+.02,f*.7);return}
 if(g==='bite'){N('bandpass',300,1100,2,0,H,.5,H*.8);crunch(H-.02);crunch(H+.09,.8);blade(H,.7,.6);mat(H,.4);boom(H+.02,.35+f*.4);return}
 if(g==='punch'&&!long){rush(0,H,.7);if(!['normal','combat'].includes(m.t))mat(H-.05,.55);boom(H,.3+f*.75);return}
 if(g==='fall'&&!long){rush(0,H,.4);mat(H*.5,.6);boom(H,.6);boom(H+.15,.4);return}
 if(g==='shot'&&!long){rush(0,H,.4);mat(Math.max(0,H-.25),.5);if(f>.2)boom(H,.2+f*.5);return}
 // Grandes attaques et jets : montée, départ, matière tenue tout le long du jet, chocs répétés
 swell(0,R0);boom(R0,.35+f*.4);mat(R0,Math.max(.4,R1-R0));if(R1-R0>1)mat(R0+.35,R1-R0-.5);if(H>R0+.12)boom(H,.4+f*.6);if(R1-H>.7)for(let t=H+.3;t<R1-.2;t+=.32)boom(t,.3+f*.2);if(f>.95)X('fort',H+.1,{r:.28,v:.8,lp:900})}
// Repères d'une attaque, en secondes : choc, début et fin du jet, durée totale
function MOVELEN(k){const q=SHOWS[k]||SHOWS.tackle,s=q.ms/1000,H=q.hit/1000;return{H,R0:q.rel!=null?q.rel*s:H*.55,R1:q.end!=null?q.end*s:Math.min(s,H+.45),each:q.each,s}}
// Sons à part
const OWNSND={
 'flamethrower':({X,N,T,M,some,rnd,L})=>{const{R0,R1}=L,d=R1-R0;N('highpass',1800,3200,.8,0,R0,.4,R0*.9);X('fort',R0,{r:.5,v:.9,lp:2200});M.braise(R0,d);M.braise(R0+.1,d-.15);N('bandpass',520,900,.5,R0,d,1.1,.12);N('lowpass',380,260,.7,R0,d,1,.1);some(d*5|0,(i,u)=>X('fuite',R0+u*d,{r:.34+rnd()*.14,v:.55,dur:.5,a:.1,lp:1900}))},
 'hydro-pump':({X,N,M,swell,boom,some,rnd,L})=>{const{R0,R1}=L,d=R1-R0;swell(0,R0);boom(R0+.06,.9);M.maree(R0,d);M.maree(R0+.12,d-.2);N('bandpass',900,700,.5,R0,d,1.2,.06);N('lowpass',300,200,.7,R0,d,1.1,.06);some(d*4|0,(i,u)=>boom(R0+.2+u*(d-.3),.35))},
 'mega-drain':({X,T,M,some,L})=>{const{R0,R1}=L,d=R1-R0;M.seve(R0,.4);some(8,(i,u)=>{X('peche',R0+.2+u*d,{r:.34+u*.3,v:.9,lp:1500});T('sine',150+u*190,90+u*120,R0+.2+u*d,.24,.8,{a:.05});T('triangle',300+u*420,420+u*600,R0+.3+u*d,.2,.25,{a:.04})});X('soin',R1-.6,{r:.8,v:.6})},
 'fly':({X,N,blade,boom,rush,L})=>{const{H}=L;X('fuite',0,{r:.4,r1:1.5,v:.9,dur:H,a:H*.8});T_dive(N,H);blade(H-.14,.7,.8);boom(H,1);X('marches',H+.25,{r:.6,v:.4,lp:1500})},
 'self-destruct':({boom,swell,N,L})=>blasts(6,1,{boom,swell,N,L}),'explosion':({boom,swell,N,L})=>blasts(8,1.3,{boom,swell,N,L}),
 'thunderbolt':({X,M,N,swell,boom,L})=>{swell(0,L.s*.3);[.32,.43,.54].forEach((k,i)=>{const t=k*L.s;X('fort',t,{r:.9-i*.18,v:1});X('coupe',t,{r:.5,v:.9,hp:700});N('highpass',2200,900,.7,t,.14,1.2,.001);boom(t+.03,.4+i*.3)});M.foudre(L.s*.34,L.s*.5)},
 'thunder':({X,M,N,swell,boom,L})=>{swell(0,L.s*.46);N('lowpass',260,120,.8,0,L.s*.46,1,L.s*.3);[.5,.63,.74].forEach((k,i)=>{const t=k*L.s;X('fort',t,{r:.62-i*.08,v:1.2});X('coupe',t,{r:.36,v:1,hp:500});N('highpass',1900,500,.7,t,.22,1.3,.001);boom(t+.03,1);N('lowpass',500,110,.7,t+.08,.8,1,.02)});M.foudre(L.s*.5,L.s*.42)},
 'stomp':({X,N,boom,L})=>{X('lance',0,{r:1.1,r1:.45,v:.6,dur:L.H});N('bandpass',1500,260,1,0,L.H,.6,L.H*.8);boom(L.H,1);X('mur',L.H+.06,{r:.5,v:1});X('mur',L.H+.2,{r:.4,v:.6})},
 'harden':({X,N,M,boom,L})=>{for(let i=0;i<5;i++)X('touche',i*.035,{r:.6+i*.1,v:.8});M.acier(.27,.9);boom(.28,.35);X('sonnette',.5,{r:.26,v:.5,dur:.9});X('sonnette',.95,{r:.34,v:.35,dur:.6})},
 'double-team':({X,some,L})=>some(9,(i,u)=>X('fuite',u*1.1,{r:1+(i%3)*.25,v:.6,dur:.14,hp:900})),
 'substitute':({X,some,L})=>{X('sort',0,{r:.8,v:.8});some(6,(i,u)=>X('fuite',.2+u*.6,{r:1.2+(i%2)*.3,v:.5,dur:.13}));X('ok',.84,{r:.8,v:.5})},
 'leer':({X,T,boom,L})=>{X(94,0,{r:.42,r1:.3,v:.7,a:.1,lp:1500});T('sawtooth',92,70,.05,L.H,.3,{a:.3,vf:7,vd:7});boom(L.H,.5);X('statut',L.H,{r:.6,v:.7})},
 'glare':({X,T,N,M,boom,swell,L})=>{swell(0,.42*L.s);X(94,.1,{r:.34,r1:.26,v:.6,a:.2,lp:1300});X('coupe',.44*L.s,{r:.4,v:.7});T('sine',1700,1690,.44*L.s,.5,.3);boom(.56*L.s,.8);M.foudre(.57*L.s,.5)},
 'smokescreen':({X,N,some,rnd,L})=>{X('fort',0,{r:.5,v:.6,lp:1200});some(7,(i,u)=>X('fuite',u*1.1,{r:.3+rnd()*.15,v:.6,dur:.6,a:.15,lp:1500}));N('lowpass',500,220,.7,0,1.6,.9,.4)},
 'growl':({N,L})=>N('bandpass',240,420,2,0,L.H,.25,.1),'roar':({N,X,boom})=>{N('lowpass',500,180,.8,0,1.1,1,.08);boom(.02,.8);X('fort',.1,{r:.3,v:.8,lp:900})},'screech':({N,T})=>{T('sawtooth',1500,2700,0,.8,.3,{a:.1,vf:38,vd:190});N('bandpass',2600,4200,5,0,.8,.8,.1)}};
const T_dive=(N,H)=>{N('bandpass',2600,520,2,H*.25,H*.75,.9,H*.7);N('highpass',1200,3800,.8,H*.5,H*.5,.5,H*.45)};
const blasts=(n,p,{boom,swell,N,L})=>{swell(0,L.s*.56);for(let i=0;i<n;i++)boom((.08+i*(.46/n)*(1.15-i*.02))*L.s,.35+i*.07);const t=L.s*.57;boom(t,1.2*p);boom(t+.09,1);boom(t+.24,.8);N('lowpass',900,90,.7,t,1.1*p,1.6,.01);if(p>1)boom(t+.45,1)};
const MVSND={buf:{},ask:{}};
// Calcule le son d'une attaque et le met au volume commun
function bakeMove(k){return MVSND.ask[k]??=(async()=>{try{const C=self.OfflineAudioContext||self.webkitOfflineAudioContext,R=22050,c=new C(1,Math.min(4,MOVELEN(k).s+(SHOWS[k]?.each?.25:.75))*R|0,R);scoreMove(c,k);const b=await new Promise((ok,no)=>{c.oncomplete=e=>ok(e.renderedBuffer);const p=c.startRendering();p?.then(ok,no)}),d=b.getChannelData(0),w=R*.06|0;let s=0,top=0,pk=0;
 for(let i=0;i<d.length;i++){s+=d[i]*d[i]-(i>=w?d[i-w]**2:0);top=Math.max(top,s);pk=Math.max(pk,Math.abs(d[i]))}const v=Math.min(.24/Math.sqrt(top/w||1),.95/(pk||1));for(let i=0;i<d.length;i++)d[i]*=v;return MVSND.buf[k]=b}catch{return null}})()}
// Prépare les attaques des créatures présentes
const warmMoves=(...l)=>{if(S?.snd&&!window.FAST)for(const c of l)for(const k of c?.mv||[])bakeMove(k)};
// who : le lanceur ; il pousse son cri au début des attaques qui en ont un (voice)
function showSound(k,who){const q=SHOWS[k];if(q?.voice&&who){const o={who:who===B?.me?'me':'foe',rate:q.voice,vol:k==='growl'||k==='roar'||k==='screech'?.42:.26};cry(who.c.id,o);if(k==='growl')setTimeout(()=>B&&cry(who.c.id,{...o,rate:q.voice*.92}),330*pace())}if(k.startsWith('ch-')){sfx(k==='ch-fly'?'saut':'mur',{rate:.7});gust(300,2800,.7,.14);return true}return moveSound(k)}
function moveSound(k){if(!k||!S?.snd||window.FAST||document.hidden||!audio())return false;const play=b=>{if(!b)return;const n=ac.createBufferSource(),g=ac.createGain(),old=MVSND.on;if(old){old.g.gain.setTargetAtTime(0,ac.currentTime,.02);try{old.n.stop(ac.currentTime+.1)}catch{}}n.buffer=b;n.playbackRate.value=Math.min(1.8,1/(B?Math.max(.55,pace()):1));g.gain.value=.27+.13*SHOWF(k);n.connect(g).connect(soundBus());n.start();MVSND.on={n,g};MVSND.last=k};
 MVSND.buf[k]?play(MVSND.buf[k]):bakeMove(k).then(play);return true}
