// Boucle principale : exploration, dialogues, menu, sauvegarde, commandes.
const $=i=>document.getElementById(i),cv=$('cv'),cx=cv.getContext('2d');
const DIR=[[0,1],[0,-1],[-1,0],[1,0]],KEY='estran-1'; // clé des sauvegardes : ne pas renommer, les parties seraient perdues
let mode='title',held=null,run=false,KB=false,S,talk=null,ac=null,mv=null,last=0;
const STARTBALL=layer(20,20,x=>{const O=(c,r)=>{x.fillStyle=c;x.beginPath();x.arc(10,10,r,0,7);x.fill()};O('#241f3a',9.5);O('#f4f0e6',8);x.save();x.beginPath();x.rect(0,0,20,10);x.clip();O('#d8483d',8);x.restore();x.fillStyle='#241f3a';x.fillRect(2,9,16,2);O('#241f3a',3.4);O('#fff',1.8)});
const BOX_MAX=240,BOX=pix(32,32,32,g=>{g.R(3,8,26,22,'#5d4334');g.R(5,10,22,18,'#b18a66');g.R(5,10,22,4,'#d8b48c')}); // meuble de secours sans planche
const HOMEPOS=(([x,y])=>({z:'village',x,y,d:0,fx:x,fy:y-1}))(toWorld('village',14,9)),WORLD=12; // WORLD : version du monde, à changer si les zones bougent
const fresh=()=>({iv31:1,...HOMEPOS,w:WORLD,run:0,team:[],box:[],money:1000,bag:{...Object.fromEntries(Object.keys(ITEM).map(k=>[k,0])),lanterne:6,baume:3,soin:2},seen:{},shiny:{},pen:[],eggs:[],nid:0,play:0,f:{},badges:[],heal:null,rand:false,nuz:false,seed:Math.random()*1e9|0,zones:{},grave:[],over:false,snd:true,music:true,vsnd:100,vmus:100,sky:true,hud:true,roam:true,quick:false,turbo:false,shift:true,shiftOk:1,fine:true,t:START,hero:'hero'});
// Remet une sauvegarde d'une ancienne version au format actuel. Si le monde a changé, on repart du village avec toute son équipe
function upgrade(s){if(s.heal&&!ZONES[s.heal.z])s.heal=null;
 if(s.w!==WORLD||!ZONES[s.z])Object.assign(s,HOMEPOS,{w:WORLD,heal:null,run:0});
 if(!HEROES[s.hero])s.hero=s.hero==='maud'?'leaf':'hero';
 s.hud??=true;s.quick??=false;s.turbo=s.turbo===true?5:[2,5].includes(s.turbo)?s.turbo:false;s.shift??=true;if(!s.shiftOk){s.shift=true;s.shiftOk=1} // remis en route une fois : il a pu être coupé par mégarde
 s.fine??=true;s.roam??=true;s.music??=true;s.vmus=Number.isFinite(s.vmus)?Math.max(0,Math.min(100,s.vmus)):s.music===false?0:100;s.vsnd=Number.isFinite(s.vsnd)?Math.max(0,Math.min(100,s.vsnd)):s.snd===false?0:100;s.music=s.vmus>0;s.snd=s.vsnd>0;s.sky??=true;if(!Number.isFinite(s.t)||s.t<0)s.t=START;
 s.rand=s.rand==='zones'?s.rand:!!s.rand;s.nuz??=false;s.seed??=Math.random()*1e9|0;if(!s.rolls||typeof s.rolls!=='object')s.rolls={};if(!SEASON_LIST.includes(s.season))s.season='auto';fixSeed(s);s.zones??={};s.grave??=[];s.over??=false;fixAfter(s);fixPen(s);if(s.f?.ligue)s.f.lw??=1;
 s.bag.soin??=2;for(const k in ITEM)s.bag[k]??=0;s.badges??=[];s.badges.forEach(i=>s.bag[GYM_CT[i]]=1);seenTowns(s);s.money??=1000+1500*s.badges.length; // avant l'argent : une bourse selon l'avancement
s.badges??=[];s.box??=[];s.f??={};s.heal??=null;for(const c of[...s.team,...s.box,...s.grave])c.id=dex(c.id).id;
 const seen={};for(const k in s.seen){const n=dex(k).id;seen[n]=Math.max(seen[n]||0,s.seen[k])}s.seen=seen;
 // Créatures d'avant les valeurs individuelles : tirage unique, sans blesser celles qui étaient en pleine forme
 for(const c of[...s.team,...s.box]){const full=c.hp>=maxHp(c);if(!Array.isArray(c.ivs)||c.ivs.length<4)c.ivs=rollIvs();else if(c.ivs.length!==STATS.length)c.ivs=rollIvs().map((v,i)=>c.ivs[i]??v);else if(!s.iv31)c.ivs=c.ivs.map(v=>Math.min(IV_MAX,v*2+(Math.random()*2|0))); // l'ancienne échelle allait de 0 à 15
  let left=EV_ALL;c.evs=STATS.map((_,i)=>{const v=Math.max(0,Math.min(EV_MAX,left,Math.floor(+c.evs?.[i])||0));left-=v;return v});c.hp=Math.min(c.hp,maxHp(c));if(!NATURES[c.nature])c.nature=rollNature();c.shiny=!!c.shiny;if(full)c.hp=maxHp(c);c.mv=[...new Set(Array.isArray(c.mv)?c.mv.filter(k=>Object.hasOwn(MOVES,k)):[])].slice(0,4);if(!c.mv.length)c.mv=movesAt(c.id,c.l); // les créatures d'avant gardent leurs attaques
  c.pp=c.mv.map((m,j)=>Math.max(0,Math.min(Number.isFinite(c.pp?.[j])?c.pp[j]:maxPP(c,m),maxPP(c,m))));if(c.up===1&&c.l>2)c.up=c.l-1;if(!ITEM[c.held]?.hold)c.held=null}
 if(!s.iv31)for(const c of s.grave)c.ivs=c.ivs?.map(v=>v*2);s.iv31=1;
 for(const c of s.grave)c.mv=Array.isArray(c.mv)?c.mv.filter(k=>Object.hasOwn(MOVES,k)):movesAt(c.id,c.l)
 const all=[...s.team,...s.box,...s.grave],first=all.find(c=>c.id===25);if(first&&!all.some(c=>c.dep))first.dep=1; // dep : créature de départ, elle refuse la Pierre Foudre
 s.shiny??={};for(const c of[...s.team,...s.box])if(c.shiny)s.shiny[c.id]=2; // carnet : 1 = aperçue chromatique, 2 = capturée
 return s}
// Tant qu'une image n'est pas chargée, on dessine un jeton numéroté
const tokens={},watched=new WeakSet(),drawnBy=creature;
const token=id=>{const c=dex(id);return tokens[c.id]??=layer(64,64,x=>{x.fillStyle='#241f3a';x.beginPath();x.arc(32,36,25,0,7);x.fill();x.fillStyle=TYPES[c.t][1];x.beginPath();x.arc(32,36,22,0,7);x.fill();x.fillStyle='#fff3d9';x.font='bold 18px system-ui';x.textAlign='center';x.fillText(c.id,32,42)})};
creature=(id,back,shiny)=>{const m=S?.fine!==false&&grand(id,back,shiny)||monster(id,back?'back':'front',shiny);if(m)return m;if(!SHEET_ERR.monsters)return token(id);
 const s=drawnBy(id,back);if(!(s instanceof HTMLImageElement))return s;
 if(!watched.has(s)){watched.add(s);let n=0;s.addEventListener('error',()=>{if(++n>2)s.onerror=null})} // pas de relance sans fin
 return s.naturalWidth?s:token(id)};
const valid=d=>d&&Array.isArray(d.team)&&(d.team.length||!d.f?.start&&!d.badges?.length)&&d.team.every(c=>dex(c.id));
// Chaque pas demande une sauvegarde : elle est écrite toutes les 3 secondes au plus, et tout de suite si l'appli passe à l'arrière-plan
let saveTimer=0;const saveSoon=()=>{saveTimer||=setTimeout(()=>{saveTimer=0;if(S&&mode!=='title')save()},3000)},saveNow=()=>{if(saveTimer&&S&&mode!=='title')save()};
addEventListener('pagehide',saveNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});
function save(at=Date.now()){clearTimeout(saveTimer);saveTimer=0;S.at=at;return!!store(l=>{l.setItem(slotKey(SLOT||1),JSON.stringify(S));return 1})}
/* Code de sauvegarde : PV1 (compressé) ou PV0, somme de contrôle, puis la partie en base64 */
const sumOf=b=>{let h=2166136261;for(const v of b)h=Math.imul(h^v,16777619);return(h>>>0).toString(36)};
const squeeze=async(b,S_)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(S_)).arrayBuffer());
async function exportCode(s0=S){let b=new TextEncoder().encode(JSON.stringify(s0)),v='PV0';if(window.CompressionStream)try{b=await squeeze(b,new CompressionStream('deflate-raw'));v='PV1'}catch{}
 let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return`${v}.${sumOf(b)}.${btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}`}
// Relit un code et le met au format actuel. Lève une erreur au message lisible s'il est inutilisable
async function readCode(text){const fail=t=>{throw Object.assign(Error(t),{plain:1})},[v,sum,data,more]=text.replace(/\s+/g,'').split('.');
 if(!/^PV[01]$/.test(v)||!data||more!==undefined)fail('Ce texte n’est pas un code de sauvegarde.');
 let b;try{b=Uint8Array.from(atob(data.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))}catch{fail('Le code est abîmé. Recopie-le en entier.')}
 if(sumOf(b)!==sum)fail('Le code est incomplet ou modifié. Recopie-le en entier.');
 if(v==='PV1'){if(!window.DecompressionStream)fail('Ce navigateur est trop ancien pour lire ce code.');b=await squeeze(b,new DecompressionStream('deflate-raw'))}
 let s;try{const j=new TextDecoder().decode(b);if(/[<>]/.test(j))throw 0;s=JSON.parse(j);if(s.w>WORLD)fail('Ce code vient d’une version plus récente du jeu. Recharge la page, puis réessaie.');
  const all=[...s.team,...(s.box||[]),...(s.grave||[])];if(!valid(s)||s.team.length>6||!all.every(c=>dex(c.id)&&!(c.id<1||c.id>DEX.length)&&Number.isInteger(c.l)&&c.l>0&&Number.isFinite(c.hp)&&Number.isFinite(c.xp)))throw 0;for(const k of['lanterne','baume'])if(!Number.isFinite(s.bag[k]))throw 0;if(s.money!==undefined&&!(Number.isFinite(s.money)&&s.money>=0))throw 0;
  return upgrade(s)}catch(e){fail(e?.plain?e.message:'Ce code ne contient pas une partie valide.')}}
