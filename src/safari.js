// Parc Safari : on paie l'entrée, on reçoit 30 Safari Balls, et la visite s'arrête après 500 pas. Pas de combat : balle, appât, caillou ou fuite
/* S.saf = { b : balles, n : pas } pendant une visite, sinon null */
const SAFARI={price:500,balls:30,steps:500};
const inPark=()=>{if(S.z!=='parc'||bg!==null)return false;const[a,b]=AT.parc,x=S.x-a,y=S.y-b;return x>=0&&x<30&&y>=0&&y<26};
async function safariGate(){const n='Garde du Parc',fee=Math.min(SAFARI.price,S.money);
 const v=await ask(`${n} : Bienvenue au Parc Safari ! ${fee?`Pour ${coins(fee)}`:'Tu n’as pas un sou ? Allez, c’est offert.'}${fee?', attrape':' Attrape'} autant de Pokémon que tu veux. Tu entres ?`,[['Entrer',1],['Comment ça marche ?',2],['Non merci',0]]);
 if(v===2){await dialog([`${n} : Je te prête ${SAFARI.balls} Safari Balls. La visite dure ${SAFARI.steps} pas.`,`${n} : Ici, on ne se bat pas. Un appât calme le Pokémon : il reste plus longtemps, mais il est plus dur à attraper.`,`${n} : Un caillou l’énerve : il est plus facile à attraper, mais il risque de filer.`]);return safariGate()}
 if(!v)return dialog([`${n} : Une autre fois, peut-être !`]);
 S.money-=fee;S.saf={b:SAFARI.balls,n:SAFARI.steps};save();son('cle',780,.2);await dialog([`Tu reçois ${SAFARI.balls} Safari Balls.`,`${n} : Bonne visite ! Je t’appelle quand c’est fini.`]);travel({z:'parc',x:14,y:25,d:1})}
async function safariOut(lines){const got=S.saf?.got||0;S.saf=null;travel({z:'parc',x:14,y:27,d:0});save();await dialog([...lines,`Garde du Parc : ${got?`${got} Pokémon attrapé${got>1?'s':''} ! Belle visite.`:'Rien cette fois ? Reviens tenter ta chance !'}`])}
// Appelée à chaque pas. Renvoie true si la visite vient de se terminer
async function safariStep(){if(!inPark()){if(S.saf)return await safariOut(['Tu quittes le Parc Safari.']),true;return false}
 S.saf??={b:SAFARI.balls,n:SAFARI.steps};if(--S.saf.n>0)return false;son('badge',880,.25);await safariOut(['Ding-dong ! « La visite est terminée. »']);return true}
// Humeur : au-dessus de 0, il mange ; en dessous, il est énervé
const fleeOdds=(id,mood)=>Math.min(.75,(.07+dex(id).s[3]/420)*(mood>0?.25:mood<0?1.25:1)),safariRate=(c,mood)=>{const r=WILD.parc.land.concat(WILD.parc.water).find(w=>w[0]===c.id)?.[3];return Math.min(.85,({common:.38,uncommon:.3,rare:.2,veryRare:.13}[r]||.25)*(mood>0?.8:mood<0?2.4:1))};
async function safariFight(c,opt){mode='battle';held=null;const n=dex(c.id).n;B={foe:side(c),me:side(S.team[0]),rest:[],fx:[],anims:[],pops:[],duo:null,shake:null,toss:null,scene:sceneFor(opt.lieu),floor:floorFor(opt.lieu),lan:null,wipe:1,opt,total:1,sky:{w:skyNow(),night:isNight()}};$('foe').who=$('me').who=null;B.foe.o=B.me.o=0;
 for(let i=0;i<=20;i++){B.wipe=1-i/20;await sleep(22)}
 document.body.classList.add('fight','safari');B.duo={f:null,m:true,fx:0,mx:0,k:0};size();cards();skyChip();const come=slideIn(B.foe);await say(`Un ${n}${c.shiny?' chromatique':''} ${opt.arrive||ARRIVE[opt.lieu]||ARRIVE.herbe} !`);await come;
 if(c.shiny){burst(B.foe);beep(1240,.25);await playFx('around','shine','',B.foe,B.foe);await say(`★ Ses couleurs sont exceptionnelles : ${n} est chromatique !`,1900)}
 if(opt.first)await say('Première rencontre de la zone : c’est ta seule chance de capture !',1500);else if(opt.locked)await say('Zone verrouillée : capture impossible ici.',1100);
 let end=null,mood=0;const wave=async()=>{for(let k=1;k<5;k++){B.duo.k=k;await sleep(55)}B.duo.k=0};
 while(!end){$('bturn').textContent=B.turn=(B.turn||0)+1;await say(mood>0?`${n} mange tranquillement.`:mood<0?`${n} est énervé !`:`${n} t’observe avec méfiance.`,0);
  const act=await choose([{h:`${uiIcon('team')}<span>Safari Ball<small>×${S.saf.b}</small></span>`,v:'ball',cls:'a1',off:S.saf.b<=0||opt.locked},{h:'Appât',v:'bait',cls:'a2'},{h:'Caillou',v:'rock',cls:'a3'},{h:`${uiIcon('run')}Fuite`,v:'run',cls:'a4'}]);
  if(act==='run'){sfx('fuite');await say('Tu t’éloignes sans bruit.');end='run';break}
  if(act==='ball'){S.saf.b--;wave();if(await lantern('lanterne',{n:'Safari Ball',rate:safariRate(c,mood)})){S.saf.got=(S.saf.got||0)+1;end='catch';break}if(S.saf.b<=0){await say('Tu n’as plus de Safari Balls.');end='run';break}}
  else{const good=act==='bait';await say(good?'Tu lances un appât.':'Tu lances un caillou.',350);await wave();if(good){son('soin',700,.1);await playFx('rise','star','',B.foe,B.foe)}else{son('touche',220,.12,'square');await playFx('hit','impact','',B.foe,B.foe)}
   const k=2+(Math.random()*4|0);mood=good?Math.max(mood,0)+k:Math.min(mood,0)-k}
  if(Math.random()<fleeOdds(c.id,mood)){sfx('fuite');for(let i=0;i<10;i++){B.foe.o=1-i/10;await sleep(28)}B.foe.o=0;await say(`${n} s’est enfui !`);end='run'}
  mood-=Math.sign(mood)}
 document.body.classList.remove('fight','safari');$('panel').innerHTML='';$('msg').hidden=true;$('bopt').hidden=true;B=null;mode='world';size();if(end==='catch'&&!FXSND.on.jingle)fanfare();save();return end}

