// ---- car models: opens the packed form written by src/pack.mjs and returns the ordinary GLB file ----
const Unpack=(()=>{
// Browsers without DecompressionStream (iPhones before iOS 16.4) open the data here instead
function inflate(d,size){
 const out=new Uint8Array(size),LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0]
 const DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13]
 let at=0,hold=0,n=0,o=0
 const bits=k=>{while(n<k){hold|=d[at++]<<n;n+=8}const v=hold&(1<<k)-1;hold>>>=k;n-=k;return v}
 const tree=len=>{const count=new Uint16Array(16),from=new Uint16Array(16),sym=new Uint16Array(len.length);for(const l of len)count[l]++;count[0]=0;for(let i=1;i<16;i++)from[i]=from[i-1]+count[i-1];len.forEach((l,i)=>{if(l)sym[from[l]++]=i})
  // a table for the first 9 bits, and bit by bit beyond that
  const fast=new Uint16Array(512);let code=0,k=0;for(let l=1;l<=9;l++){for(let i=0;i<count[l];i++,k++,code++){let r=0;for(let b=0;b<l;b++)r|=(code>>b&1)<<l-1-b;for(let j=r;j<512;j+=1<<l)fast[j]=sym[k]<<4|l}code<<=1}
  return{count,sym,fast}}
 const next=t=>{while(n<15&&at<d.length){hold|=d[at++]<<n;n+=8}const q=t.fast[hold&511];if(q){hold>>>=q&15;n-=q&15;return q>>4}
  let code=0,first=0,i=0;for(let l=1;l<16;l++){code|=hold&1;hold>>>=1;n--;const c=t.count[l];if(code-c<first)return t.sym[i+code-first];i+=c;first=first+c<<1;code<<=1}throw Error('damaged file')}
 for(let last=0;!last;){last=bits(1);const type=bits(2)
  if(!type){at-=n>>3;hold=n=0;const len=d[at]|d[at+1]<<8;at+=4;out.set(d.subarray(at,at+len),o);at+=len;o+=len;continue}
  let lit,dist
  if(type===1){lit=tree(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));dist=tree(Array(30).fill(5))}
  else{const hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,cl=Array(19).fill(0);for(let i=0;i<hc;i++)cl[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]]=bits(3)
   const t=tree(cl),len=[];while(len.length<hl+hd){const s=next(t);if(s<16)len.push(s);else{const v=s===16?len[len.length-1]:0;for(let k=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);k--;)len.push(v)}}
   lit=tree(len.slice(0,hl));dist=tree(len.slice(hl))}
  for(;;){const s=next(lit);if(s<256){out[o++]=s;continue}if(s===256)break
   const len=LB[s-257]+bits(LX[s-257]),q=next(dist),back=DB[q]+bits(DX[q]);for(let k=0;k<len;k++,o++)out[o]=out[o-back]}}
 return out}
async function open(d,size){
 if(typeof DecompressionStream==='function')try{return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}catch{}
 return inflate(d,size)}
// Which numbers belong together, in the order of the file: the same list for packing and unpacking
const WIDTH={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}
function plan(J){
 const list=[],seen=new Set,add=(i,kind)=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],at=(v.byteOffset||0)+(a.byteOffset||0);if(seen.has(at))return;seen.add(at);list.push({kind,at,count:a.count,n:WIDTH[a.type],i})}
 for(const m of J.meshes)for(const q of m.primitives){if(q.indices!=null)add(q.indices,'index');for(const k in q.attributes)add(q.attributes[k],k==='POSITION'?'place':k==='NORMAL'?'normal':k==='TANGENT'?'tangent':'plain')}
 return list}
const PARTS={place:3,normal:2,tangent:3,plain:0} // how many 16-bit numbers are kept per point; plain: as many as there are
const parts=q=>PARTS[q.kind]||q.n
// d: a small head (sizes), then the file description, the steps, the numbers split into low and high bytes, and the pictures
function build(d){
 const head=new Uint32Array(d.buffer.slice(d.byteOffset,d.byteOffset+20)),[jsonSize,binSize,stepCount,wide,rest]=head;let at=20
 const text=d.subarray(at,at+=jsonSize),J=JSON.parse(new TextDecoder().decode(text)),steps=new Float32Array(d.buffer.slice(d.byteOffset+at,d.byteOffset+(at+=stepCount*4)))
 const pad=jsonSize+3&~3,out=new ArrayBuffer(28+pad+binSize),u8=new Uint8Array(out),dv=new DataView(out),bin=28+pad
 dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.byteLength,true);dv.setUint32(12,pad,true);dv.setUint32(16,0x4E4F534A,true);u8.fill(32,20,20+pad);u8.set(text,20);dv.setUint32(20+pad,binSize,true);dv.setUint32(24+pad,0x004E4942,true)
 const list=plan(J),low=d.subarray(at,at+=wide),high=d.subarray(at,at+=wide);let k=0,s=0;const val=new Int32Array(4),three=[0,0,0]
 const unfold=(x,y)=>{let z=1-abs(x)-abs(y);if(z<0){const a=(1-abs(y))*(x<0?-1:1);y=(1-abs(x))*(y<0?-1:1);x=a}const l=Math.hypot(x,y,z)||1;three[0]=x/l;three[1]=y/l;three[2]=z/l},abs=Math.abs
 for(const kind of ['index','place','normal','tangent','plain'])for(const q of list){if(q.kind!==kind)continue
  const o=bin+q.at
  if(kind==='index'){const f=new Uint32Array(out,o,q.count);let v=0;for(let i=0;i<q.count;i++,k++){const z=low[k]|high[k]<<8;v=v+(z>>>1^-(z&1))&65535;f[i]=v}continue}
  const f=new Float32Array(out,o,q.count*q.n),m=parts(q),scaled=kind==='place'||kind==='plain',from=s;if(scaled)s+=m*2
  for(let c=0;c<m;c++){let v=0,x=scaled?steps[from+c*2]:0,step=scaled?steps[from+c*2+1]:1;for(let i=0;i<q.count;i++,k++){const z=low[k]|high[k]<<8;v=v+(z>>>1^-(z&1))&65535;f[i*q.n+c]=scaled?x+v*step:v}}
  if(kind==='normal')for(let i=0;i<f.length;i+=3){unfold(f[i]/2047.5-1,f[i+1]/2047.5-1);f[i]=three[0];f[i+1]=three[1];f[i+2]=three[2]}
  if(kind==='tangent')for(let i=0;i<f.length;i+=4){const w=f[i+2]?1:-1;unfold(f[i]/511.5-1,f[i+1]/511.5-1);f[i]=three[0];f[i+1]=three[1];f[i+2]=three[2];f[i+3]=w}}
 for(const im of J.images||[]){const v=J.bufferViews[im.bufferView];u8.set(d.subarray(at,at+=v.byteLength),bin+(v.byteOffset||0))}
 return out}
return{plan,parts,inflate,open,build,async model(d){const size=d[0]|d[1]<<8|d[2]<<16|d[3]<<24;return build(await open(d.subarray(4),size))}}
})()
