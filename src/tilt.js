// ---- phones: the car accelerates by itself and the driver leans the phone to steer. Both can be switched off under Controls. ----
const TOUCH=matchMedia('(pointer:coarse)').matches
document.body.classList.toggle('touch',TOUCH)
const Tilt=(()=>{
// iPhones and iPads give out the sensor only after the driver said yes, and they may be asked only from a tap
const needs=typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'
const DEAD=1.6,FULL=22 // degrees: up to here nothing happens · from here on the wheel is turned all the way
let lean=0,felt=false,asking=null
// How far the picture is turned against the phone: the phone's own turn, and the quarter turn the outer page gives a phone held upright
function turned(){let a=0;try{a=screen.orientation?.angle??parent.orientation??0;const t=frameElement?.style.transform||'';a+=t.includes('rotate(90')?90:t.includes('rotate(-90')?270:0}catch{}return a*PI/180}
function feel(e){
 if(e.beta==null||e.gamma==null)return
 const b=e.beta*PI/180,g=e.gamma*PI/180,a=turned()
 // where "up" lies along the lower edge of the picture; it does not matter whether the phone is held upright or almost flat
 const side=-cos(b)*sin(g)*cos(a)-sin(b)*sin(a)
 lean+=(-Math.asin(clamp(side,-1,1))*180/PI-lean)*(felt?.55:1)
 if(!felt){felt=true;padLayout()}}
function watch(){for(const o of new Set([window,parent]))try{o.removeEventListener('deviceorientation',feel);o.addEventListener('deviceorientation',feel)}catch{}}
const want=()=>TOUCH&&(draft||prefs).steering==='tilt'
function turn(){if(!want()||!felt)return 0
 const x=clamp((abs(lean)-DEAD)/(FULL*100/((draft||prefs).tilt||100)-DEAD),0,1);return Math.sign(lean)*x**1.2}
// resolves to true when the phone lets us feel it lean
function request(){return asking??=DeviceOrientationEvent.requestPermission().catch(()=>'denied').then(async r=>{
 if(r==='granted'){watch();for(let n=0;n<20&&!felt;n++)await new Promise(f=>setTimeout(f,50))}
 const ok=r==='granted'&&felt;if(!ok){prefs.steering='arrows';savePads();padLayout()}
 asking=null;return ok})}
// Before the first drive: one card says how it works, with the button that lets an iPhone ask. True: the race waits for the answer.
let go=null
function before(next){
 if(!want())return false
 const seen=Save.get('tiltSeen',false)
 if(needs&&!felt&&seen){request();return false}
 if(seen||!needs&&!felt)return false
 go=next;const ask=needs&&!felt
 $('tiltTitle').innerHTML='TILT TO <em>STEER</em>'
 $('tiltText').textContent='Gas is automatic. Touch the road in a bend to drift.'+(ask?' Tap Allow when asked.':'')
 $('tiltYes').textContent=ask?'ALLOW TILT ❯':'START ❯';$('tiltNo').hidden=false;$('tiltCard').showModal();requestAnimationFrame(show);return true}
function show(){if(!$('tiltCard').open)return;$('tiltPhone').classList.toggle('live',felt);if(felt)$('tiltPhone').style.transform='rotate('+clamp(lean,-50,50).toFixed(1)+'deg)';requestAnimationFrame(show)}
function leave(){$('tiltCard').close();Save.set('tiltSeen',true);const f=go;go=null;f?.()}
function bind(){
 $('tiltYes').onclick=()=>{
  if(!audio&&window.AudioContext)initSound();audio?.resume() // the tap that starts the sound
  if(!want()||felt||!needs){leave();return}
  $('tiltYes').disabled=true
  request().then(ok=>{$('tiltYes').disabled=false;if(ok){leave();return}
   $('tiltTitle').innerHTML='ARROWS <em>IT IS</em>';$('tiltText').textContent='No tilt on this phone. Gas stays automatic.'
   $('tiltYes').textContent='START ❯';$('tiltNo').hidden=true})}
 $('tiltNo').onclick=()=>{prefs.steering='arrows';savePads();padLayout();leave()}}
if(TOUCH)watch() // Android answers at once; an iPhone stays silent until its driver has said yes
return {before,request,turn,bind,want,watch,needs,get felt(){return felt},get on(){return want()&&felt},get lean(){return lean},get asking(){return asking}}
})()
// ---- gas and brake, whoever presses them ----
const autoGas=()=>TOUCH&&(draft||prefs).auto!==false
// The speed that still holds the road in the sharpest bend of the next three seconds; braver in the harder races
function bendSpeed(){let c=.0015;for(const q of [0,.4,.9,1.5,2.2,3]){const d=s+v*q;c=Math.max(c,abs(angle(d+6)-angle(d))/6)}return Math.sqrt((raceMode?[9.2,9.8,10.4,10.8][tier]:9.4)*mods.grip/c)}
const PACE=[1,.99,.94,.92] // rivals drive a little slower against automatic gas: src/tilt-levels.mjs shows that every level can then be won
function pedals(){
 const gas=K.KeyW||K.ArrowUp||0,brake=K.KeyS||K.ArrowDown||0
 if(!autoGas()||gas||brake)return [gas,brake]
 if(reverse)return [1,0]
 if(driftDir)return [1,0]
 const wait=Signal.limit(),bend=bendSpeed(),top=Math.max(.01,Math.min(bend,wait)) // too fast for the bend ahead: off the gas, then gently on the brake
 if(top<.6&&v<.5)return [0,0] // standing at a red light or behind another car
 return [+(v<top-(wait<bend?1.2:0)),clamp((v/top-1.04)*6,0,.8)]}
// The screen must not go dark while nobody touches it
let awake=null
async function stayAwake(yes){try{if(yes){if(!awake||awake.released)awake=await navigator.wakeLock?.request('screen')}else{await awake?.release();awake=null}}catch{}}
