# Dessine l'accueil en pixel art : le Google Izy Park (stade-px.png) et les supporters (foule-px.png)
import os
JEU = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'jeu')
from PIL import Image, ImageDraw
import random, math
random.seed(9)
W,H,CX=400,212,200
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
P={k:hx(v) for k,v in dict(n0='#030a20',n1='#061130',n2='#0a1a45',n3='#0f2659',n4='#173474',bl='#2350d8',b2='#3f74ff',b3='#8fb0ff',b4='#d3e1ff',w='#ffffff',s0='#1b2440',s1='#2c385c',s2='#465478',s3='#6b7a9f',s4='#9aa8c8',s5='#cdd7ec',g0='#3a2a1c',g1='#6e4b26',g2='#a87430',g3='#e0a648',g4='#ffdc8a',g5='#fff3c9',or_='#ffd23d',gr='#58b04a',tr='#24160f',t2='#3d2618').items()}
im=Image.new('RGB',(W,H),P['n0']);d=ImageDraw.Draw(im);px=im.load()
B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
def pt(x,y,c):
    if 0<=x<W and 0<=y<H: px[int(x),int(y)]=P[c] if isinstance(c,str) else c
def dith(x,y,v): return v*16>B[y%4][x%4]+.5
# ciel en bandes tramées
sk=['n0','n0','n1','n2','n3']
for y in range(150):
    f=min(3.99,y/150*4.6);i=int(f)
    for x in range(W): pt(x,y,sk[i+1] if dith(x,y,f-i) else sk[i])
for _ in range(70):
    x,y=random.randrange(W),random.randrange(60);pt(x,y,random.choice(['s3','b3','s4']))
for cx,cy,w in((118,26,34),(262,18,42),(330,40,30),(50,44,30)): # nuages
    for y in range(-3,4):
        for x in range(-w,w):
            if (x/w)**2+(y/3.6)**2<1-.25*math.sin(x*.5) and dith(cx+x,cy+y,.42): pt(cx+x,cy+y,'n3')
# projecteurs : halo tramé
def halo(cx,cy,r,ry=None):
    ry=ry or r
    for y in range(-ry,ry+1):
        for x in range(-r,r+1):
            q=1-math.hypot(x/r,y/ry)
            if q>0 and 0<=cx+x<W and 0<=cy+y<H:
                c='b3' if q>.72 else 'b2' if q>.5 else 'bl' if q>.26 else 'n4'
                if dith(cx+x,cy+y,min(1,q*1.5+.1)): pt(cx+x,cy+y,c)
R=95
top=lambda x:44+17*((x-CX)/R)**2
spots=[-78,-46,0,46,78]
for s in spots: halo(CX+s,int(top(CX+s))-7,17,13)
# toit : treillis, coque nervurée, néons
for x in range(CX-R,CX+R+1):
    u=(x-CX)/R; a=44+17*u*u; b=52+17*u*u; c=78+15*u*u; e=86+17*u*u
    pt(x,round(a),'b3'); pt(x,round(a)+1,'bl')
    if (x-CX)%6==0:
        for y in range(round(a),round(b)): pt(x,y,'s3')
    k=(x-CX)%12; pt(x,round(a)+1+(k if k<6 else 12-k),'s2')
    li=max(0,1-min(abs(x-CX-s) for s in spots)/11)
    for y in range(round(b),round(c)):
        r=(y-round(b)); t=(r%3)
        base=['s2','s1','s0'][t]
        if li>.62-(r/60): base=['s4','s3','s2'][t]
        elif li>.25 and dith(x,y,.5): base=['s3','s2','s1'][t]
        if abs(u)>.86: base=['s1','s0','n2'][t]
        pt(x,y,base)
    pt(x,round(b),'s4')
    for y in range(round(c),round(e)): pt(x,y,['b4','b2','bl'][y-round(c)] if y-round(c)<3 else ('s1' if (x+y)%2 else 's0'))
for s in spots:
    x,y=CX+s,round(top(CX+s)); d.line((x,y,x,y-4),fill=P['s3']); d.rectangle((x-6,y-10,x+6,y-5),fill=P['s1'])
    for i in range(-5,6,2):
        for j in(9,7): pt(x+i,y-j+0,'w');pt(x+i,y-j+1,'b4')