// Toutes les parties en un seul code, celle en cours d'abord, séparées par ~
const others=()=>SLOTS.filter(n=>n!==SLOT).map(readSlot).filter(s=>s&&!s.bad);
const exportAll=async()=>(await Promise.all([S,...others()].map(s=>exportCode(s)))).join('~');
const readAll=async t=>{const l=[];for(const c of t.replace(/\s+/g,'').split('~').filter(Boolean))l.push(await readCode(c));return l.length?l:[await readCode('')]};
const OLD=KEY+'-avant'; // partie remplacée par le dernier import, et son emplacement dans OLD-n
function beep(f,d,w='triangle'){if(!S?.snd||window.FAST)return;try{if(!audio())return;const o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.value=f;g.gain.setValueAtTime(.06,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(soundBus());o.start();o.stop(ac.currentTime+d)}catch{}}

// Affiche une réplique ; « Nom : texte » devient une étiquette et son texte
function tellLine(t){const m=$('msg'),q=/^([^:.,«!?]{2,24}) : (?!«)([^]*)$/.exec(t);m.textContent=q?q[2]:t;if(q){const b=document.createElement('b');b.className='who';b.textContent=q[1];m.prepend(b)}}
// La bulle garde toujours la même taille : une réplique trop longue continue sur une autre page, coupée de préférence à la fin d'une phrase
function pagesOf(t){const m=$('msg');if(window.FAST)return[t];const fits=s=>{tellLine(s);return m.scrollHeight<=m.clientHeight+1};if(fits(t))return[t];const q=/^([^:.,«!?]{2,24}) : (?!«)([^]*)$/.exec(t),who=q?q[1]+' : ':'',w=(q?q[2]:t).split(' ');let n=w.length-1;while(n>1&&!fits(who+w.slice(0,n).join(' ')))n--;
 for(let k=n;k>n*.4;k--)if(/[.!?…]$/.test(w[k-1])){n=k;break}if(w.length-n<5&&!/[.!?…]$/.test(w[n-1]))n=Math.ceil(w.length*.6);return[who+w.slice(0,n).join(' '),who+w.slice(n).join(' ')]}
function dialog(lines){held=null;return new Promise(r=>{const l=[...lines];mode='talk';const show=()=>{if(!l.length){$('msg').hidden=true;$('msg').classList.remove('more');talk=null;mode='world';r()}else{$('msg').hidden=false;$('msg').classList.add('more');const[p,rest]=pagesOf(l.shift());if(rest)l.unshift(rest);tellLine(p);son('texte',420,.03)}};talk=show;show()})}
// Question à choix, dans la bulle de dialogue
function ask(q,opts){held=null;return new Promise(r=>{const m=$('msg');mode='talk';tellLine(q);m.classList.remove('more');m.hidden=false;const box=document.createElement('span');box.className='asks';
 opts.forEach(([t,v])=>{const b=document.createElement('button');b.textContent=t;b.onclick=e=>{e.stopPropagation();son('ok',520,.05);talk=null;m.hidden=true;mode='world';r(v)};box.append(b)});m.append(box);
 talk=()=>{const b=document.activeElement;if(KB&&box.contains(b))b.click()};if(KB)box.firstChild.focus()})}
async function press(){if(talk)return talk();if(mode!=='world'||mv)return;
 const[a,b]=DIR[S.d],x=S.x+a,y=S.y+b;
 const n=NPC.find(n=>n.x===x&&n.y===y),o=thingAt(x,y),h=BUILD.find(b=>b.door[0]===x&&b.door[1]===y);
 if(n){n.d=[1,0,3,2][S.d];return speak(n)}
 if(o?.k==='sign')return dialog([o.t]);
 if(o?.rest){S.team.forEach(heal);S.box.forEach(heal);save();son('repos',660,.3);const h=await ask('Ton équipe est en pleine forme. Dormir encore un peu ?',[['Jusqu’au matin',8],['Jusqu’à la nuit',22],['Jusqu’à la prochaine saison',-1],['Me lever',0]]);if(h){const now=S.t%DAY;if(h<0)S.t=nextSeasonAt();else S.t+=wrap(h*60-now,DAY)||DAY;save();return dialog([h<0?'Les jours passent… Te voilà en pleine forme.':h===8?'Le soleil se lève sur Bourg Palette.':'La nuit est tombée. Les phares s’allument un à un.'])}return}
 if(o?.run)return o.run();
 if(o?.slot)return openSlot();
 if(o?.k==='deco'){const f=o.over&&NPC.find(n=>n.y===y+b&&Math.abs(n.x-x)<2);if(o.pic==='screenPC')sfx('pc');return f?speak(f):o.t?dialog([o.t]):undefined}
 if(o?.safari)return safariGate();
 if(o?.k==='fossil')return takeFossil(o);
 if(o?.k==='barrier')return dialog([o.t]);
 if(o?.k==='cut'){if(!S.f.secateur)return dialog(['Un arbuste barre le passage. Avec la CS Coupe, il ne ferait pas long feu.']);S.f[o.id]=1;son('coupe',320,.12,'square');save();return dialog(['Tu tailles l’arbuste. Le passage est libre !'])}
 if(o?.k==='rock'||o?.k==='hole')return dialog(rockText(o));
 if(o?.k==='starter')return lookStarter(o);
 if(o?.k==='boss')return wake(o);
 if(o?.k==='lost'){S.f[o.id]=1;son('objet',700,.15);save();return dialog([o.t])}
 if(o){S.f[o.id]=1;S.bag[o.it]+=o.q;son('objet',700,.15);save();return dialog(ITEM[o.it].ct?[`Tu trouves la ${ITEM[o.it].n} !`,'Elle est dans ton sac, au rayon CT/CS.']:[`Tu trouves ${o.q} ${itemName(o.it,o.q)} !`,...(o.it==='multiexp'?['Son porteur gagne de l’expérience sans se battre, et le combattant n’y perd rien. Donne-le depuis sa fiche.']:[])])}
 if(map[y]?.[x]==='w'&&canFish(S.z))return fish();
 if(h?.lock>S.badges.length)return dialog([`La porte est verrouillée. Un mot est affiché : « De retour quand tu auras ${h.lock} badges. »`]);
 if(h?.t||h?.shut?.())return dialog([h.t||h.shut()]);
 if(h?.to)return enterBy(exitAt(x,y),x,y);
 if(x===S.fx&&y===S.fy&&S.team[0]){beep(620,.1);return dialog([`${dex(S.team[0].id).n} te regarde avec curiosité.`])}}
// Dresseur qui voit le joueur : droit devant lui, à SIGHT cases au plus, sans obstacle entre les deux
// Un nageur ne surveille que l'eau, les autres que la terre
const spotter=()=>NPC.find(n=>{const free=/^nageu/.test(n.s)?c=>c==='w':walk;if(!n.tr||S.f[n.tr]||Math.abs(n.x-S.x)+Math.abs(n.y-S.y)>SIGHT||!free(map[S.y][S.x]))return false;const[a,b]=DIR[n.d];
 for(let k=1;k<=SIGHT;k++){const x=n.x+a*k,y=n.y+b*k;if(x===S.x&&y===S.y)return true;if(!free(map[y]?.[x])||blocked(x,y))return false}return false});
// Défi : il s'avance jusqu'au joueur, combat, puis reprend sa place
async function defy(n){mode='talk';talk=null;held=null;const home={x:n.x,y:n.y,d:n.d0};n.alert=performance.now();beep(900,.12);await sleep(650);n.alert=0;
 const[a,b]=DIR[n.d];while(!n.still&&Math.abs(n.x-S.x)+Math.abs(n.y-S.y)>1){n.x+=a;n.y+=b;n.from={x:n.x-a,y:n.y-b,t:performance.now(),ms:gait()};await sleep(190)}
 if(!n.still)S.d=[1,0,3,2][n.d];await dialog([`${n.n} : ${n.say}`]);const r=await fight(trainerTeam(n.tr,n.team),{name:n.n,look:n.s,gym:n.lead});
 const back=()=>{n.from={x:n.x,y:n.y,t:performance.now(),ms:gait()*(Math.abs(n.x-home.x)+Math.abs(n.y-home.y))};Object.assign(n,home)};
 if(r!=='win'){Object.assign(n,home,{from:null});return r==='lose'?lost():undefined}
 S.f[n.tr]=1;save();await dialog([`${n.n} : ${n.after}`,pay(n.team,n.lead?60:20)]);back();if(n.drop&&!S.f[n.drop]){S.f[n.drop]=1;save();son('cle',780,.2);await dialog([n.dropped,`Tu reçois la ${KEYS[n.drop][0]} !`])}if(n.quits)refreshNpc();if(n.band)await storyCheck()}
// Argent : récompense d'un dresseur, selon le niveau de sa créature la plus forte
const coins=n=>`${n.toLocaleString('fr-FR')} coin${n>1?'s':''}`;
const pay=(team,k)=>{const n=Math.round(Math.max(...team.map(t=>t[1]))*k*(S.team.some(c=>c.held==='piece')?1.5:1));S.money+=n;save();return`Tu gagnes ${coins(n)}.`};
async function speak(n){
 if(n.tr){if(!S.f[n.tr])return defy(n);await dialog([`${n.n} : ${n.after}`]);return}
 if(n.gym!==undefined)return challenge(n.gym);
 if(n.l4!==undefined)return league(n);
 if(n.gift)return offer(n);
 if(n.k==='bete')return pat(n);
 if(n.quest)return questTalk(n);
 if(n.act)return(ACT[n.act]||QACT[n.act])(n);
 if(n.t)return dialog([`${n.n} : ${n.t}`]);
 if(n.shop){beep(660,.2);return openStore(n.shop)}
 if(n.k==='soin'){S.team.forEach(heal);S.box.forEach(heal);S.heal={z:S.z,x:S.x,y:S.y,d:S.d};save();son('repos',660,.2);return dialog(['Soigneuse : Voilà, toute ton équipe est en pleine forme.','Reviens quand tu veux.'])}
 if(n.k==='solveig'&&!S.f.don151&&DEX.every(c=>c.id===151||S.seen[c.id]===2)){await dialog(['Prof. Chen : Les 150 créatures de la région… tu les as toutes apprivoisées !','Il en existe une dernière. Je la garde ici depuis des années, et elle t’attendait.']);return offer({n:'Prof. Chen',gift:151,gl:30})}
 if(n.k==='solveig'&&!S.team.length)return dialog(['Prof. Chen : Ah, te voilà ! Je suis le Professeur Chen, je dirige ce laboratoire.','Prof. Chen : Entre donc. Trois créatures t’attendent sur la grande table, et tu peux en emmener une.']);
 if(n.k==='solveig'){S.team.forEach(heal);S.box.forEach(heal);if(S.bag.lanterne<3)S.bag.lanterne=6;S.heal=null;save();son('repos',660,.2);
  return dialog(S.f.met?['Prof. Chen : Toute ton équipe est requinquée. Et tu as de quoi faire en Poké Balls.']:(S.f.met=1,['Prof. Chen : Ah, te voilà ! Je suis le Professeur Chen, je dirige ce laboratoire.','Ton équipe a l’air en forme. Prends-en soin.','Au nord, des créatures vivent dans les hautes herbes. Affaiblis-les, puis lance une Poké Ball.','Reviens me voir quand ton équipe est fatiguée : je la soigne.']))}
 if(n.k==='pecheur')return dialog(S.f.n4?['Goulven : La Team Rocket est dissoute ! On en parle jusque sur les bateaux.']:S.f.n1?['Goulven : La Team Rocket ? Ils volent des Pokémon pour les revendre. Ne laisse jamais ton sac sans surveillance.']:['Goulven : La Marée use la Roche et éteint la Braise.','Mais la Sève boit la Marée. C’est la vie.']);
 if(n.k==='petite')return dialog(['Naïg : Garde B appuyé pour courir !','Il y a trois objets perdus le long de la Route 1. Je n’en ai trouvé aucun.']);
 if(S.f.win)return dialog(['Blue : Je m’entraîne. Toi aussi, tu devrais.']);
 await dialog(['Blue : Hé ! Tu croyais m’échapper ? On n’a toujours pas fait notre premier combat.','Blue : Montre-moi ce que ton équipe a dans le ventre !']);
 const r=await fight(trainerTeam('timea',[[16,4],[4,5]]),{name:'Blue'});
 if(r==='win'){S.f.win=1;S.bag.lanterne+=5;save();await dialog(['Blue : Quoi ? Incroyable ! J’ai pris le mauvais Pokémon !','Tu reçois 5 Poké Balls.',pay([[37,7]],50),'Blue : Jadielle est au nord, puis la Forêt de Jade. Je serai à Argenta bien avant toi. À plus !']);refreshNpc()}else if(r==='lose')await lost()}
// Tous les combats passent par ici : le carnet note aussi les créatures aperçues
// Évolution : l'individu garde sa nature, ses valeurs, son expérience et ses blessures
// Les créatures tombées quittent l'équipe pour le Mémorial. S'il ne reste personne, le défi est perdu
function bury(){if(!S.team.some(c=>c.dead))return;if(S.team.every(c=>c.dead))S.over=true;if(S.over)return;
 S.team=S.team.filter(c=>{if(c.dead&&c.held){S.bag[c.held]++;c.held=null}if(c.dead)S.grave.push({...c,hp:0,st:null,lieu:ZONES[spotOf(S.z)]?.name??ZONE.name});return!c.dead})}
// Attaques apprises entre le niveau from (exclu) et le niveau actuel
async function study(c,from){for(const[l,k]of dex(c.id).learn){if(l<=from||l>c.l||c.mv.includes(k))continue;
 if(c.mv.length<4){c.mv.push(k);c.pp.push(maxPP(c,k));save();son('attaque',780,.15);await dialog([`${dex(c.id).n} apprend ${MOVES[k].n} !`]);continue}
 const j=await learnScene(c,k);if(j!==null){const old=c.mv[j];swapMove(c,j,k);save();son('attaque',780,.15);await dialog([`${dex(c.id).n} oublie ${MOVES[old].n} et apprend ${MOVES[k].n} !`])}}}
// Remplace l'attaque j par k. Les PP des attaques mises de côté sont gardés, pour ne pas se recharger en les échangeant
function swapMove(c,j,k){(c.left??={})[c.mv[j]]=c.pp[j];c.mv[j]=k;c.pp[j]=c.left[k]??maxPP(c,k)}
// Choix de l'attaque à oublier : renvoie son rang, ou null pour ne rien changer
function learnScene(c,k){if(window.FAST)return Promise.resolve(autoLearn(c,k));return new Promise(done=>{const was=mode;mode='talk';talk=null;held=null;
 $('learnh').textContent=`${dex(c.id).n} peut apprendre ${MOVES[k].n}`;$('learnb').innerHTML=`<div class="new">${moveRow(k)}</div><p>Quelle attaque remplacer ?</p>${c.mv.map((m,j)=>`<button class="mode" data-j="${j}">${moveRow(m,c.pp[j])}</button>`).join('')}<button class="mode keep" data-j="">Garder mes attaques</button><p>Tu pourras changer d’avis depuis sa fiche.</p>`;
 $('learnb').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('learn').hidden=true;mode=was;done(b.dataset.j===''?null:+b.dataset.j)};$('learn').hidden=false;$('learn').scrollTop=0;beep(620,.12);if(KB)$('learnb').querySelector('button').focus()})}
