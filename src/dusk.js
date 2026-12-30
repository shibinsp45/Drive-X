// ---- from day to night: in Free drive the afternoon may run out by itself. The sun goes down behind the hills, the sky turns, lamps and headlights come on, and the stars are out about three minutes later. ----
const Dusk=(()=>{
const TAKES=190,FROM=16.4,TO=21.6 // seconds of driving from afternoon to night · the time of day at both ends
const step=Roads.step,ember=new T.Color(1,.50,.21),haze=new T.Color().setRGB(.86,.60,.62),rose=new T.Color().setRGB(.50,.36,.36),tint=new T.Color
let on=false,u=0
// k: how much of the night is there · red: how red the evening is · low: how far the sun has gone down · lamps: from off to on
const now={k:0,red:0,low:0,lamps:0,sun:1,moon:0}
function set(x){
 u=clamp(x,0,1);now.red=step(.10,.46,u);now.k=step(.50,.94,u);now.low=step(.04,.60,u);now.lamps=step(.50,.53,u)-.5*step(.505,.51,u)+.5*step(.515,.52,u);now.sun=1-step(.52,.68,u);now.moon=step(.72,.97,u)
 Night.blend(now);Scenery.dusk(courseId,now);Cave.sky(courseId,now.k,now.red)}
// yes: this run goes through the evening · dark: it is night all along, on a road that may still have the light of an evening
function begin(yes,dark){on=yes;if(on){Scenery.pair(courseId);set(0);return}
 if(dark){Scenery.dusk(courseId,{k:1,red:0,low:0,sun:0,moon:1});Cave.sky(courseId,1,0)}Scenery.pair(-1)}
function frame(dt){if(!on||garage)return;if(state===1&&u<1&&dt>0)set(u+dt/TAKES)}
// The one light that throws shadows is first the sun, then the moon. It changes places while neither shines.
function light(sun,heaven){
 if(!on)return
 const day=sun.color.clone(),power=sun.intensity,moon=now.sun<=0,at=sun.position.clone().sub(sun.target.position)
 if(moon){sun.color.copy(Night.MOON);sun.intensity=Night.moonlight()[0]*now.moon}
 else{sun.color.copy(day).lerp(ember,now.red);sun.intensity=power*(1-.12*now.red)*now.sun;at.y+=(7.5-at.y)*now.low;sun.position.copy(sun.target.position).add(at)}
 const glow=heaven.intensity;heaven.color.lerp(haze,now.red*.8).lerp(Night.SKY,now.k);heaven.groundColor.lerp(rose,now.red*.8).lerp(Night.SOIL,now.k);heaven.intensity=T.MathUtils.lerp(glow*(1-.42*now.red),Night.moonlight()[1],now.k)}
return {begin,frame,light,set,now,get on(){return on},get at(){return u},get hour(){return on?FROM+(TO-FROM)*u:Night.on?22.7:courseId===2?18.4:courseId===5?15.3:11.2}}
})()
