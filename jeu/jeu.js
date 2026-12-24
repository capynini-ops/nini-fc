/* Nini FC, le jeu : données du club, affichage, sons et écrans. Le match lui-même est dans moteur.js. */
const $ = i => document.getElementById(i), calme = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- Les effectifs ---------- */
const NOUS = "Nini FC", SQUADS = Object.fromEntries(Object.entries(EQUIPES).map(([c, l]) => [c, l.map(([n, nom, pos, vit, tir, pas, def, special]) => ({ n, nom, pos, vit, tir, pas, def, special }))])), EFF = SQUADS[NOUS];
/* valeur d'un joueur à son poste, pour choisir le meilleur onze */
const val = p => p.pos === "G" ? p.def * 2 + p.pas * .2 : p.vit + p.pas + (p.pos === "D" ? p.def * 2 : p.tir * 1.5);
const meilleurs = (club, form) => { const pris = new Set(); return ["G", ...FORMATIONS[form].map(f => f[0])].map(r => { const p = SQUADS[club].filter(p => p.pos === r && !pris.has(p.n)).sort((a, b) => val(b) - val(a))[0]; pris.add(p.n); return p; }); };
/* force de chaque équipe, pour tirer au sort les matchs que l'on ne joue pas ; 0 en moyenne */
const FORCE = (() => { const f = Object.fromEntries(Object.keys(SQUADS).map(c => [c, meilleurs(c, "2-2-2").reduce((a, p) => a + val(p) / (p.pos === "G" ? 2.2 : p.pos === "D" ? 4 : 3.5), 0) / 7])), m = Object.values(f).reduce((a, b) => a + b) / 8; for (const c in f) f[c] -= m; return f; })();
/* Apparence, d'après les portraits du site. sk peau, hc cheveux, ep épaisseur, ht hauteur sur le dessus, bo boucles,
   nu longueur dans la nuque, fa côtés dégradés, me mèches, ba barbe (b pleine, m moustache et bouc, s de trois jours),
   ta bras tatoué (1 gauche, 2 les deux, -1 droit), bandeau, capitaine */
const LOOK_NINI = {
  1: { sk: "#eebd9b", hc: "#1f1713", ep: .7, ht: .6, nu: 2.5, me: "#4a3a30", ba: "s" },
  2: { sk: "#d39a6c", hc: "#17110f", ep: .5, ht: 3.4, bo: 1.9, fa: 1, me: "#3a2c26", ba: "m" },
  3: { sk: "#f0bf9b", hc: "#8a5230", ep: .6, ht: 2.2, bo: 1.7, me: "#b97a4a", ba: "m" },
  4: { sk: "#ecb996", hc: "#241812", ep: .5, ht: .9, me: "#46332a", ba: "s" },
  5: { sk: "#efc2a2", hc: "#3d2a1f", ep: .3, ht: 1.7, fa: 1, me: "#5f4433", ba: "m" },
  12: { sk: "#eebb96", hc: "#7a4e2f", ep: 1.9, ht: 1.3, bo: 2.2, nu: 4.8, me: "#b0794a", ba: "s", ta: 1 },
  15: { sk: "#dfa67c", hc: "#120e0d", ep: .5, ht: 2.2, bo: 1, nu: .4, me: "#38302e", ba: "s" },
  10: { sk: "#e2ab83", hc: "#1f1613", ep: .1, ht: .5, fa: 1, ba: "b", ta: 1 },
  7: { sk: "#f3b796", hc: "#6b452c", ep: .2, ht: .8, fa: 1, me: "#8d6040", cap: 1 },
  8: { sk: "#efb893", hc: "#80593a", ep: .5, ht: 1.7, bo: 1.3, me: "#ae8357" },
  6: { sk: "#ecb793", hc: "#1a1310", ep: .8, ht: 2.7, me: "#43342c", mc: 1 },
  17: { sk: "#a96f48", hc: "#1a110d", ep: 3, ht: 1.6, bo: 2.5, me: "#4b2f20", ta: 2 },
  16: { sk: "#f0c0a4", hc: "#33241c", ep: .1, ht: .9, fa: 1, me: "#54402f", ba: "b", ta: -1 },
  9: { sk: "#70452c", hc: "#19110d", ep: 0, ht: 0, fa: 1, dreads: "#d9a45c", ta: -1 },
  11: { sk: "#dca377", hc: "#2f1f16", ep: 1.1, ht: 2.6, bo: 2, fa: 1, me: "#6b4a32", ba: "b", bandeau: 1 },
  18: { sk: "#efbd98", hc: "#77502f", ep: 1, ht: 1.9, nu: 2, me: "#b98a55", ba: "b", mc: 1, ta: 1 },
  20: { sk: "#7d4a2d", hc: "#150f0c", ep: 1.8, ht: 1.3, bo: 1.5, me: "#352620" }
};
/* de face, tous les joueurs sont dessinés dans visages.js ; LOOK_NINI donne à Nini FC le profil, le dos, les tatouages et le brassard, coupes.js s'en charge pour les autres */
const avecFace = (l, nom) => { const f = VISAGES[nom + " (Nini FC)"] || VISAGES[nom]; return f ? { ...l, face: f, sk: f.sk, hc: f.hc, me: l.me && f.me, bc: f.cb } : l; };
const LOOKS = {}, visages = c => LOOKS[c] = LOOKS[c] || Object.fromEntries(SQUADS[c].map(p => [p.n, c === NOUS && LOOK_NINI[p.n] ? avecFace(LOOK_NINI[p.n], p.nom) : visage(c, p.nom)]));
/* tir spécial de chacun ; les trajectoires sont dans moteur.js */
const TIRS = { fusee: "Fusée", eclair: "Éclair", banane: "Banane", feuille: "Feuille morte" };
const SPECIAL = Object.fromEntries(EFF.map(p => [p.n, p.special]));
/* fatigue : 5 points par match joué (2 pour un gardien), 8 rendus par match au repos ; à 50 de forme, un joueur perd 11 % de ses qualités */
const forme = n => E.mode === "amical" ? 100 : (E.s.fo && E.s.fo[n]) ?? 100, auJour = p => { const k = 1 - (100 - forme(p.n)) * .0022; return { ...p, vit: Math.round(p.vit * k), tir: Math.round(p.tir * k), pas: Math.round(p.pas * k), def: Math.round(p.def * k) }; };
const jauge = v => `<i class="fo${v < 40 ? " bas" : ""}">${Array.from({ length: 10 }, (_, i) => `<u class="${i < Math.round(v / 10) ? "o" : ""}"></u>`).join("")}</i>`;
const PEAU = ["#f1c7a3", "#d9a273", "#a76c45", "#71452b"];
/* couleurs, dessin du maillot, sigle, famille de couleur ;
   l : logo en pixels (33 x 29 au plus) ; m : détails du maillot (col, short, chaussettes, revers des manches), porté sauf si Nini FC joue dans la même couleur */
const CLUBS = {
  "Nini FC": { c: ["#0b1f4d", "#2350d8"], s: "NIN" },
  "Olympique Barcelone": { c: ["#fbcf1c", "#d8141e"], k: "raies", s: "BAR", fam: "jaune", l: "logos/barcelone.png", m: { col: "#d8141e", sh: "#d8141e", so: "#fbcf1c", re: "#d8141e", num: "#14204a" } },
  "Valimches CF": { c: ["#ffffff", "#17161c"], k: "uni", s: "VAL", fam: "clair", l: "logos/valimches.png", m: { col: "#f27814", sh: "#17161c", so: "#17161c", re: "#f27814" } },
  "Savidan FC": { c: ["#ffffff", "#ce141e"], k: "uni", s: "SAV", fam: "clair", l: "logos/savidan.png", m: { col: "#ce141e", sh: "#ce141e", so: "#ffffff", re: "#ce141e" } },
  "Nasser Team": { c: ["#c8182a", "#1d3f9c"], k: "uni", s: "NAS", fam: "rouge", l: "logos/nasser.png", m: { col: "#1d3f9c", sh: "#1d3f9c", so: "#1d3f9c", re: "#1d3f9c" } },
  "Kakao FC": { c: ["#e11b28", "#17161c"], k: "uni", s: "KAK", fam: "rouge", l: "logos/kakao.png", m: { col: "#17161c", sh: "#17161c", so: "#17161c", re: "#17161c" } },
  "Atlético Jaireone": { c: ["#d81f2b", "#ffffff"], k: "raies", s: "JAI", fam: "rouge", l: "logos/jaireone.png", m: { col: "#1b2a63", sh: "#1b2a63", so: "#1b2a63", re: "#1b2a63" } },
  "FC Catalonia": { c: ["#a3123f", "#1f45a8"], k: "raies", s: "CAT", fam: "bleu", l: "logos/catalonia.png", m: { col: "#0f1c4a", sh: "#14245e", so: "#14245e", re: "#0f1c4a" } }
};
const ADV = ["Olympique Barcelone", "Valimches CF", "Savidan FC", "Nasser Team", "Kakao FC", "Atlético Jaireone", "FC Catalonia"];
/* journée, adversaire, à domicile, date */
const CAL = [[1, 0, 0, "11 décembre"], [2, 1, 1, "19 décembre"], [3, 2, 0, "2 janvier"], [4, 3, 1, "10 janvier"], [5, 4, 0, "17 janvier"], [6, 5, 0, "24 janvier"], [7, 6, 1, "31 janvier"], [8, 0, 1, "7 février"], [9, 1, 0, "14 février"], [10, 2, 1, "21 février"], [11, 3, 0, "28 février"], [12, 4, 1, "7 mars"], [13, 5, 1, "14 mars"], [14, 6, 0, "21 mars"]];
const KITS = {
  domicile: { a: "#0f2a6b", b: "#2350d8", k: "raies", col: "#fff", sh: "#0b1f4d", so: "#0b1f4d", num: "#fff", fam: "bleu" },
  exterieur: { a: "#ffffff", b: "#c9d4f2", k: "uni", col: "#0b1f4d", sh: "#ffffff", so: "#ffffff", num: "#0b1f4d", fam: "clair" },
  third: { a: "#4b1f8a", b: "#ffffff", k: "fines", col: "#fff", sh: "#3a1670", so: "#3a1670", num: "#fff", fam: "violet" },
  gardien: { a: "#ffd91f", b: "#e8c000", k: "uni", col: "#0b1f4d", sh: "#ffd91f", so: "#ffd91f", num: "#0b1f4d" },
  gardienAdv: { a: "#ff7a1a", b: "#d95f06", k: "uni", col: "#222", sh: "#222", so: "#ff7a1a", num: "#fff" }
};

