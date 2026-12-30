# Day: smooth zenith and misty ground. Night: the same mountains by moonlight, stars and northern lights.
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates
W,H=8192,1280
def load(k):
    im=Image.new('RGB',(W,H))
    for i in range(8): im.paste(Image.open(f'{k}{i}.png').convert('RGB'),(i*1024,0))
    return np.asarray(im).astype(np.float32)/255
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c): c=np.clip(c,0,1);return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
day=lin(load('s')).astype(np.float32);land=(load('m')[...,0]>.3).astype(np.float32)
v=1-(np.arange(H)+.5)/H;elev=48*(np.exp(v/.91023923)-1)-6
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# the first row of mountain from above, per column, and the last one from below
top=np.where(land[:H-90].max(0)>0,land.argmax(0),H-150);bottom=H-1-land[::-1].argmax(0)
print('ridge',elev[top].min(),elev[top].max(),'foot',elev[bottom].min(),elev[bottom].max())
yy=np.arange(H)[:,None]
# zenith
k=np.searchsorted(-elev,-57);zen=day[k-4:k+4].mean((0,1));f=st(47,62,elev)[:,None,None]
blur=gaussian_filter1d(day,60,axis=1,mode='wrap');day=day*(1-f)+(blur[k][None]*(1-st(60,80,elev)[:,None,None])+zen*st(60,80,elev)[:,None,None])*f
# below the foot of the mountains: snow in the mist
w=(land*(E0:=st(6,-1,elev))[:,None]);flat=(day*w[...,None]).sum(0)/np.maximum(w.sum(0),1)[:,None];ok=np.minimum(w.sum(0)/40,1)
sm=lambda q:gaussian_filter1d(q,220,axis=0,mode='wrap');foot=sm(flat*ok[:,None])/np.maximum(sm(ok),.02)[:,None]*1.04
hole=(land<.5)&(yy>top[None]);g=np.maximum(np.clip(gaussian_filter(hole.astype(np.float32),9)*1.8,0,1),st(2.6,-1.4,elev)[:,None]*.92);az0=((np.arange(W)+.5)/W-.5)*360;gap=np.exp(-((az0+2)/17)**4)[None];g=np.maximum(g,st(3.4,1.05,elev)[:,None]*gap)[...,None];day=day*(1-g)+foot[None]*g
day=np.clip(day,0,1)
# a little more bite: the pack's picture is graded after, ours is painted
l=day@np.array([.2126,.7152,.0722]);day=np.clip(l[...,None]+(day-l[...,None])*1.06,0,1).astype(np.float32)
Image.fromarray((srgb(day)*255+.5).astype(np.uint8)).save('pano4.png')
# ---- night
r=np.random.default_rng(41)
def noise(h,w,o=5,g=.55):
    t=np.zeros((H,W),np.float32);a=1
    for _ in range(o):
        n=r.random((h+3,w)).astype(np.float32);n=np.concatenate([n[:,-2:],n,n[:,:3]],1)
        t+=a*map_coordinates(n,np.meshgrid(np.linspace(1,h+1,H),2+np.arange(W)/W*w,indexing='ij'),order=2,mode='nearest').astype(np.float32);a*=g;h*=2;w*=2
    return (t-t.min())/(t.max()-t.min())
az=((np.arange(W)+.5)/W-.5)*360;E=elev[:,None]
sky=np.array([.0016,.0050,.0190])*st(0,60,E)[...,None]+np.array([.0085,.0240,.0560])*(1-st(0,60,E))[...,None]
sky=np.broadcast_to(sky,(H,W,3)).copy()
# stars: fewer near the horizon, a few bright ones, stretched so that they are round in the sky
n=5200;u=r.random(n);ev=np.degrees(np.arcsin(r.random(n)*.995));x=(u*W).astype(int);y=((1-np.log(1+(ev+6)/48)*.91023923)*H).astype(int);m=r.random(n)**7
for i in range(n):
    s=.35+.65*m[i];b=(.05+1.3*m[i])*st(3,20,ev[i]);c=np.array([.86,.92,1.] if r.random()<.75 else [1.,.90,.76]);wd=max(1,int(round(1/np.cos(np.radians(min(ev[i],80))))));
    if 1<=y[i]<H-1:
        for d in range(wd): sky[y[i],(x[i]+d)%W]+=b*c
        if m[i]>.45: sky[y[i]-1,x[i]]+=b*.35*c;sky[y[i]+1,x[i]]+=b*.35*c;sky[y[i],(x[i]+wd)%W]+=b*.35*c;sky[y[i],x[i]-1]+=b*.35*c
