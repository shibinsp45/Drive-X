// ---- Frostline: the snow stage. One ploughed road between snow banks, over jumps, across a frozen lake and through a dark forest. ----
// The snow, the ice, the sky, the peaks and the branches come from the rally pack; here they are cut down to what a phone can carry and put on a road that really bends.
/*@@SPRUCE@@*/
const Frost=(()=>{
const {step}=Roads,{sin,cos,abs,min,max,exp}=Math,FEW=innerWidth<1000&&matchMedia('(pointer:coarse)').matches
const HW=4.4 // half of the ploughed road; the bank rises from there
const CREST=[640,1836,1938,3024],LAKE={from:968,to:1252,y:0},DARK=[2040,2610],ROCKS=[2640,3010],BANKS=[3070,3420],PINES=[430,940]
const zone=(s,[a,b],w=30)=>step(a-w,a+w,s)*(1-step(b-w,b+w,s))
// ---- the shape of the snow ----
let ns=4099;const table=new Float32Array(65536).map(()=>(ns=ns*16807%2147483647)/2147483647)
function noise(x,y){const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const p=(j&255)<<8,q=((j+1)&255)<<8,u=i&255,w=(i+1)&255;return (table[p+u]*(1-a)+table[p+w]*a)*(1-b)+(table[q+u]*(1-a)+table[q+w]*a)*b}
function fbm(x,y,o){let r=0,a=.5;for(let k=0;k<o;k++){r+=a*noise(x,y);x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return r}
const sway=(s,r)=>.13*sin(s/17+r*2.4)+.05*sin(s/4.3+r) // the ruts wander a little
const onLake=s=>zone(s,[LAKE.from,LAKE.to],14)
// metres inside the shore, roughly; the lake lies mostly to the right of the road
function inLake(d,s){const m=(s-(LAKE.from+LAKE.to)/2)/((LAKE.to-LAKE.from)/2+18),x=d/(d<0?78:250),r=Math.sqrt(m*m+x*x);return (1-r)*(d<0?78:150)+(noise(d/23+5,s/23)-.5)*12}
function rut(d,s){let h=0;for(const r of [-1,1]){const u=abs(d-r*(1.18+sway(s,r)));h-=.055*(1-step(.13,.25,u));h+=.03*exp(-(((u-.33)/.12)**2))}return h}
// Height of the snow above the line of the road at `d` metres to the side
function ground(d,s){
 const a=abs(d),r=d<0?3.1:8.7,ice=onLake(s),wall=zone(s,BANKS)*1.0+zone(s,DARK)*.25
 const up=step(HW-.15,HW+.95+.4*wall,a),down=step(HW+1.5+wall,HW+5.2+wall*1.5,a),top=.42+.34*noise(s/8.5,r)+.20*noise(s/2.1,r+4)+1.05*wall
 let h=rut(d,s)*(1-ice*.8)+up*top-down*top*.62
 h+=up*(fbm(d*1.5,s*1.5,2)-.37)*.26*(1-.5*down)+(fbm(d*2.6+9,s*2.6,2)-.37)*.05*(1-up*.6)+down*(fbm(d/5.5+30,s/5.5,3)-.44)*1.25
 if(ice>0){const q=step(-4,5,inLake(d,s));h+=(-.05*q-h*step(3.2,5.4,a)*.94)*ice*q}
 return h}
// What a wheel stands on, without the small lumps
const surf=(d,s)=>{const a=abs(d),ice=onLake(s);return rut(d,s)*(1-ice)+step(HW-.1,HW+1.1,a)*.34*(1-ice)}
// The land around: soft hills, higher on one side and then on the other, and a flat lake
function land(id,x,z,d,lat,m,y,big,peak){
 const side=d*lat,lean=sin(m/390+.6)*.17,k=zone(m,[LAKE.from,LAKE.to],120)
 let h=y+.1+(big-.44)*70*step(24,190,d)+peak*peak*170*step(170,620,d)+lean*lat*min(d,260)*step(20,90,d)*(1-k)+zone(m,DARK,60)*9*step(12,46,d)
 const q=inLake(side,m),wet=step(-46,3,q);if(m>LAKE.from-120&&m<LAKE.to+120)h+=(LAKE.y-.35-h)*wet*step(8,30,d+30*k)
 // The lake lies in a hollow: all around it the land comes up from the shore. Measured on the map, because far to the side the nearest piece of road changes suddenly.
 if(q<0){const u=x-LAKE.x,v=z-LAKE.z,r=Math.hypot((u*LAKE.sin-v*LAKE.cos)/270,(u*LAKE.cos+v*LAKE.sin-70)/300);if(r<1.7)h+=max(0,LAKE.y-.35+min(7,-q*.07)-h)*(1-step(1.05,1.7,r))}
 return d<37?min(h,y-.4)-2.4*(1-step(24,37,d)*.5):h}
// ---- pictures: only fetched when this stage is chosen ----
const keep=[],shot=(id,srgb)=>{const t=new T.Texture();t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=FEW?4:8;if(srgb)t.colorSpace=T.SRGBColorSpace;keep.push(t);t.userData.id=id;return t}
const snow=shot('snow'),trackN=shot('trackn'),trackM=shot('trackm'),iceMap=shot('ice'),trees=shot('spruce',true);trees.wrapS=trees.wrapT=T.ClampToEdgeWrapping
let coming=null,here=false
const load=()=>coming??=Promise.all(keep.map(t=>Files.image(t.userData.id).then(i=>{t.image=i;t.needsUpdate=true}))).then(()=>{here=true})
// ---- snow, lit by the game's own sun, moon and lamps ----
const NOISE=`
float h21(vec2 p){p=fract(mod(p,1024.)*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .5*vn(p)+.27*vn(p*2.13+7.1)+.23*vn(p*4.7+3.3);}
`
const uni=Scenery.uni,shared={tSnow:{value:snow},tTrackN:{value:trackN},tTrackM:{value:trackM},tIce:{value:iceMap},sunDir:uni.sunDir,sunCol:uni.sunCol,amb:uni.amb}
// Puts lines of our own into a material of the library: col, rough and nW (the normal in the world) can be changed, glow is added at the end
function dress(m,{attr='',vary='',vert='',frag,key,u={},dry}){
 m.defines={STANDARD:'',...(dry?{}:{SNOWLIT:''}),...m.defines}
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,shared,u)
  sh.vertexShader=attr+vary+'varying vec3 vAt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vert).replace('#include <project_vertex>',`#include <project_vertex>
{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vAt=(modelMatrix*q).xyz;}`)
  sh.fragmentShader='uniform sampler2D tSnow,tTrackN,tTrackM,tIce;uniform vec3 sunDir,sunCol,amb;varying vec3 vAt;\n'+vary+NOISE+sh.fragmentShader
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat rough=roughnessFactor,occ=1.;vec3 col=diffuseColor.rgb,glow=vec3(0.);')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec3 nW=normalize(inverseTransformDirection(normal,viewMatrix)),toC=normalize(cameraPosition-vAt);
${frag}
${key==='snow'?'occ*=1.+.30*dot(nW,vec3(.68,.0,-.73)); // the blue sky is brighter on one side, so shapes stay readable in the shade':''}
normal=normalize((viewMatrix*vec4(nW,0.)).xyz);roughnessFactor=clamp(rough,.05,1.);diffuseColor.rgb=col;`)
   .replace('#include <opaque_fragment>','outgoingLight=outgoingLight*occ+glow*vShade;\n#include <opaque_fragment>')}
 m.customProgramCacheKey=()=>'frost-'+key;return m}
