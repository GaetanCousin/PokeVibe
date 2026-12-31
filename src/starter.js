// Première créature : trois balles sur la table du laboratoire
const STARTERS=[1,4,7];
// En mode Aléatoire : trois formes de base différentes, hors créatures uniques. Le tirage dépend de la partie, pas du nombre d'essais
function starterIds(){if(!S.rand)return STARTERS;const r=seeded('depart'),pool=DEX.map(c=>c.id).filter(i=>!EVO_FROM[i]&&!(i>=143&&i<=146)&&i<150);return STARTERS.map(()=>pool.splice(r()*pool.length|0,1)[0])}
const starterBalls=()=>[0,1,2].map(i=>({k:'starter',i,x:8+i,y:5}));
// Blue prend toujours la créature qui a l'avantage sur la tienne
const rivalPick=id=>!S.rand&&S.f.start>1&&id>=4&&id<=6?id+(S.f.start===2?3:-3):id;
// Regarder une balle : aperçu, puis choix
async function lookStarter(o){const id=starterIds()[o.i],c=dex(id);
 if(S.f.start)return dialog([S.f.start===o.i+1?'Cette place est vide.':`${c.n} dort dans sa balle. Le Prof. Chen veille sur lui.`]);
 S.seen[id]??=1;save();if(!await starterScene(c))return;
 const one=make(id,5),first=!S.team.length,room=S.team.length<6;if(first)one.dep=1;(room?S.team:S.box).push(one);S.seen[id]=2;S.f.start=o.i+1;S.f.met=1;save();son('capture',780,.2);
 await dialog([`Tu choisis ${c.n} !`,...(first?['Le Prof. Chen passe la tête par la porte.',`Prof. Chen : ${c.n} ? Très bon choix. Prends-en soin.`,'Prof. Chen : Au nord, des créatures vivent dans les hautes herbes. Affaiblis-les, puis lance une balle.','Prof. Chen : Mon petit-fils Blue vient de choisir le sien. Tiens, le voilà qui arrive…']:[room?'Il rejoint ton équipe.':'Équipe complète : il t’attend dans le PC.'])]);if(first&&!S.f.win&&!window.NODUEL)await firstDuel()}
function starterScene(c){if(window.FAST)return Promise.resolve(true);return new Promise(done=>{const was=mode;mode='talk';talk=null;held=null;$('learnh').textContent=c.n;
 $('learnb').innerHTML=`<div class="new pickone">${portrait(c.id)}<p>${typeTags(c.id)}</p><p>${c.d}</p></div><button class="mode keep" data-y="1">Choisir ${c.n}</button><button class="mode keep other" data-y="">Regarder les autres</button>`;
 $('learnb').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('learn').hidden=true;mode=was;done(!!b.dataset.y)};$('learn').hidden=false;$('learn').scrollTop=0;if(!cry(c.id))beep(560,.1);if(KB)$('learnb').querySelector('button').focus()})}
// Sans créature, on ne quitte pas le village et on n'entre pas dans les hautes herbes
const tooSoon=(x,y)=>bg===null&&!S.team.length&&(regionAt(x,y)!=='village'||map[y][x]==='h');
const warnAlone=()=>dialog(['Prof. Chen : Attends ! Pas sans une créature à tes côtés !','Prof. Chen : Trois balles t’attendent sur la grande table du laboratoire. Choisis bien.']);
