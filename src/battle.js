// Combat au tour par tour. Le décor est peint sur le canvas, menus et jauges sont en HTML.
const sleep=ms=>new Promise(r=>setTimeout(r,window.FAST?1:B?ms*pace():ms/boost()));
let B=null;
const ARRIVE={herbe:'sort des hautes herbes',grotte:'surgit de l’obscurité',eau:'jaillit de l’eau',peche:'mord à l’hameçon'};
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
const pick=a=>a[luck()*a.length|0];
const side=c=>({c,g:newStages(),o:1,...NEUTRAL});
function card(el,s,mine){const c=s.c,m=maxHp(c),p=Math.max(0,c.hp)/m,name=B.opt.name,total=B.total||1;
 // Adversaire : créatures restantes du dresseur, ou « Sauvage » et une coche si l'espèce est déjà apprivoisée
 const top=mine?'':name?`<span class="team"><em>${name}</em>${Array.from({length:total},(_,i)=>`<i class="${i<total-B.rest.length-1||i===total-B.rest.length-1&&c.hp<=0?'out':''}"></i>`).join('')}</span>`:'',row=(l,h,k='')=>`<span class="gauge ${k}"><em>${l}</em>${h}</span>`,num=(v,m,u)=>`<small class="num"><b>${v}</b> / ${m}${u}</small>`,pv=num(Math.max(0,c.hp),m,' PV');
 el.innerHTML=`${top}<b class="nm">${label(c)}${!mine&&!name&&S.seen[c.id]===2?'<i class="own" role="img" aria-label="déjà apprivoisée">✓</i>':''}</b><span class="lv">Niv. ${c.l}${sexTag(c)}</span>${row('PV',`<i class="bar"><i class="lost"></i><i class="hp" style="background:${hpTone(p)}"></i></i>`)}${mine?pv+row('XP','<i class="bar xp"><i class="exp"></i></i>','x')+num(c.xp,need(c),' XP'):''}<small class="ln">${!mine&&!name?'<u class="ty wild">Sauvage</u> ':''}${typeTags(c.id)} ${statusTag(c)}${s.cf?' <u class="ty st" style="background:#A8620E">Confus</u>':''}${!mine&&c.held?itemImg(c.held).replace('class="it" alt=""',`class="it own-it" alt="Tient : ${ITEM[c.held].n}"`):''}</small>${mine?'':pv}`;
 el.classList.toggle('low',!!mine&&p>0&&p<=.22);slide(el,c,p,c.xp/need(c))}
// Fait glisser une jauge de son ancienne valeur vers la nouvelle ; la partie perdue s'efface avec un temps de retard
function slide(el,c,p,q){const same=el.who===c,old=same?el.hpWas:p,xo=same&&q>=el.xpWas?el.xpWas:0;for(const[s,a,b]of[['.hp',old,p],['.lost',old,p],['.exp',xo,q]]){const i=el.querySelector(s);if(!i)continue;i.style.transition='none';i.style.width=a*100+'%';void i.offsetWidth;i.style.transition='';i.style.width=b*100+'%'}el.who=c;el.hpWas=p;el.xpWas=q}
function cards(){card($('foe'),B.foe,0);card($('me'),B.me,1)}
const say=async(t,ms=1050)=>{dim();$('msg').textContent=t;$('msg').hidden=false;await sleep(ms)};
// Pendant un message, le dernier menu utilisé reste affiché, estompé et inactif. Redessiné à chaque fois : PP, quantités et attaques sont à jour
function dim(){const p=$('panel');if(!B?.root||window.FAST||p.firstChild&&!p.classList.contains('ghost'))return;const k=B.dim,row=o=>`<button disabled class="${o.cls||''}"${o.tone?` style="--tone:${o.tone}"`:''}>${o.h}</button>`,all=l=>l.map(row).join('');
 p.classList.add('ghost');p.inert=true;const own=typeof B.root==='function'; // Parc Safari : ses propres boutons, sans attaques
 p.classList.toggle('root',!k&&!own);p.style.gridTemplateRows='';p.innerHTML=k==='atk'?all(moveOpts()):k==='bag'?all(fightBag(B.opt)):own?all(B.root()):all(B.root)+`<div class="quick">${all(moveOpts())}</div>`;p.scrollTop=k==='bag'?B.top||0:0}
