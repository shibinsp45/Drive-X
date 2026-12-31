// ---- drift: hold SPACE, or on a phone a finger on the road, in a bend. The tail comes round, steering guides the slide, letting go gives a push. ----
let drift=0,driftDir=0,driftFor=0,kick=0,driftLoose=false // how far the car is in a slide 0-1 · the side it slides to · seconds so far · seconds of push left
const buzz=ms=>{if(TOUCH&&!muted)try{navigator.vibrate?.(ms)}catch{}}
const Drift=(()=>{
let tap=null,until=0
// A thumb resting on the rim of the phone, or the ball of the hand, is no order
const stray=e=>e.pointerType==='touch'&&(Math.min(e.clientX,e.clientY,innerWidth-e.clientX,innerHeight-e.clientY)<14||Math.max(e.width,e.height)>90)
function down(e){if(tap||e.pointerType!=='touch'||garage||state!==1)return
 const mine=tap={id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp,on:false};const wake=()=>{if(tap!==mine)return;if(Swipe.rising(mine.id))setTimeout(wake,60);else mine.on=true};setTimeout(wake,90)}
// true: this finger drifts. One that moves off at once looks round instead.
function move(e){if(!tap||e.pointerId!==tap.id)return false
 if(e.timeStamp-tap.at<260&&(view===1||view===4?Math.hypot(e.clientX-tap.x,e.clientY-tap.y):abs(e.clientX-tap.x)-abs(e.clientY-tap.y)*1.2)>(tap.on?26:13)){tap=null;return false}return true}
function up(e,dropped){if(tap?.id!==e.pointerId)return;if(!tap.on&&!dropped)until=t+.55;tap=null}
const held=()=>!!(tap?.on||t<until)
const drop=()=>{tap=null;until=0},forget=id=>{if(tap?.id===id)tap=null}
function reset(){drop();drift=driftDir=driftFor=kick=0}
// Works out this moment of the slide: how hard the tyres push sideways, and how fast the car turns
// loose: nobody asked for it, the snow did. Such a slide is gentler and earns no push.
function step(dt,turn,want,grip,loose=false){
 if(!driftDir||!loose)driftLoose=loose
 if(!driftDir&&want&&v>8&&abs(turn)>.07){driftDir=Math.sign(turn);driftFor=0;if(!loose)buzz(12)}
 if(driftDir&&(!want||v<6)){if(driftFor>.5&&!driftLoose){kick=Math.min(1.7,.35+driftFor*.5);buzz(25)}driftDir=0}
 if(driftDir)driftFor+=dt*clamp(driftDir*(angle(s+12)-angle(s-2))*14,0,1) // only a real bend charges the push, not weaving down a straight
 kick=Math.max(0,kick-dt)
 drift+=((driftDir?1:0)-drift)*(1-Math.exp(-dt*(driftDir?6:5)));if(drift<.004){drift=0;return null}
 const nose=Math.atan2(-lateral,Math.max(v,4)),lean=driftDir*turn,aim=driftDir*(.32+.2*clamp(lean,-1,1))*(driftLoose?.72:1) // the angle between where the car points and where it goes
 const side=grip*.93*(driftDir?driftDir*clamp(.5+.62*lean,-.35,1):clamp(turn*1.3,-1,1))
 return {side,spin:side/Math.max(v,7)+(aim-nose)*4.6,scrub:3.4*abs(nose)}}
// ---- tyre marks on the road and smoke behind the wheels ----
const MARKS=260,PUFFS=120,trail=new Float32Array(MARKS*12),shade=new Float32Array(MARKS*4),index=[];let at=0,last=[null,null],puff=0,gone=0
for(let i=0;i<MARKS;i++)index.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3)
const ribbon=new T.BufferGeometry();ribbon.setAttribute('position',new T.BufferAttribute(trail,3));ribbon.setAttribute('dark',new T.BufferAttribute(shade,1));ribbon.setIndex(index)
const rubber=new T.Mesh(ribbon,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide,uniforms:{ink:{value:new V(.0009,.0009,.0011)}},
 vertexShader:'attribute float dark;varying float vDark,vSide;void main(){vDark=dark;vSide=float(gl_VertexID%2)*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float vDark,vSide;uniform vec3 ink;void main(){gl_FragColor=vec4(ink,vDark*smoothstep(1.,.62,abs(vSide)));\n#include <colorspace_fragment>\n}'}))
