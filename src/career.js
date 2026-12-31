// ---- levels, stars, perks, the goal shown on the road, and the pages of the dashboard ----
const mods={grip:1,snow:1,brake:1,power:1,wall:1,draft:0,nitro:0}
let nitro=1,nitroOn=false,nitroSpent=false,drafting=0,hits=0,hitUntil=0,topKmh=0
// goal: time = beat a time (seconds for 1, 2, 3 stars) · place = finish in the first n · clean = most rail touches allowed · speed = km/h to reach · duel = beat the rival (seconds in hand for 2 and 3 stars)
const LEVELS=[
 {road:0,mode:0,laps:1,tier:0,title:'First drive',goal:'time',at:[195,136,112]},
 {road:1,mode:1,laps:1,tier:0,title:'Into the pines',goal:'place',at:[3,2,1],perk:'nitro'},
 {road:2,mode:0,laps:1,tier:0,title:'Smooth hands',goal:'clean',at:[5,2,0],perk:'tyres'},
 {road:0,mode:1,laps:1,tier:1,title:'Valley run',goal:'place',at:[3,2,1],perk:'bumpers'},
 {road:3,mode:0,laps:1,tier:1,title:'Over the summit',goal:'speed',at:[170,210,240]},
 {road:1,mode:2,laps:2,tier:1,title:'Head to head',goal:'duel',at:[0,2,5],perk:'brakes'},
 {road:2,mode:0,laps:2,tier:1,title:'Golden hour',goal:'time',at:[185,142,118]},
 {road:3,mode:1,laps:1,tier:1,title:'Four tunnels',goal:'place',at:[3,2,1],perk:'draft'},
 {road:0,mode:1,laps:1,tier:2,title:'Lake Azzurro GP',goal:'place',at:[3,2,1]},
 {road:1,mode:1,laps:3,tier:2,title:'Pine Ring pursuit',goal:'place',at:[3,2,1],perk:'engine'},
 {road:2,mode:2,laps:2,tier:2,title:'Last light',goal:'duel',at:[0,1.5,4]},
 {road:3,mode:1,laps:1,tier:3,title:'King of the summit',goal:'place',at:[3,2,1],perk:'gold'},
 {road:5,mode:0,laps:1,tier:2,title:'First snow',goal:'time',at:[165,130,112],perk:'studs'},
 {road:5,mode:10,laps:1,tier:2,night:1,title:'Northern lights rally',goal:'place',at:[3,2,1],perk:'frost'}]
