# Step 1 of the night skies: finds the ridge line in the four mountain panoramas (pano0.img to pano3.img, the pictures of src/blobs unpacked) and writes sky.npy.
import numpy as np, sys, base64
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS=None
from scipy.ndimage import gaussian_filter, uniform_filter
out=[]
for i in range(4):
    im=np.asarray(Image.open(f'pano{i}.img').convert('RGB')).astype(np.float32)/255
    g=im.mean(2); hp=np.abs(g-gaussian_filter(g,2.2,mode=('nearest','wrap')))
    # local texture, and how un-sky the hue is (green land)
    tex=uniform_filter(hp,(9,13),mode=('nearest','wrap'))
    green=np.clip((im[...,1]-im[...,2])*6,0,1) if i!=2 else np.clip((.42-g)*6,0,1)
    f=np.clip(tex/.012,0,2.2)+green*1.5
    # reduce to 2048 x 1280
    f=f.reshape(1280,2048,4).mean(2)
    water=1145
    f=f[:water]; tau=.62 if i!=2 else .8
    c=np.cumsum(f-tau,0)            # cost of taking rows 0..y as sky
    lam=.35; W=2048; cost=c[:, :].copy()
    # viterbi, wrapped by running twice
    order=list(range(W))*2; D=cost[:,0].copy(); back=[]
    ys=np.arange(water)
    for k in order[1:]:
        # distance transform with linear penalty
        A=D.copy(); arg=ys.copy()
        for y in range(1,water): pass
        # vectorised lower envelope via cumulative min
        a=np.minimum.accumulate(D-lam*ys); ia=np.maximum.accumulate(np.where(D-lam*ys==a,ys,0))
        b=np.minimum.accumulate((D+lam*ys)[::-1])[::-1]; ib0=np.where((D+lam*ys)==b,ys,water-1); ib=np.minimum.accumulate(ib0[::-1])[::-1]
        up=a+lam*ys; dn=b-lam*ys
        pick=np.where(up<=dn,ia,ib); back.append(pick); D=np.minimum(up,dn)+cost[:,k]
    y=int(D.argmin()); path=[y]
    for b in back[::-1]: y=int(b[y]); path.append(y)
    path=np.array(path[::-1])[W:]
    out.append(path)
    v=(im*255).astype(np.uint8).copy()
    for x in range(2048): v[max(0,path[x]-2):path[x]+1, x*4:x*4+4]=[255,0,0]
    Image.fromarray(v[620:1200]).resize((2048*2,290*1)).crop((0,0,4096,290)).save(f'sk{i}.png')
np.save('sky.npy',np.array(out))
