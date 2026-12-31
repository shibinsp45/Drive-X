// ---- getting in: the driver's door is taken out of the body along its own shut line, swings on its hinge, and the camera sits down behind the wheel ----
const Door=(()=>{
// For each car, seen from the driver's side in metres (z: front is minus, y: height).
// line: the shut line, all the way round · deep: from which distance to the middle of the car a part belongs to the door, by height · whole: materials whose door is a shell of its own in the model, so nothing has to be cut
// desk: where the dashboard ends, in a model whose dashboard and door panel touch, so that only pieces without a seam tell them apart
// with / stay: boxes [x0,y0,z0,x1,y1,z1] of parts that go with the door although they stand beside it, or stay although they are in front of it · hinge: [x,z] · wide: how far it opens · grip: box of the handle
const SHAPE=[
 {side:-1,line:[[-.705,.256],[-.725,.45],[-.720,.66],[-.695,.78],[-.625,.878],[-.46,1.005],[-.25,1.138],[0,1.206],[.30,1.214],[.565,1.176],[.520,.925],[.560,.84],[.575,.74],[.552,.60],[.500,.48],[.43,.385],[.33,.312],[.16,.270],[-.2,.256]],
  deep:[[.38,.70],[.40,.60]],whole:/Paint|Window|Glass/,part:[[/Coloured/,[[-.60,.86],[-.60,.905],[-.48,.925],[.505,.945],[.53,.92],[.52,.86]]]],with:[[.78,.78,-.52,1.1,1.02,-.20]],stay:[],hinge:[.80,-.66],wide:1.13,grip:[.80,.66,.25,.90,.76,.52],belt:.90,cap:[.655,[[-.70,.43],[-.715,.70],[-.69,.82],[-.62,.885],[-.47,.895],[-.44,.85],[-.475,.74],[-.53,.60],[-.56,.43]]],low:[[-.70,.405],[0,.405],[.35,.52]],card:[[.25,.80],[.45,.68],[.9,.70]],rim:'door'},
 {side:-1,line:[[-.905,.322],[-.930,.60],[-.925,.85],[-.880,.95],[-.80,.985],[-.60,1.145],[-.42,1.265],[-.2,1.365],[.05,1.43],[.345,1.455],[.215,1.03],[.180,.85],[.180,.60],[.190,.36],[.15,.330],[-.4,.322]],
  deep:[[.44,.76],[.46,.655]],whole:/Paint|Plastic|Glass|Rubber|Light/,with:[[.80,.96,-.72,1.1,1.18,-.46]],stay:[],hinge:[.84,-.86],wide:1.15,grip:[.86,.86,-.12,.96,.94,.13],belt:1.02,cap:[.715,[[-.90,.38],[-.915,.88],[-.80,.975],[-.60,.99],[-.50,.98],[-.465,.90],[-.50,.77],[-.57,.60],[-.60,.38]]],low:[[0,.345]],desk:-.45,card:[[.33,.86],[.46,.77],[1.0,.735]],frame:.05,rim:'both'},
 {side:-1,line:[[-.705,.282],[-.735,.47],[-.730,.68],[-.70,.80],[-.625,.900],[-.46,1.030],[-.25,1.163],[0,1.232],[.30,1.240],[.565,1.20],[.520,.950],[.560,.865],[.575,.765],[.552,.625],[.500,.505],[.43,.41],[.33,.337],[.16,.295],[-.2,.282]],
  deep:[[.40,.70],[.42,.60]],whole:/Paint|Ext_|Glass/,with:[[.78,.80,-.52,1.1,1.05,-.20]],stay:[[.640,.780,-.05,.670,.810,-.02],[.595,.62,.38,.62,.66,.42]],hinge:[.80,-.66],wide:1.13,grip:[.80,.70,.25,.90,.78,.52],belt:.925,cap:[.655,[[-.70,.455],[-.715,.725],[-.69,.845],[-.62,.91],[-.47,.92],[-.44,.875],[-.475,.765],[-.53,.625],[-.56,.455]]],low:[[-.70,.43],[0,.43],[.35,.545]],card:[[.275,.80],[.47,.68],[.92,.70]],rim:'door'},
 {side:-1,line:[[-.595,.275],[-.610,.45],[-.665,.78],[-.665,.84],[-.61,.925],[-.545,.980],[-.35,1.125],[-.1,1.275],[.0,1.302],[.665,1.330],[.625,1.02],[.672,.935],[.645,.82],[.555,.60],[.435,.37],[.395,.275]],
  deep:[[.30,.675]],lim:.60,whole:/CarPaint|Ext_|DarkGlass/,with:[[.80,.86,-.42,1.1,1.12,-.18]],stay:[],hinge:[.80,-.58],wide:1.10,grip:[.86,.83,.42,.95,.91,.67],belt:.99,card:[[.27,.735],[.6,.755],[1.0,.765]],rim:'both'},
 {side:-1,line:[[-.842,.66],[-.842,1.36],[-.80,1.47],[-.655,1.80],[-.565,1.905],[-.040,1.910],[-.040,.66],[-.082,.610],[-.80,.610]],
  deep:[[.60,.68]],lim:.60,with:[[.80,1.28,-.72,1.3,1.50,-.50]],stay:[],hinge:[.84,-.80],wide:1.20,grip:[.83,1.05,-.25,.95,1.13,-.08],belt:1.37,card:[[.6,.745],[1.37,.765]],frame:.05,rim:'both'},
 {side:-1,line:[[-.646,.92],[-.660,.80],[-.666,.65],[-.656,.50],[-.640,.42],[-.610,.36],[-.562,.303],[.452,.303],[.500,.35],[.532,.42],[.551,.50],[.558,.62],[.551,.80],[.536,.922],[.690,.972],[.646,1.330],[-.030,1.330],[-.585,.968]],
  deep:[[.30,.62]],lim:.56,with:[[.70,.93,-.58,1.1,1.10,-.42]],stay:[],hinge:[.78,-.60],wide:1.10,grip:[.82,.78,.32,.90,.85,.50],belt:.94,card:[[.3,.685],[.94,.705]],frame:.04,rim:'both',lined:true},
 {side:1,line:[[-1.131,.594],[-1.131,1.28],[-1.095,1.37],[-.850,1.868],[-.100,1.872],[-.100,.594]],
  deep:[[.55,.80]],lim:.78,with:[[.84,1.25,-1.18,1.4,1.72,-.96]],stay:[],hinge:[.90,-1.09],wide:1.20,grip:[.92,1.10,-.36,1.0,1.20,-.15],belt:1.37,card:[[.59,.865],[1.2,.865],[1.37,.825]],frame:.035,rim:'both'},
 // the jeep's half door is a solid of its own in the model, with its edges, its frame and its seal: nothing has to be cut or added
 {side:1,line:[[-.408,.672],[-.408,1.118],[.354,1.118],[.354,.672]],
  deep:[[.6,.66]],whole:/./,with:[],stay:[[.700,.80,-.08,.7285,.96,.04]],hinge:[.757,-.414],wide:1.25,grip:[.742,1.02,.16,.82,1.09,.36],belt:1.118,solid:true}]
const inline=(L,z,y)=>{let on=false;for(let i=0,j=L.length-1;i<L.length;j=i++){const [a,b]=L[i],[c,d]=L[j];if(b>y!==d>y&&z<(c-a)*(y-b)/(d-b)+a)on=!on}return on}
const near=(L,z,y,r)=>{for(let i=0,j=L.length-1;i<L.length;j=i++){const [a,b]=L[j],[c,d]=L[i],k=clamp(((z-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);if(Math.hypot(z-a-k*(c-a),y-b-k*(d-b))<r)return true}return false}
const steps=(q,x)=>{for(let i=1;i<q.length;i++)if(x<q[i][0]){const [a,b]=q[i-1],[c,d]=q[i];return x<=a?b:b+(d-b)*(x-a)/(c-a)}return q.at(-1)[1]}
const boxed=(q,x,y,z)=>x>q[0]&&y>q[1]&&z>q[2]&&x<q[3]&&y<q[4]&&z<q[5]
// Triangles of one mesh, one by one, into a mesh of their own. Points between two corners get values between those of the corners.
function heap(g){const names=Object.keys(g.attributes),out={};for(const n of names)out[n]=[]
 return {n:0,put(tri,weights){for(const w of weights){for(const name of names){const a=g.attributes[name],l=out[name];for(let c=0;c<a.itemSize;c++){let v=0;for(let k=0;k<3;k++)if(w[k])v+=w[k]*a.getComponent(tri[k],c);l.push(v)}}this.n++}},
  mesh(){const h=new T.BufferGeometry;for(const n of names)h.setAttribute(n,new T.Float32BufferAttribute(out[n],g.attributes[n].itemSize));return h}}}
const WHOLE=[[1,0,0],[0,1,0],[0,0,1]]
// ---- take the door out ----
function carve(i){
 const D=SHAPE[i],side=D.side,L=D.line,paint=imports[i].userData.paint??=(()=>{let m;imports[i].traverse(o=>{if(!m&&o.isMesh&&/CarPaint|2022Paint/.test(o.material.name)&&o.geometry.attributes.carPoint)m=o.material});return m})(),zs=L.map(q=>q[0]),ys=L.map(q=>q[1]),B=[Math.min(...zs)-.014,Math.max(...zs)+.014,Math.min(...ys)-.014,Math.max(...ys)+.014]
 for(const q of D.with){B[0]=Math.min(B[0],q[2]);B[1]=Math.max(B[1],q[5]);B[2]=Math.min(B[2],q[1]);B[3]=Math.max(B[3],q[4])}
 const xmin=Math.min(...D.deep.map(q=>q[1]),D.lim??9)-.06,door=new T.Group,grip=new T.Group,made={i,D,door,grip,swaps:[],rest:[],skin:[]};door.add(grip)
 // the trim ends above the sill and at the window
 const trim=D.low&&L.flatMap(([z,y],k)=>{const [a,b]=L[(k+1)%L.length];return [0,.25,.5,.75].map(u=>[z+(a-z)*u,y+(b-y)*u])}).map(([z,y])=>[z,clamp(y,steps(D.low,z),D.belt+.03)])
 const skip=new Set;for(const q of axles)if(q.index===i)skip.add(q.pivot);const kit=Cars.cabins[i];if(kit?.steer)skip.add(kit.steer)
 const list=[],walk=o=>{if(skip.has(o))return;if(o.isMesh)list.push(o);o.children.forEach(walk)};walk(imports[i]);const body=list.length;if(kit?.root)walk(kit.root)
 for(const [nr,o] of list.entries()){
  o.updateMatrix();if(!o.geometry.attributes.position||Math.abs(o.matrix.elements[12])+Math.abs(o.matrix.elements[13])+Math.abs(o.matrix.elements[14])>1e-4)continue // dials and plates have a place of their own; none of them is on a door
  const was=o.geometry,g=i===5?Cockpit.hollow.find(q=>q[0]===o)?.[3]||was:was,q=g.attributes.position,ix=g.index,n=ix?ix.count:q.count,name=o.material.name||'',A=q.array,flat=!q.isInterleavedBufferAttribute&&A instanceof Float32Array&&q.itemSize===3
  const at=ix?k=>ix.array[k]:k=>k,X=flat?a=>side*A[a*3]:a=>side*q.getX(a),Y=flat?a=>A[a*3+1]:a=>q.getY(a),Z=flat?a=>A[a*3+2]:a=>q.getZ(a)
  const hold=[],state=[] // corners of the triangles in reach, and whether all of them are
  for(let k=0;k<n;k+=3){const a=at(k),b=at(k+1),c=at(k+2),xa=X(a),xb=X(b),xc=X(c);if(xa<xmin&&xb<xmin&&xc<xmin)continue
   const za=Z(a),zb=Z(b),zc=Z(c);if(za<B[0]&&zb<B[0]&&zc<B[0]||za>B[1]&&zb>B[1]&&zc>B[1])continue
   const ya=Y(a),yb=Y(b),yc=Y(c);if(ya<B[2]&&yb<B[2]&&yc<B[2]||ya>B[3]&&yb>B[3]&&yc>B[3])continue
   const ok=(x,y,z)=>x>=xmin&&z>=B[0]&&z<=B[1]&&y>=B[2]&&y<=B[3];hold.push(k);state.push(ok(xa,ya,za)&&ok(xb,yb,zb)&&ok(xc,yc,zc))}
  if(!hold.length){if(g!==was)made.swaps.push([o,was,g]);continue}
  // which of them hang together
  const id=new Map,up=[],find=a=>{while(up[a]!==a){up[a]=up[up[a]];a=up[a]}return a},spot=a=>{const key=(Math.round(X(a)*4e3)+2e4)*4294967296+(Math.round(Y(a)*4e3)+2e4)*65536+Math.round(Z(a)*4e3)+3e4;let m=id.get(key);if(m===undefined){m=up.length;id.set(key,m);up.push(m)}return m},root=[]
  for(let j=0;j<hold.length;j++){const k=hold[j],a=find(spot(at(k))),b=find(spot(at(k+1)));up[b]=a;const c=find(spot(at(k+2)));up[c]=find(a);root.push(a)}
  const shells=new Map;for(let j=0;j<hold.length;j++){const r=find(root[j]),k=hold[j];let e=shells.get(r);if(!e)shells.set(r,e={all:true,box:[9,9,9,-9,-9,-9],tris:[]});e.all&&=state[j];e.tris.push(k);for(let c=0;c<3;c++){const p=at(k+c);[X(p),Y(p),Z(p)].forEach((w,m)=>{if(w<e.box[m])e.box[m]=w;if(w>e.box[m+3])e.box[m+3]=w})}}
  // The dashboard reaches out as far as the door panel does, and so do the seat's base and the trim beside the back seat. Behind the shut line each is a piece of its own, and it stays in the car.
  const key=k=>D.desk?at(k):spot(at(k)),ends=tris=>{const up=new Map,find=a=>{while(up.get(a)!==a)a=up.get(a);return a},boxes=new Map,stay=new Set,go=new Set
   for(const k of tris){const [a,b,c]=[0,1,2].map(m=>{const v=key(k+m);if(!up.has(v))up.set(v,v);return find(v)});up.set(b,a);up.set(find(c),find(a))}
   for(const k of tris){const r=find(key(k)),e=boxes.get(r)??{x:9,X:-9,Y:-9,z:-9,Z:9,tris:[]};boxes.set(r,e);e.tris.push(k);for(let m=0;m<3;m++){e.x=Math.min(e.x,X(at(k+m)));e.X=Math.max(e.X,X(at(k+m)));e.Y=Math.max(e.Y,Y(at(k+m)));e.z=Math.max(e.z,Z(at(k+m)));e.Z=Math.min(e.Z,Z(at(k+m)))}}
   for(const e of boxes.values())if(D.desk?e.x<.72&&e.X<.76&&e.z<D.desk||e.X<.685&&e.Y<.66:e.tris.length<4||e.x<.66&&(e.z<L[0][0]+.37||e.Z>.33))for(const k of e.tris)stay.add(k);else for(const k of e.tris)for(let m=0;m<3;m++)go.add(key(k+m))
   return k=>stay.has(k)||!go.has(key(k))&&!go.has(key(k+1))&&!go.has(key(k+2))}
  const soft=D.low&&nr<body&&!D.whole.test(name)&&!D.part?.some(q=>q[0].test(name)) // the trim of a model's own cabin
  const gone=new Set,moved=heap(g),held=heap(g),left=heap(g)
  for(const e of shells.values()){
   const b=e.box,c=[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2]
   const along=D.with.some(w=>boxed(w,...c)&&b[0]>w[0]&&b[3]<w[3]+.05&&b[2]>w[2]-.05&&b[5]<w[5]+.05)
   if(nr>=body&&b[5]-b[2]<.2&&c[0]<.73&&c[2]<Cars.spec.eye[2]-.44)continue // air vents and seams at the end of the dashboard
   if(soft&&!along&&e.all&&c[0]<.66&&(c[2]<-.40||!D.desk&&c[2]>.36))continue // small parts of the dashboard's end, and of the trim behind the door
   if(along);else if(D.stay.some(w=>boxed(w,...c))||nr>=body&&(b[4]>D.belt+.09||o.material===Cabin.shelf.paint)||soft&&(e.all&&b[4]>D.belt+.09||c[1]<steps(D.low,c[2])))continue // roof, pillars, sill and roll cage stay where they are
   const goes=along||e.all&&(inline(L,c[2],c[1])||near(L,c[2],c[1],.008))&&c[0]>steps(D.deep,c[1])
   if(e.all&&goes||goes&&!e.all&&b[2]>=B[0]&&b[5]<=B[1]){const to=D.grip&&boxed(D.grip,...c)&&b[2]>D.grip[2]-.03&&b[5]<D.grip[5]+.03?held:moved;for(const k of e.tris){gone.add(k);to.put([at(k),at(k+1),at(k+2)],WHOLE)}if(to===moved&&/Paint|Plastic|Num/.test(name)&&b[3]-b[0]<.3)made.skin.push(...e.tris.map(k=>[at(k),at(k+1),at(k+2)].map(p=>[X(p),Y(p),Z(p)])));continue}
   if(nr<body?D.whole?.test(name):b[0]<D.lim)continue // the dashboard reaches into the opening too, but it comes from the middle of the car
   const own=D.part?.find(q=>q[0].test(name)),C=own?own[1]:soft?trim:L
   const desk=soft?ends(e.tris.filter(k=>{const m=[X,Y,Z].map(f=>(f(at(k))+f(at(k+1))+f(at(k+2)))/3);return m[0]>=steps(D.deep,m[1])&&inline(C,m[2],m[1])})):0
   for(const k of e.tris){if(desk&&desk(k))continue;const tri=[at(k),at(k+1),at(k+2)],p=tri.map(a=>[X(a),Y(a),Z(a)]);if((p[0][0]+p[1][0]+p[2][0])/3<steps(D.deep,(p[0][1]+p[1][1]+p[2][1])/3))continue
    let parts=[WHOLE];const zl=Math.min(p[0][2],p[1][2],p[2][2]),zh=Math.max(p[0][2],p[1][2],p[2][2]),yl=Math.min(p[0][1],p[1][1],p[2][1]),yh=Math.max(p[0][1],p[1][1],p[2][1]),on=w=>[w[0]*p[0][2]+w[1]*p[1][2]+w[2]*p[2][2],w[0]*p[0][1]+w[1]*p[1][1]+w[2]*p[2][1]]
    for(let s=0,t=C.length-1;s<C.length;t=s++){const [a,b]=C[t],[c,d]=C[s];if(Math.max(a,c)<zl||Math.min(a,c)>zh||Math.max(b,d)<yl||Math.min(b,d)>yh)continue
     const off=w=>{const [z,y]=on(w);return (c-a)*(y-b)-(d-b)*(z-a)},next=[]
     for(const f of parts){const h=f.map(off),pos=[],neg=[];if(!(h.some(x=>x>1e-9)&&h.some(x=>x<-1e-9))){next.push(f);continue}
      f.forEach((w,m)=>{const v2=f[(m+1)%f.length],h1=h[m],h2=h[(m+1)%f.length];if(h1>=0)pos.push(w);if(h1<=0)neg.push(w);if(h1*h2<0){const r=h1/(h1-h2),x=w.map((q,u)=>q+(v2[u]-q)*r);pos.push(x);neg.push(x)}});if(pos.length>2)next.push(pos);if(neg.length>2)next.push(neg)}
     parts=next}
    const mine=parts.map(f=>{const m=[0,1,2].map(u=>f.reduce((r,w)=>r+w[u],0)/f.length),[z,y]=on(m);return inline(C,z,y)});if(!mine.some(Boolean))continue
    gone.add(k);parts.forEach((f,m)=>{for(let u=1;u<f.length-1;u++)(mine[m]?moved:left).put(tri,[f[0],f[u],f[u+1]])});if(/Paint|Num/.test(name))made.skin.push(p)}}
  if(!gone.size){if(g!==was)made.swaps.push([o,was,g]);continue}
  const slim=new T.BufferGeometry,keep=[];for(let k=0;k<n;k+=3)if(!gone.has(k))keep.push(at(k),at(k+1),at(k+2))
  for(const a in g.attributes)slim.setAttribute(a,g.attributes[a]);slim.setIndex(q.count>65535?new T.Uint32BufferAttribute(keep,1):new T.Uint16BufferAttribute(keep,1));slim.boundingSphere=g.boundingSphere
  if(nr<body&&o.material===paint&&g.attributes.shade){const s=g.attributes.shade,v=new Float32Array(s.count);for(let a=0;a<s.count;a++){v[a]=s.getX(a);if(v[a]<.24&&X(a)>.55&&Z(a)>B[0]-.12&&Z(a)<B[1]+.1&&Y(a)>B[2]&&Y(a)<B[3])v[a]=.24}slim.setAttribute('shade',new T.BufferAttribute(v,1))} // edges that a closed door keeps in the dark
  const add=(h,to)=>{if(!h.n)return;const m=new T.Mesh(h.mesh(),o.material);m.userData={...o.userData};m.renderOrder=o.renderOrder;m.receiveShadow=o.receiveShadow;m.userData.from=o;to.add(m);return m};add(moved,door);add(held,grip);const r=add(left,o.parent);if(r)made.rest.push(r)
  if(D.lined&&nr<body&&/Paint/.test(name)&&moved.n){const m=new T.Mesh(door.children.at(-1).geometry,lining());door.add(m)}
  made.swaps.push([o,was,slim])}
 if(!D.solid)rims(made,paint);if(i===6)panel(made);if(D.cap)cap(made)
 return made}
// ---- what a door has where it was cut: a painted edge, and in the body a painted frame with a rubber seal ----
const flat=(verts,key)=>{const g=new T.BufferGeometry,n=verts.length/3;g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));g.setAttribute('shade',new T.BufferAttribute(new Float32Array(n).fill(key),1));g.setAttribute('carPoint',new T.BufferAttribute(new Float32Array(n*3),3));return g}
let rubber,inner
const lining=()=>{if(inner)return inner;inner=new T.MeshStandardMaterial({name:'Lining',color:0x33363a,roughness:.85,metalness:0,side:T.BackSide,envMap:studioMap,envMapIntensity:.8});return inner}
function rims(made,paint){
 const {D,door,rest,skin,i}=made,L=D.line,side=D.side,mid=L.reduce((r,q)=>[r[0]+q[0]/L.length,r[1]+q[1]/L.length],[0,0])
 // along the shut line in steps of 3 cm, with the direction that points out of the door
 const pts=[];for(let k=0;k<L.length;k++){const a=L[k],b=L[(k+1)%L.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(d/.03));for(let m=0;m<n;m++)pts.push([a[0]+(b[0]-a[0])*m/n,a[1]+(b[1]-a[1])*m/n])}
 const turn=pts.reduce((r,q,k)=>{const c=pts[(k+1)%pts.length];return r+q[0]*c[1]-c[0]*q[1]},0)>0?1:-1,N=pts.length,out=pts.map((q,k)=>{const a=pts[(k+N-1)%N],b=pts[(k+1)%N],z=b[1]-a[1],y=a[0]-b[0],l=Math.hypot(z,y)||1;return [turn*z/l,turn*y/l]})
 // how far out the body is there
 const reach=(z,y)=>{let best=0;for(const [a,b,c] of skin){const d=(b[2]-a[2])*(c[1]-a[1])-(c[2]-a[2])*(b[1]-a[1]);if(abs(d)<1e-9)continue;const u=((z-a[2])*(c[1]-a[1])-(c[2]-a[2])*(y-a[1]))/d,v=((b[2]-a[2])*(y-a[1])-(z-a[2])*(b[1]-a[1]))/d;if(u>=-.001&&v>=-.001&&u+v<=1.002)best=Math.max(best,a[0]+u*(b[0]-a[0])+v*(c[0]-a[0]))}return best}
 const far=pts.map((q,k)=>{for(const d of [.004,.012,.025,.04]){const x=reach(q[0]-out[k][0]*d,q[1]-out[k][1]*d);if(x)return x}return 0})
 for(let k=0,was=[...far];k<N;k++){let m=0;for(let a=-5;a<=5;a++)m=Math.max(m,was[(k+a+N)%N]);if(was[k]<m-.045)far[k]=0} // an inner frame was found instead of the outside
 for(let k=0,was=[...far];k<N;k++)if(!was[k]){let a=1,b=1;while(a<N&&!was[(k+a)%N])a++;while(b<N&&!was[(k+N-b)%N])b++;far[k]=(was[(k+a)%N]*b+was[(k+N-b)%N]*a)/(a+b)}
 const used=pts.map(q=>D.frame||q[1]<D.belt&&!(q[1]>D.belt-.13&&q[0]<L[0][0]+.12)), // the front corner under the mirror would stand out over the fender
  deep=pts.map((q,k)=>q[1]>D.belt+.02?far[k]-D.frame:Math.min(far[k]-.03,steps(D.card,q[1])))
 // one band round the door: [distance from the outside 0..1, step outwards from the shut line]
 const band=(from,to,mat,light,parent,flip)=>{const v=[],P=(k,[t,e])=>[side*(far[k]+(deep[k]-far[k])*t),pts[k][1]+out[k][1]*e,pts[k][0]+out[k][0]*e]
  for(let k=0;k<N;k++){const n=(k+1)%N;if(!used[k]||!used[n])continue;const q=[P(k,from),P(n,from),P(n,to),P(k,to)],w=side*turn*(flip?-1:1)>0?[0,1,2,0,2,3]:[0,2,1,0,3,2];for(const a of w)v.push(...q[a])}
  if(!v.length)return;const o=new T.Mesh(flat(v,light),mat);parent.add(o);return o}
 rubber??=new T.MeshStandardMaterial({name:'Seal',color:0x0b0c0e,roughness:.82,metalness:0,envMap:studioMap,envMapIntensity:.8,side:T.DoubleSide})
 const E=[[0,-.002],[.45,-.004],[.55,-.016],[1.02,-.018]];for(let m=0;m<3;m++)band(E[m],E[m+1],m<2?paint:rubber,.5-.08*m,door)
 if(D.low&&!D.frame)band([1.02,-.018],[.55,-.13],rubber,.26,door) // seen from the seat: the edge turns inwards, behind the panel
 if(D.rim!=='both')return
 const F=[[.01,.002],[.62,.003],[.66,-.010],[1.25,-.011]];for(let m=0;m<3;m++){const o=band(F[m],F[m+1],m===1?rubber:paint,.34-.08*m,car,true);if(o)rest.push(o)}}
// The end of the dashboard, which a closed door hides
function cap({D,rest}){const [x,pts]=D.cap,q=new T.Shape(pts.map(([z,y])=>new T.Vector2(z,y))),g=new T.ExtrudeGeometry(q,{depth:.006,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2}).toNonIndexed();g.rotateY(-PI/2);g.translate(x+.006,0,0);if(D.side<0)g.scale(-1,1,1)
 g.setAttribute('shade',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(.30),1));const o=new T.Mesh(g,Cabin.stuff('pad',Cabin.PLAN[4]));car.add(o);rest.push(o)}
// The Defender's door is one sheet of metal in the model. From inside it gets what the real one has: a flat panel, a pull handle, a window winder and a pocket.
function panel(made){
 const {D,door}=made,P={...Cabin.PLAN[4],floor:.45,foot:[1.30],accent:0xffb35c},b=Cabin.bench(P),x=.862,at=(z,y)=>[x-.036*T.MathUtils.smoothstep(y,1.20,1.345),y,z],rows=[...Array(15).keys()].map(k=>.622+k*(1.352-.622)/14)
 b.add('pad',Cabin.loft(rows.map(y=>[...Array(13).keys()].map(k=>at(-1.103+k*(1.103-.128)/12,y)))),undefined,undefined,.42)
 b.add('hide',Cabin.loft([...Array(9).keys()].map(k=>{const y=.86+k*.034;return [...Array(13).keys()].map(m=>{const e=m/6-1,f=1-Math.pow(Math.max(abs(e),abs(k/4-1)),6);return [x-.004-.014*f,y,-.62+e*.40]})})),undefined,undefined,.42)
 b.add('hide',Cabin.pipe([[x-.006,1.205,-.50],[x-.050,1.200,-.47],[x-.050,1.190,-.33],[x-.006,1.185,-.30]],.013,24,10),undefined,undefined,.45)
 b.add('metal',Cabin.slab(.09,.035,.012,.006),[x-.012,1.225,-.215],[0,-PI/2,0],.5);b.add('chrome',Cabin.slab(.055,.014,.012,.005),[x-.022,1.227,-.222],[0,-PI/2,0],.6)
 b.add('metal',Cabin.knob(.024,.018,24),[x-.004,1.075,-.79],[0,-PI/2,0],.5);b.add('metal',Cabin.pipe([[x-.024,1.075,-.79],[x-.032,1.035,-.775],[x-.030,.985,-.758]],.007,12),undefined,undefined,.5);b.add('plastic',Cabin.knob(.013,.030,18),[x-.030,.980,-.757],[0,-PI/2,0],.4)
 b.add('plastic',Cabin.slab(.62,.16,.045,.02,.006),[x-.020,.735,-.62],[0,-PI/2,0],.24);b.add('plastic',Cabin.slab(.56,.02,.030,.008),[x-.032,.812,-.62],[0,-PI/2,0],.05)
 for(const z of [-1.07,-.60,-.16])for(const y of [.655,1.30])b.add('chrome',Cabin.knob(.006,.003,10),[at(z,y)[0]-.001,y,z],[0,-PI/2,0],.5)
 b.finish(door)}
// ---- the scene. One line of time: the camera walks from where the garage is seen to the door, the door opens, the head goes in under the roof and turns to the road, the door falls shut. Getting out is the same line backwards. ----
const calm=matchMedia('(prefers-reduced-motion: reduce)'),END=7.3,soft=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
let on=false,seated=false,time=0,way=1,made=null,hinge=null,path=null,busy=false,auto=false,alive=false,fired=0,then=0,from=null,shake=0,played=0,riding=false,first=null,satAt=0
// where the eyes are and what they look at, in metres from the middle of the car; x counts outwards on the driver's side
function route(){
 const D=SHAPE[choice],s=D.side,e=Cars.spec.eye,tall=cars[choice].tall>.3||choice===4||choice===6,g=D.grip,hz=(g[2]+g[5])/2,hy=(g[1]+g[4])/2,hx=(g[0]+g[3])/2-.02,rear=Math.max(...D.line.filter(q=>q[1]<D.belt).map(q=>q[0])),post=D.line.filter(q=>q[1]>e[1]-.12&&q[0]>e[2]-.1).reduce((m,q)=>Math.min(m,q[0]),9),h=tall?1.72:1.60,ex=abs(e[0]),fz=Math.min(e[2]+.10,post-.15)
 const keys=[ // time, eyes, point looked at
  [1.55,[1.95,h,rear+.42],[hx,hy+.05,hz]],
  [2.15,[1.46,h-.10,rear+.26],[hx,hy,hz]],
  [3.05,[1.66,h-.06,rear+.52],[.55,e[1]-.30,e[2]-.18]],
  [3.85,[1.24,Math.max(h-.22,e[1]+.05),e[2]+.26],[.30,e[1]-.34,e[2]-.52]],
  [4.70,[.80,e[1]-.045,fz],[.16,e[1]-.30,e[2]-.90]],
  [5.35,[ex,e[1],e[2]],[ex-.10,e[1]-.24,e[2]-1]],
  [5.95,[ex,e[1],e[2]],[ex+.85,e[1]-.38,e[2]-.42]],
  [6.60,[ex,e[1],e[2]],[ex+.80,e[1]-.34,e[2]-.56]],
  [END,[ex,e[1],e[2]],[ex,e[1]+Math.tan(Cars.spec.look),e[2]-1]]].map(([t,p,q])=>[t,[s*p[0],p[1],p[2]],[s*q[0],q[1],q[2]]])
 return [[0,from.at,from.aim],...keys]}
// a smooth line through all of them
function along(t){
 const K=path;let i=1;while(i<K.length-1&&t>K[i][0])i++
 const [t0,...a]=K[i-1],[t1,...b]=K[i],u=clamp((t-t0)/(t1-t0),0,1),h=t1-t0,u2=u*u,u3=u2*u,slope=(n,m,c)=>n===0||n===K.length-1?0:(K[n+1][m][c]-K[n-1][m][c])/(K[n+1][0]-K[n-1][0])
 return [0,1].map(m=>[0,1,2].map(c=>(2*u3-3*u2+1)*a[m][c]+(u3-2*u2+u)*h*slope(i-1,m+1,c)+(3*u2-2*u3)*b[m][c]+(u3-u2)*h*slope(i,m+1,c)))}
const swing=t=>t<4?(x=>.06*soft(0,.16,x)+.94*(1-Math.pow(1-clamp((x-.10)/1.05,0,1),2.6)))(t-2.12):Math.pow(1-clamp((t-5.92)/.68,0,1),1.7) // it gives way first, runs out and stops; it falls shut faster and faster
// ---- sounds, all made here: a latch, a hinge, a seat, a door that falls into its lock, a starter ----
const WEIGHT=[1,.92,1,1,.72,1.32,1.12,1.42] // pitch of the door: a heavy one is low, those of the rally car and the jeep are thin
function burst(at,long,type,f0,f1,q,level,rise=.004){if(!Foley.into)return;const a=audio,n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();n.buffer=Foley.noise;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1,at+long);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+rise);g.gain.exponentialRampToValueAtTime(.0006,at+long);n.connect(f).connect(g).connect(Foley.into);n.start(at,Math.random()*1.4);n.stop(at+long+.02)}
function tone(at,long,f0,f1,level,shape='sine'){if(!Foley.into)return;const a=audio,o=a.createOscillator(),g=a.createGain();o.type=shape;o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+long);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+.005);g.gain.exponentialRampToValueAtTime(.0006,at+long);o.connect(g).connect(Foley.into);o.start(at);o.stop(at+long+.02)}
const SOUNDS={
 latch(n,w){burst(n,.030,'bandpass',2600*w,1700*w,3,.30);burst(n+.075,.045,'bandpass',1250*w,800*w,2.4,.42);tone(n+.078,.09,190*w,110*w,.20)},
 open(n,w){burst(n,.75,'bandpass',300*w,430*w,1.4,.045,.18);burst(n+.92,.10,'lowpass',420*w,160,1,.16);tone(n+.92,.12,120*w,75*w,.10)},
 sit(n){for(const [d,l] of [[0,.16],[.13,.22],[.33,.13]])burst(n+d,l,'bandpass',760+d*500,430,1.8,.060,.05)},
 shut(n,w){tone(n,.24,104*w,44*w,.80);tone(n+.004,.10,212*w,120*w,.26);burst(n,.10,'lowpass',1500*w,240,.8,.75,.002);burst(n+.026,.028,'bandpass',2300*w,1500*w,3,.26);burst(n+.05,.30,'lowpass',210,90,.7,.16,.02)},
 fall(n,w){burst(n,.62,'lowpass',240*w,520*w,.8,.05,.5)}}
