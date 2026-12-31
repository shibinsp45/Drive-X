// ---- the first page: the car, the three ways to play, GET IN and START, nothing else. A second press on the chosen way leads to its roads and races; everything that belongs to no run stands in the sheet behind the gear. ----
const Deck=(()=>{
const MODES=Career.MODES
const pic=(name,night)=>'view'+name+(night?'n':'d')
const cross='<svg viewBox="0 0 24 24" aria-hidden=true><path d="M5 5l14 14M19 5 5 19"/></svg>'
// The same way out on every page: a plate with a cross
for(const [id,word] of [['specClose','CLOSE'],['dismiss','CLOSE'],['roundShut','CLOSE'],['setShut','CLOSE'],['swapShut','CLOSE'],['saveLook','DONE']]){const b=$(id);b.classList.add('exit');b.innerHTML=(id==='saveLook'?'<svg viewBox="0 0 24 24" aria-hidden=true><path d="M4 13l5.500 5.500L20 6.500"/></svg>':cross)+'<span>'+word+'</span>'}
let drawn=''
function draw(){
 const here=Career.world,W=Career.WORLDS,now=[here,...W.map((_,i)=>Career.setup(i).join())].join('|')
 if(now===drawn)return
 drawn=now
 W.forEach((q,i)=>{let b=$('worlds').children[i]
  if(!b){b=document.createElement('button');b.type='button';b.className='world';b.innerHTML='<img alt="" draggable=false><span class=words><strong>'+q.name+'</strong><span class=now></span></span>'
   b.onclick=()=>{if(i===Career.world)Career.page('race');else Career.enter(i)};$('worlds').append(b)}
  const [c,mode,,,time]=Career.setup(i).map(Number),src=Files.address(pic(c,time===1)),img=b.firstChild,run=courseNames[c]+(time===1&&!TOUCH?' by night':'')+' · '+MODES[mode][0];if(img.dataset.is!==c+'.'+time){img.dataset.is=c+'.'+time;img.src=src}
  b.setAttribute('aria-pressed',i===here);b.setAttribute('aria-label',i===here?q.name+', chosen. '+run+'. Change road or race':q.name);b.title=i===here?'Change road or race':q.say;b.querySelector('.now').textContent=run})}
// ---- the garage: how the car compares, and all of them in one row ----
const part=(x,a,b)=>Math.round(100*clamp((x-a)/(b-a),.06,1))
const BARS=[['Top speed',c=>part(c.power,60,245)],['Acceleration',c=>part(c.launch,4.500,10.400)],['Grip',c=>part(c.grip,6.500,14.300)],['Snow and mud',c=>part(c.snow,.40,.97)]]
function cars_(){
 const c=cars[choice];$('bars').innerHTML=BARS.map(([name,f])=>{const n=f(c);return '<div><span>'+name+'</span><i role=img aria-label="'+n+' of 100"><u style="width:'+n+'%"></u></i></div>'}).join('')
 if(!$('lineup').children.length)cars.forEach((q,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<img alt="" draggable=false src="'+Files.address('car-'+i)+'"><span>'+q.name+'</span>';b.onclick=()=>choose(i);$('lineup').append(b)})
 const dirt=Fits.rough()
 ;[...$('lineup').children].forEach((b,i)=>{b.setAttribute('aria-pressed',i===choice);b.classList.toggle('unfit',dirt&&!Fits.car(i));b.title=dirt&&!Fits.car(i)?'Not made for Rally':'';if(i===choice&&b.offsetParent){const r=$('lineup');if(b.offsetLeft<r.scrollLeft||b.offsetLeft+b.offsetWidth>r.scrollLeft+r.clientWidth)r.scrollLeft=b.offsetLeft-r.clientWidth/2+b.offsetWidth/2}})}
// ---- settings ----
const VIEWS=[[0,'Chase'],[1,'Cockpit'],[2,'Hood'],[3,'Bumper']]
const SETS=[
 {name:'View',say:'Where you sit when the run starts',list:VIEWS,get:()=>{const q=Save.get('view',1);return VIEWS.some(o=>o[0]===q)?q:0},set:q=>Save.set('view',q)},
 {name:'Get in first',say:'START opens the door, you sit down and start the engine',list:[[1,'On'],[0,'Off']],get:()=>+Save.get('getin',1),set:q=>Save.set('getin',q)},
 {name:'Sound',say:'Engine, road and crowd',list:[[1,'On'],[0,'Off']],get:()=>+!muted,set:q=>{if(+!muted!==q)$('mute').click()}},
 {name:'Detail',say:Lens.able?'Shading, glow, light beams and motion blur':'This browser can only show the plain picture',list:Lens.able?[[-1,'Auto'],[2,'Full'],[1,'Light'],[0,'Off']]:[[0,'Off']],get:()=>Lens.able?Lens.wish:0,set:q=>Lens.set(q)}]
function sheet(){
 const box=$('setRows');box.innerHTML=''
 for(const q of SETS){const r=document.createElement('div');r.className='setRow';r.innerHTML='<span><b>'+q.name+'</b><small>'+q.say+'</small></span>';const g=document.createElement('div');g.setAttribute('role','group');g.setAttribute('aria-label',q.name)
  for(const [v,word] of q.list){const b=document.createElement('button');b.type='button';b.textContent=word;b.setAttribute('aria-pressed',q.get()===v);b.onclick=()=>{q.set(v);[...g.children].forEach((o,i)=>o.setAttribute('aria-pressed',q.list[i][0]===q.get()))};g.append(b)}
  r.append(g);box.append(r)}}
function open(){sheet();$('setName').textContent=playerName?'DRIVER: '+playerName.toUpperCase():'DRIVER NAME';$('settings').showModal();$('settings').scrollTop=0}
$('setOpen').onclick=$('setPause').onclick=open;$('setShut').onclick=()=>$('settings').close()
for(const [id,f] of [['setPads',()=>openControls()],['setName',()=>openProfile(2,true)],['setPlate',()=>openProfile(3,true)],['setHelp',()=>openHelp()]])$(id).onclick=()=>{$('settings').close();if(id!=='setHelp'&&!garage)$('menu').close();f()}
for(const d of ['settings','specs','support','swap'])$(d).addEventListener('click',e=>{if(e.target===$(d)){const r=$(d).getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$(d).close()}}) // a click beside it closes it as well
return {draw,cars:cars_,open,SETS}
})()
// ---- not every car fits every way to play: Rally needs a car that is made for stones, mud and snow. A low road car gets a word under its name,
// and START, GET IN and the levels on snow ask for another car first: one tap changes it and goes on. ----
const Fits=(()=>{
const car=i=>cars[i].snow>=.8,rough=()=>(Career.where==='levels'?LEVELS[Career.pick].road:+$('course').value)>4
let then=null
const wrong=()=>rough()&&!car(choice)
function draw(){const on=garage&&wrong(),b=$('unfit');b.hidden=!on;if(on)b.querySelector('b').textContent='Not made for Rally'}
// true: this car cannot start here, the driver is being asked
function ask(go){
 if(!wrong())return false
 then=go||null;seatWarm=false;const c=cars[choice],level=Career.where==='levels'
 $('swapSay').textContent='The '+c.name+' sits too low for stones, mud and snow. '+(go?'Take one of these to start:':'These cars are made for it:')
 const box=$('swapCars');box.innerHTML='';cars.forEach((q,i)=>{if(!car(i))return;const b=document.createElement('button');b.type='button';b.innerHTML='<img alt="" draggable=false src="'+Files.address('car-'+i)+'"><span>'+q.name+'</span>';b.onclick=()=>done(()=>choose(i));box.append(b)})
 $('swapStay').hidden=level;$('swapStay').innerHTML='Keep the '+c.name+' and drive <b>Village Mode</b>';$('swap').showModal();box.firstChild.focus({preventScroll:true});return true}
function done(change){const go=then;then=null;$('swap').close();change();Career.page(Career.where);if(go)go()}
$('swapStay').onclick=()=>done(()=>Career.enter(1));$('swapShut').onclick=()=>$('swap').close();$('swap').addEventListener('close',()=>{then=null});$('unfit').onclick=()=>ask()
return {car,rough,wrong,draw,ask}
})()
