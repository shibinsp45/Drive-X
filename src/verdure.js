// ---- living plants: grass, ferns, flowers, broad leaves, tea and forest trees. Everything is made of real leaves and blades, moves in the wind, and gives way when a car touches it or rushes past. ----
const Verdure=(()=>{
const {sin,cos,abs,min,max,PI}=Math,FEW=innerWidth<1000&&matchMedia('(pointer:coarse)').matches,still=matchMedia('(prefers-reduced-motion:reduce)')
// ---- what moves them. Each wake is a place a car has just passed: where, how strongly the plants there lean away right now (they swing back), and how far it reaches. ----
const WAKES=FEW?5:10,wake=Array.from({length:WAKES},()=>new T.Vector4(0,0,0,1)),force=[{value:0},{value:0}],past=Array.from({length:WAKES},()=>({x:0,z:0,power:0,age:9,r:4}))
const feel={wake:{value:wake},wind:force[0],clock:force[1]}
const MOVE=`
uniform vec4 wake[${WAKES}];uniform float wind,clock;
// how far the tip of a plant at b moves, in metres. h: its height · stiff: 0 for grass, 1 for a tree
vec3 blow(vec3 b,float h,float stiff,float seed){
 float gust=.42+.58*sin(dot(b.xz,vec2(.043,.031))-clock*.75)*sin(dot(b.xz,vec2(-.017,.026))+clock*.31),slow=mix(2.1,.85,stiff),q=clock*slow+dot(b.xz,vec2(.21,.17))+seed*6.283;
 vec2 o=vec2(.82,.57)*(.30+.70*gust)+vec2(sin(q),cos(q*.83+1.7))*.34*(.35+gust)+vec2(sin(q*3.7+seed*9.),cos(q*4.3))*.10*(1.-stiff);
 o*=wind*h*mix(.20,.030,stiff);float down=0.;
 for(int i=0;i<${WAKES};i++){vec4 w=wake[i];vec2 d=b.xz-w.xy;float l=length(d),k=max(0.,1.-l/w.w);if(k>0.){k*=k;vec2 away=l>.05?d/l:vec2(1.,0.);o+=away*w.z*k*min(h,1.6)*mix(1.35,.10,stiff);down+=abs(w.z)*k*k*(1.-stiff);}}
 float m=length(o),most=h*mix(.86,.2,stiff);if(m>most)o*=most/m;
 return vec3(o.x,-min(h*.62,dot(o,o)*.55/max(h,.1)+down*h*.22),o.y);}
`
// ---- one picture with everything that has a complicated outline: two clumps of leaves, a palm frond, a fern, a flowering twig, and a white corner for what needs none ----
const SIZE=1024,sheet=document.createElement('canvas');sheet.width=sheet.height=SIZE
const atlas=new T.CanvasTexture(sheet);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=FEW?2:6
let painted=false
function paint(){
 if(painted)return;painted=true;const c=sheet.getContext('2d');let q=9176;const r=()=>(q=q*16807%2147483647)/2147483647
 leafSheet(sprig=>{
  c.clearRect(0,0,SIZE,SIZE)
  const tone=['#07130acc','#14270ea6','#2f4c1552','#6f8f2e40','#bcd06a4d'].map(fill=>{const l=document.createElement('canvas');l.width=76;l.height=156;const x=l.getContext('2d');x.drawImage(sprig,560,42,302,623,0,0,76,156);x.globalCompositeOperation='source-atop';x.fillStyle=fill;x.fillRect(0,0,76,156);return l})
  for(const [ox,many] of [[0,15],[512,11]]){c.save();c.beginPath();c.rect(ox,0,512,512);c.clip();c.translate(ox,0)
   const lumps=[];for(let j=0;j<many;j++){const a=j*2.399+r()*.8,d=(.12+.88*Math.sqrt(j/many))*158*(.72+.5*r());lumps.push([256+d*cos(a)*1.06,262+d*sin(a)*.92,46+42*r()])}
   c.strokeStyle='#33271b';for(const [x,y] of lumps){c.lineWidth=1.5+r()*2.5;c.beginPath();c.moveTo(256,330);c.quadraticCurveTo(256+(x-256)*.3,290,x,y);c.stroke()}
   lumps.sort((a,b)=>b[1]-a[1])
   for(const [x,y,R] of lumps)for(let k=0;k<5;k++)for(let n=0;n<[22,22,19,14,8][k];n++){const a=r()*6.283,d=Math.sqrt(r())*R*[1.14,1.06,.92,.78,.6][k],px=x+cos(a)*d-R*.10*k,py=y+sin(a)*d*.86-R*(.15*k-.18),f=15+19*r();c.save();c.translate(px,py);c.rotate(Math.atan2(py-y,px-x)+PI/2+r()*1.6-.8);c.drawImage(tone[k],-.26*f,-1.05*f,f*.58,f*1.16);c.restore()}
   c.restore()}
  // a palm frond, stalk at the left: long narrow leaflets, each folded along its middle
  const leaf=(x,y,a,l,w,k)=>{c.save();c.translate(x,y);c.rotate(a);for(const [f,s] of [[1,.80],[-1,1.12]]){c.fillStyle=`rgb(${(52+44*k)*s|0},${(86+52*k)*s|0},${(26+20*k)*s|0})`;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.35,f*w,l,0);c.fill()}c.restore()}
  for(let i=0;i<96;i++){const t=i/95,x=14+t*940,y=640-Math.sin(t*2.6)*18;for(const f of [-1,1]){const l=(118*Math.sin(Math.min(1,.16+t*1.25)*2.1)+14)*(1-.72*t**5)*(.9+.2*r());leaf(x,y,f*(1.02-.52*t)+(r()-.5)*.09,l,3.6,.35+.65*r())}}
  c.strokeStyle='#8d8a3e';c.lineWidth=6;c.beginPath();for(let i=0;i<=40;i++){const t=i/40;c.lineTo(8+t*950,640-Math.sin(t*2.6)*18)}c.stroke()
  // a fern frond: leaflets that are fronds themselves
  for(let i=0;i<54;i++){const t=i/53,x=10+t*480,y=860,L=74*Math.sin(Math.min(1,.22+t*1.15)*2.15)*(1-.5*t**3)+5;for(const f of [-1,1]){const a=f*(1.25-.35*t);for(let k=1;k<11;k++){const u=k/11,X=x+cos(a)*L*u,Y=y+sin(a)*L*u;for(const g of [-1,1])leaf(X,Y,a+g*.95,11*(1-u*.75)+2,2.6,.5+.5*r())}}}
  c.strokeStyle='#59642c';c.lineWidth=3;c.beginPath();c.moveTo(4,860);c.lineTo(492,860);c.stroke()
  // a twig of small leaves with pink flowers
  c.save();c.translate(520,768);for(let j=0;j<44;j++){const x=30+r()*400,y=18+r()*120;c.strokeStyle='#4c4a26';c.lineWidth=2;c.beginPath();c.moveTo(210+r()*40,190);c.quadraticCurveTo(230+(x-230)*.4,130,x,y);c.stroke();for(let i=0;i<9;i++){const t=i/10;leaf(x*(1-t)+226*t+(r()-.5)*12,y*(1-t)+184*t,r()*6.3,17,6,.3+.7*r())}if(j%3===0)for(let k=0;k<9;k++){c.fillStyle=['#dc7fb5','#e8a2d0','#b8478a','#f0c0d8'][k%4];c.beginPath();c.arc(x+r()*22-11,y+r()*20-14,2.4+r()*3.4,0,7);c.fill()}}c.restore()
  // colour spreads into the clear parts, so that distant leaves get no dark rims
  const im=c.getImageData(0,0,SIZE,SIZE),d=im.data;for(let k=0;k<d.length;k+=4)if(d[k+3]<8){d[k]=52;d[k+1]=74;d[k+2]=34;d[k+3]=1}c.putImageData(im,0,0)
  c.fillStyle='#fff';c.fillRect(940,940,84,84);atlas.needsUpdate=true})}
const WHITE=[982/1024,1-982/1024],CLUMP=[[0,.5,.5,1],[.5,.5,1,1]],FROND=[.008,.245,.935,.505],FERN=[.004,.0757,.482,.245],TWIG=[.508,.068,.93,.25]
// ---- geometry ----
function maker(){
 const P=[],N=[],U=[],K=[],B=[],X=[];let n=0
 const v=(p,nn,uv,c,b)=>{P.push(...p);const l=Math.hypot(...nn)||1;N.push(nn[0]/l,nn[1]/l,nn[2]/l);U.push(...uv);K.push(...c);B.push(b);return n++}
 // a strip along a curve: at(t) gives the middle, `side` the direction of its width, w(t) half of it. uv: a piece of the picture, its length along the strip
 function strip(at,side,w,steps,{col,uv,bend,up=[0,1,0],fold=0,vein=0}){let a,b;for(let i=0;i<=steps;i++){const t=i/steps,m=at(t),h=w(t),c=col(t),e=bend(t),A=[m[0]-side[0]*h,m[1]-side[1]*h-fold*h,m[2]-side[2]*h],Z=[m[0]+side[0]*h,m[1]+side[1]*h-fold*h,m[2]+side[2]*h],ua=uv?[uv[0]+(uv[2]-uv[0])*t,uv[1]]:[t+vein,0],ub=uv?[ua[0],uv[3]]:[t+vein,1]
   const c1=v(A,[up[0]-side[0]*.35,up[1],up[2]-side[2]*.35],ua,c,e),c2=v(Z,[up[0]+side[0]*.35,up[1],up[2]+side[2]*.35],ub,c,e);if(i)X.push(a,b,c1,c1,b,c2);a=c1;b=c2}}
 function card(m,a,b,uv,c,e,out){const q=[[-1,-1,uv[0],uv[1]],[1,-1,uv[2],uv[1]],[1,1,uv[2],uv[3]],[-1,1,uv[0],uv[3]]].map(([x,y,p,s])=>v([m[0]+a[0]*x+b[0]*y,m[1]+a[1]*x+b[1]*y,m[2]+a[2]*x+b[2]*y],[out[0]+(a[0]*x+b[0]*y)*.9,out[1]+(a[1]*x+b[1]*y)*.9,out[2]+(a[2]*x+b[2]*y)*.9],[p,s],c,e(y)));X.push(q[0],q[1],q[2],q[0],q[2],q[3])}
 function tube(pts,rad,sides,col,bend){const base=n;pts.forEach((p,i)=>{for(let k=0;k<=sides;k++){const a=k/sides*2*PI;v([p[0]+cos(a)*rad(i),p[1],p[2]+sin(a)*rad(i)],[cos(a),.1,sin(a)],[k/sides*2,p[1]*.35],col(i),bend(i));if(i&&k){const q=base+i*(sides+1)+k;X.push(q-sides-2,q-1,q,q-sides-2,q,q-sides-1)}}})}
 function done(){const g=new T.BufferGeometry();for(const [k,a,s] of [['position',P,3],['normal',N,3],['uv',U,2],['color',K,3],['bend',B,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.setIndex(X);return g}
 return {v,strip,card,tube,done,get size(){return n}}}
let seed=71;const r=()=>(seed=seed*16807%2147483647)/2147483647
const mix3=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const DARK=[.040,.066,.015],GREEN=[.155,.245,.045],PALE=[.36,.42,.115],DRY=[.46,.37,.16]
// a tuft of grass, one metre high at scale 1
function tuft(blades,steps,wide,seedling,dry=.12,spread=.34){seed=seedling;const q=maker();for(let i=0;i<blades;i++){const a=r()*6.28,d=Math.sqrt(r())*spread,x=cos(a)*d,z=sin(a)*d,h=.45+.55*r(),lean=(.12+.5*r())*h,b=a+(r()-.5)*1.4,sx=cos(b),sz=sin(b),w=wide*(.7+.6*r()),tip=r()<dry?DRY:mix3(GREEN,PALE,r()*.8)
  q.strip(t=>[x+sx*lean*t*t,h*(t-.10*t*t),z+sz*lean*t*t],[-sz,0,sx],t=>w*(1-t**1.6)+.0004,steps,{col:t=>mix3(DARK,tip,t**.8),bend:t=>t*t*h,up:[sx*.3,1,sz*.3]})}return q.done()}
function fern(fronds,steps,seedling){seed=seedling;const q=maker();for(let i=0;i<fronds;i++){const a=i/fronds*6.28+r()*.6,l=.75+.35*r(),x=cos(a),z=sin(a),up=.55+.25*r();q.strip(t=>[x*l*t,l*(up*1.75*t-1.25*up*t*t)+.03,z*l*t],[-z,0,x],()=>.17*l,steps,{uv:FERN,col:t=>{const k=.95+.7*t+.3*r();return [k*.92,k,k*.75]},bend:t=>t*t*.55,up:[x*.35,1,z*.35],fold:.28})}return q.done()}
// big soft leaves on stalks, like the ones at the edge of every wet wood in the tropics
function broad(leaves,steps,long,wide,stalk,seedling){seed=seedling;const q=maker();for(let i=0;i<leaves;i++){const a=i*2.4+r()*.5,x=cos(a),z=sin(a),h=stalk*(.6+.5*r()),d=.10+h*.34,l=long*(.75+.4*r()),k=.8+.5*r(),c0=[.045*k,.105*k,.018*k],c1=[.13*k,.235*k,.040*k]
  q.strip(t=>[x*d*t*t,h*t,z*d*t*t],[-z,0,x],t=>.022-.010*t,2,{col:()=>[.12,.17,.05],bend:t=>t*t*h*.5});q.strip(t=>[x*(d+l*t),h+l*(.42*t-.95*t*t),z*(d+l*t)],[-z,0,x],t=>wide*Math.sin(min(1,.04+t*1.02)*PI)**.62*(1-.25*t)+.002,steps,{col:t=>mix3(c0,c1,.35+.65*Math.sin(t*3.1)),bend:t=>h*.5+t*.35,up:[x*.4,1,z*.4],fold:-.22,vein:2})}return q.done()}
function blooms(stems,seedling,petals){seed=seedling;const q=maker();for(let i=0;i<stems;i++){const a=r()*6.28,d=Math.sqrt(r())*.36,x=cos(a)*d,z=sin(a)*d,h=.45+.55*r(),lx=(r()-.5)*.3,lz=(r()-.5)*.3;q.strip(t=>[x+lx*t*t,h*t,z+lz*t*t],[1,0,0],()=>.010,2,{col:()=>[.10,.16,.04],bend:t=>t*t*h});for(let k=0;k<3;k++){const b=k*2.1+i,l=.10+.06*r(),y=h*(.2+.2*k);q.strip(t=>[x+cos(b)*l*t,y+l*(.8*t-.7*t*t),z+sin(b)*l*t],[-sin(b),0,cos(b)],t=>.022*Math.sin(min(1,.08+t)*2.9)+.001,2,{col:t=>mix3(GREEN,PALE,t*.5),bend:()=>y*y/h})}
  // a head of three to five small flowers
  const heads=stems>5?4:2;for(let f=0;f<heads;f++){const c=petals[(i+(f===2?1:0))%petals.length],e=.050+.028*r(),X=x+lx+(f?(r()-.5)*.15:0),Z=z+lz+(f?(r()-.5)*.15:0),Y=h+(f?-.09*r():.01);for(let k=0;k<5;k++){const b=k*1.2566+i+f;q.strip(t=>[X+cos(b)*e*t,Y+.35*e*t-.2*e*t*t,Z+sin(b)*e*t],[-sin(b),0,cos(b)],t=>e*.62*Math.sin(min(1,.12+t)*2.4),1,{col:t=>t<.3?[.75,.55,.10]:c,bend:()=>h})}}}return q.done()}
// a hedge of tea, three metres of a row: clipped flat, lumpy, bright young leaves on top
function tea(across,along,seedling){seed=seedling;const q=maker(),at=(u,v)=>{const a=(u-.5)*PI*1.12,lump=.86+.20*sin(v*9+u*5+seedling)+.13*sin(v*23+u*11);return [Math.sin(a)*.62*lump,max(-.05,Math.cos(a)*.78*lump**.6),(v-.5)*3.04]};const id=[];for(let i=0;i<=along;i++)for(let j=0;j<=across;j++){const u=j/across,p=at(u,i/along),a=(u-.5)*PI,top=Math.cos(a),k=.62+.75*r(),c=mix3([.012,.026,.008],[.085*k,.165*k,.022*k],max(0,top)**.8);id.push(q.v(p,[Math.sin(a)+(r()-.5)*.9,top+.35,(r()-.5)*.9],WHITE,c,max(0,top)*.10))}
 const g=q.done(),ix=[];for(let i=1;i<=along;i++)for(let j=1;j<=across;j++){const k=i*(across+1)+j;ix.push(k-across-2,k-1,k,k-across-2,k,k-across-1)}g.setIndex(ix);return g}
// ---- trees, one metre high at scale 1: wood and leaves are drawn apart, from the same places ----
const TREES=[{h:[13,21],kind:'round'},{h:[15,24],kind:'high'},{h:[8,13],kind:'round'},{h:[11,17],kind:'palm'}]
function tree(i,few){
 seed=501+i*77;const wood=maker(),leaf=maker(),{kind}=TREES[i],bark=[1,1,1]
 if(kind==='palm'){const lean=.10,at=t=>[lean*t*t,t,lean*.4*t*t];wood.tube(Array.from({length:few?4:9},(_,k)=>at(k/(few?3:8)*.93)),k=>.020-.0085*k/(few?3:8)+(k===0?.010:0),few?5:8,()=>bark,k=>.045*(k/(few?3:8))**2)
  const top=at(.93);for(let k=0;k<(few?11:22);k++){const a=k*2.399,up=.72-1.15*k/(few?11:22)+.1*r(),l=.30+.06*r(),x=cos(a),z=sin(a);leaf.strip(t=>[top[0]+x*l*t*(1-.12*t),top[1]+l*(up*t-.78*t*t)+.01,top[2]+z*l*t*(1-.12*t)],[-z,0,x],()=>.060,few?3:7,{uv:FROND,col:()=>{const q=1.05+.5*r();return [q,q,q*.8]},bend:t=>.045+t*t*.10,up:[x*.35,1,z*.35],fold:.25})}
  if(!few)for(let k=0;k<7;k++){const a=k*.9;leaf.card([top[0]+cos(a)*.016,top[1]-.018,top[2]+sin(a)*.016],[.011*sin(a),0,-.011*cos(a)],[0,.013,0],[...WHITE,...WHITE],[.16,.20,.05],()=>.045,[cos(a),.3,sin(a)])}
  return [wood.done(),leaf.done()]}
 const high=kind==='high',split=high?.52:.30,ends=[],bow=(r()-.5)*.10,spine=t=>[bow*Math.sin(t*2.6),t,bow*.6*Math.sin(t*2)]
 wood.tube(Array.from({length:few?4:8},(_,k)=>spine(k/(few?3:7)*.80)),k=>{const t=k/(few?3:7);return (.021-.013*t)*(1+.9*Math.exp(-t*14))},few?6:9,()=>bark,k=>.02*(k/(few?3:7))**2)
 const arms=high?9:12;for(let j=0;j<arms;j++){const f=j/arms,a=j*2.399+r()*.5,y0=split+f*(.80-split),l=(high?.17:.27)*(1.06-.45*f)*(.8+.4*r()),s0=spine(y0),e=[s0[0]+cos(a)*l,y0+l*(.45+.5*f),s0[2]+sin(a)*l];ends.push([e,a,l]);if(!few){const m=[(s0[0]+e[0])/2,(y0+e[1])/2-.012,(s0[2]+e[2])/2];wood.tube([s0,m,e].map(p=>p),k=>[.0068,.0044,.0018][k],5,()=>bark,k=>.01+.02*k)}}
 ends.push([[spine(.86)[0],.88,spine(.86)[2]],0,.2])
 const cards=few?2:4;for(const [e,a,l] of ends)for(let k=0;k<cards;k++){const R=(high?.105:.135)*(.85+.4*r())*(few?1.45:1),b=a+k*PI/cards+r()*.5,tilt=(r()-.5)*1.1+(k===cards-1?1.15:0),m=[e[0]+(r()-.5)*.07,e[1]+(r()-.5)*.05,e[2]+(r()-.5)*.07],ax=[cos(b)*R,0,sin(b)*R],ay=[-sin(b)*Math.sin(tilt)*R,Math.cos(tilt)*R*.88,cos(b)*Math.sin(tilt)*R],lit=.62+.75*Math.min(1,Math.max(0,(m[1]-split)/(1-split)))+.18*r(),warm=.9+.3*r()
  leaf.card(m,ax,ay,CLUMP[(k+i)%2],[lit*warm,lit*1.02,lit*.80],y=>.03+.014*(y+1),[m[0]*2.2,.55+(m[1]-.6)*1.4,m[2]*2.2])}
 return [wood.done(),leaf.done()]}
// ---- materials: lit by the game's sun, moon and lamps, with light that shines through the leaves ----
const uni=Scenery.uni,step=Roads.step
const SWAY=stiff=>`#include <begin_vertex>
#ifdef USE_INSTANCING
{vec3 b=instanceMatrix[3].xyz,sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));float seed=fract(b.x*.37+b.z*.71);
vec3 o=blow(b,sc.y,${stiff.toFixed(2)},seed)*bend;transformed+=vec3(dot(instanceMatrix[0].xyz,o)/(sc.x*sc.x),dot(instanceMatrix[1].xyz,o)/(sc.y*sc.y),dot(instanceMatrix[2].xyz,o)/(sc.z*sc.z));}
#endif`
function living(m,stiff,through){
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,feel,{sunDir:uni.sunDir,sunCol:uni.sunCol});sh.vertexShader='attribute float bend;varying vec3 vAt;varying vec2 vLeaf;\n'+MOVE+sh.vertexShader.replace('#include <begin_vertex>',SWAY(stiff)).replace('#include <project_vertex>',`#include <project_vertex>
{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vAt=(modelMatrix*q).xyz;vLeaf=uv;}`)
  sh.fragmentShader='uniform vec3 sunDir,sunCol;varying vec3 vAt;varying vec2 vLeaf;\n'+sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n'+(through?'normal*=faceDirection; // both sides of a leaf are lit alike':'')).replace('#include <color_fragment>','#include <color_fragment>\n'+(through===1?`{float ac=abs(vLeaf.y*2.-1.),big=step(1.5,vLeaf.x)*step(vLeaf.x,3.5);vec2 fw=fwidth(vLeaf);float near=1.-smoothstep(.010,.035,fw.x);
diffuseColor.rgb*=mix(vec3(.82+.30*ac),(.74+.34*ac+near*(.13*sin((vLeaf.x*17.-ac*2.6)*6.2832)+.55*smoothstep(.09+fw.y*2.,.0,ac)))*vec3(1.,1.,.92),big);}`:'')).replace('#include <alphatest_fragment>',through===2?`{vec2 u=dFdx(vMapUv)*${SIZE}.,v=dFdy(vMapUv)*${SIZE}.;diffuseColor.a*=1.+max(0.,.5*log2(max(dot(u,u),dot(v,v))))*.32;}\n#include <alphatest_fragment>`:'#include <alphatest_fragment>')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n'+(through?'material.specularColor*=.45;material.specularF90=.10;':'material.specularF90=.35;'))
   .replace('#include <opaque_fragment>',through?`{vec3 toC=normalize(cameraPosition-vAt);float back=pow(max(dot(-toC,sunDir),0.),3.);outgoingLight+=diffuseColor.rgb*vec3(1.05,1.15,.30)*sunCol*(.08+.62*back);}\n#include <opaque_fragment>`:'#include <opaque_fragment>')}
 m.customProgramCacheKey=()=>'verdure-'+stiff+through;return m}
const depth=stiff=>{const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:atlas,alphaTest:.4,side:T.DoubleSide});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,feel);sh.vertexShader='attribute float bend;\n'+MOVE+sh.vertexShader.replace('#include <begin_vertex>',SWAY(stiff))};m.customProgramCacheKey=()=>'verdure-depth'+stiff;return m}
const leafy=(stiff=0)=>living(new T.MeshStandardMaterial({map:atlas,vertexColors:true,alphaTest:.4,side:T.DoubleSide,roughness:.82,defines:{STANDARD:'',SNOWLIT:''}}),stiff,2)
const plain=()=>living(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78,defines:{STANDARD:'',SNOWLIT:''}}),0,1)
const woody=()=>living(new T.MeshStandardMaterial({map:woodMap,roughness:.95,color:new T.Color(6.4,5.5,4.5),defines:{STANDARD:'',SNOWLIT:''}}),1,0)
// a patch of grass, a good metre across: what the ground beside a road is really covered with
const sward=(blades,steps,wide,seedling)=>tuft(blades,steps,wide,seedling,.10,.70)
// The kinds: [near, far, material, how far they are drawn, how far the near ones reach, cast shadows]
const C=[.62,.30,.60],Y=[.85,.62,.10],W=[.80,.80,.74]
const KINDS={
 sward:()=>[sward(FEW?22:46,FEW?2:3,FEW?.016:.012,81),sward(FEW?8:13,1,.040,82),plain,FEW?55:95,FEW?9:20],
 grass:()=>[tuft(FEW?9:17,3,.017,11),tuft(5,1,.05,12),plain,FEW?80:150,FEW?14:26],
 tall:()=>[tuft(FEW?9:16,4,.020,21,.4,.26),tuft(5,1,.055,22,.4,.26),plain,FEW?90:170,FEW?16:30],
 reed:()=>[tuft(FEW?8:13,4,.026,31,.05,.20),tuft(5,1,.06,32,.05,.20),plain,FEW?90:160,FEW?16:30],
 fern:()=>[fern(FEW?6:9,FEW?3:5,41),fern(5,2,42),leafy,FEW?90:170,FEW?18:36,1],
 broad:()=>[broad(FEW?6:9,FEW?4:7,.62,.21,.85,51),broad(5,3,.66,.24,.85,52),plain,FEW?100:190,FEW?20:42,1],
 banana:()=>[broad(FEW?7:10,FEW?5:9,.72,.155,.62,61),broad(7,3,.74,.17,.62,62),plain,FEW?160:320,FEW?26:60,1],
 pink:()=>[blooms(FEW?5:9,71,[C,W]),blooms(3,72,[C]),plain,FEW?55:95,FEW?14:28],
 yellow:()=>[blooms(FEW?5:9,73,[Y,W]),blooms(3,74,[Y]),plain,FEW?55:95,FEW?14:28],
 tea:()=>[tea(FEW?5:8,FEW?8:16,3),tea(4,4,3),plain,FEW?220:420,FEW?26:60,1]}
