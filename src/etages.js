// Grands lieux à étages : Îles Écume, Manoir Pokémon, Tour Sylphe, Tour Pokémon et Route Victoire. Taille, nombre d'étages et dresseurs d'origine, tracé propre au jeu
/* Chargé avant trainers.js, qui y place ses dresseurs. Énigmes de la Route Victoire et du courant : enigmes.js. Sbires de la tour : story.js et rocket.js */

/* ---------- Îles Écume : trois niveaux au-dessus de la grotte du courant. L'est et l'ouest de la route ne se rejoignent que par le premier sous-sol ---------- */
const FLOE=(name,plan,warps,o)=>({name:'Îles Écume · '+name,kind:'cave',set:'Grey',at:'chenal',size:[30,18],links:{},plan,warps,thing:[],...o});
const digs=(l,k='c')=>{for(const a of l)rect(...a,k)};
ZONES.ecume0=FLOE('Entrées',()=>{digs([[3,9,9,7],[3,3,8,5],[5,8,3,1],[18,9,9,7],[19,3,8,5],[22,8,3,1]]);digs([[9,11,1,2],[20,5,2,1],[24,12,1,2],[4,13,1,1]],'k')},
 [{x:7,y:15,z:'chenal',tx:44,ty:11,d:0},{x:22,y:15,z:'chenal',tx:50,ty:11,d:0},{x:5,y:4,z:'ecume1',tx:5,ty:5,d:0},{x:25,y:4,z:'ecume1',tx:25,ty:5,d:0}]);
ZONES.ecume1=FLOE('1er sous-sol',()=>{digs([[3,3,8,7],[5,10,3,2],[4,12,16,4],[17,9,3,3],[17,3,10,7]]);digs([[8,6,1,2],[20,6,2,1],[12,13,2,1],[24,8,1,1]],'k')},
 [{x:5,y:4,z:'ecume0',tx:5,ty:5,d:0},{x:25,y:4,z:'ecume0',tx:25,ty:5,d:0},{x:15,y:14,z:'ecume2',tx:15,ty:15,d:0}]);
ZONES.ecume2=FLOE('2e sous-sol',()=>{digs([[11,10,9,6],[17,4,10,5],[18,9,2,1],[3,4,9,5],[6,9,3,4],[6,12,5,3]]);digs([[20,5,5,3]],'w');digs([[8,6,2,1],[13,12,1,1],[18,13,1,2]],'k')},
 [{x:15,y:14,z:'ecume1',tx:15,ty:15,d:0},{x:5,y:5,z:'grottes',tx:12,ty:24,d:1}],{thing:[sign(7,13,'Un grondement d’eau monte d’en bas. Le courant y est violent.')]});
for(const z of['ecume0','ecume1','ecume2'])WILD[z]={land:WILD.grottes.land};

/* ---------- Manoir Pokémon : chaque statue bascule le même interrupteur, qui ouvre la moitié des grilles et ferme l'autre, à tous les étages ---------- */
const barsArt=layer(32,32,x=>{const R=brush(x);R(0,4,32,4,'#5b6070');R(0,24,32,4,'#5b6070');for(let a=2;a<32;a+=7){R(a,0,4,32,'#8b94a3');R(a,0,1,32,'#c9ced6')}});
const bars=(cells,open)=>cells.map(([x,y])=>({k:'deco',x,y,art:barsArt,si:()=>!open(),run:()=>dialog(['Une grille fermée. Elle s’ouvre sûrement de quelque part.'])}));
const manOn=()=>!!S.f.ms,manOff=()=>!S.f.ms,idol=(x,y)=>deco('statue',x,y,'',{run:async()=>{if(!await ask('Un interrupteur secret, dans la statue ! Appuyer dessus ?',[['Oui',1],['Non',0]]))return;S.f.ms=S.f.ms?0:1;save();son('porte',300,.25);await dialog(['Clac ! Des grilles s’ouvrent, d’autres se ferment.'])}});
const WRECK=(name,size,plan,warps,thing)=>({name:'Manoir Pokémon · '+name,kind:'cave',set:'Red',at:'volcan',size,links:{},plan,warps,thing});
// Le rez-de-chaussée : l'escalier est à l'ouest ; l'aile nord, d'où l'on descend à la cave, ne s'atteint que par le haut
ZONES.ruine.warps=[{x:4,y:18,z:'ruine3',tx:4,ty:24,d:0},{x:9,y:4,z:'ruine2',tx:4,ty:5,d:0},{x:4,y:8,z:'ruine4',tx:5,ty:14,d:0}];
ZONES.ruine.thing.push(idol(18,8),idol(9,16),...bars([[16,15],[17,15],[18,15]],manOff),...bars([[11,15],[12,15],[13,15],[10,18],[10,19]],manOn),...bars([[6,13],[7,13],[8,13]],()=>!!S.f.cles));
ZONES.ruine3=WRECK('1er étage',[30,28],()=>{digs([[3,20,10,6],[13,22,6,2],[18,18,9,8],[6,13,3,7],[3,5,10,8],[13,8,6,2],[18,4,9,9],[21,13,3,5]]);digs([[7,22,2,1],[22,21,1,2],[8,8,1,2],[21,8,2,1],[24,6,1,1]],'k')},
 [{x:4,y:23,z:'ruine',tx:4,ty:19,d:0},{x:25,y:5,z:'ruine4',tx:25,ty:6,d:0}],
 [idol(11,20),idol(4,5),idol(26,18),...bars([[15,22],[15,23],[15,8],[15,9]],manOn),...bars([[6,16],[7,16],[8,16],[21,15],[22,15],[23,15]],manOff),sign(10,6,'Journal, 10 juillet. « Nous avons baptisé ce nouveau Pokémon : Mew. »')]);
