// ---- Monsoon Trail: the forest stage. Red earth, stones, deep mud, streams to drive through, wet jungle and tea on the hills. ----
const Trail=(()=>{
const {step}=Roads,{sin,cos,abs,min,max,exp,PI}=Math,FEW=innerWidth<1000&&matchMedia('(pointer:coarse)').matches,{dress,place,spot,fbm}=Frost.kit,noise=Frost.noise
const HW=3.7 // half of the driven track; the bank begins there
const CREST=[1012,2752],FORDS=[600,1486,2436],STONES=[1150,1330],MUD=[1880,2070],TEA=[2520,3010],PALMS=[[0,130],[3160,3400]]
const zone=(s,[a,b],w=24)=>step(a-w,a+w,s)*(1-step(b-w,b+w,s))
const sway=(s,r)=>.16*sin(s/19+r*2.1)+.07*sin(s/5.1+r)
// the stream crosses the road at an angle and winds away on both sides
const stream=(d,c)=>c+d*.16+3.2*sin(d/11+c),wide=d=>5.2+min(4,abs(d)*.10)
function inFord(s,d=0){let k=0;for(const c of FORDS){if(abs(s-c)>40)continue;const q=abs(s-stream(d,c))/wide(d);k=max(k,1-step(.72,1.12,q))}return k}
// stones in the road: where they lie, how wide and how high. The wheels climb over them.
let q0=1303;const rnd=()=>(q0=q0*16807%2147483647)/2147483647,rubble=new Map()
for(let s=60;s<3350;){const thick=zone(s,STONES),f=max(...FORDS.map(c=>exp(-(((s-c)/16)**2))));s+=thick>.3?.55+rnd()*.7:f>.3?.8+rnd()*1.3:3.4+rnd()*7;const d=(rnd()*2-1)*(HW+.5),r=(thick>.3?.24:.16)+rnd()**2*(thick>.3?.40:.26),h=r*(.34+.22*rnd()),k=Math.floor(s/2);if(!rubble.has(k))rubble.set(k,[]);rubble.get(k).push({s,d,r,h,turn:rnd()*6.28,tone:rnd()})}
function bump(d,s){let h=0;const k=Math.floor(s/2);for(let i=k-1;i<=k+1;i++){const l=rubble.get(i);if(l)for(const q of l){const e=((d-q.d)**2+(s-q.s)**2)/(q.r*q.r*1.7);if(e<4)h=max(h,q.h*exp(-e)*1.05)}}return h}
function rut(d,s){const deepM=zone(s,MUD);let h=0;for(const r of [-1,1]){const u=abs(d-r*(.92+sway(s,r)));h-=(.085+.13*deepM)*(1-step(.12,.36,u));h+=(.035+.05*deepM)*exp(-(((u-.46)/.14)**2))}return h}
const heaps=(d,s)=>{const m=zone(s,MUD),g=zone(s,STONES);return (noise(d*.55+3,s*.42)-.5)*(.13+.16*m+.12*g)+(noise(d*.30+9,s*.17)-.5)*(.16+.10*m)}
// The land beside and under the wheels, above the line of the road
function ground(d,s){
 const a=abs(d),r=d<0?2.3:7.9,tea=zone(s,TEA,40);let h=rut(d,s)+heaps(d,s)*(1-step(HW,HW+3,a)*.4)
 const up=step(HW-.2,HW+1.3,a),out=step(HW+2,HW+9,a);h+=up*(.20+.45*noise(s/9,r)+.30*noise(s/2.6,r+4))+out*(fbm(d/7+30,s/7,3)-.40)*(2.2-1.3*tea)+up*(fbm(d*1.3,s*1.3,2)-.37)*.22
 if(tea>0)h+=tea*(d<0?step(HW+2,44,a)*9:-step(HW+4,44,a)*6)
 for(const c of FORDS){if(abs(s-c)>46)continue;const q=abs(s-stream(d,c))/wide(d),k=1-step(.35,1.75,q);h+=k*(-(.16+.95*step(HW-.6,HW+4,a))-h*.86)}
 return h}
// what a wheel stands on
function surf(d,s){const f=inFord(s,d);return (rut(d,s)+heaps(d,s))*(1-f*.86)-.16*f+bump(d,s)+step(HW-.1,HW+1.2,abs(d))*.30*(1-f)}
const deep=d=>step(2.9,4.5,abs(d))*.75
const water=(s,d=0)=>inFord(s,d),mud=s=>zone(s,MUD,14)
// where the tea grows, no forest: near enough by the nearest point of the road
let tea_=null
function open(x,z){if(!tea_){tea_=[];for(let m=TEA[0]+15;m<TEA[1]-10;m+=22)tea_.push(p(m))}return tea_.some(o=>(o.x-x)**2+(o.z-z)**2<72*72)}
const kindAt=s=>inFord(s,w)>.3?'water':zone(s,MUD,10)>.5?'mud':'earth'
function land(id,x,z,d,lat,m,y,big,peak){
 const lean=sin(m/470+.9)*.30,tea=zone(m,TEA,120),side=lat<0?1:-1
 let h=y+.2+(big-.42)*95*step(26,210,d)+peak*peak*250*step(120,560,d)*(.35+.65*step(-.3,.5,side*(lean>0?1:-1)))+lean*-lat*min(d,300)*step(20,110,d)*1.1+tea*side*step(30,170,d)*26
 return d<37?min(h,y-.5)-2.6*(1-step(24,37,d)*.5):max(h,26+big*22,y+(38+46*noise(x/170,z/170))*step(540,740,d))}
// ---- the earth ----
const F=x=>x.toFixed(2)
const GROUND=`
float d=vRoadAt.x,a=abs(d),s=vRoadAt.y,wet=vRoadAt.z,mudK=vRoadAt.w;vec2 q=vAt.xz;float dist=length(cameraPosition-vAt),nearby=1.-smoothstep(24.,95.,dist);
float edge=${F(HW)}+.55*(fb(vec2(s*.55,d*.2))-.5)+.35*(vn(vec2(s*2.7,d))-.5),road=1.-smoothstep(edge-.55,edge+.75,a),big=fb(q*.06),mid=fb(q*.8),fine=fb(q*5.3);
vec3 g1=texture2D(tSoil,q/2.3).rgb,g2=texture2D(tSoil,q.yx/9.7+.3).rgb,r1=texture2D(tRock,q/3.1).rgb;float grit=g1.g*.6+g2.g*.4;
float rutK=1.-smoothstep(.12,.42,min(abs(d-.92-.16*sin(s/19.+2.1)-.07*sin(s/5.1+1.)),abs(d+.92-.16*sin(s/19.-2.1)-.07*sin(s/5.1-1.))));
float soak=clamp(.30+.9*mudK+1.2*wet+.55*(big-.5),0.,1.);
// red earth, darker where it is wet, pebbles and roots washed free
vec3 earth=mix(vec3(.330,.135,.060),vec3(.215,.078,.034),mid);earth*=.45+3.0*grit;earth=mix(earth,earth*vec3(.40,.36,.34),soak*.85);
float pebble=smoothstep(.62,.80,vn(q*7.3)*.6+vn(q*15.7)*.5)*(1.-mudK*.7);earth=mix(earth,(r1*.9+.05)*vec3(1.25,1.05,.90)*(1.-.45*soak),pebble*.75);
// the wood beside it: leaf litter, moss, short grass; between the tea only soil
vec3 moss=mix(vec3(.060,.100,.022),vec3(.125,.165,.040),mid)*(.42+3.1*g2.g),litter=mix(vec3(.115,.070,.034),vec3(.060,.040,.022),fine)*(.5+2.4*g1.g);
vec3 wild=mix(litter,moss,smoothstep(.34,.60,fb(q*.33+7.)+.25*(1.-smoothstep(4.,9.,a))));
float crown=(1.-smoothstep(.10,.60,a+.45*(fb(vec2(s*1.7,d*2.+3.))-.5)+.25*(fine-.5)))*smoothstep(.42,.62,fb(vec2(s*.11,9.))+.25*(mid-.5))*(1.-mudK)*(1.-wet);
col=mix(wild,earth,max(road,wet*.75));col=mix(col,mix(earth,moss,.72)*1.1,crown*.8);
vec3 bump=vec3(g1.r-.18,0.,g1.b-.12)*1.5*nearby+vec3(g2.r-.18,0.,g2.b-.12)*.9;bump.xz+=(vec2(vn(q*7.3+.13)-vn(q*7.3-.13),vn(q.yx*7.3+4.13)-vn(q.yx*7.3+3.87)))*1.6*pebble*nearby;
// tread of tyres pressed into the soft ruts
float lug=smoothstep(.25,.75,abs(fract(s*3.1+a*.9)-.5)*2.)*rutK*road*nearby*(.35+.65*soak);col*=1.-.20*lug;bump.xz+=vec2(-vAcross.z,vAcross.x)*(lug-.3)*.35*rutK*road*nearby;
nW=normalize(nW+bump*(1.-.55*soak*road));
// standing water: in the ruts first, then in the low places
float low=rutK*(.55+.6*mudK)+.55*mudK*fb(q*.42+3.)+.32*fb(vec2(d*.7,s*.19));float pool=smoothstep(.80,.93,low*(.60+.62*soak)+.10*mid)*road*(1.-crown);
rough=mix(.95,.82,soak*road);rough=mix(rough,.12,pool);col=mix(col,vec3(.115,.055,.030),pool*.72);nW=normalize(mix(nW,vec3(0.,1.,0.),pool*.96));
occ=1.-.38*rutK*road*(1.-pool)-.25*smoothstep(${F(HW-.3)},${F(HW+.5)},a)*(1.-smoothstep(${F(HW+.6)},${F(HW+2.2)},a));
if(pool>.01){vec3 ray=-toC,m=reflect(ray,normalize(nW+vec3(vn(q*3.+time*.4)-.5,0.,vn(q.yx*3.-time*.3)-.5)*.02));m.y=abs(m.y)+.01;float fr=.03+.97*pow(1.-max(toC.y,0.),5.);glow+=panorama(normalize(m),2.)*fr*pool*.85;}
`
const PANO=Scenery.PANO.replace('uniform sampler2D pano,panoN;uniform float panoSize,pixel,expo;','uniform sampler2D pano,panoN,tSoil,tRock;uniform float panoSize,pixel,time;').replace(/float dither[^\n]*\n/,'')
const earth=dress(new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),{dry:true,key:'earth',attr:'attribute vec4 roadAt;attribute vec2 across;',vary:'varying vec4 vRoadAt;varying vec3 vAcross;\n',vert:'vRoadAt=roadAt;vAcross=vec3(across.x,0.,across.y);',frag:GROUND,u:{...Scenery.skyUni,time:Scenery.uni.time,tSoil:{value:soil},tRock:{value:cliff}}})
{const f=earth.onBeforeCompile;earth.onBeforeCompile=sh=>{f(sh);sh.fragmentShader=PANO+sh.fragmentShader}}
const rocky=()=>dress(new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),{dry:true,key:'mossrock',u:{tRock:{value:cliff}},vary:'uniform sampler2D tRock;varying vec3 vMine;\n',vert:'vMine=position;',
 frag:'vec3 w=pow(abs(nW),vec3(4.));w/=w.x+w.y+w.z;vec3 k=texture2D(tRock,vAt.zy/2.1).rgb*w.x+texture2D(tRock,vAt.xz/2.1).rgb*w.y+texture2D(tRock,vAt.xy/2.1).rgb*w.z;vec3 base=diffuseColor.rgb;col=(k*vec3(1.55,1.42,1.28)+.012)*base*(.50+.50*smoothstep(-.4,.6,vMine.y));float m=smoothstep(.45,.75,nW.y+.55*(fb(vAt.xz*2.3)-.5)+.3*(k.g-.2))*smoothstep(.62,.95,base.g);nW=normalize(nW+vec3(k.r-.2,(k.g-.2)*.4,k.b-.2)*1.5);col=mix(col,mix(vec3(.050,.095,.018),vec3(.13,.19,.045),fb(vAt.xz*6.)),m*.9);rough=mix(.62,.95,m);occ=.42+.58*smoothstep(-.6,.2,vMine.y);'})
