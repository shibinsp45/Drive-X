// ---- the cars: daylight worked out for every point (src/bake.mjs), layered paint, real glass, lamps that light up, and the models' own interiors with live dials ----
const Cars=(()=>{
// Every car vertex carries how much daylight reaches it. 0 means "not a car", so roads and houses are left alone.
const chunk=T.ShaderChunk
// A wheel's value has 2 added to it (loadCar), so that the snow knows a tyre from a door.
chunk.clipping_planes_pars_vertex+='\n#ifdef STANDARD\nattribute float shade;varying float vShade;varying vec3 vCar,vPlace;varying vec4 vHull;\n#endif\n'
chunk.begin_vertex+='\n#ifdef STANDARD\nvHull=vec4(objectNormal,step(1.5,shade));vShade=shade-2.*vHull.w;vCar=position;vPlace=(modelMatrix*vec4(position,1.)).xyz;\n#endif\n'
// ---- snow, mud and spray that build up on the body: on the tail, the sills, the bumpers, the roof and in the tread. x: how much, 0 to 1 · y: 0 snow, 1 mud ----
// The scratches of your own car: coat[1] left side, coat[2] right side (how much, how high, where along the car, how long), coat[3] where it stands and which way it points (src/impact.js)
const coat=[0,1,2,3].map(()=>new T.Vector4(0,0,0,0))
for(const k of ['physical'])T.ShaderLib[k].uniforms.coat={value:coat}
chunk.clipping_planes_pars_fragment+=`
#ifdef STANDARD
varying float vShade;varying vec3 vCar,vPlace;varying vec4 vHull;uniform vec4 coat[4];float caked=0.,dent=0.;
// what sticks to the car: snow, or red mud · x of the result is the thick layer, the thin film is darker
vec3 crust(float k){return mix(vec3(.82,.86,.92),vec3(.145,.062,.030),coat[0].y)*k;}
float sn1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sn1(i),sn1(i+vec2(1,0)),f.x),mix(sn1(i+vec2(0,1)),sn1(i+vec2(1,1)),f.x),f.y);}
float sn3(vec2 p){return sn2(p)*.53+sn2(p*2.03+7.1)*.27+sn2(p*4.1+3.7)*.20;}
#endif
`
chunk.metalnessmap_fragment+=`
#if defined(STANDARD)&&!defined(CABIN)
if(coat[0].x>.002&&vShade>.001){
 vec3 nl=normalize(vHull.xyz);float dust=0.;
 if(vHull.w>.5){float rr=length(vCar.yz),ff=sn3(vCar.yz*34.+vCar.x*21.);caked=smoothstep(.40,.64,ff+.20*smoothstep(.18,.33,rr)-.12)*smoothstep(.0,.35,coat[0].x)*.92;diffuseColor.rgb=mix(diffuseColor.rgb,crust(.98),caked);}
 else{
  vec2 uu=abs(nl.z)>max(abs(nl.x),abs(nl.y))?vCar.xy:abs(nl.x)>abs(nl.y)?vCar.zy+7.3:vCar.xz+3.1;float f1=sn3(uu*5.+2.),f2=sn3(uu*26.),f3=sn3(uu*90.);
  float tail=smoothstep(.15,.85,nl.z)*(1.-smoothstep(.50,1.30,vCar.y)),side=smoothstep(.3,.9,abs(nl.x))*(1.-smoothstep(.20,.78,vCar.y))*.8,top=smoothstep(.55,.95,nl.y)*(.34+.30*step(.7,vCar.y)),low=1.-smoothstep(.12,.46,vCar.y);
  float want=clamp(max(max(tail*.95,side),max(top,low*.85)),0.,1.)*coat[0].x*.62;
  caked=smoothstep(1.02-want*.95,1.16-want*.95,f1*.62+f2*.30+f3*.08+.30)*step(.02,want);dust=clamp(want*.75+.10*coat[0].x,0.,.8)*(.55+.6*f2)*(.65+.7*sn3(vec2(uu.x*16.,uu.y*1.7)));
  diffuseColor.rgb=mix(mix(diffuseColor.rgb,mix(vec3(.52,.55,.60),vec3(.20,.095,.050),coat[0].y),dust*.55*(1.-caked)*(1.+.5*coat[0].y)),crust(.80+.3*f2),caked);}
 roughnessFactor=mix(roughnessFactor,.85,max(caked,dust*.6));metalnessFactor*=1.-max(caked,dust*.5);caked=max(caked,dust*.55);
}
if(vShade>.001&&vHull.w<.5&&coat[1].x+coat[2].x>.01){
 vec4 mark=vCar.x<0.?coat[1]:coat[2];vec2 off=vPlace.xz-coat[3].xy-vec2(vCar.x*coat[3].z+vCar.z*coat[3].w,vCar.z*coat[3].z-vCar.x*coat[3].w);
 if(mark.x>.01&&dot(off,off)<.3){
  float face=smoothstep(.30,.75,abs(normalize(vHull.xyz).x))*step(.55,abs(vCar.x)),high=1.-smoothstep(.10,.27,abs(vCar.y-mark.y+.05*sin(vCar.z*2.3))),far=1.-smoothstep(mark.w*.55,mark.w,abs(vCar.z-mark.z)),much=face*high*far;
  float wide=sn2(vec2(vCar.z*1.3+3.,vCar.y*46.)),fine=sn2(vec2(vCar.z*3.1,vCar.y*210.)),gaps=sn2(vec2(vCar.z*4.3,vCar.y*9.));float line=wide*.50+fine*.34+gaps*.16,cut=smoothstep(.86-.46*mark.x,.96-.40*mark.x,line)*much,smear=smoothstep(.62-.30*mark.x,.95,gaps*.6+wide*.4)*much*.55*mark.x;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.029,.031),smear);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.09,.092,.095),vec3(.50,.51,.53),smoothstep(.45,.75,fine)),cut);
  roughnessFactor=mix(roughnessFactor,.52,max(cut,smear));metalnessFactor=mix(metalnessFactor,.55,cut);caked=max(caked,max(cut,smear)*.9);dent=much*mark.x;
 }}
#endif
`
chunk.normal_fragment_maps+=`
#ifdef STANDARD
if(dent>.01){vec2 e=vCar.zy;normal=normalize(normal+dent*.55*(vec3(sn2(e*2.7+3.),sn2(e*3.3+9.),sn2(e*4.1))-.5)+dent*.10*(vec3(sn2(e*vec2(5.,120.)),sn2(e*vec2(5.,120.)+7.),.5)-.5));}
#endif
`
chunk.lights_physical_fragment+=`
#if defined(STANDARD)&&defined(USE_CLEARCOAT)
material.clearcoat*=1.-caked;
#endif
`
chunk.aomap_fragment+=`
#ifdef STANDARD
 if(vShade>.001){
  #ifdef CABIN
  float lit=.75+2.3*pow(vShade,.55)+fill*(1.15+.9*vShade),shine=.10+.90*smoothstep(.02,.50,vShade);
  reflectedLight.directDiffuse*=smoothstep(.0,.16,vShade);reflectedLight.directSpecular*=smoothstep(.02,.20,vShade);
  #else
  float lit=.05+.95*vShade;
  #ifdef INDOORS
  lit=mix(lit,.75+2.3*pow(vShade,.55)+fill*(1.15+.9*vShade),min(fill,1.)*INDOORS);
  #endif
  float shine=clamp(pow(dot(geometryNormal,geometryViewDir)+vShade,exp2(-16.*material.roughness-1.))-1.+vShade,.03,1.);
  reflectedLight.directDiffuse*=mix(.35,1.,smoothstep(.05,.6,vShade));reflectedLight.directSpecular*=smoothstep(.02,.35,vShade);
  #endif
  reflectedLight.indirectDiffuse*=lit;reflectedLight.indirectSpecular*=shine;
  #ifdef USE_CLEARCOAT
  clearcoatSpecularIndirect*=smoothstep(.02,.5,vShade);clearcoatSpecularDirect*=smoothstep(.02,.35,vShade);
  #endif
 }
#endif
`
// ---- finishes ----
const NOISE='float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}vec3 h33(vec3 p){return vec3(h31(p),h31(p+17.3),h31(p+41.7))-.5;}\n'
const top=(sh,code)=>{sh.fragmentShader=sh.fragmentShader.replace('void main() {',code+'\nvoid main() {')}
// Metal flakes under the lacquer: each one tilts its own way. They melt together with distance.
const flake={value:1}
function flakes(sh){
 sh.uniforms.flake=flake;top(sh,NOISE+'uniform float flake;')
 sh.fragmentShader=sh.fragmentShader.replace('#include <clearcoat_normal_fragment_maps>',`#include <clearcoat_normal_fragment_maps>
 vec3 cell=vCar*1150.;float near=1.-smoothstep(.35,1.5,length(fwidth(cell)));if(near>.01)normal=normalize(normal+h33(floor(cell))*.30*near*flake);`)
}
function lacquer(m){m.clearcoat=1;m.clearcoatRoughness=.035;m.metalness=.52;m.roughness=.36;return m}
// The driver's eyes get used to the shade of the cabin: on the road, seen from inside, it is lit a little brighter
const fill={value:0}
// Glass: clear where you look straight through, a mirror at a flat angle. From the driver's seat it nearly disappears.
const pane={value:1}
function glass(m,tint,see=pane){
 m.userData.glass=tint
 m.transparent=true;m.depthWrite=false;m.opacity=1;m.transmission=0;m.color.setHex(0x05080a);m.metalness=0;m.roughness=.02
 m.customProgramCacheKey=()=>'glass'+tint
 m.onBeforeCompile=sh=>{sh.uniforms.pane=see;top(sh,'uniform float pane;')
  sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`{vec3 spec=totalSpecular*pane;float a=clamp((vCar.z<-1.3?.05:${tint.toFixed(2)})*mix(.12,1.,pane)+max(spec.r,max(spec.g,spec.b)),0.,1.);a=max(a,caked*pane);diffuseColor.a=a;outgoingLight=(totalDiffuse*.3+spec)/max(a,.001);}
#include <opaque_fragment>`)}
}
// Cabin materials: soft light, and leather with grain. part 1 = seats, 2 = panels.
const colours={seat:{value:new T.Color(0x151618)},panel:{value:new T.Color(0x3a3d41)},seam:{value:new T.Color(0x51afff)}}
function cabinFinish(m,leather){
 m.customProgramCacheKey=()=>'cabin'+leather
 m.onBeforeCompile=sh=>{
  sh.uniforms.fill=fill;sh.fragmentShader='#define CABIN\nuniform float fill;\n'+sh.fragmentShader
  if(!leather)return
  Object.assign(sh.uniforms,{seatCol:colours.seat,panelCol:colours.panel,seamCol:colours.seam})
  sh.vertexShader='attribute float part;varying float vPart;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPart=part;')
  top(sh,NOISE+`varying float vPart;uniform vec3 seatCol,panelCol,seamCol;
  float grain(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
  // quilting on the middle of each seat: padded ribs with a sewn line between them
  float rib(vec3 p,out float seam){float x=abs(abs(p.x)-.39),mid=1.-smoothstep(.125,.135,x),along=p.y>.72?p.y:p.z*1.1,q=fract(along*17.);seam=mid*(1.-smoothstep(.04,.09,abs(q-.5)))+(1.-smoothstep(.0012,.0030,abs(x-.13)));return mid*sin(3.14159*fract(q+.5));}`)
  sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  float seat=step(.5,vPart)*step(vPart,1.5),cloth=step(.5,vPart),seam=0.,pad=seat>.5?rib(vCar,seam):0.;
  if(cloth>.5){diffuseColor.rgb=mix(panelCol,seatCol,seat)*(.86+.28*grain(vCar*900.));diffuseColor.rgb=mix(diffuseColor.rgb,seamCol*.34,seat*seam*step(.985,1.-abs(abs(abs(vCar.x)-.39)-.13)*4.)*.9);}`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  if(cloth>.5){float g=grain(vCar*620.)*.00035+pad*.010-seam*seat*.004;vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float d=dot(sx,r1);vec3 gr=sign(d)*(dFdx(g)*r1+dFdy(g)*r2);normal=normalize(abs(d)*normal+gr);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(cloth>.5)roughnessFactor=.56+.2*grain(vCar*300.);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nif(cloth>.5)metalnessFactor=0.;')
 }
}
// Leather, plastic and metal of the interiors that are built in src/cabin.js. grain: how rough the skin is.
const GRAIN='float grain(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}'
function cabinCoat(m,grain,from){
 m.customProgramCacheKey=()=>'coat'+grain+(from||'');m.onBeforeCompile=sh=>{sh.uniforms.fill=fill;sh.fragmentShader='#define CABIN\nuniform float fill;\n'+sh.fragmentShader
  if(from){sh.uniforms.tint=colours[from];top(sh,'uniform vec3 tint;');sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=tint;')}
  if(!grain)return
  top(sh,NOISE+GRAIN);const k=(+grain).toFixed(2);sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat fine=1.-smoothstep(.5,1.8,length(fwidth(vCar*560.)));roughnessFactor*=.86+.28*mix(.5,grain(vCar*330.),fine);diffuseColor.rgb*=.88+.24*mix(.5,grain(vCar*800.),fine);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {float g=grain(vCar*620.)*.00022*${k}*fine;vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float d=dot(sx,r1);vec3 gr=sign(d)*(dFdx(g)*r1+dFdy(g)*r2);normal=normalize(abs(d)*normal+gr);}`)}}
