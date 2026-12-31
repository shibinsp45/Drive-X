// ---- a traffic light with a zebra crossing on each of the village roads. In Free drive, with traffic on, it turns red now and then: the cars queue, and you wait with them. ----
const Signal=(()=>{
const AT=[1641,985,1312,4955],REACH=340,LEFT=5.45 // metres along each road · from how far away it reacts · how far beside the middle the posts stand
const LIT=[[2.3,.10,.05],[2.1,.95,.08],[.10,1.75,.62]],OFF=[[.075,.010,.008],[.070,.040,.006],[.008,.055,.030]]
let on=false,group=null,lens,paint,board,face,dots,shown='',drawnFor=-1
let state='green',since=99,left=0,line=0,done=null,first=true,waited=false,honked=false,ran=false
function make(){
 const P=[],N=[],col=[],m=new T.Matrix4,q=new T.Quaternion,one=new V(1,1,1)
 const add=(g,c,x,y,z,rx=0,rz=0)=>{g=g.index?g.toNonIndexed():g;m.compose(new V(x,y,z),q.setFromEuler(new T.Euler(rx,0,rz)),one);g.applyMatrix4(m);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)col.push(...c)}
 const STEEL=[.062,.070,.078],BLACK=[.014,.015,.017],pole=(r,h)=>new T.CylinderGeometry(r*.82,r,h,12),bar=(r,h)=>new T.CylinderGeometry(r,r,h,10),discs=[[],[],[]]
 // a head: housing, back plate, three lenses that look at the driver, each under its own hood
 const head=(x,y,z,k=1)=>{add(new T.BoxGeometry(.34*k,1.02*k,.20*k),BLACK,x,y,z);add(new T.BoxGeometry(.52*k,1.20*k,.02),BLACK,x,y,z-.05*k)
  for(let i=0;i<3;i++){const Y=y+(1-i)*.31*k,d=new T.CircleGeometry(.118*k,20).toNonIndexed();d.translate(x,Y,z+.106*k);discs[i].push(d);add(new T.CylinderGeometry(.135*k,.135*k,.19*k,14,1,true,-PI*.02,PI*1.04),BLACK,x,Y,z+.19*k,PI/2+.05,0)}}
 for(const r of [-1,1]){add(pole(.095,r<0?6.1:3.5),STEEL,r*LEFT,r<0?3.05-.5:1.25,0);add(new T.CylinderGeometry(.17,.19,.34,12),STEEL,r*LEFT,-.02,0);head(r*(LEFT-.02),2.45,.16);add(new T.BoxGeometry(.13,.22,.10),[.62,.42,.02],r*LEFT,1.12,.12)}
 add(bar(.062,7.9),STEEL,-LEFT+3.9,5.62,0,0,PI/2-.018);add(bar(.03,2.3),STEEL,-LEFT+1.05,5.27,0,0,-1.18);head(-1.95,5.42,.14,1.12);head(1.95,5.52,.14,1.12);add(new T.BoxGeometry(.80,.62,.12),BLACK,.92,5.56,.12)
 const body=new T.BufferGeometry();for(const [k,a] of [['position',P],['normal',N],['color',col]])body.setAttribute(k,new T.Float32BufferAttribute(a,3))
 const o=new T.Mesh(body,new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.25,side:T.DoubleSide,envMap:probeMap.texture,envMapIntensity:.6,defines:{STANDARD:''}}));o.castShadow=!PHONE;o.receiveShadow=true
 group=new T.Group;group.add(o)
 lens=discs.map((list,i)=>{const a=[];for(const d of list)a.push(...d.attributes.position.array);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));const n=new T.Mesh(g,new T.MeshBasicMaterial());group.add(n);return n})
 face=document.createElement('canvas');face.width=128;face.height=96;board=new T.CanvasTexture(face);board.colorSpace=T.SRGBColorSpace
 const plate=new T.Mesh(new T.PlaneGeometry(.72,.54),new T.MeshBasicMaterial({map:board}));plate.position.set(.92,5.56,.186);group.add(plate)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));g.setAttribute('tint',new T.BufferAttribute(new Float32Array(16),4));dots=new T.Points(g,Night.glowMat());dots.frustumCulled=false;dots.renderOrder=6
 paint=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:0xcfcfc6,roughness:.5,transparent:true,opacity:.86,envMap:probeMap.texture,envMapIntensity:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,depthWrite:false,defines:{STANDARD:''}}));paint.receiveShadow=true;paint.frustumCulled=false
 S.add(group,paint,dots)}
// put it up beside the road that is loaded now
function place(){
 const a=AT[courseId],P=[],N=[],quad=(d1,d2,x1,x2)=>{const q=[[d1,x1],[d1,x2],[d2,x2],[d1,x1],[d2,x2],[d2,x1]];for(const [d,x] of q){P.push(...p(d,x,.012).toArray());N.push(0,1,0)}}
 group.position.copy(p(a+.6));group.rotation.y=-angle(a)
 quad(a,a+.42,-3.72,3.72);for(let x=-3.7;x<3.5;x+=.98)for(let k=0;k<3;k++)quad(a+1.7+k*1.1,a+2.8+k*1.1,x,x+.5) // the stop line, then the zebra
 const g=paint.geometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
 group.updateMatrixWorld();[[-LEFT+.02,2.45],[LEFT-.02,2.45],[-1.95,5.42],[1.95,5.52]].forEach(([x,y],i)=>{dots.userData[i]=[x,y]});drawnFor=courseId}