ZONES.ruine4=WRECK('2e étage',[30,18],()=>{digs([[19,3,9,7],[13,5,6,2],[3,3,10,6],[22,10,3,2],[16,12,11,4],[11,13,5,2],[3,11,8,5],[6,9,2,2]]);digs([[22,6,1,1],[6,5,2,1],[20,14,2,1]],'k')},
 [{x:25,y:5,z:'ruine3',tx:25,ty:6,d:0},{x:5,y:13,z:'ruine',tx:4,ty:9,d:0}],
 [idol(27,3),idol(3,3),idol(26,15),...bars([[16,5],[16,6]],manOn),...bars([[13,13],[13,14]],manOff),sign(9,11,'Journal. « Le plancher s’est effondré. Par le trou, on tombe dans l’aile nord, près de la cave. »'),chest('w64',11,3,'potionmax',1)]);
ZONES.ruine2=WRECK('Sous-sol',[30,28],()=>{digs([[3,3,9,7],[12,5,6,2],[18,3,9,9],[22,12,3,5],[17,17,10,8],[10,20,7,2],[3,15,7,10]]);digs([[7,6,2,1],[21,6,1,2],[21,20,2,1],[6,18,1,2],[24,9,1,1]],'k')},
 [{x:4,y:4,z:'ruine',tx:9,ty:5,d:0}],
 [idol(11,3),idol(26,3),idol(26,24),...bars([[14,5],[14,6],[13,20],[13,21]],manOn),...bars([[22,14],[23,14],[24,14]],manOff),{k:'lost',id:'cles',x:4,y:23,t:'Tu trouves la Clé Secrète ! Elle ouvre l’arène de Cramois’Île. Au rez-de-chaussée, une grille s’ouvre au loin.'},sign(8,16,'Journal, 1er septembre. « Mewtwo est trop puissant. Nous avons échoué… Personne n’a pu l’arrêter. »')]);
WILD.ruine2??=WILD.ruine;WILD.ruine3=WILD.ruine4=WILD.ruine;

/* ---------- Tour Sylphe : onze étages. Les escaliers mènent au dernier, mais le bureau du président ne s'ouvre que par les dalles ---------- */
/* Carte Magnétique au 4e étage → porte du 2e → dalle vers la pièce close du 6e, où attend Blue → dalle du bureau.
   SILPH : [largeur, murs verticaux [x, y début, y fin], murs horizontaux [y, x début, x fin], ouvertures [x, y], portes à carte [x, y]] */
