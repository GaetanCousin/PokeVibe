// Histoire : Blue, le rival, et la Team Rocket (équipes des sbires et de Giovanni : officielles ; Amos et Ariane : contenu propre au jeu, voir data/mods_and_overrides_gen1.json). Les arènes n'en dépendent pas, mais la Flûte vient de M. Fuji
/* Drapeaux dans S.f : win et riv1 à riv6 pour Blue ; n1, n2, nt, n3 et n4 pour la Team Rocket ; passe, scope et flute pour les objets clés */
const has=n=>S.badges.length>=n;
/* ---------- Blue ---------- */
// at : zone de déclenchement [x, y, largeur, hauteur] dans la zone. from / to : nombre de badges pendant lequel la rencontre a lieu (8 : sans fin)
const RIVAL=[
 {id:'riv1',zone:'r22',at:[18,8,8,5],from:0,to:2,get team(){return blueTeam('route-22-1')},say:['Hé ! Tu vas à la Ligue Pokémon ? Laisse tomber, le garde ne laisse passer personne sans badge.','Au fait, ton équipe a progressé ? On va voir ça !'],after:['Pas mal. J’ai eu un coup de mou, c’est tout.','Je file. Il paraît que la Ligue est pleine de vrais dresseurs, il faut que je me prépare !']},
 {id:'riv2',zone:'v3',at:[13,3,2,4],from:1,to:4,get team(){return blueTeam('cerulean-city')},say:['Tiens, tiens ! Tu te traînes encore par ici ?','Moi, j’ai déjà attrapé plein de Pokémon forts et malins. Montre-moi les tiens !'],after:['Oh, ça va, ne te vante pas !','Je suis passé chez Léo, au bout de la Route 25. Son carnet est incroyable. Et il distribue des Passes Bateau.']},
 {id:'riv3',zone:'oceane1',at:[11,3,3,3],from:2,to:5,get team(){return blueTeam('ss-anne')},say:['Bonjour ! Ça alors, on t’a invité aussi ?','Où en est ton Pokédex ? Le mien compte déjà quarante espèces. Allez, en garde !'],after:['Hum ! Au moins, tu élèves bien tes Pokémon.','J’ai vu le capitaine. Il était tout vert. Moi, je ne traîne pas sur un bateau qui tangue.']},
 {id:'riv4',zone:'tourpk1',at:[9,3,4,4],from:2,to:8,get team(){return blueTeam('pokemon-tower')},say:['Qu’est-ce que tu fais ici ? Tes Pokémon ont l’air en pleine forme, pourtant.','Je peux au moins les mettre K.O. ! Allez, viens !'],after:['Quoi ? Espèce de chanceux !','Il y a des types de la Team Rocket là-haut. Pas mes affaires. J’ai un Pokédex à remplir, moi.']},
 {id:'riv6',zone:'tour2',at:[1,5,6,3],from:5,to:8,get team(){return blueTeam('silph-co')},say:['Ah, te voilà ! Je savais que tu viendrais te mêler de ça.','J’ai attendu ici exprès. Le meilleur, c’est moi, et je vais te le prouver !'],after:['Bon. Je dois encore m’entraîner pour la Ligue.','Le chef de ces types est juste au-dessus. Je te le laisse. Ne perds pas, ce serait vexant pour moi.']},
 {id:'riv5',zone:'r22',at:[12,7,4,5],from:8,to:8,get team(){return blueTeam('route-22-2')},say:['Quoi ? Huit badges, toi aussi ? Parfait !','Je vais m’échauffer avec toi avant la Ligue. Tu es prêt à perdre ?'],after:['Ce n’était qu’un échauffement !','On se retrouve là-haut. Le maître de la Ligue, ce sera moi. Salut !']}
];
// Premier duel, au laboratoire, juste après le choix. On peut le perdre sans conséquence, même en Nuzlocke
async function firstDuel(){await dialog(['Blue : Attends un peu ! Papy m’en a donné un aussi, et je l’ai choisi exprès.','Blue : Viens, on les essaie !']);
 const nuz=S.nuz;let r;S.nuz=false;try{r=await fight(trainerTeam('riv0',[[4,5]]),{name:'Blue'})}finally{S.nuz=nuz}
 S.team.forEach(heal);S.f.win=1;S.bag.lanterne+=5;save();refreshNpc();
 await dialog([r==='win'?'Blue : Quoi ? Incroyable ! J’ai pris le mauvais Pokémon !':'Blue : Ouais ! Je suis trop fort, pas vrai ?','Blue : Je vais m’entraîner pour devenir le meilleur. À plus !','Prof. Chen : Ah, ces deux-là… Tiens, voilà 5 Poké Balls. Argenta et sa première arène sont au nord, après Jadielle et la Forêt de Jade.'])}