/* ---------- Sauvegarde ---------- */
const CLE = "ninifc-jeu";
const neuve = () => ({ dep: 1, jour: 1, cl: Object.fromEntries(Object.keys(CLUBS).map(n => [n, [0, 0, 0]])), res: {}, but: {} });
let E = { s: neuve(), xi: meilleurs(NOUS, "2-2-2").map(p => p.n), form: "2-2-2", niv: "normal", mi: 90, ry: .75, mode: "saison", am: "Valimches CF", kit: "auto", mus: true, bru: true, vu: false, adv4: {} };
try { E = { ...E, ...JSON.parse(localStorage.getItem(CLE) || "{}") }; } catch {}
if (E.s.dep !== 1 && E.s.jour <= 3) E.s = neuve(); /* anciennes saisons lancées à la J3 : gardées si des matchs y ont été joués */
if (E.son === false) { E.mus = E.bru = false; } delete E.son; delete E.sty; /* ancien réglage unique */
const J = n => EFF.find(p => p.n === n);
/* effectif changé depuis la dernière partie : seul un joueur parti est remplacé, par le meilleur joueur libre à son poste */
E.xi = ["G", ...FORMATIONS[E.form].map(f => f[0])].map((r, i) => J(E.xi[i]) ? E.xi[i] : EFF.filter(p => p.pos === r && !E.xi.includes(p.n)).sort((a, b) => val(b) - val(a))[0].n);
const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch {} };

/* ---------- Son ---------- */
/* musiques et bruitages 8 bits : la composition est dans musique.js, ici on les joue */
const Son = {
  c: null, buf: {}, fx: {}, src: null, nom: null, veut: null, REPRISE: { TERRAIN: 6, VAMOS: 2 }, VOL: { TERRAIN: .42, VAMOS: .4 },
  prepare() { /* calcul des deux thèmes dès l'ouverture, hors du fil principal */
    const recu = o => { this.brut = { ...this.brut, [o.nom]: o }; this.monte(o.nom); }, ici = n => setTimeout(() => { const o = Puce.morceau(Puce[n]); recu({ nom: n, L: o.L, R: o.R }); }, 50);
    const L = ["VAMOS", "TERRAIN"]; try { const w = new Worker("musique.js"); let n = 0; w.onmessage = e => { recu(e.data); if (++n === 2) w.terminate(); }; w.onerror = () => { w.terminate(); L.forEach(x => (this.brut || {})[x] || ici(x)); }; L.forEach(x => w.postMessage(x)); } catch { L.forEach(ici); }
  },
  tampon(o) { const b = this.c.createBuffer(2, o.L.length, Puce.SR); b.getChannelData(0).set(o.L); b.getChannelData(1).set(o.R); return b; },
  monte(n) { if (!this.c || !this.brut || !this.brut[n] || this.buf[n]) return; this.buf[n] = this.tampon(this.brut[n]); this.brut[n] = { fait: 1 }; if (this.veut === n) this.lance(); },
  go() { /* à appeler depuis un geste : les navigateurs l'exigent */
    if (!E.mus && !E.bru) return; try {
      if (!this.c) { const c = this.c = new (window.AudioContext || window.webkitAudioContext)(); this.gm = c.createGain(); this.gd = c.createGain(); this.gb = c.createGain(); this.gm.connect(this.gd).connect(c.destination); this.gb.connect(c.destination); this.gm.gain.value = E.mus ? 1 : 0; this.gb.gain.value = E.bru ? .75 : 0; for (const n of ["VAMOS", "TERRAIN"]) this.monte(n); }
      if (this.c.state !== "running") this.c.resume(); if (this.veut && !this.src) this.lance();
    } catch {}
  },
  vers(g, v, t = .08) { if (this.c) { g.gain.cancelScheduledValues(this.c.currentTime); g.gain.setTargetAtTime(v, this.c.currentTime, t); } },
  musique(n, debut) { if (this.nom === n && !debut) return; this.veut = n; this.stop(); if (n) this.lance(); },
  lance() { const n = this.veut; if (!this.c || !n || !this.buf[n] || !E.mus) return; this.stop(); const s = this.src = this.c.createBufferSource(), g = this.gs = this.c.createGain(); s.buffer = this.buf[n]; s.loop = true; s.loopStart = this.REPRISE[n]; s.loopEnd = s.buffer.duration; g.gain.value = this.VOL[n]; s.connect(g).connect(this.gm); s.start(); this.debut = this.c.currentTime; this.nom = n; this.vers(this.gd, 1, .05); },
  stop() { if (this.src) { const s = this.src, t = this.c.currentTime; this.gs.gain.setTargetAtTime(0, t, .06); s.stop(t + .4); this.src = null; } this.nom = null; },
  baisse(b) { if (this.c) this.vers(this.gd, b ? .3 : 1, .12); }, /* menus par-dessus le match */
  vitesse(v) { if (this.src) this.src.playbackRate.setTargetAtTime(v, this.c.currentTime, .1); }, /* seconde période : un peu plus vite et un demi-ton plus haut */
  effet(n, v = 1, a) { if (!this.c || !E.bru || this.c.state !== "running") return; const k = n + (a || ""), b = this.fx[k] = this.fx[k] || this.tampon((Puce.EFFETS[n] || Puce.JINGLES[n])(a)), s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(this.gb); s.start(); return b.duration; },
  jingle(n) { if (!this.c) return; const d = this.effet(n, .95); if (d && this.src) { const t = this.c.currentTime; this.gd.gain.cancelScheduledValues(t); this.gd.gain.setTargetAtTime(0, t, .03); this.gd.gain.setTargetAtTime(1, t + d, .25); } },
  regle() { this.go(); if (!this.c) return; this.vers(this.gm, E.mus ? 1 : 0); this.vers(this.gb, E.bru ? .75 : 0, .02); if (!E.mus) this.stop(); else if (!this.src) this.lance(); }
};
Son.prepare();
for (const e of ["pointerup", "click", "keydown"]) addEventListener(e, () => { if (!document.hidden) Son.go(); }, true);

