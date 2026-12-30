// ---- steering by thumb: a wheel that follows the finger, or a slider whose middle is wherever the thumb lands ----
const WAYS={tilt:['Tilt','Lean the phone to steer','<rect x="5" y="9" width="22" height="13" rx="3" transform="rotate(-16 16 15.500)"/><path d="M3 24a14 14 0 0 0 5 4M29 7a14 14 0 0 0-5-4"/>'],
 wheel:['Wheel','Turn the wheel with your thumb','<path d="M9.500 26.200a12 12 0 1 1 13 0z"/><circle cx="16" cy="16" r="3"/><path d="M4.300 15.500l8.700.300M27.700 15.500l-8.700.300M16 19v8"/>'],
 slider:['Slider','Put your thumb down anywhere on it and slide','<rect x="2.500" y="9.500" width="27" height="13" rx="6.500"/><circle cx="19.500" cy="16" r="3.600" fill="currentColor"/>'],
 arrows:['Arrows','Hold an arrow to steer','<path d="M11.500 8L4 16l7.500 8M20.500 8L28 16l-7.500 8"/>']}
const wayTiles=(box,pick)=>{box.innerHTML=Object.entries(WAYS).map(([k,[name,,art]])=>'<button type=button data-steer='+k+' aria-label="Steer with '+(k==='arrows'?'arrows':k==='tilt'?'tilt':'the '+k)+'" title="'+name+'"><svg viewBox="0 0 32 32" fill=none stroke=currentColor stroke-width=2.300 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+art+'</svg><span>'+name+'</span></button>').join('')
 for(const b of box.children)b.onclick=()=>pick(b.dataset.steer)}
const Thumb=(()=>{
const LOCK=1.4 // radians, 80°: from here on the wheels are turned all the way
let id=null,node=null,value=0,last=0,from=0,shown=null // value: -1 left to 1 right
const way=()=>(draft||prefs).steering,on=()=>TOUCH&&(way()==='wheel'||way()==='slider')
const gain=()=>prefs.steer/100
const travel=()=>{const r=node.getBoundingClientRect();return (r.width-r.height)/2} // how far the knob can go to each side
function spot(e){const r=node.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return [Math.atan2(y,x),Math.hypot(x,y)/r.width]}
function down(e,b){if(id!==null)return;id=e.pointerId;node=b;b.classList.add('held');buzz(6);if(b.dataset.k==='Wheel')last=spot(e)[0];else from=e.clientX-value*travel()/gain()}
function move(e){
 if(node.dataset.k==='Wheel'){const [a,far]=spot(e);if(far>.09)value+=Math.atan2(Math.sin(a-last),Math.cos(a-last))/LOCK*gain();last=a} // right at the hub the angle means nothing
 else{const x=(e.clientX-from)/travel()*gain();value=x;if(abs(x)>1)from=e.clientX-Math.sign(x)*travel()/gain()} // past the end the middle comes along, so turning back works at once
 value=clamp(value,-1,1)}
function up(){id=null;node?.classList.remove('held')}
function drop(){up();value=0;paint()}
function paint(){
 if(shown===value)return;shown=value
 const w=$('drivePad').querySelector('[data-k=Wheel]'),r=$('drivePad').querySelector('[data-k=Slider]')
 w.firstElementChild.style.transform='rotate('+(value*LOCK*180/PI).toFixed(1)+'deg)'
 r.style.setProperty('--at',value.toFixed(3))}
// let go, and it springs back to the middle
function frame(dt){if(id===null&&value){value*=Math.exp(-dt*12);if(abs(value)<.008)value=0}paint()}
return {down,move,up,drop,frame,get id(){return id},get on(){return on()},turn:()=>on()?Math.sign(value)*abs(value)**1.25:0}
})()