function play(name,late=0){if(!audio||muted||!Foley.into)return;masterMix.gain.setTargetAtTime(.92,audio.currentTime,.01);SOUNDS[name](audio.currentTime+.012+late,WEIGHT[choice])}
const CUES=[[2.02,'latch'],[2.14,'open'],[4.98,'sit'],[5.92,'fall'],[6.58,'shut']],BACK=[[6.55,'latch'],[6.45,'open'],[5.2,'sit'],[2.75,'fall'],[2.16,'shut']]
// ---- in and out ----
const can=()=>garage&&ready&&!!imports[choice]&&!!ownTails[choice]
function prepare(){car.position.set(0,0,0);car.rotation.set(0,0,0);Cars.behind(studio);Cockpit.ready(choice);car.updateMatrixWorld(true);made=carve(choice);for(const [o,,slim] of made.swaps)o.geometry=slim
 const {D,door}=made;hinge=new T.Group;hinge.position.set(D.side*D.hinge[0],0,D.hinge[1]);door.position.set(-D.side*D.hinge[0],0,-D.hinge[1]);hinge.add(door);car.add(hinge)}
function whole(){if(!made)return;for(const [o,g] of made.swaps)o.geometry=g;for(const o of [...made.rest,...made.door.children,...made.grip.children])if(o.geometry){o.geometry.dispose();o.removeFromParent()}hinge.removeFromParent();made=hinge=null}
async function open(go=false){
 if(on||busy||!garage||!ready)return
 if(!audio&&window.AudioContext)initSound();audio?.resume()
 if(!can()){busy=true;const i=choice;await fetchCar(i).catch(()=>{});busy=false;if(choice!==i||!can()||on)return}
 on=true;auto=go;seated=false;way=1;time=0;then=0;shake=0;played=0;alive=false;fired=0;rpm=0;lookX=lookY=0;drag=null;first=document.activeElement
 const lift=cars[choice].tall*.55,M=stageCam.projectionMatrix.elements;from={at:stageCam.position.toArray(),aim:[0,.71+lift,0],fov:stageCam.fov,x:M[8],y:M[9]};path=route()
 $('sitCar').textContent=cars[choice].name;$('shop').inert=true;document.body.classList.add('boarding');$('sit').hidden=false;$('sit').dataset.at='way';$('sitSay').textContent='Getting into the '+cars[choice].name;$('sit').focus({preventScroll:true});dirty=true
 if(calm.matches)sit();else prepare()}
