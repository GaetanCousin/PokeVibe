// Dresseurs des routes et des grottes. Jusqu'à Lavanville et à la Route 11 : équipes et niveaux du jeu d'origine, répliques propres au jeu. Au-delà : contenu propre au jeu. Une ligne par dresseur :
// zone | x,y,regard (0 bas, 1 haut, 2 gauche, 3 droite) | sprite | nom | équipe (numéro:niveau) | défi | après la défaite
const TRAINERS=`
r6|15,8,3|blond|Ruben|7:20|Il sort à peine de sa coquille, et il mord déjà.|Il est rentré dans sa coquille.
r6|18,12,2|fillette|Clémence|19:16 25:16|Un pincement de joue, et ça fait des étincelles !|Plus de jus.
r6|15,18,3|garcon|Lucas|12:16|Regarde la poudre sur ses ailes !|Atchoum !
r6|18,20,2|fillette|Mélisande|16:16 16:16 16:16|Trois oiseaux, un seul dresseur. Choisis ta cible.|Trois fois raté.
r6|13,26,2|blond|Tancrède|21:16 20:16|Carmin sur Mer ? Après moi !|Après toi, finalement.
r8|6,10,1|fillette|Séléné|35:22 35:22|J’ai rêvé de ce combat cette nuit…|Dans mon rêve, je gagnais.
r8|12,10,2|dandy|Ambroise|58:24 37:24|Deux flammes, une mise. Tu suis ?|J’ai tout perdu. Encore.
r8|16,12,0|assistant|Régis|88:22 89:22 88:22|Bouche-toi le nez, j’arrive !|Je vais aérer.
r8|20,15,1|fillette|Aliénor|29:23 30:23|La petite et la grande. Inséparables.|Elles boudent toutes les deux.
r8|26,9,2|assistant|Firmin|109:26|Attention, il est plein de gaz.|Pschitt.
r8|31,7,1|fillette|Ninon|52:24 52:24 52:24|Mes trois chats adorent tout ce qui brille.|Ils ont filé avec ma monnaie.
r8|40,8,2|fillette|Perrine|16:19 19:19 32:19 52:19 25:19|Cinq Pokémon ! Je suis la plus entourée de la route.|Cinq. Zéro. Ça va vite.
r8|45,13,1|dandy|Philéas|60:22 60:22 61:22|Pile, tu perds. Face, je gagne.|La pièce est tombée sur la tranche.
r8|54,10,1|assistant|Gédéon|100:22 109:22 100:22 81:22|Mes recherches sont explosives.|Il va falloir refaire l’expérience.
r9|5,7,0|campeuse|Salomé|43:18 69:18 43:18 69:18|J’ai coupé la haie moi-même. Avec les dents !|Aïe. Mes dents.
r9|10,6,2|randonneur|Baptiste|66:20 95:20|Du muscle et de la pierre. Simple et efficace.|Simple, en tout cas.
r9|15,3,0|blond|Yann|58:21 4:21|Ça va chauffer sur la Route 9 !|Je sens le roussi.
r9|21,8,2|garcon|Théo|15:19 15:19|Entends-tu ce bourdonnement ?|Silence. Enfin.
r9|25,11,0|garcon|Jules|10:20 13:20 48:20|J’attends qu’ils évoluent depuis le début.|Peut-être demain.
r9|29,8,3|randonneur|Gustave|74:21 95:21|Tu peux taper, ils ne sentent rien.|Ils ont senti.
r9|37,7,1|blond|Rémi|19:19 50:19 23:19 27:19|Ils sortent tous du même trou !|Ils y retournent.
r9|45,8,2|randonneur|Félicien|74:20 66:20 74:20|La Grotte est droit devant. Prends de quoi t’éclairer.|Je te laisse passer. Attention à la marche.
r9|49,10,0|campeuse|Apolline|52:23|Il ne donne la patte à personne.|À toi, si. Incroyable.
r10|13,24,2|campeuse|Joséphine|25:20 35:20|Les deux plus mignons de la région, et les plus forts !|Mignons, au moins.
r10|4,48,3|campeuse|Mathilde|16:21 17:21|Mes oiseaux surveillent la sortie du tunnel.|Ils t’ont vu sortir. C’est tout.
r10|10,54,1|randonneur|Fernand|74:21 95:21|Je sors du tunnel. Que la lumière est belle !|J’y retourne, tiens. Il y fait frais.
r10|18,57,2|randonneur|Ulysse|95:19 75:21|Tu as failli marcher sur mon serpent !|Il boude, maintenant.
r10|13,66,2|assistant|Côme|104:20 79:20|Je collectionne ce que personne ne regarde.|Toi, tu les as bien regardés.
tunnel|9,7,2|assistant|Norbert|104:23 79:23|Qui a éteint la lumière ?|Personne. C’est une grotte.
tunnel|7,13,1|assistant|Maxence|79:20 79:20 79:20|Trois fois le même ? Trois fois le meilleur !|Trois fois non.
tunnel|18,14,2|campeuse|Victoire|43:22 1:22|Je m’entraîne dans le noir. On y voit mieux.|Tu as vu clair dans mon jeu.
tunnel|15,28,0|assistant|Hippolyte|79:25|Chut. Il réfléchit.|Il a fini de réfléchir. Trop tard.
tunnel|36,7,2|assistant|Edgar|4:22 105:22|La flamme de sa queue éclaire toute la salle !|Il fait de nouveau noir.
tunnel|31,14,0|randonneur|Aristide|74:25|Un seul caillou, mais quel caillou !|Un tas de sable.
tunnel|26,20,3|randonneur|Bernard|66:20 95:20|Écarte-toi, j’ai besoin de place.|J’ai toute la place, maintenant.
tunnel|37,18,2|campeuse|Léonie|39:21 16:21 52:21|Ma voix résonne jusqu’au fond de la grotte !|Le silence aussi.
tunnel|29,25,0|randonneur|Casimir|74:21 74:21 75:21|Attention aux éboulements !|L’éboulement, c’était moi.
tunnel2|14,9,2|randonneur|Ferdinand|74:19 66:19 74:19 74:19|Plus on descend, plus ils sont solides.|Pas assez, visiblement.
tunnel2|24,5,0|randonneur|Émilien|95:20 95:20 74:20|Mes serpents de pierre tiennent à peine dans la salle.|Ils se sont emmêlés.
tunnel2|32,13,1|randonneur|Octave|74:21 75:21|La sortie ? Par là. Mais pas tout de suite.|Maintenant, tu peux.
tunnel2|23,19,3|campeuse|Suzanne|69:22 35:22|Tu ne trouves pas ça romantique, une grotte ?|Un peu humide.
tunnel2|12,24,0|campeuse|Blanche|16:19 19:19 19:19 69:19|On s’est perdus à cinq. On se bat à cinq.|On est toujours perdus.
tunnel2|29,30,2|campeuse|Colette|52:20 43:20 16:20|L’escalier est juste derrière moi !|Monte, je t’en prie.
r11|6,8,0|jeune|Victor|23:21|Il se faufile partout. Même dans ta poche.|Il est rentré chez lui.
r11|11,11,1|dandy|Léonard|60:18 116:18|Parie que je gagne ! Parie !|J’aurais dû parier contre moi.
r11|16,12,2|jeune|Simon|27:19 41:19|Un sous terre, un au plafond. Et toi au milieu.|Et moi par terre.
r11|21,12,0|jeune|Paul|32:18 33:18|Les cornes devant !|Les cornes dans le sable.
r11|26,9,3|dandy|Anatole|69:18 43:18|Je mise toujours sur les plantes.|Mauvaise herbe.
r11|33,7,1|dandy|Gaétan|58:18 37:18|La Route 12 est au bout. Un petit pari ?|Tu as la main heureuse.
r11|38,10,3|ouvrier|Lucien|81:21|Danger, haute tension ! Je parle de moi.|Court-circuit général.
r11|41,10,2|ouvrier|Bastien|81:18 81:18 82:18|Un aimant, deux aimants, trois aimants collés !|Tout s’est décollé.
r11|45,15,1|dandy|Sacha|100:18 81:18|Ne les touche pas. Surtout pas le rond.|Boum. Je l’avais dit.
r11|53,11,1|jeune|Kévin|19:17 19:17 20:17|Le gros commande, les petits mordent.|Plus personne ne mord.
oceane1|2,2,0|dandy|Armand|58:18 58:18|On ne frappe pas avant d’entrer ? Quelle époque.|Referme derrière toi, veux-tu.
oceane1|7,2,0|dandy|Honoré|32:19 29:19|Un petit duel avant le dîner ?|J’ai perdu l’appétit.
oceane1|12,2,0|fillette|Lise|16:18 29:18|Tu veux jouer ? Je m’ennuie, sur ce bateau.|Encore ! Encore !
oceane1|17,2,0|jeune|Denis|32:21|J’ai gagné ma croisière dans un concours !|Je n’ai rien gagné aujourd’hui.
oceane1|9,5,0|matelot|Ronan|66:17 72:17|Je fais ma ronde. Et ma ronde s’arrête ici.|Je reprends ma ronde.
oceane1|20,6,1|matelot|Gildas|66:18 90:18|Les passagers à l’étage, les curieux dehors.|Passe, curieux.
oceane2|7,2,0|dandy|Théodore|25:23|Mon petit protégé a mauvais caractère.|Il a surtout sommeil.
oceane2|12,2,0|dandy|Edmond|58:17 77:17|Pas de fumée dans la cabine, je vous prie. Sauf la mienne.|Il faudra changer les rideaux.
oceane2|17,2,0|fillette|Odette|19:18 25:18|Ne dis pas au steward qu’ils dorment dans mon lit.|Ils dorment vraiment, maintenant.
oceane2|12,6,1|pecheur|Loïc|118:17 72:17 118:17|Je pêche depuis le pont. Ça mord !|Ça ne mord plus.
oceane3|2,2,0|matelot|Erwan|116:17 90:17 72:17|La soute, c’est chez nous !|Fais comme chez toi.
oceane3|7,2,0|matelot|Maël|90:21|Sa coquille a résisté à trois tempêtes.|Pas à la quatrième.
oceane3|12,2,0|matelot|Yves|116:17 116:17|On les a repêchés hier, tous les deux.|À la mer.
oceane3|17,2,0|matelot|Corentin|72:18 120:18|Attention, ça colle et ça pique.|Ça glisse, surtout.
oceane3|9,5,0|pecheur|Alban|72:17 120:17 90:17|Ma pêche du jour, toute fraîche !|Je rentre bredouille.
oceane3|20,6,1|matelot|Brieuc|66:20|Il porte dix caisses à la fois.|Il a tout lâché.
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
centrale|8,19,0|ouvrier|Octave|101:30 82:30|Je répare tout ici. Sauf les cœurs brisés.|Il me faudra un nouveau fusible.
centrale|14,9,0|assistant|Dr Watt|100:29 137:31|N’approche pas de mes mesures !|Fascinant. Je note tout.
r16|15,12,0|voyageur|Côme|84:27 22:28|Je cours plus vite que mon ombre !|Essoufflé, je suis essoufflé.
r16|9,17,3|blond|Joris|108:29 20:28|Le gros dormeur ? Je le connais. Il ronfle.|Il faudrait quelqu’un avec une flûte.
piste|6,14,3|motard|Greg|109:28 88:28|Cette piste est à nous !|D’accord, on partage.
piste|6,28,3|motard|Malo|57:29 66:29|Pas de freins, pas de pitié !|J’aurais dû freiner.
piste|6,43,3|motard|Rodrigue|84:30 22:29|Le dernier au bout paie sa tournée !|J’ai oublié ma bourse… Bon, tiens, voilà.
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
