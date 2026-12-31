// Combat au tour par tour. Le décor est peint sur le canvas, menus et jauges sont en HTML.
const sleep=ms=>new Promise(r=>setTimeout(r,window.FAST?1:B?ms*pace():ms/boost()));
let B=null;
const ARRIVE={herbe:'sort des hautes herbes',grotte:'surgit de l’obscurité',eau:'jaillit de l’eau',peche:'mord à l’hameçon'};
const pick=a=>a[Math.random()*a.length|0];
const mult=(m,foe)=>effect(m.t,foe.id);
function damage(a,b,m,crit){const at=stat(a.c,1)*(1+.3*a.atk)*(a.c.st==='brn'?.7:1),df=stat(b.c,2)*(1+.3*b.def);return Math.max(1,Math.floor((m.p*at/df*(a.c.l+4)/62+2)*(dex(a.c.id).ts.includes(m.t)?1.2:1)*mult(m,b.c)*skyBoost(m.t)*heldPower(a.c,b.c,m)*(crit?1.5:1)*(.88+Math.random()*.12)))}
const side=c=>({c,atk:0,def:0,o:1,...NEUTRAL});
function card(el,s,mine){const c=s.c,m=maxHp(c),p=Math.max(0,c.hp)/m,name=B.opt.name,total=B.total||1;
 // Adversaire : créatures restantes du dresseur, ou « Sauvage » et une coche si l'espèce est déjà apprivoisée
 const top=mine?'':name?`<span class="team"><em>${name}</em>${Array.from({length:total},(_,i)=>`<i class="${i<total-B.rest.length-1||i===total-B.rest.length-1&&c.hp<=0?'out':''}"></i>`).join('')}</span>`:'',row=(l,h,k='')=>`<span class="gauge ${k}"><em>${l}</em>${h}</span>`,num=(v,m,u)=>`<small class="num"><b>${v}</b> / ${m}${u}</small>`,pv=num(Math.max(0,c.hp),m,' PV');
 el.innerHTML=`${top}<b class="nm">${label(c)}${!mine&&!name&&S.seen[c.id]===2?'<i class="own" role="img" aria-label="déjà apprivoisée">✓</i>':''}</b><span class="lv">Niv. ${c.l}${sexTag(c)}</span>${row('PV',`<i class="bar"><i class="lost"></i><i class="hp" style="background:${hpTone(p)}"></i></i>`)}${mine?pv+row('XP','<i class="bar xp"><i class="exp"></i></i>','x')+num(c.xp,need(c.l),' XP'):''}<small class="ln">${!mine&&!name?'<u class="ty wild">Sauvage</u> ':''}${typeTags(c.id)} ${statusTag(c)}${!mine&&c.held?itemImg(c.held).replace('class="it" alt=""',`class="it own-it" alt="Tient : ${ITEM[c.held].n}"`):''}</small>${mine?'':pv}`;
 el.classList.toggle('low',!!mine&&p>0&&p<=.22);slide(el,c,p,c.xp/need(c.l))}
// Fait glisser une jauge de son ancienne valeur vers la nouvelle ; la partie perdue s'efface avec un temps de retard
function slide(el,c,p,q){const same=el.who===c,old=same?el.hpWas:p,xo=same&&q>=el.xpWas?el.xpWas:0;for(const[s,a,b]of[['.hp',old,p],['.lost',old,p],['.exp',xo,q]]){const i=el.querySelector(s);if(!i)continue;i.style.transition='none';i.style.width=a*100+'%';void i.offsetWidth;i.style.transition='';i.style.width=b*100+'%'}el.who=c;el.hpWas=p;el.xpWas=q}
function cards(){card($('foe'),B.foe,0);card($('me'),B.me,1)}
const say=async(t,ms=1050)=>{$('msg').textContent=t;$('msg').hidden=false;await sleep(ms)};
function choose(list,back,quick){return new Promise(r=>{const p=$('panel');p.innerHTML='';p.scrollTop=0;p.classList.toggle('root',!!quick);p.style.gridTemplateRows=back?`repeat(${Math.ceil(list.length/2)},minmax(max-content,1fr)) ${innerHeight<500||list[0]?.cls?.includes('pic')?38:48}px`:'';const add=(o,to)=>{const b=document.createElement('button');b.className=o.cls||'';if(o.tone)b.style.setProperty('--tone',o.tone);b.innerHTML=o.h;b.disabled=!!o.off;b.onclick=()=>{son('ok',520,.04);p.innerHTML='';B.back=null;r(o.v)};to.append(b)};list.forEach(o=>add(o,p));if(quick){const q=document.createElement('div');q.className='quick';quick.forEach(o=>add(o,q));p.append(q)}
 if(back){const b=document.createElement('button');b.className='back';b.textContent='Retour';b.onclick=()=>{sfx('retour');p.innerHTML='';B.back=null;r(null)};p.append(b);B.back=()=>b.click()}
 if(KB)p.querySelector('button:not(:disabled)')?.focus()})}