const autoLearn=(c,k)=>{const v=q=>might(c,q),w=c.mv.map((q,j)=>[v(q)||26,j]).sort((a,b)=>a[0]-b[0])[0];return v(k)>w[0]?w[1]:null};
async function useStone(i,k){const c=S.team[i],e=EVO[c.id]?.find(e=>e.stone===k);if(!e||!S.bag[k])return;
 if(c.dep&&c.id===25&&k==='pfoudre'){son('refuse',160,.2);return sheet('bag',`${dex(c.id).n} repousse la Pierre Foudre et se colle à toi. Il refuse d’évoluer !`)}
 S.bag[k]--;await evolve(c,e.to);sheet('bag',`${dex(c.id).n} te regarde fièrement.`)}
async function fight(foes,opt){for(const c of foes){S.seen[c.id]??=1;if(c.shiny)S.shiny[c.id]??=1}
 // Nuzlocke : la première rencontre sauvage verrouille la zone, quelle que soit l'issue. Les créatures uniques ne comptent pas
 if(S.nuz&&!opt.name&&!opt.unique){opt.first=!S.zones[S.z];opt.locked=!opt.first;S.zones[S.z]=1;save()}
 // Un tirage par combat : mêmes choix, même déroulement
 DICE=dice('b/'+(opt.name||S.z));let r;try{r=await battle(foes,opt)}finally{DICE=null}if(S.nuz){if(r==='lose')S.over=true;bury();save()}
 if(r!=='lose')for(const c of[...S.team])if(c.up){const from=c.up;delete c.up;const e=evoAt(c);if(e)await evolve(c,e.to,true);await study(c,from)}
 return r}
async function challenge(i){const g=GYMS[i];
 if(S.badges.includes(i)&&S.f.ligue)return rematch(i);
 if(S.badges.includes(i))return dialog([`${g.n} : Tu portes déjà le Badge ${g.b}. Fais-lui honneur !`]);
 await dialog([`${g.n} : ${g.say}`]);
 const r=await fight(trainerTeam('arene'+i,g.team),{name:g.n,gym:1});
 if(r==='lose')return lost();if(r!=='win')return;
 S.badges.push(i);const ct=gymCT(i);S.bag.lanterne+=5;S.bag.baume+=3;const boss=i===7&&!S.f.n4;if(boss)S.f.n4=1;save();refreshNpc();
 await dialog([`${g.n} : Bien combattu. Tu l’as mérité.`]);await badgeShow(i);
 await dialog([`Tu reçois le Badge ${g.b} !`,ct,...(boss?['Giovanni : Après une telle défaite, je ne peux plus faire face à mes hommes. La Team Rocket est dissoute, à jamais.','Giovanni : Je vais reprendre l’entraînement depuis le début. Nous nous reverrons.']:[]),'Tu reçois aussi 5 Poké Balls et 3 Potions.',pay(g.team,100),...(S.badges.length===GYMS.length?['Les huit badges sont réunis ! À l’ouest de Jadielle, tous les gardes de la Route 23 te laisseront passer jusqu’à la Ligue.']:[`${S.badges.length} badge${S.badges.length>1?'s':''} sur ${GYMS.length}.`]),...rumor()])}
async function offer(n){const id=n.gift,k=n.key||'don'+id,c=dex(id).n;
 if(S.f[k])return dialog([`${n.n} : Prends bien soin de ${c}.`]);
 const team=S.team.length<6;
 if(!team&&S.box.length>=BOX_MAX)return dialog([`${n.n} : J’ai un ${c} à confier, mais tu n’as plus de place. Reviens plus tard !`]);
 (team?S.team:S.box).push(make(id,n.gl||10));S.f[k]=1;S.seen[id]=2;save();son('capture',780,.2);
 return dialog([`${n.n} : ${/^[AEÉIOUY]/.test(c)?"Cet":"Ce"} ${c} cherche quelqu’un avec qui voyager.`,`Tu reçois ${c}, niveau ${n.gl||10} !`,team?'Il rejoint ton équipe.':'Équipe complète : il t’attend dans le PC.'])}
// Personnages qui confient un objet clé
const give=(n,flag,lines,after)=>S.f[flag]?dialog([`${n.n} : ${after}`]):(S.f[flag]=1,save(),son('cle',780,.2),dialog(lines.map((l,i)=>i<lines.length-1?`${n.n} : ${l}`:l)));
const KEYS={radar:['Radar à Ombres','Montre la direction des Pokémon très rares cachés dans les hautes herbes.'],canne1:['Canne','Face à l’eau, attire surtout des Magicarpe.'],canne2:['Super Canne','Attire davantage d’espèces.'],canne3:['Méga Canne','Attire les plus belles prises.'],bon:['Bon Commande','À échanger contre un vélo, chez le vélociste d’Azuria.'],velo:['Bicyclette','Pour aller très vite, dehors.'],dome:['Fossile Dôme','À réveiller au laboratoire de Cramois’Île.'],nautile:['Fossile Nautile','À réveiller au laboratoire de Cramois’Île.'],ambre:['Vieil Ambre','À réveiller au laboratoire de Cramois’Île.'],passe:['Passe Bateau','Pour monter à bord de L’Océane, à Carmin sur Mer.'],scope:['Scope Sylphe','Révèle la vraie forme des spectres.'],flute:['Poké Flûte','Réveille les Pokémon endormis.'],cleasc:['Clé Ascenseur','Fait marcher l’ascenseur du repaire Rocket.'],cles:['Clé Secrète','Ouvre l’arène de Cramois’Île.'],cartem:['Carte Magnétique','Ouvre les portes verrouillées de la Tour Sylphe.'],charme:['Charme Irisé','Les créatures chromatiques apparaissent trois fois plus souvent.']};
const ACT={
 safari:()=>safariGate(),revive:n=>reviveTalk(n),
 ambre:n=>S.f.ambre||S.f.fos142||S.f.reviv===142?dialog([`${n.n} : Le Vieil Ambre contient de l’ADN de Pokémon. À Cramois’Île, on saurait quoi en faire.`]):give(n,'ambre',['Tu aimes les fossiles ? Regarde ce morceau d’ambre. Personne ici ne me croit, mais il renferme de l’ADN de Pokémon !','Prends-le. Fais-le examiner au laboratoire de Cramois’Île.','Tu reçois le Vieil Ambre !'],''),
 secateur:n=>give(n,'secateur',['Ooooh… ça tangue… Tu me frottes le dos ? Ah… ça va mieux. Merci, moussaillon !','Tu veux entrer dans l’arène ? Prends cette CS, elle coupe tout.','Tu reçois la CS01 · Coupe !'],'Face à un arbuste, touche le bouton d’action.'),
 fuji:n=>S.f.flute?dialog([`${n.n} : La flûte est entre de bonnes mains. Reviens nous voir quand tu veux.`]):give(n,'flute',['Tu as le cœur sur la main. Prends donc ma Poké Flûte.','Tu reçois la Poké Flûte !'],''),
 flute:n=>dialog([`${n.n} : Ma flûte ? Je l’ai offerte à M. Fuji, à Lavanville. Il la joue aux Pokémon qui n’arrivent pas à dormir. Ou à se réveiller.`]),
 multiexp:n=>{const c=Object.values(S.seen).filter(v=>v===2).length;if(S.f.mexp2)return dialog([`${n.n} : Le Multi Exp fait progresser celui qui le porte, même s’il ne se bat pas.`]);if(c<50)return dialog([`${n.n} : Attrape 50 espèces différentes, et j’aurai un Multi Exp pour toi, de la part du Professeur.`,`${n.n} : Tu en as ${c} pour l’instant.`]);S.bag.multiexp++;return give(n,'mexp2',['Cinquante espèces ! Le Professeur n’en revient pas. Voici ta récompense.','Tu reçois un Multi Exp ! Donne-le à un Pokémon depuis sa fiche.'],'')},
 vol:n=>give(n,'vol',['Tu as trouvé ma cachette ! Garde le secret, et je te donne ma plus belle CS.','Ouvre la carte, touche une ville que tu connais, et envole-toi.','Tu reçois la CS02 · Vol !'],'Le vent est bon, aujourd’hui. Ouvre ta carte !'),
 flash:n=>{const c=Object.values(S.seen).filter(v=>v===2).length;return S.f.flash||c>=10?give(n,'flash',['Dix espèces attrapées, déjà ? Le Professeur va être ravi !','Voici de sa part une CS qui éclaire les grottes les plus sombres.','Tu reçois la CS05 · Flash !'],'La Cave Taupiqueur, juste à l’est, est plongée dans le noir. Essaie Flash !'):dialog([`${n.n} : Je suis l’assistant du Prof. Chen. Attrape 10 espèces différentes, et j’aurai une CS pour toi.`,`${n.n} : Tu en as ${c} pour l’instant.`])},
 planche:async n=>{const strong=()=>give(n,'force',['Tiens, prends aussi celle-ci. Elle déplace les gros rochers : sans elle, impossible de franchir la Route Victoire.','Tu reçois la CS04 · Force !'],'Au sud de Parmanie, le chenal mène à l’île volcanique.');if(S.f.surf)return strong();await give(n,'surf',['Tu as traversé tout le Parc pour me voir ? Voilà qui mérite une récompense.','Prends cette CS. Avance vers l’eau, et tu partiras en mer.','Tu reçois la CS03 · Surf !'],'Au sud de Parmanie, le chenal mène à l’île volcanique.');await strong()},
 collection:async n=>{if(!S.f.collection){S.f.collection=1;S.bag.lanterne+=10;save();son('cle',780,.2);await dialog([`${n.n} : Salut ! Moi, c’est Léo. Je collectionne les Pokémon les plus rares.`,`${n.n} : On dit que trois oiseaux légendaires se cachent : dans la Centrale, aux Îles Écume et au sommet du Mont Sélénite.`,`${n.n} : Et dans la Caverne Azurée, sur la Route 4, il y aurait un Pokémon… sans pareil.`,'Tu reçois 10 Poké Balls !'])}
  if(!S.f.passe)return give(n,'passe',['On m’a invité sur L’Océane, à Carmin sur Mer. Les soirées mondaines, très peu pour moi. Vas-y à ma place !','Tu reçois le Passe Bateau !'],'');
  return dialog([`${n.n} : Mon Pokédex compte 151 cases. Et le tien ?`])},
 dojo:async n=>{const has=[106,107].filter(i=>S.f['don'+i]);if(has.length===2)return dialog([`${n.n} : Continue de t’entraîner. Le calme d’abord.`]);
  if(has.length)return S.f.ligue?offer({...n,gift:213-has[0],gl:30}):dialog([`${n.n} : Tu as fait ton choix. Deviens maître de la Ligue, et je te confierai aussi l’autre.`]);
  if(!S.f.dojo){await dialog([`${n.n} : Tu veux apprendre ? Tiens-moi tête.`]);const r=await fight(trainerTeam('dojo',[[106,37],[107,37]]),{name:n.n});if(r==='lose')return lost();if(r!=='win')return;S.f.dojo=1;await dialog([pay([[107,37]],60)])}
  const id=await ask(`${n.n} : Tu as gagné mon respect. Lequel veux-tu emmener ?`,[[dex(106).n,106],[dex(107).n,107],['Je réfléchis',0]]);
  return id?offer({...n,gift:id,gl:30}):dialog([`${n.n} : Prends ton temps. Je ne bouge pas d’ici.`])}
};
// Créature unique posée sur la carte. Vaincue, une créature endormie libère le passage ; les autres reviennent
async function wake(o){const c=dex(o.sp).n;
 if(o.ghost&&!S.f.scope)return dialog(['Un spectre se dresse devant toi… « Va-t’en… Va-t’en d’ici… »','Tes Pokémon tremblent. Impossible de voir ce que c’est. Il faudrait un appareil spécial, un Scope Sylphe.']);
 if(o.ghost)await dialog(['Le Scope Sylphe révèle l’identité du spectre !']);
 if(o.sleep&&!S.f.flute)return dialog([`${c} dort profondément et bloque tout le passage.`,'Il faudrait de la musique pour le réveiller.']);
 await dialog(o.trap?['Tu ramasses la Ball…',`Elle ouvre un œil ! C’est ${c} !`]:o.sleep?['Tu joues un air de flûte…',`${c} se réveille, de très mauvaise humeur !`]:[`${c} te fixe sans bouger…`]);if(LEGENDS.includes(o.sp))await legendScene(o.sp);
 const foe=make(o.sp,o.l,true),r=await fight([foe],{lieu:ZONE.kind==='cave'?'grotte':ZONE.kind==='sea'?'eau':'herbe',arrive:'se dresse devant toi',unique:1});if(r==='lose')return lost();
 if(r==='catch'||r==='win'&&(o.sleep&&!o.si||o.ghost||o.trap)){S.f[o.id]=1;save();if(o.ghost)await dialog(['L’esprit de la mère Ossatueur s’apaise. Il s’élève et disparaît.']);if(o.sleep&&r==='win')await dialog([`${c} s’éloigne en bâillant. La voie est libre.`])}
 else if(r==='win')await dialog([`${c} disparaît. Il reviendra sûrement ici.`])}
