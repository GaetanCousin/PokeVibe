/* Déroulement d'une attaque : précision, dégâts, effets, statuts, et choix de l'adversaire.
   Un camp (side, dans battle.js) porte ce qui disparaît en quittant le combat : g crans de statistiques, cf confusion, fl peur, seed graine, trap étreinte,
   sub clone, bide patience, mk attaque copiée, charge / ramp / tired attaques sur plusieurs tours, tf morphing, ts type changé, dis attaque bloquée, last dernière attaque */
const newStages=()=>({atk:0,def:0,spa:0,spd:0,spe:0,acc:0,eva:0}),STAGE_THE={atk:'L’Attaque',def:'La Défense',spa:'L’Attaque Spéciale',spd:'La Défense Spéciale',spe:'La Vitesse',acc:'La Précision',eva:'L’Esquive'},STAGE_I={atk:1,def:2,spa:4,spd:5,spe:3};
const LUTTE={n:'Lutte',t:'x',c:'p',p:50,a:0,recoil:4};
const movesOf=s=>s.tf?.mv||s.mk?.mv||s.c.mv,ppOf=s=>s.tf?.pp||s.mk?.pp||s.c.pp,maxOf=(s,i)=>s.tf||s.mk?.i===i?5:maxPP(s.c,movesOf(s)[i]),typesOf=s=>s.ts||s.tf?.ts||dex(s.c.id).ts,nameOf=s=>dex(s.c.id).n;
const baseStat=(s,i)=>s.tf?s.tf.st[i]:stat(s.c,i),step2=n=>n>=0?(2+n)/2:2/(2-n),step3=n=>n>=0?(3+n)/3:3/(3-n),nowStat=(s,k)=>baseStat(s,STAGE_I[k])*step2(s.g[k]);
const speed=s=>nowStat(s,'spe')*(s.c.held==='plume'?1.15:1)*(s.c.st==='par'?.5:1);
// Efficacité sur un camp, avec son type du moment
const against=(m,s)=>typesOf(s).reduce((p,d)=>p*(EFF[m.t]?.[d]??1),1);
const wallOf=s=>(B.walls??={me:{},foe:{}})[s===B.me?'me':'foe'];
// Balayage : la puissance suit le poids de la cible (celui de la copie après Morphing)
const kick=kg=>kg<10?20:kg<25?40:kg<50?60:kg<100?80:kg<200?100:120,powerOf=(m,s)=>m.kg?kick(WEIGHTS[(s.tf?.id??s.c.id)-1]):m.p;
// Formule officielle. r : part de hasard, entre 0,85 et 1
function damage(a,b,m,crit,r=.85+Math.random()*.15){const ph=m.c==='p',at=nowStat(a,ph?'atk':'spa')*(ph&&a.c.st==='brn'?.5:1),df=nowStat(b,ph?'def':'spd');
 return Math.max(1,Math.floor(((2*a.c.l/5+2)*powerOf(m,b)*at/df/50+2)*(typesOf(a).includes(m.t)?1.5:1)*against(m,b)*skyBoost(m.t)*heldPower(a.c,b.c,m)*(crit?1.5:!crit&&wallOf(b)[ph?'rf':'ls']>0?.5:1)*r))}
const fixed=(a,b,m)=>m.fix==='ohko'?b.c.hp:m.fix==='lvl'?a.c.l:m.fix==='psy'?Math.max(1,Math.floor(a.c.l*(.5+Math.random()))):m.fix==='half'?Math.max(1,b.c.hp>>1):m.fix;
// Attaque imposée ce tour-ci : préparation, furie ou repos
const forced=s=>s.tired?LUTTE:s.bide?MOVES.bide:s.charge?MOVES[s.charge]:s.ramp?MOVES[s.ramp.k]:null;
const fail=()=>say('Mais cela échoue !',800);