# façade
for x in range(CX-R+3,CX+R-2):
    u=(x-CX)/R; e=round(86+17*u*u)
    for y in range(e,150):
        if y<e+13 and abs(x-CX)>50: # tribunes vues sous le toit, lumière bleue
            c='bl' if y<e+5 else 'n4'
            if y==e+5: c='b2'
            if y>=e+6 and y<e+11 and (x*7+y*13)%5<3: c=['b3','n0','s4','bl','n2'][(x*3+y*5)%5]
            if y>=e+11: c='s3' if y==e+11 else 's1'
        else: # vitrage chaud
            f=(x*5+y*3)%17
            c='g3' if f<6 else 'g2' if f<12 else 'g4' if f<14 else 'g1'
            if (y-e)%9<2: c='g1'
            if (x-CX)%7==0: c='s0'
            if (y%12)==0: c='s1'
        pt(x,y,c)
# piliers inclinés
for sx in(-1,1):
    for x0,x1,w in((56,64,5),(74,84,4),(87,92,2)):
        for y in range(84,150):
            t=(y-84)/66; x=round(CX+sx*(x0+(x1-x0)*(t)))
            e=86+17*((x-CX)/R)**2
            if y<e-1: continue
            for i in range(w): pt(x+sx*i,y,['s5','s4','s3','s2','s1'][i if sx<0 else i])
# grand panneau
x0,x1,y0,y1=CX-49,CX+49,87,121
d.rectangle((x0-1,y0-1,x1+1,y1+1),fill=P['s1']); 
for y in range(y0,y1+1):
    for x in range(x0,x1+1):
        v=max(0,(y-y1+11)/11); c='n2' if (x%2) else 'n1'
        if v and dith(x,y,v*.95): c='bl' if v<.8 else 'b2'
        pt(x,y,c)
# caractères 5x7
F={'G':['01110','10001','10000','10111','10001','10001','01110'],'O':['01110','10001','10001','10001','10001','10001','01110'],'L':['10000']*6+['11111'],'E':['11111','10000','10000','11110','10000','10000','11111'],'I':['1']*7,'Z':['11111','00001','00010','00100','01000','10000','11111'],'Y':['10001','10001','01010','00100','00100','00100','00100'],'P':['11110','10001','10001','11110','10000','10000','10000'],'A':['01110','10001','10001','11111','10001','10001','10001'],'R':['11110','10001','10001','11110','10100','10010','10001'],'K':['10001','10010','10100','11000','10100','10010','10001'],'N':['10001','11001','11001','10101','10011','10011','10001'],'F':['11111','10000','10000','11110','10000','10000','10000'],'C':['01110','10001','10000','10000','10000','10001','01110'],' ':['000']*7}
def larg(t): return sum(len(F[c][0])+1 for c in t)-1
def texte(t,x,y,c='w',lueur=None):
    pts=[]
    for ch in t:
        for j,l in enumerate(F[ch]):
            for i,v in enumerate(l):
                if v=='1': pts.append((x+i,y+j))
        x+=len(F[ch][0])+1
    if lueur:
        for a,b in pts:
            for i in(-1,0,1):
                for j in(-1,0,1,2): pt(a+i,b+j,lueur)
    for a,b in pts: pt(a,b,c)