/* ---------- Dessin des joueurs ---------- */
const FT = '"Barlow Condensed",sans-serif';
function maillot(c, k, w, h) { /* motif dans le rectangle déjà découpé */
  c.fillStyle = k.a; c.fillRect(-w / 2, 0, w, h); c.fillStyle = k.b;
  if (k.k === "raies") { const e = w / 5; c.fillRect(-w / 2 + e, 0, e, h); c.fillRect(-w / 2 + e * 3, 0, e, h); }
  if (k.k === "fines") { c.globalAlpha = .6; for (let x = -w * .3; x < w / 2; x += w * .3) c.fillRect(x - .3, 0, .6, h); c.globalAlpha = 1; }
  if (k.k === "bande") { c.beginPath(); c.moveTo(-w / 2, 1); c.lineTo(-w / 2 + w * .35, 0); c.lineTo(w / 2, h - 1); c.lineTo(w / 2 - w * .35, h); c.fill(); }
}
const melange = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
/* locks attachées sur le dessus, pointes blondes */
function locks(c, p, l, x, y) {
  if (!l.dreads) return;
  c.fillStyle = l.hc; c.beginPath(); c.ellipse(x, y - 5.4, 4.6, 3, 0, 0, 7); c.fill(); c.lineCap = "round"; const bx = x, by = y - 8.6;
  for (let i = 0; i < 11; i++) { const a = Math.PI * (1.06 + .88 * i / 10), g = 6.6 + (i * 7 % 3) * .8 + Math.sin(p.ph * 2 + i) * .5, mx = bx + Math.cos(a) * g * .62, my = by + Math.sin(a) * g * .8, ex = bx + Math.cos(a) * g * 1.15, ey = by + Math.sin(a) * g * .72 + Math.abs(Math.cos(a)) * 3.4; c.strokeStyle = l.hc; c.lineWidth = 1.7; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(mx, my, (mx + ex) / 2, (my + ey) / 2); c.stroke(); c.strokeStyle = l.dreads; c.lineWidth = 1.5; c.beginPath(); c.moveTo((mx + ex) / 2, (my + ey) / 2); c.lineTo(ex, ey); c.stroke(); }
  c.strokeStyle = "#d8432e"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(bx - 2.2, by + .9); c.lineTo(bx + 2.2, by + .9); c.stroke();
}
function tete(c, p, l, x, y) {
  const r = 6.3, dos = p.fy < -.35, cote = !dos && Math.abs(p.fx) > .55, s = Math.sign(p.fx) || 1, R = r + l.ep, h = l.ht, nu = l.nu || 0;
  const rond = (cx, cy, q) => { c.beginPath(); c.arc(cx, cy, q, 0, 7); c.fill(); };
  if (l.face && !dos && !cote) { c.fillStyle = l.sk; rond(x, y, r); rond(x - r + .1, y + 1, 1.5); rond(x + r - .1, y + 1, 1.5); face(c, l, x, y, p.px); return locks(c, p, l, x, y); }
  /* cheveux longs, derrière le visage */
  if (nu > 1.5 && !dos) { c.fillStyle = melange(l.hc, "#000000", .18); if (l.bo) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) rond(x + q * (r + .2), y - 1 + i * nu * .5, l.bo); else { c.beginPath(); c.roundRect(x - R + .4, y - 2, 2 * R - .8, nu + 4.5, 2.5); c.fill(); } }
  /* tresses pendantes : derrière la tête de face, par-dessus les cheveux de dos */
  const tresses = () => { c.lineCap = "round"; const n = l.locks, q = dos ? Array.from({ length: n > 1 ? 7 : 3 }, (_, i) => [(i - (n > 1 ? 3 : 1)) * (n > 1 ? 2.1 : 4), 0]) : [-1, 1].flatMap(e => Array.from({ length: n > 1 ? 3 : 1 }, (_, i) => [e * (r - .6 + i * 1.1), i])); for (const [a, i] of q) { const b = y + 6.6 + (l.lg || 0) - i * 1.5 + Math.sin(p.ph * 2 + a) * .4; c.lineWidth = 1.6; c.strokeStyle = l.hc; c.beginPath(); c.moveTo(x + a * .8, y - 3); c.lineTo(x + a * 1.05, b); c.stroke(); c.strokeStyle = l.pointe; c.beginPath(); c.moveTo(x + a * 1.04, b - (l.lg ? .5 : 1.6)); c.lineTo(x + a * 1.05, b); c.stroke(); } };
  if (l.locks && !dos) tresses();
  c.fillStyle = l.sk; rond(x, y, r); if (!cote && nu < 3) { rond(x - r + .1, y + 1, 1.5); rond(x + r - .1, y + 1, 1.5); }
  if (dos) c.fillRect(x - 2.6, y + 4, 5.2, 4);
  /* dégradé des côtés */
  c.save(); c.beginPath(); const L = 30;
  if (dos) c.rect(x - L, y - L, 2 * L, L + 3.6); else if (cote) { c.rect(x - L, y - L, 2 * L, L - 1.8); c.rect(s > 0 ? x - L : x + 1.8, y - L, L - 1.8, L + 2.2); } else { c.rect(x - L, y - L, 2 * L, L - 2.4); c.rect(x - L, y - L, L - r + 1.5, L + 1); c.rect(x + r - 1.5, y - L, L, L + 1); }
  c.clip(); if (l.fa) { c.fillStyle = melange(l.cs || l.hc, l.sk, l.cs ? .2 : .38); rond(x, y - .2, r + .15); } c.restore();
  /* masse des cheveux */
  c.save(); c.beginPath(); const bas = l.fa ? -1.6 : 3.4 + nu;
  if (dos) c.rect(x - L, y - L, 2 * L, L + bas); else if (cote) { c.rect(x - L, y - L, 2 * L, L - 2.2); c.rect(s > 0 ? x - L : x + 2, y - L, L - 2, L + (l.fa ? -1.6 : 2 + nu * .8)); } else { c.rect(x - L, y - L, 2 * L, L - 2.6); if (!l.fa) { c.rect(x - L, y - L, L - r + 1, L + .6 + nu * .6); c.rect(x + r - 1, y - L, L, L + .6 + nu * .6); } }
  c.clip(); c.fillStyle = l.hc; c.beginPath(); c.ellipse(x, y - .5 - h / 2, R, R + h / 2, 0, 0, 7); c.fill(); if (dos && nu) { c.beginPath(); c.roundRect(x - R + 1, y, 2 * R - 2, 3.4 + nu, 3); c.fill(); }
  if (l.bo) { const n = Math.round(R * 2.1 / l.bo) + 3; for (let i = 0; i <= n; i++) { const a = Math.PI * (.92 + 1.16 * i / n); rond(x + Math.cos(a) * (R - .3), y - .5 - h / 2 + Math.sin(a) * (R + h / 2 - .3), l.bo * (i % 2 ? 1 : .8)); } if (dos && nu > 3) for (let i = -2; i <= 2; i++) rond(x + i * 2.7, y + 2.6 + nu - Math.abs(i) * .5, l.bo * .8); }
  /* mèches et boucles plus claires */
  if (l.me) { c.strokeStyle = l.me; c.fillStyle = l.me; c.lineWidth = .9; c.lineCap = "round"; if (l.bo) for (const [i, j] of dos ? [[-3, -4], [1.5, -5], [3.6, -1.5], [-1.2, -1], [-4, .6], [1.6, 1.4]] : [[-3, -5.4], [.6, -6.4], [3.4, -4.6]]) { c.beginPath(); c.arc(x + i, y + j - h * .5, l.bo * .55, Math.PI, 5.6); c.stroke(); } else for (const i of [-3, -.4, 2.4]) { c.beginPath(); c.moveTo(x + i - .8, y - 5.4 - h * .8); c.quadraticCurveTo(x + i + 1.2, y - 4.6 - h * .5, x + i + (dos ? .2 : 1.8), y + (dos ? -1 : -3)); c.stroke(); } }
  c.restore();
  if (!dos && l.bo) { c.fillStyle = l.hc; for (const i of cote ? [s * -1, s * 1.6, s * 4] : [-4, -1.4, 1.4, 4]) rond(x + i, y - 3.2, l.bo * .62); }
  if (!dos && l.mc) { const m = l.sg ? 1.8 : 0; if (m) { c.fillStyle = l.sk; c.fillRect(x + p.fx * 2 - 4.4, y - 4, 8.8, 3); } c.fillStyle = l.hc; c.beginPath(); c.moveTo(x - 5.2, y - 2.6 - m); if (m) for (const [i, j] of [[-3.6, 3.9], [-2.2, 3], [-1, 3.8], [.6, 2.9], [1.8, 4], [4.8, 4.4]]) c.lineTo(x + i, y - j); else c.quadraticCurveTo(x - 1, y - .6, x + 4.8, y - 3.4); c.lineTo(x + 3, y - 6); c.lineTo(x - 4.5, y - 5); c.fill(); }
  if (!dos && l.fh) { c.fillStyle = l.sk; c.beginPath(); c.ellipse(x + p.fx * 2, y - 2.6, 4.9, 2.9, 0, 0, 7); c.fill(); } /* front haut */
  if (!dos && l.fr) { c.fillStyle = l.hc; for (const i of cote ? [s * .6, s * 2.8, s * 4.8] : [-3.9, -1.4, 1.2, 3.8]) rond(x + i, y - 3.1, 1.35); }
  if (!dos && l.rd) { c.fillStyle = l.hc; for (const q of cote ? [-s] : [-1, 1]) { c.beginPath(); c.moveTo(x + q * .3, y - 6); c.quadraticCurveTo(x + q * 2.6, y - 3.4, x + q * 5.4, y + .4); c.lineTo(x + q * 7.2, y + .6); c.lineTo(x + q * 6.4, y - 5); c.fill(); } }
  if (l.locks && dos) tresses();
  if (l.bandeau) { c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.beginPath(); if (dos) { c.moveTo(x - r, y - 1.6); c.quadraticCurveTo(x, y - .4, x + r, y - 1.6); } else { c.moveTo(x - r + .2, y - 2.2); c.quadraticCurveTo(x, y - 3.6, x + r - .2, y - 2.2); } c.stroke(); }
  locks(c, p, l, x, y);
  if (dos) return;
  /* visage */
  const fx = x + p.fx * 2.4, poil = melange(l.bc || l.hc, l.sk, l.ba === "s" ? .72 : .18);
  if (l.ba === "b" || l.ba === "s") { c.save(); c.beginPath(); c.arc(x, y, r - .05, 0, 7); c.clip(); c.fillStyle = poil; c.beginPath(); c.moveTo(x - r, y + .8); c.quadraticCurveTo(fx - 3, y + 2.6, fx - 1.8, y + 2.2); c.lineTo(fx + 1.8, y + 2.2); c.quadraticCurveTo(fx + 3, y + 2.6, x + r, y + .8); c.lineTo(x + r, y + 8); c.lineTo(x - r, y + 8); c.fill(); c.restore(); }
  if (l.ba === "f") { c.fillStyle = melange(l.hc, l.sk, .3); c.fillRect(fx - 2, y + 1.9, 4, .9); }
  if (l.ba === "c") { c.fillStyle = melange(l.hc, l.sk, .5); c.fillRect(fx - 1.7, y + 2, 3.4, .7); c.fillStyle = melange(l.hc, l.sk, .25); c.beginPath(); c.ellipse(fx, y + 5.4, 1.5, .9, 0, 0, 7); c.fill(); }
  if (l.ba === "m") { c.fillStyle = poil; c.beginPath(); c.roundRect(fx - 2.1, y + 1.9, 4.2, 1, .5); c.fill(); c.beginPath(); c.ellipse(fx, y + 5, 1.8, 1.5, 0, 0, 7); c.fill(); }
  if (p.px) return; c.fillStyle = "#9c4f40"; c.fillRect(fx - 1.2, y + 3.2, 2.4, .8);
  for (const q of cote ? [s * .6] : [-1, 1]) { c.fillStyle = "#17110e"; c.beginPath(); c.roundRect(fx + q * 2.1 - .75, y - .9, 1.5, 2, .6); c.fill(); c.fillStyle = l.bc || l.hc; c.fillRect(fx + q * 2.1 - 1.1 - (l.sg || 0) / 2, y - 2.1, 2.2 + (l.sg || 0), .6 + (l.sg || 0)); }
}
function joueur(c, p, k, look) {
  const sp = hyp(p.vx, p.vy), amp = Math.min(1, sp / 70), s = Math.sin(p.ph) * amp, sol = p.slide > 0 || p.dive > 0, joie = p.joy && sp < 16;
  c.save(); c.translate(p.x, p.y);
  if (sol) { const a = p.dive > 0 ? p.sx * 1.35 : (p.sx || .01) > 0 ? -1.05 : 1.05; c.translate(p.dive > 0 ? p.sx * 5 : 0, -5); c.rotate(a); c.translate(0, 8); }
  if (joie && !p.px) c.translate(0, -Math.abs(Math.sin(performance.now() / 110 + p.i)) * 7);
  c.translate(0, -Math.abs(Math.cos(p.ph)) * amp * 1.4);
  c.lineCap = "round"; const peau = look.sk;
  for (const q of [-1, 1]) { /* jambes */
    const w = s * q, fx = q * 3 + p.fx * w * 5.5, fy = -1 + p.fy * w * 3.5 - Math.max(0, w) * 1.6;
    c.strokeStyle = peau; c.lineWidth = 3.4; c.beginPath(); c.moveTo(q * 3, -12); c.lineTo(q * 3 + (fx - q * 3) * .5, -7.5); c.stroke();
    c.strokeStyle = k.so; c.beginPath(); c.moveTo(q * 3 + (fx - q * 3) * .5, -7); c.lineTo(fx, fy - 1.5); c.stroke();
    c.strokeStyle = p.t ? "#1b1b1b" : "#e9f0ff"; c.lineWidth = 3; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + p.fx * 2.2, fy + p.fy * 1.2); c.stroke();
  }
  c.fillStyle = k.sh; c.beginPath(); c.roundRect(-6.2, -16, 12.4, 6.5, 2); c.fill();
  const bras = () => { for (const q of [-1, 1]) { const w = -s * q, up = joie || p.dive > 0, ex = q * (up ? 9 : 9.4) + p.fx * w * 3, ey = up ? -36 : -16 + w * 3.4 * (p.fy || .5); c.strokeStyle = peau; c.lineWidth = 2.9; c.beginPath(); c.moveTo(q * 6.6, -25.5); c.lineTo(ex, ey); c.stroke(); const f = q * (p.fy > 0 ? 1 : -1), pt = i => [q * 6.4 + (ex - q * 6.4) * i, -25.8 + (ey + 25.8) * i], tr = (a, b, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "butt"; c.beginPath(); c.moveTo(...pt(a)); c.lineTo(...pt(b)); c.stroke(); c.lineCap = "round"; };
      if (look.ta && (look.ta === 2 || look.ta === f)) { tr(.6, .72, 2.9, "rgba(25,30,45,.55)"); tr(.8, .94, 2.9, "rgba(25,30,45,.5)"); }
      const long = k === KITS.gardien || k === KITS.gardienAdv, m = long ? .82 : .44; c.strokeStyle = k.k === "manches" ? k.b : k.a; c.lineWidth = 4.2; c.beginPath(); c.moveTo(...pt(0)); c.lineTo(...pt(m)); c.stroke(); if (long) { c.fillStyle = "#1c2233"; c.beginPath(); c.arc(...pt(1), 2.1, 0, 7); c.fill(); } else if (!p.t || k.re) tr(m + .06, m + .15, 4.2, k.re || k.col); if (look.cap && f === 1) tr(.12, .4, 4.5, "#ffd23d"); } };
  if (p.fy > 0) bras();
  c.save(); c.beginPath(); c.roundRect(-7.2, -29, 14.4, 15, 4); c.clip(); c.translate(0, -29); maillot(c, k, 14.4, 15); c.fillStyle = "rgba(0,0,0,.13)"; c.fillRect(3.6, 0, 4, 15); c.restore();
  if (p.fy <= 0) bras();
  c.fillStyle = k.col; c.fillRect(-3, -29.6, 6, 1.8);
  if (!p.px && p.fy < .35) { c.fillStyle = k.num; c.font = `800 10px ${FT}`; c.textAlign = "center"; if (k.k === "bande" || k.k === "raies" && k.fam !== "bleu") { c.strokeStyle = k.a; c.lineWidth = 2.4; c.strokeText(p.n, 0, -17.6); } c.fillText(p.n, 0, -17.6); }
  tete(c, p, look, p.fx * 1.4, -35);
  c.restore();
}