/* ---------- Avant d'agir ---------- */
async function ready(a){const c=a.c,n=nameOf(a);
 if(c.st==='slp'){if((c.sn=(c.sn??1)-1)<0){c.st=null;cards();await say(`${n} se réveille !`)}else{await say(`${n} dort profondément.`);return false}}
 if(c.st==='frz'){if(Math.random()<.25){c.st=null;cards();await say(`${n} n’est plus gelé !`)}else{await say(`${n} est gelé !`);return false}}
 if(a.fl){a.fl=0;await say(`${n} a peur, il n’ose pas attaquer !`);return false}
 if(a.cf){if(--a.cf<=0){a.cf=0;cards();await say(`${n} n’est plus confus !`)}else{await playFx('around','star','',a,a);await say(`${n} est confus…`,700);
  if(Math.random()<.33){const d=Math.max(1,Math.floor((2*c.l/5+2)*40*nowStat(a,'atk')/nowStat(a,'def')/50+2));c.hp=Math.max(0,c.hp-d);cards();await impact(a,d,{t:'normal',last:c.hp<=0});await say('Il se blesse dans sa confusion !');return false}}}
 if(c.st==='par'&&Math.random()<.25){await playFx('around','spark','',a,a);await say(`${n} est paralysé ! Il ne peut pas attaquer.`);return false}
 return true}

/* ---------- Effets ---------- */
const drowsy=()=>1+(Math.random()*3|0);
const immune=(b,k,m)=>k==='cnf'?false:typesOf(b).some(t=>STATUS[k].safe.includes(t))||m?.pow&&typesOf(b).includes('seve')||m===MOVES['thunder-wave']&&!against(m,b);
// st : statut visé. sure : attaque de statut, on dit pourquoi elle échoue
async function infect(b,st,m,sure){const n=nameOf(b),k=st==='tox'?'psn':st;if(b.c.hp<=0)return;if(b.sub)return sure&&say(`Le clone protège ${n}.`);
 if(k==='cnf'){if(b.cf)return sure&&say(`${n} est déjà confus.`);b.cf=2+(Math.random()*4|0);cards();son('statut',240,.2);return say(`${n} devient confus !`)}
 if(b.c.st)return sure&&say(`${n} a déjà un statut.`);if(immune(b,k,m))return sure&&say(`Aucun effet sur ${n}…`);
 b.c.st=k;b.tox=st==='tox'?1:0;if(k==='slp')b.c.sn=drowsy();cards();son('statut',240,.2);await say(st==='tox'?`${n} est gravement empoisonné !`:`${n} ${STATUS[k].got}`)}
// Change un cran de statistique. foe : la baisse vient de l'adversaire
async function shift(s,k,d,foe,quiet){const n=nameOf(s),v=s.g[k];if(foe&&d<0&&(s.mist>0||s.sub))return quiet?0:say(`${n} est protégé.`);const w=Math.max(-6,Math.min(6,v+d));if(w===v)return quiet?0:say(`${STAGE_THE[k]} de ${n} ne peut plus ${d>0?'monter':'baisser'}.`);
 s.g[k]=w;sparks(s,{atk:'#ee6b62',spa:'#ee6b62',spe:'#ffdc6a'}[k]||'#5cb0c8',d>0?1:-1);await say(`${STAGE_THE[k]} de ${n} ${d>0?'monte':'baisse'}${Math.abs(d)>1?' beaucoup':''} !`,850)}
