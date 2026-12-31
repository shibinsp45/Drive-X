// ---- the games played through traffic, each with its own way to win. Numbers are the values of the MODE list. ----
const Rules=(()=>{
const BOOK={
 4:{key:'weave',title:'CLEAN WEAVE',say:'Every car you pass is worth points',points:true},
 5:{key:'crystal',title:'CRYSTAL',say:'Touch nothing, not even the barrier'},
 6:{key:'bomb',title:'BOMB',say:'Never drop below the limit',metres:true,endless:true},
 7:{key:'streak',title:'ONE STREAK',say:'Only your longest streak counts',points:true},
 8:{key:'sprint',title:'SPRINT',say:'1 km from a standstill, through traffic',length:1000},
 9:{key:'breakaway',title:'BREAKAWAY',say:'Get 150 m ahead of everybody',endless:true},
 10:{key:'rally',title:'RALLY',say:'Three cars left before you. Beat their times'}}
const START=[80,60,80,75,110,60,70],FUSE=4,WAIT=6,LEAD=150,LIMIT=180,BESTWAIT='dx5_' // bomb: the first limit on each road in km/h · seconds until it goes off · one streak: seconds without passing anyone · breakaway: metres, seconds
let now=null,points=0,streak=0,run=0,clean=true,side=0,fuse=FUSE,armed=false,idle=0,seen=0,passed=0,over=null,ending=0,record=0,won=false,lead=0,fresh=false,free=false,news=0
const plural=(n,q)=>n+' '+q+(n===1?'':'s'),nf=n=>Math.round(n).toLocaleString('en-US'),dist=()=>roamed+Math.max(0,s),limit=()=>START[courseId]+(courseId===4?10:6)*Math.floor(dist()/1000)
const where=()=>BESTWAIT+[now?now.key:'free',courseId,...(now?[choice]:[])].join('_')
function begin(){
 const m=+$('mode').value;now=(Career.live<0||m===10)&&BOOK[m]||null;free=roam;points=streak=run=passed=idle=lead=side=0;clean=true;fuse=FUSE;armed=false;over=null;ending=0;won=fresh=false;seen=0
 record=0;try{record=+localStorage[where()]||0}catch{}
 finish(null);Jam.begin(now?(now.key==='rally'?0:now.key==='breakaway'?1:2):roam?+$('crowd').value:0);$('pops').innerHTML='';$('tally').hidden=true;Rally.begin();Wild.begin()}
// A car is behind you. gap: how much air was left between the two, in metres
function pass(gap,on){
 if(ending||over)return
 passed++;idle=0;const close=clamp(1-(gap-.18)/1.15,0,1),swap=side&&on!==side;side=on
 if(free){streak++;if(streak>record){record=streak;try{localStorage[where()]=record}catch{}}chime(streak);if(close>.55)pop('CLOSE','near');return}
 if(!now)return
 if(now.key!=='weave'&&now.key!=='streak'){if(close>.55)pop('CLOSE','near');return}
 streak++;let got=(10+v*.36)*(1+close)*(swap?1.2:1)*(now.key==='weave'?1+Math.min(20,streak-1)*.1:1);got=Math.round(got);if(now.key==='weave')points+=got;else{run+=got;points=Math.max(points,run)}
 pop('+'+got+(close>.55?'  CLOSE':swap?'  SWITCH':''),close>.55?'near':'');chime(streak)}
function hit(what){ // a car or the barrier
 if(ending||over)return
 clean=false;run=0;side=0
 if(free){if(streak>2)pop('STREAK LOST','bad');streak=0;return}
 if(!now)return
 if(now.key==='crystal')end('SHATTERED',what==='car'?'You touched another car':'You touched the barrier')
 else if(now.key==='weave'){const was=streak;streak=Math.floor(streak/2);if(was)pop('STREAK HALVED','bad')}
 else if(now.key==='streak'){if(streak)pop('STREAK LOST','bad');streak=0}}
function end(head,why,win=false){over={head,why};won=win;ending=1.25;pop(head,win?'near':'bad')}
function step(dt){
 if(hits!==seen){seen=hits;hit('rail')}
 if(!now)return
 if(ending>0){v*=1-Math.min(.9,dt*(won?.25:1.5));ending-=dt;if(ending<=0){ending=-1;stop(true)}return}
 if(ending<0)return
 if(now.key==='rally'){Rally.step();return}
 if(now.key==='streak'&&streak){idle+=dt;if(idle>WAIT){pop('STREAK OVER','bad');streak=run=0;idle=0}}
 if(now.key==='bomb'){const kmh=v*3.6;if(!armed&&(kmh>=limit()||t>14))armed=true;if(armed){if(kmh<limit()){fuse-=dt;if(fuse<=0)end('BOOM','You dropped below '+limit()+' km/h')}else fuse=Math.min(FUSE,fuse+dt*3)}}
 if(now.key==='breakaway'){const best=Math.max(...rivals.map(a=>a.d));lead=s-best;if(lead>=LEAD)end('GONE',LEAD+' m clear of everybody',true);else if(lead<=-LEAD-60)end('LEFT BEHIND','The leader is out of reach');else if(t>=LIMIT)end(lead>0?'STILL AHEAD':'TIME IS UP',lead>0?'You led after three minutes':'You were not in front after three minutes',lead>0)}}
// ---- what is left when it is over. done: the run came to its end. Returns whether it is a new record. ----
function finish(done){
 fresh=false;if(!now||!done)return false
 if(!over){if(now.key==='weave'&&clean&&passed)points=Math.round(points*1.5);won=now.key==='rally'?ranking()===1:now.key==='crystal'||now.key==='sprint'?true:points>record}
 const mark=now.points?points:now.metres?dist():over&&!won?0:t,better=mark>0&&(!record||(now.points||now.metres?mark>record:mark<record))
 if(better){fresh=true;record=mark;try{localStorage[where()]=mark}catch{}}
 if(now.points||now.metres)won=fresh
 return fresh}
const big=()=>now.points?nf(points):now.metres?(dist()/1000).toFixed(2)+' km':fmt(t)
const head=()=>over?over.head:fresh?'NEW RECORD':now.points?'POINTS':'FINISH'
// one line for the results page
function text(done){
 const best=record?' · RECORD '+(now.points?nf(record):now.metres?(record/1000).toFixed(2)+' KM':fmt(record)):''
 if(!done&&now.key==='rally')return 'RALLY · '+PLACE[ranking()].toUpperCase()+' OF '+field.length+' · '+fmt(t)+best
 if(!done)return now.title+' · '+(now.points?nf(points)+' POINTS':now.metres?(dist()/1000).toFixed(2)+' KM':fmt(t))+best
 if(now.key==='rally')return ['RALLY',PLACE[ranking()]+' of '+field.length,fmt(t)].join(' · ').toUpperCase()+(fresh?' • NEW RECORD':best)
 return [now.title,over&&over.why.toUpperCase(),now.points?nf(points)+' POINTS':now.metres?(dist()/1000).toFixed(2)+' KM':fmt(t),now.key==='weave'&&(clean&&passed?'NO TOUCH ×1.5':''),plural(passed,'car')+' passed'].filter(Boolean).join(' · ').toUpperCase()+(fresh?' • NEW RECORD':best)}
// ---- on the screen ----
function chime(n){if(!audio||muted)return;const o=audio.createOscillator(),g=audio.createGain(),q=audio.currentTime;o.type='sine';o.frequency.value=520*2**(Math.min(12,n-1)/12);g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(.13,q+.006);g.gain.exponentialRampToValueAtTime(.001,q+.2);o.connect(g).connect(masterMix);o.start(q);o.stop(q+.22)}
function pop(text,kind=''){const box=$('pops');while(box.children.length>2)box.firstChild.remove();const b=document.createElement('b');b.className=kind;b.textContent=text;box.append(b);setTimeout(()=>b.remove(),1150)}
let html=''
function show(){
 Rally.show();const box=$('tally'),live=!garage&&now?.key!=='rally'&&(now||free&&Jam.on)&&!(countdown>0);box.hidden=!live;if(!live)return
 let a='',b='',bar=-1,bad=false
 if(free){a=String(streak);b='PASSED IN A ROW'+(record?' · RECORD '+record:'')}
 else if(now.key==='weave'){a=nf(points);b='×'+(1+Math.min(20,Math.max(0,streak-1))*.1).toFixed(1)+(record?' · RECORD '+nf(record):'')}
 else if(now.key==='streak'){a=nf(run);b=plural(streak,'car').toUpperCase()+' · BEST '+nf(points);bar=streak?1-idle/WAIT:-1;bad=streak&&idle>WAIT-2}
 else if(now.key==='bomb'){a=limit()+' km/h';b=armed?(v*3.6<limit()?'FASTER! '+Math.max(0,fuse).toFixed(1)+' S':'KEEP ABOVE'):'REACH THIS SPEED';bar=armed?fuse/FUSE:-1;bad=armed&&v*3.6<limit()}
 else if(now.key==='breakaway'){a=(lead>=0?'+':'−')+Math.abs(Math.round(lead))+' m';b=(lead>=0?'GOAL +'+LEAD+' M':'TO THE LEADER')+' · '+fmt(Math.max(0,LIMIT-t)).slice(0,5);bar=Math.max(0,lead/LEAD)}
 else{const left=Math.max(0,finishAt()-s);a=left>=1000?(left/1000).toFixed(1)+' km':Math.ceil(left/10)*10+' m';b='TO GO'+(record?' · RECORD '+fmt(record):'')}
 const next='<b>'+a+'</b><span>'+b+'</span>'+(bar>=0?'<i><u style="transform:scaleX('+clamp(bar,0,1).toFixed(2)+')"></u></i>':'');if(next!==html){html=next;box.innerHTML=next}box.classList.toggle('bad',!!bad)
 $('alarm').style.opacity=bad&&now?.key==='bomb'?.35+.65*(1-fuse/FUSE):0}
return {pop,BOOK,begin,pass,hit,step,finish,text,head,big,show,get on(){return now},get endless(){return !!now?.endless},get length(){return now?.length||0},get won(){return won},get over(){return over},get clock(){return !now||['crystal','sprint','rally'].includes(now.key)}}
})()