const PERKS={
 nitro:{name:'Nitro',word:'Nitro',icon:'M13 2 4 14h6l-1 8 9-12h-6z',text:'Hold Shift for a burst of speed. It refills as you drive.',brief:'Swipe up for a boost'},
 tyres:{name:'Sport tyres',word:'Tyres',icon:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 5a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',text:'7% more grip in every bend.',brief:'7% more grip'},
 bumpers:{name:'Soft bumpers',word:'Bumpers',icon:'M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z',text:'Lose far less speed when you touch the rail.',brief:'Softer rail hits'},
 brakes:{name:'Big brakes',word:'Brakes',icon:'M12 4a8 8 0 1 0 8 8M12 9a3 3 0 1 0 3 3M16 3l5 5',text:'18% shorter braking.',brief:'18% shorter braking'},
 draft:{name:'Slipstream',word:'Draft',icon:'M3 8h11M3 12h16M3 16h9M15 5l3 3-3 3',text:'Tuck in behind a rival and get pulled along.',brief:'Faster behind rivals'},
 engine:{name:'Tuned engine',word:'Engine',icon:'M5 9h3l2-3h5v3h3v8h-3l-2 2H8l-3-3zM2 11v4M21 11v4',text:'8% more power.',brief:'8% more power'},
 studs:{name:'Studded tyres',word:'Studs',icon:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v2M12 15v2M7 12h2M15 12h2M8.500 8.500l1.400 1.400M14.100 14.100l1.400 1.400M15.500 8.500l-1.400 1.400M9.900 14.100l-1.400 1.400',text:'15% more grip on snow and ice.',brief:'15% more grip on snow'}}
// a phone shows a few words where a computer has room for a sentence
const short=(few,full)=>TOUCH?few:full
const SLOTS=2
const PLATES={euro:'Euro',germany:'Germany',poland:'Poland',ukraine:'Ukraine',kazakhstan:'Kazakhstan',britain:'Britain',india:'India',black:'Night',yellow:'Classic',gold:'Champion',frost:'Rally',none:'No plate'}
// front: only Britain has another colour in front than behind
function drawPlate(cv,text,style,front){
 const c=cv.getContext('2d'),W=cv.width=768,H=cv.height=174,[bg,ink,band]={euro:['#f5f4e9','#111820','#183f9f'],india:['#fbfbf6','#0c0f13','#fbfbf6'],black:['#0d1117','#daff39','#1a222c'],yellow:['#f4c327','#15130c','#e0ae12'],gold:['#14110a','#f0c75a','#1f1a0e'],frost:['#eef7ff','#0d2c4a','#d2461e'],germany:['#f8f8f4','#101318','#1c3f97'],poland:['#f8f8f4','#101318','#1c3f97'],ukraine:['#f8f8f4','#101318','#1f4fa8'],kazakhstan:['#f8f8f4','#101318','#f8f8f4'],britain:[front?'#f8f8f2':'#f7cf1d','#101010','#1b2f7a'],none:['#151d28','#8ea0b4','#151d28']}[style]||[]
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.textAlign='center'
 if(style==='none'){c.strokeStyle='#56677b';c.lineWidth=6;c.setLineDash([26,18]);c.strokeRect(12,12,W-24,H-24);c.setLineDash([]);c.fillStyle=ink;c.font='600 64px Road, Arial';c.fillText('NO PLATE',W/2,110);return}
 c.strokeStyle=style==='gold'?'#c79a35':style==='frost'?'#0d2c4a':style==='black'?'#daff39':'#1a222e';c.lineWidth=style in {germany:1,poland:1,ukraine:1,kazakhstan:1,britain:1}?6:10;c.strokeRect(6,6,W-12,H-12)
 c.fillStyle=band;c.fillRect(11,11,57,H-22);const word=(t,y,size=30,color='white')=>{c.fillStyle=color;c.font='bold '+size+'px Arial';c.fillText(t,40,y)}
 if(style==='india'){c.strokeStyle='#8f9aa8';c.lineWidth=3;c.beginPath();c.arc(40,58,17,0,2*PI);c.stroke();for(let i=0;i<12;i++){const a=i*PI/6;c.beginPath();c.moveTo(40,58);c.lineTo(40+16*cos(a),58+16*sin(a));c.lineWidth=1.4;c.stroke()}word('IND',118,26,'#1c50b8')}
 else if(style==='germany'||style==='poland'){for(let i=0;i<12;i++){const a=i*PI/6,x=40+19*sin(a),y=54-19*cos(a);c.fillStyle='#ffd21f';c.beginPath();for(let j=0;j<10;j++){const r=j%2?1.7:4.3,q=j*PI/5;c.lineTo(x+r*sin(q),y-r*cos(q))}c.fill()}word(style==='germany'?'D':'PL',140,style==='germany'?44:36)}
 else if(style==='ukraine'){c.fillStyle='#2f7fe0';c.fillRect(20,32,40,15);c.fillStyle='#ffd91f';c.fillRect(20,47,40,15);word('UA',128,34)}
 else if(style==='kazakhstan'){c.fillStyle='#19a9c9';c.fillRect(18,30,44,30);c.fillStyle='#ffd91f';c.beginPath();c.arc(41,45,7,0,2*PI);c.fill();for(let i=0;i<16;i++){const a=i*PI/8;c.fillRect(41+10*cos(a)-1,45+10*sin(a)-1,2,2)}word('KZ',126,34,ink);c.fillStyle=ink;c.fillRect(70,11,5,H-22)}
 else if(style==='britain'){c.save();c.beginPath();c.rect(18,34,44,28);c.clip();c.fillStyle='#21398f';c.fillRect(18,34,44,28);for(const [color,wide,thin] of [['#fff',7,11],['#d2203a',2.5,6]]){c.strokeStyle=color;c.lineWidth=wide;c.beginPath();c.moveTo(18,34);c.lineTo(62,62);c.moveTo(62,34);c.lineTo(18,62);c.stroke();c.lineWidth=thin;c.beginPath();c.moveTo(40,34);c.lineTo(40,62);c.moveTo(18,48);c.lineTo(62,48);c.stroke()}c.restore();word('UK',128,34)}
 else word('DX',112,28,style==='black'||style==='gold'?ink:'white')
 c.fillStyle=ink;c.font='bold 124px Arial';c.fillText(text,414,132,640)}

const Career=(()=>{
const key=()=>'career:'+(playerName||'Guest'),data=()=>{const d=Save.get(key(),null)||{};return {stars:d.stars||[],on:d.on||[]}}
const stars=i=>data().stars[i]||0,open=i=>!i||stars(i-1)>0,total=()=>LEVELS.reduce((n,_,i)=>n+stars(i),0)
const levelOf=perk=>LEVELS.findIndex(l=>l.perk===perk),owns=perk=>stars(levelOf(perk))>0,worn=()=>data().on.filter(owns).slice(0,SLOTS)
const next=()=>{const i=LEVELS.findIndex((_,j)=>!stars(j));return i<0?LEVELS.length-1:i}
const rank=n=>n>=34?'LEGEND':n>=24?'MASTER':n>=14?'PRO':n>=5?'CLUB DRIVER':'ROOKIE'
let pick=0,live=-1,where='home',result=null
const clock=x=>Math.floor(x/60)+':'+String(Math.round(x%60)).padStart(2,'0')
function goal(l){return {time:'Finish within '+clock(l.at[0]),place:l.at[0]===1?'Win the race':(l.mode===10?'Set a top ':'Finish in the top ')+l.at[0]+(l.mode===10?' time':''),clean:'Touch the rails '+l.at[0]+' times or fewer',speed:'Reach '+l.at[0]+' km/h',duel:'Beat your rival'}[l.goal]}
function starRule(l,n){const a=l.at[n-1];return {time:clock(a),place:a===1?'win':'top '+a,clean:a?'≤ '+a+' touches':'no touches',speed:a+' km/h',duel:n===1?'win':'win by '+a+' s'}[l.goal]}
const kinds={0:['','Time trial'],1:[' · Race','Race · 4 cars'],2:[' · Duel','Duel · 1 rival'],10:[' · Rally','Rally · 3 rivals']},format=l=>kinds[l.mode][1]+(Roads.LOOP[l.road]?' · '+l.laps+(l.laps>1?' laps':' lap'):' · '+(Roads.LENGTHS[l.road]/1000).toFixed(1)+' km')
const pips=n=>'<span class=pips aria-label="'+n+' of 3 stars">'+[1,2,3].map(k=>'<span class="'+(k<=n?'on':'')+'">★</span>').join('')+'</span>'
const icon=(p,cls='')=>'<svg class="'+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+PERKS[p].icon+'"/></svg>'
const plural=(n,w)=>n+' '+w+(n===1?'':'s')
function sights(id){const list=Roads.SPANS[id]||[],t=list.filter(q=>q.tunnel).length,b=list.length-t;return [t&&plural(t,'tunnel'),b&&plural(b,'bridge')].filter(Boolean).join(' · ')}
// The three ways to play. Village Mode is Drive X as it always was; Road Rush is the open highway with its traffic; Rally leaves the asphalt.
// Every one of them remembers its own road, race, rivals, laps, time of day and traffic.
const SETUP=['course','mode','difficulty','laps','daytime','crowd','range'],WORLDS=[
 {name:'Road Rush',say:'Open highway, fast traffic',few:'Highway traffic',roads:[4,0,1,2,3],modes:[4,1,2,5,6,7,8,9,0,3],start:['4','4','1','1','1','2','0']},
 {name:'Village Mode',say:'Lake, forest and quiet roads',few:'Lakes and forest',roads:[0,1,2,3],modes:[3,0,1,2],start:['0','3','1','1','2','1','0']},
 {name:'Rally',say:'Stones, mud, water and snow',few:'Mud, stones, snow',roads:[6,5],modes:[10,0,1,2,3],start:['6','10','1','1','0','0','0']}]
let world=1,setups=WORLDS.map(q=>[...q.start]),lent=false // lent: a level has put its own road and race into the lists
const read=()=>SETUP.map(k=>$(k).value),write=q=>SETUP.forEach((k,i)=>$(k).value=q[i]),fits=(q,c,m)=>q.roads.includes(+c)&&q.modes.includes(+m)
function keep(){const q=read();if(!fits(WORLDS[world],q[0],q[1])){let n=WORLDS.findIndex(o=>fits(o,q[0],q[1]));if(n<0)n=WORLDS.findIndex(o=>o.roads.includes(+q[0]));world=n}
 if(q.join()!==setups[world].join()){setups[world]=q;Save.set('modes',{world,setups})}}
function enter(i){world=i;write(setups[i]);Save.set('modes',{world,setups});settings()}
function restore(){
 const q=Save.get('modes',null),old=Save.get('setup',null)
 if(q?.setups?.length===3){world=clamp(q.world|0,0,2);q.setups.forEach((o,i)=>{if(o?.length>=6&&WORLDS[i].roads.includes(+o[0]))setups[i]=setups[i].map((q,j)=>String(o[j]??q))})}
 else if(old?.length>=4){const n=WORLDS.findIndex(o=>o.roads[0]===+old[0]||fits(o,old[0],old[1]));if(n>=0){world=n;setups[n]=setups[n].map((v,i)=>String(old[i]??v))}} // saves from before there were three
 write(setups[world])}
// ---- pages: home, garage, levels, tune (customize), and the two lists behind home: race (the roads) and mode (the kinds of race) ----
function page(name){
 where=name;if(lent&&name!=='levels'){lent=false;write(setups[world])}
 tuneOpen(name==='tune');const shop=$('shop');shop.dataset.page=name;shop.classList.toggle('levels',name==='levels'||choosing(name))
 for(const [tab,n] of [['homeTab','home'],['garageTab','garage'],['routeTab','levels']]){const on=n===name||n==='home'&&choosing(name)||n==='garage'&&name==='tune';$(tab).classList.toggle('active',on);$(tab).setAttribute('aria-current',on?'page':'false')}
 $('vehicle').hidden=name!=='garage'&&name!=='home';$('routeInfo').hidden=name!=='levels'&&!choosing(name);$('goBack').hidden=$('pickTabs').hidden=!choosing(name);for(const b of $('pickTabs').children)b.setAttribute('aria-pressed',b.dataset.to===name);$('perks').hidden=name!=='levels';$('deck').hidden=name!=='home';$('lineup').hidden=name!=='garage'
 if(name==='levels'&&!open(pick))pick=next()
 settings()}
const choosing=n=>n==='race'||n==='mode'
function back(){if(where!=='home')page('home')}
function draw(){
 if($('daytime').value==='2'&&$('mode').value!=='3')$('daytime').value='0' // only a drive without a clock has an evening
 if(where!=='levels')pick=next();if(where!=='levels'&&!lent)keep()
 const l=LEVELS[pick],run=where!=='levels'
 Scenery.night(run&&atNight());Scenery.use(run?+$('course').value:l.road)
 $('ticket').innerHTML=run?ticket():'Level '+(pick+1)+'<span>'+courseNames[l.road]+(l.night?' by night':'')+'</span>'
 $('plateChip').getContext('2d').drawImage(plateMaterial?.map.image||$('plateChip'),0,0,$('plateChip').width,$('plateChip').height)
 if(where==='levels')drawLevels();else if(where==='race')drawRoads();else if(where==='mode')drawModes();else if(where==='home')Deck.draw();else if(where==='garage')Deck.cars()
 Fits.draw()}
// What a press on START leads to, in words
function ticket(){const id=+$('course').value,m=+$('mode').value,loop=Roads.LOOP[id];return MODES[m][0]+'<span>'+courseNames[id]+(atNight()?' by night':evening()?', day to night':'')+(m===3?(id<4&&$('range').value==='1'?' · anywhere':''):m===6?' · as far as you can':m===9?' · 3 minutes at most':m===8?' · 1.0 km':m>3?' · '+(Roads.LENGTHS[id]*(loop?Math.max(1,Math.round(3300/Roads.LENGTHS[id])):1)/1000).toFixed(1)+' km':loop?' · '+$('laps').value+($('laps').value==='1'?' lap':' laps'):' · '+(Roads.LENGTHS[id]/1000).toFixed(1)+' km')+'</span>'}
function drawLevels(){
 const box=$('routeInfo'),keep=$('shop').querySelector('.summary').scrollTop
 box.innerHTML='<div class=eyebrow>'+rank(total())+' · ★ '+total()+' / '+LEVELS.length*3+'</div><div id=levels></div>'
 LEVELS.forEach((l,i)=>{const b=document.createElement('button'),ok=open(i),on=i===pick;b.type='button';b.className='lvl'+(ok?'':' shut');b.setAttribute('aria-pressed',on);b.disabled=!ok
  b.innerHTML='<span class=no>'+(ok?i+1:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>')+'</span><span class=what><strong>'+l.title+'</strong><span>'+courseNames[l.road]+short(kinds[l.mode][0],' · '+format(l)+(l.night?' · night':''))+'</span></span>'+pips(stars(i))+
   (on?'<span class=more><span><span class="lv lv'+l.tier+'">'+(l.mode?DIFFICULTY[l.tier].toUpperCase():'SOLO')+'</span> '+goal(l)+'</span><span class=rules>'+[1,2,3].filter(n=>n===1||starRule(l,n)!==starRule(l,n-1)).map(n=>'<span>'+'★'.repeat(n===2&&starRule(l,3)===starRule(l,2)?3:n)+' '+starRule(l,n)+'</span>').join('')+'</span>'+(l.perk?'<span class=prize>'+(PERKS[l.perk]?icon(l.perk)+' '+PERKS[l.perk].name:'★ '+PLATES[l.perk]+' plate')+(stars(i)?' · unlocked':short('',' · first finish unlocks it'))+'</span>':'')+'</span>':!ok?'<span class=more>'+short('After level '+i,'Finish level '+i+' to unlock')+'</span>':'')
  b.onclick=()=>{pick=i;draw()};$('levels').append(b)})
 $('shop').querySelector('.summary').scrollTop=keep
 const on=worn();$('perks').innerHTML='<div class=eyebrow>PERKS · '+on.length+' / '+SLOTS+' FITTED</div><div class=row></div><p id=perkText>'+(on.length?on.map(p=>short(PERKS[p].brief,PERKS[p].name+': '+PERKS[p].text)).join(short(' · ',' ')):Object.keys(PERKS).some(owns)?short('Tap to fit · max 2','Tap a perk to fit it. You can carry two.'):short('Finish levels to unlock','Finish levels to unlock perks, then fit two of them to your car.'))+'</p>'
 for(const p in PERKS){const b=document.createElement('button'),has=owns(p);b.type='button';b.className='perk'+(has?'':' shut');b.setAttribute('aria-pressed',on.includes(p));b.innerHTML=icon(p)+'<span>'+short(PERKS[p].word,PERKS[p].name)+'</span>'+(has?'':'<span class=need>'+short('LV ','LEVEL ')+(levelOf(p)+1)+'</span>');b.title=PERKS[p].text
  b.onclick=()=>{if(!has){$('perkText').textContent=short(PERKS[p].brief+' · level '+(levelOf(p)+1),PERKS[p].name+': '+PERKS[p].text+' Unlocks when you finish level '+(levelOf(p)+1)+'.');return}
   const d=data();let list=worn();list=list.includes(p)?list.filter(q=>q!==p):[...list,p].slice(-SLOTS);d.on=list;Save.set(key(),d);fit();draw()};$('perks').querySelector('.row').append(b)}}
function drawRoads(){
 const id=+$('course').value,best=i=>{let b=0;try{for(const c of cars.keys()){const x=+localStorage['dx4_'+[i,1,0,c].join('_')]||0;if(x&&(!b||x<b))b=x}}catch{}return b}
 $('routeInfo').innerHTML='<div class=eyebrow>'+WORLDS[world].name.toUpperCase()+'</div><div id=levels></div><div class=picks>'+row('TIME','daytime',[[0,'Day'],[1,'Night'],...(+$('mode').value===3?[[2,'Day to night']]:[])])+'</div>'
 WORLDS[world].roads.forEach(i=>{const name=courseNames[i],b=document.createElement('button');b.type='button';b.className='road';b.setAttribute('aria-pressed',i===id)
  b.innerHTML='<span class=shot><img alt="" draggable=false src="'+Files.address('view'+i+(atNight()?'n':'d'))+'"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="'+(outlines[i]||'')+'"/></svg></span><strong>'+name+'</strong><span>'+(Roads.LENGTHS[i]/1000).toFixed(1)+' km '+(Roads.LOOP[i]?'circuit':'run')+' · '+(sights(i)||(['four jumps, one frozen lake','three streams, stones and deep mud'][i-5]||'high over the water'))+'</span><span class=best>'+(best(i)?'Best solo '+fmt(best(i)):(atNight()?['Village lights on the lake','Lamps in the pines','Harbour under the moon','Snow by moonlight','Four lanes, a thousand lights','Northern lights over the ice','Fireflies and wet earth']:['Lakes and forest','Deep in the pines','Harbour at dusk','Snow and high bridges','Four lanes over the water','Ice, jumps and deep snow','Stones, mud and water'])[i])+'</span>'
  b.onclick=()=>{if(i===4&&id!==4)$('daytime').value='1';$('course').value=i;$('laps').value=Roads.LOOP[i]?'2':'1';settings()};$('levels').append(b)});wire($('routeInfo'))}
const MODES=[['Time trial','Alone against the clock','M12 7v6l4 2.500M12 4a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.500 1.500h5','Beat the clock'],
 ['Race','4 cars, first to the flag','M5 22V3M5 4h14l-3 4.500 3 4.500H5','4 cars, one flag'],
 ['Duel','One rival, one winner','M4 4l12 12M20 4L8 16M13 19l6-6M5 13l6 6M16 16l4 4M8 16l-4 4','One rival'],
 ['Free drive','No clock, no rivals, music on','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M3.300 10.500l6.200 1M20.700 10.500l-6.200 1M12 14.500V21','Music, no clock'],
 ['Clean weave','Points for every car you pass','M7 21C7 15 17 15 17 9S7 9 7 3M4 6l3-3 3 3','Points per car'],
 ['Crystal','One touch and it is over','M6 3h12l4 6-10 12L2 9zM2 9h20M9 9l3 12 3-12-3-6z','One touch and out'],
 ['Bomb','Stay above the limit or it blows','M10 9a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13M14 10l3-3M17 7c1-3 4-1 4-4','Keep your speed'],
 ['One streak','Only the longest streak counts','M13 2 5 13h6l-1 9 9-12h-6z','Longest streak'],
 ['Sprint','1 km from a standstill','M3 12h13M11 7l5 5-5 5M20 4v16','1 km, flat out'],
 ['Breakaway','Leave three rivals 150 m behind','M4 6l6 6-6 6M11 6l6 6-6 6M21 5v14','Get 150 m ahead'],
 ['Rally','Timed stage with a co-driver','M3 20C9 20 6 12 12 12S15 4 21 4M17 3l4 1-2 4M3 7l3-3 3 3','Best time wins']]
const row=(name,key,list)=>'<div class=pickRow><span>'+name+'</span><div role=group aria-label="'+name+'">'+list.map(([v,text])=>'<button type=button data-key='+key+' data-v='+v+' aria-pressed='+(+$(key).value===v)+'>'+text+'</button>').join('')+'</div></div>'
function wire(box){const pane=box.closest('.summary'),bar=box.querySelector('.picks');if(pane&&bar){bar.style.setProperty('--under',getComputedStyle(pane).paddingBottom);const show=()=>{const on=box.querySelector('#levels [aria-pressed=true]');if(!on)return;const a=on.getBoundingClientRect(),b=pane.getBoundingClientRect(),low=bar.getBoundingClientRect().top;if(a.bottom>low)pane.scrollTop+=a.bottom-low+8;else if(a.top<b.top+4)pane.scrollTop-=b.top-a.top+(box.querySelector('#levels').firstChild.getBoundingClientRect().top===a.top?40:8)};show();requestAnimationFrame(show)}for(const b of box.querySelectorAll('.pickRow button'))b.onclick=()=>{$(b.dataset.key).value=b.dataset.v;settings()}}
function drawModes(){
 const m=+$('mode').value,id=+$('course').value,box=$('routeInfo'),keep=$('shop').querySelector('.summary').scrollTop
 box.innerHTML='<div class=eyebrow>'+WORLDS[world].name.toUpperCase()+'</div><div id=levels></div><div class=picks>'+(m===3?(id<4?row('WHERE','range',[[0,'On the road'],[1,'Anywhere']]):'')+row('TRAFFIC','crowd',[[0,'None'],[1,'Light'],[2,'Busy']]):'')+(m===1||m===2||m===9||m===10?row('LEVEL','difficulty',DIFFICULTY.map((n,i)=>[i,n])):'')+(Roads.LOOP[id]&&m<3?row('LAPS','laps',[1,2,3,4,5].map(n=>[n,n])):'')+'</div>'
 WORLDS[world].modes.forEach(i=>{const [name,text,d,few]=MODES[i],b=document.createElement('button');b.type='button';b.className='road kind';b.setAttribute('aria-pressed',i===m)
  b.innerHTML='<svg viewBox="0 0 24 24" fill=none stroke="'+(i===m?'#daff39':'#83e9ff')+'" stroke-width=1.700 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="'+d+'"/></svg><strong>'+name+'</strong><span>'+short(few,text)+'</span>';b.onclick=()=>{if(i===3&&m!==3&&world===1&&!atNight())$('daytime').value='2';$('mode').value=i;settings()};$('levels').append(b)})
 wire(box)
 $('shop').querySelector('.summary').scrollTop=keep}
// ---- a run ----
function fit(){const on=worn();mods.grip=on.includes('tyres')?1.07:1;mods.snow=on.includes('studs')?1.15:1;mods.brake=on.includes('brakes')?1.18:1;mods.power=on.includes('engine')?1.08:1;mods.wall=on.includes('bumpers')?.35:1;mods.draft=+on.includes('draft');mods.nitro=+(roam||on.includes('nitro')) // in Free drive everybody has it
 padLayout()}
// From the driver's page straight on to the road: the harbour at dusk, a circuit without end
function freeDrive(){page('home');$('course').value=2;$('mode').value=3;settings();$('race').click()}
function arm(){ // called when DRIVE is pressed: a level sets the road, mode, rivals and laps itself
 live=where==='levels'?pick:-1
 if(live>=0){lent=true;const l=LEVELS[live];$('course').value=l.road;$('mode').value=l.mode;$('difficulty').value=l.tier;$('laps').disabled=false;$('laps').value=l.laps;$('daytime').value=l.night?'1':'0'}
 fit()}
function begin(){nitro=1;nitroOn=nitroSpent=false;hits=hitUntil=0;topKmh=0;drafting=0;result=null;Goal.begin(live>=0?LEVELS[live]:null,live)}
function score(l){ // stars for the run that just ended
 const a=l.at,n=f=>f(2)?3:f(1)?2:f(0)?1:0,place=ranking()
 if(l.goal==='time')return n(k=>t<=a[k]);if(l.goal==='place')return n(k=>place<=a[k]);if(l.goal==='clean')return n(k=>hits<=a[k]);if(l.goal==='speed')return n(k=>topKmh>=a[k])
 const rival=racers(true).find(r=>!r.me),lead=rival?(rival.finished?rival.finish:finalOrder().find(r=>!r.me).finish)-t:0;return place>1?0:n(k=>lead>=a[k])}
function finish(done){
 const box=$('award');$('nextLevel').hidden=true;box.innerHTML='';box.hidden=true
 if(live<0)return
 const l=LEVELS[live];box.hidden=false
 if(!done){box.innerHTML='<strong>Level '+(live+1)+' · '+l.title+'</strong><span>'+goal(l)+'</span>';return}
 const got=score(l),d=data(),before=d.stars[live]||0,fresh=!before&&got>0
 if(got>before){d.stars[live]=got;for(let i=0;i<live;i++)d.stars[i]=d.stars[i]||0}
 if(fresh&&PERKS[l.perk]&&worn().length<SLOTS)d.on=[...d.on.filter(p=>owns(p)),l.perk]
 Save.set(key(),d);fit()
 const made={time:'',place:'',duel:'',clean:plural(hits,'rail touch').replace('touchs','touches'),speed:'Top speed '+Math.round(topKmh)+' km/h'}[l.goal]
 box.className=got?'won':'lost'
 box.innerHTML='<span class=stars>'+[1,2,3].map(k=>'<span class="'+(k<=got?'on':'')+'" style="animation-delay:'+(.15+k*.16)+'s">★</span>').join('')+'</span><strong>'+(got?'Level '+(live+1)+' complete':'Level '+(live+1)+' not finished yet')+'</strong><span>'+(made?made+' · ':'')+(got===3?'All three stars':'Goal for '+'★'.repeat(got+1)+': '+starRule(l,got+1))+'</span>'+
  (fresh&&l.perk?'<span class=prize>'+(PERKS[l.perk]?icon(l.perk)+short(' New perk: '+PERKS[l.perk].name,' Perk unlocked: '+PERKS[l.perk].name+'. '+PERKS[l.perk].text):short('★ '+PLATES[l.perk]+' plate unlocked','★ '+PLATES[l.perk]+' plate unlocked. Choose it under Edit plate.'))+'</span>':'')
 result={got,fresh};if(live+1<LEVELS.length&&(got||before)){$('nextLevel').hidden=false;$('nextLevel').textContent='LEVEL '+(live+2)+' ❯'}}
function goNext(){pick=live+1;const p=pick;showroom();page('levels');pick=p;draw();seatWarm=true;$('race').click()} // still in the car: no need to get in again
// The goal, counted live under the race panel
function status(){
 if(live<0||garage)return ''
 const l=LEVELS[live],a=l.at
 if(l.goal==='time'){const n=t<=a[2]?3:t<=a[1]?2:t<=a[0]?1:0;return n?'★'.repeat(n)+'  '+clock(a[n-1]):'TIME IS UP · FINISH ANYWAY'}
 if(l.goal==='clean')return 'RAIL TOUCHES  '+hits+' / '+a[0];if(l.goal==='speed')return 'TOP  '+Math.round(topKmh)+' / '+a[topKmh>=a[1]?2:topKmh>=a[0]?1:0]+' KM/H';return ''}
return {page,back,enter,ticket,freeDrive,WORLDS,MODES,get world(){return world},setup:i=>setups[i],get choosing(){return choosing(where)},draw,arm,begin,finish,goNext,status,fit,stars,open,owns,total,rank,goal,get where(){return where},get live(){return live},get pick(){return pick},set pick(i){pick=i},restore}
})()
// Perk forces while driving: returns extra push in m/s²
function perkPush(dt,gas,brake){
 topKmh=Math.max(topKmh,v*3.6);let push=0
 const want=mods.nitro&&gas&&!brake&&(K.ShiftLeft||K.ShiftRight||K.KeyN||Swipe.lit)
 if(Swipe.lit&&(nitro<=0||K.KeyS||K.ArrowDown))Swipe.out()
 if(nitro<=0)nitroSpent=true;if(nitroSpent&&(nitro>.2&&!want))nitroSpent=false
 nitroOn=!!(want&&nitro>0&&!nitroSpent);nitro=clamp(nitro+(nitroOn?-dt/2.8:dt/15),0,1);if(nitroOn)push+=5.6
 drafting=0;if(mods.draft&&raceMode)for(const r of rivals){if(r.finished)continue;const d=gap(r.d-s);if(d>4.8&&d<30&&abs(r.x-w)<1.6)drafting=Math.max(drafting,(30-d)/25)}
 return push+drafting*2.1*gas}

// ---- on the road: the goal as the run starts, then only the count and the nitro bar. No tips while driving. ----
const Goal=(()=>{
let card=0,opening=null
function begin(l,i){
 $('zoneCard').hidden=true // shown by frame() once the road is in view, not while it is still being built
 if(l)opening=['LEVEL '+(i+1),l.title,Career.goal(l),3.2];else if(roam)opening=['FREE DRIVE',courseNames[courseId],'No clock, no rivals. Just drive.',3];else if(Rules.on)opening=[Rules.on.title,courseNames[courseId],Rules.on.say,2.8];else opening=[raceMode?'RACE':'TIME TRIAL',courseNames[courseId],raceMode?DIFFICULTY[tier]+(circuit?' · '+lapCount+(lapCount>1?' laps':' lap'):''):'Set your best time',2.6]}
function title(top,big,low,secs){const c=$('zoneCard'),brief=countdown>0;if(brief)secs=2.9;c.classList.toggle('brief',brief);c.innerHTML='<span>'+plain(top)+'</span><strong>'+plain(big)+'</strong><em>'+plain(low||'')+'</em>';c.hidden=false;c.style.animation='none';c.offsetWidth;c.style.animation='';c.style.setProperty('--hold',secs+'s');card=performance.now()+secs*1000}
function frame(dt){
 if(garage||state!==1){if(state!==1&&!garage)card+=dt*1000;$('goalHUD').hidden=$('slideHUD').hidden=true;$('nos').hidden=$('swipeUp').hidden=true;if(garage)$('zoneCard').hidden=true;return}
 if(opening&&!waitingRoute){title(...opening);opening=null}
 if(performance.now()>card)$('zoneCard').hidden=true
 const goal=Career.status();$('goalHUD').hidden=!goal;writeText('goalHUD',goal)
 $('nos').hidden=!mods.nitro;if(mods.nitro){$('nos').classList.toggle('on',nitroOn);$('nos').classList.toggle('low',nitroSpent);const f='scaleX('+nitro.toFixed(3)+')';$('nosFill').style.transform=f}
 $('swipeUp').hidden=!Swipe.ready()}
return {begin,frame}
})()
