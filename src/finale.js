// ---- the finish: a slow picture from beside the line, then a helicopter that lifts off round the car. A winner burns a donut in a shower of paper. A tap or a key goes on to the results. ----
const Finale=(()=>{
const SLOW=1.2,SCENE=6.3,SHEETS=360,box=$('finale'),paper=new T.InstancedMesh(new T.PlaneGeometry(.13,.21),new T.MeshBasicMaterial({side:T.DoubleSide}),SHEETS),bits=[],hue=[0xdaff39,0x83e9ff,0xffffff,0xff4a3d,0xffc31f].map(c=>new T.Color(c))
paper.visible=false;paper.frustumCulled=false;for(let i=0;i<SHEETS;i++)paper.setColorAt(i,hue[i%5]);S.add(paper)
let on=false,time=0,won=false,then=null,line=0,speed=0,side=1,keep=1,shown=false,loud=false,burn=false,rotor=null,x0=0,yaw0=0,turnedBy=0
const focus=new V,eye=new V,look=new V,up=new V,ease=(a,b)=>T.MathUtils.smootherstep(time,a,b)
function start(best,next){
 if(calm.matches||lost())return false
 const place=ranking();won=Rules.on?(Rally.on?place===1:Rules.won):raceMode?place===1:Career.live<0||$('award').classList.contains('won')
 on=true;shown=false;time=0;then=next;line=finishAt();speed=clamp(v*.34,7,16);x0=w;yaw0=yaw;side=w>.4?-1:1;keep=view;view=0;lookX=lookY=0;loud=!!audio;K={};reverse=false;turnedBy=0
 const head=Rally.on?(won?'STAGE WIN':PLACE[place].toUpperCase()+' PLACE'):Rules.on?Rules.head():raceMode?(won?'WINNER':PLACE[place].toUpperCase()+' PLACE'):best?'NEW BEST TIME':'FINISH'
 box.innerHTML='<i class=bar></i><i class=bar></i><div class=flag><span></span><b>FINISH</b><span></span></div><div class="card'+(won?' won':'')+'">'+(raceMode&&(!Rules.on||Rally.on)?'<b>'+place+'<sup>'+PLACE[place].slice(1).toUpperCase()+'</sup></b>':'<b>⚑</b>')+'<div><span>'+head+'</span><strong>'+plain(playerName||'You')+'</strong><small>'+cars[choice].name+' · '+courseNames[courseId]+'</small></div><em>'+(Rules.on?Rules.big():fmt(t))+'</em></div><small class=skip>'+(TOUCH?'TAP':'ANY KEY')+' TO SKIP</small>'
 box.hidden=false;document.body.classList.add('finale');document.body.classList.toggle('winner',won);return true}
// where the cars are now
function drive(dt){
 dt=Math.min(dt,.12);time+=dt;let go=0
 if(time<SLOW){go=speed;s=line+speed*time;w=x0+(clamp(x0,-1.6,1.6)-x0)*time/SLOW;yaw=yaw0*(1-time/SLOW);lateral=spin=0;rpm+=(3600-rpm)*dt*2;for(const a of rivals)a.d+=a.v*.34*dt}
 else{
  if(time-dt<SLOW)cut()
  const q=time-SLOW,roll1=.95,pivot=line+25;burn=false;acc=0
  if(!won){const stop=3.1,k=Math.min(q/stop,1);s=line+9+15*stop*(k-k*k/2);w=clamp(x0,-1.6,1.6)*(1-k);go=15*(1-k);yaw=0;acc=k<1?-4:0;rpm+=(980-rpm)*dt*1.6}
  else{ // he turns about his front wheels, the tail goes round
   const near=q<roll1?q/roll1:1,k=T.MathUtils.smootherstep(q,roll1-.1,roll1+2.75),was=turnedBy;turnedBy=k*(2*PI+.62)*side;const whirl=(turnedBy-was)/Math.max(dt,.001),d=pivot-1.35-13*(1-near)*(.9+.1*(1-near))
   yaw=turnedBy;s=d+1.35-1.35*cos(yaw);w=clamp(x0,-1.6,1.6)*(1-near)-1.35*sin(yaw);go=q<roll1?13:Math.abs(whirl)*2.3;burn=Math.abs(whirl)>.7;v=burn?9:0;spin=whirl;lateral=0;corner+=((burn?-8*side:0)-corner)*dt*6;steer+=((burn?-side*.9:0)-steer)*dt*7
   rpm+=((burn?6600+700*sin(time*9):q<roll1?4200:980)-rpm)*dt*(burn?5:3)}
  rivals.forEach((a,i)=>{const e=1-Math.min(1,q/2.6);a.d=line+8-8*a.slot-15*e*e;a.accel=e>0&&e<.8?-3:0;a.v=12*e;a.rotation-=a.v*dt/.36})}
 roll-=go*dt/.36;if(!burn)v=time<SLOW?go:0
 for(let i=0;i<bits.length;i++){const q=bits[i];if(q.y>.03){q.vy-=5.2*dt;const air=1-Math.min(.9,dt*(q.vy<0?2.6:1.1));q.vx*=air;q.vz*=air;q.vy*=air;q.x+=(q.vx+sin(time*q.f+q.p)*.8)*dt;q.y+=q.vy*dt;q.z+=(q.vz+cos(time*q.f*.8+q.p)*.8)*dt;q.a+=q.f*dt}
  dummy.position.set(q.x,q.floor+Math.max(q.y,.03),q.z);q.y>.03?dummy.rotation.set(q.a,q.p,q.a*.7):dummy.rotation.set(-PI/2,0,q.p);dummy.scale.setScalar(1);dummy.updateMatrix();paper.setMatrixAt(i,dummy.matrix)}
 if(bits.length)paper.instanceMatrix.needsUpdate=true
 if(time>=SLOW+SCENE&&!shown)results()
 if(shown&&time>SLOW+SCENE+16)on=false // the last picture stays: no work for the battery behind the table
 dirty=true}
// from the line to the helicopter
function cut(){
 box.classList.add('air');rivals.map(a=>[a,a.finished?a.finish:1e6-a.d]).sort((a,b)=>a[1]-b[1]).forEach(([a],i)=>{a.slot=i;a.x=i%2?-1.9:1.9;a.vx=a.sideAccel=0;a.finished=false})
 if(won){bits.length=0;for(let i=0;i<SHEETS;i++){const r=Math.random,gun=i%2?1:-1,o=p(line+17+r()*3,gun*4.3),a=angle(line+18);const out=-gun*(2.5+r()*6.5),along=(r()-.25)*7;bits.push({x:o.x,z:o.z,y:.9+r()*.6,floor:height(line+22),vx:cos(a)*out+sin(a)*along,vz:sin(a)*out-cos(a)*along,vy:7+r()*7,f:3+r()*6,p:r()*6.28,a:r()*6})}paper.visible=true}
 if(loud)air()}
// where the camera is now
function film(cam){
 if(time<SLOW){const k=time/SLOW;eye.copy(p(line+10.5,side*4.15,.62));look.copy(car.position);look.y+=.62;cam.position.copy(eye);cam.up.set(0,1,0);cam.lookAt(look);cam.fov=36+8*k;return}
 const q=time-SLOW,a=angle(line+22),turn=T.MathUtils.smootherstep(time,SLOW-.6,SLOW+5.6),slow=Math.max(0,q-3.6)*.045,th=-.62+3.05*turn+slow,far=8.2+7.4*ease(SLOW,SLOW+4.4),high=2.6+9.6*ease(SLOW-.2,SLOW+4.8)
 look.copy(car.position);if(won)look.lerp(p(line+25,0),.65*ease(SLOW+.7,SLOW+2));q<.02?focus.copy(look):focus.lerp(look,.12)
 // over the open side of the road, where no tree stands in the way
 const fwd=-cos(th)*far,right=sin(th)*far*.78,hover=sin(time*1.7)*.10+sin(time*2.9)*.05
 cam.position.copy(focus).add(new V(sin(a)*fwd+cos(a)*right,high+hover,-cos(a)*fwd+sin(a)*right));cam.up.set(0,1,0);cam.lookAt(focus.x+sin(time*1.3)*.05,focus.y+.7+(1-ease(SLOW,SLOW+2))*.3,focus.z);cam.rotateZ(-.075*sin(PI*turn)+sin(time*2.1)*.004);cam.fov=54-9*ease(SLOW+1,SLOW+5.4)}
// rotor blades, and a crowd for the winner
function air(){try{
 const n=audio.currentTime,b=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 const noise=()=>{const q=audio.createBufferSource();q.buffer=b;q.loop=true;q.start(n);return q},one=(type,freq,q)=>{const f=audio.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;return f},level=x=>{const g=audio.createGain();g.gain.value=x;return g}
 const out=level(0),chop=level(.45),beat=audio.createOscillator(),depth=level(.5),blades=noise();beat.type='sawtooth';beat.frequency.value=11.5;beat.connect(depth).connect(chop.gain);beat.start(n);blades.connect(one('lowpass',210,1.2)).connect(chop).connect(out);out.connect(masterMix);out.gain.linearRampToValueAtTime(.85,n+.7);rotor={out,all:[blades,beat]}
 if(won){const people=noise(),g=level(0);people.connect(one('bandpass',1050,.55)).connect(g).connect(out);g.gain.linearRampToValueAtTime(.16,n+.5);g.gain.linearRampToValueAtTime(.05,n+SCENE);rotor.all.push(people)}}catch{}}
function hush(){loud=burn=false;if(!rotor)return;const r=rotor,n=audio.currentTime;rotor=null;r.out.gain.cancelScheduledValues(n);r.out.gain.setTargetAtTime(0,n,.12);setTimeout(()=>{for(const q of r.all)try{q.stop()}catch{}r.out.disconnect()},700)}
function results(){
 if(shown||!on)return
 if(time<SLOW){time=SLOW;cut()}
 time=Math.max(time,SLOW+SCENE);shown=true;if(audio){masterMix.gain.setTargetAtTime(0,audio.currentTime,.12);const now=state;setTimeout(()=>{if(state===3)audio.suspend()},650)}
 hush();box.hidden=true;box.classList.remove('air');quietUntil=performance.now()+450;then?.()}
// a new run, or the garage
function clear(){if(!on&&!document.body.classList.contains('finale'))return;hush();on=shown=false;view=keep;bits.length=0;paper.visible=false;box.hidden=true;box.classList.remove('air');document.body.classList.remove('finale','winner');C.up.set(0,1,0)}
const skip=e=>{if(!on||shown||time<1.4||e.repeat)return;e.preventDefault();e.stopPropagation();results()}
addEventListener('pointerdown',skip,true);addEventListener('keydown',skip,true)
return {start,drive,film,clear,get on(){return on},get loud(){return loud},get burn(){return burn},get shown(){return shown},get time(){return time}}
})()
