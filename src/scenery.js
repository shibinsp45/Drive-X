// ---- Drive X scenery: pre-rendered mountain panoramas, 3D hills and forest, reflective water, glass garage ----
const Scenery=(()=>{
const MOOD=[
 {sun:[32,31,-32],sunCol:[1,.93,.80],amb:[.40,.52,.68],ground:[.19,.20,.12],deep:[.012,.050,.066],shallow:[.055,.150,.135],glint:1},
 {sun:[32,31,-32],sunCol:[1,.955,.87],amb:[.36,.50,.70],ground:[.17,.20,.12],deep:[.010,.044,.058],shallow:[.045,.140,.130],glint:.8},
 {sun:[32,11,-32],sunCol:[1.25,.62,.30],amb:[.36,.30,.42],ground:[.17,.12,.10],deep:[.022,.040,.066],shallow:[.080,.100,.110],glint:2.1},
 {sun:[32,31,-32],sunCol:[1,.96,.88],amb:[.42,.56,.78],ground:[.18,.20,.13],deep:[.010,.052,.066],shallow:[.050,.160,.150],glint:1},
 {sun:[32,31,-32],sunCol:[1,.94,.82],amb:[.40,.53,.70],ground:[.19,.20,.12],deep:[.010,.044,.062],shallow:[.050,.140,.135],glint:1},
 {sun:[32,11.5,-32],sunCol:[.62,.47,.325],amb:[.27,.345,.50],ground:[.20,.23,.30],deep:[.010,.044,.062],shallow:[.050,.140,.135],glint:1},
 {sun:[32,20,-32],sunCol:[1.02,.90,.70],amb:[.40,.52,.60],ground:[.15,.19,.09],deep:[.020,.044,.034],shallow:[.070,.110,.060],glint:1}] // the snow stage: a low winter sun, the same strength as the light on the snow beside the road · the forest trail: a clear morning after rain
// The same courses under the moon, which stands where the sun was
const DARK=MOOD.map((m,i)=>({sun:m.sun,sunCol:[.095,.125,.205],amb:i===2?[.020,.024,.050]:[.016,.026,.054],ground:[.008,.010,.014],deep:[.0016,.0048,.0095],shallow:[.0030,.0075,.0110],glint:i===2?1.5:1.1}));Object.assign(DARK[5],{sunCol:[.048,.067,.121],amb:[.019,.041,.125],ground:[.004,.006,.012]})
// which view each course looks out on, by day and by night (src/night.py)
const VIEW=[0,1,2,3,0,4,5],FILES=['pano0','pano1','pano2','pano3','pano4','pano5','night0','night1','night2','night3','night4','night5'],SIGHTS=FILES.length/2;let dark=false
const face=(id,n=dark)=>VIEW[id]+(n?SIGHTS:0)
const uni={pano:{value:null},panoN:{value:null},eve:{value:new T.Vector2},setting:{value:new V(1,0,0)},noon:{value:new V(0,1,0)},panoSize:{value:1},pixel:{value:14},time:{value:0},sunDir:{value:new V(0,1,0)},sunCol:{value:new V(1,1,1)},amb:{value:new V},ground:{value:new V},deep:{value:new V},shallow:{value:new V},glint:{value:1},expo:{value:1},snowAt:{value:9999},wild:{value:0}}
let onReady=()=>{}
const SMALL=innerWidth<1000&&matchMedia('(pointer:coarse)').matches

// One 360 degree panorama per course, fetched when it is first wanted; only the active one stays on the GPU.
const panos=FILES.map((file,i)=>{
 const t=new T.Texture();t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter
 let going;t.userData.load=()=>going??=Files.image(file).then(img=>{t.userData.haze=horizon(img);t.image=img;if(SMALL&&img.width>4096){const c=document.createElement('canvas');c.width=4096;c.height=640;c.getContext('2d').drawImage(img,0,0,4096,640);t.image=c}Files.drop(file);t.needsUpdate=true;if(want>=0&&face(want)===i)use(want);onReady(i)})
 return t})
const load=(id,n)=>panos[face(id,n)].userData.load(),has=(id,n)=>!!panos[face(id,n)].userData.haze
// Average the misty band just above the horizon, all the way round, so roadside fog matches the backdrop behind it.
function horizon(img){
 const c=document.createElement('canvas');c.width=64;c.height=40;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(img,0,0,64,40)
 const px=x.getImageData(0,32,64,3).data,out=[]
 for(let i=0;i<64;i++){let q=[0,0,0];for(let j=0;j<3;j++)for(let k=0;k<3;k++)q[k]+=px[(j*64+i)*4+k]/765;out.push(new T.Color().setRGB(...q,T.SRGBColorSpace))}
 return out}
let active=-1,want=-1,shown=-1
function use(id){
 want=id;load(id);if(!has(id)&&active>=0)return // the last backdrop stays until the new one has arrived
 const k=face(id),t=panos[k];uni.pano.value=t;if(shown!==k&&shown>=0){panos[shown].dispose();setTimeout(onReady,0)}shown=k;active=id
 uni.panoSize.value=Math.min(SMALL?4096:8192,R.capabilities.maxTextureSize)/360}

const PANO=`
uniform sampler2D pano,panoN;uniform float panoSize,pixel,expo;uniform vec2 eve;uniform vec3 setting,noon;
vec2 panoUv(vec3 d){float e=degrees(asin(clamp(d.y,-1.,1.)));
 return vec2(.5+atan(d.x,-d.z)*.15915494,clamp(log(1.+max(e+6.,0.)/48.)*.91023923,.004,.996));}
// eve: how much of the night view shows, how red the evening is. The painted sun melts away; the glow goes down behind the hills instead.
vec3 panorama(vec3 d,float blur){vec2 q=panoUv(d);float l=max(0.,log2(panoSize/pixel))+blur;if(eve.y<=0.)return textureLod(pano,q,l).rgb;
 float to=max(0.,dot(d,setting)),side=.5+.5*dot(normalize(d.xz+vec2(1e-5)),normalize(setting.xz)),up=clamp(d.y*1.9,0.,1.);
 vec3 c=textureLod(pano,q,l+6.5*eve.y*smoothstep(.90,.975,dot(d,noon))).rgb;float g=dot(c,vec3(.30,.55,.15));side*=side;
 vec3 s=mix(c,vec3(g),.52)*mix(mix(vec3(.80,.58,.66),vec3(1.30,.70,.36),side),mix(vec3(.40,.42,.74),vec3(.78,.52,.62),side),up);
 s+=vec3(1.,.36,.08)*(.34*pow(to,7.)+.80*pow(to,60.))*(1.-.75*eve.x);c=mix(c,s,eve.y)*mix(vec3(1.),vec3(.60,.70,1.12),eve.x);
 return eve.x>0.?mix(c,textureLod(panoN,q,l).rgb,eve.x):c;}
float dither(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))))-.5;}
`
const HAZE=`
vec3 aerial(vec3 c,vec3 ray,float dist,float reach){vec3 q=normalize(vec3(ray.x,max(ray.y,.012),ray.z));
 return mix(c,panorama(q,5.),1.-exp(-pow(dist/reach,1.35)));}
`
const END='col*=expo;gl_FragColor=vec4(col,1.);\n#include <colorspace_fragment>\nif(toneMappingExposure>0.)gl_FragColor.rgb+=dither(gl_FragCoord.xy)/255.;\n'

const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{...uni,gain:{value:1}},
 vertexShader:'varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.999999,p.w);}',
 fragmentShader:PANO+'varying vec3 v;uniform float gain;void main(){vec3 col=panorama(normalize(v),0.)*gain;'+END+'}'})
