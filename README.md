# Nini FC

Site du club Nini FC, saison 2026-27.

Site statique en une page : ouvrir `index.html` dans un navigateur, ou le servir avec n'importe quel serveur de fichiers statiques.

Rubriques : accueil, effectif, calendrier, boutique, actualités et page du club (Google Izy Park).

## Le jeu

`jeu/` contient le jeu de foot en pixel art, servi à l'adresse `/jeu/`. Aucune dépendance ni étape de compilation :

- `moteur.js` : règles, physique du ballon et comportement des joueurs ;
- `jeu.js` : effectif, menus, saison et commandes ;
- `pixel.js` : dessin du match ;
- `musique.js` : musiques et bruitages 8 bits, calculés par le code.

La saison et les réglages sont enregistrés dans le navigateur du joueur. Le jeu doit être ouvert par un serveur (pas en double-cliquant sur le fichier) pour que la musique soit calculée en arrière-plan.

`outils-jeu/` contient les outils de réglage et de dessin, et `outils-jeu/NOTES.md` explique le fonctionnement du jeu. Ce dossier n'est pas publié sur le site.

## Déploiement sur Vercel

Vercel lance `node scripts/build.mjs` (voir `vercel.json`) et sert le dossier `dist/`.

Le script crée une page `actu/<article>.html` par article. Ces pages portent les balises Open Graph (titre, résumé, image) lues par WhatsApp et les autres messageries pour afficher l'aperçu du lien, puis renvoient le visiteur vers l'article sur le site. Les images d'aperçu en 1200 × 630 sont dans `og/`.

L'adresse du site est lue automatiquement chez Vercel. Pour la forcer (domaine personnalisé), définir la variable d'environnement `SITE_URL`.
