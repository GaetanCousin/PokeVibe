// PC : ouvert depuis le sac, il range les créatures qui ne sont pas dans l'équipe. 8 boîtes de 30 places, chacune avec son nom et son fond.
// On touche une créature pour la choisir, puis une action, une case vide pour la déplacer, ou une créature de l'autre côté pour échanger les deux.
/* S.box reste une simple liste. La place de chaque créature est notée sur elle : bx = boîte, bp = case. S.boxes : [{n : nom, w : fond}], S.pcb : boîte affichée */
let ficheHome='team',pcY=0,pcSel=null,pcSure=false,pcLook=false,pcWide=false; // pcSel : {from:'team'|'box', c}. pcLook : réglages de la boîte ouverts. pcWide : le tri porte sur tout le PC
const BOXES=8,BOX_IN=30;
const PC_SORT={num:['Numéro',(a,b)=>a.id-b.id||b.l-a.l],lvl:['Niveau',(a,b)=>b.l-a.l||a.id-b.id],type:['Type',(a,b)=>dex(a.id).ts[0].localeCompare(dex(b.id).ts[0])||a.id-b.id||b.l-a.l]};
// Planche « fonds » : 4 par ligne. Bandeau de 112 x 19 en haut, grille de 156 x 114 dessous
const WALLS=['Forêt','Ville','Désert','Savane','Montagne','Volcan','Neige','Grotte','Plage','Fond marin','Rivière','Ciel','Centre','Machine','Écossais','Simple','Dragon blanc','Dragon noir','Damier','Blason','Fleurs','Loup','Métro','Scène'],wallPic={};
const wallURL=(w,top)=>{const im=SHEET.fonds||wantSheet('fonds');if(!im)return'';const[x,y,a,b]=top?[32,11,112,19]:[10,39,156,113];return wallPic[w+'.'+!!top]??=layer(a,b,c=>c.drawImage(im,x+w%4*172,y+(w/4|0)*164,a,b,0,0,a,b)).toDataURL()};
const wallCSS=(w,top)=>{const u=wallURL(w,top);return u?`background-image:url(${u})`:''};
const pcAt=(b,p)=>S.box.find(c=>c.bx===b&&c.bp===p),pcCount=b=>S.box.filter(c=>c.bx===b).length;
// Première case libre, en commençant par la boîte b
function pcFree(b=S.pcb){const full=new Set(S.box.map(c=>c.bx*BOX_IN+c.bp));for(let k=0;k<BOXES;k++)for(let p=0;p<BOX_IN;p++){const q=(b+k)%BOXES;if(!full.has(q*BOX_IN+p))return[q,p]}return[0,0]}
const pcPut=(c,b,p)=>{c.bx=b;c.bp=p},pcOut=c=>{delete c.bx;delete c.bp};
// Donne une case aux créatures arrivées depuis la dernière visite, et remet d'aplomb ce qui vient d'une ancienne partie
function pcFix(){S.pcb=Number.isInteger(S.pcb)&&S.pcb>=0&&S.pcb<BOXES?S.pcb:0;const old=Array.isArray(S.boxes)?S.boxes:[];S.boxes=Array.from({length:BOXES},(_,i)=>({n:pcName(old[i]?.n)||`Boîte ${i+1}`,w:WALLS[old[i]?.w]?old[i].w:i}));
 const seen=new Set();for(const c of S.box){const k=c.bx*BOX_IN+c.bp;if(!(c.bx>=0&&c.bx<BOXES&&c.bp>=0&&c.bp<BOX_IN)||seen.has(k))pcOut(c);else seen.add(k)}for(const c of S.box)if(c.bx===undefined)pcPut(c,...pcFree());for(const c of S.team)pcOut(c)}
