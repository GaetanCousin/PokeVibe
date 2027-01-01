// Après la Ligue : revanches des champions, Ligue renforcée, Phare Sans Fin, Panthéon
/* Drapeaux dans S.f : lw = Ligues gagnées, re0 à re7 = revanches gagnées, rd0 à rd7 = jour de la dernière, tb = meilleur étage, tp = dernier palier récompensé, charme.
   S.tw = ascension en cours : n l'étage, ok s'il est franchi, k le tirage. S.hall = dernières équipes sacrées */
const today=()=>Math.floor(S.t/DAY),capped=l=>Math.min(100,l);
// Donne des objets à une équipe adverse, dans l'ordre
const arm=(team,items)=>(team.forEach((c,i)=>{if(items[i])c.held=items[i]}),team);
// Équipe à partir d'espèces : la dernière est la plus forte
const squad=(ids,l)=>ids.map((id,i)=>[id,i===ids.length-1?l:l-2+i%2]);

/* ---------- Revanches des champions ---------- */
const REMATCH=[
 {ids:[141,139,142,112,95,76],gift:'galet',say:'La pierre a eu le temps de se polir. Cette fois, je ne retiens rien.'},
 {ids:[73,134,131,80,130,121],gift:'perle',say:'Tu as connu la marée. Voici la tempête.'},
 {ids:[82,125,101,135,26],gift:'pile',say:'J’ai doublé la tension depuis ta dernière visite !'},
 {ids:[114,47,103,71,45,3],gift:'graine',say:'Mon jardin se souvient de toi. Il a mis des épines.'},
 {ids:[89,42,110,34,94,49],gift:'fiole',say:'J’ai une nouvelle formule. Tu seras la première personne à l’essayer.'},
 {ids:[122,124,80,97,103,65],gift:'miroir',say:'J’ai vu ce combat cent fois. Je n’ai jamais vu la fin.'},
 {ids:[136,78,126,38,6,59],gift:'braisel',say:'Le volcan dormait encore, la dernière fois. Plus maintenant.'},
 {ids:[28,51,105,34,112,31],gift:'argile',say:'Tout le monde finit par revenir sur terre. Même les maîtres.'}
];
const wonAgain=i=>S.f['re'+i]||0,rematches=()=>GYMS.filter((g,i)=>wonAgain(i)).length;
const canRematch=i=>!!S.f.ligue&&S.badges.includes(i)&&S.f['rd'+i]!==today();
async function rematch(i){const g=GYMS[i],r=REMATCH[i],k=wonAgain(i),l=capped(64+i+k*4);
 if(!canRematch(i))return dialog([`${g.n} : Quel combat ! Laisse-moi souffler. Reviens demain, je serai encore plus fort${[1,3,5].includes(i)?'e':''}.`]);
 if(!await ask(`${g.n} : ${k?'Encore une revanche ?':r.say} (niveau ${l})`,[['Combattre',1],['Plus tard',0]]))return;
 const out=await fight(arm(trainerTeam('revanche'+i,squad(r.ids,l)),['plume','baie','plastron','prune','bandeau'].slice(0,r.ids.length-1).concat(r.gift)),{name:g.n,gym:1});
 if(out==='lose')return lost();if(out!=='win')return;
 S.f['re'+i]=k+1;S.f['rd'+i]=today();const lines=[`${g.n} : ${k?'Tu ne laisses vraiment rien passer.':'Même à pleine puissance… Tu mérites mieux qu’un badge.'}`];
 if(!k){S.bag[r.gift]++;lines.push(`Tu reçois : 1 ${ITEM[r.gift].n}.`)}lines.push(pay([[0,l]],80));
 if(!k&&rematches()===GYMS.length&&!S.f.charme){S.f.charme=1;lines.push('Les huit champions ont perdu leur revanche ! Ils t’offrent ensemble le Charme Irisé.','Les créatures chromatiques apparaissent maintenant trois fois plus souvent.')}
 save();son('quete',880,.3);return dialog(lines)}


