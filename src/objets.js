// Suite des objets : soins de statut, PP, exploration, aide au combat, et la boutique (achat et revente)
/* Prix : data/prix_objets.json. cure : statuts guéris. pp : PP rendus (all : à toutes les attaques). rep : pas sans rencontre. x : cran gagné en combat
   go : s'utilise sans choisir de créature. fight : ne sert qu'en combat. sell : prix de revente, sinon la moitié du prix d'achat */
{const add={
 antidote:{n:'Antidote',p:'Antidotes',d:'Guérit le poison.',price:100,cure:'psn',at:[1,3]},
 antipara:{n:'Anti-Para',p:'Anti-Para',d:'Guérit la paralysie.',price:200,cure:'par',at:[1,7]},
 reveil:{n:'Réveil',p:'Réveils',d:'Réveille une créature endormie.',price:250,cure:'slp',at:[1,6]},
 antibrule:{n:'Anti-Brûle',p:'Anti-Brûle',d:'Guérit la brûlure.',price:250,cure:'brn',at:[1,4]},
 antigel:{n:'Antigel',p:'Antigels',d:'Dégèle une créature.',price:250,cure:'frz',at:[1,5]},
 potionmax:{n:'Potion Max',p:'Potions Max',d:'Rend tous les PV à une créature.',price:2500,need:6,heal:9999,at:[1,9]},
 guerison:{n:'Guérison',p:'Guérisons',d:'Rend tous les PV et guérit tous les statuts.',price:3000,need:7,heal:9999,cure:'*',at:[1,8]},
 huile:{n:'Huile',p:'Huiles',d:'Rend 10 PP à une attaque.',price:1200,need:3,big:1,pp:10,at:[2,9]},
 huilemax:{n:'Huile Max',p:'Huiles Max',d:'Rend tous les PP d’une attaque.',price:3000,need:5,big:1,pp:99,at:[2,10]},
 elixir:{n:'Élixir',p:'Élixirs',d:'Rend 10 PP à toutes les attaques.',price:2400,need:4,big:1,pp:10,all:1,at:[2,11]},
 elixirmax:{n:'Élixir Max',p:'Élixirs Max',d:'Rend tous les PP de toutes les attaques.',price:4500,need:6,big:1,pp:99,all:1,at:[3,0]},
 bonbon:{n:'Super Bonbon',p:'Super Bonbons',d:'Fait gagner un niveau.',sell:2400,at:[4,9]},
 ppplus:{n:'PP Plus',p:'PP Plus',d:'Augmente de 20 % les PP d’une attaque, trois fois au plus.',sell:4900,at:[4,10]},
 pepite:{n:'Pépite',p:'Pépites',d:'De l’or pur. Ne sert à rien, mais se revend très cher.',sell:5000,at:[7,2]},
 repousse:{n:'Repousse',p:'Repousses',d:'100 pas sans créature plus faible que la première de ton équipe.',price:350,need:1,rep:100,go:1,at:[6,1]},
 repousse2:{n:'Super Repousse',p:'Super Repousses',d:'200 pas sans créature plus faible que la première de ton équipe.',price:500,need:3,rep:200,go:1,at:[5,10]},
 repousse3:{n:'Repousse Max',p:'Repousses Max',d:'250 pas sans créature plus faible que la première de ton équipe.',price:700,need:5,rep:250,go:1,at:[5,11]},
 corde:{n:'Corde Sortie',p:'Cordes Sortie',d:'Te ramène à l’entrée d’une grotte ou d’un bâtiment.',price:550,need:1,go:1,at:[6,0]},
 poupee:{n:'Poké Poupée',p:'Poké Poupées',d:'Permet de fuir un combat sauvage à coup sûr.',price:1000,big:1,fight:1,at:[5,8]},
 plusatk:{n:'Attaque +',p:'Attaque +',d:'Attaque +1 pendant le combat.',price:500,big:1,fight:1,x:'atk',at:[5,2]},
 plusdef:{n:'Défense +',p:'Défense +',d:'Défense +1 pendant le combat.',price:550,big:1,fight:1,x:'def',at:[5,3]},
 plusspe:{n:'Spécial +',p:'Spécial +',d:'Attaque Spéciale +1 pendant le combat.',price:350,big:1,fight:1,x:'spa',at:[5,6]},
 pluspre:{n:'Précision +',p:'Précision +',d:'Précision +1 pendant le combat.',price:950,big:1,fight:1,x:'acc',at:[5,5]},
 plusvit:{n:'Vitesse +',p:'Vitesse +',d:'Vitesse +1 pendant le combat.',price:350,big:1,fight:1,x:'spe',at:[5,4]},
 garde:{n:'Garde-Stats',p:'Garde-Stats',d:'Empêche l’adversaire de baisser tes statistiques, 5 tours.',price:700,big:1,fight:1,x:'mist',at:[5,0]},
 muscle:{n:'Muscle +',p:'Muscle +',d:'Critiques plus fréquents pendant le combat.',price:950,big:1,fight:1,x:'focus',at:[5,1]}};
 for(const k in add){const{at,...m}=add[k];ITEM[k]={art:['flask','#5f9a4a','#c7ecb8'],...m};OBJ[k]=at}
 ITEM.soin.cure='*';POTIONS.push('potionmax','guerison')}
