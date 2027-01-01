// Grands intérieurs : L'Océane, le Casino et le repaire dessous, la Tour de Lavanville. Chaque étage fait 15 x 13 cases, # = mur
const PLAN15=(l,open)=>['###############','###############',...l,open?'#######.#######':'###############'],LEVEL=(name,at,look,l,o)=>({kind:'room',floor:'floor'+look,wall:'wall'+look,name,at,entry:[7,12],exits:[7],links:{},grid:PLAN15(l,!!o.links),...o});
// Escaliers : ils relient deux étages au même endroit. side : case où l'on arrive, à gauche (-1) ou à droite (1)
const flight=(x,y,z,side)=>({x,y,z,tx:x+side,ty:y,d:side<0?2:3,step:1});
// Le paquebot : quatre cabines en haut, d'autres en bas, un long couloir. open : porte du bas, vers le quai
const DECK=open=>['###########################','###########################','#....#....#....#....#.....#','#....#....#....#....#.....#','##.####.####.####.####....#','#.........................#','#.........................#',open?'##.####.###....##.####....#':'##.####.####.####.####....#','#....#....#....#....#.....#','#....#....#....#....#.....#',open?'#############.#############':'###########################'];
ZONES.oceane1=LEVEL('L’Océane · Pont des cabines','v5','Shop',[],{grid:DECK(1),entry:[13,10],exits:[13],links:{s:{z:'v5',x:14,y:27}},warps:[flight(24,2,'oceane2',-1),flight(24,9,'oceane3',-1)],
 npc:[npc('petite','visiteuse',7,9,1,'Passagère','Le capitaine a le mal de mer. Un comble ! Sa cabine est à l’étage, tout à gauche.')],
 thing:[deco('bouquet',4,2,'Une cabine de première classe.'),deco('vase',9,2),deco('drawers',14,2,'Des valises pleines d’étiquettes.'),deco('screenMap',19,2,'La route du navire : Carmin sur Mer, puis le tour du monde.'),deco('vase',9,9),chest('w50',1,9,'superp',2)]});
ZONES.oceane2=LEVEL('L’Océane · Pont supérieur','v5','Shop',[],{grid:DECK(0),entry:[23,2],warps:[flight(24,2,'oceane1',-1)],npc:[npc('mamie','capitaine',2,2,0,'Capitaine','',{act:'secateur'})],
 thing:[deco('screenMap',4,2,'Une carte marine couverte de notes.'),deco('drawers',1,2,'Des journaux de bord. Et des sachets contre le mal de mer.'),deco('bouquet',9,2),deco('vase',14,2),chest('w51',13,9,'superb',5)]});
ZONES.oceane3=LEVEL('L’Océane · Soute','v5','Shop',[],{grid:DECK(0),entry:[23,9],warps:[flight(24,9,'oceane1',-1)],
 thing:[...[[4,2],[9,2],[14,3],[19,2],[1,8],[4,9],[9,8],[14,9],[19,9]].map(([x,y])=>deco('crate',x,y,'Des vivres pour six mois.')),chest('w58',7,9,'hyperp',1),chest('w59',18,9,'bonbon',1)]});
// L'affiche du fond cache l'escalier tant que l'enquête n'a pas commencé
const denOpen=()=>S.f.n2||S.f.affiche,slot=(x,y)=>deco('screenPC',x,y,'Une machine à sous.',{slot:1});
ZONES.casino={...ZONES.oceane1,name:'Casino',at:'v6',floor:'floorShop',wall:'wallShop',...PLANS.casino,links:{s:{z:'v6',x:31,y:25}},warps:[{x:16,y:2,z:'repaire1',tx:11,ty:2,d:2}],
 npc:[npc('don','vendeur',6,2,0,'Caissier','',{act:'jetons'}),npc('petite','visiteuse',4,2,0,'Hôtesse des lots','',{act:'lots'}),npc('petite','client',4,8,3,'Joueur','Encore une partie. La dernière. Comme les vingt d’avant.'),npc('mamie','mamie',10,7,3,'Joueuse','Les hommes en noir vont et viennent près de l’affiche du fond. Ils ne jouent jamais.')],
 thing:[...hid([4,5,6],3,'',{over:1}),...hid([11],1,'',{run:()=>posterTap()}),...[14,15].map(x=>deco('crate',x,2,'Des caisses barrent le passage. On sent un courant d’air derrière…',{si:()=>!denOpen()})),...[0,5,6,11,12,17].flatMap(x=>[6,7,8,9,10].map(y=>deco('',x,y,'Une machine à sous.',{slot:1,hid:1}))),...hid([2,3,7,8],2,'Des lots en vitrine.'),...hid([14,15,16,17],3,'Le bar. Fermé pour l’instant.')]};
