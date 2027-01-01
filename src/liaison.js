// Salle de liaison : duels et échanges entre deux appareils, en direct
/* La connexion va d'un appareil à l'autre (WebRTC). Un service public gratuit sert seulement à les mettre en relation ; la bibliothèque (lib/) n'est chargée qu'ici.
   Un camp crée la salle (role 0) et donne son code, l'autre entre le code (role 1).
   Messages : hello, ping, ask / yes / no (proposition), start, team, act, rep (duel), offer, ok, prep, rdy, nop, go, undo (échange), leave, bye */
const LINK_V=(document.currentScript?.src.match(/v=(\w+)/)||[])[1]||'dev',LINK_ID='pokevibe-salle-',LINK_LEN=5,LINK_LOST=22000;
const esc=t=>String(t??'').replace(/[&<>"'`]/g,c=>`&#${c.charCodeAt(0)};`),linkName=t=>String(t??'').replace(/[<>&"'`\p{C}]/gu,'').replace(/\s+/g,' ').trim().slice(0,12);
const drawCode=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>SEED_ABC[v%32]).join('');
let L=null; // salle ouverte. view : écran affiché

/* ---------- Ce qui arrive de l'autre appareil n'est jamais cru sur parole ---------- */
const whole=(v,a,b,d=a)=>Number.isInteger(v)?Math.max(a,Math.min(b,v)):d;
function cleanMon(c){if(!c||!Number.isInteger(c.id)||c.id<1||c.id>151)return null;const o={id:c.id,l:whole(c.l,1,100)};
 o.ivs=STATS.map((_,i)=>whole(c.ivs?.[i],0,IV_MAX));let left=EV_ALL;o.evs=STATS.map((_,i)=>{const v=Math.min(left,whole(c.evs?.[i],0,EV_MAX));left-=v;return v});
 o.nature=['string','number'].includes(typeof c.nature)&&Object.hasOwn(NATURES,c.nature)?c.nature:Object.keys(NATURES)[0];o.shiny=c.shiny===true;o.xp=whole(c.xp,0,need(o)-1);
 o.mv=[...new Set(Array.isArray(c.mv)?c.mv.filter(k=>typeof k==='string'&&Object.hasOwn(MOVES,k)):[])].slice(0,4);if(!o.mv.length)o.mv=movesAt(o.id,o.l);
 if(c.plus&&typeof c.plus==='object'){const p={};for(const k of o.mv)if(Object.hasOwn(c.plus,k))p[k]=whole(c.plus[k],0,3);if(Object.keys(p).length)o.plus=p}
 o.held=typeof c.held==='string'&&Object.hasOwn(ITEM,c.held)&&ITEM[c.held].hold?c.held:null;if(typeof c.u==='string')o.u=c.u.slice(0,12).replace(/\W/g,'');
 o.st=null;fullPP(o);o.hp=maxHp(o);return o}

/* ---------- Connexion ---------- */
const loadPeer=()=>window.Peer?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement('script');s.src='lib/peerjs.min.js?v='+LINK_V;s.onload=ok;s.onerror=()=>{s.remove();ko(Error('offline'))};document.head.append(s)});
const LINK_ERR={offline:'Pas de connexion à internet.',network:'Le service de mise en relation ne répond pas. Vérifie ta connexion.','server-error':'Le service de mise en relation ne répond pas. Réessaie dans un instant.','socket-error':'Le service de mise en relation ne répond pas. Vérifie ta connexion.','peer-unavailable':'Aucune salle avec ce code. Vérifie-le, et garde l’écran de la salle ouvert sur l’autre appareil.','browser-incompatible':'Ce navigateur ne permet pas la connexion directe.',webrtc:'Les deux appareils n’arrivent pas à se joindre. Essayez sur le même Wi-Fi.',full:'Cette salle est déjà prise. Demande un nouveau code.',slow:'Les deux appareils n’arrivent pas à se joindre. Essayez sur le même Wi-Fi.'};
function openPeer(role,code){const me=L;me.role=role;me.code=code;me.view='busy';me.note='';linkDraw();
 loadPeer().then(()=>{if(L!==me)return;const opt=window.PEER_OPT||{},p=me.peer=role?new Peer(opt):new Peer(LINK_ID+code,opt);me.slow=setTimeout(()=>me.view==='busy'&&linkFail('slow'),25000);
  p.on('error',e=>{if(L!==me||me.peer!==p)return;if(e.type==='unavailable-id'&&!role){me.peer=null;p.destroy();clearTimeout(me.slow);return openPeer(0,drawCode(LINK_LEN))}
   if(me.foe||!role&&me.view==='wait'&&['webrtc','peer-unavailable'].includes(e.type))return;linkFail(e.type)}); // une fois reliés, on n'a plus besoin du service
  p.on('disconnected',()=>{if(L===me&&me.view==='wait'&&!p.destroyed)setTimeout(()=>{if(L===me&&!p.destroyed&&p.disconnected)p.reconnect()},1500)});
  p.on('open',()=>{if(L!==me)return;if(role)return wire(p.connect(LINK_ID+code,{reliable:true,serialization:'json'}));clearTimeout(me.slow);me.view='wait';linkDraw()});
  p.on('connection',c=>{if(L!==me||me.foe)return c.on('open',()=>{c.send({t:'full'});setTimeout(()=>c.close(),400)});const old=me.conn;wire(c);clearInterval(me.beat);try{old?.close()}catch{}})}).catch(()=>L===me&&linkFail('offline'))}
