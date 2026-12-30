// Histoire : les retrouvailles avec Timéa et la bande des Naufrageurs. Facultative : elle ne bloque ni les arènes ni la Ligue
/* Drapeaux dans S.f : win et riv2 à riv5 pour Timéa, n1 à n4 pour les chapitres des Naufrageurs */
const has=n=>S.badges.length>=n;
/* ---------- Timéa ---------- */
// at : zone de déclenchement [x, y, largeur, hauteur] dans la zone. from / to : nombre de badges pendant lequel la rencontre a lieu
const RIVAL=[
 {id:'riv2',zone:'r4',at:[2,4,9,9],from:1,to:3,team:[[16,16],[63,16],[4,18]],say:['Tiens, la montagne ne t’a pas mangé !','J’ai une nouvelle venue dans l’équipe. Elle se téléporte quand on la contrarie. On teste ?'],after:['Bon… elle s’est encore téléportée au mauvais moment.','Méfie-toi : j’ai croisé des gens louches dans les galeries. Ils se font appeler les Naufrageurs.']},
 {id:'riv3',zone:'v5',at:[2,13,11,2],from:2,to:5,team:[[17,26],[64,27],[111,26],[5,28]],say:['Voltane ! J’ai failli arriver la première.','Regarde un peu qui a grandi. Prépare-toi, je ne retiens plus mes coups !'],after:['Tu progresses aussi vite que moi. C’est agaçant.','Les lumières de la ville clignotent depuis ce matin. La centrale, au nord, est censée être abandonnée… non ?']},
 {id:'riv4',zone:'v7',at:[17,2,2,10],from:4,to:7,team:[[18,38],[64,38],[111,38],[129,37],[6,40]],say:['Quatre badges ! Moi aussi. Enfin, presque.','J’ai un petit nouveau qui ne sait rien faire, à part éclabousser. J’y crois quand même.'],after:['Il a éclaboussé avec conviction, c’est déjà ça.','La Tour des Songes n’éteint plus ses lumières la nuit. Je vais aller voir ça de près.']},
 {id:'riv5',zone:'r22',at:[12,7,4,5],from:8,to:8,team:[[18,50],[65,50],[112,50],[130,51],[6,53]],say:['Huit badges. Alors c’est vrai, on y est.','Avant la Grotte Finale, je veux savoir où j’en suis. Ne me fais pas de cadeau !'],after:['Je sais ce qu’il me manque, maintenant.','Je pars devant. La prochaine fois, ce sera tout en haut !']}
];
/* ---------- Les Naufrageurs ---------- */
// Un chapitre s'ouvre avec open, se termine quand tous ceux de need sont battus, puis joue end
const CHAPTERS=[
 {f:'n1',open:()=>has(1),need:['nf1','nf2'],zone:'mont1',goal:'Des voleurs rôdent dans la Montagne du Guet',end:['Les deux voleurs détalent en abandonnant leur sac.','À l’intérieur : des cages vides, et un carnet. « Éteindre les phares. Attirer les trois oiseaux. Capitaine C. »'],gift:{superb:3,superp:3}},
 {f:'n2',open:()=>has(3),need:['nf3','nf4','nfa'],zone:'centrale',goal:'Quelqu’un vole le courant de la Centrale Abandonnée',end:['La machine des Naufrageurs s’arrête. Au loin, les lumières de Voltane cessent de clignoter.','Fanal a laissé tomber un badge d’accès : « Tour des Songes, Cité-des-Songes ».'],gift:{superp:3,rappel:2}},
 {f:'n3',open:()=>S.f.n2&&has(5),need:['nf5','nf6','nf7','nf8','nfc'],zone:'v4',goal:'Entre dans la Tour des Songes, à la Cité-des-Songes',end:['Les cages s’ouvrent une à une. Des dizaines de créatures filent par les fenêtres.','Timéa : Tu as fait ça sans moi ?! … Bon, j’avoue, je me suis perdue au rez-de-chaussée.','Dans le bureau du capitaine, tu trouves la Balle Fanal. Elle ne rate jamais sa cible, mais il n’y en a qu’une.'],gift:{fanal:1}},
 {f:'n4',open:()=>S.f.n3&&has(7),need:['nf9','nfb','nfd'],zone:'ruine',goal:'Les Naufrageurs se cachent dans le manoir en ruines de Cendrebourg',end:['Corvane pose sa longue-vue et regarde la mer un long moment.','Corvane : J’ai grandi dans ce phare. Quand on l’a éteint, personne n’est venu nous chercher. Je voulais qu’on nous voie.','Corvane : Garde ta lumière allumée. C’est tout ce que je te demande.','La bande des Naufrageurs est dissoute. Toute la région te remercie !'],gift:{hyperb:5,rappel:3},money:10000}
];
const chapter=()=>CHAPTERS.find(c=>!S.f[c.f]&&c.open());
// Membres de la bande : visibles seulement pendant leur chapitre
const NF=(ch,zone,tr,x,y,d,s,n,team,say,after,o)=>{const c=CHAPTERS[ch];(ZONES[zone].npc??=[]).push({k:'don',s,x,y,d,d0:d,n,tr,team:team.split(' ').map(t=>t.split(':').map(Number)),say,after,band:1,si:()=>!S.f[c.f]&&c.open(),...o})};
/* La tour : trois étages, reliés par des escaliers. # = mur ou cloison */
const FLOOR=(...l)=>['###############','###############',...l,'#######.#######'],TOWER={kind:'room',floor:'floorLab',wall:'wallLab',at:'v4',entry:[7,12],exits:[7]};
ZONES.tour1={...TOWER,name:'Tour des Songes · Accueil',links:{s:{z:'v4',x:27,y:25}},warps:[{x:12,y:2,z:'tour2',tx:11,ty:2,d:2,step:1}],npc:[{k:'timea',x:10,y:10,d:2,n:'Timéa',si:()=>!S.f.n3,t:'Il y a des Naufrageurs partout ! Occupe-toi des étages, je… je surveille l’ascenseur.'}],thing:[deco('screenPC',4,8,'« Projet Nuit Noire. Phares éteints : 0 sur 12. »'),deco('vase',1,11),deco('vase',13,11)],
 grid:FLOOR('#.............#','#.............#','#..####.####..#','#..#.......#..#','#..#.......#..#','#.............#','#..####.####..#','#.............#','#.............#','#.............#')};
