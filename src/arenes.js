// Dresseurs des arènes. Équipes officielles dans GYM_TEAMS (src/donnees.js), du premier rencontré au dernier ; ici : apparence, nom, défi, après la défaite
/* Ils regardent vers l'allée, une fois de gauche, une fois de droite : chacun ne surveille qu'une des deux colonnes du milieu, on peut donc les éviter en zigzag */
const GYM_FOLK=[
 [['garcon','Mattéo','Pierre ne reçoit que ceux qui me battent. Enfin, en théorie.','Vas-y. Et ne le regarde pas dans les yeux, il gagne toujours à ça.']],
 [['baigneur','Killian','Ondine m’a tout appris. La brasse, et la défaite.','Je retourne faire des longueurs.'],
  ['jeune','Naomie','Dernière étape avant Ondine. Tu vas boire la tasse !','Bon. C’est moi qui l’ai bue.']],
 [['matelot','Bosco','Le Major et moi, on a servi sur le même navire. Garde à toi !','Repos. Tu peux y aller.'],
  ['voyageur','Jimmy','Ça va faire des étincelles !','Court-circuit…'],
  ['dandy','Aristide','Un électricien en gants blancs, cela vous étonne ?','Vous m’avez laissé sans courant.']],
 [['fillette','Lilou','Les garçons n’ont pas le droit de… bon, d’accord, tout le monde a le droit.','C’est parce que j’ai éternué.'],
  ['rousse','Violaine','Chaque fleur ici a un prénom. Moi, j’ai des Pokémon.','Tu as marché sur Géraldine.'],
  ['campeuse','Roxane','J’ai campé trois jours pour avoir une place ici.','Trois jours pour ça…'],
  ['reveuse','Garance','Respire. Tu ne sens pas quelque chose d’étrange ?','C’était mon parfum. Il est raté.'],
  ['fillette','Suzie','Erika dort. Ne la réveille pas trop vite !','Elle va dire que j’ai fait du bruit.'],
  ['visiteuse','Victoria','La beauté demande de la patience. Et un bon engrais.','Je fane.'],
  ['reveuse','Apolline','Je suis la meilleure élève d’Erika. Prouve-moi le contraire.','C’est prouvé.']],
 [['elegant','Hippolyte','Je jongle avec cinq Poké Balls. Regarde bien !','J’en ai perdu une de vue.'],
  ['elegant','Zéphirin','Les murs invisibles, c’était mon idée. Koga les a fait retirer.','Il avait raison, on s’y cognait tous.'],
  ['motard','Rocco','Je dresse des serpents. Toi, je ne sais pas encore.','Pas facile, celui-là.'],
  ['motard','Tony','Koga m’a appris à ne faire aucun bruit. TU M’ENTENDS ?','Oui, bon. J’y travaille.'],
  ['elegant','Balthazar','Un ninja frappe avant qu’on le voie. Ah, tu m’as vu.','Je m’entraînerai de dos.'],
  ['elegant','Ferdinand','Dernier jongleur avant le maître. Attention à la tête !','Tout est tombé.']],
 [['ermite','Mère Odette','Les murmures m’ont annoncé ta venue.','Ils avaient oublié de me dire la fin.'],
  ['assistant','Jonas','Je sais déjà ce que tu vas faire. Tu vas perdre.','Je voyais flou.'],
  ['ermite','Mère Irma','Mon Spectrum traverse les murs. Et les mauvais joueurs.','Il est reparti dans le mur.'],
  ['assistant','Evan','Pense à un nombre. C’était sept. Ce n’était pas sept ?','Ce n’est jamais sept.'],
  ['ermite','Mère Solange','Un, deux, trois esprits te regardent.','Ils t’applaudissent. C’est vexant.'],
  ['assistant','Cosme','Morgane m’a parlé de toi. Sans ouvrir la bouche.','Elle rit. Je l’entends d’ici.'],
  ['assistant','Prosper','Vide ton esprit. Le mien est déjà prêt.','Il était surtout vide.']],
 [['assistant','Thibault','Auguste pose des questions. Moi, je préfère les combats.','Mauvaise réponse.'],
  ['forgeron','Dédé','J’ai cambriolé des coffres. Ici, il n’y a que de la lave.','Je me suis encore brûlé.'],
  ['assistant','Sigismond','Mes Feunard ont chaud. Aide-les à se dépenser !','Ils te remercient. Pas moi.'],
  ['forgeron','Momo','Dans mon ancien métier, on ne se laissait pas voir.','Je change de carrière.'],
  ['assistant','Théophile','La température monte à chaque pas. Tu l’as senti ?','Elle vient de redescendre.'],
  ['forgeron','Riton','Mon Galopa court plus vite que la police.','Moins vite que toi.'],
  ['assistant','Fulbert','Dernière question : es-tu prêt à fondre ?','C’est moi qui ai fondu.']],
 [['elegant','Ludovic','Personne n’a vu le champion depuis des mois. Tu tombes bien.','Il est là, au fond. Sois prudent.'],
  ['costaud','Kenji','Le karaté, c’est du respect. Et des coups.','Respect.'],
  ['motard','Dompteur Igor','Mon Rhinocorne ne connaît que la ligne droite.','Il s’arrêtera bien quelque part.'],
  ['costaud','Hiroshi','Un seul Pokémon, mais quel Pokémon !','Quel Pokémon… le tien.'],
  ['elegant','Roland','La Ligue ? Je m’y prépare depuis neuf ans.','Dix ans, alors.'],
  ['costaud','Takeshi','Trois Pokémon, trois vagues de coups !','Je suis à court de vagues.'],
  ['motard','Dompteur Vlad','Griffes, sabots, cornes. Choisis ta douleur.','J’ai choisi la mienne.'],
  ['elegant','Gonzague','Je suis le dernier. Derrière moi, c’est lui.','Alors bonne chance. Tu en auras besoin.']]];
