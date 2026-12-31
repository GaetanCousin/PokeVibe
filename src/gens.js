// Sbires de la bande sur la carte. Tous les autres personnages viennent de la planche « chars » (PERSOS, tilesetConfig.js), qui n'a pas encore de découpe pour eux
/* Planche « foule » : blocs de 3 x 4 cases de 32 px. HX : bord gauche des colonnes. GENS_LOOK : [ligne, colonne] du bloc */
const HX=[0,96,192,288,383,479,575,671,765,861],GENS_LOOK={rocket:[5,3],rockette:[5,4]};
// Par sens (face, dos, gauche, droite) puis par pas (arrêt, 1, 2) : [colonne, ligne] dans un bloc
const HSTEP=[[[2,1],[2,2],[2,3]],[[0,0],[2,0],[1,3]],[[0,2],[0,1],[0,3]],[[1,0],[1,1],[1,2]]];
const gensCache={};
// Image de 32 px, ou null : personnage de l'autre planche, ou planche absente
function folk(n,d,f){const k=n.s||n.k,g=Object.hasOwn(GENS_LOOK,k)&&GENS_LOOK[k],src=g&&SHEET.foule;if(!src)return null;
 return gensCache[k+d+f]??=layer(32,32,x=>{const[c,r]=HSTEP[d][f];x.drawImage(src,HX[g[1]]+c*32,g[0]*128+r*32,32,32,0,0,32,32);
  // un bord du bloc voisin peut dépasser de quelques pixels : on efface ces lignes et colonnes entières
  const bg=paper(x),alien=(p,q)=>{const c=colorAt(x,p);return c!==bg&&c===colorAt(x,q)};
  const rows=[28,29,30,31].filter(k=>alien([1,k],[26,k])),cols=[0,1,2,29,30,31].filter(k=>alien([k,1],[k,27]));rows.forEach(k=>x.clearRect(0,k,32,1));cols.forEach(k=>x.clearRect(k,0,1,32));
  clearColor(x,[bg])})}
