// Découpe des planches de textures. À ajuster avec l'inspecteur : Menu > Options > Inspecteur de tuiles, ou ?debug=1 dans l'URL.

/* Nettoyage fait au chargement :
   clear : couleur de fond rendue transparente.
   gap   : lignes vides de 1 px à retirer (une toutes les `every`, la première en x et en y), pour recoller les tuiles entre elles. */
const TILE_SHEETS={
 terrain:  {src:'assets/tiles/terrain.png',clear:'#9933cc'},
 buildings:{src:'assets/tiles/buildings.png',gap:{every:17,x:16,y:6}}, // fond déjà transparent
 caves:    {src:'assets/tiles/caves.png',gap:{every:17,x:0,y:0}},      // idem, grille 16x16 parfaite une fois nettoyée
 // make : recompose la planche une fois nettoyée. grands : bâtiments trop hauts ou trop larges, raccourcis de quelques étages. salles : les cinq pièces de la Ligue, de bas en haut
 grands:   {src:'assets/tiles/buildings.png',gap:{every:17,x:16,y:6},make:im=>layer(544,190,x=>{const p=(sx,sy,w,h,X,Y)=>x.drawImage(im,sx,sy,w,h,X,Y,w,h);
  p(208,8,112,104,0,0);p(208,160,112,86,0,104);p(768,8,144,92,112,0);p(768,196,144,50,112,92);p(560,514,144,26,256,0);p(560,620,144,104,256,26);p(224,254,16,118,400,0);p(256,254,96,118,416,0);p(368,254,32,118,512,0)})},
 carte:    {src:'assets/black_sprite/carte-dresseur.png',lazy:1}, // carte de dresseur, découpe dans carte.js
 fonds:    {src:'assets/black_sprite/fonds-boites.png',lazy:1}, // fonds des boîtes du PC, découpe dans pc.js
 ville:    {src:'assets/planches/ville-tour.png'},
 jeux:     {src:'assets/planches/salle-de-jeux.png'},
 salles:   {src:'assets/planches/plateau-ligue.png',make:im=>layer(384,69*16,x=>{x.drawImage(im,680,600,176,208,208,0,176,208);const p=(sx,sy,h,Y)=>x.drawImage(im,sx,sy,208,h*16,0,Y*16,208,h*16);p(464,600,17,0);[[8,648],[440,368],[224,368],[8,368]].forEach(([a,b],i)=>{const Y=17+i*13;p(a,b,13,Y);x.drawImage(im,a+96,b+176,16,16,96,(Y+10)*16,16,16)})})}, // le sol passe sous la poutre, devant la porte du bas
 player:   {src:'assets/chars/player_sprites.png',clear:['#ff7f27','#22b14c']}, // fonds orange et vert
 chars:    {src:'assets/chars/characters.png',clear:['#ff7f27','#22b14c']},
 objets:   {src:'assets/black_sprite/objets.png'}, // icônes, découpe dans OBJ (fx.js)
 icosac:  {src:'assets/black_sprite/icones-sac.png'}, // icônes du sac et badges, découpe dans SACPIC (icones.js)
 sols:     {src:'assets/black_sprite/combat-sols.png'}, // sols de combat, découpe dans SOL (fx.js)
 walk:     {src:'assets/black_sprite/creatures-carte.png'}, // les 151 créatures sur la carte, découpe dans betes.js
 front:    {src:'assets/black_sprite/creatures-face.png'}, // combat, découpe dans grand() (sprites.js)
 back:     {src:'assets/black_sprite/creatures-dos.png'},
 frontS:   {src:'assets/black_sprite/creatures-face-chroma.png',lazy:1}, // lazy : chargée au premier besoin
 backS:    {src:'assets/black_sprite/creatures-dos-chroma.png',lazy:1},
 people:   {src:'assets/planches/dresseurs.png',clear:'#ff7f27'}, // dresseurs en pied, découpe dans poses.js
 saisons:  {src:'assets/saisons/decor.png'}, // décor des quatre saisons, découpe dans saisons.js
 monsters: {src:'assets/sprites/Monster151.png'}, // chaque case a sa propre couleur de fond, effacée à la découpe
 // clearAt : le fond est la couleur du pixel [x, y]. Découpes de ces planches dans fx.js
 fx:       {src:'assets/fx/Attack_effect1.png',clearAt:[60,0]},
 fx2:      {src:'assets/fx/Move_effect2.png'},
 items:    {src:'assets/items/Items.png',clear:'#ff7f27'},
 balls:    {src:'assets/items/Balls.png',clearAt:[0,0]},
 types:    {src:'assets/sprites/Type_status_icons.png'},
 battle:   {src:'assets/sprites/Battleground.png',lazy:1},
 bag:      {src:'assets/sprites/Hud_bag.png',clearAt:[33,33]},
 intro:    {src:'assets/sprites/Intro_screen.png',clearAt:[0,0]},
 rooms:    {src:'assets/sprites/Start.png'}
};

