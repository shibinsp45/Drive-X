// ---- 360° view: only the car on the screen, to look at from every side. A tap on the car in the garage opens it; there is a button there and in the pause menu too. ----
const Round=(()=>{
let on=false,zoom=1,turning=false,tap=null,keep=null,from=null,base=1,first=1,then=0
const spots=new Map(),gap=()=>{const [a,b]=[...spots.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
const quiet=()=>$('entry').hidden&&!document.querySelector('dialog[open]')&&!cabinPreview&&!Door.on&&!draft&&!waitingRoute
function open(){
 if(on||!ready||!(garage?quiet():state===2))return
 on=true;keep={view,orbit,elev};from=document.activeElement;zoom=1;turning=!calm.matches;then=0;spots.clear();drag=null
 view=4;if(!garage){orbit=-2.5;elev=.2;$('menu').close()}
 $('roundCar').textContent=cars[choice].name;$('shop').inert=true;document.body.classList.add('around');$('round').hidden=false;dirty=true;lastGarage=-99;$('roundShut').focus({preventScroll:true})}
function shut(){
 if(!on)return
 on=false;zoom=1;({view,orbit,elev}=keep);spots.clear();drag=null;$('round').hidden=true;$('shop').inert=false;document.body.classList.remove('around');dirty=true;lastGarage=-99
 if(!garage)$('menu').showModal();(from?.isConnected?from:$('roundOpen')).focus?.({preventScroll:true})}
function down(e){
 if(!on){tap=garage&&quiet()?{id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp}:null;return}
 turning=false;if(e.isPrimary)spots.clear();if(spots.size<2){spots.set(e.pointerId,[e.clientX,e.clientY]);if(spots.size===2){base=Math.max(gap(),40);first=zoom}}}
// true: two fingers are zooming, so the car does not turn
function move(e){const q=on&&spots.get(e.pointerId);if(!q)return false;q[0]=e.clientX;q[1]=e.clientY;if(spots.size<2)return false;size(first*base/Math.max(gap(),20));return true}
function up(e,dropped){
 spots.delete(e.pointerId);const q=tap;tap=null
 if(q&&!dropped&&!on&&q.id===e.pointerId&&e.timeStamp-q.at<400&&Math.hypot(e.clientX-q.x,e.clientY-q.y)<9)open()}
function size(x){zoom=clamp(x,.6,1.35);dirty=true;lastGarage=-99}
function turn(x,y){turning=false;orbit+=x;elev=clamp(elev+y,.03,1.12);dirty=true}
function key(e){
 const k=e.code,act={Escape:shut,ArrowLeft:()=>turn(-.12,0),ArrowRight:()=>turn(.12,0),ArrowUp:()=>turn(0,.08),ArrowDown:()=>turn(0,-.08),Equal:()=>size(zoom*.92),NumpadAdd:()=>size(zoom*.92),Minus:()=>size(zoom/.92),NumpadSubtract:()=>size(zoom/.92)}[k]
 if(act){e.preventDefault();act()}}
// Until somebody takes hold of it the car turns slowly by itself
function frame(now){if(on&&turning&&!drag&&then){orbit-=Math.min(.05,(now-then)/1000)*.38;dirty=true}then=now}
R.domElement.addEventListener('wheel',e=>{if(on){e.preventDefault();turning=false;size(zoom*Math.exp(clamp(e.deltaY,-120,120)*.0012))}},{passive:false})
$('roundShut').onclick=shut;$('roundOpen').onclick=$('roundPause').onclick=open
return {open,shut,down,move,up,key,frame,get on(){return on},get zoom(){return zoom}}
})()
