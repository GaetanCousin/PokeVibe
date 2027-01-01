// Énigmes de la fin de l'aventure, d'après le jeu d'origine : dalles de la Route Victoire, courant des Îles Écume
/* Drapeaux dans S.f : ms (interrupteur du Manoir, 1 = enfoncé), cles (Clé Secrète), tvr0, tvr1 et tvr2 (dalles), tse1 et tse2 (trous du courant). Le Manoir est dans etages.js */
const plateArt=layer(32,32,x=>{const R=brush(x);R(3,3,26,26,'#4d453d');R(5,5,22,22,'#8d8172');R(7,7,18,18,'#a77bd6');R(9,9,14,14,'#c9b0ea');R(14,12,4,8,'#5b4a78');R(12,14,8,4,'#5b4a78')});
const sunkArt=layer(32,32,x=>{x.drawImage(plateArt,0,0);x.drawImage(rockArt,0,-3)});

/* ---------- Route Victoire : un rocher sur chaque dalle ouvre une grille avant la sortie ---------- */
const plate=(id,x,y)=>[{k:'hole',sw:1,id,x,y},{k:'deco',x,y,art:sunkArt,si:()=>!!S.f[id],t:'Le rocher maintient la dalle enfoncée.'}];
ZONES.vroute.thing.push(...plate('tvr0',19,17),rockAt('pvr0',15,17,[5,15,20,19]),...bars([[5,12],[6,12],[7,12]],()=>S.f.tvr0||S.f.ligue||S.vis?.plateau),sign(13,20,'ROUTE VICTOIRE. Éboulis au nord. Passe par l’étage : l’escalier est derrière la grille.'));
ZONES.finale.thing.push(...plate('tvr1',16,8),rockAt('pvr1',14,13,[14,8,20,13]),...plate('tvr2',5,16),rockAt('pvr2',7,20,[4,16,9,21]),
 ...bars([[11,2],[12,2],[13,2]],()=>S.f.tvr1||S.f.ligue||S.vis?.plateau),...bars([[11,1],[12,1],[13,1]],()=>S.f.tvr2||S.f.ligue||S.vis?.plateau),sign(10,4,'ROUTE VICTOIRE. Deux dalles, deux grilles. Seul un rocher pèse assez lourd.'));

/* ---------- Îles Écume : le courant barre le passage vers le nord tant que deux rochers ne l'ont pas bouché ---------- */
ZONES.grottes.flow={x:6,y:10,w:3,h:6,d:0,calm:()=>!!(S.f.tse1&&S.f.tse2)};
{const a=[11,17,20,21];ZONES.grottes.thing.push(holeAt('tse1',15,17),holeAt('tse2',13,17),rockAt('pse1',17,19,a),rockAt('pse2',16,21,a),sign(10,17,'Un courant violent descend du nord. En dessous, deux trous l’alimentent.'))}
