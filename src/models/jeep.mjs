// The village jeep, drawn from nothing but the numbers below: a model of this project's own, no downloaded parts, no maker's badge.
// TOOLS=<folder> node src/models/jeep.mjs   writes jeep.glb into the current folder (the tools folder: see make.mjs)
// Then: node src/pack.mjs jeep.glb src/blobs/car7.b64 , and node src/bake.mjs 7 for light and shade.
// Everything is measured as the game sees it: metres, nose to -z, x to the right (the driver sits there), the tyres stand on y = .018. Only the file is turned round, like the other models.
import {createRequire} from 'node:module';import {weld,write} from './lib.mjs';
const T=createRequire((process.env.TOOLS||process.cwd())+'/')('three'),PI=Math.PI,{sin,cos,abs,min,max,hypot,sign}=Math,V=T.Vector3,M4=T.Matrix4;
const mix=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>max(a,min(b,x)),step=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},range=(n,f)=>Array.from({length:n},(_,i)=>f(i,n>1?i/(n-1):0));
// ---- where the pieces go: one mesh for each name and material ----
const lots=new Map,only=process.argv[2]&&new RegExp(process.argv[2]);
function put(name,mat,g,deg=48,open=false){
 g=g.index?g.toNonIndexed():g;let p=Float32Array.from(g.attributes.position.array),v=0
 if(!open)for(let k=0;k<p.length;k+=9)v+=p[k]*(p[k+4]*p[k+8]-p[k+5]*p[k+7])+p[k+1]*(p[k+5]*p[k+6]-p[k+3]*p[k+8])+p[k+2]*(p[k+3]*p[k+7]-p[k+4]*p[k+6]); // a closed piece whose inside is out is turned
 if(v<0||open==='turn')for(let k=0;k<p.length;k+=9)for(let c=0;c<3;c++){const t=p[k+3+c];p[k+3+c]=p[k+6+c];p[k+6+c]=t}
 const q={p,n:shade(p,deg)},key=name+'|'+mat;if(!lots.has(key))lots.set(key,[]);lots.get(key).push(q)}
// Normals: round where faces meet at less than `deg`. A flat face counts with its whole area, so that it stays flat up to its broken edge.
function shade(p,deg){const n=p.length/9,F=new Float32Array(n*3),A=new Float32Array(n),area=new Map,own=[],at=new Map,lim=cos(deg*PI/180),N=new Float32Array(p.length),key=k=>Math.round(p[k*3]*2e4)+','+Math.round(p[k*3+1]*2e4)+','+Math.round(p[k*3+2]*2e4)
 for(let t=0;t<n;t++){const o=t*9,a=[p[o+3]-p[o],p[o+4]-p[o+1],p[o+5]-p[o+2]],b=[p[o+6]-p[o],p[o+7]-p[o+1],p[o+8]-p[o+2]],m=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=hypot(...m)||1e-12,f=m.map(v=>v/l);F.set(f,t*3);A[t]=l;const h=f.map(v=>Math.round(v*500)).join()+','+Math.round((f[0]*p[o]+f[1]*p[o+1]+f[2]*p[o+2])*4000);own[t]=h;area.set(h,(area.get(h)||0)+l);for(let j=0;j<3;j++){const q=key(t*3+j);if(!at.has(q))at.set(q,[]);at.get(q).push(t)}}
 for(let t=0;t<n;t++)for(let j=0;j<3;j++){const s=[0,0,0],seen=new Set;for(const e of at.get(key(t*3+j))){if(A[e]<1e-11||F[e*3]*F[t*3]+F[e*3+1]*F[t*3+1]+F[e*3+2]*F[t*3+2]<=lim||seen.has(own[e]))continue;seen.add(own[e]);const w=area.get(own[e]);for(let c=0;c<3;c++)s[c]+=F[e*3+c]*w}const l=hypot(...s);for(let c=0;c<3;c++)N[(t*3+j)*3+c]=l?s[c]/l:F[t*3+c]}
 return N}
const geo=(P,I)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);return g}
const move=(g,[x,y,z]=[0,0,0],[a,b,c]=[0,0,0])=>g.clone().applyMatrix4(new M4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(a,b,c)),new V(1,1,1)));
const flip=g=>g.clone().applyMatrix4(new M4().makeScale(-1,1,1)); // left for right; put() turns the faces of closed pieces
const add=(mat,g,deg,open)=>put('body',mat,g,deg,open),both=(mat,g,deg,open)=>{add(mat,g,deg,open);add(mat,flip(g),deg,open?open==='turn'?true:'turn':false)};
// ---- shapes ----
// a sheet of points; close: the rows run round
function loft(rows,close=false,caps=false){const n=rows.length,m=rows[0].length,P=rows.flat(2),I=[];for(let i=0;i<n-1;i++)for(let j=0;j<(close?m:m-1);j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(a,b,a+m,b,b+m,a+m)}
 if(caps.length){const v=caps.map(q=>new T.Vector2(...q)),cw=T.ShapeUtils.isClockWise(v);for(let [a,b,c] of T.ShapeUtils.triangulateShape(v,[])){if(T.ShapeUtils.isClockWise([v[a],v[b],v[c]])!==cw)[b,c]=[c,b];const e=(n-1)*m;I.push(c,b,a,a+e,b+e,c+e)}} // caps: the section itself, for one that is hollow on a side
 else if(caps)for(const [i,t] of [[0,1],[n-1,0]]){const c=P.length/3,k=[0,1,2].map(d=>rows[i].reduce((s,q)=>s+q[d],0)/m);P.push(...k);for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(...(t?[c,b,a]:[c,a,b]))}}
 return geo(P,I)}
// the same sheet with a thickness, closed all round
function shell(rows,thick){const n=rows.length,m=rows[0].length,g=loft(rows);g.computeVertexNormals();const N=g.attributes.normal,P=rows.flat(2),I=[...g.index.array],k=n*m
 for(let i=0;i<k;i++)P.push(P[i*3]-N.getX(i)*thick,P[i*3+1]-N.getY(i)*thick,P[i*3+2]-N.getZ(i)*thick);for(let i=0,l=I.length;i<l;i+=3)I.push(I[i]+k,I[i+2]+k,I[i+1]+k)
 const edge=(a,b)=>I.push(a,a+k,b,b,a+k,b+k);for(let j=0;j<m-1;j++){edge(j,j+1);edge((n-1)*m+j+1,(n-1)*m+j)}for(let i=0;i<n-1;i++){edge((i+1)*m,i*m);edge(i*m+m-1,(i+1)*m+m-1)}return geo(P,I)}
// a box with every edge broken
function box(w,h,d,b=.003){const X=w/2,Y=h/2,Z=d/2;b=min(b,X*.9,Y*.9,Z*.9);const P=[],I=[],id={};for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])for(let a=0;a<3;a++){id[[x,y,z,a]]=P.length/3;P.push(x*(X-(a===0?0:b)),y*(Y-(a===1?0:b)),z*(Z-(a===2?0:b)))}
 const quad=(a,c,e,f)=>I.push(a,c,e,a,e,f),q=(x,y,z,a)=>id[[x,y,z,a]],face=(l)=>{const o=new V,c=l.map(i=>new V(P[i*3],P[i*3+1],P[i*3+2])),n=c[1].clone().sub(c[0]).cross(c[2].clone().sub(c[0]));for(const v of c)o.add(v);if(n.dot(o)<0)l.reverse();l.length>3?quad(...l):I.push(...l)}
 for(const s of [-1,1]){face([q(s,-1,-1,0),q(s,1,-1,0),q(s,1,1,0),q(s,-1,1,0)]);face([q(-1,s,-1,1),q(1,s,-1,1),q(1,s,1,1),q(-1,s,1,1)]);face([q(-1,-1,s,2),q(1,-1,s,2),q(1,1,s,2),q(-1,1,s,2)])
  for(const t of [-1,1]){face([q(s,t,-1,0),q(s,t,1,0),q(s,t,1,1),q(s,t,-1,1)]);face([q(s,-1,t,0),q(s,1,t,0),q(s,1,t,2),q(s,-1,t,2)]);face([q(-1,s,t,1),q(1,s,t,1),q(1,s,t,2),q(-1,s,t,2)]);for(const u of [-1,1])face([q(s,t,u,0),q(s,t,u,1),q(s,t,u,2)])}}
 return geo(P,I)}
// corners of a line made round · pts [a,b,radius]
function round(pts,seg=6,closed=false){const out=[],n=pts.length;pts.forEach((p,i)=>{const r=p[2]||0;if(!r||!closed&&(i===0||i===n-1)){out.push([p[0],p[1]]);return}const a=pts[(i+n-1)%n],b=pts[(i+1)%n],u=[a[0]-p[0],a[1]-p[1]],v=[b[0]-p[0],b[1]-p[1]],lu=hypot(...u),lv=hypot(...v),w=Math.acos(clamp((u[0]*v[0]+u[1]*v[1])/lu/lv,-1,1)),t=min(r/Math.tan(w/2),lu*.499,lv*.499),R=t*Math.tan(w/2),A=[p[0]+u[0]/lu*t,p[1]+u[1]/lu*t],B=[p[0]+v[0]/lv*t,p[1]+v[1]/lv*t],h=[u[0]/lu+v[0]/lv,u[1]/lu+v[1]/lv],lh=hypot(...h),C=[p[0]+h[0]/lh*R/sin(w/2),p[1]+h[1]/lh*R/sin(w/2)];let s=Math.atan2(A[1]-C[1],A[0]-C[0]),e=Math.atan2(B[1]-C[1],B[0]-C[0]);while(e-s>PI)e-=2*PI;while(e-s<-PI)e+=2*PI;for(let k=0;k<=seg;k++)out.push([C[0]+R*cos(mix(s,e,k/seg)),C[1]+R*sin(mix(s,e,k/seg))])});return out}
const rect=(w,h,r=.01,x=0,y=0,seg=5)=>round([[x-w/2,y-h/2,r],[x+w/2,y-h/2,r],[x+w/2,y+h/2,r],[x-w/2,y+h/2,r]],seg,true),ring=(r,n,x=0,y=0)=>range(n,i=>[x+r*cos(i/n*2*PI),y+r*sin(i/n*2*PI)]);
// a line moved to its side
const beside=(l,d)=>l.map((p,i)=>{const a=l[max(0,i-1)],b=l[min(l.length-1,i+1)],n=[],un=(u,v)=>{const h=hypot(v[0]-u[0],v[1]-u[1]);return h>1e-9?[-(v[1]-u[1])/h,(v[0]-u[0])/h]:null};for(const q of [un(a,p),un(p,b)])if(q)n.push(q);const s=n.reduce((o,q)=>[o[0]+q[0],o[1]+q[1]],[0,0]),h=hypot(...s)||1,k=1/max(.5,n[0][0]*s[0]/h+n[0][1]*s[1]/h);return [p[0]+s[0]/h*d*k,p[1]+s[1]/h*d*k]});
const band=(l,d)=>[...l,...beside(l,d).reverse()];
// an outline with a thickness, its edges broken; lies in x and y, thickness along z
function plate(pts,d,b=.002,holes=[]){const v=pts.map(q=>new T.Vector2(...q)),s=new T.Shape(T.ShapeUtils.isClockWise(v)?v.reverse():v);for(const h of holes)s.holes.push(new T.Path(h.map(q=>new T.Vector2(...q))));b=min(b,d*.45);const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:1,curveSegments:1});g.translate(0,0,-d/2+b);g.deleteAttribute('uv');g.deleteAttribute('normal');return g}
const basis=(a,b,c)=>new M4().makeBasis(new V(...a),new V(...b),new V(...c)),SIDE=basis([0,0,1],[0,1,0],[1,0,0]),FLAT=basis([1,0,0],[0,0,1],[0,1,0]);
const side=(pts,x,d,b,holes)=>plate(pts,d,b,holes).applyMatrix4(SIDE).translate(x,0,0); // drawn in (z, y), stands at x
const flat=(pts,y,d,b,holes)=>plate(pts,d,b,holes).applyMatrix4(FLAT).translate(0,y,0); // drawn in (x, z), lies at y
// a section carried along a line in space
function sweep(path,sec,{closed=false,up=[0,1,0],caps=true}={}){const n=path.length,P=path.map(q=>new V(...q)),tan=P.map((p,i)=>{const a=closed?P[(i+n-1)%n]:P[max(0,i-1)],b=closed?P[(i+1)%n]:P[min(n-1,i+1)];return b.clone().sub(a).normalize()});let nor=new V(...up);nor.sub(tan[0].clone().multiplyScalar(nor.dot(tan[0]))).normalize();if(nor.lengthSq()<.5)nor=new V(1,0,0)
 const rows=P.map((p,i)=>{nor.sub(tan[i].clone().multiplyScalar(nor.dot(tan[i]))).normalize();const bi=tan[i].clone().cross(nor);return (typeof sec==='function'?sec(i/(n-1),i):sec).map(([a,b])=>[p.x+bi.x*a+nor.x*b,p.y+bi.y*a+nor.y*b,p.z+bi.z*a+nor.z*b])});if(closed)rows.push(rows[0]);return loft(rows,true,caps&&!closed&&(typeof sec!=='function'&&sec.length>4&&hollow(sec)?sec:true))}