ZONES.repaire1=LEVEL('Repaire Rocket · 1er sous-sol','v6','Lab',['#...#.....#...#','#...#.....#...#','#.###.###.#.#.#','#.....#.....#.#','#.###.#.###.#.#','#.#...#...#...#','#.#.#####.###.#','#...#.......#.#','#.###.#####.#.#','#.............#'],
 {warps:[{x:12,y:2,z:'casino',tx:15,ty:2,d:2,step:1},flight(2,2,'repaire3',1)],thing:[chest('w52',7,3,'hyperp',1),chest('w53',7,9,'superb',5),deco('crate',5,2,'Des cages empilées. Vides, pour l’instant.')]});
// Deuxième sous-sol : les flèches font glisser jusqu'à une dalle d'arrêt ou un mur. Aucune position n'est sans issue
ZONES.repaire3=LEVEL('Repaire Rocket · 2e sous-sol','v6','Lab',['#.............#','#.............#','##.############','#............##','#.....#.......#','#....#........#','#.............#','#........#....#','############.##','#.............#'],
 {spin:[[1,5,2],[3,5,-1],[4,5,2],[5,5,0],[10,5,-1],[11,5,1],[1,6,-1],[2,6,0],[5,6,-1],[10,6,-1],[11,6,2],[12,6,-1],[9,7,2],[11,7,1],[13,7,1],[1,8,-1],[2,8,-1],[3,8,1],[5,8,0],[10,8,0],[12,8,3],[13,8,-1],[1,9,1],[2,9,-1],[4,9,1],[8,9,0],[11,9,1]],
  warps:[flight(2,2,'repaire1',1),{x:12,y:2,z:'repaire2',tx:3,ty:2,d:3,lift:1,need:'liftok'}],thing:[shutDoor(12,2,1,()=>!S.f.liftok,()=>liftTap()),chest('w57',13,11,'pepite',1),deco('screenMap',13,2,'Un plan de l’étage. « Les flèches décident, les dalles grises arrêtent. »')]});
ZONES.repaire2=LEVEL('Repaire Rocket · Bureau du chef','v6','Lab',['#.....#.......#','#.....#.......#','#.....#.......#','#.....#.......#','###.#####...###','#.............#','#.............#','#.............#','#.............#','#.............#'],
 {warps:[{x:2,y:2,z:'repaire3',tx:11,ty:2,d:2,lift:1}],thing:[deco('screenMap',9,2,'Une carte de Kanto. La Tour Sylphe y est entourée en rouge.'),deco('screenPC',11,2,'« Opération Lavanville : trouver le vieux Fuji. »'),deco('drawers',12,2,'Des dossiers de Pokémon volés.'),deco('crate',1,10,'Des Poké Balls volées, par cartons.'),deco('crate',2,10,'Des Poké Balls volées, par cartons.'),chest('w54',13,9,'rappel',2)]});
const tomb=(x,y,t)=>deco('statue',x,y,t||'Une tombe fleurie. Quelqu’un vient souvent.');
ZONES.tourpk1=LEVEL('Tour Pokémon · Accueil','lav','Lab',['#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#'],
 {links:{s:{z:'lav',x:22,y:12}},warps:[flight(12,2,'tourpk4',-1)],npc:[npc('mamie','mamie',3,9,3,'Gardienne','Ici reposent les compagnons partis avant nous. Marche doucement.'),npc('petite','reveuse',9,10,1,'Visiteuse','Un spectre bloque l’escalier, plus haut. Personne n’arrive à voir ce que c’est.')],
 thing:[tomb(3,4),tomb(6,4),tomb(3,7),tomb(6,7),tomb(9,7,'« À mon Rattata. Le plus rapide de la Route 22. »'),deco('bouquet',1,2),deco('bouquet',1,11),deco('bouquet',13,11)]});
ZONES.tourpk2=LEVEL('Tour Pokémon · 5e étage','lav','Lab',['#...#.........#','#...#.........#','##..#.........#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#'],
 {warps:[flight(12,2,'tourpk5',-1),flight(1,2,'tourpk3',1)],thing:[{k:'boss',id:'spectre',x:2,y:4,w:2,sp:105,l:30,ghost:1},tomb(6,6),tomb(9,6),tomb(4,9),tomb(7,9),tomb(10,9),chest('w55',13,11,'soin',3),deco('bouquet',1,11)]});
