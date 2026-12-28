# Lueurs d'Estran

RPG 2D de créatures à apprivoiser, en HTML5, CSS et JavaScript pur (Canvas 2D). Univers, créatures, carte et visuels originaux, tous dessinés par le code.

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

- `src/creatures.js` : types, attaques, créatures, statistiques
- `src/sprites.js` : pixel art des créatures et des personnages
- `src/map.js` : carte, bâtiments, habitants, coffres
- `src/battle.js` : combat, capture, expérience
- `src/main.js` : exploration, dialogues, menu, sauvegarde, commandes

La sauvegarde est automatique, dans le navigateur.
