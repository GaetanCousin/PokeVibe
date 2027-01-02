# PokeVibe

RPG 2D de créatures à apprivoiser, en HTML5, CSS et JavaScript pur (Canvas 2D). Univers et cartes originaux. Le décor utilise deux planches de textures locales, avec repli sur un dessin par code.

## Lancer

    python3 -m http.server 8000

Puis ouvrir http://localhost:8000

## Commandes

| Action | Mobile | Clavier |
|---|---|---|
| Se déplacer | Croix | Flèches ou ZQSD |
| Agir, parler | A | Entrée ou Espace |
| Courir | B maintenu | Maj maintenu |
| Menu, retour | Menu, Retour | Échap |

## Fichiers

- `src/creatures.js` : types, attaques, créatures, statistiques, évolutions
- `src/sprites.js` : pixel art des créatures et des personnages
- `src/tilesetConfig.js` : découpe des planches de textures (réglage : Menu > Options > Inspecteur de tuiles, ou `?debug=1`)
- `src/starter.js` : choix de la première créature au laboratoire
- `src/map.js` : monde (zones, liaisons, rencontres), bâtiments, habitants, coffres, Carte Région
- `src/trainers.js` : dresseurs des routes et des grottes
- `src/story.js` : histoire (Timéa, Naufrageurs), tour, objectif affiché
- `src/world.js` : monde continu (position des zones, chemins, relief, sol dessiné par blocs)
- `src/villes.js` : agrandissement des villes, bosquets et parterres
- `src/scenes.js` : scènes et animations (coups, champions, entrées, captures, niveaux, légendaires, monde)
- `src/badge.js` : scène du badge gagné
- `src/etages.js` : Îles Écume, Manoir, Tour Sylphe, Tour Pokémon et étage de la Route Victoire
- `src/ambience.js` : musiques composées par code, cycle jour/nuit, météo
- `src/fx.js` : objets et prix, effets d'attaque, statuts, décors de combat, intro du professeur
- `src/battle.js` : combat, capture, expérience
- `sw.js`, `manifest.webmanifest`, `src/pwa.js`, `icons/` : installation sur l'écran d'accueil et jeu hors connexion
- `src/held.js` : objets tenus
- `src/quests.js` : quêtes secondaires et journal
- `src/apres.js` : après la Ligue (revanches, Ligue renforcée, Phare Sans Fin, Panthéon)
- `src/anim.js` : animations de combat
- `src/slots.js` : trois emplacements de sauvegarde et écran « Mes parties »
- `src/poses.js` : dresseurs en pied au début et à la fin des combats
- `src/betes.js` : créatures visibles sur la carte
- `src/pc.js` : PC, pour gérer les créatures hors de l’équipe
- `src/attaques.js` : sons des attaques, sons du jeu empilés et matière du type, calés sur le geste
- `tokens.css`, `ui.css` : couleurs et mise en page mobile (classes `port`, `land`, `rot` sur la page)
- `src/orient.js` : rotation automatique ou forcée
- `src/icones.js`, `src/sac.js` : icônes de l’interface, onglets du sac
- `src/arene.js` : décors de combat peints par code, un par biome
- `src/cris.js` : cris des créatures
- `src/effets.js` : effets sonores et jingles (`assets/sons/effets.bin`)
- `src/saisons.js` : calendrier, décor des quatre saisons (`assets/saisons/decor.png`) et neige sur les toits
- `src/hud.js` : informations affichées en jeu (lieu, heure, équipe, action du bouton A), icônes
- `src/liaison.js` : salle de liaison, duels et échanges entre deux appareils (`lib/peerjs.min.js`, licence MIT)
- `src/main.js` : exploration, dialogues, menu, sauvegarde, commandes

La sauvegarde est automatique, dans le navigateur.