const hollow=l=>{let s=0;for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length],c=l[(i+2)%l.length],k=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(abs(k)<1e-10)continue;if(s*k<0)return true;s=k}return false};
const tube=(path,r,k=8,o)=>sweep(path,ring(r,k),o);
// round corners for a line in space
function bend(pts,rad,seg=5){const out=[];pts.forEach((p,i)=>{if(!i||i===pts.length-1){out.push(p);return}const P=new V(...p),a=new V(...pts[i-1]).sub(P),b=new V(...pts[i+1]).sub(P),t=min(rad,a.length()*.49,b.length()*.49),A=P.clone().addScaledVector(a.normalize(),t),B=P.clone().addScaledVector(b.normalize(),t);for(let k=0;k<=seg;k++){const u=k/seg;out.push(A.clone().multiplyScalar((1-u)**2).addScaledVector(P,2*u*(1-u)).addScaledVector(B,u*u).toArray())}});return out}
const curve=(pts,n)=>new T.CatmullRomCurve3(pts.map(q=>new V(...q)),false,'centripetal').getPoints(n).map(q=>q.toArray());
// turned on a lathe: [radius, height], the axis is z
const turned=(prof,seg=24,from=0)=>loft(prof.map(([r,h])=>range(seg,i=>{const a=from+i/seg*2*PI;return [r*cos(a),r*sin(a),h]})),true);
const disc=(r,h,seg=24,b=.0015)=>turned([[0,0],[r-b,0],[r,b],[r,h-b],[r-b,h],[0,h]],seg),dome=(r,h,seg=10)=>turned([[r,0],[r*.72,h*.72],[0,h]],seg);
const nut=(r,h)=>turned([[r*1.30,0],[r*1.30,h*.2],[r,h*.2],[r,h*.86],[r*.84,h],[0,h]],6); // on its washer; open below
const brick=(w,h,d)=>{const g=new T.BoxGeometry(w,h,d);g.deleteAttribute('uv');g.deleteAttribute('normal');return g},gem=(w,h,d)=>geo([-w/2,0,0,0,0,-d/2,w/2,0,0,0,0,d/2,-w*.26,h,0,w*.26,h,0],[0,4,1,1,4,5,1,5,2,2,5,3,3,5,4,3,4,0,0,1,2,0,2,3]); // a raised mark of chequer plate
const FRONT=[0,PI,0],BACK=[0,0,0],RIGHT=[0,PI/2,0],LEFT=[0,-PI/2,0],UP=[-PI/2,0,0],DOWN=[PI/2,0,0];
const bolts=(mat,list,turn,r=.0075,h=.007,f=both)=>{for(const p of list)f(mat,move(nut(r,h),p,turn),30)};
// a pad of foam under rexine: domed, with sewn ribs across
function pad(w,h,d,{ribs=0,nx=26,nz=16,deep=.006,edge=7}={}){const rows=[];for(let i=0;i<=nz;i++){const f=sin((i/nz-.5)*PI),row=[];for(let j=0;j<=nx;j++){const e=sin((j/nx-.5)*PI),m=(1-abs(e)**edge)*(1-abs(f)**edge),mid=step(.90,.70,abs(e))*step(.94,.80,abs(f));let y=h*(.30+.70*m**.36);if(ribs)y+=mid*(abs(sin(ribs*PI*(e*.5+.5)))**.55-1)*deep;y+=h*.10*(1-e*e)*(1-f*f)*m;row.push([e*w/2*(.965+.035*m**.2),y,f*d/2*(.965+.035*m**.2)])}rows.push(row)}
 const m=nx+1,n=nz+1,g=loft(rows),P=[...g.attributes.position.array],I=[...g.index.array],rim=[...range(nx,j=>j),...range(nz,i=>i*m+nx),...range(nx,j=>(n-1)*m+nx-j),...range(nz,i=>(n-1-i)*m)],k=P.length/3,c=k+rim.length;for(const i of rim)P.push(P[i*3]*.97,0,P[i*3+2]*.97);P.push(0,0,0);rim.forEach((a,i)=>{const j=(i+1)%rim.length;I.push(a,k+i,rim[j],rim[j],k+i,k+j,k+i,c,k+j)});return geo(P,I)}
const piping=(w,h,d,r=.0052)=>sweep(rect(w,d,min(w,d)*.16,0,0,5).map(([x,z])=>[x,h,z]),ring(r,6),{closed:true});

// ---- measures ----
const G=.018,R=.374,HUB=G+R,AXF=-1.195,AXR=1.125,XW=.680; // tyre, axles, half the track
const mats={
 X_CarPaint_Max:{color:[.075,.092,.040],metal:.5,rough:.36},'3DWheel1A_Material':{color:[.60,.60,.57],metal:.12,rough:.40},Glass_WindowFront:{color:[0,0,0],alpha:.4,rough:.03},LightGlassNormal_Clear:{color:[0,0,0],alpha:.2,rough:.03},
 RED_GLASS:{color:[.35,.004,.006],alpha:.7,rough:.04},Lamp_White:{color:[.8,.8,.8],rough:.4},Lamp_Red:{color:[.3,.004,.006],rough:.3},Ext_Amber:{color:[.80,.24,.01],rough:.25},Ext_Chrome:{color:[.62,.63,.65],metal:1,rough:.16},Ext_Mirror:{color:[.55,.58,.6],metal:1,rough:.03},
 Ext_Canvas:{color:[.0135,.0138,.0140],rough:.86},Ext_Stitch:{color:[.16,.155,.14],rough:.9},Ext_Gloss:{color:[.010,.010,.011],rough:.30},Ext_Plastic:{color:[.014,.014,.016],rough:.66},Ext_Dark:{color:[.030,.030,.031],metal:.25,rough:.62},Ext_Steel:{color:[.40,.40,.39],metal:.9,rough:.40},Ext_Pipe:{color:[.085,.070,.058],metal:.6,rough:.58},Ext_Tyre:{color:[.0135,.0133,.013],rough:.84},Ext_Can:{color:[.030,.045,.022],metal:.1,rough:.45},
 Interior_black:{color:[.0075,.0075,.0085],rough:.60},Interior_gloss:{color:[.008,.008,.009],rough:.22},Interior_leather:{color:[.012,.012,.0135],rough:.55},Interior_chrome:{color:[.42,.42,.43],metal:.95,rough:.24},Interior_cloth:{color:[.016,.0155,.015],rough:.92},Interior_red:{color:[.32,.012,.008],rough:.35}};

// ==== wheels ====
// The pressed steel disc: a ring with eight hand holes, its depth given by the distance from the middle. The axis is x; outwards is +x.
const DISH=[[.050,.030],[.092,.030],[.104,.038],[.118,.052],[.134,.056],[.150,.050],[.166,.032],[.178,.018],[.188,.014]],dish=r=>{let i=1;while(i<DISH.length-1&&r>DISH[i][0])i++;const [a,b]=DISH[i-1],[c,d]=DISH[i];return mix(b,d,step(a,c,r))};
function rimParts(){const out=[],at=(r,a,x=dish(r))=>[x,r*cos(a),r*sin(a)],turn=(prof,seg=48)=>loft(prof.map(([x,r])=>range(seg,i=>at(r,i/seg*2*PI,x))),true)
 // the tyre bed: a flange on both sides and the well between them
 out.push(['3DWheel1A_Material',turn([[-.064,.198],[-.080,.206],[-.084,.216],[-.080,.222],[-.074,.221],[-.070,.210],[-.060,.200],[-.040,.186],[.030,.186],[.052,.199],[.068,.207],[.074,.221],[.080,.223],[.084,.217],[.080,.205],[.066,.196],[.050,.189],[.030,.178],[-.038,.178],[-.050,.190],[-.064,.198]]),44])
 const N=8,I=[],P=[],rows=4,n=18,put1=q=>{P.push(...q);return P.length/3-1};for(const back of [0,1])for(let s=0;s<N;s++){const a0=s/N*2*PI,half=PI/N,r1=.122,r2=.176,c=.147,grid=[];for(let k=0;k<n;k++){const [bx,by]=k<6?[1-k/3,1]:k<9?[-1,1-(k-6)/1.5]:k<15?[-1+(k-9)/3,-1]:[1,-1+(k-15)/1.5],u=Math.atan2(by,bx),B=[by>0?mix(c,r2,by):mix(c,r1,-by),a0+half*bx],H=[c+.0130*sin(u),a0+.155*cos(u)];grid.push(range(rows,(_,t)=>{const v=t**.8,r=mix(B[0],H[0],v),a=mix(B[1],H[1],v);return put1(at(r,a,dish(r)-back*.007+(t>.7&&!back?(t-.7)*-.006:0)))}))}
  for(let k=0;k<n;k++)for(let j=0;j<rows-1;j++){const a=grid[k][j],b=grid[(k+1)%n][j],d=grid[k][j+1],e=grid[(k+1)%n][j+1];back?I.push(a,b,d,b,e,d):I.push(a,d,b,b,d,e)}
  if(back)for(let k=0;k<n;k++){const off=N*n*rows,a=grid[k][rows-1],b=grid[(k+1)%n][rows-1];I.push(a,b,a-off,b,b-off,a-off)}}
 out.push(['3DWheel1A_Material',geo(P,I),44,true])
 out.push(['3DWheel1A_Material',turn([[.046,.045],[.031,.050],[.030,.092],[.038,.104],[dish(.122),.122],[dish(.122)-.007,.122],[.029,.104],[.022,.092],[.022,.050]],48),44,'turn']);out.push(['3DWheel1A_Material',turn([[dish(.176),.176],[.014,.190],[.006,.190],[dish(.176)-.007,.176]],48),44,'turn'])
 for(let k=0;k<5;k++){const a=k/5*2*PI+.3;out.push(['Ext_Steel',move(nut(.0115,.018),[.030,.072*cos(a),.072*sin(a)],RIGHT),30]);out.push(['Ext_Steel',move(disc(.0062,.026,8,.002),[.030,.072*cos(a),.072*sin(a)],RIGHT)])}
 out.push(['Ext_Steel',tube([[.040,.186,.012],[.060,.183,.013],[.074,.176,.014]],.0035,7)]);out.push(['Ext_Plastic',move(disc(.0048,.012,8,.002),[.074,.176,.014],RIGHT)]);return out}
