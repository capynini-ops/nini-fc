# Écusson du Savidan FC en 33 x 29, redessiné à la main d'après le logo fourni
from PIL import Image
L,H=33,29;C={'W':(250,246,242),'R':(206,20,30)}
g=[[None]*L for _ in range(H)]
def p(x,y,c):
    if 0<=x<L and 0<=y<H:g[y][x]=c
# ailes : moitié gauche, recopiée en miroir
A="""WWW..............
.WWWWW...........
WRRWWWWW.........
.WWRRWWWWW.......
..WWRRRWWWWW..WWW
.WRWWWRRRWWWWWWWW
..WWRWWWWRRWWWWWW
...WWWRWWWWRWWWRW
.....WWWRWWWRWWWW
.......WWWWWW....""".split()
for y,r in enumerate(A):
    for x,k in enumerate(r):
        if k!='.':p(x,y,k);p(32-x,y,k)
# tête de l'aigle, tournée vers la droite
for y,r in enumerate("...WWW.. ..WWWWW. ..WWRWRR ..WWWW.R ..WWWW.. .WWRWRW.".split()):
    for x,k in enumerate(r):
        if k!='.':p(12+x,y,k)
# disque : bord rouge, couronne blanche, anneau rouge, centre blanc
for y in range(H):
    for x in range(L):
        d=((x-16)**2+(y-18)**2)**.5
        if d<=10.5:p(x,y,'R' if d>9.4 or 5.4<d<=6.5 else 'W')
for y,r in enumerate("XXXXX XX..X XX... XXXXX ...XX X..XX XXXXX".split()):
    for x,k in enumerate(r):
        if k=='X':p(14+x,15+y,'R')
import sys
# lettres du nom, réduites à des traits sur le haut de la couronne, et les deux étoiles
import math
for a in(198,222,246,270,294,318,342):
    p(round(16+8*math.cos(math.radians(a))),round(18+8*math.sin(math.radians(a))),'R')
for x in(13,19):p(x,25,'R')
i=Image.new('RGBA',(L,H),(0,0,0,0))
for y in range(H):
    for x in range(L):
        if g[y][x]:i.putpixel((x,y),C[g[y][x]]+(255,))
import os
i.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'jeu', 'logos', 'savidan.png'))