/* sx, sy : coin haut gauche dans la planche NETTOYÉE, celle que montre l'inspecteur. sw, sh : taille. En pixels source, affichés x2.
   Un élément est centré sur sa case (ou sur l'emprise du bâtiment) et posé sur son bord bas : il peut donc être plus grand qu'une case.
   Entrée à null ou hors de la planche : le dessin par code est utilisé pour ce type.
   Facultatif :
   dx, dy   : décalage de l'affichage.
   clear    : couleur, ou liste de couleurs, effacée dans la tuile (l'herbe autour d'un arbre, par exemple).
   erase    : zone [x, y, largeur, hauteur] effacée dans la tuile, quand un voisin de planche dépasse dessus.
   repeat   : répète une petite tuile pour remplir la case.
   variants : autres sx possibles, choisis selon la case.
   frames   : animation, liste des sx de chaque image, ou nombre d'images espacées de `step`. ms : durée d'une image.
   edges    : bordures avec l'herbe, bloc de 5 x 3 tuiles de même taille espacées de `step` (coins, bords, angles rentrants).
   door     : colonne de la porte d'une maison, en partant de 0. */
const HERBE='#70c8a0',HERBE2=['#70c8a0','#85c7a3']; // herbe de terrain.png et de caves.png (deux teintes : avec et sans le profil de couleur du fichier)
// Raccourcis pour caves.png : colonne et ligne de la grille 16x16
const G=(c,r,o)=>({img:'caves',sx:c*16,sy:r*16,sw:16,sh:16,...o});
/* Parois : une tuile par position. inner = plein, top/face/left/right = bords, tl/tr/bl/br = coins, se/sw = angles rentrants */
const ROCHE=(c,parts,o)=>({...G(...c,o),parts:{inner:c,...parts}});
const TILE_MAP={
 // Sols
 grass:     {img:'terrain',sx:57, sy:64, sw:16,sh:16,variants:[57,57,57,40,23,6]},
 path:      {img:'terrain',sx:242,sy:112,sw:8, sh:8,repeat:true,clear:HERBE,edges:{sx:215,sy:103,step:9}}, // routes, sable jaune
 pathEarth: {img:'terrain',sx:242,sy:85, sw:8, sh:8,repeat:true,clear:HERBE,edges:{sx:215,sy:76, step:9}}, // routes de montagne et d'ocre
 pathTown:  {img:'terrain',sx:242,sy:139,sw:8, sh:8,repeat:true,clear:HERBE,edges:{sx:215,sy:130,step:9}}, // villes, gravier clair
 sand:      {img:'terrain',sx:242,sy:112,sw:8, sh:8,repeat:true,clear:HERBE,edges:{sx:215,sy:103,step:9}},
 floor:     {img:'terrain',sx:224,sy:85, sw:8, sh:8,repeat:true}, // grottes
 gymFloor:  {img:'terrain',sx:229,sy:166,sw:16,sh:16},            // arènes
 pathMount: G(0,24,{clear:HERBE2,block:1}), // sentier de gravier, bordures lues dans le bloc de 5 x 3 tuiles à partir d'ici

 // Grottes et montagne
 wallMount: ROCHE([19,19],{top:[19,18],face:[20,18],left:[21,18],right:[22,18],tl:[19,15],tr:[22,15],bl:[19,17],br:[22,17],se:[20,20],sw:[19,20]},{clear:HERBE2}),
 wallRed:   ROCHE([19,30],{top:[20,31],face:[21,31],left:[22,30],right:[23,30],tl:[22,31],tr:[23,31],bl:[20,32],br:[21,32],se:[20,33],sw:[21,33]}),
 wallGrey:  ROCHE([0,42], {top:[1,43], face:[2,43], left:[3,42], right:[4,42], tl:[3,43], tr:[4,43], bl:[1,44], br:[2,44], se:[1,45], sw:[2,45]}),
 wallGreen: ROCHE([7,33], {top:[8,34], face:[9,34], left:[10,33],right:[11,33],tl:[10,34],tr:[11,34],bl:[8,35], br:[9,35], se:[8,36], sw:[9,36]}), // libre
 floorRed:  G(21,30), floorGrey: G(2,42), floorGreen:G(9,33),
 rockRed:   G(19,34), rockGrey:  G(0,46), rockGreen: G(9,37),
 stairsMountL:G(20,17),stairsMountR:G(21,17),
 stairsRedL:G(20,35), stairsRedR:G(21,35),
 stairsGreyL:G(8,38), stairsGreyR:G(21,17),

 // Intérieurs : sols, murs (tranches de façades répétées), fenêtres et mobilier
 floorCenter:G(0,15), floorShop:G(14,27), floorHouse:G(7,30), floorLab:G(0,30),
 wallCenter:{img:'buildings',sx:80, sy:197,sw:8, sh:32},
 wallHouse: {img:'buildings',sx:552,sy:165,sw:24,sh:32},
 wallShop:  {img:'buildings',sx:409,sy:71, sw:16,sh:29},
 wallLab:   {img:'buildings',sx:80, sy:423,sw:8, sh:29},
 wallGym:   {img:'buildings',sx:409,sy:71, sw:16,sh:29},
 window:    {img:'buildings',sx:56, sy:198,sw:24,sh:12},
 porthole:  {img:'buildings',sx:90, sy:423,sw:12,sh:12,dy:5},
 counterL:  G(19,6), counterM:G(20,6), counterR:G(21,6),
 crate:     G(19,3), drawers:{img:'caves',sx:320,sy:40,sw:16,sh:24},
 bouquet:   G(21,3), vase:G(19,4), screenMap:G(20,4), screenPC:G(21,4),
 machine:   {img:'caves',sx:352,sy:0,sw:32,sh:48},

 // Eau. shore : 3 rangées (angle, bord, coin) espacées de 9 px, retournées selon le côté
 water:     {img:'terrain',sx:4,  sy:3,  sw:16,sh:16,frames:8,step:17,ms:260},
 shore:     {img:'terrain',sx:207,sy:216,sw:8, sh:8, frames:8,step:9, ms:260},
 seaRock:   {img:'terrain',sx:6,  sy:25, sw:16,sh:15,frames:[6,23,40,58,75],ms:260},
 dockLeft:  {img:'terrain',sx:112,sy:191,sw:16,sh:16},
 dock:      {img:'terrain',sx:129,sy:191,sw:16,sh:16},
 dockRight: {img:'terrain',sx:146,sy:191,sw:16,sh:16},

 // Végétation
 tallGrass: {img:'terrain',sx:6,  sy:81, sw:16,sh:16,clear:HERBE},
 flowers:   {img:'terrain',sx:7,  sy:44, sw:16,sh:15,frames:[7,23,39,56,73],ms:300},
 tree:      {img:'terrain',sx:163,sy:125,sw:16,sh:35,clear:HERBE}, // une case de large
 bigTree:   {img:'terrain',sx:95, sy:33, sw:32,sh:45,clear:HERBE,erase:[27,0,5,3]}, // 2 x 2 cases
 smallTree: {img:'terrain',sx:40, sy:81, sw:16,sh:21,clear:HERBE}, // arbres isolés
 bush:      {img:'terrain',sx:23, sy:81, sw:15,sh:15},
 cutTree:   {img:'terrain',sx:7,  sy:140,sw:16,sh:16,clear:'#70c0a0'},
 hedgeH:    {img:'terrain',sx:111,sy:139,sw:16,sh:16,clear:HERBE}, // haies : milieu, bouts et angles
 hedgeV:    {img:'terrain',sx:94, sy:156,sw:16,sh:16,clear:HERBE},
 hedgeEndR: {img:'terrain',sx:145,sy:139,sw:16,sh:16,clear:HERBE}, // retourné pour le bout gauche
 hedgeEndT: {img:'terrain',sx:145,sy:122,sw:16,sh:16,clear:HERBE},
 hedgeEndB: {img:'terrain',sx:94, sy:173,sw:16,sh:16,clear:HERBE},
 hedgeTL:   {img:'terrain',sx:94, sy:139,sw:16,sh:16,clear:HERBE},
 hedgeTR:   {img:'terrain',sx:128,sy:139,sw:16,sh:16,clear:HERBE},
 hedgeBL:   {img:'terrain',sx:94, sy:190,sw:16,sh:16,clear:HERBE},
 hedgeBR:   {img:'terrain',sx:129,sy:174,sw:16,sh:16,clear:HERBE},

 // Roche. cliff : massif de 3 colonnes (pas 17) sur 6 rangées (pas 9), pour les falaises et les parois de grotte
 cliff:     {img:'terrain',sx:60, sy:84, sw:16,sh:8,step:[17,9]},
 rock:      {img:'terrain',sx:164,sy:198,sw:14,sh:14}, // sur l'herbe
 rockCliff: {img:'terrain',sx:128,sy:78, sw:16,sh:16}, // montagne
 rockCave:  {img:'terrain',sx:233,sy:196,sw:16,sh:16}, // grottes
 statue:    {img:'terrain',sx:176,sy:42, sw:16,sh:32}, // arènes

 // Objets
 sign:      {img:'terrain',sx:177,sy:4,  sw:14,sh:16},
 signTown:  {img:'terrain',sx:159,sy:4,  sw:16,sh:16},
 signGym:   {img:'terrain',sx:93, sy:207,sw:15,sh:22},
 ball:      {img:'terrain',sx:78, sy:144,sw:10,sh:10,dy:-3}, // objets à ramasser

 // Bâtiments : 16 px source = 1 case. La largeur au sol suit l'image.
 center:    {img:'buildings',sx:96, sy:16, sw:80, sh:70}, // maison des soins
 shop:      {img:'buildings',sx:16, sy:24, sw:64, sh:62,door:2},
 gym:       {img:'terrain',  sx:89, sy:231,sw:112,sh:79},
 lab:       {img:'buildings',sx:16, sy:382,sw:112,sh:72,door:3},

 // Grands bâtiments : le champ v de leur dessin (bigB, map.js) choisit le modèle
 tour:      {img:'grands',sx:0,  sy:0,sw:112,sh:190,door:3},
 sylphe:    {img:'grands',sx:112,sy:0,sw:144,sh:142,door:4},
 plateau:   {img:'grands',sx:256,sy:0,sw:144,sh:130,door:4},
 musee:     {img:'grands',sx:400,sy:0,sw:144,sh:118,door:4},
 magasin:   {img:'buildings',sx:256,sy:390,sw:144,sh:164,door:2},
 manoir:    {img:'buildings',sx:208,sy:798,sw:112,sh:119,door:3},
 casino:    {img:'buildings',sx:576,sy:214,sw:80, sh:63, door:2},
 centrale:  {img:'buildings',sx:640,sy:316,sw:112,sh:73, door:3},
 ruine:     {img:'buildings',sx:432,sy:760,sw:112,sh:85, door:3},
 dojo:      {img:'buildings',sx:544,sy:126,sw:80, sh:72, door:2},

 // Maisons : le champ v d'un bâtiment dans map.js choisit le modèle (house par défaut)
 house:     {img:'buildings',sx:544,sy:126,sw:80,sh:72,door:2},
 rouge:     {img:'buildings',sx:16, sy:158,sw:80,sh:72,door:1},
 sombre:    {img:'buildings',sx:112,sy:175,sw:80,sh:55,door:1},
 verte:     {img:'buildings',sx:16, sy:94, sw:80,sh:56,door:1},
 sarcelle:  {img:'buildings',sx:16, sy:238,sw:96,sh:56,door:2},
 olive:     {img:'buildings',sx:16, sy:302,sw:64,sh:72,door:1},
 violette:  {img:'buildings',sx:144,sy:398,sw:80,sh:56,door:2},
 jaune:     {img:'buildings',sx:320,sy:30, sw:64,sh:72,door:1},
 mauve:     {img:'buildings',sx:640,sy:126,sw:80,sh:56,door:1},
 carmin:    {img:'buildings',sx:672,sy:190,sw:80,sh:56,door:1},
 brune:     {img:'buildings',sx:672,sy:254,sw:64,sh:56,door:1},
 brique:    {img:'buildings',sx:416,sy:334,sw:80,sh:56,door:1},
 grise:     {img:'buildings',sx:496,sy:230,sw:64,sh:64,door:1},
 sable:     {img:'buildings',sx:704,sy:398,sw:80,sh:56,door:1},
 beige:     {img:'buildings',sx:416,sy:462,sw:96,sh:72,door:2},
 grange:    {img:'buildings',sx:112,sy:774,sw:80,sh:64,door:2}
};

