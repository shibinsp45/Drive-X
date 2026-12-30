// ---- interiors for the cars whose models come without one. Everything is built here from a few measurements: where the driver's eyes are, where the windows end. Metres, forward is -z. ----
const Cabin=(()=>{
// eye · top of the dash and its front lip · foot of the windscreen in the middle and at the sides · windows as [front top, rear top, rear foot, front foot] on the right-hand side
const PLAN={
 3:{eye:[-.37,1.13,.17],hub:.812,open:.42,beam:.092,top:.940,lip:-.415,foot:[.948,-.885,-.665],W:.745,floor:.20,
  screen:[[.583,1.305,-.086],[.745,.974,-.657]],side:[[[.655,1.270,.075],[.661,1.262,.655],[.788,1.005,.640],[.784,.978,-.394]],[[.660,1.257,.715],[.728,1.128,1.055],[.760,1.044,1.098],[.788,1.012,.700]]],back:[[.471,1.298,.944],[.546,1.096,1.584]],
  accent:0xff4a26,trim:'carbon',roof:0x2b2c2f,vents:'slim',seat:'sport',rear:true},
 4:{eye:[-.40,1.595,-.125],hub:1.282,top:1.405,lip:-.685,foot:[1.402,-.868,-.860],W:.735,floor:.62,
  screen:[[.664,1.837,-.647],[.728,1.395,-.866]],side:[[[.728,1.832,-.561],[.724,1.848,-.123],[.797,1.385,-.125],[.797,1.387,-.771]],[[.729,1.850,.073],[.729,1.849,.669],[.798,1.369,.670],[.797,1.372,.104]],[[.728,1.855,.868],[.731,1.830,1.803],[.794,1.394,1.891],[.794,1.394,.898]]],back:[[.425,1.806,1.958],[.426,1.394,2.044]],
  accent:0x35b8ff,trim:'metal',roof:0x3a3b3e,vents:'round',seat:'sport',rear:true},
 5:{eye:[-.36,1.15,.20],hub:.832,open:.40,beam:.078,top:.950,lip:-.375,foot:[.955,-.757,-.750],W:.690,floor:.26,
  screen:[[.517,1.319,-.254],[.619,.980,-.753]],side:[[[.630,1.293,.003],[.628,1.297,.620],[.735,.997,.646],[.736,.995,-.284]],[[.627,1.298,.685],[.621,1.299,1.059],[.729,.997,1.306],[.734,.997,.744]]],back:[[.480,1.312,1.327],[.563,1.017,1.704]],
  accent:0xb4ff1c,trim:'plate',roof:0x4c4f53,vents:'slim',seat:'bucket',rear:false,race:true}}
const step=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,flip=q=>[-q[0],q[1],q[2]]
// ---- shapes ----
function loft(rows){const a=rows.length,b=rows[0].length,P=[],U=[],I=[];rows.forEach((r,i)=>r.forEach((q,j)=>{P.push(q[0],q[1],q[2]);U.push(i/(a-1),j/(b-1))}));for(let i=0;i<a-1;i++)for(let j=0;j<b-1;j++){const k=i*b+j;I.push(k,k+1,k+b,k+1,k+b+1,k+b)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
const soft=(pts,n)=>new T.CatmullRomCurve3(pts.map(q=>new V(q[0],q[1],q[2]||0)),false,'centripetal').getPoints(n).map(q=>[q.x,q.y,q.z])
function slab(w,h,d,r=.008,b=.002){const s=new T.Shape,x=w/2-b,y=h/2-b;r=Math.max(.0004,Math.min(r,x-.0002,y-.0002));s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,PI/2,PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,PI,PI*1.5)
 const g=new T.ExtrudeGeometry(s,{depth:Math.max(.0004,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
const pipe=(pts,r,n=24,k=8)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new V(...q)),false,'centripetal'),n,r,k)
const knob=(r,h,n=24)=>new T.LatheGeometry([[0,h],[r*.80,h],[r*.93,h-.0015],[r*.97,h*.80],[r,0]].map(q=>new T.Vector2(...q)),n).rotateX(PI/2) // looks along +z
// Everything of one material ends up in one mesh
function bench(P){
 const lots={},M=new T.Matrix4,Q=new T.Quaternion,one=new V(1,1,1),belt=P.foot[0]
 // how much daylight gets there: little in the footwell, more on top of the dash
 const light=(y,ny)=>{const k=clamp((y-P.floor)/(belt-P.floor),0,1);return y>belt+.12?.34+.2*Math.max(0,ny):(.07+.42*k*k)*(.80+.50*ny)}
 return {lots,add(key,g,at=[0,0,0],turn=[0,0,0],k=null,size=[1,1]){
  g=g.index?g.toNonIndexed():g;M.compose(new V(...at),Q.setFromEuler(new T.Euler(...turn)),one);g.applyMatrix4(M);const l=lots[key]??={P:[],N:[],U:[],S:[]},{position:p,normal:n,uv}=g.attributes
  for(let i=0;i<p.count;i++){l.P.push(p.getX(i),p.getY(i),p.getZ(i));l.N.push(n.getX(i),n.getY(i),n.getZ(i));l.U.push(uv?uv.getX(i)*size[0]:0,uv?uv.getY(i)*size[1]:0);l.S.push(clamp(k??light(p.getY(i),n.getY(i)),.02,1))}},
  finish(root){for(const [key,l] of Object.entries(lots)){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(l.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(l.N,3));g.setAttribute('uv',new T.Float32BufferAttribute(l.U,2));g.setAttribute('shade',new T.Float32BufferAttribute(l.S,1));const o=new T.Mesh(g,stuff(key,P));o.receiveShadow=true;o.castShadow=P.race&&/cloth|paint|pad/.test(key);o.frustumCulled=false;root.add(o)}}}}
// ---- materials ----
const shelf={},glowing=[]
let weave=null
function carbon(){if(weave)return weave;const c=document.createElement('canvas');c.width=c.height=32;const q=c.getContext('2d');for(let y=0;y<4;y++)for(let x=0;x<4;x++){const over=(x+y)%4<2,g=over?q.createLinearGradient(x*8,0,x*8+8,0):q.createLinearGradient(0,y*8,0,y*8+8);g.addColorStop(0,'#1b1d20');g.addColorStop(.5,over?'#565b61':'#34383d');g.addColorStop(1,'#15171a');q.fillStyle=g;q.fillRect(x*8,y*8,8,8)}weave=new T.CanvasTexture(c);weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.colorSpace=T.SRGBColorSpace;weave.anisotropy=8;return weave}
const BOOK={ // colour, roughness, metalness, grain of leather
 pad:[0x17181a,.72,0,1],hide:[0x151618,.58,0,1],cloth:[0x2b2c2f,.95,0,.6],floor:[0x101113,.97,0,1.6],plastic:[0x1c1e21,.55,0,.25],gloss:[0x050607,.10,0,0],chrome:[0xc4c8cc,.20,1,0],metal:[0x8d9297,.34,1,0],carbon:[0xffffff,.24,.15,0],plate:[0x9a9fa4,.46,.85,0],paint:[0x7f868c,.48,0,0],red:[0xc01712,.45,0,0],seam:[0x8d949b,.7,0,0]}
function stuff(key,P){
 const name=key+(key==='cloth'?P.roof:key==='hide'?'':'');if(shelf[name])return shelf[name]
 if(key==='glow'){const m=new T.MeshBasicMaterial({color:P.accent,side:T.DoubleSide});m.userData.base=new T.Color(P.accent);glowing.push(m);return m}
 const [color,roughness,metalness,grain]=BOOK[key],m=new T.MeshStandardMaterial({color:key==='cloth'?P.roof:color,roughness,metalness,side:T.DoubleSide,envMap:probeMap.texture,envMapIntensity:1.05,map:key==='carbon'?carbon():null})
 if(key==='carbon')m.map.repeat.set(70,70)
 Cars.cabinCoat(m,grain,key==='hide'?'seat':key==='seam'?'seam':null);return shelf[name]=m}
// ---- the parts ----
function dash(b,P){
 const [xd]=P.eye,W=P.W,zb=x=>mix(P.foot[1],P.foot[2],Math.pow(abs(x)/W,2.4)),near=x=>1-step(.10,.27,abs(x-xd)),wrap=x=>.055*Math.pow(abs(x)/W,7),N=44,xs=[...Array(N+1).keys()].map(i=>mix(-W,W,i/N)),{top:y,lip:z}=P
 b.add('pad',loft(xs.map(x=>{const f=z+wrap(x),h=near(x)*.010,a=zb(x);return soft([[x,P.foot[0]-.05,a-.015],[x,Math.min(P.foot[0],y)-.004,a+.03],[x,y-.002+h*.5,mix(a,f,.5)],[x,y+h,f-.06],[x,y-.004+h,f-.016],[x,y-.022+h*.4,f],[x,y-.042,f-.008],[x,y-.054,f-.030]],26)})))
 const face=x=>z+wrap(x)-.036-.062*near(x)
 b.add(P.trim==='carbon'?'carbon':P.trim==='metal'?'gloss':'plate',loft(xs.map(x=>[[x,y-.052,face(x)+.004],[x,y-.075,face(x)],[x,y-.120,face(x)],[x,y-.172,face(x)+.002]])),undefined,undefined,null,[2*W,.12]) // the band with the instruments
 b.add('hide',loft(xs.map(x=>{const f=z+wrap(x);return soft([[x,y-.166,f-.034-.05*near(x)],[x,y-.176,f-.006],[x,y-.200,f+.006],[x,y-.245,f-.002],[x,y-.315,f-.050],[x,y-.40,f-.15],[x,P.floor+.10,f-.30]],20)})))
 // the seam along the lip, stitch by stitch, and a line of light under it
 for(let x=-W+.03;x<W-.03;x+=.0135)b.add('seam',new T.BoxGeometry(.0085,.0016,.0022),[x,y+.0022+near(x)*.010,z+wrap(x)-.040],[0,0,0],.5)
 b.add('glow',loft(xs.map(x=>[[x,y-.0545,z+wrap(x)-.024-.010*near(x)],[x,y-.0575,z+wrap(x)-.024-.010*near(x)]])))
 if(P.trim!=='carbon')b.add('chrome',loft(xs.filter(x=>near(x)<.02||1).map(x=>[[x,y-.168,face(x)+.012],[x,y-.1705,face(x)+.014],[x,y-.173,face(x)+.012]])))
 // the hood over the instruments
 const arc=(w,h,q)=>[...Array(25).keys()].map(i=>{const a=PI*i/24,c=cos(a),s=sin(a);return [xd-w*Math.sign(c)*Math.pow(abs(c),.55),y-.172+h*Math.pow(s,.55),q]})
 b.add('pad',loft([arc(.176,.168,z-.115),arc(.178,.170,z-.02),arc(.186,.180,z-.002),arc(.189,.184,z+.004),arc(.186,.182,z+.009),arc(.177,.171,z+.006),arc(.172,.165,z-.012),arc(.168,.160,z-.105)]),undefined,undefined,null)
 b.add('plastic',loft([arc(.17,.165,z-.106),arc(.001,.080,z-.106)]),undefined,undefined,.05)
 // the wall behind it all, and under the bonnet
 if(P.beam===.092)b.add('plastic',new T.PlaneGeometry(1.5,.75),[0,P.foot[0]-.035,-1.27],[-PI/2,0,0],.02)
 b.add('plastic',new T.PlaneGeometry(2*W+.06,P.foot[0]-P.floor+.02),[0,(P.foot[0]+P.floor)/2-.03,P.foot[1]+.035],undefined,.05)
 return {face,near,wrap}}
function vent(b,x,y,z,w,h,yaw=0){
 const at=(dx,dy,dz)=>[x+dx*cos(yaw)+dz*sin(yaw),y+dy,z-dx*sin(yaw)+dz*cos(yaw)],turn=[0,yaw,0]
 b.add('plastic',slab(w,h,.022,.012),at(0,0,-.012),turn,.03);const o=slab(w+.008,h+.008,.008,.013,.0025);b.add('gloss',o,at(0,0,-.004),turn)
 b.add('plastic',slab(w-.006,h-.006,.004,.010),at(0,0,.0008),turn,.03)
 for(let i=0;i<4;i++)b.add('plastic',new T.BoxGeometry(w-.012,.0022,.016),at(0,(i-1.5)*(h-.006)/4,.001),[.35,yaw,0],.22)
 b.add('chrome',slab(.010,.014,.012,.002),at(w*.12,0,.008),turn);b.add('chrome',slab(w-.004,.0022,.004,.001,.0006),at(0,-h/2+.001,.004),turn)}
function turbine(b,x,y,z,r,yaw=0){
 const g=[];b.add('gloss',new T.CircleGeometry(r*1.05,28),[x,y,z-.004],[0,yaw,0],.03);b.add('chrome',new T.TorusGeometry(r,.0040,10,36),[x,y,z+.004],[0,yaw,0]);b.add('chrome',new T.TorusGeometry(r*.80,.0016,8,32),[x,y,z+.006],[0,yaw,0]);b.add('glow',new T.TorusGeometry(r*.90,.0011,6,32),[x,y,z+.003],[0,yaw,0])
 for(let i=0;i<9;i++){const a=i/9*2*PI,o=new T.BoxGeometry(.0024,r*.62,.014);o.rotateY(.6);o.translate(0,r*.47,0);o.rotateZ(a);b.add('metal',o,[x,y,z+.002],[0,yaw,0])}b.add('chrome',knob(r*.20,.012,18),[x,y,z+.002],[0,yaw,0])}
// A glass screen in its frame. Returns where the live picture goes.
function screen(b,at,w,h,yaw,lean,thick=.012){const M=new T.Matrix4().compose(new V(...at),new T.Quaternion().setFromEuler(new T.Euler(lean,yaw,0,'YXZ')),new V(1,1,1)),g=slab(w+.018,h+.018,thick,.010,.003);g.applyMatrix4(M);b.add('gloss',g);const e=slab(w+.021,h+.021,thick*.5,.011,.001);e.translate(0,0,-thick*.22);e.applyMatrix4(M);b.add('metal',e);const n=new V(0,0,1).transformDirection(M);return [at.map((q,i)=>q+n.getComponent(i)*(thick/2+.0008)),n.toArray(),[w,h]]}
function middle(b,P){ // centre stack, console, gear lever
 const y=P.top,z=P.lip,f=P.floor,low=P.race?f+.10:f+.32,end=P.eye[2]+.30,w=.128
 const spine=soft([[0,y-.176,z+.000],[0,y-.215,z+.016],[0,y-.30,z+.045],[0,Math.max(low+.07,y-.40),z+.085],[0,low+.012,z+.170],[0,low,z+.27],[0,low+.004,end-.12],[0,low+.050,end-.05],[0,low+.055,end]],40)
 const wide=i=>mix(w,.098,step(.25,.6,i/40))
 b.add(P.race?'plate':'plastic',loft(spine.map((q,i)=>{const a=wide(i),n=[...Array(9).keys()].map(k=>{const e=k/4-1;return [a*e,q[1]-.004*Math.pow(abs(e),6),q[2]-.004*Math.pow(abs(e),6)]});return [[-a-.004,f,q[2]-.02],[-a-.002,q[1]-.02,q[2]-.006],...n,[a+.002,q[1]-.02,q[2]-.006],[a+.004,f,q[2]-.02]]})))
 if(P.race){ // switches in rows, a red start button, fuses
  for(let r=0;r<2;r++)for(let i=0;i<5;i++){const x=-.092+i*.046,Y=y-.205-r*.052,Z=z+.021+r*.018;b.add('metal',knob(.0085,.006,6),[x,Y,Z],[-.25,0,0]);b.add('chrome',new T.CylinderGeometry(.0022,.0028,.026,8),[x,Y+((i+r)%2?-.006:.006),Z+.014],[PI/2+((i+r)%2?.45:-.45),0,0]);b.add(i%3?'plastic':'red',slab(.022,.005,.001,.001,.0002),[x,Y+.020,Z-.001],[-.25,0,0])}
  b.add('red',knob(.020,.014,28),[-.078,y-.325,z+.060],[-.42,0,0]);b.add('metal',new T.TorusGeometry(.024,.003,8,28),[-.078,y-.325,z+.060],[-.42,0,0]);for(const x of [-.02,.03,.08])b.add('plastic',knob(.013,.016,18),[x,y-.325,z+.058],[-.42,0,0])
  // tall gear lever and handbrake
  const g=P.eye[2]-.30;b.add('metal',pipe([[-.055,low,g+.02],[-.06,low+.18,g+.01],[-.075,y-.215,g-.03]],.0085));b.add('red',new T.SphereGeometry(.024,20,14),[-.076,y-.195,g-.032]);b.add('hide',new T.ConeGeometry(.052,.09,18,1,true),[-.055,low+.045,g+.02])
  b.add('metal',pipe([[.045,low,g+.12],[.045,low+.16,g+.06],[.040,y-.235,g]],.0095));b.add('pad',pipe([[.044,low+.19,g+.045],[.040,y-.225,g]],.015,10))
 }else{
  // climate: two knobs with a small display in each, a row of keys, the start button
  const k=[-.36,0,0],Y=y-.262,Z=z+.036;b.add('gloss',slab(.232,.052,.006,.008),[0,Y,Z],k);for(const x of [-.083,.083]){b.add('metal',knob(.0205,.017,36),[x,Y,Z+.004],k);b.add('gloss',new T.CircleGeometry(.0145,24),[x,Y+.0068,Z+.0200],k);b.add('glow',new T.RingGeometry(.0148,.0158,28),[x,Y+.0070,Z+.0206],k)}
  for(let i=0;i<6;i++)b.add('plastic',slab(.028,.017,.007,.003),[-.080+i*.032,y-.316,z+.057],[-.38,0,0]);for(let i=0;i<6;i++)b.add('glow',slab(.010,.0014,.001,.0005,.0002),[-.080+i*.032,y-.3155,z+.0614],[-.38,0,0])
  // console: glossy plate, lever in its boot, cup holders, arm rest
  const g=P.eye[2]-.24;b.add(P.trim==='carbon'?'carbon':'gloss',slab(.168,.30,.006,.018),[0,low+.006,g+.02],[-PI/2,0,0]);b.add('metal',slab(.172,.304,.004,.019),[0,low+.004,g+.02],[-PI/2,0,0])
  b.add('hide',new T.CylinderGeometry(.020,.040,.05,20,1,true),[-.030,low+.03,g-.055]);b.add('chrome',new T.TorusGeometry(.040,.0025,8,28),[-.030,low+.009,g-.055],[PI/2,0,0]);b.add('metal',new T.CylinderGeometry(.007,.008,.05,12),[-.030,low+.065,g-.057]);const h=slab(.046,.060,.062,.016,.008);b.add('hide',h,[-.030,low+.112,g-.060],[-.15,0,0]);b.add('chrome',slab(.030,.004,.064,.002,.001),[-.030,low+.142,g-.062],[-.15,0,0])
  b.add('red',knob(.0165,.008,28),[.048,low+.009,g-.075],[-PI/2,0,0]);b.add('chrome',new T.TorusGeometry(.0185,.002,8,28),[.048,low+.010,g-.075],[PI/2,0,0]);for(let i=0;i<3;i++)b.add('plastic',slab(.034,.018,.008,.004),[.048,low+.010,g-.030+i*.024],[-PI/2,0,0])
  for(const x of [-.036,.040]){b.add('plastic',new T.CylinderGeometry(.034,.030,.05,28,1,true),[x,low-.012,g+.105],undefined,.05);b.add('chrome',new T.TorusGeometry(.035,.0026,8,32),[x,low+.011,g+.105],[PI/2,0,0])}
  const arm=slab(.17,.24,.05,.03,.014);b.add('hide',arm,[0,low+.058,end+.03],[-PI/2,0,0])}}
function wheel(P){ // built upright around its own middle, looking at the driver
 const b=bench({...P,floor:-1,foot:[.4]}),R=.182,flat=y=>y<-.135?-.135-(y+.135)*-.42:y,rim=[...Array(65).keys()].map(i=>{const a=i/64*2*PI;return [R*sin(a),flat(R*cos(a)),0]})
 const ring=(r,from,to,key,k)=>{const rows=[];for(let i=from;i<=to;i++){const a=i/64*2*PI,mx=R*sin(a),my=flat(R*cos(a)),fat=r*(1+.13*Math.pow(abs(sin(a)),8));rows.push([...Array(15).keys()].map(j=>{const c=j/14*2*PI,q=fat*cos(c),l=Math.hypot(mx,my);return [mx*(1+q/l),my*(1+q/l),fat*1.08*sin(c)]}))}b.add(key,loft(rows),undefined,undefined,k)}
 ring(.0162,0,64,'hide',.42);ring(.0166,-1,1,P.race?'red':'metal',.5)
 for(let i=0;i<64;i+=.5){const a=i/64*2*PI;b.add('seam',new T.BoxGeometry(.0014,.006,.0014),[(R-.0165)*sin(a),flat((R-.0165)*cos(a)),0],[0,0,-a+.5],.4)}
 const spoke=(pts,w,key)=>b.add(key,loft(soft(pts,14).map((q,i)=>{const t=i/14,h=mix(w,w*.62,step(0,1,t)),n=pts.at(-1)[0]?[0,1]:[1,0];return [[q[0]-n[0]*h,q[1]-n[1]*h,q[2]-.007],[q[0]-n[0]*h*.8,q[1]-n[1]*h*.8,q[2]],[q[0],q[1],q[2]+.003],[q[0]+n[0]*h*.8,q[1]+n[1]*h*.8,q[2]],[q[0]+n[0]*h,q[1]+n[1]*h,q[2]-.007],[q[0],q[1],q[2]-.012],[q[0]-n[0]*h,q[1]-n[1]*h,q[2]-.007]]})),undefined,undefined,.42)
 for(const r of [-1,1]){spoke([[r*.03,.004,.020],[r*.09,.008,.010],[r*.168,.012,.002]],.027,P.race?'plate':'plastic');spoke([[r*.022,-.03,.018],[r*.024,-.09,.008],[r*.024,-.151,.002]].map(q=>[q[0]*1,q[1],q[2]]).map((q,i)=>i===2?[0,q[1],q[2]]:q),.013,'metal')
  if(!P.race){b.add('gloss',slab(.052,.040,.006,.010),[r*.098,.006,.0165],[0,r*.12,0]);for(let i=0;i<4;i++)b.add('plastic',slab(.018,.013,.004,.004),[r*.098+(i%2-.5)*.023,.006+(i>1?.009:-.009),.021],[0,r*.12,0],.6);b.add('metal',knob(.0075,.007,18),[r*.075,-.030,.014])}
  else for(let i=0;i<2;i++)b.add(i?'red':'plastic',knob(.011,.010,22),[r*(.074+i*.032),.006,.012],undefined,.6)
  b.add(P.race?'plate':'metal',slab(.026,.105,.004,.012,.001),[r*.134,.030,-.034],[0,0,-r*.12],.35)} // paddles
 // the middle: padded, with the X of the game
 b.add('hide',P.race?slab(.118,.118,.040,.055,.010):slab(.128,.104,.052,.034,.014),[0,-.004,.010],undefined,.45);b.add('chrome',new T.TorusGeometry(.0235,.0018,8,36),[0,.002,P.race?.031:.037],undefined,.7);b.add('gloss',new T.CircleGeometry(.0225,32),[0,.002,P.race?.0312:.0372],undefined,.5)
 for(const r of [-1,1])b.add('glow',slab(.0055,.030,.0012,.0008,.0003),[0,.002,P.race?.0318:.0378],[0,0,r*.62])
 b.add('plastic',new T.CylinderGeometry(.028,.034,.07,20),[0,-.004,-.045],[PI/2,0,0],.10)
 const g=new T.Group;b.finish(g);return g}
function doors(b,P){
 const f=P.floor,[a,c]=[P.side[0][3],P.side[0][2]],from=P.lip-.10,to=P.side.at(-1)[2][2]-.02,rows=30
 for(const r of [-1,1]){
  const at=(z,y)=>{const t=clamp((z-a[2])/(c[2]-a[2]),0,1);return [r*mix(a[0],c[0],t),mix(a[1],c[1],t)]}
  const list=[...Array(rows+1).keys()].map(i=>{const z=mix(from,to,i/rows),[x,y]=at(z),arm=step(P.eye[2]-.50,P.eye[2]-.30,z)*(1-step(P.eye[2]+.12,P.eye[2]+.34,z)),q=y-.255
   return soft([[x+r*.01,y+.004,z],[x-r*.018,y+.008,z],[x-r*.040,y-.010,z],[x-r*.046,y-.040,z],[x-r*.038,y-.075,z],[x-r*.034,q+.075,z],[x-r*(.036+.055*arm),q+.018,z],[x-r*(.040+.068*arm),q,z],[x-r*(.038+.058*arm),q-.030,z],[x-r*.034,q-.085,z],[x-r*.040,f+.16,z],[x-r*.052,f+.05,z],[x-r*.050,f,z]],34)})
  b.add('pad',loft(list.map(q=>q.slice(0,13))));b.add(P.race?'plate':'hide',loft(list.map(q=>q.slice(12,26))));b.add('plastic',loft(list.map(q=>q.slice(25))))
  const z=P.eye[2]-.25,[x,y]=at(z);b.add('glow',loft(list.slice(2,-4).map(q=>{const p=q[12];return [[p[0]-r*.0030,p[1]+.0012,p[2]],[p[0]-r*.0030,p[1]-.0016,p[2]]]})))
  if(P.race){b.add('red',pipe([[x-r*.045,y-.20,z-.02],[x-r*.075,y-.215,z+.06],[x-r*.045,y-.20,z+.14]],.008))}
  else{b.add('chrome',slab(.090,.018,.010,.006),[x-r*.046,y-.105,z-.02],[0,r*-PI/2,0]);b.add('plastic',slab(.120,.044,.004,.012),[x-r*.040,y-.105,z-.02],[0,r*-PI/2,0],.08)
   for(let i=0;i<4;i++)b.add('plastic',slab(.026,.015,.010,.004),[x-r*(.080+.018*(i%2)),y-.246,z+.02+Math.floor(i/2)*.034],[-PI/2,0,0],.4)
   b.add('metal',new T.TorusGeometry(.075,.0035,8,40),[x-r*.052,f+.17,P.lip+.13],[0,PI/2,0]);b.add('plastic',new T.CircleGeometry(.074,36),[x-r*.050,f+.17,P.lip+.13],[0,PI/2,0],.08);for(let i=0;i<5;i++)b.add('metal',new T.TorusGeometry(.014+i*.013,.0010,5,30),[x-r*.053,f+.17,P.lip+.13],[0,PI/2,0],.2)}
  // the little triangle by the mirror
  b.add('plastic',loft([[[x+r*.01,a[1],P.side[0][3][2]+.09],[x+r*.01,a[1]+.002,P.side[0][3][2]-.04]],[[x+r*.004,a[1]+.075,P.side[0][3][2]+.09],[x+r*.01,a[1]+.004,P.side[0][3][2]-.04]]]))}}
// roof, pillars and window frames, from edge to edge of the windows
function shell(b,P){
 const [st,sb]=P.screen,[bt,bb]=P.back,front=P.side[0],last=P.side.at(-1),lid='cloth'
 const strip=(A,B,C,D,fat,key)=>loft([...Array(13).keys()].map(i=>{const t=i/12,p=A.map((q,k)=>mix(q,B[k],t)),q=C.map((o,k)=>mix(o,D[k],t)),m=new V(-(p[0]+q[0])/2,0,(P.eye[2]-(p[2]+q[2])/2)*.6).normalize();return [...Array(9).keys()].map(j=>{const s=j/8,e=fat*Math.pow(sin(PI*s),.6);return p.map((o,k)=>mix(o,q[k],s)+m.getComponent(k)*e)})}))
 const out=(q,x,y,z)=>[q[0]+x,q[1]+y,q[2]+z]
 for(const r of [1,-1]){const s=q=>r>0?q:flip(q)
  const to=q=>front[q].map((n,k)=>mix((q?sb:st)[k],n,P.open??1));b.add(lid,strip(s(out(st,.0,.02,0)),s(out(sb,0,-.03,0)),s(out(to(0),0,.02,-.005)),s(out(to(3),0,-.03,-.005)),.022),undefined,undefined,.26);if(P.open)b.add('plastic',strip(s(out(to(0),0,.02,-.012)),s(out(to(3),0,-.03,-.012)),s(out(to(0),0,.02,.006)),s(out(to(3),0,-.03,.006)),.027),undefined,undefined,.14) // beside the windscreen
  for(let i=1;i<P.side.length;i++)b.add(i===1?'plastic':lid,strip(s(out(P.side[i-1][1],0,.02,0)),s(out(P.side[i-1][2],0,-.03,0)),s(out(P.side[i][0],0,.02,0)),s(out(P.side[i][3],0,-.03,0)),.024),undefined,undefined,.24)
  b.add(lid,strip(s(out(last[1],0,.02,0)),s(out(last[2],0,-.03,0)),s(out(bt,0,.02,0)),s(out(bb,0,-.03,0)),.02),undefined,undefined,.24)}
 // the roof: from the top edge of the windscreen to that of the rear window, bowed a little
 const tops=[st,...P.side.flatMap(q=>[q[0],q[1]]),bt],rail=z=>{for(let i=1;i<tops.length;i++)if(z<=tops[i][2]){const p=tops[i-1],q=tops[i],t=clamp((z-p[2])/Math.max(.001,q[2]-p[2]),0,1);return [mix(p[0],q[0],t),mix(p[1],q[1],t)]}return bt}
 const n=22;b.add(lid,loft([...Array(n+1).keys()].map(i=>{const z=mix(st[2]-.012,bt[2]+.012,i/n),[x,y]=rail(z);return [...Array(17).keys()].map(j=>{const e=j/8-1;return [e*(x+.012),y-.006+.034*(1-Math.pow(abs(e),3))+.012*(1-e*e),z]})})),undefined,undefined,.30)
 b.add('plastic',loft([[...Array(11).keys()].map(j=>{const e=j/5-1;return [e*(st[0]+.01),st[1]+.012*(1-e*e)+.004,st[2]-.012]}),[...Array(11).keys()].map(j=>{const e=j/5-1;return [e*(st[0]+.01),st[1]+.012*(1-e*e)-.016,st[2]-.004]})]),undefined,undefined,.16)
 // floor, rear bulkhead under the window
 b.add('floor',new T.PlaneGeometry(1.62,2.6),[0,P.floor,P.lip+1.02],[-PI/2,0,0],.10);const zr=Math.min(bb[2],P.eye[2]+1.5);b.add('floor',loft([[[-.80,bb[1]-.02,bb[2]],[.80,bb[1]-.02,bb[2]]],[[-.80,bb[1]-.03,zr-.42],[.80,bb[1]-.03,zr-.42]],[[-.80,P.floor,zr-.50],[.80,P.floor,zr-.50]]]),undefined,undefined,.14)
 if(!P.race){for(const r of [-1,1])b.add('cloth',slab(.30,.012,.13,.005,.003),[r*.30,st[1]-.004,st[2]+.055],[-.10,0,0],.28);b.add('plastic',slab(.16,.020,.12,.008,.004),[0,st[1]+.012,st[2]+.075],[-.06,0,0],.22);for(const r of [-1,1])b.add('glow',new T.CircleGeometry(.007,16),[r*.035,st[1]+.0015,st[2]+.075],[PI/2,0,0])}
 // pedals, foot rest
 const [xd]=P.eye,zp=P.lip-.19;for(const [x,w,h] of P.race?[[-.10,.05,.07],[.02,.055,.07],[.12,.045,.12]]:[[-.01,.085,.06],[.11,.05,.13]]){b.add('metal',slab(w,h,.008,.008),[xd+x,P.floor+.15,zp],[-.45,0,0],.20);for(let i=0;i<4;i++)b.add('plastic',slab(w*.8,.006,.004,.002),[xd+x,P.floor+.15+(i-1.5)*h*.22,zp+.006+(i-1.5)*-.004],[-.45,0,0],.12)}}
function seat(b,P,x){
 const race=P.seat==='bucket',y0=P.eye[1]-.66,z0=P.eye[2]+.06,key='hide',W=.245
 // cushion
 b.add(key,loft([...Array(15).keys()].map(i=>{const t=i/14,z=mix(z0-.40,z0+.12,t),up=y0+.035*(1-t)+.02*sin(PI*t);return [...Array(17).keys()].map(j=>{const e=j/8-1,k=step(.62,.86,abs(e)),edge=Math.pow(abs(e),14);return [x+e*W,up+.055*k-.12*edge-(i===0?.05:0),z]})})))
 b.add('plastic',slab(2*W-.03,.20,.44,.02),[x,y0-.10,z0-.12],undefined,.10)
 // back rest: front, sides and back in one go
 const H=race?.80:.62;b.add(key,loft([...Array(23).keys()].map(i=>{const t=i/22,y=y0+.06+H*t,w=race?W*(1-.38*step(.66,.86,t)+.02*sin(PI*t)):W*(1-.30*step(.62,1,t)),z=z0+.10+.17*t,wing=(race?.105:.062)*(1-step(.50,.82,t))+(race?.075*step(.78,.88,t):0),cap=i===22?.6:1
  return [...Array(29).keys()].map(j=>{const u=j/28;if(u<.62){const e=u/.31-1,k=step(.58,.90,abs(e));return [x+e*w*cap,y,z-wing*k+.012*cos(e*PI*.5)]}const e=1-(u-.62)/.19;return [x+e*w*cap*.96,y,z+.085+.02*(1-e*e)]})})),undefined,undefined,null)
 b.add('seam',loft([...Array(20).keys()].map(i=>{const t=i/19*.7,z=z0+.10+.17*t-.0025,y=y0+.08+H*t;return [[x-W*.56,y,z],[x-W*.55,y,z]]})),undefined,undefined,.3);b.add('seam',loft([...Array(20).keys()].map(i=>{const t=i/19*.7,z=z0+.10+.17*t-.0025,y=y0+.08+H*t;return [[x+W*.56,y,z],[x+W*.55,y,z]]})),undefined,undefined,.3)
 if(!race){for(let i=0;i<8;i++)b.add('pad',slab(W*1.02,.040,.018,.014,.006),[x,y0+.13+i*.052,z0+.128+i*.0143],[-.27,0,0]);b.add(key,slab(.25,.165,.085,.05,.024),[x,y0+H+.145,z0+.30],[-.10,0,0]);for(const r of [-1,1])b.add('chrome',new T.CylinderGeometry(.006,.006,.10,10),[x+r*.06,y0+H+.055,z0+.29])}
 else for(const r of [-1,1]){b.add('red',loft(soft([[x+r*.055,y0+H*.80,z0+.225],[x+r*.075,y0+H*.55,z0+.13],[x+r*.05,y0+.18,z0+.06],[x+r*.01,y0+.09,z0-.06]],16).map(q=>[[q[0]-.024,q[1],q[2]-.012],[q[0]+.024,q[1],q[2]-.012]])),undefined,undefined,.4);b.add('red',loft(soft([[x+r*.25,y0+.05,z0+.10],[x+r*.14,y0+.10,z0-.02],[x+r*.01,y0+.095,z0-.06]],10).map(q=>[[q[0],q[1]+.012,q[2]-.022],[q[0],q[1]+.012,q[2]+.022]])),undefined,undefined,.35)}}
function rearSeat(b,P){const y=P.eye[1]-.62,z=P.side[1][0][2]+(P.eye[1]>1.4?.42:.20),w=.60
 b.add('hide',loft([[z-.42,y-.06],[z-.40,y+.045],[z-.30,y+.06],[z-.05,y+.03],[z+.02,y+.05],[z+.10,y+.32],[z+.15,y+.52],[z+.20,y+.55],[z+.26,y+.50]].map(([q,h])=>[...Array(21).keys()].map(j=>{const e=j/10-1;return [e*w,h-.02*Math.pow(abs(e),4)-.016*Math.exp(-196*e*e),q]}))));for(const r of [-1,1])b.add('hide',slab(.24,.13,.08,.04,.02),[r*.32,y+.62,z+.20],[-.1,0,0])}
function cage(b,P){ // roll cage of the rally car
 const [st,sb]=P.screen,s=P.side,c=.0165,k='paint',zb=s[0][1][2]+.03,y=s[0][1][1]-.035,x=s[0][1][0]-.055,f=P.floor+.02
 for(const r of [-1,1]){
  b.add(k,pipe([[r*(sb[0]+.030),f,P.lip-.10],[r*(sb[0]+.012),sb[1]-.02,P.lip-.14],[r*(st[0]+.012),st[1]-.040,st[2]+.03],[r*x,y+.004,st[2]+.25],[r*x,y,zb]],c,60),undefined,undefined,.45)
  b.add(k,pipe([[r*(x+.045),f,zb],[r*(x+.040),.90,zb],[r*x,y-.02,zb],[r*(x-.07),y+.006,zb],[0,y+.012,zb]],c,40),undefined,undefined,.40)
  b.add(k,pipe([[r*x,y-.02,zb],[r*(x-.02),1.02,zb+.62],[r*(x-.03),f+.25,zb+.95]],c,20),undefined,undefined,.35)
  b.add(k,pipe([[r*(sb[0]+.035),f+.16,P.lip-.10],[r*(x+.050),f+.46,zb]],c*.9,8),undefined,undefined,.30);b.add(k,pipe([[r*(sb[0]+.035),sb[1]-.24,P.lip-.12],[r*(x+.050),f+.12,zb]],c*.9,8),undefined,undefined,.30)
  b.add('pad',pipe([[r*(st[0]+.030),st[1]-.028,st[2]+.09],[r*x,y+.004,st[2]+.25],[r*x,y,zb-.06]],c*1.75,20,10),undefined,undefined,.30)}
 b.add(k,pipe([[-st[0]-.012,st[1]-.040,st[2]+.03],[0,st[1]-.012,st[2]+.03],[st[0]+.012,st[1]-.040,st[2]+.03]],c,20),undefined,undefined,.4);b.add(k,pipe([[-x,y,zb-.02],[x-.02,y+.004,st[2]+.10]],c*.9,8),undefined,undefined,.35);b.add(k,pipe([[-x-.03,f+.10,zb+.01],[x,y-.05,zb+.01]],c*.9,8),undefined,undefined,.35);b.add(k,pipe([[-x-.03,.88,zb],[x+.03,.88,zb]],c*.9,8),undefined,undefined,.35)
 b.add('red',new T.CylinderGeometry(.045,.045,.30,24),[.0,P.floor+.09,zb-.16],[0,0,PI/2],.3);b.add('chrome',new T.CylinderGeometry(.016,.022,.05,16),[.175,P.floor+.09,zb-.16],[0,0,PI/2],.3);for(const q of [-.08,.08])b.add('metal',new T.TorusGeometry(.047,.004,6,28),[q,P.floor+.09,zb-.16],[0,PI/2,0],.3)}
// ---- put one together. Returns what the live dials need ----
function build(i){
 const P=PLAN[i],[xd,ye,ze]=P.eye,b=bench(P),root=new T.Group,at=dash(b,P),panels=[]
 const y=P.top-.112,z=P.lip
 if(i===4){ // one long sheet of glass, from the instruments to the middle of the car
  const zz=z-.004;panels.push([[xd,y+.004,zz-.052],[0,.14,.99],[.292,.112],'dials'])
  panels.push([...screen(b,[.012,y+.006,z-.006],.262,.114,-.10,-.10,.014),'map'])
 }else if(i===5){
  panels.push([[xd,y+.006,z-.070],[0,.18,.984],[.236,.116],'dials']);b.add('gloss',slab(.262,.142,.012,.012),[xd,y+.006,z-.078],[-.18,0,0]);for(let k=0;k<10;k++)b.add('plastic',knob(.0055,.004,14),[xd-.094+k*.0209,y+.071,z-.062],undefined,.1)
  b.add('metal',pipe([[.02,y-.045,z-.03],[.02,y-.01,z+.015],[.02,y+.01,z+.04]],.009));panels.push([...screen(b,[.020,y+.036,z+.056],.222,.128,-.38,-.14,.020),'map']);for(const r of [-1,1])b.add('red',slab(.012,.040,.018,.004),[.020+r*.118*cos(.38),y+.036,z+.056+r*.118*sin(.38)],[0,-.38,0])
 }else{
  panels.push([[xd,y+.004,z-.058],[0,.14,.99],[.296,.114],'dials']);panels.push([...screen(b,[.005,y+.004,z+.020],.226,.127,-.16,-.10,.014),'map'])}
 // vents
 if(P.vents==='round'){turbine(b,-P.W+.072,y,at.face(-P.W+.07)+.014,.036,.18);turbine(b,P.W-.072,y,at.face(P.W-.07)+.014,.036,-.18);for(const x of [-.075,0,.075])turbine(b,x,P.top-.212,z+.022,.029);turbine(b,P.W-.20,y,at.face(P.W-.2)+.012,.036,-.06)}
 else{vent(b,-P.W+.078,y+.006,at.face(-P.W+.07)+.016,.092,.050,.22);vent(b,P.W-.078,y+.006,at.face(P.W-.07)+.016,.092,.050,-.22);if(!P.race)for(const r of [-1,1])vent(b,r*.062,P.top-.206,z+.021,.110,.034)}
 // passenger side
 if(P.race){b.add('plastic',slab(.17,.10,.012,.006),[.34,y+.004,at.face(.34)+.008],undefined,.2);for(let k=0;k<3;k++)b.add('paint',slab(.145,.018,.001,.002,.0003),[.34,y+.034-k*.030,at.face(.34)+.0148],undefined,.5);b.add('metal',pipe([[.22,P.top-.245,z+.012],[.24,P.top-.245,z+.040],[.50,P.top-.245,z+.040],[.52,P.top-.245,z+.012]],.009),undefined,undefined,.3)}
 else{const mid=i===4?.36:.42;if(i===4)b.add('hide',pipe([[mid-.13,y-.004,at.face(mid)+.004],[mid-.115,y-.004,at.face(mid)+.036],[mid+.115,y-.004,at.face(mid)+.036],[mid+.13,y-.004,at.face(mid)+.004]],.0115,24,10));else b.add('chrome',slab(.10,.012,.002,.002,.0006),[mid+.02,y-.030,at.face(mid)+.002]);b.add('plastic',slab(.42,.0016,.002,.0004,.0002),[mid,P.top-.228,z+.008],undefined,.03);b.add('metal',slab(.07,.014,.006,.004),[mid,P.top-.243,z+.007])}
 // stalks, column cover
 for(const r of [-1,1]){b.add('plastic',pipe([[xd+r*.03,P.hub+.008,ze-.475],[xd+r*.10,P.hub+.016,ze-.468],[xd+r*.158,P.hub+.024,ze-.452]],.0065,10));b.add('metal',new T.CylinderGeometry(.0075,.0075,.018,12),[xd+r*.150,P.hub+.023,ze-.454],[0,0,PI/2-.14*r])}
 b.add('plastic',slab(.088,.066,.13,.026,.010),[xd,P.hub-.044,ze-.51],[.36,0,0],.10)
 middle(b,P);doors(b,P);shell(b,P);seat(b,P,xd);seat(b,P,-xd);if(P.rear)rearSeat(b,P);if(P.race)cage(b,P)
 // mirror inside
 const st=P.screen[0],m=[.0,st[1]-.062,st[2]-.055],yaw=-.30;b.add('gloss',slab(.250,.066,.022,.028,.007),m,[.02,yaw,0]);b.add('plastic',pipe([[0,st[1]+.004,st[2]-.01],[0,m[1]+.03,m[2]-.02],[0,m[1],m[2]-.01]],.008));const n=new V(0,0,1).applyEuler(new T.Euler(.02,yaw,0));panels.push([m.map((q,k)=>q+n.getComponent(k)*.0118),n.toArray(),[.232,.050],'mirror'])
 b.finish(root)
 const column=new T.Group,turn=new T.Group;column.position.set(xd,P.hub,ze-.408);column.rotation.x=-.36;column.add(turn);turn.add(wheel(P));root.add(column)
 return {root,steer:turn,panels}}
const lit=(k,color)=>{for(const m of glowing){color?m.color.set(color):m.color.copy(m.userData.base);m.color.multiplyScalar(.50+1.1*k)}}
return {PLAN,build,lit,shelf,soft,slab,stuff,bench,knob,pipe,loft,screen}
})()
