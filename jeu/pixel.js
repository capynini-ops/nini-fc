/* Rendu du match en pixel art. Tout est dessiné dans une petite image, agrandie ensuite sans lissage.
   Les joueurs viennent de la fonction joueur() de jeu.js, réduits case par case puis gardés en mémoire. */
const Px = {
  K: 1, P: 2, lo: null, c: null, spr: new Map(), fond: null, foule: [], im: {}, neufs: 0,
  neuve(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return [c, c.getContext("2d", { willReadFrequently: true })]; },
  taille(neuf) { /* P : pixels de l'écran par gros pixel ; K : gros pixels par unité du terrain */
    const P = Math.max(1, Math.round(1.7 * V.d)), K = V.s * V.d / P, w = Math.ceil(V.w * V.d / P), h = Math.ceil(V.h * V.d / P);
    this.P = P; if (!this.lo || this.lo.width !== w || this.lo.height !== h) { this.lo = document.createElement("canvas"); this.lo.width = w; this.lo.height = h; this.c = this.lo.getContext("2d"); }
    if (neuf || K !== this.K) { this.K = K; this.spr.clear(); this.decor(); }
  },
  /* lettres de 5 x 7 pour les panneaux et le tifo */
  ABC: { "A": "01110 10001 10001 11111 10001 10001 10001", "B": "11110 10001 10001 11110 10001 10001 11110", "C": "01110 10001 10000 10000 10000 10001 01110", "D": "11110 10001 10001 10001 10001 10001 11110", "E": "11111 10000 10000 11110 10000 10000 11111", "F": "11111 10000 10000 11110 10000 10000 10000", "G": "01110 10001 10000 10111 10001 10001 01110", "H": "10001 10001 10001 11111 10001 10001 10001", "I": "1 1 1 1 1 1 1", "J": "00111 00001 00001 00001 00001 10001 01110", "K": "10001 10010 10100 11000 10100 10010 10001", "L": "10000 10000 10000 10000 10000 10000 11111", "M": "10001 11011 10101 10101 10001 10001 10001", "N": "10001 11001 11001 10101 10011 10011 10001", "O": "01110 10001 10001 10001 10001 10001 01110", "P": "11110 10001 10001 11110 10000 10000 10000", "Q": "01110 10001 10001 10001 10101 10010 01101", "R": "11110 10001 10001 11110 10100 10010 10001", "S": "01111 10000 10000 01110 00001 00001 11110", "T": "11111 00100 00100 00100 00100 00100 00100", "U": "10001 10001 10001 10001 10001 10001 01110", "V": "10001 10001 10001 10001 01010 01010 00100", "W": "10001 10001 10001 10101 10101 11011 10001", "X": "10001 10001 01010 00100 01010 10001 10001", "Y": "10001 10001 01010 00100 00100 00100 00100", "Z": "11111 00001 00010 00100 01000 10000 11111", ".": "0 0 0 0 0 0 1", " ": "00 00 00 00 00 00 00" },
  large(t) { return [...t].reduce((a, l) => a + (l === " " ? 3 : l === "É" ? 6 : (this.ABC[l] || "0 ").indexOf(" ") + 1), -1); },
  texte(c, t, x, y, col, z = 1) { c.fillStyle = col; for (const l of t) { if (l === " ") { x += 3 * z; continue; } if (l === "É") { this.texte(c, "E", x, y, col, z); c.fillRect(x + 2 * z, y - 2 * z, 2 * z, z); x += 6 * z; continue; } const g = (this.ABC[l] || this.ABC["."]).split(" "); g.forEach((r, i) => [...r].forEach((b, j) => b === "1" && c.fillRect(x + j * z, y + i * z, z, z))); x += (g[0].length + 1) * z; } },
  BAYER: [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5],

  /* ---------- Décor : pelouse, panneaux, public ---------- */
  decor() {
    const K = this.K, X = V.mx, w = (W + 2 * X) * K, h = (H + MT + MB) * K, [f, c] = this.neuve(w, h), x = a => Math.round((a + X) * K), y = b => Math.round((b + MT) * K), p = (a, b, l, m, col) => { c.fillStyle = col; c.fillRect(a, b, l, m); }, bloc = (a, b, a2, b2, col) => p(x(a), y(b), x(a2) - x(a), y(b2) - y(b), col);
    p(0, 0, f.width, f.height, "#0a1a42"); for (let i = 0; i < f.height; i += 9) p(0, i, f.width, 4, "#0d2256");
    /* pelouse : bandes, bord tramé, brins, lumière des projecteurs */
    const V1 = "#2f9148", V2 = "#28803d"; for (let i = -1; i <= 12; i++) { const a = i < 0 ? -44 : H / 12 * i, b = i > 11 ? H + 44 : i < 0 ? 0 : H / 12 * (i + 1); bloc(-34, a, W + 34, b, i % 2 ? V1 : V2); if (i < 12) for (let q = x(-34) + (i & 1); q < x(W + 34); q += 2) p(q, y(b) - 1, 1, 1, i % 2 ? V2 : V1); }
    for (let i = 0; i < 1500; i++) p(Math.floor(rnd(x(-34), x(W + 34))), Math.floor(rnd(y(-44), y(H + 44))), 1, 2, i % 3 ? "#267a39" : "#3da657");
    for (const [a, b] of [[0, 0], [W, 0], [0, H], [W, H]]) { const R = 210 * K; for (let i = -R; i < R; i++) for (let q = -R; q < R; q++) { const u = x(a) + Math.round(q), v = y(b) + Math.round(i), k = 1 - hyp(q, i) / R; if (k <= 0 || u < x(-34) || u >= x(W + 34) || v < y(-44) || v >= y(H + 44)) continue; if (k * 9 > this.BAYER[(v & 3) * 4 + (u & 3)] + 1) p(u, v, 1, 1, "rgba(190,240,200,.13)"); } }
    /* lignes */
    const L = "#e9f7ea", e = Math.max(1, Math.round(1.9 * K)), lh = (a, a2, b) => p(x(a), y(b), x(a2) - x(a) + e, e, L), lv = (a, b, b2) => p(x(a), y(Math.min(b, b2)), e, Math.abs(y(b2) - y(b)) + e, L), arc = (a, b, r, u, v) => { for (let t = u; t < v; t += .5 / (r * K)) p(Math.round((a + X + Math.cos(t) * r) * K), Math.round((b + MT + Math.sin(t) * r) * K), e, e, L); };
    lh(0, W, 0); lh(0, W, H); lh(0, W, H / 2); lv(0, 0, H); lv(W, 0, H); arc(CX, H / 2, 58, 0, 6.29); p(x(CX) - 1, y(H / 2) - 1, 4, 4, L);
    for (const t of [0, 1]) { const b = t ? H : 0, q = t ? -1 : 1; for (const [l, m] of [[128, 104], [78, 40]]) { lv(CX - l, b, b + q * m); lv(CX + l, b, b + q * m); lh(CX - l, CX + l, b + q * m); } p(x(CX), y(b + q * 76), 3, 3, L); arc(CX, b + q * 76, 52, t ? Math.PI * 1.19 : Math.PI * .19, t ? Math.PI * 1.81 : Math.PI * .81); arc(0, b, 9, t ? -1.57 : 0, t ? 0 : 1.57); arc(W, b, 9, t ? 3.14 : 1.57, t ? 4.71 : 3.14); }
    /* panneaux */
    const hote = info.dom ? "Nini FC" : info.adv, cc = CLUBS[hote].c, TX = info.dom ? ["NINI FC", "GOOGLE IZY PARK", "NOTRE IDENTITÉ. NOTRE FORCE."] : [hote.toUpperCase(), "MILLONARIOS GORDOS", hote.toUpperCase()], ph = Math.round(15 * K), pan = L => { /* bandeau de longueur L, panneaux à la taille de leur texte */
      const [o, q] = this.neuve(L, ph); for (let i = 0, a = -20; a < L; i++) { const t = sans(TX[i % 3]), l = this.large(t) + 16; q.fillStyle = i % 2 ? "#0b1f4d" : "#2350d8"; q.fillRect(a, 0, l, ph); q.fillStyle = i % 2 ? "#173474" : "#3f74ff"; q.fillRect(a, 0, l, 1); this.texte(q, t, a + 8, Math.max(2, ph - 7 >> 1), "#fff"); a += l; } return o; }, sans = t => t.normalize("NFD").replace(/E\u0301/g, "É").replace(/[\u0300-\u036f]/g, "");
    const lx = x(W + 34) - x(-34), a = pan(lx); c.drawImage(a, x(-34), y(-44) - ph); c.drawImage(a, x(-34), y(H + 44)); const sl = (y(H + 44) - y(-44)) / 6, b2 = pan(sl * 6); c.imageSmoothingEnabled = false;
    c.save(); c.translate(x(-48), y(H / 2) + 3 * sl); c.rotate(-Math.PI / 2); c.drawImage(b2, 0, 0); c.restore(); c.save(); c.translate(x(W + 34) + ph, y(H / 2) - 3 * sl); c.rotate(Math.PI / 2); c.drawImage(b2, 0, 0); c.restore();
    this.fond = f;
    /* public : têtes et épaules sur deux calques qui sautent en décalé */
    const parc = (u, v) => !info.dom && (u > 300 && v < -62 || u > W && v < 150); poseDrapeaux(parc);
    const N = ["#10286a", "#0b1f4d", "#1a3a94", "#2350d8", "#16307a", "#dfe7ff"], tons = info.dom ? [...N, "#23305c"] : [cc[0], cc[1], cc[0], cc[1], "#23305c", "#3a4257", "#c9cede"], [, tq] = this.neuve(440, 110); { const t = sans(info.dom ? "NINI FC" : hote.toUpperCase()), z = Math.min(12, Math.floor(430 / this.large(t))); this.texte(tq, t, 220 - this.large(t) * z / 2, 100 - 7 * z, "#fff", z); } const tf = tq.getImageData(0, 0, 440, 110).data;
    this.foule = [this.neuve(w, h), this.neuve(w, h)]; const cx = 6, cy = 7;
    for (let q = 3, l = 0; q < f.height; q += cy, l++) for (let u = l % 2 ? 3 : 0; u < f.width; u += cx) {
      const wx = u / K - X, wy = q / K - MT; if (wx > -55 && wx < W + 50 && wy > -68 && wy < H + 66 || rnd() < .04) continue; const zone = wy < -62 && wy > -182 && wx > -10 && wx < W + 10, i = Math.floor(wx + 4), v = Math.floor(wy + 180), blanc = i >= 0 && i < 440 && v >= 0 && v < 110 && tf[(v * 440 + i) * 4 + 3] > 120, g = this.foule[rnd() < .5 ? 0 : 1][1], r = (a, b, l, m, col) => { g.fillStyle = col; g.fillRect(a, b, l, m); };
      r(u, q + 1, 5, 4, blanc ? "#ffffff" : zone && info.dom ? "#0c2055" : parc(wx, wy) ? N[Math.floor(rnd(6))] : zone ? "#1a2036" : tons[Math.floor(rnd(tons.length))]); r(u + 1, q - 2, 3, 3, blanc ? "#eef2ff" : PEAU[Math.floor(rnd() ** 1.6 * 4)]); if (!blanc) r(u + 1, q - 3, 3, 2, ["#2a1c14", "#17110d", "#5b3b22"][Math.floor(rnd(3))]);
    }
    this.objets();
  },
  /* écusson miniature 9 x 12, comme sur les bannières de l'accueil */
  ecu(c, x, y, col) { c.fillStyle = col; for (let i = 0; i < 9; i++) { const h = Math.round(Math.abs(i - 4) * .5), b = 11 - Math.round(Math.abs(i - 4) * .75); c.fillRect(x + i, y + h, 1, 1); c.fillRect(x + i, y + b, 1, 1); if (i === 0 || i === 8) c.fillRect(x + i, y + h, 1, b - h); if (i === 2 || i === 4 || i === 6) c.fillRect(x + i, y + h + 2, 1, b - h - 3); } },
  /* drapeaux, filets, anneaux, ballon */
  objets() {
    const K = this.K, im = this.im = {}; im.drap = [["#0b1f4d", "#2350d8", "#ffffff"], ["#ffffff", "#2350d8", "#0b1f4d"], ["#2350d8", "#0b1f4d", "#ffffff"]].map(([f, b, e], i) => { const [o, c] = this.neuve(27, 18); c.fillStyle = f; c.fillRect(0, 0, 27, 18); c.fillStyle = b; if (i === 0) { c.fillRect(0, 0, 27, 2); c.fillRect(0, 16, 27, 2); } else { c.fillRect(0, 0, i === 2 ? 5 : 2, 18); c.fillRect(i === 2 ? 22 : 25, 0, 5, 18); } this.ecu(c, 9, 3, e); return o; });
    const gw = Math.round(2 * GW * K), filet = (h, a) => { const [o, c] = this.neuve(gw, h); for (let y = 0; y < h; y++) for (let x = 0; x < gw; x++) if ((x + y) % 5 === 0 || (x - y + 500) % 5 === 0) { c.fillStyle = `rgba(255,255,255,${a})`; c.fillRect(x, y, 1, 1); } return o; };
    const hh = Math.round((GH + 14) * K), [o, c] = this.neuve(gw, hh); c.fillStyle = "rgba(10,26,66,.4)"; c.fillRect(0, 0, gw, hh); c.drawImage(filet(hh, .42), 0, 0); im.haut = o; im.bas = filet(Math.round((GH + 22) * K), .4);
    const anneau = (col, tiret) => { const rx = Math.round(13 * K), ry = Math.max(3, Math.round(6 * K)), [o, c] = this.neuve(rx * 2 + 2, ry * 2 + 2); c.fillStyle = col; const n = 72; for (let i = 0; i < n; i++) if (!tiret || i % 12 < 7) c.fillRect(Math.round(rx + Math.cos(i / n * 6.283) * rx), Math.round(ry + Math.sin(i / n * 6.283) * ry), tiret ? 1 : 2, 1); return o; }; im.moi = anneau("#ffd23d"); im.vise = anneau("#ffffff", true);
    im.balle = [0, 1, 2, 3].map(t => { const n = Math.max(6, Math.round(9.4 * K)), [o, c] = this.neuve(n, n), r = n / 2; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = hyp(x + .5 - r, y + .5 - r); if (d > r) continue; c.fillStyle = d > r - 1 ? "#14204a" : "#ffffff"; c.fillRect(x, y, 1, 1); } c.fillStyle = "#14204a"; const q = Math.round(r); [[[0, 0]], [[-1, -1], [1, 1]], [[0, -1], [0, 1]], [[1, -1], [-1, 1]]][t].forEach(([a, b]) => c.fillRect(q - 1 + a, q - 1 + b, t ? 1 : 2, t ? 1 : 2)); return o; });
    const cs = V.d / this.P, disque = (r, f, b) => { const n = r * 2 + 1, [o, c] = this.neuve(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = hyp(x - r, y - r); if (d > r + .3) continue; c.fillStyle = d > r - 1.7 ? b : f; c.fillRect(x, y, 1, 1); } return o; }; im.stick = disque(Math.round(52 * cs), "rgba(5,15,42,.42)", "rgba(211,225,255,.9)"); im.pouce = disque(Math.round(22 * cs), "#ffffff", "#8fb0ff");
  },

  /* ---------- Joueurs ---------- */
  CH: ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001010010010", "111101111101111", "111101111001111"],
  sprite(p, k, look) {
    const sol = p.slide > 0 ? "g" : p.dive > 0 ? "p" : "", v = hyp(p.vx, p.vy), joie = p.joy && v < 16, dir = Math.round(Math.atan2(p.fy, p.fx) / (Math.PI / 4)) & 7, ph = v < 16 ? 8 : Math.floor(((p.ph / 6.2832) % 1 + 1) % 1 * 8), id = p.t * 7 + p.i, cle = sol ? `${id}${sol}${(p.sx || .01) > 0 ? 1 : 0}` : joie ? `${id}j` : `${id}_${dir}_${ph}`;
    let s = this.spr.get(cle); if (s) return s; if (this.neufs > 5 && !sol && !joie) { s = this.spr.get(`${id}_${dir}_8`) || this.spr.get(`${id}_${dir}_0`) || p.dern; if (s) return s; } this.neufs++;
    const K = this.K * 1.1, S = 4, w = Math.ceil((sol ? 100 : 46) * K) + 2, h = Math.ceil((sol ? 62 : 62) * K) + 2, ox = Math.round(w / 2), oy = h - Math.round((sol ? 16 : 5) * K) - 1, [g, x] = this.neuve(w * S, h * S), a = dir * Math.PI / 4;
    x.scale(S * K, S * K); x.translate(ox / K, oy / K); const f = { x: 0, y: 0, t: p.t, i: p.i, n: p.n, px: 1, fx: sol ? p.fx : joie ? 0 : Math.cos(a), fy: sol ? p.fy : joie ? 1 : Math.sin(a), ph: ph * Math.PI / 4 + .2, vx: ph < 8 ? 80 : 0, vy: 0, slide: sol === "g" ? 1 : 0, dive: sol === "p" ? 1 : 0, sx: p.sx, joy: joie };
    joueur(x, f, k, look); x.setTransform(1, 0, 0, 1, 0, 0); const d = x.getImageData(0, 0, w * S, h * S).data, [o, c] = this.neuve(w, h), r = c.createImageData(w, h), D = r.data, vu = new Map();
    for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) { vu.clear(); let b = -1, m = 0, vide = 0; for (let e = 0; e < S; e++) for (let u = 0; u < S; u++) { const q = ((i * S + e) * w * S + j * S + u) * 4; if (d[q + 3] < 110) { vide++; continue; } const t = d[q] >> 4 << 8 | d[q + 1] >> 4 << 4 | d[q + 2] >> 4, n = (vu.get(t) || 0) + 1; vu.set(t, n); if (n > m) { m = n; b = q; } } if (vide < S * S * .56 && b >= 0) { const t = (i * w + j) * 4; D[t] = d[b]; D[t + 1] = d[b + 1]; D[t + 2] = d[b + 2]; D[t + 3] = 255; } }
    /* contour sombre */
    const plein = (i, j) => i >= 0 && j >= 0 && i < h && j < w && D[(i * w + j) * 4 + 3] === 255, bord = []; for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) if (!plein(i, j) && (plein(i - 1, j) || plein(i + 1, j) || plein(i, j - 1) || plein(i, j + 1))) bord.push((i * w + j) * 4); for (const t of bord) { D[t] = 8; D[t + 1] = 26; D[t + 2] = 44; D[t + 3] = 254; }
    c.putImageData(r, 0, 0);
    if (!sol) {
      const q = (a, b, l, m, col) => { c.fillStyle = col; c.fillRect(a, b, l, m); };
      if (f.fy < .35) { /* numéro en chiffres de 3 x 5 */ const t = String(p.n), l = t.length * 4 - 1, y = Math.round(oy - 25.5 * K), x0 = Math.round(ox - l / 2); if (k.k === "raies" && k.fam !== "bleu") q(x0 - 2, y - 1, l + 4, 7, k.a); else if (k.k !== "uni" && k.k !== "manches") q(x0 - 1, y, l + 2, 5, k.a); [...t].forEach((n, i) => [...this.CH[+n]].forEach((b, e) => b === "1" && q(x0 + i * 4 + e % 3, y + Math.floor(e / 3), 1, 1, k.num))); }
      if (f.fy > -.35) { /* yeux */ const y = Math.round(oy - 35 * K), e = ox + f.fx * 3.6 * K, m = Math.max(1.2, 2.2 * K), cote = Math.abs(f.fx) > .55; for (const s of cote ? [Math.sign(f.fx) * .5] : [-1, 1]) q(Math.floor(e + s * m), y, 1, 2, "#17110e"); }
    }
    o.ox = ox; o.oy = oy; this.spr.set(cle, o); return p.dern = o;
  }
};