const skyMesh=new T.Mesh(new T.SphereGeometry(1500,48,32),skyMat);skyMesh.frustumCulled=false;skyMesh.renderOrder=5

// ---- noise ----
let ns=7919;const table=new Float32Array(65536).map(()=>(ns=ns*16807%2147483647)/2147483647)
function noise(x,y){const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b)
 const p=(j&255)<<8,q=((j+1)&255)<<8,u=i&255,w=(i+1)&255;return (table[p+u]*(1-a)+table[p+w]*a)*(1-b)+(table[q+u]*(1-a)+table[q+w]*a)*b}
function fbm(x,y,o){let r=0,a=.5;for(let k=0;k<o;k++){r+=a*noise(x,y);x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return r}
function ridged(x,y,o){let r=0,a=.5;for(let k=0;k<o;k++){const n=1-abs(2*noise(x,y)-1);r+=a*n*n;x=x*2.07+5.3;y=y*2.07+1.9;a*=.5}return r}
const step=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}

// ---- hills ----
// Heights follow the nearest stretch of road: rising behind the uphill verge, dropping to water on the other side,
// with headlands and islands further out. The road corridor always stays clear.
let field=null
function hills(id,level){
 const CELL=15,soft=Country.on,road=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9
 for(let m=circuit?0:-60;m<L+(circuit?0:100);m+=6){const q=points[m],a=angle(m);road.push(q.x,q.z,q.y,sin(a),-cos(a),m);x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z)}
 x0-=780;x1+=780;z0-=780;z1+=780
 const nx=Math.ceil((x1-x0)/CELL)+1,nz=Math.ceil((z1-z0)/CELL)+1,n=nx*nz,H=new Float32Array(n),D=new Float32Array(n),M=new Float32Array(n),n6=road.length
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=x0+i*CELL,z=z0+j*CELL;let best=1e12,b=0,sw=0,sy=0,sl=0
  for(let k=0;k<n6;k+=6){const dx=x-road[k],dz=z-road[k+1],d2=dx*dx+dz*dz;if(d2<best){best=d2;b=k}const w=1/((d2+400)*(d2+400));sw+=w;sy+=w*road[k+2];if(soft)sl+=w*Math.sign(dz*road[k+3]-dx*road[k+4])}
  const d=Math.sqrt(best),y=soft?road[b+2]+(sy/sw-road[b+2])*step(24,70,d):d<70?road[b+2]:road[b+2]+(sy/sw-road[b+2])*step(70,220,d),m=road[b+5]
  let lat=((x-road[b])*-road[b+4]+(z-road[b+1])*road[b+3])/Math.max(d,1);if(soft)lat+=(sl/sw-lat)*step(24,64,d);const left=soft?1-step(-.7,.7,lat):1-step(-.35,.35,lat)
  const verge=y+1+(24+10*sin(m/60))*(Math.min(d,44)-10)/34
  const big=fbm(x/520+id*9,z/520,4),peak=ridged(x/430+3,z/430+id*7,5)
  let up=verge+(d<44?(d-40)*.32:1.3+20*(1-Math.exp((44-d)/60)))+step(60,330,d)*(id===2?46:92)*Math.max(0,peak*1.5+big-.72)
  up+=step(50,160,d)*9*(ridged(x/95,z/95,3)-.45)
  up+=(level-36-up)*step(id===2?260:400,id===2?560:730,d+130*(big-.47))
  const isle=(big*.8+peak*.75-(id===1?.70:.74))*(id===2?150:240)
  let down=level-34+(isle>0?34+isle*step(id===1?95:230,id===1?210:430,d):34*Math.exp(isle/26))*step(id===1?80:190,id===1?150:330,d)
  down+=(level-36-down)*step(560,740,d)
  if(soft)up=down=Country.land(id,d,y,big,peak,left,level,down);else if(d<70)down=Math.min(down,y-14-d*.4)
  const jag=(fbm(x/52,z/52,3)-.47)*96*step(38,95,d),over=Roads.mass(id,m+jag*.5),cut=Roads.gorge(id,m+jag)
  if(over>0){const crest=y+30+34*(peak-.35)+10*(ridged(x/95,z/95,3)-.45),shut=Roads.at(id,m,6)?.open?0:1,e=step(36,62,d)
   up+=Math.max(0,crest+18*step(60,170,d)-up)*over*e;const spur=crest+(level-36-crest)*step(70,330,d);down+=Math.max(0,spur-down)*over*e*shut}
  if(cut>0){const bed=level-15-9*big;up+=Math.min(0,bed+(d>70?(d-70)*.30:0)-up)*cut*(1-step(120,420,d))+cut*step(48,90,d)*(1-step(200,420,d))*34*(ridged(x/74+4,z/74,3)-.40);down+=Math.min(0,bed-down)*cut*(1-step(170,460,d))}
  if(id===4)up=down=level-36 // open water all round
  if(id>4)up=down=(id===5?Frost:Trail).land(id,x,z,d,lat,m,y,big,peak)
  const k=j*nx+i;H[k]=down+(up-down)*left;D[k]=d*(left>.5?-1:1);M[k]=m}
 // normals and a soft sun shadow, computed once
 const pos=new Float32Array(n*3),nor=new Float32Array(n*3),lit=new Float32Array(n),S0=new V(...MOOD[id].sun).normalize()
 const at=(x,z)=>{const u=Math.min(nx-1.001,Math.max(0,(x-x0)/CELL)),v=Math.min(nz-1.001,Math.max(0,(z-z0)/CELL)),i=u|0,j=v|0,f=u-i,g=v-j,k=j*nx+i;return (H[k]*(1-f)+H[k+1]*f)*(1-g)+(H[k+nx]*(1-f)+H[k+nx+1]*f)*g}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const k=j*nx+i,x=x0+i*CELL,z=z0+j*CELL,h=H[k];pos[k*3]=x;pos[k*3+1]=h;pos[k*3+2]=z
  const gx=(H[j*nx+Math.min(nx-1,i+1)]-H[j*nx+Math.max(0,i-1)])/(2*CELL),gz=(H[Math.min(nz-1,j+1)*nx+i]-H[Math.max(0,j-1)*nx+i])/(2*CELL),l=1/Math.hypot(gx,1,gz)
  nor[k*3]=-gx*l;nor[k*3+1]=l;nor[k*3+2]=-gz*l
  let sh=1;if(h>level-4)for(let t=22;t<420;t*=1.42)sh=Math.min(sh,.5+(h+3+S0.y*t-at(x+S0.x*t,z+S0.z*t))/(t*.12+3))
  lit[k]=Math.max(0,Math.min(1,sh))}
 const idx=[];for(let j=1;j<nz;j++)for(let i=1;i<nx;i++){const k=j*nx+i;if(Math.max(H[k],H[k-1],H[k-nx],H[k-nx-1])>level-2.5)idx.push(k-nx-1,k-1,k,k-nx-1,k,k-nx)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('lit',new T.BufferAttribute(lit,1));g.setIndex(idx)
 const half=new Uint16Array(n);for(let k=0;k<n;k++)half[k]=T.DataUtils.toHalfFloat(H[k])
 field?.tex.dispose()
 const tex=new T.DataTexture(half,nx,nz,T.RedFormat,T.HalfFloatType);tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 field={id,at,D,H,M,nx,nz,x0,z0,CELL,tex,box:new T.Vector4(x0-CELL/2,z0-CELL/2,1/(nx*CELL),1/(nz*CELL))}
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...uni,soil:{value:soil},rock:{value:cliff},level:{value:level}},
  vertexShader:'attribute float lit;varying vec3 wp,n;varying float sh;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;n=normal;sh=lit;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
  fragmentShader:PANO+HAZE+`
  varying vec3 wp,n;varying float sh;uniform sampler2D soil,rock;uniform vec3 sunDir,sunCol,amb,ground;uniform float level,snowAt,wild;
  void main(){vec3 N=normalize(n);vec3 ray=wp-cameraPosition;float dist=length(ray);ray/=dist;
  float a=texture2D(soil,wp.xz/173.).g,b=texture2D(rock,wp.zx/67.).g;vec3 g1=texture2D(soil,wp.xz/6.3).rgb,g2=texture2D(soil,wp.zx/29.).rgb;
  vec3 r1=texture2D(rock,vec2(wp.x+wp.z,wp.y*1.25)/19.).rgb,r2=texture2D(rock,vec2(wp.z-wp.x*.6,wp.y)/61.).rgb;
  float patchy=smoothstep(.05,.34,a+b*.5);
  vec3 meadow=mix(vec3(.050,.078,.022),vec3(.150,.150,.052),patchy)*(.55+2.6*mix(g1.g,g2.g,smoothstep(40.,190.,dist)));
  meadow=mix(meadow,mix(vec3(.030,.052,.012),vec3(.075,.105,.026),patchy)*(.45+2.3*mix(g1.g,g2.g,.5)),wild);
  vec3 stone=(r1*.65+r2*.75)*vec3(1.35,1.38,1.40)+.015;
  float face=smoothstep(.80,.66,N.y+.34*(b-.22));
  vec3 base=mix(meadow,stone,face);base=mix(base,vec3(.30,.27,.21)*(.6+1.6*g1.g),smoothstep(3.2,.9,wp.y-level)*(1.-face*.6));
  float snow=smoothstep(snowAt-26.,snowAt+30.,wp.y+70.*(a-.2)+26.*(b-.25))*smoothstep(.50,.74,N.y+.22*(g2.g-.15));base=mix(base,vec3(.80,.84,.90)*(.90+.5*g1.g),snow);
  vec3 bump=(1.-.8*snow)*vec3(r1.r-.2,0.,r1.g-.2)*face*1.3+vec3(g2.r-.12,0.,g2.g-.12)*1.1;N=normalize(N+bump);
  float d=max(dot(N,sunDir),0.)*smoothstep(.25,.75,sh);
  vec3 col=base*(sunCol*2.5*d+amb*(.55+.45*N.y)*(.55+.45*sh)+ground*(.5-.5*N.y));
  col=aerial(col,ray,dist,1500.);`+END+'}'})
 const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;S.add(o);o.userData.keep=true;field.mat=m
 for(const q of Roads.SPANS[id])q.tunnel?spur(id,q):banks(id,q)
 return o}