const hub=front=>front?[['Ext_Steel',turned([[.046,.018],[.046,.040],[.040,.046],[.040,.062],[.036,.066],[.030,.066],[.028,.072],[.017,.074],[.015,.070],[0,.070]],28).applyMatrix4(basis([0,1,0],[0,0,1],[1,0,0]))],['Interior_red',move(box(.024,.008,.006,.002),[.0735,0,0],[0,PI/2,0])],...range(6,k=>['Ext_Steel',move(nut(.0045,.004),[.046+.0,.043*cos(k*PI/3),.043*sin(k*PI/3)],RIGHT),30])]
 :[['Ext_Steel',turned([[.045,.018],[.045,.036],[.038,.044],[.036,.054],[.026,.060],[0,.061]],28).applyMatrix4(basis([0,1,0],[0,0,1],[1,0,0]))],...range(8,k=>['Ext_Steel',move(nut(.005,.005),[.041,.041*cos(k*PI/4),.041*sin(k*PI/4)],RIGHT),30])];
// The tyre: a carcass, two rows of bars that reach over the shoulder, a line of blocks in the middle and rings on the side wall
function tyreParts(){const out=[],L=R-.0125,turn=(prof,seg)=>loft(prof.map(([x,r])=>range(seg,i=>[x,r*cos(i/seg*2*PI),r*sin(i/seg*2*PI)])),true),half=[[.060,.200],[.076,.206],[.0815,.222],[.0945,.246],[.1000,.264],[.0990,.268],[.1018,.290],[.1008,.311],[.1028,.315],[.0975,.336],[.0880,.352],[.070,L-.001],[.035,L]]
 out.push(['Ext_Tyre',turn([...half,...half.map(([x,r])=>[-x,r]).reverse()],60),34])
 const n=24,wide=2*PI/n;for(const s of [-1,1])for(let k=0;k<n;k++){const a0=(k+(s>0?.5:0))*wide,path=[[.010,R,0],[.046,R-.0004,.10],[.080,R-.0045,.215],[.0995,R-.0215,.255],[.1040,R-.046,.262]],rows=path.map(([x,r,lean],i)=>{const w=wide*(i===0?.25:.285-(i>2?.03*(i-2):0)),deep=i<3?.0135:.010,X=s*x,a=a0+lean*wide*1.5*s,q=(da,out)=>[X-(i>=3?s*(1-out)*deep:0),(r-(i<3?(1-out)*deep:0))*cos(a+da),(r-(i<3?(1-out)*deep:0))*sin(a+da)];return [q(-w*1.12,0),q(-w,.90),q(-w*.90,1),q(w*.90,1),q(w,.90),q(w*1.12,0)]});out.push(['Ext_Tyre',loft(rows,true,true),30])}
 for(let k=0;k<n*2;k++){const a=(k+.25)*wide/2;out.push(['Ext_Tyre',move(brick(.013,.012,.026),[0,(R-.0065)*cos(a),(R-.0065)*sin(a)],[a,.5*(k%2?1:-1),0]),30])}
 for(const s of [-1,1])for(let k=0;k<36;k++){const a=k/36*2*PI;if(k%12<7)out.push(['Ext_Tyre',move(brick(.0024,.016,.017+.006*sin(k*2.1)),[s*.1018,.291*cos(a),.291*sin(a)],[a,0,0]),30])} // raised bars where a maker would write a name
 return out}
const RIM=rimParts(),TYRE=tyreParts();
for(const s of [-1,1])for(const z of [AXF,AXR]){const name='wheel_'+(z<0?'F':'R')+(s>0?'R':'L'),M=new M4().makeTranslation(s*XW,HUB,z);if(s<0)M.multiply(new M4().makeRotationY(PI));for(const [mat,g,deg,open] of [...RIM,...TYRE,...hub(z<0)])put(name,mat==='Interior_red'?'Ext_Red':mat,g.clone().applyMatrix4(M),deg,open)}
mats.Ext_Red={color:[.42,.012,.010],rough:.35};
{const M=new M4().makeTranslation(0,.995,1.790).multiply(new M4().makeRotationY(-PI/2)).multiply(new M4().makeRotationX(.35));for(const [mat,g,deg,open] of [...RIM,...TYRE])put('spare',mat,g.clone().applyMatrix4(M),deg,open)}

// ==== chassis, seen from below, through the wheel arches and from behind ====
const D='Ext_Dark';
for(const s of [1])both(D,box(.055,.090,3.36,.006).translate(s*.365,.535,-.02));
for(const z of [-1.60,-1.02,-.42,.40,1.02,1.58])add(D,box(.68,.070,.055,.006).translate(0,.535,z));
for(const [z0,front] of [[AXF,true],[AXR,false]]){
 // leaf springs, seven leaves, held by two U-bolts, with an eye at one end and a shackle at the other
 for(let k=0;k<7;k++){const half=.440-.056*k;both(k%2?D:'Ext_Plastic',sweep(range(9,(_,t)=>{const u=mix(-half,half,t);return [.470,.443+.075*(u/.44)**2-.0072*k,z0+u]}),rect(.046,.0066,.001,0,0,1),{up:[0,1,0]}),40)}
 for(const e of [-1,1]){both(D,move(disc(.019,.058,14),[.441,.520,z0+e*.446],RIGHT));both(D,box(.010,.080,.036,.003).translate(.505,.545,z0+e*.446));both(D,box(.010,.080,.036,.003).translate(.435,.545,z0+e*.446));for(const o of [-.026,.026])both('Ext_Steel',tube(bend([[.443,.360,z0+e*.044+o*.0],[.443,.470,z0+e*.044],[.497,.470,z0+e*.044],[.497,.360,z0+e*.044]],.012,3),.0055,6))}
 both(D,box(.070,.012,.130,.003).translate(.470,.352,z0));bolts('Ext_Steel',[[.443,.352,z0-.044],[.443,.352,z0+.044],[.497,.352,z0-.044],[.497,.352,z0+.044]],DOWN,.009,.010);
 // axle tube, differential, drums
 add(D,move(disc(.040,1.10,18,.004),[-.55,HUB,z0],RIGHT));const off=front?.13:.0;add(D,turned([[0,-.125],[.050,-.120],[.098,-.088],[.118,-.030],[.120,.020],[.104,.060],[.070,.090],[.044,.132],[.036,.150],[0,.150]],24).rotateY(front?0:PI).translate(off,HUB,z0),40)
 for(let k=0;k<10;k++){const a=k/10*2*PI;add('Ext_Steel',move(nut(.007,.007),[off+.103*cos(a),HUB+.103*sin(a),z0+(front?-.083:.083)],front?FRONT:BACK),30)}
 both(D,turned([[0,0],[.142,0],[.146,.006],[.146,.050],[.138,.058],[.060,.066],[0,.066]],36).rotateY(PI/2).translate(.560,HUB,z0),40);for(let k=0;k<3;k++)both(D,turned([[.146,0],[.150,.003],[.150,.007],[.146,.010]],36).rotateY(PI/2).translate(.572+k*.012,HUB,z0),20)
 // dampers
 both('Ext_Plastic',tube([[.545,.400,z0+(front?.085:-.085)],[.425,.700,z0+(front?.120:-.120)]],.024,14));both('Ext_Steel',tube([[.548,.392,z0+(front?.084:-.084)],[.520,.460,z0+(front?.092:-.092)]],.012,8));
}
add(D,tube([[-.545,.405,AXF+.155],[.545,.405,AXF+.155]],.013,10));both(D,box(.030,.034,.170,.005).translate(.550,.400,AXF+.085));add(D,tube([[.30,.500,-1.50],[.545,.420,AXF+.150]],.012,10)); // steering rods
{ // gearbox, transfer case, shafts, engine, sump, tank and exhaust
 add(D,box(.23,.22,.52,.03).translate(0,.590,-.56));add(D,box(.30,.17,.26,.03).translate(.05,.530,-.10));add(D,turned([[0,0],[.10,.0],[.105,.02],[.085,.05],[0,.055]],20).rotateY(PI).translate(.09,.520,-.225));add(D,box(.42,.40,.66,.03).translate(0,.735,-1.18));add(D,box(.26,.12,.50,.03).translate(0,.500,-1.16))
 for(const [a,b] of [[[.12,.500,.03],[0,HUB+.01,AXR-.150]],[[.12,.490,-.24],[.13,HUB+.01,AXF+.152]]]){add('Ext_Plastic',tube([a,b],.026,14));for(const [p,q] of [[a,b],[b,a]]){const d=new V(...q).sub(new V(...p)).normalize();for(const k of [0,.036])add('Ext_Steel',tube([new V(...p).addScaledVector(d,k).toArray(),new V(...p).addScaledVector(d,k+.022).toArray()],.040,12))}}
 add(D,box(.42,.15,.40,.03).translate(-.10,.500,.64))
 add('Ext_Pipe',tube(curve([[-.24,.60,-1.12],[-.27,.500,-.86],[-.30,.468,-.50],[-.31,.462,-.16]],22),.020,12));add('Ext_Pipe',turned([[0,0],[.030,.002],[.072,.022],[.076,.034],[.076,.426],[.072,.438],[.030,.458],[0,.460]],24).translate(-.31,.455,-.16),40);for(const z of [-.06,.18])add('Ext_Steel',turned([[.076,0],[.080,.002],[.080,.016],[.076,.018]],24).translate(-.31,.455,z),20)
 add('Ext_Pipe',tube(curve([[-.31,.462,.30],[-.33,.478,.52],[-.42,.500,.72],[-.455,.560,1.00],[-.455,.565,1.24],[-.470,.500,1.44],[-.500,.440,1.60],[-.505,.428,1.72]],44),.018,12,{caps:false}));add('Ext_Plastic',move(disc(.0165,.002,12,.0005),[-.503,.430,1.700],[-.05,0,0]))}
// the shields between wheel and engine, and behind the front wheels
both(D,side(round([[-1.600,.560],[-1.600,.915],[-.640,.915],[-.640,.560]],4),.452,.008,.002));

