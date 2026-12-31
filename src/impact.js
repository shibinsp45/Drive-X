// ---- when the car touches something: sparks along the rail, chips and dust, a lean and a jolt, the sound of metal, and scratches that stay on that side until the next start ----
const Impact=(()=>{
const FEW=innerWidth<1000&&matchMedia('(pointer:coarse)').matches,N=FEW?80:260,r=Math.random,coat=Cars.marks
// ---- sparks: thin quads, as long as the way they fly in a fiftieth of a second. One round, wide one is the glow at the place of contact. ----
const at=new Float32Array(N*4),go=new Float32Array(N*4),bits=Array.from({length:N},()=>({age:9,life:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,wide:.01,floor:-99}))
const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const A=new T.InstancedBufferAttribute(at,4),B=new T.InstancedBufferAttribute(go,4);g.setAttribute('at',A);g.setAttribute('go',B);g.instanceCount=0
const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{size:{value:new T.Vector2(1,1)}},
 vertexShader:`attribute vec4 at,go;uniform vec2 size;varying vec2 q;varying float heat;void main(){q=position.xy;heat=at.w;vec4 a=projectionMatrix*viewMatrix*vec4(at.xyz,1.),b=projectionMatrix*viewMatrix*vec4(at.xyz-go.xyz*.020,1.);
  vec2 d=(b.xy/max(b.w,.05)-a.xy/max(a.w,.05))*size;float l=length(d);vec2 u=l>.5?d/l:vec2(1.,0.),n=vec2(-u.y,u.x);float w=max(go.w*size.y/max(a.w,.3),1.1),half_=l>.5?l*.5:0.;
  vec4 c=(a+b)*.5;if(l<=.5||b.w<.1)c=a;c.xy+=(u*(half_+w)*position.x+n*w*position.y)/size*c.w*2.;if(a.w<.35||at.w<=0.)c=vec4(2.,2.,2.,1.);gl_Position=c;}`,
 fragmentShader:`varying vec2 q;varying float heat;void main(){float a=(1.-smoothstep(.0,1.,abs(q.y)))*(1.-smoothstep(.55,1.,abs(q.x)));if(heat>5.){float d=length(q);a=pow(max(0.,1.-d),2.6)*.5;}float h=heat>5.?heat-10.:heat;vec3 col=mix(vec3(1.,.16,.02),mix(vec3(1.,.55,.14),vec3(1.,.93,.72),smoothstep(.55,1.,h)),smoothstep(.05,.55,h))*(.35+2.1*h);gl_FragColor=vec4(col,a);
#include <colorspace_fragment>
}`})
const sparks=new T.Mesh(g,m);sparks.frustumCulled=false;sparks.visible=false;sparks.renderOrder=4;S.add(sparks)
// ---- chips of paint, plastic, stone or leaves: they tumble, bounce once or twice and lie still ----
const K=FEW?14:34,chips=new T.InstancedMesh(new T.TetrahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.6}),K),lot=Array.from({length:K},()=>({age:9,life:1,x:0,y:-90,z:0,vx:0,vy:0,vz:0,size:.02,spin:0,turn:0,floor:-99})),M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,P=new V,Z=new V,tint=new T.Color
for(let i=0;i<K;i++)chips.setColorAt(i,tint.set(0xffffff));chips.frustumCulled=false;chips.visible=false;chips.castShadow=false;S.add(chips)
let next=0,nextChip=0,live=false,liveChips=false,owed=0,level=0,quiet=0
const V0=new V
// a point on the body: sign -1 left, 1 right, 0 front
function spot(sign,z=null,y=null){if(sign)V0.set(sign*.93,y??.42+r()*.26,z??-1.75+r()*3.3);else V0.set((r()-.5)*1.5,y??.40+r()*.3,-2.18);return car.localToWorld(V0)}
function spark(sign,power,glow){
 const o=spot(sign),a=angle(s)+yaw,fx=sin(a),fz=-cos(a),rx=cos(a),rz=sin(a),b=bits[next=(next+1)%N],along=v*(.45+.60*r()),off=sign?-sign*(.4+r()*2.6)*power:(r()-.5)*5
 Object.assign(b,{age:0,life:glow?.07:.22+r()*.62,x:o.x,y:o.y,z:o.z,vx:glow?fx*v:fx*along+rx*off,vy:glow?0:(-.2+r()*4.4)*power,vz:glow?fz*v:fz*along+rz*off,wide:glow?.42+.3*r():.006+r()*.009,glow,floor:height(s)+Wild.up+.03});live=true}
function chip(sign,power,colour,big=1){
 const o=spot(sign),a=angle(s)+yaw,fx=sin(a),fz=-cos(a),rx=cos(a),rz=sin(a),i=nextChip=(nextChip+1)%K,along=v*(.35+.5*r()),off=(sign?-sign*(.2+r()*1.8):(r()-.5)*4)*power
 Object.assign(lot[i],{age:0,life:1.4+r()*1.2,x:o.x,y:o.y,z:o.z,vx:fx*along+rx*off,vy:(.8+r()*2.8)*power,vz:fz*along+rz*off,size:(.012+r()*.030)*big,spin:6+r()*20,turn:r()*6,floor:height(s)+Wild.up+.03});chips.setColorAt(i,tint.set(colour));chips.instanceColor.needsUpdate=true;liveChips=true}