// Parts that belong to the body and to the cabin: seen from the seat, what is indoors gets the light of the cabin. ROOM: where that is, in metres from the middle of the car. The jeep is open and its body is one sheet, so there only what looks towards the middle of the cabin counts.
const ROOM={6:'float(abs(vCar.x)<.845&&vCar.z>-1.13&&vCar.y>.8)',7:'(float(abs(vCar.x)<.78&&vCar.z>-.60&&vCar.z<1.63&&vCar.y>.60)*smoothstep(-.05,.30,dot(normalize(cross(dFdx(vCar),dFdy(vCar))),normalize(vec3(0.,1.15,.45)-vCar))))'}
function indoors(m,i){const room=ROOM[i];const was=m.onBeforeCompile,key=m.customProgramCacheKey();m.customProgramCacheKey=()=>'indoors'+i+(key.length>40?'':key);m.onBeforeCompile=(sh,r)=>{was?.call(m,sh,r);sh.uniforms.fill=fill;if(!/uniform float fill;/.test(sh.fragmentShader))sh.fragmentShader='#define INDOORS '+room+'\nuniform float fill;\n'+sh.fragmentShader}}
// ---- where things sit in each car, in metres (measured on the models) ----
const SPEC=[
 {eye:[-.3405,1.100,.250],lean:[.25,.02,-.16],look:-.165,fov:54,seats:[[0,1.02,-.40],[0,.80,.30]],board:[1024,512],
  screens:[[[-.3405,.841,-.4872],[0,.114,.994],[.106,.106],[0,0,384,384]],[[.047,.7965,-.4494],[0,.078,.997],[.262,.0943],[384,0,578,208]],[[-.478,.838,-.4622],[.318,.107,.942],[.140,.088],[384,218,192,121]],[[-.203,.838,-.4622],[-.318,.107,.942],[.140,.088],[576,218,192,121]]],
  mirrors:[[/Coloured/,[-.14,1.08,-.32,.12,1.17,-.22],[-.205,-.144,.968],[.30,.70]],[/Coloured/,[-1.03,.86,-.34,-.81,1.01,-.22],[.339,.081,.937],[.10,.42]],[/Coloured/,[.81,.86,-.34,1.03,1.01,-.22],[-.339,.081,.937],[.58,.90]]]},
 {eye:[-.390,1.188,.150],lean:[.31,.01,-.14],look:-.160,fov:54,seats:[[.02,1.20,-.52],[0,.86,.30]],board:[768,560],
  dials:[/^emis$/,[-.7,.85,-.72,-.15,1.05,-.6],[0,.354,.935],[0,1],(a,b)=>[a,b*290/560]],
  screens:[[[0,1.016,-.6175],[-.132,.177,.975],[.262,.0965],[0,0,730,268]]],
  mirrors:[[/ChromeSmooth/,[-.2,1.2,-.5,.2,1.32,-.3],[0,-.02,1],[.30,.70]],[/GlassOpaque_Mirror/,[-1.2,.95,-.7,-.8,1.2,-.4],[.327,.014,.945],[.10,.42]],[/GlassOpaque_Mirror/,[.8,.95,-.7,1.2,1.2,-.4],[-.327,.014,.945],[.58,.90]]],
  badges:[[[-.392,1.0975,.2635],[0,-.075,-.997],[.112,.036]],[[.392,1.0965,.168],[0,-.075,-.997],[.112,.036]]]},
 {eye:[-.3405,1.125,.262],lean:[.25,.02,-.16],look:-.165,fov:54,seats:[[0,1.04,-.40],[0,.82,.30]],board:[1024,512],
  screens:[[[-.3405,.866,-.4860],[0,.114,.994],[.106,.106],[0,0,384,384]],[[.047,.8285,-.4500],[.0,.070,.997],[.262,.0943],[384,0,578,208]],[[-.4665,.8685,-.4650],[.318,.099,.943],[.150,.094],[384,218,192,121]],[[-.2135,.8685,-.4650],[-.318,.099,.943],[.150,.094],[576,218,192,121]]],
  mirrors:[[/Ext_Mirror/,[-.12,1.12,-.29,.12,1.20,-.25],[0,-.041,.999],[.30,.70]],[/Ext_Mirror/,[-1.02,.89,-.34,-.82,1.04,-.24],[.289,.089,.953],[.10,.42]],[/Ext_Mirror/,[.82,.89,-.34,1.02,1.04,-.24],[-.290,.089,.953],[.58,.90]]]},
 // the next three get their interior from src/cabin.js; this is only where the eyes are, and the mirrors outside. A mirror without a direction takes it from its own glass.
 {eye:[-.37,1.13,.17],lean:[.25,.02,-.12],look:-.165,fov:54,seats:[[0,1.08,-.38],[0,.80,.34]],late:[[/Ext_Mirror/,[-1.1,.9,-.6,-.7,1.2,-.1],null,[.10,.42]],[/Ext_Mirror/,[.7,.9,-.6,1.1,1.2,-.1],null,[.58,.90]]]},
 {eye:[-.40,1.595,-.125],lean:[.28,.02,-.12],look:-.150,fov:56,seats:[[0,1.58,-.60],[0,1.25,.20]],late:[[/Ext_Mirror/,[-1.3,1.2,-.8,-.7,1.6,-.3],null,[.10,.42]],[/Ext_Mirror/,[.7,1.2,-.8,1.3,1.6,-.3],null,[.58,.90]]]},
 {eye:[-.36,1.15,.20],lean:[.25,.02,-.10],look:-.165,fov:55,seats:[[0,1.10,-.32],[0,.82,.36]],late:[[/Ext_Mirror|DarkGlass/,[-1.1,.9,-.50,-.8,1.1,-.42],null,[.10,.42]],[/Ext_Mirror|DarkGlass/,[.8,.9,-.50,1.1,1.1,-.42],null,[.58,.90]]]},
 // Defender: right-hand drive, with the dashboard of the model
 {eye:[.555,1.600,-.265],lean:[-.28,.02,-.10],look:-.185,fov:57,seats:[[0,1.62,-.86],[0,1.18,.10]],board:[8,8],screens:[],mirrors:[],wheel:[[.565,1.22,-.84],.48,.262],
  late:[[/Ext_Mirror/,[-.2,1.8,-.95,.2,2,-.6],null,[.30,.70]],[/Ext_Mirror/,[-1.3,1.3,-1.2,-.8,1.8,-.8],null,[.10,.42]],[/Ext_Mirror/,[.8,1.3,-1.2,1.3,1.8,-.8],null,[.58,.90]]]},
 // village jeep: right-hand drive as well; src/models/jeep.mjs has all the measures
 {eye:[.365,1.525,.255],lean:[-.26,.02,-.10],look:-.185,fov:57,seats:[[0,1.50,-.26],[0,1.10,.62]],board:[8,8],screens:[],mirrors:[],
  late:[[/Ext_Mirror/,[-.2,1.55,-.5,.2,1.78,-.3],null,[.30,.70]],[/Ext_Mirror/,[-1.1,1.2,-.7,-.7,1.6,-.4],null,[.10,.42]],[/Ext_Mirror/,[.7,1.2,-.7,1.1,1.6,-.4],null,[.58,.90]]]}]
