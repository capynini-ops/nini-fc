# Écusson du Valimches CF en 25 x 29, redessiné à la main d'après le logo fourni
from PIL import Image
L,H=25,29;C={'O':(242,120,20),'W':(244,240,244),'N':(20,17,18)}
DL=[0,2,5,7,8,9,10,11,11,12,12,12,12,12,12,12,11,11,11,10,10,9,8,7,6,5,4,2,0]
g=[[None]*L for _ in range(H)]
dans=lambda x,y:0<=y<H and abs(x-12)<=DL[y]
def p(x,y,c):g[y][x]=c
for y in range(H):
    for x in range(L):
        if not dans(x,y):continue
        b=lambda r:any(not dans(x+i,y+j) for i in range(-r,r+1) for j in range(-r,r+1) if abs(i)+abs(j)<=r)
        if b(1):p(x,y,'O')
        elif b(2):p(x,y,'W')
        elif y<9:p(x,y,'N')
        elif y<16:p(x,y,'W')
        else:p(x,y,'N' if (abs(x-12)+1)//3%2==0 else 'O')
# chauve-souris
for y,l in {3:[12],4:[12],5:[11,12,13,6,7,17,18],6:[11,12,13,6,7,17,18],7:range(7,18),8:[10,14]}.items():
    for x in l:p(x,y,'W')
# initiales sur le bandeau
def pose(x0,y0,t):
    for i,r in enumerate(t.split()):
        for j,k in enumerate(r):
            if k!='.':p(x0+j,y0+i,k)
pose(4,10,"N...N..NNNN..NNNN N...N..N.....N... N...N..N.....NNN. .N.N...N.....N... ..N....NNNN..N...")
pose(9,18,"..NWN.. .WWWWW. NWWNWWN WWNNNWW WWNNNWW .NWWWN. ..WWW..")
i=Image.new('RGBA',(L,H),(0,0,0,0))
for y in range(H):
    for x in range(L):
        if g[y][x]:i.putpixel((x,y),C[g[y][x]]+(255,))
import os
i.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'jeu', 'logos', 'valimches.png'))