const ROOT=()=>[['Attaque','atk','a1'],['Sac','bag','a2'],['Équipe','team','a3'],['Fuite','run','a4']].map(([n,v,cls])=>({h:`${uiIcon(v)}${n}`,v,cls}));
function choose(list,back,quick){return new Promise(r=>{const p=$('panel');p.classList.remove('ghost');p.inert=false;if(quick){B.root=list;B.dim=null}else if(list[0]?.cls?.includes('move'))B.dim='atk';else if(list[0]?.cls?.includes('obj'))B.dim='bag';p.innerHTML='';p.scrollTop=0;p.classList.toggle('root',!!quick);p.style.gridTemplateRows=back?`repeat(${Math.ceil(list.length/2)},minmax(max-content,1fr)) ${innerHeight<500||list[0]?.cls?.includes('pic')?38:48}px`:'';const add=(o,to)=>{const b=document.createElement('button');b.className=o.cls||'';if(o.tone)b.style.setProperty('--tone',o.tone);b.innerHTML=o.h;b.disabled=!!o.off;b.onclick=()=>{son('ok',520,.04);const at=p.scrollTop;p.innerHTML='';B.back=null;B.top=at;dim();r(o.v)};to.append(b)};list.forEach(o=>add(o,p));if(list[0]?.cls?.includes('pic'))for(let i=list.length;i<6;i++)p.insertAdjacentHTML('beforeend','<i class="vide"></i>');if(quick){const q=document.createElement('div');q.className='quick';quick.forEach(o=>add(o,q));p.append(q)}
 if(back){const b=document.createElement('button');b.className='back';b.textContent='Retour';b.onclick=()=>{sfx('retour');p.innerHTML='';B.back=null;dim();r(null)};p.append(b);B.back=()=>b.click()}
 if(KB)p.querySelector('button:not(:disabled)')?.focus()})}
