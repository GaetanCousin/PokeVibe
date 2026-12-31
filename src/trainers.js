// Dresseurs des routes et des grottes : contenu propre au jeu, déclaré dans data/mods_and_overrides_gen1.json. Une ligne par dresseur :
// zone | x,y,regard (0 bas, 1 haut, 2 gauche, 3 droite) | sprite | nom | équipe (numéro:niveau) | défi | après la défaite
const TRAINERS=`
r1|14,23,1|garcon|Loan|16:3|Hé ! Tes chaussures sont neuves. Ça se voit !|Bon, je retourne attraper des insectes.
r1|4,10,3|fillette|Maëlle|19:4 21:4|On fait un petit combat ? Juste un !|Encore perdu… Je m’entraînerai demain.
r22|24,7,1|jeune|Tristan|32:6 29:6|Cette route mène à la Ligue. Tu crois être prêt ?|Moi non plus, je ne suis pas prêt.
r22|15,8,1|costaud|Bruno|56:8|Ici, on s’échauffe avant de rêver !|Belle énergie. Garde-la pour les arènes.
r2|6,16,3|blond|Eliott|16:7 19:7|Je m’entraîne ici tous les matins !|Demain, je me lève encore plus tôt.
r2|11,6,2|rousse|Capucine|10:6 13:6|Attention où tu marches, il y a des chenilles partout.|Elles vont grandir, tu verras.
foret|4,25,3|garcon|Noé|10:7 11:8|Chut ! Tu vas faire fuir mes insectes.|Tant pis. La forêt en est pleine.
foret|22,18,1|jardiniere|Ysaure|13:7 14:9|Les aiguilles piquent, et mes amis aussi !|Tu as la peau dure.
foret|25,8,2|jeune|Timothée|25:9|J’ai cherché celui-là pendant trois jours !|Trois jours de recherche, trois minutes de combat…
r3|3,8,0|randonneur|Gaspard|74:10 27:10|Le chemin monte, et moi aussi en puissance !|Ouf. Je vais m’asseoir un peu.
r3|16,6,0|visiteuse|Romane|39:11 52:11|Un combat avec vue sur la montagne, ça te dit ?|La vue reste belle, au moins.
r3|31,8,0|blond|Hugo|23:11 56:12|J’ai perdu contre Pierre. Pas question de perdre deux fois !|Deux fois. Bon.
mont1|8,17,0|ouvrier|Marcel|74:12 41:12|Tu entends ? C’est la roche qui travaille.|Je retourne creuser.
mont1|18,12,1|randonneur|Anselme|46:13 27:13|On y voit mal, mais je t’ai bien vu !|Prends l’escalier au sud, il mène au deuxième étage.
mont2|17,15,0|ouvrier|Firmin|66:14 74:14|Dernière galerie avant l’air libre !|La sortie est à l’est. Tu l’as méritée.
mont2|3,19,3|ermite|Albin|104:15|Personne n’était passé ici depuis des semaines…|Le silence me va aussi.
mont2|7,5,0|jeune|Sylvain|81:14 100:14|Mes aimants s’affolent dès que quelqu’un arrive.|Ils sont tout ramollis, maintenant.
r4|12,8,0|elegant|Honoré|63:16|Un combat courtois, je vous prie.|Quelle leçon. Et quelle élégance.
r4|26,13,1|garcon|Mathis|23:15 27:16|Du haut de ce rebord, je vois tout !|Je n’avais pas vu venir ça.
cap|8,23,3|matelot|Yvon|60:14 118:14|Ici, le vent décide de tout. Sauf des combats !|Vent contraire, voilà tout.
cap|14,18,2|rousse|Élodie|43:14 69:15|Je cueille des fleurs. Certaines mordent.|Ne marche pas sur mes plates-bandes !
cap|8,8,3|voyageur|Lazare|98:14 120:16|Le collectionneur t’attend ? Moi d’abord !|Il va adorer ta façon de combattre.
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
mont2|18,10,0|jeune|Miguel|88:15 81:15 109:16|Hé, stop ! Ces deux fossiles, c’est moi qui les ai trouvés !|D’accord, d’accord. On partage : un chacun.
r25|8,12,1|fillette|Camille|43:14 16:14|Tu as traversé tout le pont pour venir ici ?|Le collectionneur est au bout. Il parle beaucoup.
r25|15,14,1|randonneur|Edmond|74:15 95:15|Les collines, c’est mon terrain !|Je m’assois. Cinq minutes.
r25|25,10,1|jeune|Achille|19:15 23:16|Léo ne reçoit que les bons dresseurs. Moi, il m’a mis dehors.|Bon. Toi, il te recevra.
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