// ---- closer ground at tunnels and bridges, finer than the 15 m grid and following the road ----
function sheet(rows,cols,at){
 const v=[],ix=[];for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)v.push(...at(i,j).toArray())
 for(let i=1;i<=rows;i++)for(let j=1;j<=cols;j++){const k=i*(cols+1)+j;ix.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();let up=0;const n=g.attributes.normal;for(let i=0;i<n.count;i++)up+=n.getY(i);if(up<0)for(let i=0;i<n.array.length;i++)n.array[i]*=-1
 g.setAttribute('lit',new T.Float32BufferAttribute(new Float32Array(v.length/3).fill(1),1));const o=new T.Mesh(g,field.mat.clone());Object.assign(o.material.uniforms,field.mat.uniforms);o.matrixAutoUpdate=false;S.add(o);return o}
const ACROSS=[-64,-54,-45,-37,-30,-24,-19,-15,-12,-9.5,-7,-3.5,0,3.5,7,9.5,12,15,19,24,30,37,45,54,64]
let covers=[]
function cover(id,q){ // height of the ground above a tunnel
 return (m,u)=>{const y=height(m),r=step(0,44,Math.min(m-q.from,q.to-m)),L=p(m,-64),R=p(m,64),o=p(m,u),rough=(fbm(o.x/15,o.z/15,4)-.47)*9*step(8,22,abs(u))
  const crown=y+(q.open?7.0:9.4)+(q.open?0:r*(17+20*(fbm(o.x/70,o.z/70,3)-.3))),edge=(u<0?field.at(L.x,L.z):field.at(R.x,R.z))-1.5
  return Math.max(crown+(edge-crown)*step(7,64,abs(u))**(q.open?.62:1)+rough,abs(u)<9?y+(q.open?6.45:7.4):-1e9)}}