function wire(c){const me=L;me.conn=c;me.inbox=[];me.waits=[];
 c.on('open',()=>{if(L!==me)return;me.heard=Date.now();send({t:'hello',v:LINK_V,name:S.name||HEROES[S.hero].n,hero:S.hero,did:(S.swaps||[]).slice(-20)});
  me.beat=setInterval(()=>{if(L!==me||me.conn!==c)return clearInterval(me.beat);send({t:'ping'});if(Date.now()-me.heard>LINK_LOST)linkFail('lost')},3000)});
 c.on('data',m=>{if(L!==me||me.conn!==c||!m||typeof m!=='object')return;me.heard=Date.now();linkGot(m)});
 // Un essai raté ne ferme pas la salle : on attend le suivant
 const cut=()=>{if(L!==me||me.conn!==c)return;if(!me.foe&&!me.role){me.conn=null;clearInterval(me.beat)}else linkFail(me.foe?'lost':'slow')};c.on('close',cut);c.on('error',cut)}
const send=m=>{try{L?.conn?.send(m)}catch{}};
// Attend un message précis ; rejette si la liaison tombe ou si l'autre quitte la table
const next=(ok,ms)=>new Promise((res,rej)=>{if(!L?.conn)return rej(Error('lost'));if(L.table?.dead)return rej(Error('left'));const i=L.inbox.findIndex(ok);if(i>=0)return res(L.inbox.splice(i,1)[0]);const w={ok,res,rej};L.waits.push(w);if(ms)w.t=setTimeout(()=>{const k=L?.waits.indexOf(w)??-1;if(k>=0)L.waits.splice(k,1);rej(Error('slow'))},ms)});
const breakWaits=why=>{const l=L?.waits||[];if(L){L.waits=[];L.inbox=[]}for(const w of l){clearTimeout(w.t);w.rej(Error(why))}};
function unplug(){if(!L)return;clearInterval(L.beat);clearTimeout(L.slow);const{conn,peer}=L;L.conn=L.peer=null;breakWaits('lost');try{conn?.close()}catch{}setTimeout(()=>{try{peer?.destroy()}catch{}},300)}
function linkFail(why){if(!L)return;const who=L.foe?.name;unplug();Object.assign(L,{foe:null,ask:null,got:null,table:null,view:'home',note:LINK_ERR[why]||(why==='bye'?`${who} a quitté la salle.`:why==='version'?'Vous n’avez pas la même version du jeu. Fermez et rouvrez l’appli sur les deux appareils.':'La liaison est coupée. Rien n’est perdu : recréez une salle pour continuer.')});linkDraw()}
function linkGot(m){if(m.t==='ping')return;if(!L.foe&&m.t==='full')return linkFail('full');if(!L.foe&&m.t!=='hello')return;
 const i=L.waits.findIndex(w=>w.ok(m));if(i>=0){const w=L.waits.splice(i,1)[0];clearTimeout(w.t);return w.res(m)}
 if(Object.hasOwn(LINK_ON,m.t))return LINK_ON[m.t](m);if(L.inbox.length<50)L.inbox.push(m)}