// ==== front ====
const P='X_CarPaint_Max';
{const slots=range(7,i=>rect(.029,.300,.0142,(i-3)*.0565,.888,6)),eyes=[-1,1].map(s=>ring(.0975,36,s*.322,.915)),small=[-1,1].map(s=>ring(.0335,18,s*.330,.748));
 add(P,plate(round([[-.452,.632,.012],[.452,.632,.012],[.455,1.090,.052],[.0,1.104,0],[-.455,1.090,.052]],7,true),.034,.0055,[...slots,...eyes,...small]).translate(0,0,-1.652),52)
 for(const q of slots)add(P,sweep(q.map(([x,y])=>[x,y,-1.6695]),ring(.0032,5),{closed:true})) // pressed lips round the openings
 add(D,plate(rect(.420,.360,.01),.012,.002).translate(0,.888,-1.598));for(let k=0;k<34;k++)add('Ext_Dark',brick(.400,.0022,.006).translate(0,.735+k*.0092,-1.607),30);for(let k=0;k<11;k++)add('Ext_Steel',brick(.0055,.330,.004).translate(-.18+k*.036,.888,-1.6045),30)
 for(const s of [1]){ // headlamps: a chromed ring, the bowl, the bulb behind its cap, ribbed glass
  const c=[s*.322,.915,-1.668];both('Ext_Chrome',move(turned([[.099,-.014],[.1005,.000],[.0985,.009],[.0935,.013],[.0875,.012],[.0845,.006],[.0835,-.004],[.0835,-.012]],44),c,FRONT),40,true)
  both('Ext_Chrome',move(turned([[.0845,.002],[.080,-.016],[.066,-.038],[.044,-.054],[.020,-.061],[0,-.062]],40),c,FRONT),60,true);both('Lamp_White',move(turned([[0,-.036],[.010,-.037],[.0125,-.043],[.0115,-.058]],16),c,FRONT),50,'turn');both('Ext_Chrome',move(turned([[0,-.0290],[.0100,-.0305],[.0128,-.0345],[.0110,-.0352],[0,-.034]],16),c,FRONT))
  both('LightGlassNormal_Clear',move(loft([[0,.0205],[.022,.0198],[.044,.0170],[.066,.0122],[.080,.0066],[.0850,.0030]].map(([r,h],i)=>range(56,k=>{const a=k/56*2*PI,x=r*cos(a);return [x,r*sin(a),h+(i&&i<5?.0011*sin(x*330):0)]})),true),c,FRONT),60,'turn')
  for(const a of [.9,2.3,-1.57])both('Ext_Steel',move(dome(.0042,.003,8),[c[0]+.0935*cos(a),c[1]+.0935*sin(a),c[2]-.012],FRONT))
  const d=[s*.330,.748,-1.670];both('Ext_Chrome',move(turned([[.0345,-.004],[.0345,.006],[.031,.010],[.0285,.008],[.0285,-.002]],26),d,FRONT),40,true);both('Ext_Amber',move(turned([[.0290,.004],[.0270,.012],[.020,.0185],[.010,.0215],[0,.0222]],26),d,FRONT),60,true)}
 for(const y of [.655,1.062])bolts('Ext_Steel',[[.418,y,-1.669]],FRONT,.0065,.005);bolts('Ext_Steel',[[.206,.700,-1.669],[.206,1.066,-1.669]],FRONT,.0055,.005)}
// front wings: one flat sheet each, its front edge turned down, its outer edge folded and rolled
const wing=round([[-1.632,.836],[-1.632,.932,.050],[-.838,.921,.150],[-.652,.590]],9),lip=beside(wing,-.052);
{both(P,side(band(wing,-.007),.6225,.357,.0025),46);both(P,side(band(wing,-.052),.798,.007,.0022),46);both(P,sweep(lip.map(([z,y])=>[.7995,y,z]),ring(.0062,8)));both(P,sweep(wing.map(([z,y])=>[.7965,y-.004,z]),ring(.0055,8)))
 both('Ext_Plastic',sweep(wing.slice(6,-9).map(([z,y])=>[.449,y+.002,z]),ring(.005,6))) // rubber strip between wing and bonnet
 bolts('Ext_Steel',[-1.50,-1.28,-1.06,-.90].map(z=>[.468,mix(.932,.921,(z+1.632)/.794)-.0005,z]),UP,.0062,.0045)
 for(const z of [-1.46,-.95])both(D,tube([[.455,.820,z],[.780,.898,z]],.008,8)); // stays under the wing
 both(D,box(.060,.004,.200,.0015).translate(.640,.640,-.655));both('Ext_Plastic',side(round([[-.6465,.600],[-.6300,.600],[-.6250,.300,.03],[-.6120,.215],[-.6200,.215],[-.6350,.300,.03]],4,true),.690,.200,.0025))} // flap behind the front wheel
// bonnet: slightly crowned, narrower at the front, with a fold along the middle
const hoodW=z=>mix(.450,.531,(z+1.670)/1.033),hoodY=z=>mix(1.1030,1.1655,max(0,(z+1.670)/1.033)**.92);
{const line=z=>{const e=step(-1.674,-1.650,z),W=hoodW(z)-.007*(1-e),Y=hoodY(z)-.012*(1-e),r=.052,low=.944,crown=x=>Y-.017*(x/W)**2+.0036*Math.exp(-((x/.030)**2)),yc=crown(W-r)-r,half=[...range(4,(_,t)=>[W,mix(low,yc,t)]),...range(7,(_,t)=>{const a=(t*7+1)/8*PI/2;return [W-r+r*cos(a),yc+r*sin(a)]}),...[.96,.86,.72,.56,.40,.26,.15,.085,.045,.022,0].map(t=>{const x=(W-r)*t;return [x,crown(x)]})];return [...half.map(([x,y])=>[x,y,z]),...half.slice(0,-1).reverse().map(([x,y])=>[-x,y,z])]}
 add(P,shell([-1.6745,-1.670,-1.662,-1.648,-1.56,-1.42,-1.26,-1.10,-.94,-.80,-.70,-.6425].map(line),.010),40)
 for(let k=0;k<7;k++)both(P,sweep([[hoodW(-1.31+k*.052)+.0002,.985,-1.31+k*.052],[hoodW(-1.31+k*.052)+.0002,1.043,-1.31+k*.052]],t=>[[-.016,-.0040],[-.016,.0010],[-.002,.0062],[.004,.0060],[.006,.0010],[.006,-.0040]],{up:[1,0,0]}),36) // louvres
 for(const z of [-1.50,-.80]){const x=hoodW(z);both('Ext_Steel',box(.010,.050,.026,.002).translate(x+.004,.966,z));both('Ext_Plastic',box(.012,.030,.018,.003).translate(x+.012,.962,z));both('Ext_Steel',tube(bend([[x+.010,.985,z-.010],[x+.018,.990,z-.010],[x+.018,.990,z+.010],[x+.010,.985,z+.010]],.004,3),.0022,6));both('Ext_Steel',box(.026,.004,.040,.001).translate(x+.014,.938,z))} // clamps
 for(const x of [.26])both('Ext_Plastic',box(.060,.024,.034,.004).translate(x,hoodY(-1.28)-.017*(x/hoodW(-1.28))**2+.011,-1.28)); // rubber rests for the windscreen when it is folded down
 for(const x of [0,.36])for(const s of x?[-1,1]:[1]){const y=hoodY(-.64)-.017*(x/.531)**2;add(P,box(.090,.004,.046,.001).translate(s*x,y+.003,-.664));add(P,box(.090,.004,.040,.001).translate(s*x,y+.004,-.612));add('Ext_Steel',move(disc(.0055,.088,10,.001),[s*x-.044,y+.0065,-.639],RIGHT));for(const o of [-.030,.030])for(const z of [-.670,-.606])add('Ext_Steel',move(dome(.0045,.003,8),[s*x+o,y+.005,z],UP))}}
// bumper: a pressed channel with two tow hooks; the number plate goes on its middle
{add('Ext_Gloss',sweep(range(25,(_,t)=>{const x=mix(-.770,.770,t);return [x,.565,-1.853+.028*abs(x/.77)**3.2]}),round([[-.016,-.070,.012],[-.016,.070,.012],[.044,.070,.004],[.044,.062,.002],[-.008,.062,.006],[-.008,-.062,.006],[.044,-.062,.002],[.044,-.070,.004]],3,true).map(([a,b])=>[-a,b]),{up:[0,1,0]}),40)
 both(D,box(.055,.085,.150,.005).translate(.365,.560,-1.765));bolts('Ext_Steel',[[.345,.600,-1.866],[.345,.530,-1.866],[.392,.600,-1.866],[.392,.530,-1.866],[.690,.565,-1.849]],FRONT,.0085,.008)
 both('Ext_Red',tube(curve([[.470,.590,-1.852],[.470,.594,-1.872],[.470,.565,-1.8846],[.470,.536,-1.879],[.470,.530,-1.866]],12),.0095,8));both('Ext_Red',box(.036,.090,.010,.003).translate(.470,.568,-1.862));bolts('Ext_Steel',[[.470,.604,-1.866],[.470,.519,-1.866]],FRONT,.007,.006)
 add('Ext_Gloss',box(.424,.108,.006,.002).translate(0,.563,-1.873));for(const s of [-1,1])add('Ext_Steel',move(dome(.005,.003,8),[s*.150,.603,-1.878],FRONT))}

// ==== body tub ====
const X0=.745,TOP=1.110; // outside of the tub, its upper edge
{ // the bulkhead with the scuttle on top
 const out=round([[-X0,.600],[-X0,1.112,.040],[-.40,1.158,.10],[0,1.172,0],[.40,1.158,.10],[X0,1.112,.040],[X0,.600]],6),inn=round([[-.722,.622],[-.722,1.094,.030],[-.40,1.138,.10],[0,1.152,0],[.40,1.138,.10],[.722,1.094,.030],[.722,.622]],6)
 add(P,plate([...out],.156,.009,[inn]).translate(0,0,-.553),46);add(P,plate([[-.73,.600],[-.73,1.10],[.73,1.10],[.73,.600]],.008,.001).translate(0,0,-.618))
 add(P,box(.300,.006,.082,.002).translate(0,1.1745,-.590));add('Ext_Plastic',box(.306,.004,.088,.001).translate(0,1.1715,-.590));for(const x of [-.11,.11])add('Ext_Steel',box(.030,.005,.016,.0015).translate(x,1.1760,-.545)); // air flap
 for(const s of [1])bolts('Ext_Steel',[[.565,1.09,-.631],[.700,1.05,-.631],[.700,.96,-.631]],FRONT,.0055,.004)}
const ARCH=[AXR,.392,.456],arc=(r,a,b,n)=>range(n,(_,t)=>{const u=mix(a,b,t);return [ARCH[0]+r*cos(u),ARCH[1]+r*sin(u)]}),A0=Math.asin((.585-ARCH[1])/ARCH[2]);
const doorLine=(o,r)=>[[-.412+o,TOP],[-.412+o,.668+o,r],[.358-o,.668+o,r],[.358-o,TOP]];
{const line=[[-.476,.585],[-.476,TOP],...round(doorLine(0,.058),7),[1.556,TOP],[1.556,.585],...arc(ARCH[2],A0,PI-A0,30)];both(P,side(line,X0-.010,.020,.0035),46)
 both(P,side(band(round(doorLine(-.004,.060),7),.020).map(q=>q),.714,.022,.002),46);both('Ext_Plastic',side(band(round(doorLine(.006,.054),7),-.010),.7225,.006,.001)); // the frame the door closes on, and its rubber
 // rear corners, the rolled upper edge, the arch with its lip, two swages along the side
 const corner=round([[X0,1.5565],[X0,1.612,.052],[.532,1.612]],8);both(P,plate(band(corner,.020),TOP-.585,.0035).applyMatrix4(FLAT).translate(0,(TOP+.585)/2,0),46)
 const edge=[[X0-.010,TOP,.366],[X0-.010,TOP,1.500],...round([[X0-.010,1.52],[X0-.010,1.602,.045],[.536,1.602]],8).slice(1).map(([x,z])=>[x,TOP,z])];both(P,sweep(edge,ring(.0115,10)));both(P,sweep([[X0-.010,TOP,-.470],[X0-.010,TOP,-.418]],ring(.0115,10)))
 const lip2=arc(.450,A0-.02,PI-A0+.02,34);both(P,side(band(lip2,-.006),.7675,.052,.002),46);both(P,sweep(lip2.map(([z,y])=>[.7925,y-.001,z]),ring(.0068,8)))
 for(const y of [.985,1.030])both(P,sweep([[X0,y,.400],[X0+.0005,y,.415],[X0+.0005,y,1.530],[X0,y,1.545]],t=>ring(t===0||t===1?.001:.0068,8).map(([a,b])=>[a,b*.62]),{up:[1,0,0]}),60)
 // wheel box inside
 both(P,side(band(arc(.449,A0-.05,PI-A0+.05,20),-.007),.617,.232,.002),46);both(P,side([...arc(.449,A0-.05,PI-A0+.05,20)],.503,.008,.001));
 for(const z of [.44,.62])both(P,box(.014,.470,.030,.003).translate(.7175,.845,z)); // stiffeners
 bolts('Ext_Steel',[[X0,.625,.40],[X0,.625,.64],[X0,.625,1.550],[X0,1.075,1.530],[X0,.625,-.446],[X0,1.075,-.446]],RIGHT,.0060,.0042)
 both('Ext_Red',move(turned([[.024,0],[.024,.004],[.021,.007],[0,.0075]],20),[X0+.001,.700,1.578-.030],RIGHT));}