const pcName=n=>String(n??'').replace(/[<>&"'`]/g,'').replace(/\s+/g,' ').trim().slice(0,14);
// Range une boîte, ou tout le PC à la suite
function pcTidy(k){const f=PC_SORT[k][1],l=S.box.filter(c=>pcWide||c.bx===S.pcb).sort(f);l.forEach((c,i)=>pcWide?pcPut(c,i/BOX_IN|0,i%BOX_IN):pcPut(c,S.pcb,i))}
// Il doit toujours rester une créature en état de se battre dans l'équipe
const pcKeeps=(out,inn)=>[...S.team.filter(c=>c!==out),...(inn?[inn]:[])].some(c=>c.hp>0);
const pcCell=(c,from)=>`<button class="slot${c.hp<=0?' ko':''}" data-k="pcpick" data-from="${from}" data-i="${S[from].indexOf(c)}" aria-pressed="${pcSel?.c===c}" aria-label="${dex(c.id).n}, niveau ${c.l}"><img alt="" src="${iconURL(c.id)}"><small>${c.l}${c.shiny?'★':''}</small></button>`;
const pcSlot=p=>{const c=pcAt(S.pcb,p);return c?pcCell(c,'box'):`<button class="slot vide" data-k="pcmove" data-p="${p}" aria-label="Case vide" ${pcSel?'':'disabled'}></button>`};
const pcHint=(c,t)=>t?!pcKeeps(c)?'Il faut garder au moins une créature en forme dans l’équipe.':'Touche une case vide pour la déposer là, ou une créature de la boîte pour l’échanger.':`Touche une case vide pour la déplacer, même dans une autre boîte, ou un membre de l’équipe pour l’échanger.${S.team.length>=6?' Ton équipe est complète.':''}`;
function pcSheet(note=''){pcFix();ficheHome='team';if(pcSel&&!S[pcSel.from].includes(pcSel.c))pcSel=null;const y=$('body').scrollTop,again=!!$('pc'),c=pcSel?.c,t=pcSel?.from==='team',b=(k,h,off,cls='')=>`<button data-k="${k}" class="${cls}" ${off?'disabled':''}>${h}</button>`,B=S.boxes[S.pcb],n=pcCount(S.pcb);
 if(!SHEET.fonds&&!SHEET_ERR.fonds)whenSheet('fonds',()=>{const w=$('pc')?.querySelector('.wait');if(w&&!$('sheet').hidden)pcSheet(note)})
 detail('team',`<div id="pc"><h3>PC <small>${S.box.length} sur ${BOX_MAX}</small></h3><p class="pcint">Touche une créature, ou le nom de la boîte.</p>
 <h3>Équipe <small>${S.team.length} sur 6</small></h3><div class="pcteam">${Array.from({length:6},(_,i)=>S.team[i]?pcCell(S.team[i],'team'):'<i class="slot trou"></i>').join('')}</div>
 <div id="pcbox"><div class="pchead"><button data-k="pcturn" data-m="-1" aria-label="Boîte précédente">◀</button><button data-k="pclook" class="pcname" style="${wallCSS(B.w,1)}" aria-expanded="${pcLook}" aria-label="${B.n}, ${n} sur ${BOX_IN}. Changer le nom et le fond"><b>${B.n}</b><small>${n} sur ${BOX_IN}</small></button><button data-k="pcturn" data-m="1" aria-label="Boîte suivante">▶</button></div>
 ${pcLook?`<div class="pclook"><label for="pcn">Nom de la boîte</label><div><input id="pcn" maxlength="14" autocomplete="off" enterkeyhint="done" value="${B.n}"><button data-k="pcname">Valider</button></div><p>Fond</p><div class="walls">${WALLS.map((w,i)=>`<button data-k="pcwall" data-m="${i}" aria-pressed="${i===B.w}" aria-label="${w}" style="${wallCSS(i)}"><span>${w}</span></button>`).join('')}</div></div>`:''}
 ${SHEET.fonds||SHEET_ERR.fonds?'':ballWait('','wover')}<div class="pcgrid" style="${wallCSS(B.w)}">${Array.from({length:BOX_IN},(_,p)=>pcSlot(p)).join('')}</div>
 <div class="pctabs" role="group" aria-label="Aller à une boîte">${S.boxes.map((x,i)=>{const k=pcCount(i);return`<button data-k="pcgo" data-m="${i}" aria-pressed="${i===S.pcb}" aria-label="${x.n}, ${k} sur ${BOX_IN}">${i+1}<i style="width:${k/BOX_IN*100}%"></i></button>`}).join('')}</div></div>
 ${S.box.length?`<h3>Ranger</h3><div class="sorts" role="group" aria-label="Ce qu’il faut ranger"><button data-k="pcwide" data-m="0" aria-pressed="${!pcWide}">Cette boîte</button><button data-k="pcwide" data-m="1" aria-pressed="${pcWide}">Tout le PC</button></div><div class="sorts" role="group" aria-label="Ranger par">${Object.entries(PC_SORT).map(([k,[n]])=>`<button data-k="pcsort" data-m="${k}">Par ${n.toLowerCase()}</button>`).join('')}</div>`:'<p>Vide pour l’instant. Quand ton équipe est complète, tes nouvelles captures arrivent ici.</p>'}${c||note?`<div class="pcact" role="status">${c?`<p><b>${label(c)}</b> Niv. ${c.l} · ${c.hp<=0?'K.O.':`${c.hp}/${maxHp(c)} PV`} ${typeTags(c.id)}${note?`<br>${note}`:''}</p><div>${b('pcsee','Voir sa fiche')}${t?b('pcput','Déposer',S.box.length>=BOX_MAX||!pcKeeps(c)):b('pctake','Prendre',S.team.length>=6)}${t?'':b('pcfree',pcSure?'Vraiment relâcher ?':'Relâcher',c.dep,pcSure?'sure':'')}</div><small>${pcHint(c,t)}</small>`:`<p>${note}</p>`}</div>`:''}</div>`,1);
 $('body').querySelector('[data-k=back]').onclick=()=>{sfx('pcfin');backTo=pcY};const f=$('pcn');if(f)f.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){f.blur();pcRename()}};if(again)$('body').scrollTop=y}