const shape={},kindOf=k=>shape[k]??=KINDS[k]()
// ---- planting: a list of places for each kind, cut into pieces of road ----
function bed(){const cells=new Map(),M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,P=new V,Z=new V
 function plant(kind,m,x,y,z,size,{turn=r()*6.28,tip=0,tall=1,wide=size,tint=null}={}){const c=kind+':'+Math.floor(m/(kind==='tea'?48:FEW?30:24));let q=cells.get(c);if(!q)cells.set(c,q={kind,list:[],tints:[]});q.list.push(M.compose(P.set(x,y,z),Q.setFromEuler(E.set(tip,turn,0,'YXZ')),Z.set(wide,size*tall,wide)).clone());q.tints.push(tint)}
 function*grow(){let n=0;const white=new T.Color(1,1,1),mats={};paint()
  for(const {kind,list,tints} of cells.values()){const [near,far,mat,reach,swap,cast]=kindOf(kind),o=new T.InstancedMesh(near,mats[mat.name]??=mat(),list.length);list.forEach((q,i)=>{o.setMatrixAt(i,q);o.setColorAt(i,tints[i]||white)});o.computeBoundingSphere();o.boundingSphere.radius+=1.5;o.matrixAutoUpdate=false;o.castShadow=!!cast&&!FEW;o.receiveShadow=true;if(cast&&mat===leafy)o.customDepthMaterial=depth(0)
   Object.assign(o.userData,{reach,mirror:0,swap,high:near,low:far,shared:true});S.add(o);if(++n%40===39)yield}}
 return {plant,grow}}
