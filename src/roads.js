// ---- roads: every course, and where its tunnels and bridges are. All positions are metres along the road. ----
const Roads=(()=>{
const NAMES=['Lake Run','Pine Ring','Sunset Bay','Summit Pass'],LENGTHS=[3200,1600,2200,5200],LOOP=[false,true,true,false]
// tunnel: [from, to, name, lamp colour, 'gallery' = open on the valley side]   bridge: [from, to, name, 'arch' | 'cable' | 'bow', colour]
const TUNNELS=[
 [[196,308,'Cedar Tunnel','sodium'],[2476,2588,'Azzurro Gallery','sodium','gallery']],
 [[660,752,'Timber Tunnel','sodium']],
 [[708,838,'Harbour Tunnel','led']],
 [[520,850,'Pine Gate Tunnel','sodium'],[1760,1960,'Avalanche Gallery','led','gallery'],[2560,3010,'Summit Tunnel','led'],[4330,4470,'Falls Tunnel','sodium']]]
const BRIDGES=[
 [[664,842,'Cedar Gorge Bridge','bow',0xb23a26]],
 [[1452,1556,'Mill Bridge','arch',0x9c958a]],
 [[980,1164,'Sunset Span','cable',0xe6e2d8]],
 [[905,1205,'Eagle Gorge Bridge','cable',0xb23a26],[3080,3260,'Skyline Viaduct','arch',0xa39c90],[3900,4070,'Silver Arch','bow',0xd8dde0]]]
const step=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
const turn=(x,at,by,over)=>by*step(at-over/2,at+over/2,x) // one bend: heading changes by `by` radians over `over` metres
const TAU=2*Math.PI,{sin,cos}=Math
const HEADING=[
 s=>-(.44*sin(s/54)+.24*sin(s/31)+.43*sin(s/135)-.22*cos(s/45)),
 s=>{const f=s*TAU/1600;return f+.46*sin(4*f)+.182*sin(10*f)-.23*sin(6*f)},
 s=>{const f=s*TAU/2200;return -f+.44*sin(2*f)+.29*sin(6*f)+.12*sin(12*f)},
 // Summit Pass: woodland esses, a sweeping tunnel, a gorge crossing, a climb through hairpins, the summit, then a fast run down to the lake
 s=>.10*sin(s/83)*step(0,160,s)*(1-step(4900,5150,s))+turn(s,150,-.75,110)+turn(s,268,1.15,120)+turn(s,400,-.70,110)+turn(s,690,.95,300)+turn(s,868,-.25,60)
  +turn(s,1262,-1.05,105)+turn(s,1398,1.55,125)+turn(s,1528,-1.75,130)+turn(s,1672,1.35,125)+turn(s,1860,-.62,190)+turn(s,2060,-.72,110)+turn(s,2190,1.25,120)+turn(s,2330,-1.20,115)+turn(s,2455,.75,120)
  +turn(s,2790,-1.0,400)+turn(s,3170,.42,170)+turn(s,3345,1.0,120)+turn(s,3490,-1.25,125)+turn(s,3650,1.25,140)+turn(s,3800,-.80,115)+turn(s,3985,.22,150)
  +turn(s,4160,-.95,125)+turn(s,4285,.80,115)+turn(s,4400,-.35,140)+turn(s,4560,.95,125)+turn(s,4720,-1.05,150)+turn(s,4880,.60,130)]
const HEIGHT=[
 s=>97-.025*s+3*cos(s/96)+1.3*sin(s/42),
 s=>73+5*sin(s*TAU/1600*3)+2*cos(s*TAU/1600*5),
 s=>42+4*sin(s*TAU/2200*2)+1.6*cos(s*TAU/2200*7),
 s=>112+82*step(150,2850,s)-148*step(2950,5250,s)+2.2*sin(s/88)+1.1*sin(s/39)]
const spans=id=>[...TUNNELS[id].map(t=>({from:t[0],to:t[1],name:t[2],lamp:t[3],open:t[4]==='gallery',tunnel:true})),...BRIDGES[id].map(b=>({from:b[0],to:b[1],name:b[2],style:b[3],color:b[4]}))]
const SPANS=[0,1,2,3].map(spans)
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
const verge=(id,m,u)=>{const a=Math.abs(u);if(a<5.25)return -.05;if(a<11)return u<0?-.03+(a-5.25)*.5:-.03-(a-5.25)*.333;const j=Math.min(1,(a-10)/34);return u<0?1+j*(24+10*sin(m/60)):-1-110*j}
const zone=(id,s)=>{const q=at(id,s);if(q)return q.name
 if(id===0)return s<1000?'Cedar Pass':s<2100?'Valle Rosa':'Lake Azzurro'
 if(id===3)return s<900?'Pine Gate':s<1240?'Eagle Gorge':s<2540?'The Hairpins':s<3280?'Summit':s<4300?'Glacier Road':'Lake Verde'
 return NAMES[id]}
return {NAMES,LENGTHS,LOOP,HEADING,HEIGHT,SPANS,wrap,at,inTunnel,shade,mass,gorge,verge,zone,step}
})()