// Ligue : cinq combats d'affilée, la progression repart de zéro si on sort ou si on perd
async function league(n){const m=LIGUE[n.l4],last=n.l4===LIGUE.length-1;
 await dialog([`${m.n} : ${leagueWins()?MASTERS[n.l4].say:m.say}`]);const foes=leagueTeam(n.l4),top=[[0,Math.max(...foes.map(c=>c.l))]],r=await fight(foes,{name:m.n,gym:1});if(r==='lose')return lost();if(r!=='win')return;
 S.run=n.l4+1;NPC=NPC.filter(q=>q!==n);openDoors();repaint();save();son('quete',880,.3);
 if(!last)return dialog([`${m.n} : Bien joué. La porte suivante t’attend.`,pay(top,60)]);
 const news=crown();S.team.forEach(heal);S.run=0;refreshNpc();await dialog([`${m.n} : ${S.f.lw>1?'Encore battu ! Je vais finir par y prendre goût. À la prochaine, maître de la Ligue.':'Battu… Alors c’est toi, le maître de la Ligue. Suis-moi, il y a une salle que tu dois voir.'}`,pay(top,150)]);
 travel({z:'pantheon',x:5,y:11,d:1});await ceremony(['Toute ton équipe est soignée.',...news]);travel({z:'plateau',x:12,y:11,d:0})}
let toast=0;
// En marchant dans le monde : change de région sans rien recharger, et affiche son nom
function cross(){if(bg!==null)return;const z=regionAt(S.x,S.y);if(z===S.z)return;if(mv)goingIn(S.z,z,mv.x,mv.y);S.z=z;ZONE=ZONES[z];ZONE.id=z;homeRocks();toast=performance.now()}
function travel(e){const from=ZONE?.kind;if(e.z==='ligue')S.run=0;held=null;mv=null;SPIN=null;pad.dataset.d='';goingIn(S.z,e.z,S.x,S.y);loadZone(e.z);const[x,y]=toWorld(e.z,e.x,e.y);Object.assign(S,{z:e.z,x,y,d:e.d,fx:x,fy:y});calm=3;toast=performance.now();if(!e.mute)doorSound(from,ZONE.kind);if(!['town','route','sea'].includes(from)&&openAir())leftBy();save()}
// Pose de pêche : heure du lancer, 0 sinon
let FISHING=0;
async function fish(){const own=ROD.filter(([t,f])=>S.f[f]);if(!own.length)return dialog(['L’eau est calme. Avec une canne à pêche, on pourrait attraper quelque chose.','On dit qu’un maître pêcheur en donne une, à Carmin sur Mer.']);
 const t=own.length>1?await ask('Quelle canne lancer ?',[...own.map(([t,,n])=>[n,t]).reverse(),['Aucune',0]]):own[0][0];if(!t)return;son('peche',300,.1);FISHING=performance.now();await dialog(['Tu lances ta ligne…']);const c=dice('ligne/'+t)()<.3?null:rollWild(t);if(!c)await dialog(['Rien ne mord cette fois.']);else if(!window.FAST)await dialog(['Oh ! Ça mord !']);FISHING=0;if(!c)return;
 if(await fight([c],{lieu:'peche',safari:inPark()&&!!S.saf})==='lose')await lost();if(S.saf&&S.saf.b<=0)await safariOut(['Tu as utilisé toutes tes Safari Balls.'])}
async function lost(){if(S.nuz)return gameOver();S.team.forEach(heal);const h=S.heal;await passage('defaite',()=>travel({...(h||{z:'village',x:18,y:17,d:3}),mute:1}));const fee=Math.floor(S.money*.1);S.money-=fee;save();await dialog(['Tout s’assombrit…',...(fee?[`Dans la panique, tu perds ${coins(fee)}.`]:[]),`${h?'Soigneuse':'Prof. Chen'} : Doucement. Ton équipe est soignée, repose-toi un peu.`])}
let calm=0,FLOWED=false; // FLOWED : on vient d'être emporté par un courant
// Étages hantés de la Tour Pokémon : on y rencontre des spectres partout, mais seulement avec le Scope Sylphe
const haunted=()=>S.z.startsWith('tourpk')&&!!WILD[S.z]&&!!S.f.scope;
async function step(){if(FLOWED){FLOWED=false;if(!S.f.vuflot){S.f.vuflot=1;save();await dialog(['Le courant est trop fort, il te ramène au bord !','Un courant se bouche : en bas, des rochers et des trous attendent peut-être quelque chose.'])}}const dark=darkTalk();if(dark)await dark;const egg=eggStep();if(egg)await egg;if(repStep())await dialog(['La Repousse ne fait plus effet.']);if(ZONE.kind==='town'&&outdoor(S.z))(S.vis??={village:1})[S.z]=1;saveSoon();const c=map[S.y][S.x],sea=c==='w';if((S.saf||S.z==='parc')&&await safariStep())return;const foe=spotter();if(foe)return defy(foe);const riv=rivalHere();if(riv&&runway())return meet(riv);const hit=herdHit();if(hit)return wildFight(hit.c,c,hit.how);const hint=shadeHint();if(hint)return hint;if(!sea&&!MEET.includes(c)&&!haunted()||calm-->0||dice('pas')()>(sea?.06:c==='c'||c==='i'?.08:c==='h'&&roamOn()?.02:.13))return;
 const w=rollWild(sea?'water':'land');if(!w||repels(w)||c==='h'&&roamOn()&&shadeSort(w))return;return wildFight(w,c)}
// Rencontre sauvage sur une case c
async function wildFight(w,c,how={}){calm=4;if(await fight([w],{lieu:{c:'grotte',i:'grotte',e:'eau',w:'eau'}[c]||'herbe',safari:inPark()&&!!S.saf,...how})==='lose')await lost();if(S.saf&&S.saf.b<=0)await safariOut(['Tu as utilisé toutes tes Safari Balls.'])}

function tick(t){const dt=Math.min(50,t-last);last=t;if(mode==='world')S.t+=dt*boost()/1000;if(mode!=='title'&&!document.hidden)S.play=(S.play||0)+dt;skyTick(t);seasonTick();if(mode==='world')herdTick(t);
 for(let i=boost();i--;)walkTick(dt,t);
 draw(t);requestAnimationFrame(tick)}
// En vitesse ×5, un appui bref n'avance que d'une case : il faut maintenir pour filer
// Une fois lancé, on change de direction sans pause, même si le pouce passe un instant par le centre du joystick
let press0=0,dir0=null,walked=false,free0=-1e9,cruise=false;
function walkTick(dt,t){if(held!==dir0){if(held===null){cruise=walked&&t-press0>=180;free0=t}else if(dir0===null){if(!cruise||t-free0>350)press0=t}else if(walked&&press0>t-180)press0=t-180;dir0=held;walked=false}
 if(mode==='world'){let rest=0;const pas=m=>(m.glide?80:biking()?95:run||ZONE.fast?125:215)*(m.jump?1.7:1),go=(x,y,o)=>{mv={x:S.x,y:S.y,fx:S.fx,fy:S.fy,t:0,...o};mv.t=Math.min(.9,rest/pas(mv));S.fx=S.x;S.fy=S.y;S.x=x;S.y=y}; // rest : temps en trop à la fin d'un pas, rendu au suivant pour une vitesse constante
  if(mv){mv.t+=dt/pas(mv);if(mv.t>=1){rest=(mv.t-1)*pas(mv);mv=null;const f=floorAt(S.x,S.y);if(f>=0){if(SPIN===null){son('fuite',500,.12);if(ZONE.flow)FLOWED=true}SPIN=f}else if(f===-1)SPIN=null;const[a,b]=SPIN===null?[0,0]:DIR[SPIN];if(SPIN!==null&&!blocked(S.x+a,S.y+b)){S.d=[2,3,1,0][S.d];go(S.x+a,S.y+b,{glide:1})}else{SPIN=null;step()}}}
  if(!mv&&held!==null&&mode==='world'&&!(S.turbo&&walked&&t-press0<180)){walked=true;S.d=held;const[a,b]=DIR[held],x=S.x+a,y=S.y+b;const e=exitAt(x,y);const walkTo=(x,y,jump)=>{go(x,y,{jump});cross();if(jump)son('saut',520,.08)};
   if(e)enterBy(e,x,y);else if(!S.team.length&&!blocked(x,y)&&tooSoon(x,y))warnAlone();else if(map[y]?.[x]==='l'&&!held&&!blocked(x,y+1))walkTo(x,y+1,1);else if(!blocked(x,y)||thingAt(x,y)?.k==='rock'&&pushRock(thingAt(x,y),held)&&!blocked(x,y))walkTo(x,y);else thud()}}}
// under : hauteur, en pixels du jeu, recouverte par les commandes en portrait. Le héros est au centre de l'écran ; en bas de carte, on défile assez pour qu'il ne passe pas sous les commandes
let under=0;
// Largeur vue sur la carte, en pixels du jeu (32 par case). Les combats gardent la vue rapprochée
const VIEWS=[['proche',320,384],['normale',400,480],['large',480,576]],viewW=w=>document.body.classList.contains('fight')?orient.land?340:w>460?384:320:orient.land?Math.round(VIEWS[S?.view??1][1]*w/Math.max(300,$('screen').offsetHeight)):VIEWS[S?.view??1][w>460?2:1]; // en paysage, même échelle qu'en portrait : on voit plus large, pas plus gros
// Le canvas garde un nombre entier de pixels d'écran par pixel du jeu quand c'est possible, pour que tous les sprites restent nets
function size(){const box=$('screen'),d=$('deck'),W=box.offsetWidth,H=box.offsetHeight;if(!W)return;const want=viewW(W),dpr=devicePixelRatio||1,n=Math.max(1,Math.round(W*dpr/want)),snap=Math.abs(W*dpr/n-want)/want<=.16,px=snap?n/dpr:W/want,w=Math.ceil(W/px-.01),h=Math.max(160,Math.ceil(H/px-.01));
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}cv.style.width=w*px+'px';cv.style.height=h*px+'px';
 under=!orient.land&&!document.body.classList.contains('fight')&&d.offsetHeight?Math.max(0,Math.round((box.offsetTop+H-d.offsetTop-24)/px)):0;if(S&&map)draw(last)}