const LINK_ON={
 hello(m){if(L.foe)return;if(m.v!==LINK_V){setTimeout(()=>linkFail('version'),400);return}clearTimeout(L.slow);L.foe={name:linkName(m.name)||'Ton ami',hero:Object.hasOwn(HEROES,m.hero)?m.hero:'hero'};L.view='lobby';L.won=L.lost=0;son('capture',780,.2);navigator.wakeLock?.request('screen').then(w=>L?L.awake=w:w.release()).catch(()=>{});
  // Un échange coupé au dernier moment : si l'autre l'a terminé, on le termine aussi
  const p=S.swap;if(p&&Array.isArray(m.did)&&m.did.includes(p.tid)){delete S.swap;const c=swapIn(p.u,p.get);save();if(c){L.note=`L’échange coupé est terminé : ${dex(c.id).n} est à toi.`;linkDraw();if(SWAP_EVO[c.id])void evolve(c,SWAP_EVO[c.id]).then(()=>{mode='menu'});return}}
  linkDraw()},
 bye(){linkFail('bye')},
 ask(m){if(L.view!=='lobby')return send({t:'no'});if(L.ask&&!L.role)return;L.ask=null;L.got=m.kind==='swap'?{kind:'swap'}:{kind:'duel',lv:m.lv===50?50:0};son('onglet',660,.1);linkDraw()},
 no(){if(!L.ask)return;L.ask=null;L.note=`${L.foe.name} n’est pas prêt.`;linkDraw()},
 yes(){if(!L.ask)return;const k=L.ask;L.ask=null;if(L.role)return;openTable(k)},
 start(m){if(!L.role)return;L.ask=L.got=null;sit(m.kind==='swap'?{kind:'swap',no:m.no}:{kind:'duel',lv:m.lv===50?50:0,no:m.no,seed:m.seed|0})},
 leave(m){if(!L.table||m.no!==L.table.no)return;L.note=`${L.foe.name} est revenu à l’accueil de la salle.`;if(L.table.live){L.table.dead=true;return breakWaits('left')}toLobby()},
 offer(m){const t=L.table;if(t?.kind!=='swap'||t.busy)return;t.get=m.c?cleanMon(m.c):null;t.ok=t.yes=false;t.sure=null;linkDraw()},
 ok(m){const t=L.table;if(t?.kind!=='swap')return;t.yes=m.on===true&&m.a===t.get?.u&&m.b===t.give?.u;linkDraw();seal()},
 prep(m){const t=L.table;if(!L.role||t?.kind!=='swap'||!t.ok||!t.get||m.a!==t.get.u||m.b!==t.give?.u||typeof m.tid!=='string')return send({t:'nop'});
  t.busy=true;S.swap={tid:m.tid.slice(0,16),u:t.give.u,get:t.get};save();send({t:'rdy',tid:m.tid});linkDraw()},
 undo(m){if(S.swap?.tid!==m.tid)return;delete S.swap;save();const t=L.table;if(t){t.busy=t.ok=t.yes=false;L.note='L’échange n’a pas pu se faire. Rien n’a bougé.';linkDraw()}},
 go(m){const t=L.table,p=S.swap;if(!p||p.tid!==m.tid)return;delete S.swap;const c=swapIn(p.u,p.get);save();if(t&&c)void swapped(t,c)}};
// Le créateur de la salle ouvre la table : numéro et hasard communs
function openTable(k){const m={t:'start',...k,no:L.no=(L.no||0)+1,seed:crypto.getRandomValues(new Int32Array(1))[0]};send(m);L.got=null;sit(m)}
function sit(t){breakWaits('left');L.note='';L.table={...t,picks:[],give:null,get:null};L.view=t.kind==='swap'?'swap':'pick';if(t.kind==='duel')L.table.picks=S.team.filter(c=>!c.dead).slice(0,6);linkDraw()}
function toLobby(){L.table=null;L.view=L.conn?'lobby':'home';linkDraw()}

