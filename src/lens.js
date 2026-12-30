// ---- the camera's own lens: what happens between the finished scene and the screen ----
// The scene is drawn into a picture that also holds light brighter than white. From it come soft shading in corners and under cars, light that spreads
// from lamps and sun, shafts of light past trees, motion blur, and at the end a film-like curve. Level 2 does all of it, 1 only glow and colour, 0 draws straight to the screen as before.
const Lens=(()=>{
const {HalfFloatType,LinearFilter,NearestFilter,ClampToEdgeWrapping}=T
const able=R.capabilities.isWebGL2&&(R.extensions.has('EXT_color_buffer_float')||R.extensions.has('EXT_color_buffer_half_float'))
const COARSE=matchMedia('(pointer:coarse)').matches
const BOXES=6,view_=new T.OrthographicCamera(-1,1,1,-1,0,1),stage=new T.Scene(),sheet=new T.Mesh(new T.PlaneGeometry(2,2));sheet.frustumCulled=false;stage.add(sheet)
const target=(w,h,type=HalfFloatType,filter=LinearFilter)=>new T.WebGLRenderTarget(w,h,{type,minFilter:filter,magFilter:filter,wrapS:ClampToEdgeWrapping,wrapT:ClampToEdgeWrapping,depthBuffer:false})
let film=null,near=null,near2=null,rays=null,chain=[],W=0,H=0,on=false,moved=false
const U={film:{value:null},depth:{value:null},near:{value:null},rays:{value:null},glow:{value:null},px:{value:new T.Vector2},half:{value:new T.Vector2},unproj:{value:new T.Matrix4},cam:{value:new T.Matrix4},was:{value:new T.Matrix4},eye:{value:new V},span:{value:new T.Vector2},lens:{value:new T.Vector2},
 box:{value:[...Array(BOXES)].map(()=>new T.Vector4)},old:{value:[...Array(BOXES)].map(()=>new T.Vector4)},boxes:{value:0},shut:{value:0},shade:{value:1},sunAt:{value:new V},sunTint:{value:new V},tick:{value:0},inside:{value:0},edge:{value:1},src:{value:null},step:{value:new T.Vector2},cut:{value:0},spread:{value:.5},much:{value:.8}}
const VS='varying vec2 uv_;void main(){uv_=uv;gl_Position=vec4(position.xy,0.,1.);}'
const HEAD='precision highp float;varying vec2 uv_;uniform vec2 px,half_,span,lens;float noise(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}float far(float d){float z=d*2.-1.;return 2.*span.x*span.y/(span.y+span.x-z*(span.y-span.x));}\n'
const make=(fs,defines={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:HEAD+fs,uniforms:{...U,half_:U.half},defines,depthTest:false,depthWrite:false,toneMapped:false})
// How shut in a point is, how far it is, and how it moved since the last picture. Half size.
const NEAR=make(`uniform sampler2D depth;uniform mat4 unproj,cam,was;uniform vec3 eye;uniform vec4 box[BOXES],old[BOXES];uniform int boxes;uniform float shut,shade,inside;
vec3 at(vec2 u){float z=far(texture2D(depth,u).r);return vec3((u*2.-1.)*lens*z,-z);}
void main(){
 float raw=texture2D(depth,uv_).r;vec3 P=vec3((uv_*2.-1.)*lens,-1.)*far(raw);float z=-P.z;vec2 vel=vec2(0.);float ao=1.;
 if(shut>0.){vec4 w=cam*vec4(raw<1.?P:P*.9,1.);vec3 q=w.xyz;
  bool own=false;for(int i=0;i<BOXES;i++){if(i>=boxes)break;vec3 r=w.xyz-box[i].xyz;float c=cos(box[i].w),s=sin(box[i].w);vec3 l=vec3(c*r.x+s*r.z,r.y,-s*r.x+c*r.z);
   if(abs(l.x)<1.22&&abs(l.z)<(i==0?2.75:3.4)&&l.y>(i==0?mix(.17,-.6,inside):.17)&&l.y<2.5){float C=cos(old[i].w),S_=sin(old[i].w);q=old[i].xyz+vec3(C*l.x-S_*l.z,l.y,S_*l.x+C*l.z);own=i==0;break;}}
  vec4 b=was*vec4(q,1.);vel=(uv_-(b.xy/b.w*.5+.5))*shut;float n=length(vel);vel*=own?0.:min(1.,.045/max(n,1e-5));}
 if(shade>0.&&raw<1.&&z<90.){
  vec3 a=at(uv_+vec2(half_.x,0.)),b=at(uv_-vec2(half_.x,0.)),c=at(uv_+vec2(0.,half_.y)),d=at(uv_-vec2(0.,half_.y));vec3 dx=abs(a.z-P.z)<abs(b.z-P.z)?a-P:P-b,dy=abs(c.z-P.z)<abs(d.z-P.z)?c-P:P-d;vec3 N=normalize(cross(dx,dy));
  float R_=mix(.085,.85,smoothstep(.9,5.,z)),r2=R_*R_,spin=noise(gl_FragCoord.xy)*6.2832,sum=0.;vec2 size=R_/(z*lens)*.5;float reach=min(1.,.16/max(size.x,size.y));size*=reach;
  for(int i=0;i<TAPS;i++){float k=(float(i)+.5)/float(TAPS),t=spin+float(i)*2.39996;vec3 v=at(uv_+vec2(cos(t),sin(t))*size*k)-P;float vv=dot(v,v),vn=dot(v,N)-.012*z*R_-.004*R_,f=max(r2-vv,0.);sum+=f*f*f*max(vn,0.)/(vv+.0006*r2+1e-7);}
  ao=max(0.,1.-sum*5.2*R_/(r2*r2*r2*float(TAPS)));ao=mix(ao,1.,smoothstep(45.,90.,z));}
 gl_FragColor=vec4(ao,min(z,900.),vel);}`,{BOXES,TAPS:COARSE?6:11})
const SOFT=make(`uniform sampler2D near;void main(){vec4 c=texture2D(near,uv_);float sum=c.x,n=1.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec4 q=texture2D(near,uv_+(vec2(float(x),float(y))+.5)*half_);float k=max(0.,1.-abs(q.y-c.y)/(.06*c.y+.02));sum+=q.x*k;n+=k;}gl_FragColor=vec4(sum/n,c.yzw);}`)
// Shafts: how much bright sky lies between a point and the sun. Quarter size.
const RAYS=make(`uniform sampler2D film,depth;uniform vec3 sunAt;void main(){vec2 d=(sunAt.xy-uv_);float len=length(d*vec2(1.,px.x/px.y*0.+1.));d*=min(1.,.75/max(len,1e-4))/18.;vec2 u=uv_+d*noise(gl_FragCoord.xy);float sum=0.,k=1.;for(int i=0;i<18;i++){if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float open=step(.99999,texture2D(depth,u).r);vec3 c=min(texture2D(film,u).rgb,vec3(2.));sum+=open*k*smoothstep(.55,1.5,dot(c,vec3(.3,.59,.11)))*smoothstep(.62,.0,length(u-sunAt.xy));}u+=d;k*=.95;}gl_FragColor=vec4(vec3(sum/11.*sunAt.z),1.);}`)
const KEEP=make(`uniform sampler2D src;uniform vec2 step_;uniform float cut;vec3 t(vec2 o){vec3 c=min(texture2D(src,uv_+o*step_).rgb,vec3(9.));float m=max(c.r,max(c.g,c.b)),soft=clamp(m-cut+.25,0.,.5);soft=soft*soft/1.;return c*max(soft,m-cut)/max(m,1e-4)/(1.+m*.25);}void main(){gl_FragColor=vec4((t(vec2(-1.,-1.))+t(vec2(1.,-1.))+t(vec2(-1.,1.))+t(vec2(1.,1.)))*.25,1.);}`)
const DOWN=make(`uniform sampler2D src;uniform vec2 step_;void main(){vec3 c=texture2D(src,uv_).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);c+=texture2D(src,uv_+o*step_*1.5).rgb*2.;}gl_FragColor=vec4(c/12.,1.);}`)
const UP=make(`uniform sampler2D src;uniform vec2 step_;uniform float spread;void main(){vec3 c=texture2D(src,uv_).rgb*4.;c+=(texture2D(src,uv_+step_*vec2(1.,0.)).rgb+texture2D(src,uv_-step_*vec2(1.,0.)).rgb+texture2D(src,uv_+step_*vec2(0.,1.)).rgb+texture2D(src,uv_-step_*vec2(0.,1.)).rgb)*2.;c+=texture2D(src,uv_+step_).rgb+texture2D(src,uv_-step_).rgb+texture2D(src,uv_+step_*vec2(1.,-1.)).rgb+texture2D(src,uv_-step_*vec2(1.,-1.)).rgb;gl_FragColor=vec4(c/16.*spread,1.);}`)
for(const m of [KEEP,DOWN,UP])m.uniforms.step_=U.step
UP.blending=T.CustomBlending;UP.blendSrc=T.OneFactor;UP.blendDst=T.OneFactor;UP.transparent=true
// The print: everything together, then the curve. Up to .7 it changes nothing, so the roads keep the look they were painted with; brighter light rolls off instead of being cut.
const PRINT=make(`uniform sampler2D film,near,glow,rays;uniform vec3 sunTint;uniform float tick,edge,shade,much;
vec3 curve(vec3 x){const float a=.70;return mix(x,a+(1.-a)*(1.-exp(-(x-a)/(1.-a)*.92)),step(a,x));}
void main(){
 vec2 c=uv_-.5;float r2=dot(c*vec2(1.,.82),c*vec2(1.,.82));
 #ifdef FULL
  vec4 g=texture2D(near,uv_);vec2 vel=g.zw;vec3 col=texture2D(film,uv_).rgb;float m=length(vel/px)*1.;
  if(m>1.2){float n=1.,j=noise(gl_FragCoord.xy)-.5;for(int i=0;i<8;i++){vec2 u=uv_+vel*((float(i)+.5+j)/8.-.5);vec4 q=texture2D(near,u);float k=smoothstep(.0,.35,length(q.zw)/max(length(vel),1e-5));k*=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);col+=min(texture2D(film,u).rgb,vec3(6.))*k;n+=k;}col/=n;}
  float light=dot(col,vec3(.3,.59,.11));col*=mix(1.,mix(g.x,1.,smoothstep(.55,1.5,light)*.7),shade);
  col+=texture2D(rays,uv_).r*sunTint;
 #else
  vec3 col=texture2D(film,uv_).rgb;
 #endif
 col+=texture2D(glow,uv_).rgb*much;
 col=curve(col);float y=dot(col,vec3(.2126,.7152,.0722));
 col=mix(vec3(y),col,1.06);col*=mix(vec3(.972,.995,1.03),vec3(1.018,1.,.975),smoothstep(.02,.6,y));
 col*=1.-.26*edge*smoothstep(.09,.52,r2);
 col=clamp(col,0.,1.);col=mix(col*12.92,1.055*pow(col,vec3(1./2.4))-.055,step(.0031308,col));
 col+=(noise(gl_FragCoord.xy+tick)-.5)*(.010*(1.-y)+.0045);gl_FragColor=vec4(col,1.);}`)
const PRINT2=PRINT.clone();PRINT2.uniforms=PRINT.uniforms;PRINT2.defines={FULL:''}
function pass(m,to){sheet.material=m;R.setRenderTarget(to);R.render(stage,view_)}
const drop=()=>{for(const t of [film,near,near2,rays,...chain])t?.depthTexture?.dispose(),t?.dispose();film=near=near2=rays=null;chain=[];W=H=0}
function size(){
 const w=R.domElement.width,h=R.domElement.height;if(film&&w===W&&h===H&&film.userData===level)return
 drop();W=w;H=h;film=new T.WebGLRenderTarget(w,h,{type:HalfFloatType,minFilter:LinearFilter,magFilter:LinearFilter,samples:w*h>3.2e6?2:4});film.userData=level
 if(level>1){film.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);film.depthTexture.minFilter=film.depthTexture.magFilter=NearestFilter;const a=Math.ceil(w/2),b=Math.ceil(h/2);near=target(a,b);near2=target(a,b);rays=target(Math.ceil(w/4),Math.ceil(h/4))}
 let a=w,b=h;const first=level>1?2:4;for(let i=0;i<5;i++){const k=i?2:first;a=Math.max(2,Math.round(a/k));b=Math.max(2,Math.round(b/k));chain.push(target(a,b))}}
// ---- one picture ----
let level=0,lastEye=new V,lastView=new T.Matrix4,lastSeat=-1
const now_=new T.Matrix4,look_=new V,places=new Map
function start(){on=false;if(!level||!able)return;try{size()}catch(e){console.warn('Lens',e);level=0;drop();return}on=true;R.setRenderTarget(film)
 if(!film.sound){const gl=R.getContext();film.sound=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;if(!film.sound&&!gl.isContextLost()){console.warn('Lens: this browser cannot keep bright light in a picture');R.setRenderTarget(null);on=false;level=0;drop()}}}
// cars: [key, x, y, z, heading] of the cars that move along, the own car first
function finish(cam,o){
 if(!on)return;on=false;const full=level>1,flat=!!o.flat;R.shadowMap.autoUpdate=false
 U.film.value=film.texture;U.px.value.set(1/W,1/H);U.edge.value=o.view===1?.75:1;U.tick.value=calm.matches?0:(U.tick.value+7.31)%997
 if(full){
  U.depth.value=film.depthTexture;U.half.value.set(1/near.width,1/near.height);U.span.value.set(cam.near,cam.far);const f=Math.tan(cam.fov*PI/360)/cam.zoom;U.lens.value.set(f*cam.aspect,f);U.cam.value.copy(cam.matrixWorld);U.inside.value=+(o.view===1)
  now_.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const cut=flat||calm.matches||o.dt<=0||o.dt>.12||lastSeat!==o.view||lastEye.distanceTo(cam.position)>9;U.shut.value=cut?0:Math.min(1,.0066/o.dt);U.was.value.copy(cut?now_:lastView);U.shade.value=flat?0:1
  const seen=new Map;o.cars.slice(0,BOXES).forEach(([key,...q],i)=>{U.box.value[i].set(...q);U.old.value[i].set(...(places.get(key)||q));seen.set(key,q)});U.boxes.value=Math.min(BOXES,o.cars.length);places.clear();for(const [k,q] of seen)places.set(k,q)
  lastView.copy(now_);lastEye.copy(cam.position);lastSeat=o.view
  pass(NEAR,near);U.near.value=near.texture;pass(SOFT,near2);U.near.value=near2.texture
  // the sun, where the picture shows it
  look_.copy(Scenery.uni.sunDir.value).multiplyScalar(500).add(cam.position).project(cam);const ahead=cam.getWorldDirection(new V).dot(Scenery.uni.sunDir.value),out=Math.max(abs(look_.x),abs(look_.y)),much=flat?0:clamp((ahead-.15)/.35,0,1)*clamp((1.7-out)/.8,0,1)*(1-Night.level)
  U.sunAt.value.set(look_.x*.5+.5,look_.y*.5+.5,much);const s=Scenery.uni.sunCol.value,top=Math.max(s.x,s.y,s.z,.001);U.sunTint.value.set(s.x/top,s.y/top,s.z/top).multiplyScalar(.30+.22*(Dusk.on?1-abs(Dusk.at*2-1):0))
  if(much>.01){pass(RAYS,rays)}else{R.setRenderTarget(rays);R.clear()}U.rays.value=rays.texture}
 // light that spreads: down through five sizes, then up again
 U.cut.value=1.04;U.much.value=.80-.22*Night.level;let from=film.texture,w=W,h=H;chain.forEach((t,i)=>{U.src.value=from;U.step.value.set(1/w,1/h).multiplyScalar(i?.5:full?1:1.6);pass(i?DOWN:KEEP,t);from=t.texture;w=t.width;h=t.height})
 const auto=R.autoClear;R.autoClear=false;const mild=[.62,.78,.86,.92];for(let i=chain.length-1;i>0;i--){U.src.value=chain[i].texture;U.step.value.set(1/chain[i].width,1/chain[i].height);U.spread.value=mild[i-1];pass(UP,chain[i-1])}R.autoClear=auto
 U.glow.value=chain[0].texture;R.setRenderTarget(null);pass(full?PRINT2:PRINT,null)}
// ---- how much of it ----
const auto=COARSE?1:2;let wish=Save.get('detail',-1),slow=(q=>Array.isArray(q)&&Date.now()-q[1]<2592e5?q[0]:auto)(Save.get('detailSlow',null)) // what a slow device settled for counts for three days
const pick=()=>{level=able?wish>=0?wish:Math.min(auto,slow):0;const n=level>1&&innerWidth>=1100?2048:innerWidth<850?1024:1536;if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);sun.shadow.map?.dispose();sun.shadow.map=null}if(!level)drop()}
pick()
return {start,finish,able,get on(){return on},get film(){return on?film:null},get level(){return level},get wish(){return wish},
 set(n){wish=n;Save.set('detail',n);if(n<0){slow=auto;Save.set('detailSlow',null)}pick();dirty=true},
 // the picture comes too slowly: one step less, if the driver did not choose the level
 ease(){if(wish>=0||!level)return false;slow=level-1;Save.set('detailSlow',[slow,Date.now()]);pick();return true}}
})()
filmNow=()=>Lens.film