const CURES=['antidote','antipara','reveil','antibrule','antigel','soin'],PPS=Object.keys(ITEM).filter(k=>ITEM[k].pp),TRIP=Object.keys(ITEM).filter(k=>ITEM[k].go),BOOSTS=Object.keys(ITEM).filter(k=>ITEM[k].fight);
const cures=(k,st)=>!!st&&!!ITEM[k].cure&&(ITEM[k].cure==='*'||ITEM[k].cure===st);
const mend=(c,k)=>{if(ITEM[k].heal)c.hp=Math.min(maxHp(c),c.hp+ITEM[k].heal);if(cures(k,c.st))c.st=null};
const lowPP=c=>c.mv.some((m,j)=>c.pp[j]<maxPP(c,m)),fillPP=(c,j,k)=>c.pp[j]=Math.min(maxPP(c,c.mv[j]),c.pp[j]+ITEM[k].pp);
const healText=k=>ITEM[k].heal>=9999?'Rend tous les PV':`Rend ${ITEM[k].heal} PV`;

/* ---------- En combat ---------- */
// Boutons du sac pendant un combat
// Un soin sert à n'importe quelle créature de l'équipe ; les objets d'aide au combat, seulement à celle qui se bat
const fightFits=(k,c)=>bagFits(k,c)||k==='soin'&&c===B.me.c&&!!B.me.cf;
const teamRows=(k,c0)=>S.team.map(c=>({v:c,off:c0?c!==c0:!fightFits(k,c),cls:'mv pic',h:`<img alt="" src="${iconURL(c.id)}"><span><b>${label(c)}</b><small>${c.hp<=0&&c!==c0?'K.O.':`Niv. ${c.l} · <span data-hp>${Math.max(0,c.hp)}/${maxHp(c)}</span>`} ${statusTag(c)}</small><small>${c===B.me.c?'Au combat':typeTags(c.id)}</small><i class="bar"><i style="width:${100*Math.max(0,c.hp)/maxHp(c)}%;background:${hpTone(c.hp/maxHp(c))}"></i></i></span>`}));
const pickFor=k=>choose(teamRows(k),1);
// Garde l'équipe à l'écran pendant que l'objet agit : renvoie la case de la créature soignée
function showTeam(k,c){if(window.FAST)return null;void choose(teamRows(k,c),1);B.back=null;const p=$('panel');p.classList.add('busy');const b=p.children[S.team.indexOf(c)];b?.scrollIntoView({block:'nearest'});return b}
function fightBag(opt){const own=k=>S.bag[k]>0,row=(k,off,d)=>({v:k,off:off||!own(k),cls:'mv obj',h:`${itemImg(k)}<span><b class="nq"><span>${ITEM[k].n}</span><i>×${S.bag[k]}</i></b><small>${d}</small></span>`}),X={atk:'Attaque +1',def:'Défense +1',spe:'Vitesse +1',spa:'Att. Spé. +1',acc:'Précision +1',mist:'Statistiques protégées',focus:'Plus de critiques'};
 return[...(opt.name?[]:BALLS.filter(k=>own(k)||k==='lanterne')).map(k=>row(k,opt.locked,opt.locked?'Zone verrouillée':S.team.length>5&&S.box.length>=BOX_MAX?'PC plein : impossible de garder':ITEM[k].ball>=100?'À coup sûr':ITEM[k].ball>1?`Capture ×${String(ITEM[k].ball).replace('.',',')}`:'Capture une créature')),
  ...[...POTIONS,...CURES,'rappel',...PPS].filter(k=>own(k)||k==='baume'||k==='soin').map(k=>row(k,!S.team.some(c=>fightFits(k,c)),ITEM[k].heal?healText(k):k==='soin'?'Guérit tout statut':k==='rappel'?'Ranime un K.O., moitié des PV':ITEM[k].d.replace('.',''))),...BOOSTS.filter(k=>own(k)&&(ITEM[k].x||!opt.name)).map(k=>row(k,ITEM[k].x==='mist'?B.me.mist>0:ITEM[k].x==='focus'?B.me.focus:ITEM[k].x?B.me.g[ITEM[k].x]>=6:false,X[ITEM[k].x]||'Fuite assurée'))]}