GYM_FOLK.forEach((l,i)=>{const z='arene'+(i+1),h=ZONES[z].size[1];l.forEach(([s,n,say,after],j)=>{const d=j%2?2:3;ZONES[z].npc.push({k:bodyOf(s),s,n,x:d===3?1:10,y:h-4-2*j,d,d0:d,say,after,team:GYM_TEAMS[z][j],tr:`tr_${z}_${j+1}`})})});

/* ---------- Énigmes, d'après le jeu d'origine ---------- */
/* Drapeaux dans S.f : volt pour les portes électriques de Carmin sur Mer, quiz0 à quiz5 pour celles de Cramois'Île. Un badge déjà gagné laisse tout ouvert */
const gymPlan=(i,o,champ)=>{const z=ZONES['arene'+i];Object.assign(z,{size:[o.grid[0].length,o.grid.length],...o});Object.assign(z.npc[0],champ)},gymFolk=(i,at)=>at.forEach((p,j)=>Object.assign(ZONES['arene'+i].npc[j+1],{x:p[0],y:p[1],d:p[2],d0:p[2],still:p[3]}));
const gateArt=layer(32,32,x=>{const R=brush(x);R(0,2,4,30,'#5b6070');R(28,2,4,30,'#5b6070');for(const y of[6,14,22]){R(4,y,24,5,'#f2c14e');R(4,y+2,24,1,'#fffdf0');R(10,y-2,4,3,'#ffef8a');R(20,y+4,4,3,'#ffef8a')}});
const canArt=layer(32,32,x=>{const R=brush(x);R(7,27,18,3,'rgba(20,16,30,.3)');R(8,10,16,18,'#8b94a3');R(8,10,4,18,'#aeb6c4');R(20,10,4,18,'#6b7383');for(const a of[13,17])R(a,13,1,13,'#5b6070');R(6,6,20,5,'#5b6070');R(6,6,20,2,'#c9ced6');R(13,3,6,3,'#5b6070')});
const zapGate=(x,y,si,run)=>({k:'deco',x,y,art:gateArt,si,run});

/* Carmin sur Mer : deux interrupteurs dans des poubelles voisines. Se tromper au second referme tout et change les cachettes. Poubelle c = colonne * 3 + rangée */
const VOLT={a:-1,b:-1,on:false},voltOpen=()=>S.f.volt||S.badges.includes(2),voltHide=()=>Object.assign(VOLT,{r:dice('volt'),g:S,on:false,b:-1}).a=(VOLT.r()*8|0)*2;
const nextCans=c=>[[c-3,1],[c+3,1],[c-1,c%3>0],[c+1,c%3<2]].filter(([n,ok])=>ok&&n>=0&&n<15).map(q=>q[0]);
async function canTap(c){if(voltOpen())return dialog(['Rien que des ordures.']);if(VOLT.g!==S)voltHide();
 if(!VOLT.on){if(c!==VOLT.a)return dialog(['Rien que des ordures.']);VOLT.on=true;VOLT.b=withDice(VOLT.r,()=>pick(nextCans(c)));son('porte',420,.2);return dialog(['Un interrupteur, sous les ordures ! Tu appuies dessus.','Le premier verrou électrique s’ouvre !'])}
 if(c===VOLT.a)return dialog(['Le premier interrupteur est enfoncé. L’autre doit être tout près.']);
 if(c!==VOLT.b){voltHide();sfx('refuse');return dialog(['Rien que des ordures… Clac ! Le premier verrou se referme.','Les interrupteurs ont changé de poubelle.'])}
 S.f.volt=1;save();son('porte',620,.3);await dialog(['Le second interrupteur ! Le dernier verrou s’ouvre.','Les barrières électriques s’éteignent.'])}
