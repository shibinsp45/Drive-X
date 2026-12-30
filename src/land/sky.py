# The backdrop of the forest trail, by day and by night: python3 sky.py <folder with the blobs> <out>
# The clouds come from the sky of Lake Run; the hills, the mist and the forest on the skyline are painted here.
import sys,io,base64
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter,gaussian_filter1d,map_coordinates
blobs,out,which=sys.argv[1],sys.argv[2],5;W,H=8192,1280;village=False
raw=open(f'{blobs}/pano0.b64').read();raw=raw.split(',')[-1] if raw.startswith('data') else raw
src=np.asarray(Image.open(io.BytesIO(base64.b64decode(raw))).convert('RGB').resize((W,H),Image.LANCZOS)).astype(np.float32)/255
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype(np.float32)
def srgb(c):c=np.clip(c,0,1);return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
src=lin(src);v=1-(np.arange(H)+.5)/H;elev=48*(np.exp(v/.91023923)-1)-6;row=lambda e:(1-np.log(1+(np.maximum(e,-5.9)+6)/48)*.91023923)*H
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
az=((np.arange(W)+.5)/W-.5)*360;E=elev[:,None];r=np.random.default_rng(7+which)
def noise(h,w,o=5,g=.55):
    t=np.zeros((H,W),np.float32);a=1
    for _ in range(o):
        n=r.random((h+3,w)).astype(np.float32);n=np.concatenate([n[:,-2:],n,n[:,:3]],1)
        t+=a*map_coordinates(n,np.meshgrid(np.linspace(1,h+1,H),2+np.arange(W)/W*w,indexing='ij'),order=1).astype(np.float32);a*=g;h*=2;w*=2
    return (t-t.min())/(t.max()-t.min())
def line(w,o=6,g=.5): # a ridge: noise round the whole circle
    t=np.zeros(W);a=1
    for _ in range(o):
        n=r.random(w);n=np.concatenate([n,n[:2]]);x=np.arange(W)/W*w;i=x.astype(int);f=x-i;f=f*f*(3-2*f);t+=a*(n[i]*(1-f)+n[i+1]*f);a*=g;w*=2
    return (t-t.min())/(t.max()-t.min())
# ---- the sky: the snowy peak in the picture is covered with another piece of the same sky, the sun comes lower and the horizon gets hazy
other=np.roll(src,int(W*.45),1);m=(np.exp(-(((az+50)/27)**4))[None]*st(28,20,E))[...,None];sky=src*(1-m)+other*m
take=np.where(elev<0,14.,14+elev*76/90) # what lies below 14 degrees in that picture is mountain
sky=np.stack([map_coordinates(sky[...,k],np.meshgrid(row(take)-.5,np.arange(W),indexing='ij'),order=1,mode='nearest') for k in range(3)],-1).astype(np.float32)
sun=(34-14)*90/76
near=np.exp(-((((az-45+180)%360-180)/70)**2))[None,:,None]
haze=(np.array([.62,.60,.52])*(1-near)+np.array([1.0,.80,.52])*near) if village else (np.array([.60,.68,.72])*(1-near)+np.array([.86,.86,.78])*near)
f=st(19 if village else 24,0,E)[...,None]**1.3;sky=sky*(1-f*.93)+haze*f*.93*(.88 if village else .80)
if village:
    warm=near*st(60,5,E)[...,None]*.5;sky=sky*(1-warm*np.array([0,.10,.34]))*(1+warm*np.array([.10,.03,0]))
day=sky.copy();light=np.zeros((H,W),np.float32);mask=np.zeros((H,W),np.float32)
# ---- hills: a real landscape of ridged noise, looked at from the middle, one column of the picture at a time
tab=r.random((256,256)).astype(np.float32)
def vn(x,y):
    i=np.floor(x).astype(int);j=np.floor(y).astype(int);a=x-i;b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);i&=255;j&=255;k=(i+1)&255;l=(j+1)&255
    return (tab[j,i]*(1-a)+tab[j,k]*a)*(1-b)+(tab[l,i]*(1-a)+tab[l,k]*a)*b
def ridged(x,y,o):
    t=0;a=.5;w=1
    for _ in range(o):n=1-np.abs(2*vn(x,y)-1);n=n*n*w;t=t+a*n;w=np.clip(n*1.7,0,1);x,y=x*1.62+y*1.18+5.3,y*1.62-x*1.18+1.9;a*=.5
    return t