/* ---------- La Team Rocket ---------- */
// Un chapitre s'ouvre avec open, se termine quand tous ceux de need sont battus, puis joue end. flags : objets clés reçus
const CHAPTERS=[
 {f:'n1',open:()=>has(1),need:['nf1','nf2','na1','na2'],zone:'mont1',goal:'La Team Rocket fouille le Mont Sélénite',end:['Les derniers sbires détalent en abandonnant leur sac.','À l’intérieur : des fossiles, des pierres, et un reçu du Casino de Céladopole.'],gift:{superb:3,superp:3}},
 {f:'n2',open:()=>has(3),need:['nf3','nkey','nfa','ng1'],zone:'casino',goal:'Trouve le repaire de la Team Rocket, sous le Casino de Céladopole',end:['Giovanni quitte la pièce sans se presser.','Sur son bureau, il a laissé le Scope Sylphe. Avec lui, on voit ce que les yeux ne voient pas.','Un dossier est resté ouvert : « Tour Pokémon, Lavanville. Faire parler le vieux Fuji. »'],flags:['scope'],gift:{superp:3,rappel:2}},
 {f:'nt',open:()=>S.f.n2,need:['nt1','nt2','nt3','nt4'],zone:'lav',goal:'Délivre M. Fuji, en haut de la Tour Pokémon de Lavanville',end:['M. Fuji : Merci, mon enfant. Ils voulaient me forcer à travailler pour eux.','M. Fuji : Prends ma Poké Flûte. Elle réveille n’importe quel Pokémon endormi.','M. Fuji : Deux Ronflex barrent les Routes 12 et 16. Tu sauras quoi faire.'],flags:['flute'],gift:{superp:2,soin:3}},
 {f:'n3',open:()=>S.f.nt&&has(5),need:['nf5','nf6','nf7','nf8','nfc'],zone:'v4',goal:'La Team Rocket occupe la Tour Sylphe, à Safrania',end:['Les sbires quittent la tour en courant. Les employés sortent de leurs cachettes.','Le président de la Sylphe te serre la main très longtemps.','Il te confie un prototype unique : la Master Ball. Elle ne rate jamais sa cible.'],gift:{fanal:1},money:5000}
];
const chapter=()=>CHAPTERS.find(c=>!S.f[c.f]&&c.open());
// Membres de la bande : visibles seulement pendant leur chapitre
const NF=(f,zone,tr,x,y,d,s,n,team,say,after,o)=>{const c=CHAPTERS.find(c=>c.f===f);(ZONES[zone].npc??=[]).push({k:'don',s,x,y,d,d0:d,n,tr,team:typeof team==='string'?team.split(' ').map(t=>t.split(':').map(Number)):team,say,after,band:1,si:()=>!S.f[c.f]&&c.open(),...o})};
/* La tour : trois étages, reliés par des escaliers. # = mur ou cloison */
const FLOOR=(...l)=>['###############','###############',...l,'#######.#######'],TOWER={kind:'room',floor:'floorLab',wall:'wallLab',at:'v4',entry:[7,12],exits:[7]};
ZONES.tour1={...TOWER,name:'Tour Sylphe · Accueil',links:{s:{z:'v4',x:27,y:25}},warps:[{x:12,y:2,z:'tour2',tx:11,ty:2,d:2,step:1}],npc:[{k:'petite',s:'visiteuse',x:10,y:10,d:2,n:'Employée',si:()=>!S.f.n3,t:'La Team Rocket est partout ! Leur chef est tout en haut, avec le président.'}],thing:[deco('screenPC',4,8,'« Sylphe SARL. Des Poké Balls, des potions, et de grandes idées. »'),deco('vase',1,11),deco('vase',13,11)],
 grid:FLOOR('#.............#','#.............#','#..####.####..#','#..#.......#..#','#..#.......#..#','#.............#','#..####.####..#','#.............#','#.............#','#.............#')};