// ---- the marks on the car: coat[1] left, coat[2] right. x how much · y how high · z where along the car · w how long ----
function scratch(sign,much,z=.1,long=2.1){const q=coat[sign<0?1:2];if(q.x<.02)q.set(0,.50+.06*r(),z,long*.6);q.x=Math.min(1,q.x+much);q.z+=(z-q.z)*.25;q.w=Math.min(2.3,q.w+much*long*.5)}
// ---- what is on this side of the road? a rail or a wall gives sparks, a bank only earth and leaves ----
const hard=sign=>!Ride.on()&&(sign>0||courseId===4||!!Roads.at(courseId,s,2))
const paint=()=>looks?.[choice]?.color||'#8a9098'
function wall(sign,speed,first){
 const metal=hard(sign),k=clamp(speed/6,.15,1)
 if(first){
  if(!Ride.on()){Spray.burst(metal?5+speed*2:12+speed*4,clamp(speed/7,.35,.9));sway[3]+=sign*k*1.15;sway[2]+=k*.5}
  if(metal)for(let i=0;i<(FEW?16:52)*k+4;i++)spark(sign,.7+k,i<2)
  if(!FEW||k>.3)for(let i=0;i<2+k*9;i++)chip(sign,.6+k*.6,metal?(r()<.6?paint():'#1a1c20'):r()<.5?'#4a5a22':'#6b5a45',metal?1:1.3)
  if(!Ride.on())scratch(sign,.16+k*.34,sign*0+.2-1.2*r(),1.2+k)
  crash(k*(metal?1:.55),metal)}}
// against a trunk, a rock or a wall of a house, out on the land
function knock(sign,speed,kind){
 const k=clamp(speed/11,.12,1),wood=kind==='wood';if(!wood)for(let i=0;i<(FEW?6:20)*k;i++)spark(sign,.5+k*.7,i<1)
 for(let i=0;i<3+k*(FEW?7:14);i++)chip(sign,.5+k*.8,wood?['#5b4632','#3c2e20','#4a5a22','#7a6546'][i%4]:[paint(),'#8d8a84','#1a1c20','#6d6a66'][i%4],wood?1.6:1)
 if(sign)scratch(sign,.10+k*.25,.6-r()*1.4,1);sway[sign?3:2]+=(sign||1)*k*1.0;crash(.25+k*.75,!wood);Spray.burst(6+speed*3,clamp(speed/9,.4,1.1))}
// a thin pole or a board breaks off its post
function snap(k){for(let i=0;i<3;i++)chip(0,.5+k*.5,['#e8542a','#f4f6f8','#6d5640'][i],.8);sway[3]+=(r()-.5)*.25*k;crash(.10+.16*k,false)}
// against another car: sign 0 is the front
let since=0
function bump(sign,speed){
 const now=performance.now();if(now-since<380)return;since=now;const k=clamp(speed/9,.18,1)
 for(let i=0;i<(FEW?6:16)*k+2;i++)spark(sign,.5+k*.8,i<1);for(let i=0;i<3+k*10;i++)chip(sign,.7+k*.5,[paint(),'#1a1c20','#c4231c','#e9edf2'][i%4])
 if(sign)scratch(sign,.10+k*.2,.4-r(),.9);sway[sign?3:2]+=(sign||1)*k*.9;crash(k*.9,true)}
// ---- sound: one blow, and the long scrape that follows the speed ----
let noise=null,drag_=null
const hiss=()=>{if(noise&&noise.sampleRate===audio.sampleRate)return noise;const n=audio.sampleRate*1.7|0;noise=audio.createBuffer(1,n,audio.sampleRate);const d=noise.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.55+(r()*2-1)*.45;d[i]=l*(.7+.3*Math.sin(i*.0021)*Math.sin(i*.00047+1))}for(let i=0;i<2000;i++)d[i]=d[i]*(i/2000)+d[n-2000+i]*(1-i/2000);return noise}
function crash(k,metal){
 if(!audio||muted||k<.05)return;const n=audio.currentTime,out=audio.createGain();out.gain.value=.30+.55*k;out.connect(masterMix)
 const b=audio.createBufferSource(),f=audio.createBiquadFilter(),e=audio.createGain();b.buffer=hiss();f.type='lowpass';f.frequency.setValueAtTime(metal?5200:1500,n);f.frequency.exponentialRampToValueAtTime(180,n+.30);e.gain.setValueAtTime(1.5,n);e.gain.exponentialRampToValueAtTime(.001,n+.20+.28*k);b.connect(f).connect(e).connect(out);b.start(n,r()*.6,.6)
 const o=audio.createOscillator(),h=audio.createGain();o.type='sine';o.frequency.setValueAtTime(118,n);o.frequency.exponentialRampToValueAtTime(34,n+.20);h.gain.setValueAtTime(.95,n);h.gain.exponentialRampToValueAtTime(.001,n+.30);o.connect(h).connect(out);o.start(n);o.stop(n+.32)
 if(metal)for(const [q,l,w] of [[311,.34,.10],[487,.26,.08],[823,.20,.055],[1390,.13,.04]]){const u=audio.createOscillator(),c=audio.createGain();u.type='triangle';u.frequency.value=q*(.94+.12*r());c.gain.setValueAtTime(w*(.4+k),n);c.gain.exponentialRampToValueAtTime(.0001,n+l*(1+k));u.connect(c).connect(out);u.start(n);u.stop(n+l*(1+k)+.02)}}
