// Échanges, dons, cannes et bicyclette. Les échanges viennent de TRADES (src/donnees.js) : [donné, reçu, lieu]
/* Drapeaux dans S.f : troc1 à troc9, canne1 à canne3, bon (Bon Commande), velo */
const TRADERS=[['r2',5,3,'jeune','Marcelin','petite'],['r5',9,3,'rousse','Zélie','petite'],['r11',18,6,'voyageur','Thierry','don'],['v3',15,6,'fillette','Lola','petite'],['v5',19,3,'dandy','Lucas','don'],['r18',24,6,'garcon','Marc','don'],['volcan',10,4,'assistant','Doris','petite'],['volcan',19,4,'jardiniere','Capucine','mamie'],['volcan',14,20,'matelot','Marin','don']];
TRADERS.forEach(([z,x,y,s,n,k],i)=>{const[a,b]=TRADES[i];(ZONES[z].npc??=[]).push({k,s,x,y,d:0,n,act:'troc',tq:i});(OTHER_WAYS[b]??=[]).push(['Échange',`${n}, ${ZONES[z].name} · contre un n° ${a}, au même niveau`])});
QACT.troc=async n=>{const[a,b]=TRADES[n.tq],f='troc'+(n.tq+1),A=dex(a).n,Z=dex(b).n;if(S.f[f])return dialog([`${n.n} : ${A} se plaît beaucoup avec moi. Et ${Z}, il va bien ?`]);
 const l=[...S.team,...S.box].filter(c=>c.id===a&&!c.dead);if(!l.length)return dialog([`${n.n} : Je cherche un ${A}. Si tu m’en apportes un, je te donne mon ${Z} !`]);
 l.sort((x,y)=>y.l-x.l);const c=await ask(`${n.n} : Oh, un ${A} ! Tu me l’échanges contre mon ${Z} ? Il aura le même niveau.`,[...l.slice(0,4).map(c=>[`Donner ${A}, niv. ${c.l}${c.shiny?' ★':''}`,c]),['Non merci',0]]);if(!c)return;
 if(c.held)S.bag[c.held]++;const in_=S.team.includes(c)?S.team:S.box;in_[in_.indexOf(c)]=make(b,c.l);S.f[f]=1;S.seen[b]=2;save();son('capture',780,.2);return dialog([`Tu échanges ${A} contre ${Z}, niveau ${c.l} !`,`${n.n} : Merci ! Prends bien soin de ${Z}.`])};
// Lokhlass, offert par un employé de la Tour Sylphe
ZONES.tour2.npc=[...(ZONES.tour2.npc||[]),{k:'don',s:'assistant',x:3,y:10,d:0,n:'Employé',gift:131,gl:15}];(OTHER_WAYS[131]??=[]).push(['Don',`Employé, ${ZONES.tour2.name} · niv. 15`]);
// Le vendeur de Magicarpe, devant le Mont Sélénite
ZONES.r3.npc=[...(ZONES.r3.npc||[]),{k:'don',s:'dandy',x:29,y:3,d:0,n:'Vendeur',act:'magi'}];(OTHER_WAYS[129]??=[]).push(['Achat','Vendeur, Route 3 · 500 coins · niv. 5']);
QACT.magi=async n=>{const c=dex(129).n;if(S.f.magi)return dialog([`${n.n} : Ni repris, ni échangé !`]);if(!await ask(`${n.n} : Une affaire en or ! Un superbe ${c}, pour 500 coins seulement. Tu le prends ?`,[['Oui',1],['Non',0]]))return;
 if(S.money<500)return dialog([`${n.n} : Reviens quand tu auras de quoi payer.`]);if(S.team.length>5&&S.box.length>=BOX_MAX)return dialog([`${n.n} : Tu n’as plus de place pour lui.`]);S.money-=500;S.f.magi=1;(S.team.length<6?S.team:S.box).push(make(129,5));S.seen[129]=2;save();son('capture',780,.2);return dialog([`Tu reçois ${c}, niveau 5 !`,`${n.n} : Je t’ai bien eu… Euh, bonne route !`])};
/* Cannes : chacune attire d'autres créatures */
const ROD=[['old','canne1','Canne'],['good','canne2','Super Canne'],['super','canne3','Méga Canne']];
for(const[z,x,y,s,i,say]of[['v5',26,19,'pecheur',0,'Tu veux apprendre à pêcher ? Commence avec cette vieille Canne.'],['v7',30,5,'pecheur',1,'Tu te débrouilles, au bord de l’eau ? Cette canne va plus loin.'],['cote',11,27,'ancien',2,'J’ai pêché toute ma vie avec celle-ci. Elle attrape ce que les autres ratent.']])ZONES[z].npc=[...(ZONES[z].npc||[]),{k:'pecheur',s,x,y,d:0,n:'Maître pêcheur',act:'canne',rod:i,say}];
QACT.canne=n=>{const[,f,c]=ROD[n.rod];return give(n,f,[n.say,'Mets-toi face à l’eau, et lance.',`Tu reçois la ${c} !`],'Alors, ça mord ?')};
/* Bicyclette : le Président du Fan Club donne un bon, le vélociste d'Azuria l'échange */
ZONES.v5.npc.push({k:'mamie',s:'ancien',x:9,y:4,d:0,n:'Président du Fan Club',act:'bon'});ZONES.v3.npc.push({k:'don',s:'ouvrier',x:22,y:15,d:0,n:'Vélociste',act:'velo'});
QACT.bon=n=>give(n,'bon',['Mon Pokémon à moi est le plus beau de tous. Sa fourrure, son regard, sa démarche… Tu m’écoutes ?','Quelle patience ! Prends ce bon, le vélociste d’Azuria l’acceptera.','Tu reçois le Bon Commande !'],'Je t’ai déjà parlé de sa démarche ?');
QACT.velo=n=>S.f.bon?give(n,'velo',['Un Bon Commande ? Alors ce vélo est à toi !','Tu reçois la Bicyclette ! Elle se trouve dans ton sac, au rayon Rares.'],'Elle roule bien ?'):dialog([`${n.n} : Ce modèle coûte 1 000 000 de coins.`,`${n.n} : Le Président du Fan Club, à Carmin sur Mer, donne parfois un bon à ceux qui l’écoutent.`]);
const biking=()=>!!(S.f.velo&&S.bike&&bg===null&&map[S.y]?.[S.x]!=='w');