/* ---------- Écrans ---------- */
const linkPic=c=>`<img alt="" src="${iconURL(c.id)}">`;
const linkCell=(c,i,n)=>`<button class="cell" data-l="mon" data-i="${i}" aria-pressed="${!!n}" aria-label="${dex(c.id).n}, niveau ${c.l}${n?`, choix ${n}`:''}">${linkPic(c)}<b>${dex(c.id).n}</b><small>Niv. ${c.l}${c.shiny?' ★':''}</small>${n?`<i>${n}</i>`:''}</button>`;
const linkAll=()=>[...S.team,...S.box].filter(c=>!c.dead);
const linkGrid=mark=>{const l=linkAll(),cut=S.team.filter(c=>!c.dead).length,g=(a,o)=>`<div class="cells">${a.map((c,i)=>linkCell(c,i+o,mark(c))).join('')}</div>`;return`<h3>Équipe</h3>${g(l.slice(0,cut),0)}${l.length>cut?`<h3>PC</h3>${g(l.slice(cut),cut)}`:''}`};
const linkSheet=(c,who)=>{const n=NATURES[c.nature];return`<h3>${who}</h3><div class="face2"><img alt="" src="${(x=>x?x.url??=x.toDataURL():iconURL(c.id))(S.fine!==false&&grand(c.id,false,c.shiny)||monster(c.id,'front',c.shiny))}"><p><b>${label(c)}${sexTag(c)}</b><br>Niv. ${c.l}<br>${typeTags(c.id)}</p></div><ul><li><span>Attaques</span><b>${c.mv.map(k=>MOVES[k].n).join(', ')}</b></li><li><span>Nature</span><b>${n.n}</b></li><li><span>Potentiel (IV)</span><b>${c.ivs.reduce((a,b)=>a+b)} sur ${IV_MAX*STATS.length}</b></li><li><span>Objet tenu</span><b>${c.held?ITEM[c.held].n:'Aucun'}</b></li>${SWAP_EVO[c.id]?'<li><span>Évolue</span><b>Dès l’échange</b></li>':''}</ul>`};
const LINK_VIEW={
 home:()=>['Salle de liaison',`<p>Joue avec un ami, chacun sur son appareil : duels et échanges, en direct.</p><label>Ton nom<input id="lkname" maxlength="12" autocomplete="off" spellcheck="false" enterkeyhint="done" value="${esc(S.name||HEROES[S.hero].n)}"></label>
  <button class="big" data-l="host">Créer une salle</button><label>Ou entre le code de ton ami<input id="lkcode" class="code" maxlength="${LINK_LEN+2}" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="${'X'.repeat(LINK_LEN)}"></label><button data-l="join">Rejoindre</button>
  <small>Gardez le jeu ouvert et à l’écran tous les deux. Il faut internet, mais aucun compte.</small>`,'Quitter la salle'],
 busy:()=>['Connexion…',ballWait(L.role?'On cherche la salle de ton ami.':'On ouvre la salle.'),'Annuler'],
 wait:()=>['Salle ouverte',`<p>Donne ce code à ton ami. Il l’entre dans la Salle de liaison d’un Centre de soins.</p><output class="code">${L.code}</output><button data-l="share">${navigator.share?'Envoyer le code':'Copier le code'}</button><small>La salle reste ouverte tant que cet écran est affiché.</small>`,'Fermer la salle'],
 lobby(){const f=esc(L.foe.name),k=L.got,kn=q=>q.kind==='swap'?'un échange':q.lv?'un duel, tous au niveau 50':'un duel, avec les vrais niveaux';
  return[`Avec ${f}`,`${L.won||L.lost?`<p class="score">Duels : ${L.won} à ${L.lost}</p>`:''}${k?`<div class="card2"><p><b>${f}</b> te propose ${kn(k)}.</p><div class="two"><button class="big" data-l="yes">Accepter</button><button data-l="no">Refuser</button></div></div>`:L.ask?`<div class="card2">${ballWait(`Tu proposes ${kn(L.ask)}. On attend la réponse de ${f}…`,'mini')}</div>`
   :`<h3>Duel</h3><div class="two"><button data-l="duel" data-i="50">Tous au niveau 50</button><button data-l="duel" data-i="0">Vrais niveaux</button></div><small>Chacun choisit jusqu’à 6 créatures, soignées avant le duel. Ensuite, rien ne change dans ta partie.</small><h3>Échange</h3><button data-l="swap">Échanger une créature</button>`}`,'Quitter la salle']},
 pick(){const t=L.table,n=t.picks.length;return['Ton équipe',`<p>${t.lv?'Tout le monde passe au niveau 50.':'Vrais niveaux.'} La première choisie entre en premier.</p>${linkGrid(c=>t.picks.indexOf(c)+1)}<button class="big stick" data-l="ready" ${n?'':'disabled'}>Prêt, avec ${n} créature${n>1?'s':''}</button>`,'Retour']},
 ready:()=>['C’est parti',ballWait(`${esc(L.foe.name)} choisit encore son équipe…`),'Retour'],
 give:()=>['Que donnes-tu ?',linkGrid(c=>c===L.table.mine?'✓':0),'Retour'],
 swap(){const t=L.table,f=esc(L.foe.name);return['Échange',`${t.give?linkSheet(t.give,'Tu donnes'):'<h3>Tu donnes</h3>'}<button data-l="give" ${t.busy?'disabled':''}>${t.give?'Changer':'Choisir une créature'}</button>${t.get?linkSheet(t.get,`${f} donne`):`<h3>${f} donne</h3>${ballWait(`${f} choisit…`,'mini')}`}
  ${t.give&&t.get?`<button class="big stick" data-l="ok" ${t.busy?'disabled':''} aria-pressed="${!!t.ok}">${t.busy?'Échange en cours…':t.ok?`Tu es d’accord. On attend ${f}…`:t.yes?`${f} est d’accord. Échanger !`:'Échanger'}</button>`:''}`,'Retour']},
 done(){const c=L.table.got;return['Échange réussi',`${linkSheet(c,'Tu reçois')}<button class="big" data-l="more">Continuer</button>`,'']}};
