# one picture for near branches and distant trees, colour spread into the clear parts
import numpy as np,sys,io,base64
from PIL import Image
from scipy.ndimage import distance_transform_edt
D=sys.argv[1];A='../assets/'
def half(im,w,h):
    a=np.asarray(im.convert('RGBA')).astype(np.float32)/255;a[...,:3]*=a[...,3:];r=np.stack([np.asarray(Image.fromarray(a[...,k]).resize((w,h),Image.BOX if im.width%w==0 else Image.LANCZOS)) for k in range(4)],-1);r=np.clip(r,0,1);r[...,:3]/=np.maximum(r[...,3:],1e-4);return np.clip(r,0,1)
out=np.zeros((1280,1536,4),np.float32)
for i in range(6):
    im=Image.open(f't{i}.png');cell=half(im,256,512);out[:512,i*256:(i+1)*256]=cell
out[512:]=half(Image.open(A+'branch_c.webp'),1536,768)
m=out[...,3]<.05;ix=distance_transform_edt(m,return_distances=False,return_indices=True);out[...,:3]=out[ix[0],ix[1],:3]
im=Image.fromarray((out*255+.5).astype(np.uint8));im.save('spruce.png')
def put(name,im,q,lite,ql,**k):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6,**k);open(f'{D}/blobs/{name}.b64','w').write(base64.b64encode(b.getvalue()).decode());im.resize(lite,Image.LANCZOS).save(f'{D}/lite/{name}.webp',quality=ql,method=6,**k);print(name,im.size,len(b.getvalue()))
put('spruce',im,82,(768,640),78,exact=True,alpha_quality=85)
put('snow',Image.open(A+'snow.webp').convert('RGB'),78,(512,512),72)
put('trackn',Image.open(A+'track_n.webp').convert('RGB'),76,(512,768),70)
put('trackm',Image.open(A+'track_m.webp').convert('RGB').resize((512,768),Image.LANCZOS),82,(256,384),76)
put('ice',Image.open(A+'ice.webp').convert('RGB'),76,(512,512),74)