// Renvoie 'catch' ou 'run' si le combat s'arrête, false si l'objet n'a pas servi
async function useInFight(k){const m=ITEM[k],aid=m.heal||m.cure||m.pp||k==='rappel';
 let c=B.me.c;if(aid&&S.team.length>1){await say(`${m.n} : sur qui ?`,0);c=await pickFor(k);if(!c)return false}
 const s=c===B.me.c?B.me:{c},n=dex(c.id).n;
 // L'effet se voit sur la case de la créature, puis le combat reprend
 const show=async(text,act,kind)=>{const el=showTeam(k,c),was=giftState(c);S.bag[k]--;act();cards();lowHp();if(s===B.me&&!window.FAST)void playShow('fx-heal',s);await say(text(),0);await giftFx(el,c,was,kind);await sleep(el?320:900);$('panel').classList.remove('busy');$('panel').innerHTML='';dim()};
 if(m.pp&&!m.all){const j=await choose(c.mv.map((q,i)=>({v:i,off:c.pp[i]>=maxPP(c,q),cls:'mv',h:`<b>${MOVES[q].n}</b><small>PP ${c.pp[i]}/${maxPP(c,q)}</small>`})),1);if(j===null)return false;return show(()=>`${MOVES[c.mv[j]].n} retrouve des PP.`,()=>{fillPP(c,j,k);if(s.mk&&j!==s.mk.i)s.mk.pp[j]=c.pp[j]},'pp')}
 if(k==='rappel')return show(()=>`${n} revient à lui, prêt à se battre !`,()=>{c.hp=Math.ceil(maxHp(c)/2);c.st=null},'up');
 if(aid){const h=c.hp;return show(()=>m.pp?`${m.n} : ${n} retrouve des PP.`:c.hp>h?`${m.n} : ${n} récupère ${c.hp-h} PV.`:`${n} est guéri.`,()=>{if(m.pp){c.mv.forEach((_,j)=>fillPP(c,j,k));if(s.mk)c.pp.forEach((p,j)=>{if(j!==s.mk.i)s.mk.pp[j]=p})}else{mend(c,k);if(m.cure==='*')s.cf=0;if(!c.st)s.tox=0}},m.pp?'pp':'')}
 S.bag[k]--;if(m.ball)return await lantern(k)?'catch':0;
 if(k==='poupee'){sfx('fuite');await say('Tu lances la Poupée et tu t’éclipses pendant qu’il joue avec.');return'run'}
 if(m.x){son('soin',760,.12);if(m.x==='mist'){s.mist=5;return say(`${n} est protégé des baisses de statistiques.`)}if(m.x==='focus'){s.focus=1;return say(`${n} se concentre à fond !`)}return shift(s,m.x,1)}}

