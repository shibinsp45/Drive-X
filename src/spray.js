// ---- what the wheels throw up: powder and clods on snow, mist from a wet road, dust from the verge. One pool of soft points for every car. ----
const Spray=(()=>{
const FEW=innerWidth<1000&&matchMedia('(pointer:coarse)').matches,N=FEW?240:900,pos=new Float32Array(N*3),look=new Float32Array(N*4),bits=Array.from({length:N},()=>({age:9,life:1,x:0,y:-90,z:0,vx:0,vy:0,vz:0,size:1,grow:2,thick:0,fall:0,drag:1.6}))
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('look',new T.BufferAttribute(look,4))
const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{scale:{value:700},tone:{value:new T.Color(1,1,1)},against:{value:new T.Color(0,0,0)},soil_:{value:new T.Color(.15,.066,.032)},foam_:{value:new T.Color(.80,.82,.80)},sunDir:Scenery.uni.sunDir},
 vertexShader:'attribute vec4 look;varying float vH;uniform float scale;uniform vec3 sunDir;varying float vA,vS,vB;void main(){vH=look.w;vec4 q=modelViewMatrix*vec4(position,1.);vA=look.y*smoothstep(.7,3.2,-q.z);vS=look.z;vB=pow(max(dot(normalize(position-cameraPosition),sunDir),0.),4.);gl_PointSize=min(520.,look.x*scale/max(.6,-q.z));gl_Position=projectionMatrix*q;}',
 fragmentShader:'uniform vec3 tone,against,soil_,foam_;varying float vA,vS,vB,vH;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\nvoid main(){vec2 c=gl_PointCoord-.5;float d=length(c)*2.;if(d>1.)discard;float k=n(c*5.+vS*37.)*.62+n(c*12.+vS*91.)*.38,a=vA*smoothstep(1.,.05,d+.55*(k-.5))*(.45+1.1*k);gl_FragColor=vec4((vH<.5?tone:vH<1.5?soil_:foam_)*(.82+.36*k)*(1.-.25*c.y)+against*vB,a);\n#include <colorspace_fragment>\n}'})
const cloud=new T.Points(g,m);cloud.frustumCulled=false;cloud.visible=false;cloud.renderOrder=3;S.add(cloud)
let at=0,alive=false,left=0;const r=Math.random,wheel=new V,size=new T.Vector2,owed=new Map
function throwUp(x,y,z,vx,vy,vz,q){const b=bits[at=(at+1)%N];Object.assign(b,{age:0,x,y,z,vx,vy,vz,life:1,size:.5,grow:2,thick:.2,fall:0,drag:1.6,hue:0,...q});alive=true}
const powder=()=>({life:.8+r()*1.1,size:.60+r()*.65,grow:2.6,thick:.34+r()*.24,fall:1.1,drag:1.9}),clod=()=>({life:.45+r()*.35,size:.05+r()*.07,grow:.1,thick:.95,fall:9.8,drag:.3}),mist=()=>({life:.5+r()*.5,size:.45+r()*.4,grow:2.4,thick:.05+r()*.045,fall:.3,drag:2.4}),dust=()=>({life:.6+r()*.7,size:.35+r()*.4,grow:2.8,thick:.13+r()*.1,fall:.2,drag:2}),mud=()=>({life:.5+r()*.6,size:.06+r()*.13,grow:.4,thick:.98,fall:9.8,drag:.35,hue:1}),slurry=()=>({life:.35+r()*.5,size:.30+r()*.42,grow:2.2,thick:.34+r()*.24,fall:5,drag:1.2,hue:1}),drops=()=>({life:.6+r()*.7,size:.07+r()*.19,grow:1.1,thick:.70+r()*.3,fall:9.8,drag:.4,hue:2}),wash=()=>({life:.5+r()*.7,size:.55+r()*.75,grow:2.0,thick:.34+r()*.24,fall:4.5,drag:1.3,hue:2})
// One car for one moment. `k`: how many bits a second · side: how it slides, metres a second to the right
function behind(key,root,marks,speed,dir,dt,k,kind,side=0){
 let n=(owed.get(key)||0)+k*dt;if(FEW)n=(owed.get(key)||0)+k*dt*.45;const fx=sin(dir)*speed,fz=-cos(dir)*speed,rx=cos(dir),rz=sin(dir)
 while(n>1){n--;const q=r()<.5?-1:1;wheel.set(q*marks[0],.12,marks[1]+(r()-.4)*.4);root.localToWorld(wheel);const small=(kind===powder||kind===slurry||kind===wash)&&r()<(kind===powder?.34:.6),out=q*(.5+r()*1.7)-side*(.35+.4*r()),keep=small?.45+r()*.3:.30+r()*.28,up=small?1.2+r()*(kind===powder?3.4:4.6)*clamp(speed/22,.3,1.3):(kind===powder?1:.5)+r()*(kind===powder?2.6:1.5)*clamp(speed/24,.4,1.3)
  throwUp(wheel.x+(r()-.5)*.2,wheel.y,wheel.z+(r()-.5)*.2,fx*keep+rx*out,up,fz*keep+rz*out,(small?(kind===powder?clod:kind===wash?drops:mud):kind)())}
 owed.set(key,n)}
