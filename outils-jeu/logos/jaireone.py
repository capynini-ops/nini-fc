# Écusson de l'Atlético Jaireone en 33 x 29, redessiné à la main d'après le logo fourni
from PIL import Image
L,H=33,29;C={'W':(236,226,216),'w':(196,180,170),'D':(30,8,12),'B':(47,98,200),'b':(30,68,150),'R':(216,31,40),'.':None}
g=[['.']*L for _ in range(H)]
def p(x,y,c):
    if 0<=x<L and 0<=y<H:g[y][x]=c
# fond sombre de l'écu
fin={8:21,9:23,10:24,11:25,12:26,13:26,14:27,15:28,16:28}
for x in range(8,25):
    for y in range(0,fin[min(x,32-x)]+1):p(x,y,'D')
# les deux J, en miroir
J={0:[(2,11)],1:[(3,10)],2:[(4,8)],21:[(5,8)],22:[(1,2),(5,8)],23:[(0,2),(4,9)],24:[(0,1),(3,6),(8,10)],25:[(1,5),(9,12)],26:[(2,4),(11,13)],27:[(13,14)],28:[(15,15)]}
for y in range(3,21):J[y]=[(5,7)]
for y,l in J.items():
    for a,b in l:
        for x in range(a,b+1):p(x,y,'W');p(32-x,y,'W')
# bandes rouges coupées en biais
for x,a,b in((10,20,22),(11,19,23),(13,18,24),(14,16,25),(16,13,27),(17,12,27),(19,10,25),(20,9,24),(22,7,22),(23,6,21)):
    for y in range(a,b+1):p(x,y,'R')
def pose(x0,y0,t,c):
    for i,r in enumerate(t.split()):
        for j,k in enumerate(r):
            if k=='X':p(x0+j,y0+i,c)
pose(14,0,"..X.. ..X.. XXXXX .XXX. XX.XX",'B')
pose(8,4,"""..XXX...
.XXXXX..
.XXXX...
.XXX..X.
.XXXXX..
..XXX...
..XXXXX.
..XXX...
X.XXX...
X.XXX...
XXXXX...
..X.X...
..X.X...
.XX.XX..""",'B')
p(11,5,'D')
for x,y in((9,6),(9,7),(10,8),(10,9),(10,10),(10,11),(10,12),(10,13)):p(x,y,'b')
i=Image.new('RGBA',(L,H),(0,0,0,0))
for y in range(H):
    for x in range(L):
        c=C[g[y][x]]
        if c:i.putpixel((x,y),c+(255,))
import os
i.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'jeu', 'logos', 'jaireone.png'))