function draw(t){spinHero();drawWorld(t);if(PASS)drawPass(cx,cv.width,cv.height)}
function drawWorld(t){if(mode==='title'&&!$('title').hidden)return; // l'illustration animée couvre tout (accueil.js)
 const W=cv.width,H=cv.height;cx.imageSmoothingEnabled=false;
 if(B&&(document.body.classList.contains('fight'))){drawBattle(cx,W,H,t);return}
 const p=mv?mv.t:1,L=(a,b)=>a+(b-a)*p,px=Math.round(L(mv?mv.x:S.x,S.x)*T),py=Math.round(L(mv?mv.y:S.y,S.y)*T); // pixels entiers : le héros et la caméra avancent ensemble, sans trembler
 const fx=L(mv?mv.fx:S.fx,S.fx)*T,fy=L(mv?mv.fy:S.fy,S.fy)*T;const V=H-(mode==='title'?0:under);let X=px+16-W/2,Y=py+8-H/2; // +8 : milieu du corps, plus haut que la case
 if(mode==='title')X+=Math.sin(t/5000)*20;
 const fit=(v,m,s)=>Math.round(m<s?(m-s)/2:Math.max(0,Math.min(m-s,v)));X=fit(X,MW*T,W);Y=fit(Y,MH*T,V);if(MH*T<V)Y=Math.max(Math.round((MH*T-H)/2),MH*T-V); // carte plus petite que l'écran : centrée, sans passer sous les commandes
 cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#241f3a';cx.fillRect(0,0,W,H);cx.setTransform(1,0,0,1,-X,-Y);drawGround(cx,X,Y,W,H);treadWorld(t);
 const x0=Math.floor(X/T),x1=(X+W)/T|0,y0=Math.floor(Y/T),y1=(Y+H)/T|0,f=(t/260|0)%4,E=[];
 for(let j=y0;j<=y1+2;j++)for(let i=Math.max(0,x0-1);i<=x1+1;i++){const c=map[j]?.[i];
  if(c==='w'||c==='d'){if(!tile(cx,'water',i*T,j*T+T,T,1,t))cx.drawImage(WATER[(f+i+j)%4],i*T,j*T);if(ZONE.flow&&inFlow(i,j)&&!ZONE.flow.calm()){cx.fillStyle='rgba(255,255,255,.75)';for(let n=0;n<3;n++)cx.fillRect(i*T+5+n*10,j*T+(t/9+n*13+i*7)%T|0,2,9)}if(c==='w'&&seaRock(i,j))tile(cx,'seaRock',i*T,j*T+T,T,1,t+i*400);const fo=1+(f%2);cx.fillStyle='#e6f7ee';const sh=tileOK('shore');if(!sh&&map[j][i-1]==='s')cx.fillRect(i*T,j*T,fo+2,T);if(!sh&&map[j-1]?.[i]==='s')cx.fillRect(i*T,j*T,T,fo+2);if(map[j][i-1]&&'gfpt'.includes(map[j][i-1])&&!inBuild(i-1,j))cx.fillRect(i*T,j*T,3,T)}
  if(c==='s')shoreTile(cx,i,j,t);
  if(c==='e'&&tile(cx,'water',i*T,j*T+T,T,1,t)){cx.fillStyle='rgba(214,240,255,.38)';cx.fillRect(i*T,j*T,T,T)} // haut-fond
  if(c==='f')tile(cx,'flowers',i*T,j*T+T,T,1,t);
  if(c==='k'){const k=rockTile(zoneOf(i,j));if(tileOK(k))E.push([j*T+T,()=>tile(cx,k,i*T,j*T+T)])}
  if(c==='y')E.push([j*T+T,()=>hedge(cx,i,j)||cx.drawImage(snowArt(PINE[(i*3+j)%2]),i*T-4,j*T-28)]);
  if(c==='d'&&!tile(cx,dockTile(i,j),i*T,j*T+T)){cx.fillStyle='#5d4334';cx.fillRect(i*T,j*T,T,T);for(let n=0;n<4;n++){cx.fillStyle=n%2?'#a57f5c':'#b98f68';cx.fillRect(i*T,j*T+n*8,T,7)}}
  if(c==='h'&&tile(cx,'tallGrass',i*T,j*T+T))E.push([j*T+T+.5,()=>grassFront(cx,i,j,t,()=>tile(cx,'tallGrass',i*T,j*T+T,T,.4))]); // le bas repasse devant les pieds
  else if(c==='h'){const h=HEATH[(i+j)%3],w=Math.sin(t/700+i)>.6?1:0;cx.drawImage(h,i*T+w,j*T-2);E.push([j*T+T+.5,()=>cx.drawImage(h,0,20,T,16,i*T+w,j*T+18,T,16)])}}
 const seen=(o,m=1)=>o.x+(o.w||1)+m>=x0&&o.x-m<=x1&&o.y+(o.h||1)>=y0&&o.y<=y1+7; // seulement ce qui peut être à l'écran
 for(let r=Math.max(0,y0);r<=y1+2&&r<MH;r++)for(const[i,j,w,k]of TREES[r])if(i+w>=x0&&i<=x1+1)E.push([j*T+T,()=>tile(cx,k,i*T,j*T+T,w*T)||cx.drawImage(snowArt(PINE[(i*3+j)%2]),i*T-4,j*T-28)]);
 const sh=(a,b)=>{cx.fillStyle='rgba(30,40,50,.25)';cx.beginPath();cx.ellipse(a+16,b+28,10,4,0,0,7);cx.fill()};
 for(const b of BUILD)if(seen(b,b.k==='big'?7:0))E.push([(b.y+b.h)*T,()=>tile(cx,buildingTile(b),b.x*T,(b.y+b.h)*T,b.w*T)?0:b.k==='gym'?cx.drawImage(snowArt(GYMPIC[b.col]),b.x*T+(b.w*T-160)/2,(b.y+b.h)*T-190):b.k==='ship'?cx.drawImage(SHIP,b.x*T,b.y*T-18):b.k==='big'?cx.drawImage(snowArt(bigArt(b.w,b.h,b.art)),b.x*T,b.y*T-16):b.k==='lab'?cx.drawImage(snowArt(LAB),(b.door[0]-2)*T,(b.y+b.h)*T-208):cx.drawImage(snowArt(HOUSE[b.c]),(b.door[0]-2)*T,(b.y+b.h)*T-128)]);
 for(const[i,j,d]of POSTS){if(!seen({x:i,y:j},3))continue;for(const k of[-1,2]){const X=(d==='v'?i+k:i)*T,Y=(d==='v'?j:j+k)*T;E.push([Y+T,()=>{cx.fillStyle='#2b2838';cx.fillRect(X+1,Y-22,30,52);cx.fillStyle='#e8e2d2';cx.fillRect(X+4,Y-10,24,37);cx.fillStyle='#4f6fa8';cx.fillRect(X-1,Y-26,34,14);cx.fillStyle='#8fd0e8';cx.fillRect(X+9,Y-4,14,12)}])}
  if(d==='v')E.push([j*T+T+.4,()=>{cx.fillStyle='#2b2838';cx.fillRect(i*T-4,j*T-42,T*2+8,18);cx.fillStyle='#4f6fa8';cx.fillRect(i*T-4,j*T-40,T*2+8,13);cx.fillStyle='#ffdc6a';cx.fillRect(i*T+T-10,j*T-37,20,7)}])}
 for(const o of THING)if(!seen(o))continue;else if(o.k==='starter'){if(S.f.start!==o.i+1)E.push([o.y*T+T+.5,()=>{if(!picOK())cx.drawImage(BOX,o.x*T,o.y*T);const Y=o.y*T-(picOK()?12:14)+(S.f.start?0:Math.max(0,Math.sin(t/260-o.i*.9))*-3|0);tile(cx,'ball',o.x*T,Y+T)||cx.drawImage(STARTBALL,o.x*T+6,Y+8)}])}else if(o.k==='barrier'&&!taken(o))E.push([o.y*T+T,()=>{for(let n=0;n<8;n++){cx.fillStyle=n%2?'#fff3d9':'#d8483d';cx.fillRect(o.x*T+n*8,o.y*T+10,8,9)}cx.fillStyle='#2b2838';cx.fillRect(o.x*T,o.y*T+19,T*2,2);cx.fillRect(o.x*T,o.y*T+6,5,22);cx.fillRect(o.x*T+T*2-5,o.y*T+6,5,22)}]);
  else if(o.trap){if(!taken(o))E.push([o.y*T+T,()=>tile(cx,'ball',o.x*T,o.y*T+T)||cx.drawImage(CHEST[0],o.x*T,o.y*T)])}
  else if(o.k==='boss'&&!taken(o))E.push([o.y*T+T,()=>{cx.fillStyle='rgba(30,40,50,.25)';cx.beginPath();cx.ellipse(o.x*T+T,o.y*T+27,26,7,0,0,7);cx.fill();if(o.ghost&&!S.f.scope)return void drawGhost(cx,o.x*T,o.y*T,t);if(!drawWild(cx,o,t))cx.drawImage(creature(o.sp,false),o.x*T,o.y*T-34+(o.sleep?0:Math.sin(t/400)*2|0),64,64)}]);
 for(const o of THING)if(seen(o)&&!taken(o)&&!['barrier','boss','starter','rock','hole'].includes(o.k)&&!(o.hid&&picOK()))E.push([o.y*T+T+(o.k==='chest'?.6:0),()=>o.art?cx.drawImage(o.art,o.x*T,o.y*T):o.k==='fossil'?cx.drawImage(FOSSIL[o.fos],o.x*T,o.y*T):tile(cx,o.pic||(o.k==='sign'?'sign':'ball'),o.x*T,o.y*T+T,(o.w||1)*T)||cx.drawImage(o.k==='deco'||o.k==='cut'?BOX:o.k==='sign'?SIGN:CHEST[0],o.x*T,o.y*T)]); // objets devant les hautes herbes
 for(const o of THING)if((o.k==='rock'||o.k==='hole')&&seen(o)&&!taken(o))o.k==='hole'?cx.drawImage(o.sw?plateArt:holeArt,o.x*T,o.y*T):E.push([o.y*T+T,()=>drawRock(cx,o)]);
 for(const n of NPC)if(seen(n)){let nx=n.x*T,ny=n.y*T,step=0;const m=n.from;if(m){const q=m.ms?(performance.now()-m.t)/m.ms:1;if(q>=1)n.from=null;else{nx=((m.x+(n.x-m.x)*q)*T)|0;ny=((m.y+(n.y-m.y)*q)*T)|0;step=[1,0,2,0][(t/95|0)%4]}}
  E.push([ny+T,()=>{sh(nx,ny);if(n.k==='bete')return drawPet(cx,n,nx,ny,performance.now());drawPerson(cx,n,n.d,step,nx,ny);if(n.alert){const u=Math.min(1,(performance.now()-n.alert)/120),Y=ny-44-u*6|0;cx.fillStyle='#241f3a';cx.fillRect(nx+5,Y,22,26);cx.fillStyle='#fff3d9';cx.fillRect(nx+7,Y+2,18,22);cx.fillStyle='#d8483d';cx.fillRect(nx+14,Y+5,4,10);cx.fillRect(nx+14,Y+17,4,4)}
   const q=!n.alert&&questMark(n);if(q){const Y=ny-40+(Math.sin(t/260)*2|0);cx.fillStyle='#241f3a';cx.fillRect(nx+7,Y,18,20);cx.fillStyle=q==='!'?'#ffdc6a':'#a9dcc4';cx.fillRect(nx+9,Y+2,14,16);cx.fillStyle='#241f3a';if(q==='!'){cx.fillRect(nx+14,Y+4,4,7);cx.fillRect(nx+14,Y+13,4,3)}else{cx.fillRect(nx+12,Y+4,8,3);cx.fillRect(nx+17,Y+6,3,4);cx.fillRect(nx+14,Y+8,4,3);cx.fillRect(nx+14,Y+13,4,3)}}}])}
 if(mode!=='title'){const fr=mv?[0,1,0,2][(mv.t*2+(S.x+S.y)%2*2|0)%4]:0,ld=S.team[0];
  const up=mv?.jump?Math.sin(mv.t*Math.PI)*18|0:0,sea=map[S.y]?.[S.x]==='w';
  const h=HEROES[S.hero],posed=!!h&&!!SHEET[h.img],ride=biking()||!!ZONE.fast&&!!S.f.velo&&bg===null&&!sea,pose=!posed?null:FISHING?'peche':sea?'surf':ride?'velo':null;
  if(!FLYING)E.push([py+T+.2,()=>{if(sea&&!posed){cx.fillStyle='rgba(230,247,238,.8)';cx.beginPath();cx.ellipse(px+16,py+28,20+Math.sin(t/200),8,0,0,7);cx.fill();cx.fillStyle='#8d6549';cx.beginPath();cx.ellipse(px+16,py+26,15,6,0,0,7);cx.fill();cx.fillStyle='#ffdc6a';cx.beginPath();cx.ellipse(px+16,py+24,14,5,0,0,7);cx.fill()}else if(!sea)sh(px,py);const by=FISHING?Math.min(3,(performance.now()-FISHING)/110|0):sea?(t/420|0)%2:fr;drawPerson(cx,{k:S.hero},S.d,pose||!sea?by:0,px|0,(py|0)-up-(sea&&!pose?3:0)+(pose==='surf'?4:0),!!mv&&(run||!!ZONE.fast)&&!sea,pose)}]);
  else E.push([1e9,()=>drawBird(px,py)]);
  if(ld&&!sea&&!ride&&!FLYING&&map[S.fy]?.[S.fx]!=='w')
  E.push([fy+T+.1,()=>{sh(fx,fy);if(drawTail(cx,ld.id,fx|0,fy|0,t,!!mv))return;const up=S.y<S.fy&&S.d===1,step=(t/(mv?160:420)|0)%2,icon=monster(ld.id,step?'bag':'dex'),hop=icon?0:Math.abs(Math.sin(mv?mv.t*6.28:t/500))*(mv?4:1.5)|0,s=icon||creature(ld.id,up,ld.shiny);cx.save();cx.translate((fx|0)+16,(fy|0)-6-hop);if(S.x>S.fx&&!up)cx.scale(-1,1);icon?cx.drawImage(s,-16,4):cx.drawImage(s,-17,0,34,34);cx.restore()}])}
 E.push([-1e9,()=>drawTracks(cx,t)]);drawHall(cx,E,t);drawHerd(cx,E);drawDoor(cx,E);
 E.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());drawDust(cx);drawBlades(cx,t);HEROAT=[px+16-X,py+14-Y];cx.setTransform(1,0,0,1,0,0);drawTint(cx,W,H);if(ZONE.dark&&mode!=='title')drawDark(cx,W,H,px+16-X,py+8-Y,t);
 if(bg===null&&nightness()>0){cx.setTransform(1,0,0,1,-X,-Y);const L=[[px+16,py+10,74,.3]];for(const b of BUILD)if(seen(b,3)){const a=b.door[0]*T+16,c=b.door[1]*T+6;L.push([a,c,64,.75]);if(b.w>=6)L.push([a-b.w*9,c-34,46,.45],[a+b.w*9,c-34,46,.45])}for(const[i,j]of POSTS)if(seen({x:i,y:j},3))L.push([i*T+T,j*T-6,56,.6]);drawLights(cx,L,t);cx.setTransform(1,0,0,1,0,0)}
 if(bg===null||openAir()){drawPetals(cx,W,H,t,X,Y);drawWeather(cx,W,H,t,X,Y)}
 if(B?.trans)drawTrans(cx,W,H);else if(B&&B.wipe<1){cx.fillStyle='#241f3a';for(let i=0;i<9;i++){const w=W*(1-B.wipe);cx.fillRect(i%2?W-w:0,i*H/9,w,H/9+1)}}}

