# Nini FC

Site du club Nini FC, saison 2026-27.

Site statique en une page : ouvrir `index.html` dans un navigateur, ou le servir avec n'importe quel serveur de fichiers statiques.

Rubriques : accueil, effectif, calendrier, boutique, actualités et page du club (Google Izy Park).

## Déploiement sur Vercel

Vercel lance `node scripts/build.mjs` (voir `vercel.json`) et sert le dossier `dist/`.

Le script crée une page `actu/<article>.html` par article. Ces pages portent les balises Open Graph (titre, résumé, image) lues par WhatsApp et les autres messageries pour afficher l'aperçu du lien, puis renvoient le visiteur vers l'article sur le site. Les images d'aperçu en 1200 × 630 sont dans `og/`.

L'adresse du site est lue automatiquement chez Vercel. Pour la forcer (domaine personnalisé), définir la variable d'environnement `SITE_URL`.