/* ---------- Ligue renforcée ---------- */
const leagueWins=()=>S.f.ligue?S.f.lw||1:0;
const MASTERS=[
 {more:121,items:['prune','baie','plume','plastron','bandeau'],say:'Encore toi ? Tant mieux. J’ai laissé la porte du congélateur ouverte.'},
 {more:62,items:['plastron','griffe2','baie','plume','bandeau'],say:'J’ai soulevé la montagne, puis je l’ai reposée. À toi !'},
 {more:97,items:['plume','baie','prune','focus','griffe2'],say:'Les murmures ne parient plus contre toi. Ils ont appris.'},
 {more:131,items:['baie','plume','plastron','griffe2','bandeau'],say:'Les dragons n’oublient ni les visages, ni les défaites.'},
 {more:59,items:['plume','prune','bandeau','plastron','baie','focus'],say:'Tu crois que j’allais te laisser le titre sans me battre ? Montre-moi comment on le garde !'}
];
const leagueTeam=i=>{const w=leagueWins(),m=LIGUE[i];if(!w)return trainerTeam('ligue'+i,m.team);const up=Math.min(38,w*4);return arm(trainerTeam('ligue'+i,[[MASTERS[i].more,capped(m.team[0][1]+up)],...m.team.map(([id,l])=>[id,capped(l+up)])]),MASTERS[i].items)};
// À la victoire finale : le Panthéon garde l'équipe, et la récompense dépend du nombre de titres. Renvoie les répliques
function crown(){const w=leagueWins()+1;S.f.ligue=1;S.f.lw=w;(S.hall??=[]).unshift({w,team:S.team.map(c=>({id:c.id,l:c.l,shiny:!!c.shiny}))});S.hall.length=Math.min(5,S.hall.length);
 if(w===1)return['Les huit champions d’arène ont entendu la nouvelle : ils réclament leur revanche !','Et sur le Plateau, une lumière vient de s’allumer. Le Phare Sans Fin t’ouvre sa porte.'];
 if(w===2){S.bag.ecaille++;return['Tu reçois : 1 Écaille Lustrée.','La Ligue deviendra encore plus forte la prochaine fois.']}
 S.bag.hyperb+=5;S.bag.rappel+=3;return[`${w} titres ! Tu reçois : 5 Hyper Balls, 3 Rappels.`]}

/* ---------- Le Phare Sans Fin ---------- */
const PRIZES={10:{pain:1,hyperp:3},20:{fanal:1},30:{noire:1},40:{fanal:1,rappel:5},50:{flamme:1}},prizeOf=n=>PRIZES[n]||{fanal:1,rappel:3};
const KEEPERS=[
 {n:'Giovanni',s:'boss',ids:[53,51,112,31,34,115],say:'Je reprends tout depuis le début, étage par étage. Voyons si tu as progressé, toi aussi.'},
 ...[0,1,2,3,4].map(i=>({i})),
 {n:'Ariane',s:'voisine',ids:[24,45,110,94,78,89],say:'La Team Rocket, c’est fini. Alors je m’occupe comme je peux.'},
 {n:'Amos',s:'dandy',ids:[101,82,26,135,89,125],say:'Ici, au moins, le courant est gratuit.'}
];
const FOLK=['Je monte depuis ce matin. Toi aussi ?','On m’a dit que la vue était belle, plus haut.','Personne ne passe sans combattre. C’est la règle du Phare.','Je vis à cet étage. Enfin, presque.','Compter les marches, j’ai arrêté à mille.','Tu entends la mer ? Moi, je n’entends que ton équipe qui tremble.'];
const RARE=[144,145,146,150,151],FINALS=()=>DEX.map(c=>c.id).filter(id=>!EVO[id]&&!RARE.includes(id)&&id!==132);
const KIT_UP=['baie','bandeau','plume','plastron','prune','griffe2','focus','pain'];
// Adversaire d'un étage : tiré au sort au départ, le même si on recharge la page
function floorFoe(n){const r=seeded(`phare${S.tw?.k||0}-${n}`),l=55+Math.round(n*.6),take=a=>a.splice(r()*a.length|0,1)[0];
 if(n%10===0){const b=KEEPERS[(n/10-1)%KEEPERS.length],m=b.i===undefined?b:{...LIGUE[b.i],ids:[MASTERS[b.i].more,...LIGUE[b.i].team.map(t=>t[0])],say:MASTERS[b.i].say};return{boss:1,n:m.n,s:m.s,k:m.k||'don',say:m.say,key:(m.n==='Blue'?'riv':'')+'phare'+n,team:squad(m.ids,l),items:['plume','baie','plastron','bandeau','griffe2','focus'],pay:60}}
 const t=TRAINERS[r()*TRAINERS.length|0],five=n%5===0,pool=FINALS(),ids=Array.from({length:five?4:3},()=>take(pool)),kit=[...KIT_UP],has=five?4:n>25?3:n>10?2:0;if(n>30&&n%5===4)ids[2]=RARE[r()*4|0];
 return{n:t.n,s:t.s,k:'don',say:FOLK[r()*FOLK.length|0],key:'phare'+n,team:squad(ids,l),items:Array.from({length:has},()=>take(kit)),pay:five?35:20}}
const floorNpc=()=>{const n=S?.tw?.n||1,f=floorFoe(n);return{k:f.k,s:f.s,x:5,y:3,d:0,n:f.n,act:'etage'}};
const LIT={floor:'floorLab',wall:'wallLab'};
ZONES.phare={kind:'room',...LIT,name:'Phare Sans Fin',links:{s:{z:'plateau',x:20,y:11}},npc:[{k:'mamie',s:'capitaine',x:5,y:3,d:0,n:'Gardienne du Phare',act:'phare'},{k:'soin',x:8,y:3,d:0,n:'Soigneuse'}],
 thing:[deco('screenMap',2,2,'Une coupe du Phare. Le dessin continue hors du cadre, et sur le mur.'),deco('vase',1,7),deco('vase',9,7),deco('statue',2,5,'« La lumière d’abord, le sommet ensuite. »')]};