// Boutons des attaques
const moveOpts=(s=B.me)=>movesOf(s).map((k,i)=>{const m=MOVES[k],hits=m.c!=='x',e=hits&&!m.f&&m.fix===undefined?against(m,B.foe):hits&&!against(m,B.foe)?0:1,pp=ppOf(s)[i],shut=s.dis?.k===k;return{v:i,off:!pp||shut,cls:'mv move',tone:TYPES[m.t][1],h:`<b>${typeIcon(m.t)}<span>${m.n}</span></b><small>${typeTag(m.t)}<span class="pp${pp<=m.u/4?' few':''}">PP ${pp}/${maxOf(s,i)}</span></small><small class="more">${shut?'Bloquée':m.p?`${m.c==='p'?'Phys.':'Spé.'} ${powerOf(m,B.foe)}${skyBoost(m.t)>1?' ↑':skyBoost(m.t)<1?' ↓':''}`:cap1(moveFx(k)[0]||'')}${hits&&e!==1?`<em class="${e>1?'good':'weak'}">${e>1?'Efficace':e?'Faible':'Sans effet'}</em>`:''}</small>`}});
async function battle(foes,opt={}){if(opt.safari)return safariFight(foes[0],opt); // safari.js
 // renvoie 'win' | 'lose' | 'run' | 'catch'
 mode='battle';held=null;const lead=S.team.find(c=>c.hp>0);B={foe:side(foes[0]),me:side(lead),rest:foes.slice(1),fx:[],pops:[],duo:null,shake:null,toss:null,scene:sceneFor(opt.lieu),floor:floorFor(opt.lieu),lan:null,wipe:1,opt,total:foes.length,sky:openAir()?{w:skyNow(),night:isNight()}:null,vs:new Set([lead])};B.root=ROOT();for(const c of S.team)delete c.kept;$('foe').who=$('me').who=null;B.foe.o=B.me.o=0;
 await openScene(entryOf(foes[0],opt),opt.name);
 document.body.classList.add('fight');revealScene();size();cards();skyChip();warmMoves(lead,...foes);beep(330,.08);
 const duo=opt.name&&await present(opt);
 const come=(duo?foeSteps().then(()=>tossIn(B.foe)):opt.name?tossIn(B.foe):slideIn(B.foe)).then(()=>duo&&heroThrows()).then(()=>tossIn(B.me));
 await say(opt.name?`${opt.name} envoie ${dex(B.foe.c.id).n} !`:`Un ${dex(B.foe.c.id).n}${B.foe.c.shiny?' chromatique':''} ${opt.arrive||ARRIVE[opt.lieu]||ARRIVE.herbe} !`);await come;
 if(B.foe.c.shiny){await shinyShow(B.foe);await say(`★ Ses couleurs sont exceptionnelles : ${dex(B.foe.c.id).n} est chromatique !`,1900)}
 if(opt.first)await say('Première rencontre de la zone : c’est ta seule chance de capture !',1500);else if(opt.locked)await say('Zone verrouillée : capture impossible ici.',1100);
 let end=null;
 // Une créature vient-elle de tomber ? Met fin au combat ou fait entrer la suivante
 const ko=async()=>{if(B.foe.c.hp<=0){end=await foeDown();return true}
  if(B.me.c.hp>0)return false;await faint(B.me);await say(`${dex(B.me.c.id).n} n’en peut plus.`);
  if(S.nuz){B.me.c.dead=true;save();await say(`Règle Nuzlocke : ${dex(B.me.c.id).n} rejoint le Mémorial.`,1500)}
  if(S.team.some(c=>c.hp>0))await enter(await swap(0));else end='lose';return true};
 let again=null,bagTop=0; // dernier menu utilisé, 'atk' ou 'bag' : il se rouvre directement au tour suivant (« Retour » ramène au menu principal)
 while(!end){
  $('bturn').textContent=B.turn=(B.turn||0)+1;B.me.fl=B.foe.fl=B.me.took=B.foe.took=0;const lock=forced(B.me);if(!lock)await say(`Que doit faire ${dex(B.me.c.id).n} ?`,0);
  // en paysage, les capacités sont déjà sous le menu : un seul appui suffit
  const open=again==='atk'&&!orient.land&&ppOf(B.me).some(p=>p),deep=again==='bag'&&!window.FAST;let act=lock?'lock':open?'atk':deep?'bag':await choose(ROOT(),0,moveOpts().map((o,i)=>({...o,v:{q:i}}))),fast=null;if(act?.q!==undefined){fast=act.q;act='atk'}
  let mv=null;
  if(act==='lock')mv=lock;
  else if(act==='atk'){const ms=movesOf(B.me),pp=ppOf(B.me);
   if(ms.every((k,i)=>!pp[i]||B.me.dis?.k===k))mv=LUTTE;
   else{const asked=fast??choose(moveOpts(),1);if(open)holdPanel(250);const i=await asked;if(i===null){again=null;B.turn--;continue}pp[i]--;if(B.me.mk&&!B.me.tf&&i!==B.me.mk.i)B.me.c.pp[i]=pp[i];mv=MOVES[ms[i]]}
  }else if(act==='bag'){
   const asked=choose(fightBag(opt),1);if(deep){$('panel').scrollTop=bagTop;holdPanel(250)}const it=await asked;if(!it){again=null;B.turn--;continue}bagTop=B.top;
   const r=await useInFight(it);if(r===false){again='bag';B.turn--;continue}if(r==='catch'||r==='run'){end=r;break}
  }else if(act==='team'){const c=await swap(1);if(!c){B.turn--;continue}await enter(c)}
  else{if(opt.name){await say('Pas question de fuir une épreuve !');B.turn--;continue}
   if(luck()<.55+(speed(B.me)-speed(B.foe))*.05){sfx('fuite');await say('Tu t’éclipses sans bruit.');end='run';break}sfx('refuse');await say('Impossible de s’échapper !')}
  again=act==='lock'?again:act==='atk'||act==='bag'?act:null; // après un changement de créature, on revient au menu principal
  const fm=foeMove(),rush=(mv?.pr||0)-(fm.pr||0),order=mv&&(rush||speed(B.me)-speed(B.foe))>=0?[1,0]:[0,1];
  for(const mine of order){if(mine){if(mv&&B.me.c.hp>0)await strike(B.me,B.foe,mv)}else if(opt.off&&B.turn===1)await say(`${nameOf(B.foe)} est pris par surprise et ne réagit pas !`);else await strike(B.foe,B.me,fm);
   if(B.out){end=B.out;break}
   if(await ko())break}
  if(!end)for(const s of[B.me,B.foe]){await suffer(s,s===B.me?B.foe:B.me);if(await ko())break;await nibble(s);await crumbs(s)}
  if(!end)turnEnds();
 }
 if(end==='win'&&!S.team.some(c=>c.hp>0))end='lose'; // les deux derniers sont tombés ensemble
 if(S.nuz)for(const c of S.team)if(c.hp<=0)c.dead=true;
 if(end==='win'&&opt.name)await salute(opt.name);
 $('msg').hidden=true;await fightOut();document.body.classList.remove('fight','duo');$('panel').innerHTML='';$('bopt').hidden=true;B=null;mode='world';size();fightGone();if(end==='win'&&(opt.name||opt.gym))fanfare();else if(now_)play(null);save();return end}
