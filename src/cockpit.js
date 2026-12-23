// ---- light inside the cockpit: tunnel lamps sweeping over the dash, tree shadows, sun through the windscreen, a car that moves ----
const Cockpit=(()=>{
const SW=480,SH=270,shade=document.createElement('canvas'),sc=shade.getContext('2d');shade.width=SW;shade.height=SH
// parts of each picture that make their own light, so they stay bright in the dark: e = ellipse (x,y,rx,ry), p = polygon
const SCREENS=[[['e',960,802,196,66],['p',1286,775,1599,778,1599,906,1286,902]],
 [['e',716,732,218,84],['p',1044,628,1541,630,1546,824,1000,822],['p',1557,816,1919,800,1919,826,1557,842],['p',190,846,362,834,362,856,190,872],['p',1048,908,1540,900,1530,942,1048,948]],
 [['e',960,846,206,92],['p',1446,856,1744,856,1752,1016,1440,1016]]],masks=[]
function screenMask(i){ // soft-edged, painted once per car: the shapes themselves sit off the canvas and only their blurred shadow lands on it
 if(masks[i])return masks[i];const m=masks[i]=document.createElement('canvas'),c=m.getContext('2d'),k=SW/1919,far=4000;m.width=SW;m.height=SH
 for(let [kind,...n] of SCREENS[i]){c.save();c.shadowColor='#000';c.shadowBlur=kind==='e'?9:4;c.shadowOffsetX=far;c.beginPath()
  if(kind==='e')c.ellipse(n[0]*k-far,n[1]*k,n[2]*k,n[3]*k,0,0,2*PI);else{for(let j=0;j<n.length;j+=2)c.lineTo(n[j]*k-far,n[j+1]*k);c.closePath()}
  c.fill();c.restore()}
 return m}
const LAMP={led:'214,232,255',sodium:'255,170,86'},still=matchMedia('(prefers-reduced-motion: reduce)')
const hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)},wave=x=>{const i=Math.floor(x),f=x-i,k=f*f*(3-2*f);return hash(i)*(1-k)+hash(i+1)*k}
let shown=0
// How much of the sun reaches the car: flickering under trees, striped on a bridge, none in a tunnel
function sunlight(m){
 const q=Roads.at(courseId,m);if(q)return q.tunnel?0:q.style==='arch'?1:.72+.28*Math.min(1,abs(((m-q.from)/6.5)%1-.5)*5)
 const trees=courseId===2?.35:courseId===3?(m<2100||m>4100?1:.25):courseId===0?(m<990?1:.3):.9
 return 1-trees*.85*Roads.step(.40,.62,wave(m/7.5)*.6+wave(m/2.7+40)*.4)}
