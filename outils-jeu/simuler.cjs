/* Simule des matchs complets avec un joueur artificiel, pour régler la difficulté sans jouer des dizaines de parties.
   Usage : node outils-jeu/simuler.cjs [niveau] [matchs] [réglage de départ] [chemin de moteur.js]
   Exemple : node outils-jeu/simuler.cjs normal 100 -1
   CONTRE="Nasser Team" devant la commande : contre une seule équipe.
   À lire comme une tendance : un vrai joueur se débrouille autrement. Toujours confirmer avec l'écran de fin de vraies parties. */
const path = require("path");
const [niveau = "normal", nb = "60", reglage = "-1", fichier] = process.argv.slice(2);
const { Match, W, H } = require(path.resolve(fichier || path.join(__dirname, "../jeu/moteur.js")));
const CX = W / 2, RYTHME = .75, DUREE = 90, N = +nb, hyp = Math.hypot, rnd = Math.random;
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / .75;

/* r : délai entre deux décisions (secondes réelles) ; k : imprécision du pouce.
   colle : court sur le porteur et tacle de loin ; pose : reste entre le ballon et le but ; coupe : cherche à couper les passes.
   Le profil « pose, lent » est celui qui ressemblait le plus aux vraies parties d'Axel. */
const PROFILS = [["colle, rapide", "colle", .1, .1], ["colle, moyen", "colle", .25, .3], ["coupe, rapide", "coupe", .12, .15], ["pose, rapide", "pose", .1, .1], ["pose, lent", "pose", .3, .3]];

/* onze type de chaque équipe, en 2-2-2, avec les vraies notes ; les adversaires se succèdent */
const { EQUIPES } = require("../jeu/donnees.js"), val = p => p.pos === "G" ? p.def * 2 + p.pas * .2 : p.vit + p.pas + (p.pos === "D" ? p.def * 2 : p.tir * 1.5);
const onze = c => { const l = EQUIPES[c].map(([n, nom, pos, vit, tir, pas, def, special]) => ({ n, nom, pos, vit, tir, pas, def, special })), q = (p, k) => l.filter(j => j.pos === p).sort((a, b) => val(b) - val(a)).slice(0, k); return [...q("G", 1), ...q("D", 2), ...q("M", 2), ...q("A", 2)]; };
const NOUS = onze("Nini FC"), ADV = Object.keys(EQUIPES).filter(c => c !== "Nini FC" && (!process.env.CONTRE || c === process.env.CONTRE)); let tour = 0;

function match(style, R, K, S) {
  const b = { facile: -5, normal: 0, expert: 5 }[niveau];
  const m = new Match({
    nini: NOUS.map(p => ({ ...p })), adv: onze(ADV[tour++ % ADV.length]).map(p => ({ ...p, ...Object.fromEntries(["vit", "tir", "pas", "def"].map(k => [k, Math.min(95, p[k] + b)])) })), niveau, forme: +reglage, mi: DUREE * RYTHME,
    on: (e, p) => { if (e === "frappe" && p.t && hyp(CX - p.x, H - p.y) > 185) S.loin++; }
  });
  const kick = m.kick; m.kick = function (p, a, c, d, o) { if (p.t && p.role !== "G" && !(o && o.shot)) { S.passes++; if (o && o.to && o.to.y < p.y - 12) S.arriere++; } kick.call(this, p, a, c, d, o); };
  let rf = 0, w = 0, ch = 0, px = 0, py = 0, kx = 0, ky = 0; const dt = 1 / 60;
  for (let i = 0; m.state !== "end" && i < 90000; i++) {
    rf -= dt / RYTHME; w -= dt / RYTHME; const o = m.B.o, c = m.ctrl;
    if (m.peutSpecial() && o.y < 330) m.special();
    if (m.owns()) {
      if (rf <= 0) {
        rf = R; let pres = null, pd = 60;
        for (const q of m.P) if (q.t && q.role !== "G" && q.y < o.y + 8) { const d = hyp(q.x - o.x, q.y - o.y); if (d < pd) { pd = d; pres = q; } }
        let x = (CX - o.x) * .5, y = -o.y - 20, n = hyp(x, y); x /= n; y /= n; if (pres) x += pres.x > o.x ? -.9 : .9; n = hyp(x, y); px = x / n; py = y / n;
        if (!ch && w <= 0) {
          if (hyp(o.x - CX, o.y) < 180) { m.shootDown(); ch = .3; w = .6; px = rnd() > .5 ? 1 : -1; py = -.5; }
          else if ((pd < 34 || o.role === "G") && rnd() < .8) { m.in = { x: px, y: py }; m.passBtn(); w = .5; }
        }
      }
      if (ch) { ch -= dt / RYTHME; if (ch <= 0) { ch = 0; m.shootUp(); } }
      m.in = { x: px, y: py };
    } else {
      ch = 0;
      if (rf <= 0) {
        rf = R; const q = o || m.B, gx = CX - q.x, gy = H - q.y, n = hyp(gx, gy) || 1, d = hyp(q.x - c.x, q.y - c.y); let x = q.x + q.vx * .2, y = q.y + q.vy * .2;
        if (style === "pose") { const e = d > 40 ? 22 : 4; x += gx / n * e; y += gy / n * e; }
        if (style === "coupe" && o && o.t && d > 45) { const z = m.P.filter(u => u.t && u !== o && u.role !== "G").sort((a, b) => hyp(a.x - c.x, a.y - c.y) - hyp(b.x - c.x, b.y - c.y))[0]; x = (o.x + z.x * 2) / 3; y = (o.y + z.y * 2) / 3; }
        const a = Math.atan2(y - c.y, x - c.x) + gauss() * K; kx = Math.cos(a); ky = Math.sin(a);
        if (d > 110 && rnd() < .5) m.changer();
        else if (o && o.t && o.role !== "G" && !(c.slide > 0 || c.debout > 0 || c.stun > 0)) { const z = m.portee(c); if (z < 31 || style === "colle" && z < 95 && rnd() < .5 || style === "coupe" && z < 60 && rnd() < .3) m.shootDown(); }
      }
      m.in = { x: kx, y: ky };
    }
    m.step(dt); if (m.state === "half") m.second();
  }
  const [a, c] = m.score; S.r[a > c ? 0 : a < c ? 2 : 1]++;
  for (const t of [0, 1]) { S.buts[t] += m.score[t]; S.tirs[t] += m.st.tirs[t]; S.cadres[t] += m.st.cadres[t]; S.poss[t] += m.st.poss[t]; }
}

console.log(`Niveau ${niveau}, ${N} matchs par profil, réglage de départ ${reglage}. Dans chaque paire : nous - eux.`);
for (const [nom, style, R, K] of PROFILS) {
  const S = { buts: [0, 0], tirs: [0, 0], cadres: [0, 0], poss: [0, 0], r: [0, 0, 0], loin: 0, passes: 0, arriere: 0 }; for (let i = 0; i < N; i++) match(style, R, K, S);
  const p = l => l.map(x => (x / N).toFixed(1)).join(" - ");
  console.log(nom.padEnd(14), "buts", p(S.buts), "| tirs", p(S.tirs), "| cadrés", p(S.cadres), "| possession", Math.round(100 * S.poss[0] / (S.poss[0] + S.poss[1])) + "%", "| tirs adverses de loin", Math.round(100 * S.loin / S.tirs[1]) + "%", "| passes adverses en arrière", Math.round(100 * S.arriere / S.passes) + "%", "| V/N/D", S.r.join("/"));
}
