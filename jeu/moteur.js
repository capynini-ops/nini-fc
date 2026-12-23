/* Moteur de match : règles, physique du ballon et intelligence des joueurs.
   Aucune dépendance à l'affichage. Unités : W x H = la pelouse. Nini FC (équipe 0) attaque vers le haut. */
const W = 440, H = 720, CX = W / 2, GW = 58, GH = 36, G = 420;
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const hyp = Math.hypot;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.75;

const FORMATIONS = {
  "2-2-2": [["D", -.42, .19], ["D", .42, .19], ["M", -.5, .47], ["M", .5, .47], ["A", -.3, .75], ["A", .3, .75]],
  "2-3-1": [["D", -.42, .19], ["D", .42, .19], ["M", -.68, .5], ["M", 0, .42], ["M", .68, .5], ["A", 0, .76]],
  "3-2-1": [["D", -.62, .22], ["D", 0, .16], ["D", .62, .22], ["M", -.42, .5], ["M", .42, .5], ["A", 0, .76]],
  "2-1-3": [["D", -.42, .19], ["D", .42, .19], ["M", 0, .43], ["A", -.68, .72], ["A", 0, .77], ["A", .68, .72]]
};
/* Niveau : vitesse, délai de décision, erreur, réussite des duels, r réussite de vos tacles, g fréquence des tacles,
   c vitesse de conduite, p temps de pose après une récupération, f envie de tirer */
const NIVEAUX = {
  facile: { v: .95, d: 1.3, e: 1.3, t: .8, r: .58, g: .45, c: .82, p: 1, f: .85 },
  normal: { v: .985, d: 1.05, e: 1.08, t: 1, r: .42, g: .85, c: .845, p: .8, f: .9 },
  expert: { v: 1.03, d: .75, e: .9, t: 1.15, r: .28, g: 1.25, c: .88, p: .45, f: .95 }
};

class Match {
  constructor({ nini, adv, formation = "2-2-2", formationAdv = "2-2-2", niveau = "normal", mi = 75, auto = false, on = () => {} }) {
    this.auto = auto; this.on = on; this.mi = mi; this.lv = NIVEAUX[niveau];
    this.P = [];
    [[nini, formation], [adv, formationAdv]].forEach(([l, f], t) => l.forEach((j, i) => {
      const [role, bx, by] = i ? FORMATIONS[f][i - 1] : ["G", 0, .02];
      this.P.push({ ...j, t, i, role, bx, by, x: 0, y: 0, vx: 0, vy: 0, fx: 0, fy: t ? 1 : -1, ph: rnd(6), stun: 0, slide: 0, cool: 0, dive: 0,
        dt: 0, hold: 0, dx: 0, dy: 0, run: rnd(4), s: { but: 0, pd: 0, tir: 0, pas: 0, tac: 0, arr: 0, per: 0 } });
    }));
    this.B = { x: CX, y: H / 2, z: 0, vx: 0, vy: 0, vz: 0, o: null, last: null, prev: null, to: null, shot: false, tried: new Set(), np: null, npt: 0, rot: 0 };
    this.score = [0, 0]; this.st = { tirs: [0, 0], cadres: [0, 0], poss: [1, 1] };
    this.buts = []; this.clock = 0; this.half = 1; this.T = 0;
    this.in = { x: 0, y: 0 }; this.charge = 0; this.buf = 0; this.ctrl = this.P[5]; this.swT = 0; this.first = 0; this.prot = 0; this.corner = null; this.jauge = 0; this.cine = 0;
    this.kickoff(0);
  }
  team(t) { return this.P.filter(p => p.t === t); }
  prog(t, y) { return t ? y / H : (H - y) / H; }
  yOf(t, p) { return t ? p * H : H - p * H; }
  goalY(t) { return t ? H : 0; } /* but visé par l'équipe t */

  kickoff(t) {
    this.state = "kickoff"; this.tm = 1.1; this.koT = t; this.corner = null; this.charge = 0; this.buf = 0;
    Object.assign(this.B, { x: CX, y: H / 2, z: 0, vx: 0, vy: 0, vz: 0, o: null, to: null, shot: false, last: null, prev: null });
    for (const p of this.P) {
      p.x = CX + p.bx * W * .44; p.y = this.yOf(p.t, p.i ? Math.min(.45, p.by * .6 + .03) : .02);
      p.vx = p.vy = p.stun = p.slide = p.dive = p.debout = 0; p.fx = 0; p.fy = p.t ? 1 : -1;
    }
    const k = this.team(t).filter(p => p.role === "A")[0]; k.x = CX; k.y = H / 2 + (t ? -9 : 9); this.taker = k;
    if (!t) this.ctrl = k;
  }