const LIFTS=[0,26,22,26,22,18,22,18,22,12,6]; // colonne de l'escalier qui monte, étage par étage
const SILPH=[,
 [30,[[6,8,13],[23,8,13]],[[8,6,11],[8,18,23],[13,6,11],[13,18,23]],[[6,10],[6,11],[23,10],[23,11]],[]],
 [30,[[9,5,16],[19,5,16]],[[5,0,29],[11,0,9]],[[5,5],[14,5],[24,5],[4,11]],[]],
 [30,[[10,5,16],[20,5,11]],[[5,0,29],[11,10,29]],[[4,5],[15,5],[10,13],[15,11]],[[25,5]]],
 [30,[[12,6,16],[18,6,16]],[[6,0,18],[11,0,29]],[[6,6],[15,6],[4,11],[22,11],[18,8]],[[12,14]]],
 [30,[[8,2,12],[17,5,16]],[[5,17,29],[12,0,17],[11,17,29]],[[12,12],[8,8],[23,5],[20,11]],[]],
 [26,[[8,5,16],[16,5,16]],[[5,0,25]],[[4,5],[12,5],[20,5],[8,13],[16,9]],[]],
 [26,[[9,2,16],[17,8,16]],[[8,9,25]],[[13,8],[21,8]],[]],
 [26,[[12,2,16]],[[6,0,12],[11,12,25]],[[12,4],[6,6],[12,14],[19,11]],[]],
 [26,[[8,5,12],[15,5,12]],[[5,0,8],[5,15,25],[12,0,25]],[[4,5],[20,5],[4,12],[20,12]],[[15,9]]],
 [16,[[8,6,11]],[[6,0,15],[11,0,15]],[[4,6],[12,6],[5,11]],[]],
 [18,[[9,2,16]],[[8,0,9],[10,9,17]],[[4,8],[13,10]],[]]];
const cardDoor=(n,x,y)=>{const id=n===3?'porte':`porte${n}`;return shutDoor(x,y,0,()=>!S.f[id],()=>cardTap(id))};
SILPH.forEach((p,n)=>{const[w,vs,hs,open,card]=p,g=Array.from({length:18},(_,y)=>Array.from({length:w},(_,x)=>y<2||y===17||!x||x===w-1?'#':'.'));
 for(const[x,a,b]of vs)for(let y=a;y<=b;y++)g[y][x]='#';for(const[y,a,b]of hs)for(let x=a;x<=b;x++)g[y][x]='#';for(const[x,y]of[...open,...card])g[y][x]='.';if(n===1)g[17][14]=g[17][15]='.';
 ZONES['tour'+n]={kind:'room',floor:'floorLab',wall:'wallLab',at:'v4',name:'Tour Sylphe · '+(n===1?'Accueil':n===2?'1er étage':n-1+'e étage'),grid:g.map(l=>l.join('')),entry:[14,16],exits:[14,15],links:n===1?{s:{z:'v4',x:27,y:25}}:{},
  warps:[...n>1?[flight(LIFTS[n-1],2,'tour'+(n-1),-1)]:[],...n<11?[flight(LIFTS[n],2,'tour'+(n+1),-1)]:[]],npc:[],thing:card.map(([x,y])=>cardDoor(n,x,y))}});
// Dalles de téléportation : elles relient deux étages, dans les deux sens
for(const[a,x,y,b,u,v]of[[3,27,8,7,3,14],[7,3,3,11,15,14],[2,7,14,8,3,14],[4,15,14,10,13,14],[5,26,14,9,3,14],[3,3,14,5,3,14],[2,26,14,6,3,9]]){ZONES['tour'+a].warps.push({x,y,z:'tour'+b,tx:u,ty:v+1,d:0,pad:1});ZONES['tour'+b].warps.push({x:u,y:v,z:'tour'+a,tx:x,ty:y+1,d:0,pad:1})}
{const at=(n,...l)=>ZONES['tour'+n].thing.push(...l),who=(n,o)=>ZONES['tour'+n].npc.push(o),held=()=>!S.f.n3;
 at(1,...counter(13,6,'L’accueil. Le registre des visites s’arrête à ce matin.'),deco('vase',1,15),deco('vase',28,15),deco('vase',10,10,''),deco('vase',19,10,''),sign(17,14,'TOUR SYLPHE. Accueil. Laboratoires du 1er au 9e étage. Bureau du président au 10e, sur rendez-vous.'));
 who(1,{k:'petite',s:'visiteuse',x:14,y:5,d:0,n:'Employée',si:held,t:'La Team Rocket est partout ! Leur chef est tout en haut, avec le président. Et l’ascenseur est en panne…'});
 at(5,{k:'lost',id:'cartem',x:2,y:14,t:'Tu trouves la Carte Magnétique ! Elle ouvre les portes verrouillées de la tour.'});
 at(2,chest('w40',7,9,'hyperp',2));at(4,chest('w65',14,13,'huilemax',1),chest('w66',26,14,'potionmax',1));at(6,chest('w67',2,14,'hyperp',2));at(9,chest('w68',23,7,'potionmax',1));at(10,chest('w69',13,8,'bonbon',1));
 who(3,{k:'assistant',s:'assistant',x:3,y:8,d:0,n:'Chercheur',si:held,t:'Il manque une Carte Magnétique. Ils l’ont égarée quelque part au 4e étage, ces brutes.'});
 who(6,{k:'petite',s:'visiteuse',x:19,y:13,d:0,n:'Employée',si:held,t:'Les dalles violettes relient les étages. Celle du 2e, derrière la porte verrouillée, mène à une pièce sans issue.'});
 who(10,{k:'petite',s:'rousse',x:3,y:14,d:3,n:'Secrétaire',si:held,t:'L’escalier du 10e donne sur un palier muré. Pour entrer chez le président, il faut passer par les dalles.'});
 at(11,deco('screenMap',11,2,'Les plans d’une Poké Ball encore secrète. « Taux de réussite : 100 %. »'),deco('drawers',15,2,'Les brevets de la Sylphe. Des pages et des pages.'));}