ZONES.tour2={...TOWER,name:'Tour des Songes · 1er étage',links:{},warps:[{x:12,y:2,z:'tour1',tx:11,ty:2,d:2,step:1},{x:2,y:2,z:'tour3',tx:3,ty:2,d:3,step:1}],thing:[deco('crate',5,11,'Une cage vide. L’étiquette indique : « Rare. À vendre. »'),deco('crate',6,11,'Une cage. Quelque chose y a laissé des plumes.'),deco('crate',9,11,'Une cage au verrou forcé, de l’intérieur.'),chest('w40',7,10,'hyperp',2)],
 grid:FLOOR('#......#......#','#......#......#','#..###.#.###..#','#......#......#','#.............#','#......#......#','#..###.#.###..#','#......#......#','#.............#','#.............#').map((l,i)=>i===12?'###############':l)};
ZONES.tour3={...TOWER,name:'Tour des Songes · Bureau du capitaine',links:{},warps:[{x:2,y:2,z:'tour2',tx:3,ty:2,d:3,step:1}],thing:[deco('screenMap',9,2,'Une carte de la région. Douze phares y sont barrés d’une croix.'),deco('drawers',11,2,'Des registres de créatures volées. Il y en a des pages et des pages.'),...[4,6,8,10].map(x=>deco('crate',x,9,'Des créatures te regardent à travers les barreaux.'))],
 grid:FLOOR('#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#').map((l,i)=>i===12?'###############':l)};
{const b=ZONES.v4.build.find(b=>b.t);b.to='tour1';delete b.t;b.shut=()=>S.f.n3||chapter()?.f==='n3'?null:'Tour des Songes. Un écriteau : « Bureaux fermés au public. Accès sur badge. »'}

