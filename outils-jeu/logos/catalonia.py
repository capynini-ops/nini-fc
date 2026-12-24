# Écusson du FC Catalonia en 29 x 29, redessiné à la main d'après le logo fourni
from PIL import Image
L=H=29;C={'N':(12,14,20),'O':(226,180,22),'W':(250,250,250),'R':(236,30,38),'J':(255,216,16),'B':(18,88,176),'G':(168,36,82)}
g=[[None]*L for _ in range(H)]
for y in range(H):
    for x in range(L):
        a,b=x-14,y-14;m=abs(a)+abs(b)
        if m>14:continue
        if m==14:k='N'
        elif m>11:k='O'
        elif b<0:
            if a<0:k='R' if a in(-4,-3) or b in(-4,-3) else 'W'
            else:k='R' if a in(3,4,7,8) else 'J'
        else:k='G' if int((a+.5)//2.4)%2==0 else 'B'
        g[y][x]=k
for i,r in enumerate("..NNN.. .NOONN. NOONOON NNNNOON NOONOON .NOONN. ..NNN..".split()):
    for j,k in enumerate(r):
        if k!='.':g[16+i][11+j]=k
i=Image.new('RGBA',(L,H),(0,0,0,0))
for y in range(H):
    for x in range(L):
        if g[y][x]:i.putpixel((x,y),C[g[y][x]]+(255,))
import os
i.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'jeu', 'logos', 'catalonia.png'))
