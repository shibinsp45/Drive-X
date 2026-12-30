// ---- tunnels, galleries and bridges, built along the curve of the road ----
const Cave=(()=>{
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const V4=T.Vector4,uni={tun:{value:[0,1,2,3].map(()=>new V4(-9,-9,0,0))},carAt:{value:new V4(0,0,1,1)},dayCol:{value:new V(.5,.66,.86)},sunTint:{value:new V(1,1,1)},eye:{value:1}}
const GAP=12 // metres between lamps
// Light inside a tunnel, worked out in road coordinates: x across, y up, z along. Lamps, daylight from the ends or the open side, and your headlights.
const LIGHT=`
uniform vec4 tun[4],carAt;uniform vec3 dayCol,sunTint;
vec3 caveLight(vec3 q,vec3 n){
 vec4 c=vec4(-9.);for(int i=0;i<4;i++)if(q.z>tun[i].x-4.&&q.z<tun[i].y+4.)c=tun[i];
 vec3 lamp=mix(vec3(1.,.56,.21),vec3(.80,.92,1.),c.w);
 float k=floor((q.z-c.x)/12.),I=0.;
 for(int i=-1;i<=1;i++){float z=c.x+(k+.5+float(i))*12.;if(z<c.x||z>c.y)continue;
  for(int r=-1;r<=1;r+=2){vec3 L=vec3(float(r)*2.35,5.72,z)-q;float d=dot(L,L)+.35;I+=(max(dot(n,L),0.)/sqrt(d)*.92+.10)/d;}}
 vec3 col=lamp*(I*15.+.075)*carAt.w;
 float away=max(0.,min(q.z-c.x,c.y-q.z));
 col+=dayCol*(1.35*exp(-away/7.)+.30*exp(-away/26.))*(.55+.45*n.y);
 if(c.z>.5){float side=smoothstep(-7.,6.4,q.x);col+=dayCol*(.30+1.05*side*side)*(.62+.38*n.x)*(.7+.3*n.y);
  float bay=abs(fract((q.z-c.x+(6.2-q.x)*.72+q.y*.8)/6.)-.5)*6.;col+=sunTint*1.9*smoothstep(-1.2,3.6,q.x)*smoothstep(2.55,2.25,bay)*max(n.y,.35*max(n.x,0.))*(1.-smoothstep(.8,3.4,q.y));}
 float a=q.z-carAt.x,b=(q.x-carAt.y)/(1.5+.15*max(a,0.));
 col+=vec3(1.,.97,.88)*carAt.z*smoothstep(1.5,7.,a)*exp(-a/24.)*exp(-b*b)*(.55*max(n.y,0.)+.5)*(1.-smoothstep(.6,3.2,q.y))*.85;
 return col;}
`
// Lets an ordinary road material carry tunnel lighting. The attribute road = (across, along, how enclosed).
function lit(shader){
 Object.assign(shader.uniforms,uni)
 shader.vertexShader='attribute vec3 road;varying vec3 vRoad;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRoad=road;')
 shader.fragmentShader='varying vec3 vRoad;uniform float eye;\n'+LIGHT+shader.fragmentShader
  .replace('#include <opaque_fragment>','if(vRoad.z>.002)outgoingLight=mix(outgoingLight,diffuseColor.rgb*caveLight(vec3(vRoad.x,.02,vRoad.y),vec3(0.,1.,0.))/eye,vRoad.z);\n#include <opaque_fragment>')
  .replace('#include <fog_fragment>','vec3 noFog=gl_FragColor.rgb;\n#include <fog_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,noFog,vRoad.z);')}
const grit=texture(512,(c,n)=>{
 c.fillStyle='#8d8b86';c.fillRect(0,0,n,n)
 for(let i=0;i<5200;i++){const g=rand()*255|0;c.fillStyle=`rgba(${g},${g},${g-6},.05)`;c.fillRect(rand()*n,rand()*n,1+rand()*7,1+rand()*4)}
 for(let i=0;i<70;i++){const x=rand()*n,h=60+rand()*340,w=3+rand()*20,g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(28,25,22,.30)');g.addColorStop(1,'rgba(28,25,22,0)');c.fillStyle=g;c.fillRect(x,0,w,h)}
 c.fillStyle='rgba(20,20,20,.55)';c.fillRect(0,0,n,3);c.fillRect(0,0,3,n);for(let i=0;i<8;i++){c.beginPath();c.arc(64+128*(i%4),i<4?110:380,5,0,7);c.fill()}},true)
const blocks=texture(512,(c,n)=>{
 c.fillStyle='#4d4943';c.fillRect(0,0,n,n)
 for(let y=0,k=0;y<n;y+=64,k++)for(let x=-(k%2)*64;x<n;x+=128){const g=120+rand()*46;for(const xx of [x,x+n]){c.fillStyle=`rgb(${g|0},${g*.97|0},${g*.90|0})`;c.beginPath();c.roundRect(xx+3,y+3,122,58,7);c.fill()}
  for(let i=0;i<60;i++){const q=rand()*255|0;c.fillStyle=`rgba(${q},${q},${q},.07)`;c.fillRect(x+4+rand()*116,y+4+rand()*52,2+rand()*12,1+rand()*5)}}
 for(let i=0;i<26;i++){const x=rand()*n,g=c.createLinearGradient(0,0,0,n);g.addColorStop(0,'rgba(30,34,24,.34)');g.addColorStop(1,'rgba(30,34,24,0)');c.fillStyle=g;c.fillRect(x,0,8+rand()*30,n)}},true)
grit.anisotropy=blocks.anisotropy=8
const cross=[new V,new V,new V,new V]
function frame(m){const a=angle(m);return new T.Matrix4().makeBasis(new V(cos(a),0,sin(a)),new V(0,1,0),new V(-sin(a),0,cos(a))).setPosition(p(m))}

// ---- a tunnel lining: walls, ceiling, lamps, signs, road paint ----
function lining(id,q){
 const pos=[],loc=[],nor=[],arc=[],kind=[],idx=[]
 const vert=(m,u,h,nu,nh,s,k,nz=0)=>{pos.push(...p(m,u,h).toArray());loc.push(u,h,m);nor.push(nu,nh,nz);arc.push(s);kind.push(k);return kind.length-1}
 const run=(pts,k,smooth)=>{ // sweep a cross-section along the road
  const M=[];for(let m=q.from;m<q.to;m+=3)M.push(m);M.push(q.to);let s=0
  for(let i=1;i<pts.length;i++){const A=pts[i-1],B=pts[i],l=Math.hypot(B[0]-A[0],B[1]-A[1]),n=[-(B[1]-A[1])/l,(B[0]-A[0])/l],nA=smooth?smooth(A):n,nB=smooth?smooth(B):n
   M.forEach((m,j)=>{const a=vert(m,A[0],A[1],nA[0],nA[1],s,k),b=vert(m,B[0],B[1],nB[0],nB[1],s+l,k);if(j)idx.push(a-2,b-2,a,a,b-2,b)})
   s+=l}}
 const box=(m0,m1,u0,u1,h0,h1,k)=>{const f=[[u0,h0,u1,h0,0,-1],[u0,h0,u0,h1,-1,0],[u1,h0,u1,h1,1,0],[u0,h1,u1,h1,0,1]];for(const [a,b,c,d,nu,nh] of f){const i=vert(m0,a,b,nu,nh,0,k);vert(m0,c,d,nu,nh,1,k);vert(m1,a,b,nu,nh,0,k);vert(m1,c,d,nu,nh,1,k);idx.push(i,i+1,i+2,i+2,i+1,i+3)}
  for(const [m,z] of [[m0,-1],[m1,1]]){const i=vert(m,u0,h0,0,0,0,k,z);vert(m,u1,h0,0,0,1,k,z);vert(m,u0,h1,0,0,0,k,z);vert(m,u1,h1,0,0,1,k,z);idx.push(i,i+1,i+2,i+2,i+1,i+3)}}
 const roof=[];for(let i=0;i<=14;i++){const a=PI*i/14;roof.push([6.15*cos(a),2.7+3.45*sin(a)])}
 const up=([u,h])=>{const x=u/6.15/6.15,y=(h-2.7)/3.45/3.45,l=Math.hypot(x,y);return [-x/l,-y/l]}
 run([[5.3,0],[5.3,.24],[6.15,.24]],3)
 run([[-6.15,.24],[-5.3,.24],[-5.3,0]],3)
 run([[-6.15,2.7],[-6.15,.24]],1)
 if(q.open){ // gallery: columns and a flat slab in place of the valley wall
  run([[6.9,5.5],[2.2,5.95],[-2.6,5.95],[-6.15,4.9],[-6.15,2.7]],0);run([[6.9,6.35],[6.9,5.5]],0)
  for(let m=q.from+1;m<q.to;m+=6)box(m-.45,m+.45,5.95,6.65,.1,5.6,0);box(q.from,q.to,6.0,6.6,.2,.95,0)
 }else{run([[6.15,.24],[6.15,2.7]],1);run(roof,0,up)}
 for(let m=q.from+GAP/2;m<q.to;m+=GAP)for(const r of [-1,1]){box(m-.95,m+.95,r*2.35-.17,r*2.35+.17,q.open?5.72:5.80,q.open?5.86:5.94,4);box(m-1.05,m+1.05,r*2.35-.24,r*2.35+.24,5.88,6.1,5)}
 for(let m=Math.ceil(q.from/9)*9;m<q.to-3;m+=9){const i=vert(m-1.62,-.062,.018,0,1,0,2);vert(m-1.62,.062,.018,0,1,0,2);vert(m+1.62,-.062,.018,0,1,0,2);vert(m+1.62,.062,.018,0,1,0,2);idx.push(i,i+1,i+2,i+2,i+1,i+3)}
 for(let m=q.from+3;m<q.to;m+=6)for(const r of q.open?[-1]:[-1,1])box(m-.05,m+.05,r*6.09-.05,r*6.09+.05,.62,.76,r<0?6:7)
 if(!q.open&&q.to-q.from>140)for(let m=q.from+45;m<q.to-30;m+=66)for(const r of [-1,1])for(let j=0;j<8;j++){const a=j*PI/4,b=a+PI/4,x=r*.95,h=5.28;const i=vert(m,x+.5*cos(a),h+.5*sin(a),cos(a),sin(a),0,5);vert(m,x+.5*cos(b),h+.5*sin(b),cos(b),sin(b),1,5);vert(m+3.4,x+.5*cos(a),h+.5*sin(a),cos(a),sin(a),0,5);vert(m+3.4,x+.5*cos(b),h+.5*sin(b),cos(b),sin(b),1,5);idx.push(i,i+1,i+2,i+2,i+1,i+3)}
 const g=new T.BufferGeometry();for(const [k,a,n] of [['position',pos,3],['loc',loc,3],['nl',nor,3],['arc',arc,1],['kind',kind,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(idx)
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...uni,grit:{value:grit},ends:{value:new T.Vector2(q.from,q.to)},led:{value:q.lamp==='led'?1:0}},
  vertexShader:'attribute vec3 loc,nl;attribute float arc,kind;varying vec3 q,n;varying float s,k,far;void main(){q=loc;n=nl;s=arc;k=kind;vec4 v=modelViewMatrix*vec4(position,1.);far=-v.z;gl_Position=projectionMatrix*v;}',
  fragmentShader:LIGHT+`
  varying vec3 q,n;varying float s,k,far;uniform sampler2D grit;uniform vec2 ends;uniform float led;
  void main(){vec3 base,N=normalize(n);float shine=0.;vec3 glow=vec3(0.);
  float down=k<.5?1.-abs(s-7.72)/8.:s/5.2;vec3 g1=texture2D(grit,vec2(q.z/6.,down)).rgb,g2=texture2D(grit,vec2(q.z/23.+.3,k<.5?down*.5:s/17.)).rgb;
  if(k<.5)base=g1*(.55+.75*g2.g);
  else if(k<1.5){vec2 t=led>.5?vec2(q.z/1.5,(q.y-.24)/.82):vec2(q.z/.34,(q.y-.24)/.34);vec2 f=abs(fract(t)-.5),w=fwidth(t)*1.2;vec2 j=led>.5?vec2(.494,.489):vec2(.480);float joint=max(smoothstep(j.x-w.x,j.x+.006,f.x),smoothstep(j.y-w.y,j.y+.006,f.y))*(1.-smoothstep(14.,60.,far));
   vec2 id=floor(t);float vary=fract(sin(dot(id,vec2(12.99,78.23)))*43758.5);base=mix(vec3(.66,.64,.58)*(.93+.10*vary),vec3(.22,.21,.19),joint*.7);base*=.62+.75*g2.g;base*=mix(.42,1.,smoothstep(.2,1.15,q.y+g1.g*.5));base=mix(base,led>.5?vec3(.05,.20,.34):vec3(.42,.10,.05),smoothstep(.012,.0,abs(q.y-2.22)-.10)*.85);shine=.5;}
  else if(k<2.5)base=vec3(.72,.70,.64)*(.6+g1.g*.7);
  else if(k<3.5)base=g1*.85;
  else if(k<4.5){base=vec3(0.);glow=mix(vec3(1.9,1.02,.36),vec3(1.5,1.75,1.95),led)*(.75+.25*carAt.w);}
  else if(k<5.5)base=vec3(.10,.105,.11);
  else{base=vec3(.05);float a=q.z-carAt.x;glow=(k<6.5?vec3(1.,.96,.85):vec3(1.,.16,.08))*(.10+1.5*smoothstep(2.,9.,a)*exp(-a/46.));}
  vec3 L=caveLight(q,N);vec3 col=base*L*.62+glow;
  if(shine>0.){float z=(fract((q.z-ends.x)/12.)-.5)*12.;col+=L*.05*shine*exp(-z*z*.35)*smoothstep(.4,2.4,q.y);}
  col=mix(col,mix(vec3(.10,.055,.022),vec3(.035,.048,.06),led)*carAt.w,1.-exp(-far/420.));
  col=1.-exp(-col*1.35);gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  }`})
 const o=new T.Mesh(g,m);o.castShadow=true;o.matrixAutoUpdate=false;S.add(o)
 if(!q.open)for(let at=q.from+50;at<q.to-30;at+=88){const tx=texture(256,(c,n)=>{c.scale(1,2);c.fillStyle='#0a7a43';c.fillRect(0,0,n,n/2);c.strokeStyle='#dffbe9';c.lineWidth=5;c.strokeRect(7,7,n-14,n/2-14);c.fillStyle='#effff5';c.font='bold 46px Arial';c.textAlign='center';c.fillText('EXIT',128,58);c.font='bold 27px Arial';c.fillText('◀ '+Math.round(at-q.from)+' m   '+Math.round(q.to-at)+' m ▶',128,99)})
  const e=new T.Mesh(new T.PlaneGeometry(1.5,.75),new T.MeshBasicMaterial({map:tx,fog:false}));e.position.copy(p(at,-6.05,2.62));e.rotation.y=-angle(at)+PI/2;S.add(e)}}

// ---- the stone face around a tunnel mouth ----
const hole=(pad=0)=>{const s=[];s.push([5.75+pad,-.6]);s.push([5.75+pad,2.7]);for(let i=1;i<14;i++){const a=PI*i/14;s.push([(5.75+pad)*cos(a),2.7+(3.25+pad)*sin(a)])}s.push([-5.75-pad,2.7],[-5.75-pad,-.6]);return s.map(q=>new T.Vector2(...q))}
function portal(q,m,dir){
 const M=frame(m),face=new T.Shape([[10.8,-3],[10.8,7.2],[7.6,9.9],[-7.6,9.9],[-10.8,7.2],[-10.8,-3]].map(v=>new T.Vector2(...v)));face.holes.push(new T.Path(hole()))
 const wall=new T.MeshStandardMaterial({map:blocks,bumpMap:blocks,bumpScale:1.4,roughness:.95,color:new T.Color().setRGB(1.05,1.02,.96)}),pale=new T.MeshStandardMaterial({map:grit,roughness:.9,color:new T.Color().setRGB(1.45,1.4,1.3)})
 const add=(shape,depth,z,mat,uv)=>{const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:4});const t=g.attributes.uv;for(let i=0;i<t.count;i++)t.setXY(i,t.getX(i)/uv,t.getY(i)/uv);g.translate(0,0,z);const o=new T.Mesh(g,mat);o.applyMatrix4(M);o.castShadow=o.receiveShadow=true;S.add(o);return o}
 const front=dir<0?.05:-1.45 // local z points back towards the start
 add(face,1.4,front,wall,4.2)
 const ring=new T.Shape(hole(.85));ring.holes.push(new T.Path(hole(-.02)));add(ring,1.75,dir<0?.05:-1.8,pale,3)
 add(new T.Shape([[-8.3,9.75],[8.3,9.75],[8.3,10.35],[-8.3,10.35]].map(v=>new T.Vector2(...v))),2,dir<0?-.25:-1.75,pale,3)
 const tx=texture(1024,(c,n)=>{c.scale(1,6.4);c.fillStyle='#12253a';c.fillRect(0,0,n,160);c.strokeStyle='#e8eef4';c.lineWidth=6;c.strokeRect(10,10,n-20,140);c.fillStyle='#f4f8fb';c.textAlign='center';c.font='bold 74px Arial';c.fillText(q.name.toUpperCase(),512,88,940);c.font='bold 36px Arial';c.fillStyle='#ffd85c';c.fillText((q.to-q.from)+' m',512,134)})
 const sign=new T.Mesh(new T.PlaneGeometry(7.4,1.16),new T.MeshStandardMaterial({map:tx,roughness:.5,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.32}));sign.applyMatrix4(new T.Matrix4().makeRotationY(dir<0?0:PI).setPosition(0,8.32,dir<0?1.84:-1.86));sign.applyMatrix4(M);if(dir<0)S.add(sign)}

