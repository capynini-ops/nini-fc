# Écusson du Kakao FC en 23 x 29, redessiné à la main d'après le logo fourni
from PIL import Image
L,H=23,29;C={'R':(232,34,48),'N':(16,13,18)}
g=[[None]*L for _ in range(H)]
def p(x,y,c):g[y][x]=c
for y in range(H):
    for x in range(L):
        d=((x-11)**2+(y-17)**2)**.5
        if d<=11.4:p(x,y,'R' if d>10.35 else 'N')
def ligne(y,*l):
    for a,b in l:
        for x in range(a,b+1):p(x,y,'R')
for y in range(12,24):ligne(y,(3 if 12<=y<=22 else 4,4))          # hampe du K
for y,a,b in((9,11,12),(10,10,12),(11,9,11),(12,9,10),(13,8,9),(14,7,8),(15,6,8),(16,5,7),(17,5,6),(18,5,6),(19,5,7),(20,6,8),(21,7,8),(22,8,9),(23,9,10),(24,9,11),(25,10,12)):ligne(y,(a,b))
for y in range(13,23):ligne(y,(11 if y<22 else 12,12),(18,19 if y<22 else 18))   # M
ligne(12,(18,19));ligne(14,(13,13),(17,17));ligne(15,(13,14),(16,17));ligne(16,(14,16));ligne(17,(14,16));ligne(18,(15,15))
for x0,y0 in((2,1),(9,0),(16,1)):
    for i,r in enumerate("..X.. ..X.. XXXXX .XXX. XX.XX".split()):
        for j,k in enumerate(r):
            if k=='X':p(x0+j,y0+i,'R')
i=Image.new('RGBA',(L,H),(0,0,0,0))
for y in range(H):
    for x in range(L):
        if g[y][x]:i.putpixel((x,y),C[g[y][x]]+(255,))
import os
i.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'jeu', 'logos', 'kakao.png'))
