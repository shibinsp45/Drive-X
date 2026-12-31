// ---- the land right around the car while it drives beside the road: a finer ground with its small bumps, grass and flowers that grow where the car is, and whole trees instead of the pictures of trees that stand farther away. All of it moves along with the car; what lies behind is used again in front. ----
const Meadow=(()=>{
const FEW=innerWidth<1000&&matchMedia('(pointer:coarse)').matches,{step}=Roads,{sin,cos,abs,min,max,floor,round,hypot}=Math
const N=FEW?32:56,CELL=FEW?1.6:1.25,R=(N-1)*CELL/2,mod=(a,n)=>((a%n)+n)%n
// ---- the ground: a grid of N by N points. A point keeps its place in the store as long as it is under the grid, so only new rows are worked out. ----
const key=new Int32Array(N*N*2).fill(1<<30),store=new Float32Array(N*N*6),pos=new Float32Array(N*N*3),nor=new Float32Array(N*N*3),at=new Float32Array(N*N*4),across=new Float32Array(N*N*2),mid={value:new T.Vector4(0,0,R,0)}
const g=new T.BufferGeometry();for(const [k,a,n] of [['position',pos,3],['normal',nor,3],['roadAt',at,4],['across',across,2]])g.setAttribute(k,new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage))
{const ix=[];for(let j=1;j<N;j++)for(let i=1;i<N;i++){const k=j*N+i;ix.push(k-N-1,k-1,k,k-N-1,k,k-N)}g.setIndex(ix)}
const skins={};let ground=null,seen=0,i0=1e9,j0=1e9
function skin(id){if(id<5)id=0;if(skins[id])return skins[id];const was=Turf().skin,m=was.clone();m.transparent=true;m.onBeforeCompile=sh=>{was.onBeforeCompile(sh);sh.uniforms.circle=mid;sh.fragmentShader='uniform vec4 circle;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a=(1.-smoothstep(circle.z*.70,circle.z*.97,length(vAt.xz-circle.xy)))*smoothstep(8.8,11.,abs(vRoadAt.x))*circle.w;\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'meadow'+id;return skins[id]=m}
function point(slot,gi,gj,from){
 const x=gi*CELL,z=gj*CELL;let q=Wild.find(x,z,from);if(abs(q.off)>.3)q=Wild.nearest(x,z,from);const m=q.s,d=q.d,k=slot*6,b=Wild.bumpy(x,z,m,d)
 key[slot*2]=gi;key[slot*2+1]=gj;store[k]=Wild.land(x,z,m,d)-(1-min(1,b*5))*.3;store[k+1]=d;store[k+2]=m;store[k+3]=courseId===6?Trail.water(m,d):0;store[k+4]=cos(angle(m));store[k+5]=sin(angle(m));return m}
function lay(cx,cz){
 const a=round(cx/CELL)-(N>>1),b=round(cz/CELL)-(N>>1);if(a===i0&&b===j0)return;i0=a;j0=b;let from=s
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const gi=a+i,gj=b+j,slot=mod(gj,N)*N+mod(gi,N);if(key[slot*2]!==gi||key[slot*2+1]!==gj)from=point(slot,gi,gj,i?from:s);const k=j*N+i,q=slot*6;pos[k*3]=gi*CELL;pos[k*3+1]=store[q];pos[k*3+2]=gj*CELL;at[k*4]=store[q+1];at[k*4+1]=store[q+2];at[k*4+2]=courseId===6?store[q+3]:0;at[k*4+3]=0;across[k*2]=store[q+4];across[k*2+1]=store[q+5]}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,l=i?k-1:k,r=i<N-1?k+1:k,u=j?k-N:k,o=j<N-1?k+N:k,x=(pos[l*3+1]-pos[r*3+1])/((i&&i<N-1?2:1)*CELL),z=(pos[u*3+1]-pos[o*3+1])/((j&&j<N-1?2:1)*CELL),n=1/hypot(x,1,z);nor[k*3]=x*n;nor[k*3+1]=n;nor[k*3+2]=z*n}
 for(const k in g.attributes)g.attributes[k].needsUpdate=true}
// ---- grass and flowers, in squares of eight metres. Every square has its own seed, so the same plants stand there when the car comes back. ----
const SQ=8,FAR=FEW?20:34,NEAR=FEW?7:12,KIND=['sward','grass','tall','fern','yellow','pink','broad'],HOLD=FEW?[900,220,160,90,90,60,50]:[3600,800,600,320,260,200,160]
const squares=new Map(),beds=KIND.map(()=>null);let gx=1e9,gz=1e9
function square(a,b){
 const id=a*20011+b;let q=squares.get(id);if(q)return q;if(squares.size>400)squares.clear();q=KIND.map(()=>({m:[],c:[]}));squares.set(id,q)
 let seed=(mod(a*7349+b*9151,2147483000)+77);const r=()=>(seed=seed*16807%2147483647)/2147483647;r();r()
 const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,P=new V,Z=new V,many=FEW?34:92;let from=s
 for(let i=0;i<many;i++){const x=(a+r())*SQ,z=(b+r())*SQ,u=r(),w1=r(),w2=r(),t1=r(),t2=r();let o=Wild.find(x,z,from);if(abs(o.off)>.3)o=Wild.nearest(x,z,from);const m=from=o.s,d=o.d;if(abs(d)<12.5||Wild.flood(m,d)>.05)continue
  const thick=Frost.noise(x/11,z/11),patch=Frost.noise(x/23+40,z/23);if(thick<.32&&u<.7)continue
  const y=Wild.land(x,z,m,d);if(abs(Wild.land(x+.8,z,m+0,d)-y)>.9||Country.on&&(y<Country.level+.7||y>Scenery.uni.snowAt.value-18+20*r()))continue
  const k=u<.74?0:u<.82?1:u<.90?2:u<.935&&thick>.5?3:u<.96&&patch>.55?4:u<.98&&patch<.40?5:u>.985&&thick>.55?6:0
  const size=k===0?.24+.34*w1*(.4+thick):k===1?.26+.30*w1:k===2?.5+.5*w1:k===3?.6+.6*w1:k===6?.7+.7*w1:.42+.4*w1,wide=k===0?.8+.5*w2:size
  q[k].m.push(...M.compose(P.set(x,y-.03,z),Q.setFromEuler(E.set(0,w2*6.28,0)),Z.set(wide,size,wide)).elements);q[k].c.push(.85+.3*t1,.95+.12*t2,.70+.25*t1)}
 for(const l of q){l.m=new Float32Array(l.m);l.c=new Float32Array(l.c)}return q}
function bed(k){
 const [near,far,mat]=Verdure.pieces(KIND[k]),make=(geo,n,m)=>{const o=new T.InstancedMesh(geo,m,n);o.setColorAt(0,new T.Color(1,1,1));o.frustumCulled=false;o.matrixAutoUpdate=false;o.receiveShadow=true;o.count=0;o.visible=false;S.add(o);return o}
 const m=mat(),was=m.onBeforeCompile;m.onBeforeCompile=sh=>{was(sh);sh.uniforms.circle=mid;sh.vertexShader='uniform vec4 circle;\n'+sh.vertexShader.replace('#include <project_vertex>',`transformed*=1.-smoothstep(${(FAR*.66).toFixed(1)},${(FAR-1).toFixed(1)},distance(instanceMatrix[3].xz,circle.xy));\n#include <project_vertex>`)};const name=m.customProgramCacheKey();m.customProgramCacheKey=()=>name+'meadow'
 return [make(near,round(HOLD[k]*.42),m),make(far,HOLD[k],m)]}
function grow(cx,cz){
 const a=floor(cx/SQ*2),b=floor(cz/SQ*2);if(a===gx&&b===gz)return;gx=a;gz=b;const n=Math.ceil(FAR/SQ),qx=floor(cx/SQ),qz=floor(cz/SQ),x0=car.position.x,z0=car.position.z
 KIND.forEach((_,k)=>{beds[k]??=bed(k);for(const o of beds[k])o.count=0})
 for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const x=(qx+i+.5)*SQ,z=(qz+j+.5)*SQ;if(hypot(x-cx,z-cz)>FAR+SQ*.6)continue;const near=hypot(x-x0,z-z0)<NEAR?0:1,q=square(qx+i,qz+j)
  q.forEach((l,k)=>{const o=beds[k][near],c=l.c.length/3,n0=o.count,n1=min(c,o.instanceMatrix.count-n0);if(n1<=0)return;o.instanceMatrix.array.set(n1<c?l.m.subarray(0,n1*16):l.m,n0*16);o.instanceColor.array.set(n1<c?l.c.subarray(0,n1*3):l.c,n0*3);o.count=n0+n1})}
 for(const two of beds)for(const o of two){o.visible=o.count>0;if(o.visible){o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true}}}