function burst(many,strong=1){if(!alive&&garage)return;const a=angle(s)+(Wild.loose?yaw:0),fx=sin(a)*v,fz=-cos(a)*v;for(let i=0;i<(FEW?many*.4:many);i++){const q=r()<.5?-1:1;wheel.set(q*(.7+r()*.5),.1,(r()-.5)*3.6);car.localToWorld(wheel);const big=r()<.6,wet=courseId===6&&Trail.water(s,w)>.3,o=q*(1+r()*(wet?4.4:3.2))*strong;throwUp(wheel.x,wheel.y,wheel.z,fx*(.4+r()*.4)+cos(a)*o,1+r()*(wet?4.9:3.4)*strong,fz*(.4+r()*.4)+sin(a)*o,courseId===6?(wet?(big?wash():drops()):big?slurry():mud()):big?{...powder(),thick:.3,size:.5+r()*.6}:clod())}}
const fade=(c,day,night)=>{const k=Night.level,q=1-.45*Dusk.now.red*+Dusk.on;c.setRGB(...day.map((x,i)=>x*q*(1-k)+night[i]*k))}
function frame(dt){
 if(garage){cloud.visible=false;Cars.coat.x=0;return}
 const snowy=courseId===5,trail=courseId===6,wetness=Night.data[0].y,live=state===1||Finale.burn
 if(live&&dt>0){const bath=trail&&Wild.pool()>.3,goal=snowy?.95:trail?(bath?.25:.92):0;if(snowy||trail)Cars.coat.y=snowy?0:1;Cars.coat.x+=(goal-Cars.coat.x)*(1-Math.exp(-dt*v/(snowy?1500:trail?(bath?22:!Wild.loose&&Trail.mud(s)>.3?160:900):260)))} // caked after the first kilometre, blown clean again on a dry road
 if(live&&dt>0&&!reverse){
  const c=cars[choice],slip=abs(lateral-1.36*spin),dir=angle(s)+yaw,far=Roads.inTunnel(courseId,s)
  if(snowy){const ice=Wild.loose?Wild.iced():Frost.onLake(s),deep=Wild.loose?1-ice:Frost.deep(w);if(!Ride.air&&v>4)behind('me',car,c.marks,v,dir,dt,(v*3+slip*34+deep*v*6)*(1-.75*ice),powder,lateral)}
  else if(trail){const pool=Wild.pool(),m=Wild.loose?0:Trail.mud(s);if(!Ride.air&&v>3){if(pool>.3)behind('me',car,c.marks,v,dir,dt,v*11,wash,lateral);else behind('me',car,c.marks,v,dir,dt,v*(.7+4.4*m)+slip*(9+16*m),m>.3||r()<.5?slurry:dust,lateral)}}
  else if(wetness>.05&&v>12)behind('me',car,c.marks,v,dir,dt,(v-10)*.9*wetness*(1-far),mist)
  else if(!wetness&&courseId!==4&&v>10&&abs(w)>room()-.55)behind('me',car,c.marks,v,dir,dt,v*.5*(1-far),dust)
  if(raceMode)for(const a of rivals){if(a.finished||!a.car.visible||a.v<8)continue;const d=gap(a.d-s);if(d<-14||d>110)continue
   if(trail){const pool=Trail.water(a.d,a.x);behind(a,a.car,[.78,1.24],a.v,angle(a.d),dt,pool>.3?a.v*6:a.v*(.5+1.6*Trail.mud(a.d)),pool>.3?wash:slurry,0)}
   else if(snowy)behind(a,a.car,[.78,1.24],a.v,angle(a.d),dt,a.v*(d<45?1.5:.7)*(1-.7*Frost.onLake(a.d)),powder,clamp(sampleLine(a.curves,a.d)*a.v*a.v*.3,-3,3));else if(wetness>.05)behind(a,a.car,[.78,1.3],a.v,angle(a.d),dt,a.v*.55*wetness,mist)}}
 if(!alive){cloud.visible=false;return}
 alive=false;if(state!==1&&!Finale.on)dt=0
 bits.forEach((q,i)=>{q.age+=dt;const k=q.age/q.life;if(k>=1){look[i*4+1]=0;pos[i*3+1]=-90;return}
  alive=true;q.vy-=q.fall*dt;const slow=1-Math.min(.9,q.drag*dt);q.vx*=slow;q.vz*=slow;if(q.fall<3)q.vy*=slow;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt
  pos[i*3]=q.x;pos[i*3+1]=q.y;pos[i*3+2]=q.z;look[i*4]=q.size*(1+k*q.grow);look[i*4+1]=q.thick*(1-k)*Math.min(1,k*9+.25);look[i*4+2]=(i*.618)%1;look[i*4+3]=q.hue})
 cloud.visible=alive;g.attributes.position.needsUpdate=g.attributes.look.needsUpdate=true;R.getDrawingBufferSize(size);m.uniforms.scale.value=size.y*.5*C.projectionMatrix.elements[5]
 const tone=m.uniforms.tone.value,back=m.uniforms.against.value;if(snowy){fade(tone,[.88,.90,.95],[.085,.105,.17]);fade(back,[.55,.40,.24],[.03,.04,.06])}else if(trail){fade(tone,[.40,.26,.17],[.05,.035,.03]);fade(back,[.16,.10,.05],[0,0,0]);fade(m.uniforms.soil_.value,[.17,.072,.036],[.020,.010,.007]);fade(m.uniforms.foam_.value,[.80,.82,.80],[.10,.115,.14])}else{fade(tone,[.47,.42,.35],[.13,.115,.105]);fade(back,[.2,.16,.1],[0,0,0])}
 m.uniforms.scale.needsUpdate=true}