const cabins=[],innerFaces=[],back=new T.WebGLRenderTarget(...innerWidth<850?[640,160]:[1024,256]),rear=new T.PerspectiveCamera(27,4,.2,2800),mirror=new T.MeshBasicMaterial({map:back.texture})
const facing=n=>{const z=new V(...n).normalize(),x=new V(0,1,0).cross(z).normalize();return new T.Matrix4().makeBasis(x,z.clone().cross(x),z)}
function panel(root,[at,n,[w,h]],mat,uv){ // a flat piece laid on a surface that faces n
 const g=new T.PlaneGeometry(w,h),o=mesh(g,mat,root);o.userData.live=true;o.quaternion.setFromRotationMatrix(facing(n));o.position.set(...at)
 if(uv){const a=g.attributes.uv;for(let k=0;k<4;k++)a.setXY(k,uv[0]+uv[2]*a.getX(k),uv[1]+uv[3]*a.getY(k))}return o}
// The slim band of the model that is a mirror, cut out along its flat face
function face(root,meshes,[re,box,n,[from,to],to01],mat){
 const N=n?new V(...n).normalize():lookOf(root,meshes,re,box),X=new V(0,1,0).cross(N).normalize(),Y=N.clone().cross(X),pts=[],a=new V,b=new V,c=new V,mid=new V
 for(const o of meshes){if(!re.test(o.material.name))continue;const g=o.geometry,q=g.attributes.position,ix=g.index,m=new T.Matrix4().copy(root.matrixWorld).invert().multiply(o.matrixWorld)
  for(let k=0;k<ix.count;k+=3){a.fromBufferAttribute(q,ix.getX(k)).applyMatrix4(m);if(a.x<box[0]||a.x>box[3]||a.y<box[1]||a.y>box[4]||a.z<box[2]||a.z>box[5])continue
   b.fromBufferAttribute(q,ix.getX(k+1)).applyMatrix4(m);c.fromBufferAttribute(q,ix.getX(k+2)).applyMatrix4(m);mid.crossVectors(b.clone().sub(a),c.clone().sub(a)).normalize();if(mid.dot(N)>(n?.965:.88))pts.push(a.clone(),b.clone(),c.clone())}}
 if(!pts.length)return
 const u=pts.map(p=>p.dot(X)),v=pts.map(p=>p.dot(Y)),[u0,u1,v0,v1]=[Math.min(...u),Math.max(...u),Math.min(...v),Math.max(...v)],g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>p.addScaledVector(N,.0012).toArray()),3))
 g.setAttribute('uv',new T.Float32BufferAttribute(u.flatMap((x,k)=>{const a=(x-u0)/(u1-u0),b=(v[k]-v0)/(v1-v0);return to01?to01(a,b):[1-(from+(to-from)*a),.08+.84*b]}),2));const o=mesh(g,mat,root);o.userData.live=true;return o
}
// Which way the glass of a mirror looks, on average
function lookOf(root,meshes,re,box){const sum=new V,a=new V,b=new V,c=new V;for(const o of meshes){if(!re.test(o.material.name))continue;const g=o.geometry,q=g.attributes.position,ix=g.index,m=new T.Matrix4().copy(root.matrixWorld).invert().multiply(o.matrixWorld)
 for(let k=0;k<ix.count;k+=3){a.fromBufferAttribute(q,ix.getX(k)).applyMatrix4(m);if(a.x<box[0]||a.x>box[3]||a.y<box[1]||a.y>box[4]||a.z<box[2]||a.z>box[5])continue;b.fromBufferAttribute(q,ix.getX(k+1)).applyMatrix4(m);c.fromBufferAttribute(q,ix.getX(k+2)).applyMatrix4(m);const n=b.sub(a).cross(c.sub(a));if(n.z>0)sum.add(n)}}
 return sum.lengthSq()>1e-14?sum.normalize():new V(0,0,1)}