function grove(){const cells=new Map(),M=new T.Matrix4,Q=new T.Quaternion,P=new V,Z=new V
 function plant(k,m,x,y,z,h=0){const q=TREES[k];h||=q.h[0]+(q.h[1]-q.h[0])*r();const c=k+':'+Math.floor(m/70);let l=cells.get(c);if(!l)cells.set(c,l={k,list:[],tints:[]});const w=h*(.9+.25*r());l.list.push(M.compose(P.set(x,y-.25,z),Q.setFromAxisAngle(new V(0,1,0),r()*6.28),Z.set(w,h,w)).clone());const g=.82+.34*r(),y2=r();l.tints.push(new T.Color(g*(.90+.28*y2),g,g*(.78+.2*r())))}
 function*grow(){paint();const wood=woody(),leaf=leafy(1),dep=depth(1);for(const {k,list,tints} of cells.values()){shape['tree'+k]??=[tree(k,FEW),tree(k,true)];const [near,far]=shape['tree'+k];for(const j of [0,1]){const o=new T.InstancedMesh(near[j],j?leaf:wood,list.length);list.forEach((q,i)=>{o.setMatrixAt(i,q);if(j)o.setColorAt(i,tints[i])});o.computeBoundingSphere();o.boundingSphere.radius+=3;o.matrixAutoUpdate=false;o.castShadow=true;o.receiveShadow=!FEW;if(j)o.customDepthMaterial=dep;Object.assign(o.userData,{reach:j?900:420,mirror:140,swap:FEW?30:75,high:near[j],low:far[j],shared:true});S.add(o)}yield}}
 return {plant,grow}}