NF(0,'mont1','nf1',6,9,0,'matelot','Naufrageur','19:11 41:12','Hé ! Cette galerie est à nous. File, ou tu finis dans une cage !','Le capitaine va me passer un de ces savons…');
NF(0,'mont1','nf2',18,18,0,'matelot','Naufrageuse','23:12 109:13','On cherche des créatures rares. La tienne fera l’affaire !','Garde-la, va. Elle mord.');
NF(1,'centrale','nf3',11,16,0,'matelot','Naufrageur','20:29 109:30','Tu viens pour l’électricité ? Trop tard, on a tout pris.','Il fait bien noir, tout d’un coup.');
NF(1,'centrale','nf4',7,5,0,'matelot','Naufrageuse','24:30 42:31','Le chef nourrit une machine. Je ne pose pas de questions.','J’aurais dû poser des questions.');
NF(1,'centrale','nfa',17,12,0,'dandy','Fanal','101:32 82:32 89:34','Fanal, bras droit du capitaine. Avec ce courant, notre faux phare brillera plus fort que tous les autres. L’oiseau de foudre suivra la lumière !','Éteint. Je suis éteint.',{lead:1});
NF(2,'tour1','nf5',7,5,0,'matelot','Naufrageur','42:43 110:44','Les visites, c’est fini. La sortie est derrière toi.','L’ascenseur est en panne. Prends l’escalier, au fond à droite.');
NF(2,'tour1','nf6',12,6,1,'matelot','Naufrageuse','24:44 89:44','Personne ne monte !','Bon, une personne monte.');
NF(2,'tour2','nf7',9,7,3,'matelot','Naufrageur','28:45 53:45','Pas touche aux cages ! C’est de la marchandise.','Tu as raison, ce ne sont pas des marchandises.');
NF(2,'tour2','nf8',4,3,2,'matelot','Naufrageuse','94:45 97:45','Le capitaine est juste au-dessus. Tu n’iras pas plus loin.','Elle va être furieuse. Contre moi.');
NF(2,'tour3','nfc',7,5,2,'voisine','Capitaine Corvane','53:46 94:47 89:47 142:48','Alors c’est toi, le grain de sable. Sais-tu ce qu’est un naufrageur ? Quelqu’un qui allume une fausse lumière, et qui attend.','Une tour, ça se quitte. Une idée, non. Je connais un endroit où le feu ne meurt jamais.',{lead:1});
NF(3,'ruine','nf9',16,19,0,'matelot','Naufrageur','110:48 42:49','Tu nous suis partout, ma parole !','Je crois que je vais redevenir pêcheur.');
NF(3,'ruine','nfb',11,15,0,'costaud','Brise-Lame','68:50 76:50 112:50','Moi, c’est Brise-Lame. Le capitaine réfléchit, moi je casse.','Cassé. C’est moi qui suis cassé.',{lead:1});
NF(3,'ruine','nfd',7,7,0,'voisine','Capitaine Corvane','53:51 110:51 94:52 142:52 131:54','Sous ces cendres dort le plus vieux phare de la région. Je vais le rallumer, et les trois oiseaux viendront. Écarte-toi.','… Tu as gagné. Et la lumière est restée éteinte.',{lead:1});

/* ---------- Déroulement ---------- */
const shownNpc=l=>l.filter(n=>!n.si||n.si());
// À appeler quand un drapeau change : fait apparaître ou disparaître les personnages de l'histoire
function refreshNpc(){NPC=shownNpc(bg===null?WORLDMAP.npc:(ZONE.npc||[]).filter(n=>n.l4===undefined||n.l4>=(S.run||0)))}
// Après chaque victoire contre la bande : le chapitre est-il terminé ?
async function storyCheck(){for(const c of CHAPTERS){if(S.f[c.f]||!c.open()||!c.need.every(k=>S.f[k]))continue;S.f[c.f]=1;for(const k in c.gift)S.bag[k]+=c.gift[k];if(c.money)S.money+=c.money;save();son('quete',880,.3);
  await dialog([...c.end,`Tu reçois : ${[...Object.entries(c.gift).map(([k,q])=>`${q} ${itemName(k,q)}`),...(c.money?[coins(c.money)]:[])].join(', ')}.`]);refreshNpc();toast=performance.now()}}