// ---- steel and stone: many straight bars merged into one mesh ----
function frameKit(){
 const pos=[],nor=[],col=[],idx=[],x=new V,y=new V,z=new V,c=new T.Color
 function bar(a,b,w,h,color,side){z.copy(b).sub(a);const l=z.length();z.divideScalar(l);y.set(0,1,0);if(abs(z.y)>.95)y.copy(side||new V(1,0,0));x.crossVectors(y,z).normalize();y.crossVectors(z,x);c.set(color)
  for(const [n,u,v] of [[x,y,z],[y,z,x],[z,x,y]])for(const s of [-1,1]){const i=pos.length/3
   for(const [p1,p2] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const f=[[x,w/2],[y,h/2],[z,l/2]],q=a.clone().lerp(b,.5);for(const [ax,e] of f)q.addScaledVector(ax,e*(ax===n?s:ax===u?p1:p2));pos.push(q.x,q.y,q.z);nor.push(n.x*s,n.y*s,n.z*s);col.push(c.r,c.g,c.b)}
   s>0?idx.push(i,i+1,i+2,i+2,i+1,i+3):idx.push(i,i+2,i+1,i+1,i+2,i+3)}}
 function finish(rough,metal){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:metal}));o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o);return o}
 return {bar,finish}}
function bridge(id,q){
 const top=frameKit(),under=frameKit(),len=q.to-q.from,paint=q.color,stone=0xa9a294,dark=0x5d6066,F=Scenery.ground()
 for(let m=q.from;m<q.to-.01;m+=3){const n=Math.min(q.to,m+3)
  for(const r of [-1,1]){
   top.bar(p(m,r*5.52,.12),p(n,r*5.52,.12),.46,.26,0xb9b4a8)
   const rail=q.style==='arch'?0xd9d6cf:paint
   top.bar(p(m,r*5.9,.1),p(m,r*5.9,1.12),.09,.09,rail);for(const h of [.42,.76])top.bar(p(m,r*5.9,h),p(n,r*5.9,h),.045,.07,rail);top.bar(p(m,r*5.9,1.12),p(n,r*5.9,1.12),.11,.09,rail)
   under.bar(p(m,r*4.4,-1.75),p(n,r*4.4,-1.75),.5,1.9,q.style==='arch'?stone:paint);under.bar(p(m,r*6.05,-.35),p(n,r*6.05,-.35),.3,.9,0xb9b4a8)}
  under.bar(p(m,0,-.62),p(n,0,-.62),12,.7,0x8d8980)}
 const floor=(m,u)=>{const o=p(m,u);return Math.min(F.at(o.x,o.z)-3,o.y-6)}
 const leg=(kit,m,u,h,w,d,c)=>{const a=p(m,u,h),b=a.clone();b.y=floor(m,u);const s=angle(m);kit.bar(b,a,w,d,c,new V(sin(s),0,-cos(s)))}
 if(q.style==='arch'){
  const N=Math.max(2,Math.round(len/30)),sp=len/N
  for(let i=1;i<N;i++){const m=q.from+i*sp;for(const u of [-3.6,3.6])leg(under,m,u,-1.6,3,2.6,stone);under.bar(p(m,-5.6,-2.2),p(m,5.6,-2.2),2.6,1.4,stone)}
  for(let i=0;i<N;i++)for(const u of [-4.6,4.6])for(let j=0;j<10;j++){const f=k=>p(q.from+(i+k/10)*sp,u,-2.4-9*(1-Math.sqrt(Math.max(0,1-(k/5-1)**2)))**1.3);under.bar(f(j),f(j+1),1.1,1.5,0xb6ae9f)}
  for(let m=q.from+12,k=0;m<q.to;m+=24,k++){const r=k%2?1:-1;top.bar(p(m,r*6.05,0),p(m,r*6.05,6.6),.15,.15,dark);top.bar(p(m,r*6.05,6.55),p(m,r*4.1,6.8),.1,.1,dark);top.bar(p(m,r*4.6,6.68),p(m,r*3.7,6.80),.34,.12,0xfff2cf)}
 }else if(q.style==='cable'){
  const H=clamp(len*.15,24,40),t1=q.from+len*.23,t2=q.from+len*.77
  for(const m of [t1,t2]){for(const r of [-1,1]){leg(top,m,r*7.5,2,2.1,2.7,paint);top.bar(p(m,r*7.5,2),p(m,r*7.1,H),1.7,2.2,paint,new V(sin(angle(m)),0,-cos(angle(m))));top.bar(p(m,r*7.1,H),p(m,r*7.1,H+1.6),2.1,2.6,paint)}
   for(const h of [9.5,H*.56,H-1.6])top.bar(p(m,-7.2,h),p(m,7.2,h),1.5,h>10?1.9:1.5,paint);top.bar(p(m,-7.4,-1.8),p(m,7.4,-1.8),2,1.8,paint)}
  const cable=m=>m<t1?1+(H-1)*((m-q.from)/(t1-q.from))**1.25:m>t2?1+(H-1)*((q.to-m)/(q.to-t2))**1.25:3.1+(H-3.1)*((m-(t1+t2)/2)/((t2-t1)/2))**2
  for(const r of [-1,1]){for(let m=q.from;m<q.to-.01;m+=5){const n=Math.min(q.to,m+5);top.bar(p(m,r*7.1,cable(m)),p(n,r*7.1,cable(n)),.34,.34,paint)}
   for(let m=q.from+10;m<q.to-6;m+=6)if(Math.min(abs(m-t1),abs(m-t2))>3)top.bar(p(m,r*6.4,-.3),p(m,r*7.1,cable(m)),.075,.075,0xd8d4cc)
   for(let m=q.from;m<q.to-6;m+=6)under.bar(p(m,r*6.4,-2.7),p(m+6,r*6.4,-.4),.18,.18,paint)}
 }else{
  const H=clamp(len*.135,17,26),bow=m=>4*H*((m-q.from)/len)*(1-(m-q.from)/len)
  for(const r of [-1,1]){for(let i=0;i<34;i++){const a=q.from+len*i/34,b=q.from+len*(i+1)/34;top.bar(p(a,r*6.9,bow(a)),p(b,r*6.9,bow(b)),.85,1.15,paint)}
   for(let m=q.from+9;m<q.to-8;m+=7)top.bar(p(m,r*6.9,-.4),p(m,r*6.9,bow(m)),.13,.13,0xe4e1da)
   for(const m of [q.from+1.5,q.to-1.5])leg(under,m,r*5.6,-1,2.6,3,stone)}
  for(let m=q.from+7;m<q.to-6;m+=14)if(bow(m)>7.4){top.bar(p(m,-6.9,bow(m)),p(m,6.9,bow(m)),.5,.6,paint);const n=m+14;if(n<q.to-6&&bow(n)>7.4)for(const r of [-1,1])top.bar(p(m,-6.9*r,bow(m)),p(n,6.9*r,bow(n)),.28,.32,paint)}
 }
 const steel=q.style!=='arch';top.finish(steel?.42:.8,steel?.25:0);roads.push(under.finish(.8,0))}