// tailgate with pressed fields, hinges and chains
{add(P,plate(rect(1.052,.502,.012,0,.855),.020,.0035).translate(0,0,1.598),46);add(P,sweep([[-.520,TOP,1.598],[.520,TOP,1.598]],ring(.0115,10)));add(P,box(1.49,.034,.024,.004).translate(0,.594,1.598))
 for(const x of [-.37,.37])add(P,sweep(rect(.230,.350,.03,x,.850,5).map(([a,b])=>[a,b,1.608]),ring(.0066,8).map(([a,b])=>[a,b]),{closed:true}),60)
 for(const x of [-.42,0,.42]){add(P,box(.052,.090,.005,.0015).translate(x,.648,1.6105));add('Ext_Steel',move(disc(.0068,.058,10,.001),[x-.029,.604,1.6135],RIGHT));for(const y of [.640,.676])for(const o of [-.013,.013])add('Ext_Steel',move(dome(.0045,.003,8),[x+o,y,1.613],BACK))}
 both('Ext_Steel',box(.050,.030,.006,.002).translate(.527,1.060,1.6155));both('Ext_Steel',tube(curve([[.548,1.060,1.620],[.560,1.010,1.632],[.548,.955,1.632],[.522,.925,1.622]],14),.0050,7));both('Ext_Plastic',tube(curve([[.552,1.040,1.626],[.560,1.005,1.632],[.550,.962,1.632]],10),.0072,8));both('Ext_Steel',move(nut(.008,.007),[.520,.922,1.609],BACK),30)
 // carrier of the spare wheel
 for(const s of [-1,1])add('Ext_Gloss',tube(bend([[s*.180,1.085,1.612],[s*.150,1.075,1.690],[0,.995,1.738]],.03,4),.014,10));add('Ext_Gloss',tube(bend([[0,.700,1.612],[0,.740,1.690],[0,.995,1.738]],.03,4),.014,10));add('Ext_Gloss',disc(.098,.012,28).translate(0,.995,1.738));for(let k=0;k<3;k++){const a=PI/2+k*2*PI/3;add('Ext_Steel',move(nut(.013,.020),[.072*cos(a),.995+.072*sin(a),1.820],BACK),30)}add('Ext_Gloss',turned([[.052,0],[.052,.012],[.040,.030],[.018,.040],[0,.041]],24).translate(0,.995,1.812),50)}
// rear cross member with the number plate, two bumperettes, tow hook, step
{add('Ext_Gloss',plate(rect(1.30,.118,.010),.050,.006).translate(0,.522,1.640));both('Ext_Gloss',sweep(range(9,(_,t)=>{const x=mix(.470,.775,t);return [x,.522,1.705-.035*t**3]}),round([[-.036,-.056,.004],[.012,-.056,.012],[.012,.056,.012],[-.036,.056,.004],[-.036,.048,.002],[.004,.048,.006],[.004,-.048,.006],[-.036,-.048,.002]],3,true).map(([a,b])=>[-a,b]),{up:[0,1,0]}),40);bolts('Ext_Steel',[[.540,.548,1.716],[.540,.496,1.716],[.690,.522,1.707]],BACK,.0085,.008)
 add('Ext_Gloss',box(.440,.108,.008,.002).translate(0,.524,1.668));for(const s of [-1,1])add('Ext_Plastic',box(.050,.020,.026,.004).translate(s*.12,.590,1.677)); // plate and its two lamps
 for(const s of [-1,1])add('LightGlassNormal_Clear',box(.036,.004,.016,.001).translate(s*.12,.5785,1.680));
 add('Ext_Red',box(.110,.075,.012,.003).translate(0,.428,1.670));add('Ext_Red',tube(curve([[0,.440,1.676],[0,.446,1.735],[0,.424,1.772],[0,.396,1.758],[0,.394,1.728]],16),.0135,10));add('Ext_Steel',box(.024,.010,.060,.002).translate(0,.462,1.728));bolts('Ext_Steel',[[-.040,.446,1.676],[.040,.446,1.676],[-.040,.408,1.676],[.040,.408,1.676]],BACK,.008,.007,add)
 for(const x of [.245,.455])add('Ext_Gloss',tube(bend([[x,.470,1.660],[x,.350,1.690],[x,.345,1.800]],.03,4),.0095,8));add('Ext_Gloss',tube([[.245,.345,1.800],[.455,.345,1.800]],.0095,8));add('Ext_Gloss',box(.235,.007,.110,.002).translate(.350,.356,1.750));for(let i=0;i<7;i++)for(let j=0;j<4;j++)add('Ext_Steel',move(gem(.021,.0022,.0068),[.260+i*.030,.3595,1.712+j*.026],[0,(i+j)%2?.8:-.8,0]),30)
 // lamps on the corner panels: stop and tail, turn signal, reversing
 both('Ext_Plastic',box(.098,.196,.016,.005).translate(.634,.922,1.619));both('Lamp_Red',box(.074,.074,.006,.002).translate(.634,.968,1.628));both('RED_GLASS',box(.084,.084,.016,.006).translate(.634,.968,1.636));both('Ext_Amber',box(.084,.044,.018,.006).translate(.634,.900,1.6355));both('Ext_Chrome',box(.074,.030,.004,.001).translate(.634,.8555,1.628));both('LightGlassNormal_Clear',box(.084,.038,.014,.005).translate(.634,.8555,1.635));for(const y of [1.004,.836])both('Ext_Steel',move(dome(.004,.003,8),[.634,y+.004,1.627],BACK));
 for(let k=0;k<7;k++)both('RED_GLASS',box(.0025,.070,.003,.001).translate(.604+k*.010,.968,1.6448));both('Ext_Red',move(turned([[.022,0],[.022,.004],[.019,.007],[0,.008]],20),[.634,.690,1.612],BACK))
 both('Ext_Plastic',side(round([[1.5640,.560],[1.5740,.560],[1.5800,.330,.04],[1.5980,.205],[1.5890,.203],[1.5700,.330,.04]],4,true),.682,.214,.003));both('Ext_Steel',box(.220,.030,.005,.0015).translate(.682,.545,1.577));bolts('Ext_Steel',[[.600,.545,1.579],[.682,.545,1.579],[.764,.545,1.579]],BACK,.006,.005)}
// floor, tunnel, mats, the slope for the feet
{add(P,flat(rect(1.448,2.20,.01,0,.500),.594,.010,.002));for(let k=0;k<9;k++)add(P,sweep([[-.44+k*.11,.599,.56],[-.44+k*.11,.599,1.54]],ring(.0075,6).map(([a,b])=>[a,b*.6]),{up:[0,1,0]}),60)
 add(P,box(1.40,.010,.34,.002).rotateX(.62).translate(0,.690,-.500));
 const hump=range(9,(_,t)=>{const z=mix(-.600,.300,t),h=mix(.185,.060,step(-.45,.25,z)),w=mix(.165,.115,t);return range(13,(_,u)=>{const a=PI*u;return [w*sign(cos(a))*abs(cos(a))**.55,.598+h*sin(a)**.55,z]})});add('Interior_cloth',shell(hump,.006),50)
 for(const s of [-1,1]){add('Interior_cloth',flat(rect(.50,.44,.03,s*.425,-.130),.6025,.007,.002));for(let k=0;k<11;k++)add('Interior_cloth',brick(.44,.0040,.012).translate(s*.425,.6075,-.310+k*.036),30)}
 add('Interior_cloth',flat(rect(.92,.94,.03,0,1.070),.6055,.005,.002))}

// ==== doors: a pressed half door on each side, on hinges that stand outside ====
{const l=round(doorLine(.006,.052).map((q,i)=>i===0||i===3?[q[0],TOP+.004,.022]:q),6,true);both(P,side(l,X0-.013,.028,.0045),46)
 both(P,sweep(round([[-.352,.742,.035],[.300,.742,.035],[.300,1.010,.035],[-.352,1.010,.035]],6,true).map(([z,y])=>[X0,y,z]),ring(.0068,8),{closed:true,up:[1,0,0]}),60)
 both(P,sweep([[X0-.013,TOP+.004,-.385],[X0-.013,TOP+.004,.330]],ring(.0135,10)))
 for(const y of [.775,1.030]){both(P,box(.006,.040,.130,.002).translate(X0+.004,y,-.330));both('Ext_Steel',move(disc(.0082,.056,12,.0015),[X0+.0095,y-.028,-.4085],UP));both(P,box(.006,.040,.036,.002).translate(X0+.004,y,-.4320));for(const z of [-.360,-.320,-.285])both('Ext_Steel',move(dome(.0055,.0035,8),[X0+.007,y,z],RIGHT))}
 // handle outside, latch, pull and map pocket inside
 both('Ext_Chrome',move(disc(.0165,.007,20,.002),[X0+.001,1.052,.300],RIGHT));both('Ext_Chrome',sweep([[X0+.012,1.052,.302],[X0+.022,1.052,.296],[X0+.024,1.052,.262],[X0+.023,1.050,.212],[X0+.020,1.049,.200]],t=>rect(mix(.020,.013,t),.0085,.003,0,0,2),{up:[1,0,0]}),50)
 both('Ext_Steel',box(.010,.060,.012,.002).translate(X0-.030,1.050,.342));both('Interior_chrome',box(.008,.052,.070,.002).translate(X0-.031,1.052,.285));both('Interior_chrome',sweep([[X0-.036,1.052,.290],[X0-.050,1.052,.284],[X0-.052,1.050,.225]],t=>rect(.013,.007,.002,0,0,2),{up:[1,0,0]}),50)
 both('Interior_black',sweep(range(12,(_,t)=>[X0-.030-.034*sin(PI*t)**.6,1.030-.012*sin(PI*t),mix(-.200,.080,t)]),rect(.006,.026,.002,0,0,2),{up:[0,1,0]}));for(const z of [-.200,.080])both('Interior_chrome',move(dome(.009,.004,12),[X0-.033,1.030,z],LEFT))
 both('Interior_leather',sweep(range(14,(_,t)=>[X0-.030-.020*sin(PI*t)**.35,.790,mix(-.320,.180,t)]),rect(.005,.170,.002,0,0,2),{up:[0,1,0]}));both('Interior_black',sweep(range(14,(_,t)=>[X0-.032-.020*sin(PI*t)**.35,.877,mix(-.322,.182,t)]),ring(.006,7)));for(const [z,y] of [[-.324,.720],[-.324,.860],[.184,.720],[.184,.860]])both('Interior_chrome',move(dome(.0045,.003,8),[X0-.032,y,z],LEFT))}
