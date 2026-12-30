# Step 3: python3 bake.py <0|1|2|3> paints the night version. Run the three in one folder with the panoramas; needs numpy, scipy and pillow.
# Night versions of the mountain panoramas: the same mountains by moonlight, a new sky with stars and thin cloud, and small towns along the shore.
import numpy as np, sys
_a=np.array
np_array=lambda x,d=np.float32:_a(x,d)
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, zoom
Image.MAX_IMAGE_PIXELS=None
W,H=8192,1280; ridge=np.load('ridge.npy').astype(np.float32); base=np.load('sky.npy')
v=1-(np.arange(H)+.5)/H; elev=48*(np.exp(v/.91023923)-1)-6            # degrees above the horizon, per row
az=((np.arange(W)+.5)/W-.5)*360                                        # degrees from straight ahead, per column
row=lambda e:(1-np.log(1+np.maximum(e+6,0)/48)*.91023923)*H-.5
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c): c=np.clip(c,0,1);return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
def noise(r,h,w,o=5,g=.55):
    t=np.zeros((H,W),np.float32);a=1
    for k in range(o):
        n=r.random((h+3,w)).astype(np.float32);n=np.concatenate([n[:,-2:],n,n[:,:3]],1)
        yy=np.linspace(1,h+1,H);xx=2+np.arange(W)/W*w
        from scipy.ndimage import map_coordinates
        c=map_coordinates(n,np.meshgrid(yy,xx,indexing='ij'),order=2,mode='nearest').astype(np.float32);t+=a*c;a*=g;h*=2;w*=2
    return (t-t.min())/(t.max()-t.min())
#        sky: zenith, horizon, town glow | towns: how much, how high they climb | moon: elevation, size
SET=[dict(top=(.0022,.0062,.0230),low=(.0125,.0290,.0760),glow=1.0,towns=1.0,climb=1.0,moon=34.,size=.62,seed=5),
     dict(top=(.0020,.0056,.0205),low=(.0105,.0250,.0640),glow=.35,towns=.22,climb=.8,moon=34.,size=.62,seed=11),
     dict(top=(.0040,.0066,.0245),low=(.0240,.0280,.0700),glow=1.5,towns=1.5,climb=1.15,moon=13.7,size=.80,seed=23),
     dict(top=(.0018,.0054,.0215),low=(.0110,.0280,.0740),glow=.28,towns=.16,climb=.8,moon=34.,size=.62,seed=31)]