// ---- the verge of the ordinary roads ----
const NOISE=(x,y)=>Frost.noise(x,y)
function*verge(id){
 const b=bed();seed=880+id;const wild=[1.15,1.25,.70,1][id],stepBy=(FEW?.26:.085)/wild,tint=new T.Color
 for(let m=circuit?0:-45;m<(circuit?L:L+45);m+=stepBy){
  const side=r()<.56?-1:1,carpet=r()<.62,u=5.40+r()**(carpet?1.1:1.35)*(side<0?6.4:4.6),q=Roads.at(id,m,1.2);if(q&&!(q.open&&side>0))continue;if(!id&&m>985&&m<2100&&u>5.9)continue
  const y=height(m)+Roads.verge(id,m,side*u),high=id===3?step(150,186,y):0;if(r()<high)continue
  const thick=NOISE(m/9+side*7,u/3+id*5),o=p(m,side*u),k=r();if(thick<.30&&r()<.7)continue
  const patch=NOISE(m/31+side*3,id*9+2),dry=id===2?.55:.12;tint.setRGB(1+dry*.5*r(),1,.9-dry*.3*r())
  if(carpet)b.plant('sward',m,o.x,y-.03,o.z,.20+.34*r()*(.5+thick),{wide:.55+.4*r(),tint:tint.clone()})
  else if(k<.13+.30*step(.48,.70,patch)&&u>5.55&&u<8.8)b.plant(id===2&&k<.05||patch>.72?'yellow':'pink',m,o.x,y-.02,o.z,.62+.45*r())
  else if(k<.36&&u>6.1&&id!==2)b.plant('fern',m,o.x,y-.03,o.z,.55+.55*r(),{tint:tint.clone()})
  else if(k<.62&&u>5.8)b.plant('tall',m,o.x,y-.03,o.z,.55+.50*r(),{tint:tint.clone()})
  else b.plant('grass',m,o.x,y-.03,o.z,.24+.30*r()*(.6+thick),{tint:tint.clone()})}
 yield*b.grow()}