// Mobilier : adossé aux murs, jamais devant une porte ni sous les pieds de quelqu'un. Appelé quand tout le monde est en place (rocket.js)
const LABTALK={screenPC:['« Poké Balls : 12 000 unités par jour. »','Un écran verrouillé. Un pense-bête indique : « pas mon prénom ».','« Essai 214 : la Ball rebondit encore. »'],drawers:['Des éprouvettes rangées par couleur.','Des dossiers, tous vides.','Des pièces de Scope Sylphe, soigneusement étiquetées.'],crate:['Un carton de Potions, prêt à partir.','Un carton déjà scotché par la Team Rocket.'],vase:['Une plante verte. En plastique.']};
const furnish=(z,many)=>{const Z=ZONES[z],g=Z.grid,rd=(k=>()=>hash(k=k*7+3|0,Z.grid[0].length))([...z].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)),busy=(x,y,r)=>[...Z.npc,...Z.thing,...Z.warps].some(o=>Math.abs(o.x-x)<=r&&Math.abs(o.y-y)<=r),pics=Object.keys(LABTALK);let n=0;
 for(let i=0;i<600&&n<many;i++){const x=1+rd()*(g[0].length-2)|0,y=2+rd()*14|0;if(g[y][x]!=='.'||g[y-1][x]!=='#'||[-1,0,1].some(a=>g[y+1][x+a]==='#'||g[y-1][x+a]!=='#'&&g[y][x+a]==='.')||busy(x,y,1)||Z.npc.some(o=>o.x===x&&Math.abs(o.y-y)<5))continue;
  const k=pics[rd()*pics.length|0];Z.thing.push(deco(k,x,y,LABTALK[k][rd()*LABTALK[k].length|0]));n++}};

/* ---------- Tour Pokémon : sept étages de 20 cases sur 18, des rangées de tombes, et un escalier tantôt à droite, tantôt à gauche ---------- */
// [zone, nom, décalage des tombes, murs verticaux [x, y début, y fin], murs horizontaux [y, x début, x fin]]
const CRYPT=(z,name,gap,walls,lines,o)=>{const g=Array.from({length:18},(_,y)=>Array.from({length:20},(_,x)=>y<2||y===17||!x||x===19?'#':'.'));for(const[x,a,b]of walls)for(let y=a;y<=b;y++)g[y][x]='#';for(const[y,a,b]of lines)for(let x=a;x<=b;x++)g[y][x]='#';if(o.links)g[17][9]=g[17][10]='.';
 ZONES[z]={kind:'room',floor:'floorLab',wall:'wallLab',name:'Tour Pokémon · '+name,at:'lav',entry:[9,16],exits:[9,10],links:{},npc:[],thing:[],gap,grid:g.map(r=>r.join('')),...o}};
CRYPT('tourpk1','Accueil',1,[],[],{links:{s:{z:'lav',x:22,y:12}},warps:[flight(17,2,'tourpk6',-1)],npc:[npc('mamie','mamie',5,13,3,'Gardienne','Ici reposent les compagnons partis avant nous. Marche doucement.'),npc('petite','reveuse',13,14,1,'Visiteuse','Un spectre bloque l’escalier, au 5e. Personne n’arrive à voir ce que c’est.'),npc('pecheur','ancien',4,6,1,'Vieux monsieur','Je lui apporte des fleurs tous les dimanches. Il aimait les manger.')],
 thing:[tomb(9,7,'« À mon Rattata. Le plus rapide de la Route 22. »'),deco('bouquet',1,2),deco('bouquet',1,15),deco('bouquet',18,15)]});