const TOMBS='#.............#',TOMBFLOOR=()=>Array(10).fill(TOMBS);
ZONES.tourpk4=LEVEL('Tour Pokémon · 3e étage','lav','Lab',TOMBFLOOR(),{warps:[flight(12,2,'tourpk1',-1),flight(1,2,'tourpk5',1)],thing:[tomb(4,4),tomb(7,4),tomb(10,5),tomb(4,7),tomb(7,7),tomb(11,8),tomb(5,10),tomb(9,10),chest('w62',13,11,'superp',2)]});
ZONES.tourpk5=LEVEL('Tour Pokémon · 4e étage','lav','Lab',TOMBFLOOR(),{warps:[flight(12,2,'tourpk2',-1),flight(1,2,'tourpk4',1)],thing:[tomb(3,5),tomb(6,5),tomb(9,5),tomb(3,8),tomb(6,8),tomb(9,8),tomb(12,8),deco('bouquet',1,11),chest('w63',13,11,'rappel',1)]});
ZONES.tourpk3=LEVEL('Tour Pokémon · Sommet','lav','Lab',['#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#'],
 {warps:[flight(1,2,'tourpk2',1)],npc:[{k:'mamie',s:'ancien',x:11,y:3,d:0,n:'M. Fuji',t:'Je suis monté apaiser l’esprit d’une mère Ossatueur. Ces gens-là l’ont tuée. Fais attention à toi !',si:()=>!S.f.nt}],
 thing:[tomb(4,5),tomb(7,5),tomb(4,9),tomb(7,9),tomb(10,9),deco('bouquet',13,2),chest('w56',13,11,'hyperp',2)]});

// L'Océane, vue du quai : coque, ponts et cheminées. La passerelle est au milieu, en haut
const SHIP=layer(14*32,7*32,x=>{const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},L=448;
 for(let i=0;i<26;i++){const y=112+i*4,k=Math.round(i*i*.09);R('#1d2742',8+k,y,L-16-k*2,4);R(i<3?'#f4efe2':i<20?'#33508c':'#a8413a',12+k,y,L-24-k*2,4);if(i>3&&i<20)R('#466aad',12+k,y,40,4)} // coque
 R('#1d2742',40,64,L-80,52);R('#f4efe2',43,67,L-86,46);R('#d8d0bd',43,104,L-86,9);R('#1d2742',84,36,L-168,32);R('#fffaf0',87,39,L-174,28);R('#d8d0bd',87,60,L-174,7);
 for(let a=56;a<L-70;a+=26){if(Math.abs(a+8-224)<34)continue;R('#1d2742',a,78,16,16);R('#8fd0e8',a+2,80,12,12);R('#e2f6ff',a+3,81,4,5)}
 for(let a=98;a<L-110;a+=24)R('#1d2742',a,44,14,12),R('#ffe58a',a+2,46,10,8);
 for(const a of[128,208,288]){R('#1d2742',a,4,34,36);R('#c9483d',a+3,7,28,33);R('#f4efe2',a+3,14,28,6);R('rgba(255,255,255,.3)',a+5,7,5,33)}
 R('#8d6549',206,56,36,60);for(let y=58;y<116;y+=7)R('#b18a66',208,y,32,4);R('#5d4334',204,56,3,60);R('#5d4334',241,56,3,60); // passerelle
 for(let a=20;a<L-20;a+=9)R('#f4efe2',a,106,2,8);R('#f4efe2',16,104,24,3);R('#f4efe2',L-40,104,24,3);
 for(let a=60;a<L-70;a+=34)R('#1d2742',a,140,10,10),R('#ffe58a',a+2,142,6,6)});
// Silhouette sans visage, tant qu'on n'a pas le Scope Sylphe
const drawGhost=(x,X,Y,t)=>{const y=Y-30+Math.sin(t/500)*5|0,cx=X+32;x.save();x.globalAlpha=.8;x.fillStyle='#4a3b6b';x.beginPath();x.arc(cx,y+22,22,Math.PI,0);x.lineTo(cx+22,y+50);for(let i=0;i<4;i++)x.lineTo(cx+22-(i+.5)*11,y+(i%2?50:42)+Math.sin(t/300+i)*2);x.lineTo(cx-22,y+50);x.fill();x.fillStyle='#8f7bc0';x.fillRect(cx-14,y+8,8,4);x.fillStyle='#fff';x.fillRect(cx-11,y+17,7,8);x.fillRect(cx+4,y+17,7,8);x.fillStyle='#c0392b';x.fillRect(cx-8,y+20,3,4);x.fillRect(cx+5,y+20,3,4);x.restore()};
