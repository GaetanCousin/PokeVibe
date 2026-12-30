// PC : ouvert depuis le sac, il range les créatures qui ne sont pas dans l'équipe.
// On touche une créature pour la choisir, puis une action ; ou une créature de l'autre côté pour échanger les deux.
let ficheHome='team',pcY=0,pcSel=null,pcSort='recent',pcSure=false; // pcSel : {from:'team'|'box', c}
const PC_SORT={recent:'Récentes',num:'Numéro',lvl:'Niveau',type:'Type'};
const pcOrder=()=>{const l=S.box.map((c,i)=>[c,i]);return(pcSort==='num'?l.sort((a,b)=>a[0].id-b[0].id||b[0].l-a[0].l):pcSort==='lvl'?l.sort((a,b)=>b[0].l-a[0].l||a[0].id-b[0].id):pcSort==='type'?l.sort((a,b)=>dex(a[0].id).ts[0].localeCompare(dex(b[0].id).ts[0])||a[0].id-b[0].id):l.reverse()).map(e=>e[0])};
// Il doit toujours rester une créature en état de se battre dans l'équipe
const pcKeeps=(out,inn)=>[...S.team.filter(c=>c!==out),...(inn?[inn]:[])].some(c=>c.hp>0);
const pcCell=(c,from)=>`<button class="cell${c.hp<=0?' ko':''}" data-k="pcpick" data-from="${from}" data-i="${S[from].indexOf(c)}" aria-pressed="${pcSel?.c===c}"><img alt="" src="${iconURL(c.id)}"><b>${label(c)}</b><small>Niv. ${c.l}</small></button>`;
function pcSheet(note=''){ficheHome='team';if(pcSel&&!S[pcSel.from].includes(pcSel.c))pcSel=null;const y=$('body').scrollTop,again=!!$('pc'),c=pcSel?.c,t=pcSel?.from==='team',b=(k,h,off,cls='')=>`<button data-k="${k}" class="${cls}" ${off?'disabled':''}>${h}</button>`;
 detail('team',`<div id="pc"><h3>PC</h3><div class="pcact" role="status">${c?`<p><b>${label(c)}</b> Niv. ${c.l} · ${c.hp<=0?'K.O.':`${c.hp}/${maxHp(c)} PV`} ${typeTags(c.id)}${note?`<br>${note}`:''}</p><div>${b('pcsee','Voir sa fiche')}${t?b('pcput','Déposer',S.box.length>=BOX_MAX||!pcKeeps(c)):b('pctake','Prendre',S.team.length>=6)}${t?'':b('pcfree',pcSure?'Vraiment relâcher ?':'Relâcher',c.dep,pcSure?'sure':'')}</div><small>${t?pcKeeps(c)?'Touche une créature du PC pour l’échanger avec elle.':'Il faut garder au moins une créature en forme dans l’équipe.':S.team.length>=6?'Équipe complète : touche un membre de l’équipe pour l’échanger.':'Touche un membre de l’équipe pour l’échanger, ou prends-la avec toi.'}</small>`:`<p>${note||'Touche une créature pour la choisir.'}</p>`}</div>
 <h3>Équipe <small>${S.team.length} sur 6</small></h3><div class="cells">${S.team.map(c=>pcCell(c,'team')).join('')}</div>
 <h3>Dans le PC <small>${S.box.length} sur ${BOX_MAX}</small></h3>${S.box.length?`${S.box.length>1?`<div class="sorts" role="group" aria-label="Trier">${Object.entries(PC_SORT).map(([k,n])=>`<button data-k="pcsort" data-m="${k}" aria-pressed="${k===pcSort}">${n}</button>`).join('')}</div>`:''}<div class="cells">${pcOrder().map(c=>pcCell(c,'box')).join('')}</div>`:'<p>Vide pour l’instant. Quand ton équipe est complète, tes nouvelles captures arrivent ici.</p>'}</div>`,1);
 $('body').querySelector('[data-k=back]').onclick=()=>{sfx('pcfin');backTo=pcY};if(again)$('body').scrollTop=y}
function openPc(){pcSel=null;pcSure=false;sfx('pc');pcSheet()}
const pcDone=note=>{pcSel=null;save();son('pcok',780,.12);pcSheet(note)};
// Renvoie vrai si le bouton appartient au PC
function pcClick(k,b){if(!/^pc/.test(k))return false;if(k==='pc'){pcY=$('body').scrollTop;openPc();return true}
 if(k==='pcsort'){pcSort=b.dataset.m;sfx('onglet');pcSheet();return true}
 if(k==='pcpick'){const from=b.dataset.from,c=S[from][+b.dataset.i],o=pcSel;pcSure=false;
  if(o&&o.from!==from){const team=from==='team'?c:o.c,box=from==='team'?o.c:c;if(!pcKeeps(team,box)){son('refuse',160,.2);pcSheet('Il faut garder au moins une créature en forme dans l’équipe.');return true}
   const i=S.team.indexOf(team),j=S.box.indexOf(box);S.team[i]=box;S.box[j]=team;pcDone(`${dex(box.id).n} rejoint l’équipe, ${dex(team.id).n} va dans le PC.`);return true}
  pcSel=o?.c===c?null:{from,c};sfx('onglet');pcSheet();if(KB)$('body').querySelector(`[data-from=${from}][data-i="${b.dataset.i}"]`)?.focus();return true}
 const c=pcSel?.c;if(!c)return true;
 if(k==='pcsee'){backTo=$('body').scrollTop;ficheHome='pc';monSheet(c)}
 if(k==='pcput'&&S.box.length<BOX_MAX&&pcKeeps(c)){S.team.splice(S.team.indexOf(c),1);S.box.push(c);pcDone(`${dex(c.id).n} est dans le PC.`)}
 if(k==='pctake'&&S.team.length<6){S.box.splice(S.box.indexOf(c),1);S.team.push(c);pcDone(`${dex(c.id).n} rejoint l’équipe.`)}
 if(k==='pcfree'&&!c.dep){if(!pcSure){pcSure=true;sfx('refuse');pcSheet('Elle partira pour de bon.')}else{pcSure=false;const h=c.held;if(h)S.bag[h]++;S.box.splice(S.box.indexOf(c),1);pcDone(`${dex(c.id).n} retrouve la liberté.${h?` Tu gardes son objet : ${ITEM[h].n}.`:''}`)}}
 return true}
