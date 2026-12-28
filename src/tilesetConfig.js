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
   Facultatif : dx, dy décalent l'affichage ; clear efface une couleur dans la tuile ; repeat répète une petite tuile pour remplir la case.
   frames, step, ms : animation, nombre d'images côte à côte, écart en x entre deux images, durée de chacune.
   edges : bordures herbe/sable du chemin, bloc de 5 x 3 tuiles de même taille espacées de `step` (coins, bords, angles rentrants). La version beige est en sy:76.
   Entrée à null ou hors de la planche : le dessin par code est utilisé pour ce type. */
const TILE_MAP={
 // Terrain
 grass:    {img:'terrain',sx:6,  sy:64, sw:16,sh:16},
 tallGrass:{img:'terrain',sx:6,  sy:81, sw:16,sh:16,clear:'#70c8a0'},
 flowers:  {img:'terrain',sx:8,  sy:45, sw:15,sh:14},
 path:     {img:'terrain',sx:242,sy:112,sw:8, sh:8,repeat:true,clear:'#70c8a0',edges:{sx:215,sy:103,step:9}},
 water:    {img:'terrain',sx:4,  sy:3,  sw:16,sh:16,frames:8,step:17,ms:260},
 tree:     {img:'terrain',sx:163,sy:125,sw:16,sh:35,clear:'#70c8a0'},
 cliff:    null, // pas de tuile pleine adaptée dans la planche
 floor:    null, // idem : intérieurs des grottes et des arènes
 wall:     null,

 // Bâtiments : 80 px source = 5 cases, 112 px = 7 cases
 house:    {img:'buildings',sx:544,sy:126,sw:80, sh:72},
 center:   {img:'buildings',sx:96, sy:16, sw:80, sh:70}, // maison des soins
 shop:     {img:'buildings',sx:16, sy:24, sw:64, sh:62}, // aucune boutique sur les cartes pour l'instant
 gym:      {img:'terrain',  sx:89, sy:231,sw:112,sh:79}, // version à porte centrée
 lab:      null  // garde le phare dessiné par code
};