ZONES.tour2={...TOWER,name:'Tour Sylphe · 1er étage',links:{},warps:[{x:12,y:2,z:'tour1',tx:11,ty:2,d:2,step:1},{x:2,y:2,z:'tour4',tx:3,ty:2,d:3,step:1}],thing:[deco('crate',5,11,'Une cage vide. L’étiquette indique : « Rare. À vendre. »'),deco('crate',6,11,'Une cage. Quelque chose y a laissé des plumes.'),deco('crate',9,11,'Une cage au verrou forcé, de l’intérieur.'),chest('w40',7,10,'hyperp',2)],
 grid:FLOOR('#......#......#','#......#......#','#..###.#.###..#','#......#......#','#.............#','#......#......#','#..###.#.###..#','#......#......#','#.............#','#.............#').map((l,i)=>i===12?'###############':l)};
// Laboratoires : cinq pièces reliées par des téléporteurs, et une porte à ouvrir avec la Carte Magnétique
const padTo=(x,y,tx,ty)=>({x,y,z:'tour4',tx,ty,d:0,pad:1});
ZONES.tour4={...TOWER,name:'Tour Sylphe · Laboratoires',links:{},
 warps:[{x:2,y:2,z:'tour2',tx:3,ty:2,d:3,step:1},{x:12,y:2,z:'tour3',tx:3,ty:2,d:3,step:1},padTo(4,5,7,11),padTo(1,5,7,5),padTo(6,11,3,5),padTo(9,8,12,8),padTo(11,8,8,8),padTo(13,11,2,11),padTo(4,8,12,11),padTo(1,11,2,5),padTo(6,5,2,4)],
 thing:[shutDoor(10,4,0,()=>!S.f.porte,()=>cardTap()),{k:'lost',id:'cartem',x:1,y:7,t:'Tu trouves la Carte Magnétique ! Elle ouvre les portes verrouillées de la tour.'},deco('screenPC',8,2,'« Les dalles violettes mènent d’une pièce à l’autre. Personne n’a gardé le plan. »'),deco('screenPC',7,7,'« Prototype de Ball : taux de réussite, 100 %. »'),deco('drawers',13,7,'Des éprouvettes rangées par couleur.')],
 grid:FLOOR('#....#....#...#','#....#....#...#','#....#........#','#....#....#...#','###############','#....#....#...#','#....#....#...#','#....#....#...#','#....#....#...#','#....#....#...#').map((l,i)=>i===12?'###############':l)};
ZONES.tour3={...TOWER,name:'Tour Sylphe · Bureau du président',links:{},warps:[{x:2,y:2,z:'tour4',tx:11,ty:2,d:2,step:1}],thing:[deco('screenMap',9,2,'Les plans d’une Poké Ball encore secrète.'),deco('drawers',11,2,'Les brevets de la Sylphe. Des pages et des pages.'),...[4,6,8,10].map(x=>deco('crate',x,9,'Un carton de matériel. La Team Rocket avait déjà tout emballé.'))],
 grid:FLOOR('#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#').map((l,i)=>i===12?'###############':l)};
{const b=ZONES.v4.build.find(b=>b.t);b.to='tour1';delete b.t;b.shut=()=>S.f.n3||chapter()?.f==='n3'?null:'Tour Sylphe. Un écriteau : « Bureaux fermés au public. »'}