function linkDraw(){const box=$('liaison');if(!L||B)return;const typed=$('lkcode')?.value,top=$('lkb').scrollTop,same=L.drawn===L.view,[h,b,x]=LINK_VIEW[L.view]();
 $('lkh').innerHTML=h;$('lkm').textContent=L.note||'';$('lkm').hidden=!L.note;$('lkb').innerHTML=b;$('lkx').hidden=!x;$('lkx').textContent=x;$('lkx').disabled=!!L.table?.busy;if(typed&&$('lkcode'))$('lkcode').value=typed;$('lkb').scrollTop=same?top:0;L.drawn=L.view;box.hidden=false;if(KB&&!same)$('lkb').querySelector('button:not(:disabled)')?.focus()}
const LINK_DO={
 host(){takeName();openPeer(0,drawCode(LINK_LEN))},
 join(){takeName();const c=$('lkcode').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==LINK_LEN||[...c].some(q=>!SEED_ABC.includes(q))){L.note=`Le code a ${LINK_LEN} caractères, sans 0, 1, I ni O.`;return linkDraw()}openPeer(1,c)},
 async share(b){const t=`PokeVibe, Salle de liaison : mon code est ${L.code}`;if(navigator.share)try{await navigator.share({text:t});return}catch(e){if(e.name==='AbortError')return}void copySeed(L.code,b)},
 duel(b){L.note='';L.ask={kind:'duel',lv:+b.dataset.i};send({t:'ask',...L.ask});linkDraw()},
 swap(){L.note='';L.ask={kind:'swap'};send({t:'ask',...L.ask});linkDraw()},
 yes(){const k=L.got;if(!k)return;send({t:'yes'});L.got=null;if(!L.role)openTable(k);else linkDraw()},
 no(){L.got=null;send({t:'no'});linkDraw()},
 mon(b){const t=L.table,c=linkAll()[+b.dataset.i];if(!c||!t)return;son('onglet',440,.04);if(t.kind==='swap'){c.u??=drawCode(10);t.mine=c;t.give=cleanMon(JSON.parse(JSON.stringify(c)));t.ok=t.yes=false;send({t:'offer',c:t.give});L.view='swap';return linkDraw()}
  const i=t.picks.indexOf(c);if(i>=0)t.picks.splice(i,1);else if(t.picks.length<6)t.picks.push(c);linkDraw()},
 give(){L.view='give';linkDraw()},
 ready(){const t=L.table;L.view='ready';t.live=true;linkDraw();void playDuel(t)},
 ok(){const t=L.table;if(t.busy||!t.give||!t.get)return;t.ok=!t.ok;send({t:'ok',on:t.ok,a:t.give.u,b:t.get.u});linkDraw();void seal()},
 more(){toLobby()}};
const takeName=()=>{const n=linkName($('lkname')?.value);if(n){S.name=n;save()}L.note=''};
function linkBack(){if(!L||L.table?.busy)return;sfx('retour');if(L.view==='give'){L.view='swap';return linkDraw()}
 if(L.table){const t=L.table;send({t:'leave',no:t.no});if(t.live){t.dead=true;return breakWaits('left')}return toLobby()}
 if(L.view==='busy'||L.view==='wait'){unplug();L.view='home';L.note='';return linkDraw()}closeLink()}