function spur(id,q){
 const h=cover(id,q),list=q.open?ACROSS.filter(u=>u<7).concat(7.3):ACROSS,n=Math.ceil((q.to-q.from)/5),P=(m,u,y)=>{const o=p(m,u);o.y=y;return o}
 covers.push({q,h});sheet(n,list.length-1,(i,j)=>{const m=q.from+(q.to-q.from)*i/n;return P(m,list[j],h(m,list[j]))})
 const outer=(m,u)=>{const o=p(m,u);return abs(u)<44?Math.max(height(m)+Roads.verge(id,m,u),field.at(o.x,o.z)):field.at(o.x,o.z)}
 for(const [m0,dir] of [[q.from,-1],[q.to,1]])for(const side of q.open?[-1]:[-1,1]){const us=ACROSS.filter(u=>u*side>8);if(side<0)us.push(q.open?-6.6:-8.2);else us.unshift(8.2)
  sheet(9,us.length-1,(i,j)=>{const f=i/9,u=us[j],m=m0+dir*f*(1+20*step(8,30,abs(u))),o=p(m,u),y0=h(m0,u),y1=outer(m,u)-1.6;o.y=y0+(y1-y0)*f**.8+(fbm(o.x/7,o.y/7+o.z/9,3)-.45)*5*Math.sin(f*PI)*step(9,16,abs(u));return o})}}
function banks(id,q){ // the two sides of the gorge
 const us=[-46,-40,-34,-28,-23,-18,-14,-11,-8,-5.2,0,5.2,8,11,14,18,24,31,39,48]
 // the first two rows lie on the natural ground behind the abutment, the rest fall away beneath the deck
 const ground=(m,u)=>{const o=p(m,u),y=height(m);return u<11?y+(abs(u)<6?-1.3:Roads.verge(id,m,u)-.05):Math.max(y+Roads.verge(id,m,u),field.at(o.x,o.z),y-7-(u-11)*.9)-.05}
 for(const [m0,dir] of [[q.from,1],[q.to,-1]])sheet(12,us.length-1,(i,j)=>{const f=Math.max(0,i-2)/10,u=us[j];if(i<2){const m=m0-dir*(i?1:17),o=p(m,u);o.y=ground(m,u);return o}
  const o=p(m0+dir*30*f,u),top=ground(m0,u),low=field.at(o.x,o.z)-3;o.y=top+(low-top)*f**.85+(fbm(o.x/8,o.z/8,3)-.47)*7*Math.sin(f*PI)*step(7,14,abs(u))-(abs(u)<7?f*3:0);if(abs(u)<8)o.y=Math.min(o.y,height(m0+dir*30*f)-1.4);return o})}