async function battle(foes,opt={}){if(opt.safari)return safariFight(foes[0],opt); // safari.js
 // renvoie 'win' | 'lose' | 'run' | 'catch'
 mode='battle';held=null;const lead=S.team.find(c=>c.hp>0);B={foe:side(foes[0]),me:side(lead),rest:foes.slice(1),fx:[],anims:[],pops:[],duo:null,shake:null,toss:null,scene:sceneFor(opt.lieu),floor:floorFor(opt.lieu),lan:null,wipe:1,opt,total:foes.length,sky:openAir()?{w:skyNow(),night:isNight()}:null};for(const c of S.team)delete c.kept;$('foe').who=$('me').who=null;B.foe.o=B.me.o=0;
 for(let i=0;i<=20;i++){B.wipe=1-i/20;await sleep(22)}
 document.body.classList.add('fight');size();cards();skyChip();warmMoves(lead,...foes);beep(330,.08);
 const duo=opt.name&&await present(opt);
 const come=(duo?foeSteps().then(()=>tossIn(B.foe)):opt.name?tossIn(B.foe):slideIn(B.foe)).then(()=>duo&&heroThrows()).then(()=>tossIn(B.me));
 await say(opt.name?`${opt.name} envoie ${dex(B.foe.c.id).n} !`:`Un ${dex(B.foe.c.id).n}${B.foe.c.shiny?' chromatique':''} ${opt.arrive||ARRIVE[opt.lieu]||ARRIVE.herbe} !`);await come;
 if(B.foe.c.shiny){burst(B.foe);beep(1240,.25);await playFx('around','shine','',B.foe,B.foe);await say(`★ Ses couleurs sont exceptionnelles : ${dex(B.foe.c.id).n} est chromatique !`,1900)}
 if(opt.first)await say('Première rencontre de la zone : c’est ta seule chance de capture !',1500);else if(opt.locked)await say('Zone verrouillée : capture impossible ici.',1100);
 let end=null;
 // Une créature vient-elle de tomber ? Met fin au combat ou fait entrer la suivante
 const ko=async()=>{if(B.foe.c.hp<=0){end=await foeDown();return true}
  if(B.me.c.hp>0)return false;await faint(B.me);await say(`${dex(B.me.c.id).n} n’en peut plus.`);
  if(S.nuz){B.me.c.dead=true;save();await say(`Règle Nuzlocke : ${dex(B.me.c.id).n} rejoint le Mémorial.`,1500)}
  if(S.team.some(c=>c.hp>0))await enter(await swap(0));else end='lose';return true};
 const moveOpts=c=>c.mv.map((k,i)=>{const m=MOVES[k],e=m.p?mult(m,B.foe.c):1;return{v:i,off:!c.pp[i],cls:'mv move',tone:TYPES[m.t][1],h:`<b>${typeIcon(m.t)}<span>${m.n}</span></b><small>${typeTag(m.t)}<span class="pp${c.pp[i]<=m.u/4?' few':''}">PP ${c.pp[i]}/${m.u}</span></small><small class="more">${m.p?`Puis. ${m.p}${skyBoost(m.t)>1?' ↑':skyBoost(m.t)<1?' ↓':''}`:(AID[m.fx]||INFLICT[m.st]).replace(' adverse','').replace(' la cible','')}${m.p&&e!==1?`<em class="${e>1?'good':'weak'}">${e>1?'Efficace':e?'Faible':'Sans effet'}</em>`:''}</small>`}});
 let again=false; // le tour d'avant était une attaque : on rouvre directement les capacités (« Retour » ramène au menu)
 while(!end){
  $('bturn').textContent=B.turn=(B.turn||0)+1;await say(`Que doit faire ${dex(B.me.c.id).n} ?`,0);
  // en paysage, les capacités sont déjà sous le menu : un seul appui suffit
  const open=again&&!orient.land&&B.me.c.pp.some(p=>p);let act=open?'atk':await choose([['Attaque','atk','a1'],['Sac','bag','a2'],['Équipe','team','a3'],['Fuite','run','a4']].map(([n,v,cls])=>({h:`${uiIcon(v)}${n}`,v,cls})),0,moveOpts(B.me.c).map((o,i)=>({...o,v:{q:i}}))),fast=null;if(act?.q!==undefined){fast=act.q;act='atk'}
  let mv=null;
  if(act==='atk'){const c=B.me.c,ms=c.mv;
   if(c.pp.every(p=>!p))mv={n:'Coup d’épaule',t:'x',p:28,a:100};
   else{const asked=fast??choose(moveOpts(c),1);if(open)holdPanel(250);const i=await asked;if(i===null){again=false;B.turn--;continue}c.pp[i]--;mv=MOVES[ms[i]]}
  }else if(act==='bag'){
   // les objets de base sont toujours affichés, les autres seulement si on en a
   const row=(k,off,d)=>({v:k,off,cls:'mv obj',h:`${itemImg(k)}<span><b>${ITEM[k].n} ×${S.bag[k]}</b><small>${d}</small></span>`}),own=k=>S.bag[k]>0||k==='lanterne'||k==='baume';
   const it=await choose([...(opt.name?[]:BALLS.filter(own)).map(k=>row(k,!S.bag[k]||opt.name||opt.locked,opt.locked?'Zone verrouillée':ITEM[k].ball>=100?'À coup sûr':ITEM[k].ball>1?`Capture ×${String(ITEM[k].ball).replace('.',',')}`:'Capture une créature')),...POTIONS.filter(own).map(k=>row(k,!S.bag[k]||B.me.c.hp>=maxHp(B.me.c),`Rend ${ITEM[k].heal} PV`)),row('soin',!S.bag.soin||!B.me.c.st,'Guérit un statut')],1);if(!it){B.turn--;continue}
   S.bag[it]--;if(ITEM[it].heal){B.me.c.hp=Math.min(maxHp(B.me.c),B.me.c.hp+ITEM[it].heal);cards();lowHp();son('soin',700,.12);await playFx('rise','star','',B.me,B.me);await say(`${ITEM[it].n} : ${dex(B.me.c.id).n} récupère des PV.`)}
   else if(it==='soin'){B.me.c.st=null;cards();lowHp();son('soin',700,.12);await playFx('rise','star','',B.me,B.me);await say(`${dex(B.me.c.id).n} est guéri.`)}
   else if(await lantern(it)){end='catch';break}
  }else if(act==='team'){const c=await swap(1);if(!c){B.turn--;continue}await enter(c)}
  else{if(opt.name){await say('Pas question de fuir une épreuve !');B.turn--;continue}
   if(Math.random()<.55+(speed(B.me)-speed(B.foe))*.05){sfx('fuite');await say('Tu t’éclipses sans bruit.');end='run';break}sfx('refuse');await say('Impossible de s’échapper !')}
  again=act==='atk';
  const fm=foeMove(),rush=(mv?.first||0)-(fm.first||0),order=mv&&(rush||speed(B.me)-speed(B.foe))>=0?[1,0]:[0,1];
  for(const mine of order){if(mine){if(mv&&B.me.c.hp>0)await strike(B.me,B.foe,mv)}else await strike(B.foe,B.me,fm);
   if(await ko())break}
  if(!end)for(const s of[B.me,B.foe]){await suffer(s);if(await ko())break;await nibble(s);await crumbs(s)}
 }
 if(end==='win'&&opt.name)await salute(opt.name);
 document.body.classList.remove('fight','duo');$('panel').innerHTML='';$('msg').hidden=true;$('bopt').hidden=true;B=null;mode='world';size();if(end==='win'||end==='catch'&&!FXSND.on.jingle)fanfare();save();return end}