function closeLink(){if(!L)return;send({t:'bye'});takeNameQuiet();const w=L.awake;const{conn}=L;if(conn)setTimeout(unplugOf(L),250);else unplug();L=null;w?.release?.().catch(()=>{});$('liaison').hidden=true;mode='world';save()}
const takeNameQuiet=()=>{if(L.view==='home'){const n=linkName($('lkname')?.value);if(n)S.name=n}};
// Laisse partir le dernier message avant de couper
const unplugOf=l=>{clearInterval(l.beat);clearTimeout(l.slow);return()=>{try{l.conn?.close()}catch{}try{l.peer?.destroy()}catch{}}};
function openLink(){held=null;mode='menu';L={view:'home',note:'',inbox:[],waits:[]};linkDraw()}
$('lkx').onclick=linkBack;$('lkb').onclick=e=>{const b=e.target.closest('[data-l]');if(b&&!b.disabled&&L){sfx('ok');void LINK_DO[b.dataset.l](b)}};
$('lkb').addEventListener('input',e=>{if(e.target.id==='lkcode')e.target.value=e.target.value.toUpperCase()});
// Le reste du jeu n'entend pas le clavier tant que la salle est affichée
addEventListener('keydown',e=>{if(!L||B||$('liaison').hidden||!$('prof').hidden)return;KB=true;e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();linkBack()}else if(e.code==='Enter'&&e.target.id==='lkcode'){e.preventDefault();LINK_DO.join()}},true);
ACT.liaison=async n=>{if(!S.team.length)return dialog([`${n.n} : Reviens avec une créature !`]);await dialog([`${n.n} : Bienvenue au comptoir de liaison. Ici, tu retrouves un ami pour un duel ou un échange.`]);openLink()};

/* ---------- Échange ---------- */
const SWAP_EVO={64:65,67:68,75:76,93:94};
// Le créateur de la salle conclut : il prévient, l'autre note l'échange, puis chacun l'applique. Si la liaison tombe entre les deux, l'échange se termine à la prochaine rencontre
async function seal(){const t=L?.table;if(!L||L.role||!t||t.busy||!t.ok||!t.yes)return;t.busy=true;linkDraw();const tid=drawCode(12);send({t:'prep',tid,a:t.give.u,b:t.get.u});let r=null;try{r=await next(m=>m.t==='rdy'&&m.tid===tid||m.t==='nop',12000)}catch{}
 if(!L||L.table!==t)return;if(r?.t!=='rdy'){send({t:'undo',tid});t.busy=t.ok=t.yes=false;L.note='L’échange n’a pas pu se faire. Rien n’a bougé.';return linkDraw()}
 const c=swapIn(t.give.u,t.get);(S.swaps??=[]).push(tid);S.swaps=S.swaps.slice(-20);save();send({t:'go',tid});if(c)await swapped(t,c)}
// Remplace la créature donnée par celle reçue, à la même place
function swapIn(u,get){const g=cleanMon(get);if(!g)return null;delete g.u;for(const l of[S.team,S.box]){const i=l.findIndex(c=>c.u===u);if(i<0)continue;const old=l[i];if(l===S.box&&old.bx!==undefined){g.bx=old.bx;g.bp=old.bp}l[i]=g;S.seen[g.id]=2;if(g.shiny)S.shiny[g.id]=2;return g}return null}
async function swapped(t,c){son('capture',780,.25);cry(c.id);const to=SWAP_EVO[c.id];if(to){await evolve(c,to);mode='menu'}if(!L)return;t.busy=false;t.got=c;L.table=t;L.view='done';linkDraw()}

/* ---------- Duel ----------
   Les deux appareils jouent le même combat, chacun de son côté, avec la même suite de hasard : seuls les choix voyagent.
   Tout se passe donc dans le même ordre des deux côtés (camp 0 = créateur de la salle), et on compare l'état à chaque tour */
const TURN_T=45,SWITCH_T=30;
const linkDice=h=>()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const duelMon=(c,lv)=>{const o=cleanMon(c);if(!o)return null;if(lv){o.l=lv;o.xp=0}delete o.u;fullPP(o);o.hp=maxHp(o);return o};
async function playDuel(t){const raw=JSON.parse(JSON.stringify(t.picks));let r=null,why=null;
 try{send({t:'team',no:t.no,l:raw});const m=await next(m=>m.t==='team'&&m.no===t.no),sets=[];sets[L.role]=raw;sets[1-L.role]=Array.isArray(m.l)?m.l.slice(0,6):[];const teams=sets.map(l=>l.map(c=>duelMon(c,t.lv)).filter(Boolean));if(teams.some(l=>!l.length))throw Error('bad');
  $('liaison').hidden=true;r=await duel(t,teams,L.role,L.foe)}catch(e){why=e.message;if(!['lost','left','bad','apart'].includes(why))console.error(e)}
 finally{DICE=null;if(B){document.body.classList.remove('fight','duo');$('panel').innerHTML='';$('msg').hidden=true;$('bopt').hidden=true;$('bclock').textContent='';B=null;mode='menu';size()}}
 if(!L)return;if(!L.conn){$('liaison').hidden=false;return linkDraw()}
 if(r==='win'){L.won++;fanfare()}else if(r==='lose')L.lost++;
 const f=L.foe.name;L.note=r==='win'?`Tu remportes le duel contre ${f} !`:r==='lose'?`${f} remporte le duel.`:r==='draw'?'Égalité : tout le monde est tombé.':why==='left'?L.note||'Duel annulé.':'Le duel s’est arrêté : les deux appareils ne sont plus d’accord. Rien n’a changé dans ta partie.';if(why&&why!=='left')send({t:'leave',no:t.no});toLobby()}