const where=new Float32Array(PUFFS*3),look=new Float32Array(PUFFS*2),puffs=Array.from({length:PUFFS},()=>({age:9,life:1,x:0,y:-50,z:0,vx:0,vy:0,vz:0,size:1,thick:0}))
const cloud=new T.BufferGeometry();cloud.setAttribute('position',new T.BufferAttribute(where,3));cloud.setAttribute('look',new T.BufferAttribute(look,2))
const smoke=new T.Points(cloud,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{scale:{value:700},tone:{value:new T.Color(.57,.60,.65)}},
 vertexShader:'attribute vec2 look;uniform float scale;varying float vA;void main(){vA=look.y;vec4 q=modelViewMatrix*vec4(position,1.);gl_PointSize=min(420.,look.x*scale/max(.6,-q.z));gl_Position=projectionMatrix*q;}',
 fragmentShader:'uniform vec3 tone;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float d=length(c)*2.,n=.5+.5*sin(c.x*9.+vA*31.)*sin(c.y*8.-vA*23.);gl_FragColor=vec4(tone,vA*(.72+.28*n)*smoothstep(1.,.12,d));\n#include <colorspace_fragment>\n}'}))
for(const o of [rubber,smoke]){o.frustumCulled=false;o.visible=false;S.add(o)}smoke.renderOrder=3
const wheel=new V(),near=new V()
function clear(){shade.fill(0);trail.fill(0);last=[null,null];for(const q of puffs)q.age=9;ribbon.attributes.position.needsUpdate=ribbon.attributes.dark.needsUpdate=true;rubber.visible=smoke.visible=false}
function frame(dt){
 if(garage){rubber.visible=smoke.visible=false;return}
 const bite=clamp((abs(lateral-1.36*spin)-1.5)/4,0,1)*clamp(v/7,0,1),soft=Ride.on(),snowy=courseId===5,ice=snowy?Frost.onLake(s):0,wetHere=courseId===6&&Trail.water(s,w)>.3,on=(state===1||Finale.burn)&&!reverse&&(bite>.05||soft&&ice<.5&&v>1)&&!Ride.air&&!wetHere
 for(let k=0;k<2;k++){
  if(!on){last[k]=null;continue}
  wheel.set((k?1:-1)*cars[choice].marks[0],0,cars[choice].marks[1]);car.localToWorld(wheel);wheel.y=Wild.loose?Wild.wheels(-cars[choice].marks[1],(k?1:-1)*cars[choice].marks[0])+.035:height(s)+.035+(soft?Turf().surf(w+(k?1:-1)*cars[choice].marks[0],s)+(ice>.5?.01:snowy?-.012:-.004):wheel.y-car.position.y)
  const before=last[k];if(before&&before.distanceTo(wheel)<(soft?.7:.34))continue
  if(before&&before.distanceTo(wheel)<4){
   near.subVectors(wheel,before).normalize();const x=-near.z*.12,z=near.x*.12,i=at*12;at=(at+1)%MARKS
   trail.set([before.x-x,before.y,before.z-z,before.x+x,before.y,before.z+z,wheel.x-x,wheel.y,wheel.z-z,wheel.x+x,wheel.y,wheel.z+z],i);shade.fill(soft?(ice>.5?.30*bite:(snowy?.26:.15)+.30*bite):.66*bite,i/3,i/3+4);rubber.material.uniforms.ink.value.set(...(!soft?[.0009,.0009,.0011]:!snowy?(Night.on?[.004,.003,.003]:[.045,.018,.009]):ice>.5?[.55,.62,.70]:Night.on?[.012,.018,.040]:[.20,.25,.33]))
   for(let j=1;j<40;j++){const old=(at+j)%MARKS*4;for(let n=0;n<4;n++)shade[old+n]*=.95}
   ribbon.attributes.position.needsUpdate=ribbon.attributes.dark.needsUpdate=true;rubber.visible=true}
  last[k]=wheel.clone()
  if(!soft&&bite>.16&&(gone=(gone+1)%5)<2){const q=puffs[puff=(puff+1)%PUFFS],r=Math.random;Object.assign(q,{age:0,life:.9+r()*.8,x:wheel.x+(r()-.5)*.3,y:wheel.y+.16,z:wheel.z+(r()-.5)*.3,vx:(r()-.5)*1.4+sin(angle(s))*v*.16,vy:.5+r()*.8,vz:(r()-.5)*1.4-cos(angle(s))*v*.16,size:.8+r()*.6,thick:.3+.34*bite})}}
 let alive=false
 puffs.forEach((q,i)=>{q.age+=dt;const k=q.age/q.life;if(k>=1){look[i*2+1]=0;return}
  alive=true;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vx*=1-dt*1.6;q.vz*=1-dt*1.6
  where[i*3]=q.x;where[i*3+1]=q.y;where[i*3+2]=q.z;look[i*2]=q.size*(1+k*3.4);look[i*2+1]=q.thick*(1-k)*Math.min(1,k*7)})
 smoke.visible=alive;if(alive){cloud.attributes.position.needsUpdate=cloud.attributes.look.needsUpdate=true;R.getDrawingBufferSize(size);smoke.material.uniforms.scale.value=size.y*.5*C.projectionMatrix.elements[5];smoke.material.uniforms.tone.value.setRGB(.57,.60,.65).multiplyScalar(1-.62*Roads.inTunnel(courseId,s))}
 const box=$('slideHUD'),shown=driftDir&&!driftLoose&&drift>.45||kick>0;box.hidden=!shown;if(shown){const push=!driftDir;box.classList.toggle('push',push);box.classList.toggle('ready',!push&&driftFor>.5);box.firstChild.textContent=push?'BOOST':'DRIFT';box.lastChild.firstChild.style.transform='scaleX('+(push?kick/1.7:Math.min(1,.06+driftFor/2.7)).toFixed(3)+')'}}