function begin(yes){
 on=!!yes;state='green';since=99;done=null;first=true;waited=honked=ran=false
 if(on){if(!group)make();place();aim()}
 if(group)group.visible=paint.visible=dots.visible=on;for(const q of Country.posts)q.r=on?.14:-9}
const stands=()=>AT[courseId]===undefined?[]:[-1,1].map(r=>p(AT[courseId]+.6,r*LEFT))
const aim=()=>{line=circuit?AT[courseId]+L*Math.ceil((s-AT[courseId]-14)/L):AT[courseId]}
const nose=()=>line-s-2.3 // from the front of your car to the line
const turn=to=>{state=to;since=0}
function step(dt){
 if(!on)return
 aim();since+=dt;const key=Math.round(roamed+line),far=nose()
 if(state==='green'){
  if(done!==key&&far<REACH&&far>150){done=key;if(first||Math.random()<.55)turn('amber');first=false}
  if(waited&&since>3.4&&!honked&&v<1){honked=true;if(Jam.list.some(a=>a.d<s&&s-a.d<16&&abs(a.x-w)<1.6))honk()}
  if(since>5)waited=false
 }else if(state==='amber'){if(since>2.4){turn('red');left=0;ran=honked=false;Jam.queue(line)}}
 else{
  if(!left&&(since>24||far<85&&v<2.5))left=7+Math.random()*3
  if(left){left-=dt;if(v<2.5&&far>-4&&far<85)waited=true;if(left<=0){turn('green');left=0;return}}
  if(!ran&&far<-3&&far>-12&&v>2){ran=true;Rules.pop('RED LIGHT','bad');left=Math.min(left||2,2)}}}
// what the other cars see: a car that can still brake stops in front of the line
const closed=(d,speed)=>on&&state!=='green'&&line-d>.4&&line-d>speed*speed/11
const calm4=d=>on&&(state!=='green'||since<14)&&d>line-170&&d<line+24 // here cars may stand side by side
// for automatic gas: how fast you may still be, with a red light or a standing car in front
function limit(){
 if(!on)return Infinity
 let top=Infinity;const see=(gap,speed)=>{if(gap<130)top=Math.min(top,Math.sqrt(speed*speed+2*3.4*Math.max(0,gap)))}
 const far=nose();if(state!=='green'&&far>-1&&(far>v*v/15||left))see(far-1.2,0)
 for(const a of Jam.list)if(a.d>s&&abs(a.x-w)<1.7&&calm4(a.d))see(a.d-a.len/2-s-2.3-2.6,a.v)
 return top}
// one line for the driver
function note(){
 if(!on)return null
 const far=nose()
 if(state!=='green'&&far>-3&&far<230)return left&&waited?{mark:'●',text:'GREEN IN '+Math.ceil(left),kind:'wait'}:{mark:'●',text:'RED LIGHT  '+Math.max(0,Math.round(far/5)*5)+' m',kind:v*v/13>far-6&&v>3?'alert':'wait'}
 if(state==='green'&&waited&&since<2.2)return {mark:'●',text:'GREEN',kind:'go'}
 return null}
function honk(){if(!audio||muted)return;for(const k of [0,.24]){const n=audio.currentTime+k,g=audio.createGain(),f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.055,n+.015);g.gain.setValueAtTime(.055,n+.12);g.gain.exponentialRampToValueAtTime(.001,n+.19);g.connect(f).connect(masterMix);for(const h of [398,497]){const o=audio.createOscillator();o.type='sawtooth';o.frequency.value=h;o.connect(g);o.start(n);o.stop(n+.2)}}}
function draw(){
 if(!on)return
 if(drawnFor!==courseId)place()
 const which=state==='red'?0:state==='amber'?1:2;lens.forEach((o,i)=>o.material.color.setRGB(...(i===which?LIT:OFF)[i]))
 const say=state==='red'&&left?String(Math.ceil(left)):'';if(say!==shown){shown=say;const c=face.getContext('2d');c.fillStyle='#050607';c.fillRect(0,0,128,96);c.font='italic 900 86px Race,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ff3a22';c.fillText(say,62,52);board.needsUpdate=true}
 const a=dots.geometry.attributes,c=LIT[which],near=C.position.distanceTo(group.position);for(let i=0;i<4;i++){const [x,y]=dots.userData[i],k=i>1?1.12:1,q=new V(x,y+(1-which)*.31*k,.34).applyMatrix4(group.matrixWorld);a.position.setXYZ(i,q.x,q.y,q.z);a.tint.setXYZW(i,c[0]*.42,c[1]*.42,c[2]*.42,near<140?.85:1.2)}a.position.needsUpdate=a.tint.needsUpdate=true}
return {stands,begin,step,draw,closed,calm:calm4,limit,note,get on(){return on},get line(){return line},get state(){return state},get left(){return left},force(){done=null;first=true}}
})()