  /* ---------- Commandes du joueur ---------- */
  /* ---------- Tir spécial de Nini FC : la jauge se remplit avec les passes, les ballons repris et les tirs cadrés ---------- */
  plus(n) { if (this.auto || this.jauge >= 100) return; this.jauge = Math.min(100, this.jauge + n); if (this.jauge >= 100) this.on("pret"); }
  peutSpecial() { const o = this.B.o; return this.jauge >= 100 && this.state === "play" && !this.cine && o && o.t === 0 && o.role !== "G" && this.corner === null && o.y < H * .56; }
  special() { if (!this.peutSpecial()) return; this.jauge = 0; this.cine = 1.15; this.charge = 0; this.tireur = this.B.o; this.on("special", this.tireur); }
  tirSpecial() {
    const p = this.tireur, B = this.B, k = this.P.find(q => q.t && q.role === "G"), jx = this.in.x, c = Math.abs(jx) > .28 ? Math.sign(jx) : k.x > CX ? -1 : 1, tx = CX + c * rnd(34, 46), d = hyp(tx - B.x, B.y), g = p.special || "fusee";
    p.fx = (tx - B.x) / d; p.fy = -B.y / d; p.s.tir++; this.st.tirs[0]++; this.kick(p, p.fx * 500, p.fy * 500, 0, { shot: true });
    B.sp = { g, x0: B.x, y0: B.y, x1: tx, y1: -10, t: 0, T: Math.max(.28, d / { fusee: 640, eclair: 470, banane: 430, feuille: 350 }[g]), c: B.x > CX ? 1 : -1 };
  }
  volSpecial(dt) { /* trajectoire écrite d'avance ; la vitesse est déduite, donc le gardien se laisse tromper */
    const B = this.B, S = B.sp, x = B.x, y = B.y; S.t += dt; const u = Math.min(1, S.t / S.T), v = Math.min(1, u * (S.y0 + 10) / S.y0), pi = Math.PI, l = S.g === "eclair" ? 26 * Math.sin(v * pi * 4) * (1 - v * .6) : S.g === "banane" ? Math.min(62, S.y0 * .26) * S.c * Math.sin(v * pi) : 0;
    B.x = S.x0 + (S.x1 - S.x0) * u + l; B.y = S.y0 + (S.y1 - S.y0) * u; B.z = S.g === "feuille" ? 14 * v + Math.min(78, S.y0 * .4) * Math.sin(v * pi) ** .8 : 6 + 10 * Math.sin(u * pi); B.vx = (B.x - x) / dt; B.vy = (B.y - y) / dt; B.vz = 0; B.rot += 18 * dt; if (u >= 1) B.sp = null;
  }
  owns() { return this.B.o && this.B.o.t === 0; }
  shootDown() {
    if (this.cine) return;
    if (this.state !== "play") return;
    if (this.owns()) this.charge = .001;
    else if (this.B.last && this.B.last.t === 0 && !this.B.o) this.charge = .001;
    else this.tackle(this.ctrl);
  }
  shootUp() {
    if (!this.charge) return; const pw = cl(this.charge, .12, 1); this.charge = 0;
    if (this.state !== "play") return;
    if (this.owns() && this.B.o.role !== "G") this.shootHuman(this.B.o, pw);
    else if (this.owns()) this.pass(this.B.o, this.target());
    else { this.buf = .5; this.bufP = pw; }
  }
  passBtn() {
    if (this.cine) return;
    if (this.state !== "play") return;
    if (this.owns()) this.pass(this.B.o, this.target()); else this.changer();
  }
  /* un appui, un tacle : debout si le ballon est à portée de jambe, glissé sinon */
  proche(p, marge = 0) { return this.portee(p) < 31 + marge; }
  tackle(p) {
    if (p.stun > 0 || p.slide > 0 || p.debout > 0 || p.role === "G") return; const B = this.B, o = B.o, im = hyp(this.in.x, this.in.y);
    if (this.proche(p, 5) && B.z < 16) /* marge : le bouton vient peut-être de quitter le jaune */ { p.debout = .24; p.rate = 0; const dx = B.x - p.x, dy = B.y - p.y, n = hyp(dx, dy) || 1; p.sx = p.fx = dx / n; p.sy = p.fy = dy / n; this.on("debout", p); return; }
    const d = hyp(B.x - p.x, B.y - p.y), l = Math.min(.42, d / Math.max(110, 245 - (o ? (o.vx * (B.x - p.x) + o.vy * (B.y - p.y)) / (d || 1) : 0))); let dx = B.x + (o ? o.vx : B.vx) * l - p.x, dy = B.y + (o ? o.vy : B.vy) * l - p.y; if (d > 135 && im > .3) { dx = this.in.x; dy = this.in.y; } /* trop loin du ballon : dans la direction du pouce */
    const n = hyp(dx, dy) || 1; p.slide = .42; p.rate = 0; p.sx = p.fx = dx / n; p.sy = p.fy = dy / n; this.on("tacle", p);
  }
  target() { /* partenaire visé par la passe */
    const p = this.B.o; if (!p) return null;
    let dx = this.in.x, dy = this.in.y; if (hyp(dx, dy) < .25) { dx = p.fx; dy = p.fy; }
    const n = hyp(dx, dy) || 1; dx /= n; dy /= n; let best = null, bs = -1e9;
    for (const m of this.P) {
      if (m.t !== p.t || m === p) continue; const ex = m.x - p.x, ey = m.y - p.y, d = hyp(ex, ey) || 1, c = (ex * dx + ey * dy) / d;
      if (m.role === "G" && c < .93) continue;
      const s = c * 170 - d * .2 + Math.min(this.open(m), 60) * .35 + Math.min(this.lane(p, m.x, m.y), 30) * .8 - (d < 40 ? 40 : 0);
      if (s > bs) { bs = s; best = m; }
    }
    return best;
  }
  /* bouton Changer : le joueur le plus proche du ballon ; des appuis rapprochés passent au suivant */
  suivant() {
    const B = this.B, x = B.x + B.vx * .15, y = B.y + B.vy * .15, vus = this.T < (this.vusT || 0) ? this.vus : [], l = this.team(0).filter(p => p.role !== "G" && p !== this.ctrl && !(p.stun > .15)).sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y));
    return l.find(p => !vus.includes(p)) || l[0];
  }
  changer() { const n = this.suivant(); if (!n) return; this.vus = this.T < (this.vusT || 0) ? [...this.vus, this.ctrl] : [this.ctrl]; if (this.vus.length > 4) this.vus = [this.ctrl]; this.vusT = this.T + .9; this.prend(n); }
  prend(p) { if (p && p !== this.ctrl) { this.ctrl = p; this.flash = .4; } }
  /* changement automatique, seulement quand le ballon quitte un joueur : passe adverse, perte de balle, ballon contré */
  relais() {
    if (this.auto) return; const B = this.B, l = this.team(0).filter(p => p.role !== "G" && !(p.stun > .15)); if (!l.length) return;
    if (B.o) { const d = p => hyp(p.x - B.x, p.y - B.y) + (p.y < B.y - 12 ? 25 : 0), m = l.sort((a, b) => d(a) - d(b))[0]; if (this.ctrl.stun > .15 || this.ctrl.role === "G" || d(this.ctrl) > d(m) + 20) this.prend(m); return; }
    const m = l.map(p => [this.meet(p)[2], p]).sort((a, b) => a[0] - b[0])[0], to = B.to && B.to.t === 1 ? B.to : null; if (!to || m[0] < this.meet(to)[2] + .12) return this.prend(m[1]);
    const T = Math.min(1, this.meet(to)[2]), x = to.x + to.vx * T, y = to.y + to.vy * T, d = p => hyp(p.x - x, p.y - y) + (p.y < y - 12 ? 25 : 0); this.prend(l.sort((a, b) => d(a) - d(b))[0]);
  }

  /* ---------- Lecture du jeu ---------- */
  open(m) { let d = 1e9; for (const q of this.P) if (q.t !== m.t) d = Math.min(d, hyp(q.x - m.x, q.y - m.y)); return d; }
  lane(p, x, y) { /* distance de l'adversaire le plus proche de la trajectoire */
    const ex = x - p.x, ey = y - p.y, L = ex * ex + ey * ey || 1; let d = 1e9;
    for (const q of this.P) if (q.t !== p.t) {
      const k = ((q.x - p.x) * ex + (q.y - p.y) * ey) / L; if (k < .05 || k > 1.02) continue;
      d = Math.min(d, hyp(p.x + ex * k - q.x, p.y + ey * k - q.y));
    } return d;
  }
  speed(p) { return (74 + p.vit * .42) * (p.t ? this.lv.v : 1); }
  meet(p) { /* point de rencontre avec un ballon libre */
    let { x, y, z, vx, vy, vz } = this.B; const v = this.speed(p), h = .08;
    for (let t = h; t < 2; t += h) {
      const f = z > .5 ? .15 : .9; vx -= vx * f * h; vy -= vy * f * h; x += vx * h; y += vy * h;
      vz -= G * h; z += vz * h; if (z < 0) { z = 0; vz = vz < -50 ? -vz * .5 : 0; }
      if (z < 16 && hyp(x - p.x, y - p.y) - 9 < v * t) return [cl(x, 4, W - 4), cl(y, 4, H - 4), t];
    } return [cl(x, 4, W - 4), cl(y, 4, H - 4), 2.2];
  }

  /* ---------- Frappes ---------- */
  kick(p, vx, vy, vz, o = {}) {
    const B = this.B; if (B.last !== p) B.prev = B.last && B.last.t === p.t ? B.last : null;
    Object.assign(B, { o: null, sh: null, sp: null, vx, vy, vz, last: p, np: p, npt: .32, shot: !!o.shot, to: o.to || null }); B.tried.clear(); B.from = o.from || "";
    p.kick = .22; if (p.t && !o.shot) this.relais(); this.corner = null; this.prot = 0; this.on(o.shot ? "frappe" : "passe", p);
  }
  pass(p, m) {
    const B = this.B; if (!m) return this.kick(p, p.fx * 250, p.fy * 250, 60);
    let d = hyp(m.x - p.x, m.y - p.y); const lob = this.corner === p.t || (d > 130 && this.lane(p, m.x, m.y) < 15) || (p.role === "G" && d > 220);
    let v = lob ? 215 + d * .12 : 120 + d * .95, T = lob ? d / v : d / (v * .74);
    const lead = lob ? .7 : .85, tx = cl(m.x + m.vx * T * lead, 8, W - 8), ty = cl(m.y + m.vy * T * lead, 8, H - 8);
    const er = (100 - p.pas) * .0022 * (p.t ? this.lv.e : 1), a = Math.atan2(ty - B.y, tx - B.x) + gauss() * er; d = hyp(tx - B.x, ty - B.y);
    if (lob) { T = d / v; this.kick(p, Math.cos(a) * v, Math.sin(a) * v, G * T / 2, { to: m }); }
    else { v = 120 + d * .95; this.kick(p, Math.cos(a) * v, Math.sin(a) * v, 0, { to: m }); }
    p.s.pas++; if (p.t === 0 && !this.auto) { this.ctrl = m; this.swT = .6; }
  }
  shoot(p, ax, az, v, sig) {
    const B = this.B, gy = this.goalY(p.t); ax += gauss() * sig;
    const d = hyp(ax - B.x, gy - B.y) || 1, T = d / v; az += gauss() * sig * .35;
    p.fx = (ax - B.x) / d; p.fy = (gy - B.y) / d;
    p.s.tir++; this.st.tirs[p.t]++;
    this.kick(p, (ax - B.x) / T, (gy - B.y) / T, (Math.max(az, 0) - B.z + .5 * G * T * T) / T, { shot: true });
  }
  press(p) { return cl((32 - this.open(p)) / 32, 0, 1); }
  shootHuman(p, pw) {
    const B = this.B, d = hyp(CX - B.x, B.y), k = this.P.find(q => q.t && q.role === "G"), jx = this.in.x;
    const ax = CX + (Math.abs(jx) > .28 ? Math.sign(jx) * (26 + 25 * Math.min(1, Math.abs(jx))) : (k.x > CX ? -1 : 1) * 30);
    const over = pw > .93 ? 20 : 0;
    this.shoot(p, ax, 3 + pw * 25 + over, 330 + pw * 170 + p.tir * .6, 4 + (100 - p.tir) * .36 + Math.max(0, d - 80) * .09 + this.press(p) * 9);
  }
  shootAI(p) {
    const B = this.B, gy = this.goalY(p.t), d = hyp(CX - B.x, gy - B.y), k = this.P.find(q => q.t !== p.t && q.role === "G"), e = p.t ? this.lv.e : 1;
    const s = rnd() < .75 ? (k.x > CX ? -1 : 1) : (rnd() < .5 ? -1 : 1);
    this.shoot(p, CX + s * rnd(22, 48), rnd(2, 26), 390 + p.tir * .8 + rnd(40), (6 + (100 - p.tir) * .42 + d * .085 + this.press(p) * 10) * e);
  }

  /* ---------- Décision du porteur (ordinateur) ---------- */
  think(p, dt) {
    const gy = this.goalY(p.t), dir = p.t ? 1 : -1, d = hyp(CX - p.x, gy - p.y), lv = p.t ? this.lv : NIVEAUX.normal;
    p.hold += dt; p.dt -= dt;
    if (p.role === "G") { if (p.hold > 1) { const l = this.options(p); this.pass(p, l[0] && l[0][1]); } return [0, 0]; }
    if (this.corner === p.t) { if (p.hold > .9) { const l = this.team(p.t).filter(m => m !== p && m.role !== "G" && Math.abs(m.y - gy) < 170); this.pass(p, l[Math.floor(rnd(l.length))] || this.options(p)[0][1]); } return [0, 0]; }
    if (p.dt <= 0) {
      p.dt = rnd(.16, .32) * lv.d; const pr = this.open(p), side = Math.abs(p.x - CX);
      const q = (this.T < (p.t ? this.calmeT || 0 : 0) && d > 90 ? 0 : d < 95 ? .6 : d < 185 && side < 120 ? (195 - d) / 300 * (this.lane(p, CX, gy) > 9 ? 1 : .2) : 0) * (p.t ? lv.f : .8);
      if (rnd() < q) { this.shootAI(p); return null; }
      const l = this.options(p);
      if (l.length && (pr < 36 && rnd() < .42 || p.hold > 2.2 && rnd() < .3 || l[0][0] > 1.8 && rnd() < .28)) { this.pass(p, l[0][1]); return null; }
      /* conduite : vers le but, en s'écartant des adversaires devant soi */
      let ex = (CX - p.x) * (d < 260 ? 1 : .35), ey = gy - p.y; let n = hyp(ex, ey) || 1; ex /= n; ey /= n;
      for (const o of this.P) if (o.t !== p.t && o.role !== "G") {
        const ox = p.x - o.x, oy = p.y - o.y, od = hyp(ox, oy) || 1; if (od < 75 && -oy * dir > -12) { const f = (75 - od) / 55; ex += ox / od * f * 1.3 + (ox > 0 ? .35 : -.35) * f; ey += oy / od * f * .35; }
      }
      if (p.x < 30) ex += .8; if (p.x > W - 30) ex -= .8;
      n = hyp(ex, ey) || 1; p.dx = ex / n; p.dy = ey / n;
    }
    return [p.dx, p.dy];
  }
  options(p) {
    const r = [], a = this.prog(p.t, p.y);
    for (const m of this.P) {
      if (m.t !== p.t || m === p || m.role === "G") continue; const d = hyp(m.x - p.x, m.y - p.y); if (d < 35) continue;
      r.push([(this.prog(p.t, m.y) - a) * (p.t ? 1.3 : 1.9) + Math.min(this.open(m), 80) / 90 + Math.min(this.lane(p, m.x, m.y), 30) / 32 - d / 520 + rnd(.25), m]);
    } return r.sort((a, b) => b[0] - a[0]);
  }

  /* ---------- Placement sans ballon ---------- */
  place(p) {
    const B = this.B, t = p.t, bp = this.prog(t, B.y), own = B.o ? B.o.t : B.to ? B.to.t : B.last ? B.last.t : t, att = own === t;
    if (this.corner !== null) {
      const gy = this.goalY(this.corner), dir = this.corner ? -1 : 1, sx = B.x > CX ? 1 : -1;
      if (t === this.corner) { if (p.role !== "D") return [CX + (p.i % 3 - 1) * 48 - sx * 8, gy + dir * (48 + (p.i % 2) * 38)]; }
      else if (p.role !== "A") return [CX + (p.i % 3 - 1) * 42 + sx * 6, gy + dir * (26 + (p.i % 2) * 34)];
    }
    let pr = p.by + (bp - .5) * (att ? .72 : .78) + (att ? .07 : -.06), x = CX + p.bx * W * (att ? .46 : .36) + (B.x - CX) * (att ? .16 : .36);
    if (att && p.role === "A") { pr += Math.sin(this.T * .9 + p.run) * .07 + .03; x += Math.cos(this.T * .7 + p.run * 2) * 26; }
    if (att && p.role === "M") { x += Math.sin(this.T * .6 + p.run) * 22; pr += Math.cos(this.T * .5 + p.run) * .04; }
    pr = cl(pr, p.role === "D" ? .1 : p.role === "M" ? .17 : .33, p.role === "D" ? (att ? .48 : .4) : p.role === "M" ? (att ? .84 : .62) : .92);
    let y = this.yOf(t, pr);
    if (!att && p.role !== "A") { /* marquage */
      let b = null, bd = 85; for (const o of this.P) if (o.t !== t && o !== B.o && o.role !== "G") { const d = hyp(o.x - x, o.y - y); if (d < bd) { bd = d; b = o; } }
      if (b) { const gy = this.goalY(1 - t), d = hyp(CX - b.x, gy - b.y) || 1; x += (b.x + (CX - b.x) / d * 18 - x) * .7; y += (b.y + (gy - b.y) / d * 18 - y) * .7; }
    }
    return [cl(x, 10, W - 10), cl(y, 10, H - 10)];
  }
  keeper(p, dt) {
    const B = this.B, gy = this.goalY(1 - p.t), dir = p.t ? 1 : -1; /* dir : vers le champ pour l'équipe 1 */
    if (B.shot && !B.o && B.vy * (p.t ? -1 : 1) > 60) {
      p.re = (p.re || 0) + dt; const T = (p.y - B.y) / B.vy; if (T < 0) return [p.x, p.y, 60];
      const px = B.x + B.vx * T; if (p.re < .13 - p.def * .001) return [p.x, p.y, 60];
      if (Math.abs(px - p.x) > 12 && T < .45 && !p.dive && Math.abs(px - CX) < GW + 14) { p.dive = .5; p.sx = Math.sign(px - p.x); this.on("plongeon", p); }
      return [cl(px, CX - GW - 6, CX + GW + 6), p.y, 135 + p.def * 1.15];
    }
    p.re = 0; const d = hyp(B.x - CX, B.y - gy), o = B.o;
    if (!o && d < 105 && !(B.to && B.to.t === p.t && B.to !== p)) { const m = this.meet(p); let c = true; for (const q of this.P) if (q !== p && q.role !== "G" && this.meet(q)[2] < m[2] - .15) c = false; if (c) return [m[0], m[1], 0]; }
    if (o && o.t !== p.t && d < 80) { let free = true; for (const q of this.P) if (q.t === p.t && q !== p && Math.abs(q.y - gy) < Math.abs(o.y - gy) && Math.abs(q.x - o.x) < 34) free = false; if (free || d < 34) return [B.x, B.y, 0]; }
    const out = cl(d * .13, 11, 34), k = out / (d || 1); return [cl(CX + (B.x - CX) * k * 1.15, CX - 46, CX + 46), gy + dir * out * Math.max(.45, Math.abs(B.y - gy) / (d || 1)), d < 260 ? 0 : 55];
  }

  /* ---------- Un pas de simulation ---------- */
  step(dt) {
    if (this.cine > 0) { this.cine -= dt; if (this.cine <= 0) { this.cine = 0; if (this.state === "play" && this.B.o === this.tireur) this.tirSpecial(); } return; }
    this.T += dt; this.swT -= dt; this.first -= dt; if (this.buf > 0) this.buf -= dt; if (this.prot > 0) this.prot -= dt;
    if (this.charge) this.charge = Math.min(1, this.charge + dt / .75);
    if (this.state === "half" || this.state === "end") return;
    if (this.state === "goal") { this.tm -= dt; this.moveBall(dt); for (const p of this.P) this.celebrate(p, dt); if (this.tm <= 0) { if (this.clock >= 45 * this.half) this.endHalf(); else this.kickoff(1 - this.goalBy); } return; }
    if (this.state === "kickoff") { this.tm -= dt; if (this.tm <= 0) { this.state = "play"; this.give(this.taker); this.prot = .9; this.on("sifflet"); } return; }
    this.clock += dt * 45 / this.mi;
    if (this.state === "out") { this.tm -= dt; if (this.tm <= 0) this.restart(); }
    const B = this.B;
    if (this.state === "play" && this.clock >= 45 * this.half && !B.shot && this.corner === null) return this.endHalf();
    if (B.o) this.st.poss[B.o.t] += dt;

    /* chasseurs : par équipe, qui va au ballon */
    const ch = [[], []];
    if (this.state === "play") for (const t of [0, 1]) {
      if (B.o && B.o.t === t) continue;
      const l = this.team(t).filter(p => p.role !== "G" && p.stun <= 0);
      if (!B.o) { ch[t] = B.to && B.to.t === t ? [B.to] : [l.map(p => [this.meet(p)[2] + hyp(p.x - B.x, p.y - B.y) * .001, p]).sort((a, b) => a[0] - b[0])[0]?.[1]]; }
      else { const gy = this.goalY(1 - t); ch[t] = l.map(p => [hyp(p.x - B.x, p.y - B.y) + (Math.abs(p.y - gy) > Math.abs(B.y - gy) ? 35 : 0), p]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(e => e[1]); }
    }
    if (this.owns()) this.ctrl = B.o; else if (!this.auto && (this.ctrl.role === "G" || this.ctrl.stun > .5)) this.relais(); if (this.flash > 0) this.flash -= dt;

    for (const p of ch[1]) if (p) this.tacleAdv(p, dt);
    for (const p of this.P) {
      for (const k of ["stun", "cool", "dive", "kick"]) if (p[k] > 0) p[k] -= dt;
      let tx = 0, ty = 0, mv = 1, v = this.speed(p), human = p === this.ctrl && !this.auto && this.state === "play";
      if (p.slide > 0) { p.slide -= dt; const moi = p === this.ctrl && !this.auto, v = moi ? 245 : 205;
        if (moi) { const x = B.x - p.x, y = B.y - p.y, n = hyp(x, y) || 1; if (x * p.sx + y * p.sy > 0) { p.sx += (x / n - p.sx) * .1; p.sy += (y / n - p.sy) * .1; } }
        p.vx = p.sx * v; p.vy = p.sy * v; this.slideHit(p); if (p.slide <= 0 && B.o !== p) p.stun = Math.max(p.stun, moi ? .5 : .42); }
      else if (p.debout > 0) { p.debout -= dt; const x = B.x - p.x, y = B.y - p.y, n = hyp(x, y) || 1; p.sx = p.fx = x / n; p.sy = p.fy = y / n; const v = this.speed(p) * 1.3; p.vx = p.sx * v; p.vy = p.sy * v; this.slideHit(p); if (p.debout <= 0 && B.o !== p) p.stun = Math.max(p.stun, .2); }
      else if (p.stun > 0) { p.vx *= 1 - 7 * dt; p.vy *= 1 - 7 * dt; }
      else {
        const im = hyp(this.in.x, this.in.y); let dir = null;
        if (p === B.o) {
          if (human) { dir = [this.in.x, this.in.y]; p.hold += dt; if (p.role === "G" && p.hold > 3.5) { this.pass(p, this.options(p)[0][1]); dir = [0, 0]; } if (p.role === "G" || this.corner === 0) { if (im > .2) { p.fx = this.in.x / im; p.fy = this.in.y / im; } dir = [0, 0]; if (this.corner === 0 && p.hold > 5) this.pass(p, this.options(p)[0][1]); } }
          else dir = this.think(p, dt) || [0, 0];
          v *= p.t ? this.lv.c : .91; if (p.t && this.T < (this.calmeT || 0)) v *= .55;
        } else if (p.role === "G") { const k = this.keeper(p, dt); [dir, v] = this.go(p, k[0], k[1], k[2] || v); }
        else if (p === this.taker && this.state === "out") { [dir, v] = this.go(p, B.x, B.y, v * 1.7); }
        else if (human && im > .15) {
          dir = [this.in.x, this.in.y];
          if (!B.o && ch[0].includes(p)) { const m = this.meet(p), a = this.go(p, m[0], m[1], v)[0], w = B.to === p ? .8 : B.last && B.last.t ? .6 : .35; dir = [dir[0] * (1 - w) + a[0] * w, dir[1] * (1 - w) + a[1] * w]; }
        } else {
          const c = ch[p.t], k = c.indexOf(p);
          if (k >= 0 && !B.o) { const m = this.meet(p); [dir, v] = this.go(p, m[0], m[1], v, 1); }
          else if (B.o && k === 0 && (p.t || this.auto) && B.o.role !== "G") { /* seuls les adversaires vont presser d'eux-mêmes */
            const gy = this.goalY(1 - p.t), d = hyp(B.x - p.x, B.y - p.y), gd = hyp(CX - B.x, gy - B.y) || 1, a = d > 34 ? 17 : 0;
            [dir, v] = this.go(p, B.x + B.o.vx * .16 + (CX - B.x) / gd * a, B.y + B.o.vy * .16 + (gy - B.y) / gd * a, v, 1);
          } else if (k >= 0 && !human && B.o && B.o.role !== "G") { const gy = this.goalY(1 - p.t), gd = hyp(CX - B.x, gy - B.y) || 1, a = Math.min(52, gd * .5); [dir, v] = this.go(p, B.x + (CX - B.x) / gd * a, B.y + (gy - B.y) / gd * a, v); }
          else { const q = this.place(p); [dir, v] = this.go(p, q[0], q[1], v * .94); }
        }
        [tx, ty] = dir; mv = hyp(tx, ty); if (mv > 1) { tx /= mv; ty /= mv; }
        /* les joueurs s'écartent d'un gardien en possession ou d'une remise en jeu */
        if (B.o && B.o.t !== p.t && (B.o.role === "G" || this.prot > 0) && p.role !== "G") { const d = hyp(p.x - B.x, p.y - B.y); if (d < 58) { tx += (p.x - B.x) / (d || 1) * 1.2; ty += (p.y - B.y) / (d || 1) * 1.2; } }
        const ax = tx * v - p.vx, ay = ty * v - p.vy, an = hyp(ax, ay), am = 620 * dt, f = an > am ? am / an : 1; p.vx += ax * f; p.vy += ay * f;
      }
      p.x = cl(p.x + p.vx * dt, 5, W - 5); p.y = cl(p.y + p.vy * dt, 4, H - 4);
      const s = hyp(p.vx, p.vy); p.ph += s * dt * .17;
      if (s > 16 && p.slide <= 0 && !(p.role === "G" && p.dive > 0)) { const r = Math.min(1, dt * 14); p.fx += (p.vx / s - p.fx) * r; p.fy += (p.vy / s - p.fy) * r; }
      else if (s <= 16 && p !== B.o) { const d = hyp(B.x - p.x, B.y - p.y) || 1, r = dt * 6; p.fx += ((B.x - p.x) / d - p.fx) * r; p.fy += ((B.y - p.y) / d - p.fy) * r; }
    }
    /* les joueurs ne se traversent pas */
    for (let i = 0; i < 14; i++) for (let j = i + 1; j < 14; j++) { const a = this.P[i], b = this.P[j], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || .1; if (d < 13) { const k = (13 - d) / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } }
    if (this.state === "play") { this.duel(dt); this.moveBall(dt); this.touch(dt); }
  }
  go(p, x, y, v, hard) { const dx = x - p.x, dy = y - p.y, d = hyp(dx, dy); if (d < 2) return [[0, 0], v]; return [[dx / d, dy / d], hard ? v : Math.min(v, d * 4.5)]; }
  give(p) { const B = this.B, perdu = p.t && B.last && B.last.t === 0; if (p.t && B.last && B.last.t === 0) this.calmeT = this.T + this.lv.p; if (B.last && B.last !== p) B.prev = B.last.t === p.t ? B.last : null; if (!p.t && B.last && B.last !== p) this.plus(B.last.t ? 5.5 : 3); Object.assign(B, { o: p, sh: null, sp: null, last: p, to: null, shot: false, z: 0, vz: 0 }); p.hold = 0; p.dt = rnd(.1, .25) * (p.t ? this.lv.d : 1); if (perdu) this.relais(); if (!p.t && !this.auto) { this.ctrl = p; } }

  /* distance de jeu : le ballon dessiné sur le côté reste prenable devant les pieds du porteur */
  portee(p) { const B = this.B, o = B.o, d = hyp(p.x - B.x, p.y - B.y); return o && o.role !== "G" ? Math.min(d, hyp(p.x - o.x - o.fx * 8.5, p.y - o.y - o.fy * 8.5)) : d; }
  /* les défenseurs adverses taclent aussi, en ligne droite : un changement de direction les évite */
  tacleAdv(p, dt) {
    const B = this.B, o = B.o; if (!o || o.t === p.t || o.role === "G" || this.prot > 0 || p.slide > 0 || p.stun > 0 || p.cool > 0 || p.role === "G") return;
    const d = hyp(o.x - p.x, o.y - p.y); if (d < 17 || d > 46 || rnd() > this.lv.g * dt) return;
    const x = o.x + o.fx * 6 + o.vx * d / 230 - p.x, y = o.y + o.fy * 6 + o.vy * d / 230 - p.y, n = hyp(x, y) || 1;
    p.slide = .34; p.rate = 0; p.sx = p.fx = x / n; p.sy = p.fy = y / n; p.cool = 1.6; this.on("tacle", p);
  }
  slideHit(p) {
    const B = this.B, moi = p === this.ctrl && !this.auto; if (this.state !== "play" || this.prot > 0 || (moi && B.o ? Math.min(this.portee(p), hyp(p.x - B.o.x, p.y - B.o.y) + 3) : this.portee(p)) > (moi ? p.debout > 0 ? 17 : 19 : 14) || B.z > 12 || B.o === p || p.hit === this.T) return;
    if (p.rate) return; if (B.o) { if (B.o.t === p.t || B.o.role === "G") return; const dos = (p.x - B.o.x) * B.o.fx + (p.y - B.o.y) * B.o.fy < -5; /* par derrière, c'est plus difficile */ if (moi && rnd() > (this.lv.r + (p.debout > 0 ? .08 : .2) + (p.def - 60) * .005) * (dos ? .65 : 1)) { p.rate = 1; if (p.debout > 0) B.o.dt = 0; return; } B.o.stun = .6; B.o.s.per++; p.s.tac++; this.on("recup", p); }
    this.give(p); p.slide = Math.min(p.slide, .08); p.debout = 0; if (!p.t && !this.auto) this.prot = .25;
  }
  duel() {
    const B = this.B, o = B.o; if (!o || o.role === "G" || this.prot > 0) return;
    for (const p of this.P) {
      if (p.t === o.t || p.cool > 0 || p.stun > 0 || p.slide > 0 || p.debout > 0) continue; const d = this.portee(p); if (d > (p.role === "G" ? 15 : 12.5)) continue;
      const behind = (p.x - o.x) * o.fx + (p.y - o.y) * o.fy < 0; let k = .36 + (p.def - (o.vit + o.pas) / 2) * .006;
      if (p.role === "G") k = .62; if (behind) k *= .6; const moi = p === this.ctrl && !this.auto; k = moi ? k + .05 : k * (p.t ? this.lv.t : 1);
      if (rnd() < k) { o.stun = .4; o.cool = .6; o.s.per++; p.s.tac++; this.give(p); this.on("recup", p); return; }
      p.cool = moi ? .45 : .75; if (!behind && !moi) p.stun = .18;
    }
  }
  touch() {
    const B = this.B; if (B.o) return; if (B.npt > 0) B.npt -= 1 / 60;
    const sp = hyp(B.vx, B.vy);
    const near = this.P.map(p => [hyp(p.x - B.x, p.y - B.y), p]).filter(e => e[0] < 26).sort((a, b) => a[0] - b[0]);
    for (const [d, p] of near) {
      if (p === B.np && B.npt > 0 || p.stun > 0) continue;
      if (p.role === "G" && Math.abs(p.y - this.goalY(1 - p.t)) < 95) {
        const r = B.shot ? (p.dive > 0 ? 25 : 16) : 15; if (d > r || B.z > 37 || B.tried.has(p)) continue;
        if (B.last.t === p.t && !B.shot && B.to !== p && sp > 90) continue;
        B.tried.add(p);
        if (B.shot) {
          if (B.sp ? rnd() > .4 : rnd() > .925 + p.def * .0007 - Math.max(0, sp - 440) * .0008 - (d > 20 ? .1 : 0)) { if (B.sp) p.stun = .8; continue; } B.sp = null;
          this.st.cadres[B.last.t]++; p.s.arr++; this.plus(B.last.t ? 5 : 4); const sh = B.last; this.on("arret", { p, sh });
          if (sp > 400 && rnd() < .62) {
            const wide = Math.abs(B.x - CX) > 36 && rnd() < .65, s = Math.sign(wide ? B.x - CX : B.x - p.x) || 1, away = p.t ? 1 : -1;
            Object.assign(B, { vx: s * (wide ? 290 : rnd(90, 190)), vy: away * (wide ? -120 : rnd(40, 130)), vz: rnd(20, 90), shot: false, last: p, prev: null, to: null, np: p, npt: .5 }); this.relais(); return; }
        }
        this.give(p); return;
      }
      if (B.tried.has(p)) continue; if (B.sp) { if (p.t && d < 11 && B.z < 30) { B.tried.add(p); p.stun = .7; } continue; } /* rien n'arrête un tir spécial, sauf le gardien */
      const dg = Math.abs(p.y - this.goalY(p.t));
      /* reprise de volée ou de la tête */
      if (d < 16 && B.z < 34 && dg < 190 && p.t === B.last.t && p !== B.last) {
        if (p === this.ctrl && !this.auto && !p.t && (this.buf > 0 || this.charge > 0)) { const pw = this.buf > 0 ? this.bufP : cl(this.charge, .2, .8); this.buf = 0; this.charge = 0; B.last === p || (B.prev = B.last); this.on("reprise", p); this.shootHuman(p, pw); return; }
        if ((p.t || this.auto) && B.z > 9 && dg < 120 && rnd() < .6) { this.on("reprise", p); this.shootAI(p); return; }
      }
      if (d > (B.to === p ? 13 : p === this.ctrl && !this.auto ? 13 : 10.5) || B.z > 17) continue;
      if (B.shot || sp > 335 && B.to !== p) {
        B.tried.add(p); if (p.t === B.last.t && B.shot || rnd() < .5) continue;
        const s = rnd(-1, 1); B.vx = B.vx * .25 + s * 90; B.vy *= rnd() < .4 ? .45 : -.22; B.vz = rnd(30, 110); B.sh = B.shot ? B.last : null; B.shot = false; B.last = p; B.to = null; this.on("contre", p); this.relais(); return;
      }
      if (p.t !== B.last.t && sp > 190 && rnd() < (p.t ? .45 : p === this.ctrl ? .15 : .35)) { B.tried.add(p); continue; }
      if (p.t !== B.last.t) { p.s.tac++; if (B.to) this.on("intercept", p); }
      this.give(p); return;
    }
  }
  moveBall(dt) {
    const B = this.B, o = B.o;
    if (o) {
      const r = 8.5 + Math.abs(Math.sin(o.ph)) * Math.min(3.5, hyp(o.vx, o.vy) * .03), k = Math.min(1, dt * 22), ox = B.x, oy = B.y;
      const dos = Math.max(0, -o.fy); /* de dos, le ballon passe sur le côté pour rester visible */
      if (Math.abs(o.fx) > .3) o.cote = Math.sign(o.fx);
      B.x += (o.x + o.fx * r + (o.cote || 1) * dos * 6 - B.x) * k + o.vx * dt * .5; B.y += (o.y + (o.fy > 0 ? o.fy * r : 1 - (r - 8.5) * dos) - B.y) * k + o.vy * dt * .5; B.x = cl(B.x, 2, W - 2);
      B.vx = (B.x - ox) / dt; B.vy = (B.y - oy) / dt; B.rot += hyp(B.x - ox, B.y - oy) * .25; B.z = o.role === "G" ? 14 : 0;
      if (Math.abs(B.x - CX) < GW - 4 && o.role !== "G") { if (o.y < 5 && !o.t || B.y > H && o.t) return this.goal(o.t); }
      B.y = cl(B.y, 1, H - 1); return;
    }
    const py = B.y, pz = B.z, px = B.x, f = B.z > .5 ? .15 : .9;
    if (B.sp) this.volSpecial(dt); else {
    B.vx -= B.vx * f * dt; B.vy -= B.vy * f * dt; B.x += B.vx * dt; B.y += B.vy * dt; B.rot += hyp(B.vx, B.vy) * dt * .25;
    B.vz -= G * dt; B.z += B.vz * dt; if (B.z <= 0) { B.z = 0; if (B.vz < -45) { B.vz *= -.52; B.vx *= .86; B.vy *= .86; this.on("rebond"); } else B.vz = 0; }
    }
    if (this.state === "goal") { const s = this.goalBy ? 1 : -1, e = this.goalBy ? H : 0; if ((B.y - e) * s > 20) { B.y = e + 20 * s; B.vy *= -.08; B.vx *= .3; } if (Math.abs(B.x - CX) > GW - 4) { B.x = cl(B.x, CX - GW + 4, CX + GW - 4); B.vx *= -.2; } if (B.z > GH - 5) { B.z = GH - 5; B.vz = -20; } return; }
    if (this.state !== "play") return;
    for (const t of [0, 1]) {
      const e = this.goalY(t); if (!((py - e) * (B.y - e) <= 0 && py !== e && (t ? B.y >= e : B.y <= e))) continue;
      const k = (e - py) / ((B.y - py) || 1), x = px + (B.x - px) * k, z = pz + (B.z - pz) * k, a = Math.abs(x - CX);
      if (z < GH + 3 && Math.abs(a - GW) < 3.4 || a < GW && Math.abs(z - GH) < 3) {
        this.on("poteau"); B.y = e + (t ? -2 : 2); B.vy *= -.5; B.vx = B.vx * .6 + (a > GW - 4 ? Math.sign(x - CX) * -20 : 0); if (a < GW - 4) B.vz = -40; B.sp = null; B.shot = false; B.tried.clear(); return;
      }
      if (a < GW && z < GH) { return this.goal(t); }
      if (B.shot) this.on("dehors", B.last);
      const def = 1 - t; if (B.last.t === t) return this.out("six", def, CX + (x > CX ? 30 : -30), e + (t ? -28 : 28));
      return this.out("corner", t, x > CX ? W - 5 : 5, e + (t ? -5 : 5));
    }
    if (B.x < 0 || B.x > W) this.out("touche", 1 - B.last.t, B.x < 0 ? 5 : W - 5, cl(B.y, 12, H - 12));
  }
  out(type, t, x, y) {
    this.state = "out"; this.tm = type === "corner" ? 1.7 : 1; this.outType = type; this.B.shot = false; this.B.sp = null; this.B.to = null; this.charge = 0; this.buf = 0;
    Object.assign(this.B, { x, y, z: 0, vx: 0, vy: 0, vz: 0, last: this.team(t)[1], prev: null });
    this.taker = type === "six" ? this.team(t)[0] : this.team(t).filter(p => p.role !== "G" && (type !== "corner" || p.role !== "A" || true)).sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y))[0];
    this.corner = type === "corner" ? t : null; this.on(type, { t });
  }
  restart() {
    const p = this.taker, B = this.B, cx = CX - B.x, cy = H / 2 - B.y, n = hyp(cx, cy) || 1;
    p.x = B.x - cx / n * 4; p.y = B.y - cy / n * 4; p.x = cl(p.x, 5, W - 5); p.y = cl(p.y, 5, H - 5); p.vx = p.vy = p.stun = p.slide = 0; p.fx = cx / n; p.fy = cy / n;
    if (this.outType === "corner") { p.fx = Math.sign(cx); p.fy = 0; }
    this.state = "play"; const c = this.corner; this.give(p); this.corner = c; this.prot = this.outType === "corner" ? 6 : 1.1;
  }
  goal(t) {
    const B = this.B, viaTir = B.shot || B.sh, last = B.o ? B.o : B.last && B.last.t !== t && B.sh && B.sh.t === t ? B.sh : B.last; let own = last && last.t !== t, sc = own ? last : B.o || last, as = !own && B.prev && B.prev !== sc && B.prev.t === t ? B.prev : null;
    this.score[t]++; B.sp = null; this.state = "goal"; this.goalBy = t; this.tm = 3.4; this.corner = null; this.charge = 0; B.o = null; B.vy = B.vy || (t ? 80 : -80); B.shot = false;
    if (!own) { sc.s.but++; if (as) as.s.pd++; if (!viaTir) this.st.tirs[t]++; } this.st.cadres[t]++;
    this.scorer = own ? null : sc; const b = { t, nom: sc.nom, n: sc.n, own, pd: as && as.nom, m: Math.min(90, Math.floor(this.clock) + 1) }; this.buts.push(b); this.on("but", b);
  }
  celebrate(p, dt) {
    let tx = 0, ty = 0; if (p.t === this.goalBy && this.scorer && p.role !== "G") { const s = this.scorer, c = p === s ? [s.x > CX ? W - 26 : 26, this.goalY(s.t) + (s.t ? -40 : 40)] : [s.x + (p.i % 3 - 1) * 17, s.y + (p.i > 3 ? 15 : -14)], d = hyp(c[0] - p.x, c[1] - p.y); if (d > 6) { tx = (c[0] - p.x) / d * 105; ty = (c[1] - p.y) / d * 105; } p.joy = 1; }
    p.vx += (tx - p.vx) * dt * 6; p.vy += (ty - p.vy) * dt * 6; p.x += p.vx * dt; p.y += p.vy * dt; const s = hyp(p.vx, p.vy); p.ph += s * dt * .17; p.slide = 0; p.dive = 0; p.stun = 0; p.debout = 0;
    if (s > 16) { p.fx = p.vx / s; p.fy = p.vy / s; } else if (p.joy) { p.fx = 0; p.fy = 1; } if (this.tm <= dt) p.joy = 0;
  }
  endHalf() { this.charge = 0; if (this.half === 1) { this.clock = 45; this.state = "half"; this.on("mi-temps"); } else { this.clock = 90; this.state = "end"; this.on("fin"); } }
  second() { this.half = 2; this.clock = 45; this.kickoff(1); }
  /* Notes sur 10, dans l'esprit MPG */
  notes(t) {
    const enc = this.score[1 - t], dif = this.score[t] - enc;
    return this.team(t).map(p => {
      const s = p.s; let n = 5 + cl(dif, -3, 3) * .25 + s.but * 1.3 + s.pd * .8 + s.tac * .12 + Math.min(s.pas, 20) * .03 - s.per * .06 + (s.tir - s.but) * .04;
      if (p.role === "G") n = 5.2 + s.arr * .45 - enc * .4 + cl(dif, -3, 3) * .2 + (enc ? 0 : 1.2); if (p.role === "D") n += enc ? -enc * .2 : .9;
      return { ...s, nom: p.nom, n: p.n, role: p.role, note: Math.round(cl(n, 2, 10) * 2) / 2 };
    });
  }
}
if (typeof module !== "undefined") module.exports = { Match, W, H };