const size=new T.Vector2()
return {stray,down,move,up,held,drop,forget,reset(){reset();clear()},step,frame}
})()
// ---- two fingers on the road in the chase view bring the camera closer or take it farther away. A second thumb that only rests there changes nothing. ----
const Zoom=(()=>{
const spots=new Map();let said=false,on=false,base=1,from=100,now=1,hide=0
const can=()=>view===0&&state===1&&!garage,gap=()=>{const [a,b]=[...spots.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
function tag(text,ms){const b=$('zoomTag');b.textContent=text;b.hidden=false;clearTimeout(hide);hide=setTimeout(()=>b.hidden=true,ms)}
function end(){if(on)savePads();on=false}
function down(e){if(e.pointerType!=='touch')return;if(e.isPrimary){end();spots.clear()}
 if(can()&&spots.size<2){spots.set(e.pointerId,[e.clientX,e.clientY]);if(spots.size===2)base=gap()}}
function move(e){const q=spots.get(e.pointerId);if(!q)return;q[0]=e.clientX;q[1]=e.clientY;if(spots.size<2||!can())return
 const d=gap();if(!on){if(abs(d-base)<18)return;on=true;base=Math.max(d,40);from=prefs.zoom;Drift.drop();if(drag?.[3])drag=null}
 prefs.zoom=Math.round(clamp(from*d/base,60,160));dirty=true;Save.set('pinched',true);tag('ZOOM '+prefs.zoom+'%',1100)}
function up(e){if(spots.delete(e.pointerId))end()}
// how many times as far away as usual; it glides there
function far(dt){if(!said&&can()&&countdown<=0){said=true;hint()}const aim=100/(draft||prefs).zoom;now=draft?aim:now+(aim-now)*(1-Math.exp(-dt*12));return now}
function hint(){if(can()&&(TOUCH&&!Save.get('pinched',false)||!Save.get('swung',false)))tag((TOUCH&&!Save.get('pinched',false)?'PINCH TO ZOOM · ':'')+(TOUCH?'SWIPE SIDEWAYS':'DRAG')+' FOR 360°',2900);else $('zoomTag').hidden=true}
return {down,move,up,far,hint}
})()
// ---- a drag to the side, in any outside view, takes the camera round the car while it drives on. Let go, and after a moment it glides back behind the car, the short way round. ----
const Swing=(()=>{
let turn=0,lift=.10,k=0,rest=0;const eye=new V,look=new V,q=new T.Quaternion,m=new T.Matrix4,up=new V(0,1,0)
const can=()=>view===0||view===2||view===3
function by(dx,dy){turn=turnBy(turn,-dx*Math.max(.0036,5/innerWidth));lift=clamp(lift+dy*.0045,.02,1.0);rest=0;if(abs(turn)>.5)Save.set('swung',true)}
// The camera stays inside the rails: beyond them are rocks, houses and water
function inside(point){if(Wild.loose)return point;const b=angle(s),o=p(s,0),off=(point.x-o.x)*cos(b)+(point.z-o.z)*sin(b),far=room()+1.35,cut=clamp(off,-far,far)-off;if(cut){point.x+=cos(b)*cut;point.z+=sin(b)*cut}return point}
function frame(cam,dir,far,dt){
 if(!can()||garage||Finale.on){turn=k=0;return}
 const held=drag&&drag[3];if(!held&&v>1.5&&(rest+=dt)>1.2){turn*=Math.exp(-dt*3.2);lift+=(.10-lift)*(1-Math.exp(-dt*3));if(abs(turn)<.012)turn=0}
 const want=turn?Math.min(1,abs(turn)*(view?9:3.2)):0;k+=(want-k)*(1-Math.exp(-dt*9));if(k<.002){k=0;return}
 const side=sin(turn)**2,{tall}=cars[choice],back=((6.25+tall)*far*(1-side)+4.7*Math.max(1,1.15/cam.aspect)*side)*(1+tall*.2),a=turn-dir;eye.copy(car.position).add(look.set(back*sin(a)*cos(lift),.74+tall*.6+back*sin(lift)+.24*(1-side),back*cos(a)*cos(lift)));inside(eye)
 look.copy(car.position);look.y+=.72+tall*.5;m.lookAt(eye,look,up);q.setFromRotationMatrix(m);cam.position.lerp(eye,k);cam.quaternion.slerp(q,k);cam.fov+=(50+side*6-cam.fov)*k}
return {by,frame,can,inside,reset(){turn=k=0;lift=.10},get on(){return k>.01}}
})()
// ---- nitro by finger: a quick swipe up on the road, once the bar is full. It burns until the bar is empty or the driver brakes. ----
const Swipe=(()=>{
const LONG=44,QUICK=450;let path=null,lit=false
const ready=()=>TOUCH&&!!mods.nitro&&nitro>=1&&!nitroOn&&!lit&&state===1&&!garage&&!reverse&&countdown<=0&&!waitingRoute
// a second finger on the road means a pinch, not a swipe
function down(e){if(e.pointerType==='touch')path=path&&e.timeStamp-path.at<QUICK?null:{id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp,up:0,look:[lookX,lookY,orbit,elev]}}
function move(e){
 const q=path;if(!q||e.pointerId!==q.id)return false
 if(e.timeStamp-q.at>QUICK)Object.assign(q,{x:e.clientX,y:e.clientY,at:e.timeStamp,look:[lookX,lookY,orbit,elev]}) // a finger that rested, or drifted, may still flick up
 q.up=q.y-e.clientY;if(q.up<LONG||abs(e.clientX-q.x)>q.up*.7||!ready())return false
 path=null;lit=true;Drift.forget(q.id);drag=null;[lookX,lookY,orbit,elev]=q.look;buzz(20);return true}
function up(e){if(path?.id===e.pointerId)path=null}
return {down,move,up,ready,rising:id=>path?.id===id&&path.up>7&&ready(),reset(){path=null;lit=false},out(){lit=false},get lit(){return lit}}
})()
// ---- while a race runs, a stray touch must not open, select, zoom or leave anything ----
if(TOUCH)for(const w of new Set([window,parent]))try{for(const kind of ['contextmenu','gesturestart','dragstart','selectstart'])w.document.addEventListener(kind,e=>{if(!e.target.closest?.('input,textarea'))e.preventDefault()},{passive:false})}catch{}
addEventListener('click',e=>{if(state===1&&!garage&&e.target.closest?.('a'))e.preventDefault()},true)
// The finger that was still driving when the results came up must not press what appears under it
let quietUntil=0,touchedAt=0
addEventListener('pointerdown',e=>{touchedAt=performance.now()},true)
addEventListener('click',e=>{if(TOUCH&&e.isTrusted&&touchedAt<quietUntil){e.preventDefault();e.stopPropagation()}},true)
// Safari goes back a page when a finger comes in from the rim; a race keeps such a touch for itself
if(TOUCH)addEventListener('touchstart',e=>{if(state===1&&!garage&&e.cancelable&&e.target===R.domElement)e.preventDefault()},{passive:false})
// The back button, or a swipe in from the edge, pauses the race instead of leaving the game
let backHeld=false
function holdBack(){if(!TOUCH||backHeld)return;try{history.pushState({race:1},'');backHeld=true}catch{}}
addEventListener('popstate',()=>{if(!backHeld)return;backHeld=false;if(state===1&&!garage)stop()})