CRYPT('tourpk6','1er étage',0,[[6,5,12]],[[12,6,13]],{warps:[flight(17,2,'tourpk1',-1),flight(1,2,'tourpk7',1)],npc:[npc('petite','reveuse',3,8,3,'Exorciste','Plus haut, mes consœurs ne sont plus elles-mêmes. Si elles t’attaquent, ne leur en veux pas.')],thing:[deco('bouquet',18,15),chest('w71',8,10,'superp',1)]});
CRYPT('tourpk7','2e étage',1,[[13,5,11]],[[8,6,13]],{warps:[flight(17,2,'tourpk4',-1),flight(1,2,'tourpk6',1)],thing:[deco('bouquet',1,15),chest('w72',11,6,'lanterne',3)]});
CRYPT('tourpk4','3e étage',0,[[7,6,15]],[[10,11,18]],{warps:[flight(17,2,'tourpk7',-1),flight(1,2,'tourpk5',1)],thing:[chest('w62',18,15,'superp',2)]});
CRYPT('tourpk5','4e étage',1,[[5,6,11],[14,6,11]],[],{warps:[flight(17,2,'tourpk2',-1),flight(1,2,'tourpk4',1)],npc:[npc('petite','reveuse',9,8,0,'Exorciste','',{act:'apaise'})],thing:[deco('bouquet',8,8),deco('bouquet',10,8),chest('w63',18,15,'rappel',1),chest('w73',1,15,'pepite',1)]});
CRYPT('tourpk2','5e étage',0,[[4,2,4],[11,7,13]],[[4,0,1]],{warps:[flight(17,2,'tourpk5',-1),flight(1,2,'tourpk3',1)],thing:[{k:'boss',id:'spectre',x:2,y:4,w:2,sp:105,l:30,ghost:1},chest('w55',18,15,'soin',3),deco('bouquet',1,15)]});
CRYPT('tourpk3','Sommet',1,[],[],{warps:[flight(1,2,'tourpk2',1)],npc:[{k:'mamie',s:'ancien',x:15,y:4,d:0,n:'M. Fuji',t:'Je suis monté apaiser l’esprit d’une mère Ossatueur. Ces gens-là l’ont tuée. Fais attention à toi !',si:()=>!S.f.nt}],thing:[deco('bouquet',18,2),chest('w56',18,15,'hyperp',2)]});
WILD.tourpk6=WILD.tourpk7=WILD.tourpk2;delete WILD.tourpk6; // le premier étage est calme, comme à l'origine
// Rangées de tombes, appelées quand tout le monde est en place (rocket.js) : jamais deux côte à côte, et rien près des escaliers ni des gens
const layTombs=z=>{const Z=ZONES[z],g=Z.grid,free=(x,y,r)=>![...Z.npc,...Z.thing,...Z.warps].some(o=>Math.abs(o.x+((o.w||1)-1)/2-x)<=r+((o.w||1)-1)/2&&Math.abs(o.y-y)<=r);for(let j=0;j<4;j++)for(let x=3+(j+Z.gap)%2;x<17;x+=x===8?4:2){const y=5+j*3;if([-1,0,1].every(a=>[-1,0,1].every(b=>g[y+b][x+a]==='.'))&&free(x,y,1)&&!Z.npc.some(n=>n.tr&&(n.y===y&&Math.abs(n.x-x)<5||n.x===x&&Math.abs(n.y-y)<5)))Z.thing.push(tomb(x,y))}};

/* ---------- Route Victoire, premier étage : on y monte depuis l'entrée, et l'on redescend de l'autre côté de l'éboulis ---------- */
ZONES.vroute2={name:'Route Victoire · 1er étage',kind:'cave',set:'Green',at:'finale',size:[30,18],links:{},
 plan(){digs([[3,9,8,6],[11,11,3,2],[14,8,7,7],[16,5,3,3],[3,3,16,3],[21,10,2,2],[22,3,5,12]]);digs([[8,13,2,1],[17,11,1,2],[9,4,2,1],[23,13,2,1]],'k')},
 warps:[{x:5,y:12,z:'vroute',tx:5,ty:9,d:0},{x:24,y:4,z:'vroute',tx:19,ty:6,d:0}],thing:[chest('w60',3,4,'hyperp',2),chest('w74',19,14,'soin',2)]};
WILD.vroute2=WILD.finale;