const EFFECT={
 async heal(a){const m=maxHp(a.c);if(a.c.hp>=m)return fail();a.c.hp=Math.min(m,a.c.hp+Math.ceil(m/2));cards();sparks(a,'#7ed29a');await say(`${nameOf(a)} reprend des forces.`)},
 async rest(a){if(a.c.hp>=maxHp(a.c))return fail();a.c.hp=maxHp(a.c);a.c.st='slp';a.c.sn=2;cards();sparks(a,'#7ed29a');await say(`${nameOf(a)} s’endort et récupère tous ses PV.`)},
 async leech(a,b){if(typesOf(b).includes('seve')||b.sub)return say(`Aucun effet sur ${nameOf(b)}…`);if(b.seed)return fail();b.seed=1;await say(`Une graine s’accroche à ${nameOf(b)} !`)},
 async focus(a){if(a.focus)return fail();a.focus=1;await say(`${nameOf(a)} se concentre à fond !`)},
 async ls(a){const w=wallOf(a);if(w.ls>0)return fail();w.ls=5;await say('Un mur protège des attaques spéciales !')},
 async rf(a){const w=wallOf(a);if(w.rf>0)return fail();w.rf=5;await say('Un mur protège des attaques physiques !')},
 async haze(a,b){a.g=newStages();b.g=newStages();await say('Tous les changements de statistiques sont annulés !')},
 async mist(a){if(a.mist>0)return fail();a.mist=5;await say(`Une brume protège ${nameOf(a)}.`)},
 async splash(){await say('Mais rien ne se passe !')},
 async sub(a){const p=Math.floor(maxHp(a.c)/4);if(a.sub||a.c.hp<=p)return fail();a.c.hp-=p;a.sub=p;cards();await say(`${nameOf(a)} crée un clone !`)},
 async disable(a,b){if(b.dis||!b.last||!movesOf(b).includes(b.last)||b.sub)return fail();b.dis={k:b.last,n:4};b.charge=b.ramp=null;await say(`${MOVES[b.last].n} de ${nameOf(b)} est bloquée !`)},
 async conv(a){a.ts=[MOVES[movesOf(a)[0]].t];await say(`${nameOf(a)} prend le type ${TYPES[a.ts[0]][0]} !`)},
 async form(a,b){if(a.tf||b.tf||b.sub)return fail();a.tf={id:b.c.id,ts:typesOf(b),st:STATS.map((_,i)=>baseStat(b,i)),mv:[...movesOf(b)],pp:movesOf(b).map(()=>5)};a.g={...b.g};burst(a,'normal');await say(`${nameOf(a)} prend la forme de ${nameOf(b)} !`)},
 // Copie : prend la place de Copie jusqu'à la fin du combat, avec 5 PP
 async mimic(a,b){const k=b.last,ms=movesOf(a),i=ms.indexOf('mimic');if(!k||i<0||a.tf||b.sub||ms.includes(k)||['metro','mirror','mimic','form'].includes(MOVES[k].f))return fail();const pp=[...ppOf(a)];pp[i]=5;a.mk={i,mv:ms.map(q=>q==='mimic'?k:q),pp};await say(`${nameOf(a)} apprend ${MOVES[k].n} pour ce combat !`)},
 async flee(a){if(B.opt.name)return fail();B.out='run';sfx('fuite');await say(`${nameOf(a)} se téléporte loin du combat !`)},
 // Hurlement, Cyclone : fin d'un combat sauvage, changement forcé contre un dresseur
 async roar(a,b){const n=nameOf(b);if(!B.opt.name){B.out='run';sfx('fuite');return say(b===B.foe?`${n} prend la fuite !`:`${nameOf(a)} te fait fuir !`)}
  if(b===B.foe){if(!B.rest.length)return fail();const i=Math.random()*B.rest.length|0,c=B.rest[i];B.rest[i]=b.c;await recall(b);B.foe=side(c);B.foe.o=0;cards();await tossIn(B.foe);return say(`${nameOf(B.foe)} est traîné au combat !`)}
  const l=S.team.filter(c=>c!==b.c&&c.hp>0);if(!l.length)return fail();await enter(pick(l))}};
// Attaques qui ne visent pas l'adversaire : elles ne peuvent pas rater
const onSelf=m=>!!m.up||['heal','rest','focus','ls','rf','haze','mist','splash','sub','conv','flee'].includes(m.f);