/* ---------- Stade ---------- */
let M = null, ctx = $("cv").getContext("2d"), V = {}, info, looks, kits, cam = { x: CX, y: H / 2 }, exc = 0, conf = [], trace = [], joy = null, pauseOn = false, vise = null, viseT = 0;
const MT = 210, MB = 260;
/* place des drapeaux dans les tribunes ; pixel.js les dessine */
let drap = [];
function poseDrapeaux(parc) {
  drap = []; const X = V.mx, pose = (x, y, w) => { if (info.dom || parc(x, y)) drap.push({ x, y, w, k: drap.length % 3, ph: rnd(6), v: rnd(.85, 1.2) }); };
  if (info.dom) for (let i = 0; i < 7; i++) pose(-52 + i * 84, -66 - (i % 2) * 8, 42); else for (let i = 0; i < 4; i++) pose(312 + i * 44, -66 - (i % 2) * 26, 38);
  for (let x = -X + 20; x < W + X - 30; x += 96) pose(x, -150, 40);
  for (let y = -10, i = 0; y < H + 30; y += 82, i++) { pose(-90, y + 12, 36); pose(W + 56, y + 40, 36); for (let q = 150; q < X - 30; q += 88) { pose(-q - 10, y + (i % 2) * 34, 44); pose(W + q - 34, y + 30 - (i % 2) * 30, 44); } }
  for (let i = 0; i < 6; i++) pose(-40 + i * 92, H + 118 + (i % 2) * 14, 42); for (let x = -X + 20; x < W + X - 30; x += 110) pose(x, H + 200, 42);
  drap.sort((a, b) => a.y - b.y);
}
function taille() {
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 3), s = Math.max(Math.min(w / 345, h / 560), w / 1500, .7), cv = $("cv");
  cv.width = w * d; cv.height = h * d; const mx = Math.ceil(Math.max(112, (w / s - W) / 2 + 12)); const neuf = V.mx !== mx; V = { w, h, d, s, vw: w / s, vh: h / s, mx }; if (M) Px.taille(neuf);
}
const fin = matchMedia("(hover:hover) and (pointer:fine)").matches;