async function duel(t,T,role,who){const Z=i=>i===role?B.me:B.foe,foe=1-role;mode='battle';held=null;DICE=linkDice(t.seed);
 B={duel:true,role,teams:T,foe:side(T[foe][0]),me:side(T[role][0]),rest:T[foe].slice(1),fx:[],anims:[],pops:[],duo:null,shake:null,toss:null,scene:1,floor:'tapis',lan:null,wipe:1,opt:{name:who.name,look:HEROES[who.hero].face},total:T[foe].length,sky:null};
 $('foe').who=$('me').who=null;B.foe.o=B.me.o=0;for(let i=0;i<=20;i++){B.wipe=1-i/20;await sleep(22)}
 document.body.classList.add('fight');size();cards();skyChip();warmMoves(...T[0],...T[1]);beep(330,.08);
 const duo=await present(B.opt),come=(duo?foeSteps():Promise.resolve()).then(()=>tossIn(B.foe)).then(()=>duo&&heroThrows()).then(()=>tossIn(B.me));await say(`${who.name} envoie ${nameOf(B.foe)} !`);await come;
 const first=()=>{const d=speed(Z(0))-speed(Z(1)),r=luck();return d?d>0?0:1:r<.5?0:1},alive=i=>T[i].some(c=>c.hp>0);let end=null,reps=0,turn=0;
 const state=()=>{let h=7;for(const c of JSON.stringify([T.map(l=>l.map(c=>[c.hp,c.st,c.sn,c.pp,c.held])),[0,1].map(i=>{const s=Z(i);return[T[i].indexOf(s.c),s.g,s.cf,s.sub,s.tox]})]))h=Math.imul(h^c.charCodeAt(0),16777619);return h};
 // Un camp vient-il de perdre sa créature ? Les remplaçants entrent ensemble, camp 0 d'abord
 const fallen=async()=>{const down=[0,1].filter(i=>Z(i).c.hp<=0);if(!down.length)return false;for(const i of down){await faint(Z(i));await say(i===role?`${nameOf(B.me)} n’en peut plus.`:`${nameOf(B.foe)} est hors de combat.`)}
  if(!alive(0)||!alive(1)){end=alive(role)?'win':alive(foe)?'lose':'draw';return true}const n=++reps,come=[];
  if(down.includes(role)){const c=await timed(()=>swap(0),SWITCH_T,()=>T[role].find(c=>c.hp>0));come[role]=c;send({t:'rep',no:t.no,n,i:T[role].indexOf(c)})}
  if(down.includes(foe)){await say(`${who.name} choisit sa prochaine créature…`,0);const m=await next(m=>m.t==='rep'&&m.no===t.no&&m.n===n);come[foe]=T[foe][m.i];if(!come[foe]||come[foe].hp<=0)throw Error('apart')}
  for(const i of down)await putIn(i,come[i]);return true};
 // Traduit un choix en attaque ou en créature, et dépense les PP
 const read=(i,a)=>{const s=Z(i),f=forced(s);if(f)return{m:f};if(a?.k==='s'){const c=T[i][a.i];if(!c||c===s.c||c.hp<=0)throw Error('apart');return{c}}
  const ms=movesOf(s),pp=ppOf(s);if(ms.every((k,j)=>!pp[j]||s.dis?.k===k))return{m:LUTTE};const j=a?.i;if(a?.k!=='m'||!ms[j]||!pp[j]||s.dis?.k===ms[j])throw Error('apart');pp[j]--;if(s.mk&&!s.tf&&j!==s.mk.i)s.c.pp[j]=pp[j];return{m:MOVES[ms[j]]}};
 while(!end){$('bturn').textContent=B.turn=++turn;B.me.fl=B.foe.fl=B.me.took=B.foe.took=0;const h=state(),mine=forced(B.me)?{k:'l'}:await timed(duelChoice,TURN_T,()=>({k:'m',i:Math.max(0,movesOf(B.me).findIndex((k,i)=>ppOf(B.me)[i]&&B.me.dis?.k!==k))}));
  send({t:'act',no:t.no,n:turn,a:mine,h});await say(`En attente de ${who.name}…`,0);const m=await next(m=>m.t==='act'&&m.no===t.no&&m.n===turn);if(m.h!==h)throw Error('apart');
  const A=[];A[role]=mine;A[foe]=m.a;const quits=[0,1].filter(i=>A[i]?.k==='q');if(quits.length){if(quits.includes(foe))await say(`${who.name} abandonne.`);end=quits.length>1?'draw':quits[0]===role?'lose':'win';break}
  const did=[0,1].map(i=>read(i,A[i])),q=first();for(const i of[q,1-q])if(did[i].c)await putIn(i,did[i].c);
  const f=first(),rush=(did[0].m?.pr||0)-(did[1].m?.pr||0),lead=did[0].m&&did[1].m&&rush?rush>0?0:1:f,acts=[0,1].map(i=>Z(i).c);
  for(const i of[lead,1-lead]){if(did[i].m&&Z(i).c===acts[i]&&Z(i).c.hp>0)await strike(Z(i),Z(1-i),did[i].m);if(await fallen())break}
  if(!end){const k=first();for(const i of[k,1-k]){await suffer(Z(i),Z(1-i));if(await fallen())break;await nibble(Z(i));await crumbs(Z(i))}}
  if(!end)turnEnds()}
 if(end==='win')await salute(who.name);else await say(end==='lose'?`${who.name} remporte le duel.`:'Égalité !',1200);return end}