function foeMove(){const ms=B.foe.c.mv.map(k=>MOVES[k]);const w=ms.map(m=>m.p?m.p*m.a/100*mult(m,B.me.c):m.st?(B.me.c.st?0:22):(B.foe.atk||B.foe.def||B.me.def?4:18));let r=Math.random()*w.reduce((a,b)=>a+b);return ms[w.findIndex(v=>(r-=v)<0)]||ms[0]}
const speed=s=>stat(s.c,3)*(s.c.held==='plume'?1.15:1)*(s.c.st==='par'?.5:1);
// Statuts : peut-elle agir ce tour-ci ?
async function ready(a){const c=a.c,n=dex(c.id).n;
 if(c.st==='slp'){if((c.sn=(c.sn??1)-1)<0){c.st=null;cards();await say(`${n} se réveille !`);return true}await say(`${n} dort profondément.`);return false}
 if(c.st==='frz'){if(Math.random()<.25){c.st=null;cards();await say(`${n} n’est plus gelé !`);return true}await say(`${n} est gelé !`);return false}
 if(c.st==='par'&&Math.random()<.25){await playFx('around','spark','',a,a);await say(`${n} est paralysé ! Il ne peut pas attaquer.`);return false}
 return true}
async function afflict(b,m){if(b.c.st||b.c.hp<=0)return;const k=Object.keys(STATUS).find(k=>STATUS[k].by.includes(m.t));
 if(!k||dex(b.c.id).ts.some(t=>STATUS[k].by.includes(t)||STATUS[k].safe===t)||Math.random()>=STATUS[k].p)return;b.c.st=k;if(k==='slp')b.c.sn=1+(Math.random()*3|0);cards();son('statut',240,.2);await say(`${dex(b.c.id).n} ${STATUS[k].got}`)}