NF('n1','mont1','nf1',6,13,0,'rocket','Sbire Rocket',ROCKET_TEAMS.nf1,'On cherche des fossiles, et on n’aime pas les curieux. Team Rocket, tu connais ?','Le chef va me passer un de ces savons…');
NF('n1','mont1','nf2',26,15,0,'rockette','Sbire Rocket',ROCKET_TEAMS.nf2,'Des Pokémon rares, des fossiles… Tout ce qui se vend nous intéresse. Le tien aussi !','Garde-le, va. Il mord.');
NF('n2','casino','nf3',11,2,0,'rocket','Sbire Rocket',ROCKET_TEAMS.nf3,'Je surveille cette affiche ! Euh… je veux dire, je la regarde. Circule !','Notre repaire risque d’être découvert ! Je file prévenir le chef.',{quits:1,si:()=>!S.f.nf3&&chapter()?.f==='n2'});
NF('n2','repaire1','nf4',5,6,1,'rockette','Sbire Rocket',ROCKET_TEAMS.nf4,'Un intrus au sous-sol ! Qui t’a laissé descendre ?','Le chef est en bas. Il n’aime pas être dérangé.');
NF('n2','repaire2','nfa',7,8,1,'dandy','Amos','109:22 48:22 88:24','Amos, bras droit du chef. La Team Rocket vole, revend et recommence. Et tu gênes.','… Passe. Le chef s’occupera de toi.',{lead:1});
NF('n2','repaire2','ng1',10,4,0,'boss','Giovanni','95:25 111:24 115:29','Je suis impressionné. Jusqu’ici, personne n’était arrivé dans ce bureau. Je suis Giovanni, chef de la Team Rocket.','Je vois que tu élèves tes Pokémon avec beaucoup de soin. Un enfant ne comprendrait pas ce que je veux accomplir.',{lead:1});
NF('nt','tourpk3','nt1',4,3,3,'rocket','Sbire Rocket',ROCKET_TEAMS.nt1,'Qu’est-ce que tu veux ? Pourquoi es-tu là ?','Je m’en vais, je m’en vais.');
NF('nt','tourpk3','nt2',7,7,3,'rockette','Sbire Rocket',ROCKET_TEAMS.nt2,'Ce vieux gâteux refuse de travailler pour nous. On ne partira pas sans lui !','Il a une sacrée équipe, ce gamin…');
NF('nt','tourpk3','nt3',10,5,2,'voisine','Ariane','24:25 109:25 44:26','Ariane, de la Team Rocket. Ces crânes valent une fortune, et le vieux Fuji sait où en trouver d’autres.','Le chef avait raison sur toi. Garde ton vieillard.',{lead:1});
NF('n3','tour1','nf5',7,5,0,'rocket','Sbire Rocket',ROCKET_TEAMS.nf5,'La Tour Sylphe appartient à la Team Rocket. La sortie est derrière toi.','L’ascenseur est en panne. Prends l’escalier, au fond à droite.');
NF('n3','tour1','nf6',12,6,1,'rockette','Sbire Rocket',ROCKET_TEAMS.nf6,'Personne ne monte !','Bon, une personne monte.');
NF('n3','tour2','nf7',9,7,3,'dandy','Amos','49:32 53:32 110:35','Encore toi ! Cette fois, pas de cadeau.','Le chef est juste au-dessus. Il t’attend, je crois.');
NF('n3','tour2','nf8',4,3,2,'rockette','Sbire Rocket',ROCKET_TEAMS.nf8,'Le chef est en réunion avec le président. Tu n’iras pas plus loin.','Il va être furieux. Contre moi.');
NF('n3','tour3','nfc',7,5,2,'boss','Giovanni','33:37 115:35 111:37 31:41','Ah, te voilà. Le président et moi parlions affaires. Reste en dehors de ça, ou tu vas le regretter.','Encore perdu ! Oublie la Sylphe pour l’instant. Mais la Team Rocket ne tombera jamais.',{lead:1});

/* ---------- Déroulement ---------- */
const shownNpc=l=>l.filter(n=>!n.si||n.si());
// À appeler quand un drapeau change : fait apparaître ou disparaître les personnages de l'histoire
function refreshNpc(){if(bg===null)penNpc(WORLDMAP.npc);NPC=shownNpc(bg===null?WORLDMAP.npc:(ZONE.npc||[]).filter(n=>n.l4===undefined||n.l4>=(S.run||0)))}
// Après chaque victoire contre la bande : le chapitre est-il terminé ?
async function storyCheck(){for(const c of CHAPTERS){if(S.f[c.f]||!c.open()||!c.need.every(k=>S.f[k]))continue;S.f[c.f]=1;for(const k in c.gift)S.bag[k]+=c.gift[k];for(const k of c.flags||[])S.f[k]=1;if(c.money)S.money+=c.money;save();son('quete',880,.3);
  await dialog([...c.end,`Tu reçois : ${[...(c.flags||[]).map(k=>KEYS[k][0]),...Object.entries(c.gift).map(([k,q])=>`${q} ${itemName(k,q)}`),...(c.money?[coins(c.money)]:[])].join(', ')}.`]);refreshNpc();toast=performance.now()}}