/* ---------- Une attaque, de l'annonce aux effets ---------- */
async function strike(a,b,m){const n=nameOf(a),k=moveKey(m);
 if(a.tired){a.tired=0;return say(`${n} doit reprendre des forces.`)}
 if(!await ready(a)){a.charge=a.ramp=a.bide=null;a.semi=false;a.o=1;return}
 if(k&&a.dis?.k===k)return say(`${m.n} est bloquée !`);
 if(!m.rage)a.rage=0;
 // Patience : encaisse deux tours, puis rend le double
 if(m.f==='bide'&&k==='bide'){if(!a.bide){a.bide={n:2,d:0};a.last=k;return say(`${n} : ${m.n} ! Il se prépare à encaisser.`)}
  if(--a.bide.n>0)return say(`${n} patiente…`);const d=a.bide.d*2;a.bide=null;await say(`${n} libère toute son énergie !`);return d?perform(a,b,{...m,f:undefined,fix:d}):fail()}
 if(m.ch&&a.charge!==k){a.charge=a.last=k;await say(`${n} ${m.ch}…`);if(m.semi){a.semi=true;a.o=.3}if(m.chdef)await shift(a,'def',1);return}
 a.charge=null;a.semi=false;a.o=1;if(k)a.last=k;if(m.ramp&&!a.ramp)a.ramp={k,n:2+(Math.random()*2|0)};
 await say(`${n} : ${m.n} !`,520);await perform(a,b,m);
 if(a.ramp&&--a.ramp.n<=0){a.ramp=null;if(a.c.hp>0&&!a.cf){a.cf=2+(Math.random()*3|0);await say(`${n} est épuisé et devient confus.`)}}}
async function perform(a,b,m){const n=nameOf(a),k=moveKey(m),fx=fxOf(k),show=(x=b)=>fx[0]==='bite'?playFx('bite','','',a,x):playFx(fx[0],fx[1],fx[2]||'',a,x),heard=()=>moveSound(k||'tackle');
 if(m.f==='metro'||m.f==='mirror'){const q=m.f==='metro'?pick(Object.keys(MOVES).filter(q=>!['metro','mirror','counter','mimic','bide'].includes(MOVES[q].f))):b.last;if(!q||['mirror','metro'].includes(MOVES[q].f))return fail();await show(a);await say(`${n} lance ${MOVES[q].n} !`,700);return perform(a,b,MOVES[q])}
 const self=onSelf(m),crash=async()=>{if(!m.crash)return;const d=maxHp(a.c)>>1;a.c.hp=Math.max(0,a.c.hp-d);cards();await say(`${n} s’écrase au sol !`)},boom=()=>{if(m.boom){a.c.hp=0;cards()}};
 const acc=m.fix==='ohko'?(a.c.l<b.c.l?0:30+a.c.l-b.c.l):m.a?m.a*step3(Math.max(-6,Math.min(6,a.g.acc-b.g.eva)))*(B.sky?.w==='brume'?FOGGY:1):1e3;
 if(!self&&(b.semi||Math.random()*100>=acc)){await windup(a,false);settle(a);pop(b,'Raté','#cfd3dc');await dodge(b);await say('Raté !',800);await crash();return boom()}
 // Statut
 if(m.c==='x'){await windup(a,false);if(!heard())beep(600,.15);settle(a);if(!await show())burst(self?a:b,m.t);
  if(m.up)for(const u of m.up.split(' ')){const[q,d]=cran(u);await shift(a,q,d)}
  if(m.dn){const[q,d]=cran(m.dn);await shift(b,q,-d,true)}
  if(m.st)await infect(b,m.st,m,true);if(m.f)await EFFECT[m.f](a,b);await nibble(a);return nibble(b)}
 const e=against(m,b);if(m.f==='counter'&&!a.took||m.asleep&&b.c.st!=='slp')return fail();
 if(!e){await say(`Aucun effet sur ${nameOf(b)}…`);await crash();return boom()}
 // Dégâts
 const contact=CONTACT.includes(fx[0]),times=m.hits?m.hits[0]===m.hits[1]?m.hits[0]:pick([2,2,2,3,3,3,4,5]):1;let total=0,done=0,anyCrit=false,sub=false;
 await windup(a,contact);heard();if(!contact)settle(a);const shown=await show();
 for(let i=0;i<times&&b.c.hp>0;i++){const crit=!m.fix&&!m.f&&Math.random()<(m.crit?.25:.07)+(a.c.held==='griffe2'?.12:0)+(a.focus?.25:0);let dm=m.f==='counter'?a.took*2:m.fix?fixed(a,b,m):damage(a,b,m,crit),kept=false;anyCrit||=crit;done++;
  if(b.sub){sub=true;b.sub-=dm;if(!shown&&!i)burst(b,m.t);if(b.sub<=0){b.sub=0;await say('Le clone est détruit !',700)}else await say('Le clone encaisse le coup.',600);continue}
  dm=Math.min(dm,b.c.hp);if(b.c.held==='focus'&&!b.c.kept&&b.c.hp===maxHp(b.c)&&dm>=b.c.hp){dm=b.c.hp-1;kept=b.c.kept=true}
  b.c.hp-=dm;total+=dm;if(b.bide)b.bide.d+=dm;if(m.c==='p')b.took=dm;if(!shown)burst(b,m.t);cards();const last=b.c.hp<=0,blow=impact(b,dm,{e:m.fix?1:e,crit,t:m.t,last});if(contact&&!i)settle(a);await blow;if(kept)await say(`${nameOf(b)} s’accroche à son Ruban Tenace !`)}
 if(contact&&sub)settle(a);
 if(m.fix==='ohko')await say('K.O. en un coup !',900);if(anyCrit)await say('Coup critique !',800);
 if(!m.fix&&!m.f&&!sub){if(e>1)await say(e>2?'C’est dévastateur !':'C’est très efficace !',800);else if(e<1)await say('Ce n’est pas très efficace.',800)}
 if(m.hits)await say(`Touché ${done} fois !`,700);
 if(m.pay&&a===B.me){const c=5*a.c.l;S.money+=c;await say(`Des pièces tombent partout : ${coins(c)} !`)}
 if(m.drain&&total&&a.c.hp<maxHp(a.c)){a.c.hp=Math.min(maxHp(a.c),a.c.hp+Math.max(1,total>>1));cards();await say(`${n} récupère des PV.`,800)}
 if(m.recoil&&total){a.c.hp=Math.max(0,a.c.hp-Math.max(1,Math.floor(total/m.recoil)));cards();await say(`${n} se blesse dans l’élan.`,800)}
 if(a.c.held==='noire'&&a.c.hp>1){a.c.hp=Math.max(1,a.c.hp-Math.ceil(maxHp(a.c)/12));cards();await say(`La Lanterne Noire puise dans les forces de ${n}.`,700)}
 if(m.tired)a.tired=1;if(m.rage)a.rage=1;
 if(b.c.hp>0&&!sub){if(b.rage&&total)await shift(b,'atk',1,false,true);
  if(m.trap&&!b.trap){b.trap={n:4+(Math.random()*2|0),m:m.n};await say(`${nameOf(b)} est pris au piège !`,800)}
  if(m.se&&Math.random()*100<m.se[0]){const w=m.se[1];if(w==='fl')b.fl=1;else if(w==='tri')await infect(b,pick(['brn','frz','par']),m);else if(STATUS[w]||w==='cnf')await infect(b,w,m);else{const[q,d]=cran(w);await shift(b,q,-d,true,true)}}}
 boom();await nibble(b);await nibble(a)}

