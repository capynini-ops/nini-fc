/* Visages dessinés un par un d'après les portraits d'EA FC (regardés, jamais copiés), et ceux du site pour Nini FC.
   Une ligne par joueur : nom | peau cheveux mèches (tempes) | texture dégradé sourcils barbe | dessus | dessous | coupe
   - texture des mèches : b boucles, m mèches tombantes, a coiffé en arrière, p pointes, t tresses plaquées, d dreads, r aucune ;
   - dégradé des tempes : 0 aucun à 4 très foncé ;
   - sourcils : 0 clairs, 1 normaux, 2 larges, 3 larges et foncés (couleur de la barbe si les cheveux sont décolorés) ;
   - barbe : une ou plusieurs paires forme + densité (1 à 9), couleur après « / » si elle diffère des cheveux.
     formes : b pleine, l longue, j collier et moustache, t collier sans moustache, m moustache et bouc, M grosse moustache, f fine moustache, c menton ;
   - un 5e réglage, facultatif : longueur des cheveux dans la nuque, visibles sous les oreilles ;
   - dessus et dessous : contour des cheveux colonne par colonne, de l'oreille gauche vers le milieu (8 à 10 signes, l'autre côté en miroir) ou d'une oreille à l'autre (16 à 20 signes).
     Le chiffre est la hauteur au-dessus du centre du visage (sourcils à 2, sommet du crâne à 6), a, b, c... descendent sous le centre, - laisse la colonne vide.
   - coupe : une lettre de COUPES (clubs.js), pour le profil et le dos. */
