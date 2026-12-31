// ---- roads: every course, and where its tunnels and bridges are. All positions are metres along the road. ----
const Roads=(()=>{
const NAMES=['Lake Run','Pine Ring','Sunset Bay','Summit Pass','Midnight Bridge','Frostline','Monsoon Trail'],LENGTHS=[3200,1600,2200,5200,4800,3600,3400],LOOP=[false,true,true,false,false,false,false]
// how far from the middle a car can go, and where the lanes are (traffic keeps to them)
const HALF=[4.03,4.03,4.03,4.03,7.05,5.3,4.5],LANES=[1,1,1,1].map(()=>[-1.95,1.95]).concat([[-5.4,-1.8,1.8,5.4],[-1.9,1.9],[-1.7,1.7]])
// tunnel: [from, to, name, lamp colour, 'gallery' = open on the valley side]   bridge: [from, to, name, 'arch' | 'cable' | 'bow', colour]
const TUNNELS=[
 [[196,308,'Cedar Tunnel','sodium'],[2476,2588,'Azzurro Gallery','sodium','gallery']],
 [[660,752,'Timber Tunnel','sodium']],
 [[708,838,'Harbour Tunnel','led']],
 [[520,850,'Pine Gate Tunnel','sodium'],[1760,1960,'Avalanche Gallery','led','gallery'],[2560,3010,'Summit Tunnel','led'],[4330,4470,'Falls Tunnel','sodium']],
 [],[],[]] // Midnight Bridge is one long bridge of its own (src/strait.js), Frostline a snow stage (src/frost.js), Monsoon Trail a forest track (src/trail.js)
const BRIDGES=[
 [[664,842,'Cedar Gorge Bridge','bow',0xb23a26]],
 [[1452,1556,'Mill Bridge','arch',0x9c958a]],
 [[980,1164,'Sunset Span','cable',0xe6e2d8]],
 [[905,1205,'Eagle Gorge Bridge','cable',0xb23a26],[3080,3260,'Skyline Viaduct','arch',0xa39c90],[3900,4070,'Silver Arch','bow',0xd8dde0]],
 [],[],[]]
const step=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
const turn=(x,at,by,over)=>by*step(at-over/2,at+over/2,x) // one bend: heading changes by `by` radians over `over` metres
const bump=(x,at)=>Math.exp(-(((x-at)/11)**2)) // a crest to jump from
const dips=x=>{let k=0;for(const c of [600,1486,2436])k=Math.max(k,step(44,16,Math.abs(x-c)));return k} // flat where a stream crosses
const TAU=2*Math.PI,{sin,cos}=Math
const HEADING=[
 s=>-(.44*sin(s/54)+.24*sin(s/31)+.43*sin(s/135)-.22*cos(s/45)),
 s=>{const f=s*TAU/1600;return f+.46*sin(4*f)+.182*sin(10*f)-.23*sin(6*f)},
 s=>{const f=s*TAU/2200;return -f+.44*sin(2*f)+.29*sin(6*f)+.12*sin(12*f)},
 // Summit Pass: woodland esses, a sweeping tunnel, a gorge crossing, a climb through hairpins, the summit, then a fast run down to the lake
 s=>.10*sin(s/83)*step(0,160,s)*(1-step(4900,5150,s))+turn(s,150,-.75,110)+turn(s,268,1.15,120)+turn(s,400,-.70,110)+turn(s,690,.95,300)+turn(s,868,-.25,60)
  +turn(s,1262,-1.05,105)+turn(s,1398,1.55,125)+turn(s,1528,-1.75,130)+turn(s,1672,1.35,125)+turn(s,1860,-.62,190)+turn(s,2060,-.72,110)+turn(s,2190,1.25,120)+turn(s,2330,-1.20,115)+turn(s,2455,.75,120)
  +turn(s,2790,-1.0,400)+turn(s,3170,.42,170)+turn(s,3345,1.0,120)+turn(s,3490,-1.25,125)+turn(s,3650,1.25,140)+turn(s,3800,-.80,115)+turn(s,3985,.22,150)
  +turn(s,4160,-.95,125)+turn(s,4285,.80,115)+turn(s,4400,-.35,140)+turn(s,4560,.95,125)+turn(s,4720,-1.05,150)+turn(s,4880,.60,130),
 // Midnight Bridge: long easy bends that end exactly as they began
 s=>-1.28+.20*sin(s*TAU/2400)+.07*sin(s*TAU/1600+.8),
 // Frostline: into the pines, over the first jump, across the lake, up to the double jump, down through the dark forest, between the rocks and the high banks to the finish
 s=>.35+.03*sin(s/61)*step(0,120,s)+turn(s,215,-.55,115)+turn(s,365,.95,125)+turn(s,520,-.90,115)+turn(s,765,.75,100)+turn(s,872,-1.15,125)+turn(s,1105,.50,220)
  +turn(s,1335,.95,110)+turn(s,1450,-1.30,130)+turn(s,1580,1.25,125)+turn(s,1712,-.90,115)+turn(s,2095,.70,115)+turn(s,2215,-.95,110)+turn(s,2340,1.10,120)+turn(s,2468,-.85,110)+turn(s,2580,.55,105)
  +turn(s,2745,-1.15,120)+turn(s,2890,1.20,125)+turn(s,3135,-.70,115)+turn(s,3265,.95,120)+turn(s,3392,-.60,115),
 // Monsoon Trail: out of the village, through the first stream, over the crest into the stones, down to the river, through the mud and up between the tea
 s=>.62+.05*sin(s/43)*step(0,120,s)*(1-step(3320,3400,s))+turn(s,170,-.80,85)+turn(s,292,1.05,90)+turn(s,408,-1.20,95)+turn(s,520,.70,85)+turn(s,706,-.95,80)+turn(s,812,1.25,90)+turn(s,918,-.85,80)
  +turn(s,1112,.80,90)+turn(s,1238,-.75,95)+turn(s,1368,1.20,85)+turn(s,1586,-1.35,95)+turn(s,1700,1.15,85)+turn(s,1812,-.90,80)+turn(s,1976,.75,120)+turn(s,2132,-1.10,85)+turn(s,2246,1.30,95)+turn(s,2352,-.75,75)
  +turn(s,2556,-.95,110)+turn(s,2672,1.05,95)+turn(s,2868,-1.25,105)+turn(s,2996,.95,90)+turn(s,3108,-.65,80)+turn(s,3218,.80,90)]
const HEIGHT=[
 s=>97-.025*s+3*cos(s/96)+1.3*sin(s/42),
 s=>73+5*sin(s*TAU/1600*3)+2*cos(s*TAU/1600*5),
 s=>42+4*sin(s*TAU/2200*2)+1.6*cos(s*TAU/2200*7),
 s=>112+82*step(150,2850,s)-148*step(2950,5250,s)+2.2*sin(s/88)+1.1*sin(s/39),
 s=>31+1.5*cos(s*TAU/600),
 // flat on the lake; four crests that throw a fast car into the air
 s=>118-22*step(430,940,s)+38*step(1285,1800,s)-26*step(2010,2620,s)+13*step(2640,3000,s)-15*step(3040,3560,s)+(1.5*sin(s/47)+.55*sin(s/19+1))*(step(20,160,s)*(1-step(850,950,s))+step(1275,1400,s)*(1-step(3480,3580,s)))
  +1.55*(bump(s,640)+bump(s,1836)+bump(s,1938)+bump(s,3024)),
 // down to three streams, two crests to jump from, up to the tea
 s=>96+13*step(180,480,s)-19*step(500,592,s)+21*step(612,980,s)-26*step(1030,1478,s)+9*step(1494,1760,s)-8*step(2080,2428,s)+42*step(2444,3040,s)-12*step(3060,3380,s)+(1.1*sin(s/41)+.45*sin(s/15+1))*step(20,140,s)*(1-dips(s))
  +1.35*(bump(s,1012)+bump(s,2752))]
const spans=id=>[...TUNNELS[id].map(t=>({from:t[0],to:t[1],name:t[2],lamp:t[3],open:t[4]==='gallery',tunnel:true})),...BRIDGES[id].map(b=>({from:b[0],to:b[1],name:b[2],style:b[3],color:b[4]}))]
const SPANS=NAMES.map((n,id)=>spans(id))
const wrap=(id,s)=>LOOP[id]?((s%LENGTHS[id])+LENGTHS[id])%LENGTHS[id]:s
// what the road is doing at s, optionally with some margin either side
const at=(id,s,pad=0)=>{s=wrap(id,s);return SPANS[id].find(q=>s>q.from-pad&&s<q.to+pad)}
const inTunnel=(id,s)=>{s=wrap(id,s);let k=0;for(const q of SPANS[id])if(q.tunnel)k=Math.max(k,step(q.from-3,q.from+5,s)*(1-step(q.to-5,q.to+3,s))*(q.open?.55:1));return k}
// how far a point of the road surface is under cover, 0 to 1
const shade=(id,s)=>{s=wrap(id,s);let k=0;for(const q of SPANS[id])if(q.tunnel)k=Math.max(k,step(q.from-1,q.from+2,s)*(1-step(q.to-2,q.to+1,s)));return k}
// how much mountain sits over the road, and how deep the ground falls away beneath it
const mass=(id,m)=>{let k=0;for(const q of SPANS[id])if(q.tunnel)k=Math.max(k,step(q.from-4,q.from+38,m)*(1-step(q.to-38,q.to+4,m)));return k}
const gorge=(id,m)=>{let k=0;for(const q of SPANS[id])if(!q.tunnel)k=Math.max(k,step(q.from-4,q.from+30,m)*(1-step(q.to-30,q.to+4,m)));return k}
// ground beside the road, matching the verge strips
const verge=(id,m,u)=>{if(Country.on)return Country.shape(u,m);const a=Math.abs(u);if(a<5.25)return -.05;if(a<11)return u<0?-.03+(a-5.25)*.5:-.03-(a-5.25)*.333;const j=Math.min(1,(a-10)/34);return u<0?1+j*(24+10*sin(m/60)):-1-110*j}
const zone=(id,s)=>{const q=at(id,s);if(q)return q.name
 if(id===0)return s<1000?'Cedar Pass':s<2100?'Valle Rosa':'Lake Azzurro'
 if(id===3)return s<900?'Pine Gate':s<1240?'Eagle Gorge':s<2540?'The Hairpins':s<3280?'Summit':s<4300?'Glacier Road':'Lake Verde'
 if(id===5)return s<430?'Birch Meadow':s<940?'Timberline':s<1285?'Glass Lake':s<1770?'The Switchbacks':s<2030?'Double Jump':s<2620?'Dark Wood':s<3050?'Boulder Field':s<3430?'High Banks':'Home Straight'
 if(id===6)return s<150?'Palm Village':s<560?'Fern Hill':s<650?'First Stream':s<1130?'Rain Forest':s<1345?'Stone Garden':s<1530?'River Bed':s<1860?'Old Forest':s<2085?'Red Mud':s<2400?'Bamboo Bend':s<2475?'Last Stream':s<3040?'Tea Hills':'Home Straight'
 return NAMES[id]}
return {NAMES,LENGTHS,LOOP,HALF,LANES,HEADING,HEIGHT,SPANS,wrap,at,inTunnel,shade,mass,gorge,verge,zone,step}
})()