// Menu
// Badge gagné en couleur, sinon grisé
const medal=(g,on)=>badgeURL(GYMS.indexOf(g))?`<span class="medal${on?'':' off'}"><img alt="" src="${badgeURL(GYMS.indexOf(g))}"></span>`:`<svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true" style="flex:none;opacity:${on?1:.3}"><path d="M26 3 46 15v22L26 49 6 37V15z" fill="${on?g.c:'#a89f8c'}" stroke="#241f3a" stroke-width="3"/><path d="M26 14 37 26 26 38 15 26z" fill="#fff3d9"/></svg>`;
function menu(tab='team'){if(mode!=='world'||mv)return;mode='menu';held=null;sfx('ouvre');$('sheet').hidden=false;sheet(tab)}
function closeMenu(){sfx('ferme');$('sheet').hidden=true;mode='world';save()}
const known=id=>S.full?2:S.seen[id]; // carnet complété depuis les options : la vraie progression reste dans S.seen
const bar=(v,max,c='#35948a')=>`<i class="bar"><i style="width:${Math.min(100,100*v/max)}%;background:${c}"></i></i>`;
// Fin du défi Nuzlocke : récapitulatif, puis nouvelle partie
function gameOver(){S.over=true;save();mode='over';held=null;talk=null;$('msg').hidden=true;$('sheet').hidden=true;$('title').hidden=true;
 const fallen=[...S.grave,...S.team.filter(c=>c.dead||c.hp<=0)],n=S.badges.length,caught=Object.values(S.seen).filter(v=>v===2).length;
 $('overb').innerHTML=`<p>Toute ton équipe est tombée. Lieu : <b>${ZONES[spotOf(S.z)]?.name??ZONE.name}</b>.</p><h3>${n} badge${n>1?'s':''} sur ${GYMS.length}</h3><div class="medals">${GYMS.map((g,i)=>`<span>${medal(g,S.badges.includes(i))}<small>${g.b}</small></span>`).join('')}</div>
  <h3>Ton parcours</h3><p>${caught} espèce${caught>1?'s':''} apprivoisée${caught>1?'s':''}, ${fallen.length} créature${fallen.length>1?'s':''} tombée${fallen.length>1?'s':''}${S.f.ligue?', Ligue vaincue':''}.</p><p>${fallen.map(c=>`${label(c)} (niv. ${c.l})`).join(', ')}</p>`;
 $('over').hidden=false;$('overb').scrollTop=0;beep(150,.6);if(KB)$('again').focus()}
$('again').onclick=()=>newGame();
// Passe à la partie s dans l'emplacement n. over : elle remplace celle qui s'y trouve, gardée de côté
function resume(s,n,over){if(mode!=='title')save();if(over)store(l=>{const now=l.getItem(slotKey(n));if(now){l.setItem(OLD,now);l.setItem(OLD+'-n',n)}});
 setSlot(n);HAS=true;closeSlots();S=s;place();$('code').hidden=$('title').hidden=$('sheet').hidden=$('over').hidden=true;mv=null;held=null;mode='world';document.activeElement?.blur();save();beep(780,.2);if(S.over)gameOver()}
// Prépare la carte de la partie S, et revient au village si la position n'est plus valable
// Position devenue impossible (carte modifiée) : la case libre la plus proche, dans la même zone
function unstick(){if(!outdoor(S.z))return;for(let r=1;r<20;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const x=S.x+a,y=S.y+b;if(Math.max(Math.abs(a),Math.abs(b))===r&&map[y]?.[x]&&'gpsd'.includes(map[y][x])&&regionAt(x,y)===S.z&&!blocked(x,y))return Object.assign(S,{x,y,fx:x,fy:y})}}
function place(){loadZone(S.z);if(S.nuz)bury();if(blocked(S.x,S.y))unstick();if(blocked(S.x,S.y)){loadZone('village');Object.assign(S,HOMEPOS)}else if(bg===null){S.z=regionAt(S.x,S.y);ZONE=ZONES[S.z];ZONE.id=S.z}}
async function codePanel(importing){const box=$('codet'),msg=$('codem'),go=$('codego'),tell=t=>msg.textContent=t;$('codeh').textContent=importing?'Restaurer une partie':'Ton code de sauvegarde';box.readOnly=!importing;box.value='';box.placeholder=importing?'Colle ton code ici':'';let ready=null;
 const idle=()=>{ready=null;go.textContent=importing?'Vérifier le code':'Copier le code'};idle();tell(importing?'Colle le code en entier, il commence par PV.':'Garde-le dans une note ou envoie-le-toi. Il contient '+(others().length?`tes ${others().length+1} parties telles qu’elles sont`:'ta partie telle qu’elle est')+' maintenant.');
 $('codep').hidden=!importing||!navigator.clipboard?.readText;$('code').hidden=false;box.oninput=idle;$('codex').onclick=()=>$('code').hidden=true;
 $('codep').onclick=async()=>{try{box.value=await navigator.clipboard.readText();idle();tell('Code collé. Vérifie-le avant de continuer.')}catch{tell('Collage refusé par le navigateur. Appuie longuement dans la case, puis choisis Coller.')}};
 go.onclick=async()=>{if(!importing){try{await navigator.clipboard.writeText(box.value);tell('Code copié !')}catch{box.focus();box.select();tell('Copie automatique impossible. Le code est sélectionné : copie-le à la main.')}return}
  if(ready){const n=freeSlot(),[s,...rest]=ready;if(mode==='title'){$('code').hidden=true;await titleBurst()}resume(s,n||SLOT,!n);for(const r of rest){const k=freeSlot();if(k)store(l=>l.setItem(slotKey(k),JSON.stringify(r)))}return}
  try{const all=await readAll(box.value),s=all[0],room=SLOTS.filter(n=>!store(l=>l.getItem(slotKey(n)))).length;ready=all;const n=s.badges.length,m=s.team.length+s.box.length;go.textContent=all.length>1?'Reprendre ces parties':'Reprendre cette partie';tell(`${all.length>1?`${all.length} parties trouvées${room<all.length?`, mais il n’y a de la place que pour ${Math.max(1,room)}`:''}. La première : `:'Partie trouvée : '}`+`${ZONES[spotOf(s.z)]?.name??ZONES[s.z].name}, ${n} badge${n>1?'s':''}, ${m} créature${m>1?'s':''}, niveau maximum ${Math.max(0,...s.team.map(c=>c.l))}. ${freeSlot()?`Elle ira dans l’emplacement ${freeSlot()}, sans toucher aux autres.`:`Les trois emplacements sont pris : elle remplacera la partie ${SLOT}.`}`)}catch(e){idle();tell(e.plain?e.message:'Ce code est illisible.')}};
 if(!importing){box.value=await exportAll()}else if(KB)box.focus()}
$('restore').onclick=()=>codePanel(true);$('load').onclick=()=>{sfx('ouvre');slotPanel()};$('slotx').onclick=()=>{sfx('ferme');closeSlots()};$('slotl').onclick=slotClick;
$('stored').onclick=storeClick;
function closeStore(){$('store').hidden=true;mode='world';save()}$('storex').onclick=closeStore;
// Nouvelle partie : l'ancienne n'est effacée qu'une fois tous les choix faits
async function newGame(n=SLOT){const{snd,music,vsnd,vmus,sky,hud,quick,shift,fine,view=1,season='auto'}=S;await profIntro();const hero=await pickHero(),m=await pickModes(S);if(n!==SLOT)save();S=Object.assign(fresh(),{hero,view,season,snd,music,vsnd,vmus,sky,hud,quick,shift,fine,...m});setSlot(n);HAS=true;loadZone(S.z);$('over').hidden=true;closeMenu();intro()}
sliders($('modeb'),()=>picking,()=>picking.changed());sliders($('body'),()=>S,applySlide);sliders($('bopt'),()=>S,applySlide);volumes($('body'));volumes($('bopt'));
// Portrait : la planche des chromatiques n'arrive qu'au premier besoin, la Ball tient sa place en attendant
const portrait=(id,shiny)=>{const k=shiny?'frontS':'front';if(S?.fine!==false&&!SHEET[k]&&!SHEET_ERR[k]){whenSheet(k,()=>{for(const w of document.querySelectorAll(`.wait[data-f="${id}${shiny?'s':''}"]`))w.outerHTML=portrait(id,shiny)});return ballWait('','face').replace('<div',`<div data-f="${id}${shiny?'s':''}"`)}
 const c=S?.fine!==false&&grand(id,false,shiny)||monster(id,'front',shiny);return`<img class="face" alt="" src="${c?c.url??=c.toDataURL():iconURL(id)}">`};
let backTo=0; // position de la liste, pour y revenir
// En paysage, la liste reste à gauche et la fiche s'ouvre à droite
let listHTML='';const detail=(tab,html,solo)=>{const s=$('body');const back=`<button data-k="back" data-tab="${tab==='team'?ficheHome:tab}">← Retour</button>${html}`;s.innerHTML=orient.land&&!solo&&ficheHome!=='pc'&&listHTML?`<div class="split"><div class="pane list">${listHTML}</div><div class="pane">${back}</div></div>`:back;s.scrollTop=0;if(KB)s.querySelector('[data-k=back]').focus()};
// Fiche d'un individu : nature, valeurs individuelles, statistiques réelles
function monSheet(c){tuned=c;greet(c.id);const n=NATURES[c.nature],num=v=>v.toFixed(1).replace('.',','),val=i=>i?num(stat(c,i)):maxHp(c);
 detail('team',`<div class="fiche">${portrait(c.id,c.shiny)}<h3>${label(c)}</h3><p>Niv. ${c.l} ${typeTags(c.id)} ${statusTag(c)}</p>${cryButton(c.id)}</div>
 <p><b>PV</b> ${c.hp}/${maxHp(c)}${bar(c.hp,maxHp(c),'#3f9f62')}<b>Expérience</b> ${c.xp}/${need(c)}${bar(c.xp,need(c),'#6b7ff0')}</p>
 <h3>Attaques</h3><ul>${c.mv.map((k,j)=>`<li><span>${moveRow(k,c.pp[j],maxPP(c,k))}</span><button data-k="hear" data-m="${k}" aria-label="Écouter ${MOVES[k].n}">♪</button></li>`).join('')}</ul>${c.dead?'':'<button data-k="moves">Changer les attaques</button>'}
 <h3>Objet tenu</h3>${c.held?`<ul><li class="obj">${itemImg(c.held)}<span><b>${ITEM[c.held].n}</b><small>${ITEM[c.held].d}</small></span></li></ul>`:'<p>Rien pour l’instant.</p>'}${c.dead?'':`<button data-k="holds">${c.held?'Changer d’objet':'Donner un objet'}</button>`}
 <h3>Nature : ${n.n}</h3><p>${n.up?`+10 % ${STATS[n.up]}, −10 % ${STATS[n.down]}`:'Neutre : aucun bonus, aucun malus'}</p>
 <h3>Statistiques</h3><table><tr><th>Stat</th><th>Valeur</th><th>IV</th><th>EV</th></tr>${STAT_ORDER.map(i=>[STATS[i],i]).map(([s,i])=>`<tr><th>${s}${n.up===i?' <b class="up">▲</b>':n.down===i&&i?' <b class="down">▼</b>':''}</th><td>${val(i)}</td><td>${c.ivs[i]}/${IV_MAX}${bar(c.ivs[i],IV_MAX,c.ivs[i]===IV_MAX?'#e0a21d':'#35948a')}</td><td>${c.evs?.[i]??0}/${EV_MAX}${bar(c.evs?.[i]??0,EV_MAX,c.evs?.[i]===EV_MAX?'#e0a21d':'#6b7ff0')}</td></tr>`).join('')}<tr><th>Total</th><td></td><td>${c.ivs.reduce((a,b)=>a+b)}/${IV_MAX*STATS.length}</td><td>${(c.evs||[]).reduce((a,b)=>a+b,0)}/${EV_ALL}</td></tr></table><p class="hint"><b>IV</b> : le potentiel de naissance, il ne change jamais. <b>EV</b> : l’entraînement, gagné à chaque victoire selon la créature battue. 4 EV valent 1 point au niveau 100.</p>`)}
// Choix des 4 attaques parmi toutes celles déjà apprises
const pool=c=>[...new Set([...dex(c.id).learn.filter(e=>e[0]<=c.l).map(e=>e[1]),...c.mv,...Object.keys(c.left||{}).filter(k=>Object.hasOwn(MOVES,k))])];
let tuned=null;
function moveSheet(c,note){tuned=c;const next=dex(c.id).learn.find(e=>e[0]>c.l),y=$('body').scrollTop;detail('team',`<h3>Attaques de ${label(c)}</h3><p role="status">${note||'Touche une attaque pour la retirer ou l’ajouter. Il en faut entre 1 et 4.'} (${c.mv.length} sur 4)</p>${pool(c).map(k=>{const j=c.mv.indexOf(k);return`<button class="mode" data-k="tune" data-m="${k}" aria-pressed="${j>=0}">${moveRow(k,j>=0?c.pp[j]:c.left?.[k]??MOVES[k].u)}</button>`}).join('')}${next?`<p>Prochaine attaque au niveau ${next[0]}.</p>`:''}`);if(note)$('body').scrollTop=y}
function tune(k){const c=tuned,j=c.mv.indexOf(k);let note=`${MOVES[k].n} `;if(j>=0){if(c.mv.length===1)return moveSheet(c,'Il faut garder au moins une attaque.');(c.left??={})[k]=c.pp[j];c.mv.splice(j,1);c.pp.splice(j,1);note+='est mise de côté.'}
 else{if(c.mv.length>=4)return moveSheet(c,'Déjà 4 attaques : retires-en une d’abord.');c.mv.push(k);c.pp.push(c.left?.[k]??maxPP(c,k));note+='est prête.'}save();moveSheet(c,note);if(KB)$('body').querySelector(`[data-m=${k}]`)?.focus()}