/* ---------- Déroulement ---------- */
let comT = 0, spec = false; const nomC = t => t ? info.adv : "Nini FC";
const dit = t => { $("com").textContent = t; $("com").style.opacity = 1; comT = 2.4; };
function evt(e, p) {
  if (e === "passe") Son.effet("passe", .55); if (e === "pret") { Son.effet("pret", .9); dit("Tir spécial prêt"); }
  if (e === "special") { spec = true; Son.effet("special"); Son.baisse(true); $("cut").innerHTML = `${vignette(p.n, kits[0], true)}<div><span>${p.nom}</span><b>${TIRS[p.special] || "Fusée"}</b></div>`; $("cut").hidden = false; }
  if (e === "frappe" && spec) { spec = false; $("cut").hidden = true; Son.baisse(false); Son.effet("supertir"); exc = 1; dit(`Tir ${TIRS[p.special] || "Fusée"} de ${p.nom}`); }
  else if (e === "frappe") { Son.effet("tir"); exc = Math.max(exc, .25); dit(`Frappe de ${p.nom}`); }
  if (e === "reprise") dit(`Reprise de ${p.nom}`); if (e === "tacle") Son.effet("tacle", .8); if (e === "debout") Son.effet("tacle", .45);
  if (e === "intercept") { Son.effet(p.t ? "perte" : "recup", .9); dit(p.t ? `Passe interceptée par ${p.nom}` : `Interception de ${p.nom}`); }
  if (e === "recup") Son.effet(p.t ? "perte" : "recup", .8); if (e === "recup") dit(p.t ? `${p.nom} vous prend le ballon` : `Ballon récupéré par ${p.nom}`);
  if (e === "arret") { Son.effet("arret"); dit(`Arrêt de ${p.p.nom}`); exc = Math.max(exc, .4); }
  if (e === "poteau") { Son.effet("poteau"); dit("Sur le poteau"); exc = .5; } if (e === "contre") Son.effet("arret", .6); if (e === "contre") dit(`Contré par ${p.nom}`); if (e === "dehors") { Son.effet("rate"); dit("À côté"); }
  if (e === "corner") { Son.effet("sifflet", .6); dit(`Corner pour ${nomC(p.t)}`); } if (e === "touche") { Son.effet("sifflet", .5); dit(`Touche pour ${nomC(p.t)}`); } if (e === "six") dit(`Sortie de but pour ${nomC(p.t)}`);
  if (e === "sifflet") Son.effet("sifflet", .8);
  if (e === "but") {
    const g = $("goal"), n = p.t === 0; g.className = n ? "" : "adv"; g.textContent = ""; const b = document.createElement("b"), s = document.createElement("span"); b.textContent = n ? "But !" : `But de ${info.adv}`; s.textContent = `${p.nom}${p.own ? " (csc)" : ""}, ${p.m === 1 ? "1re" : p.m + "e"} minute${p.pd ? `, passe de ${p.pd}` : ""}`; g.append(b, s); g.hidden = false; hud();
    Son.jingle(n ? "but" : "encaisse"); if (n) { exc = 1; try { navigator.vibrate && navigator.vibrate([60, 40, 120]); } catch {} if (!calme) for (let i = 0; i < 130; i++) conf.push({ x: CX + rnd(-190, 190), y: M.B.y + (rnd(-60, 30)), vx: rnd(-70, 70), vy: rnd(-150, 10), t: rnd(1.6, 3.4), r: rnd(-6, 6), c: ["#fff", "#2350d8", "#8fb0ff", "#ffd23d"][i % 4] }); } else exc = .3;
  }
  if (e === "mi-temps") { Son.effet("sifflet", .9, 2); mitemps(); } if (e === "fin") { Son.musique(null); Son.effet("sifflet", .9, 3); setTimeout(termine, 1100); }
}
function hud() { $("hS").textContent = `${M.score[0]} - ${M.score[1]}`; $("hT").textContent = Math.floor(M.clock) + "'"; }
let ryt = .75, loopOn = false, avant = 0, acc = 0;
function boucle(n) {
  if (!M) { loopOn = false; return; } requestAnimationFrame(boucle); let dt = Math.min(.05, (n - avant) / 1000 || 0); avant = n;
  if (!pauseOn) {
    lire(); acc += dt * ryt * (M.state === "goal" && M.tm > 2.8 && !calme ? .4 : 1); while (acc >= 1 / 60) { M.step(1 / 60); acc -= 1 / 60; }
    if (M.state !== "goal") $("goal").hidden = true; if (!M.cine) $("cut").hidden = true;
    const B = M.B; exc = Math.max(0, exc - dt * (M.state === "goal" ? .12 : .8));
    comT -= dt; if (comT < 0) $("com").style.opacity = 0; if ((viseT -= dt) < 0) { viseT = .09; vise = M.owns() ? M.target() : M.state === "play" && M.B.last && M.B.last.t && M.B.o?.role !== "G" ? M.suivant() : null; hud(); $("jg").innerHTML = Array.from({ length: 10 }, (_, i) => `<u class="${i < Math.floor(M.jauge / 10) ? "o" : ""}"></u>`).join(""); $("jg").className = M.jauge >= 100 ? "plein" : ""; $("bS").hidden = !M.peutSpecial(); }
    const at = M.owns() || !B.o && B.last && B.last.t === 0, a = at ? "Tir" : "Tacle", b = M.owns() || at ? "Passe" : "Changer"; if ($("bT").textContent !== a) $("bT").textContent = a; $("bT").classList.toggle("pret", !at && B.o && B.o.role !== "G" && M.proche(M.ctrl) && !(M.abri > 0)); if ($("bP").textContent !== b) $("bP").textContent = b;
  }
  dessinePx(pauseOn ? 0 : dt);
}
function alea(g) { let s = [...g].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7); return () => (s = s * 1664525 + 1013904223 >>> 0) / 4294967296; }
function equipeAdv(nom, form) { /* leur meilleur onze, avec leurs vraies notes ; le niveau choisi les décale un peu */
  const d = { facile: -5, normal: 0, expert: 5 }[E.niv], v = x => Math.min(95, x + d), l = meilleurs(nom, form); looks[1] = l.map(p => visages(nom)[p.n]);
  return l.map(p => ({ ...p, vit: v(p.vit), tir: v(p.tir), pas: v(p.pas), def: v(p.def) }));
}
/* gardiens en jaune et orange, ou en turquoise et noir si l'adversaire joue en jaune */
const gants = nom => { const j = CLUBS[nom].fam === "jaune"; Object.assign(KITS.gardien, j ? { a: "#35c6cc", b: "#22a3aa", sh: "#35c6cc", so: "#35c6cc" } : { a: "#ffd91f", b: "#e8c000", sh: "#ffd91f", so: "#ffd91f" }); Object.assign(KITS.gardienAdv, j ? { a: "#26242e", b: "#17161c", so: "#26242e" } : { a: "#ff7a1a", b: "#d95f06", so: "#ff7a1a" }); };
const sombre = f => f === "bleu" || f === "violet"; /* deux maillots sombres se confondent sur la pelouse */
function choixKits(nom) {
  const c = CLUBS[nom]; let k = E.kit === "auto" ? (sombre(c.fam) ? "exterieur" : "domicile") : E.kit, a = { a: c.c[0], b: c.c[1], k: c.k, col: c.c[1], fam: c.fam }; const f = KITS[k].fam;
  const change = f === c.fam || sombre(f) && sombre(c.fam); if (change) a = f === "clair" ? { a: c.c[1], b: "#fff", k: "manches", col: "#fff", fam: "x" } : { a: "#fff", b: c.c[0] === "#ffffff" ? c.c[1] : c.c[0], k: "manches", col: c.c[0], fam: "clair" };
  a.sh = a.a === "#ffffff" || a.a === "#fff" ? (a.b === "#ffffff" ? "#ddd" : a.b) : a.a; a.so = a.a; a.num = a.a === "#ffffff" || a.a === "#fff" ? "#14204a" : "#fff"; return [KITS[k], change ? a : { ...a, ...c.m }];
}
function lance(nom, dom, jour) {
  info = { adv: nom, dom, jour }; gants(nom); kits = choixKits(nom); looks = [E.xi.map(n => visages(NOUS)[n]), []]; Son.go(); Son.musique("TERRAIN", true);
  const forms = Object.keys(FORMATIONS), fa = forms[Math.floor(alea(nom + "f")() * forms.length)];
  M = new Match({ nini: E.xi.map(n => ({ ...(jour ? auJour(J(n)) : J(n)), special: SPECIAL[n] })), adv: equipeAdv(nom, fa), formation: E.form, formationAdv: fa, niveau: E.niv, mi: E.mi * E.ry, forme: (E.adv4[E.niv] || [-1])[0], on: evt });
  ryt = E.ry; $("hA").textContent = CLUBS[nom].s; $("c0").style.background = kits[0].k === "fines" ? kits[0].a : kits[0].k === "raies" ? kits[0].b : kits[0].a; $("c1").style.background = kits[1].a; conf = []; trace = []; exc = 0; cam = { x: CX, y: H / 2 }; $("ov").hidden = true; $("goal").hidden = true; $("cut").hidden = true; spec = false; pauseOn = false; hud();
  va("match"); V.mx = 0; taille(); dit(dom ? "Google Izy Park" : `En déplacement chez ${nom}`); if (!loopOn) { loopOn = true; avant = performance.now(); requestAnimationFrame(boucle); }
  if (!E.vu) aide(true);
}
const ov = h => { const o = $("ov"); o.innerHTML = `<div class="bx">${h}</div>`; o.hidden = false; o.scrollTop = 0; pauseOn = true; Son.baisse(true); const b = o.querySelector("button"); b && b.focus({ preventScroll: true }); };
const reprend = () => { Son.baisse(false); $("ov").hidden = true; pauseOn = false; M.in = { x: 0, y: 0 }; M.charge = 0; };
const clic = (i, f) => $(i).onclick = f;
function aide(deb) {
  ov(`<h2 class="gt pt">Comment jouer</h2><div class="hl">
  <div><b>${fin ? "Flèches" : "Pouce gauche"}</b><span>Déplacer le joueur au cercle jaune. Il change tout seul selon le ballon.</span></div>
  <div><b>Tir</b><span>Maintenir pour la puissance, viser avec la direction, relâcher. Dans le rouge, le ballon passe au-dessus.</span></div>
  <div><b>Passe</b><span>Le ballon part vers le partenaire entouré en pointillés.</span></div>
  <div><b>Tacle</b><span>Un appui, un tacle. Bouton jaune : tacle debout, peu risqué. Bouton bleu : tacle glissé, qui va loin mais laisse votre joueur au sol s'il rate. Par derrière, ça marche moins bien.</span></div>
  <div><b>Changer</b><span>Prend le joueur le plus proche du ballon, entouré en pointillés. Un second appui passe au suivant. Sur une passe adverse, le changement est automatique.</span></div>
  <div><b>Spécial</b><span>La jauge sous le score se remplit avec les passes, les ballons repris et les tirs cadrés. Pleine, un bouton apparaît dans le camp adverse.</span></div>
  <div><b>Reprise</b><span>Appuyer sur Tir pendant la passe pour frapper sans contrôle.</span></div></div><button class="cta" id="oA" type="button">${deb ? "Coup d'envoi" : "Retour au match"}</button>`); clic("oA", () => { E.vu = true; garde(); reprend(); });
}
function pause() {
  if (!M || pauseOn || M.state === "end") return;
  ov(`<h2 class="gt">Pause</h2><button class="cta" id="oA" type="button">Reprendre</button><button class="alt" id="oB" type="button">Commandes</button><button class="alt" id="oC" type="button"></button><button class="alt" id="oE" type="button"></button><button class="alt" id="oD" type="button">Quitter le match</button><p class="mute">${info.jour ? "Un match de championnat quitté n'est pas enregistré, il reste à jouer." : ""}</p>`);
  clic("oA", reprend); clic("oB", () => aide(false)); const t = () => { $("oC").textContent = `Musique : ${E.mus ? "activée" : "coupée"}`; $("oE").textContent = `Bruitages : ${E.bru ? "activés" : "coupés"}`; }; t(); clic("oC", () => { E.mus = !E.mus; reglage(); t(); }); clic("oE", () => { E.bru = !E.bru; reglage(); t(); }); clic("oD", () => { M = null; va("accueil"); });
}
const bd = n => n === "Nini FC" ? '<span class="bd n"></span>' : CLUBS[n].l ? `<span class="bd l" style="background-image:url(${CLUBS[n].l})"></span>` : `<span class="bd" style="background:linear-gradient(90deg,${CLUBS[n].c[0]} 50%,${CLUBS[n].c[1]} 50%)"></span>`;
function bilan() {
  const b = t => M.buts.filter(x => x.t === t).map(x => `<div>${x.nom}${x.own ? " (csc)" : ""} <b>${x.m}'</b></div>`).join(""), po = Math.round(M.st.poss[0] / (M.st.poss[0] + M.st.poss[1]) * 100);
  const l = (n, x, y, u = "") => `<b>${x}${u}</b><span>${n}</span><b>${y}${u}</b><i>${Array.from({ length: 20 }, (_, i) => `<u class="${i < Math.round((x + y ? x / (x + y) : .5) * 20) ? "o" : ""}"></u>`).join("")}</i>`;
  return `<div class="fs"><div>${blason("Nini FC")}<span>Nini FC</span></div><b${M.score[0] > 9 || M.score[1] > 9 ? ' class="gd"' : ""}>${M.score[0]} - ${M.score[1]}</b><div>${blason(info.adv)}<span>${info.adv}</span></div></div>${M.buts.length ? `<div class="bt"><div>${b(0)}</div><div>${b(1)}</div></div>` : ""}<div class="sr">${l("Possession", po, 100 - po, "%")}${l("Tirs", ...M.st.tirs)}${l("Tirs cadrés", ...M.st.cadres)}</div>`;
}
function mitemps() { ov(`<h2 class="gt">Mi-temps</h2>${bilan()}<button class="cta" id="oA" type="button">Seconde période</button>`); clic("oA", () => { reprend(); M.second(); Son.vitesse(1.0595); }); }
const poisson = l => { let k = 0, p = Math.exp(-l), s = 1; for (;;) { s *= Math.random(); if (s < p || k > 7) return k; k++; } };
function compte(a, b, x, y) { const c = E.s.cl; for (const [n, p, q] of [[a, x, y], [b, y, x]]) { c[n][0]++; c[n][1] += p > q ? 3 : p === q ? 1 : 0; c[n][2] += p - q; } }
const rangs = () => Object.entries(E.s.cl).sort((a, b) => b[1][1] - a[1][1] || b[1][2] - a[1][2] || (E.s.jour > 1 && a[0] === "Nini FC" ? -1 : E.s.jour > 1 && b[0] === "Nini FC" ? 1 : a[0].localeCompare(b[0])));
const ord = n => n === 1 ? "1er" : n + "e";
function termine() {
  if (!M) return; const N = M.notes(0).sort((a, b) => b.note - a.note), h = N[0], [x, y] = M.score, jour = info.jour; let autres = ""; { const [a, n] = E.adv4[E.niv] || [-1, 0]; E.adv4[E.niv] = [adapte(a, x - y, E.niv, n), n + 1]; garde(); } /* les adversaires s'ajustent pour le match suivant */
  if (jour) {
    for (const b of M.buts) if (!b.t && !b.own) E.s.but[b.nom] = (E.s.but[b.nom] || 0) + 1;
    compte("Nini FC", info.adv, x, y); E.s.res[jour] = info.dom ? `${x} - ${y}` : `${y} - ${x}`; const r = (jour - 1) % 7, l = [];
    for (const k of [1, 2, 3]) { const a = ADV[(r + k) % 7], b = ADV[(r - k + 7) % 7], e = cl((FORCE[a] - FORCE[b]) * .14, -.8, .8), p = poisson(1.7 + e), q = poisson(1.4 - e); compte(a, b, p, q); l.push([a, b, p, q]); }
    E.s.jour = jour + 1; E.s.fo = Object.fromEntries(EFF.map(p => [p.n, cl(forme(p.n) + (E.xi.includes(p.n) ? (p.pos === "G" ? EFF.filter(q => q.pos === "G").length > 1 ? -2 : 0 : -5) : 8), 20, 100)])); garde(); autres = `<h3>Les autres matchs de la J${jour}</h3><div>${l.map(m => `<div class="am"><span>${m[0]}</span>${blason(m[0])}<b>${m[2]} - ${m[3]}</b>${blason(m[1])}<span>${m[1]}</span></div>`).join("")}</div>`;
  }
  const faits = p => [p.but && `${p.but} but${p.but > 1 ? "s" : ""}`, p.pd && `${p.pd} passe${p.pd > 1 ? "s" : ""} déc.`, p.role === "G" && p.arr && `${p.arr} arrêt${p.arr > 1 ? "s" : ""}`].filter(Boolean).join(", "), nt = p => String(p.note).replace(".", ","), tenue = p => p.role === "G" ? KITS.gardien : kits[0];
  ov(`<h2 class="gt ${x > y ? "v" : x < y ? "d" : ""}">${x > y ? "Victoire" : x < y ? "Défaite" : "Match nul"}</h2>${bilan()}<button class="cta" id="oA" type="button">${jour ? "Continuer" : "Retour à l'accueil"}</button><button class="alt" id="oB" type="button">Refaire un match amical</button>
  <div class="hdm">${vignette(h.n, tenue(h))}<div><span>Homme du match</span><b>${h.nom}</b><span>${faits(h) || "Match solide"}</span></div><strong>${nt(h)}</strong></div>
  <h3>Notes</h3><div class="nt">${N.map(p => `<div>${vignette(p.n, tenue(p), true)}<span>${p.nom}<small>${faits(p)}</small></span><b>${nt(p)}</b></div>`).join("")}</div>${autres}`);
  if (jour) $("oB").remove(); else clic("oB", () => lance(info.adv, info.dom, 0));
  clic("oA", () => { M = null; va("accueil"); });
  Son.effet(x > y ? "victoire" : x < y ? "defaite" : "encaisse");
}

