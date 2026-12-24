/* Teints, coupes et couleurs de cheveux. Fichier créé par outils-jeu/depuis-ligue.mjs, ne pas modifier à la main. */
const mel = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");

/* ---------- Visages ----------
   Presque tous sont dessinés case par case dans visages.js ; LOOK_NINI (jeu.js) complète ceux de Nini FC.
   Ici, les six joueurs sans portrait chez EA, décrits en quatre signes d'après une photo envoyée par Axel :
   - teint, de 0 (très clair) à 7 (très foncé) ;
   - cheveux : 0 noir, 1 brun foncé, 2 brun, 3 châtain, 4 blond, 5 platine, 6 gris clair, 7 brun à mèches blondes, 8 blond foncé ;
   - coupe : voir COUPES ;
   - barbe : - aucune, s de trois jours, b pleine, m moustache et bouc, f fine moustache, c petit bouc léger ; en majuscule, elle reste brune sous des cheveux décolorés.
   Les coupes servent aussi aux joueurs de visages.js, pour le profil et le dos.
   Un nom absent de la liste reçoit un visage tiré au sort, toujours le même. */
const TRAITS = Object.fromEntries(`
Diomande 60vf, G. Martín 11j-, Canales 12ob, Zabiri 25eM, Sangaré 50hc, Á. Pérez 10i-`
  .split(",").map(x => x.trim()).filter(Boolean).map(x => [x.slice(0, -5), x.slice(-4)]));
const TEINTS = ["#f1c7a3", "#e4b08a", "#d2996c", "#b98357", "#9c6641", "#855435", "#6b4029", "#54321f"];
/* x chauve, r rasée, c courte, n haute et dégradée, g coiffée en arrière, m mèche sur le front, j frange épaisse sur le côté, tempes courtes et gros sourcils, f frange courte, p mi-longue avec raie, w ondulée, o en bataille au front dégagé,
   b petites boucles, i boucles épaisses, côtés courts et gros sourcils, e boucles décolorées à racines et côtés bruns, B grosses boucles, h afro courte et haute au front dégagé, A grande afro, l longue et bouclée, k longue et lisse, d longues tresses, t tresses attachées, v tresses tirées en arrière à pointes claires, q tresses plaquées */
const COUPES = {
  x: { ep: 0, ht: 0, fa: 1 }, r: { ep: .1, ht: .3, fa: 1 }, c: { ep: .4, ht: .9 }, n: { ep: .3, ht: 2, fa: 1 }, g: { ep: .5, ht: 1.7 }, m: { ep: .7, ht: 1.9, mc: 1 }, j: { ep: .6, ht: 2.2, fa: 1, mc: 1, sg: .4 }, o: { ep: .7, ht: 2, bo: .9, fh: 1 }, i: { ep: .8, ht: 2.2, bo: 1.5, fa: 1, fh: 1, sg: .4 }, h: { ep: .8, ht: 2.8, bo: 1.3, fa: 1, fh: 1 }, e: { ep: .6, ht: 2, bo: 1.3, fa: 1, fh: 1, sg: .3, cs: "#2a1a10" }, f: { ep: .4, ht: 1.4, fa: 1, fr: 1 },
  p: { ep: 1.2, ht: 1.6, nu: 1.2, rd: 1 }, w: { ep: 1, ht: 1.8, bo: 1.6 }, b: { ep: .4, ht: 1.4, bo: 1.2, fa: 1 }, B: { ep: 1.2, ht: 2.8, bo: 2, fa: 1 }, A: { ep: 3.4, ht: 2.6, bo: 2.6 },
  l: { ep: 2.6, ht: 1.4, bo: 2.5, nu: 5 }, k: { ep: .7, ht: 1.1, nu: 2.4 }, d: { ep: .8, ht: 1.4, bo: 1, locks: 4 }, t: { ep: .2, ht: 2.6, bo: 1.3, fa: 1, locks: 1 }, v: { ep: .2, ht: 1, fa: 1, locks: 3, lg: 2, fh: 1 }, q: { ep: .3, ht: .7, fa: 1 }
};
const CHEVEUX = [["#17110d", "#392b24"], ["#2a1a10", "#4c3324"], ["#4a2f1c", "#70492e"], ["#6d4a2c", "#96683f"], ["#c79a55", "#e6c283"], ["#dccb98", "#f3ebcb"], ["#a9a59d", "#d8d5ce"], ["#4a301d", "#bd8f50"], ["#8a683e", "#b8935c"]];
function visage(club, nom) {
  const r = alea(club + nom); r(); let t = TRAITS[nom.replace("\u00a0", " ")];
  if (!t) { const s = Math.floor(r() ** 1.4 * 8); t = `${s}${s > 3 ? 0 : Math.floor(r() * 4)}${"rcngfmwb"[Math.floor(r() * 8)]}${"-bs-m"[Math.floor(r() * 5)]}`; }
  const [s, h, c, ba] = t, k = COUPES[c], g = CHEVEUX[+h], sk = TEINTS[+s], v = () => .95 + r() * .1, sombre = ba !== ba.toLowerCase() ? "#2a1a10" : g[0];
  const tatoue = ["Rubén García", "Antony", "Rosier"].includes(nom.replace("\u00a0", " ")) ? 2 : (r(), r(), r()) < .2 ? [-1, 1, 2][Math.floor(r() * 3)] : 0;
  const f = VISAGES[nom.replace("\u00a0", " ")]; if (f) { const k = COUPES[f.coupe], b = (f.barbe[0] || "") + "", d = +b[1] || 0; return { ...k, face: f, sk: f.sk, cs: f.cs, hc: f.coupe === "x" ? f.sk : f.hc, bc: f.cb, me: f.tx === "r" ? undefined : f.me, ba: !d ? "" : "bljt".includes(b[0]) ? d > 3 ? "b" : "s" : b[0] === "M" ? "f" : b[0], pointe: f.me, ta: tatoue }; }
  return { ...k, sk, hc: c === "x" ? sk : g[0], bc: sombre, me: "xr".includes(c) ? undefined : c === "e" ? "#5a3d26" : "qv".includes(c) ? mel(g[0], sk, .55) : g[1], ba: ba === "-" ? "" : ba.toLowerCase(), pointe: c === "t" ? "#c79a55" : c === "v" ? "#8f7350" : g[0], ht: +(k.ht * v()).toFixed(2), ep: +(k.ep * v()).toFixed(2), ta: tatoue };
}