gymPlan(3,{grid:['############','############','#..........#','#..........#','#..........#','#####..#####','#..........#','#..........#','#..........#','#..........#','#..........#','#..........#','#..........#','#..........#','#####..#####'],thing:[...[5,6].map(x=>zapGate(x,5,()=>!voltOpen(),()=>dialog(['Des barrières électriques protègent le champion. Il y a deux verrous.']))),...[2,4,6,8,10].flatMap((x,c)=>[7,9,11].map((y,r)=>({k:'deco',x,y,art:canArt,run:()=>canTap(c*3+r)}))),deco('screenPC',8,13,'« Rappel du Major Bob : les deux interrupteurs sont toujours dans des poubelles voisines. »')]},{x:5,y:3});
gymFolk(3,[[1,12,3],[10,10,2],[1,8,3]]);

/* Safrania : neuf pièces reliées par trente téléporteurs, dans le même ordre que l'original. On arrive sur la dalle jumelle */
gymPlan(6,{mid:7,entry:[7,15],grid:['################','################','#....#....#....#','#....#....#....#','#....#....#....#','#....#....#....#','################','#....#....#....#','#....#....#....#','#....#....#....#','#....#....#....#','################','#....#....#....#','#....#....#....#','#....#....#....#','#....#....#....#','#######..#######'],
 warps:[[1,2,11,5],[4,2,9,2],[1,5,9,10],[4,5,1,10],[1,7,14,10],[4,7,6,5],[1,10,4,5],[4,10,4,15],[1,12,14,5],[4,12,11,15],[1,15,9,5],[4,15,4,10],[6,2,11,10],[9,2,4,2],[6,5,4,7],[9,5,1,15],[9,10,1,5],[9,12,14,15],[11,2,11,7],[14,2,11,12],[11,5,1,2],[14,5,1,12],[11,7,11,2],[14,7,14,12],[11,10,6,2],[14,10,1,7],[11,12,14,2],[14,12,14,7],[11,15,4,12],[14,15,9,12]].map(([x,y,tx,ty])=>({x,y,z:'arene6',tx,ty,d:0,pad:1}))},{x:7,y:8});
gymFolk(6,[[12,13,0],[12,8,0],[12,3,0],[7,3,0],[2,3,0],[2,8,0],[2,13,0]]);

/* Cramois'Île : une question par porte. Bonne réponse, elle s'ouvre. Mauvaise, le dresseur de la pièce attaque, et le battre l'ouvre aussi */
const QUIZ=[[()=>`${dex(10).n} finit par devenir ${dex(12).n} ?`,1],[()=>'La Ligue Pokémon reconnaît neuf badges officiels ?',0],[()=>`${dex(60).n} peut évoluer trois fois de suite ?`,0],[()=>'Les attaques Électrik sont efficaces contre le type Sol ?',0],[()=>'Deux Pokémon de même espèce et de même niveau peuvent être différents ?',1],[()=>'La CT28 contient Tomberoche ?',0]];
const quizOpen=i=>S.f['quiz'+i]||S.f['tr_arene7_'+(i+1)]||S.badges.includes(6);
async function quizTap(i){if(quizOpen(i))return dialog(['La porte est déjà ouverte.']);await dialog(['Quiz Pokémon ! Bonne réponse, la porte s’ouvre. Mauvaise réponse, un dresseur t’attend.']);
 const a=await ask(QUIZ[i][0](),[['Oui',1],['Non',0]]);if(a===QUIZ[i][1]){S.f['quiz'+i]=1;save();son('quete',880,.2);return dialog(['Exact ! La porte s’ouvre.'])}
 sfx('refuse');await dialog(['Mauvaise réponse !']);const n=NPC.find(n=>n.tr==='tr_arene7_'+(i+1));if(n)await defy(n)}
gymPlan(7,{grid:['############','############','#..........#','#..........#','#..........#','#####..#####','#..........#','#..........#','#..........#','#####..#####','#..........#','#..........#','#..........#','#####..#####','#..........#','#..........#','#..........#','#####..#####','#..........#','#..........#','#..........#','#####..#####','#..........#','#..........#','#..........#','#####..#####','#..........#','#..........#','#..........#','#####..#####'],thing:[0,1,2,3,4,5].flatMap(i=>{const y=25-4*i;return[...[5,6].map(x=>({...shutDoor(x,y,0,()=>!quizOpen(i),()=>dialog(['La porte est fermée. La machine à côté pose une question.']))})),deco('screenPC',8,y+1,'',{run:()=>quizTap(i)})]})},{x:5,y:3});
gymFolk(7,[[10,27,3,1],[1,23,2,1],[10,19,3,1],[1,15,2,1],[10,11,3,1],[1,7,2,1],[10,3,3,1]]);