const GROUND=`
float d=vRoadAt.x,a=abs(d),s=vRoadAt.y,crest=vRoadAt.z,ice=vRoadAt.w;vec2 q=vAt.xz;
float road=(1.-smoothstep(${(HW-.35).toFixed(2)},${(HW+.1).toFixed(2)},a+.5*(fb(vec2(s*.8,d))-.5)));
vec2 uvR=vec2(d/9.4+.5,s/11.5);vec4 tm=texture2D(tTrackM,uvR),tn=texture2D(tTrackN,uvR),s1=texture2D(tSnow,q/2.5),s2=texture2D(tSnow,q.yx/9.1+.37);
vec4 tm2=texture2D(tTrackM,vec2(-d/9.4+.17,s/17.3+.41));
float big=fb(q*.05),mid=fb(q*.9),press=max(tm.r,.55*tm2.r)*road,dirt=tm.g*road*(1.-ice),crumb=tm.b*road;
float rutK=1.-smoothstep(.10,.30,min(abs(d-1.18-.13*sin(s/17.+2.4)),abs(d+1.18-.13*sin(s/17.-2.4))));press=max(press,.85*rutK*road);
float icy=road*max(smoothstep(.60,.76,fb(vec2(d*.35+3.,s*.055)))*smoothstep(.15,.7,tm.r+.35)*.8,ice*.0);
vec3 c=mix(vec3(.90,.92,.95),vec3(.80,.85,.92),.55*mid+.3*(1.-s1.b));c=mix(c,vec3(.77,.81,.87),.55*road);
c=mix(c,vec3(.50,.55,.62),.62*press);c=mix(c,vec3(.24,.20,.17),.42*dirt);c=mix(c,vec3(.90,.93,.97),.6*crumb);c=mix(c,vec3(.30,.40,.49),.62*icy);c*=.94+.12*big;
float bankK=smoothstep(${(HW-.1).toFixed(2)},${(HW+.4).toFixed(2)},a)*(1.-smoothstep(${(HW+1.6).toFixed(2)},${(HW+4).toFixed(2)},a)),nearby=1.-smoothstep(30.,120.,length(cameraPosition-vAt));
col=c*.93;vec3 bump=vec3(0.);bump.xz+=(s1.rg-.5)*(.62+.5*bankK)*(1.-.55*road)*nearby+(s2.rg-.5)*.6*(1.-road);
vec2 along=(tn.rg-.5)*mix(.75,2.,press)*road*(1.-.9*icy)*nearby;bump.xz+=along.x*vAcross.xz+along.y*vec2(vAcross.z,-vAcross.x);nW=normalize(nW+bump);
rough=mix(.80,.62,press);rough=mix(rough,.9,crumb*.8);rough=mix(rough,.16+.1*mid,icy);occ=1.-.30*rutK*road-.22*bankK*(1.-crest);
// light that goes into the snow comes out again: thin crests glow against the sun, and single crystals flash
float back=pow(max(dot(-toC,sunDir),0.),3.),thin=clamp(crest*1.3+.55*(s1.b-.42)*(1.-.8*road),0.,1.);
glow+=col*(sunCol*vec3(1.,.90,.72)*(.10+.75*back)*thin*.8);
vec2 g=q*42.,gi=mod(floor(g),311.);float rn=h21(gi);vec3 fl=normalize(vec3(h21(gi+3.1)-.5,.75,h21(gi+7.7)-.5));
glow+=sunCol*2.2*step(.86,rn)*pow(max(dot(fl,normalize(sunDir+toC)),0.),220.)*(1.-smoothstep(9.,26.,length(cameraPosition-vAt)))*max(0.,1.-length(fract(g)-.5)*1.7);
`
const ground_=dress(new T.MeshStandardMaterial({color:0xffffff,roughness:.8}),{key:'snow',attr:'attribute vec4 roadAt;attribute vec2 across;',vary:'varying vec4 vRoadAt;varying vec3 vAcross;\n',vert:'vRoadAt=roadAt;vAcross=vec3(across.x,0.,across.y);',frag:GROUND})
// a point beside the road, without folding over itself on the inside of a bend
const spot={x:0,y:0,z:0};function place(s,d){const n=Math.floor(s),a=angle(s),f=s-n,A=points[n],B=points[n+1],bend=(angle(s+2)-angle(s-2))/4;if(d*bend>.86)d=.86/bend;spot.x=A.x+(B.x-A.x)*f+d*cos(a);spot.z=A.z+(B.z-A.z)*f+d*sin(a);spot.y=height(s);return d}
const HALFWAY=FEW?[0,.55,.93,1.18,1.43,1.9,2.8,3.7,4.25,4.6,5.0,5.5,6.2,7.4,9.4,12.5,17,24,34,48]:[0,.35,.70,.93,1.06,1.18,1.30,1.43,1.66,2.1,2.8,3.5,4.0,4.25,4.45,4.65,4.9,5.2,5.6,6.1,6.8,7.8,9.2,11,13.6,17,22,28,36,48]
const ACROSS=[...HALFWAY.slice(1).map(d=>-d).reverse(),...HALFWAY],START=-56,till=()=>L+130
// One wide strip of ground that follows the road, 60 m at a time. shape: height at (metres to the side, metres along) · info: two more numbers for the material
// height of the drawn strip at column j; o: x, height, z, metres to the side
const column=(shape,wander,field)=>(s,j,o)=>{const u=ACROSS[j],w=u+wander(u,s),d=place(s,w);let h=spot.y+shape(d,s);const a=abs(u);if(a>16){const f=field.at(spot.x,spot.z);h+=(f-h)*step(16,36,a)-1.5*step(38,48,a)+.12*(1-step(36,46,a))}o[0]=spot.x;o[1]=h;o[2]=spot.z;o[3]=d}
// The same strip for the wheels: the very triangles that are drawn. Rows are worked out when a car comes near them.
function reader(shape=ground,wander=()=>0){
 let field=null,at=null,rows=new Map();const step_=FEW?2:1,nc=ACROSS.length,o=[0,0,0,0]
 const row=i=>{let r=rows.get(i);if(!r){if(rows.size>600)rows=new Map();r=new Float32Array(nc);for(let j=0;j<nc;j++){at(START+i*step_,j,o);r[j]=o[1]}rows.set(i,r)}return r}
 return (s,d)=>{const f0=Scenery.ground();if(f0!==field){field=f0;at=column(shape,wander,field);rows=new Map()}
  const f=(clamp(s,START,till()-1)-START)/step_,i=Math.floor(f),v=f-i;d=clamp(d,-47.99,47.99);let j=0,k=nc-1;while(k-j>1){const m=(j+k)>>1;ACROSS[m]<=d?j=m:k=m}const u=(d-ACROSS[j])/(ACROSS[j+1]-ACROSS[j]),a=row(i),b=row(i+1)
  return u>v?a[j]+(a[j+1]-a[j])*u+(b[j+1]-a[j+1])*v:a[j]+(b[j]-a[j])*v+(b[j+1]-b[j])*u}}