// Wind for the plants that were here before: whole pictures of leaves on a card, whose middle is where they stand
function stir(m,stiff){const was=m.onBeforeCompile;m.onBeforeCompile=sh=>{was?.(sh);Object.assign(sh.uniforms,feel);sh.vertexShader=MOVE+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{vec3 b=instanceMatrix[3].xyz,sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));float k=${stiff>.9?'.75+.5*position.y':'max(0.,position.y+.5)'};
vec3 o=blow(b,${stiff>.9?'max(sc.y*2.2,4.)':'sc.y'},${stiff.toFixed(2)},fract(b.x*.37+b.z*.71))*k*k;transformed+=vec3(dot(instanceMatrix[0].xyz,o)/(sc.x*sc.x),dot(instanceMatrix[1].xyz,o)/(sc.y*sc.y),dot(instanceMatrix[2].xyz,o)/max(sc.z*sc.z,.0001));}
#endif`)};m.customProgramCacheKey=()=>'stir'+stiff+m.type+(was?String(was).length:'');return m}
// ---- once per picture ----
let next=0,lastX=1e9,lastZ=0
function clear(){for(const q of past)q.power=0,q.age=9;lastX=1e9}
function frame(dt){
 const calmly=still.matches;feel.clock.value+=calmly?0:dt;feel.wind.value=calmly?0:courseId===2?1.15:courseId===5?.8:.9
 if(garage)return;const x=car.position.x,z=car.position.z,go=clamp(v/22,0,1.25)
 if(Math.hypot(x-lastX,z-lastZ)>(FEW?4.5:3)&&v>1.5){const q=past[next=(next+1)%(WAKES-2)];Object.assign(q,{x,z,power:go*.62,age:0,r:3.4+go*2.2});lastX=x;lastZ=z}
 for(let i=0;i<WAKES-2;i++){const q=past[i];q.age+=dt;wake[i].set(q.x,q.z,calmly?0:q.power*Math.exp(-q.age*1.9)*Math.cos(q.age*7.5),q.r)}
 // the car itself presses down what it touches; so does the nearest other car
 wake[WAKES-1].set(x,z,1.35,2.05);let near=null,best=70;for(const a of rivals)if(raceMode&&!a.finished&&a.car.visible){const d=abs(a.car.position.x-x)+abs(a.car.position.z-z);if(d<best){best=d;near=a.car.position}}near?wake[WAKES-2].set(near.x,near.z,.8,4):wake[WAKES-2].set(0,0,0,1)}