// Attaque qui inflige un statut à coup sûr si elle touche, sauf type protégé ou statut déjà présent
async function inflict(b,m){const k=m.st,s=STATUS[k],n=dex(b.c.id).n;if(b.c.st)return say(`${n} a déjà un statut.`);if(dex(b.c.id).ts.some(t=>s.by.includes(t)||s.safe===t)||!mult(m,b.c))return say(`Aucun effet sur ${n}…`);
 b.c.st=k;if(k==='slp')b.c.sn=1+(Math.random()*3|0);cards();son('statut',240,.2);await say(`${n} ${s.got}`)}
// Fin de tour : poison et brûlure
async function suffer(s){const c=s.c,d={psn:10,brn:14}[c.st];if(!d||c.hp<=0)return;c.hp=Math.max(0,c.hp-Math.max(1,Math.floor(maxHp(c)/d)));
 await playFx(c.st==='psn'?'rise':'around',c.st==='psn'?'toxic':'ember','',s,s);cards();beep(180,.12);await say(`${dex(c.id).n} souffre ${c.st==='psn'?'du poison':'de sa brûlure'}.`)}
async function strike(a,b,m){const n=dex(a.c.id).n;if(!await ready(a))return;const fx=FX[Object.keys(MOVES).find(k=>MOVES[k]===m)]||FX.bec;await say(`${n} : ${m.n} !`,520);
 if(Math.random()*100>m.a*(B.sky?.w==='brume'?FOGGY:1)){await windup(a,false);settle(a);pop(b,'Raté','#cfd3dc');await dodge(b);await say('Raté !',800);return}
 const contact=CONTACT.includes(fx[0]);
 const heard=()=>moveSound(moveKey(m)||'bec');if(m.st){await windup(a,false);heard();settle(a);if(!await playFx(...fx,...(fx.length<3?['']:[]),a,b))burst(b,m.t);await inflict(b,m);return nibble(b)}
 if(m.fx){await windup(a,false);if(!heard())beep(600,.15);settle(a);const tgt=m.fx==='def-'?b:a;if(!await playFx(...fx,...(fx.length<3?['']:[]),a,b))burst(tgt,m.t);const[k,up]=[m.fx.slice(0,3),m.fx.endsWith('+')];
  if(m.fx==='heal'){a.c.hp=Math.min(maxHp(a.c),a.c.hp+Math.ceil(maxHp(a.c)*.4));cards();sparks(a,'#7ed29a');await say(`${n} reprend des forces.`)}
  else if(up){const cap=a[k]>=3;a[k]=Math.min(3,a[k]+1);if(!cap)sparks(a,k==='atk'?'#ee6b62':'#5cb0c8');await say(cap?'Aucun effet de plus.':`${k==='atk'?'L’attaque':'La défense'} de ${n} monte.`)}
  else{const cap=b.def<=-2;b.def=Math.max(-2,b.def-1);if(!cap)sparks(b,'#5cb0c8',-1);await say(cap?'Aucun effet de plus.':`La défense de ${dex(b.c.id).n} baisse.`)}return}
 if(!mult(m,b.c)){await say(`Aucun effet sur ${dex(b.c.id).n}…`);return}
 await windup(a,contact);heard();if(!contact)settle(a);
 const shown=fx[0]==='bite'?await playFx('bite','','',a,b):await playFx(fx[0],fx[1],fx[2]||'',a,b);
 const crit=Math.random()<(m.crit?.25:.07)+(a.c.held==='griffe2'?.12:0),e=mult(m,b.c);let dm=damage(a,b,m,crit),kept=false;if(b.c.held==='focus'&&!b.c.kept&&b.c.hp===maxHp(b.c)&&dm>=b.c.hp){dm=b.c.hp-1;kept=b.c.kept=true}b.c.hp=Math.max(0,b.c.hp-dm);if(!shown)burst(b,m.t);cards();const last=b.c.hp<=0,blow=impact(b,dm,{e,crit,t:m.t,last});if(contact)settle(a);await blow;
 if(crit)await say('En plein dans le mille !',800);if(e>1)await say(e>2?'C’est dévastateur !':'C’est très efficace !',800);else if(e<1)await say('Ce n’est pas très efficace.',800);
 if(kept)await say(`${dex(b.c.id).n} s’accroche à son Ruban Tenace !`);
 if(m.drain&&a.c.hp<maxHp(a.c)){a.c.hp=Math.min(maxHp(a.c),a.c.hp+Math.max(1,dm>>1));cards();await say(`${n} récupère des PV.`,800)}
 if(m.recoil&&a.c.hp>1){a.c.hp=Math.max(1,a.c.hp-Math.max(1,dm>>2));cards();await say(`${n} se blesse dans l’élan.`,800)}if(a.c.held==='noire'&&a.c.hp>1){a.c.hp=Math.max(1,a.c.hp-Math.ceil(maxHp(a.c)/12));cards();await say(`La Lanterne Noire puise dans les forces de ${n}.`,700)}await afflict(b,m);await nibble(b)}