// a footboard under each door, a filler cap on the right, a can on the left
{both('Ext_Gloss',box(.150,.010,.760,.003).translate(.785,.470,-.030));both('Ext_Gloss',box(.008,.040,.760,.002).translate(.857,.457,-.030));for(const z of [-.32,.26])both(D,tube([[.390,.535,z],[.800,.462,z]],.011,8));for(let i=0;i<4;i++)for(let j=0;j<21;j++)both('Ext_Steel',move(gem(.021,.0024,.0070),[.733+i*.032,.4750,-.380+j*.035],[0,(i+j)%2?.8:-.8,0]),30)
 const c=[X0,.880,.535];add(P,move(turned([[.058,-.002],[.058,.002],[.052,.005],[.046,.003],[.044,.001]],30),c,RIGHT),40,true);add('Ext_Chrome',move(turned([[.040,0],[.041,.016],[.038,.020],[.030,.021],[.026,.024],[0,.025]],30),c,RIGHT));for(let k=0;k<20;k++){const a=k/20*2*PI;add('Ext_Chrome',move(brick(.014,.004,.003),[c[0]+.010,c[1]+.0412*cos(a),c[2]+.0412*sin(a)],[a,0,0]),30)}
 const x=-X0-.088,z=.535,y=.862,can=side(round([[z-.150,y-.215,.028],[z+.150,y-.215,.028],[z+.150,y+.165,.030],[z+.105,y+.225,.030],[z-.095,y+.225,.030],[z-.150,y+.180,.030]],5,true),x,.150,.018);add('Ext_Can',can,52)
 for(const s of [-1,1]){for(const [a,b] of [[-.10,-.15],[.10,.15],[-.10,.15],[.10,-.15]])add('Ext_Can',sweep([[x+s*.0755,y+Math.sign(b)*0-.005+(b>0?.0:0),z],[x+s*.0755,y-.005+b,z+a]],t=>ring(.0085,6).map(([p,q])=>[p,q*.55]),{up:[1,0,0]}),60);add('Ext_Can',sweep(rect(.235,.345,.03,z,y-.010,4).map(([a,b])=>[x+s*.0755,b,a]),ring(.0050,6),{closed:true,up:[1,0,0]}),60)}
 for(const o of [-.045,0,.045])add('Ext_Can',tube(bend([[x+o,y+.215,z-.055],[x+o,y+.262,z-.045],[x+o,y+.262,z+.045],[x+o,y+.215,z+.055]],.018,4),.0085,8));add('Ext_Can',move(disc(.026,.034,18,.003),[x,y+.205,z+.112],[-PI/2+.62,0,0]));add('Ext_Steel',box(.012,.008,.060,.002).rotateX(.62).translate(x,y+.232,z+.140))
 add('Ext_Gloss',box(.176,.008,.316,.002).translate(x,y-.221,z));for(const s of [-1,1])add('Ext_Gloss',box(.176,.060,.006,.002).translate(x,y-.194,z+s*.156));add('Ext_Gloss',box(.006,.060,.316,.002).translate(x-.086,y-.194,z));add('Interior_black',sweep([[x+.086,y+.050,z-.156],[x-.080,y+.050,z-.156],[x-.080,y+.050,z+.156],[x+.086,y+.050,z+.156]].flatMap((q,i,l)=>i?[q]:[q]),rect(.004,.030,.001,0,0,1),{up:[0,1,0]}),40);add('Ext_Steel',box(.010,.042,.040,.002).translate(x-.083,y+.050,z-.050))}

// ==== windscreen in its folding frame ====
const RAKE=.182,SCREEN=g=>g.clone().rotateX(RAKE).translate(0,1.172,-.553); // the frame stands on the scuttle and leans back
{const W=.700,H=.582,out=round([[-W,.006,.010],[W,.006,.010],[W-.014,H,.080],[-W+.014,H,.080]],8,true),inn=round([[-W+.046,.086,.034],[W-.046,.086,.034],[W-.058,H-.040,.040],[-W+.058,H-.040,.040]],7,true)
 add(P,SCREEN(plate(out,.030,.0065,[inn])),50);add('Ext_Plastic',SCREEN(plate(beside([...inn,inn[0]],.002).slice(0,-1),.020,.004,[beside([...inn,inn[0]],inn[1][0]>inn[0][0]?.011:-.011).slice(0,-1)])),50)
 {const g=new T.ShapeGeometry(new T.Shape(inn.map(q=>new T.Vector2(...q))));g.deleteAttribute('uv');g.deleteAttribute('normal');add('Glass_WindowFront',SCREEN(g.rotateY(PI)),10,true)}
 add('Ext_Plastic',box(1.38,.012,.040,.004).translate(0,1.176,-.553)); // rubber under it
 // hinges, clamps with wing nuts, wipers, catches of the canvas
 for(const x of [.50])both(P,SCREEN(box(.060,.044,.008,.002).translate(x,.034,-.019)));for(const x of [.50]){both('Ext_Steel',move(disc(.0075,.064,10,.001),[x-.032,1.180,-.580],RIGHT));for(const o of [-.018,.018])both('Ext_Steel',SCREEN(move(dome(.005,.003,8),[x+o,.040,-.023],FRONT)))}
 both('Ext_Steel',tube([[.712,1.128,-.500],[.712,1.268,-.531]],.0068,8));both('Ext_Steel',move(disc(.015,.012,14),[.702,1.268,-.531],RIGHT));both('Ext_Steel',box(.006,.012,.046,.002).translate(.720,1.268,-.531))
 for(const [x,a] of [[.335,1],[-.265,1]]){const p=[x,.060,-.017];add('Ext_Steel',SCREEN(move(disc(.013,.014,14),p,FRONT)));const dir=[-.93,.37],tip=[x+dir[0]*.255,.060+dir[1]*.255];add('Ext_Gloss',SCREEN(sweep([[x,.060,-.030],[x+dir[0]*.05,.060+dir[1]*.05,-.031],[...tip,-.027]],t=>rect(mix(.012,.007,t),.0045,.001,0,0,1),{up:[0,0,-1]})));const c=[tip[0]+.005,tip[1]+.002],b=[-.985,.17];add('Ext_Gloss',SCREEN(sweep([-.165,-.08,0,.08,.165].map(k=>[c[0]+b[0]*k,c[1]+b[1]*k,-.0225+(k/.165)**2*.001]),rect(.0075,.006,.0015,0,0,1),{up:[0,0,-1]})));add('Ext_Plastic',SCREEN(sweep([-.168,.168].map(k=>[c[0]+b[0]*k,c[1]+b[1]*k,-.0165]),rect(.0022,.010,.0005,0,0,1),{up:[0,0,-1]})))}
 // mirrors on arms, one on each side, and one inside
 const m=[.880,1.392,-.520];both('Ext_Gloss',tube(bend([[.712,1.205,-.520],[.760,1.215,-.525],[.878,1.300,-.530],[.880,1.392,-.532]],.04,5),.0068,8));both('Ext_Gloss',tube(bend([[.700,1.420,-.485],[.790,1.420,-.520],[.880,1.405,-.532]],.03,4),.0055,8));both('Ext_Steel',move(disc(.013,.012,12),[.700,1.205,-.520],RIGHT))
 const turn=.20,shellM=plate(rect(.112,.172,.026),.026,.008);both('Ext_Plastic',move(shellM,[m[0],m[1],m[2]-.002],[-.03,-turn,0]),52);both('Ext_Mirror',move(plate(rect(.098,.158,.020),.003,.0008),[m[0]-.0135*sin(turn),m[1],m[2]-.002+.0135*cos(turn)],[-.03,-turn,0]));both('Ext_Gloss',move(disc(.012,.016,12),[m[0]+.004,m[1]+.004,m[2]-.030],BACK))
 add('Interior_black',move(plate(rect(.236,.064,.020),.018,.006),[0,1.664,-.402],[.10,.0,0]),52);add('Ext_Mirror',move(plate(rect(.222,.052,.016),.003,.0008),[0,1.664+.0094*-.10,-.402+.0094],[.10,0,0]));add('Interior_chrome',tube([[0,1.672,-.410],[0,1.712,-.445]],.0050,8));add('Interior_chrome',box(.040,.022,.008,.002).translate(0,1.716,-.446));
 for(const s of [-1,1]){add('Interior_leather',move(pad(.300,.016,.120,{nx:14,nz:8}),[s*.330,1.728,-.375],[.16,0,0]));add('Interior_chrome',tube([[s*.200,1.738,-.436],[s*.460,1.738,-.436]],.0042,7))}} // sun visors

// ==== hoops and canvas ====
const HOOPS=[-.430,.420,.980,1.520],roofY=z=>{const k=[[-.480,1.7660],[-.430,1.7800],[.420,1.8160],[.980,1.8200],[1.520,1.8020],[1.625,1.7840]];let i=1;while(i<k.length-1&&z>k[i][0])i++;return mix(k[i-1][1],k[i][1],(z-k[i-1][0])/(k[i][0]-k[i-1][0]))},slack=z=>{let i=1;while(i<HOOPS.length-1&&z>HOOPS[i])i++;const t=clamp((z-HOOPS[i-1])/(HOOPS[i]-HOOPS[i-1]),0,1);return sin(PI*t)**1.3};
{for(const z of HOOPS.slice(1)){const y=roofY(z)-.022,lean=z>1.5?.030:0,l=bend([[-.716,1.060,z+lean],[-.690,y-.020,z],[-.30,y+.004,z],[.30,y+.004,z],[.690,y-.020,z],[.716,1.060,z+lean]],.085,7);add('Ext_Gloss',tube(l,.0135,10));both(P,move(disc(.021,.120,14,.003),[.7135,.985,z+lean*1.1],UP));both('Ext_Steel',box(.012,.012,.030,.002).translate(.700,1.075,z+lean))}
 for(const x of [-.46,0,.46])add('Ext_Gloss',tube(range(18,(_,t)=>{const z=mix(-.430,1.520,t);return [x,roofY(z)-.024-.030*(x/.712)**2-.004,z]}),.0085,8))
 for(const s of [1])both('Interior_black',tube(bend([[.690,1.700,.420],[.660,1.660,.420],[.650,1.640,.520],[.690,1.660,.600]],.02,3),.005,6))} // hand loops for those in the back