/* Personnages. Une case fait 16 px de large, tous les 17 px. Directions dans l'ordre bas, haut, gauche, droite.
   HEROES : une ligne par direction (tous les 33 px), 3 images (pas, arrêt, pas). run = décalage des images de course. velo, peche, surf : x des poses de 32 px, une tous les 33 px. face = portrait du choix de départ.
   PERSOS : [y de la ligne dans characters.png, images par direction : 3 = pas, arrêt, pas ; 1 = arrêt seul].
   Le champ s d'un habitant dans map.js choisit son sprite (sinon son champ k). Nom absent : ancien dessin par code. */
const HEROES={
 hero:{n:'Red', img:'player',sx:8,sy:42, sw:16,sh:32,run:60,velo:128,peche:236,surf:377,face:{img:'player',sx:601,sy:183,sw:64,sh:96}},
 leaf:{n:'Leaf',img:'player',sx:8,sy:309,sw:16,sh:32,run:60,velo:128,peche:236,surf:377,face:{img:'player',sx:601,sy:448,sw:64,sh:96}}
};
const PERSOS={
 // Rôles
 soin:[342,1],vendeur:[417,1],assistant:[242,3],solveig:[117,3],petite:[192,3],pecheur:[875,3],timea:[492,3],mamie:[775,3],
 // Routes maritimes et poste de garde. nageur et nageuse : dans l'eau. baigneur : sur la plage
 nageur:[1234,3],nageuse:[1284,3],baigneur:[1209,3],police:[1084,3],
 // Donneurs de créatures
 garde:[1659,3],randonneur:[317,3],matelot:[1334,3],
 // Champions, dans l'ordre des arènes
 champ0:[1709,1],champ1:[1734,1],champ2:[1759,1],champ3:[1784,1],champ4:[1809,1],champ5:[1834,1],champ6:[1859,1],champ7:[1159,3],
 // Histoire et Conseil 4
 blue:[92,3],boss:[1159,3],rocket:[1109,3],rockette:[1134,3],olga:[1884,3],aldo:[1909,1],agatha:[1934,1],peter:[1959,1],
 // Habitants
 garcon:[292,3],voisine:[667,3],costaud:[900,3],capitaine:[1384,3],ouvrier:[1184,3],jardiniere:[800,3],ermite:[725,3],reveuse:[567,3],forgeron:[642,3],ancien:[750,3],
 blond:[167,3],rousse:[1259,3],jeune:[542,3],fillette:[617,3],dandy:[984,3],elegant:[1009,3],voyageur:[592,3],cuisinier:[1359,3],visiteuse:[517,3],campeuse:[517,3],client:[959,3]
};