function rocks(){
 const g=Frost.kit.boulder(FEW?2:3),low=Frost.kit.boulder(1),near=[],small=[],M=new T.Matrix4,Q=new T.Quaternion,field=Scenery.ground(),r=Frost.kit.rnd(613)
 const add=(list,d,s,z,flat=.75,sink=.12,tone=1)=>{d=place(s,d);const y=spot.y+ground(d,s),h=abs(d)>16?y+(field.at(spot.x,spot.z)-y)*step(16,36,abs(d)):y;list.push([M.compose(new V(spot.x,h-z*sink,spot.z),Q.setFromEuler(new T.Euler(r()*.5-.25,r()*6.28,r()*.5-.25)),new V(z*(1+.4*r()),z*(flat+.3*r()),z)).clone(),tone*(.8+.4*r())]);if(z>.55)Wild.solid(spot.x,spot.z,z*.98,'stone')}
 for(const l of rubble.values())for(const q of l){const d=place(q.s,q.d);small.push([M.compose(new V(spot.x,spot.y+ground(d,q.s)-q.r*.12,spot.z),Q.setFromEuler(new T.Euler(0,q.turn,0)),new V(q.r*1.15,q.h*1.25,q.r)).clone(),.62+.35*q.tone])}
 for(let s=40;s<L+60;s+=zone(s,STONES)>.2?2.2+r()*4:9+r()*22){const z=.45+1.6*r()**2*(1+zone(s,STONES)*.8);if(zone(s,TEA)>.4&&r()<.7)continue;add(near,(r()<.5?-1:1)*(HW+1.0+z*1.25+r()**2*18),s,z,.7,.10,1.05)}
 for(const c of FORDS)for(let i=0;i<(FEW?26:60);i++){const d=(r()<.5?-1:1)*(HW+.4+r()**1.4*34),z=.22+.95*r()**2,s=stream(d,c)+(r()*2-1)*wide(d)*1.15;add(near,d,s,z,.6,-.02,.85)}
 for(const [list,geo,far,cast] of [[near,g,low,true],[small,Frost.kit.boulder(FEW?1:2),low,!FEW]]){const cells=new Map();for(const q of list){const k=Math.floor(q[0].elements[14]/110)+':'+Math.floor(q[0].elements[12]/110);cells.has(k)?cells.get(k).push(q):cells.set(k,[q])}
  const m=rocky(),t=new T.Color;for(const l of cells.values()){const o=new T.InstancedMesh(geo,m,l.length);l.forEach(([x,k],i)=>{o.setMatrixAt(i,x);o.setColorAt(i,t.setRGB(k,k*.97,k*.90))});o.computeBoundingSphere();o.castShadow=cast;o.receiveShadow=true;o.matrixAutoUpdate=false;Object.assign(o.userData,{reach:cast?700:260,mirror:0,high:geo,low:far,swap:60,shared:true});S.add(o)}}}