# northern lights: three curtains, bright at the lower edge, fading in fine rays towards the zenith
rays=gaussian_filter1d(r.random(W).astype(np.float32),5,mode='wrap')*.6+gaussian_filter1d(r.random(W).astype(np.float32),26,mode='wrap')*1.6;rays=(rays-rays.min())/(rays.max()-rays.min())
soft=noise(2,14)[0];aur=np.zeros((H,W,3),np.float32);a=np.radians(az)
for base,amp,f1,ph,wide,mid,power in [(17,5,3,.4,62,-38,1.),(25,6,2,2.1,80,30,.62),(14,3,5,1.3,46,118,.5)]:
    low=base+amp*np.sin(f1*a+ph)+1.8*np.sin(9*a+ph*3)+.7*np.sin(23*a+ph);d=np.abs((az-mid+180)%360-180);on=np.exp(-(d/wide)**4)
    h=E-low[None];body=np.where(h>0,np.exp(-h/(7+11*rays[None])),np.exp(-(h/(1.5+2.6*soft[None]))**2))*(.35+.85*rays[None]**1.6)*on[None]*power
    mix=st(2,24,h)[...,None];aur+=body[...,None]*(np.array([.035,.30,.125])*(1-mix)+np.array([.085,.055,.20])*mix)
cloud=noise(5,9)[...,None];sky=sky+aur*.46*(1-.6*st(.45,.75,cloud))+st(.52,.85,cloud)*np.array([.0035,.0062,.0125])
# moon where the day's sun was: az 45, low
mx=(45/360+.5)*W;me=17.;my=(1-np.log(1+(me+6)/48)*.91023923)*H;dx=(np.arange(W)-mx)*360/W*np.cos(np.radians(me));dy=E-me;d=np.hypot(dx[None],dy)
sky+=(np.exp(-d/3.4)*.10+np.exp(-d/14)*.030)[...,None]*np.array([.62,.76,1.]);disc=st(.50,.42,d)*(1.-.22*noise(60,420,3))
sky=sky*(1-st(.52,.44,d)[...,None])+disc[...,None]*np.array([.95,.97,1.])*1.0+sky*0
# mountains: the day's light and shade, cooled down, slightly green under the lights
L=(day@np.array([.2126,.7152,.0722]));near=st(0,260,(yy-top[None]).astype(np.float32));peak=gaussian_filter(L,1.0)
rock=(L**1.75)[...,None]*np.array([.060,.092,.170])*1.05+np.array([.0014,.0032,.0078]);glow=gaussian_filter1d(aur.max(0)[...,1],220,mode='wrap')[None,:,None]
rock+=(L**1.4)[...,None]*glow*np.array([.03,.15,.08])*.8
mist=np.array([.0075,.0170,.0360]);rock=rock*(1-.42*near[...,None])+mist*.42*near[...,None]
M=gaussian_filter1d(np.maximum(land,(yy>top[None]).astype(np.float32)),.6,axis=0)[...,None];night=sky*(1-M)+rock*M
out=srgb(night)*255+(r.random((H,W,1))-.5)*1.3
Image.fromarray(np.clip(out+.5,0,255).astype(np.uint8)).save('night4.png')
for f in ('pano4','night4'): Image.open(f+'.png').resize((2048,320),Image.LANCZOS).save(f+'-s.jpg',quality=90)