// Motard : cases de 32 px, face et dos puis gauche et droite, 3 images par sens
const MOTARD={img:'chars',sx:9,sy:1560,s:32};
// Oiseau du Vol, tourné vers la gauche
const OISEAU={hero:{img:'player',sx:567,sy:42,sw:64,sh:64},leaf:{img:'player',sx:567,sy:309,sw:64,sh:64}};

/* Créatures : 151 blocs de 130 x 165 px, 15 par ligne, dans l'ordre des numéros. Le premier commence en x, y.
   Dans un bloc : dx, dy = position, s = côté de l'image, shiny = décalage en x de la version chromatique.
   dex = icône du carnet, bag = icône de l'équipe, front = adversaire en combat, back = ta créature en combat. */
const MONSTERS={img:'monsters',x:10,y:10,w:130,h:165,cols:15,count:151,
 dex:  {dx:64,dy:2,  s:32},
 bag:  {dx:97,dy:2,  s:32},
 front:{dx:1, dy:36, s:64,shiny:65},
 back: {dx:1, dy:101,s:64,shiny:65}
};

/* Pièces complètes de Start.png, posées telles quelles. sx, sy : coin haut gauche, grille de 16 px.
   grid : une ligne par rangée, # = meuble ou mur, . = sol. entry : case d'arrivée. exits : colonnes du paillasson. */