function burst(s,t){const c=TYPES[t]?.[1]||'#ffffff';for(let i=0;i<18;i++){const a=Math.random()*6.3,v=1+Math.random()*2.6;B.fx.push({s,x:0,y:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,l:26,c:i%3?c:'#fff6d8'})}}
async function foeDown(){const f=B.foe.c;await faint(B.foe);await say(`${dex(f.id).n} est hors de combat.`);await reward(f);
 if(B.rest.length){if(B.rest.length===1&&B.opt.gym)await lastStand(B.opt.name);B.foe=side(B.rest.shift());B.foe.o=0;cards();await relay();B.vs=new Set([B.me.c]);await Promise.all([tossIn(B.foe),say(`${B.opt.name} envoie ${dex(B.foe.c.id).n} !`)]);return null}return'win'}
// Expérience : partagée entre les créatures qui ont affronté cet adversaire (B.vs) et sont encore debout. Ceux qui portent un Multi Exp se partagent 50 % en plus, sans rien enlever aux autres ; pas de bonus pour un porteur qui s'est battu seul.
// Formule officielle : expérience de base de l'espèce × niveau / 7, et moitié plus contre un dresseur
const worth=(f,c)=>Math.floor(yieldOf(f.id)*f.l/7)*(B.opt.name?1.5:1)*(c.held==='grelot'?1.3:1);
async function reward(f){const up=S.team.filter(c=>c.hp>0),in_=up.filter(c=>c===B.me.c||B.vs?.has(c)),held=up.filter(c=>c.held==='multiexp'&&!(in_.length===1&&in_[0]===c));
 for(const c of[...in_,...held.filter(c=>!in_.includes(c))]){const part=(in_.includes(c)?1/in_.length:0)+(held.includes(c)?.5/held.length:0);await gain(c,Math.max(1,Math.round(worth(f,c)*part)),train(c,f.id))}}
async function gain(c,x,ev){if(c.l>=100)return;const l0=c.l,was=statRow(c);c.evl??=c.evs.map((v,i)=>v-(ev?.[1]&&ev[0]===i?ev[1]:0));await say(`${dex(c.id).n} gagne ${x} points d’expérience${ev?.[1]?` et ${ev[1]} EV en ${STATS[ev[0]]}`:''}.`,700);
 for(;;){const n=need(c),q=c.xp/n,add=Math.min(x,n-c.xp);c.xp+=add;x-=add;if(c===B.me.c)await fillXp(q,c.xp/n);if(c.xp<n)break;
  c.xp-=n;if(c.l>=100){c.xp=0;break}const h=maxHp(c);c.up??=c.l;c.l++;c.hp+=maxHp(c)-h;if(!sfx('niveau',{wait:.3})){beep(660,.1);setTimeout(()=>beep(880,.16),110)}if(c===B.me.c)shine(B.me);cards();await say(`${dex(c.id).n} passe au niveau ${c.l} !`,c.l>=100?1250:650)}cards();if(c.l>l0)await levelCard(c,l0,was)}