ZONES.etage={kind:'room',...LIT,at:'plateau',get name(){return`Phare Sans Fin · Étage ${S?.tw?.n||1}`},links:{s:{z:'phare',x:5,y:6}},get npc(){return S?[floorNpc()]:[]},
 thing:[deco('statue',2,3,'Une lentille de phare, grande comme une porte.'),deco('statue',8,3,'Une lentille de phare, grande comme une porte.')]};
const goFloor=n=>{S.tw={...S.tw,n,ok:0};travel({z:'etage',x:5,y:5,d:1})};
const goLobby=()=>{S.tw=null;travel({z:'phare',x:5,y:5,d:1})};
QACT.phare=async n=>{const best=S.f.tb||0,from=Math.floor(best/10)*10+1;
 if(!S.f.phare){S.f.phare=1;save();await dialog([`${n.n} : Voilà donc la lumière que j’attendais. Bienvenue au Phare Sans Fin.`,`${n.n} : Un adversaire par étage, et chaque étage est plus dur que le précédent.`,`${n.n} : Entre deux étages, ton équipe reprend un peu de forces. Tous les cinq étages, elle est entièrement soignée. Tous les dix, un gardien t’attend, avec une récompense.`,`${n.n} : Une défaite te ramène ici, sans rien te coûter.`,...(S.nuz?[`${n.n} : Attention : tes règles Nuzlocke valent aussi ici.`]:[])])}
 const go=await ask(`${n.n} : ${best?`Ton record : étage ${best}. `:''}D’où veux-tu partir ?`,[['Étage 1',1],...(from>1?[[`Étage ${from}`,from]]:[]),['Pas maintenant',0]]);
 if(go){S.tw={k:dice('tour')()*1e6|0};goFloor(go)}};
QACT.etage=async()=>{if(!S.tw)return goLobby();const n=S.tw.n;
 if(!S.tw.ok){const f=floorFoe(n);await dialog([`${f.n} : ${f.say}`]);const r=await fight(arm(trainerTeam(f.key,f.team),f.items),{name:f.n,look:f.s,gym:f.boss});
  if(r==='lose'){if(S.nuz)return gameOver();S.team.forEach(heal);goLobby();return dialog([`Gardienne du Phare : Étage ${n}. C’est déjà haut ! Ton équipe est soignée.`])}
  if(r!=='win')return;S.tw.ok=1;const lines=[`Étage ${n} franchi !${n>(S.f.tb||0)?' C’est ton record.':''}`,pay(f.team,f.pay)];S.f.tb=Math.max(S.f.tb||0,n);
  if(n%10===0&&n>(S.f.tp||0)){S.f.tp=n;const p=prizeOf(n);for(const k in p)S.bag[k]+=p[k];lines.push(`Récompense du gardien : ${Object.entries(p).map(([k,q])=>`${q} ${itemName(k,q)}`).join(', ')}.`)}
  if(n%5===0){S.team.forEach(heal);lines.push('Une lumière douce tombe du sommet : toute ton équipe est soignée.')}else for(const c of S.team)if(c.hp>0)c.hp=Math.min(maxHp(c),c.hp+Math.ceil(maxHp(c)*.25));
  save();son('quete',880,.25);await dialog(lines)}
 const v=await ask(`L’escalier vers l’étage ${n+1} est ouvert.`,[['Monter',2],['Souffler un peu',0],['Redescendre',1]]);
 if(v===2)goFloor(n+1);else if(v===1)goLobby()};

/* ---------- Panthéon, dans l'onglet Badges ---------- */
const hallBox=()=>!S.f.ligue?'':`<h3>Panthéon</h3><ul><li><span><b>Ligue remportée ${leagueWins()} fois</b><small>Revanches des champions : ${rematches()} sur ${GYMS.length}</small></span></li><li><span><b>Phare Sans Fin</b><small>${S.f.tb?`Record : étage ${S.f.tb}`:'Pas encore gravi. Il se trouve au Plateau Indigo.'}</small></span></li>${(S.hall||[]).map(h=>`<li class="hall"><span><b>Titre n° ${h.w}</b><span class="six">${h.team.map(c=>`<i><img alt="${dex(c.id).n}" src="${iconURL(c.id)}"><small>${c.l}${c.shiny?STAR:''}</small></i>`).join('')}</span></span></li>`).join('')}</ul>`;
// Remet au propre ce qui vient d'une ancienne partie ou d'un code
function fixAfter(s){s.saf=s.saf&&s.saf.b>0&&s.saf.n>0?s.saf:null;s.hall=(Array.isArray(s.hall)?s.hall:[]).filter(h=>Array.isArray(h?.team)&&h.team.every(c=>dex(c?.id)?.id===c?.id)).slice(0,5).map(h=>({w:+h.w||1,team:h.team.slice(0,6).map(c=>({id:c.id,l:+c.l||1,shiny:!!c.shiny}))}));
 const n=s.tw?.n;s.tw=Number.isInteger(n)&&n>0?{n,ok:s.tw.ok?1:0,k:+s.tw.k||0}:null;if(s.z==='etage'&&!s.tw)Object.assign(s,{z:'phare',x:5,y:5,fx:5,fy:6,d:1})}