// ---- what the tunnels do to your eyes and to the cars ----
let eyes=0,seenAt=-999
const DAY=[[[.5,.66,.86],[1,.93,.80]],[[.44,.60,.80],[1,.95,.87]],[[.62,.38,.36],[1.5,.72,.34]],[[.52,.68,.92],[1,.96,.88]],[[.5,.66,.86],[1,.93,.80]],[[.50,.66,.92],[1.1,.84,.60]],[[.46,.62,.86],[1.05,.90,.72]]],MOONLIT=[[.014,.022,.046],[.05,.07,.12]],SODIUM=[1,.60,.27],LED=[.80,.91,1]
// Light falling on something at metre m: lamps sweep past every 12 m, daylight reaches in from the ends. 1,1,1 is the open air.
function light(m,out){
 const k=Roads.inTunnel(courseId,m);out.set(1,1,1);if(k<.002||Night.level>=1)return out // at night the lamps themselves light the cars (src/night.js)
 const q=Roads.SPANS[courseId].filter(q=>q.tunnel).find(q=>{const x=Roads.wrap(courseId,m);return x>q.from-9&&x<q.to+9});if(!q)return out
 const d=Roads.wrap(courseId,m)-q.from,x=(((d/GAP)%1+1)%1-.5)*GAP,sweep=Math.exp(-x*x/6.5),mouth=Math.exp(-Math.max(0,Math.min(d,q.to-q.from-d))/9),c=q.lamp==='led'?LED:SODIUM,sky=DAY[courseId][0]
 const f=i=>(c[i]*(.40+.78*sweep)*(.55+.45*eyes)+sky[i]*(mouth*.6+(q.open?.62:0)))/uni.eye.value
 const full=(q.open?Math.min(1,k/.55):k)*(1-Night.level)
 return out.set(1+(f(0)-1)*full,1+(f(1)-1)*full,1+(f(2)-1)*full)}
