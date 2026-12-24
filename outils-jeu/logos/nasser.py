# Écusson de Nasser Team en 28 x 29, redessiné à la main d'après le logo fourni
from PIL import Image
L,H=28,29;C={'W':(240,234,226),'N':(13,22,54),'R':(200,24,36),'g':(112,120,150)}
# demi-largeur de l'écu à chaque ligne : pointe en haut, épaules, puis resserrement vers le bas
DL=[2,5,9]+[14]*14+[13,13,12,12,11,10,9,8,7,5,3,1]
assert len(DL)==H
g=[[None]*L for _ in range(H)]
dans=lambda x,y:0<=y<H and abs(x-13.5)<DL[y]
for y in range(H):
    for x in range(L):
        if not dans(x,y):continue
        b=lambda r:any(not dans(x+i,y+j) for i in range(-r,r+1) for j in range(-r,r+1) if abs(i)+abs(j)<=r)
        g[y][x]='W' if b(1) else 'R' if b(2) else 'N'
def p(x,y,c):g[y][x]=c
def pose(x0,y0,t,c):
    for i,r in enumerate(t.split()):
        for j,k in enumerate(r):
            if k=='X':p(x0+j,y0+i,c)
# bandes rouges, interrompues derrière le texte
for x in(5,6,7,20,21,22):
    for y in list(range(5,8))+list(range(20,25)):
        if g[y][x]=='N':p(x,y,'R')
pose(11,2,"..XX.. ..XX.. XXXXXX .XXXX. XX..XX",'W')
F={'N':'X..X XX.X X.XX X..X X..X','A':'XXX X.X XXX X.X X.X','S':'XXX X.. XXX ..X XXX','E':'XXX X.. XX. X.. XXX','R':'XX. X.X XX. X.X X.X','T':'XXX .X. .X. .X. .X.','a':'.XX. X..X XXXX X..X X..X','M':'X...X XX.XX X.X.X X...X X...X'}
def mot(t,y):
    l=sum(len(F[k].split()[0])+1 for k in t)-1;x=(L-l)//2
    for k in t:pose(x,y,F[k],'W');x+=len(F[k].split()[0])+1
mot('NASSER',8);mot('TEaM',14)
for i,r in enumerate(".WggW. WWWWWW gWNNWg WWNNWW WWWWWW .gWWg.".split()):
    for j,q in enumerate(r):
        if q!='.':p(11+j,20+i,q)
i=Image.new('RGBA',(L,H),(0,0,0,0))
for y in range(H):
    for x in range(L):
        if g[y][x]:i.putpixel((x,y),C[g[y][x]]+(255,))
import os
i.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'jeu', 'logos', 'nasser.png'))