function burst(s,t){const c=TYPES[t]?.[1]||'#ffffff';for(let i=0;i<18;i++){const a=Math.random()*6.3,v=1+Math.random()*2.6;B.fx.push({s,x:0,y:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:26,c:i%3?c:'#fff6d8'})}}
async function foeDown(){const f=B.foe.c;await faint(B.foe);await say(`${dex(f.id).n} est hors de combat.`);await reward(f);
 if(B.rest.length){B.foe=side(B.rest.shift());B.foe.o=0;cards();await relay();await Promise.all([tossIn(B.foe),say(`${B.opt.name} envoie ${dex(B.foe.c.id).n} !`)]);return null}return'win'}
// Expérience : pleine pour la créature au combat, moitié pour le reste de l'équipe encore debout.
// Chaque espèce a sa propre valeur (yieldOf). Battre plus fort que soi rapporte plus, battre plus faible rapporte moins : les niveaux s'équilibrent d'eux-mêmes
const worth=(f,c)=>(18+f.l*5)*yieldOf(f.id)*(B.opt.name?1.4:1)*((2*f.l+10)/(f.l+c.l+10))**2*(c.held==='grelot'?1.3:1);
async function reward(f){await gain(B.me.c,Math.max(1,Math.round(worth(f,B.me.c))),train(B.me.c,f.id));const ups=[];
 for(const c of S.team){if(c===B.me.c||c.hp<=0)continue;train(c,f.id);c.xp+=Math.max(1,Math.round(worth(f,c)/2));const l=c.l;while(c.xp>=need(c.l)){c.xp-=need(c.l);const h=maxHp(c);c.up??=c.l;c.l++;c.hp+=maxHp(c)-h}if(c.l>l)ups.push(`${dex(c.id).n} (niv. ${c.l})`)}
 if(ups.length)sfx('niveau');if(ups.length)await say(`Dans l’équipe, ${ups.length>1?'montent':'monte'} de niveau : ${ups.join(', ')}.`,1300)}