/* ---------- Commandes ---------- */
const T = {}; let jid = null;
function lire() {
  const x = (T.d || 0) - (T.g || 0), y = (T.b || 0) - (T.h || 0); if (x || y) { const n = hyp(x, y); M.in = { x: x / n, y: y / n }; }
  else if (joy) { const n = hyp(joy.dx, joy.dy); M.in = n < 7 ? { x: 0, y: 0 } : { x: joy.dx / n * Math.min(1, n / 34), y: joy.dy / n * Math.min(1, n / 34) }; } else M.in = { x: 0, y: 0 };
}
const cv = $("cv");
cv.addEventListener("pointerdown", e => { if (jid !== null || e.clientX > V.w * .62) return; jid = e.pointerId; try { cv.setPointerCapture(jid); } catch {} joy = { x: cl(e.clientX, 56, V.w), y: cl(e.clientY, 60, V.h - 56), dx: 0, dy: 0 }; bouge(e); e.preventDefault(); });
const bouge = e => { if (e.pointerId !== jid || !joy) return; let dx = e.clientX - joy.x, dy = e.clientY - joy.y; const n = hyp(dx, dy); if (n > 46) { dx *= 46 / n; dy *= 46 / n; } joy.dx = dx; joy.dy = dy; };
cv.addEventListener("pointermove", bouge); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(n, e => { if (e.pointerId === jid) { jid = null; joy = null; } });
function bouton(b, bas, haut) { b.addEventListener("pointerdown", e => { e.preventDefault(); if (!M || pauseOn) return; try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add("on"); lire(); bas(); }); const f = () => { if (!b.classList.contains("on")) return; b.classList.remove("on"); if (M && !pauseOn) { lire(); haut(); } }; b.addEventListener("pointerup", f); b.addEventListener("pointercancel", f); b.addEventListener("contextmenu", e => e.preventDefault()); }
bouton($("bT"), () => M.shootDown(), () => M.shootUp()); bouton($("bP"), () => M.passBtn(), () => {}); bouton($("bS"), () => M.special(), () => {});
const TOU = { ArrowUp: "h", ArrowDown: "b", ArrowLeft: "g", ArrowRight: "d", KeyW: "h", KeyS: "b", KeyA: "g", KeyD: "d" }; /* codes physiques : ZQSD sur un clavier français */
addEventListener("keydown", e => {
  if (!M || $("match").hidden) return; if (e.key === "Escape" || e.key === "p") { if (pauseOn) { const b = $("oA"); b && M.state !== "end" && M.state !== "half" && b.click(); } else pause(); return; } if (pauseOn) return;
  if (TOU[e.code]) { T[TOU[e.code]] = 1; e.preventDefault(); } if (e.code === "Space") { e.preventDefault(); if (!e.repeat) { lire(); M.shootDown(); } } if (e.code === "KeyX" && !e.repeat) { lire(); M.passBtn(); } if (e.code === "KeyC" && !e.repeat) { lire(); M.special(); }
});
addEventListener("keyup", e => { if (TOU[e.code]) T[TOU[e.code]] = 0; if (e.code === "Space" && M && !pauseOn) { e.preventDefault(); lire(); M.shootUp(); } });
$("pause").onclick = pause; document.addEventListener("visibilitychange", () => { if (document.hidden) { if (M && !pauseOn) pause(); Son.c && Son.c.suspend(); } else Son.go(); });
addEventListener("resize", () => { if (M) taille(); });

/* ---------- Stade de l'accueil ---------- */
/* décor fixe, foule en calques (neuf groupes, puis quatre supporters au premier plan) et lumières redessinées huit fois par seconde */
const Scene = {
  fond: Object.assign(new Image(), { src: "stade-px.png" }), foule: Object.assign(new Image(), { src: "foule-px.png" }), t: 0, id: 0, saut: [], feu: [], vue: true,
  LAMPES: [[122, 48], [154, 41], [200, 37], [246, 41], [278, 48]],
  feuilles: Array.from({ length: 9 }, (_, i) => ({ x: i % 2 ? rnd(50, 135) : rnd(270, 350), y: rnd(0, 150), v: rnd(.35, .8), p: rnd(6) })),
  etoiles: Array.from({ length: 16 }, () => [Math.floor(rnd(105, 295)), Math.floor(rnd(2, 30)), rnd(6)]),
  dessine() {
    const c = $("scn").getContext("2d"), t = this.t; if (!this.fond.complete || !this.fond.width) return; c.drawImage(this.fond, 0, 0); const pt = (x, y, k, w = 1, h = 1) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h); };
    if (!calme) {
      for (const [x, y, p] of this.etoiles) if (Math.sin(t * 1.7 + p) > .55) pt(x, y, "#d3e1ff");
      /* projecteurs : le halo respire, une rangée d'ampoules scintille, un rayon passe de temps en temps */
      this.LAMPES.forEach(([x, y], i) => {
        const f = Math.sin(t * 2.1 + i * 1.9), k = Math.floor(t * 8 + i * 5), h = Math.floor(k / 4);
        if (f > .1) for (let a = -13; a <= 13; a++) for (let b = -10; b <= 8; b++) { const q = Math.hypot(a / 13, b / 10); if (q < 1 && q > .55 && (a + b + h) % 2 === 0 && !(Math.abs(a) < 7 && b > -4 && b < 4)) pt(x + a, y + b, f > .7 ? "#8fb0ff" : "#3f74ff"); }
        for (let n = 0; n < 6; n++) if ((n * 3 + k) % 7 === 0) pt(x - 5 + n * 2, y - 2, "#8fb0ff", 1, 4);
        if (k % 23 < 2) { pt(x - 11, y, "#ffffff", 23, 1); pt(x, y - 9, "#ffffff", 1, 17); pt(x - 1, y - 1, "#ffffff", 3, 3); }
      });
      /* néon du toit : un éclat le parcourt */
      const n = (t * 46) % 260 - 130; if (Math.abs(n) < 94) for (let i = 0; i < 9; i++) { const x = n - i, u = x / 95; if (Math.abs(x) < 95) pt(200 + x, 78 + 15 * u * u + 1, i < 4 ? "#ffffff" : "#8fb0ff", 1, 1); }
      /* écrans de la coursive et vitres */
      if (Math.floor(t * 2) % 3 === 0) { pt(157, 126, "#3f74ff", 12, 5); pt(161, 127, "#ffffff", 4, 1); } if (Math.floor(t * 1.5) % 4 === 1) { pt(231, 126, "#ffd23d", 12, 5); pt(234, 128, "#0b1f4d", 6, 1); }
    }
    if (this.foule.complete && this.foule.width) for (let i = 0; i < 13; i++) {
      let y = 0; if (!calme) { const p = i * 2.4, v = i < 9 ? 5.2 + i % 3 : 3.4 + i % 2; y = Math.sin(t * v + p) > .15 ? -1 : 0; if (this.saut[i] > t) y = -Math.round(Math.abs(Math.sin((this.saut[i] - t) * 9)) * 4); }
      c.drawImage(this.foule, 0, i * 72, 400, 72, 0, 140 + y, 400, 72);
    }
    if (calme) return;
    this.feu = this.feu.filter(f => f[2] > t); for (const [x, y] of this.feu) { pt(x - 1, y, "#ffffff", 3, 1); pt(x, y - 1, "#ffffff", 1, 3); } /* flashs de téléphones */
    for (const f of this.feuilles) { f.y += f.v; if (f.y > 190) { f.y = -4; f.p = rnd(6); } pt(f.x + Math.sin(t * 1.6 + f.p) * 5, f.y, f.p > 3 ? "#ffd23d" : "#e0a648", Math.sin(t * 4 + f.p) > 0 ? 2 : 1, 1); }
  },
  tic() {
    if (E.fixe || $("accueil").hidden || document.hidden || !this.vue) return; this.t += .125;
    if (Math.random() < .07) this.saut[Math.floor(rnd(13))] = this.t + .7; if (Math.random() < .12) this.feu.push([Math.floor(rnd(108, 292)), Math.floor(rnd(150, 172)), this.t + .2]); this.dessine();
  }
};
for (const i of [Scene.fond, Scene.foule]) i.onload = () => Scene.dessine(); Scene.dessine();
if (!calme) setInterval(() => Scene.tic(), 125);
const boutonAnim = () => { $("anim").className = E.fixe ? "off" : ""; $("anim").setAttribute("aria-label", E.fixe ? "Relancer l'animation du stade" : "Mettre en pause l'animation du stade"); };
$("anim").hidden = calme; $("anim").onclick = () => { E.fixe = !E.fixe; garde(); boutonAnim(); }; boutonAnim();
if (window.IntersectionObserver) { const vis = new IntersectionObserver(e => { Scene.vue = e[e.length - 1].isIntersecting; }); vis.observe($("sc")); }