const PLANS={
 maison: {pic:{img:'rooms',sx:400,sy:208},entry:[4,8],exits:[3,4,5],grid:['#############','#############','####.#.....##','.............','.....####....','.....####....','.............','#...........#','#...........#']},
 famille:{pic:{img:'rooms',sx:400,sy:24}, entry:[4,8],exits:[3,4,5],grid:['#############','#############','#####.#....##','#..........##','#....####....','#....####....','##..........#','##..........#','#............']},
 chambre:{pic:{img:'rooms',sx:616,sy:24}, entry:[10,2],exits:[],grid:['############','############','######..##..','#.......##..','#.....#.....','#.##..#.....','#.##..#.....','#...........','#...........']},
 // planche « ville » : centre, boutique et maison de M. Fuji ; planche « jeux » : casino
 centre: {pic:{img:'ville',sx:400,sy:24}, entry:[7,8],exits:[6,7,8],grid:['###############','###############','############..#','....#######....','...............','##.........##..','##.........##.#','##.........##.#','#.............#']},
 magasin:{pic:{img:'ville',sx:400,sy:208},entry:[4,7],exits:[4],grid:['###########','###########','####...####','####.......','####...##.#','.......##.#','.##....##.#','#.........#']},
 fuji:   {pic:{img:'ville',sx:648,sy:24}, entry:[4,7],exits:[4],grid:['############','############','######..####','........####','#...####...#','#...####...#','#..........#','#..........#']},
 casino: {pic:{img:'jeux',sx:2,sy:4},entry:[9,13],exits:[9],grid:['##################','##################','##########........','##########....####','#.............####','#....##....##....#','#....##....##....#','#....##....##....#','#....##....##....#','#....##....##....#','#....##....##....#','#................#','#................#','#................#']},
 labo:   {pic:{img:'rooms',sx:816,sy:24}, entry:[6,12],exits:[5,6,7],grid:['#############','#############','######...####','#............','###.....###..','.##.....###..','.............','.............','#####...#####','#####...#####','.............','#...........#','#...........#']}
};