// The iconic badge: three slanted stripes, then M5 in silver. Drawn as shapes, so it stays sharp.
function drawM5(c,x,y,h,plate){
 c.save();c.translate(x,y);c.scale(h/100,h/100)
 if(plate){c.beginPath();c.roundRect(-34,-26,418,152,20);const g=c.createLinearGradient(0,-26,0,126);g.addColorStop(0,'#c9ced3');g.addColorStop(.5,'#71777e');g.addColorStop(1,'#b8bec4');c.fillStyle=g;c.fill();c.beginPath();c.roundRect(-26,-18,402,136,14);c.fillStyle='#08090b';c.fill()}
 const leg=(x,w,col)=>{c.beginPath();c.moveTo(x,0);c.lineTo(x+w,0);c.lineTo(x+w+46,100);c.lineTo(x+46,100);c.closePath();c.fillStyle=col;c.fill()}
 leg(0,25,'#6db1ea');leg(28,25,'#1c4a9c');leg(56,25,'#e2222b')
 const s=c.createLinearGradient(0,0,0,100);s.addColorStop(0,'#ffffff');s.addColorStop(.48,'#cfd5da');s.addColorStop(.52,'#a7aeb5');s.addColorStop(1,'#eef1f3');c.fillStyle=s
 c.fill(new Path2D('M84 0H126L164 56L202 0H234V100H202V46L172 90H156L126 46V100H130Z'));c.fill(new Path2D('M250 0H352V24H280V38H330Q354 38 354 60V78Q354 100 330 100H250V76H324V62H250Z'));c.restore()}