// ---- the streams: clear water over stones, pulled along, white where it breaks ----
const surface=[]
function streams(){
 surface.length=0;for(const c of FORDS){const nd=FEW?46:90,ns=FEW?6:12,pos=[],at=[],ix=[],y0=height(c);for(let i=0;i<=nd;i++){const d=-46+92*i/nd;for(let j=0;j<=ns;j++){const u=j/ns*2-1,s=stream(d,c)+u*wide(d)*1.45,D=place(s,d);pos.push(spot.x,y0+.17-step(6,46,-d)*.0+step(4,46,abs(d))*(d>0?-.75:.35),spot.z);at.push(D,u,s);if(i&&j){const k=i*(ns+1)+j;ix.push(k-ns-2,k-ns-1,k,k-ns-2,k,k-1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('at',new T.Float32BufferAttribute(at,3));g.setIndex(ix);
  const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{...Scenery.uni,night:{value:Night.data},hit:{value:splash}},
   vertexShader:'attribute vec3 at;varying vec3 wp,vA;void main(){wp=position;vA=at;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
   fragmentShader:Scenery.PANO+Scenery.HAZE+`varying vec3 wp,vA;uniform vec3 sunDir,sunCol,amb;uniform float time;uniform vec4 night[4],hit[4];
   float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
   float wave(vec2 p){return n1(p*vec2(1.1,2.3)-vec2(time*1.9,0.))*.55+n1(p*vec2(2.7,4.9)-vec2(time*2.9,time*.2))*.30+n1(p*vec2(6.3,9.1)-vec2(time*3.7,0.))*.15;}
   void main(){vec3 ray=wp-cameraPosition;float dist=length(ray);ray/=dist;vec2 q=vec2(vA.x,vA.z);float e=.06+dist*.004,h=wave(q);vec2 g=vec2(wave(q+vec2(e,0.))-h,wave(q+vec2(0.,e))-h)/e;float ring=0.;
   for(int i=0;i<4;i++){float l=length(wp.xz-hit[i].xy),r=hit[i].z*3.4,k=exp(-pow((l-r)/.5,2.))*hit[i].w;ring+=k;g+=(wp.xz-hit[i].xy)/max(l,.1)*k*1.4*sin((l-r)*7.);}
   g/=1.+dist*.035;vec3 N=normalize(vec3(-g.x*.13,1.,-g.y*.13)),m=reflect(ray,N);m.y=abs(m.y)+.01;vec3 sky=panorama(normalize(m),1.5);float f=.03+.97*pow(1.-max(dot(-ray,N),0.),5.);
   vec3 day=sunCol*2.2*sunDir.y+amb;float bank=smoothstep(.55,.98,abs(vA.y)+.16*(n1(q*1.7)-.5));vec3 body=mix(vec3(.075,.070,.034),vec3(.17,.105,.055),bank)*day;
   float rapid=n1(q*vec2(.21,.55)-vec2(time*.35,0.)+4.),foam=smoothstep(.74,.92,h+.34*(rapid-.5)+.06*smoothstep(4.,9.,abs(vA.x)))*.8+ring*.55;foam=clamp(foam,0.,1.);
   vec3 col=mix(body,sky,clamp(f,0.,.9));col+=sunCol*pow(max(dot(N,normalize(sunDir-ray)),0.),380.)*7.;
   vec3 white=vec3(.80,.84,.82)*day;if(night[0].x>.001){vec3 o=wp-night[1].xyz;float a=dot(o,night[2].xyz),b=length(o-a*night[2].xyz)/(1.2+.26*max(a,0.));float lit=night[1].w*exp(-b*b)*smoothstep(0.,4.,a)/(1.+a*a/330.);white+=vec3(.8,.78,.72)*lit*.2;col+=body*0.+vec3(.05,.045,.035)*lit*.25;}
   col=mix(col,white,foam*.75);col=aerial(col,ray,dist,1500.);float alpha=(1.-smoothstep(.72,.97,abs(vA.y)+.14*(n1(q*2.1)-.5)))*clamp(.42+f*1.2+foam,0.,1.);`+Scenery.END.replace('gl_FragColor=vec4(col,1.)','gl_FragColor=vec4(col,alpha)')+'}'})
  const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;o.frustumCulled=true;g.computeBoundingSphere();o.renderOrder=1;S.add(o);surface.push(o)}}
const splash=Array.from({length:4},()=>new T.Vector4(0,0,9,0));let ringAt=0,ringNext=0
function ripple(x,z,k){splash[ringAt=(ringAt+1)%4].set(x,z,0,k)}
function frame(dt){for(const q of splash){q.z+=dt*(1.4-.3*min(q.z,3));q.w*=exp(-dt*1.5)}if(inFord(s,w)>.4&&v>1&&(ringNext-=dt)<0){ringNext=.22;ripple(car.position.x,car.position.z,min(1,v/9))}}
// ---- everything that grows ----
function*plants(){
 const bed=Verdure.bed(),wood=Verdure.grove(),field=Scenery.ground(),r=Frost.kit.rnd(2027),tint=new T.Color
 const put=(d,s)=>{d=place(s,d);const y=spot.y+ground(d,s),a=abs(d);return [spot.x,a>16?y+(field.at(spot.x,spot.z)-y)*step(16,36,a):y,spot.z]}
 const wetAt=(s,d)=>FORDS.some(c=>abs(s-c)<40&&abs(s-stream(d,c))<wide(d)*1.12),k=FEW?.42:1
 for(let s=-44;s<L+60;s+=.21/k){ // the edge of the track: grass that hangs in, ferns, flowers, big leaves behind
  const side=r()<.5?-1:1,tea=zone(s,TEA,10),a=HW+.15+r()**1.6*(FEW?5:8.5),d=side*a;if(wetAt(s,d)){if(r()<.25&&a>HW+1){const [x,y,z]=put(d,s);bed.plant('reed',s,x,y,z,.7+.6*r())}continue}
  if(tea>.5&&a>HW+2.6)continue;const patch=noise(s/13+side*9,3),[x,y,z]=put(d,s),q=r();tint.setRGB(.90+.25*r(),.95+.12*r(),.72+.25*r())
  if(a>HW+1.4&&q<.05+.16*step(.45,.75,patch))bed.plant('fern',s,x,y-.03,z,.75+.75*r(),{tint:tint.clone()})
  else if(a>HW+2&&q<.27&&patch>.52)bed.plant('broad',s,x,y-.03,z,.75+.85*r(),{tint:tint.clone()})
  else if(q<.30&&noise(s/7,side*4+20)>.66)bed.plant(patch>.5?'pink':'yellow',s,x,y,z,.38+.3*r())
  else bed.plant(q>.86?'tall':'grass',s,x,y-.02,z,.24+.30*r()+(a-HW)*.05,{tint:tint.clone()})}
 yield
 // the carpet of grass itself, thinning out towards the wheels and deep in the shade
 for(let s=-44;s<L+60;s+=.20/(FEW?.55:1)){const a=HW-.35+r()**1.25*(FEW?6:10),d=(r()<.5?-1:1)*a;if(wetAt(s,d)||zone(s,TEA,10)>.5&&a>HW+2.5||fbm(s*.33+d,d*.33+7,2)<.30+.10*step(HW+5,HW+9,a))continue;const [x,y,z]=put(d,s);tint.setRGB(.85+.3*r(),.95+.12*r(),.70+.25*r());bed.plant('sward',s,x,y-.02,z,.15+.34*r()*step(HW-.4,HW+1.6,a)+.08*r(),{wide:.50+.35*r(),tint:tint.clone()})}
 yield
 for(let s=-30;s<L+30;s+=.62/k)if(noise(s/9,31)>.44&&!wetAt(s,0)&&mud(s)<.1){const [x,y,z]=put((r()-.5)*.5,s);bed.plant('sward',s,x,y-.02,z,.07+.09*r(),{wide:.30+.15*r()})} // the middle, between the wheels
 for(let s=8;s<L+30;s+=13+r()*26){const side=r()<.5?-1:1;if(zone(s,TEA,30)>.2)continue;const n=2+Math.floor(r()*4);for(let i=0;i<n;i++){const S1=s+r()*5,d=side*(HW+3.4+r()*5);if(wetAt(S1,d))continue;const [x,y,z]=put(d,S1);bed.plant('banana',S1,x,y-.1,z,2.1+1.5*r(),{tint:tint.setRGB(.95+.2*r(),1,.85).clone()})}}
 yield
 // tea: row above row along the slope, with a gap to walk through now and then
 for(let row=0;row<(FEW?13:24);row++)for(const side of [-1,1])for(let s=TEA[0]-6;s<TEA[1]+6;s+=3){const a=HW+3.1+row*1.62;if((Math.floor((s+row*2)/3)%17)===0||wetAt(s,side*a))continue;const d=side*(a+.16*sin(s/6+row)),[x,y,z]=put(d,s);tint.setRGB(.85+.3*r(),.9+.2*r(),.8+.3*r());bed.plant('tea',s,x,y-.12,z,1,{turn:-angle(s),tall:.9+.2*r(),tint:tint.clone()})}
 yield*bed.grow()
 const plant=(d,s,kind,h)=>{const [x,y,z]=put(d,s);wood.plant(kind,s,x,y,z,h);Wild.solid(x,z,h?.12+.018*h:.42)}
 for(let s=-40;s<L+90;s+=FEW?2.5:1.25){const tea=zone(s,TEA,30),side=r()<.5?-1:1,a=HW+2.8+r()**1.3*38,d=side*a,grove=PALMS.some(q=>zone(s,q,20)>.4);if(wetAt(s,d))continue
  if(tea>.3){if(r()<.055&&a>9)plant(d,s,2,9+4*r());continue}if(grove){if(a<34&&r()<.55)plant(d,s,3);continue}
  if(noise(s/27+side*5,a/24)<.30)continue;plant(d,s,r()<.10?3:r()<.45?1:r()<.6?0:2,a<HW+4.2?8+4*r():0)}
 yield*wood.grow()}
function things(night){
 const {list,at,put}=Frost.kit.marks(night,{half:HW,shape:ground,skip:m=>inFord(m,HW)>.1||inFord(m,-HW)>.1,pole:0xd8d2c2,name:'DRIVE X RALLY'})
 // depth gauges at the water, a fence of split wood along the tea, two houses with tiled roofs
 for(const c of FORDS)for(const r of [-1,1]){const u=r*(HW+.9),m=stream(u,c)-9,B=at(m,u,ground(u,m)),n=list.length,{x,y,z}=spot;for(let i=0;i<6;i++)put(B,i%2?0xf4f6f8:0xd62f22,0,.12+i*.24,0,.10,.24,.10);Wild.frail(x,y+ground(u,m),z,.05,list,n)}
 for(let m=TEA[0]+4;m<TEA[1]-4;m+=2.6)for(const r of [-1,1]){const u=r*(HW+1.75),B=at(m,u,ground(u,m)),n=list.length,{x,y,z}=spot;put(B,0x6d5640,0,.45,0,.09,1.15,.09);for(const h of [.42,.82])put(B,0x7c654c,0,h,-1.3,.05,.075,2.66,0,(ground(u,m+2.6)+height(m+2.6)-ground(u,m)-height(m))/2.6);Wild.frail(x,y+ground(u,m),z,.42,list,n)}
 for(const [m,u,turn] of [[46,-17,.2],[96,16,-.15],[2496,-16,.1],[3030,15,-.1],[3252,-16,.12],[3330,17,.05]]){const B=at(m,u,ground(u,m)-.2,turn);Wild.house(spot.x,spot.z,4.5,3.6,-angle(m)+turn);const wall=[0xe9dcc0,0x9fc3c9,0xe6c7a0,0xdfe5d8][Math.floor(m)%4]
  put(B,0x8a8177,0,.12,0,9.0,.7,7.2);put(B,wall,0,1.95,0,7.4,3.1,5.6);put(B,0x7a3a26,0,.72,0,7.44,.62,5.64)
  for(const r of [-1,1]){put(B,0x9c4427,r*2.35,4.18,0,5.2,.12,8.0,-r*.46);for(let i=0;i<9;i++)put(B,i%2?0xa94d2d:0x8c3b22,r*(.35+i*.52),5.02-i*.258,0,.30,.10,8.04,-r*.46)}put(B,0x7f331d,0,5.18,0,.36,.16,8.06)
  for(const z of [-3.4,-1.1,1.1,3.4])put(B,0xf1ece0,3.95,1.75,z,.22,3.0,.22);put(B,0x5b3a26,3.73,1.5,0,.08,2.2,1.05)
  for(const z of [-1.9,1.9]){put(B,0xf4efe2,3.72,1.9,z,.08,1.3,1.35);if(night){const o=new V(3.79,1.9,z).applyMatrix4(B);Night.pane(o,.06,1.05,1.1,angle(m)-turn,0xffbe6e);Night.spark(o,0xffa94d,.9)}else put(B,0x24343a,3.76,1.9,z,.06,1.06,1.1)}
  put(B,0xf4efe2,0,1.9,2.82,1.5,1.2,.06);put(B,0x24343a,0,1.9,2.84,1.25,1.0,.06)}
 Frost.kit.raise(list,dress(new T.MeshStandardMaterial({roughness:.8}),{dry:true,key:'trailthings',frag:'col*=.80+.38*fb(vAt.xz*3.+vAt.y*2.);col=mix(col,col*vec3(.62,.50,.40),smoothstep(.55,.0,fract(vAt.y*.0)+.5*fb(vAt.xz*1.3))*.25);'}))}
function*build(strip,night){
 yield*Frost.kit.snowfield(ground,earth,(d,s)=>[inFord(s,d),mud(s)],(u,s)=>abs(u)<1.6?sway(s,Math.sign(u))*(abs(u)<.9?abs(u):1):0);yield;streams();rocks();yield;yield*plants();yield;things(night)}
const strip=Frost.kit.reader(ground)
return {strip,skin:earth,HW,CREST,FORDS,STONES,MUD,TEA,noise,ground,surf,deep,land,open,build,water,mud,zone,kindAt,frame,ripple,onLake:()=>0}
})()
// the ground beside the road that is being driven
const Turf=()=>courseId===6?Trail:courseId===5?Frost:Country