const VISAGES = Object.fromEntries(`
Joan García | #dba47e #1b1411 #3a2c25 | r 3 1 b3/#6b4a33 | --467788 | --235556 | r
Unai Simón | #dfa079 #2b2019 #54432f | p 3 2 b5/#6b4a30 | --577788 | --234555 | n
Laporte | #e9b497 #1e1613 #3d2f29 | p 2 1 b6 | -5688989 | -1235454 | c
Cubarsí | #e2ae88 #33241a #54402f | b 3 3 0 | -5789999 | -1134444 | m
Pacheco | #e6b592 #35251b #5c4533 | b 3 1 c2 | --578999999885-- | --234445444432-- | m
Eric García | #dca680 #211814 #44342a | a 0 1 b7 | -578899a9998775- | -b135566665531b- | g
Cardona | #dca57c #16100e #3b2f2a | a 0 2 0 | --678999a998876- | --a35666665431a- | g
Bellerín | #e3b18d #211813 #46352a | b 0 1 b2M8 | 579aaaba | ihfb1343 | l
Fornals | #d59d72 #17110e #3e312a | b 1 2 j8 | -56899a9aa99976- | -a134455654331a- | b
Turrientes | #edb698 #2a1d16 #4d392b | m 3 0 0 | --578888 | --234555 | r
Moleiro | #e3b28c #14100e #322925 | r 3 3 0 | -5788999 | -1234444 | n
Rubén García | #e6b592 #17110f #3e322c | b 0 1 j5M8c7 | 5789999a | aa135555 | w
Expósito | #e4af8c #2b1e17 #523d2e | a 1 1 b3m6 | -5678899 | -a135556 | g
Zaragoza | #dba47c #1c1512 #3a2e27 | r 3 1 f7c2 | --677788 | --134444 | r
Camello | #dd9a6c #1d1511 #3d2e25 | r 0 1 0 | -5789999 | -aa24554 | c
Gordon | #f0b9a0 #a56f40 #d6a469 | b 0 0 0 3 | 67899a9999a9a986 | ba11345777643aab | w
G. Moreno | #d9a880 #15100e #3a302b | a 0 1 t1 | -67889ab9998876- | -a135556665531a- | g
B. Iglesias | #dfaa86 #2a1f1a #2a1f1a | r 3 1 l8 | --456777 | --135665 | r
Courtois | #dea37f #16110f #3a302b | a 0 1 j5M6c7/#4a3426 | -67889999998876- | -a123445555431a- | g
Lunin | #dc9f78 #5b4330 #82654a | p 2 1 0 | --567889998765-- | --334555 | n
Rosier | #b9825c #17120f #7d5a42 | t 3 1 f7c9 | -5678888 | -3345555 | q
Gayà | #ebbd9e #3d2c20 #64503c | a 2 1 j4M6c8 | --567889999876-- | --335556665533-- | g
A. Martínez | #ecc3a8 #221a17 #463a34 | b 3 1 c2 | --678888 | --345554 | m
Fran García | #e2ab88 #2b1e17 #54402f | m 0 1 0 | 678aabb9bbaaa987 | -a133567776531a- | p
Diego Rico | #e6b18d #1a1614 #403731 | a 1 1 b6 | --567888999886-- | --235666666643-- | n
F. López | #ebb491 #8d5f34 #dba95c | b 1 1 0 | -6789999 | -1234544 | b
Bellingham | #b97f56 #15110f #332a25 | b 3 1 f3 | -5789aaa | -1235666 | b
Pépé | #6d442e #1d1512 #1d1512 | r 1 0 f4c9 | --456777 | --345666 | r
R. Vargas | #dda581 #15110f #362c27 | b 2 1 f3c6/#4a3022 | -689aabb | -0135666 | b
Guerra | #ebbd9f #4a3525 #7d6048 | m 0 0 0 3 | 6789aaaa | -a114333 | w
Budimir | #ecbd9f #191513 #453c37 | m 3 1 0 | --789aba998887-- | --234556665532-- | m
Mikautadze | #dba57f #1d1815 #86786a | b 3 1 M7c9 | --678999998876-- | --123455 | b
Alvarez | #e9b797 #4a3426 #74583f | b 1 1 f6c5t3 | -8899aaaaaaaa99- | -11455666655431- | w
Aubameyang | #a87350 #14100e #30251f | b 0 0 j9b8 | 789aaabb | -a015666 | B
Danjuma | #b98362 #241c18 #3d312a | r 0 1 l8f3 | -6789999 | -0135666 | c
Fortuño | #dfa98c #2e1f18 #574036 | m 3 1 f2 | -56789999988877- | -13456665554311- | m
Herrera | #dfa782 #15100e #3b312c | p 2 1 b4/#5a3f2e | --5789aa998875-- | --134555 | n
Copete | #e8c3a5 #3a2b22 #3a2b22 | r 2 1 b3M5c6/#4a3426 | --456788 | --335566 | r
Quagliata | #cf8d68 #231913 #40312a | a 0 3 f7c9m6 | -5678888 | -b124566666541b- | g
J. Iglesias | #d99f7d #17110f #382d28 | m 0 3 b7 2 | -6788999 | -b223555 | k
Aramburu | #d79c74 #17110e #3d312a | m 0 1 b2f4 | 678999aaaaa99987 | -b134566666532aa | p
Güler | #ddb08a #30231c #5e4a3d | a 0 0 0 | -6789aab9998876- | -a134566655433a- | p
Baena | #e3a988 #35241b #5f4433 | a 1 1 b8/#2a1c15 | -67899999988776- | -1134555 | g
Isco | #e4b99a #12100f #383230 | a 1 1 b9 | -5689aaa9998876- | -a2456666655311b | k
Antony | #c99470 #15110f #3a302a | b 1 1 f7c9 | 67899aaa | -a013455 | b
Á. García | #cf8a5e #14100e #352b26 | p 4 1 M8c8t5 | --678999988876-- | --335566 | n
I. Romero | #e6b797 #5b4633 #94795c | a 3 1 f6c8m5/#6b4c30 | --678899aba987-- | --334455665533-- | n
Is. Romero | #d9a083 #1f1713 #43352d | b 1 3 M8b4c6 | -56789aa9998876- | -a234444 | f
Cucho | #cda07a #16110f #3a312b | m 1 1 c8 | -5789aaa9998876- | -11334566654311- | m
Boyé | #d99e7a #38281e #614a38 | b 1 1 t3f2 | -6789999aa98876- | -a234566665431a- | b
Vlachodimos | #c99477 #15110f #332b27 | r 3 1 c1 | --467888 | --235555 | n
Dmitrovic | #dfa688 #3a2a20 #3a2a20 | r 0 1 b5M7 | -------- | -------- | x
Cabrera | #d9a07e #35281f #5b4837 | b 0 1 b5 3 | 7899aaaaaaa99899 | bb223456655431bc | l
Paredes | #e8b798 #16120f #39302c | p 2 1 M8b6 | --678899998775-- | --234554 | n
Rüdiger | #5d3d2b #15110f #15110f | r 2 0 l9 | --567888 | --135666 | r
Le Normand | #ddaa84 #4a3222 #7a5a3e | m 0 0 0 1 | -789999aaaaaa987 | -a113344444321bb | p
Llorente | #d99a78 #a88860 #d8c49c | a 0 0 0 | --5678888888765- | --b3466666643ba- | g
Rodri | #c98d66 #17110e #3c2f28 | m 0 3 b4M4 | -678999abaa9876- | -a124455443331a- | c
M. Roca | #d8a582 #17120f #3d332d | a 1 1 0 | -6789aa9bbaa987- | -a234566665421a- | m
Unai López | #dc9d7c #2a1d16 #4b382c | m 4 1 b6c7 | -678999a | --122233 | f
Tchouaméni | #6b4530 #14110f #332b27 | b 1 0 c8 | 789aaabbcbaaa997 | -a013456 | B
Soriano | #e3ab8a #4b3323 #7f5c40 | b 0 1 f4c9m6 2 | 7899aaab | -a114443 | w
Vicente | #e2ad91 #2a1e18 #4a3930 | b 1 1 t1 | -6789aaa | -a234455 | m
Lemar | #87593c #1a1512 #3a302a | b 2 1 l9 | --678999 | --135666 | b
Mbappé | #a46f4b #1c1613 #40352e | b 3 0 f1 | --678899 | --235666 | b
Simeone | #d29a6e #392a1e #6b523c | m 0 0 0 1 | 67899aa99aaa9987 | ba122356653211ab | p
R. Fernández | #e6b9a6 #33261f #7a6454 | a 3 2 j5t4 | --678999999886-- | --334556 | g
Óskarsson | #eab59c #b28f5a #d9bb85 | m 1 0 0 | --678888999876-- | --a3455555442a-- | c
Gulácsi | #dfae90 #6b4b34 #96714f | b 2 0 b5 | --678899899886-- | --345555555433-- | n
Luiz Júnior | #b67d52 #14101a #2f2a38 | b 1 2 M7c9 | -6789999 | -1234444 | b
Pubill | #ddaa85 #33241b #5b4433 | m 0 1 c6 2 | -789aaabaaaa9987 | -a112233444421aa | w
Hancko | #dba37d #2d1f18 #2d1f18 | r 2 1 b8 | --567788888776-- | --235666666643-- | r
C. Romero | #cc966f #16110f #38302c | r 2 1 b6 | -6789999 | -1245555 | c
Suazo | #cda081 #14100f #37302e | p 0 1 M8c8 | -6789aabaaa9876- | -a123455 | n
Koundé | #a9724c #14100f #3b302c | d 0 1 f7c8 | -578999988889999875- | -hhga46665566647ghh- | d
Pedri | #dda27c #dddcdc #b9b9bd | m 0 3 b3f3/#4a3629 | -67899999998876- | -01123455554421- | m
Camavinga | #6f472f #15110f #3a2f29 | t 2 1 c9f4 | -7899999 | -2234455 | t
Sucic | #e1ae8d #4a3123 #72523b | m 1 1 0 | -67889999988876- | -11244445555431- | m
F. Correia | #5b3f2d #17120f #392c25 | b 2 0 0 | 789aaaab | 24344555 | B
Sancet | #e2a98a #1c1613 #3d3430 | p 2 1 b8/#7a4626 | --578899 | --234555 | n
Raphinha | #bf8963 #17120f #352b26 | r 2 1 M9c2 | --567888 | --346666 | r
T. Martínez | #e3ad90 #35271d #63503e | a 1 1 b4/#8a5c3c | -67899989988887- | -13555555555322- | m
Adeyemi | #a9694a #120f0f #2e2625 | b 0 1 f8c8 | 368abbccbc | ccba124444 | A
I. Williams | #5c3a29 #14110f #2b2522 | r 2 1 b9 | --789999 | --235566 | c
Lookman | #7a4d34 #1c1a1c #3b2b22 | r 0 1 f8c9 3 | -6888889 | -2234444 | d
Rodrygo | #a2683f #14100f #352c28 | b 0 1 f2 | -6789999 | -a113444 | b
Valles | #c4916a #14110f #37302b | a 2 2 M9b6 | --678999999886-- | --244566665431-- | g
Parreño | #d99f80 #211813 #44352b | b 1 1 b7M4 | -56799abaa98765- | -11456666654311- | b
Huijsen | #e0a482 #806444 #b0946c | m 1 1 f2 | -67899999999877- | -01334555432210- | f
Natan | #8d6040 #16120f #16120f | r 2 1 j7 | --567788 | --235666 | r
Grimaldo | #d9a582 #4e3625 #6a4d36 | r 3 1 f6c6/#6b4a32 | --678888 | --345555 | n
Ratiu | #dba078 #100d0d #2a2526 | m 4 1 f4c8 | -789999a | -1222332 | f
Berchiche | #d9a07c #14100f #342c28 | r 2 1 j6M4/#4a3428 | --678889 | --135555 | g
El Hilali | #dda684 #12100f #332c29 | b 0 1 f7c9 | 779abaab | aa135455 | B
P. Gueye | #523829 #15100d #15100d | r 1 0 f5c5 | --456788 | --335555 | r
Fofana | #5f3f2e #15110f #15110f | r 2 1 M7b5c9 | --678888 | --135555 | r
Valverde | #e2a789 #4a3a2b #7d6850 | a 3 1 b5f5/#6b4c34 | --6799aaaaa986-- | --123566665322-- | n
Cardoso | #e2ab8c #2b1e18 #4d3a30 | b 0 1 f8c8 | -789aaba9aa99877 | -01334455544210a | w
Ruibal | #d3a284 #30221a #4a382c | r 1 1 b9 | -5678889 | -1345555 | c
G. Jesus | #c58a62 #1b1411 #3a2d26 | r 3 3 M7c9c9 | --678899 | --235555 | n
Guedes | #d69d7c #12100f #322b28 | b 0 1 b6j6 | 6789aaabaaa9a976 | -b124455666531b- | B
Satriano | #dca888 #141217 #37343a | m 0 1 0 | -789aa9baba9987- | -a114434443421a- | f
Brugué | #c89c7a #1c1716 #453d39 | m 0 1 t1 | -6799aaaaaa9987- | -a134566555431a- | g
Remiro | #d9a27c #2a1a13 #4d3425 | m 1 0 b5/#6b4630 | --789aaa999887-- | --123566654210-- | m
Livakovic | #ecbfa6 #221815 #463630 | p 2 1 b2 | --678899888876-- | --234555 | n
Konaté | #59402f #14110f #14110f | r 1 0 f4c9t8 | --467777 | --246666 | r
Vivian | #e6b397 #14110f #403834 | a 0 1 b6c8/#2e211b | 6789a999aaaa9987 | ba134454655421ab | w
Cancelo | #cf9870 #16110f #37302c | r 4 1 b3 | --678999 | --234555 | n
Cucurella | #cc9468 #2a1c15 #6b4830 | b 0 3 f6b5 | 1356788888 | hiiha35666 | l
Mojica | #a5714b #15120f #34302c | b 0 1 c9f2 1 | 368abbbbbc | cccba12456 | A
Balde | #865437 #15110f #4a3427 | t 1 1 c6t3 1 | -7888898 | -1245666 | q
De Jong | #eab496 #94622f #cc9c5f | a 0 0 0 | -789abbabaa9987- | -a134566665421a- | m
Lee Kang-In | #e0b286 #7c5a38 #a88558 | m 0 0 0 | -789999aaaaa987- | -b113566653211a- | p
Olmo | #e4ab90 #cfc8bb #eeeae0 #6b4530 | m 3 0 0/#6b4530 | --678999 | --344455555533-- | n
Soler | #d5a27f #121010 #34302f | m 0 1 M5b5 1 | 6789aaabbbaa9876 | bb124455554321bb | k
Kubo | #dcac84 #3c1e15 #623426 | m 0 0 0 | 789aaaaa | ba112233432211bb | p
Yamal | #a26c49 #141110 #3f3a35 | b 0 3 f2 | 7899aaaa | aa114444 | B
Oyarzabal | #e2ac8c #1f1714 #40332d | r 0 1 t2f3 | -56788999988876- | -a135666 | g
Vinícius Jr | #6d4632 #14110f #302a26 | b 1 1 j8b7 | -799aabbaaa9987- | -0134555 | b
Etta Eyong | #55402f #14110f #2b2420 | r 3 1 M7c2 | --578888 | --134555 | r
Agoumé | #4c3023 #131010 #2c2624 | b 1 1 c7 | -5678999 | -0135666 | b
Dimitrievski | #e6b596 #1f1713 #43342b | a 0 1 b4c7/#4a3426 | -578899a9998875- | -b135666 | g
Bartra | #cf9a70 #15110f #3a302b | b 0 3 b3/#3a2a20 | -789aabaaa99987- | -a133455 | b
Salas | #dfa98a #35241a #5e4431 | b 3 1 f8c9 | --789999 | --134455 | n
Tárrega | #dfab86 #1c1613 #413630 | m 0 2 t1 | -578899a9998876- | -a135556555421a- | c
Revivo | #c98f63 #15110f #3a302a | b 3 3 M8c9m9 | -79abbbb | -2234444 | B
C. Romero (Nini FC) | #d99b70 #6b4729 #a87848 | b 0 1 f6c6 | 6899aaabbaaa9987 | ec134456655421df | l
Pedrosa | #d9a07a #5e3b22 #8f6238 | b 1 3 f4c6 | -6899aaa | -1234455 | b
Pepelu | #e8b592 #2a1d16 #574136 | m 1 1 t1 | -6789abbabba987- | -12345555555431- | m
De Frutos | #f0ae90 #5a3b27 #825c3f | p 2 1 0 | --578899998876-- | --134555555532-- | n
Buchanan | #a9714c #1a110d #3f2a1f | b 0 1 0 | 469abbcccccccbbba864 | bbba124566 | A
Berenguer | #dba17c #1e1713 #43362d | r 2 1 j6M6c8 | --567888888875-- | --234666665532-- | n
Valera | #ecb693 #6e4e33 #a07a50 | b 1 1 0 | -6789999 | -1224455 | b
Gómez | #efbd9f #2f211a #54402f | p 3 2 b8/#3f281b | --678889998876-- | --235555 | n
Abde | #d09a70 #33231a #6b4a32 | b 0 3 b6j7 | -789aaabaa99a97- | -1223344 | B
Williams Jr | #70452c #19110d #19110d | r 2 1 f3 | --567777 | --235666 | r
Niño | #e6b18a #7a5735 #b98a55 | a 0 2 b6/#6b4527 | -6789aabaaaa987- | -b134566665421b- | p
David | #6f432b #150f0c #352620 | b 1 0 t2 | -789aaab | -0124555 | B
`.split("\n").map(l => l.split("|").map(x => x.trim())).filter(l => l.length > 4).map(([n, a, b, h, d, coupe]) => {
  const [sk, hc, me, cs] = a.split(" "), [tx, fd, so, ba, nq] = b.split(" "), [poils, cb] = ba.split("/"), miroir = s => s.length < 16 ? s + [...s].reverse().join("") : s, haut = v => v === "-" ? null : isNaN(v) ? v.charCodeAt(0) - 96 : -v;
  return [n, { coupe, sk, hc, me, cs, tx, fd: +fd, so: +so, barbe: poils === "0" ? [] : poils.match(/../g), cb: cb || hc, nq: +nq || 0, haut: [...miroir(h)].map(v => v === "-" ? null : isNaN(v) ? -(v.charCodeAt(0) - 87) : -v), bas: [...miroir(d)].map(haut) }];
}));
const BARBES = {
  b: ["x..........x", "xx..xxxx..xx", ".xxxx..xxxx.", "..xxxxxxxx..", "...xxxxxx..."],
  l: ["x..........x", "xx..xxxx..xx", "xxxxx..xxxxx", ".xxxxxxxxxx.", "..xxxxxxxx..", "..xxxxxxxx..", "...xxxxxx..."],
  j: ["x..........x", "x...xxxx...x", ".x.x....x.x.", "..xx.xx.xx..", "...xxxxxx..."],
  t: ["x..........x", "x..........x", ".xx......xx.", "..xx.xx.xx..", "...xxxxxx..."],
  m: ["", "....xxxx....", "...x....x...", ".....xx.....", "....xxxx...."],
  M: ["", "...xxxxxx...", "...x....x..."], f: ["", "....xxxx...."], c: ["", "", "", ".....xx.....", "....xxxx...."]
};
/* le visage de face, case par case ; x, y : centre du visage */
function face(c, l, x, y, px) {
  const f = l.face, q = (i, j, w, h, k) => { c.fillStyle = k; c.fillRect(x + i, y + j, w, h); };
  for (let j = 3; j < 3 + f.nq; j++) for (const i of j > 4 ? [-7, -6, -5, 4, 5, 6] : [-7, -6, 5, 6]) q(i, j, 1, 1, (i * 3 + j * 5 + 90) % 7 ? f.hc : f.me);
  /* barbe */
  for (const [t, d] of f.barbe) (BARBES[t] || []).forEach((r, j) => [...r].forEach((v, i) => v === "x" && q(i - 6, j + 1, 1, 1, mel(f.sk, f.cb, .1 + d * .1))));
  q(-1, 3, 2, 1, "#9c4f40");
  /* tempes dégradées */
  const n = f.haut.length / 2;
  if (f.fd) for (const k of [-6, -5, 4, 5]) { const b = f.bas[k + n], bord = k === -6 || k === 5; if (b === null) continue; for (let j = b; j < (bord ? 0 : b + 1); j++) q(k, j, 1, 1, mel(f.sk, f.cs || f.hc, Math.max(.15, f.fd * .2 - (j - b) * .08))); }
  /* cheveux et mèches */
  for (let k = -n; k < n; k++) {
    const h = f.haut[k + n], b = f.bas[k + n], i = k + 8, e = k < 0 ? -k : k + 1; if (h === null) continue; const crane = -[0, 6, 6, 6, 5, 4, 3][e] || 0, fin = b === null ? h + 2 : e < 7 ? Math.max(b, crane) : b; q(k, h, 1, fin - h, f.hc);
    for (let j = h; j < fin; j++) {
      const m = f.tx === "b" ? (i * 5 + j * 3 + 90) % 7 === 0 || (i * 3 + j * 7 + 90) % 11 === 0 : f.tx === "m" ? i % 3 === 1 && j > h && j < h + 4 : f.tx === "a" ? (i + j * (i < 8 ? 1 : -1) + 60) % 4 === 0 && j > h && j < -3
        : f.tx === "t" ? (i === 7 || i === 8 ? i === 7 : (i < 8 ? i - j : i + j + 1) % 3 === 0) : f.tx === "d" ? e % 2 === 0 && j > h + 1 && (j + e + 90) % 5 > 0 : f.tx === "p" ? j === h + (i % 2) && i % 3 !== 0 : false;
      if (m) q(k, j, 1, 1, f.me);
    }
  }
  /* bandeau, avec quelques mèches par-dessus */
  if (l.bandeau) for (let k = -6; k < 6; k++) q(k, k === -6 || k === 5 ? -4 : -5, 1, 1, [-4, -1, 2].includes(k) ? f.hc : "#f4f4f0");
  if (px) return;
  /* sourcils et yeux */
  const s = mel(f.sk, parseInt(f.hc.slice(3, 5), 16) > 150 ? f.cb : f.hc, [.45, .8, .85, 1][f.so]), w = f.so > 1 ? 3 : 2; q(-4, -2, w, 1, s); q(4 - w, -2, w, 1, s); q(-3, -1, 1, 2, "#17110e"); q(2, -1, 1, 2, "#17110e");
}