function scrapeSound(want){
 if(!audio)return;if(muted)want=0
 if(want>.01&&!drag_){const b=audio.createBufferSource(),f=audio.createBiquadFilter(),h=audio.createBiquadFilter(),e=audio.createGain();b.buffer=hiss();b.loop=true;f.type='bandpass';f.frequency.value=2100;f.Q.value=.9;h.type='peaking';h.frequency.value=3350;h.gain.value=9;h.Q.value=5;e.gain.value=0;b.connect(f).connect(h).connect(e).connect(masterMix);b.start();drag_={b,f,e}}
 if(!drag_)return;const n=audio.currentTime;drag_.e.gain.setTargetAtTime(want*.55,n,.03);drag_.f.frequency.setTargetAtTime(1100+v*34+260*Math.sin(performance.now()*.013),n,.04);drag_.b.playbackRate.setTargetAtTime(.7+v/90,n,.06)
 quiet=want>.01?0:quiet+1;if(quiet>50){drag_.b.stop();drag_.b.disconnect();drag_.e.disconnect();drag_=null;quiet=0}}
function frame(dt){
 const running=state===1&&!garage,touching=running&&t<scrape&&v>2,sign=Math.sign(w)||1,metal=touching&&hard(sign);if(garage){if(live||liveChips)clear();scrapeSound(0);return}
 if(touching){const k=clamp(v/38,0,1.2);if(metal){owed+=dt*(FEW?60:230)*k;while(owed>1){owed--;spark(sign,.55+k*.6,false)}if(r()<dt*26)spark(sign,.5,true)}else if(!Ride.on()&&r()<dt*14*k)chip(sign,.5,r()<.6?'#4a5a22':'#6b5a45',1.2)
  if(!Ride.on()){scratch(sign,dt*.11*k*(metal?1:.5));if(!calm.matches)jolt=Math.max(jolt,.10+.14*k)}}
 level+=((touching&&!Ride.on()?clamp(v/30,.12,1)*(metal?1:.4):0)-level)*Math.min(1,dt*14);scrapeSound(level)
 // where the car is, so that only its own paint shows the marks
 coat[3].set(car.position.x,car.position.z,cos(car.rotation.y),sin(car.rotation.y))
 if(!running&&state!==2&&!Finale.on)dt=0;if(state===2)dt=0
 if(live){live=false;let n=0;for(const b of bits){b.age+=dt;const k=b.age/b.life;if(k>=1)continue;live=true;if(!b.glow){b.vy-=9.81*dt;const q=1-1.1*dt;b.vx*=q;b.vz*=q}b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<b.floor&&b.vy<0){b.y=b.floor;b.vy*=-.42;b.vx*=.7;b.vz*=.7}
   at.set([b.x,b.y,b.z,b.glow?10+(1-k):(1-k)*(.8+.4*r())],n*4);go.set(b.glow?[0,0,0,b.wide]:[b.vx,b.vy,b.vz,b.wide],n*4);n++}
  g.instanceCount=n;A.needsUpdate=B.needsUpdate=true;R.getDrawingBufferSize(m.uniforms.size.value);sparks.visible=n>0}
 if(liveChips){liveChips=false;lot.forEach((b,i)=>{b.age+=dt;const k=b.age/b.life;if(k>=1){chips.setMatrixAt(i,M.makeScale(0,0,0));return}liveChips=true;b.vy-=9.81*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<b.floor&&b.vy<0){b.y=b.floor;b.vy*=-.35;b.vx*=.55;b.vz*=.55;b.spin*=.5}b.turn+=b.spin*dt;const z=b.size*Math.min(1,(1-k)*5);chips.setMatrixAt(i,M.compose(P.set(b.x,b.y,b.z),Q.setFromEuler(E.set(b.turn,b.turn*.7,i)),Z.set(z,z*.35,z*1.3)))});chips.instanceMatrix.needsUpdate=true;chips.visible=liveChips}}
function clear(){for(const b of bits)b.age=9;for(const b of lot)b.age=9;live=liveChips=false;g.instanceCount=0;sparks.visible=chips.visible=false;coat[1].set(0,0,0,0);coat[2].set(0,0,0,0);level=owed=0;scrapeSound(0)}
return {wall,bump,knock,snap,frame,clear,scratch}
})()