let badge
function badgeMat(){if(badge)return badge;const t=document.createElement('canvas');t.width=512;t.height=164;drawM5(t.getContext('2d'),46,32,100,true);const x=new T.CanvasTexture(t);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;return badge=new T.MeshBasicMaterial({map:x,transparent:true})}
// ---- called for each model as it is loaded, before its parts are merged ----
function prepare(gltf,rig,root,i,raw){ // raw: src/blobs/shade0 to shade7
 const J=gltf.parser.json,first=[];let n=0
 J.meshes.forEach((m,a)=>{first[a]=[];m.primitives.forEach((q,b)=>{first[a][b]=n;n+=J.accessors[q.attributes.POSITION].count})})
 if(n!==raw.length)console.error('Car light data does not fit the model',i,n,raw.length)
 const list=[],ring=[],spec=SPEC[i];rig.traverse(o=>{if(o.isMesh)list.push(o)})
 const used=new Set
 for(const o of list){
  const at=gltf.parser.associations.get(o);if(!at)continue
  if(used.has(o.geometry))o.geometry=o.geometry.clone();used.add(o.geometry)
  const g=o.geometry,count=g.attributes.position.count,s=new Float32Array(count),wheel=[],from=first[at.meshes][at.primitives||0];let steer=0
  for(let k=0;k<count;k++){const b=raw[from+k];s[k]=Math.max(1,b&127)/127;if(b>127){wheel[k]=1;steer++}}
  if(spec?.wheel){const [mid,tilt,most]=spec.wheel,q=g.attributes.position,a=new V;o.updateWorldMatrix(true,false);for(let k=0;k<count;k++){a.fromBufferAttribute(q,k).applyMatrix4(o.matrixWorld);const y=a.y-mid[1],z=a.z-mid[2],deep=y*sin(tilt)+z*cos(tilt),r=Math.hypot(a.x-mid[0],y*cos(tilt)-z*sin(tilt));if(deep>-.075&&deep<.10&&r<most){wheel[k]=1;steer++}}}
  g.setAttribute('shade',new T.BufferAttribute(s,1))
  if(!steer)continue
  if(steer===count){ring.push(o);continue}
  const ix=g.index,keep=[],turn=[];for(let k=0;k<ix.count;k+=3)(wheel[ix.getX(k)]?turn:keep).push(ix.getX(k),ix.getX(k+1),ix.getX(k+2))
  const two=new T.BufferGeometry,map=new Map,order=[];for(const a of turn)if(!map.has(a)){map.set(a,order.length);order.push(a)}
  for(const [name,a] of Object.entries(g.attributes)){const d=new Float32Array(order.length*a.itemSize);order.forEach((q,k)=>{for(let c=0;c<a.itemSize;c++)d[k*a.itemSize+c]=a.getComponent(q,c)});two.setAttribute(name,new T.BufferAttribute(d,a.itemSize))}
  two.setIndex(turn.map(a=>map.get(a)));g.setIndex(keep)
  const w=new T.Mesh(two,o.material);w.castShadow=o.castShadow;w.receiveShadow=true;o.parent.add(w);w.position.copy(o.position);w.quaternion.copy(o.quaternion);w.scale.copy(o.scale);ring.push(w)
 }
 root.updateMatrixWorld(true)
 // light and dark leather of the M5, told apart by the grey patch of its texture and by place
 for(const o of list)if(/bM_Interior_Max1/.test(o.material.name)){const g=o.geometry,u=g.attributes.uv,q=g.attributes.position,d=new Float32Array(q.count),a=new V
  for(let k=0;k<q.count;k++){const x=u.getX(k)-Math.floor(u.getX(k)),y=u.getY(k)-Math.floor(u.getY(k));if(x<.94||x>.971||y<.0148||y>.034)continue;a.fromBufferAttribute(q,k).applyMatrix4(o.matrixWorld);const X=abs(a.x);d[k]=(X>.09&&X<.70&&a.z>-.42&&a.z<.46&&a.y>.40||a.z>.52&&X<.665)?1:2}
  g.setAttribute('part',new T.BufferAttribute(d,1))}
 for(const o of ring)if(/bM_Interior_Max1/.test(o.material.name)&&!o.geometry.attributes.part)o.geometry.setAttribute('part',new T.BufferAttribute(new Float32Array(o.geometry.attributes.position.count),1))
 if(ring.length){
 // the steering column: its axis is the direction in which the ring is thinnest
 const pts=[];for(const o of ring){o.updateMatrixWorld(true);const q=o.geometry.attributes.position;for(let k=0;k<q.count;k++)pts.push(new V().fromBufferAttribute(q,k).applyMatrix4(o.matrixWorld))}
 const mid=new V;for(const p of pts)mid.add(p);mid.divideScalar(pts.length);let yy=0,yz=0,zz=0;for(const p of pts){const y=p.y-mid.y,z=p.z-mid.z;yy+=y*y;yz+=y*z;zz+=z*z}
 const tilt=.5*Math.atan2(2*yz,yy-zz),axis=new V(0,-sin(tilt),cos(tilt)),flat=facing(axis.toArray()),inv=flat.clone().invert(),b=new T.Box3().setFromPoints(pts.map(p=>p.clone().applyMatrix4(inv)))
 const column=new T.Group,steer=new T.Group;root.add(column);column.add(steer);column.quaternion.setFromRotationMatrix(flat);column.position.copy(b.getCenter(new V).applyMatrix4(flat));column.updateMatrixWorld(true);for(const o of ring)steer.attach(o);batchRigid(steer)
 // mirrors, dials and screens
 const view=new T.MeshBasicMaterial({map:back.texture});for(const m of spec.mirrors)face(root,list,m,view)
 const cv=document.createElement('canvas');[cv.width,cv.height]=spec.board;const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;tx.anisotropy=4
 const lit=new T.MeshBasicMaterial({map:tx,transparent:true,toneMapped:false}),[W,H]=spec.board
 for(const [at,nn,size,[x,y,w,h]] of spec.screens)panel(root,[at,nn,size],lit,[x/W,1-(y+h)/H,w/W,h/H])
 if(spec.dials)face(root,list,spec.dials,lit)
 for(const q of spec.badges||[])panel(root,q,badgeMat())
 cabins[i]={steer,board:spec.screens.length?cv.getContext('2d'):null,tx,view}
 }
 for(const m of spec?.late||[]){const o=face(root,list,m,mirror);if(o){o.visible=false;innerFaces.push([i,o])}}
 if(i===6)for(const m of new Set(list.map(o=>o.material)))if(/^Ext_(Dark|Plastic|Gloss|Mirror)$/.test(m.name)&&m.isMeshStandardMaterial)indoors(m,6)
 if(i===7)for(const m of new Set(list.map(o=>o.material)))if(/^Ext_(Dark|Plastic|Gloss|Mirror|Canvas|Stitch|Steel|Chrome)$/.test(m.name))indoors(m,7)
 // materials
 const seen=new Set;root.traverse(o=>{if(!o.isMesh||seen.has(o.material))return;const m=o.material;seen.add(m)
  if(i>5&&/Interior/.test(m.name)){m.map=null;m.metalness=0;m.vertexColors=false;cabinCoat(m,1,/leather/.test(m.name)?'seat':null);m.userData.cabin=true}
  else if(/Interior|ManufacturerPlate/.test(m.name)){cabinFinish(m,i===1);m.userData.cabin=true;if(/Tilling/.test(m.name)){cabins[i].cloth=m;m.map=null;m.vertexColors=false;m.metalness=0;m.specularColor?.set(0xffffff)}}
  else if(/Glass_WindowFront|Window_Material/.test(m.name))glass(m,.34)
  else if(/LightGlassNormal_Clear/.test(m.name))glass(m,.06)
  else if(/RED_GLASS|OuterRed|LightGlass_Red/.test(m.name)){m.color.setHex(0x6a0204);m.opacity=.70;m.roughness=.04;m.metalness=0;m.emissive.setHex(0xff1a0a);m.userData.tail=[.10,1.5];m.emissiveIntensity=.10}
  else if(/LightA_Material|LightBucket/.test(m.name)){m.emissiveMap=m.map;m.emissive.setHex(0xffffff);m.userData.tail=[.55,3.2];m.emissiveIntensity=.55;lamps(m,i===0)}
  else if(/^Lamp_White/.test(m.name)){m.emissive.setRGB(.86,.94,1);m.customProgramCacheKey=()=>'lampw';m.onBeforeCompile=sh=>{sh.uniforms.day=day;top(sh,'uniform float day;');sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=day*2.4;')}}
  else if(/^Lamp_Red/.test(m.name)){m.emissive.setHex(0xff1a0a);m.userData.tail=[.42,3.4];m.emissiveIntensity=.42}
  else if(/Wheel1A/.test(m.name)&&i===0)m.roughness=.62
 })
}
// The white rings and points in the headlights
const day={value:1}
function lamps(m,bar){m.customProgramCacheKey=()=>'lamps'+bar;m.onBeforeCompile=sh=>{sh.uniforms.day=day;top(sh,'uniform float day;');sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(bar?'if(vCar.y>.62&&vCar.z>1.2)diffuseColor.rgb*=vec3(.55,.012,.012);':'')).replace('#include <emissivemap_fragment>',`{float k=dot(texture2D(emissiveMap,vEmissiveMapUv).rgb,vec3(.333));totalEmissiveRadiance=vCar.z<-1.2?vec3(.86,.94,1.)*day*2.4*smoothstep(.62,.95,k):${bar?'vCar.y>.62&&vCar.z>1.2?vec3(1.,.045,.02)*emissive.r*smoothstep(.35,.85,k):':''}vec3(0.);}`)}}
// After merging, bring the pieces into the car's own space, so that vCar is in metres from the middle of the car
function settle(rig,root){
 rig.updateMatrix();for(const o of [...rig.children]){if(!o.isMesh)continue;o.geometry.applyMatrix4(rig.matrix);root.add(o);o.updateMatrixWorld(true)}
 rig.removeFromParent()
}
// Rivals are always seen from outside, so their windows keep their reflections
function outside(root){const known=new Map;root.traverse(o=>{const g=o.isMesh&&o.material.userData.glass;if(!g)return;if(!known.has(o.material)){const m=o.material.clone();glass(m,g,{value:1});known.set(o.material,m)}o.material=known.get(o.material)})}
// ---- the garage as the car sees it: a picture of the hall with studio light panels all round, and the car mirrored in the polished floor ----
function hall(studio){
 const target=new T.WebGLCubeRenderTarget(512,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),cube=new T.CubeCamera(.05,120,target),panels=new T.Group
 for(const [x,y,z,w,h,k] of [[0,6.6,0,1.5,9,5],[-3.6,5.6,0,.8,8,7],[3.6,5.6,0,.8,8,7],[-9,2.6,-5,.7,4.2,8],[9,2.6,-5,.7,4.2,8],[-9,2.6,5,.7,4.2,8],[9,2.6,5,.7,4.2,8],[0,3,-11,7,.7,5],[0,3,11,7,.7,5]]){
  const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({side:T.DoubleSide,color:new T.Color(k,k*1.01,k*1.04)}));o.position.set(x,y,z);o.lookAt(0,y>5?0:1.2,y>5?z:0);if(y>5){o.rotation.set(PI/2,0,0)}panels.add(o)}
 let seen='';const glossy=new T.WebGLRenderTarget(1024,576,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,samples:4}),low=new T.PerspectiveCamera,tint=new T.Color
 const uni=Scenery.gloss
 return {map:target.texture,
  // before the first picture: every shader the garage needs, for the reflection cube, the floor mirror and the screen
  async warm(car,cam){studio.add(panels,car);R.compile(studio,cam);panels.removeFromParent();S.add(car);await shadersReady()},
  fresh(car){const key=courseId+$('lightSet').value+(Scenery.ready?1:0);if(key===seen)return;seen=key;car.visible=false;studio.add(panels);const bright=({studio:1,day:.9,night:.34})[$('lightSet').value];panels.children.forEach(o=>{o.userData.c??=o.material.color.clone();o.material.color.copy(o.userData.c).multiplyScalar(bright)});cube.position.set(0,.8,0);cube.update(R,studio);panels.removeFromParent();car.visible=true},
  look(cam,car,aim=[0,.71,0]){const W=R.domElement.width,H=R.domElement.height,k=Math.min(1,1280/W);if(glossy.width!==Math.round(W*k))glossy.setSize(Math.round(W*k),Math.round(H*k))
   low.copy(cam,false);low.projectionMatrix.copy(cam.projectionMatrix);low.projectionMatrix.elements[9]*=-1;low.projectionMatrixInverse.copy(low.projectionMatrix).invert();low.position.set(cam.position.x,-cam.position.y,cam.position.z);low.up.set(0,1,0);low.lookAt(aim[0],-aim[1],aim[2]);low.updateMatrixWorld(true)
   const off=studio.children.filter(o=>o!==car&&!o.isLight&&o.visible);off.forEach(o=>o.visible=false);const fog=studio.fog.density,a=R.getClearAlpha();R.getClearColor(tint);studio.fog.density=0;R.setClearColor(0,0);R.setRenderTarget(glossy);R.clear();R.render(studio,low);R.setRenderTarget(null);R.setClearColor(tint,a);studio.fog.density=fog;off.forEach(o=>o.visible=true)
   uni.mirror.value=glossy.texture;uni.size.value.set(W,H)}}
}
// ---- colours from the Customize page ----
function dress(u){colours.seat.value.set(u.cabinSeat);colours.seam.value.set(u.trimColor);for(const k of [0,2])cabins[k]?.cloth?.color.set(u.cabinSeat)}
// ---- dials ----
const TAU=PI*2,text=(c,s,x,y,size,col='#fff',face='Road',al='center',most)=>{c.textAlign=al;c.fillStyle=col;c.font=(face==='Race'?'italic 900 ':'600 ')+size+'px '+face;c.fillText(s,x,y,most)}
function dial(c,x,y,r,o){ // o: a,b sweep · n steps · label · red from
 const at=k=>o.a+(o.b-o.a)*k/o.n,xy=(k,q)=>[x+sin(at(k))*r*q,y-cos(at(k))*r*q]
 if(o.red!==undefined){c.beginPath();c.arc(x,y,r*.955,at(o.red)-PI/2,at(o.n)-PI/2);c.strokeStyle='#e3201b';c.lineWidth=r*.055;c.stroke()}
 for(let k=0;k<=o.n*5;k++){const big=k%5===0,q=k/5;c.beginPath();c.moveTo(...xy(q,.985));c.lineTo(...xy(q,big?.86:.93));c.lineWidth=r*(big?.026:.012);c.strokeStyle=big?'#f4f6f8':o.minor;c.stroke()}
 c.textBaseline='middle';for(let k=0;k<=o.n;k++)if(!o.skip||k%o.skip===0){const [X,Y]=xy(k,.70);text(c,o.label(k),X,Y,r*o.size,o.red!==undefined&&k>=o.red?'#ff5a4e':'#f2f5f7')}
 c.textBaseline='alphabetic'}
