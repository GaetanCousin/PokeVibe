// Team Rocket, d'après le jeu d'origine : sbires du repaire, de la tour et de la Tour Sylphe, recruteur de la Route 24, voleur d'Azuria, affiche du Casino, ascenseur et portes
/* Drapeaux dans S.f : affiche, cleasc et liftok pour le repaire ; cartem, porte et porteN (N : étage) pour la Tour Sylphe ; pep, nr et nv pour la Route 24 et Azuria */
const GRUNT=(f,zone,tr,x,y,d,s,say,after,o)=>NF(f,zone,tr,x,y,d,s,'Sbire Rocket',ROCKET_TEAMS[tr],say,after,o);
GRUNT('n1','mont2','na1',8,20,0,'rocket','Encore un gamin ! On ramasse les fossiles, pas les enfants.','Tu n’as rien vu, compris ?');
GRUNT('n1','mont2','na2',17,10,1,'rocket','Un seul Rattatac me suffit. Il mord pour quatre.','Il ne mord plus du tout.');
GRUNT('n2','repaire1','nb1',1,2,0,'rocket','Tu t’es perdu ? Tu vas l’être.','Je n’ai vu personne. Personne !');
GRUNT('n2','repaire1','nb2',9,2,2,'rocket','Ça sent le gaz ? C’est normal, c’est mon équipe.','Il faudrait aérer.');
GRUNT('n2','repaire1','nb3',13,3,0,'rockette','Quatre contre un, c’est notre façon de compter.','Zéro. Je sais compter jusque-là aussi.');
GRUNT('n2','repaire1','nb4',11,6,1,'rocket','L’escalier ? Quel escalier ?','Bon, d’accord. Cet escalier-là.');
GRUNT('n2','repaire3','nb5',5,2,0,'rocket','L’ascenseur ? Il ne marche qu’avec la clé.','Un collègue l’a sur lui, de l’autre côté des flèches.');
GRUNT('n2','repaire3','nb6',8,2,0,'rockette','Ne marche pas sur les flèches, tu vas vomir.','Moi, j’ai vomi.');
GRUNT('n2','repaire3','nb7',10,3,2,'rocket','Le chef est en bas, et il n’attend personne.','Il va m’envoyer nettoyer les cages.');
GRUNT('n2','repaire3','nkey',3,11,3,'rocket','Comment as-tu traversé les flèches ? Moi, il m’a fallu une semaine.','Aïe ! Et mince, ma poche est trouée…',{drop:'cleasc',dropped:'Le sbire laisse tomber une clé en partant.'});
GRUNT('n2','repaire2','nb8',8,3,0,'rocket','Personne n’entre dans le bureau du chef !','Entre. De toute façon, tu entres.');
GRUNT('n2','repaire2','nb9',12,4,0,'rocket','Le chef n’aime pas le bruit. Tombe en silence.','Chut. J’ai perdu.');
GRUNT('nt','tourpk3','nt4',5,13,3,'rocket','Quatre Pokémon, et pas un seul qui a peur des fantômes !','C’est moi qui ai peur, en fait.');
GRUNT('n3','tour2','ns1',14,9,1,'rocket','La tour est à nous, du hall jusqu’au toit.','Presque jusqu’au toit.');
GRUNT('n3','tour4','ns8',25,8,1,'rocket','Un étage de laboratoires, et pas un seul distributeur.','Tu n’aurais pas une pièce ?');
GRUNT('n3','tour5','ns2',6,15,2,'rocket','Pas touche à la Carte Magnétique !','Prends-la. Je dirai que je l’ai perdue.');
GRUNT('n3','tour5','ns3',23,8,1,'rockette','Dodo… Tu as sommeil, non ?','C’est moi qui vais aller me coucher.');
GRUNT('n3','tour6','ns9',12,8,1,'rocket','Cinquième étage, tout le monde descend !','Je descends, je descends.');
GRUNT('n3','tour6','ns10',14,15,2,'rocket','Tu viens sauver les employés ? Comme c’est mignon.','Sauve-moi aussi, tant que tu y es.');
GRUNT('n3','tour7','ns11',13,3,3,'rocket','Un gamin est passé avant toi. Il est bien plus grossier.','Lui, au moins, il m’a ignoré.');
GRUNT('n3','tour7','ns12',13,12,1,'rocket','Deux os valent mieux qu’un.','Deux os, zéro victoire.');
GRUNT('n3','tour7','ns13',21,12,1,'rockette','Mes griffes sont aiguisées, et je ne parle pas des miennes.','On les range.');
GRUNT('n3','tour8','ns14',14,8,3,'rocket','Septième étage ! Tu transpires, non ?','Moi, oui.');
GRUNT('n3','tour8','ns4',20,14,2,'rocket','Respire un grand coup. Enfin, à ta place, j’éviterais.','Ouvre une fenêtre, s’il te plaît.');
GRUNT('n3','tour9','ns5',4,8,1,'rocket','Cette porte est fermée. Et sans carte, elle le restera.','La carte ? Au 4e, sûrement. On perd tout, ici.');
GRUNT('n3','tour9','ns15',12,15,1,'rocket','Plus tu montes, plus on est méchants.','Plus tu montes, plus je descends.');
GRUNT('n3','tour10','ns16',4,8,1,'rocket','Un seul Pokémon, mais quel Pokémon.','Il fait de la musculation depuis, promis.');
GRUNT('n3','tour11','ns7',4,11,1,'rocket','Cinq Pokémon pour garder un palier muré. Ça te suffit ?','Il m’en faudrait un sixième. Et une porte.');
GRUNT('n3','tour11','ns6',11,14,3,'rocket','Le chef négocie. Fais demi-tour.','Il va mal le prendre.');
for(let n=1;n<8;n++)layTombs('tourpk'+n);
// Cercle purifié de la Tour : l'équipe y reprend des forces
QACT.apaise=async n=>{S.team.forEach(c=>{if(!c.dead)heal(c)});save();son('repos',660,.2);await dialog([`${n.n} : Entre dans le cercle. Ici, les esprits ne peuvent rien contre toi.`,'Ton équipe se sent apaisée. Elle a repris toutes ses forces !'])};
for(let n=2;n<11;n++)furnish('tour'+n,n<6?9:7);

