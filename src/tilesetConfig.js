// Découpe des planches de textures. À ajuster avec l'inspecteur : Menu > Options > Inspecteur de tuiles, ou ?debug=1 dans l'URL.
const TILE_SHEETS={
 terrain:'assets/tiles/terrain.png',     // 300x450
 buildings:'assets/tiles/buildings.png'  // 1096x1090
};

/* sx, sy : coin haut gauche dans la planche. sw, sh : taille. Tout est en pixels source, affiché x2 (16 -> 32).
   Un élément est centré sur sa case (ou sur l'emprise du bâtiment) et posé sur son bord bas : il peut donc être plus grand qu'une case.
   Facultatif : dx, dy décalent l'affichage, en pixels source.
   Entrée absente, à null ou hors de la planche : l'ancien dessin par code est utilisé pour ce type. */
const TILE_MAP={
 // Terrain
 grass:    {img:'terrain',sx:0,  sy:0, sw:16,sh:16},
 tallGrass:{img:'terrain',sx:16, sy:0, sw:16,sh:16},
 flowers:  {img:'terrain',sx:32, sy:0, sw:16,sh:16},
 path:     {img:'terrain',sx:48, sy:0, sw:16,sh:16},
 water:    {img:'terrain',sx:0,  sy:16,sw:16,sh:16},
 tree:     {img:'terrain',sx:16, sy:16,sw:16,sh:16},
 cliff:    {img:'terrain',sx:32, sy:16,sw:16,sh:16},
 floor:    {img:'terrain',sx:48, sy:16,sw:16,sh:16}, // grottes et arènes
 wall:     {img:'terrain',sx:64, sy:16,sw:16,sh:16}, // grottes et arènes

 // Bâtiments : 4 cases de large = 64 px source, 5 cases (arène) = 80 px
 house:    {img:'buildings',sx:0,  sy:0,sw:64,sh:64},
 center:   {img:'buildings',sx:64, sy:0,sw:64,sh:64}, // maison des soins
 shop:     {img:'buildings',sx:128,sy:0,sw:64,sh:64}, // aucune boutique sur les cartes pour l'instant
 lab:      {img:'buildings',sx:192,sy:0,sw:64,sh:80},
 gym:      {img:'buildings',sx:256,sy:0,sw:80,sh:80}
};