// distant trees, painted once from the same leaves: two round ones, a tall one and a palm
const far=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;let done=false
 return {get tex(){if(!done){done=true;leafSheet(sprig=>{const x=c.getContext('2d');let q=6151;const r=()=>(q=q*16807%2147483647)/2147483647,tone=['#050d08d0','#10210db4','#28431468','#5c7d2a3a','#a9c35c40'].map(fill=>{const l=document.createElement('canvas');l.width=38;l.height=78;const g=l.getContext('2d');g.drawImage(sprig,560,42,302,623,0,0,38,78);g.globalCompositeOperation='source-atop';g.fillStyle=fill;g.fillRect(0,0,38,78);return l})
  for(let k=0;k<3;k++){const cx=128+256*k,mid=[205,195,225][k],W=[92,70,108][k],H=[120,150,92][k];x.strokeStyle='#4a3f33';x.lineWidth=11;x.beginPath();x.moveTo(cx+4,512);x.quadraticCurveTo(cx-8,420,cx,mid);x.stroke();x.lineWidth=4;for(let i=0;i<7;i++){const a=-2.8+i*.42;x.beginPath();x.moveTo(cx,mid+H*.75);x.lineTo(cx+cos(a)*W*.8,mid+sin(a)*H*.6);x.stroke()}
   const lumps=[];for(let i=0;i<30;i++){const a=i*2.399+r()*.7,d=Math.sqrt((i+.5)/30);lumps.push([cx+W*d*cos(a),mid+H*d*sin(a)+r()*14,20+16*r()])}lumps.sort((a,b)=>b[1]-a[1])
   for(const [px,py,R] of lumps)for(let j=0;j<5;j++)for(let n=0;n<[26,24,20,14,8][j];n++){const a=r()*6.28,d=Math.sqrt(r())*R*[1.15,1.05,.9,.76,.55][j],f=7+8*r();x.save();x.translate(px+cos(a)*d-R*.1*j,py+sin(a)*d*.85-R*(.16*j-.2));x.rotate(a+PI/2+r()*2-1);x.drawImage(tone[j],-.26*f,-1.05*f,f*.58,f*1.16);x.restore()}}
  const cx=896;x.strokeStyle='#6d6152';x.lineWidth=9;x.beginPath();x.moveTo(cx+16,512);x.quadraticCurveTo(cx-14,300,cx,120);x.stroke();for(let i=0;i<26;i++){const a=i*2.399,l=86+26*r(),up=.9-1.7*i/26,sx=cos(a);let px=cx,py=118;for(let k=1;k<=12;k++){const t=k/12,nx=cx+sx*l*t,ny=118-up*l*t+88*t*t;x.strokeStyle=`rgb(${60+50*r()|0},${88+50*r()|0},${28+20*r()|0})`;x.lineWidth=2.2;for(const f of [-1,1]){x.beginPath();x.moveTo(nx,ny);x.lineTo(nx+sx*9,ny+9+f*9*(1-t*.6));x.stroke()}x.lineWidth=1.6;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny}}
  const im=x.getImageData(0,0,1024,512),d=im.data;for(let k=0;k<d.length;k+=4)if(d[k+3]<8){d[k]=44;d[k+1]=62;d[k+2]=32;d[k+3]=1}
  t.image=im;t.needsUpdate=true})}return t}}})()
// the parts of a whole forest tree, and the shapes and the material of a small plant, for the place around the car
const timber=k=>{paint();const [wood,leaf]=(shape['tree'+k]??=[tree(k,FEW),tree(k,true)])[0];return [[wood,woody()],[leaf,leafy(1),depth(1)]]},pieces=k=>{paint();return kindOf(k)}
return {far,timber,pieces,bed,grove,verge,frame,clear,living,stir,feel,MOVE,TREES,atlas,paint,maker}
})()
