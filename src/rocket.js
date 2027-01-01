// Team Rocket, d'après le jeu d'origine : sbires du repaire, de la tour et de la Tour Sylphe, recruteur de la Route 24, voleur d'Azuria, affiche du Casino, ascenseur et portes
/* Drapeaux dans S.f : affiche, cleasc et liftok pour le repaire ; cartem et porte pour la Tour Sylphe ; pep, nr et nv pour la Route 24 et Azuria */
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
GRUNT('nt','tourpk3','nt4',5,10,3,'rocket','Quatre Pokémon, et pas un seul qui a peur des fantômes !','C’est moi qui ai peur, en fait.');
GRUNT('n3','tour2','ns1',12,9,2,'rocket','La tour est à nous, du hall jusqu’au toit.','Presque jusqu’au toit.');
GRUNT('n3','tour4','ns5',9,3,0,'rocket','Cette porte est fermée. Et sans carte, elle le restera.','La carte ? Quelque part dans les laboratoires.');
GRUNT('n3','tour4','ns2',9,11,2,'rocket','Un pas de travers, et tu te retrouves à l’autre bout de l’étage.','Ça m’arrive tous les jours.');
GRUNT('n3','tour4','ns3',13,9,2,'rockette','Tu sais où mènent ces dalles ? Moi non plus.','Je suis coincée ici depuis hier.');
GRUNT('n3','tour4','ns4',3,9,1,'rocket','Pas touche à la Carte Magnétique !','Prends-la. Je dirai que je l’ai perdue.');
GRUNT('n3','tour3','ns6',5,4,0,'rocket','Le chef négocie. Fais demi-tour.','Il va mal le prendre.');
GRUNT('n3','tour3','ns7',11,7,2,'rocket','Cinq Pokémon pour garder un bureau. Ça te suffit ?','Il m’en faudrait un sixième.');

/* ---------- Casino : le bouton derrière l'affiche ---------- */
async function posterTap(){if(denOpen())return dialog(['Une affiche. Derrière, un bouton enfoncé.']);if(!S.f.nf3)return dialog(['Une affiche. On dirait qu’il y a un courant d’air derrière…']);
 if(!await ask('Un bouton est caché derrière l’affiche ! Appuyer dessus ?',[['Oui',1],['Non',0]]))return;S.f.affiche=1;save();son('porte',300,.25);await dialog(['Clic ! Les caisses glissent, un escalier apparaît.'])}
/* ---------- Ascenseur du repaire, porte des laboratoires ---------- */
async function liftTap(){if(!S.f.cleasc&&!S.f.n2)return dialog(['Un ascenseur. Il ne marche qu’avec une clé.']);S.f.liftok=1;save();son('porte',420,.2);await dialog(['Tu tournes la Clé Ascenseur. Les portes s’ouvrent !'])}
async function cardTap(){if(!S.f.cartem)return dialog(['Une porte verrouillée. Il faut une Carte Magnétique.']);S.f.porte=1;save();son('porte',420,.2);await dialog(['Bip ! La Carte Magnétique ouvre la porte.'])}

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
