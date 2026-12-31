// ---- night: moonlight instead of the sun, street lamps, headlights, a wet road and rain. By day nothing here has any effect. ----
const Night=(()=>{
const FEW=innerWidth<1000&&matchMedia('(pointer:coarse)').matches,NEAR=FEW?6:9 // street lamps whose light is worked out one by one; the road itself knows all of them
// One list for every shader. 0: how dark, how wet, sides with lamps, how red the evening is · 1: headlights at x y z, how strong · 2: their direction, one lamp's strength · 3: metres between lamps, the first one, how far from the middle, how high · then the nearest lamps · last: where the car stands, and how far leaves in front of it give way
const data=Array.from({length:5+NEAR},()=>new T.Vector4)
for(const k of ['physical','lambert','basic'])T.ShaderLib[k].uniforms.night={value:data}
const GLSL=`
uniform vec4 night[${5+NEAR}];
vec3 soft(vec3 l){return l/(1.+.10*max(l.r,l.b));}
#define LAMPLIGHT vec3(1.,.70,.40)
vec3 headlights(vec3 at,vec3 n){
 vec3 q=at-night[1].xyz,f=night[2].xyz;float a=dot(q,f);if(a<.05||a>120.||night[1].w<.01)return vec3(0.);
 float b=dot(q,normalize(vec3(-f.z,0.,f.x))),h=q.y-f.y*a,wide=.50+.20*a,l=(b-.62)/wide,m=(b+.62)/wide;
 float I=((exp(-l*l)+exp(-m*m))*smoothstep(.05,3.,a)+.20*exp(-b*b/(6.+.8*a*a))*smoothstep(0.,5.,a))/(1.+a*a/330.)*mix(.07,1.,1.-smoothstep(-.12,.30+.012*a,h));
 return vec3(1.,.95,.85)*night[1].w*I*max(max(dot(n,-normalize(q)),0.)*1.1,n.y*.62);}
vec3 lamps(vec3 at,vec3 n,vec3 r,out float shine){
 float I=0.;shine=0.;
 for(int i=4;i<${4+NEAR};i++){vec4 l=night[i];if(l.w<=0.)continue;vec3 d=l.xyz-at;float k=dot(d,d),v=inversesqrt(k),down=smoothstep(.02,.70,d.y*v);
  I+=l.w*down*(max(dot(n,d)*v,0.)*.84+.16)/(k+9.);shine+=l.w*pow(max(dot(r,d)*v,0.),420.)*down;}
 return LAMPLIGHT*I;}
// The same lamps on the road, in road coordinates: x across, y along, z how far under cover
vec3 roadLamps(vec3 r){
 if(night[2].w<=0.)return vec3(0.);float I=0.,k=floor((r.y-night[3].y)/night[3].x+.5);
 for(int i=-1;i<=1;i++){float z=r.y-(k+float(i))*night[3].x-night[3].y;for(int j=0;j<2;j++){if(j==1&&night[0].z<1.5)break;
  vec3 d=vec3((j==0?-1.:1.)*night[3].z-r.x,night[3].w,z);float e=dot(d,d),v=inversesqrt(e);I+=smoothstep(.02,.70,d.y*v)*(d.y*v*.84+.16)/(e+9.);}}
 return LAMPLIGHT*I*night[2].w*(1.-r.z);}
`
const CH=T.ShaderChunk
CH.clipping_planes_pars_fragment+='\n#if defined(STANDARD)||defined(FOLIAGE)||defined(LEAF)\n'+GLSL+'#endif\n#if defined(FOLIAGE)||defined(LEAF)\nvarying vec3 vLeaf;\n#endif\n'
CH.clipping_planes_pars_vertex+='\n#if defined(FOLIAGE)||defined(LEAF)\nvarying vec3 vLeaf;\n#endif\n'
CH.project_vertex+='\n#if defined(FOLIAGE)||defined(LEAF)\nvLeaf=cameraPosition+(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif\n'
CH.opaque_fragment=CH.opaque_fragment.replace('outgoingLight*=cave;','outgoingLight*=cave;\n#ifndef ROADBED\n'+`if(night[0].x>.001){
 vec3 nAt=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,nUp=inverseTransformDirection(normal,viewMatrix),nEye=normalize(cameraPosition-nAt);float nShine;
 vec3 nLit=lamps(nAt,nUp,reflect(-nEye,nUp),nShine)+headlights(nAt,nUp);
 #ifdef LANE
 nLit=(roadLamps(vRoad)+headlights(nAt,vec3(0.,1.,0.)))*(1.-vRoad.z);
 #endif
 #ifdef FARLIT
 nLit+=LAMPLIGHT*night[2].w*.0014*smoothstep(${FEW?'70.,130.':'95.,170.'},length(cameraPosition-nAt));
 #endif
 float nSeen=1.;
 #ifdef CABIN
 nSeen=.30;nShine=0.;
 #endif
 if(vShade>.001)nSeen*=.10+.90*vShade;else nShine=0.;
 #ifdef SNOWLIT
 nLit*=.30/(1.+1.2*nLit.r);
 #endif
 outgoingLight+=diffuseColor.rgb*soft(nLit)*nSeen;
 #ifdef USE_CLEARCOAT
 outgoingLight+=LAMPLIGHT*nShine*.010*smoothstep(.1,.6,vShade);
 #endif
}
#endif`)
CH.opaque_fragment='#ifdef FOLIAGE\noutgoingLight*=mix(vec3(1.),vec3(.86,.55,.42),night[0].w);if(night[0].x>.001){float s;outgoingLight=mix(outgoingLight,diffuseColor.rgb*vec3(.052,.070,.112),night[0].x)+diffuseColor.rgb*(lamps(vLeaf,vec3(0.,1.,0.),vec3(0.,1.,0.),s)*.55+headlights(vLeaf,vec3(0.,1.,0.))*.7);}\n#endif\n'+CH.opaque_fragment
// Off the road a tree can come between the camera and the car. Its leaves give way along that line, grain by grain, and stay above the grass.
CH.alphatest_fragment+=`
#if defined(USE_ALPHATEST)&&(defined(STANDARD)||defined(FOLIAGE)||defined(LEAF))
if(night[${4+NEAR}].w>.01){
 #if defined(FOLIAGE)||defined(LEAF)
 vec3 gAt=vLeaf-cameraPosition;
 #else
 vec3 gAt=-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 #endif
 vec3 gTo=night[${4+NEAR}].xyz-cameraPosition;float gT=dot(gAt,gTo)/dot(gTo,gTo);
 if(gT<.93){gT=max(gT,0.);float gR=night[${4+NEAR}].w,gD=distance(gAt,gTo*gT),gH=gAt.y-mix(-2.1,gTo.y,gT);
  if(gD<gR&&mix(1.,smoothstep(gR*.62,gR,gD),smoothstep(.2,.6,gH))<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}}
#endif
`
// The asphalt of a wet night: pools of lamplight, two beams ahead, and everything bright drawn out in the wet
const ROAD=`
if(night[0].x>.001){
 vec3 dry=mix(outgoingLight,refl,(.062+.52*water)*(1.-smoothstep(23.,65.,clipPt.w)));
 vec3 at=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz,eyeward=normalize(cameraPosition-at),grain=mix(vec3(.63),gravel*4.,.57)*(1.-tracks*.12);
 float film=night[0].y*clamp(.34+.75*water-tracks*.12,0.,1.);
 outgoingLight+=diffuseColor.rgb*grain*(1.-.38*film)*soft(roadLamps(vRoad)+headlights(at,vec3(0.,1.,0.))*1.5*(1.-vRoad.z));
 vec2 look=vec2(screen.x,1.-screen.y)+ripple*.016*(1.-.5*water)+(gravel.rg-.12)*.014;float far=1./(1.+clipPt.w*.045);vec3 drawn=vec3(0.);
 float speck=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),all=0.;
 for(int i=0;i<8;i++){float k=(float(i)+speck)/8.,w=k<.34?k/.34:(1.-k)/.66;drawn+=min(texture2D(reflected,look+vec2(0.,(k-.34)*(.19-.10*water)*(.30+far))).rgb,vec3(4.))*w;all+=w;}
 drawn/=all;float flat_=pow(1.-clamp(eyeward.y,0.,1.),5.);
 outgoingLight=mix(outgoingLight,drawn,clamp(film*(.05+.95*flat_),0.,.86)*(1.-.75*vRoad.z));
 if(night[0].x<.999)outgoingLight=mix(dry,outgoingLight,night[0].x);
}else `

// ---- light that is there to be seen: lamp heads, windows, lanterns. Each is a soft point that never gets smaller than a spark. ----
const lit={value:1} // lamps and windows, from off to on
const glowMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{pixel:Scenery.uni.pixel,lit},
 vertexShader:'attribute vec4 tint;uniform float pixel,lit;varying vec3 c;varying float far;void main(){vec4 q=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;float d=max(.4,-q.z),z=tint.w*57.3*pixel/d;far=clamp(z/9.,0.,1.);c=lit*tint.rgb*exp(-d/2600.)*mix(.55+.45*far,1.,far);gl_PointSize=clamp(z,5.,340.);}',
 fragmentShader:'varying vec3 c;varying float far;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.,a=smoothstep(.20,.10,d)*far+pow(max(0.,1.-d),2.6)*mix(1.,.42,far);if(a<.004)discard;gl_FragColor=vec4(c*a,1.);\n#include <colorspace_fragment>\n}'})