/* ---------- Fin de tour ---------- */
async function suffer(s,o){const c=s.c,n=nameOf(s),lose=async(d,f,k,t)=>{d=Math.min(c.hp,Math.max(1,Math.floor(d)));c.hp-=d;await playFx(f,k,'',s,s);cards();beep(180,.12);await say(t);return d};if(c.hp<=0)return;const m=maxHp(c);
 if(c.st==='psn')await lose(s.tox?m*Math.min(15,s.tox++)/16:m/8,'rise','toxic',`${n} souffre du poison.`);
 if(c.st==='brn')await lose(m/16,'around','ember',`${n} souffre de sa brûlure.`);
 if(c.hp>0&&s.seed&&o.c.hp>0){const d=await lose(m/8,'swirl','leaf',`La graine vole l’énergie de ${n}.`);o.c.hp=Math.min(maxHp(o.c),o.c.hp+d);cards()}
 if(c.hp>0&&s.trap){if(--s.trap.n<0){s.trap=null;await say(`${n} se libère !`,700)}else await lose(m/8,'around','whip',`${n} est blessé par ${s.trap.m}.`)}}
function turnEnds(){for(const s of[B.me,B.foe]){if(s.dis&&--s.dis.n<=0)s.dis=null;if(s.mist)s.mist--;const w=wallOf(s);if(w.ls)w.ls--;if(w.rf)w.rf--}}