function adapt(dt){ // the eye takes about a second to get used to the dark, and is dazzled for a moment on the way out
 const k=garage?0:Roads.inTunnel(courseId,s);if(abs(s-seenAt)>60||garage)eyes=k;seenAt=s
 eyes+=(k-eyes)*(1-Math.exp(-dt*(k>eyes?1.7:2.4)))
 const e=1+1.05*eyes*(1-Night.level);R.toneMappingExposure=e;Scenery.uni.expo.value=e;uni.eye.value=e
 uni.carAt.value.set(Roads.wrap(courseId,s),w,garage?0:Night.on?1:Roads.step(.05,.5,Math.max(k,Roads.inTunnel(courseId,s+35))),.48+.52*eyes)
 for(const c of lit3) if(c.root.visible)shadeCar(c)
 const high=garage?0:courseId===5?.30:courseId!==3?0:Roads.step(158,186,height(s)) // it snows near the summit, and the air is thicker there
 Scenery.weather(high*(1-Roads.shade(courseId,s))*(1-.9*Roads.inTunnel(courseId,s)));S.fog.density=.00115*(1-.6*eyes)*(1+.9*high)}
// Each car keeps its own copies of its materials, so one can be in the dark while another is in the sun.
const lit3=[],tmp=new V
function follow(root,where,own){
 const copies=new Map(),mats=new Set
 root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||!o.material.isMeshStandardMaterial)return
  if(own){if(!copies.has(o.material)){const m=o.material.clone();m.onBeforeCompile=o.material.onBeforeCompile;m.customProgramCacheKey=o.material.customProgramCacheKey;copies.set(o.material,m)}o.material=copies.get(o.material)}
  mats.add(o.material)})
 lit3.push({root,where,mats,copies})}