let sparks=[],posts=[],row=null
const spark=(q,color,size)=>{sparks.push(q.x,q.y,q.z,...new T.Color(color).toArray(),size)}
function points(){
 windows(); if(!sparks.length)return;const n=sparks.length/7,a=new Float32Array(n*3),b=new Float32Array(n*4);for(let i=0;i<n;i++){a.set(sparks.slice(i*7,i*7+3),i*3);b.set(sparks.slice(i*7+3,i*7+7),i*4)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('tint',new T.BufferAttribute(b,4));const o=new T.Points(g,glowMat());o.frustumCulled=false;o.renderOrder=6;S.add(o);sparks=[]}
// a lit window or lantern: a small box that shines by itself
let panes=[],bulbs=[]
const shining=m=>{m.userData.full=m.color.clone();bulbs.push(m);return m} // dark glass until the lamps are on
const pane=(q,w,h,d,a,color)=>panes.push([new T.Matrix4().compose(q,new T.Quaternion().setFromEuler(new T.Euler(0,-a,0)),new V(w,h,d)),color])
function windows(){if(!panes.length)return;const o=new T.InstancedMesh(new T.BoxGeometry(),shining(new T.MeshBasicMaterial),panes.length);panes.forEach(([M,c],i)=>{o.setMatrixAt(i,M);o.setColorAt(i,new T.Color(c))});o.computeBoundingSphere();o.matrixAutoUpdate=false;o.userData.reach=1300;o.userData.mirror=400;S.add(o);panes=[]}
// ---- street lamps ----
//    every how many metres, the first one, from the middle, arm, height, how strong, both sides
const ROWS=[[42,21,6.1,1.5,7.4,170,1],[46,23,6.1,1.5,7,160,1],[38,0,5.58,.15,6.1,135,1],[52,26,6.1,1.5,7.6,175,1],[48,24,8.95,2.6,9.2,230,2],[60,30,9,0,6,0,1],[60,30,9,0,6,0,1]]
function lampPosts(id){
 let [step,first,far,arm,high,power,sides]=ROWS[id];if(!power){row={step,first,u:far,high,power,sides};posts=[];return} // the rally stages have no lamps, only your own
 if(circuit&&id!==2){step=L/Math.round(L/step);first=step/2}
 row={step,first,u:far-arm,high,power,sides};posts=[]
 for(let k=0,m;(m=first+k*step)<L+(circuit?0:id===4?860:60);k++)if(!Roads.at(id,m,1.5)?.tunnel&&!(id===2&&Roads.at(id,m)))for(const r of sides>1?[-1,1]:[-1])posts.push({m,q:p(m,r*(far-arm),high),r})
 if(id===4)for(let m=first-step;m>-740;m-=step)for(const r of [-1,1])posts.push({m,q:p(m,r*(far-arm),high),r})
 posts.sort((a,b)=>a.m-b.m)
 for(const o of posts)spark(o.q.clone().add(new V(0,-.10,0)),id===4?0xffc98a:0xffbf78,id===4?1.75:1.45)
 if(id!==2){ // Sunset Bay has its posts by day too
  const curve=new T.CatmullRomCurve3([[0,-1.2,0],[0,high*.55,0],[0,high*.86,0],[-arm*.32,high+.10,0],[-arm*.8,high+.16,0]].map(q=>new V(...q))),g=new T.TubeGeometry(curve,FEW?10:18,id===4?.115:.075,FEW?6:9),head=new T.BoxGeometry(id===4?1.05:.72,.10,.30)
  const steel=new T.MeshStandardMaterial({color:id===4?0xb7b9bb:0x5b6470,roughness:.55,metalness:.3,defines:{STANDARD:'',FARLIT:''}}),lens=shining(new T.MeshBasicMaterial({color:0xffdfae})),list=[[g,steel],[head,steel],[new T.BoxGeometry(id===4?.86:.56,.035,.22),lens]].map(([g,m])=>new T.InstancedMesh(g,m,posts.length))
  posts.forEach((o,i)=>{const a=angle(o.m),turn=o.r<0?PI:0,at=p(o.m,o.r*far,0);if(Country.on)Wild.solid(at.x,at.z,.12);const M=new T.Matrix4().makeRotationY(-a+turn).setPosition(at);list[0].setMatrixAt(i,M)
   for(const [k,h] of [[1,.12],[2,.05]])list[k].setMatrixAt(i,new T.Matrix4().makeRotationY(-a).setPosition(o.q.clone().add(new V(0,h,0))))})
  for(const o of list){o.computeBoundingSphere();o.matrixAutoUpdate=false;o.userData.reach=6000;o.userData.mirror=o===list[2]?6000:900;S.add(o)}}
 // the lamps in tunnels light the cars, the tunnel shades itself
 for(const q of Roads.SPANS[id])if(q.tunnel)for(let m=q.from+Cave.GAP/2;m<q.to;m+=Cave.GAP)posts.push({m,q:p(m,0,5.6),in:1})
 posts.sort((a,b)=>a.m-b.m)}

// ---- rain: short streaks in a box round the camera, falling towards a car that drives into them ----
const rain=(()=>{const n=FEW?420:1000,v=new Float32Array(n*6),e=new Float32Array(n*2);let q=733;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<n;i++){const a=[r(),r(),r()];v.set([...a,...a],i*6);e[i*2+1]=1}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3));g.setAttribute('tail',new T.BufferAttribute(e,1))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:Scenery.uni.time,much:{value:0},pull:{value:new V}},
  vertexShader:`attribute float tail;uniform float time,much;uniform vec3 pull;varying float a;void main(){vec3 box=vec3(26.,12.,26.),q=mod(position*box+vec3(1.4,-9.5,.8)*(1.+.25*position.x)*time-cameraPosition,box)-box*.5;
  float d=length(q);a=step(fract(position.x*7.3+position.z*3.1),much)*smoothstep(12.5,7.,d)*smoothstep(.9,2.4,d)*(.30-.24*tail);q+=(vec3(1.4,-9.5,.8)-pull)*.017*tail;gl_Position=projectionMatrix*viewMatrix*vec4(q+cameraPosition,1.);}`,
  fragmentShader:'varying float a;void main(){if(a<.004)discard;gl_FragColor=vec4(.72,.78,.90,a);}'})
 const o=new T.LineSegments(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=7;S.add(o);return o})()

