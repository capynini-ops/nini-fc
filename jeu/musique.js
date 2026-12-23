/* Musiques et bruitages 8 bits de Nini FC, le jeu. Compositions originales, calculées par le code :
   deux voix carrées, une basse triangle et un canal de bruit, comme sur une console des années 80. */
const Puce = (() => {
  const SR = 44100, NOM = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = s => { const m = /^([A-G])(#?)(\d)$/.exec(s); return NOM[m[1]] + (m[2] ? 1 : 0) + (+m[3] + 1) * 12; }, hz = n => 440 * 2 ** ((n - 69) / 12);
  const ACC = { "": [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11] };
  const accord = s => { const m = /^([A-G]#?)(.*)$/.exec(s), r = midi(m[1] + "3") % 12; return { r, t: ACC[m[2]].map(i => (r + i) % 12), q: ACC[m[2]] }; };
  const lire = l => l.trim().split(/\s+/).map(x => { const [n, d] = x.split(":"); return [n === "r" ? null : midi(n), +d]; });

  /* ---------- Synthèse ---------- */
  const blep = (t, dt) => t < dt ? (t /= dt, t + t - t * t - 1) : t > 1 - dt ? (t = (t - 1) / dt, t * t + t + t + 1) : 0;
  function carre(o, t0, d, n, { v = .2, duty = .25, pan = 0, vib = 0, chute = 0, rel = .02, dec = 1.6, glisse = 0 } = {}) {
    const a = Math.floor(t0 * SR), N = Math.floor((d + rel) * SR), f0 = hz(n), gl = v * (1 - Math.max(0, pan)), gr = v * (1 + Math.min(0, pan)); let p = 0;
    for (let i = 0; i < N && a + i < o.L.length; i++) {
      if (a + i < 0) continue; const t = i / SR, vb = vib && t > .16 ? Math.sin((t - .16) * 37) * vib * Math.min(1, (t - .16) * 5) : 0, f = f0 * 2 ** ((vb + glisse * t + (chute ? -chute * Math.min(1, t / d) : 0)) / 12), dt = f / SR;
      p += dt; if (p >= 1) p -= 1; let s = (p < duty ? 1 : -1) + blep(p, dt) - blep((p - duty + 1) % 1, dt) - (2 * duty - 1);
      const e = Math.min(1, t / .003) * (.55 + .45 * Math.exp(-t * 9)) * Math.exp(-t * dec * .35) * (t > d ? Math.max(0, 1 - (t - d) / rel) : 1); s *= e; o.L[a + i] += s * gl; o.R[a + i] += s * gr;
    }
  }
  function triangle(o, t0, d, n, v = .19) {
    const a = Math.floor(t0 * SR), N = Math.floor((d + .012) * SR), dt = hz(n) / SR; let p = .25;
    for (let i = 0; i < N && a + i < o.L.length; i++) { p += dt; if (p >= 1) p -= 1; let s = Math.round((4 * Math.abs(p - .5) - 1) * 12) / 12; const t = i / SR; s *= v * Math.min(1, t / .003) * (t > d ? Math.max(0, 1 - (t - d) / .012) : 1); o.L[a + i] += s; o.R[a + i] += s; }
  }
  let graine = 1; const alea = () => { graine = (graine * 16807) % 2147483647; return graine / 1073741823.5 - 1; };
  function bruit(o, t0, d, v, pas = 1, pan = 0) { /* pas : plus il est grand, plus le bruit est grave */
    const a = Math.floor(t0 * SR), N = Math.floor(d * SR); let s = 0, c = 0; for (let i = 0; i < N && a + i < o.L.length; i++) { if (c-- <= 0) { s = alea(); c = pas; } const e = v * (1 - i / N) ** 2.2; o.L[a + i] += s * e * (1 - Math.max(0, pan)); o.R[a + i] += s * e * (1 + Math.min(0, pan)); }
  }
  function grosse(o, t0, v = .27, f1 = 165, f2 = 44, d = .13) { const a = Math.floor(t0 * SR), N = Math.floor(d * SR); let p = 0; for (let i = 0; i < N && a + i < o.L.length; i++) { const k = i / N; p += (f2 + (f1 - f2) * Math.exp(-k * 6)) / SR; const s = Math.sin(p * 6.2832) * v * (1 - k) ** 1.3; o.L[a + i] += s; o.R[a + i] += s; } }
  const caisse = (o, t, v = .3) => { bruit(o, t, .13, v, 2); grosse(o, t, v * .8, 260, 150, .07); };
  const piste = s => ({ L: new Float32Array(Math.ceil(s * SR)), R: new Float32Array(Math.ceil(s * SR)) });

  /* ---------- Séquenceur : chaque section = accords (un par mesure) + chant ---------- */
  function morceau(m, { ton = 0, bpm = m.bpm } = {}) {
    if (m.rendu) return m.rendu();
    const st = 60 / bpm / 4, bars = m.plan.reduce((a, s) => a + m.sections[s].acc.length, 0), o = piste(bars * 16 * st); let b0 = 0; graine = 7;
    m.plan.forEach((nom, si) => {
      const s = m.sections[nom], ac = s.acc.map(accord), T = (b, x) => (b0 + b) * 16 * st + x * st + (m.swing && x % 2 ? st * m.swing : 0);
      /* chant, écho et seconde voix */
      if (s.chant) {
        let x = 0; for (const [n, d] of lire(s.chant.join(" "))) {
          if (n !== null) {
            const b = Math.floor(x / 16), t = T(b, x % 16), L = d * st * (d > 2 ? .92 : .82), c = ac[b]; carre(o, t, L, n + ton, { v: (s.v || .17) * 1.25, duty: s.duty || .25, vib: d >= 4 ? .28 : 0, pan: -.08 });
            carre(o, t + st * 3, L * .8, n + ton, { v: .042, duty: .125, pan: .55 });
            if (s.tierce) { let h = n - 3; while (!c.t.includes(((h % 12) + 12) % 12)) h--; carre(o, t, L, h + ton, { v: .085, duty: .5, pan: .3 }); }
          } x += d;
        } if (x !== ac.length * 16) throw new Error(nom + " : " + x / 16 + " mesures au lieu de " + ac.length);
      }
      ac.forEach((c, b) => {
        const fin = b === ac.length - 1;
        /* arpège */
        if (s.arp) for (let x = 0; x < 16; x++) { if (!s.arp[x % s.arp.length]) continue; const i = [0, 1, 2, 3, 2, 1, 0, 2][x % 8], q = c.q, n = 60 + c.r % 12 + (i < q.length ? q[i] : 12) - (c.r % 12 > 7 ? 12 : 0); carre(o, T(b, x), st * .7, n + ton, { v: s.varp || .055, duty: .125, pan: .4, dec: 6 }); }
        if (s.plaque) for (const x of s.plaque) for (const [i, q] of c.q.entries()) carre(o, T(b, x), st * 1.5, 57 + (c.r - 9 + 12) % 12 + q + ton, { v: .05, duty: .25, pan: -.4 + i * .3, dec: 7 });
        /* basse */
        const base = 33 + (c.r - 9 + 12) % 12 + (((c.r - 9 + 12) % 12) > 6 ? -12 : 0) + 0; m.basse.forEach(([x, i, d]) => triangle(o, T(b, x), d * st * .88, (base < 28 ? base + 12 : base) + (i === "o" ? 12 : i === "q" ? 7 : 0) + ton));
        /* batterie */
        const p = s.bat === 0 ? null : fin && s.roule !== 0 ? m.roulement : m.batterie; if (p) for (let x = 0; x < 16; x++) { const t = T(b, x); if (p.g[x] === "x") grosse(o, t); if (p.c[x] === "x") caisse(o, t); if (p.c[x] === "o") caisse(o, t, .16); if (p.h[x] === "x") bruit(o, t, .035, .085, 0, .2); if (p.h[x] === "o") bruit(o, t, .16, .085, 0, .2); }
        if (b === 0 && si) bruit(o, T(0, 0), .7, .12, 0, -.2);
      }); b0 += ac.length;
    }); return finir(o, .8);
  }
  function finir(o, cible) { /* saturation douce puis niveau */
    let m = 0; for (const c of [o.L, o.R]) for (let i = 0; i < c.length; i++) { c[i] = Math.tanh(c[i] * 1.15); m = Math.max(m, Math.abs(c[i])); } for (const c of [o.L, o.R]) for (let i = 0; i < c.length; i++) c[i] *= cible / m; return o;
  }

  const POP = { g: "x.....x.x.......", c: "....x.......x...", h: "x.x.x.x.x.x.x.x." }, ROUL = { g: "x.....x.x.......", c: "....x...x.xxxxxx", h: "x.x.x.x........." };
  /* A : héroïque et rapide, en la mineur */
  const TERRAIN = {
    bpm: 160, plan: ["intro", "couplet", "pont", "refrain"], basse: [[0, "r", 2], [2, "r", 1], [3, "r", 1], [4, "o", 2], [6, "r", 2], [8, "r", 2], [10, "r", 1], [11, "r", 1], [12, "o", 2], [14, "q", 2]], batterie: POP, roulement: ROUL,
    sections: {
      intro: { acc: ["Am", "F", "G", "E"], duty: .5, arp: [1, 0, 1, 1], tierce: true, chant: ["A4:2 r:1 A4:1 E5:4 r:2 D5:2 C5:2 D5:2", "C5:2 r:1 C5:1 F5:4 r:2 E5:2 C5:2 A4:2", "B4:2 r:1 B4:1 G5:4 r:2 F5:2 D5:2 B4:2", "E5:2 r:2 E5:2 r:2 G#5:2 B5:2 E5:4"] },
      couplet: { acc: ["Am", "F", "G", "C", "Am", "F", "G", "E"], arp: [1, 1, 1, 1], chant: ["A4:3 A4:1 C5:2 E5:4 D5:2 C5:2 D5:2", "C5:4 A4:2 F4:2 A4:6 r:2", "B4:3 B4:1 D5:2 G5:4 F5:2 E5:2 D5:2", "E5:6 D5:2 C5:4 r:4", "A4:3 A4:1 C5:2 E5:4 A5:2 G5:2 E5:2", "F5:4 E5:2 D5:2 C5:6 r:2", "D5:3 E5:3 F5:2 G5:3 F5:3 D5:2", "E5:6 D5:2 B4:4 G#4:4"] },
      pont: { acc: ["Dm", "G", "C", "Am", "Dm", "E", "Am", "E"], arp: [1, 0, 1, 0], duty: .5, v: .15, chant: ["F5:6 E5:2 D5:4 A4:4", "B4:4 D5:4 G5:6 F5:2", "E5:6 D5:2 C5:4 G4:4", "A4:4 C5:4 E5:8", "F5:4 F5:2 G5:2 A5:6 F5:2", "G#5:4 B5:4 G#5:4 E5:4", "A5:12 r:4", "E5:2 E5:2 G#5:2 G#5:2 B5:2 B5:2 r:4"] },
      refrain: { acc: ["F", "G", "Em", "Am", "F", "G", "C", "E", "F", "G", "Em", "Am", "Dm", "E", "Am", "Am"], arp: [1, 0, 1, 1], tierce: true, v: .18, chant: ["C6:6 B5:2 A5:4 F5:4", "B5:6 A5:2 G5:4 D5:4", "G5:3 G5:3 G5:2 B5:4 G5:4", "A5:10 r:2 E5:2 G5:2", "A5:3 A5:3 A5:2 C6:4 A5:4", "B5:3 B5:3 B5:2 D6:4 B5:4", "C6:12 r:4", "B5:4 G#5:4 E5:4 r:4", "C6:6 B5:2 A5:4 F5:4", "B5:6 A5:2 G5:4 D5:4", "G5:3 G5:3 G5:2 B5:4 G5:4", "A5:6 B5:2 C6:4 E6:4", "D6:6 C6:2 A5:4 F5:4", "E5:2 G#5:2 B5:4 E6:4 D6:4", "C6:3 B5:3 A5:10", "r:4 A5:2 r:2 A5:2 r:2 A5:2 r:2"] }
    }
  };
  /* B : plus posée et groovy, en mi mineur ; ancienne musique d'accueil, gardée en réserve */
  const SOIREE = {
    bpm: 124, swing: .12, plan: ["intro", "theme", "theme", "pont", "theme"], basse: [[0, "r", 3], [3, "r", 1], [6, "o", 1], [7, "r", 2], [10, "q", 2], [12, "o", 1], [14, "q", 1], [15, "r", 1]],
    batterie: { g: "x..x......x.....", c: "....x..o.o..x...", h: "x.xxx.x.x.xxx.o." }, roulement: { g: "x..x......x.....", c: "....x..o.x.xx.xx", h: "x.xxx.x.x......." },
    sections: {
      intro: { acc: ["CM7", "D", "Bm7", "Em7"], arp: [1, 0, 0, 1, 0, 1, 1, 0], plaque: [0, 3, 6, 10] },
      theme: { acc: ["CM7", "D", "Bm7", "Em7", "CM7", "D", "Bm7", "Em7"], plaque: [3, 6, 11], arp: [0, 0, 1, 0], varp: .04, duty: .25, chant: ["r:2 G4:2 B4:2 E5:3 D5:3 B4:4", "A4:3 B4:3 D5:2 r:2 F#5:4 E5:2", "D5:6 B4:2 A4:2 F#4:2 r:4", "G4:3 A4:3 B4:8 r:2", "r:2 G4:2 B4:2 E5:3 G5:3 E5:4", "F#5:3 E5:3 D5:2 r:2 A5:4 F#5:2", "F#5:4 D5:2 B4:4 D5:2 F#5:4", "E5:12 r:4"] },
      pont: { acc: ["Am7", "Bm7", "CM7", "D", "Am7", "B", "Em", "B7"], arp: [1, 0, 1, 0], duty: .5, v: .15, tierce: true, chant: ["C5:4 E5:4 A5:6 G5:2", "F#5:4 D5:4 B4:8", "E5:3 E5:3 G5:2 B5:4 G5:4", "A5:6 F#5:2 D5:4 r:4", "C5:4 E5:4 A5:4 C6:4", "B5:6 A5:2 F#5:4 D#5:4", "E5:3 G5:3 B5:10", "r:8 B4:2 D#5:2 F#5:2 A5:2"] }
    }
  };
  /* ---------- « Vamos, Nini FC » : le chant du club, relevé sur son enregistrement ----------
     150 à la noire, un pas = 0,1 s. Notes : hauteur:durée, r pour un silence. La boucle reprend au pas 20, après les cinq coups de tambour. */
  const VAMOS = { rendu() {
    const st = .1, FIN = 368, o = piste(FIN * st), T = x => x * st, X = { Eb: [3, 7, 10], Bb: [10, 2, 5], Cm: [0, 3, 7], Ab: [8, 0, 3] };
    const cri = "G5:3 D#5:5 G5:3 F5:5 G#5:1 G#5:1 G5:2 G5:4", choeur = "D#5:11 r:1 F5:2 G5:2 F5:7 G#5:2 G#5:2 G5:2 D#5:2 D#5:1 C5:11 r:5";
    const CHANT = [[20, cri + " F5:5 D#5:3 D#5:2 D#5:2 D5:2 D#5:2 D#5:3 C5:2 D#5:3 G5:2 F5:5 r:1 C5:7 r:1 D#5:3 G5:2 G5:2 G5:4 D#5:3 F5:2 F5:2 G5:2 G5:7 r:1 G5:2 F5:2 D#5:2 D#5:2 D#5:2 D#5:2 D#5:2 A#4:2 A#4:3 r:1 F5:3 D#5:9 r:4 " + cri + " F5:4"], [176, choeur + " r:16 " + choeur, 1]], REPONSE = [[222, "G6:2 C7:3 A#6:1 G#6:2 D#6:2 G#6:2 A#6:2 C7:3"], [286, "G6:2 C7:3 A#6:1 G#6:2 D#6:2 G#6:2 A#6:2 C7:3"], [304, "A#6:6 G6:2 D#6:4 r:4 F6:6 D6:2 A#5:6 r:2 D#6:4 G6:4 C7:6 r:2 G#6:4 C7:4 A#6:4"]];
    const GRILLE = "20 Eb 28 Bb 36 Ab 40 Eb 44 Bb 52 Eb 68 Bb 76 Cm 84 Eb 92 Cm 98 Bb 104 Eb 112 Bb 116 Eb 124 Bb 136 Eb 144 Bb 148 Eb 156 Bb 164 Ab 168 Eb 172 Bb 176 Eb 192 Bb 208 Cm 224 Ab 240 Eb 256 Bb 272 Cm 288 Ab 304 Eb 320 Bb 336 Cm 352 Ab 364 Bb".split(" ").reduce((l, x, i, a) => (i % 2 || l.push([+x, a[i + 1]]), l), []);
    const acc = x => { let c = "Eb"; for (const [a, n] of GRILLE) if (x >= a) c = n; return X[c]; }, sous = (n, x) => { let h = n - 3; while (!acc(x).includes(h % 12)) h--; return h; }, suite = (d, t, f) => { for (const [n, l] of lire(t)) { if (n !== null) f(d, l, n); d += l; } };
    /* la mélodie ; dans le grand chant, plusieurs voix légèrement désaccordées imitent une tribune */
    for (const [d, t, gros] of CHANT) suite(d, t, (x, l, n) => {
      const L = l * st * (l > 2 ? .93 : .84), a = T(x), vib = l >= 5 ? .2 : 0, h = sous(n, x); carre(o, a, L, n, { v: .195, vib, dec: gros ? 1 : 1.5 }); carre(o, a, L, n - 12, { v: gros ? .1 : .075, duty: .5, vib }); carre(o, a + .3, L * .7, n, { v: .035, duty: .125, pan: .5 });
      if (gros) { carre(o, a + .012, L, n + .11, { v: .075, duty: .5, pan: -.6 }); carre(o, a + .02, L, n - .12, { v: .075, duty: .5, pan: .6 }); carre(o, a, L, h, { v: .095, duty: .5, pan: .3 }); carre(o, a + .008, L, h - 11.93, { v: .05, pan: -.3 }); } else if (l >= 5 || x < 52 || x >= 148) carre(o, a, L, h, { v: .07, duty: .5, pan: .3 });
    });
    for (const [d, t] of REPONSE) suite(d, t, (x, l, n) => { carre(o, T(x), l * st * .85, n - 12, { v: .12, duty: d === 304 ? .25 : .125, pan: -.25, vib: l > 5 ? .2 : 0 }); carre(o, T(x) + .3, l * st * .6, n - 12, { v: .03, duty: .125, pan: .5 }); });
    /* basse, arpèges */
    for (let x = 20; x < FIN; x += 2) {
      const gros = x >= 176 && x < 304, d = GRILLE.filter(g => g[0] <= x).pop()[0], k = (x - d) % 16 / 2, f = acc(x)[0], r = 36 + f - (f > 6 ? 12 : 0); if (gros || (x < 52 || x >= 148 && x < 176 ? k % 2 === 0 : [0, 3, 4, 6].includes(k))) { const n = r + (gros ? [0, 0, 12, 0, 0, 12, 7, 12][k] : k === 6 ? 7 : 0); triangle(o, T(x), st * 1.75, n < 31 ? n + 12 : n, .2); }
    }
    for (let x = 52; x < FIN; x++) { const gros = x >= 176; if (x >= 144 && x < 176 || !gros && x % 2) continue; const i = [0, 1, 2, 3, 2, 1, 2, 1][Math.floor(x / (gros ? 1 : 2)) % 8], b = acc(x)[i % 3]; carre(o, T(x), st * .75, 72 + b - (b > 6 ? 12 : 0) + (i === 3 ? 12 : 0), { v: gros ? .045 : .038, duty: .125, pan: x % 2 ? .45 : -.45, dec: 6 }); }
    /* tambours de tribune et battements de mains */
    const boum = (x, v = 1) => { grosse(o, T(x), .62 * v, 118, 38, .34); bruit(o, T(x), .09, .2 * v, 9); }, main = (x, v = 1) => { for (const [d, w] of [[0, .16], [.014, .13], [.03, .17]]) bruit(o, T(x) + d, .075, w * v, 1, .15); }, roule = (a, b) => { for (let x = a; x < b; x++) caisse(o, T(x), .12 + (x - a) * .035); };
    for (const x of [4, 8, 12, 14, 16]) { boum(x, 1.1); main(x + (x < 9 ? 2 : 1), .7); } for (const d of [20, 148]) { for (const x of [0, 8, 16, 20, 24]) boum(d + x); for (const x of [3, 5, 11, 13, 18, 22, 26]) main(d + x, .8); }
    for (let x = 52; x < 148; x += 4) (x - 52) % 8 ? main(x, .9) : boum(x, (x - 52) % 32 ? .5 : 1); for (const x of [132, 136, 140]) boum(x); roule(142, 148);
    for (let x = 176; x < 304; x += 2) { const k = x % 16; if (k % 4 === 0) boum(x, k % 8 ? .8 : .95); if (k === 4 || k === 12) { main(x, 1.2); caisse(o, T(x), .15); } if (k === 14) main(x, .8); bruit(o, T(x), k % 4 === 2 ? .11 : .03, .06, 0, .2); } roule(236, 240); roule(300, 304);
    for (let x = 304; x < 360; x += 4) x % 16 % 8 ? main(x, .8) : boum(x, .7); roule(361, 368); for (const x of [176, 240, 304]) bruit(o, T(x), .9, .17, 0); return finir(o, .8);
  } };
  /* ---------- Jingles ---------- */
  function jingle(txt, bpm, basse, { tierce = -4, v = .2, tomb = 0, coups = [] } = {}) {
    const st = 60 / bpm / 4, l = lire(txt), n = l.reduce((a, x) => a + x[1], 0), o = piste(n * st + .35); let x = 0;
    for (const [m, d] of l) { if (m !== null) { carre(o, x * st, d * st * .88, m, { v, duty: .25, vib: d > 5 ? .35 : 0, pan: -.1, chute: d > 5 ? tomb : 0 }); if (tierce) carre(o, x * st, d * st * .88, m + (Array.isArray(tierce) ? tierce.shift() ?? -4 : tierce), { v: v * .5, duty: .5, pan: .25, chute: d > 5 ? tomb : 0 }); } x += d; }
    x = 0; for (const [m, d] of lire(basse)) { if (m !== null) triangle(o, x * st, d * st * .85, m); x += d; } for (const c of coups) { grosse(o, c * st); caisse(o, c * st, .22); } return finir(o, .85);
  }
  const JINGLES = {
    but: () => jingle("A4:1 C#5:1 E5:1 A5:3 A5:2 B5:2 C#6:2 r:1 A5:1 C#6:2 E6:10", 168, "A2:2 r:1 A2:3 D3:2 E3:2 E3:2 r:2 E3:2 A2:4 E3:2 A2:4", { tierce: [-5, -4, -4, -5, -5, -7, -4, -5, -4, -7], coups: [0, 3, 6, 8, 10, 12, 14, 16, 18, 20] }),
    encaisse: () => jingle("E5:2 D5:2 C5:2 B4:2 A4:2 G#4:8", 132, "A2:4 F2:4 E2:10", { tierce: [-4, -3, -3, -3, -4, -4], v: .16, tomb: 1 }),
    victoire: () => jingle("C5:2 C5:1 C5:1 C5:3 E5:1 G5:4 F5:3 A5:1 G5:4 C6:3 B5:1 D6:4 C6:12", 150, "C3:4 G2:4 C3:4 F2:4 C3:4 G2:4 G2:4 C3:12", { tierce: [-5, -5, -5, -5, -4, -3, -3, -4, -3, -5, -4, -3, -5], coups: [0, 4, 8, 12, 16, 20, 24, 28, 32, 36] }),
    defaite: () => jingle("A4:4 G4:4 F4:4 E4:4 D4:4 E4:12", 112, "D3:8 A2:8 F2:4 E2:12", { tierce: [-4, -3, -3, -4, -3, -4], v: .15, tomb: .5 })
  };
  /* ---------- Bruitages ---------- */
  const effet = (d, f) => { const o = piste(d); f(o); return o; };
  const EFFETS = {
    passe: () => effet(.09, o => { carre(o, 0, .045, 64, { v: .22, duty: .5, chute: 9, dec: 12 }); bruit(o, 0, .02, .12, 3); }),
    tir: () => effet(.3, o => { grosse(o, 0, .7, 240, 50, .16); carre(o, 0, .14, 72, { v: .2, duty: .25, chute: 26, dec: 6 }); bruit(o, 0, .16, .3, 3); }),
    arret: () => effet(.22, o => { bruit(o, 0, .09, .34, 5); carre(o, .03, .1, 55, { v: .22, duty: .5, chute: 7 }); }),
    tacle: () => effet(.24, o => { for (let i = 0; i < 5; i++) bruit(o, i * .035, .05, .2 - i * .025, 2 + i * 2); }),
    recup: () => effet(.16, o => { carre(o, 0, .05, 76, { v: .13, duty: .25 }); carre(o, .06, .07, 83, { v: .13, duty: .25 }); }),
    perte: () => effet(.18, o => { carre(o, 0, .06, 64, { v: .13, duty: .5 }); carre(o, .07, .08, 58, { v: .13, duty: .5 }); }),
    poteau: () => effet(.6, o => { for (const [n, v] of [[88, .2], [95, .12], [101, .08]]) carre(o, 0, .5, n, { v, duty: .5, dec: 14 }); }),
    rate: () => effet(.55, o => { carre(o, 0, .22, 69, { v: .15, duty: .5, chute: 2, vib: .3 }); carre(o, .23, .28, 65, { v: .15, duty: .5, chute: 5, vib: .3 }); }),
    sifflet: (n = 1) => effet(n * .24 + .42, o => { for (let i = 0; i < n; i++) { const L = i === n - 1 ? .42 : .13, t0 = i * .24; for (let t = 0; t < L; t += .022) carre(o, t0 + t, .02, Math.round(t / .022) % 2 ? 96 : 98, { v: .13, duty: .5, rel: .004, dec: 0 }); } }),
    pret: () => effet(.4, o => [69, 73, 76, 81].forEach((n, i) => carre(o, i * .07, .1, n, { v: .15, duty: .125 }))),
    special: () => effet(1.1, o => { [57, 60, 64, 69, 72, 76, 81, 84, 88].forEach((n, i) => { carre(o, i * .055, .07, n, { v: .16, duty: .25, pan: -.3 }); carre(o, i * .055 + .03, .07, n + 7, { v: .08, duty: .5, pan: .3 }); }); carre(o, .52, .5, 93, { v: .15, duty: .25, vib: .6 }); bruit(o, .45, .6, .1, 1); }),
    supertir: () => effet(.7, o => { grosse(o, 0, .8, 300, 36, .4); carre(o, 0, .5, 91, { v: .2, duty: .125, chute: 40, dec: 3 }); bruit(o, 0, .55, .34, 4); bruit(o, .05, .3, .2, 1); }),
    menu: () => effet(.08, o => carre(o, 0, .05, 81, { v: .12, duty: .25 })), valide: () => effet(.2, o => { carre(o, 0, .05, 76, { v: .13 }); carre(o, .06, .1, 88, { v: .13 }); })
  };
  return { SR, morceau, TERRAIN, SOIREE, VAMOS, JINGLES, EFFETS, piste, finir };
})();
if (typeof module !== "undefined") module.exports = Puce;
/* chargé comme Worker, le fichier calcule les morceaux sans bloquer le jeu */
if (typeof importScripts === "function") onmessage = e => { const o = Puce.morceau(Puce[e.data]); postMessage({ nom: e.data, L: o.L, R: o.R }, [o.L.buffer, o.R.buffer]); };