// one point of the canvas: u runs from the left hem (-1) over the roof to the right hem (1)
const W=.716,HEM=1.612,SEC=(()=>{const h=[...range(16,(_,t)=>['top',t]),...range(6,(_,t)=>['bow',(t*6+1)/7]),...range(6,(_,t)=>['side',(t*6+1)/7])];return [...h.slice(1).reverse().map(q=>[-1,...q]),...h.map(q=>[1,...q])]})();
function cloth(z,out=0,drop=0){const Y=roofY(z),k=slack(z),r=.060;return SEC.map(([s,part,t])=>{let x,y,nx=0,ny=1;const crown=x=>Y-.030*(x/W)**2;
  if(part==='top'){x=(W-r)*t;y=crown(x)-.0165*k*(1-(x/(W-r))**4*.6)*(.72+.28*cos(x/.23*PI))+.0030*k*(sin(31*z+13*x*s+1)*sin(7*x*s+3+4*z)+.7*sin(52*z-23*x*s))*step(.02,.3,t+.15);nx=.05*t;ny=1}
  else{const yc=crown(W-r)-r;if(part==='bow'){const a=(1-t)*PI/2;x=W-r+r*cos(a);y=yc+r*sin(a);nx=cos(a);ny=sin(a);const f=k*t;x+=.004*f*sin(38*z+2*s);y-=.010*k*(1-t)}
   else{x=W+.003*t+(.0075*k+.002)*t**1.4*sin(24*z+s*1.7)+.003*t*sin(57*z+s);y=mix(yc,HEM+.004*sin(8*z+s)*k,t);nx=1;ny=0}}
  if(drop)y=min(y,Y-drop);return [s*(x+nx*out),y+ny*out,z]})}
{const zs=[...range(34,(_,t)=>mix(-.476,1.600,t))].concat(HOOPS.flatMap(h=>[h-.022,h+.022])).filter(z=>z<=1.601).sort((a,b)=>a-b).filter((z,i,l)=>!i||z-l[i-1]>.012),rows=[cloth(-.476,0,.046).map(([x,y])=>[x*.997,y,-.4835]),cloth(-.476,0,.012).map(([x,y])=>[x*.999,y,-.4825]),...zs.map(z=>cloth(z)),cloth(1.612,0,.006).map(([x,y])=>[x,y,1.614]),cloth(1.612,0,.022).map(([x,y])=>[x*.996,y,1.622]),cloth(1.612,0,.060).map(([x,y])=>[x*.993,y,1.627+.0035*sin(x*21)]),cloth(1.612,0,.112).map(([x,y])=>[x*.992,y,1.629+.0065*sin(x*21)])]
 add('Ext_Canvas',shell(rows,.0045),50)
 // sewn bands over the hoops, bindings along the hems, and the stitches
 const st=[],stitch=(l,off,every=.0135,long=.0078,wide=.0013)=>{let left=0;for(let i=1;i<l.length;i++){const a=new V(...l[i-1].p),b=new V(...l[i].p),n=new V(...l[i].n),d=b.clone().sub(a),len=d.length();d.normalize();const w=n.clone().cross(d).normalize().multiplyScalar(wide/2);for(let q=left;q<len;q+=every){const c=a.clone().addScaledVector(d,q).addScaledVector(n,off),e=c.clone().addScaledVector(d,long);for(const [u,v] of [[c,-1],[e,-1],[e,1],[c,-1],[e,1],[c,1]])st.push(u.x+w.x*v,u.y+w.y*v,u.z+w.z*v)}left=(left-len)%every;if(left<0)left+=every}}
 const normal=(z,i)=>{const [s,part,t]=SEC[i];if(part==='top')return [s*.05*t,1,0];if(part==='bow'){const a=(1-t)*PI/2;return [s*cos(a),sin(a),0]}return [s,0,0]}
 for(const h of HOOPS.slice(1).concat(-.405)){add('Ext_Canvas',loft([cloth(h-.0210,.0002),cloth(h-.0185,.0050),cloth(h+.0185,.0050),cloth(h+.0210,.0002)]),40,'turn');for(const o of [-.0145,.0145])stitch(cloth(h+o).map((p,i)=>({p,n:normal(h,i)})),.0062)}
 for(const s of [-1,1]){const hem=range(34,(_,t)=>{const z=mix(-.474,1.606,t),q=cloth(z),p=q[s>0?q.length-1:0];return [p[0]-s*.0022,p[1]+.011,z]});add('Ext_Canvas',sweep(hem,rect(.0115,.030,.004,0,0,1),{up:[0,1,0]}),50);for(const o of [.0105,-.0085])stitch(hem.map(([x,y,z])=>({p:[x,y+o,z],n:[s,0,0]})),.0062)}
 {const hem=range(30,(_,t)=>{const x=mix(-.700,.700,t);return [x,roofY(1.612)-.108,1.6275+.0065*sin(x*21)]});add('Ext_Canvas',sweep(hem,rect(.0115,.028,.004,0,0,1),{up:[0,1,0]}),50);stitch(hem.map(([x,y,z])=>({p:[x,y+.010,z],n:[0,0,1]})),.0062)}
 // front edge: turn buttons on the header of the windscreen
 for(const x of [0,.19,.38,.57])for(const s of x?[-1,1]:[1]){const y=roofY(-.476)-.030*(x/W)**2-.030;add('Ext_Steel',move(disc(.0085,.004,12,.001),[s*x,y,-.488],FRONT));add('Ext_Steel',box(.006,.017,.006,.0015).translate(s*x,y,-.494))}
 // the piece round each rear corner, buttoned to the tub; its front edge is cut in a curve
 for(const s of [-1,1]){const low=1.062,topY=1.690,ny=16,ze=y=>1.085+.170*step(low+.12,topY,y)**1.2,row=y=>{const k=(y-low)/(topY-low),x=mix(.7605,.7120,k**.8),zr=mix(1.6310,1.6180,k),r=.055,a=ze(y),pts=[...range(11,(_,t)=>[x+(.0060*sin(26*t+9*y)+.004*sin(11*y+3*t))*step(0,.25,k)*step(1,.75,k)*sin(PI*t),mix(a,zr-r,t)]),...range(6,(_,t)=>{const u=(t*6+1)/7*PI/2;return [x-r+r*cos(u),zr-r+r*sin(u)]}),...range(7,(_,t)=>[mix(x-r,.455+.030*step(1.3,1.65,y),t),zr+.004*sin(17*t+13*y)*sin(PI*t)*step(1,.8,k)])];return pts.map(([px,pz])=>[s*px,y,pz])},rows=range(ny,(_,t)=>row(mix(low,topY,t)));add('Ext_Canvas',shell(s>0?rows:rows,.004*(s>0?1:-1)*-1),50)
  const edge=range(18,(_,t)=>{const y=mix(low+.004,topY-.02,t);return [s*(row(y)[0][0]*s+.0005),y,ze(y)+.010]});add('Ext_Canvas',sweep(edge,rect(.026,.0095,.003,0,0,1),{up:[s,0,0]}),50);stitch(edge.map(p=>({p:[p[0],p[1],p[2]+.007],n:[s,0,0]})),.0056)
  const base=row(low+.012).map(([x,y,z],i,l)=>{const a=l[max(0,i-1)],b=l[min(l.length-1,i+1)],n=new V(b[2]-a[2],0,-(b[0]-a[0])).normalize().multiplyScalar(s);return {p:[x,y,z],n:n.toArray()}});add('Ext_Canvas',sweep(base.map(q=>[q.p[0]+q.n[0]*.001,q.p[1]+.004,q.p[2]+q.n[2]*.001]),rect(.0095,.030,.003,0,0,1),{up:[0,1,0]}),50);stitch(base.map(q=>({p:[q.p[0],q.p[1]+.014,q.p[2]],n:q.n})),.0068)
  for(const i of [1,5,9,17,22]){const q=base[i];if(!q)continue;const a=Math.atan2(q.n[0],q.n[2]);add('Ext_Steel',move(disc(.0092,.0042,12,.001),[q.p[0]+q.n[0]*.0055,q.p[1]+.004,q.p[2]+q.n[2]*.0055],[0,a,0]));add('Ext_Steel',move(box(.006,.018,.007,.0015),[q.p[0]+q.n[0]*.012,q.p[1]+.004,q.p[2]+q.n[2]*.012],[0,a,0]))}}
 {const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(st,3));add('Ext_Stitch',g,10,true)}
 // the side curtains and the rear one, rolled up and tied
 const roll=(l,r)=>sweep(l,(t,i)=>range(16,k=>{const a=k/16*2*PI,e=1+.075*sin(3*a+i*.55)+.045*sin(5*a-i*.9);return [r*e*cos(a),r*e*sin(a)*.94]}),{}),tie=(p,r,axis)=>{const g=turned([[r+.0010,-.0125],[r+.0045,-.0115],[r+.0045,.0115],[r+.0010,.0125]],20);add('Interior_black',move(g,p,axis?RIGHT:[0,0,0]),40);add('Ext_Steel',axis?box(.026,.020,.006,.002).translate(p[0],p[1]-.006,p[2]+r+.006):box(.006,.020,.026,.002).translate(p[0]+Math.sign(p[0])*(r+.006),p[1]-.006,p[2]))}
 for(const s of [-1,1]){const at=t=>[s*(.7060),1.600-.008*sin(PI*((t*2.0)%1)),mix(.452,1.262,t)];add('Ext_Canvas',roll(range(24,(_,t)=>at(t)),.0350),50);for(const t of [.03,.5,.97])tie(at(t),.0375,false)}
 const at=t=>[mix(-.455,.455,t),1.668-.008*sin(PI*((t*2.0)%1)),1.592];add('Ext_Canvas',roll(range(26,(_,t)=>at(t)),.0340),50);for(const t of [.06,.5,.94])tie(at(t),.0365,true)}

