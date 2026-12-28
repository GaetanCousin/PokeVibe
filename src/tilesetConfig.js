// Découpe des planches de textures. À ajuster avec l'inspecteur : Menu > Options > Inspecteur de tuiles, ou ?debug=1 dans l'URL.

/* Nettoyage fait au chargement :
   clear : couleur de fond rendue transparente.
   gap   : lignes vides de 1 px à retirer (une toutes les `every`, la première en x et en y), pour recoller les tuiles entre elles. */
const TILE_SHEETS={
 terrain:  {src:'assets/tiles/terrain.png',clear:'#9933cc'},
 buildings:{src:'assets/tiles/buildings.png',gap:{every:17,x:16,y:6}} // fond déjà transparent
};

/* sx, sy : coin haut gauche dans la planche NETTOYÉE, celle que montre l'inspecteur. sw, sh : taille. En pixels source, affichés x2.
   Un élément est centré sur sa case (ou sur l'emprise du bâtiment) et posé sur son bord bas : il peut donc être plus grand qu'une case.
   Entrée à null ou hors de la planche : le dessin par code est utilisé pour ce type.
   Facultatif :
   dx, dy   : décalage de l'affichage.
   clear    : couleur effacée dans la tuile (l'herbe autour d'un arbre, par exemple).
   erase    : zone [x, y, largeur, hauteur] effacée dans la tuile, quand un voisin de planche dépasse dessus.
   repeat   : répète une petite tuile pour remplir la case.
   variants : autres sx possibles, choisis selon la case.
   frames   : animation, liste des sx de chaque image, ou nombre d'images espacées de `step`. ms : durée d'une image.
   edges    : bordures avec l'herbe, bloc de 5 x 3 tuiles de même taille espacées de `step` (coins, bords, angles rentrants).
   door     : colonne de la porte d'une maison, en partant de 0. */
const HERBE='#70c8a0';
const TILE_MAP={
 // Sols
 grass:     {img:'terrain',sx:57, sy:64, sw:16,sh:16,variants:[57,57,57,40,23,6]},
 path:      {img:'terrain',sx:242,sy:112,sw:8, sh:8,repeat:true,clear:HERBE,edges:{sx:215,sy:103,step:9}}, // routes, sable jaune
 pathEarth: {img:'terrain',sx:242,sy:85, sw:8, sh:8,repeat:true,clear:HERBE,edges:{sx:215,sy:76, step:9}}, // routes de montagne et d'ocre
 pathTown:  {img:'terrain',sx:242,sy:139,sw:8, sh:8,repeat:true,clear:HERBE,edges:{sx:215,sy:130,step:9}}, // villes, gravier clair
 sand:      {img:'terrain',sx:242,sy:112,sw:8, sh:8,repeat:true,clear:HERBE,edges:{sx:215,sy:103,step:9}},
 floor:     {img:'terrain',sx:224,sy:85, sw:8, sh:8,repeat:true}, // grottes
 gymFloor:  {img:'terrain',sx:229,sy:166,sw:16,sh:16},            // arènes
 wall:      null,                                                // murs d'arène : à la couleur du badge, dessinés par code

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
 lab:       null, // garde le phare dessiné par code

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
