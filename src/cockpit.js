// ---- what the driver reads: the live map on the car's own screen, the instruments, and the projection on the windscreen ----
const Cockpit=(()=>{
const TOUCH=matchMedia('(pointer:coarse)').matches,INK='#eef4f8',DIM='#93a7b7',DARK='#070b10'
const LAND=[['#24351f','#2f4527','#17455f'],['#1c3020','#263d27','#1a4a5c'],['#38331f','#453d25','#1d4a66'],['#28341f','#37432b','#1b4d63'],['#123247','#123247','#123247'],['#6d7f8d','#8497a5','#5f7384'],['#1f3a1d','#2b4b26','#25442a']] // ground, hill side, valley side
const hour=()=>{const h=(Dusk.on?Dusk.hour:(Night.on?21.6:10.2)+t/3600)%24,m=Math.floor(h*60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')}
const {text,dial,needle}=Cars.ink
// An arrow for the next bend: dir -1 left, 0 straight on, 1 right
function arrow(c,x,y,r,dir,tight,col){
 c.save();c.translate(x,y);c.scale(dir<0?-1:1,1);c.strokeStyle=c.fillStyle=col;c.lineWidth=r*.26;c.lineCap='butt';c.lineJoin='round';c.beginPath()
 if(!dir){c.moveTo(0,r);c.lineTo(0,-r*.35);c.stroke();c.beginPath();c.moveTo(0,-r*1.05);c.lineTo(-r*.52,-r*.25);c.lineTo(r*.52,-r*.25)}
 else{const q=tight?.0:-.30;c.moveTo(-r*.55,r);c.lineTo(-r*.55,r*.10);c.quadraticCurveTo(-r*.55,-r*.45,r*.05,-r*.45+q*r*.2);c.lineTo(r*.28,-r*(.45-q*.35));c.stroke();c.beginPath();c.translate(r*.30,-r*(.45-q*.35));c.rotate(q);c.moveTo(r*.72,0);c.lineTo(-r*.05,-r*.50);c.lineTo(-r*.05,r*.50)}
 c.closePath();c.fill();c.restore()}
// The road ahead as seen from above and behind, with the land beside it, the other cars and the traffic light
function nav(c,X,Y,W,H,col){
 if(garage){ // no road yet: the screen greets
  c.save();c.beginPath();c.rect(X,Y,W,H);c.clip();const g=c.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,'#101a26');g.addColorStop(1,'#060a10');c.fillStyle=g;c.fillRect(X,Y,W,H);c.textAlign='left';c.textBaseline='alphabetic';c.font='italic 900 '+Math.round(H*.27)+'px Race';const a=c.measureText('DRIVE ').width,b=c.measureText('X').width,x=X+(W-a-b)/2,y=Y+H*.56;c.fillStyle='#fff';c.fillText('DRIVE',x,y);c.fillStyle='#daff39';c.fillText('X',x+a,y)
  c.textAlign='center';c.font='600 '+Math.round(H*.082)+'px Road';c.fillStyle='#b4c6d8';c.fillText(playerName?'Welcome, '+playerName:'Welcome',X+W/2,Y+H*.73,W*.86);c.fillStyle=col;c.fillRect(X+W/2-H*.13,Y+H*.83,H*.26,Math.max(2,H*.014));c.restore();return}
 const night=Night.level,[land,hill,valley]=LAND[courseId],E=62,F=H*.90,up=Y+H*.17,cw=W*.36,L0=TOUCH?X+W-cw+10*H/206:X+12*H/206,cx=X+W*(TOUCH?.345:.655),a=angle(s)+Wild.turn,me=p(s,Wild.loose?w:0),cs=cos(a),sn=sin(a),reach=230+v*3.2
 const at=(d,off,high=0)=>{const q=p(d,off).sub(me),r=q.x*cs+q.z*sn,f=q.x*sn-q.z*cs,D=Math.max(9,f+E);return [cx+F*r/D,up+F*(43-high)/D,D]}
 c.save();c.beginPath();c.rect(X,Y,W,H);c.clip()
 let g=c.createLinearGradient(0,up,0,Y+H);g.addColorStop(0,'#0c1319');g.addColorStop(.14,land);g.addColorStop(1,land);c.fillStyle=g;c.fillRect(X,Y,W,H)
 const last=loops()&&!endless()?L+20:circuit||endless()?Infinity:L+20,from=circuit||endless()?s-46:Math.max(-20,s-46),to=Math.min(last,s+reach),ds=[];for(let d=from;d<to;d+=d<s+90?5:11)ds.push(d);ds.push(to)
 const strip=(lo,hi,fill)=>{c.beginPath();ds.forEach((d,i)=>{const q=at(d,lo);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});for(let i=ds.length;i--;){const q=at(ds[i],hi);c.lineTo(q[0],q[1])}c.closePath();c.fillStyle=fill;c.fill()}
 strip(16,130,valley);strip(-130,-14,hill)
 if(courseId<4||courseId===5){c.lineWidth=1;c.strokeStyle='#ffffff1c';for(const o of [-30,-48,-70,-98]){c.beginPath();ds.forEach((d,i)=>{const q=at(d,o+7*sin(d/23+o));i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke()}}
 const half=Roads.HALF[courseId];strip(-half-2.6,half+2.6,'#05080b');strip(-half-1.1,half+1.1,courseId===6?'#b9a58c':courseId===5?'#f4f8fb':'#c9d3da')
 for(const q of Roads.SPANS[courseId])for(const turn of circuit?[Math.floor(s/L)*L,Math.floor(s/L+1)*L]:[0]){const i=q.from+turn,j=q.to+turn;if(j<from||i>to)continue;const keep=ds.splice(0);for(let d=Math.max(i,from);d<Math.min(j,to);d+=6)ds.push(d);ds.push(Math.min(j,to));strip(-half-1.1,half+1.1,q.kind==='bridge'?'#ffffff':'#5a6874');ds.splice(0,ds.length,...keep)}
 const all=ds.splice(0);for(const d of all)if(d>=s)ds.push(d);ds.unshift(s);strip(-half*.52,half*.52,col);ds.splice(0,ds.length,...all)
 // houses of the village, as small blocks
 if(courseId===0)for(let i=1010+32*Math.ceil((s-40-1010)/32);i<Math.min(2066,s+190);i+=32)if(i>1000)for(const r of [-1,1]){const [x0,y0,D]=at(i,r*11.5),[x1,y1]=at(i+9,r*11.5),h=F*7/D,k=F*6/D*r;c.fillStyle='#8d7f6d';c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineTo(x1,y1-h);c.lineTo(x0,y0-h);c.fill();c.fillStyle='#c0563a';c.beginPath();c.moveTo(x0,y0-h);c.lineTo(x1,y1-h);c.lineTo(x1+k,y1-h*1.05);c.lineTo(x0+k,y0-h*1.05);c.fill()}
 const spot=(d,x,fill,big)=>{if(d-s<-40||d-s>reach)return;const [px,py,D]=at(d,x,.8),r=Math.max(2.4,F*big/D);c.beginPath();c.ellipse(px,py,r,r*.72,0,0,2*PI);c.fillStyle=fill;c.fill();c.lineWidth=Math.max(1,r*.25);c.strokeStyle='#05080bcc';c.stroke()}
 for(const b of Jam.list)spot(b.d,b.x,'#f3f6f8',1.45);if(raceMode)for(const b of rivals)if(!b.finished)spot(b.d,b.x,'#ff7946',1.8)
 if(Signal.on&&Signal.line-s>-20&&Signal.line-s<reach){const [x0,y0]=at(Signal.line,half+3),[x1,y1,D]=at(Signal.line,half+3,9);c.strokeStyle='#05080b';c.lineWidth=Math.max(1.5,F*.8/D);c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();c.beginPath();c.arc(x1,y1,Math.max(4,F*2.6/D),0,2*PI);c.fillStyle={red:'#ff3f2c',amber:'#ffb52e',green:'#2fd58a'}[Signal.state];c.fill();c.lineWidth=2;c.stroke()}
 // off the road: the straight way back to it
 if(Wild.loose){const [x0,y0]=at(s,w,.5),[x1,y1]=at(s,0,.5);c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.setLineDash([H*.03,H*.03]);c.strokeStyle='#daff39';c.lineWidth=H*.018;c.stroke();c.setLineDash([])}
 // you
 const [mx,my]=at(s,w,.5),z=H*.075;c.save();c.translate(mx,my);c.scale(1,.80);c.rotate(yaw-Wild.turn);c.beginPath();c.moveTo(0,-z*1.15);c.lineTo(-z*.80,z*.85);c.lineTo(0,z*.45);c.lineTo(z*.80,z*.85);c.closePath();c.fillStyle='#fff';c.shadowColor='#000';c.shadowBlur=z*.5;c.fill();c.restore()
 // dusk and night make the map darker, as in a real car
 if(night>.02){c.fillStyle='rgba(4,8,18,'+(.42*night).toFixed(2)+')';c.fillRect(X,Y,W,H);const [qx,qy]=at(s,w,.5);const m=c.createRadialGradient(qx,qy,0,qx,qy,H*.5);m.addColorStop(0,'rgba(255,240,200,'+(.20*night).toFixed(2)+')');m.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=m;c.fillRect(X,Y,W,H)}
 // the card: next bend, road, how far
 const u=H/206,edge=TOUCH?X+W:X;g=c.createLinearGradient(edge,0,TOUCH?edge-cw*1.12:edge+cw*1.12,0);g.addColorStop(0,'#070b10f5');g.addColorStop(.82,'#070b10e0');g.addColorStop(1,'#070b1000');c.fillStyle=g;c.fillRect(TOUCH?X+W-cw*1.12:X,Y,cw*1.12,H)
 const n=garage?null:bendAhead(),hint=Signal.note(),far=n?Math.round(n.dist/10)*10:0
 if(hint){c.beginPath();c.arc(L0+21*u,Y+42*u,15*u,0,2*PI);c.fillStyle=hint.kind==='go'?'#2fd58a':'#ff3f2c';c.fill();text(c,hint.kind==='go'?'Go':Signal.left?Math.ceil(Signal.left)+' s':Math.max(0,Math.round(Signal.line-s-2))+' m',L0+48*u,Y+54*u,34*u,INK,'Road','left')}
 else if(Wild.loose&&!garage){c.save();c.translate(L0+20*u,Y+42*u);c.rotate(Wild.way);arrow(c,0,0,22*u,0,false,'#daff39');c.restore();text(c,Math.round(Wild.metres()/5)*5+' m',L0+52*u,Y+54*u,34*u,INK,'Road','left')}
 else{arrow(c,L0+20*u,Y+42*u,22*u,n?n.dir:0,n&&n.tight,n&&n.fast?'#ff8a5c':INK);text(c,n?(far?far+' m':'Now'):'Ahead',L0+52*u,Y+54*u,(n?34:26)*u,INK,'Road','left')}
 text(c,courseNames[courseId],L0,Y+98*u,21*u,INK,'Road','left',cw-14*u)
 text(c,((loops()?roamed+Math.max(0,s):Math.max(0,finishAt()-s))/1000).toFixed(1)+(loops()?' km driven':' km to go'),L0,Y+124*u,17*u,DIM,'Road','left',cw-14*u)
 text(c,roam?'Free drive':raceMode?PLACE[ranking()]+' of '+field.length:'Time trial',L0,Y+162*u,17*u,DIM,'Road','left',cw-14*u);text(c,fmt(t),L0,Y+188*u,22*u,INK,'Road','left')
 // the clock, with the sun or the moon beside it
 g=c.createLinearGradient(0,Y,0,Y+38*u);g.addColorStop(0,'#070b10cc');g.addColorStop(1,'#070b1000');c.fillStyle=g;const R0=TOUCH?X+W-cw:X+W,l0=TOUCH?X:X+cw;c.fillRect(l0,Y,W-cw,38*u);text(c,hour(),R0-12*u,Y+25*u,20*u,INK,'Road','right')
 const o=[R0-80*u,Y+18*u];c.beginPath();c.arc(...o,6*u,0,2*PI);c.fillStyle=night>.5?'#cfe0f5':'#ffc94d';c.fill();if(night>.5){c.beginPath();c.arc(o[0]+3*u,o[1]-2*u,5.4*u,0,2*PI);c.fillStyle='#0c1319';c.fill()}
 text(c,Night.level>.5?'9°':courseId===5?'-4°':'18°',l0+16*u,Y+25*u,18*u,DIM,'Road','left');c.restore()}
// ---- instruments of the cars with a built interior ----
let woke=-1e4
const sweep=(now,most)=>{const k=(performance.now()-woke)/620;return k<2?Math.max(now,most*(k<1?k:2-k)**1.3):now} // the needles run up once when you sit down
const kmh=()=>Math.round(v*3.6),round=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,2*PI);const g=c.createRadialGradient(x,y,r*.2,x,y,r);g.addColorStop(0,'#1a1f25');g.addColorStop(1,'#07090c');c.fillStyle=g;c.fill()}
const bar=(c,x,y,W,H,k,col,back='#ffffff1f')=>{c.fillStyle=back;c.beginPath();c.roundRect(x,y,W,H,H/2);c.fill();if(k>.01){c.fillStyle=col;c.beginPath();c.roundRect(x,y,Math.max(H,W*clamp(k,0,1)),H,H/2);c.fill()}}
const REVS=(n,red)=>({a:-2.30,b:2.30,n,red,minor:'#8a949c',size:.17,label:k=>k}),SPEED={a:-2.30,b:2.30,n:8,minor:'#8a949c',size:.16,skip:2,label:k=>k*40}
const FACE={
 // GT-R: the rev counter in the middle, speed to its left, boost and forces to its right
 3(c,W,H){c.fillStyle='#050608';c.fillRect(0,0,W,H);const m=W/2,y=H*.53,R=H*.46
  round(c,W*.175,y+6,R*.80);dial(c,W*.175,y+6,R*.77,SPEED);needle(c,W*.175,y+6,R*.75,SPEED,sweep(v*3.6,320)/40,'#ff4a26');text(c,'km/h',W*.175,y+R*.50,15,DIM)
  round(c,m,y,R*1.02);const o=REVS(9,7);dial(c,m,y,R*.99,o);needle(c,m,y,R*.96,o,sweep(rpm,9000)/1000,'#ff4a26');c.beginPath();c.arc(m,y,R*.44,0,2*PI);c.fillStyle='#050608';c.fill();c.lineWidth=2;c.strokeStyle='#ffffff30';c.stroke();text(c,kmh(),m,y+16,52,INK);text(c,'km/h',m,y+38,14,DIM);text(c,reverse?'R':'M'+gear,m,y+R*.80,28,rpm>6500?'#ff4a26':'#fff')
  const x=W*.695;text(c,'BOOST',x,40,14,DIM,'Road','left');bar(c,x,50,W*.265,12,clamp((rpm-1500)/4500,0,1)*(acc<-2?.15:1),'#ff4a26');text(c,'G-FORCE',x,96,14,DIM,'Road','left');text(c,Math.min(9.9,Math.hypot(acc,corner)/9.81).toFixed(1),x+W*.265,100,26,INK,'Road','right');text(c,'NITRO',x,136,14,DIM,'Road','left');bar(c,x,146,W*.265,12,nitroOn?1:nitroLeft(),'#17d9ff');text(c,hour(),x,214,28,INK,'Road','left');text(c,Math.round(76+8*Math.min(1,t/90))+' °C',x+W*.265,214,22,DIM,'Road','right')},
 // G 63: two rings on one wide screen, the forces between them
 4(c,W,H){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0c1118');g.addColorStop(1,'#04060a');c.fillStyle=g;c.fillRect(0,0,W,H);const y=H*.52,R=H*.42
  const ring=(x,k,col,big,small,marks)=>{c.lineWidth=11;c.lineCap='round';c.beginPath();c.arc(x,y,R,PI*.75,PI*2.25);c.strokeStyle='#ffffff1a';c.stroke();c.beginPath();c.arc(x,y,R,PI*.75,PI*(.75+1.5*clamp(k,.004,1)));c.strokeStyle=col;c.shadowColor=col;c.shadowBlur=14;c.stroke();c.shadowBlur=0;c.lineCap='butt';marks.forEach((q,i)=>{const a=PI*(.75+1.5*i/(marks.length-1));text(c,q,x+cos(a)*R*.76,y+sin(a)*R*.76+5,14,DIM)});text(c,big,x,y+17,58,INK);text(c,small,x,y+42,15,DIM)}
  ring(W*.20,sweep(v*3.6,280)/280,'#35b8ff',kmh(),'km/h',[0,40,80,120,160,200,240,280]);ring(W*.80,sweep(rpm,8000)/8000,rpm>6400?'#ff4a3a':'#35b8ff',reverse?'R':gear,(rpm/1000).toFixed(1)+' x1000',[0,1,2,3,4,5,6,7,8])
  const x=W/2,q=58;c.strokeStyle='#ffffff2c';c.lineWidth=1.5;for(const r of [q,q*.5]){c.beginPath();c.arc(x,y-6,r,0,2*PI);c.stroke()}c.beginPath();c.moveTo(x-q,y-6);c.lineTo(x+q,y-6);c.moveTo(x,y-6-q);c.lineTo(x,y-6+q);c.stroke();c.beginPath();c.arc(x+clamp(corner/9.81,-1.1,1.1)*-q*.9,y-6+clamp(acc/9.81,-1.1,1.1)*q*.9,8,0,2*PI);c.fillStyle='#35b8ff';c.fill();text(c,Math.min(9.9,Math.hypot(acc,corner)/9.81).toFixed(1)+' G',x,H-16,18,INK);text(c,hour(),x,24,18,DIM)},
 // Rally: one bar for the engine, the gear as large as possible, lights that say when to change
 5(c,W,H){c.fillStyle='#04060a';c.fillRect(0,0,W,H);const top=cars[choice].red,k=clamp(sweep(rpm,top)/top,0,1),n=30;for(let i=0;i<n;i++){const on=i/n<k,q=i/n;c.fillStyle=on?(q>.86?'#ff3b28':q>.68?'#ffc02e':'#b4ff1c'):'#ffffff14';c.fillRect(16+i*(W-32)/n,16,(W-32)/n-4,44+q*20)}
  text(c,reverse?'R':gear,W/2,202,150,rpm>top*.90?'#ff3b28':INK);text(c,kmh(),86,150,60,INK);text(c,'km/h',86,176,17,DIM);text(c,Rally.on?'STAGE':'TIME',W-88,112,16,DIM);text(c,fmt(t),W-88,144,30,INK);text(c,Rally.on?(Math.max(0,finishAt()-s)/1000).toFixed(2)+' km':hour(),W-88,184,24,'#b4ff1c');bar(c,24,222,150,9,1-clamp(t/900,0,.8),'#b4ff1c');bar(c,W-174,222,150,9,nitroOn?1:nitroLeft(),'#17d9ff')},
 // Defender: plain round dials with green light behind them
 6(c,W,H){c.fillStyle='#0a0c0b';c.fillRect(0,0,W,H);const col='#e8f3e6',o={a:-2.30,b:2.30,n:8,minor:'#9fb49d',size:.19,skip:2,label:k=>k*20},r=H*.45,y=H*.51;round(c,W*.135,y,r);dial(c,W*.135,y,r*.96,o);needle(c,W*.135,y,r*.93,o,sweep(v*3.6,160)/20,'#ff6a2a');text(c,kmh(),W*.135,y+r*.60,26,col)
  round(c,W*.405,y,r*.92);const q=REVS(6,5);dial(c,W*.405,y,r*.88,{...q,minor:'#9fb49d',size:.19});needle(c,W*.405,y,r*.85,q,sweep(rpm,6000)/1000,'#ff6a2a');text(c,'x1000',W*.405,y+r*.55,15,'#9fb49d')
  const small=(x,k,word)=>{const R=H*.30,Y=H*.44;round(c,x,Y,R);const w={a:-1.2,b:1.2,n:4,minor:'#9fb49d',size:.2,skip:9,label:()=>''};dial(c,x,Y,R*.94,w);needle(c,x,Y,R*.9,w,k*4,'#ff6a2a');text(c,word,x,H*.94,17,'#9fb49d')};small(W*.655,.78-Math.min(.6,t/2400),'FUEL');small(W*.875,.30+.2*Math.min(1,t/120),'TEMP');text(c,reverse?'R':gear,W*.765,H*.30,34,col)},
 // village jeep: white dials with dark figures, each behind its own ring; between them the steel of the dashboard is seen
 7(c,W,H){c.clearRect(0,0,W,H);const m=W/.392,col='#1c1f1a',at=(x,y,r)=>[W/2+(x-.265)*m,H/2-(y+.008)*m,r*m],face=(X,Y,R)=>{c.beginPath();c.arc(X,Y,R,0,2*PI);const g=c.createRadialGradient(X,Y-R*.2,R*.2,X,Y,R),n=clamp(Night.level*1.4,0,1),t=(a,b)=>Math.round(a+(b-a)*n);g.addColorStop(0,`rgb(${t(236,150)},${t(232,142)},${t(214,104)})`);g.addColorStop(1,`rgb(${t(206,92)},${t(201,84)},${t(182,58)})`);c.fillStyle=g;c.fill()}
  const scale=(X,Y,R,o)=>{const an=k=>o.a+(o.b-o.a)*k/o.n;if(o.red!==undefined){c.beginPath();c.arc(X,Y,R*.90,an(o.red)-PI/2,an(o.n)-PI/2);c.strokeStyle='#b8261c';c.lineWidth=R*.07;c.stroke()}c.strokeStyle=col;for(let k=0;k<=o.n*o.fine;k++){const big=k%o.fine===0,a=an(k/o.fine);c.beginPath();c.moveTo(X+sin(a)*R*.94,Y-cos(a)*R*.94);c.lineTo(X+sin(a)*R*(big?.78:.86),Y-cos(a)*R*(big?.78:.86));c.lineWidth=R*(big?.034:.016);c.stroke()}
   c.textBaseline='middle';for(let k=0;k<=o.n;k++)if(o.label&&k%(o.skip||1)===0){const a=an(k);text(c,o.label(k),X+sin(a)*R*.60,Y-cos(a)*R*.60,R*.20,col)}c.textBaseline='alphabetic'}
  const hand=(X,Y,R,o,k)=>{needle(c,X,Y,R*.96,o,k,'#a81d12');c.beginPath();c.arc(X,Y,R*.10,0,2*PI);c.fillStyle='#1a1b18';c.fill()}
  {const [X,Y,R]=at(.275,-.008,.0515),o={a:-2.30,b:2.30,n:7,fine:4,label:k=>k*20};face(X,Y,R);scale(X,Y,R,o);text(c,'km/h',X,Y-R*.22,R*.15,'#5a5c50');c.fillStyle='#17180f';c.beginPath();c.roundRect(X-R*.32,Y+R*.44,R*.64,R*.25,R*.04);c.fill();text(c,kmh(),X,Y+R*.64,R*.23,'#f2eed8');hand(X,Y,R,o,sweep(v*3.6,140)/20)}
  {const [X,Y,R]=at(.385,-.008,.0515),o={a:-2.30,b:2.30,n:5,fine:5,red:4.5,label:k=>k*10};face(X,Y,R);scale(X,Y,R,o);text(c,'x100 rpm',X,Y-R*.22,R*.14,'#5a5c50');text(c,reverse?'R':gear,X,Y+R*.66,R*.34,col);hand(X,Y,R,o,sweep(rpm,5000)/1000)}
  const small=(x,y,k,word,lo,hi,red)=>{const [X,Y,R]=at(x,y,.0268),o={a:-1.15,b:1.15,n:4,fine:2,red};face(X,Y,R);scale(X,Y,R,o);text(c,lo,X-R*.52,Y+R*.10,R*.24,col);text(c,hi,X+R*.52,Y+R*.10,R*.24,col);text(c,word,X,Y+R*.64,R*.28,col);hand(X,Y,R,o,k*4)}
  small(.1865,.0245,.80-Math.min(.6,t/2400),'FUEL','E','F');small(.1865,-.0405,.28+.22*Math.min(1,t/120),'TEMP','C','H',3.4);small(.1245,.0245,.34+.36*clamp(rpm/3600,0,1),'OIL','0','6');small(.1245,-.0405,.5+.14*clamp(rpm/2600,0,1),'AMP','−','+')}}
const nitroLeft=()=>nitro
// ---- the projection on the windscreen ----
let plate=null,ink=null,shown=0
function beamer(){
 const cv=document.createElement('canvas');cv.width=640;cv.height=208;ink=cv.getContext('2d');const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.minFilter=T.LinearFilter;tx.generateMipmaps=false
 plate=new T.Mesh(new T.PlaneGeometry(.46,.1495),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,toneMapped:false}));plate.renderOrder=20;plate.visible=false;car.add(plate)}
function project(){
 const c=ink,ice='#dff4ff',lime='#d4ff38',W=640,H=208;c.clearRect(0,0,W,H);c.shadowColor='#001a2acc';c.shadowBlur=9
 const wide=c=>{c.shadowColor='#001018';c.shadowBlur=12};wide(c)
 text(c,kmh(),196,120,132,ice,'Race','right');text(c,'km/h',216,120,26,ice,'Road','left');text(c,reverse?'R':gear,222,74,58,rpm>cars[choice].red*.92?'#ff7a5c':lime,'Race','left')
 const top=cars[choice].red,n=26,k=clamp(rpm/top,0,1);for(let i=0;i<n;i++){const q=i/n;c.fillStyle=q<k?(q>.88?'#ff6a4c':q>.74?'#ffd257':ice):'#dff4ff38';c.fillRect(26+i*9.6,146,6.4,14+q*9)}
 const hint=Signal.note(),b=bendAhead();if(Rally.on);else if(hint){c.beginPath();c.arc(372,84,24,0,2*PI);c.fillStyle=hint.kind==='go'?'#3ff0a0':'#ff5540';c.fill();text(c,hint.kind==='go'?'GO':Signal.left?Math.ceil(Signal.left)+' s':Math.max(0,Math.round((Signal.line-s-2)/5)*5)+' m',414,102,54,ice,'Road','left')}
 else if(b){const col=b.fast?'#ff7a5c':ice;arrow(c,372,82,40,b.dir,b.tight,col);text(c,b.dist>9?Math.round(b.dist/10)*10+' m':'NOW',426,102,52,col,'Road','left')}
 plate.material.map.needsUpdate=true}
// ---- sitting down and getting up ----
// The light in the cabin has the colour chosen as "Cabin accents"; until one is chosen, the colour that belongs to the car
const mark=(i,own)=>{const u=looks[i];return u&&u.trimColor&&u.trimColor!==stock(i).trimColor?u.trimColor:own===undefined?null:'#'+new T.Color(own).getHexString()}
const kits=[],linings=[]
function make(i){
 if(i===3)line(3,/X_CarPaint|Ext_/,0x0b0c0d,.03,(x,y,z)=>z<-.8&&y>.55) // there is a gap in front of the windscreen of this model
 const {root,steer,panels}=Cabin.build(i),cv=document.createElement('canvas');cv.width=1024;cv.height=512;const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;tx.anisotropy=4
 const lit=new T.MeshBasicMaterial({map:tx,toneMapped:false}),kit={root,steer,tx,board:cv.getContext('2d')}
 for(const [at,n,size,what] of panels){if(what==='mirror'){Cars.panel(root,[at,n,size],Cars.mirror,[.70,.08,-.40,.84]);continue}
  const h=what==='dials'?246:256,W=Math.round(h*size[0]/size[1]),y=what==='dials'?0:256;kit[what]=[W,h];Cars.panel(root,[at,n,size],lit,[0,1-(y+h)/512,W/1024,h/512])}
 kit.draw=c=>{c.save();c.beginPath();c.rect(0,0,...kit.dials);c.clip();FACE[i](c,...kit.dials);c.restore();nav(c,0,256,...kit.map,mark(i,Cabin.PLAN[i].accent))}
 root.visible=false;car.add(root);Cars.cabins[i]=kit;return kits[i]=kit}
// The Defender and the jeep have their own dashboard; they only need live dials and a navigation unit, and the Defender doors and roof that can be seen from inside
function fitOut(i){if(i===7){jeep();return}
 const P={...Cabin.PLAN[4],floor:.55,foot:[1.25],accent:0xffb35c,roof:0x9a9c98},b=Cabin.bench(P),root=new T.Group,mapAt=Cabin.screen(b,[.140,1.262,-.858],.208,.120,.42,-.16,.026);for(const r of [-1,1])b.add('red',Cabin.slab(.012,.036,.020,.004),[.140+r*.112*cos(.42),1.262,-.858-r*.112*sin(.42)],[0,.42,0]);b.add('metal',Cabin.pipe([[.13,1.30,-.97],[.135,1.285,-.92],[.140,1.262,-.875]],.012));b.finish(root)
 const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;const lit=new T.MeshBasicMaterial({map:tx,toneMapped:false}),W=Math.round(256*208/120),D=Math.round(200*.366/.094)
 Cars.panel(root,mapAt,lit,[0,0,W/1024,.5]);Cars.panel(root,[[.538,1.176,-1.052],[.287,.0,.958],[.366,.094]],lit,[0,1-200/512,D/1024,200/512])
 const k=Cars.cabins[6]??={};Object.assign(k,{root,tx,board:cv.getContext('2d'),draw:c=>{c.save();c.beginPath();c.rect(0,0,D,200);c.clip();FACE[6](c,D,200);c.restore();nav(c,0,256,W,256,mark(6,0xffb35c))}});root.visible=false;car.add(root);kits[6]=k
 // the inside of the body panels
 line(6,/X_CarPaint|Ext_Dark/,0x55585a,.22)}
// In the jeep the map stands on a bracket that is screwed to the dashboard, beside the wheel
function jeep(){
 const b=Cabin.bench({...Cabin.PLAN[4],accent:0xffb35c}),root=new T.Group,X=.012,Y=1.222,Z=-.405,yaw=.40,[MW,MH]=[.196,.112],mapAt=Cabin.screen(b,[X,Y,Z],MW,MH,yaw,-.16,.024),cv=document.createElement('canvas'),A=720,B=246,W=Math.round(256*MW/MH)
 b.add('metal',Cabin.pipe([[X-.012,1.118,-.500],[X-.012,1.150,-.490],[X-.010,1.195,-.452],[X-.004,Y,Z-.018]],.0075));b.add('metal',Cabin.slab(.052,.040,.010,.006,.002),[X-.012,1.106,-.494],[-.20,0,0]);for(const q of [-1,1])b.add('chrome',Cabin.knob(.0045,.004,8),[X-.012+q*.018,1.106,-.488],[-.20,0,0]);b.add('plastic',Cabin.knob(.017,.022,18),[X-.006,Y-.004,Z-.026],[-.16,yaw,0]);b.finish(root)
 cv.width=1024;cv.height=512;const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;tx.anisotropy=4;const lit=new T.MeshBasicMaterial({map:tx,toneMapped:false}),dials=new T.MeshBasicMaterial({map:tx,transparent:true})
 Cars.panel(root,mapAt,lit,[0,0,W/1024,.5]);Cars.panel(root,[[.265,1.0355,-.4502],[0,.1987,.980],[.392,.134]],dials,[0,1-B/512,A/1024,B/512])
 const k=Cars.cabins[7]??={};Object.assign(k,{root,tx,board:cv.getContext('2d'),draw:c=>{c.save();c.beginPath();c.rect(0,0,A,B);c.clip();FACE[7](c,A,B);c.restore();nav(c,0,256,W,256,mark(7,0xffb35c))}});root.visible=false;car.add(root);kits[7]=k}
// The body panels of a car, seen from behind them: a material of their own, on the same points
function line(i,which,color,shade,part){
 const m=new T.MeshStandardMaterial({color,roughness:.85,metalness:0,side:T.BackSide,envMap:probeMap.texture,envMapIntensity:1});Cars.cabinCoat(m,.6);const list=[]
 imports[i].traverse(o=>{if(o.isMesh&&which.test(o.material.name)&&o.geometry.index)list.push(o)})
 for(const o of list){const g=new T.BufferGeometry,{position:q,normal}=o.geometry.attributes,ix=o.geometry.index;g.setAttribute('position',q);g.setAttribute('normal',normal);g.setAttribute('shade',new T.BufferAttribute(new Float32Array(q.count).fill(shade),1))
  if(part){const keep=[];for(let k=0;k<ix.count;k+=3){const a=ix.getX(k);if(part(q.getX(a),q.getY(a),q.getZ(a)))keep.push(a,ix.getX(k+1),ix.getX(k+2))}g.setIndex(keep)}else g.setIndex(ix)
  const x=new T.Mesh(g,m);x.matrixAutoUpdate=false;x.matrix.copy(o.matrix);x.visible=false;o.parent.add(x);linings.push([i,x])}}
const own=i=>i>2&&i<6
// The rally car's body is closed below the windows and over them. From the seat, that part of it is left out.
const hollow=[]
function open(i){if(i!==5)return;imports[i].traverse(o=>{if(!o.isMesh||!/X_CarPaint|DarkGlass|Ext_/.test(o.material.name)||!o.geometry.index)return;const g=o.geometry,q=g.attributes.position,ix=g.index,keep=[],m=(n,f)=>(q[f](ix.getX(n))+q[f](ix.getX(n+1))+q[f](ix.getX(n+2)))/3,shell=[]
 for(let k=0;k<ix.count;k+=3){const x=abs(m(k,'getX')),y=m(k,'getY'),z=m(k,'getZ');if(!(z>-.80&&z<1.74&&y>.25&&(y>.965?x<.80:x<.70)))keep.push(ix.getX(k),ix.getX(k+1),ix.getX(k+2));if(!(z>-.80&&z<1.74&&y>.25&&y<.965&&x<.70))shell.push(ix.getX(k),ix.getX(k+1),ix.getX(k+2))}
 if(keep.length===ix.count)return;const h=new T.BufferGeometry;for(const n in g.attributes)h.setAttribute(n,g.attributes[n]);h.setIndex(keep);h.boundingSphere=g.boundingSphere;const u=new T.BufferGeometry;for(const n in g.attributes)u.setAttribute(n,g.attributes[n]);u.setIndex(shell);u.boundingSphere=g.boundingSphere;hollow.push([o,g,h,u])})}
function ready(i){if(!plate)beamer();if(kits[i]||i<3||!imports[i])return;own(i)?make(i):fitOut(i);open(i)}
let was=false,clear
// from: somebody looks into the car from outside, through the windows or the open door. The body stays whole then, and the dark glass is glass.
function show(on,from=false){
 const i=choice,here=on&&!!imports[i];if(here)ready(i)
 kits.forEach((k,j)=>{if(k)k.root.visible=here&&j===i});for(const [j,x] of linings)x.visible=here&&j===i;if(!from)for(const [o,g,h] of hollow)o.geometry=here&&i===5?h:g // while the door is open, door.js puts the right one in
 for(const j of [3,4,5])if(imports[j])for(const o of (imports[j].userData.panes??=(()=>{const l=[];imports[j].traverse(o=>{if(o.isMesh&&o.material.name==='DarkGlass')l.push(o)});return l})())){o.userData.dark??=o.material;const mine=here&&j===i;o.visible=!mine||from;if(mine&&from&&!clear){clear=o.userData.dark.clone();clear.name='DarkGlass';Cars.glass(clear,.42)}o.material=mine&&from?clear:o.userData.dark}
 for(const [j,o] of Cars.innerFaces)o.visible=here&&j===i
 if(here&&!was)woke=calm.matches?-1e4:performance.now();was=here
 const live=here&&!garage;if(plate){plate.visible=live&&countdown<=0;if(live){const [x,y,z]=Cars.spec.eye,P=own(i)&&Cabin.PLAN[i];let k=P?P.beam||Math.min(.118,(y-P.foot[0])/(z-P.foot[1])-.068):i===1?.084:.105;plate.scale.setScalar(TOUCH?1.4:1);if(TOUCH)k-=.022;plate.position.set(x,y-1.25*k,z-1.25);plate.rotation.x=-k;const now=performance.now();if(now-shown>50){shown=now;project()}}}
 if(here)Cabin.lit(garage?.3:Night.level,mark(i))}
return {nav,show,ready,arrow,hour,hollow,get kits(){return kits}}
})()