// ==== cabin ====
const DASH=g=>g.clone().rotateX(-.20).translate(0,1.040,-.470); // the panel leans away from the driver; drawn round its middle
{const face=round([[-.708,-.088,.020],[.708,-.088,.020],[.708,.075,.012],[-.708,.075,.012]],5,true),hole=rect(.330,.104,.014,-.440,-.012),boxin=rect(.318,.092,.010,-.440,-.012)
 add(P,DASH(plate(face,.014,.004,[hole])),50);add(P,DASH(sweep(hole.map(([x,y])=>[x,y,.007]),ring(.0045,6),{closed:true})));add('Interior_black',DASH(box(.334,.108,.004,.001).translate(-.440,-.012,-.085)));for(const [w,h,x,y] of [[.334,.004,-.440,-.068],[.334,.004,-.440,.044],[.004,.108,-.607,-.012],[.004,.108,-.273,-.012]])add('Interior_black',DASH(box(w,h,.086,.001).translate(x,y,-.044)))
 add('Interior_cloth',DASH(move(box(.150,.030,.055,.004),[-.490,-.050,-.035],[0,.15,0])));add('Ext_Can',DASH(move(box(.040,.022,.060,.004),[-.350,-.055,-.030],[0,-.3,0]))); // a rag and a tin in the open glove box
 add('Interior_leather',sweep(range(2,(_,t)=>[mix(-.712,.712,t),1.123,-.472]),round([[-.034,-.009,.008],[.018,-.009,.008],[.018,.013,.011],[-.034,.015,.011]],4,true).map(([a,b])=>[a,b]),{up:[0,1,0]}),50) // padded edge
 // instruments: a black plate with two large and four small gauges in chromed rings
 add('Interior_black',DASH(plate(rect(.392,.134,.016,.265,-.008),.010,.0035).translate(0,0,.010)),50);for(const [x,y,r] of [[.385,-.008,.0515],[.275,-.008,.0515],[.1865,.0245,.0268],[.1865,-.0405,.0268],[.1245,.0245,.0268],[.1245,-.0405,.0268]]){add('Interior_chrome',DASH(turned([[r+.0045,.012],[r+.0042,.019],[r+.0015,.0225],[r-.0012,.0215],[r-.0026,.0175]],r>.04?44:30).translate(x,y,0)),50,true)}
 for(const [x,y] of [[.080,.046],[.080,-.062],[.450,.046],[.450,-.062]])add('Interior_chrome',DASH(dome(.0045,.003,10).translate(x,y,.015)));
 for(const [x,mat] of [[.030,'Interior_black'],[-.010,'Interior_black'],[-.050,'Interior_red']]){add('Interior_chrome',DASH(turned([[.0135,.007],[.0130,.0105],[.0085,.0120],[.0045,.0125]],18).translate(x,-.030,0)),50,true);add('Interior_chrome',DASH(disc(.0032,.020,8,.0005).translate(x,-.030,.010)));add(mat,DASH(turned([[0,.026],[.0075,.027],[.0115,.032],[.0115,.038],[.0080,.043],[0,.0445]],18).translate(x,-.030,0)))}
 for(const x of [.030,-.010,-.050]){add('Interior_chrome',DASH(turned([[.0085,.007],[.0080,.0105],[.0045,.0115],[0,.0115]],14).translate(x,.030,0)));add('Interior_chrome',DASH(move(disc(.0024,.022,7,.0005),[x,.030,.010],[x===-.010?.45:-.45,0,0])));add('Interior_chrome',DASH(move(turned([[0,-.004],[.0036,-.002],[.0040,.002],[0,.0045]],9),[x,.030+(x===-.010?-.0115:.0115),.031],[0,0,0])))}
 add('Interior_chrome',DASH(plate(rect(.092,.046,.003,-.170,.020),.0012,.0003).translate(0,0,.0080)));for(const [x,y] of [[-.211,.038],[-.129,.038],[-.211,.002],[-.129,.002]])add('Interior_chrome',DASH(dome(.0030,.002,7).translate(x,y,.0082)));for(let k=0;k<4;k++)add('Interior_black',DASH(box(.070-(k%2)*.018,.0022,.0006,.0001).translate(-.170-(k%2)*.009,.032-k*.008,.0089)),20)
 add('Interior_black',DASH(disc(.030,.014,24,.004).translate(-.170,-.045,.004)));for(let k=0;k<4;k++)add('Interior_chrome',DASH(turned([[.006+k*.006,.0182],[.0072+k*.006,.0190],[.0084+k*.006,.0182]],22).translate(-.170,-.045,0)),50,'turn') // horn grille
 add('Interior_black',sweep(bend([[-.625,1.155,-.440],[-.625,1.168,-.400],[-.255,1.168,-.400],[-.255,1.155,-.440]],.022,5),ring(.0105,9)));for(const x of [-.625,-.255])add('Interior_chrome',move(disc(.017,.006,16,.002),[x,1.146,-.442],[-.35,0,0])) // the bar the passenger holds on to
 // steering column, its lever, pedals
 const SW=[.360,1.140,-.180],TILT=.66,down=t=>[SW[0],SW[1]-sin(TILT)*t,SW[2]-cos(TILT)*t],TURN=g=>g.clone().rotateX(-TILT).translate(...SW);
 add('Interior_black',tube([down(.050),down(.400)],.0200,16));add('Interior_black',tube([down(.030),down(.120)],.0265,18));add('Interior_chrome',tube([down(.200),down(.214)],.0245,18));add('Interior_black',box(.054,.022,.050,.005).translate(SW[0],.934,-.440));add('Interior_chrome',tube([[SW[0]+.022,down(.085)[1],down(.085)[2]],[SW[0]+.155,down(.085)[1]+.040,down(.085)[2]+.010]],.0040,8));add('Interior_black',tube([[SW[0]+.140,down(.085)[1]+.035,down(.085)[2]+.009],[SW[0]+.172,down(.085)[1]+.045,down(.085)[2]+.011]],.0075,10))
 const wheel=(mat,g,deg,open)=>put('SteeringWheel_'+mat,mat,TURN(g),deg,open),RR=.203;wheel('Interior_gloss',sweep(ring(RR,64).map(([x,y])=>[x,y,0]),t=>ring(.0098,12),{closed:true}),60);
 for(const a of [PI/2,PI/2+2*PI/3,PI/2-2*PI/3])for(const o of [-.0085,.0085]){const c=cos(a),s=sin(a);wheel('Interior_chrome',tube([[c*.030-s*o,s*.030+c*o,-.028],[c*.085-s*o,s*.085+c*o,-.022],[c*(RR-.003)-s*o*1.5,s*(RR-.003)+c*o*1.5,-.0005]],.0033,8))}
 wheel('Interior_black',turned([[0,-.050],[.030,-.050],[.036,-.040],[.038,-.022],[.034,-.012],[.028,-.008],[0,-.008]],28),50);wheel('Interior_gloss',turned([[.0265,-.010],[.0265,-.004],[.022,.0015],[.012,.0040],[0,.0045]],26),50);wheel('Interior_chrome',turned([[.0300,-.010],[.0300,-.0055],[.0275,-.0040],[.0262,-.0065]],28),50,true)
 for(const [x,w,h,y,z] of [[.250,.062,.052,.780,-.440],[.352,.066,.052,.780,-.440],[.452,.048,.105,.740,-.460]]){add('Interior_chrome',tube(bend([[x,y,z-.012],[x,y+.010,z-.050],[x,.700,-.585]],.03,4),.0085,8));add('Interior_black',move(plate(rect(w,h,.010),.014,.004),[x,y,z],[-.62,0,0]),50);for(let k=0;k<(h>.08?7:4);k++)add('Interior_black',move(box(w*.80,.0040,.0040,.0012),[x,y+((k-(h>.08?3:1.5))*.0125)*cos(.62)+.0080*sin(.62),z-((k-(h>.08?3:1.5))*.0125)*-sin(.62)*-1+.0080*cos(.62)],[-.62,0,0]),30)}
 // gear lever, two short ones for the transfer case, handbrake
 add('Interior_leather',turned([[.062,0],[.056,.010],[.034,.030],[.026,.048],[.018,.066],[.012,.070]],20).rotateX(-PI/2).translate(.045,.742,-.230),50,true);add('Interior_chrome',tube(curve([[.045,.770,-.230],[.050,.880,-.225],[.075,.990,-.165],[.085,1.060,-.120]],16),.0068,9));add('Interior_gloss',turned([[0,-.026],[.012,-.024],[.022,-.012],[.0245,.002],[.020,.016],[.010,.0235],[0,.025]],20).rotateX(-1.1).translate(.0865,1.078,-.110),60);for(const [x,mat,h] of [[-.035,'Interior_red',.945],[-.078,'Interior_gloss',.925]]){add('Interior_chrome',tube(curve([[x,.700,-.095],[x,.800,-.090],[x-.004,h,-.045]],10),.0062,8));add(mat,turned([[0,-.019],[.010,-.017],[.0165,-.006],[.0175,.004],[.012,.015],[0,.019]],16).rotateX(-1.2).translate(x-.005,h+.012,-.039),60)}add('Interior_leather',turned([[.050,0],[.044,.010],[.024,.022],[.016,.030]],18).rotateX(-PI/2).translate(-.056,.688,-.095),50,true)
 add('Interior_chrome',sweep([[.150,.655,.060],[.150,.720,-.060],[.150,.775,-.170]],rect(.010,.022,.003,0,0,2),{up:[0,1,0]}));add('Interior_black',tube([[.150,.764,-.148],[.150,.818,-.256]],.0145,12));add('Interior_chrome',move(disc(.006,.012,10),[.150,.818,-.256],[PI*.86,0,0]))
 // seats on tube frames; benches along the sides behind them
 for(const s of [-1,1]){const x=s*.372,yb=.782;add(P,box(.430,.150,.390,.008).translate(x,.675,.270));for(const z of [.085,.455])add('Interior_black',tube([[x-.205,yb-.012,z],[x+.205,yb-.012,z]],.0110,8))
  add('Interior_leather',move(pad(.462,.112,.462,{ribs:7}),[x,yb,.268],[.055,0,0]),62);add('Interior_leather',move(piping(.452,.050,.452),[x,yb,.268],[.055,0,0]))
  const bk=g=>g.clone().rotateX(PI/2-.21).translate(x,1.092,.560);add('Interior_leather',bk(move(pad(.440,.088,.420,{ribs:7}),[0,0,0],[PI,0,PI*0])),62);add('Interior_leather',bk(move(piping(.430,.040,.410),[0,-.080,0])));add('Interior_black',bk(plate(rect(.424,.404,.05),.016,.005).rotateX(PI/2).translate(0,.004,0)),50);for(const o of [-.190,.190])add('Interior_black',tube(bend([[x+o,.700,.420],[x+o,.830,.500],[x+o,1.030,.566],[x+o,1.280,.618]],.05,5),.0120,9));add('Interior_black',tube(bend([[x-.190,1.270,.616],[x-.190,1.306,.624],[x+.190,1.306,.624],[x+.190,1.270,.616]],.03,5),.0120,9))
  // benches
  add('Interior_black',box(.260,.016,.930,.004).translate(s*.600,.866,1.080));add('Interior_leather',pad(.250,.078,.920,{ribs:3,nx:16,nz:26,deep:.004}).translate(s*.598,.872,1.080),62);add('Interior_leather',piping(.244,.036,.912).translate(s*.598,.872,1.080));add('Interior_leather',move(pad(.170,.040,.900,{ribs:0,nx:12,nz:22}),[s*.712,1.032,1.080],[0,0,s*PI/2]),62);for(const z of [.660,1.500])add('Interior_black',tube([[s*.500,.600,z],[s*.500,.862,z]],.0100,8))}
 // an extinguisher beside the passenger's feet
 add('Ext_Red',turned([[0,0],[.026,.002],[.030,.010],[.030,.170],[.024,.190],[.012,.200],[0,.200]],20).rotateX(-PI/2).translate(-.655,.612,-.330));add('Interior_black',turned([[0,.196],[.012,.198],[.013,.214],[.007,.224],[0,.224]],12).rotateX(-PI/2).translate(-.655,.612,-.330));add('Interior_chrome',turned([[.0305,.080],[.0325,.082],[.0325,.098],[.0305,.100]],20).rotateX(-PI/2).translate(-.655,.612,-.330),20,true)}

// ==== measure, turn round, write ====
const lo=[9,9,9],hi=[-9,-9,-9];for(const l of lots.values())for(const q of l)q.p.forEach((v,k)=>{lo[k%3]=min(lo[k%3],v);hi[k%3]=max(hi[k%3],v)});
const mid=[0,1,2].map(k=>(lo[k]+hi[k])/2),fmt=a=>a.map(v=>v.toFixed(4)).join(' ');console.log('box',fmt(lo),'|',fmt(hi),'| length',(hi[2]-lo[2]).toFixed(4),'| off the middle: x',mid[0].toFixed(4),'z',mid[2].toFixed(4));
const EASY={Ext_Canvas:.55,Interior_leather:.6,Ext_Tyre:.82,Ext_Dark:.7,'3DWheel1A_Material':.8,Ext_Steel:.85,Ext_Gloss:.75,Interior_black:.75,Interior_chrome:.8}; // what may be drawn with fewer triangles, as long as nothing moves by more than 0.4 mm
const parts=[];for(const [key,l] of lots){const [name,mat]=key.split('|');if(only&&!only.test(key))continue;const tot=l.reduce((a,q)=>a+q.p.length,0),p=new Float32Array(tot),n=new Float32Array(tot);let at=0;for(const q of l){p.set(q.p,at);n.set(q.n,at);at+=q.p.length}for(const a of [p,n])for(let k=0;k<tot;k+=3){a[k]*=-1;a[k+2]*=-1}
 const w=weld({p,n,u:new Float32Array(tot/3*2)},false,EASY[mat]||1,.0004);if(w.P.length/3>65000)throw Error(key+' has too many points');parts.push({name:name==='body'?'jeep_'+mat.replace(/\W/g,''):name+(name.startsWith('Steer')?'':'_'+mat.replace(/\W/g,'')),mat,...w});console.log(key.padEnd(40),String(w.I.length/3).padStart(7),'triangles',String(w.P.length/3).padStart(7),'points')}
console.log(write('jeep.glb',parts,mats));
