// ---- the rally: three cars leave before you, one every eight seconds. The best time wins, not the first car home. The co-driver calls the next bends, jumps and ice. ----
const Rally=(()=>{
const EVERY=8,SPLITS=[.25,.5,.75],box=$('notes');let on=false,notes=[],at=0,split=0,html='',told=-1,cached=null
// Bends in plain words, from the road itself. k: how tight, in 1/metres
const word=k=>k>.0132?'TIGHT':k>.0088?'':'EASY'
function read(){
 notes=[];const end=finishAt(),curve=m=>(angle(m+7)-angle(m-7))/14;let bend=null
 for(let m=15;m<end;m+=3){const k=curve(m);if(bend&&(abs(k)<.0045||k*bend.k<0)){if(bend.max>.0062)notes.push({at:bend.at,kind:'bend',side:bend.k>0?1:-1,hard:bend.max,top:bend.top,end:m,long:m-bend.at>105});bend=null}
  if(!bend&&abs(k)>.0055)bend={at:m,k,max:0};if(bend&&abs(k)>bend.max){bend.max=abs(k);bend.top=m}}
 const lap=(list,make)=>{for(let n=0;n<lapCount;n++)for(const q of list)if(q+n*L<end)notes.push({at:q+n*L,...make})}
 if(courseId>4)lap(Turf().CREST,{kind:'jump'});if(courseId===5)lap([Frost.LAKE.from],{kind:'ice'})
 else if(courseId===6){lap(Trail.FORDS.map(c=>c-8),{kind:'water'});lap([Trail.STONES[0]],{kind:'stones'});lap([Trail.MUD[0]],{kind:'mud'})}
 else for(const q of Roads.SPANS[courseId]||[])lap([q.from],{kind:q.tunnel?'tunnel':'bridge'})
 notes.sort((a,b)=>a.at-b.at)}
const say=n=>n.kind==='bend'?[n.long?'LONG':'',word(n.hard),n.side>0?'RIGHT':'LEFT'].filter(Boolean).join(' '):{jump:'JUMP',ice:'ICE',water:'WATER',stones:'STONES',mud:'DEEP MUD',tunnel:'TUNNEL',bridge:'BRIDGE'}[n.kind]
function sign(n){
 const d=n.kind==='bend'?(q=>n.hard>.0132?`M${12-q*5} 21V12Q${12-q*5} 7 ${12} 7H${12+q*7}M${12+q*3} 3L${12+q*7} 7L${12+q*3} 11`:n.hard>.0088?`M${12-q*4} 21V14Q${12-q*4} 10 ${12-q} 7.500L${12+q*4} 4M${12-q*2} 3.500H${12+q*4.500}V10`:`M${12-q*2} 21V13Q${12-q*2} 9 ${12+q*2.500} 3M${12-q*3.500} 6.500L${12+q*2.700} 3L${12+q*6} 8.500`)(n.side):{jump:'M2 19H8L14 11H22M15 7L20 3M20 3H16M20 3V7',water:'M2 9C5 6 7 6 10 9S15 12 18 9L22 7M2 16C5 13 7 13 10 16S15 19 18 16L22 14',stones:'M3 19L5 13L9 12L12 19ZM11 13L14 6L19 7L21 13M14 19L16 13L21 13L22 19Z',mud:'M4 4V20M4 7H9M4 12H9M4 17H9M20 4V20M15 7H20M15 12H20M15 17H20',ice:'M12 2V22M3.300 7L20.700 17M20.700 7L3.300 17M9.500 3.500L12 6L14.500 3.500M9.500 20.500L12 18L14.500 20.500',tunnel:'M3 21V12A9 9 0 0 1 21 12V21M8 21V14A4 4 0 0 1 16 14V21',bridge:'M2 9H22M2 14C6 9 8 9 12 9S18 9 22 14M6 9V20M18 9V20',flag:'M5 21V4H19L15.500 8.500L19 13H5'}[n.kind]
 return '<svg viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=2.600 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="'+d+'"/></svg>'}
// ---- before the start: the three others are already out there ----
function begin(){
 on=Rules.on?.key==='rally';at=split=0;told=-1;html='';cached=null;box.hidden=true;if(!on)return
 read();const now=t,order=[...rivals].sort((a,b)=>a.drive-b.drive);order.forEach((a,i)=>{a.starts=-EVERY*(3-i)+a.reaction;a.lapAt=a.starts;a.d=-60;a.x=a.aim=0})
 human.finished=true;for(t=-EVERY*3;t<0;t+=.016){for(const a of order)if(a.d<0&&t>=a.starts)a.d=0;opponents(.016)}t=now;human.finished=false;for(const a of rivals)a.car.visible=false}
// ---- times. Everyone's clock starts when they do, so the same metre of road is compared. ----
function order(done){
 const all=racers.list(done),k=Math.min(...all.map(r=>r.marks.length))-1
 for(const r of all)r.key=r.finished&&all.every(q=>q.finished)?r.finish:k>=0?r.marks[k]:0
 if(k<4&&!done)all.sort((a,b)=>(a.me?1:0)-(b.me?1:0));else all.sort((a,b)=>a.key-b.key)
 const lead=all[0];all.forEach((r,i)=>{r.place=i+1;r.gap=k<4&&!done?0:r.key-lead.key;r.best=0});return all}
function place(){const now=performance.now();if(!cached||cached.t!==t||cached.end!==(state===3)){const end=s>=finishAt()-.01;if(cached&&!end&&now-cached.now<160)return cached.place;cached={now,t,end:state===3,place:(end?finalOrder():racers()).find(r=>r.me).place}}return cached.place}
// how far ahead (−) or behind (+) of the best of the others, in seconds
function delta(k=myMarks.length-1){let best=Infinity;for(const a of rivals)if(a.marks.length>k&&k>=0)best=Math.min(best,a.marks[k]);return best<Infinity?myMarks[k]-best:null}
const signed=x=>(x<0?'−':'+')+Math.abs(x).toFixed(1)+' s'
function step(){
 if(!on)return
 if(split<SPLITS.length&&s>=finishAt()*SPLITS[split]){split++;const d=delta();if(d!==null)Rules.pop('SPLIT '+split+'   '+signed(d).toUpperCase(),d<=0?'near':'bad')}}
// ---- the co-driver: one call, and only when it is near. The arrow says which way and how tight, water, mud and ice also get their word.
// Inside a bend its own arrow stays until the bend is over: “right” must never be read while the car still turns left. Only a next bend that is close, or too fast for, takes its place.
// A second small sign appears only when the next one follows at once. Red and BRAKE when the car is too fast for it. ----
const holds=n=>n.kind==='bend'?Math.sqrt(cars[choice].grip*mods.grip*Ride.grip()*.84/n.hard):({ice:34,water:19,stones:23,mud:24})[n.kind]||99
function show(){
 const live=on&&!garage&&state===1&&!(countdown>0)&&!reverse&&!Wild.loose;if(!live){box.hidden=true;return}
 while(at>0&&notes[at-1].at>s+9)at--
 while(at<notes.length&&notes[at].at<s-(notes[at].kind==='bend'?4:0))at++
 const end=finishAt()-s;let n=end<300&&!(notes[at]?.at<s+end-60)?{kind:'flag',at:s+end}:notes[at];if(!n){box.hidden=true;return}
 let d=n.at-s,hold=holds(n),hot=v>hold+1&&(v*v-hold*hold)/(Ride.on()?15:20)+v*.38>d,then=n.kind!=='flag'&&notes[at+1]?.at-n.at<65?notes[at+1]:null
 const now=n.kind==='bend'&&!hot&&d>Math.max(30,v*1.5)&&notes.find(q=>q.kind==='bend'&&q.at<s-4&&q.end-8>s)
 if(now){then=d<65?n:null;n=now;d=0;hot=s<n.top&&v>holds(n)*1.15+1;box.hidden=!hot&&!then&&s-n.at>60}else box.hidden=!hot&&n.kind!=='flag'&&d>Math.max(110,v*5)
 if(box.hidden)return
 if(!now&&told!==at&&n.kind!=='flag'&&d<Math.max(60,v*3.2)){told=at;chime(n)}
 const far=hot?'BRAKE':d>9?Math.round(d/10)*10+' m':'NOW'
 const next='<div class="call'+(hot?' hot':n.kind==='bend'&&n.hard>.0132?' tight':'')+'" role=img aria-label="'+(say(n)||'FINISH')+', '+far+'">'+sign(n)+(n.kind==='bend'||n.kind==='flag'?'':'<span>'+say(n)+'</span>')+'<strong>'+far+'</strong>'+(then?'<i>'+sign(then)+'</i>':'')+'</div>'
 if(next!==html)box.innerHTML=html=next}
// two soft notes: they rise for a bend to the right, fall for one to the left, and are higher the tighter it is
function chime(n){if(!audio||muted)return;const now=audio.currentTime,base=n.kind==='bend'?(n.hard>.0132?660:n.hard>.0088?560:470):380,to=n.kind==='bend'?(n.side>0?1.335:.75):1
 for(const [i,f] of [base,base*to].entries()){const o=audio.createOscillator(),g=audio.createGain(),q=now+i*.11;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(.085,q+.008);g.gain.exponentialRampToValueAtTime(.001,q+.17);o.connect(g).connect(masterMix);o.start(q);o.stop(q+.19)}}
// the one line beside the map: the place, and what is left of the stage
const line=()=>[PLACE[place()],(Math.max(0,finishAt()-s)/1000).toFixed(1)+' km']
return {begin,line,order,place,delta,signed,step,show,get on(){return on},get notes(){return notes}}
})()