// ---- lights of the other cars: a white pool ahead, a red one behind, and the lamps themselves ----
const beamTex=texture(256,(c,n)=>{const im=c.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=(n-1-y)/n*30+.2,b=(x/n-.5)*13,w=.55+.20*a,I=Math.min(1,(Math.exp(-(((b-.62)/w)**2))+Math.exp(-(((b+.62)/w)**2)))*Roads.step(0,3,a)*Roads.step(30,16,a)/(1+a*a/170)*.8*Roads.step(6.5,4.6,abs(b)));im.data.set([255*I,240*I,214*I,255],(y*n+x)*4)}c.putImageData(im,0,0)})
const redTex=texture(64,(c,n)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ff2a12');g.addColorStop(.4,'#7a1006');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,n,n)})
const flareTex=texture(128,(c,n)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.10,'#e8f0ff');g.addColorStop(.22,'#5a6a86');g.addColorStop(.5,'#161c28');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,n,n)})
for(const q of [beamTex,redTex,flareTex])q.wrapS=q.wrapT=T.ClampToEdgeWrapping
const add=o=>Object.assign(o,{transparent:true,blending:T.AdditiveBlending,depthWrite:false}),beamMat=new T.MeshBasicMaterial(add({map:beamTex,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,color:0x4c4c4c})),redMat=new T.MeshBasicMaterial(add({map:redTex,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,color:0x2a2a2a})),ownRed=redMat.clone()
const flat=(w,l)=>new T.PlaneGeometry(w,l).rotateX(-PI/2),beamGeo=flat(13,30).translate(0,.05,-17.2),redGeo=flat(4.2,4.6).translate(0,.05,3.9),flares=[]
// where: [x, y, z] of the right headlight · own: the player's car, whose beams are part of every shader
function carLights(root,where,own){
 const g=new T.Group();if(!own)g.add(new T.Mesh(beamGeo,beamMat));g.add(new T.Mesh(redGeo,own?ownRed:redMat))
 for(const r of [-1,1]){const o=new T.Sprite(new T.SpriteMaterial(add({map:flareTex})));o.position.set(r*where[0],where[1],where[2]);o.userData.flare=true;g.add(o)}
 g.visible=false;root.add(g);flares.push(g);return g}