async function gain(c,x,ev){await say(`${dex(c.id).n} gagne ${x} points d’expérience${ev?.[1]?` et ${ev[1]} EV en ${STATS[ev[0]]}`:''}.`,700);
 for(;;){const n=need(c.l),q=c.xp/n,add=Math.min(x,n-c.xp);c.xp+=add;x-=add;if(c===B.me.c)await fillXp(q,c.xp/n);if(c.xp<n)break;
  c.xp-=n;const h=maxHp(c);c.up??=c.l;c.l++;c.hp+=maxHp(c)-h;if(!sfx('niveau',{wait:.3})){beep(660,.1);setTimeout(()=>beep(880,.16),110)}if(c===B.me.c)shine(B.me);cards();await say(`${dex(c.id).n} passe au niveau ${c.l} !`,1250)}cards()}
// La barre d'expérience se remplit à vitesse régulière ; le son monte avec elle, puis tinte quand elle est pleine
const XPRISE=1.7;
async function fillXp(a,b){const e=$('me').querySelector('.exp');if(!e||window.FAST||b<=a)return;const ms=Math.max(260,(b-a)*1500),part=Math.max(.12,(b-a)*XPRISE);e.style.transition=`width ${ms*pace()}ms linear`;void e.offsetWidth;e.style.width=b*100+'%';$('me').xpWas=b;const n=$('me').querySelectorAll('.num b')[1];if(n)n.textContent=B.me.c.xp;
 sfx('xp',{from:Math.min(a*XPRISE,XPRISE-.12),dur:part,rate:Math.min(2,part*1000/(ms*pace()))});await sleep(ms+40);if(b>=1){sfx('plein');await sleep(260)}}
// Ignore les appuis un court instant : à force de tapoter, on répondait sans avoir lu la question
function holdPanel(ms=450){const p=$('panel');p.style.pointerEvents='none';setTimeout(()=>p.style.pointerEvents='',ms)}
// Avant l'arrivée de l'adversaire suivant : sa carte est déjà visible, on peut changer sans perdre de tour
async function relay(){if(!S.shift||window.FAST||B.me.c.hp<=0||!S.team.some(c=>c!==B.me.c&&c.hp>0))return;
 for(;;){await say(`${dex(B.foe.c.id).n} arrive. Veux-tu changer ?`,0);const asked=choose([{h:'Changer',v:1,cls:'a3'},{h:`Garder ${dex(B.me.c.id).n}`,v:0,cls:'a2'}]);holdPanel();if(await asked!==1)return;const c=await swap(1);if(c)return enter(c)}}