function shadeCar(c){const {where,mats,copies}=c
 light(where(),tmp);const paint=m=>{const u=R.properties.get(m).uniforms;if(u?.cave)u.cave.value.copy(tmp)}
 if(copies.size)mats.forEach(paint)
 else if(tmp.x!==1||c.dark){c.dark=tmp.x!==1;c.root.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)paint(o.material)})} // your own car: its parts can be swapped in the garage
 for(const [from,to] of copies)if(from.envMap!==to.envMap){to.envMap=from.envMap;to.envMapIntensity=from.envMapIntensity;to.needsUpdate=true}}

function build(id,night){
 const sky=night?MOONLIT:DAY[id];uni.dayCol.value.set(...sky[0]);uni.sunTint.value.set(...sky[1])
 const list=Roads.SPANS[id].filter(q=>q.tunnel)
 uni.tun.value.forEach((v,i)=>list[i]?v.set(list[i].from,list[i].to,list[i].open?1:0,list[i].lamp==='led'?1:0):v.set(-99,-99,0,0))
 for(const q of Roads.SPANS[id])if(q.tunnel){lining(id,q);if(!q.open){portal(q,q.from,-1);portal(q,q.to,1)}}else bridge(id,q)}
// the light at the mouths of the tunnels, between day and night
function sky(id,k,red){const [a,b]=DAY[id],mix=(q,n,warm)=>q.map((x,i)=>{const y=x*(1+(warm[i]-1)*red);return y+(n[i]-y)*k});uni.dayCol.value.set(...mix(a,MOONLIT[0],[.95,.62,.60]));uni.sunTint.value.set(...mix(b,MOONLIT[1],[1,.52,.26]))}
return {sky,uni,lit,frameKit,build,frame:adapt,light,follow,GAP,get eyes(){return eyes},keep:[grit,blocks]}
})()