function clear(){for(const q of bits)q.age=9;alive=false;cloud.visible=false;look.fill(0);owed.clear()}
return {frame,burst,clear}
})()
// ---- the ride over uneven ground: ruts, soft banks, and crests that throw the car into the air. On asphalt nothing here has any effect. ----
const Ride=(()=>{
let y=0,rise=0,flying=false,flight=0,pitch=0,roll=0,heave=0,camera=0,eyeY=null,shake=0,last=0
const on=()=>courseId>4||Wild.loose,rough_=()=>courseId===6||Wild.loose // a rally stage · the forest trail, where the springs have work to do
let spring=[[0,0],[0,0],[0,0]],inWater=false,rattle=0,hangs=0
const base=()=>height(s)+Wild.up // the ground under the middle of the car
// The line the body is measured from moves by so much, the body itself stays where it is
function shift(by){spring[2][0]+=by;heave+=by;if(!flying)y=base()}
const feelRoad=[0,0,0,0]
function reset(){y=base();last=s;rise=0;flying=false;flight=pitch=roll=heave=camera=shake=rattle=0;spring=[[0,0],[0,0],[0,0]];feelRoad.fill(0);inWater=false;eyeY=null;Spray.clear();Verdure.clear()}
// How well the tyres hold here: 1 on asphalt
function grip(){if(Wild.loose)return Wild.grip();if(!on())return 1;const base=(cars[choice].snow||.6)*mods.snow;return rough_()?Math.min(1.04,base*1.06+.05)*(1-.24*Trail.mud(s))*(1-.18*Trail.water(s,w))*(1-.12*Trail.deep(w)):Math.min(1,base)*(1-.34*Frost.onLake(s))*(1-.22*Frost.deep(w))}
// Mud and water hold the wheels back; a tall car wades through them more easily
function drag(){if(!rough_()||flying||Wild.loose)return 0;const tall=1-.9*Math.min(.55,cars[choice].tall);return .10+(.42*Trail.mud(s)+.95*Trail.water(s,w))*tall}
// Hard steering in a bend brings the tail round by itself on snow
const slides=turn=>{if(Wild.loose)return !flying&&Wild.slides(turn);if(!on()||flying||v<12||abs(turn)<.55||abs(steer)<.45)return false;const k=(angle(s+13)-angle(s-3))/16;return k*turn>0&&abs(k)*v*v>cars[choice].grip*mods.grip*grip()*.52}
function step(dt,forward){
 if(!on()){flying=false;return}
 if(Wild.loose){last=s;overLand(dt);return}
 if(abs(s-last)>15){y=height(s);rise=0;flying=false;eyeY=null}last=s // the road starts again from its beginning
 const g=height(s),up=forward*(height(s+.6)-height(s-.6))/1.2
 if(flying){rise-=9.81*dt;y+=rise*dt;flight+=dt;if(y<=g){const hard=up-rise;y=g;rise=up;flying=false;if(flight>.12){jolt=Math.min(1,jolt+clamp(hard/9,0,.7));buzz(20+hard*4|0);Spray.burst(20+hard*9,clamp(hard/4,.6,1.5));spring[2][1]-=Math.min(2.6,hard*.42);if(audio&&!muted)thump(audio.currentTime,clamp(hard/7,.15,.8));if(flight>.45)Rules.pop('AIR '+flight.toFixed(1)+' S','near')}flight=0}}
 else if(up<rise-9.81*dt-.0004&&v>9){flying=true;rise-=9.81*dt;y+=rise*dt;flight=0}
 else{y=g;rise=up}
 if(rough_()){const pool=!flying&&Trail.water(s,w)>.4;if(pool&&!inWater&&v>5){Spray.burst(50+v*4,clamp(v/16,.6,1.7));jolt=Math.min(1,jolt+clamp(v/60,.05,.4));buzz(28);if(audio&&!muted)splashSound(clamp(v/26,.25,1));Trail.ripple(car.position.x,car.position.z,1)}inWater=pool}}
// Over open land the car is a body that falls: where the ground drops away faster than it can follow, it flies.
function overLand(dt){
 const g=base(),up=Wild.fall*v*(reverse?-1:1),was=y;rise-=9.81*dt;y+=rise*dt
 if(y<=g){const hard=up-rise;if(flying&&flight>.12){jolt=Math.min(1,jolt+clamp(hard/9,0,.7));buzz(20+hard*4|0);Spray.burst(20+hard*9,clamp(hard/4,.6,1.5));spring[2][1]-=Math.min(2.6,hard*.42);if(audio&&!muted)thump(audio.currentTime,clamp(hard/7,.15,.8));if(flight>.45)Rules.pop('AIR '+flight.toFixed(1)+' S','near')}
  y=g;rise=Math.max(up,Math.min(up+.6,(g-was)/dt));if(rise>up+.6)rise=up;rise=Math.min(rise,7.5);flying=false;flight=0}
 else if(y>g+.07){flying=true;flight+=dt}else if(!flying&&v<6)y=g
 const pool=!flying&&Wild.pool()>.4;if(pool&&!inWater&&v>5){Spray.burst(50+v*4,clamp(v/16,.6,1.7));jolt=Math.min(1,jolt+clamp(v/60,.05,.4));buzz(28);if(audio&&!muted)splashSound(clamp(v/26,.25,1));if(courseId===6)Trail.ripple(car.position.x,car.position.z,1)}inWater=pool}
function splashSound(k){const n=audio.currentTime,len=.9,b=audio.createBuffer(1,audio.sampleRate*len|0,audio.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const q=i/d.length;l+=(Math.random()*2-1-l)*(.55-.42*q);d[i]=l*(1-q)**2.2*Math.min(1,q*40)}const o=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=.35;o.buffer=b;g.gain.value=1.5*k;o.connect(f).connect(g).connect(masterMix);o.start(n)}
const lift=()=>on()&&flying&&abs(s-last)<15?Math.max(0,y-base()):0
// Where the wheels stand, once per picture. Returns how far the camera leans with the road.
function frame(dt,view){
 if(!on())return Math.atan(height(s+1)-height(s))
 const wild=Wild.loose,c=cars[choice],x=c.marks[0],z=c.marks[1],h=wild?(r,f)=>Wild.wheels(f,r)-base()-f*Wild.fall:(r,f)=>Turf().surf(w+r,s+f),fl=h(-x,z),fr=h(x,z),bl=h(-x,-z),br=h(x,-z),q=1-Math.exp(-dt*16),up=lift(),road=Math.atan(wild?Wild.fall:(height(s+1.4)-height(s-1.4))/2.8)
 if(rough_()){ // real springs: the body follows the wheels late, leans, bounces and comes to rest
  const free=up>.04,aim=[free?Math.atan2(rise,Math.max(v,8))*.7:road+(fl+fr-bl-br)/(4*z)+acc*.0022,free?spring[1][0]*.7:-(fr+br-fl-bl)/(4*x)-corner*.0026,free?.05:(fl+fr+bl+br)/4],limp=cars[choice].tall>.3?.78:1;[feelRoad[0],feelRoad[1],feelRoad[2],feelRoad[3]]=[fl,fr,bl,br]
  for(let left=Math.min(dt,.06);left>0;left-=.004){const e=Math.min(.004,left);for(let i=0;i<3;i++){const q=spring[i],k=[150,135,165][i]*limp*(free?.25:1),c=[11,9.5,10][i]*limp;q[1]+=(k*(aim[i]-q[0])-c*q[1])*e;q[0]+=q[1]*e}}
  spring[2][0]=clamp(spring[2][0],-.22,.30);pitch=spring[0][0];roll=wild?clamp(spring[1][0],-.75,.75):clamp(spring[1][0],-.17,.17);heave=spring[2][0]
  const hit=Math.abs(spring[2][1])*.35+Math.abs(spring[1][1])*.3;if(!free&&hit>.42&&v>6&&(rattle-=dt)<0){rattle=.22;jolt=Math.min(1,jolt+Math.min(.16,hit*.11));if(hit>.62){buzz(12);if(audio&&!muted)thump(audio.currentTime,Math.min(.32,hit*.2))}}
  camera+=(road-camera)*(1-Math.exp(-dt*3.2));const want=base()+up*.42+heave*.35;eyeY=eyeY===null||abs(eyeY-want)>6?want:eyeY+(want-eyeY)*(1-Math.exp(-dt*7));return view===0||view===4?camera:pitch}
 const rough=(clamp(v/30,0,1)*(1-.8*Frost.onLake(s))+Frost.deep(w)*.8)*(up>.04?0:1);shake+=dt*v
 pitch+=((up>.04?Math.atan2(rise,Math.max(v,8))*.75:road+(fl+fr-bl-br)/(4*z)+(Frost.noise(shake/1.9,3)-.5)*.026*rough)-pitch)*(up>.04?1-Math.exp(-dt*5):q)
 roll+=((up>.04?roll*.6:-(fr+br-fl-bl)/(4*x)+(Frost.noise(shake/1.5,9)-.5)*.030*rough)-roll)*q
 heave+=((up>.04?0:(fl+fr+bl+br)/4+(Frost.noise(shake/1.1,17)-.5)*.024*rough)-heave)*q
 camera+=(road-camera)*(1-Math.exp(-dt*3.2));const want=base()+up*.42;eyeY=eyeY===null||abs(eyeY-want)>6?want:eyeY+(want-eyeY)*(1-Math.exp(-dt*7))
 return view===0||view===4?camera:pitch}
// how much higher or lower than the road the camera is in each view
const eye=view=>!on()?0:view===0?(eyeY??base())-base():view===4?0:lift()+heave
// A rival over a crest: thrown along the same curve
// how far a wheel hangs down or is pushed up, measured from its place on the car
function wheel(side,front){if(!rough_()||flying&&lift()>.05)return flying&&on()?-.07:0;const c=cars[choice],i=(front<0?0:2)+(side>0?1:0),x=side*c.marks[0],z=front*c.marks[1],body=heave-roll*side*c.marks[0]*-1*-1-(pitch-camera)*front*c.marks[1];return clamp(feelRoad[i]-body,-.10,.115)}
function fly(d,speed){if(!on())return 0;for(const c of Turf().CREST){const x=d-c;if(x<-1||x>34)continue;const m=(height(c+1)-height(c-1))/2;return Math.max(0,height(c)+m*x-4.905*(x/Math.max(speed,5))**2-height(d))}return 0}
return {on,reset,shift,grip,drag,wheel,slides,step,frame,lift,eye,fly,get air(){return flying&&lift()>.05},get pitch(){return pitch},get roll(){return roll},get heave(){return heave}}
})()