// Blue surgit devant le joueur, le défie, puis repart
const rivalHere=()=>RIVAL.find(r=>{if(S.z!==r.zone||S.f[r.id]||S.badges.length<r.from||S.badges.length>=r.to&&r.to<8||!walk(map[S.y][S.x]))return false;const[x,y]=toWorld(r.zone,r.at[0],r.at[1]);return S.x>=x&&S.y>=y&&S.x<x+r.at[2]&&S.y<y+r.at[3]});
function runway(){let best=null;for(const d of[S.d,...[0,1,2,3].filter(d=>d!==S.d)]){const[a,b]=DIR[d];let k=0;while(k<5&&walk(map[S.y+b*(k+1)]?.[S.x+a*(k+1)])&&!blocked(S.x+a*(k+1),S.y+b*(k+1)))k++;if(k&&(!best||k>best.k+1))best={d,k,a,b}}return best}
async function meet(r){const w=runway();if(!w)return;mode='talk';talk=null;held=null;const n={k:'timea',s:'blue',n:'Blue',x:S.x+w.a*w.k,y:S.y+w.b*w.k,d:[1,0,3,2][w.d]};NPC=[...NPC,n];const hop=async(a,b)=>{n.from={x:n.x,y:n.y,t:performance.now(),ms:gait()};n.x+=a;n.y+=b;await sleep(190)};
 n.alert=performance.now();beep(1040,.12);await sleep(600);n.alert=0;for(let i=1;i<w.k;i++)await hop(-w.a,-w.b);S.d=w.d;await dialog(r.say.map(t=>'Blue : '+t));
 const out=await fight(trainerTeam(r.id,r.team),{name:'Blue',gym:1}),gone=()=>NPC=NPC.filter(q=>q!==n);if(out!=='win'){gone();return out==='lose'?lost():undefined}
 S.f[r.id]=1;save();await dialog([...r.after.map(t=>'Blue : '+t),pay(r.team,40)]);mode='talk';n.d=w.d;for(let i=1;i<w.k;i++)await hop(w.a,w.b);gone();mode='world'}

/* ---------- Objectif affiché ---------- */
const RUMOR={0:'Un passant : La Team Rocket est entrée dans le Mont Sélénite, à l’est…',2:'Un passant : À Céladopole, le Casino serait une couverture. Méfie-toi des hommes en noir.',4:'Un passant : La Team Rocket a pris la Tour Sylphe, à Safrania !'};
const rumor=()=>{const c=chapter();return c&&RUMOR[S.badges.length-1]?[RUMOR[S.badges.length-1]]:[]};
function goal(){if(S.saf&&S.z==='parc')return{t:`Parc Safari : ${S.saf.b} Safari Balls, ${S.saf.n} pas`,z:'parc'};
 const b=S.badges,c=chapter(),next=GYMS.findIndex((g,i)=>!b.includes(i));if(!S.team.length)return{t:'Choisis ta première créature au laboratoire',z:'village'};if(!S.f.met)return{t:'Parle au Prof. Chen, devant le laboratoire',z:'village'};if(!S.f.win&&!b.length)return{t:'Retrouve Blue sur la Route 1',z:'r1'};if(c)return{t:c.goal,z:spotOf(c.zone)};
 if(next<0&&S.f.ligue){const i=GYMS.findIndex((g,i)=>!wonAgain(i));if(i>=0)return{t:`Revanche des champions : ${rematches()} sur ${GYMS.length}. Va à ${ZONES[GYMS[i].town].name}`,z:GYMS[i].town};if((S.f.tb||0)<50)return{t:`Grimpe au Phare Sans Fin : étage ${S.f.tb||0} sur 50`,z:'plateau'}}
 if(next<0)return S.f.ligue?{t:`Complète ton Carnet : ${DEX.filter(c=>S.seen[c.id]===2).length} sur ${DEX.length}`,z:null}:!S.f.force?{t:'Obtiens la CS Force auprès de la Gardienne du Parc Safari',z:'parc'}:{t:'Remporte la Ligue, au bout de la Route 23',z:'plateau'};
 if(next===2&&!S.f.secateur)return S.f.passe?{t:'Monte sur L’Océane, à Carmin sur Mer, et trouve le capitaine',z:'v5'}:{t:'Va voir Léo, au bout de la Route 25, au nord d’Azuria',z:'r25'};if(next===6&&!S.f.surf)return{t:'Obtiens la CS Surf au Parc Safari',z:'parc'};if(next===6&&!S.f.cles)return{t:'Trouve la clé de l’arène dans le Manoir Pokémon, à Cramois’Île',z:'volcan'};
 return{t:`Gagne le Badge ${GYMS[next].b} à ${ZONES[GYMS[next].town].name}`,z:GYMS[next].town}}