/* ---------- Écrans ---------- */
function va(v) { if (v !== "match") Son.musique("VAMOS"); for (const s of ["accueil", "compo", "ligue", "match"]) $(s).hidden = s !== v; scrollTo(0, 0); ({ accueil, compo, ligue }[v] || (() => {}))(); }
document.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) va(b.dataset.go); });
function seg(id, opts, val, f) { const r = $(id); r.innerHTML = opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v == val}">${l}</button>`).join(""); r.onclick = e => { const b = e.target.closest("button"); if (!b) return; for (const x of r.children) x.setAttribute("aria-pressed", x === b); f(b.dataset.v); garde(); }; }
/* bouton Son : une feuille avec deux interrupteurs */
const etatSon = () => { $("son").textContent = E.mus && E.bru ? "Son activé" : E.mus ? "Musique seule" : E.bru ? "Bruitages seuls" : "Son coupé"; };
function reglage() { garde(); Son.regle(); etatSon(); }
$("son").onclick = () => {
  const l = $("chL"), d = () => { l.innerHTML = [["mus", "Musique", "Un thème sur l'accueil, un autre en match"], ["bru", "Bruitages", "Ballon, sifflet, tacles et jingles"]].map(([k, n, t]) => `<button type="button" data-k="${k}" aria-pressed="${E[k]}"><b>${n} : ${E[k] ? "oui" : "non"}</b><span>${t}</span></button>`).join(""); };
  $("chT").textContent = "Son"; l.className = ""; d(); l.onclick = e => { const b = e.target.closest("button"); if (!b) return; const k = b.dataset.k; E[k] = !E[k]; reglage(); if (k === "bru" && E.bru) Son.effet("valide"); d(); l.querySelector(`[data-k=${k}]`).focus(); }; $("choix").showModal();
};
document.addEventListener("click", e => { const b = e.target.closest("button"); if (b && $("match").hidden && b.id !== "jouer" && !b.dataset.k) Son.effet("menu", .7); }, true);
/* réglages : même ligne sur l'accueil, même feuille de choix */
const CHOIX = {
  kit: ["Maillot", [["auto", "Auto", "Selon l'adversaire"], ["domicile", "Domicile", ""], ["exterieur", "Extérieur", ""], ["third", "Third", ""]]],
  niv: ["Niveau de l'adversaire", [["facile", "Facile", "Il court moins vite et tacle rarement."], ["normal", "Normal", "Un match disputé. Les adversaires s'adaptent à vos résultats."], ["expert", "Expert", "Il presse, tacle et repart vite."]]],
  ry: ["Rythme du jeu", [[.6, "Calme", "Plus de temps pour réfléchir."], [.75, "Normal", "Le rythme conseillé."], [1, "Rapide", "Pour les réflexes rapides."]]],
  mi: ["Durée du match", [[60, "2 min", ""], [90, "3 min", ""], [150, "5 min", ""]]]
};
const valeurs = () => { for (const k in CHOIX) $("v" + k).textContent = CHOIX[k][1].find(o => o[0] === E[k])?.[1] || ""; const f = E.xi.filter(n => forme(n) < 60).length; $("vF").textContent = E.form + (f ? `, ${f} fatigué${f > 1 ? "s" : ""}` : ""); };
function ouvre(k) {
  const [t, o] = CHOIX[k], l = $("chL"); $("chT").textContent = t; l.className = k === "kit" ? "mai" : "";
  l.innerHTML = o.map(([v, n, d], i) => `<button type="button" data-i="${i}" aria-pressed="${v === E[k]}">${k === "kit" ? vignette(E.xi[6], KITS[v === "auto" ? kitAuto() : v]) : ""}<b>${n}</b>${d ? `<span>${d}</span>` : ""}</button>`).join("");
  l.onclick = e => { const b = e.target.closest("button"); if (!b) return; E[k] = o[b.dataset.i][0]; garde(); valeurs(); $("choix").close(); }; $("choix").showModal(); l.querySelector("[aria-pressed=true]")?.focus();
}
$("chX").onclick = () => $("choix").close(); $("choix").addEventListener("click", e => { if (e.target === $("choix")) $("choix").close(); });
document.querySelectorAll("[data-ch]").forEach(b => b.onclick = () => ouvre(b.dataset.ch));
const suivant = () => CAL[E.s.jour - 1], rival = () => E.mode === "amical" ? E.am : suivant() ? ADV[suivant()[1]] : E.am, kitAuto = () => sombre(CLUBS[rival()].fam) ? "exterieur" : "domicile";
/* blason d'un club en pixels : même forme que les petits, à la taille de l'écusson de Nini FC */
function blason(n) {
  if (n === "Nini FC") return '<img class="bl" src="ecusson-px.png" alt="">';
  if (CLUBS[n].l) return `<img class="bl" src="${CLUBS[n].l}" alt="">`;
  const c = document.createElement("canvas"), x = c.getContext("2d"), [g, d] = CLUBS[n].c; c.width = 23; c.height = 29;
  const l = y => y < 1 ? 7 : y < 2 ? 9 : y < 3 ? 10 : y < 16 ? 11 : Math.round(11 - ((y - 15) / 13) ** 1.5 * 10);
  for (let y = 0; y < 29; y++) for (let i = -l(y); i <= l(y); i++) {
    const bord = y === 0 || y === 28 || Math.abs(i) >= Math.min(l(y), y ? l(y - 1) + 1 : 0, y < 28 ? l(y + 1) + 1 : 0), dedans = !bord && (Math.abs(i) >= l(y) - 1 || y === 1 || Math.abs(i) >= (y < 27 ? l(y + 2) : 0) && y > 16);
    x.fillStyle = bord ? "#ffffff" : dedans ? "#0a1a45" : melange(i < 0 ? g : d, "#000000", i > l(y) - 5 ? .16 : 0); x.fillRect(11 + i, y, 1, 1);
  } return `<img class="bl" src="${c.toDataURL()}" alt="">`;
}
function accueil() {
  const am = E.mode === "amical", f = suivant(), l = rangs(), r = l.findIndex(x => x[0] === "Nini FC"), eq = (a, b) => `<div>${blason(a)}<em>${a}</em></div><span>VS</span><div>${blason(b)}<em>${b}</em></div>`;
  for (const b of $("mode").children) b.setAttribute("aria-pressed", b.dataset.m === E.mode); $("clubs").hidden = !am; $("nxD").hidden = am; $("hCl").hidden = am;
  if (am) { $("nxL").textContent = "Choisissez l'adversaire de Nini FC"; $("jouer").textContent = `Jouer contre ${E.am}`; $("clubs").innerHTML = ADV.map((n, i) => `<button type="button" data-i="${i}" aria-pressed="${n === E.am}">${bd(n)}${n}</button>`).join(""); }
  else if (f) { const [j, a, d, q] = f, n = ADV[a]; $("nxL").innerHTML = `Journée ${j} sur 14<br>${q}, ${d ? "au Google Izy Park" : "à l'extérieur"}`; $("nxD").innerHTML = d ? eq("Nini FC", n) : eq(n, "Nini FC"); $("jouer").textContent = "Jouer le match"; }
  else { $("nxL").textContent = "Saison terminée"; $("nxD").innerHTML = `<div>${blason("Nini FC")}<em>Nini FC</em></div><span></span><div style="font-size:44px;padding-top:26px">${r ? `${ord(r + 1)} sur 8` : "Champion"}</div>`; $("jouer").textContent = "Nouvelle saison"; }
  const d = Math.max(0, Math.min(r - 1, 5)); /* trois lignes, même en tête ou en queue de classement */
  $("mini").innerHTML = l.slice(d, d + 3).map(([n, [, p]], i) => `<div class="mi ${d + i === r ? "n" : d + i < r ? "h" : "b"}"><b>${ord(d + i + 1)}</b>${bd(n)}<span>${n}</span><b>${p} pt${p > 1 ? "s" : ""}</b></div>`).join("");
  valeurs(); etatSon();
}
$("mode").onclick = e => { const b = e.target.closest("button"); if (b) { E.mode = b.dataset.m; garde(); accueil(); } };
$("clubs").onclick = e => { const b = e.target.closest("button"); if (!b) return; const i = b.dataset.i; E.am = ADV[i]; garde(); accueil(); $("clubs").children[i].focus({ preventScroll: true }); };
$("jouer").onclick = () => { const f = suivant(); if (E.mode === "amical") lance(E.am, true, 0); else if (f) lance(ADV[f[1]], !!f[2], f[0]); else { E.s = neuve(); garde(); accueil(); } };
const POS = { G: "gardien", D: "défenseur", M: "milieu", A: "attaquant" };
/* le joueur de face, réduit en vrais pixels : chaque case prend sa couleur dominante */
const VIG = {};
function vignette(n, k, tete) {
  const cle = [n, k.a, k.b, k.k, !!tete].join(); if (VIG[cle]) return VIG[cle];
  const S = 6, L = 36, H2 = 55, o = document.createElement("canvas"); o.width = L * S; o.height = H2 * S; const x = o.getContext("2d", { willReadFrequently: true }); x.scale(S, S); x.translate(18, 52);
  joueur(x, { x: 0, y: 0, vx: 0, vy: 0, fx: 0, fy: 1, ph: 0, t: 0, i: 1, n, slide: 0, dive: 0 }, k, visages(NOUS)[n]); x.setTransform(1, 0, 0, 1, 0, 0);
  const s = x.getImageData(0, 0, L * S, H2 * S).data, v = document.createElement("canvas"), c = v.getContext("2d"); v.width = tete ? 26 : L; v.height = tete ? 28 : H2; const r = c.createImageData(L, H2);
  for (let i = 0; i < H2; i++) for (let l = 0; l < L; l++) {
    const m = {}; let b = -1, max = 0; for (let e = 0; e < S; e++) for (let d = 0; d < S; d++) { const q = ((i * S + e) * L * S + l * S + d) * 4, t = s[q + 3] < 110 ? "" : [s[q] >> 4, s[q + 1] >> 4, s[q + 2] >> 4].join(); m[t] = m[t] || [0, t ? q : -1]; if (++m[t][0] > max) { max = m[t][0]; b = m[t][1]; } }
    if (b >= 0) r.data.set([s[b], s[b + 1], s[b + 2], 255], (i * L + l) * 4);
  }
  /* yeux et sourcils reposés à la main, symétriques */
  const l = visages(NOUS)[n], pose = (a, b, w, h, col) => { const q = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)); for (let i = 0; i < h; i++) for (let e = 0; e < w; e++) r.data.set([...q, 255], ((b + i) * L + a + e) * 4); };
  if (!l.face) { pose(14, l.mc ? 16 : 15, 8, l.mc ? 2 : 3, l.sk); for (const a of [15, 20]) pose(a, 16, 1, 2, "#17110e"); if (!l.mc) { pose(14, 15, 2, 1, l.bc || l.hc); pose(20, 15, 2, 1, l.bc || l.hc); } }
  if (k.k === "fines") for (const e of [13, 16, 19, 22]) pose(e, 25, 1, 11, "#ab93cb"); /* fines rayures du third */
  c.putImageData(r, tete ? -5 : 0, 0); return VIG[cle] = `<img src="${v.toDataURL()}" alt="" width="${v.width * 2}" height="${v.height * 2}">`;
}
/* pelouse de la composition */
(() => {
  const c = document.createElement("canvas"), x = c.getContext("2d"), w = 179, h = 300; c.width = w; c.height = h; const p = (a, b, d, e, k) => { x.fillStyle = k; x.fillRect(a, b, d, e); };
  for (let i = 0; i < 10; i++) p(0, i * 30, w, 30, i % 2 ? "#2a7d3c" : "#318f47"); for (let i = 1; i < 10; i++) for (let a = i % 2; a < w; a += 2) p(a, i * 30 - 1, 1, 1, i % 2 ? "#2a7d3c" : "#318f47");
  for (let i = 0; i < 420; i++) { const a = Math.floor(rnd(w)), b = Math.floor(rnd(h)); p(a, b, 1, 2, i % 3 ? "#267236" : "#3ea556"); }
  const L = "#d8f0dc", cadre = (a, b, d, e) => { p(a, b, d, 1, L); p(a, b + e - 1, d, 1, L); p(a, b, 1, e, L); p(a + d - 1, b, 1, e, L); }; cadre(5, 5, w - 10, h - 10); p(5, 150, w - 10, 1, L);
  cadre(44, 5, 91, 42); cadre(66, 5, 47, 17); cadre(44, h - 47, 91, 42); cadre(66, h - 22, 47, 17); for (let a = 0; a < 6.3; a += .03) p(Math.round(89 + Math.cos(a) * 25), Math.round(150 + Math.sin(a) * 25), 1, 1, L);
  $("ter").style.backgroundImage = `url(${c.toDataURL()})`;
})();
let place = null;
function compo() {
  const f = FORMATIONS[E.form], k = KITS[E.kit === "auto" ? kitAuto() : E.kit]; place = null; gants(rival()); $("liste").hidden = true; $("cpH").hidden = false; $("cpH").textContent = "Touchez un joueur pour le remplacer." + (E.mode === "amical" ? "" : " Un match joué coûte 5 points de forme, un match au repos en rend 8.");
  $("ter").innerHTML = E.xi.map((n, i) => { const [x, y] = i ? [50 + f[i - 1][1] * (Math.abs(f[i - 1][1]) > .6 ? 44 : 60), 65 - (f[i - 1][2] - .16) * 85] : [50, 88]; return `<button type="button" data-i="${i}" aria-expanded="false" aria-label="${J(n).nom}, ${POS[J(n).pos]}, ${E.mode === "amical" ? "" : `forme ${forme(n)}, `}remplacer" style="left:${x}%;top:${i ? y : 87}%">${vignette(n, i ? k : KITS.gardien)}<span><b>${n}</b> ${J(n).nom}</span>${E.mode === "amical" ? "" : jauge(forme(n))}</button>`; }).join("");
  seg("sgF", Object.keys(FORMATIONS).map(x => [x, x]), E.form, v => { dispositif(v); compo(); });
}
function dispositif(v) { /* garde les titulaires quand le poste existe encore, complète avec les meilleurs */
  const reste = E.xi.slice(1).map(J), pris = new Set(), xi = [E.xi[0]];
  for (const [r] of FORMATIONS[v]) { const p = reste.find(p => p.pos === r && !pris.has(p.n)) || EFF.filter(p => p.pos === r && !pris.has(p.n)).sort((a, b) => val(b) - val(a))[0]; pris.add(p.n); xi.push(p.n); } E.xi = xi; E.form = v; garde();
}
$("ter").onclick = e => {
  const b = e.target.closest("button"); if (!b) return; place = +b.dataset.i; for (const x of $("ter").children) x.setAttribute("aria-expanded", x === b); const cur = J(E.xi[place]), g = cur.pos === "G";
  $("cpH").hidden = true; $("liste").hidden = false; $("liste").innerHTML = `<h3>${{ G: "Gardiens", D: "Défenseurs", M: "Milieux", A: "Attaquants" }[cur.pos]}</h3><table><thead><tr><th>Joueur</th>${g ? "<th>Arrêts</th><th>Passe</th>" : "<th>Vit.</th><th>Tir</th><th>Passe</th><th>Déf.</th>"}</tr></thead><tbody>${EFF.filter(p => p.pos === cur.pos).map(auJour).map(p => `<tr class="${p.n === cur.n ? "on" : ""}"><td><button type="button" data-n="${p.n}">${vignette(p.n, g ? KITS.gardien : KITS[E.kit === "auto" ? kitAuto() : E.kit], true)}<span>${p.nom}${p.n !== cur.n && E.xi.includes(p.n) ? " *" : ""}${E.mode === "amical" ? "" : jauge(forme(p.n))}<small>${SPECIAL[p.n] ? "Tir " + TIRS[SPECIAL[p.n]] : ""}</small></span></button></td>${(g ? [p.def, p.pas] : [p.vit, p.tir, p.pas, p.def]).map(v => `<td class="${v >= 80 ? "fort" : ""}">${v}</td>`).join("")}</tr>`).join("")}</tbody></table><p class="mute">* déjà titulaire</p>`;
  $("liste").scrollIntoView({ block: "nearest", behavior: calme ? "auto" : "smooth" });
};
$("liste").onclick = e => { const b = e.target.closest("button"); if (!b) return; const n = +b.dataset.n, a = E.xi[place], o = E.xi.indexOf(n); if (o >= 0) E.xi[o] = a; E.xi[place] = n; garde(); compo(); };
function ligue() {
  const r = rangs(), rg = r.findIndex(x => x[0] === "Nini FC") + 1, bu = Object.entries(E.s.but).sort((a, b) => b[1] - a[1]).slice(0, 5), tete = nom => { const p = EFF.find(p => p.nom === nom); return p ? vignette(p.n, p.pos === "G" ? KITS.gardien : KITS.domicile, true) : ""; };
  $("lgB").innerHTML = `${E.s.jour > 14 ? `<div class="fin"><h3>${rg === 1 ? "Nini FC est champion" : `Nini FC termine ${ord(rg)}`}</h3><p>${E.s.cl["Nini FC"][1]} points en 14 matchs</p></div>` : ""}
  <table class="cl"><thead><tr><th>#</th><th>Club</th><th>J</th><th>+/-</th><th>Pts</th></tr></thead><tbody>${r.map(([n, [j, p, d]], i) => `<tr class="${n === "Nini FC" ? "n" : ""}"><td>${i + 1}</td><td><span>${blason(n)}${n}</span></td><td>${j}</td><td>${d > 0 ? "+" : ""}${d}</td><td>${p}</td></tr>`).join("")}</tbody></table>
  ${bu.length ? `<h3>Buteurs de Nini FC</h3><div class="bus">${bu.map(([n, b]) => `<div>${tete(n)}<span>${n}</span><b>${b} but${b > 1 ? "s" : ""}</b></div>`).join("")}</div>` : ""}`;
}
va("accueil");
/* ---------- Écran titre ----------
   Les navigateurs demandent un toucher avant de jouer du son. Ce toucher lance le chant : ses cinq coups de tambour allument
   les projecteurs, puis l'accueil s'ouvre sur « Vamos ». Si le son est déjà permis (arrivée depuis le site), tout part seul. */