// Timéa surgit devant le joueur, le défie, puis repart
const rivalHere=()=>RIVAL.find(r=>{if(S.z!==r.zone||S.f[r.id]||S.badges.length<r.from||S.badges.length>=r.to&&r.to<8||!walk(map[S.y][S.x]))return false;const[x,y]=toWorld(r.zone,r.at[0],r.at[1]);return S.x>=x&&S.y>=y&&S.x<x+r.at[2]&&S.y<y+r.at[3]});
function runway(){let best=null;for(const d of[S.d,...[0,1,2,3].filter(d=>d!==S.d)]){const[a,b]=DIR[d];let k=0;while(k<5&&walk(map[S.y+b*(k+1)]?.[S.x+a*(k+1)])&&!blocked(S.x+a*(k+1),S.y+b*(k+1)))k++;if(k&&(!best||k>best.k+1))best={d,k,a,b}}return best}
async function meet(r){const w=runway();if(!w)return;mode='talk';talk=null;held=null;const n={k:'timea',n:'Timéa',x:S.x+w.a*w.k,y:S.y+w.b*w.k,d:[1,0,3,2][w.d]};NPC=[...NPC,n];const hop=async(a,b)=>{n.from={x:n.x,y:n.y,t:performance.now(),ms:gait()};n.x+=a;n.y+=b;await sleep(190)};
 n.alert=performance.now();beep(1040,.12);await sleep(600);n.alert=0;for(let i=1;i<w.k;i++)await hop(-w.a,-w.b);S.d=w.d;await dialog(r.say.map(t=>'Timéa : '+t));
 const out=await fight(trainerTeam(r.id,r.team),{name:'Timéa',gym:1}),gone=()=>NPC=NPC.filter(q=>q!==n);if(out!=='win'){gone();return out==='lose'?lost():undefined}
 S.f[r.id]=1;save();await dialog([...r.after.map(t=>'Timéa : '+t),pay(r.team,40)]);mode='talk';n.d=w.d;for(let i=1;i<w.k;i++)await hop(w.a,w.b);gone();mode='world'}

/* ---------- Objectif affiché ---------- */
const RUMOR={0:'Un passant : Des gens louches sont entrés dans la Montagne du Guet, à l’est…',2:'Un passant : Les lampes clignotent ! Quelqu’un vole le courant de la Centrale, au nord.',4:'Un passant : La Tour des Songes reste allumée toute la nuit, à la Cité-des-Songes. Bizarre, pour des bureaux fermés.',6:'Un passant : On a vu de la fumée au manoir en ruines, à l’ouest de l’île.'};
const rumor=()=>{const c=chapter();return c&&RUMOR[S.badges.length-1]?[RUMOR[S.badges.length-1]]:[]};
function goal(){const b=S.badges,c=chapter(),next=GYMS.findIndex((g,i)=>!b.includes(i));if(!S.team.length)return{t:'Choisis ta première créature au laboratoire',z:'village'};if(!S.f.met)return{t:'Parle à Solveig, devant le laboratoire',z:'village'};if(!S.f.win&&!b.length)return{t:'Retrouve Timéa sur la Route 1',z:'r1'};if(c)return{t:c.goal,z:spotOf(c.zone)};
 if(next<0&&S.f.ligue){const i=GYMS.findIndex((g,i)=>!wonAgain(i));if(i>=0)return{t:`Revanche des champions : ${rematches()} sur ${GYMS.length}. Va à ${ZONES[GYMS[i].town].name}`,z:GYMS[i].town};if((S.f.tb||0)<50)return{t:`Grimpe au Phare Sans Fin : étage ${S.f.tb||0} sur 50`,z:'plateau'}}
 if(next<0)return S.f.ligue?{t:`Complète ton Carnet : ${DEX.filter(c=>S.seen[c.id]===2).length} sur ${DEX.length}`,z:null}:{t:'Remporte la Ligue, au nord de la Route 22',z:'plateau'};
 if(next===2&&!S.f.secateur)return{t:'Demande un sécateur au capitaine, au port de Voltane',z:'v5'};if(next===6&&!S.f.surf)return{t:'Obtiens une planche de surf au Parc des Merveilles',z:'parc'};
 return{t:`Gagne le Badge ${GYMS[next].b} à ${ZONES[GYMS[next].town].name}`,z:GYMS[next].town}}