/* ---------- Casino : le bouton derrière l'affiche ---------- */
async function posterTap(){if(denOpen())return dialog(['Une affiche. Derrière, un bouton enfoncé.']);if(!S.f.nf3)return dialog(['Une affiche. On dirait qu’il y a un courant d’air derrière…']);
 if(!await ask('Un bouton est caché derrière l’affiche ! Appuyer dessus ?',[['Oui',1],['Non',0]]))return;S.f.affiche=1;save();son('porte',300,.25);await dialog(['Clic ! Les caisses glissent, un escalier apparaît.'])}
/* ---------- Ascenseur du repaire, porte des laboratoires ---------- */
async function liftTap(){if(!S.f.cleasc&&!S.f.n2)return dialog(['Un ascenseur. Il ne marche qu’avec une clé.']);S.f.liftok=1;save();son('porte',420,.2);await dialog(['Tu tournes la Clé Ascenseur. Les portes s’ouvrent !'])}
async function cardTap(id='porte'){if(!S.f.cartem)return dialog(['Une porte verrouillée. Il faut une Carte Magnétique.']);S.f[id]=1;save();son('porte',420,.2);await dialog(['Bip ! La Carte Magnétique ouvre la porte.'])}

/* ---------- Route 24 : le recruteur du pont ---------- */
ZONES.cap.npc.push({k:'don',s:'elegant',x:13,y:13,d:2,n:'Recruteur',act:'recrue'});
QACT.recrue=async n=>{const w=TRAINERS.filter(t=>t.zone==='cap'),left=w.filter(t=>!S.f[t.tr]).length;
 if(S.f.nr)return dialog([`${n.n} : Avec ton talent, tu serais devenu un grand chef de la Team Rocket. Quel gâchis.`]);
 if(left)return dialog([`${n.n} : Bats les ${w.length} dresseurs de la Route 24, et tu gagneras un prix fabuleux !`,`Il en reste ${left}.`]);
 if(!S.f.pep){S.f.pep=1;S.bag.pepite=(S.bag.pepite||0)+1;save();son('objet',780,.2);await dialog([`${n.n} : Bravo ! Tu as battu tous les dresseurs du pont. Voici ton prix.`,'Tu reçois une Pépite !'])}
 for(const q of['Au fait, ça te dirait de rejoindre la Team Rocket ? On se sert des Pokémon pour s’enrichir.','Tu es sûr ? Allez, rejoins-nous !'])await ask(`${n.n} : ${q}`,[['Non',0],['Jamais !',0]]);
 await dialog([`${n.n} : Il faut donc te convaincre. Je vais te faire une offre que tu ne pourras pas refuser !`]);
 if(await fight(trainerTeam('nr',ROCKET_TEAMS.nr),{name:'Sbire Rocket',look:'rocket'})==='win'){S.f.nr=1;save();await dialog([`${n.n} : Argh ! Tu es vraiment fort !`,pay(ROCKET_TEAMS.nr,20)])}else await lost()};

/* ---------- Azuria : le cambrioleur ---------- */
const robbed=()=>!!(S.f.passe||S.f.secateur)&&!S.f.nv&&!S.bag.ct28;
ZONES.v3.npc.push({k:'don',s:'rocket',x:2,y:23,d:3,n:'Homme louche',act:'voleur',si:robbed},{k:'don',s:'police',x:8,y:20,d:0,n:'Policier',si:robbed,t:'Cette maison vient d’être cambriolée. Le voleur a pris une CT ! Il ne doit pas être loin, regarde derrière.'});
QACT.voleur=async n=>{await dialog([`${n.n} : Hé, sors d’ici ! Moi ? Je ne fais que passer. Tu ne me crois pas ?`]);
 const r=await fight(trainerTeam('nv',ROCKET_TEAMS.nv),{name:'Sbire Rocket',look:'rocket'});if(r==='lose')return lost();if(r!=='win')return;
 S.f.nv=1;S.bag.ct28=1;save();son('objet',780,.2);await dialog(['Sbire Rocket : Stop ! J’abandonne. Je te rends la CT que j’ai volée.',`Tu reçois la ${ITEM.ct28.n} !`,pay(ROCKET_TEAMS.nv,20)]);refreshNpc()};

/* ---------- Safrania occupée : des sbires en ville, un devant l'arène ---------- */
const siege=()=>!S.f.n3&&chapter()?.f==='n3';
for(const[x,y,d,t]of[[28,9,0,'L’arène est fermée. Ordre de la Team Rocket. Reviens jamais.'],[26,26,3,'La Tour Sylphe, c’est notre terrain. N’entre pas là-dedans.'],[12,20,0,'Avec les inventions de la Sylphe, le chef va diriger le monde !'],[18,12,3,'Rentre chez toi. La ville est à nous.'],[8,14,3,'Quoi ? Tu veux ma photo ?']])ZONES.v4.npc.push({k:'don',s:'rocket',x,y,d,n:'Sbire Rocket',t,si:siege});