function swap(back){return choose(S.team.map(c=>({v:c,off:c.hp<=0||c===B.me.c,cls:'mv pic',h:`<img alt="" src="${iconURL(c.id)}"><span><b>${label(c)}</b><small>${c.hp<=0?'K.O.':`Niv. ${c.l} · ${c.hp}/${maxHp(c)}`}</small><small>${typeTags(c.id)}</small><i class="bar"><i style="width:${100*c.hp/maxHp(c)}%;background:${hpTone(c.hp/maxHp(c))}"></i></i></span>`})),back)}
async function enter(c){if(B.me.c.hp>0&&B.me.o){await Promise.all([recall(B.me),say(`Reviens, ${dex(B.me.c.id).n} !`,300)])}B.me=side(c);B.me.o=0;warmMoves(c);cards();await Promise.all([tossIn(B.me),say(`À toi, ${dex(c.id).n} !`,850)])}
// Chance de capture : PV restants, statut, force de la balle et rareté de l'espèce (les plus puissantes résistent)
const tame=id=>{const t=dex(id).s.reduce((a,b)=>a+b);return id>=144&&id<=146||id>=150?.4:t>=350?.6:t>=290?.8:1};
const catchRate=(c,k)=>ITEM[k].ball>=100?1:Math.min(.98,(.24+.68*(1-c.hp/maxHp(c))+(c.st?.1:0))*ITEM[k].ball*tame(c.id));
async function lantern(k='lanterne',o){const c=B.foe.c;await say(`Tu lances une ${o?.n||ITEM[k].n}…`,500);sfx('lance');
 for(let i=0;i<=14;i++){B.lan={t:i/14,g:0,o:0};await sleep(28)}B.lan.o=1;await sleep(80);B.lan.o=2;son('rappel',900,.08);for(let i=0;i<10;i++){B.foe.s=1-i/10;await sleep(28)}B.foe.o=0;B.lan.o=1;await sleep(80);B.lan.o=0;for(let i=0;i<=8;i++){B.lan.y=i/8;await sleep(24)}
 const ok=Math.random()<(o?o.rate:catchRate(c,k));const n=ok?3:1+(Math.random()*2|0);
 for(let i=0;i<n;i++){B.lan.g=1;son('touche',360+i*90,.12);await sleep(280);B.lan.g=0;await sleep(330)}
 if(!ok){B.lan.o=2;sfx('sort');await playFx('hit','boom','',B.foe,B.foe);B.foe.s=B.foe.o=1;B.lan=null;await say(`Oh non ! ${dex(c.id).n} s’est libéré !`);return false}
 sfx('pris');if(!sfx('capture',{wait:.25}))beep(780,.2);await playFx('around','shine','',B.foe,B.foe);await say(`Et hop ! ${dex(c.id).n} est capturé !`,1500);S.seen[c.id]=2;if(c.shiny)S.shiny[c.id]=2;
 if(S.team.length<6)S.team.push(c);else{S.box.push(c);await say('Équipe complète : il attend dans le PC.')}return true}

// Places des créatures. En portrait, la plaque de la nôtre est en bas à droite : ses pieds restent au-dessus
let plateTop=0;const spots=(W,H)=>{const wide=W>H,split=wide&&W/H<1.7;if(wide){const hz=H*.46|0;return{wide,hz,fx:W*(split?.47:.5),fy:hz+18,mx:W*(split?.19:.17),my:H-46}}
 const px=(cv.offsetWidth||W)/W,me=$('me').offsetTop;if(me)plateTop=me/px;const my=Math.min(H*.82,(plateTop||H*.84)-4)|0;return{wide,hz:H*.34|0,fx:W*.7,fy:Math.min(H*.58,my-88)|0,mx:W*.28,my}};