/* ---------- Effet d'un objet sur une case d'équipe, au combat comme dans le sac ---------- */
// el : la case. was : giftState avant l'objet. kind : 'pp', 'up' (ranimé), 'ev', 'lv', 'hold', sinon soin ou guérison selon ce qui a changé
const giftState=c=>({hp:Math.max(0,c.hp),m:maxHp(c),st:c.st}),CURE_TONE={psn:'#9a62b0',par:'#c99a12',slp:'#7481b5',brn:'#dd6a2c',frz:'#45a5c9'},GIFT_TONE={heal:'#2f9e5c',pp:'#3f7fd0',up:'#e0a21d',ev:'#cf4f93',lv:'#e0a21d',hold:'#8d6549'};
async function giftFx(el,c,was,kind,text){if(!el||window.FAST)return;const now=giftState(c),up=now.hp-was.hp,cured=was.st&&!now.st,type=kind||(up>0?'heal':'cure'),tone=type==='cure'?CURE_TONE[was.st]||'#4f9fb8':GIFT_TONE[type],k=Math.max(.45,B?pace():1/Math.sqrt(boost())),ms=1150*k;
 if(type==='heal')sfx('soin')||beep(700,.12);else if(type==='up')son('rappel',700,.2);else son('soin',760,.12);
 const fx=document.createElement('span');fx.className='gift '+type;fx.style.cssText=`--tone:${tone};--ms:${ms}ms`;fx.setAttribute('aria-hidden','true');
 fx.innerHTML=(still()?'':Array.from({length:type==='heal'||type==='up'?12:10},(_,i)=>`<i style="--x:${6+i*37%88}%;--d:${i*53%7*.07*k}s;--a:${i*36}deg"></i>`).join(''))+`<b>${text||(type==='heal'||type==='up'?`+${up} PV`:type==='pp'?'+ PP':type==='cure'?'Guéri !':'')}</b>`;
 el.classList.add('gifted');el.style.setProperty('--tone',tone);el.append(fx);if(cured)el.querySelectorAll('u.st').forEach(u=>u.classList.add('bye'));if(type==='up')el.classList.remove('ko');
 const bar=el.querySelector('.bar>i'),num=el.querySelector('[data-hp]'),t0=performance.now(),f0=was.hp/was.m,f1=now.hp/now.m;if(up)await new Promise(done=>{const go=()=>{const u=Math.min(1,(performance.now()-t0)/(ms*.72)),e=1-(1-u)**2,f=f0+(f1-f0)*e;if(bar){bar.style.transition='none';bar.style.width=f*100+'%';bar.style.background=hpTone(f)}if(num)num.textContent=`${Math.round(was.hp+up*e)}/${now.m}`;if(u<1&&el.isConnected)requestAnimationFrame(go);else done()};go()});
 await new Promise(r=>setTimeout(r,Math.max(0,ms-(performance.now()-t0))));fx.remove();el.classList.remove('gifted')}
// Dans le sac : joue l'effet sur la case touchée, puis redessine la page au même endroit
async function giftCell(el,c,was,kind,note,text){const box=$('body');box.classList.add('busy');await giftFx(el,c,was,kind,text);box.classList.remove('busy');if($('sheet').hidden||el&&!el.isConnected)return;const y=box.scrollTop;sheet('bag',note);box.scrollTop=y}

/* ---------- Hors combat ---------- */
// Corde Sortie : S.out garde la dernière case à l'air libre avant d'entrer quelque part
const freeAir=z=>['town','route','sea'].includes(ZONES[z]?.kind),goingIn=(from,to,x,y)=>{if(freeAir(from)&&!freeAir(to)){const[a,b]=toWorld(from,0,0);S.out={z:from,x:x-a,y:y-b,d:0}}};
const canRope=()=>!!S.out&&!freeAir(S.z)&&!['ligue','pantheon','phare','etage'].includes(S.z)&&!S.z.startsWith('arene');
const goFits=k=>k==='corde'?canRope():!(S.rep>0);
function useGo(k){if(!(S.bag[k]>0)||!goFits(k))return;S.bag[k]--;
 if(k==='corde'){closeMenu();return void passage('corde',()=>travel({...S.out,mute:1}))}
 S.rep=ITEM[k].rep;save();son('ok',620,.12);sheet('bag',`${ITEM[k].n} : tranquille pendant ${S.rep} pas.`)}
