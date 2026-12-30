// ---- traffic: ordinary cars, vans and trucks that go the same way. They keep their lane, follow the car in front, signal before they change lanes and never close every lane at once. ----
const Jam=(()=>{
// Half a cross-section, from the sill up over the shoulder and the roof to the middle
const ring=q=>{const h=q.b-q.y,hi=Math.max(q.b+.02,q.t),k=hi-q.b;return [[q.w*.80,q.y],[q.w*.955,q.y+h*.10],[q.w*.992,q.y+h*.30],[q.w,q.y+h*.58],[q.w*.988,q.y+h*.80],[q.w*.965,q.y+h*.93],[q.w*.92,q.b],[q.r+(q.w*.92-q.r)*.10,q.b+k*.86],[q.r*.93,q.b+k*.96],[q.r*.70,hi],[q.r*.36,hi+.012],[0,hi+.016]]}
const PAINT=[1,1,1],DARK=[.012,.013,.016],TYRE=[.018,.018,.019],RIM=[.17,.175,.185],GLASS=[.010,.014,.019],TRIM=[.035,.037,.04]
function shape(){ // triangles with a colour and a kind: 0 painted, 1 as it is, 2 headlight, 3 tail light, 4 and 5 indicators left and right
 const P=[],K=[],col=[],tri=(a,b,c,color,kind)=>{P.push(...a,...b,...c);for(let i=0;i<3;i++){K.push(kind);col.push(...color)}},quad=(a,b,c,d,color,kind=1)=>{tri(a,b,c,color,kind);tri(a,c,d,color,kind)}
 // z runs from the nose (-) to the tail (+). glass: 'w' = windscreens as well, 's' = only the sides, else none
 function body(list){
  for(let i=1;i<list.length;i++){const A=ring(list[i-1]),B=ring(list[i]),za=list[i-1].z,zb=list[i].z,g=list[i].glass
   for(let j=1;j<A.length;j++){const see=g==='w'?j>=8:g==='s'?j===7:false,c=see?GLASS:PAINT,k=see?1:0
    for(const r of [1,-1]){const q=[[r*A[j-1][0],A[j-1][1],za],[r*A[j][0],A[j][1],za],[r*B[j][0],B[j][1],zb],[r*B[j-1][0],B[j-1][1],zb]];r>0?quad(...q,c,k):quad(...q.reverse(),c,k)}}}
  for(const [q,front] of [[list[0],true],[list.at(-1),false]]){const R=ring(q),mid=[0,(q.y+q.b)/2,q.z],loop=[...R.map(a=>[a[0],a[1],q.z]),...R.slice(0,-1).reverse().map(a=>[-a[0],a[1],q.z])];loop.push(loop[0]);for(let i=1;i<loop.length;i++)front?tri(mid,loop[i],loop[i-1],PAINT,0):tri(mid,loop[i-1],loop[i],PAINT,0)}}
 function box(x,y,z,w,h,d,color,kind=1){const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2
  quad([b,c,f],[b,e,f],[b,e,g],[b,c,g],color,kind);quad([a,c,g],[a,e,g],[a,e,f],[a,c,f],color,kind);quad([a,e,f],[a,e,g],[b,e,g],[b,e,f],color,kind);quad([a,c,g],[a,c,f],[b,c,f],[b,c,g],color,kind);quad([a,c,f],[a,e,f],[b,e,f],[b,c,f],color,kind);quad([a,c,g],[b,c,g],[b,e,g],[a,e,g],color,kind)}
 function wheels(x,zs,r){const n=14,wide=.23;for(const z of zs)for(const s of [1,-1]){const X=s*x,I=s*(x-wide);for(let i=0;i<n;i++){const at=(k,q,u)=>[u,r+q*sin(k/n*2*PI),z+q*cos(k/n*2*PI)],f=(...q)=>s>0?quad(...q):quad(q[3],q[2],q[1],q[0],...q.slice(4))
   f(at(i,r,I),at(i,r,X),at(i+1,r,X),at(i+1,r,I),TYRE,1);f(at(i,r*.68,X+s*.004),at(i,0,X+s*.004),at(i+1,0,X+s*.004),at(i+1,r*.68,X+s*.004),i%3?RIM:DARK,1);f(at(i,r,X),at(i,r*.66,X),at(i+1,r*.66,X),at(i+1,r,X),TYRE,1)
   f(at(i,r*1.17,s*(x+.012)),at(i,r*.95,s*(x+.012)),at(i+1,r*.95,s*(x+.012)),at(i+1,r*1.17,s*(x+.012)),DARK,1)}}}
 // flat faces stay flat, soft bends get soft light
 function done(){const n=P.length/9,g=new T.BufferGeometry(),N=new Float32Array(P.length),face=[],near=new Map(),key=i=>Math.round(P[i]*400)+','+Math.round(P[i+1]*400)+','+Math.round(P[i+2]*400),a=new V,b=new V,c=new V
  for(let i=0;i<n;i++){a.fromArray(P,i*9);b.fromArray(P,i*9+3).sub(a);c.fromArray(P,i*9+6).sub(a);const f=b.clone().cross(c);face.push([f,f.clone().normalize()]);for(let k=0;k<3;k++){const h=key(i*9+k*3);near.has(h)?near.get(h).push(i):near.set(h,[i])}}
  for(let i=0;i<n;i++)for(let k=0;k<3;k++){const m=new V;for(const j of near.get(key(i*9+k*3)))if(face[j][1].dot(face[i][1])>.80)m.add(face[j][0]);m.normalize().toArray(N,i*9+k*3)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('kind',new T.Float32BufferAttribute(K,1));return g}
 return {body,box,wheels,done}}
const st=(z,w,y,b,t=b,r=w*.8,glass='')=>({z,w,y,b,t,r,glass})
function lights(q,{front,back,w,h,tail=[.36,.13],head=[.34,.13],hb=h}){
 for(const r of [1,-1]){q.box(r*(w-head[0]/2),h,front,head[0],head[1],.10,[.85,.87,.9],2);q.box(r*(w-tail[0]/2),hb,back,tail[0],tail[1],.08,[.30,.012,.01],3);q.box(r*(w-.05),h-.13,front+.03,.11,.07,.10,[.55,.24,.03],r>0?5:4);q.box(r*(w-.05),hb-tail[1]/2-.045,back-.005,.12,.07,.08,[.55,.24,.03],r>0?5:4)}}
const mirrors=(q,w,y,z)=>{for(const r of [1,-1])q.box(r*(w+.09),y,z,.17,.12,.09,PAINT,0)}
const plate=(q,y,z)=>q.box(0,y,z,.50,.11,.02,[.72,.72,.68])
const KINDS=[
 {name:'saloon',len:4.7,wide:1.82,share:7,make(){const q=shape();q.body([st(-2.36,.62,.36,.58,.60),st(-2.32,.74,.29,.63,.65),st(-2.24,.83,.23,.68,.71),st(-2.08,.885,.20,.73,.76),st(-1.80,.905,.18,.78,.82),st(-1.35,.91,.17,.84,.885),st(-.95,.91,.17,.885,.93),st(-.84,.91,.17,.90,.95,.76),st(-.02,.91,.17,.92,1.385,.60,'w'),st(.18,.91,.17,.92,1.425,.62,'s'),st(.42,.91,.17,.92,1.44,.625,'s'),st(.48,.91,.17,.92,1.44,.625),st(.80,.91,.17,.925,1.43,.62,'s'),st(1.14,.91,.17,.93,1.385,.60,'s'),st(1.72,.905,.17,.94,1.03,.70,'w'),st(1.86,.90,.18,.94,1.00,.72),st(2.14,.875,.20,.93,.985,.70),st(2.27,.82,.25,.90,.955,.66),st(2.33,.74,.32,.84,.88,.60),st(2.36,.62,.40,.78,.80)])
  q.box(0,.47,-2.33,.92,.17,.10,DARK);q.box(0,.28,-2.27,1.3,.11,.10,DARK);q.box(0,.30,2.29,1.2,.15,.12,DARK);q.wheels(.93,[-1.42,1.38],.325);lights(q,{front:-2.215,back:2.285,w:.80,h:.63,hb:.80});mirrors(q,.90,.98,-.52);plate(q,.56,2.365);for(const r of [1,-1]){q.box(r*.905,.58,.45,.012,.58,.010,DARK);q.box(r*.905,.58,-.62,.012,.58,.010,DARK);q.box(r*.90,.58,1.22,.012,.50,.010,DARK);for(const z of [.26,1.02])q.box(r*.912,.80,z,.02,.03,.17,TRIM);q.box(r*.905,.24,.02,.03,.07,1.9,TRIM)}return q.done()}},
 {name:'hatchback',len:4.1,wide:1.78,share:5,make(){const q=shape();q.body([st(-2.04,.62,.38,.62,.64),st(-2.00,.74,.30,.67,.69),st(-1.92,.82,.24,.72,.75),st(-1.76,.865,.20,.79,.83),st(-1.45,.885,.18,.86,.91),st(-1.05,.89,.17,.92,.97),st(-.92,.89,.17,.94,1.0,.74),st(-.10,.89,.17,.96,1.44,.59,'w'),st(.14,.89,.17,.97,1.485,.605,'s'),st(.46,.89,.17,.97,1.50,.61,'s'),st(.52,.89,.17,.97,1.50,.61),st(1.00,.89,.17,.98,1.485,.605,'s'),st(1.42,.885,.17,.99,1.445,.59,'s'),st(1.56,.88,.18,.99,1.43,.585),st(1.88,.85,.21,.99,1.05,.64,'w'),st(1.98,.80,.27,.95,.99,.62),st(2.04,.70,.36,.88,.90)])
  q.box(0,.50,-2.01,.84,.18,.10,DARK);q.box(0,.29,-1.95,1.2,.12,.10,DARK);q.box(0,.33,1.98,1.15,.17,.12,DARK);q.wheels(.91,[-1.28,1.24],.315);lights(q,{front:-1.90,back:1.945,w:.80,h:.70,hb:.92,tail:[.20,.24]});mirrors(q,.88,1.03,-.55);plate(q,.60,2.045);for(const r of [1,-1]){q.box(r*.885,.60,.49,.012,.62,.010,DARK);q.box(r*.885,.60,-.66,.012,.60,.010,DARK);q.box(r*.892,.84,.30,.02,.03,.17,TRIM);q.box(r*.885,.24,-.02,.03,.07,1.7,TRIM)}return q.done()}},
 {name:'suv',len:4.7,wide:1.92,share:4,make(){const q=shape();q.body([st(-2.34,.70,.46,.78,.80),st(-2.30,.82,.38,.86,.88),st(-2.20,.90,.32,.93,.96),st(-2.00,.94,.28,.98,1.02),st(-1.55,.955,.26,1.03,1.08),st(-1.05,.955,.26,1.07,1.12),st(-.94,.955,.26,1.08,1.14,.80),st(-.26,.955,.26,1.09,1.61,.66,'w'),st(.0,.955,.26,1.10,1.665,.68,'s'),st(.50,.955,.26,1.10,1.69,.69,'s'),st(.57,.955,.26,1.10,1.69,.69),st(1.24,.955,.26,1.11,1.685,.685,'s'),st(1.31,.955,.26,1.11,1.68,.685),st(1.82,.95,.27,1.12,1.64,.67,'s'),st(1.92,.945,.27,1.12,1.625,.665),st(2.20,.92,.31,1.12,1.18,.72,'w'),st(2.30,.86,.38,1.08,1.11,.70),st(2.35,.76,.47,1.02,1.04)])
  q.box(0,.70,-2.31,1.0,.24,.10,DARK);q.box(0,.40,-2.24,1.4,.16,.12,TRIM);q.box(0,.42,2.29,1.4,.20,.12,TRIM);for(const r of [1,-1])q.box(r*.955,.33,-.02,.03,.13,2.0,TRIM);q.wheels(.965,[-1.42,1.38],.37);lights(q,{front:-2.215,back:2.265,w:.86,h:.86,hb:1.02,tail:[.28,.16]});mirrors(q,.95,1.16,-.62);plate(q,.74,2.355);for(const r of [1,-1]){q.box(r*.95,.70,.54,.012,.68,.010,DARK);q.box(r*.95,.70,-.60,.012,.68,.010,DARK);for(const z of [.32,1.06])q.box(r*.958,.97,z,.02,.035,.18,TRIM);q.box(r*.58,1.72,.70,.05,.05,1.9,TRIM)}return q.done()}},
 {name:'van',len:5.4,wide:2.0,share:4,make(){const q=shape();q.body([st(-2.70,.78,.42,.76,.79),st(-2.65,.90,.34,.86,.90),st(-2.52,.96,.28,.95,1.0),st(-2.25,.99,.25,1.06,1.12),st(-1.90,.995,.25,1.14,1.22),st(-1.80,.995,.25,1.16,1.25,.86),st(-1.02,.995,.25,1.18,2.08,.78,'w'),st(-.78,.995,.25,1.18,2.17,.82,'s'),st(-.20,.995,.25,1.18,2.21,.84,'s'),st(-.12,.995,.25,1.18,2.22,.845),st(1.2,.995,.25,1.18,2.24,.85),st(2.50,.99,.25,1.18,2.22,.845),st(2.64,.96,.29,1.17,2.17,.83),st(2.70,.90,.36,1.14,2.09,.80)])
  q.box(0,.62,-2.66,1.1,.22,.12,DARK);q.box(0,.38,-2.58,1.6,.16,.14,TRIM);q.box(0,.42,2.68,1.7,.18,.12,TRIM);q.box(0,1.74,2.69,1.42,.42,.05,GLASS);q.box(0,1.30,2.705,.015,1.55,.02,DARK);q.wheels(1.0,[-1.72,1.62],.35);lights(q,{front:-2.56,back:2.665,w:.92,h:.92,hb:1.22,tail:[.15,.52],head:[.30,.22]});mirrors(q,1.0,1.36,-1.40);plate(q,.72,2.715);for(const r of [1,-1])q.box(r*1.0,1.0,.55,.012,1.4,.012,DARK);return q.done()}},
 {name:'truck',len:8.2,wide:2.45,share:3,make(){const q=shape();q.body([st(-4.08,1.06,.50,1.2),st(-4.0,1.14,.42,1.30),st(-3.92,1.16,.40,1.36),st(-3.60,1.16,.40,1.38,2.42,1.02,'w'),st(-3.02,1.16,.40,1.38,2.52,1.06,'s'),st(-2.92,1.16,.40,1.38,2.52,1.06),st(-2.30,1.16,.40,1.38,2.52,1.06)])
  q.box(0,2.06,1.02,2.42,2.42,6.2,[.66,.67,.66]);q.box(0,.72,.90,.90,.26,6.2,DARK);for(const r of [1,-1]){q.box(r*1.215,.92,1.02,.02,.12,6.2,TRIM);q.box(r*1.13,.62,-.55,.10,.34,1.9,TRIM)}q.box(0,2.06,4.125,.02,2.38,.02,DARK);q.box(0,.98,4.13,2.3,.12,.05,TRIM);q.box(0,.56,4.08,2.2,.14,.10,TRIM);q.box(0,.86,-4.07,1.5,.40,.08,DARK);q.box(0,.54,-4.02,2.1,.22,.14,TRIM)
  q.wheels(1.13,[-3.0,1.9,2.9],.48);lights(q,{front:-4.03,back:4.13,w:1.05,h:.86,hb:.78,tail:[.40,.14],head:[.34,.18]});mirrors(q,1.18,1.80,-3.62);plate(q,.80,4.15);return q.done()}}]
const TINTS=[0xd9dcdf,0xbfc4c8,0x2a2d31,0x101215,0x7d8790,0x8c2a20,0x1d3f6e,0x47573f,0xb9a27a,0x5a2f1f,0xcac7bd,0x274b52].map(c=>new T.Color(c)),WORK=[0xe9e9e6,0xd8d4c8,0xb8c4cf,0xc98b2f,0x2f5d8a].map(c=>new T.Color(c))
const MOST=innerWidth<1000&&matchMedia('(pointer:coarse)').matches?18:26,AHEAD=[300,260,330,330,450,280,240],SPEEDS=[[13.5,18],[12.5,17],[14,18.5],[13.5,18],[21,28],[11,15],[9,12]],CROWD=[9,9,9,9,MOST,6,6]
let sets=null,beams,reds,blobs,list=[],on=false,rand2=Math.random
const D=new T.Object3D,light=new T.Vector3
function make(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.08,envMap:probeMap.texture,envMapIntensity:.8,defines:{STANDARD:'',FARLIT:''}})
 mat.onBeforeCompile=q=>{q.vertexShader='attribute float kind;attribute vec4 mood;attribute vec3 cover;varying vec3 vGlow;varying vec3 vCover;\n'+q.vertexShader.replace('#include <color_vertex>','vColor=color;\nif(kind<.5)vColor*=instanceColor;\nvCover=cover;vGlow=kind<1.5?vec3(0.):kind<2.5?vec3(1.,.93,.80)*mood.y:kind<3.5?vec3(1.,.055,.02)*mood.x:vec3(1.,.36,.03)*(kind<4.5?max(0.,-mood.z):max(0.,mood.z));')
  q.fragmentShader='varying vec3 vGlow;varying vec3 vCover;\n'+q.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(max(vColor.r,max(vColor.g,vColor.b))<.0195)roughnessFactor=vColor.b>vColor.r*1.5?.07:.75;').replace('#include <opaque_fragment>','outgoingLight=outgoingLight*vCover+vGlow;\n#include <opaque_fragment>')}
 sets=KINDS.map(k=>{const g=k.make(),o=new T.InstancedMesh(g,mat,MOST);g.setAttribute('mood',new T.InstancedBufferAttribute(new Float32Array(MOST*4),4));g.setAttribute('cover',new T.InstancedBufferAttribute(new Float32Array(MOST*3),3));o.setColorAt(0,TINTS[0]);o.count=0;o.frustumCulled=false;o.castShadow=!PHONE;o.receiveShadow=true;o.visible=false;S.add(o);return o})
 const flat=(g,m)=>{const o=new T.InstancedMesh(g,m,MOST);o.count=0;o.frustumCulled=false;o.visible=false;S.add(o);return o}
 beams=flat(Night.beamGeo,Night.beamMat);reds=flat(Night.redGeo,Night.redMat);blobs=flat(new T.CircleGeometry(1,20).rotateX(-PI/2),shadow.material);blobs.renderOrder=-1
 const n=MOST*2,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('tint',new T.BufferAttribute(new Float32Array(n*4),4));sets.dots=new T.Points(g,Night.glowMat());sets.dots.frustumCulled=false;sets.dots.visible=false;sets.dots.renderOrder=6;S.add(sets.dots)}
const lanes=()=>Roads.LANES[courseId]
const pickKind=()=>{let q=rand2()*KINDS.reduce((a,k)=>a+k.share,0);return KINDS.findIndex(k=>(q-=k.share)<0)}
// Is there room at d in this lane, and does at least one lane stay open beside it?
function room4(d,lane,len,skip){const shut=new Set([lane]);for(const b of list){if(b===skip)continue;const k=abs(b.d-d);if(b.lane===lane&&k<(b.len+len)/2+13)return false;if(k<(b.len+len)/2+17)shut.add(b.lane)}return shut.size<lanes().length}
function put(a,near,far){
 const kind=pickKind(),k=KINDS[kind],L4=lanes()
 for(let n=0;n<8;n++){const lane=k.name==='truck'?L4.length-1-(rand2()<.35&&L4.length>2?1:0):Math.floor(rand2()*L4.length),d=s+near+(far-near)*rand2();if(!room4(d,lane,k.len,a))continue
  if(!endless()&&d>L+60)return false
  const [lo,hi]=SPEEDS[courseId],q=L4.length>1?1-lane/(L4.length-1):.5,want=(lo+(hi-lo)*(.30*rand2()+.70*q))*(k.name==='truck'?.86:1)
  Object.assign(a,{kind,len:k.len,wide:k.wide,lane,d,x:L4[lane],v:want,want,vx:0,accel:0,brake:0,sign:0,move:0,think:1+rand2()*4,tint:k.name==='truck'||k.name==='van'?WORK[Math.floor(rand2()*WORK.length)]:TINTS[Math.floor(rand2()*TINTS.length)],ahead:d>s,close:9,touched:0,finished:false,shut:0,slow:0});return true}
 return false}
// much: 0 none, 1 light, 2 busy
function begin(much){
 on=much>0;list=[];Signal.begin(on&&roam&&courseId<4);if(!sets){if(!on)return;make()}
 for(const o of [...sets,beams,reds,blobs,sets.dots])o.visible=on
 if(on)fill(Math.round(CROWD[courseId]*(much>1?1:.55)),60)}
// the light has just turned red, far ahead: the first cars already stand there
function queue(line){
 const L4=lanes(),rows=list.want>6?2:1;for(let r=0;r<rows;r++)L4.forEach((x,lane)=>{if(list.length>=MOST-1||line-s<170)return
  const here=list.filter(b=>b.lane===lane&&b.d<line+2&&b.d>line-60),last=here.length?Math.min(...here.map(b=>b.d-b.len/2)):line-.2;if(last<line-24)return
  const a={};if(!put(a,-3000,-2990))return
  Object.assign(a,{lane,x,d:last-2.7-a.len/2-rand2()*.8,v:0,ahead:true});list.push(a)})}
function fill(n,from){list=[];for(let i=0;i<n;i++){const a={};if(put(a,from,AHEAD[courseId]))list.push(a)}list.want=n}
function step(dt){
 if(!on)return
 Signal.step(dt)
 const far=AHEAD[courseId],now=t
 for(let i=list.length-1;i>=0;i--){const a=list[i],q=a.d-s;if(q<-85||q>far+70){if(v>15||q<0)put(a,far*.82,far)||list.splice(i,1);else if(!put(a,-80,-60))list.splice(i,1)}}
 if(list.length<list.want&&rand2()<dt*3){const a={};if(put(a,far*.82,far))list.push(a)}
 for(const a of list){
  // the car in front, whoever that is
  let gapTo=1e9,lead=0;const see=(d,x,vb,len)=>{const q=d-a.d;if(q>0&&q<gapTo+(len+a.len)/2&&abs(x-a.x)<1.75){gapTo=q-(len+a.len)/2;lead=vb}}
  for(const b of list)if(b!==a)see(b.d,b.x,b.v,b.len);see(s,w,v,4.6+(v<6?10-10*v/6:0));for(const b of rivals)if(!b.finished)see(b.d,b.x,b.v,4.6) // behind a slow player they leave room for the camera
  if(Signal.closed(a.d+a.len/2,a.v))see(Signal.line-1.4,a.x,0,0)
  const T0=1.25,star=2.6+Math.max(0,a.v*T0+a.v*(a.v-lead)/(2*Math.sqrt(1.5*2.8))),want=a.want+(a.shut>0?3.5:a.slow>0?-5:0);let q=1.5*(1-(a.v/want)**4-(gapTo<200?(star/Math.max(.6,gapTo))**2:0));q=clamp(q,-7.5,1.5)
  a.accel+=(q-a.accel)*Math.min(1,dt*6);a.v=Math.max(0,a.v+a.accel*dt);a.brake+=((a.accel<-1.1||a.v<.5?1:0)-a.brake)*Math.min(1,dt*9);a.d+=a.v*dt/(1-(angle(a.d+.5)-angle(a.d-.5))*a.x);a.shut=Math.max(0,a.shut-dt);a.slow=Math.max(0,a.slow-dt)
  // lane changes: look, signal for a second, then move over. Never into the path of the player.
  const L4=lanes();a.think-=dt
  const free=n=>{for(const [d,x,vb,len] of [[s,w,v,4.6],...rivals.map(b=>[b.d,b.x,b.v,4.6]),...list.filter(b=>b!==a).map(b=>[b.d,L4[b.lane],b.v,b.len])]){if(abs(x-L4[n])>2.1)continue;const q=d-a.d,m=(len+a.len)/2+7;if(q>-m-Math.max(0,vb-a.v)*2.1&&q<m)return false}return true}
  if(a.move>0){a.move-=dt;if(a.move<=0){const n=a.lane+a.sign;if(free(n)&&room4(a.d,n,a.len,a))a.lane=n;else a.sign=0}}
  else if(a.sign&&abs(a.x-L4[a.lane])<.25)a.sign=0
  else if(!a.sign&&a.think<0){a.think=1.5+rand2()*4;if(gapTo<34&&a.v<a.want-1.2&&a.v>4)for(const r of rand2()<.5?[-1,1]:[1,-1]){const n=a.lane+r;if(n>=0&&n<L4.length&&free(n)&&room4(a.d,n,a.len,a)){a.sign=r;a.move=1.05;break}}}
  const aim=L4[a.lane]+(a.touched>now?a.push||0:0),go=clamp((aim-a.x)*1.6,-1.7,1.7)*(a.touched>now?1:Math.min(1,a.v/4));a.vx+=(go-a.vx)*Math.min(1,dt*4);a.x=clamp(a.x+a.vx*dt,-room()+a.wide/2-.7,room()-a.wide/2+.7)}
 // no wall: where every lane is taken side by side, the first of them pulls ahead and the last falls back, until a car fits through between them
 if(Math.floor(now*3)!==Math.floor((now-dt)*3)){const n=lanes().length,reach=n>2?13:21;for(const a of list){const next=new Map([[a.lane,a]]);for(const b of list){const q=a.d-b.d;if(q>=0&&q<reach+(a.len+b.len)/2-4.6&&!next.has(b.lane))next.set(b.lane,b)}if(next.size===n&&!Signal.calm(a.d)){const row=[...next.values()].sort((p,q)=>q.d-p.d);row[0].shut=2;row[0].slow=0;row.at(-1).slow=2;row.at(-1).shut=0}}}
 // contact, and cars left behind
 for(const a of list){
  const d=a.d-s,x=a.x-w,deep=(a.len+4.55)/2-abs(d),side=(a.wide+1.86)/2-abs(x)
  if(deep>0){a.close=Math.min(a.close,-side)
   if(side>0&&!reverse){const fresh=a.touched<now
    if(side<deep*.6&&abs(d)<(a.len+4.55)/2-.5){const r=x>0?1:-1;w=clamp(w-r*side*.75,-room(),room());a.push=r*.5;a.x+=r*side*.3;if(fresh){v*=.93;lateral*=.4;yaw*=.4;Impact.bump(r,3+abs(lateral)*2)}}
    else if(d>0){const q=Math.max(0,v-a.v);if(fresh)Impact.bump(0,q);s-=deep;v=Math.max(0,a.v-.18*q);a.v+=q*.34;lateral*=.3}
    else{const q=Math.max(0,a.v-v);a.d-=deep;a.v=Math.max(0,v-.2*q);v+=q*.25}
    if(fresh){jolt=Math.min(1,jolt+.55);buzz(60);Rules.hit('car')}a.touched=now+1.3}}
  if(a.ahead&&d<-(a.len+4.55)/2){a.ahead=false;if(a.touched<now-0.2||!a.touched)Rules.pass(a.close,x>0?1:-1);a.close=9}
  else if(!a.ahead&&d>(a.len+4.55)/2){a.ahead=true;a.close=9}
  for(const b of rivals)if(!b.finished){const e=a.d-b.d,q=(a.len+4.55)/2-abs(e);if(q>0&&abs(a.x-b.x)<(a.wide+1.86)/2-.1){if(e>0){b.d-=q;b.v=Math.min(b.v,a.v);b.accel=Math.min(0,b.accel)}else a.d-=q}}}}
// Does this car stand between the camera and yours? Then it is left out of the picture instead of filling it.
const eye=new T.Vector3,mine=new T.Vector3
function blocks(a,q,turn){
 const h=[1.45,1.5,1.72,2.25,3.35][a.kind],cs=cos(turn),sn=sin(turn),lo=[-a.wide/2-.15,0,-a.len/2-.25],hi=[a.wide/2+.15,h,a.len/2+.25],local=o=>{const x=o.x-q.x,z=o.z-q.z;return [x*cs-z*sn,o.y-q.y,x*sn+z*cs]},A=local(eye),B=local(mine);let t0=0,t1=1
 for(let i=0;i<3;i++){const d=B[i]-A[i];if(abs(d)<1e-6){if(A[i]<lo[i]||A[i]>hi[i])return false;continue}const u=(lo[i]-A[i])/d,w=(hi[i]-A[i])/d;t0=Math.max(t0,Math.min(u,w));t1=Math.min(t1,Math.max(u,w))}
 return t0<t1}
function draw(){
 if(!sets||!on)return
 if(garage){for(const o of [...sets,beams,reds,blobs,sets.dots])o.visible=false;on=false;Signal.begin(false);return}
 Signal.draw()
 const dark=Night.on,count=sets.map(()=>0),dot=sets.dots.geometry.attributes,wave=sin(performance.now()*.0125)>0?1:0;let n=0,m=0;beams.visible=reds.visible=dark
 eye.copy(C.position);mine.copy(p(s,w,.9));const outside=view===0||view===4
 for(const a of list){
  const o=sets[a.kind],q=p(a.d,a.x,.02+(Ride.on()?Turf().surf(a.x,a.d):0)),turn=-angle(a.d)-Math.atan2(a.vx,Math.max(a.v,5)),pitch=Math.atan((height(a.d+1.3)-height(a.d-1.3))/2.6),away=a.d-s,fade=1-Roads.step(AHEAD[courseId]*.80,AHEAD[courseId]*.99,away)
  if(outside&&abs(away)<16&&blocks(a,q,turn))continue
  const i=count[a.kind]++
  D.position.copy(q);D.rotation.set(pitch,turn,0,'YXZ');D.scale.setScalar(1);D.updateMatrix();o.setMatrixAt(i,D.matrix);o.setColorAt(i,a.tint)
  const inside=Roads.inTunnel(courseId,a.d),lit=dark||inside>.3,mood=o.geometry.attributes.mood,cover=o.geometry.attributes.cover;Cave.light(a.d,light);cover.setXYZ(i,light.x,light.y,light.z)
  mood.setXYZW(i,Math.max(lit?.85*fade:.02,a.brake*3.4),lit?2.6*fade:.05,a.sign*wave*2.4,0)
  if(dark){D.position.y+=.02;D.updateMatrix();if(n<MOST){D.scale.set(1,1,1);const nose=-(a.len/2-2.1);const f=D.matrix.clone().multiply(new T.Matrix4().makeTranslation(0,0,nose));beams.setMatrixAt(n,f);reds.setMatrixAt(n,D.matrix.clone().multiply(new T.Matrix4().makeTranslation(0,0,a.len/2-2.1)))}}
  D.scale.set(a.wide*.80,1,a.len*.62);D.position.copy(q);D.position.y+=.025;D.updateMatrix();blobs.setMatrixAt(n,D.matrix)
  const back=C.position.clone().sub(q).dot(new V(sin(-turn),0,-cos(turn)))<0;for(const r of [-1,1]){const e=new V(r*(a.wide/2-.24),a.kind===4?.8:a.kind===3?1.2:.84,back?a.len/2+.05:-a.len/2).applyEuler(D.rotation).add(q);dot.position.setXYZ(m,e.x,e.y,e.z);const k=(lit?1:0)*fade;back?dot.tint.setXYZW(m,.85*k*(1+a.brake*1.5),.05*k,.02*k,.62+.3*a.brake):dot.tint.setXYZW(m,.95*k,.86*k,.70*k,1.15);m++}
  n++}
 sets.forEach((o,i)=>{o.count=count[i];o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;o.geometry.attributes.mood.needsUpdate=true;o.geometry.attributes.cover.needsUpdate=true})
 for(const o of [beams,reds,blobs]){o.count=n;o.instanceMatrix.needsUpdate=true}sets.dots.geometry.setDrawRange(0,m);dot.position.needsUpdate=dot.tint.needsUpdate=true}
return {begin,step,draw,fill,queue,get on(){return on},get list(){return on?list:[]},KINDS}
})()