// La barre d'expérience se remplit à vitesse régulière ; le son monte avec elle, puis tinte quand elle est pleine
const XPRISE=1.7;
async function fillXp(a,b){const e=$('me').querySelector('.exp');if(!e||window.FAST||b<=a)return;const ms=Math.max(260,(b-a)*1500),part=Math.max(.12,(b-a)*XPRISE);e.style.transition=`width ${ms*pace()}ms linear`;void e.offsetWidth;e.style.width=b*100+'%';$('me').xpWas=b;const n=$('me').querySelectorAll('.num b')[1];if(n)n.textContent=B.me.c.xp;
 sfx('xp',{from:Math.min(a*XPRISE,XPRISE-.12),dur:part,rate:Math.min(2,part*1000/(ms*pace()))});await sleep(ms+40);if(b>=1){sfx('plein');await sleep(260)}}
// Ignore les appuis un court instant : à force de tapoter, on répondait sans avoir lu la question
function holdPanel(ms=450){const p=$('panel');p.style.pointerEvents='none';setTimeout(()=>p.style.pointerEvents='',ms)}
// Avant l'arrivée de l'adversaire suivant : sa carte est déjà visible, on peut changer sans perdre de tour
async function relay(){if(!S.shift||window.FAST||B.me.c.hp<=0||!S.team.some(c=>c!==B.me.c&&c.hp>0))return;
 for(;;){await say(`${dex(B.foe.c.id).n} arrive. Veux-tu changer ?`,0);const asked=choose([{h:'Changer',v:1,cls:'a3'},{h:`Garder ${dex(B.me.c.id).n}`,v:0,cls:'a2'}]);holdPanel();if(await asked!==1)return;const c=await swap(1);if(c)return enter(c)}}
function swap(back){return choose((B.teams?.[B.role]||S.team).map(c=>({v:c,off:c.hp<=0||c===B.me.c,cls:'mv pic',h:`<img alt="" src="${iconURL(c.id)}"><span><b>${label(c)}</b><small>${c.hp<=0?'K.O.':`Niv. ${c.l} · ${c.hp}/${maxHp(c)}`}</small><small>${typeTags(c.id)}</small><i class="bar"><i style="width:${100*c.hp/maxHp(c)}%;background:${hpTone(c.hp/maxHp(c))}"></i></i></span>`})),back)}
async function enter(c){if(B.me.c.hp>0&&B.me.o){await Promise.all([recall(B.me),say(`Reviens, ${dex(B.me.c.id).n} !`,300)])}B.me=side(c);B.vs?.add(c);B.me.o=0;warmMoves(c);cards();await Promise.all([tossIn(B.me),say(`À toi, ${dex(c.id).n} !`,850)])}
// Capture, formule officielle de la 3e génération : taux de l'espèce (CATCH), PV restants, force de la Ball, statut (sommeil et gel ×2, autres ×1,5).
// À 255 et plus, la capture est sûre ; sinon il faut réussir quatre secousses. Renvoie le nombre de secousses réussies, 4 = capturé
const catchOdds=(c,k)=>{const m=maxHp(c);return Math.floor(Math.floor(Math.floor(CATCH[dex(c.id).id-1]*ITEM[k].ball)*(3*m-2*c.hp)/(3*m))*(c.st==='slp'||c.st==='frz'?2:c.st?1.5:1))};
function shakes(c,k){if(ITEM[k].ball>=100)return 4;const a=Math.max(1,catchOdds(c,k));if(a>=255)return 4;const b=1048560/Math.sqrt(Math.sqrt(16711680/a));let n=0;while(n<4&&luck()*65536<b)n++;return n}
async function lantern(k='lanterne',o){const c=B.foe.c;await say(`Tu lances une ${o?.n||ITEM[k].n}…`,500);sfx('lance');
 for(let i=0;i<=14;i++){B.lan={t:i/14,g:0,o:0};await sleep(28)}B.lan.o=1;await sleep(80);B.lan.o=2;son('rappel',900,.08);for(let i=0;i<10;i++){B.foe.s=1-i/10;await sleep(28)}B.foe.o=0;B.lan.o=1;await sleep(80);B.lan.o=0;for(let i=0;i<=8;i++){B.lan.y=i/8;await sleep(24)}
 const hold=o?luck()<o.rate?4:1+(luck()*2|0):shakes(c,k),ok=hold>3,n=Math.min(3,hold);
 for(let i=0;i<n;i++){if(i===2){await lastShake();break}B.lan.g=1;son('touche',360+i*90,.12);await sleep(280);B.lan.g=0;await sleep(330)}
 if(!ok){closeUp();B.lan.o=2;sfx('sort');await playShow('fx-burst',B.foe);B.foe.s=B.foe.o=1;B.lan=null;await say([`Oh non ! ${dex(c.id).n} s’est libéré !`,`${dex(c.id).n} se libère aussitôt !`,`Raté ! ${dex(c.id).n} semblait pris.`,`Zut ! ${dex(c.id).n} était presque capturé !`][n===0?1:n===1?0:n]);return false}
 caught();sfx('pris');if(!sfx('capture',{wait:.25}))beep(780,.2);await playShow('fx-shine',B.foe);await say(`Et hop ! ${dex(c.id).n} est capturé !`,1500);const first=S.seen[c.id]!==2;S.seen[c.id]=2;if(c.shiny)S.shiny[c.id]=2;if(!await dexCard(c,first)){sfx('sortie');await say(`${dex(c.id).n} retourne dans la nature. Au revoir !`,1100);return true}
 if(S.team.length<6)S.team.push(c);else{S.box.push(c);await say('Équipe complète : il attend dans le PC.')}return true}