CW=W//2;azc=np.radians(((np.arange(CW)+.5)/CW-.5)*360);n0,far,high=(900,15000,820) if village else (520,9000,1300)
ts=n0*(far/n0)**(np.arange(640)/639)
def hgt(x,z,o=8):
    d=np.hypot(x,z);big=ridged(x/3300+3.1,z/3300+7.7,o);rise=st(n0*.7,far*.42,d)
    return high*rise*np.clip(big*1.45-.30+.25*vn(x/9000+2,z/9000+4),0,2)+18
rows=np.where((elev>-.6)&(elev<33))[0];er=np.tan(np.radians(elev[rows]))[:,None];hill=np.zeros((len(rows),CW,3),np.float32);seen=np.zeros((len(rows),CW),bool);lum=np.zeros((len(rows),CW),np.float32);best=np.full(CW,-1.)
S3=np.array([np.sin(np.pi/4)*np.cos(np.radians(26)),np.sin(np.radians(26)),-np.cos(np.pi/4)*np.cos(np.radians(26))]);hz1=haze[H//2] if haze.shape[0]>1 else haze[0];hz1=hz1[::2]*np.array([.80,.93,1.06])
for t in ts:
    x=np.sin(azc)*t;z=-np.cos(azc)*t;h=hgt(x,z);top=h/t;new=top>best
    if new.any():
        q=(er<=top[None])&~seen&new[None]
        if q.any():
            dd=t*.0022+4;gx=(hgt(x+dd,z)-h)/dd;gz=(hgt(x,z+dd)-h)/dd;l=1/np.sqrt(gx*gx+gz*gz+1);lit=np.clip((-gx*S3[0]+S3[1]-gz*S3[2])*l,0,1);wood=.55+.9*vn(x/26,z/26)*vn(x/90+9,z/90)*1.9
            grass=st(.62,.80,l+.25*vn(x/300,z/300)-.12)*(.35 if village else .5)*st(high*.35,high*.7,h);c=(np.array([.030,.062,.020])[None]*(1-grass[:,None])+np.array([.105,.140,.038])[None]*grass[:,None])*wood[:,None]*(lit[:,None]*np.array([3.1,2.75,2.05])+np.array([.62,.80,1.0])*(.45+.55*l[:,None]))
            air=1-np.exp(-(t/(5200 if village else 5600))**1.15);mist=.72*np.exp(-np.maximum(h-20,0)/(70 if village else 95))*st(900,2600,t);fog=1-(1-air)*(1-mist);c=c*(1-fog[:,None])+hz1*(.84 if village else .74)*fog[:,None]
            ri,ci=np.nonzero(q);hill[ri,ci]=c[ci];lum[ri,ci]=(lit*(1-fog)*.9)[ci];seen[ri,ci]=True
        best=np.maximum(best,top)
up=lambda q:np.repeat(q,2,1);g=gaussian_filter(up(seen.astype(np.float32)),(.5,.8));hh=up(hill);hh=np.stack([gaussian_filter1d(hh[...,k],.6,axis=1,mode='wrap') for k in range(3)],-1)
day[rows]=day[rows]*(1-g[...,None])+hh*g[...,None];light=np.zeros((H,W),np.float32);light[rows]=up(lum);mask=np.zeros((H,W),np.float32);mask[rows]=g
# ---- the skyline close by: coconut palms and round crowns over the village, a wall of forest above the trail
S=2;im=Image.new('L',(W*S,300*S),0);d=ImageDraw.Draw(im);y0=int(row(9));dx=W/360*S;dy=(row(0)-row(1))*S
def palm(x,h,yb):
    lean=r.normal()*.10*h;tx,ty=x+lean*dx,yb-h*dy
    d.line([(x,yb),(x+lean*dx*.35,yb-h*dy*.5),(tx,ty)],fill=255,width=max(2,int(h*.05*dy)))
    for k in range(15):
        a=k/15*2*np.pi+r.random()*.4;l=h*(.40+.14*r.random());ex=np.cos(a)*l;up=np.sin(a)*l*.32+l*.22;pts=[(tx+ex*t*dx*.95,ty-(up*t-1.05*l*t*t*(.55+.35*abs(np.cos(a))))*dy) for t in np.linspace(0,1,7)];d.line(pts,fill=255,width=max(2,int(h*.052*dy)),joint='curve')
        for q in range(2,7):px,py=pts[q];d.line([(px,py),(px-np.sign(ex)*l*.05*dx,py+l*.17*dy)],fill=235,width=max(1,int(h*.03*dy)))
for i in range(1500 if village else 2300):
    x=r.random()*W*S;yb=(row(0)-y0)*S+4
    if village and r.random()<.62:palm(x,1.7+2.1*r.random()**1.5,yb)
    else:
        h=(.5+.6*r.random()) if village else (.9+1.5*r.random())
        for q in range(9):a=r.random()*6.28;rr=h*(.20+.18*r.random());cx=x+np.cos(a)*h*.36*dx*r.random();cy=yb-(h*.62+np.sin(a)*h*.30)*dy;d.ellipse([cx-rr*dx,cy-rr*dy,cx+rr*dx,cy+rr*dy],fill=255)
        d.rectangle([x-h*.3*dx,yb-h*.5*dy,x+h*.3*dx,yb+4],fill=255)
a=np.asarray(im.resize((W,300),Image.LANCZOS)).astype(np.float32)/255;A=np.zeros((H,W),np.float32);A[y0:y0+300]=a[:min(300,H-y0)];A=np.maximum(A,(E<.02).astype(np.float32));
tone=(.45+.9*noise(160,2600,2))*(.75+.5*st(-.5,2.2,E));col=np.array([.040,.074,.022] if village else [.030,.066,.018])[None,None]*2.3*tone[...,None];fog=.34 if village else .26;col=col*(1-fog)+haze*.78*fog
field=np.array([.085,.150,.030] if village else [.045,.085,.028])*1.3*(.7+.5*noise(10,60,3))[...,None];low_=st(.05,-.5,E)[...,None];col=col*(1-low_)+(field*.75+haze*.25*.7)*low_
day=day*(1-A[...,None])+col*A[...,None];light=light*(1-A)+tone*.7*A;mask=np.maximum(mask,A)
out_=srgb(np.clip(day,0,1))*255+(r.random((H,W,1))-.5)*1.2;Image.fromarray(np.clip(out_+.5,0,255).astype(np.uint8)).save(f'{out}/pano{which}.png')
# ---- night: stars, a moon where the sun was, the same hills in blue, and lamps in the villages far away
sk=np.array([.0016,.0046,.0165])*st(0,60,E)[...,None]+np.array([.0070,.0150,.0340])*(1-st(0,60,E))[...,None];sk=np.broadcast_to(sk,(H,W,3)).copy()
n=5600;x=(r.random(n)*W).astype(int);ev=np.degrees(np.arcsin(r.random(n)*.995));y=row(ev).astype(int);b=r.random(n)**7
for i in range(n):
    s=(.05+1.2*b[i])*st(4,22,ev[i]);c=np.array([.86,.92,1.] if r.random()<.75 else [1.,.90,.76])
    if 1<=y[i]<H-1:
        for q in range(max(1,int(round(1/np.cos(np.radians(min(ev[i],80))))))):sk[y[i],(x[i]+q)%W]+=s*c
        if b[i]>.45:
            for q,p in ((-1,0),(1,0),(0,-1),(0,1)):sk[y[i]+q,(x[i]+p)%W]+=s*.33*c
cl=np.clip((sky.min(-1)-.22)/.5,0,1);cl=gaussian_filter(cl,2)[...,None]*st(3,14,E)[...,None];me=sun;mx=(45/360+.5)*W;dist=np.hypot((np.arange(W)-mx)[None]*360/W*np.cos(np.radians(me)),E-me)
sk=sk*(1-.7*cl)+cl*(np.array([.006,.010,.020])+np.array([.10,.12,.16])*np.exp(-dist/11)[...,None]);sk+=(np.exp(-dist/3.2)*.10+np.exp(-dist/14)*.026)[...,None]*np.array([.62,.76,1.])
sk=sk*(1-st(.52,.44,dist)[...,None])+(st(.50,.42,dist)*(1-.22*noise(60,420,3)))[...,None]*np.array([.95,.97,1.])
land=np.clip(light,0,1.2)[...,None]**1.3*np.array([.0085,.0150,.0225])+np.array([.0016,.0034,.0062]);M=mask[...,None];nt=sk*(1-M)+land*M
if village:
    for i in range(420):
        X=int((az_:=r.random())*W);Y=int(row(r.random()**3*1.1-.03));b_=.10+.6*r.random()**3
        for q in range(-3,4):
            for p in range(-4,5):
                if 0<=Y+q<H:nt[Y+q,(X+p)%W]+=np.array([1.,.62,.26])*b_*np.exp(-(q*q+p*p)/2.2)
else:
    for i in range(26):
        X=int(r.random()*W);Y=int(row(.3+3*r.random()));nt[Y-1:Y+2,max(0,X-1):X+2]+=np.array([1.,.62,.26])*(.06+.2*r.random())
o=srgb(nt)*255+(r.random((H,W,1))-.5)*1.3;Image.fromarray(np.clip(o+.5,0,255).astype(np.uint8)).save(f'{out}/night{which}.png')
