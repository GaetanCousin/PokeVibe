// Trois emplacements de sauvegarde. La partie en cours s'enregistre toute seule dans le sien ; l'emplacement 1 garde la clé d'origine
const SLOTS=[1,2,3],slotKey=n=>n===1?KEY:`${KEY}-p${n}`,store=f=>{try{return f(localStorage)}catch{return null}};
let SLOT=0,HAS=false; // emplacement actif ; HAS : une partie y existe
// Contenu d'un emplacement : null s'il est vide, {bad:1} s'il est illisible, sinon la partie au format actuel
function readSlot(n){const raw=store(l=>l.getItem(slotKey(n)));if(!raw)return null;try{const s=JSON.parse(raw);return valid(s)?upgrade(s):{bad:1}}catch{return{bad:1}}}
const freeSlot=()=>SLOTS.find(n=>!store(l=>l.getItem(slotKey(n))))||0;
function setSlot(n){SLOT=n;store(l=>l.setItem(KEY+'-slot',n))}
// Au démarrage : le dernier emplacement utilisé, sinon la partie la plus récente. Renvoie la partie, ou null
function pickSlot(){const last=+store(l=>l.getItem(KEY+'-slot'))||1,all=SLOTS.map(n=>[n,readSlot(n)]).filter(([,s])=>s&&!s.bad),p=all.find(([n])=>n===last)||all.sort((a,b)=>(b[1].at||0)-(a[1].at||0))[0];SLOT=p?p[0]:freeSlot()||last;return p?p[1]:null}
// Met l'écran titre à jour d'après ce qui est enregistré
function titleView(){const s=pickSlot();HAS=!!s;S=s||fresh();place();if(s)save(s.at||null);titleText()}
function titleText(){const n=SLOTS.filter(n=>store(l=>l.getItem(slotKey(n)))).length;$('go').textContent=HAS?'Continuer':'Commencer';$('load').hidden=!n;$('load').textContent=`Charger une partie (${n} sur 3)`}
async function begin(){if(BURST)return;son('ok',520,.1);await titleBurst();if(S.over)return gameOver();const first=!HAS;if(first){await profIntro();S.hero=await pickHero();Object.assign(S,await pickModes());setSlot(SLOT);HAS=true;save()}mode='world';$('title').hidden=true;document.activeElement?.blur();if(first)intro()}

/* ---------- Écran « Mes parties » ---------- */
let sure='';
const when=t=>{if(!t)return'';const d=new Date(t),p=v=>String(v).padStart(2,'0');return`Sauvegardée le ${d.toLocaleDateString('fr-FR',{day:'numeric',month:'long'})} à ${d.getHours()} h ${p(d.getMinutes())}`};
function slotRow(n,title){const on=!title&&n===SLOT,s=on?S:readSlot(n),b=(k,t,c='')=>`<button data-k="${k}" data-n="${n}" class="${sure===k+n?'sure':c}">${sure===k+n?'Vraiment ?':t}</button>`;
 if(!s)return`<li><b>Partie ${n}</b><small>Emplacement vide</small><div class="acts">${title?'':b('copy','Sauvegarder ici')}${b('new','Nouvelle partie')}</div></li>`;
 if(s.bad)return`<li><b>Partie ${n}</b><small>Cette sauvegarde est illisible.</small><div class="acts">${b('del','Effacer')}</div></li>`;
 const k=s.badges.length,c=Object.values(s.seen).filter(v=>v===2).length;
 return`<li class="${on?'on':''}"><b>Partie ${n}${on?' <em>En cours</em>':''}</b><small>${ZONES[spotOf(s.z)]?.name??ZONES[s.z].name} · ${k} badge${k>1?'s':''} · ${c} espèce${c>1?'s':''}${s.nuz?' · Nuzlocke':''}${s.rand?s.rand==='zones'?' · Aléatoire par zone':' · Aléatoire':''}${s.over?' · terminée':''}</small><span class="crew">${s.team.map(c=>`<i><img alt="${dex(c.id).n}" src="${iconURL(c.id)}"><small>${+c.l}</small></i>`).join('')}</span><small>${when(s.at)}</small>
 <div class="acts">${on?b('save','Sauvegarder','main')+b('again','Recommencer'):b('load','Charger','main')+(title?'':b('copy','Remplacer'))+b('del','Effacer')}</div></li>`}
function slotPanel(note='',focus){const title=mode==='title';$('slotm').textContent=note||(title?'Choisis la partie à charger.':'Ta partie s’enregistre aussi toute seule. Une copie dans un autre emplacement garde ce moment précis.');$('slotl').innerHTML=SLOTS.map(n=>slotRow(n,title)).join('');$('slots').hidden=false;if(KB)($('slotl').querySelector(focus||'button')||$('slotx')).focus()}
function closeSlots(){sure='';$('slots').hidden=true}
function slotClick(e){const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,n=+b.dataset.n,title=mode==='title',id=k+n,full=!!store(l=>l.getItem(slotKey(n)));son(k==='save'||k==='copy'?'sauve':'ok',520,.05);
 // Ce qui efface quelque chose demande un second appui
 if((k==='del'||k==='again'||k==='copy'&&full)&&sure!==id){sure=id;return slotPanel(k==='copy'?`La partie ${n} sera remplacée par celle en cours. Appuie encore pour confirmer.`:`La partie ${n} sera effacée pour de bon. Appuie encore pour confirmer.`,`[data-k=${k}][data-n="${n}"]`)}
 sure='';const fail='Sauvegarde impossible : le navigateur refuse d’enregistrer. Copie ton code de sauvegarde pour ne rien perdre.';
 if(k==='save')return slotPanel(save()?`Partie ${n} sauvegardée.`:fail);
 if(k==='copy'){const ok=store(l=>{l.setItem(slotKey(n),JSON.stringify({...S,at:Date.now()}));return 1});return slotPanel(ok?`Copie faite dans la partie ${n}. Tu continues à jouer dans la partie ${SLOT}.`:fail)}
 if(k==='del'){store(l=>l.removeItem(slotKey(n)));if(title){titleView();if($('load').hidden)return closeSlots()}return slotPanel(`Partie ${n} effacée.`)}
 if(k==='load'){const s=readSlot(n);if(!s||s.bad)return slotPanel('Cette sauvegarde est illisible.');if(title){closeSlots();return void titleBurst().then(()=>resume(s,n))}return resume(s,n)}
 if(k==='again'||k==='new'){closeSlots();if(!title)return void newGame(n);SLOT=n;HAS=false;S=fresh();place();return void begin()}}
