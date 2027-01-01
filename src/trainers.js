// Dresseurs des routes et des grottes. Équipes et niveaux du jeu d'origine, répliques propres au jeu. Une ligne par dresseur :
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
cote|15,12,2|pecheur|Alphonse|60:21 90:21 118:21 116:21|Ça mord, aujourd’hui ! Et ça pince.|Je remets tout ce petit monde à l’eau.
cote|10,28,3|pecheur|Firmin|118:27|Je l’attends depuis ce matin, celle-là.|Elle est repartie avec l’hameçon.
cote|15,64,2|pecheur|Yann|72:24 118:24|Chut. Tu fais peur aux poissons.|Ils ont eu peur, en effet.
cote|9,86,3|pecheur|Gwendal|118:22 60:22 118:22|Un ponton, trois prises, un adversaire.|Zéro prise.
r13|45,5,3|blond|Octavio|16:26 17:26 21:26 22:26|Mes oiseaux connaissent chaque haie d’ici.|Ils se sont cognés dans la dernière.
r13|40,7,0|campeuse|Agathe|16:27 52:27 16:27 17:27|La mer d’un côté, les oiseaux de l’autre !|Ils reviennent toujours vers moi.
r13|35,11,2|campeuse|Lucile|60:30 60:30|Ils tournent, ils tournent… Tu as le tournis ?|C’est moi qui l’ai.
r13|30,11,0|reveuse|Marjolaine|35:29 52:29|La lune nous va si bien au teint.|Il fait encore jour, dommage.
r13|25,14,1|reveuse|Capucine|19:27 25:27 19:27|Ne te fie pas à leurs joues toutes douces.|Ni à leurs dents, visiblement.
r13|22,9,2|campeuse|Manon|16:24 52:24 19:24 25:24 52:24|Ma famille au complet !|On rentre tous les six.
r13|15,4,0|blond|Gustave|16:29 17:29|Trois jours que je tourne dans ce labyrinthe de haies.|La sortie est au sud ? Merci !
r13|10,9,2|campeuse|Nora|118:28 60:28|J’ai appris à nager avant de marcher.|Et à perdre juste après.
r13|12,4,0|blond|Robin|32:29 33:29|Deux fois plus de cornes, deux fois plus de charges.|Zéro corne d’abondance.
r13|7,14,1|pecheur|Marius|129:24 129:24|Un jour, ils seront immenses. Un jour.|Pas aujourd’hui.
r13|6,15,2|motard|Enzo|100:29 101:29|Mon groupe joue fort. Très fort. Boum.|Rappel annulé.
r14|10,5,2|motard|Damien|88:28 88:28 109:28|On roule, ici. Descends du chemin !|Panne sèche.
r14|12,10,1|motard|Steeve|109:29 88:29|Tu sens cette odeur ? C’est la liberté.|C’est surtout le gaz.
r14|18,13,2|motard|Jordan|109:26 109:26 88:26 109:26|La bande au complet !|La bande est à plat.
r14|10,17,0|blond|Félix|83:33|Son poireau est une arme redoutable.|On en fera une soupe.
r14|8,24,2|motard|Brandon|109:29 89:29|Il colle aux pneus, et il colle aux gens.|Il me reste sur les bras.
r14|12,28,0|blond|Lucas|21:28 84:28 21:28|Deux têtes valent mieux qu’une. Quatre, c’est encore mieux.|Quatre têtes basses.
r14|13,38,1|blond|Éric|17:29 22:29|Ils volent bas, c’est qu’il va pleuvoir.|Il pleut des coups.
r15|53,7,0|campeuse|Violette|69:29 43:29 114:29|Respire ces fleurs, elles ne mordent presque pas.|Elles manquent d’eau, ce n’est pas ma faute.
r15|46,6,1|blond|Antoine|17:26 83:26 84:26 16:26|J’ai appris à chacun à voler. Ou presque.|L’un des quatre ne sait que courir.
r15|42,3,0|blond|Joris|85:28 84:28 84:28|Sept têtes te regardent !|Sept têtes se détournent.
r15|40,8,2|campeuse|Estelle|44:28 43:28 43:28|Ça sent fort, mais on s’habitue.|Moi, je ne m’habitue pas à perdre.
r15|34,11,0|motard|Kylian|109:28 88:28 110:28|Le péage, c’est un combat.|Passe. C’est gratuit.
r15|29,14,1|motard|Dylan|109:28 109:28 110:28 109:28 88:28|Cinq contre un, c’est notre façon de dire bonjour.|Au revoir.
r15|27,9,2|campeuse|Justine|25:29 26:29|Mon chargeur à moi a des oreilles pointues.|Batterie vide.
r15|20,5,0|reveuse|Ophélia|17:29 40:29|Écoute-la chanter, et bonne nuit.|C’est moi qui bâille.
r15|16,8,1|blond|Gabriel|21:29 22:29|Une dernière course avant la ville ?|Tu as une longueur d’avance.
r15|8,7,0|campeuse|Lætitia|35:33|Je l’ai rencontrée un soir de pleine lune.|Elle a besoin d’un câlin.
r16|32,7,0|motard|Greg|88:29 109:29|Sans vélo, pas de Piste. Avec moi, pas de passage.|Bon. Passe.
r16|28,6,2|costaud|Bruno|66:28 56:28 66:28|J’ai rasé mes cheveux, je vais raser ton équipe.|C’est moi qui suis rasé.
r16|24,3,0|costaud|Momo|56:29 66:29|Regarde-moi ces muscles !|Regarde-moi ces bleus.
r16|17,6,1|costaud|Raoul|66:33|Un seul suffit, pour les gars comme toi.|Il en fallait deux.
r16|13,7,3|motard|Malo|110:33|Plein gaz !|Plus de gaz.
r16|9,11,3|motard|Rodrigue|88:26 88:26 88:26 88:26|Quatre fois la même chose. C’est une stratégie !|C’était une stratégie.
piste|6,14,3|motard|Tony|110:28 109:28 109:28|Cette piste est à nous !|D’accord, on partage.
piste|13,27,2|motard|Franck|89:33|Tu glisses, tu as perdu.|J’ai glissé.
piste|6,40,3|costaud|Marco|56:26 56:26 66:26 67:26|Ma bande tape fort et pédale vite !|Elle pédale surtout vers la sortie.
piste|13,53,2|motard|Jimmy|110:29 89:29|Pas de freins, pas de pitié !|J’aurais dû freiner.
piste|6,66,3|costaud|Igor|66:29 67:29|Je soulève mon vélo d’une main.|De l’autre, je m’éponge.
piste|13,79,2|costaud|Dédé|56:29 57:29|Ne le regarde pas dans les yeux !|Il s’est calmé. C’est une première.
piste|6,92,3|motard|Ringo|100:29 100:29|Mes phares explosent !|Il fait tout noir.
piste|13,105,2|costaud|Boris|67:33|Le dernier au bout paie sa tournée !|J’ai oublié ma bourse… Bon, tiens, voilà.
piste|6,118,3|costaud|Hector|57:29 67:29|L’un cogne, l’autre cogne aussi.|Ils se reposent, maintenant.
piste|13,131,2|motard|Alan|109:25 110:25 109:25 109:25 110:25|La ligne d’arrivée, c’est moi.|Tu l’as franchie.
r18|12,8,0|blond|Théo|21:29 22:29|Les cyclistes font peur à mes oiseaux.|Toi aussi, tu leur fais peur.
r18|24,7,1|blond|Damas|21:26 21:26 22:26 21:26|Ils attaquent en formation !|La formation est à revoir.
r18|31,9,3|blond|Ulric|85:34|Trois têtes, trois avis, une seule attaque.|Elles se disputent, maintenant.
ch19|17,6,0|nageur|Nérée|118:29 116:29 120:29|Tu surfes ? Moi, je nage. Tout le temps.|Je bois la tasse.
ch19|21,11,2|nageur|Timéo|72:30 90:30|Attention aux tentacules !|Attention à moi.
ch19|13,15,3|nageur|Achille|116:30 116:30|Les courants n’ont pas de secret pour nous.|Si, un.
ch19|23,18,1|nageur|Loris|60:30 60:30 61:30|Spirale, spirale, et grande spirale !|J’ai la tête qui tourne.
ch19|10,21,3|nageur|Killian|116:27 72:27 72:27 118:27|J’ai toute la mer derrière moi.|La mer se retire.
ch19|27,23,2|nageur|Tom|118:29 90:29 119:29|Sa corne fend les vagues.|Elle a fendu l’air.
ch19|19,27,0|nageur|Ismaël|72:27 72:27 120:27 116:27 73:27|Cinq nageurs, une seule ligne d’eau !|Faux départ.
ch19|29,32,2|nageuse|Coralie|60:27 118:27 119:27 118:27 60:27|L’eau est bonne, et mon équipe aussi !|Bon, je retourne faire la planche.
ch19|20,37,1|nageuse|Océane|118:30 119:30|Regarde ces couleurs sous l’eau !|Elles ont pâli.
ch19|8,36,3|nageuse|Stella|120:29 120:29 120:29|Trois étoiles pour un beau spectacle.|Étoiles filantes.
chenal|90,10,2|nageur|Titouan|116:28 116:28 117:28 116:28|Des Îles Écume jusqu’ici sans m’arrêter !|Une crampe… Ça tombe mal.
chenal|82,15,0|nageur|Morgan|90:31 91:31|Rien ne perce leur coquille.|Presque rien.
chenal|64,8,1|nageuse|Marina|117:30 116:30 117:30|Attention, il y a du courant par ici.|C’est toi, le courant !
chenal|60,17,2|nageuse|Perle|119:35|Elle a remonté toute la rivière pour te rencontrer.|Elle redescend.
chenal|44,13,3|blond|Cyril|22:30 22:30 17:30|J’ai volé jusqu’ici, moi. Enfin, eux.|Je suis coincé sur l’île, maintenant.
chenal|34,12,0|nageuse|Isaure|72:30 116:30 86:30|L’eau est glacée, près de la grotte !|Je vais me réchauffer.
chenal|27,7,3|nageur|Bastian|120:35|Son cœur brille quand il se bat.|Il clignote.
chenal|20,16,2|nageuse|Nausicaa|118:31 119:31|Cramois’Île est juste derrière moi.|Vas-y, la voie est libre.
chenal|8,13,1|nageuse|Ondella|60:31 119:31|Dernière baignade avant le volcan !|L’eau est plus chaude que toi.
ch21|16,8,2|nageur|Évan|120:33 8:33|On voit Bourg Palette d’ici. J’y habite !|Je rentre à la nage, du coup.
ch21|7,11,0|pecheur|Malo|119:33 118:33|J’étais là avant toi. Et avant la marée.|Je plie ma canne.
ch21|8,24,3|nageur|Isidore|61:32 72:32 117:32|J’ai fait le tour de la région à la nage !|Encore un tour, et je m’arrête.
ch21|15,31,1|nageur|Lenny|121:37|Une étoile pareille, tu n’en verras pas deux.|Je n’en ai plus, moi non plus.
ch21|10,35,0|pecheur|Octave|90:31 91:31|De l’huître au dîner ?|Du pain sec.
ch21|8,47,3|nageur|Adam|117:33 73:33|Les profondeurs m’ont tout appris.|Je remonte respirer.
ch21|16,56,2|pecheur|Gaspard|129:27 129:27 129:27 129:27 129:27 129:27|Six ! J’en ai six ! Tu te rends compte ?|Six fois rien.
ch21|9,65,1|nageur|Samuel|72:31 72:31 73:31|Cramois’Île fume encore. J’adore.|Je replonge me consoler.
ch21|8,76,0|pecheur|Léandre|119:28 118:28 119:28 119:28|Dernier rocher avant le volcan, meilleure pêche du monde.|La mer est vide.
ruine|18,18,0|assistant|Edgar|101:29 110:29|Je suis venu voir ce qu’il reste du laboratoire.|Il reste surtout des courants d’air.
ruine3|8,11,2|forgeron|Vulcain|4:34 5:34|Je fouille les ruines. Tu n’as rien vu.|Je n’ai rien trouvé non plus.
ruine4|8,7,1|forgeron|Lazare|38:38|Neuf queues, et une belle collection de bijoux.|Garde-les, tes badges.
ruine4|19,13,3|assistant|Basile|81:33 82:33 100:33|Les notes du docteur valent une fortune !|Il manque des pages.
ruine2|18,22,2|forgeron|Aimé|58:34 77:34|Deux bêtes de feu dans un manoir brûlé. Logique.|Tout est éteint.
ruine2|24,7,2|assistant|Ernest|81:34 101:34|Ne touche pas aux statues !|Tu as touché aux statues.
vroute|9,16,0|elegant|Marine|53:44 38:44|Tu crois pouvoir battre la Ligue ? Bats-moi d’abord.|Tu as tes chances.
vroute|20,15,2|elegant|Lysandre|2:42 8:42 5:42 6:42|Trois débutants ont bien grandi. Regarde.|Ils ont encore à apprendre.
vroute2|10,10,2|costaud|Kenji|67:43 66:43 67:43|La force se travaille dans le noir.|Je retourne au travail.
vroute2|15,9,0|assistant|Merlin|96:41 97:41 64:41 64:41|Tes paupières sont lourdes…|Les miennes aussi.
vroute2|20,13,2|costaud|Vincent|53:44 55:44|Je les ai domptés moi-même !|Ils n’en font qu’à leur tête.
vroute2|12,5,3|assistant|Zacharie|122:48|Il va te barrer la route sans même bouger.|Le mur est tombé.
vroute2|26,9,2|assistant|Dimitri|5:40 131:40 108:40|J’ai les plus rares de la région !|Ils sont rares, pas invincibles.
finale|13,19,2|elegant|Rolland|103:43 91:43 59:43|Huit badges ? Montre-moi que tu ne les as pas trouvés par terre !|Tu ne les as pas trouvés par terre.
finale|8,9,3|elegant|Hélène|47:43 87:43 113:43|La Ligue se mérite dans l’ombre.|La lumière est toute proche.
finale|18,19,2|elegant|Tristan|99:43 73:43 9:43|Trois marées, une seule vague.|Marée basse.
finale|13,3,2|elegant|Aurore|69:43 70:43 71:43|Dernier combat avant le sommet. Savourons-le.|Va. Ils t’attendent, là-haut.
tourpk7|8,11,0|reveuse|Prudence|92:22|Rends-moi… mon âme…|Hein ? Où suis-je ?
tourpk7|15,7,2|reveuse|Hortense|92:23|Va-t’en, esprit malin !|Ma tête… J’étais possédée ?
tourpk7|10,14,3|mamie|Célestine|92:24|Ils sont partout. Tu ne les vois pas ?|Le silence est revenu.
tourpk4|13,13,2|reveuse|Mélusine|92:22|Donne… ton… sang…|Je ferais mieux de manger quelque chose.
tourpk4|14,6,0|reveuse|Apolline|92:23 92:23|Ils étaient deux. Ils sont toujours deux.|Ils sont partis tous les deux.
tourpk4|4,10,3|reveuse|Morgause|92:24|Kwa ! Kwa ! Kwa !|Pardon, j’avais un esprit dans la gorge.
tourpk5|12,3,2|reveuse|Cassandre|92:22|Je vois ta défaite…|J’avais mal vu.
tourpk5|8,15,3|reveuse|Ermeline|93:22|Il passe à travers les murs. Et à travers toi.|Il est passé à travers.
tourpk5|16,7,0|mamie|Sidonie|93:23|Les morts ne dorment pas, ici.|Je vais dormir, moi.
tourpk5|3,10,0|reveuse|Isolde|92:24|Redescends… redescends…|Monte, finalement. Je me sens mieux.
tourpk2|9,5,0|reveuse|Ombeline|92:22 92:22 92:22|Une ombre te suit depuis le rez-de-chaussée.|Elle a renoncé.
tourpk2|15,5,2|reveuse|Edwige|92:24|La mère Ossatueur pleure encore.|Apaise-la, toi.
tourpk2|13,10,3|reveuse|Gersende|92:24|Plus personne ne monte. Plus personne.|Sauf toi.
tour2|5,8,1|assistant|Anselme|88:26 110:26 109:26 110:26|La Team Rocket paie mieux que la Sylphe.|Mais elle ne paie pas les défaites.
tour2|4,14,3|assistant|Évariste|81:28 100:28 82:28|Tu viens visiter les laboratoires ? Ils sont fermés.|Je vais chercher un autre travail.
tour3|8,9,2|assistant|Hector|101:29 110:29|Je travaille pour qui commande. Aujourd’hui, c’est eux.|Et demain, ce sera toi ?
tour4|15,9,1|assistant|Gaspard|101:33|Ne secoue pas mon équipe !|Je t’avais dit de ne pas la secouer.
tour5|4,5,3|assistant|Norbert|82:26 109:26 110:26 81:26|J’ai promis de garder cette pièce.|J’ai surtout promis trop vite.
tour5|13,8,1|elegant|Dorian|64:29 122:29|Un tour pour passer le temps ? Ta victoire va disparaître !|C’est la mienne qui a disparu.
tour6|4,9,1|assistant|Fulbert|100:25 109:25 82:25 81:25 109:25|Cinq prototypes, tous volontaires.|Ils demandent des vacances.
tour7|21,5,2|assistant|Achille|101:29 89:29|Mes recherches valent plus que ta morale.|Je les reprendrai à zéro.
tour8|4,3,3|assistant|Lucius|88:29 101:29|Glissant d’un côté, explosif de l’autre.|Il faut que je nettoie tout ça.
tour9|20,15,2|assistant|Théodule|100:28 109:28 82:28|On m’a dit que personne n’arrivait jusqu’ici.|On m’a menti.
tour10|12,9,1|assistant|Urbain|81:29 109:29|Je suis à un étage de la promotion de ma vie.|Je reprends l’escalier, dans l’autre sens.`.trim().split('\n').map(l=>{const[zone,at,s,n,team,say,after]=l.split('|'),[x,y,d]=at.split(',').map(Number);return{zone,s,n,x,y,d,say,after,team:team.split(' ').map(t=>t.split(':').map(Number))}});
const SIGHT=4; // nombre de cases devant lui qu'un dresseur surveille
// tr : drapeau de victoire, gardé dans S.f. La clé suit l'ordre des lignes d'une zone : ajouter un dresseur à la fin de sa zone
const bodyOf=s=>({fillette:'petite',rousse:'petite',visiteuse:'petite',reveuse:'petite',jardiniere:'mamie',ancien:'mamie',ermite:'mamie',capitaine:'mamie',costaud:'pecheur',forgeron:'pecheur',cuisinier:'pecheur',assistant:'assistant'}[s]||(['garcon','jeune','blond'].includes(s)?'timea':'don'));
{const count={};for(const t of TRAINERS){const i=count[t.zone]=(count[t.zone]||0)+1;t.tr='tr_'+t.zone+i;const z=ZONES[t.zone];if(z)(z.npc??=[]).push({k:bodyOf(t.s),...t,d0:t.d})}}