function*snowfield(shape=ground,skin=ground_,info=(d,s,a)=>[step(HW+.1,HW+.9,a)*(1-step(HW+1.4,HW+3.4,a)),onLake(s)],wander=(u,s)=>abs(u)<2?sway(s,Math.sign(u))*(abs(u)<.9?abs(u):1):0,skip=null){
 const rows=FEW?2:1,CH=60,field=Scenery.ground(),nc=ACROSS.length,end=circuit?L:till(),at=column(shape,wander,field)
 for(let s0=circuit?0:START;s0<end;s0+=CH){ // a round closes exactly where it began
  const nr=(circuit?min(CH,end-s0):CH)/rows,pos=new Float32Array((nr+1)*nc*3),nor=new Float32Array(pos.length),at4=new Float32Array((nr+1)*nc*4),cross=new Float32Array((nr+1)*nc*2),ix=[],grid=new Float32Array((nr+3)*nc*3),o=[0,0,0,0]
  for(let i=-1;i<=nr+1;i++)for(let j=0;j<nc;j++){const s=s0+i*rows,g=((i+1)*nc+j)*3;at(s,j,o);grid[g]=o[0];grid[g+1]=o[1];grid[g+2]=o[2]
   if(i>=0&&i<=nr){const k=i*nc+j,a=abs(o[3]);let more;pos[k*3]=o[0];pos[k*3+1]=o[1];pos[k*3+2]=o[2];more=info(o[3],s,a);at4[k*4]=o[3];at4[k*4+1]=s;at4[k*4+2]=more[0];at4[k*4+3]=more[1];cross[k*2]=cos(angle(s));cross[k*2+1]=sin(angle(s))}}
  for(let i=0;i<=nr;i++)for(let j=0;j<nc;j++){const g=((i+1)*nc+j)*3,l=j?g-3:g,r=j<nc-1?g+3:g,b=g-nc*3,f=g+nc*3,ax=grid[r]-grid[l],ay=grid[r+1]-grid[l+1],az=grid[r+2]-grid[l+2],bx=grid[f]-grid[b],by=grid[f+1]-grid[b+1],bz=grid[f+2]-grid[b+2]
   let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const m=1/(Math.hypot(x,y,z)||1),n=(i*nc+j)*3,up=y<0?-m:m;nor[n]=x*up;nor[n+1]=y*up;nor[n+2]=z*up
   if(i&&j&&!(skip&&skip(s0+(i-.5)*rows,ACROSS[j-1],ACROSS[j]))){const k=i*nc+j;ix.push(k-nc-1,k-nc,k,k-nc-1,k,k-1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('roadAt',new T.BufferAttribute(at4,4));g.setAttribute('across',new T.BufferAttribute(cross,2));g.setIndex(ix)
  const q=new T.Mesh(g,skin.clone());q.material.onBeforeCompile=skin.onBeforeCompile;q.material.customProgramCacheKey=skin.customProgramCacheKey;q.receiveShadow=true;q.matrixAutoUpdate=false;S.add(q);if(((s0-START)/CH)%8===7)yield}}
// ---- the frozen lake: clear black ice with cracks under a little drifting snow ----
function lake(){
 const rings=FEW?14:22,seg=FEW?64:110,mid=(LAKE.from+LAKE.to)/2,pos=[],at=[],ix=[],reachFor=(a)=>{let lo=0,hi=320;for(let k=0;k<12;k++){const r=(lo+hi)/2;inLake(sin(a)*r,mid+cos(a)*r)>-5?lo=r:hi=r}return lo}
 for(let j=0;j<=seg;j++){const a=j/seg*2*Math.PI,R=reachFor(a);for(let i=0;i<=rings;i++){const r=R*i/rings,d0=sin(a)*r,s=mid+cos(a)*r,d=place(s,d0);pos.push(spot.x,LAKE.y-.02,spot.z);at.push(d,s,inLake(d,s));if(i&&j){const k=j*(rings+1)+i;ix.push(k-rings-2,k-rings-1,k,k-rings-2,k,k-1)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('at',new T.Float32BufferAttribute(at,3));g.setIndex(ix)
 const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...uni,tIce:{value:iceMap},tSnow:{value:snow},mirror:{value:wet.texture},real:icy,night:{value:Night.data}},
  vertexShader:'attribute vec3 at;varying vec3 wp,vA;varying vec4 clip;void main(){wp=position;vA=at;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);clip=gl_Position;}',
  fragmentShader:Scenery.PANO+Scenery.HAZE+NOISE+`varying vec3 wp,vA;varying vec4 clip;uniform sampler2D tIce,tSnow,mirror;uniform float real;uniform vec3 sunDir,sunCol,amb;uniform vec4 night[4];
  void main(){vec3 ray=wp-cameraPosition;float dist=length(ray);ray/=dist;vec2 q=wp.xz;vec4 t=texture2D(tIce,q/13.),t2=texture2D(tIce,q.yx/37.+.3),t3=texture2D(tIce,q/4.3+.11);vec2 rip=(texture2D(tSnow,q/3.1).rg-.5);
  vec3 N=normalize(vec3(rip.x*.05,1.,rip.y*.05)),r=reflect(ray,N);r.y=abs(r.y)+.004;vec3 sky=panorama(normalize(r),1.6);vec2 at=.5+.5*clip.xy/clip.w;at.x+=rip.x*.02;vec3 seen=min(texture2D(mirror,vec2(at.x,1.-at.y)+vec2(0.,rip.y*.02)).rgb,vec3(3.));
  vec3 m=mix(sky,seen,real);float f=.05+.95*pow(1.-max(-ray.y,0.),4.);
  float crack=max(t.r,.6*t3.r*(1.-smoothstep(20.,60.,dist)))+.35*t2.r,dust=smoothstep(.30,.72,t2.g*.75+t.g*.45+.55*(fb(q/19.)-.5)),shore=1.-smoothstep(-3.,7.,vA.z+6.*(fb(q/5.)-.5)),track=1.-smoothstep(3.6,5.6,abs(vA.x)+2.*(fb(vec2(vA.y*.4,vA.x))-.5));
  vec3 deep=mix(vec3(.012,.040,.058),vec3(.035,.115,.145),t.b*.7+.3*t2.b);vec3 sun=sunCol*2.5*sunDir.y,day=sun+amb;vec3 body=deep*(day*1.3)+crack*vec3(.34,.44,.50)*day*.55;
  vec3 col=mix(body,m,clamp(f*(1.-.5*crack),0.,.92));vec3 hv=normalize(sunDir-ray);col+=sunCol*pow(max(dot(N,hv),0.),900.)*6.*(1.-dust);
  float white=clamp(max(dust*(1.-.55*track),shore),0.,1.);vec3 powder=vec3(.80,.85,.92)*day;
  if(night[0].x>.001){vec3 h=wp-night[1].xyz;float a=dot(h,night[2].xyz),b=length(h-a*night[2].xyz)/(1.2+.26*max(a,0.));float lit=night[1].w*exp(-b*b)*smoothstep(0.,4.,a)/(1.+a*a/330.);powder+=vec3(.80,.78,.72)*lit*.10;col+=(deep+crack*.2)*lit*.10;}
  col=mix(col,powder,white);col=aerial(col,ray,dist,1500.);`+Scenery.END.replace('gl_FragColor=vec4(col,1.)','gl_FragColor=vec4(col,smoothstep(-5.,2.5,vA.z)*(1.-shore*.0))')+'}'})
 const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;o.frustumCulled=false;o.renderOrder=-1;S.add(o);roads.push(o);return o}
const icy={value:0}
// ---- trees ----
let seedling=0;const rnd=()=>(seedling=seedling*16807%2147483647)/2147483647
const needles=()=>{const m=dress(new T.MeshStandardMaterial({map:trees,alphaTest:.4,side:T.DoubleSide,roughness:.86}),{key:'tree',vary:'varying float vHigh;\n',vert:'vHigh=position.y;',
 frag:'if(vMapUv.y>.601){nW*=faceDirection;vec3 flatN=normalize(cross(dFdx(vAt),dFdy(vAt)));if(abs(dot(flatN,toC))<.30+.22*fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584)))))discard;}float sn=smoothstep(.35,.75,min(col.r,col.b));if(vMapUv.y<.6)col*=mix(.34,1.,smoothstep(0.,.5,vMapUv.y))*mix(.5,1.,smoothstep(.2,6.,vHigh));col=mix(col*vec3(.55,.80,.62),col*1.04,sn);nW=normalize(nW+vec3(0.,.35,0.));float back=pow(max(dot(-toC,sunDir),0.),4.);glow+=sunCol*back*(sn*vec3(.16,.17,.19)+(1.-sn)*vec3(.012,.034,.014));'})
 const f=m.onBeforeCompile;m.onBeforeCompile=sh=>{f(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>','{vec2 u=dFdx(vMapUv)*vec2(1536.,1280.),v=dFdy(vMapUv)*vec2(1536.,1280.);diffuseColor.a*=1.+max(0.,.5*log2(max(dot(u,u),dot(v,v))))*.34;}\n#include <alphatest_fragment>')};return m}
function near(kind){const q=spruce(kind),g=new T.BufferGeometry(),n=q.pos.length/3;for(let i=0;i<=5;i++){const a=i/5*2*Math.PI;for(const [r,h] of [[.0105,0],[.001,.9]]){q.pos.push(cos(a)*r*q.H,h*q.H-.3,sin(a)*r*q.H);q.nor.push(cos(a),0,sin(a));q.uv.push(.375,.004+.02*h)}if(i){const k=n+i*2;q.ix.push(k-2,k-1,k,k,k-1,k+1)}}
 g.setAttribute('position',new T.Float32BufferAttribute(q.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(q.nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(q.uv,2));g.setIndex(q.ix);return g}
function card(kind){const [H]=SPRUCE[kind],w=.66*H/2,pos=[],nor=[],uv=[],ix=[];[0,1.047,2.094].forEach((a,i)=>{for(const [x,y] of [[-1,0],[1,0],[1,1],[-1,1]]){pos.push(cos(a)*x*w,y*H*1.02-.1,sin(a)*x*w);nor.push(cos(a)*x*.5,.75,sin(a)*x*.5);uv.push((kind+.5+x*.492)/6,.602+y*.396)}const k=i*4;ix.push(k,k+1,k+2,k,k+2,k+3)})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g}
function*forest(){
 seedling=4242;const field=Scenery.ground(),cells=new Map(),far=new Map(),M=new T.Matrix4,P=new V,Q=new T.Quaternion,Z=new V,Y=new V(0,1,0)
 const plant=(d,s,k,size)=>{d=place(s,d);const y=spot.y+ground(d,s),a=abs(d),h=a>16?y+(field.at(spot.x,spot.z)-y)*step(16,36,a):y;M.compose(P.set(spot.x,h-.15,spot.z),Q.setFromAxisAngle(Y,rnd()*6.28),Z.set(size,size*(.92+.2*rnd()),size));Wild.solid(spot.x,spot.z,.16+.013*SPRUCE[k][0]*size);const c=Math.floor(s/90)+':'+k;if(!cells.has(c))cells.set(c,[]);cells.get(c).push(M.clone())}
 // near the road: thick in the pine woods and the dark forest, thin in the open
 for(let s=START+4;s<L+110;s+=FEW?1.5:.9){
  const thick=max(zone(s,PINES),zone(s,DARK)),r=rnd()<.5?-1:1,a=HW+2.4+(1-thick)*3+rnd()**1.5*(FEW?22:30),k=Math.floor(rnd()*6),size=.62+.62*rnd(),d=r*a
  const open=max(zone(s,ROCKS)*.7,zone(s,BANKS)*.6,step(3440,3500,s)*.75,1-step(20,120,s)*1,zone(s,[1790,1990])*.6),wood=thick*.95+(1-thick)*step(.40,.60,fbm(s/46+(r>0?9:0),a/40,3))*.8
  if(rnd()>wood*(1-open*.85)||a<HW+.9+SPRUCE[k][0]*SPRUCE[k][1]*size||s>LAKE.from-60&&s<LAKE.to+60&&inLake(d,s)>-9)continue
  plant(d,s,k,size)}
 yield
 for(const [c,list] of cells){const k=+c.split(':')[1],low=card(k),high=FEW?null:near(k),mat=needles(),o=new T.InstancedMesh(high||low,mat,list.length);list.forEach((m,i)=>o.setMatrixAt(i,m));o.computeBoundingSphere();o.boundingSphere.radius+=9;o.matrixAutoUpdate=false;o.userData.reach=700;o.userData.mirror=130;if(high){o.userData.high=high;o.userData.low=low}
  o.castShadow=true;o.receiveShadow=!FEW;o.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:trees,alphaTest:.4,side:T.DoubleSide});S.add(o)}
 yield
 // the woods on the hills, one picture each that turns to the camera
 const {D,H,nx,nz,x0,z0,CELL}=field,many=FEW?4200:12000;for(let i=0,got=0;i<many*9&&got<many;i++){const u=rnd()*(nx-2),v=rnd()*(nz-2),k=(v|0)*nx+(u|0),d=abs(D[k]);if(d<40||d>720)continue;const slope=Math.hypot(H[k+1]-H[k],H[k+nx]-H[k])/CELL,x=x0+u*CELL,z=z0+v*CELL;if(slope>.8||rnd()>1.15-d/760||fbm(x/120+7,z/120,3)+.1*rnd()<.43)continue
  const y=field.at(x,z);if(y<LAKE.y+.4&&abs(y-LAKE.y)<1.2)continue
  const c=Math.floor(x/300)+':'+Math.floor(z/300),kind=Math.floor(rnd()*6),h=SPRUCE[kind][0]*(.6+.6*rnd());if(!far.has(c))far.set(c,[]);far.get(c).push(M.compose(P.set(x,y-.4,z),Q.identity(),Z.set(.66*h,h,kind+1)).clone());if(d<390)Wild.far(x,z,.16+.013*h,far.get(c),kind);got++}
 const mat=new T.ShaderMaterial({uniforms:{...uni,leaf:{value:trees}},alphaToCoverage:true,side:T.DoubleSide,
  vertexShader:`varying vec2 uvs;varying vec3 wp;varying float tone,up;void main(){vec3 b=instanceMatrix[3].xyz;vec2 sc=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));float k=floor(length(instanceMatrix[2].xyz)-.5);
  vec2 f=normalize(cameraPosition.xz-b.xz);float s=fract(b.x*.37+b.z*.71);wp=b+vec3(f.y,0.,-f.x)*position.x*sc.x+vec3(0.,(position.y+.5)*sc.y,0.);uvs=vec2((k+.5+position.x*(s>.5?.98:-.98))/6.,.602+uv.y*.396);tone=.80+.35*fract(s*7.3);up=uv.y;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:Scenery.PANO+Scenery.HAZE+`varying vec2 uvs;varying vec3 wp;varying float tone,up;uniform sampler2D leaf;uniform vec3 sunDir,sunCol,amb;
  void main(){vec4 t=texture2D(leaf,uvs);vec2 u=dFdx(uvs)*vec2(1536.,1280.),v=dFdy(uvs)*vec2(1536.,1280.);t.a*=1.+max(0.,.5*log2(max(dot(u,u),dot(v,v))))*.30;float a=clamp((t.a-.42)/max(fwidth(t.a),.001)+.5,0.,1.);if(a<.06)discard;
  vec3 ray=wp-cameraPosition;float dist=length(ray);ray/=dist;float back=pow(max(dot(ray,sunDir),0.),3.);vec3 col=t.rgb*tone*(sunCol*(1.15+.9*back)*(.35+.65*up)+amb*(.5+.5*up));col=aerial(col,ray,dist,1500.)*expo;gl_FragColor=vec4(col,a);
  #include <colorspace_fragment>
  }`})
 for(const list of far.values()){const o=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,list.length);list.forEach((m,i)=>o.setMatrixAt(i,m));o.computeBoundingSphere();o.boundingSphere.radius+=14;o.matrixAutoUpdate=false;o.userData.reach=1500;o.userData.mirror=0;S.add(o);Wild.raised(list,o)}}
// a whole tree of one kind, for the place around the car: [shape, material, material of its shadow]
const timber=k=>[[FEW?card(k):near(k),needles(),new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:trees,alphaTest:.4,side:T.DoubleSide})]]
// ---- boulders with snow on their backs ----
function boulder(detail){
 const g=new T.IcosahedronGeometry(1,detail),q=g.attributes.position,v=new V;for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i).normalize();const n=.74+.42*fbm(v.x*1.7+3,v.y*1.7+v.z*2.3+5,3)+.12*noise(v.x*5+9,v.z*5+v.y*4);v.multiplyScalar(n);v.y*=.82;q.setXYZ(i,v.x,v.y,v.z)}
 const welded=g;welded.computeVertexNormals();{const N=welded.attributes.normal,m=new Map();for(let i=0;i<q.count;i++){const k=[q.getX(i),q.getY(i),q.getZ(i)].map(x=>x.toFixed(4)).join();const a=m.get(k)||[0,0,0];a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i);m.set(k,a)}for(let i=0;i<q.count;i++){const a=m.get([q.getX(i),q.getY(i),q.getZ(i)].map(x=>x.toFixed(4)).join()),l=Math.hypot(...a);N.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}}
 return g}
function rocks(){
 const g=boulder(FEW?2:3);seedling=99
 const list=[],M=new T.Matrix4,Q=new T.Quaternion,field=Scenery.ground();const add=(d,s,z)=>{d=place(s,d);const y=spot.y+ground(d,s),h=abs(d)>16?y+(field.at(spot.x,spot.z)-y)*step(16,36,abs(d)):y;list.push(M.compose(new V(spot.x,h+z*.12,spot.z),Q.setFromEuler(new T.Euler(rnd()*.5-.25,rnd()*6.28,rnd()*.5-.25)),new V(z*(1+.5*rnd()),z*(.7+.5*rnd()),z)).clone());if(z>.5)Wild.solid(spot.x,spot.z,z*.98,'stone')}
 for(let s=ROCKS[0]-30;s<ROCKS[1]+20;s+=4+rnd()*7){const r=rnd()<.5?-1:1,z=.6+2.5*rnd()**2;add(r*(HW+1.7+z*1.35+rnd()**2*20),s,z)}
 for(let s=60;s<L+60;s+=30+rnd()*44){if(s>LAKE.from-30&&s<LAKE.to+30)continue;const z=.5+1.3*rnd();add((rnd()<.5?-1:1)*(HW+2.2+z*1.35+rnd()*16),s,z)}
 for(let i=0;i<9;i++){const s=LAKE.from+20+i*27,z=.5+.9*rnd();let d=-20;while(inLake(d,s)>-2&&d>-120)d-=3;add(d,s,z)}
 const m=dress(new T.MeshStandardMaterial({color:0xffffff,roughness:.92}),{key:'rock',u:{tRock:{value:cliff}},vary:'uniform sampler2D tRock;varying vec3 vMine;\n',vert:'vMine=position;',
  frag:'vec3 w=pow(abs(nW),vec3(4.));w/=w.x+w.y+w.z;vec3 k=texture2D(tRock,vAt.zy/2.6).rgb*w.x+texture2D(tRock,vAt.xz/2.6).rgb*w.y+texture2D(tRock,vAt.xy/2.6).rgb*w.z;col=k*vec3(1.75,1.85,2.0)*(.55+.45*smoothstep(-.4,.6,vMine.y));vec4 s1=texture2D(tSnow,vAt.xz/2.5);float cap=smoothstep(.42,.64,nW.y+.5*(k.g-.2)+.25*(fb(vAt.xz*1.7)-.5));nW=normalize(nW+vec3(k.r-.2,0.,k.b-.2)*1.4*(1.-cap)+vec3(s1.r-.5,0.,s1.g-.5)*.5*cap);col=mix(col,vec3(.86,.89,.94),cap);occ=.45+.55*smoothstep(-.55,.25,vMine.y);'})
 const o=new T.InstancedMesh(g,m,list.length);list.forEach((x,i)=>o.setMatrixAt(i,x));o.computeBoundingSphere();o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;o.userData.reach=9e9;o.userData.mirror=0;S.add(o)}
// ---- what people have put there: marker poles, arrows at the tight bends, the start and finish gates, cabins with a light on ----
function banner(m,h,left,right){ // a printed board across the road, readable from the side the cars come from
 const c=document.createElement('canvas');c.width=1536;c.height=160;const x=c.getContext('2d');x.fillStyle='#e8542a';x.fillRect(0,0,1536,160);x.fillStyle='#12161d';x.beginPath();x.moveTo(0,0);x.lineTo(980,0);x.lineTo(900,160);x.lineTo(0,160);x.fill()
 x.fillStyle='#f6f7f8';x.font='800 italic 104px Inter,system-ui,sans-serif';x.textBaseline='middle';x.fillText(left,46,86);x.textAlign='right';x.fillText(right,1490,86)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const o=new T.Mesh(new T.PlaneGeometry(12.3,1.28),new T.MeshStandardMaterial({map:t,roughness:.7,defines:{STANDARD:''},emissive:0xffffff,emissiveMap:t,emissiveIntensity:.10}));o.position.copy(p(m,0,h));o.rotation.y=-angle(m);o.position.add(new V(-sin(angle(m)),0,cos(angle(m))).multiplyScalar(.235));S.add(o)}
function marks(night,{half,shape,skip=()=>false,pole=0xe8542a,name}){
 const list=[],at=(m,u,h,turn=0)=>{place(m,u);return new T.Matrix4().makeRotationY(-angle(m)+turn).setPosition(spot.x,spot.y+h,spot.z)},e=new T.Euler,q=new T.Quaternion
 const put=(B,color,x,y,z,w,h,l,roll=0,tip=0)=>list.push([B.clone().multiply(new T.Matrix4().compose(new V(x,y,z),q.setFromEuler(e.set(tip,0,roll)),new V(w,h,l))),color])
 // poles every 24 m show where the road goes
 for(let m=10;m<L;m+=24)for(const r of [-1,1]){const u=r*(half+1.05),h=shape(u,m);if(skip(m))continue;const B=at(m,u,h),n=list.length,{x,y,z}=spot;put(B,pole,0,.62,0,.07,1.35,.07);put(B,0xf4f6f8,0,1.06,0,.076,.17,.076);Wild.frail(x,y+h,z,.05,list,n);if(night)Night.spark(p(m,u,h+1.06),r>0?0xff5a2c:0xeaf2ff,.22)}
 // arrows on the outside of every tight bend, pointing the way it goes
 const bend=m=>(angle(m+9)-angle(m-9))/18;for(let m=120,last=0;m<L-60;m+=3){const k=bend(m);if(abs(k)<.0138||abs(bend(m-3))>abs(k)||abs(bend(m+3))>abs(k)||m-last<40)continue;last=m
  const r=-Math.sign(k);for(const j of [-10,0,10]){const u=r*(half+2.7),h=shape(u,m+j),B=at(m+j,u,h),n=list.length,{x,y,z}=spot;put(B,0x8c939b,-.5,.5,.05,.07,1.5,.07);put(B,0x8c939b,.5,.5,.05,.07,1.5,.07);put(B,0x14181e,0,1.25,0,1.55,.9,.06)
   for(const x of [-.36,.36])for(const v of [-1,1])put(B,0xffd21f,x,1.25+v*.165,.036,.50,.13,.012,-v*r*-.72);Wild.frail(x,y+h,z,.6,list,n)}}
 for(const m of [0,L]){const B=at(m,0,0);for(const r of [-1,1]){place(m,r*6.35);Wild.solid(spot.x,spot.z,.35,'stone');put(B,0x1b2029,r*6.35,2.7,0,.5,5.9,.5);put(B,0xe8542a,r*6.35,.7,0,.58,1.3,.58);put(B,0xf2f4f7,r*6.35,5.8,0,.7,.22,.7);if(night)Night.spark(p(m,r*6.35,5.2),0xffe0b0,1.5)}
  put(B,0x1b2029,0,5.35,0,12.7,1.3,.4);put(B,0xf2f4f7,0,6.08,0,12.9,.18,.6);for(let i=0;i<24;i++)for(let j=0;j<2;j++)put(B,(i+j)%2?0xf5f5f2:0x15181e,(i-11.5)*.5125,4.32+j*.25,0,.512,.25,.41)
  banner(m,5.35,name,m?'FINISH':'START')}
 return {list,at,put}}
function raise(list,skin){const o=new T.InstancedMesh(new T.BoxGeometry(),skin,list.length)
 list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,new T.Color(c))});o.computeBoundingSphere();o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;o.userData.reach=9e9;o.userData.mirror=0;S.add(o);Wild.raised(list,o)}
function things(night){
 const {list,at,put}=marks(night,{half:HW,shape:ground,skip:m=>onLake(m)>.3&&m%48>24,name:'DRIVE X RALLY'})
 // log cabins: walls of beams, a steep roof, thick snow on it
 for(const [m,u,turn] of [[26,-15,.25],[52,17.5,-.3],[925,-19,.3],[1302,20,-.2],[2668,-17,.12],[3478,17,-.15],[3536,-18,.2],[3570,20,.1]]){const B=at(m,u,ground(u,m)-.35,turn);Wild.house(spot.x,spot.z,3.3,2.75,-angle(m)+turn)
  for(let i=0;i<9;i++)for(const r of [-1,1]){put(B,[0x5a3f2b,0x664730,0x4e3726][i%3],0,.3+i*.3,r*2.5,6.5,.29,.3);put(B,[0x664730,0x5a3f2b][i%2],r*3,.4+i*.3,0,.3,.29,5.5)}put(B,0x33251a,0,1.5,0,5.8,2.9,4.8)
  for(const r of [-1,1])for(let i=0;i<5;i++)put(B,[0x5a3f2b,0x664730][i%2],0,3.05+i*.36,r*2.42,5.6-i*1.16,.37,.26)
  for(const r of [-1,1]){put(B,0x35261b,r*1.74,3.86,0,4.35,.14,6.7,-r*.56);put(B,0xf1f4f8,r*1.70,4.06,0,4.3,.30,6.8,-r*.56)}put(B,0x4a4c52,1.5,4.7,1.1,.6,1.5,.6);put(B,0xf1f4f8,1.5,5.5,1.1,.7,.16,.7)
  for(const z of [-2.7,2.7])for(const x of [-1.6,1.5]){put(B,0xd9cdb8,x,1.6,z,1.24,1.18,.08);if(night){const o=new V(x,1.6,z*1.025).applyMatrix4(B);Night.pane(o,1.02,.96,.08,angle(m)-turn,0xffbe6e);Night.spark(o,0xffa94d,1.0)}else put(B,0x223040,x,1.6,z*1.012,1.02,.96,.08)}}
 raise(list,dress(new T.MeshStandardMaterial({roughness:.75}),{key:'things',frag:'col*=.84+.30*fb(vAt.xz*3.+vAt.y*2.);col=mix(col,vec3(.86,.89,.94),smoothstep(.75,.95,nW.y));'}))}
function*build(strip,night){
 yield*snowfield();lake();yield;yield*forest();yield;rocks();things(night)}
// how deep a car stands in the loose snow at the side: 0 on the road, 1 at the wall
const deep=d=>step(3.45,5.1,abs(d))*(1-.7*onLake(s))
const strip=reader()
// the lake lies as high as the road that crosses it. The hills around it need to know that before they are made.
const level=()=>{const m=(LAKE.from+LAKE.to)/2,q=p(m,0),a=angle(m);Object.assign(LAKE,{x:q.x,z:q.z,sin:sin(a),cos:cos(a),y:height(m)})}
return {level,strip,skin:ground_,timber,TALL:SPRUCE.map(q=>q[0]),ice:inLake,kit:{dress,place,spot,snowfield,reader,marks,raise,fbm,boulder,rnd:n=>{seedling=n;return rnd}},HW,CREST,noise,deep,LAKE,DARK,build,load,land,surf,ground,inLake,onLake,zone,icy,keep,get ready(){return here}}
})()
