// Habitants et dresseurs sur la carte, assortis à leur pose de combat (poses.js)
/* Deux planches. HG(ligne, colonne) : « foule », blocs de 3 x 4 images. B(colonne, ligne, largeur) : « gens », en cases de 32 px, 2 ou 3 images par sens */
const HG=(r,c)=>({h:1,r,c}),B_=(c,r,w=2)=>({c,r,w});
const HX=[0,96,192,288,383,479,575,671,765,861];
// Par sens (face, dos, gauche, droite) puis par pas (arrêt, 1, 2) : [colonne, ligne] dans un bloc de « foule »
const HSTEP=[[[2,1],[2,2],[2,3]],[[0,0],[2,0],[1,3]],[[0,2],[0,1],[0,3]],[[1,0],[1,1],[1,2]]];
const WORKER=B_(13,17),BREEDER=B_(7,5),SAILOR=B_(29,30,3),BIKER=B_(3,17),HIKER=B_(7,17),KARATE=B_(25,9,3),FISHER=B_(5,17),EXPLORER=B_(30,9),ELDER=HG(6,6),CAP=B_(9,0),GENTLE=B_(20,9),BALD=B_(0,17,3),FAIRYGIRL=B_(22,0,3);
const GENS_LOOK={ // par apparence ou par rôle
 garcon:HG(0,7),fillette:B_(18,0),jeune:B_(11,0),costaud:KARATE,blond:HG(1,3),rousse:HG(4,1),jardiniere:B_(9,17),randonneur:HIKER,visiteuse:B_(5,5),ouvrier:WORKER,ermite:ELDER,elegant:HG(7,5),matelot:SAILOR,voyageur:EXPLORER,reveuse:FAIRYGIRL,forgeron:WORKER,assistant:HG(0,0),dandy:B_(16,9),capitaine:HG(6,2),pecheur:FISHER,cuisinier:B_(11,17),ancien:B_(11,5),voisine:B_(13,5),client:B_(9,5),mamie:HG(2,1),
 petite:HG(0,6),don:B_(9,5),soin:B_(5,13),vendeur:B_(19,17,3),garde:B_(22,17),solveig:HG(7,3),timea:HG(7,0),
 champ0:HG(4,7),champ1:HG(4,4),champ2:HG(4,2),champ3:HG(4,5),champ4:HG(3,7),champ5:HG(4,3),champ6:HG(7,6),champ7:B_(7,13,3)};
const GENS_NAME={Loan:CAP,'Noé':CAP,Ruben:CAP,Eliott:B_(11,0),Mathis:B_(6,9),'Timothée':EXPLORER,'Dr Watt':B_(26,17),'Honoré':GENTLE,Lysandre:GENTLE,Capucine:B_(0,9),Ysaure:BREEDER,'Élodie':B_(0,13),'Aliénor':BREEDER,Hugo:HG(6,7),Sylvain:B_(13,0,3),'Aurélien':B_(29,5,3),'Tancrède':B_(25,5),Vulcain:B_(25,5),'Régis':BIKER,Malo:BIKER,Rodrigue:BIKER,Greg:BALD,'Brise-Lame':BALD,Bastien:B_(18,13,3),'Philéas':B_(13,13,3),Fanal:B_(27,5),Anatole:B_(16,9),'Côme':B_(2,9),Joris:B_(29,5,3),'Mélisande':B_(22,21,3),'Clémence':B_(23,5),Honorine:B_(4,9),'Barnabé':B_(11,17),'Ophélie':B_(2,21),Isidore:HG(6,7),Morgane:B_(28,0,3),Edgar:ELDER,
 Naufrageur:HG(5,1),Naufrageuse:HG(7,1),'Capitaine Corvane':B_(10,13,3),'Gardienne du Phare':B_(28,17,3),
 Givrelle:HG(5,5),Brandir:HG(3,8),Ombeline:B_(19,5),Draghan:HG(4,0)};
const gensCache={},GID=new Map();
// Image de 32 px d'un personnage, ou null : héros, planche absente ou images classiques
function folk(n,d,f){if(S?.fine===false||Object.hasOwn(HEROES,n.s||n.k))return null;const g=GENS_NAME[n.n]||GENS_LOOK[n.s||n.k],src=g&&SHEET[g.h?'foule':'gens'];if(!src)return null;
 if(!GID.has(g))GID.set(g,GID.size);return gensCache[GID.get(g)*16+d*4+f]??=layer(32,32,x=>{let a,b,flip=false;
  if(g.h){const[c,r]=HSTEP[d][f];a=HX[g.c]+c*32;b=g.r*128+r*32}
  else{let c=f,r=[1,0,2,3][d];if(g.w<3){if(f===2){c=1;flip=d<2}if(d===3){r=2;flip=true}}a=(g.c+c)*32;b=(g.r+r)*32} // sur deux images, le second pas et la droite se font en miroir
  if(flip){x.translate(32,0);x.scale(-1,1)}x.drawImage(src,a,b,32,32,0,0,32,32);x.setTransform(1,0,0,1,0,0);
  // un bord du bloc voisin peut dépasser de quelques pixels : on efface ces lignes et colonnes entières
  const bg=paper(x),alien=(p,q)=>{const c=colorAt(x,p);return c!==bg&&c===colorAt(x,q)};
  const rows=[28,29,30,31].filter(k=>alien([1,k],[26,k])),cols=[0,1,2,29,30,31].filter(k=>alien([k,1],[k,27]));rows.forEach(k=>x.clearRect(0,k,32,1));cols.forEach(k=>x.clearRect(k,0,1,32));
  clearColor(x,[bg])})}
