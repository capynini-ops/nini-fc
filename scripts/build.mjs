// Prépare le site pour Vercel : copie les fichiers dans dist/ et crée une page
// de partage par article (balises Open Graph lues par WhatsApp, Messenger, etc.).
// La redirection vers l'article se fait en JavaScript : les robots d'aperçu ne l'exécutent pas
// et lisent donc les balises de cette page.
// Lancé automatiquement par Vercel (voir vercel.json), ou à la main : node scripts/build.mjs
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dist = path.join(root, "dist");

// Adresse publique du site, nécessaire pour que les images d'aperçu soient en adresse complète.
const host = process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL && "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL)
  || (process.env.VERCEL_URL && "https://" + process.env.VERCEL_URL)
  || "";
const SITE = host.replace(/\/$/, "");

const SKIP = new Set(["dist", "scripts", "outils-jeu", "node_modules", ".git", ".github", ".vercel", "vercel.json", "package.json", "README.md", ".gitignore"]);

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
for (const f of fs.readdirSync(root)) {
  if (SKIP.has(f)) continue;
  fs.cpSync(path.join(root, f), path.join(dist, f), { recursive: true });
}

// Lecture des articles et de la fonction de slug directement dans index.html
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const newsSrc = html.match(/const NEWS=(\[[\s\S]*?\n\]);/)[1];
const slugSrc = html.match(/const slug=(t=>[^\n]*);/)[1];
const NEWS = new Function("return " + newsSrc)();
const slug = new Function("return " + slugSrc)();

const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const excerpt = s => { const t = s.replace(/\s+/g, " ").trim(); return t.length > 180 ? t.slice(0, 177).replace(/\s+\S*$/, "") + "…" : t; };
const ogImg = f => {
  if (!f) f = "supporters.jpg";
  const og = "og/" + f.replace(/\.(png|jpg)$/, ".jpg");
  return SITE + "/" + (fs.existsSync(path.join(root, og)) ? og : f);
};
const tags = ({ title, desc, img, url, type }) => `<meta property="og:site_name" content="Nini FC">
<meta property="og:locale" content="fr_FR">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="description" content="${esc(desc)}">`;

fs.mkdirSync(path.join(dist, "actu"), { recursive: true });
let n = 0;
for (const a of NEWS) {
  const [, , , title, body, imgs] = a;
  const id = slug(title);
  const file = id.replace(/^actu-/, "") + ".html";
  const target = "/#" + id;
  const page = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>${esc(title)} | Nini FC</title>
${tags({ title, desc: excerpt(body), img: ogImg(imgs && imgs[0]), url: SITE + "/actu/" + file, type: "article" })}
<script>location.replace(${JSON.stringify(target)})</script>
</head>
<body><p><a href="${target}">Lire l'article sur le site de Nini FC</a></p></body>
</html>
`;
  fs.writeFileSync(path.join(dist, "actu", file), page);
  n++;
}

// Aperçu par défaut pour l'accueil
const home = tags({ title: "Nini FC, site officiel", desc: "Effectif, calendrier, billetterie, boutique et actualités du Nini Football Club.", img: ogImg("supporters.jpg"), url: SITE + "/", type: "website" });
fs.writeFileSync(path.join(dist, "index.html"), html.replace("<!-- OG -->", home));

// Aperçu du jeu
const jeu = path.join(dist, "jeu", "index.html");
fs.writeFileSync(jeu, fs.readFileSync(jeu, "utf8").replace("<!-- OG -->", tags({ title: "Nini FC, le jeu", desc: "Le jeu de foot en pixel art de Nini FC : une saison de 14 journées ou un match amical, au doigt ou au clavier.", img: ogImg("jeu.jpg"), url: SITE + "/jeu/", type: "website" })));

console.log(`dist/ prêt : ${n} pages de partage, adresse du site : ${SITE || "(non définie)"}`);
