// Énigmes de la fin de l'aventure, d'après le jeu d'origine : statues du Manoir, dalles de la Route Victoire, courant des Îles Écume
/* Drapeaux dans S.f : ms (interrupteur du Manoir, 1 = enfoncé), cles (Clé Secrète), tvr1 et tvr2 (dalles), tse1 et tse2 (trous du courant) */
const barsArt=layer(32,32,x=>{const R=brush(x);R(0,4,32,4,'#5b6070');R(0,24,32,4,'#5b6070');for(let a=2;a<32;a+=7){R(a,0,4,32,'#8b94a3');R(a,0,1,32,'#c9ced6')}});
const plateArt=layer(32,32,x=>{const R=brush(x);R(3,3,26,26,'#4d453d');R(5,5,22,22,'#8d8172');R(7,7,18,18,'#a77bd6');R(9,9,14,14,'#c9b0ea');R(14,12,4,8,'#5b4a78');R(12,14,8,4,'#5b4a78')});
const sunkArt=layer(32,32,x=>{x.drawImage(plateArt,0,0);x.drawImage(rockArt,0,-3)});
const bars=(cells,open)=>cells.map(([x,y])=>({k:'deco',x,y,art:barsArt,si:()=>!open(),run:()=>dialog(['Une grille fermée. Elle s’ouvre sûrement de quelque part.'])}));

/* ---------- Manoir Pokémon : chaque statue bascule le même interrupteur, qui ouvre la moitié des grilles et ferme l'autre ---------- */
const manOn=()=>!!S.f.ms,manOff=()=>!S.f.ms,idol=(x,y)=>deco('statue',x,y,'',{run:async()=>{if(!await ask('Un interrupteur secret, dans la statue ! Appuyer dessus ?',[['Oui',1],['Non',0]]))return;S.f.ms=S.f.ms?0:1;save();son('porte',300,.25);await dialog(['Clac ! Des grilles s’ouvrent, d’autres se ferment.'])}});
ZONES.ruine.warps=[{x:9,y:4,z:'ruine2',tx:2,ty:3,d:0}];
ZONES.ruine.thing.push(idol(18,8),idol(9,16),...bars([[16,15],[17,15],[18,15],[6,13],[7,13],[8,13]],manOff),...bars([[11,15],[12,15],[13,15],[10,18],[10,19]],manOn));
ZONES.ruine2={npc:TRAINERS.filter(t=>t.zone==='ruine2').map(t=>({k:bodyOf(t.s),...t,d0:t.d})),name:'Manoir Pokémon · Sous-sol',kind:'cave',set:'Red',at:'volcan',links:{},warps:[{x:2,y:2,z:'ruine',tx:9,ty:5,d:0}],
 grid:['###############','###############','#.....#.......#','#.....#.......#','#.............#','#.....#.......#','#.....####.####','#.....#.......#','#.....#.......#','#.....#.......#','#.....#.......#','###############'],
 thing:[idol(4,8),idol(12,3),...bars([[6,4]],manOn),...bars([[10,6]],manOff),{k:'lost',id:'cles',x:12,y:9,t:'Tu trouves la Clé Secrète ! Elle ouvre l’arène de Cramois’Île.'},sign(8,9,'Journal, 1er septembre. « Mewtwo est trop puissant. Nous avons échoué… Personne n’a pu l’arrêter. »')]};

/* ---------- Route Victoire : un rocher sur chaque dalle ouvre une grille avant la sortie ---------- */
const plate=(id,x,y)=>[{k:'hole',sw:1,id,x,y},{k:'deco',x,y,art:sunkArt,si:()=>!!S.f[id],t:'Le rocher maintient la dalle enfoncée.'}];
ZONES.finale.thing.push(...plate('tvr1',16,8),rockAt('pvr1',14,13,[14,8,20,13]),...plate('tvr2',5,16),rockAt('pvr2',7,20,[4,16,9,21]),
 ...bars([[11,2],[12,2],[13,2]],()=>S.f.tvr1||S.f.ligue||S.vis?.plateau),...bars([[11,1],[12,1],[13,1]],()=>S.f.tvr2||S.f.ligue||S.vis?.plateau),sign(10,4,'ROUTE VICTOIRE. Deux dalles, deux grilles. Seul un rocher pèse assez lourd.'));

/* ---------- Îles Écume : le courant barre le passage vers le nord tant que deux rochers ne l'ont pas bouché ---------- */
ZONES.grottes.flow={x:6,y:10,w:3,h:6,d:0,calm:()=>!!(S.f.tse1&&S.f.tse2)};
{const a=[11,17,20,21];ZONES.grottes.thing.push(holeAt('tse1',15,17),holeAt('tse2',13,17),rockAt('pse1',17,19,a),rockAt('pse2',16,21,a),sign(10,17,'Un courant violent descend du nord. En dessous, deux trous l’alimentent.'))}