// Appelée à chaque pas : vrai si la Repousse vient de se dissiper
const repStep=()=>S.rep>0&&--S.rep===0;
const repels=w=>S.rep>0&&w.l<(S.team.find(c=>c.hp>0)?.l||0);
// Choix de l'attaque pour une Huile ou un PP Plus
function ppSheet(i,k){const c=S.team[i];detail('bag',`<h3>${ITEM[k].n} · ${label(c)}</h3><p>Pour quelle attaque ?</p><ul>${c.mv.map((m,j)=>`<li><span>${moveRow(m,c.pp[j],maxPP(c,m))}</span><button data-k="ppto" data-i="${i}" data-j="${j}" data-m="${k}" ${k==='ppplus'?(c.plus?.[m]||0)<3?'':'disabled':c.pp[j]<maxPP(c,m)?'':'disabled'}>${k==='ppplus'?'+20 %':'Choisir'}</button></li>`).join('')}</ul>`)}
function ppUse(i,j,k){const c=S.team[i],m=c.mv[j];if(!(S.bag[k]>0)||k==='ppplus'&&(c.plus?.[m]||0)>=3)return;bagUse=k;sheet('bag');const el=$('body').querySelector(`.cell[data-i="${i}"]`);el?.scrollIntoView({block:'center'});if(k==='ppplus'){const was=maxPP(c,m);(c.plus??={})[m]=(c.plus[m]||0)+1;c.pp[j]+=maxPP(c,m)-was}else fillPP(c,j,k);S.bag[k]--;if(!S.bag[k])bagUse=null;save();void giftCell(el,c,giftState(c),'pp',`${MOVES[m].n} : ${c.pp[j]}/${maxPP(c,m)} PP.`,k==='ppplus'?'PP max +':'')}
async function candy(i){const c=S.team[i];if(!(S.bag.bonbon>0)||c.l>=100||c.dead)return;const from=c.l,h=maxHp(c),was=giftState(c),el=$('body').querySelector(`.cell[data-i="${i}"]`);S.bag.bonbon--;if(!S.bag.bonbon)bagUse=null;c.l++;c.xp=0;if(c.hp>0)c.hp+=maxHp(c)-h;save();if(!sfx('niveau'))beep(660,.1);$('body').classList.add('busy');await giftFx(el,c,was,'lv',`Niv. ${c.l}`);$('body').classList.remove('busy');const e=evoAt(c);if(e)await evolve(c,e.to,true);await study(c,from);mode='menu';sheet('bag',`${dex(c.id).n} passe au niveau ${c.l} !`)}

