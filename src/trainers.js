// Dresseurs des routes et des grottes. Jusqu'à Azuria : équipes et niveaux du jeu d'origine, répliques propres au jeu. Au-delà : contenu propre au jeu. Une ligne par dresseur :
// zone | x,y,regard (0 bas, 1 haut, 2 gauche, 3 droite) | sprite | nom | équipe (numéro:niveau) | défi | après la défaite
const TRAINERS=`
foret|10,38,0|garcon|Noé|13:6 10:6|Chut ! Tu vas faire fuir mes insectes.|Tant pis. La forêt en est pleine.
foret|20,30,1|garcon|Lucien|13:7 14:7 13:7|J’ai trois insectes, et ils piquent tous !|Aïe. Cette fois, c’est moi qui suis piqué.
foret|11,18,1|garcon|Timothée|13:9|J’ai cherché celui-là pendant trois jours !|Trois jours de recherche, trois minutes de combat…
r3|12,7,1|fillette|Romane|16:9 16:9|Mes oiseaux ont repéré tes chaussures de loin !|Ils volent moins haut, d’un coup.
r3|16,4,0|garcon|Gaspard|10:10 13:10 10:10|Une chenille, deux chenilles, trois chenilles !|Zéro chenille.
r3|22,9,2|jeune|Hugo|19:11 23:11|J’ai perdu contre Pierre. Pas question de perdre deux fois !|Deux fois. Bon.
r3|27,15,1|garcon|Armand|13:9 14:9 10:9 11:9|J’ai rempli mes quatre Balls ce matin.|Il faudra que je vise plus gros.
r3|32,10,3|fillette|Louise|19:10 32:10|Tu regardes où tu marches ? Moi, je te regarde toi.|J’aurais dû regarder ton équipe.
r3|40,8,1|jeune|Basil|21:14|Un seul Pokémon, mais le plus rapide de la route !|Rapide à tomber, aussi.
r3|48,10,2|garcon|Émile|10:11 11:11|Les miens vont bientôt se transformer. Regarde bien !|Encore un peu de patience…
r3|53,13,0|fillette|Lison|39:14|Elle chante si bien que tu vas t’endormir.|Elle a perdu sa voix.
mont1|24,5,0|fillette|Inès|35:14|Tu as vu comme il fait sombre ? Heureusement, je ne suis pas seule.|On va chercher la sortie, maintenant.
mont1|13,15,2|garcon|Marius|13:11 14:11|Il y a des insectes même sous terre !|Ils préfèrent l’herbe, finalement.
mont1|32,8,2|assistant|Anselme|81:11 100:14|Le magnétisme de cette roche est fascinant. Ton équipe aussi.|Mes calculs étaient faux.
mont1|13,4,0|garcon|Eugène|10:10 11:10 10:10|Je me suis perdu en suivant une chenille.|Tu connais la sortie, au moins ?
mont1|10,30,1|jeune|Sylvain|19:10 19:10 41:10|Ça couine, ça grouille, et c’est à moi !|Plus rien ne couine.
mont1|23,30,2|randonneur|Marcel|74:10 74:10 95:10|Tu entends ? C’est la roche qui travaille.|Je retourne creuser.
mont1|33,16,2|fillette|Flora|69:11 43:11|Mes plantes n’ont pas vu le soleil depuis hier.|Il leur faut un peu de lumière.
mont2|28,8,0|assistant|Miguel|88:12 100:12 109:12|Hé, stop ! Ces deux fossiles, c’est moi qui les ai trouvés !|D’accord, d’accord. On partage : un chacun.
r4|85,15,2|fillette|Odile|46:31 46:31 47:31|Je m’entraîne ici depuis très longtemps. Tu es sûr de toi ?|Ça alors. Tu l’étais vraiment.
cap|11,28,3|garcon|Firmin|10:14 13:14|Bienvenue sur le pont ! Cinq combats, et pas un de moins.|Un de moins, alors.
cap|12,25,2|fillette|Élodie|16:16 29:16|Le deuxième combat, c’est moi !|Le suivant est plus coriace.
cap|11,22,3|jeune|Lazare|19:14 23:14 41:14|Trois Pokémon pour le troisième combat. Logique, non ?|Logique implacable.
cap|12,19,2|blond|Yvon|56:18|Un seul, mais il a mauvais caractère.|Il boude.
cap|7,27,0|blond|Mathis|19:14 23:14|Tu as quitté le pont pour venir me chercher ? Ça me va !|J’étais bien, dans mon herbe.
r25|6,7,0|randonneur|Edmond|66:15 74:15|Les collines, c’est mon terrain !|Je m’assois. Cinq minutes.
r25|13,3,0|jeune|Achille|19:15 21:15|Léo ne reçoit que les bons dresseurs. Moi, il m’a mis dehors.|Bon. Toi, il te recevra.
r25|17,6,1|randonneur|Honoré|95:17|Dix-sept niveaux de pierre, tout en longueur.|Il s’est cassé en deux. Façon de parler.
r25|22,8,2|jeune|Barnabé|79:17|Il va attaquer. Attends. Attends encore…|Il vient de comprendre qu’il a perdu.
r25|26,10,0|fillette|Camille|32:15 29:15|Ces deux-là ne se quittent jamais.|Ils se consolent ensemble.
r25|30,8,3|randonneur|Albin|74:13 74:13 66:13 74:13|Caillou, caillou, muscles, caillou !|Gravier.
r25|37,7,1|blond|Octave|19:14 23:14|Je campe ici en attendant de rencontrer Léo.|Je replie ma tente.
r25|43,8,2|jeune|Séraphin|23:14 27:14|L’un rampe, l’autre creuse. Et toi ?|Toi, tu gagnes.
r25|46,12,1|fillette|Agnès|43:13 16:13 43:13|La maison de Léo est juste là. Mais d’abord, moi !|Va le voir, il adore parler.
r5|9,6,0|fillette|Inès|52:16 58:16|Un chat, un chien, et pas une dispute !|Ils boudent. Ça leur passera.
r5|5,18,3|blond|Aurélien|16:17 19:17|Mes compagnons vont bientôt évoluer. Ça se sent !|Il leur manque encore un peu de pratique.
r8|3,7,0|reveuse|Séléné|96:22 92:22|J’ai rêvé de ce combat cette nuit…|Dans mon rêve, je gagnais.
r8|14,8,0|forgeron|Tancrède|58:23 37:23|Ça chauffe, sur la Route 8 !|Me voilà refroidi.
r8|22,13,1|costaud|Régis|109:22 88:24|Bouche-toi le nez, j’arrive !|Je vais aérer.
r10|9,13,3|ouvrier|Lucien|100:19 81:20|Danger, haute tension ! Je parle de moi.|Court-circuit général.
r10|13,14,2|jeune|Bastien|25:20 125:21|La centrale est juste là. Tu n’as pas peur ?|On dit qu’un grand oiseau y a fait son nid.
centrale|8,19,0|ouvrier|Octave|101:30 82:30|Je répare tout ici. Sauf les cœurs brisés.|Il me faudra un nouveau fusible.
centrale|14,9,0|assistant|Dr Watt|100:29 137:31|N’approche pas de mes mesures !|Fascinant. Je note tout.
r7|11,12,1|dandy|Philéas|52:22 77:22|Céladopole n’accepte que les gens de goût.|Du goût, et du talent. Passe donc.
r7|21,7,0|jardiniere|Aliénor|102:22 70:23|Erika m’a tout appris !|Elle, elle ne perdra pas si vite.
r16|15,12,0|voyageur|Côme|84:27 22:28|Je cours plus vite que mon ombre !|Essoufflé, je suis essoufflé.
r16|9,17,3|blond|Joris|108:29 20:28|Le gros dormeur ? Je le connais. Il ronfle.|Il faudrait quelqu’un avec une flûte.
piste|6,14,3|motard|Greg|109:28 88:28|Cette piste est à nous !|D’accord, on partage.
piste|6,28,3|motard|Malo|57:29 66:29|Pas de freins, pas de pitié !|J’aurais dû freiner.
piste|6,43,3|motard|Rodrigue|84:30 22:29|Le dernier au bout paie sa tournée !|J’ai oublié ma bourse… Bon, tiens, voilà.
r6|14,8,0|rousse|Clémence|16:17 21:16|Le ciel appartient à mes oiseaux !|Ils redescendent sur terre. Moi aussi.
r6|11,21,3|jardiniere|Mélisande|43:17 69:17|Reste donc un peu, mes plantes ont faim.|Elles se contenteront d’eau.
r6|17,26,2|garcon|Ruben|48:18 12:17|Regarde la poudre sur ses ailes !|Atchoum !
cote|14,10,2|matelot|Erwan|72:26 118:27|Halte ! Qui va là, sur mon ponton ?|Passe, camarade. Bon vent !
cote|15,26,2|pecheur|Alphonse|98:26 98:27|Ça mord, aujourd’hui ! Et ça pince.|Je remets tout ce petit monde à l’eau.
cote|9,28,3|capitaine|Honorine|130:29|Mon équipage tient en une seule créature.|Quel abordage !
ch21|6,8,0|matelot|Malo-Yann|73:33 121:34|Un naufragé ? Non, un challenger !|Prends des forces avant Cramois’Île.
ch21|12,6,0|nageur|Bastian|116:31 117:34|On voit Bourg Palette d’ici. J’y habite !|Je rentre à la nage, du coup.
ch21|11,18,3|nageuse|Perle|98:27 99:33 119:34|Cramois’Île fume encore. J’adore.|Je replonge me consoler.
chenal|28,14,1|pecheur|Gwendal|86:33 91:33|Tu m’as fait peur, j’ai failli tomber à l’eau !|La mer est calme, au moins.
chenal|18,9,0|baigneur|Isidore|117:33 55:34|J’ai fait le tour de la région à la nage !|Encore un tour, et je m’arrête.
chenal|37,11,3|nageur|Titouan|72:29 73:33|Des Îles Écume jusqu’ici sans m’arrêter !|Une crampe… Ça tombe mal.
chenal|13,13,2|nageuse|Marina|61:33 90:33|Attention, il y a du courant par ici.|C’est toi, le courant !
grottes|11,16,0|ermite|Théodule|42:34 124:35|Le froid conserve. Regarde-moi !|Au fond, quelque chose de plus froid encore t’attend.
ruine|18,18,0|ancien|Edgar|109:34 88:34|Je suis venu voir ce qu’il reste du laboratoire.|Il reste surtout des courants d’air.
ruine|7,5,0|forgeron|Vulcain|126:35 59:36|Ici, le feu n’est jamais vraiment éteint.|Une braise suffit pour repartir.
finale|13,19,2|costaud|Hector|68:42 76:42|Huit badges ? Montre-moi que tu ne les as pas trouvés par terre !|Tu ne les as pas trouvés par terre.
finale|8,9,3|reveuse|Marine|94:43 65:43|La Ligue se mérite dans l’ombre.|La lumière est toute proche.
finale|13,3,2|elegant|Lysandre|105:42 112:43 142:44|Dernier combat avant le sommet. Savourons-le.|Va. Ils t’attendent, là-haut.
r10|9,34,3|randonneur|Fernand|74:20 66:20|Je sors du tunnel. Que la lumière est belle !|J’y retourne, tiens. Il y fait frais.
r9|7,7,1|rousse|Salomé|43:16 69:17|J’ai coupé la haie moi-même. Avec les dents !|Aïe. Mes dents.
r9|18,10,1|randonneur|Baptiste|74:17 27:17 66:17|La Grotte est droit devant. Prends de quoi t’éclairer.|Je te laisse passer. Attention aux Racaillou.
tunnel|18,12,1|ouvrier|Norbert|74:21 41:21|Qui a éteint la lumière ?|Personne. C’est une grotte.
tunnel|7,15,0|reveuse|Victoire|96:22 79:21|Je m’entraîne dans le noir. On y voit mieux.|Tu as vu clair dans mon jeu.
tunnel|12,19,1|randonneur|Ulysse|95:23|Tu as failli marcher sur mon serpent !|Il boude, maintenant.
r11|9,14,0|garcon|Léonard|19:19 23:20|Parie que je gagne ! Parie !|J’aurais dû parier contre moi.
r11|13,9,3|jeune|Victor|100:20 81:20|Mes Pokémon sont chargés à bloc.|À plat.
r11|19,11,2|dandy|Ambroise|58:21 77:21|La Route 12 est juste derrière moi. Un petit pari ?|Tu as la main heureuse.
oceane1|3,2,0|dandy|Armand|58:20 52:20|On ne frappe pas avant d’entrer ? Quelle époque.|Referme derrière toi, veux-tu.
oceane1|7,2,0|fillette|Lise|39:20 35:20|Tu veux jouer ? Je m’ennuie, sur ce bateau.|Encore ! Encore !
oceane1|4,9,3|matelot|Kévin|66:21 72:20|Je fais ma ronde. Et ma ronde s’arrête ici.|Je reprends ma ronde.
oceane2|8,8,1|matelot|Ronan|90:21 116:21|Le capitaine ne reçoit personne ! Il est… occupé.|Bon, il est malade. Va lui parler doucement.
tourpk1|11,8,2|reveuse|Prudence|92:22|Rends-moi… mon âme…|Hein ? Où suis-je ?
tourpk2|6,3,0|reveuse|Hortense|92:23 92:23|Va-t’en, esprit malin !|Ma tête… J’étais possédée ?
tourpk2|11,7,2|mamie|Célestine|93:25|Ils sont partout. Tu ne les vois pas ?|Le silence est revenu.
r13|11,9,0|rousse|Agathe|17:28 21:28|La mer d’un côté, les oiseaux de l’autre !|Ils reviennent toujours vers moi.
r13|18,9,0|voyageur|Gustave|84:29 48:28|Trois jours que je tourne dans ce labyrinthe de haies.|La sortie est au sud ? Merci !
r14|10,8,3|motard|Damien|109:29 109:30|On roule, ici. Descends du chemin !|Panne sèche.
r14|10,15,0|blond|Félix|22:29 84:30|Mes oiseaux chassent en bande.|La bande est dispersée.
r15|9,10,1|jardiniere|Violette|70:29 45:29|Parmanie est tout près. Respire ces fleurs !|Elles manquent d’eau, ce n’est pas ma faute.
r15|18,6,0|jeune|Gabriel|77:29 77:30|Une dernière course avant la ville ?|Tu as une longueur d’avance.
r18|11,8,1|blond|Octavio|22:29 17:29|Les cyclistes font peur à mes oiseaux.|Toi aussi, tu leur fais peur.
r18|20,6,0|costaud|Raoul|57:30 67:30|La ville est à moi. Enfin, l’entrée.|Entre, entre.
ch19|27,10,0|pecheur|Yann|118:31 73:32|Une île rien que pour moi. Ou presque.|Elle est assez grande pour deux.
ch19|17,7,0|nageur|Nérée|72:29 90:31|Tu surfes ? Moi, je nage. Tout le temps.|Je bois la tasse.
ch19|11,10,3|nageuse|Coralie|118:31 120:31|L’eau est bonne, et mon équipe aussi !|Bon, je retourne faire la planche.`.trim().split('\n').map(l=>{const[zone,at,s,n,team,say,after]=l.split('|'),[x,y,d]=at.split(',').map(Number);return{zone,s,n,x,y,d,say,after,team:team.split(' ').map(t=>t.split(':').map(Number))}});
const SIGHT=4; // nombre de cases devant lui qu'un dresseur surveille
// tr : drapeau de victoire, gardé dans S.f. La clé suit l'ordre des lignes d'une zone : ajouter un dresseur à la fin de sa zone
const bodyOf=s=>({fillette:'petite',rousse:'petite',visiteuse:'petite',reveuse:'petite',jardiniere:'mamie',ancien:'mamie',ermite:'mamie',capitaine:'mamie',costaud:'pecheur',forgeron:'pecheur',cuisinier:'pecheur',assistant:'assistant'}[s]||(['garcon','jeune','blond'].includes(s)?'timea':'don'));
{const count={};for(const t of TRAINERS){const i=count[t.zone]=(count[t.zone]||0)+1;t.tr='tr_'+t.zone+i;(ZONES[t.zone].npc??=[]).push({k:bodyOf(t.s),...t,d0:t.d})}}