function pcRename(){const n=pcName($('pcn')?.value);S.boxes[S.pcb].n=n||`Boîte ${S.pcb+1}`;pcLook=false;save();son('pcok',780,.12);pcSheet()}
function openPc(){pcSel=null;pcSure=false;pcLook=false;sfx('pc');pcSheet()}
const pcDone=note=>{pcSel=null;save();son('pcok',780,.12);pcSheet(note)};
// Renvoie vrai si le bouton appartient au PC
function pcClick(k,b){if(!/^pc/.test(k))return false;if(k==='pc'){pcY=$('body').scrollTop;openPc();return true}
 const m=+b.dataset.m;
 if(k==='pcsort'){pcTidy(b.dataset.m);save();son('pcok',780,.12);pcSheet(pcWide?'Tout le PC est rangé.':`${S.boxes[S.pcb].n} est rangée.`);return true}
 if(k==='pcwide'){pcWide=!!m;sfx('onglet');pcSheet();return true}
 if(k==='pcturn'||k==='pcgo'){S.pcb=k==='pcgo'?m:wrap(S.pcb+m,BOXES);pcSure=false;save();sfx('onglet');pcSheet();if(KB)$('body').querySelector(k==='pcgo'?`[data-k=pcgo][data-m="${m}"]`:`[data-k=pcturn][data-m="${m}"]`)?.focus();return true}
 if(k==='pclook'){pcLook=!pcLook;sfx('onglet');pcSheet();return true}
 if(k==='pcname'){pcRename();return true}
 if(k==='pcwall'){S.boxes[S.pcb].w=m;save();sfx('onglet');const y=$('body').querySelector('.walls').scrollTop;pcSheet();$('body').querySelector('.walls').scrollTop=y;return true}
 // Case vide : on y dépose la créature choisie
 if(k==='pcmove'){const c=pcSel?.c,p=+b.dataset.p;if(!c)return true;if(pcSel.from==='box'){pcPut(c,S.pcb,p);pcDone(`${dex(c.id).n} a changé de place.`);return true}
  if(!pcKeeps(c)){son('refuse',160,.2);pcSheet('Il faut garder au moins une créature en forme dans l’équipe.');return true}
  S.team.splice(S.team.indexOf(c),1);S.box.push(c);pcPut(c,S.pcb,p);pcDone(`${dex(c.id).n} est dans le PC.`);return true}
 if(k==='pcpick'){const from=b.dataset.from,c=S[from][+b.dataset.i],o=pcSel;pcSure=false;
  if(o&&o.from!==from){const team=from==='team'?c:o.c,box=from==='team'?o.c:c;if(!pcKeeps(team,box)){son('refuse',160,.2);pcSheet('Il faut garder au moins une créature en forme dans l’équipe.');return true}
   const i=S.team.indexOf(team),j=S.box.indexOf(box);S.team[i]=box;S.box[j]=team;pcPut(team,box.bx,box.bp);pcOut(box);pcDone(`${dex(box.id).n} rejoint l’équipe, ${dex(team.id).n} va dans le PC.`);return true}
  pcSel=o?.c===c?null:{from,c};sfx('onglet');pcSheet();if(KB)$('body').querySelector(`[data-from=${from}][data-i="${b.dataset.i}"]`)?.focus();return true}
 const c=pcSel?.c;if(!c)return true;
 if(k==='pcsee'){backTo=$('body').scrollTop;ficheHome='pc';monSheet(c)}
 if(k==='pcput'&&S.box.length<BOX_MAX&&pcKeeps(c)){S.team.splice(S.team.indexOf(c),1);S.box.push(c);pcPut(c,...pcFree());S.pcb=c.bx;pcDone(`${dex(c.id).n} est dans le PC.`)}
 if(k==='pctake'&&S.team.length<6){S.box.splice(S.box.indexOf(c),1);pcOut(c);S.team.push(c);pcDone(`${dex(c.id).n} rejoint l’équipe.`)}
 if(k==='pcfree'&&!c.dep){if(!pcSure){pcSure=true;sfx('refuse');pcSheet('Elle partira pour de bon.')}else{pcSure=false;const h=c.held;if(h)S.bag[h]++;S.box.splice(S.box.indexOf(c),1);pcDone(`${dex(c.id).n} retrouve la liberté.${h?` Tu gardes son objet : ${ITEM[h].n}.`:''}`)}}
 return true}
