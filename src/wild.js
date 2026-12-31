// ---- off the road: the car may leave the road and drive over the land, up the hills, between the trees and over the frozen lake.
// The car keeps its two numbers (s along the road, w beside it) wherever it goes: they are the nearest place of the road and the distance to it.
// So everything that follows the road goes on working, and there is always a way back. ----
const Wild=(()=>{
const {step}=Roads,{sin,cos,abs,min,max,floor,hypot,atan2}=Math,LOW=-54,FAR=330
let open=false,loose=false,up=0,fall=0,tilt=0,left=null,look=0,back=0,stuck=0,turnMap=0,wet=0
// ---- where is the nearest road? Newton's way, from a place that is already close ----
const seat={s:0,d:0,off:0},end=()=>L+260,lap=m=>circuit?floor(m/L)*L:0 // on a round the metres go on counting, the place repeats
const bend=m=>(angle(m+1.5)-angle(m-1.5))/3
function find(x,z,m){
 const from=lap(m);m-=from
 for(let i=0;i<9;i++){m=clamp(m,LOW,end());const n=floor(m),f=m-n,A=points[n],B=points[n+1],a=angle(m),dx=x-A.x-(B.x-A.x)*f,dz=z-A.z-(B.z-A.z)*f,along=dx*sin(a)-dz*cos(a),d=dx*cos(a)+dz*sin(a)
  seat.s=m;seat.d=d;seat.off=along;const go=along/max(.22,1-d*bend(m));if(abs(go)<2e-4)break;m+=clamp(go,-24,24)}
 seat.s+=from;return seat}
// the road that is nearest by the map of the land: another part of it can be closer than the one the car came from
function nearest(x,z,from){
 const F=Scenery.ground(),i=clamp(Math.round((x-F.x0)/F.CELL),0,F.nx-1),j=clamp(Math.round((z-F.z0)/F.CELL),0,F.nz-1),a={...find(x,z,from)};let near=F.M[j*F.nx+i]+lap(from);if(circuit)near+=near-from>L/2?-L:from-near>L/2?L:0;const b=find(x,z,near);return abs(b.off)<.1&&(abs(a.off)>.1||abs(b.d)<abs(a.d)-3)?b:Object.assign(seat,a)}
// ---- the land: exactly the surface that is drawn, triangle by triangle ----
function field(x,z){
 const {H,nx,nz,x0,z0,CELL}=Scenery.ground(),u=clamp((x-x0)/CELL,0,nx-1.001),v=clamp((z-z0)/CELL,0,nz-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*nx+i,a=H[k],b=H[k+1],c=H[k+nx],d=H[k+nx+1];return f>g?a+(b-a)*f+(d-b)*g:a+(c-a)*g+(d-c)*f}
// small waves of the ground, only away from the road; the carpet around the car shows them
const rough=()=>courseId===5?.42:.30
// how much of them there is here: none beside the road, on the ice and in the water
const bumpy=(x,z,m,d)=>{const k=step(9,16,abs(d));return k?k*(courseId===5?step(5,-3,Frost.inLake(d,m)):1-step(0,.25,flood(m,d))):0}
// the streams of the forest trail
const flood=(m,d)=>courseId===6&&abs(d)<47?Trail.water(m,d):0
const lumps=(x,z)=>.05+rough()*Frost.kit.fbm(x/(courseId===5?11:7.5),z/(courseId===5?11:7.5),2)
function land(x,z,m,d){
 const T=Turf(),low=field(x,z);let h=abs(d)<47.5?max(low,T.strip(m,d)):low;const k=bumpy(x,z,m,d);if(k)h+=k*lumps(x,z);const ice=T.ice?.(d,m)??-1
 return ice>0?max(h,T.LAKE.y-.02):h}
// what a wheel stands on: the ruts of the road, then the land beside it
function under(x,z,m,d){
 const T=Turf(),k=step(T.HW+.15,T.HW+2.2,abs(d)),q=k<1?height(m)+T.surf(d,m):0;return k?q*(1-k)+land(x,z,m,d)*k:q}
// ---- the car on it ----
const X=new V,DX=1.32,DZ=.8
function feel(){
 X.copy(p(s,w));const a=angle(s)+yaw,fx=sin(a),fz=-cos(a),q=1/max(.3,1-w*bend(s)),cy=cos(yaw),sy=sin(yaw),at=(f,r)=>under(X.x+fx*f-fz*r,X.z+fz*f+fx*r,s+(f*cy-r*sy)*q,w+f*sy+r*cy)
 const A=at(DX,-DZ),B=at(DX,DZ),C=at(-DX,-DZ),D=at(-DX,DZ);fall=(A+B-C-D)/(4*DX);tilt=(B+D-A-C)/(4*DZ);up=(A+B+C+D)/4-height(s);wheel_=at}
let wheel_=null
// Does the car leave the road now, or is it back on it? Called before every small step.
function check(){
 if(!open)return false
 const wide=room(),tight=Country.shut(s);if(!loose){if((tight||abs(w)<=wide)&&abs(yaw)<1.25)return false;loose=true;left={s,way:0,at:t};feel();Ride.shift(-up);return true}
 if(abs(w)<wide+(tight?.5:-.35)&&abs(up)<1.5&&abs(turnBy(yaw,0))<.8&&s<finishAt()+1){if(tight)w=clamp(w,.1-wide,wide-.1);const y=turnBy(yaw,0);camAngle+=y-yaw;yaw=y;loose=false;Ride.shift(up);up=fall=tilt=0;home()}
 return loose}
// Back on the road. Who has cut a corner of a timed road pays for it. Beside the road the car is slower anyway, so in a race among others nothing is needed.
function home(){
 if(!left)return;const won=s-left.s-left.way*1.06-14;left=null;if(roam||raceMode&&!Rally.on||won<=0)return
 const fine=max(1,Math.round(won/18));t+=fine;Rules.pop('SHORT CUT +'+fine+' S','bad')}
const dip=()=>{back=1;lastProbe=-999;lastGuide=-1000}
// ---- one small step: so many metres along the road's direction, so many to the side, and a turn ----
function go(df,dw,turn){
 const a=angle(s),was=s,f=hypot(df,dw);let x=X.x+sin(a)*df+cos(a)*dw,z=X.z-cos(a)*df+sin(a)*dw
 const steep=hypot(fall,tilt);if(steep>.72){const h=a+yaw,k=min(.03,(steep-.72)*.10)/steep,gx=sin(h)*fall+cos(h)*tilt,gz=-cos(h)*fall+sin(h)*tilt;x-=gx*k;z-=gz*k} // too steep to hold: it slides down
 const hit=touch(x,z,a+yaw);if(hit){x+=hit.x;z+=hit.z}
 let q=find(x,z,s+df);if(++look>24||abs(q.off)>.05){look=0;q=nearest(x,z,s+df)}
 if(abs(q.off)>.3||abs(q.d)>FAR){v*=.9;if(abs(q.d)>FAR||!circuit&&(q.s<=LOW+1||q.s>=end()-1))give();return}
 s=q.s;w=q.d;yaw+=turn+a-angle(s);if(Country.shut(s)&&abs(w)>room()&&abs(w)<room()+1.2){w=Math.sign(w)*room();v*=.96} // against the traffic over a bridge: the rails hold
 if(left)left.way+=f
 if(!roam&&s>finishAt()-.6&&abs(w)>room()+9)s=min(s,finishAt()+200)
 feel();if(Country.lost(s,w,height(s)+up))give()}
// ---- what stands in the way: trunks, rocks and houses, in squares of ten metres ----
let grid=new Map(),count=0
const cell=(x,z)=>Math.floor(x/10)*7919+Math.floor(z/10)
function clear(){grid=new Map();waiting.clear();count=0;lying=[];open=loose=false;up=fall=tilt=0;left=null}
const waiting=new Map(),wait=q=>{const l=waiting.get(q.list);l?l.push(q):waiting.set(q.list,[q]);return q}
function add(q,R){count++;for(let i=Math.floor((q.x-R)/10);i<=Math.floor((q.x+R)/10);i++)for(let j=Math.floor((q.z-R)/10);j<=Math.floor((q.z+R)/10);j++){const k=i*7919+j,l=grid.get(k);l?l.push(q):grid.set(k,[q])}return q}
// a round thing: its middle, its radius, what it is made of
const solid=(x,z,r,kind='wood')=>add({x,z,r,kind},r+1)
// a tree of the woods farther away: number i of a list of pictures, of this kind
const far=(x,z,r,list,tree)=>wait(add({x,z,r,kind:'wood',list,i:list.length-1,tree,pic:null},r+1))
// a house: half its width and half its length, turned like its boxes
const house=(x,z,hx,hz,turn)=>add({x,z,r:0,hx,hz,c:cos(turn),s:sin(turn),kind:'stone'},hypot(hx,hz)+1)
// Something thin that falls over when the car runs into it: a marker pole, a sign, a piece of fence. It is made of the boxes from..to of a list that is drawn as one mesh later.
const frail=(x,y,z,r,list,from)=>wait(add({x,y,z,r,list,from,to:list.length,kind:'thin',o:null,k:0},r+1))
function raised(list,o){for(const q of waiting.get(list)||[]){if(q.kind==='thin')q.o=o;else q.pic=o;q.list=null}waiting.delete(list)}
let lying=[];const M=new T.Matrix4,M2=new T.Matrix4,axis=new V
function lay(q){for(let i=q.from;i<q.to;i++){M.makeRotationAxis(axis.set(q.ax,0,q.az),1.50*q.k).setPosition(0,0,0);M2.copy(q.was[i-q.from]);M2.elements[12]-=q.x;M2.elements[13]-=q.y;M2.elements[14]-=q.z;M2.premultiply(M);M2.elements[12]+=q.x;M2.elements[13]+=q.y;M2.elements[14]+=q.z;q.o.setMatrixAt(i,M2)}q.o.instanceMatrix.needsUpdate=true}
function topple(q,fx,fz){if(q.k||!q.o)return;q.k=.01;q.speed=1.5+v*.35;q.ax=fz;q.az=-fx;q.was=[];for(let i=q.from;i<q.to;i++){q.o.getMatrixAt(i,M);q.was.push(M.clone())}lying.push(q);v*=.975;jolt=min(1,jolt+.10);buzz(14);Impact.snap(clamp(v/18,.25,1))}
function falling(dt){for(const q of lying)if(q.k<1){q.speed+=dt*14*q.k;q.k=min(1,q.k+q.speed*dt);lay(q)}}
function upright(){for(const q of lying){q.k=0;if(q.o?.parent)lay(q)}lying=[]}
const push={x:0,z:0}
function touch(x,z,a){
 const fx=sin(a),fz=-cos(a),x0=x,z0=z;let any=null;for(const f of [1.35,-1.35,0]){const cx=x+fx*f,cz=z+fz*f,l=grid.get(cell(cx,cz));if(!l)continue
  for(const q of l){let nx=cx-q.x,nz=cz-q.z,deep;if(abs(nx)>14||abs(nz)>14)continue
   if(q.hx){const lx=nx*q.c-nz*q.s,lz=nx*q.s+nz*q.c;let ex=lx-clamp(lx,-q.hx,q.hx),ez=lz-clamp(lz,-q.hz,q.hz),d=hypot(ex,ez);if(d>.92)continue;if(d<.001){const a=q.hx-abs(lx),b=q.hz-abs(lz);d=-min(a,b);ex=a<b?Math.sign(lx)||1:0;ez=a<b?0:Math.sign(lz)||1}else{ex/=d;ez/=d}deep=.92-d;nx=ex*q.c+ez*q.s;nz=-ex*q.s+ez*q.c}
   else{const d=max(.01,hypot(nx,nz));deep=q.r+.92-d;if(deep<=0)continue;if(q.kind==='thin'){topple(q,reverse?-fx:fx,reverse?-fz:fz);continue}nx/=d;nz/=d}
   const side=nx*cos(a)+nz*sin(a),ahead=nx*fx+nz*fz,into=-(v*(reverse?-1:1)*ahead+lateral*side)
   any=push;x+=nx*deep;z+=nz*deep
   if(into>1){v=max(0,v-into*(abs(ahead)*.92+.1));lateral+=side*into*.25;spin+=side*(f>0?1:-1)*min(2.2,into*.10);if(t>hitUntil){hitUntil=t+.5;hits++;jolt=min(1,jolt+into*.05+.08);buzz(35);Impact.knock(abs(ahead)>.6?0:side>0?-1:1,into,q.kind)}}else if(into>0)v=max(0,v-into*abs(ahead))}}
 if(any){push.x=x-x0;push.z=z-z0}return any}
// ---- how it drives: soft ground holds the wheels back, grass and snow let them slide ----
const deepAt=()=>{const T=Turf(),k=step(T.HW-.6,T.HW+1.4,abs(w));return k*(courseId===5?.72*(1-iced()):.56)}
const iced=()=>courseId===5?step(-2,4,Frost.inLake(w,s)):0
const grip=()=>{const c=(cars[choice].snow||.6)*mods.snow,k=step(room()-.5,room()+2,abs(w));return courseId===5?min(1,c)*(1-.40*iced())*(1-.12*k):courseId<5?1+(min(1,c*1.22)*(1-.35*pool())-1)*step(HARD,HARD+1,abs(w)):min(1.02,c*1.04)*(1-.10*k)*(1-.25*pool())}
const HARD=5.3 // so far the asphalt of the village roads reaches
const pool=()=>courseId===6?flood(s,w):Country.on&&loose?step(Country.level+.12,Country.level-.75,height(s)+up):0 // a stream, or the edge of the lake
const drag=()=>deepAt()+pool()*.8
// hard steering at speed brings the tail round
const slides=turn=>v>(courseId===5?14:19)&&abs(turn)>.75&&abs(steer)>.6
// ---- the way back. A tap, the key R, or by itself where the land ends. ----
function give(){if(!open||!loose||garage)return
 const m=left?min(s,left.s+left.way+4):s;s=circuit?m:clamp(m,0,roam?L-6:finishAt()-4);w=0;yaw=0;v=min(v,7);lateral=spin=0;reverse=false;loose=false;up=fall=tilt=0;left=null;camAngle=angle(s);Drift.reset();Ride.reset();Swing.reset();stuck=0;dip()}
// the car has been put somewhere else
function reset(){loose=false;up=fall=tilt=0;left=null;stuck=0;X.copy(p(s,w))}
const metres=()=>max(0,abs(w)-room())
let word='',face='',way=0
function show(dt){
 back=max(0,back-dt*1.7);falling(dt)
 const box=$('road'),on=open&&loose&&state===1&&!garage&&!(countdown>0)&&(metres()>2.5||abs(turnBy(yaw,0))>2);box.hidden=!on;turnMap+=((loose?turnBy(yaw,0):0)-turnMap)*(1-Math.exp(-dt*6));if(!on){stuck=0;return}
 stuck=v<1.2?stuck+dt:max(0,stuck-dt*3);const m=metres(),aim=p(clamp(s+clamp(m*.7,12,70),LOW,finishAt()===Infinity?L+90:finishAt()),0),a=angle(s)+yaw,dx=aim.x-X.x,dz=aim.z-X.z,turn=turnBy(atan2(dx,-dz)-a,0),lost=stuck>2.2||m>FAR-75;way=turn
 const say=lost?'BACK TO THE ROAD':'ROAD '+(m>95?Math.round(m/10)*10:Math.max(5,Math.round(m/5)*5))+' m';if(say!==word){word=say;$('roadSay').textContent=say;box.classList.toggle('lost',lost)}
 const f='rotate('+Math.round(turn*57.3/3)*3+'deg)';if(f!==face)$('roadWay').style.transform=face=f}
// The camera stays above the hill behind the car. Leaves between it and the car give way (night.js), and before a wall or a big rock it comes closer.
let pull=1,gap=0
const wall=(x,z)=>{for(const q of grid.get(cell(x,z))||[]){if(q.hx>1.5&&q.hz>1.5){const nx=x-q.x,nz=z-q.z;if(abs(nx*q.c-nz*q.s)<q.hx+.3&&abs(nx*q.s+nz*q.c)<q.hz+.3)return true}else if(!q.hx&&q.r>1.1&&hypot(x-q.x,z-q.z)<q.r+.2)return true}return false}
function clearOf(c,frame,outside){
 const see=Night.see,on=open&&loose&&outside;gap+=((on?3.1:0)-gap)*(1-Math.exp(-frame*5));see.set(car.position.x,car.position.y,car.position.z,gap)
 if(!on){pull=1;return}
 const ax=car.position.x,az=car.position.z,dx=c.x-ax,dz=c.z-az;let free=1;for(let k=.36;k<=1;k+=.08)if(wall(ax+dx*k,az+dz*k)){free=max(.4,k-.08);break}
 pull=min(free,pull+frame*.7);if(pull<1){c.x=ax+dx*pull;c.z=az+dz*pull;c.y+=(1-pull)*.5}
 const q=find(c.x,c.z,s),h=under(c.x,c.z,q.s,q.d)+.62;if(c.y<h)c.y=h}
function begin(){upright();open=courseId>4||Country.on;loose=false;up=fall=tilt=0;left=null;back=stuck=turnMap=0;look=0;word='';$('road').hidden=true;if(open)X.copy(p(s,w))}
$('road').onclick=()=>give()
return {begin,reset,check,go,find,nearest,land,under,bumpy,solid,house,frail,far,raised,clear,give,show,clearOf,grip,drag,slides,feel,lumps,field,get wheels(){return wheel_},get dark(){return min(1,back)},get way(){return way},get open(){return open},get free(){return open&&!Country.shut(s)},flood,get loose(){return loose},get up(){return up},get fall(){return fall},get tilt(){return tilt},get turn(){return turnMap},get count(){return count},get X(){return X},get grid(){return grid},metres,iced,pool}
})()
// the place of the own car, so many metres above the ground it stands on
const here=(h=0)=>p(s,w,h+Wild.up)
