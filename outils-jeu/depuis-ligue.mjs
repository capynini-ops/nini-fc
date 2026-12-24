/* Reprend les effectifs, les notes et les visages du jeu de la ligue (dépôt capynini-ops/ligue-game).
   Usage : node outils-jeu/depuis-ligue.mjs <dossier du dépôt ligue-game>
   Écrit jeu/donnees.js, jeu/visages.js et jeu/coupes.js, à ne pas modifier à la main. Vérifier ensuite avec simuler.cjs. */
import fs from "node:fs";
import path from "node:path";
const src = process.argv[2]; if (!src) throw new Error("Indiquer le dossier du dépôt ligue-game");
const ici = path.join(path.dirname(new URL(import.meta.url).pathname), "../jeu"), lit = f => fs.readFileSync(path.join(src, "jeu", f), "utf8");
for (const f of ["donnees.js", "visages.js"]) fs.writeFileSync(path.join(ici, f), lit(f));
const c = lit("clubs.js"), mel = c.match(/^const mel = .*$/m), i = c.indexOf("/* ---------- Visages ----------"); if (!mel || i < 0) throw new Error("clubs.js a changé de forme");
fs.writeFileSync(path.join(ici, "coupes.js"), "/* Teints, coupes et couleurs de cheveux. Fichier créé par outils-jeu/depuis-ligue.mjs, ne pas modifier à la main. */\n" + mel[0] + "\n\n" + c.slice(i));
