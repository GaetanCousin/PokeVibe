// Onglet Objets du sac : quatre rayons. On choisit un objet, puis la créature qui le reçoit
let bagTab='soins',bagUse=null;
const tabIcon=k=>k==='cles'?sacImg('cle'):itemImg({soins:'baume',objets:'hyperb',pierres:'pfeu'}[k]);
const BAGTABS={soins:'Soins',objets:'Combat',pierres:'Pierres',cles:'Clés'};
// Pour chaque objet utilisable : peut-il servir à cette créature ?
const bagFits=(k,c)=>ITEM[k].heal?c.hp>0&&c.hp<maxHp(c):k==='rappel'?c.hp<=0&&!c.dead:k==='soin'?!!c.st&&c.hp>0:ITEM[k].gem?(EVO[c.id]||[]).some(e=>e.stone===k):!!ITEM[k].hold&&c.held!==k;
const bagCells=k=>`<li class="who"><p>${ITEM[k].hold?'Qui le porte ?':'Pour qui ?'}</p><div class="cells">${S.team.map((c,i)=>`<button class="cell${c.hp<=0?' ko':''}" data-k="${ITEM[k].gem?'stone':ITEM[k].hold?'equip':k}" data-i="${i}" data-s="${k}" data-m="${k}" ${bagFits(k,c)?'':'disabled'}><img alt="" src="${iconURL(c.id)}"><b>${label(c)}</b><span class="bar"><i style="width:${100*Math.max(0,c.hp)/maxHp(c)}%;background:${hpTone(c.hp/maxHp(c))}"></i></span><small>${c.st?statusTag(c):ITEM[k].hold?c.held?ITEM[c.held].n:'Rien':`${Math.max(0,c.hp)}/${maxHp(c)}`}</small></button>`).join('')}</div></li>`;
function bagHTML(note){const some=l=>l.filter(k=>S.bag[k]>0),
 row=(k,act)=>`<li class="obj${bagUse===k?' on':''}">${itemImg(k)}<span><b>${ITEM[k].n}</b><small>${ITEM[k].d}</small></span><strong class="qty">×${S.bag[k]}</strong>${act?`<button data-k="use" data-m="${k}" aria-pressed="${bagUse===k}" ${S.bag[k]>0?'':'disabled'}>${act}</button>`:''}</li>${bagUse===k&&S.bag[k]>0?bagCells(k):''}`,
 list=(l,act,empty)=>l.length?`<ul>${l.map(k=>row(k,act)).join('')}</ul>`:`<p class="empty">${empty}</p>`,key=(n,d,k)=>`<li class="obj">${sacImg(k==='map'?'carte':k==='journal'?'journal':'cle')}<span><b>${n}</b><small>${d}</small></span>${k?`<button data-k="${k}">Ouvrir</button>`:''}</li>`,on=q=>QUESTS.filter(x=>qState(x)===q).length;
 const held=some(HOLD_KEYS),gems=some(STONE_KEYS),body={
  objets:()=>`<h3>Balles</h3>${list(BALLS.filter(k=>S.bag[k]>0||k==='lanterne'),'','')}<p class="tip">À lancer pendant un combat contre une créature sauvage.</p><h3>À faire tenir</h3>${list(held,'Équiper','Aucun objet à donner pour l’instant.')}`,
  soins:()=>list([...POTIONS,'soin','rappel'].filter(k=>S.bag[k]>0||k==='baume'),'Utiliser',''),
  pierres:()=>list(gems,'Utiliser','Aucune Pierre pour l’instant. Le grand magasin de Vertefeuille en vend.'),
  cles:()=>`<ul>${key('Carte Région','Tous les lieux de la région, et ta position.','map')}${key('Journal',`Histoire et quêtes : ${on(1)} en cours, ${on(2)} terminées sur ${QUESTS.length}.`,'journal')}${Object.keys(KEYS).filter(k=>S.f[k]).map(k=>key(...KEYS[k])).join('')}</ul>`};
 return`<div class="seg" role="group" aria-label="Rayons du sac">${Object.entries(BAGTABS).map(([k,n])=>`<button data-k="bagtab" data-m="${k}" aria-pressed="${k===bagTab}">${tabIcon(k)}${n}</button>`).join('')}</div>${note?`<p class="note" role="status">${note}</p>`:''}${body[bagTab]()}`}
// Renvoie vrai si le bouton appartient au sac
function bagClick(k,i,b){if(k==='bagtab'){bagTab=b.dataset.m;bagUse=null;sfx('onglet');sheet('bag');$('body').querySelector(`[data-k=bagtab][data-m=${bagTab}]`)?.focus();return true}
 if(k==='use'){bagUse=bagUse===b.dataset.m?null:b.dataset.m;sfx('onglet');const y=$('body').scrollTop;sheet('bag');$('body').scrollTop=y;$('body').querySelector(`[data-k=use][data-m=${b.dataset.m}]`)?.focus();return true}
 if(k==='equip'){const c=S.team[i],m=b.dataset.m,old=c.held;setHeld(c,m);bagUse=null;son('ok',700,.1);sheet('bag',`${dex(c.id).n} tient maintenant : ${ITEM[m].n}.${old?` ${ITEM[old].n} revient dans le sac.`:''}`);return true}
 if(ITEM[k]?.heal||k==='soin'||k==='rappel'){const c=S.team[i];if(!(S.bag[k]>0)||!bagFits(k,c))return true;const h=c.hp;S.bag[k]--;if(ITEM[k].heal)c.hp=Math.min(maxHp(c),c.hp+ITEM[k].heal);else if(k==='soin')c.st=null;else{c.hp=Math.ceil(maxHp(c)/2);c.st=null}
  if(!S.bag[k])bagUse=null;son('soin',700,.12);save();const y=$('body').scrollTop;sheet('bag',k==='soin'?`${dex(c.id).n} est guéri.`:k==='rappel'?`${dex(c.id).n} revient à lui.`:`${dex(c.id).n} récupère ${c.hp-h} PV.`);$('body').scrollTop=y;return true}
 return false}