function dessinePx(dt) {
  const c = Px.c, { vw, vh, mx, w, h, d } = V, B = M.B, K = Px.K, P = Px.P, im = Px.im, LW = Px.lo.width, LH = Px.lo.height; Px.neufs = 0; c.imageSmoothingEnabled = false;
  const k = 1 - Math.exp(-dt * 4.5), fx = B.x + B.vx * .1 * (B.sp ? 0 : 1), fy = B.y + (B.sp ? 0 : B.vy * .12) - 18; cam.x += (fx - cam.x) * k; cam.y += (fy - cam.y) * k;
  const x0 = Math.round((vw >= W + 2 * mx - 30 ? CX - vw / 2 : cl(cam.x - vw / 2, -96, W + 96 - vw)) * K), y0 = Math.round(cl(cam.y - vh * .43, -178, Math.max(-150, H + 215 - vh)) * K), X = a => Math.round(a * K) - x0, Y = a => Math.round(a * K) - y0, p = (a, b, l, m, col) => { c.fillStyle = col; c.fillRect(a, b, l, m); };
  const t = performance.now() / 1000, dx = -Math.round(mx * K) - x0, dy = -Math.round(MT * K) - y0; c.drawImage(Px.fond, dx, dy); Px.foule.forEach((f, i) => c.drawImage(f[0], dx, dy - Math.round(calme ? 0 : Math.abs(Math.sin(t * 7 + i * 1.6)) * exc * 4)));
  if (exc > .5 && !calme) for (let i = 0; i < 5; i++) { const a = X(rnd(-mx, W + mx)), b = Y(rnd() < .6 ? rnd(-MT, -70) : rnd(H + 70, H + MB)); p(a - 1, b, 3, 1, "#fff"); p(a, b - 1, 1, 3, "#fff"); }
  /* drapeaux, qui ondulent colonne par colonne */
  const tf = calme ? 0 : t, m = 1 + exc * 1.3; for (const f of drap) { const a = X(f.x), b = Y(f.y); if (a > LW + 4 || a < -34 || b < 0 || b - 32 > LH) continue; p(a, b - 30, 1, 30, "#d5dae8"); for (let i = 0; i < 27; i += 3) { const u = tf * 5.5 * f.v + f.ph - i * .24, o = Math.round(Math.sin(u) * i / 27 * 2.4 * m); c.drawImage(im.drap[f.k], i, 0, 3, 18, a + 1 + i, b - 30 + o, 3, 18); if (Math.cos(u) > .3) p(a + 1 + i, b - 30 + o, 3, 18, "rgba(5,15,42,.16)"); } }
  for (const [a, b] of [[0, 0], [W, 0], [0, H], [W, H]]) { const u = X(a), v = Y(b); p(u, v - 14, 1, 15, "#f2f5ff"); const col = info.dom ? "#2350d8" : CLUBS[info.adv].c[1], o = Math.sin(tf * 5 + a) > 0 ? 1 : 0; for (let i = 0; i < 6; i++) p(u + 1 + i, v - 14 + Math.floor(i / 2) + (i > 2 ? o : 0), 1, 6 - i, col); }
  /* cages */
  const gl = X(CX - GW), gr = X(CX + GW), ph = Math.round(GH * K), pot = (b, q) => { p(gl - 1, b - ph, 2, ph + 1, q); p(gr - 1, b - ph, 2, ph + 1, q); p(gl - 1, b - ph - 1, gr - gl + 2, 2, "#fff"); }, zero = Y(0), bas = Y(H); c.drawImage(im.haut, gl, zero - im.haut.height); pot(bas, "#dfe6f5");
  const u = M.ctrl, o = M.owns() ? B.o : null, an = (i, q) => c.drawImage(i, X(q.x) - (i.width >> 1), Y(q.y) - (i.height >> 1)); if (M.state !== "goal" && u) an(im.moi, u); if (vise && (o || vise !== u)) an(im.vise, vise);
  if (u && M.flash > 0) { const g = 1 + M.flash * 2.6, rx = 13 * K * g, ry = 6 * K * g; for (let i = 0; i < 40; i++) p(X(u.x) + Math.round(Math.cos(i / 40 * 6.283) * rx), Y(u.y) + Math.round(Math.sin(i / 40 * 6.283) * ry), 2, 1, "#ffd23d"); }
  /* traînée */
  if (B.shot || M.state === "goal" && hyp(B.vx, B.vy) > 150) trace.push([B.x, B.y - B.z - 4, !!B.sp]); else if (trace.length) trace.shift(); if (trace.length > (B.sp ? 22 : 12)) trace.shift();
  trace.forEach(([a, b, s], i) => { const n = s ? 1 + Math.round(i / 5) : 1 + (i > 7), q = s ? ["#2350d8", "#3f74ff", "#ffd23d", "#fff3c9"][Math.min(3, Math.floor(i / 6))] : `rgba(255,255,255,${.15 + i / 24})`; p(X(a) - (n >> 1), Y(b) - (n >> 1), n, n, q); if (s && i % 3 === 0) p(X(a) + Math.round(rnd(-5, 5)), Y(b) + Math.round(rnd(-5, 5)), 1, 1, "#ffd23d"); });
  const om = (a, b, l) => { p(a - l, b, l * 2, 1, "rgba(5,20,20,.38)"); p(a - l + 2, b - 1, l * 2 - 4, 3, "rgba(5,20,20,.38)"); }; om(X(B.x + B.z * .15), Y(B.y), 3);
  let av = false; const devant = () => { pot(zero, "#dfe6f5"); av = true; };
  for (const e of [...M.P, B].sort((a, b) => a.y - b.y)) {
    if (!av && e.y >= 0) devant(); if (e === B) { const i = im.balle[Math.floor(B.rot * .9) & 3], n = i.width; if (B.sp) { p(X(B.x) - n, Y(B.y - B.z) - n, n * 2, n + 2, "rgba(255,210,61,.35)"); } c.drawImage(i, X(B.x) - (n >> 1), Y(B.y - B.z) - n + 1); continue; }
    const a = X(e.x), b = Y(e.y); if (a < -40 || a > LW + 40 || b < -10 || b > LH + 60) continue; const s = Px.sprite(e, e.i ? kits[e.t] : e.t ? KITS.gardienAdv : KITS.gardien, looks[e.t][e.i]); om(a + 1, b, e.slide > 0 || e.dive > 0 ? 11 : 6); const saut = e.joy && hyp(e.vx, e.vy) < 16 && !calme ? Math.round(Math.abs(Math.sin(t * 9 + e.i)) * 5) : 0; c.drawImage(s, a - s.ox, b - s.oy - saut);
    if (e.debout > 0) for (let i = -2; i < 3; i++) { const g = Math.atan2(e.sy, e.sx) + i * .38; p(a + Math.round(Math.cos(g) * 11), b - 3 + Math.round(Math.sin(g) * 7), 2, 1, "#ffffff"); }
    if (e.stun > .2 && e.slide <= 0) for (let i = 0; i < 3; i++) p(a + Math.round(Math.cos(t * 8 + i * 2.1) * 6), b - Math.round(46 * K) + Math.round(Math.sin(t * 8 + i * 2.1) * 2), 1, 1, "#ffd23d");
  }
  if (!av) devant(); c.drawImage(im.bas, gl, bas - ph); p(gl - 1, bas - ph - 1, gr - gl + 2, 2, "#fff");
  if (u && M.state !== "goal") { const a = X(u.x), b = Y(u.y) - Math.round(62 * K) - (M.flash > 0 ? Math.round(M.flash * 14) : 0); for (let i = 0; i < 4; i++) p(a - 3 + i, b + i, 7 - i * 2, 1, "#ffd23d"); if (M.charge) { const l = 30; p(a - 16, b - 7, l + 2, 5, "#050f2a"); p(a - 15, b - 6, Math.round(l * M.charge), 3, M.charge > .93 ? "#ff5340" : M.charge > .55 ? "#ffd23d" : "#fff"); } }
  for (const f of conf) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 90 * dt; f.vx *= .985; const q = Math.sin(f.t * f.r) > 0; p(X(f.x), Y(f.y), q ? 3 : 1, q ? 1 : 3, f.c); } conf = conf.filter(f => f.t > 0);
  if (M.cine) p(0, 0, LW, LH, "rgba(5,15,42,.5)");
  /* radar et joystick */
  const cs = d / P, rw = Math.round(54 * cs), rh = Math.round(rw * H / W), rx = LW - rw - Math.round(13 * cs), ry = Math.round(66 * cs); p(rx - 3, ry - 3, rw + 6, rh + 6, "rgba(5,15,42,.72)"); const r = "rgba(143,176,255,.75)"; p(rx, ry, rw, 1, r); p(rx, ry + rh - 1, rw, 1, r); p(rx, ry, 1, rh, r); p(rx + rw - 1, ry, 1, rh, r); p(rx, ry + (rh >> 1), rw, 1, r);
  for (const q of M.P) { const a = rx + Math.round(q.x / W * rw), b = ry + Math.round(q.y / H * rh), n = q === u ? 3 : 2; p(a - 1, b - 1, n, n, q.t ? "#ff8b7a" : q === u ? "#ffd23d" : "#9dbbff"); } p(rx + Math.round(B.x / W * rw) - 1, ry + Math.round(B.y / H * rh) - 1, 2, 2, "#fff");
  if (joy || !fin) { const q = joy || { x: 82, y: h - Math.max(100, h * .03 + 78), dx: 0, dy: 0 }, a = Math.round(q.x * cs), b = Math.round(q.y * cs); c.globalAlpha = joy ? .95 : .6; c.drawImage(im.stick, a - (im.stick.width >> 1), b - (im.stick.height >> 1)); c.drawImage(im.pouce, a + Math.round(q.dx * cs) - (im.pouce.width >> 1), b + Math.round(q.dy * cs) - (im.pouce.height >> 1)); c.globalAlpha = 1; }
  /* agrandissement, puis nom du joueur en pleine résolution */
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(Px.lo, 0, 0, LW * P, LH * P);
  if (u && M.state !== "goal" && !M.cine) { ctx.font = `400 ${Math.round(22 * d)}px "Jersey 10",${FT}`; ctx.textAlign = "center"; ctx.lineJoin = "miter"; ctx.lineWidth = 4 * d; ctx.strokeStyle = "#0b1f4d"; const a = X(u.x) * P, b = Y(u.y) * P + 24 * d; ctx.strokeText(u.nom, a, b); ctx.fillStyle = "#fff"; ctx.fillText(u.nom, a, b); }
}