// ---- trees: a picture that turns to the camera is fine from afar. Near the car the picture makes room for a whole tree of the same kind and size. ----
const REACH=FEW?34:62,MOST=FEW?22:54,taken=new Set(),pools={},M=new T.Matrix4,NONE=new T.Matrix4().makeScale(0,0,0),Q=new T.Quaternion,UP=new V(0,1,0),P=new V,Z=new V;let tx=1e9,tz=1e9
function pool(id,k){const name=id+':'+k;if(pools[name])return pools[name];const parts=id===5?Frost.timber(+k):id===6?Verdure.timber(+k):Country.timber(+k);return pools[name]=parts.map(([geo,mat,shade])=>{const o=new T.InstancedMesh(geo,mat,MOST);o.frustumCulled=false;o.matrixAutoUpdate=false;o.castShadow=true;o.receiveShadow=!FEW;if(shade)o.customDepthMaterial=shade;o.count=0;o.visible=false;S.add(o);return o})}
function back(q){if(q.pic.parent){q.pic.setMatrixAt(q.i,q.stood);q.pic.instanceMatrix.needsUpdate=true}taken.delete(q)}
function trees(x,z,all=true){
 if(hypot(x-tx,z-tz)<5&&all)return;tx=x;tz=z;for(const q of [...taken])if(!all||hypot(q.x-x,q.z-z)>REACH+7)back(q)
 const list={};if(all){const n=Math.ceil(REACH/10),a=floor(x/10),b=floor(z/10);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const q of Wild.grid.get((a+i)*7919+b+j)||[])if(q.pic&&!taken.has(q)&&hypot(q.x-x,q.z-z)<REACH&&taken.size<MOST*3){q.stood??=(q.pic.getMatrixAt(q.i,M),M.clone());q.pic.setMatrixAt(q.i,NONE);q.pic.instanceMatrix.needsUpdate=true;taken.add(q)}}
 for(const q of taken)(list[q.tree]??=[]).push(q)
 for(const name in pools)for(const o of pools[name])o.count=0
 for(const k in list){const parts=pool(courseId,k);list[k].slice(0,MOST).forEach((q,i)=>{const e=q.stood.elements,h=e[5],w=courseId===5?h/Frost.TALL[k]:h*.98,t=courseId===5?h/Frost.TALL[k]:h;M.compose(P.set(e[12],e[13]+(courseId===5?.2:.1),e[14]),Q.setFromAxisAngle(UP,(q.x*13+q.z*7)%6.28),Z.set(w,t,w));for(const o of parts)o.setMatrixAt(i,M)});for(const o of parts){o.count=min(MOST,list[k].length);o.instanceMatrix.needsUpdate=true}}
 for(const name in pools)for(const o of pools[name])o.visible=o.count>0}