// Faiblesses et résistances d'une espèce, d'après le tableau d'efficacité
const matchups=id=>[[4,'Très faible ×4'],[2,'Faible ×2'],[.5,'Résiste ×0,5'],[.25,'Résiste ×0,25'],[0,'Insensible']].map(([v,n])=>{const l=Object.keys(TYPES).filter(t=>effect(t,id)===v);return l.length?`<p class="match"><b>${n}</b><br>${l.map(typeTag).join(' ')}</p>`:''}).join('');
// Fiche d'une espèce dans le carnet
function speciesSheet(id,shiny){greet(id);const c=dex(id),sh=S.shiny[id],h=S.rand===true?[]:habitats(id);
 detail('dex',`<div class="fiche">${portrait(id,shiny)}<h3>${c.n}${sh?' '+STAR:''}</h3><p>N° ${c.id} ${typeTags(c.id)} ${known(id)===2?'Apprivoisée':'Aperçue'}${sh?` · chromatique ${sh===2?'capturée':'aperçue'}`:''}</p>${cryButton(id)}${sh?`<button data-k="species" data-i="${id}" data-s="${shiny?'':1}">${shiny?'Couleurs normales':'Voir en chromatique'}</button>`:''}</div>
 <p>${c.d}</p><h3>Statistiques de base</h3><table>${STAT_ORDER.map(i=>[STATS[i],i]).map(([s,i])=>`<tr><th>${s}</th><td>${c.s[i]}</td><td>${bar(c.s[i],BASE_MAX())}</td></tr>`).join('')}</table>
 <p><b>Expérience donnée</b> : ${yieldOf(id)} × niveau ÷ 7<br><b>EV donnés</b> : ${(([i,n])=>`${n} en ${STATS[i]}`)(evYield(id))}</p>
 <h3>Face aux attaques</h3>${matchups(id)}
 <h3>Attaques par niveau</h3><ul class="zones">${c.learn.map(([l,k])=>`<li><span><b>${MOVES[k].n}</b><small>${typeTag(MOVES[k].t)} ${moveInfo(k)}</small></span><em>Niv. ${l}</em></li>`).join('')}</ul><h3>Par CT et CS</h3><p>${[...CT_KEYS,...CS_KEYS].filter(k=>canLearn(c.id,k)).map(k=>MOVES[ITEM[k].ct].n).join(', ')||'Aucune.'}</p>
 ${(EVO[id]||[]).map(e=>`<p><b>Évolue</b> en ${known(e.to)?dex(e.to).n:'créature inconnue'} (n° ${e.to}) ${e.stone?`avec une ${ITEM[e.stone].n}`:`au niveau ${e.lv}`}${SWAP_EVO[id]===e.to?', ou par échange':''}.</p>`).join('')}
 <h3>Comment l’obtenir</h3><ul class="zones">${S.rand===true?`<li><span><b>${RANDOM_TEXT}</b><small>Zone sauvage · au niveau prévu dans chaque zone</small></span></li>`:''}${ways(id).map(([k,t])=>`<li><span><b>${k}</b><small>${t}</small></span></li>`).join('')}${h.map(z=>`<li><span><b>${z.zone}</b><small>Zone sauvage · ${z.where}${z.when?', <b>'+z.when+'</b>':''} · niv. ${z.min===z.max?z.min:z.min+' à '+z.max}</small></span><em class="${z.rarity}">${RARITY_NAME[z.rarity]}<br>${z.pct<10?z.pct.toFixed(1).replace('.',','):Math.round(z.pct)} %</em></li>`).join('')}</ul>`)}
let baseMax=0;const BASE_MAX=()=>baseMax||=Math.max(...DEX.flatMap(c=>c.s));
// Dernier onglet ouvert : le bouton Sac y revient
let bagLast='bag';
function sheet(tab,sel=null){if(tab==='pc')return pcSheet();if(tab!=='opt')bagLast=tab;$('sheet').classList.toggle('solo',tab==='opt');ficheHome='team';const s=$('body'),row=(c,i,k)=>`<li class="mon${c.hp<=0?' ko':''}"><button class="open" data-k="mon" data-from="${k}" data-i="${i}"><img alt="" src="${iconURL(c.id)}"><span><b>${label(c)} <em>Niv. ${c.l}</em></b>${bar(c.hp,maxHp(c),hpTone(c.hp/maxHp(c)))}<small>${c.hp<=0?'K.O.':`${c.hp}/${maxHp(c)} PV`} ${statusTag(c)} ${typeTags(c.id)}</small></span></button><button data-k="${k}" data-i="${i}">${k==='team'?i?'En tête':S.team.length>1?'En tête ✓':'Compagnon':''}</button></li>`;
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===tab));$('tabh').textContent=tab==='opt'?'Options':'Sac';$('tabp').textContent=tab==='bag'?coins(S.money):tab==='team'?`${S.team.length} sur 6`:tab==='dex'?`${DEX.filter(c=>known(c.id)===2).length} sur ${DEX.length}`:tab==='badges'?`${S.badges.length} sur ${GYMS.length}`:'';
 if(tab==='team')s.innerHTML=`<ul>${S.team.map((c,i)=>row(c,i,'team')).join('')}${'<li class="mon vide">Place libre</li>'.repeat(Math.max(0,6-S.team.length))}</ul><button data-k="pc" class="topc">${sacImg('pc')}<b>PC</b> <small>${S.box.length} sur ${BOX_MAX}</small></button>${eggBox()}${S.grave.length?`<h3>Mémorial</h3><p>Tombées au combat. Elles ne peuvent plus être soignées.</p><ul class="grave">${S.grave.map((c,i)=>`<li><button class="open" data-k="mon" data-from="grave" data-i="${i}"><img alt="" src="${iconURL(c.id)}"><span><b>${label(c)}</b><small>Niv. ${c.l} · ${c.lieu}</small>${typeTags(c.id)}</span></button></li>`).join('')}</ul>`:''}`;
 if(tab==='bag')s.innerHTML=bagHTML(sel);
 if(tab==='dex')s.innerHTML=`<ul>${DEX.map(c=>known(c.id)?`<li><button class="open" data-k="species" data-i="${c.id}"><img alt="" src="${iconURL(c.id,'dex')}"><span><b>${c.n}${S.shiny[c.id]?' '+STAR:''}</b>${typeTags(c.id)}<small>${known(c.id)===2?'Apprivoisée':'Aperçue'} · ${wayHint(c.id)}</small></span></button></li>`:`<li><i class="unk">?</i><span><b>N° ${c.id} · Inconnue</b><small>${wayHint(c.id)}</small></span></li>`).join('')}</ul>`;
 if(tab==='badges')s.innerHTML=`${cardBox()}<h3>Badges</h3><ul>${GYMS.map((g,i)=>{const on=S.badges.includes(i);return`<li>${medal(g,on)}<span><b>Badge ${g.b}</b><small>${on?'Obtenu':'À gagner'} · ${ZONES[g.town].name}, arène ${g.type}${wonAgain(i)?`<br>Revanches gagnées : ${wonAgain(i)}`:''}</small></span></li>`}).join('')}</ul>${hallBox()}`;
 if(tab==='opt')s.innerHTML=`<h3>Partie ${SLOT}</h3><p>Elle s’enregistre toute seule, à chaque pas et après chaque combat.</p><button data-k="save">${sel==='saved'?'Partie sauvegardée ✓':sel==='nosave'?'Sauvegarde impossible':'Sauvegarder'}</button> <button data-k="slots">Mes parties</button><h3>Réglages</h3><div class="opts">${volumeRow('vmus')}${volumeRow('vsnd')}${switches(...['roam','quick','shift','sky','fine','hud'].filter(k=>!seedLocked(k)))}${slideRow('view',S)}${slideRow('orient',S)}${seedLocked('season')?'':seasonRows()}</div>${seedLocked('rand')?'':'<h3>Défis</h3>'}<div class="opts">${seedLocked('rand')?'':modeRows(S)}</div>${S.nuz?`<p>${Object.keys(S.zones).length} zone${Object.keys(S.zones).length>1?"s":""} verrouillée${Object.keys(S.zones).length>1?"s":""}, ${S.grave.length} créature${S.grave.length>1?"s":""} au Mémorial.</p>`:""}<h3>Seed</h3>${seedBox()}<h3>Personnage</h3><p>Tu joues ${HEROES[S.hero].n}.</p><button data-k="hero">Changer de personnage</button><h3>Carnet</h3><div class="opts">${toggleRow('full','Afficher les 151 créatures',S.full,'Ta vraie progression est gardée à part.')}</div><h3>Installer le jeu</h3><div id="pwabox">${installBox()}</div><h3>Code de sauvegarde</h3><p>Copie ton code pour garder ta partie à l’abri ou la continuer sur un autre appareil.</p><button data-k="export">Voir mon code</button> <button data-k="import">Restaurer un code</button>${(()=>{try{return localStorage.getItem(OLD)}catch{}})()?' <button data-k="undo">Revenir à la partie d’avant</button>':''}<h3>Outils</h3><p>Pour repérer les coordonnées des textures.</p><button data-k="tiles">Inspecteur de tuiles</button>`
 listHTML=s.innerHTML}
