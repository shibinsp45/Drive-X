// ---- Midnight Bridge: four lanes over a wide strait, hung between tall towers. The road repeats itself exactly after its 4800 m, so a drive without end never jumps. ----
const Strait=(()=>{
const FROM=-740,EDGE=8.3,TOWER=600,FIRST=300,TOP=84,OUT=10.6 // where the deck begins behind the start · half its width · metres between towers, the first one, how high above the deck, how far out they and the cables stand
const till=()=>L+860
// A cross-section [across, up] pulled along the road. `lift` raises it metre by metre (the main cables).
function sweep(pts,step,mat,{wide=2,long=6,lift=null,smooth=false,reach=6000}={}){
 const pos=[],nor=[],uv=[],ix=[],to=till(),rows=[];for(let m=FROM;m<to;m+=step)rows.push(m);rows.push(to);let k=0
 for(let i=1;i<pts.length;i++){const A=pts[i-1],B=pts[i],l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=[-(B[1]-A[1])/l,(B[0]-A[0])/l]
  rows.forEach((m,j)=>{const a=angle(m),y=lift?lift(m):0;for(const [q,e] of [[A,k],[B,k+l]]){const o=p(m,q[0],q[1]+y);pos.push(o.x,o.y,o.z);const [nu,nh]=smooth?[q[2],q[3]]:n;nor.push(nu*cos(a),nh,nu*sin(a));uv.push(m/long,e/wide)}if(j){const v=pos.length/3;ix.push(v-4,v-3,v-2,v-2,v-3,v-1)}});k+=l}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
 const o=new T.Mesh(g,mat);o.matrixAutoUpdate=false;o.receiveShadow=true;S.add(o);return o}
// height of the main cable above the deck: lowest between two towers, at the top on each of them
const cable=m=>{const x=(((m-FIRST)/TOWER)%1+1)%1*2-1;return 4.2+(TOP-5)*x*x}
const LIT={STANDARD:'',FARLIT:''},std=o=>new T.MeshStandardMaterial({side:T.DoubleSide,defines:LIT,...o})
function many(geo,mat,list,{reach=6000,mirror=700,shadow=false}={}){ // the same piece over and over
 const o=new T.InstancedMesh(geo,mat,list.length);list.forEach((M,i)=>o.setMatrixAt(i,M));o.computeBoundingSphere();o.matrixAutoUpdate=false;o.castShadow=shadow;o.receiveShadow=true;o.userData.reach=reach;o.userData.mirror=mirror;S.add(o);return o}
const placed=(m,u,h,w,t,d,pitch=0)=>new T.Matrix4().compose(p(m,u,h),new T.Quaternion().setFromEuler(new T.Euler(pitch,-angle(m),0,'YXZ')),new V(w,t,d))
function*build(strip,night){
 const [grit]=Cave.keep,road=0x42414a,line=0xd2d0be,pale=std({map:grit,roughness:.88}),steel=std({color:0xa9b0b6,roughness:.5,metalness:.35}),paint=std({color:0xcfccbe,roughness:.8}),dark=std({color:0x8c96a0,roughness:.6,metalness:.2});pale.color.setRGB(1.62,1.56,1.44)
 strip(FROM,till(),1,(s,j)=>p(s,j?EDGE:-EDGE),road,null,j=>j?EDGE:-EDGE)
 for(const r of [-1,1])strip(FROM,till(),2,(s,j)=>p(s,r*(7.28+.17*j),.015),line,null,j=>r*(7.28+.17*j))
 yield
 // concrete barrier with a sloping foot, and the deck's edge below it
 for(const r of [-1,1]){const wall=[[7.72,0],[7.94,.34],[8.06,.98],[8.40,.98],[8.40,-.9]].map(q=>[r*q[0],q[1]]);sweep(r<0?wall:wall.reverse(),6,pale)
  for(const h of [1.32,1.66])sweep([[-.05,-.04],[.05,-.04],[.05,.04],[-.05,.04],[-.05,-.04]].map(q=>[r*8.24+q[0],h+q[1]]),6,steel)
  sweep([[r*8.4,-.9],[r*11.6,-.9],[r*11.6,-3.4],[0,-3.9]],12,dark)
  const R=.30,ring=[];for(let i=0;i<=8;i++){const a=i*PI/4;ring.push([r*OUT+R*cos(a),R*sin(a),cos(a),sin(a)])}sweep(ring,6,dark,{lift:cable,smooth:true})}
 yield
 const box1=new T.BoxGeometry(),rails=[],ropes=[],dashes=[]
 for(let m=FROM;m<till();m+=4)for(const r of [-1,1])rails.push(placed(m,r*8.24,1.32,.09,.74,.09))
 for(let m=Math.ceil(FROM/12)*12;m<till();m+=12){const h=cable(m);if(h<TOP-6)for(const r of [-1,1])ropes.push(placed(m,r*OUT,(h-1)/2,.11,h+1,.11))}
 for(let m=Math.ceil(FROM/12)*12;m<till();m+=12){const tip=Math.atan(height(m+1)-height(m));for(const u of [-3.6,0,3.6])dashes.push(placed(m,u,.012,.15,.012,3.6,tip))}
 many(box1,steel,rails,{mirror:160});many(box1,dark,ropes,{mirror:900});many(box1,paint,dashes,{mirror:0})
 // the towers stand in the water: two legs and four beams, floodlit from the deck
 const kit=Cave.frameKit(),stone=0xc6bfb1
 for(let m=FIRST-TOWER;m<till();m+=TOWER){const a=angle(m),side=new V(sin(a),0,-cos(a))
  for(const r of [-1,1]){for(const [h0,h1,w,d] of [[-30,-3,5.4,7],[-3,30,4.0,5.2],[30,60,3.5,4.6],[60,TOP,3.1,4.1]])kit.bar(p(m,r*(OUT+1.5),h0),p(m,r*(OUT+1.5),h1),w,d,stone,side);kit.bar(p(m,r*(OUT+1.2),TOP),p(m,r*(OUT+1.2),TOP+1.8),4.2,5.4,0x8b8a86,side)}
  for(const [h,t] of [[-5.2,3.4],[14.5,3.2],[47,3.0],[TOP-3,3.6]])kit.bar(p(m,-OUT-1,h),p(m,OUT+1,h),h>0?3.2:4.6,t,stone)
  if(night){for(const r of [-1,1])Night.spark(p(m,r*(OUT+1.2),TOP+2.8),0xff2415,2.6);for(const r of [-1,1])for(const z of [-1,1])Night.spark(p(m+z*3.4,r*(OUT-1.4),1.7),0xffd9a6,.9)}}
 const towers=kit.finish(.86,0);towers.material.onBeforeCompile=sh=>{sh.vertexShader='varying float tall;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntall=position.y-31.;')
  sh.fragmentShader='varying float tall;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','if(night[0].x>.001)outgoingLight+=night[0].x*diffuseColor.rgb*vec3(1.,.70,.40)*(.62*exp(-abs(tall-3.)/15.)+.20*exp(-abs(tall-48.)/20.)+.030);\n#include <opaque_fragment>')}
 yield
 if(night){for(let m=Math.ceil(FROM/24)*24;m<till();m+=24)for(const r of [-1,1])if(cable(m)>6)Night.spark(p(m,r*OUT,cable(m)+.55),0xcfe0ff,.5)}
 // the start and finish: a chequered beam across all lanes
 const flags=[];for(const m of [0,L]){for(const r of [-1,1])flags.push([placed(m,r*8.24,3.8,.34,5.6,.34),0x222534]);for(let i=0;i<32;i++)for(let j=0;j<2;j++)flags.push([placed(m,i*.52-8.06,6.2+j*.52,.53,.53,.2),(i+j)%2?0xffffff:0x191928])}
 const arch=many(box1,std({roughness:.7}),flags.map(f=>f[0]),{mirror:260,shadow:true});flags.forEach((f,i)=>arch.setColorAt(i,new T.Color(f[1])))
}
// a few boats at anchor, each with its lantern
function boats(level,night){const hulls=[];for(let i=-3;i<24;i++){const m=i*240,k=(i+20)%20,r=k%2?1:-1,q=p(m,r*(70+k*7919%191));q.y=level+.5;hulls.push([new T.Matrix4().makeRotationY(m).scale(new V(3.4,1.5,11)).setPosition(q),0xe9e4d6],[new T.Matrix4().makeRotationY(m).scale(new V(2.4,1.7,3.6)).setPosition(q.clone().add(new V(0,1.5,0))),0xb9c2c9]);if(night){Night.spark(q.clone().add(new V(0,4.6,0)),0xffe2b4,1.7);Night.spark(q.clone().add(new V(0,2.2,0)),0xffb668,1.0)}}
 const o=many(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.7}),hulls.map(h=>h[0]));hulls.forEach((h,i)=>o.setColorAt(i,new T.Color(h[1])))}
return {build,boats}
})()