// Places des créatures. En portrait, la plaque de la nôtre est en bas à droite : ses pieds restent au-dessus
let plateTop=0;const spots=(W,H)=>{const wide=W>H,split=wide&&W/H<1.7;if(wide){const hz=H*.46|0;return{wide,hz,fx:W*(split?.47:.5),fy:hz+18,mx:W*(split?.19:.17),my:H-46}}
 const px=(cv.offsetWidth||W)/W,me=$('me').offsetTop;if(me)plateTop=me/px;const my=Math.min(H*.82,(plateTop||H*.84)-4)|0;return{wide,hz:H*.34|0,fx:W*.7,fy:Math.min(H*.58,my-88)|0,mx:W*.28,my}};
function drawBattle(x,W,H,t){if(B.hold)t=B.hold;const{wide,hz,fx,fy,mx,my}=spots(W,H),Z=B.zoom;x.save();if(Z&&Z.k>1){const[a,b]=Z.s===B.me?[mx,my-50]:[fx,fy-40];x.translate(a,b);x.scale(Z.k,Z.k);x.translate(-a,-b)}const[qx,qy]=shakeXY(),bg=arena(W,H,hz,B.floor);x.drawImage(bg,0,0);if(qx||qy)x.drawImage(bg,qx,qy);arenaLife(x,bg,t);
 const disc=(a,b,r)=>{x.fillStyle='#577f58';x.beginPath();x.ellipse(a,b,r,r*.24,0,0,7);x.fill();x.fillStyle='#a1ca86';x.beginPath();x.ellipse(a,b-3,r-3,r*.22,0,0,7);x.fill()};
 if(!putFloor(x,B.floor,H,[fx+qx,fy+qy],[mx+qx,my+qy])){disc(fx,fy,60);disc(mx,my,74)}drawTint(x,W,H,.75);drawShowSky(x,W,H,performance.now());
 const sp=(s,bk,a,b,z)=>{if(s.o<=0)return;
  // Parti dans le ciel (1) : il ne reste que son ombre. Sous terre (2) : un monticule
  if(s.up){if(s.up===1){const r=z*.27*(1+.08*Math.sin(t/260));x.fillStyle='rgba(20,18,40,.42)';x.beginPath();x.ellipse(a,b-4,r,r*.26,0,0,7);x.fill()}else for(let i=-4;i<5;i++){const h=(5-Math.abs(i))*z*.03+Math.sin(t/90+i)*1.5;x.fillStyle=i%2?'#8a5f33':'#6e4a26';x.fillRect(a+i*z*.06-z*.03|0,b-h|0,z*.07|0,h+3|0)}if(!s.pose)return}
  const im=creature(s.tf?.id||s.c.id,bk,s.c.shiny);z=spread(im,z,H);const q=z*s.s,bob=Math.sin(t/420+(bk?1:0))*1.5|0;drawSide(x,s,im,a,b,z,bob);if(s.c.st==='frz'&&s.o===1){x.globalAlpha=.6;x.drawImage(iceBlock(),a-q*.4|0,b-q*.95|0,q*.8|0,q|0)}x.globalAlpha=1;
  if(s.c.st==='slp'&&s.o===1){x.fillStyle='#fff';x.strokeStyle='#33304a';x.lineWidth=3;for(let i=0;i<3;i++){const u=(t/1600+i/3)%1;x.font=`700 ${10+u*12|0}px system-ui`;x.globalAlpha=1-u;x.strokeText('Z',a+q*.25+u*20,b-q*.7-u*26);x.fillText('Z',a+q*.25+u*20,b-q*.7-u*26)}x.globalAlpha=1}};
 x.save();x.translate(qx,qy);sp(B.foe,false,fx,fy+4,H>=300?128:64);sp(B.me,true,mx,my+6,wide?96:128);drawDuo(x,[fx,fy+4],[mx,my+6],H>=300?128:64,wide?96:128,H);
 const mid=s=>s===B.me?[mx,my-54]:[fx,fy-46];drawShows(x,W,H,mid,performance.now());
 const ball=B.lan&&spr(BALL[B.lan.o||0]);
 if(ball){const q=B.lan.t,Y=B.lan.y||0,a=mx+(fx-mx)*q,b=my-60+(fy-50-my+60)*q-Math.sin(q*3.14)*60+Y*44-Math.sin(Y*3.14)*14;x.save();x.translate(a|0,b|0);if(q<1)x.rotate(q*12.56);else if(B.lan.g)x.rotate(.35);x.drawImage(ball,-ball.width|0,6-ball.height*2|0,ball.width*2,ball.height*2);x.restore()}
 else if(B.lan){const q=B.lan.t,a=mx+(fx-mx)*q,b=my-60+(fy-24-my+60)*q-Math.sin(q*3.14)*60;if(B.lan.g){x.fillStyle='rgba(255,226,130,.45)';x.beginPath();x.arc(a,b,26,0,7);x.fill()}x.fillStyle='#2f2b45';x.fillRect(a-9,b-12,18,24);x.fillRect(a-4,b-17,8,5);x.fillStyle=B.lan.g?'#fff3b0':'#e0a21d';x.fillRect(a-6,b-8,12,16);x.fillStyle='#2f2b45';x.fillRect(a-1,b-8,2,16)}
 for(const p of B.fx){const m=p.s===B.me,v=boost();p.x+=p.vx*v;p.y+=p.vy*v;p.vy+=(p.g??.09)*v;p.l-=v;x.fillStyle=p.c;x.fillRect((m?mx:fx)+p.x|0,(m?my-55:fy-42)+p.y|0,4,4)}B.fx=B.fx.filter(p=>p.l>0);const at=s=>s===B.me?[mx,my]:[fx,fy];drawRays(x,W,H,at);drawStar(x,W,H,at);drawToss(x,at,W);x.restore();drawPops(x,at);x.restore();drawEdge(x,W,H,t);drawIris(x,W,H,[fx,fy]);
 drawWeather(x,W,H,t);
 if(B.wipe>0){x.fillStyle='#241f3a';const n=9;for(let i=0;i<n;i++){const w=W*B.wipe;x.fillRect(i%2?W-w:0,i*H/n,w,H/n+1)}}if(B.trans)drawTrans(x,W,H)}