// ---- forest: painted conifer and broadleaf sprites, one upright quad each ----
const sprites=(()=>{
 const t=new T.DataTexture(new Uint8Array(1024*512*4),1024,512);t.flipY=true;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4
 Later.add(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');let q=4177;const r=()=>(q=q*16807%2147483647)/2147483647
 for(let k=0;k<4;k++){
  const cx=128+256*k
  if(k<3){
   const wide=[62,78,52][k],tiers=[17,14,21][k];x.fillStyle='#2c2119';x.fillRect(cx-4,300,8,212)
   for(let i=0;i<tiers;i++){const f=(i+.35*r())/tiers,y=14+f*446,w=wide*(.08+Math.pow(f,.80)*1.02)*(.80+.34*r()),h=20+f*30
    for(let j=0;j<250;j++){const u=(r()+r()-1),e=abs(u),px=cx+u*w,py=y+e*h*1.15+r()*h*.72,shade=.34+.42*(u*.5+.5)+.30*(1-(py-y)/(h*1.9))-.20*f+.16*r()
     x.fillStyle=`rgb(${22+50*shade|0},${36+74*shade|0},${25+34*shade|0})`;x.beginPath();x.ellipse(px,py,1.7+r()*3.4,1.1+r()*1.6,u*.95+(r()-.5)*.7,0,7);x.fill()}}
  }else{
   x.strokeStyle='#3a2c1f';x.lineWidth=9;x.beginPath();x.moveTo(cx,512);x.lineTo(cx-3,330);x.stroke()
   const puffs=[];for(let i=0;i<24;i++){const a=r()*6.28,d=Math.sqrt(r());puffs.push([cx+74*d*cos(a),250+116*d*sin(a),30+22*r()])}
   puffs.sort((a,b)=>b[1]-a[1]);for(const [px,py,rad] of puffs)for(let j=0;j<330;j++){const a=r()*6.28,d=Math.sqrt(r())*rad,ux=cos(a)*d,uy=sin(a)*d,s=.42+.30*ux/rad-.36*uy/rad+.20*(300-py)/160+.2*r()
    x.fillStyle=`rgb(${38+70*s|0},${54+84*s|0},${22+30*s|0})`;x.beginPath();x.ellipse(px+ux,py+uy,2+r()*3,1.4+r()*2,r()*3,0,7);x.fill()}
  }}
 // spread colour into the transparent pixels so mip levels do not pick up dark fringes
 const im=x.getImageData(0,0,1024,512),d=im.data;for(let k=0;k<d.length;k+=4)if(d[k+3]<8){d[k]=44;d[k+1]=62;d[k+2]=38;d[k+3]=1}
 t.image.data.set(d);t.needsUpdate=true});return t})()