const Intro = {
  COUPS: [.4, .8, 1.2, 1.4, 1.6], ORDRE: [1, 3, 0, 4, 2], el: $("intro"), c: $("ic").getContext("2d", { willReadFrequently: true }), touche: 0, base: 0, ne: performance.now(), der: 0, etat: 0,
  taille() {
    const s = this.s = +getComputedStyle($("accueil")).getPropertyValue("--s") || 2, w = this.w = Math.ceil(innerWidth / s), h = this.h = Math.ceil(innerHeight / s), cv = $("ic"), x0 = this.x0 = Math.round(w / 2 - 200), y0 = this.y0 = Math.round((h - 212) * (h > 260 ? .4 : .5));
    cv.width = w; cv.height = h; cv.style.width = w * s + "px"; cv.style.height = h * s + "px"; const t = Math.min((y0 + 156) * s, innerHeight - 232); this.el.querySelector(".it").style.top = t + "px"; $("iv").style.top = Math.min(t + 190, innerHeight - 58) + "px";
    this.lum = Scene.LAMPES.map(([a, b]) => { const l = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y - y0 - b, d = Math.hypot(x - x0 - a, v * .8); l[y * w + x] = d < 9 ? 1 : v > -6 ? .62 * Math.exp(-d / 62) : .3 * Math.exp(-d / 18); } return l; }); this.der = 0;
  },
  /* secondes écoulées depuis le début du chant ; sans musique, depuis le toucher */
  temps(n) {
    const c = Son.c; if (E.mus && c && c.state === "running" && Son.src && Son.nom === "VAMOS" && !this.base) return c.currentTime - Son.debut - (c.outputLatency || 0);
    if (!this.touche) return -1; if (!this.base && (!E.mus || n - this.touche > 1500)) this.base = n; return this.base ? (n - this.base) / 1000 : -1;
  },
  stade(t, n) {
    const { c, w, h, x0, y0 } = this, src = $("scn"), plein = t >= 1.95; c.fillStyle = "#030a20"; c.fillRect(0, 0, w, h); c.fillStyle = "#061130"; c.fillRect(0, y0 + 212, w, h); if (!Scene.fond.complete) return;
    for (let i = 0; i < 40; i++) { c.fillStyle = i % 4 ? "#38508f" : "#d3e1ff"; c.fillRect((i * 67 + 13) % w, (i * 41) % Math.max(1, y0), 1, 1); }
    /* le décor, prolongé en miroir en haut des arbres et sur les côtés */
    const bord = (x, m) => { c.save(); c.translate(x, y0); c.scale(m, 1); c.drawImage(src, 0, 0); c.restore(); }; if (x0 > 0) { bord(x0, -1); bord(x0 + 800, -1); } c.save(); c.translate(x0, y0); c.scale(1, -1); c.drawImage(src, 0, 0, 148, 34, 0, 0, 148, 34); c.drawImage(src, 252, 0, 148, 34, 252, 0, 148, 34); c.restore(); c.drawImage(src, x0, y0);
    if (plein) return; const D = c.getImageData(0, 0, w, h), d = D.data, k = this.ORDRE.map((_, i) => this.ORDRE.indexOf(i)).map(j => t - this.COUPS[j]), f = k.map(u => u < 0 ? 0 : u > .13 ? 1 : [1, .3, 1, .6][Math.floor(u * 30)] ?? 1), g = f.some(u => u);
    for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p++) { let l = .2; if (y > y0 + 61 && y < y0 + 75 && x > x0 + 155 && x < x0 + 245) l = .9; else if (g) for (let i = 0; i < 5; i++) if (f[i]) l += f[i] * this.lum[i][p]; const m = Math.min(1, Math.floor(l * 6 + (Px.BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16) / 6), q = p * 4; d[q] = d[q] * m + 2 * (1 - m); d[q + 1] = d[q + 1] * m + 6 * (1 - m); d[q + 2] = d[q + 2] * m + 20 * (1 - m); }
    c.putImageData(D, 0, 0); c.fillStyle = "#fff"; k.forEach((u, i) => { const j = Math.floor(u * 30); if (j < 0 || j > 4) return; const [a, b] = Scene.LAMPES[i], l = [26, 20, 14, 8, 4][j]; c.fillRect(x0 + a - l, y0 + b, l * 2 + 1, 1); c.fillRect(x0 + a, y0 + b - Math.round(l * .7), 1, Math.round(l * 1.4) + 1); c.fillRect(x0 + a - 3, y0 + b - 3, 7, 7); });
  },
  /* lamelles bleues et jaunes, comme un changement d'écran */
  volet(u) { const { c, w, h } = this, p = u < 1 ? u : 2 - u, H = Math.ceil(h / 12); if (u >= 1) c.clearRect(0, 0, w, h); for (let i = 0; i < 12; i++) { const l = Math.round(w * Math.max(0, Math.min(1, p * 1.5 - i / 24))); c.fillStyle = i % 3 ? "#2350d8" : "#ffd23d"; c.fillRect(u < 1 ? 0 : w - l, i * H, l, H); } },
  image(n) {
    if (this.etat === 2) return; requestAnimationFrame(x => this.image(x)); if (n - this.der < 32) return; const t = this.temps(n);
    if (!this.etat) {
      if (t < 0) { if (n - this.der > 125 && (n - this.ne < 5000 || !this.der)) { this.der = n; this.stade(-1); } return; }
      if (!this.el.classList.contains("go")) { this.el.classList.add("go"); Scene.saut = Scene.saut.length ? Scene.saut : []; } if (t >= 1.95 && !this.fete) { this.fete = 1; Scene.saut = Array.from({ length: 13 }, (_, i) => Scene.t + .75 + i % 4 * .03); }
      this.der = n; this.stade(t); if (t >= 2.4) this.sort(n); return;
    }
    this.der = n; const u = (n - this.depart) / 140; if (u >= 1) this.el.classList.add("fin"); if (u >= 2) return this.fin(); if (u < 1) this.stade(9); this.volet(u);
  },
  sort(n) { this.etat = 1; this.depart = n; },
  fin() { this.etat = 2; this.el.hidden = true; $("accueil").inert = false; $("jouer").focus({ preventScroll: true }); },
  ouvre() {
    if (!fin) $("iv").textContent = "Touchez pour commencer"; else $("iv").textContent = "Cliquez pour commencer"; $("accueil").inert = true; this.taille(); addEventListener("resize", () => this.etat < 2 && this.taille());
    this.el.onclick = () => { const n = performance.now(); if (calme) return this.fin(); if (this.touche || this.el.classList.contains("go")) { if (!this.etat) this.sort(n); return; } this.touche = n; };
    addEventListener("keydown", e => { if (this.etat < 2 && document.activeElement !== this.el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); this.el.click(); } });
    if (calme) { const d = () => this.stade(9); d(); for (const i of [Scene.fond, Scene.foule]) i.addEventListener("load", d); } else requestAnimationFrame(x => this.image(x));
  }
};
Intro.ouvre();
/* musique dès l'ouverture si le navigateur l'autorise (arrivée depuis le site), sinon au premier toucher */
if (E.mus && !document.hidden) Son.go();
