# Notes sur le jeu

Pour reprendre le jeu, ou en tirer un autre, sans avoir suivi sa création. État au 24 décembre 2026.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `jeu/moteur.js` | Règles, ballon, comportement des joueurs. Ne connaît ni l'affichage ni les clubs. |
| `jeu/jeu.js` | Clubs, calendrier, menus, saison, sauvegarde, commandes |
| `jeu/donnees.js` | Effectifs et notes des 8 équipes, repris du jeu de la ligue |
| `jeu/visages.js`, `jeu/coupes.js` | Visages des joueurs, repris du jeu de la ligue |
| `jeu/pixel.js` | Dessin du match |
| `jeu/musique.js` | Musiques et bruitages 8 bits, calculés par le code |
| `jeu/index.html` | Écrans et styles |
| `jeu/logos/` | Écussons des adversaires, 33 x 29 pixels au plus |

`outils-jeu/` n'est pas publié sur le site (voir `SKIP` dans `scripts/build.mjs`) :

- `depuis-ligue.mjs` : reprend effectifs, notes et visages du dépôt `ligue-game` (dernière reprise : 24 décembre 2026, version 0.9) ;
- `simuler.cjs` : simule des matchs pour régler la difficulté ;
- `stade.py` : dessine le stade et les supporters de l'accueil (Python et Pillow) ;
- `logos/*.py` : un script par écusson, redessiné à la main pixel par pixel (Python et Pillow) ;
- `joueurs-modele.csv` : modèle de fichier pour fournir les joueurs d'une ligue.

## Choix faits avec Axel

- Pixel art uniquement ; musique 8 bits dans l'esprit de Captain Tsubasa ; pas de bruit de foule.
- Ni fautes ni palmarès.
- En défense, aucun pressing automatique : le joueur dirige, un bouton tacle (debout si le ballon est à portée, glissé sinon), l'autre change vers le joueur le plus proche.
- Les coéquipiers ne doivent pas intercepter tout seuls. Ils se placent et marquent, c'est tout.
- Matchs visés : 3 à 5 buts au total environ, avec des tirs adverses de loin et des gardiens battables.
- Jeu pensé d'abord pour le téléphone, tenu à la verticale.

## Régler la difficulté

- `NIVEAUX`, en haut de `moteur.js`, contient tous les réglages par niveau, chacun expliqué en commentaire.
- `adapte()` ajuste les adversaires d'un match à l'autre selon l'écart de buts. Le réglage est sauvegardé par niveau dans `E.adv4`. Départ : -1.
- `reagit()` les ajuste pendant le match, à chaque but.
- `faim()` rend leur attaque plus tranchante quand ils n'ont pas tiré depuis longtemps.
- `attaque()` décide pour le porteur adverse : tirer, sinon passer vers l'avant à un joueur libre, sinon conduire le ballon.
- `marques()` donne à chaque attaquant dangereux un seul défenseur de Nini FC.
- Si le comportement des adversaires change beaucoup, renommer `adv4` (en `adv5`, etc.) pour que l'adaptation reparte de zéro.

Dernière vraie partie d'Axel, en Normal avec ces réglages : victoire 3-2, 13 tirs à 15, 12 cadrés à 12, 33 % de possession.

Leçon retenue : les joueurs simulés ne jouent pas comme lui. `simuler.cjs` indique une tendance, mais c'est l'écran de fin de ses vraies parties qui tranche. Toujours vérifier aussi quelle version il a testée : la page de test affichait un numéro sur l'écran titre pour cette raison.

## Ce qui est propre à Nini FC

À rendre variable pour un jeu où l'on choisit son équipe.

Dans `jeu.js` :

- `EFF` : l'effectif de Nini FC, tiré de `donnees.js` ;
- `LOOK_NINI` : profil, dos, tatouages et brassard des joueurs de Nini FC, par numéro ; le visage de face vient de `visages.js` ;
- `CLUBS` : couleurs, sigle, logo et détails du maillot des 8 clubs. Nini FC n'y a ni logo ni détails : son écusson (`ecusson-px.png`) et ses maillots (`KITS`) sont à part ;
- `equipeAdv()` : aligne le meilleur onze de l'adversaire avec ses vraies notes, décalées de 5 points en Facile et en Expert ;
- `ADV` et `CAL` : liste des adversaires et calendrier, vus uniquement depuis Nini FC. Il faut le calendrier complet de la ligue ;
- `termine()` : tire au sort les autres matchs de la journée à partir de `ADV` ;
- `neuve()` et `E` : sauvegarde, onze de départ par numéro (`E.xi`), buteurs de Nini FC seulement ;
- `CLE` (`ninifc-jeu`) : clé de sauvegarde, à changer absolument dans un second jeu ;
- le nom « Nini FC » écrit directement dans `nomC`, `bd`, `blason`, `bilan`, `rangs`, l'accueil et l'écran de la ligue.

Ailleurs :

- `pixel.js` : panneaux publicitaires et couleurs des tribunes à domicile ;
- `index.html` : titre, écran titre, accueil, textes, lien « Retour au site de Nini FC » ;
- `stade-px.png`, `foule-px.png` : le Google Izy Park et des supporters aux couleurs de Nini FC ;
- `musique.js` : `VAMOS` est le chant du club ;
- `moteur.js` : rien à changer dans les règles. L'équipe 0 est toujours celle du joueur et l'équipe 1 celle de l'ordinateur ; seul le paramètre `nini` porte son nom.

## Points d'attention

- Les notes viennent d'EA FC 27, ajustées selon la note moyenne MPG et plafonnées ; la règle est dans `outils-jeu/notes.py` du dépôt `ligue-game`. Avec elles, la simulation en Normal donne à peu près les mêmes scores qu'avec les notes estimées d'avant. Le moteur, lui, n'a pas repris les nouveautés de la ligue (tirs spéciaux adverses, poids de la note du gardien).
- Deux maillots trop proches se confondent sur la pelouse : `choixKits()` règle les conflits à partir de la famille de couleur (`fam`), en supposant que le joueur est Nini FC.
- Le jeu doit être ouvert par un serveur, sinon la musique n'est pas calculée en arrière-plan.
- L'apparence iPhone et la lecture automatique du son sur iPhone n'ont jamais été vérifiées.