/* ---------- Fossiles ---------- */
// Un seul des deux au Mont Sélénite ; le Vieil Ambre au musée d'Argenta. On les réveille au laboratoire de Cramois'Île
const FOSSILS={dome:{id:140,n:'Fossile Dôme'},nautile:{id:138,n:'Fossile Nautile'},ambre:{id:142,n:'Vieil Ambre'}};
async function takeFossil(o){const f=FOSSILS[o.fos],boss=NPC.find(n=>n.n==='Miguel');if(boss&&!S.f[boss.tr])return defyNear(boss);
 if(!await ask(`Tu veux prendre le ${f.n} ? L’autre restera à Miguel.`,[['Le prendre',1],['Réfléchir',0]]))return;
 S.f.fossil=o.fos;S.f[o.fos]=1;save();son('cle',780,.2);return dialog([`Tu reçois le ${f.n} !`,'Miguel : Marché conclu. L’autre est à moi ! Il paraît qu’à Cramois’Île, un laboratoire sait les réveiller.'])}
// Il parle sans venir jusqu'au joueur : on touche ses fossiles, il est juste à côté
async function defyNear(n){await dialog([`${n.n} : ${n.say}`]);const r=await fight(trainerTeam(n.tr,n.team),{name:n.n,look:n.s});if(r==='lose')return lost();if(r!=='win')return;S.f[n.tr]=1;save();return dialog([`${n.n} : ${n.after}`,pay(n.team,20)])}
const reviveTalk=async n=>{const p=S.f.reviv;
 if(p){if(S.t<S.f.revAt)return dialog([`${n.n} : Patience ! Le réveil est en cours. Va faire un tour et reviens.`]);
  await dialog([`${n.n} : Te voilà ! Ton fossile est revenu à la vie. C’est un ${dex(p).n} !`]);await offer({n:n.n,gift:p,gl:30,key:'fos'+p});if(S.f['fos'+p]){S.f.reviv=0;save()}return}
 const l=Object.entries(FOSSILS).filter(([k])=>S.f[k]);if(!l.length)return dialog([`${n.n} : Je réveille les Pokémon fossiles. Apporte-m’en un si tu en trouves !`]);
 const k=await ask(`${n.n} : Oh, un fossile ! Je peux le ramener à la vie. Tu me le confies ?`,[...l.map(([k,f])=>[f.n,k]),['Pas maintenant',0]]);if(!k)return;
 S.f[k]=0;S.f.reviv=FOSSILS[k].id;S.f.revAt=S.t+60;save();son('machine',500,.2);return dialog([`Tu confies le ${FOSSILS[k].n}.`,`${n.n} : Il me faut un petit moment. Reviens me voir dans une heure !`])};
// Dessins : dôme et spirale
const FOSSIL={dome:pix(32,32,32,g=>{g.R(5,24,22,4,'rgba(30,20,20,.25)');g.R(8,12,16,13,'#5d4334');g.R(9,11,14,12,'#c9a77a');g.R(11,9,10,4,'#c9a77a');g.R(11,9,10,1,'#5d4334');g.R(15,10,2,13,'#8d6549');g.R(10,15,12,1,'#8d6549');g.R(10,19,12,1,'#8d6549');g.R(11,11,3,2,'#ecd9a6')}),
 nautile:pix(32,32,32,g=>{g.R(5,24,22,4,'rgba(30,20,20,.25)');g.R(8,9,16,16,'#4a4456');g.R(9,10,14,14,'#a9a0b8');g.R(12,13,8,8,'#4a4456');g.R(13,14,7,6,'#d8d0e2');g.R(15,16,3,2,'#4a4456');g.R(20,17,4,7,'#a9a0b8');g.R(10,11,4,2,'#d8d0e2')})};