/* ---------- Boutique ---------- */
// Stocks par ville : data/shops_kanto.json. Un objet se débloque avec les badges de la première ville qui le vend (dans le fichier).
// Le grand magasin de Céladopole vend en plus tout ce que le fichier ne place nulle part (vitamines, objets à tenir…)
const NEED={};for(const z in SHOPS)for(const k of SHOPS[z][1])NEED[k]=Math.min(NEED[k]??9,SHOPS[z][0]);
const EXTRAS=Object.keys(ITEM).filter(k=>ITEM[k].price&&!ITEM[k].ct&&!(k in NEED));for(const k of EXTRAS)NEED[k]=Math.max(3,ITEM[k].need||0);
const needOf=k=>ITEM[k].ct?ITEM[k].need||0:NEED[k]??0,stockOf=()=>{const z=spotOf(S.z);return[...(SHOPS[z]||SHOPS.v2)[1],...storeRate<1?EXTRAS:[]]};
// rate : 0,9 au grand magasin. storeCT : le comptoir des CT
let storeRate=1,storeCT=false,storeSell=false;
const AISLES=[['Balls',k=>ITEM[k].ball],['Soins',k=>ITEM[k].heal||k==='rappel'],['Statuts',k=>ITEM[k].cure&&!ITEM[k].heal],['PP',k=>ITEM[k].pp],['Exploration',k=>ITEM[k].go],['Aide au combat',k=>ITEM[k].fight],['Pierres',k=>ITEM[k].gem],['Vitamines',k=>ITEM[k].vit>=0||k==='bonbon'||k==='ppplus'],['À faire tenir',k=>ITEM[k].hold],['CT',k=>ITEM[k].ct]];
const resale=k=>ITEM[k].ct?0:ITEM[k].sell??Math.floor((ITEM[k].price||0)/2);
function openStore(rate){storeCT=rate==='ct';storeSell=false;storeRate=rate=storeCT?1:rate;mode='menu';held=null;$('store').hidden=false;$('storem').textContent=storeCT?'Des CT toutes neuves ! Laquelle te tente ?':rate<1?'Bienvenue ! Ici, tout est à −10 %.':'Bienvenue ! Que te faut-il ?';shelves();$('stored').scrollTop=0;if(KB)$('storex').focus()}
function shelves(){$('purse').textContent=coins(S.money);const btn=(k,q,off,t,what)=>`<button data-b="${k}" data-q="${q}" aria-label="${what} ${q} ${itemName(k,q)}" ${off?'disabled':''}>${t}</button>`;
 const line=k=>{const m=ITEM[k];if(storeSell){const p=resale(k),n=S.bag[k];return`<li class="obj">${itemImg(k)}<span><b>${m.n}</b><small>${m.d}</small><small><b>${coins(p)}</b> pièce · tu en as ${n}</small></span>${btn(k,1,n<1,'×1','Vendre')}${m.gem?'':btn(k,5,n<5,'×5','Vendre')}</li>`}
  const p=Math.round(m.price*storeRate),shut=needOf(k)>S.badges.length,got=m.ct&&S.bag[k]>0;
  return`<li class="obj${shut?' shut':''}">${itemImg(k)}<span><b>${m.n}</b><small>${shut?`En rayon à partir de ${needOf(k)} badge${needOf(k)>1?'s':''}.`:(m.ct?typeTag(MOVES[m.ct].t)+' ':'')+m.d}</small><small><b>${coins(p)}</b>${m.ct?got?' · déjà dans ton sac':'':` · tu en as ${S.bag[k]}`}</small></span>${shut||got?'':[1,...(m.gem||m.ct||m.hold&&m.big?[]:[5])].map(q=>btn(k,q,S.money<p*q,'×'+q,'Acheter')).join('')}</li>`};
 const sold=stockOf(),stock=k=>storeSell?S.bag[k]>0&&resale(k)>0:storeCT?ITEM[k].ct&&ITEM[k].price:sold.includes(k),all=Object.keys(ITEM).filter(stock);
 $('stored').innerHTML=(storeCT?'':`<div class="seg" role="group" aria-label="Acheter ou vendre"><button data-sell="0" aria-pressed="${!storeSell}">Acheter</button><button data-sell="1" aria-pressed="${storeSell}">Vendre</button></div>`)+(all.length?AISLES.map(([n,f])=>{const l=all.filter(f);return l.length?`${storeCT?'':`<h3>${n}</h3>`}<ul>${l.map(line).join('')}</ul>`:''}).join(''):'<p class="empty">Rien à vendre pour l’instant.</p>')}
function storeClick(e){const b=e.target.closest('button');if(!b)return;if(b.dataset.sell){storeSell=b.dataset.sell==='1';sfx('onglet');$('storem').textContent=storeSell?'Je reprends tes objets à moitié prix.':'Que te faut-il ?';shelves();$('stored').scrollTop=0;return}
 const k=b.dataset.b,q=+b.dataset.q;if(storeSell){const p=resale(k)*q;if(!p||S.bag[k]<q)return;S.bag[k]-=q;S.money+=p;$('storem').textContent=`Vendu ! ${q} ${itemName(k,q)} contre ${coins(p)}.`}
 else{const p=Math.round(ITEM[k].price*storeRate)*q;if(!p||needOf(k)>S.badges.length||S.money<p||ITEM[k].ct&&S.bag[k])return;S.money-=p;S.bag[k]+=q;$('storem').textContent=`${q} ${itemName(k,q)} : merci ! Il te reste ${coins(S.money)}.`}
 save();son('achat',740,.08);const y=$('stored').scrollTop;shelves();$('stored').scrollTop=y;$('stored').querySelector(`[data-b=${k}][data-q="${q}"]:not(:disabled)`)?.focus({preventScroll:true})}