function draw(){
 const k=Roads.inTunnel(courseId,s),q=Roads.at(courseId,s,4),W=1919,H=1078,sunK=sunlight(s)*(1-k),low=courseId===2
 shown+=(sunK-shown)*.35
 const rel=PI/4-angle(s)-yaw,front=Math.max(0,cos(rel)),side=sin(rel),warm=low?'255,150,80':'255,240,214'
 ctx.save()
 // glass: the sun's veil and a trace of the dash top mirrored in the windscreen, drawn behind the interior
 ctx.globalCompositeOperation='destination-over'
 if(front>.12&&shown>.05){const x=W*(.5+.62*side),g=ctx.createRadialGradient(x,low?250:-120,0,x,low?250:-120,1050),a=(low?.34:.20)*front*front*shown
  g.addColorStop(0,`rgba(${warm},${a})`);g.addColorStop(.35,`rgba(${warm},${a*.35})`);g.addColorStop(1,`rgba(${warm},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 const sheen=ctx.createLinearGradient(0,400,0,700);sheen.addColorStop(0,'rgba(150,170,190,0)');sheen.addColorStop(1,`rgba(150,170,190,${.05+.05*shown})`);ctx.fillStyle=sheen;ctx.fillRect(0,400,W,H-400)
 // Everything solid. The light and shade are painted small, the lit screens are cut out of them, and the result is laid over the interior.
 const c=sc;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,SW,SH);c.setTransform(SW/W,0,0,SH/H,0,0)
 const dim=k*(choice===1?.42:.56)*(1-.12*Cave.eyes)*(q?.open?.75:1)+(1-k)*(1-shown)*.20
 if(dim>.004){c.fillStyle=`rgba(5,6,10,${dim})`;c.fillRect(0,0,W,H)}
 if(k>.02&&q){ // each lamp throws a band of light that slides from the windscreen down over the wheel
  const ahead=Cave.GAP-((Roads.wrap(courseId,s)-q.from+Cave.GAP/2)%Cave.GAP),l=LAMP[q.lamp]
  c.fillStyle=`rgba(${l},${.03*k})`;c.fillRect(0,0,W,H)
  for(const d of [ahead,ahead-Cave.GAP]){const y=1130-d*62,a=.22*k*Math.exp(-((d-3)*(d-3))/26);if(a<.012)continue
   const g=c.createLinearGradient(0,y-190,0,y+190);g.addColorStop(0,`rgba(${l},0)`);g.addColorStop(.5,`rgba(${l},${a})`);g.addColorStop(1,`rgba(${l},0)`);c.fillStyle=g;c.fillRect(0,y-190,W,380)}
  const x=choice===1?716:960,glow=c.createRadialGradient(x,800,40,x,800,430);glow.addColorStop(0,`rgba(120,160,205,${.11*k})`);glow.addColorStop(1,'rgba(120,160,205,0)');c.fillStyle=glow;c.fillRect(x-440,370,880,708)}
 if(shown>.04){ // sunlight lands on the dash from the side the sun is on
  const x=W*(.5+.75*side),y=cos(rel)>0?560:1150,a=(low?.20:.15)*shown,g=c.createRadialGradient(x,y,30,x,y,900)
  g.addColorStop(0,`rgba(${warm},${a})`);g.addColorStop(1,`rgba(${warm},0)`);c.fillStyle=g;c.fillRect(0,0,W,H)}
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-out';c.drawImage(screenMask(choice),0,0);c.globalCompositeOperation='source-over'
 ctx.globalCompositeOperation='source-atop';ctx.drawImage(shade,0,0,W,H)
 ctx.restore()
 // the body leans, dives and trembles around the driver
 const u=innerHeight/720,shiver=still.matches?0:Math.min(1,v/55),lean=still.matches?0:1,span=q&&!q.tunnel?1.7:1
 dash.style.transform=`translate(${(-clampTo(corner,12)*.32*lean*u).toFixed(2)}px,${((clampTo(acc,11)*-.36*lean+(wave(s*1.9)-.5)*2.6*shiver*span)*u).toFixed(2)}px) rotate(${(clampTo(corner,12)*.028*lean).toFixed(3)}deg) scale(1.022)`}
const clampTo=(x,m)=>Math.max(-m,Math.min(m,x))
// Above the photographs' top edge: carry the pillar on up into the roof lining and a slim header along the top of the windscreen.
function roof(photo,edge,top,right){
 const c=ctx,path=new Path2D(`M-20 1.5H${edge}C${edge-13} ${-top*.42} ${edge-9} ${-top*.80} ${edge+34} ${-top*.915}Q${right*.5} ${-top*1.02} ${right} ${-top*.93}V${-top-30}H-20Z`)
 c.save();c.clip(path);c.drawImage(photo,0,2,edge+4,1,0,-top-30,edge+4,top+33);const across=c.createLinearGradient(edge*.6,0,edge+90,0);across.addColorStop(0,'rgba(18,19,23,0)');across.addColorStop(1,'rgba(18,19,23,1)');c.fillStyle=across;c.fillRect(0,-top-30,right,top+32);c.fillStyle='#121317';c.fillRect(edge+60,-top-30,right,top)
 const shade=c.createLinearGradient(0,0,0,-top);shade.addColorStop(0,'rgba(8,9,12,0)');shade.addColorStop(1,'rgba(8,9,12,.62)');c.fillStyle=shade;c.fillRect(-20,-top-30,right+20,top+32);c.restore()
 c.strokeStyle='rgba(190,205,220,.16)';c.lineWidth=.8;c.stroke(new Path2D(`M${edge} 1.5C${edge-13} ${-top*.42} ${edge-9} ${-top*.80} ${edge+34} ${-top*.915}Q${right*.5} ${-top*1.02} ${right} ${-top*.93}`))}
return {draw,roof}
})()