function drawBattle(x,W,H,t){const{wide,hz,fx,fy,mx,my}=spots(W,H),[qx,qy]=shakeXY(),bg=arena(W,H,hz,B.floor);x.drawImage(bg,0,0);if(qx||qy)x.drawImage(bg,qx,qy);arenaLife(x,bg,t);
 const disc=(a,b,r)=>{x.fillStyle='#577f58';x.beginPath();x.ellipse(a,b,r,r*.24,0,0,7);x.fill();x.fillStyle='#a1ca86';x.beginPath();x.ellipse(a,b-3,r-3,r*.22,0,0,7);x.fill()};
 if(!putFloor(x,B.floor,H,[fx+qx,fy+qy],[mx+qx,my+qy])){disc(fx,fy,60);disc(mx,my,74)}drawTint(x,W,H,.75);
 const sp=(s,bk,a,b,z)=>{if(s.o<=0)return;const im=creature(s.c.id,bk,s.c.shiny);z=spread(im,z,H);const q=z*s.s,bob=Math.sin(t/420+(bk?1:0))*1.5|0;drawSide(x,s,im,a,b,z,bob);if(s.c.st==='frz'&&s.o===1){const ice=spr(FRAMES.ice[0]);if(ice){x.globalAlpha=.55;x.drawImage(ice,a-q*.4|0,b-q*.95|0,q*.8|0,q|0)}}x.globalAlpha=1;
  if(s.c.st==='slp'&&s.o===1){x.fillStyle='#fff';x.strokeStyle='#33304a';x.lineWidth=3;for(let i=0;i<3;i++){const u=(t/1600+i/3)%1;x.font=`700 ${10+u*12|0}px system-ui`;x.globalAlpha=1-u;x.strokeText('Z',a+q*.25+u*20,b-q*.7-u*26);x.fillText('Z',a+q*.25+u*20,b-q*.7-u*26)}x.globalAlpha=1}};
 x.save();x.translate(qx,qy);sp(B.foe,false,fx,fy+4,H>=300?128:64);sp(B.me,true,mx,my+6,wide?96:128);drawDuo(x,[fx,fy+4],[mx,my+6],H>=300?128:64,wide?96:128,H);
 drawFx(x,s=>s===B.me?[mx,my-54]:[fx,fy-46],performance.now());
 const ball=B.lan&&spr(BALL[B.lan.o||0]);
 if(ball){const q=B.lan.t,Y=B.lan.y||0,a=mx+(fx-mx)*q,b=my-60+(fy-50-my+60)*q-Math.sin(q*3.14)*60+Y*44-Math.sin(Y*3.14)*14;x.save();x.translate(a|0,b|0);if(q<1)x.rotate(q*12.56);else if(B.lan.g)x.rotate(.35);x.drawImage(ball,-ball.width|0,6-ball.height*2|0,ball.width*2,ball.height*2);x.restore()}
 else if(B.lan){const q=B.lan.t,a=mx+(fx-mx)*q,b=my-60+(fy-24-my+60)*q-Math.sin(q*3.14)*60;if(B.lan.g){x.fillStyle='rgba(255,226,130,.45)';x.beginPath();x.arc(a,b,26,0,7);x.fill()}x.fillStyle='#2f2b45';x.fillRect(a-9,b-12,18,24);x.fillRect(a-4,b-17,8,5);x.fillStyle=B.lan.g?'#fff3b0':'#e0a21d';x.fillRect(a-6,b-8,12,16);x.fillStyle='#2f2b45';x.fillRect(a-1,b-8,2,16)}
 for(const p of B.fx){const m=p.s===B.me,v=boost();p.x+=p.vx*v;p.y+=p.vy*v;p.vy+=(p.g??.09)*v;p.l-=v;x.fillStyle=p.c;x.fillRect((m?mx:fx)+p.x|0,(m?my-55:fy-42)+p.y|0,4,4)}B.fx=B.fx.filter(p=>p.l>0);const at=s=>s===B.me?[mx,my]:[fx,fy];drawToss(x,at,W);x.restore();drawPops(x,at);
 drawWeather(x,W,H,t);
 if(B.wipe>0){x.fillStyle='#241f3a';const n=9;for(let i=0;i<n;i++){const w=W*B.wipe;x.fillRect(i%2?W-w:0,i*H/n,w,H/n+1)}}}