t='GOOGLE IZY PARK'
d.rectangle((CX-larg(t)//2-4,62,CX+larg(t)//2+4,74),fill=P['n2']); texte(t,CX-larg(t)//2,65,'w','bl')
# écusson : contour et lettres N I N I
def ecu(im2,x,y,s=1,blanc=P['w'],fond=None):
    q=im2.load();w,h=(23,29) if s==1 else (9,12)
    m=w//2
    def haut(i): return round(abs(i-m)*(4/11 if s==1 else .5))
    def bas(i): return h-1-round(abs(i-m)*(8/11 if s==1 else .75))
    def p(i,j,c):
        if 0<=x+i<im2.width and 0<=y+j<im2.height: q[x+i,y+j]=c
    for i in range(w):
        for j in range(haut(i),bas(i)+1):
            if fond: p(i,j,fond)
        p(i,haut(i),blanc);p(i,bas(i),blanc)
        if s==1 and i not in(0,w-1): pass
    for i in(0,w-1):
        for j in range(haut(i),bas(i)+1): p(i,j,blanc)
    if s==1:
        for i in range(2,21):
            k=i-2; a,b=haut(i)+2,bas(i)-2; L=b-a
            def seg(f,g):
                for j in range(round(a+L*f),round(a+L*g)+1): p(i,j,blanc)
            if k in(0,1,4,5,7,8,10,11,14,15,17,18): seg(0,1)
            elif k in(2,12): seg(.12,.56)
            elif k in(3,13): seg(.44,.88)
    else:
        for i in(2,4,6):
            for j in range(haut(i)+2,bas(i)-1): p(i,j,blanc)
ecu(im,CX-41,89,1,P['w'],P['n2'])
d.line((CX-9,93,CX-9,113),fill=P['s3'])
texte('NINI FC',CX+3,97); d.line((CX+1,108,CX+42,108),fill=P['b4'])
# écrans, coursive, portes
for a in(-44,30): d.rectangle((CX+a,125,CX+a+13,131),fill=P['s0']); d.rectangle((CX+a+1,126,CX+a+12,130),fill=P['gr']); d.line((CX+a+6,126,CX+a+6,130),fill=P['b4'])
for x in range(CX-R+8,CX+R-7):
    pt(x,134,'s4')
    if (x*11)%7<4 and (x*5)%3: pt(x,133,'n0');pt(x,132,['n0','g0','s1'][x%3])
d.rectangle((CX-R+6,135,CX+R-6,141),fill=P['n2']); d.line((CX-R+6,141,CX+R-6,141),fill=P['b2'])
D={'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],'3':['111','001','111','001','111'],'4':['101','101','111','001','001'],'5':['111','100','111','001','111'],'6':['111','100','111','101','111']}
for k in range(6):
    gx=CX-75+k*30
    for n,ch in enumerate('0'+str(k+1)):
        for j,l in enumerate(D[ch]):
            for i,v in enumerate(l):
                if v=='1': pt(gx-4+n*4+i,136+j,'w')
for x in range(CX-R+6,CX+R-5):
    for y in range(142,154):
        k=(x-CX+90)%30; c='g5' if y<146 else 'g4'
        if k in(0,1,29): c='s1'
        elif k in(8,15,22): c='g1'
        elif (x+y)%5==0: c='g3'
        if k in(14,16) and y<148: c='b2'
        pt(x,y,c)
# fond de part et d'autre
for x in list(range(0,CX-R+4))+list(range(CX+R-3,W)):
    h=138+int(4*math.sin(x*.21)+3*math.sin(x*.07))
    for y in range(h,154): pt(x,y,'n1')
    if x%9==0: pt(x,h+4,'g3')
    if x%13==4: pt(x,h+8,'b3')
# parvis mouillé
for y in range(152,H):
    v=(y-152)/(H-152)
    for x in range(W):
        c='s0' if dith(x,y,.55-v*.7) else 'n1'
        if (y-152) in(6,14,25,40): c='n0'
        s=math.sin(x*.9)+math.sin(x*.37+1)+math.sin(x*.13+2)
        if abs(x-CX)<R+6 and s>0.75 and dith(x,y+x%3,max(0,.85-v*1.05)): c='g3' if s>1.9 else 'g2' if (x//9)%2 else 'bl'
        if abs(x-CX)<48 and s<-1.1 and dith(x,y,max(0,.8-v*.9)): c='b2' if s<-1.9 else 'bl'
        pt(x,y,c)
# bannières
def banniere(x,y,h,w=11):
    d.line((x-2,y-3,x-2,y+h+16),fill=P['s4']); pt(x-2,y-4,'g5');pt(x-3,y-4,'g4');pt(x-1,y-4,'g4')
    d.rectangle((x,y,x+w-1,y+h),fill=P['n3']); d.rectangle((x,y,x+w-1,y),fill=P['b2'])
    ecu(im,x+1,y+3,0,P['w'])
    for j in range(y+h-13,y+h+1):
        for i in range(w):
            if (i+j)%8<3 and j+i>y+h-8: pt(x+i,j,'bl' if (i+j)%8 else 'b3')
banniere(CX-93,112,33);banniere(CX+83,112,33);banniere(CX-124,104,40);banniere(CX+114,104,40);banniere(CX-160,108,36);banniere(CX+150,108,36)
# foule
def fan(x,y,h,c,cheveu,echarpe=False):
    w=4; t=y-h; j=round(h*.32)
    d.rectangle((x-1,t+2,x+w,y-j),fill=P['n0']); d.rectangle((x,t-1,x+w-1,t+2),fill=P['n0'])
    d.rectangle((x,t+3,x+w-1,y-j-1),fill=P[c]); d.rectangle((x,y-j,x+1,y-1),fill=P['s1']); d.rectangle((x+w-1,y-j,x+w-1,y-1),fill=P['s1'])
    d.rectangle((x+1,t,x+w-2,t+2),fill=P[cheveu]); pt(x+w-2,t+2,'g3')
    if echarpe: d.line((x,t+3,x+w-1,t+3),fill=P['w'])
base=(im,d,px); CAL=[]
def calque():
    global im,d,px
    im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);px=im.load();CAL.append(im)
rangs=[]
for (y,h,pas) in ((158,10,6),(166,12,9),(175,13,15)):
    x=2+pas//2;l=[]
    while x<W-6:
        if random.random()<.86: l.append((x,y+random.randrange(-1,2),h,random.choice(['bl','b2','n4','s3','bl','s4','w','n4','b2']),random.choice(['tr','t2','g1','tr','g2']),random.random()<.3))
        x+=pas+random.randrange(-1,3)
    rangs.append(l)
for l in rangs:
    g=[random.randrange(3) for _ in l]
    for k in range(3):
        calque()
        for f,q in zip(l,g):
            if q==k: fan(*f)
# supporters au premier plan, de dos
N3={'1':['01','11','01','01','01'],'0':['111','101','101','101','111'],'9':['111','101','111','001','111'],'7':['111','001','010','010','010']}
def grand(x,y,num=None,cheveu='tr',cape=False,peau='g3',w=13):
    h=38
    d.rectangle((x+2,y-14,x+w-3,y),fill=P['n0']); d.rectangle((x+3,y-13,x+5,y),fill=P['s1']); d.rectangle((x+w-6,y-13,x+w-4,y),fill=P['s1'])
    d.rectangle((x-1,y-30,x+w,y-12),fill=P['n0'])
    if cape:
        d.polygon([(x,y-29),(x+w-1,y-29),(x+w+1,y-8),(x-2,y-8)],fill=P['n3']); d.line((x-2,y-10,x+w+1,y-10),fill=P['w']); ecu(im,x+w//2-4,y-26,0)
    else:
        for i in range(x+2,x+w-2):
            d.line((i,y-29,i,y-13),fill=P['bl' if ((i-x)//2)%2 else 'n4'])
        d.rectangle((x,y-28,x+1,y-20),fill=P['n4']);d.rectangle((x+w-2,y-28,x+w-1,y-20),fill=P['n4'])
        d.rectangle((x,y-19,x+1,y-13),fill=P[peau]);d.rectangle((x+w-2,y-19,x+w-1,y-13),fill=P[peau])
        L=sum(len(N3[c][0])+1 for c in num)-1; q=x+(w-L)//2
        d.rectangle((q-1,y-27,q+L,y-20),fill=P['n2'])
        for c in num:
            for j,l in enumerate(N3[c]):
                for i,v in enumerate(l):
                    if v=='1': pt(q+i,y-26+j,'w')
            q+=len(N3[c][0])+1
    d.rectangle((x+3,y-38,x+w-4,y-30),fill=P['n0']); d.rectangle((x+4,y-37,x+w-5,y-32),fill=P[cheveu]); d.rectangle((x+4,y-32,x+w-5,y-31),fill=P[peau])
    d.line((x+2,y-30,x+w-3,y-30),fill=P['w']);d.line((x+4,y-30,x+5,y-30),fill=P['b2']);d.line((x+8,y-30,x+9,y-30),fill=P['b2'])
calque();grand(CX-68,197,'10','t2')
calque();grand(CX+58,196,'9','tr',peau='g1')
calque();grand(CX-88,203,cape=True,w=15)
calque();grand(CX+76,203,'7','g1')
im,d,px=base
# arbres aux feuilles dorées
def arbre(x0,s,ymax):
    for y in range(0,150):
        w=6-int(y/50) if s>0 else 5
        xx=x0+s*int(8*math.sin(y*.018))
        for i in range(max(3,w+1)): pt(xx+i,y,'tr' if i%3 else 't2')
    for _ in range(620):
        a=random.random()*math.pi*2;r=random.random()**.6*40
        x,y=int(x0+s*6+math.cos(a)*r*1.35),int(8+math.sin(a)*r*.62)
        if y<ymax:
            c=random.choice(['g1','g2','g2','g3','or_']);pt(x,y,c);pt(x+1,y,c);pt(x,y+1,'g1')
arbre(CX-112,1,44);arbre(CX+112,-1,30)
im.save(os.path.join(JEU, 'stade-px.png'))
sh=Image.new('RGBA',(W,72*len(CAL)),(0,0,0,0))
for i,c in enumerate(CAL): sh.paste(c.crop((0,140,W,212)),(0,72*i))
sh.save(os.path.join(JEU, 'foule-px.png'));print(len(CAL),[(s,int(top(CX+s))-7) for s in spots])