def bake(i):

    q=SET[i];r=np.random.default_rng(q['seed']);day=np.asarray(Image.open(f'pano{i}.img').convert('RGB')).astype(np.float32)/255
    y=ridge[i].copy();b=np.interp((np.arange(4096)+.5)/2-.5,np.arange(2048),base[i])
    if i==1:
        bad=np.zeros(4096,bool);bad[2590:2660]=y[2590:2660]>np.median(y[2560:2590])+40;x=np.arange(4096);y[bad]=np.interp(x[bad],x[~bad],y[~bad])
    from scipy.ndimage import maximum_filter1d as mx,minimum_filter1d as mn
    op=lambda a,n:mn(mx(a,n,mode='wrap'),n,mode='wrap');cl_=lambda a,n:mx(mn(a,n,mode='wrap'),n,mode='wrap')   # y grows downwards
    y=op(y,7);y=cl_(y,41);y=op(y,9)
    for _ in range(2):                                   # no cliffs steeper than a mountain
        for k in list(range(1,4096))+list(range(1,60)): y[k%4096]=max(y[k%4096],y[k-1]-1.7)
        for k in list(range(4094,-1,-1)): y[k]=max(y[k],y[(k+1)%4096]-1.7)
    y=gaussian_filter1d(y,1.3,mode='wrap')
    y=np.interp((np.arange(W)+.5)/2-.5,np.arange(4096),y,period=4096)
    land=np.clip((np.arange(H)[:,None]-(y[None]+3.2))/4.5+.5,0,1).astype(np.float32)
    e=elev[:,None].astype(np.float32);sea=int(round(row(np.array(.12))))
    # towns: clusters along the shore
    x=np.arange(W);dens=np.zeros(W)
    for _ in range(16): 
        c=r.random()*W;s=60+r.random()**2*420;d=(x-c+W/2)%W-W/2;dens+=np.exp(-(d/s)**2)*(.25+r.random())
    dens=np.clip(dens,0,1.6)+.10;dens*=q['towns']
    lights=np.zeros((H,W,3),np.float32);SOD=np.array([1,.62,.26]);WARM=np.array([1,.80,.52]);COLD=np.array([.80,.90,1.0]);RED=np.array([1,.16,.08])
    prob=dens/dens.sum();n=int(5200*dens.mean()/.6)
    xs=r.choice(W,n,p=prob);hh=np.abs(r.gamma(1.15,.42*q['climb'],n))+.10
    top=48*(np.exp((1-(y[xs]+.5)/H)/.91023923)-1)-6
    def dot(px,py,col,p):
        if 0<=py<H: lights[py,px%W]+=col*p
    for xx,h0,t in zip(xs,hh,top):
        if h0>t*.62: continue
        k=r.random();col=SOD if k<.55 else WARM if k<.86 else COLD if k<.985 else RED
        dot(xx,int(row(np.array(h0))),col,min(3.2,.16*np.exp(r.normal(0,.85))*(1.25 if h0<.5 else 1)))
    for _ in range(int(26*q['towns'])+3):               # streets that climb the slopes: evenly spaced lamps
        cx=r.choice(W,p=prob);h0=.18+r.random()*.5;m=int(12+r.random()*46);dx=(3.5+r.random()*4)*(1 if r.random()<.5 else -1);slope=r.normal(0,.012)+.004;wob=r.random()*9
        for k in range(m):
            h1=h0+slope*k+.05*np.sin(k*.32+wob);X=int(cx+dx*k)%W;t=48*(np.exp((1-(y[X]+.5)/H)/.91023923)-1)-6
            if .12<h1<t*.6: dot(X,int(row(np.array(h1))),SOD,.55)
    for k in range(0,W,5):                               # the promenade right on the water
        if r.random()<min(.9,dens[k]*.8): dot(k+r.integers(3),int(row(np.array(.17))),SOD if r.random()<.75 else WARM,.42*np.exp(r.normal(0,.4)))
    lights[sea+1:]=0
    wrap=('nearest','wrap')
    halo=sum(k*gaussian_filter(lights,(s,s,0),mode=('nearest','wrap','nearest')) for s,k in [(.62,1.9),(2.4,2.2),(9,3.4)])
    # sky
    near=(gaussian_filter1d(dens,260,mode='wrap')[None]*q['glow']).astype(np.float32)
    f=np.exp(-np.maximum(e,0)/11.)[...,None];sky=np.array(q['top'])*(1-f)+np.array(q['low'])*f
    sky=np.repeat(sky.astype(np.float32),W,1)
    sky+=(near*np.exp(-np.maximum(e,0)/3.2))[...,None]*np.array([.050,.030,.016])+(near*np.exp(-np.maximum(e,0)/9.))[...,None]*np.array([.012,.009,.009])
    ma=45.;az32=az.astype(np.float32);da=(az32[None]-ma)*np.cos(np.radians(e));de=e-q['moon'];md=np.sqrt(da*da+de*de)
    c1=noise(r,5,14,6);c2=noise(r,3,9,5)
    cloud=np.clip((c1*.62+c2*.5-.60)/.26,0,1)*np.clip(e/5,0,1)*np.clip((60-e)/25,.15,1);cloud=cloud*cloud*(3-2*cloud)*.8
    # stars, fewer near the horizon and behind cloud
    st=np.zeros((H,W,3),np.float32);m=5200;ee=np.degrees(np.arcsin(r.random(m)*.97+.02));sx=(r.random(m)*W).astype(int);sy=row(ee).astype(int);mag=.10*(1-r.random(m))**-.62
    tint=np.where(r.random((m,1))<.25,np.array([[1,.84,.66]]),np.array([[.78,.88,1.]]))
    for a,b2,c,t in zip(sx,sy,np.minimum(mag,1.5),tint):
        if 0<=b2<H: st[b2,a]+=c*t
    ext=np.clip((e-2)/16,0,1)[...,None]*(1-cloud)[...,None];st=(gaussian_filter(st,(.50,.50,0),mode=('nearest','wrap','nearest'))*1.75+gaussian_filter(st,(1.6,1.6,0),mode=('nearest','wrap','nearest'))*.42)*ext
    lit=np.exp(-md/16.)*.085+np.exp(-md/5.)*.10
    cl=np.array([.0125,.0185,.0350])+lit[...,None]*np.array([.80,.90,1.])+(near*np.exp(-np.maximum(e,0)/9.))[...,None]*np.array([.045,.030,.020])
    sky=sky*(1-.72*cloud[...,None])+cl*cloud[...,None]*(.45+.75*c1)[...,None]+st*np.clip((md-1.2)/2,0,1)[...,None]
    sky+=(np.exp(-md/7.)*.050+np.exp(-md/2.1)*.16)[...,None]*np.array([.70,.84,1.])*(1-.35*cloud)[...,None]
    crater=1-.30*np.clip(noise(r,900,2600,3)*2.4-1.0,0,1) if False else 1-.26*np.clip(np.sin(da*4.1+1)*np.sin(de*5.3+.4)+.25*np.sin(da*11)*np.sin(de*9),0,1)
    disc=np.clip((q['size']-md)*14+.5,0,1);sky=sky*(1-disc[...,None])+(disc*crater*(1-.35*cloud))[...,None]*np.array([.95,.97,.93])
    # mountains by moonlight
    d=lin(day);L=d@np.array([.25,.62,.13],np.float32)
    if i==2: L=L*1.7
    snow=np.clip((L-.22)/.45,0,1);g=(.010+.052*L+.060*snow*L)
    ground=g[...,None]*np.array([.44,.66,1.18])*(1-.25*snow[...,None])+snow[...,None]*L[...,None]*.012
    far=np.exp(-np.maximum(e,0)/2.6)*.50;mist=np.array(q['low'])*.42+near[...,None]*np.array([.020,.012,.006])
    ground=ground*.72*(1-far[...,None])+mist*far[...,None]
    ground+=gaussian_filter(lights,(16,40,0),mode=('nearest','wrap','nearest'))*np.array([.9,.62,.4])*2.2
    out=sky*(1-land[...,None])+ground*land[...,None]+halo
    # below the waterline: what the lake shows far out
    for k in range(sea+1,H):
        j=int(np.clip(row(np.array(-elev[k]*1.0+.24)),0,sea-1));out[k]=(.66*out[j]+.34*out[max(0,j-9)])*.62+np.array([.0010,.0022,.0052])
    out=out.astype(np.float32);out[sea+2:]=gaussian_filter(out[sea+2:],(2.2,1.1,0),mode=('nearest','wrap','nearest'))
    s=srgb(out)*255+r.normal(0,.55,(H,W,1))
    im=Image.fromarray(np.clip(s+.5,0,255).astype(np.uint8));im.save(f'night{i}.png');im.save(f'night{i}.jpg',quality=86,subsampling=0,optimize=True)
bake(int(sys.argv[1]))