const move=(g,where)=>{for(const o of g.children)if(o.userData.flare)o.position.set(Math.sign(o.position.x)*where[0],where[1],where[2])}
const face=new V,to=new V
function flash(g,strong=1){ // a headlight dazzles only from the front
 g.visible=dark;if(!dark)return;g.parent.getWorldDirection(face).negate();for(const o of g.children)if(o.userData.flare){o.getWorldPosition(to).sub(C.position);const d=to.length(),k=clamp(-to.dot(face)/d,0,1),z=(.30+.022*Math.min(d,60))*(.35+k);o.visible=k>.06;o.scale.set(z*1.5,z*1.5,1);o.material.opacity=clamp(k*1.5-.05,0,1)*strong}}

// ---- the switch, and one moment of the night ----
let dark=false,k=0,red=0 // the lamps are on · how much of the night is there · how red the evening is
const MOON=new T.Color(0xa9c3ff),SKY=new T.Color(0x4a6cb8),SOIL=new T.Color(0x0c1220)
function set(on){blend({k:+!!on,red:0,lamps:+!!on})}
function blend(q){k=q.k;red=q.red;lit.value=q.lamps;dark=q.lamps>.75;Cars.day.value=1+.9*k;for(const m of bulbs)m.color.copy(m.userData.full).multiplyScalar(.10+.90*q.lamps)}
const forget=()=>{bulbs=[];panes=[];sparks=[]} // a new road is being built
const moonlight=()=>courseId===5?[.95,.85]:courseId===6?[1.25,.95]:[.55,.30] // the moon, and the light of the whole sky
const beam=new V
function frame(dt,braking){
 ownRed.color.setScalar(braking?.12:.018);ownRed.polygonOffsetUnits=courseId===6?-2600:-3 // the red pool lies on uneven ground there
 const on=(dark||k>0)&&!garage&&!!row;rain.visible=false;for(const g of flares)flash(g)
 data[0].w=garage?0:red
 if(!on){data[0].x=data[0].y=0;data[2].w=0;return}
 const id=courseId,wide=id===4,at=Roads.wrap(id,s),inside=Roads.inTunnel(id,s)
 const full=Math.max(k,.002);data[0].set(full,(wide?1:.62)*k,row.sides,red);data[3].set(row.step,row.first,row.u,row.high)
 // your headlights: a hand's breadth under the bonnet, pointing slightly down
 beam.set(0,.66,-1.75).applyQuaternion(car.quaternion).add(car.position);data[1].set(beam.x,beam.y,beam.z,8.5*(id===5?.40:1)*lit.value*(car.visible||view===1||view===3?1:0))
 beam.set(0,-.012,-1).applyQuaternion(car.quaternion).normalize();data[2].set(beam.x,beam.y,beam.z,row.power*lit.value)
 // the nearest lamps, a few behind the car first; the last ones fade in
 let n=0;const many=posts.length;if(many){let lo=0,hi=many;while(lo<hi){const c=lo+hi>>1;posts[c].m<at-30?lo=c+1:hi=c}
  const far=[];for(let j=0;j<NEAR&&j<many;j++){let k=lo+j,m;if(k>=many){if(!circuit)break;k-=many;m=posts[k].m+L}else m=posts[k].m;far.push([posts[k],m-at])}
  const end=far.length?far.at(-1)[1]:0;for(const [o,d] of far)data[4+n++].set(o.q.x,o.q.y,o.q.z,(o.in?70*k:row.power*lit.value)*Roads.step(-30,-20,d)*(d>40?1-Roads.step(end-14,end+1,d):1))}
 for(;n<NEAR;n++)data[4+n].w=0
 const wet=wide?(1-inside)*.85*Roads.step(.7,1,k):0;rain.visible=wet>.02;rain.material.uniforms.much.value=wet;rain.material.uniforms.pull.value.set(sin(angle(s))*v,0,-cos(angle(s))*v)}
return {see:data[4+NEAR],beamGeo,beamMat,redGeo,redMat,glowMat,set,blend,forget,moonlight,frame,lampPosts,points,spark,pane,carLights,move,ROAD,SOIL,SKY,MOON,get on(){return dark},get level(){return garage?0:k},data}
})()