function sit(){ // the door is shut, the car is whole again and looks like it does on the road
 time=END;seated=true;satAt=performance.now();whole();$('sit').dataset.at='seat';$('sitGo').querySelector('span').textContent=auto?'STARTING':'START ENGINE';$('sitGo').disabled=$('sitOut').disabled=auto;$('sitWhat').innerHTML=Career.ticket();$('sitSay').textContent='You sit in the '+cars[choice].name+'. The door is shut.';if(!auto)$('sitGo').focus({preventScroll:true});dirty=true;if(auto)start()}
function skip(){if(!on||seated)return;if(way<0)leave();else if(auto)go();else{play('shut');sit()}}
function go(){riding=!auto;leave(true);$('race').onclick()} // after GET IN the drive begins in the seat; START keeps the view that was chosen
function out(){if(!on||!seated||fired)return;seated=false;way=-1;played=0;lookX=lookY=0;$('sit').dataset.at='way';$('sitSay').textContent='Getting out';if(calm.matches){leave();return}prepare();path=route();$('sit').focus({preventScroll:true})}
function leave(quiet){if(!on)return;if(!quiet)seatWarm=false;whole();on=seated=false;fired=0;alive=false;rpm=1000;Cars.inside(false);$('sit').hidden=true;$('shop').inert=false;document.body.classList.remove('boarding');lookX=lookY=0;drag=null;dirty=true;lastGarage=-99;if(gain&&!quiet)gain.gain.setTargetAtTime(0,audio.currentTime,.05);if(!quiet)(first?.isConnected?first:$('getIn')).focus?.({preventScroll:true})}
// The starter turns, the engine catches, revs up once and settles
function start(){if(!on||!seated||fired)return;fired=performance.now();$('sitGo').disabled=$('sitOut').disabled=true;$('sitGo').querySelector('span').textContent='STARTING';$('sitSay').textContent='The engine starts';if(audio&&!muted&&Foley.into){masterMix.gain.setTargetAtTime(.92,audio.currentTime,.01);const n=audio.currentTime+.02;burst(n,.04,'bandpass',1500,900,2,.2);for(let k=0;k<6;k++){const at=n+.06+k*.088;tone(at,.085,74+k*3,96+k*3,.17,'sawtooth');burst(at,.07,'bandpass',620,420,1.4,.10,.02)}}dirty=true}
const revs=q=>q<.62?170+60*sin(q*70):q<.95?230+2300*soft(.62,.86,q):950+1580*Math.exp(-(q-.95)*4.2)
function frame(now){
 if(!on){return}
 const d=then?Math.min(.1,(now-then)/1000):0;then=now
 if(!seated){const was=time;time=clamp(time+d*way*(way<0?1.75:auto?1.25:1),0,END)
  for(const [at,name] of way>0?CUES:BACK)if(way>0?was<at&&time>=at:was>at&&time<=at){play(name);if(name==='shut'&&way>0)shake=1}
  if(way>0&&time>=END)sit();else if(way<0&&time<=0){leave();return}dirty=true}
 if(shake>0){shake=Math.max(0,shake-d*3.2);dirty=true}
 if(fired){const q=(now-fired)/1000;rpm=revs(q);if(q>.62&&audio&&gain)sound();dirty=true;if(q>1.75)go()}}