// Choix de l'action : attaque, changement ou abandon
async function duelChoice(){for(;;){await say(`Que doit faire ${nameOf(B.me)} ?`,0);const a=await choose([['Attaque','atk','a1'],['Équipe','team','a3'],['Abandon','run','a4']].map(([n,v,cls])=>({h:`${uiIcon(v)}${n}`,v,cls,off:v==='team'&&!B.teams[B.role].some(c=>c!==B.me.c&&c.hp>0)})),0,moveOpts().map((o,i)=>({...o,v:{q:i}})));
 if(a?.q!==undefined)return{k:'m',i:a.q};
 if(a==='atk'){if(movesOf(B.me).every((k,i)=>!ppOf(B.me)[i]||B.me.dis?.k===k))return{k:'m',i:0};const i=await choose(moveOpts(),1);if(i!==null)return{k:'m',i};continue}
 if(a==='team'){const c=await swap(1);if(c)return{k:'s',i:B.teams[B.role].indexOf(c)};continue}
 await say('Abandonner ce duel ?',0);if(await choose([{h:'Abandonner',v:1,cls:'a4'},{h:'Continuer',v:0,cls:'a2'}]))return{k:'q'}}}
// Laisse un temps limité pour choisir ; sinon le jeu choisit. S'arrête aussi si la liaison tombe
function timed(f,s,auto){let left=s,stop;const show=()=>$('bclock').textContent=` · ${left} s`;show();return new Promise((res,rej)=>{if(!L?.conn||L.table?.dead)return rej(Error(L?.conn?'left':'lost'));const w={ok:()=>false,res,rej};L.waits.push(w);const iv=setInterval(()=>{if(--left<=0){B.back=null;$('panel').innerHTML='';res(auto())}else show()},1000);stop=()=>{clearInterval(iv);if(L){const i=L.waits.indexOf(w);if(i>=0)L.waits.splice(i,1)}$('bclock').textContent=''};f().then(res,rej)}).finally(()=>stop?.())}
// Fait entrer la créature c dans le camp i
async function putIn(i,c){if(i===B.role)return enter(c);if(B.foe.c.hp>0&&B.foe.o)await Promise.all([recall(B.foe),say(`${B.opt.name} rappelle ${nameOf(B.foe)}.`,300)]);B.foe=side(c);B.foe.o=0;B.rest=B.teams[i].filter(q=>q!==c&&q.hp>0);warmMoves(c);cards();await Promise.all([tossIn(B.foe),say(`${B.opt.name} envoie ${nameOf(B.foe)} !`,850)])}
// Hurlement, Cyclone : la remplaçante est tirée au sort dans le camp visé
async function dragOut(b){const i=b===B.me?B.role:1-B.role,l=B.teams[i].filter(c=>c!==b.c&&c.hp>0);if(!l.length)return fail();await putIn(i,pick(l))}