const quad=new T.PlaneGeometry(1,1)
function forest(id,level){
 const snowAt=uni.snowAt.value
 const {at,D,H,nx,nz,x0,z0,CELL}=field,cells=new Map();let q=9001+id;const r=()=>(q=q*16807%2147483647)/2147483647
 if(id===4||id===5)return
 const many=(SMALL?5000:13000)*(id===6?1.9:1),M=new T.Matrix4,P=new V,Q=new T.Quaternion,Z=new V
 function plant(x,y,z,h,far){const k=id===6?(r()<.12?3:Math.floor(r()*3)):r()<(id===2?.42:.14)?3:Math.floor(r()*3);if(k===3&&id<6)h*=.72;if(id===6)h*=1.05
  M.compose(P.set(x,y-.5,z),Q,Z.set(h*(k===3||id===6?.80:.64)*(.85+.3*r()),h,k+1));const c=Math.floor(x/300)+':'+Math.floor(z/300);if(!cells.has(c))cells.set(c,[]);cells.get(c).push(M.clone());if((id===6||Country.on)&&far)Wild.far(x,z,.10+.02*h,cells.get(c),k)}
 for(let i=0,got=0;i<many*12&&got<many;i++){
  const u=r()*(nx-2),v=r()*(nz-2),k=(v|0)*nx+(u|0),d=D[k],x=x0+u*CELL,z=z0+v*CELL,y=at(x,z)
  if(y<level+3||(Country.on?abs(d)<47:d<0?d>-50:d<70)||y>snowAt+20+40*r())continue
  const slope=Math.hypot(H[k+1]-H[k],H[k+nx]-H[k])/CELL;if(slope>(id===6?1.4:1.05)||r()>(id===6?Math.exp(-abs(d)/260)*1.5:1.12-abs(d)/900))continue;if(id===6&&abs(d)<260&&Trail.open(x,z))continue
  if(fbm(x/140+40,z/140,3)+.10*r()<(id===2?.45:id===6?.12:.30))continue
  plant(x,y,z,9+r()*10,abs(d)<390);got++}
 // the bare upper verge between the roadside trees and the hills
 if(id<5&&!Country.on)for(let m=circuit?0:-40;m<L;m+=id===2?4.2:2.1){const d=25+r()*21,a=angle(m);if(!id&&m>985&&m<2100&&d<33)continue;if(fbm(m/38,d/30+5,2)<(id===2?.40:.27)||Roads.at(id,m,14)||id===3&&m>2100&&m<3700&&r()<.6)continue
  const o=p(m,-d,1+(d-10)/34*(24+10*sin(m/60)));plant(o.x,o.y,o.z,8+r()*8)}
 for(const {q,h} of covers)for(let m=q.from+3;m<q.to-2;m+=1.1){const u=q.open?-10-52*r():(r()<.5?-1:1)*(5+58*r()),o=p(m,u);if(fbm(o.x/40,o.z/40,2)<.33||height(m)>snowAt-34&&r()<.7)continue;plant(o.x,h(m,u)-.4,o.z,8+r()*10)}
 const mat=new T.ShaderMaterial({uniforms:{...uni,leaf:{value:id===6?Verdure.far.tex:sprites}},alphaToCoverage:true,side:T.DoubleSide,
  vertexShader:`varying vec2 uvs;varying vec3 wp;varying float tone,up;void main(){vec3 b=instanceMatrix[3].xyz;vec2 sc=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));float k=length(instanceMatrix[2].xyz)-1.;
  vec2 f=normalize(cameraPosition.xz-b.xz);float s=fract(b.x*.37+b.z*.71);wp=b+vec3(f.y,0.,-f.x)*position.x*sc.x+vec3(0.,(position.y+.5)*sc.y,0.);
  uvs=vec2((floor(k+.5)+.5+position.x*(s>.5?.98:-.98))*.25,uv.y);tone=.72+.5*fract(s*7.3);up=uv.y;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
  fragmentShader:PANO+HAZE+`varying vec2 uvs;varying vec3 wp;varying float tone,up;uniform sampler2D leaf;uniform vec3 sunDir,sunCol,amb;uniform float snowAt;
  void main(){vec4 t=texture2D(leaf,uvs);float a=clamp((t.a-.42)/max(fwidth(t.a),.001)+.5,0.,1.);if(a<.06)discard;
  vec3 ray=wp-cameraPosition;float dist=length(ray);ray/=dist;float back=pow(max(dot(ray,sunDir),0.),3.);
  t.rgb=mix(t.rgb,vec3(.62,.66,.72),smoothstep(snowAt-70.,snowAt+10.,wp.y)*smoothstep(.10,.30,t.g+.16*up)*.8);
  vec3 col=t.rgb*tone*(sunCol*(1.25+.9*back)*(.40+.75*up)+amb*(.55+.45*up));col=aerial(col,ray,dist,1500.)*expo;
  gl_FragColor=vec4(col,a);
  #include <colorspace_fragment>
  }`})
 for(const list of cells.values()){const o=new T.InstancedMesh(quad,mat,list.length);list.forEach((m,i)=>o.setMatrixAt(i,m));o.computeBoundingSphere();o.boundingSphere.radius+=12;o.matrixAutoUpdate=false;o.userData.reach=1500;o.userData.mirror=0;S.add(o);Wild.raised(list,o)}}

// ---- water: mirrors the panorama and the 3D hills, with moving ripples and sun glitter ----
const ripples=(()=>{const n=256,h=new Float32Array(n*n),d=new Uint8Array(n*n*4),t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4
 Later.add(()=>{let q=77;const r=()=>(q=q*16807%2147483647)/2147483647
 for(let w=0;w<46;w++){const kx=Math.round((r()-.5)*(6+w*.9)),ky=Math.round((r()-.5)*(6+w*.9)),l=Math.hypot(kx,ky);if(!l)continue;const a=1/Math.pow(l,1.15),f=r()*6.28;for(let y=0;y<n;y++)for(let x=0;x<n;x++)h[y*n+x]+=a*Math.sin(6.28318530718*(kx*x+ky*y)/n+f)}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x,gx=h[y*n+(x+1&255)]-h[y*n+(x-1&255)],gy=h[(y+1&255)*n+x]-h[(y-1&255)*n+x];d[k*4]=Math.max(0,Math.min(255,128+gx*250));d[k*4+1]=Math.max(0,Math.min(255,128+gy*250));d[k*4+2]=128+h[k]*30;d[k*4+3]=255}
 t.needsUpdate=true});return t})()
function lake(level){
 const m=new T.ShaderMaterial({uniforms:{...uni,ripples:{value:ripples},land:{value:field.tex},box:{value:field.box},level:{value:level}},
  vertexShader:'varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
  fragmentShader:PANO+HAZE+`varying vec3 wp;uniform sampler2D ripples,land;uniform vec4 box;uniform vec3 sunDir,sunCol,amb,deep,shallow;uniform float time,level,glint;
  float landAt(vec2 q){vec2 c=(q-box.xy)*box.zw;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.)return level-30.;return textureLod(land,c,0.).r;}
  void main(){vec3 ray=wp-cameraPosition;float dist=length(ray);ray/=dist;
  vec2 a=texture2D(ripples,wp.xz/23.+vec2(.021,.013)*time).rg-.5,b=texture2D(ripples,wp.zx/61.+vec2(-.009,.014)*time).rg-.5,c=texture2D(ripples,wp.xz/7.1+vec2(-.05,.032)*time).rg-.5;
  float calm=.35+.65*smoothstep(.40,.62,texture2D(ripples,wp.xz/830.).b);
  vec2 w=(a+b*.9+c*.5)*calm;vec3 N=normalize(vec3(w.x*.17,1.,w.y*.17));
  vec3 r=reflect(ray,N);r.y=abs(r.y)+.004;r=normalize(r);
  vec3 mirror=panorama(r,1.4);
  float hit=0.,t=10.;vec3 q=wp;for(int i=0;i<13;i++){q=wp+r*t;float h=landAt(q.xz)+7.;hit=max(hit,smoothstep(-2.,5.,h-q.y));t*=1.38;if(hit>.98)break;}
  mirror=mix(mirror,mix(vec3(.026,.042,.020)*(sunCol*1.3+amb),panorama(normalize(vec3(r.x,.02,r.z)),5.),1.-exp(-(dist+t)/1500.)),hit*.92);
  float f=.02+.98*pow(1.-max(dot(-ray,N),0.),5.);
  float depth=level-landAt(wp.xz),shore=exp(-max(depth,0.)*.22);
  vec3 body=mix(deep,shallow,shore)*(sunCol*.8+amb*1.2);
  vec3 col=mix(body,mirror,clamp(f*1.05+.03,0.,1.));
  vec3 hv=normalize(sunDir-ray);vec3 G=normalize(vec3(w.x*.42,1.,w.y*.42));col+=sunCol*glint*(pow(max(dot(G,hv),0.),420.)*5.+pow(max(dot(G,hv),0.),60.)*.10)*(1.-hit);
  col+=vec3(.35)*(sunCol*.5+amb*.5)*smoothstep(1.3,.0,depth+w.x*1.6+.35*sin(time*.8+wp.x*.21+wp.z*.17))*.55;
  col=mix(col,panorama(ray,1.),smoothstep(1300.,2500.,dist));`+END+'}'})
 const o=new T.Mesh(new T.PlaneGeometry(7000,9000),m);o.rotation.x=-PI/2;o.position.set((field.x0*2+field.nx*field.CELL)/2,level,(field.z0*2+field.nz*field.CELL)/2);S.add(o);return o}

// ---- garage: a glass pavilion that looks out on the chosen course ----
const LOOK={studio:[.46,[.84,.93,1.08],[.024,.031,.043]],day:[.95,[1,1,1],[.17,.185,.20]],night:[.05,[.55,.78,1.45],[.006,.009,.015]]}
const LIFT='vec3 lift(vec3 d){return normalize(vec3(d.x,d.y*1.25+.135,d.z));}\n'
const gloss={mirror:{value:null},size:{value:new T.Vector2(1,1)}} // the car, seen in the polished floor
const garageView={gain:{value:.3},tint:{value:new V(1,1,1)},tile:{value:new V}}
function garage(studio,floor){
 const sky=new T.Mesh(new T.SphereGeometry(80,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{...uni,...garageView},
  vertexShader:'varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:PANO+LIFT+'varying vec3 v;uniform float gain;uniform vec3 tint;void main(){vec3 col=panorama(lift(normalize(v)),0.)*gain*tint;'+END+'}'}))
 sky.frustumCulled=false;sky.renderOrder=-1;studio.add(sky);studio.background=null
 floor.geometry.dispose();floor.geometry=new T.CircleGeometry(21.6,128)
 floor.material=new T.ShaderMaterial({uniforms:{...uni,...garageView,...gloss},vertexShader:'varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
  fragmentShader:PANO+LIFT+`varying vec3 wp;uniform float gain;uniform vec3 tint,tile;uniform sampler2D mirror;uniform vec2 size;
  void main(){vec3 ray=normalize(wp-cameraPosition);float r=length(wp.xz),an=atan(wp.x,wp.z);
  float ring=abs(fract(r/2.4)-.5)*2.4,seg=abs(fract(an*3.8197186*(r>9.6?2.:1.))-.5)*r*.2618/(r>9.6?2.:1.);
  float w=max(fwidth(r),.002),line=max(smoothstep(.012+w,.012,1.2-ring),smoothstep(.012+w,.012,seg))*smoothstep(3.6,5.,r);
  vec3 m=reflect(ray,vec3(0,1,0));float f=.055+.80*pow(1.-max(-ray.y,0.),4.);
  float posts=smoothstep(.06,.0,abs(fract(an*7.6394373)-.5)*.8)*smoothstep(8.,20.,r)*.35;
  vec3 col=tile*(1.-.45*line)*(.85+1.5*exp(-r*r*.030));col+=panorama(lift(m),3.2)*gain*tint*f*(1.-line*.5)*(1.-posts);
  vec2 at=gl_FragCoord.xy/size;at.y=1.-at.y;vec4 me=texture2D(mirror,at,1.6)*.6+texture2D(mirror,at,3.4)*.4;me.rgb/=1.+.55*max(me.r,max(me.g,me.b));col=mix(col,me.rgb/max(me.a,.02),me.a*(.16+.62*pow(1.-max(-ray.y,0.),2.2))*(1.-.4*line));
  col*=1.-.55*smoothstep(15.,21.6,r);`+END+'}'})
 // frame: base rail, top ring light and a slim ceiling edge
 for(const [r,y,h,c] of [[21.1,.22,.44,0x10161f],[21.1,5.62,.16,0xdff2ff],[21.1,5.95,.5,0x0c1118]]){const o=new T.Mesh(new T.CylinderGeometry(r,r,h,128,1,true),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));o.position.y=y;studio.add(o)}
 mood('studio')}
function mood(mode){const [g,t,c]=LOOK[mode];garageView.gain.value=g;garageView.tint.value.set(...t);garageView.tile.value.set(...c)}

// ---- per course and per frame ----
function level(id){if(id===2)return 33;if(id===4)return 8;if(id>4)return 20;if(!Roads.LOOP[id])return height(L)-2.4
 let low=1e9;for(let m=0;m<L;m+=4)low=Math.min(low,height(m));return low-5} // Pine Ring: keep the lake below its lowest bend
function enter(id){
 use(id);const m=(dark?DARK:MOOD)[id];uni.sunDir.value.set(...m.sun).normalize();uni.sunCol.value.set(...m.sunCol);for(const k of ['amb','ground','deep','shallow'])uni[k].value.set(...m[k]);uni.glint.value=m.glint
 uni.snowAt.value=id===3?218:id===5?-9999:9999;uni.wild.value=id===6?1:0;covers=[];const y=level(id);hills(id,y);forest(id,y);const o=lake(y);o.visible=id<5;return o}
// ---- drifting snow: a small box of flakes that wraps around the camera ----
const flakes=(()=>{const n=SMALL?1400:3600,v=new Float32Array(n*3);let q=311;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<v.length;i++)v[i]=r()
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...uni,snowing:{value:0},blow:{value:new V}},
  vertexShader:`uniform float time,snowing,pixel;uniform vec3 blow;varying float fade;void main(){vec3 box=vec3(34.,14.,34.),drift=vec3(1.6,-2.3,1.1)*time+vec3(sin(time*.7+position.x*40.),0.,cos(time*.6+position.z*40.))*.7;
  vec3 q=mod(position*box+drift-cameraPosition,box)-box*.5;vec4 v=viewMatrix*vec4(q+cameraPosition,1.);fade=step(position.x*.7+position.y*.3,snowing)*smoothstep(17.,10.,length(q))*smoothstep(.8,2.2,-v.z);
  gl_Position=projectionMatrix*v;gl_PointSize=fade>0.?clamp((.022+.03*position.z)*57.3*pixel/max(-v.z,.5),1.2,11.):0.;}`,
  fragmentShader:`uniform float expo;varying float fade;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,d)*fade*.78;if(a<.01)discard;gl_FragColor=vec4(vec3(.93,.95,1.)*min(expo,1.2),a);}`})
 const o=new T.Points(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=6;return o})()
function weather(amount){flakes.visible=amount>.01;flakes.material.uniforms.snowing.value=amount}
const tmp=new T.Color,tmp2=new T.Color
function haze(dir,out){
 const h=panos[shown]?.userData.haze;if(!h)return out;const u=((dir/(2*PI)+.5)%1+1)%1*64-.5,i=Math.floor(u);out.copy(h[(i+64)%64]).lerp(tmp.copy(h[(i+65)%64]),u-i)
 const e=uni.eve.value;if(e.y>0){const q=uni.setting.value,side=(.5+.5*(sin(dir)*q.x-cos(dir)*q.z)/Math.hypot(q.x,q.z))**2,g=out.r*.3+out.g*.55+out.b*.15,glow=.34*side**5*(1-.75*e.x),warm=[[.80,1.30,1],[.58,.70,.36],[.66,.36,.08]]
  out.setRGB(...['r','g','b'].map((c,j)=>{const v=out[c];return (v+((v*.48+g*.52)*(warm[j][0]+(warm[j][1]-warm[j][0])*side)+glow*warm[j][2]-v)*e.y)*(1+([.60,.70,1.12][j]-1)*e.x)}))
  const n=paired>=0&&panos[face(paired,true)].userData.haze;if(n&&e.x>0)out.lerp(tmp.copy(n[(i+64)%64]).lerp(tmp2.copy(n[(i+65)%64]),u-i),e.x)}
 return out}
// ---- between day and night (src/dusk.js) ----
let paired=-1;const duskTint={sunCol:[1.02,.50,.22],amb:[.80,.60,.72],ground:[.78,.58,.52],deep:[.95,.72,.80],shallow:[.95,.68,.70]}
function pair(id){ // both views of a road at hand
 if(paired>=0&&paired!==id){const t=panos[face(paired,true)];if(uni.pano.value!==t)t.dispose()}
 paired=id;if(id<0){uni.panoN.value=null;uni.eve.value.set(0,0);return}
 const t=uni.panoN.value=panos[face(id,true)];if(t.image)R.initTexture(t);const m=MOOD[id].sun;uni.noon.value.set(...m).normalize()}
function dusk(id,{k,red,low,sun,moon}){
 const D=MOOD[id],N=DARK[id],warm=id===2?red*.45:red;uni.eve.value.set(k,warm)
 for(const key in duskTint){const a=D[key],b=N[key],t=duskTint[key],by=key==='sunCol';uni[key].value.set(...[0,1,2].map(i=>{const day=a[i]*(1+(t[i]-1)*warm);return by?day*sun+b[i]*moon:day+(b[i]-day)*k}))}
 uni.glint.value=D.glint*(1+.7*red)*(1-k)+N.glint*k
 const y=sun>0?D.sun[1]+(6-D.sun[1])*low:D.sun[1];uni.sunDir.value.set(D.sun[0],y,D.sun[2]).normalize();uni.setting.value.set(D.sun[0],D.sun[1]+(-1.5-D.sun[1])*low,D.sun[2]).normalize()}
function lens(cam,heightPx){uni.pixel.value=heightPx/cam.fov}
// What each kind of roadside object is worth drawing at, in the main view and in the wet-road mirror.
function cull(parts,eye,mirror){for(const o of parts)if(o.isInstancedMesh){const q=mirror?o.userData.mirror:o.userData.reach,d=o.boundingSphere.center.distanceTo(eye)-o.boundingSphere.radius;o.visible=d<q
 if(o.userData.low)o.geometry=mirror||d>(o.userData.swap||70)?o.userData.low:o.userData.high}}
return {pair,dusk,skyUni:{pano:uni.pano,panoN:uni.panoN,eve:uni.eve,setting:uni.setting,noon:uni.noon,panoSize:uni.panoSize,pixel:uni.pixel},PANO,HAZE,END,gloss,load,has,get active(){return active},get ready(){return !!panos[shown]?.userData.haze},night(on){dark=!!on},get dark(){return dark},DARK,ground:()=>field,flakes,weather,uni,sky:skyMesh,skyMat,enter,use,haze,lens,cull,garage,mood,level,set onReady(f){onReady=f}}
})()
