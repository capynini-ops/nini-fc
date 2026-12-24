# Écusson de l'Olympique Barcelone en 31 x 29, redessiné à la main d'après le logo fourni
from PIL import Image
L,H=31,29;C={'B':(92,132,226),'O':(240,184,32),'V':(38,150,52),'W':(250,250,250),'R':(222,20,28),'J':(255,222,20),'N':(8,18,48)}
g=[[None]*L for _ in range(H)]
def p(x,y,c):
    if 0<=x<L and 0<=y<H:g[y][x]=c
def moitie(x0,y0,t,c):
    for i,r in enumerate(t.split()):
        for j,k in enumerate(r):
            if k=='X':p(x0+j,y0+i,c);p(30-x0-j,y0+i,c)
# lauriers
moitie(0,8,"""......XX
.....XXX
..X..XX.
.XX.XX..
.XXXX.X.
.XXXXXX.
X.XXX...
XX.X....
XXX.....
.XXX....
X.XX....
XXX.X...
.XXXXX..
..XXX...
X..X.XX.
XXXXXXX.
.XXXXXXX
....XX..XX
...XXXXXXXXX.
...........XXXXX
...........XXX..""",'V')
# losange
def l(y):
    d=y-17;return 11*(1-(-d)/7.6)**.86 if d<0 else 11*(1-d/8.6)
for y in range(H):
    if not 10<=y<=25:continue
    w=l(y)
    for x in range(L):
        d=abs(x-15)
        if d<=w+.3:p(x,y,'N')
        if d<=w-1.1:
            if x<15:p(x,y,'R' if x in(10,11) or y==17 else 'W')
            elif x>15:p(x,y,'R' if x in(17,18,21,22) else 'J')
# couronne et chauve-souris
moitie(8,6,"...X...X X.XXX.XX XX.X...X .XXXXXXX ..XXXXX.",'O')
moitie(6,0,"........X. ......X.X. ....XXX.XX ..XXXXXXXX .XXXXXXXXX X..X..X.XX",'B')
i=Image.new('RGBA',(L,H),(0,0,0,0))
for y in range(H):
    for x in range(L):
        if g[y][x]:i.putpixel((x,y),C[g[y][x]]+(255,))
import os
i.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'jeu', 'logos', 'barcelone.png'))