// Carte Région : toucher un lieu affiche son nom
function mapSheet(){const here=spotOf(S.z);detail('bag',`<canvas id="region" width="320" height="256" aria-label="Carte de la région"></canvas><p class="sky"><b>${clockText()}</b> · ${phase()}, ${dateText()}${openAir()&&S.sky?', '+WEATHER[weatherOf(ZONE.id)]:''}</p><p class="goal">${goal().t}</p><p id="where"></p>${[['town','Villes'],['route','Routes'],['cave','Autres lieux']].map(([t,n])=>`<h3><i class="key ${t}"></i>${n}</h3><ul class="zones">${Object.keys(ZONES).filter(z=>ZONES[z].g&&placeKind(z)===t).sort((a,b)=>ZONES[a].name.localeCompare(ZONES[b].name,'fr',{numeric:true})).map(z=>`<li><button class="open" data-k="spot" data-z="${z}"><span><b>${ZONES[z].name}</b>${GYMS.some(g=>g.town===z)?`<small>${(i=>`Arène ${i+1}, type ${GYMS[i].type}${S.badges.includes(i)?' · badge obtenu':''}`)(GYMS.findIndex(g=>g.town===z))}</small>`:''}</span></button></li>`).join('')}</ul>`).join('')}`,1);spot(here)}
// Créatures d'une zone : en couleur si déjà vues, en ombre sinon. Rien en aléatoire « partout », où la liste n'existe pas
const zoneList=z=>{const w=S.rand!==true&&wildTable()[z];if(!w)return'';const l=[...new Set(Object.values(w).flat().map(e=>e[0]))],n=l.filter(i=>S.seen[i]).length;return`<br>Créatures : ${n} sur ${l.length} découverte${n>1?'s':''}${n?`<br><small>EV à gagner ici (espèces vues) : ${STATS.map((s,i)=>[s,l.filter(id=>S.seen[id]&&evYield(id)[0]===i).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(([s,k])=>`${s} ×${k}`).join(', ')}</small>`:''}<span class="local">${l.map(i=>`<img alt="${S.seen[i]?dex(i).n:'Inconnue'}" class="${S.seen[i]===2?'got':S.seen[i]?'':'unk'}" src="${(c=>c?c.url??=c.toDataURL():iconURL(i))(roam(i))}">`).join('')}</span>`};
function spot(id){const here=spotOf(S.z);drawRegion($('region'),id===here?null:id);$('where').innerHTML=id===here?`Tu es ici : <b>${ZONES[id]?.name??'lieu inconnu'}</b>. Touche un lieu pour voir son nom.`:`<b>${ZONES[id].name}</b>`;if(S.nuz&&WILD[id])$('where').innerHTML+=`<br>Capture : ${S.zones[id]?'zone verrouillée':'encore possible'}`;$('where').innerHTML+=zoneList(id);const tr=TRAINERS.filter(q=>q.zone===id);if(tr.length)$('where').innerHTML+=`<br>Dresseurs battus : ${tr.filter(q=>S.f[q.tr]).length} sur ${tr.length}`;if(canFly(id))$('where').innerHTML+=`<br><button data-k="fly" data-z="${id}">S’y envoler</button>`}
$('body').onclick=e=>{if(e.target.id==='region'){const[u,v]=inside(e.target,e),i=u*20-.5,j=v*16-.5;let best=null,m=1.6;for(const z in ZONES){const g=ZONES[z].g;if(!g)continue;const d=Math.hypot(g[0]-i,g[1]-j);if(d<m)m=d,best=z}if(best)spot(best);return}
 const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,k=b.dataset.k;
 if(k==='mon'){backTo=$('body').scrollTop;return monSheet(({team:S.team,box:S.box,grave:S.grave})[b.dataset.from][i])}
 if(k==='species'){if(b.dataset.s===undefined)backTo=$('body').scrollTop;return speciesSheet(i,!!b.dataset.s)}
 if(k==='back'){greeted=0;sheet(b.dataset.tab);$('body').scrollTop=backTo;return}
 if(k==='team'){S.team.unshift(...S.team.splice(i,1));sheet('team')}
 if(pcClick(k,b))return;
 if(flip(b))return;
 if(bagClick(k,i,b))return;
 if(k==='hear')return void moveSound(b.dataset.m);
 if(k==='moves')return moveSheet(tuned);
 if(k==='cry')return void cry(i);
 if(k==='holds')return heldSheet(tuned);
 if(k==='hold'){const m=b.dataset.m,c=tuned;setHeld(c,m);return heldSheet(c,m?`${dex(c.id).n} tient maintenant : ${ITEM[m].n}.`:'Objet repris.')}
 if(k==='journal')return journal();
 if(k==='tune')return tune(b.dataset.m);
 if(k==='stone')return void useStone(i,b.dataset.s);
 if(k==='map'){backTo=$('body').scrollTop;return mapSheet()}
 if(k==='fly')return fly(b.dataset.z);
 if(k==='spot'){$('body').scrollTop=0;return spot(b.dataset.z)}
 if(k==='install')return void install();
 if(k==='export')return void codePanel(false);if(k==='seedcopy'||k==='seedsend')return void seedAct(k,e.target.closest('button'));
 if(k==='import')return void codePanel(true);
 if(k==='undo'){let o=null;try{o=JSON.parse(localStorage.getItem(OLD))}catch{}if(valid(o))resume(upgrade(o),+store(l=>l.getItem(OLD+'-n'))||SLOT,1);return}
 if(k==='save'){sheet('opt',save()?'saved':'nosave');son('sauve',780,.12);if(KB)$('body').querySelector('[data-k=save]').focus();return}
 if(k==='slots'){sfx('ouvre');return slotPanel()};
 if(k==='tiles')return openTiles();
 if(k==='hero')return void pickHero().then(h=>{S.hero=h;save();sheet('opt')});
 save()};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{sfx('onglet');sheet(b.dataset.t)});$('close').onclick=closeMenu;$('menu').onclick=()=>{$('menu').blur();menu('opt')};$('bagb').onclick=()=>{$('bagb').blur();menu(bagLast)};
const turboView=()=>{const on=!!S?.turbo;$('turbo').setAttribute('aria-pressed',on);$('turbo').textContent='×'+boost();document.body.classList.toggle('turbo',on);turboView.at=S?.turbo};
// ×1, ×2, ×5
$('turbo').onclick=()=>{S.turbo=!S.turbo?2:S.turbo===2?5:false;turboView();turboSound();save();$('turbo').blur()};

// Choix du personnage : la partie en cours n'est touchée qu'une fois le choix fait
function pickHero(){return new Promise(done=>{const box=$('heroes');box.innerHTML='';held=null;
 for(const k in HEROES){const h=HEROES[k],b=document.createElement('button'),n=document.createElement('b');n.textContent=h.n;
  const face=()=>layer(128,192,x=>{x.imageSmoothingEnabled=false;if(inSheet(h.face))x.drawImage(cut(h.face),0,0,128,192);else x.drawImage(person(k,LOOK[k],0,0),0,12,128,168)});
  let c=face();b.append(c,n);b.onclick=()=>{$('pick').hidden=true;son('ok',620,.1);done(k)};box.append(b);
  if(!inSheet(h.face)){const w=setInterval(()=>{if($('pick').hidden)clearInterval(w);else if(inSheet(h.face)){clearInterval(w);const f=face();c.replaceWith(f);c=f}},200)}} // portrait dès que la planche arrive
 $('pick').hidden=false;if(KB)box.firstChild.focus()})}
const intro=()=>dialog(['Bourg Palette, à marée basse.','Aujourd’hui, tu choisis ta première créature. Entre dans le laboratoire : trois balles t’attendent sur la grande table.']);

// Inspecteur de tuiles : affiche une planche et sa grille 16x16, un toucher donne la découpe à recopier dans tilesetConfig.js
const insp={k:'terrain',z:2,s:null,ext:false};
function openTiles(){$('tiles').hidden=false;tilesView()}
function tilesView(){const im=SHEET[insp.k],ok=!!im,z=insp.z,box=$('tbox');
 document.querySelectorAll('#tiles [data-s]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===insp.k));
 $('text').setAttribute('aria-pressed',insp.ext);$('tzoom').textContent='×'+z;
 box.hidden=!ok;if(!ok){$('tout').innerHTML=SHEET_ERR[insp.k]||ballWait('Chargement de la planche…','mini');wantSheet(insp.k);if(!SHEET_ERR[insp.k])setTimeout(()=>{if(!$('tiles').hidden)tilesView()},300);return}
 box.style.cssText=`width:${im.width*z}px;height:${im.height*z}px;--g:${16*z}px`;
 const frame=(m,cls,t='')=>`<i class="${cls}" style="left:${m.sx*z}px;top:${m.sy*z}px;width:${m.sw*z}px;height:${m.sh*z}px">${t}</i>`;
 box.innerHTML=`<i class="grid"></i>`+Object.entries(TILE_MAP).filter(([,m])=>m?.img===insp.k).map(([n,m])=>frame(m,'used',n)).join('')+(insp.s?frame(insp.s,'sel'):'');box.prepend(im);
 $('tout').textContent=insp.s?tilesText():`${im.width}×${im.height} px. Touche une tuile.`}
const tilesText=()=>{const s=insp.s;return`{img:'${insp.k}',sx:${s.sx},sy:${s.sy},sw:${s.sw},sh:${s.sh}}`};
$('tbox').onclick=e=>{const[u,v]=inside($('tbox'),e),q=v=>Math.floor(v/insp.z/16)*16,x=q(u*$('tbox').offsetWidth),y=q(v*$('tbox').offsetHeight),s=insp.s;
 if(insp.ext&&s){const l=Math.min(s.sx,x),t=Math.min(s.sy,y);insp.s={sx:l,sy:t,sw:Math.max(s.sx+s.sw,x+16)-l,sh:Math.max(s.sy+s.sh,y+16)-t}}else insp.s={sx:x,sy:y,sw:16,sh:16};
 tilesView()};
$('tiles').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.s){insp.k=d.s;insp.s=null;$('tscroll').scrollTo(0,0)}
 if(d.z)insp.z=Math.max(1,Math.min(6,insp.z+ +d.z));
 if(d.m&&insp.s){const[a,c]=d.m.split(',').map(Number);insp.s.sx=Math.max(0,insp.s.sx+a);insp.s.sy=Math.max(0,insp.s.sy+c)}
 if(b.id==='text')insp.ext=!insp.ext;
 if(b.id==='tclose')return void($('tiles').hidden=true);
 tilesView();
 if(b.id==='tcopy'&&insp.s)Promise.resolve(navigator.clipboard?.writeText(tilesText())??Promise.reject()).then(()=>$('tout').textContent='Copié : '+tilesText(),()=>$('tout').textContent='Copie impossible ici. '+tilesText())};
if(new URLSearchParams(location.search).get('debug')==='1')openTiles();

// Commandes tactiles : le pouce peut glisser d'une direction à l'autre
// Hors du cercle, le joystick vient se placer sous le doigt ; dans le cercle, chaque flèche répond tout de suite
const pad=$('pad'),zone=$('zone'),nub=pad.querySelector('.nub'),stick={x:0,y:0};
const aim=e=>{const r=pad.getBoundingClientRect(),R=pad.offsetWidth/2,[x,y]=turned(e.clientX-(r.left+r.right)/2,e.clientY-(r.top+r.bottom)/2),l=Math.hypot(x,y),k=Math.min(1,R*.5/(l||1));held=l<R*.2?null:Math.abs(x)>Math.abs(y)?(x<0?2:3):(y<0?1:0);pad.dataset.d=held??'';nub.style.translate=`${x*k|0}px ${y*k|0}px`};
const floatPad=e=>{const r=pad.getBoundingClientRect(),z=zone.getBoundingClientRect(),R=pad.offsetWidth/2,[x,y]=turned(e.clientX-(r.left+r.right)/2,e.clientY-(r.top+r.bottom)/2);if(Math.hypot(x,y)<=R)return;const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),W=zone.offsetWidth,H=zone.offsetHeight;stick.x=lim(x,R+zone.offsetLeft-pad.offsetLeft-R+4,W+zone.offsetLeft-pad.offsetLeft-R*2);stick.y=lim(y,zone.offsetTop-pad.offsetTop,H+zone.offsetTop-pad.offsetTop-R*2);pad.style.transform=`translate(${stick.x}px,${stick.y}px)`;pad.classList.add('free')};
for(const t of[pad,zone]){t.onpointerdown=e=>{e.preventDefault();if(document.body.classList.contains('turning'))return;try{t.setPointerCapture(e.pointerId)}catch{}KB=false;floatPad(e);aim(e);if(mode!=='world')held=null};t.onpointermove=e=>{if(e.buttons&&mode==='world')aim(e)}}
const off=()=>{held=null;pad.dataset.d='';nub.style.translate='';pad.style.transform='';pad.classList.remove('free')};for(const t of[pad,zone])t.onpointerup=t.onpointercancel=t.onlostpointercapture=off;
$('a').onpointerdown=e=>{e.preventDefault();press()};$('msg').onclick=()=>talk?.();
// Sprint : un appui l'active, un autre le coupe. Maj le déclenche au clavier
let shifted=false;$('b').onclick=()=>{$('b').blur();S.sprint=!S.sprint;sfx('onglet');save();hudTick()};
// iPhone : deux appuis rapprochés zooment la page. On coupe ce geste sur les commandes et le décor ; les vrais boutons et les menus ne sont pas touchés
for(const k of['pad','zone','a'])$(k).addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
let tapped=0;document.addEventListener('touchend',e=>{const t=e.timeStamp,quick=t-tapped<450;tapped=t;if(quick&&e.cancelable&&(e.target===document.body||e.target===document.documentElement||['MAIN','CANVAS'].includes(e.target.tagName)||['screen','deck','ab','aim','zone'].includes(e.target.id)))e.preventDefault()},{passive:false});
for(const k of['gesturestart','gesturechange'])document.addEventListener(k,e=>{if(mode!=='menu')e.preventDefault()},{passive:false});
document.oncontextmenu=e=>{if(e.target.tagName!=='TEXTAREA')e.preventDefault()};
const KM={ArrowDown:0,ArrowUp:1,ArrowLeft:2,ArrowRight:3,KeyS:0,KeyW:1,KeyA:2,KeyD:3}; // KeyW/KeyA = Z/Q sur AZERTY
addEventListener('keydown',e=>{if(e.target.type==='range')return;if($('prof').hidden&&$('pick').hidden&&!($('modes').hidden&&$('over').hidden&&$('code').hidden&&$('store').hidden&&$('learn').hidden&&$('slots').hidden&&$('ioshelp').hidden)){KB=true;if(e.code==='Escape'){if(!$('slots').hidden&&$('code').hidden)closeSlots();else if(!$('ioshelp').hidden)$('ioshelp').hidden=true;else if(!$('store').hidden)closeStore();else if($('learn').hidden)$('code').hidden=true}return} // boutons ordinaires : le navigateur s'en charge
 if(!$('prof').hidden){if(!e.repeat&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();$('prof').click()}return}
 if(!$('pick').hidden){KB=true;const b=[...$('heroes').children],d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.code];if(d){e.preventDefault();b[(b.indexOf(document.activeElement)+d+b.length)%b.length].focus()}return}
 if(!$('tiles').hidden){if(e.code==='Escape')$('tiles').hidden=true;return}KB=true;const d=KM[e.code];
 if(d!==undefined){e.preventDefault();if(mode==='world')held=d;else if(mode==='talk'&&$('msg').querySelector('button')){const b=[...$('msg').querySelectorAll('button')],i=b.indexOf(document.activeElement);b[(i+(d===0||d===3?1:-1)+b.length)%b.length].focus()}else if(mode==='battle'){const b=[...$('panel').querySelectorAll('button:not(:disabled)')].filter(x=>x.offsetParent),i=b.indexOf(document.activeElement);b[(i+[2,-2,-1,1][d]+b.length*2)%b.length]?.focus()}}
 if(e.shiftKey)run=shifted=true;if(e.repeat)return;
 if(e.code==='Escape'||e.code==='Backspace'){if(mode==='menu')closeMenu();else if(B?.back)B.back();else menu(bagLast)}
 if((e.code==='Enter'||e.code==='Space')&&(mode==='world'||mode==='talk')){e.preventDefault();press()}});
addEventListener('keyup',e=>{if(KM[e.code]===held)held=null;if(e.key==='Shift'){shifted=false;run=!!S.sprint}});addEventListener('blur',()=>{off();shifted=false;run=!!S?.sprint});

function start(d){titleView();if(valid(d?.S)){S=upgrade(d.S);HAS=true;place();titleText()}
 $('go').onclick=begin;
 if(d?.on)$('go').click();
 applyOrient();size();const ro=new ResizeObserver(size);ro.observe($('screen'));ro.observe($('deck'));requestAnimationFrame(tick)}
window.claude?.hot?.snapshot?.(()=>({S,on:mode!=='title'}));
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data??{});
// Page de test des attaques : adresse du jeu + ?attaques
if(/[?&]attaques/.test(location.search)){const s=document.createElement('script');s.src='src/essai.js?v=20270102t';document.body.append(s)}