function needle(c,x,y,r,o,k,col){const a=o.a+(o.b-o.a)*clamp(k,0,o.n)/o.n;c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(-r*.022,r*.12);c.lineTo(-r*.007,-r*.90);c.lineTo(r*.007,-r*.90);c.lineTo(r*.022,r*.12);c.closePath();c.shadowColor='#000';c.shadowBlur=r*.05;c.fillStyle=col;c.fill();c.restore()}
const GT={a:-2.18,b:2.18,n:10,red:9,minor:'#d8b23a',size:.17,label:k=>k},TS={...GT,n:8,red:7},SPD={a:-2.30,b:2.30,n:11,minor:'#8a949c',size:.135,skip:1,label:k=>k*30},REV={a:-2.30,b:2.30,n:8,red:7,minor:'#8a949c',size:.17,label:k=>k}
function board911(c){
 c.clearRect(0,0,1024,512);c.beginPath();c.arc(192,192,191,0,TAU);const g=c.createRadialGradient(192,192,60,192,192,191);g.addColorStop(0,'#15181b');g.addColorStop(1,'#050607');c.fillStyle=g;c.fill();c.lineWidth=5;c.strokeStyle='#5b6167';c.stroke()
 dial(c,192,192,178,choice?TS:GT);text(c,choice?'turbo S':'GT3',192,316,choice?28:34,'#c9ced2','Race');needle(c,192,192,178,choice?TS:GT,rpm/1000,'#ffd21f')
 c.beginPath();c.arc(192,192,72,0,TAU);c.fillStyle='#07090b';c.fill();c.lineWidth=3;c.strokeStyle='#3b4147';c.stroke();text(c,Math.round(v*3.6),192,204,62);text(c,'km/h',192,228,18,'#9aa6b0');text(c,reverse?'R':gear,192,146,30,'#ffd21f')
 Cockpit.nav(c,384,0,578,208,'#ef3a2a')
 c.fillStyle='#07090b';c.fillRect(384,218,384,121)
 text(c,circuit?'LAP':'ROUTE',392,248,13,'#8b98a3','Road','left');text(c,circuit?(Math.min(roam?Infinity:lapCount,Math.floor(Math.max(0,s)/L)+1)+(roam?'':'/'+lapCount)):Math.round(clamp(s/L,0,1)*100)+'%',392,276,25,'#fff','Road','left')
 text(c,'G-FORCE',760,248,13,'#8b98a3','Road','right');text(c,Math.min(9.9,Math.hypot(acc,corner)/9.81).toFixed(1),760,276,25,'#fff','Road','right')
}
function boardM5(c){
 c.clearRect(0,0,768,560);Cockpit.nav(c,0,0,730,268,'#3aa0ff');c.fillStyle='#06080a';c.fillRect(0,270,768,290)
 for(const [x,o,val,unit] of [[208,SPD,v*3.6/30,'km/h'],[560,REV,rpm/1000,'x1000']]){c.beginPath();c.arc(x,415,129,0,TAU);const g=c.createRadialGradient(x,415,30,x,415,129);g.addColorStop(0,'#1b2026');g.addColorStop(1,'#07090c');c.fillStyle=g;c.fill();c.lineWidth=3;c.strokeStyle='#7f8a94';c.stroke();dial(c,x,415,124,o);text(c,unit,x,470,17,'#93a0ab');needle(c,x,415,121,o,val,'#ff4a2e');c.beginPath();c.arc(x,415,21,0,TAU);c.fillStyle='#14181d';c.fill()}
 text(c,Math.round(v*3.6),384,410,54);text(c,'km/h',384,432,16,'#93a0ab');text(c,reverse?'R':'M'+gear,384,346,44,rpm>6700?'#ff4a2e':'#fff');drawM5(c,342,490,24,false)
}
let drawn=0
function boards(now,unseen){const k=cabins[choice];if(!k?.board)return;k.steer.rotation.z=garage?0:-frontAngle()*7.7;const at=performance.now();if(!now&&(unseen||at-drawn<44&&at>=drawn))return;drawn=at;(k.draw||(choice===1?boardM5:board911))(k.board);k.tx.needsUpdate=true}
// What the mirrors show: one wide picture of the road behind, of which each mirror takes its part
function behind(hallNow){if(hallNow){rear.position.set(0,1.25,1.5);rear.lookAt(0,1.6,12);car.visible=false;R.setRenderTarget(back);R.render(hallNow,rear);R.setRenderTarget(null);car.visible=true;return}rear.position.copy(here(1.23));if(Wild.loose){const a=angle(s)+yaw;rear.lookAt(rear.position.x-12*sin(a),rear.position.y-.23-12*Wild.fall,rear.position.z+12*cos(a))}else rear.lookAt(p(s-12,w,1));const was=car.visible;car.visible=false;R.setRenderTarget(back);R.render(S,rear);R.setRenderTarget(null);car.visible=was}
// The driver's head. It turns the full circle; on the way back it leans in between the seats, past its own headrest. It also gives way a little when the car brakes, corners and shakes.
const calm=matchMedia('(prefers-reduced-motion: reduce)'),sway=new V
function head(cam,turn,tip,frame=0){
 const q=SPEC[choice],over=T.MathUtils.smoothstep(abs(turn),1.15,2.6),at=k=>q.eye[k]+q.lean[k]*over,g=k=>clamp(k,-12,12)
 if(frame&&!calm.matches){const k=1-Math.exp(-frame*7),shake=Math.min(1,v/55)*.0022;sway.x+=(g(corner)*-.0011-sway.x)*k;sway.y+=(sin(s*1.7)*sin(s*.61+2)*shake-sway.y)*Math.min(1,k*3);sway.z+=(g(acc)*.0013-sway.z)*k}else sway.set(0,0,0)
 cam.position.set(at(0)+sway.x,at(1)+sway.y,at(2)+sway.z).applyQuaternion(car.quaternion).add(car.position)
 cam.quaternion.copy(car.quaternion);cam.rotateY(turn);cam.rotateX(q.look*(1-over)+tip)}
const inside=(on,light=1)=>{pane.value=on?0:1;fill.value=on?light*(1+.9*Night.level*(garage?0:1)):0;Cockpit.show(on)}
// Somewhere between standing beside the car (0) and sitting in it (1): the cabin is there, and the glass can be looked through from both sides
const enter=k=>{Cockpit.show(true,k<.5);pane.value=1-k;fill.value=1.5-.5*k}
const tails=root=>{const l=new Set;root.traverse(o=>{if(o.isMesh&&o.material.userData.tail)l.add(o.material)});return [...l]}
const glow=(list,on)=>{for(const m of list)m.emissiveIntensity=m.userData.tail[+!!on]*(Night.on&&!on?2.4:1)}
return {cabins,innerFaces,mirror,panel,cabinCoat,indoors,ink:{text,dial,needle},coat:coat[0],marks:coat,day,prepare,settle,outside,glass,enter,hall,flakes,flake,lacquer,dress,boards,behind,head,inside,tails,glow,drawM5,back,get spec(){return SPEC[choice]}}
})()