// ---- what is seen ----
function show(){
 const cam=stageCam,k=seated?1:soft(3.7,5.0,time),narrow=C.aspect<1,inside=Cars.spec.fov+Math.max(0,1.22-C.aspect)*19,near=soft(0,1.5,time)
 studio.add(car);car.position.set(0,0,0);car.rotation.set(0,0,0);if(seated){Cars.behind(studio);Cars.inside(true,1)}else{Cars.enter(k);for(const g of [made.door,made.grip,{children:made.rest}])for(const o of g.children)if(o.userData.from){o.material=o.userData.from.material;o.visible=o.userData.from.visible};for(const [o,,slim] of made.swaps)o.geometry=slim};Cars.boards(true)
 cam.aspect=C.aspect;cam.fov=seated?inside:T.MathUtils.lerp(T.MathUtils.lerp(from.fov,narrow?72:55,near),inside,soft(4.2,5.4,time));cam.updateProjectionMatrix()
 if(seated)Cars.head(cam,turnBy(lookX,0),lookY)
 else{const [at,aim]=along(time),walk=soft(.3,.8,time)*(1-soft(1.7,2.1,time))+soft(3.0,3.3,time)*(1-soft(4.0,4.4,time));cam.position.set(...at);cam.position.y+=.012*walk*sin(time*9.5);cam.lookAt(...aim)
  cam.projectionMatrix.elements[8]=from.x*(1-near);cam.projectionMatrix.elements[9]=from.y*(1-near)
  const D=made.D;hinge.rotation.y=D.side*D.wide*swing(time);made.grip.position.x=D.side*.020*soft(1.92,2.05,time)*(1-soft(2.25,2.5,time));if(k<.6)Hall.look(cam,car,aim)}
 if(shake){cam.position.y-=.006*shake*sin(shake*19);cam.rotateZ(.004*shake*sin(shake*23))}
 if(fired&&!calm.matches){const q=(performance.now()-fired)/1000;cam.rotateZ(.0011*sin(q*61)*Math.exp(-abs(q-.7)*2.2))}
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();Scenery.lens(cam,R.domElement.height);R.render(studio,cam);S.add(car);if(seated)Cars.inside(false)}
function key(e){const c=e.code,look={ArrowLeft:[.16,0],ArrowRight:[-.16,0],ArrowUp:[0,.10],ArrowDown:[0,-.10]}[c]
 if(!seated){if(['Escape','Space','Enter'].includes(c)&&!e.repeat){e.preventDefault();if(c==='Escape'&&way>0){way=-1}else skip()}return}
 if(look){e.preventDefault();lookX=turnBy(lookX,look[0]);lookY=clamp(lookY+look[1],-1.05,.95);dirty=true}
 else if(c==='Escape'){e.preventDefault();out()}
 else if(c==='Enter'&&e.target.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();start()}}
$('getIn').onclick=()=>{if(!Fits.ask(()=>open()))open()};$('sitSkip').onclick=skip;$('sitOut').onclick=out;$('sitGo').onclick=()=>{if(performance.now()-satAt>350){fetchAhead();start()}} // a second tap on SKIP is not meant for the engine
return {SHAPE,carve,open,show,frame,key,skip,out,start,leave,can,get on(){return on},get seated(){return seated},get riding(){const r=riding;riding=false;return r},get time(){return time},set time(t){time=t},hold(t){way=0;time=t;dirty=true}}
})()
