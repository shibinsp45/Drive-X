# Step 2: cleans that line and writes ridge.npy.
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
from scipy.ndimage import gaussian_filter, uniform_filter1d, median_filter
P=np.load('sky.npy').astype(float); res=[]
def vit(score,lam,lo,hi):           # score rows x cols, maximise, linear slope penalty
    H,W=score.shape; ys=np.arange(H); c=-score.copy()
    for x in range(W): c[:max(0,lo[x]),x]+=9; c[min(H,hi[x]):,x]+=9
    D=c[:,0].copy(); back=[]
    for k in (list(range(W))*2)[1:]:
        a0=D-lam*ys; a=np.minimum.accumulate(a0); ia=np.maximum.accumulate(np.where(a0==a,ys,0))
        b0=D+lam*ys; b=np.minimum.accumulate(b0[::-1])[::-1]; ib=np.minimum.accumulate(np.where(b0==b,ys,H-1)[::-1])[::-1]
        u=a+lam*ys; d=b-lam*ys; back.append(np.where(u<=d,ia,ib)); D=np.minimum(u,d)+c[:,k]
    y=int(D.argmin()); path=[y]
    for q in back[::-1]: y=int(q[y]); path.append(y)
    return np.array(path[::-1])[W:]
for i in range(4):
    im=np.asarray(Image.open(f'pano{i}.img').convert('RGB')).astype(np.float32)/255
    im4=im.reshape(1280,4096,2,3).mean(2)
    up=uniform_filter1d(im4,5,axis=0,origin=0); a=np.roll(up,4,0); b=np.roll(up,-4,0)   # a: above, b: below
    e=np.abs(a-b).sum(2); dark=(a-b).mean(2)
    hp=np.abs(im4.mean(2)-gaussian_filter(im4.mean(2),2)); calm=np.roll(uniform_filter1d(hp,13,axis=0),9,0) # sky above must be smooth
    s=e+np.clip(dark,-.2,.4)*(1.6 if i==2 else .5)-calm*(9 if i!=2 else 4)
    base=np.interp((np.arange(4096)+.5)/2-.5,np.arange(2048),P[i])
    if i==2:
        lo=np.full(4096,860);hi=np.full(4096,1128)
    else:
        m=np.minimum(base,median_filter(base,301,mode='wrap')+60);lo=(m-4).astype(int);hi=(m+34).astype(int)
    y=vit(s,.012 if i!=2 else .03,lo,hi); res.append(y)
    v=(im4*255).astype(np.uint8).copy(); 
    for x in range(4096): v[y[x]-1:y[x]+1,x]=[255,0,0]
    Image.fromarray(v[640:1180]).save(f'r{i}.png')
np.save('ridge.npy',np.array(res))
o=Image.new('RGB',(2048,270*4))
for i in range(4): o.paste(Image.open(f'r{i}.png').resize((2048,270)),(0,270*i))
o.save('r.png')
z=Image.new('RGB',(1500,1640))
for i,x in enumerate([1200,1900,2500,300]): z.paste(Image.open(f'r{i}.png').crop((x,120,x+1500,530)),(0,410*i))
z.save('rz.png')