// ---- once per picture ----
function frame(dt){
 const on=Wild.loose&&!garage;seen=clamp(seen+(on?dt*2.6:-dt*4),0,1);if(!on&&!seen){if(ground?.visible)rest();return}
 const h=angle(s)+yaw,f=R*.38,x=car.position.x,z=car.position.z,cx=x+sin(h)*f,cz=z-cos(h)*f;ground??=(()=>{const o=new T.Mesh(g,skin(courseId));o.frustumCulled=false;o.matrixAutoUpdate=false;o.receiveShadow=true;o.renderOrder=-2;S.add(o);return o})()
 ground.material=skin(courseId);ground.visible=true;mid.value.set(cx,cz,R,seen);lay(cx,cz);if(abs(w)>14||taken.size)trees(x,z);if(courseId!==5&&abs(w)>5)grow(x+sin(h)*FAR*.35,z-cos(h)*FAR*.35)}
function rest(){if(ground)ground.visible=false;for(const two of beds)if(two)for(const o of two){o.visible=false;o.count=0}gx=1e9;if(taken.size)trees(0,0,false);tx=1e9;for(const k in pools)for(const o of pools[k])o.visible=false}
// a new world: nothing of the old one is remembered
function clear(){taken.clear();rest();for(const name in pools)if(+name.split(':')[0]<5){for(const o of pools[name])S.remove(o),o.dispose();delete pools[name]} // the firs of the village use the pictures of their road
 key.fill(1<<30);squares.clear();i0=1e9;seen=0}
return {frame,rest,clear,get taken(){return taken},get beds(){return beds}}
})()