/* ---------- Choix de l'adversaire ---------- */
const avgHits=m=>m.hits?m.hits[1]===2?2:3:1;
// Intérêt d'une attaque pour a face à b : part des PV enlevée (sur 100), ou valeur forfaitaire d'un effet encore utile. Moins de 1 : l'attaque échouerait à coup sûr
// Cible hors d'atteinte (Vol, Tunnel) et a joue avant qu'elle redescende : tout ce qui la vise la rate
const outOfReach=(a,b,m)=>b.semi&&!onSelf(m)&&!m.ch&&m.f!=='bide'&&((m.pr||0)-(MOVES[b.charge]?.pr||0)||speed(a)-speed(b))>0;
// Riposte : seulement si la cible vient de se servir d'une attaque physique et peut recommencer
const hitsBack=(b,m)=>MOVES[b.last]?.c==='p'&&!b.tired&&!['slp','frz'].includes(b.c.st)&&against(m,b);
function worthMove(a,b,k){const m=MOVES[k],hit=(m.a||100)/100,lo=a.c.hp/maxHp(a.c);if(a.dis?.k===k)return 0;
 if(outOfReach(a,b,m))return .2;if(m.f==='counter')return hitsBack(b,m)?8:.2;if(m.f==='bide')return lo>.5?11:2;
 if(m.c!=='x'){const e=against(m,b);if(!e||m.asleep&&b.c.st!=='slp'||m.fix==='ohko'&&a.c.l<b.c.l)return .2;let d=m.fix==='ohko'?b.c.hp*.3:m.fix?fixed(a,b,m):damage(a,b,m,false,.92)*avgHits(m);if(m.fix!=='ohko')d*=hit;if(m.boom)d*=lo>.35?.2:.7;if(m.ch||m.tired)d*=.6;return 3+100*Math.min(1,d/b.c.hp)}
 if(m.st)return(m.st==='cnf'?b.cf:b.c.st||immune(b,m.st==='tox'?'psn':m.st,m))||b.sub?.3:24*hit;
 if(m.up)return a.g[cran(m.up.split(' ')[0])[0]]>=2?2:16;if(m.dn)return b.g[cran(m.dn)[0]]<=-2||b.mist?2:b.sub?.3:13;
 const w=wallOf(a);return{heal:lo<.45?70:.5,rest:lo<.35?60:.5,leech:b.seed||b.sub||typesOf(b).includes('seve')?.3:24,focus:a.focus?.5:10,ls:w.ls?.5:14,rf:w.rf?.5:14,sub:a.sub||lo<.4?.5:9,flee:B.opt.name?.3:30,roar:!B.opt.name?4:b!==B.me||S.team.some(c=>c!==b.c&&c.hp>0)?3:.3,splash:.1,metro:22,mirror:b.last&&!['mirror','metro'].includes(MOVES[b.last].f)?14:.5,mimic:b.last&&!a.mk&&!a.tf&&!b.sub&&!movesOf(a).includes(b.last)&&!['metro','mirror','mimic','form'].includes(MOVES[b.last].f)?12:.5,form:a.tf||b.tf||b.sub?.5:95,conv:a.ts?.5:4,disable:b.dis||b.sub||!b.last||!movesOf(b).includes(b.last)?.5:9,haze:2,mist:a.mist?.5:3}[m.f]??5}
function foeMove(){const f=forced(B.foe);if(f)return f;const ms=movesOf(B.foe),w=ms.map(k=>worthMove(B.foe,B.me,k)**(B.opt.name?1.6:1)),sum=w.reduce((a,b)=>a+b);if(!sum)return LUTTE;let r=Math.random()*sum;return MOVES[ms[w.findIndex(v=>(r-=v)<0)]??ms[0]]}
// Force d'une attaque pour une créature, hors combat
const might=(c,k)=>{const m=MOVES[k];if(m.c==='x'||m.f)return 0;return(m.fix?({ohko:25,lvl:45,psy:40,half:45})[m.fix]||m.fix:m.p*avgHits(m))*(m.a||100)/100*(m.ch||m.tired?.6:1)*(m.boom||m.asleep?.25:1)*(dex(c.id).ts.includes(m.t)?1.5:1)*dex(c.id).s[m.c==='p'?1:4]/80};
