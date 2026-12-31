// ---- the village roads with open land: Free drive can be set to "Anywhere", and then the same road lies in soft meadows instead of between a bank and a drop.
// On the one side the grass rises slowly to the hills, on the other it runs down to the shore. Bridges, their gorges and the mountains of the tunnels stay as they are.
// With the setting "On the road" nothing of this is built and the four roads are what they always were. ----
const Country=(()=>{
const {step}=Roads,{sin,cos,abs,min,max,PI}=Math,FEW=innerWidth<1000&&matchMedia('(pointer:coarse)').matches,{dress,place,spot,fbm}=Frost.kit
const HW=5.3 // half of the asphalt
let on=false,home=0,level=-1e9;const posts=[] // the traffic light's poles, solid only while it stands there
const want=id=>id<4&&+$('mode').value===3&&$('range').value==='1'
const plan=(id,yes)=>{on=yes;home=id;level=-1e9;posts.length=0;fir=null}
// how much of the old mountain or gorge there is here
const wall=(id,s,pad=0)=>{const q=Roads.at(id,s,pad);return q&&(q.tunnel?q.open?'gallery':'tunnel':'bridge')}
// the village of Lake Run stands on level ground
const street=s=>home===0?step(985,1005,s)*(1-step(2075,2100,s)):0
const round_=s=>circuit?((s%L)+L)%L:s
// The ground beside the asphalt, above the line of the road: a shoulder, then soft waves
function shape(d,s){
 const a=abs(d);if(a<5.25)return -.05;s=round_(s);const town=street(s),f=(1-.92*town*(1-step(17,28,a)))*(circuit?step(0,30,s)*(1-step(L-30,L,s)):1)
 return -.05+(d<0&&a<6.9?.16*town:0)+f*(step(5.4,9,a)*(fbm(d/7+30+home*7,s/8,3)-.42)*1.1+(a-5.25)*(d<0?.055:-.05)*step(5.25,11,a))}
// the land farther out, for the hills of the scenery. y: height of the road near here · left: 1 on the side of the hills, 0 on the side of the shore · down: islands and far shores
function land(id,d,y,big,peak,left,lake,down){
 const wave=(big-.42)*step(26,190,d),slope=.045*min(d,34)+(id===2?.16:.19)*max(0,d-34)+.0006*max(0,d-150)**2
 let up=y+wave*44+.055*min(d,190)+step(110,440,d)*(id===2?46:96)*max(0,peak*1.5+big-.72)
 up+=(lake-36-up)*step(id===2?300:430,id===2?600:760,d+130*(big-.47))
 const low=max(y+wave*26-slope,down),h=low+(up-low)*left;return d<37?min(h,y-.4)-2.4*(1-step(24,37,d)*.5):h}
// ---- the meadow itself: short grass with worn patches, gravel at the edge of the asphalt, stone where it is steep, sand at the shore, snow on the pass ----
const sky={level:{value:0}}
const GROUND=`
float d=vRoadAt.x,a=abs(d),s=vRoadAt.y;vec2 q=vAt.xz;float dist=length(cameraPosition-vAt),nearby=1.-smoothstep(24.,95.,dist);
float A=texture2D(tSoil,q/173.).g,B=texture2D(tRock,q.yx/67.).g,big=fb(q*.06),mid=fb(q*.8),fine=fb(q*5.3);
vec3 g1=texture2D(tSoil,q/2.3).rgb,g2=texture2D(tSoil,q.yx/9.7+.3).rgb,g3=texture2D(tSoil,q.yx/29.).rgb,r1=texture2D(tRock,q/3.1).rgb;float grit=g1.g*.6+g2.g*.4,patchy=smoothstep(.05,.34,A+B*.5);
vec3 turf=mix(vec3(.052,.088,.020),vec3(.128,.140,.044),clamp(patchy*.75+.5*(mid-.5),0.,1.))*(.55+2.7*mix(grit,g3.g,smoothstep(40.,190.,dist)));
turf=mix(turf,turf*vec3(1.16,1.03,.84),smoothstep(.52,.75,big)*.5);
vec3 soilC=mix(vec3(.205,.150,.092),vec3(.120,.086,.052),mid)*(.45+2.3*grit);
float bare=smoothstep(.64,.80,fb(q*.21+3.)+.22*(fine-.5))*.62;col=mix(turf,soilC,bare);
// loose stones and dust beside the asphalt
float edge=1.-smoothstep(5.55,7.1,a+1.1*(fb(vec2(s*.45,d*.6))-.5)+.5*(fine-.5)),pebble=smoothstep(.60,.80,vn(q*9.3)*.6+vn(q*19.7)*.5);
vec3 gravel=mix(vec3(.225,.205,.180),vec3(.135,.120,.100),mid)*(.45+2.1*grit);gravel=mix(gravel,(r1*.9+.06)*vec3(1.5,1.45,1.38),pebble*.7);col=mix(col,gravel,edge*.92);
vec3 stone=(texture2D(tRock,vec2(vAt.x+vAt.z,vAt.y*1.25)/11.).rgb*.7+r1*.7)*vec3(1.35,1.38,1.40)+.015;float face=smoothstep(.80,.64,nW.y+.30*(B-.22)+.10*(mid-.5));col=mix(col,stone,face);
float beach=smoothstep(3.0,.7,vAt.y-level+1.2*(mid-.5))*(1.-face*.6);col=mix(col,vec3(.34,.30,.225)*(.55+1.5*grit),beach);
float cold=smoothstep(snowAt-26.,snowAt+30.,vAt.y+70.*(A-.2)+26.*(B-.25)+16.*(mid-.5))*smoothstep(.50,.74,nW.y+.22*(g2.g-.15));col=mix(col,vec3(.80,.84,.90)*(.86+.5*g1.g),cold);
vec3 bump=vec3(g1.r-.18,0.,g1.b-.12)*1.5*nearby+vec3(g2.r-.18,0.,g2.b-.12)*.9;bump.xz+=(vec2(vn(q*9.3+.13)-vn(q*9.3-.13),vn(q.yx*9.3+4.13)-vn(q.yx*9.3+3.87)))*1.5*pebble*edge*nearby;nW=normalize(nW+bump*(1.-.6*cold));
rough=mix(.95,.70,cold);occ=1.-.10*edge*(1.-pebble)-.22*smoothstep(1.2,.1,vAt.y-level)*beach;
`
const skin=dress(new T.MeshStandardMaterial({color:0xffffff,roughness:.95}),{dry:true,key:'country',attr:'attribute vec4 roadAt;attribute vec2 across;',vary:'varying vec4 vRoadAt;varying vec3 vAcross;\n',vert:'vRoadAt=roadAt;vAcross=vec3(across.x,0.,across.y);',frag:GROUND,u:{tSoil:{value:soil},tRock:{value:cliff},level:sky.level,snowAt:Scenery.uni.snowAt}})
{const f=skin.onBeforeCompile;skin.onBeforeCompile=sh=>{f(sh);sh.fragmentShader='uniform sampler2D tSoil,tRock;uniform float level,snowAt;\n'+sh.fragmentShader}}
// nothing under the bridges and in the mountain
const gap=(s,d)=>{const q=Roads.at(home,s);return !!q&&!(q.open&&d>0)}
const read=Frost.kit.reader(shape),strip=(s,d)=>gap(s,d)?-1e9:read(round_(s),d)
const surf=()=>0,water=()=>0
// height of the ground at a place given by the road, for everything that is put there
const lie=(s,d)=>{d=place(s,d);const y=spot.y+shape(d,s),a=abs(d);return a>16?y+(Scenery.ground().at(spot.x,spot.z)-y)*step(16,36,a):y}
// ---- where the car cannot leave the road: in tunnels, on bridges and right before them, where the rails begin ----
const RAIL=22
const shut=s=>on&&!!(Roads.at(home,s,1.5)||Roads.at(home,s,RAIL)&&!Roads.at(home,s,RAIL).tunnel)
// over the edge: a gorge, deep water, or on top of a tunnel. There the car is put back on the road.
const lost=(s,d,y)=>{if(!on)return false;const q=Roads.at(home,s,2.5),a=abs(d);return !!q&&a>5.4&&(q.tunnel?a<34&&Roads.at(home,s,-1)&&!(q.open&&d>0):a<64)||y<level-1.1}
// what stands and holds at both ends of a bridge and around the mouth of a tunnel
function barriers(put){
 const turn=s=>-angle(s)
 for(const q of Roads.SPANS[home]){
  if(!q.tunnel){for(const [m0,dir] of [[q.from,-1],[q.to,1]])for(const r of [-1,1])for(let k=0;k<RAIL;k+=2){const s=m0+dir*(k+1),d=r*5.55,a=angle(s),y=max(-.05,shape(d,s)),pitch=Math.atan((height(s+1)-height(s-1))/2);put(0x77736b,p(s,d,.72+y),.14,.22,2.1,a,pitch);for(const h of [.625,.82])put(0xb1aaa2,p(s,d-r*.036,h+y),.171,.042,2.12,a,pitch);if(k%4===0)put(0x585563,p(s,d+r*.02,.36+y),.13,.80,.15,a);const o=p(s,d);Wild.house(o.x,o.z,.16,1.05,turn(s))}continue}
  for(const [m0,dir] of [[q.from,-1],[q.to,1]])for(const r of [-1,1]){if(q.open&&r>0)continue;for(let u=9;u<62;u+=3.4){const s=m0+dir*(.4+9*step(8,30,u)),o=p(s,r*u);Wild.solid(o.x,o.z,u<14?1.6:3,'stone')}}
  if(q.open)for(let s=q.from+1;s<q.to;s+=3){const o=p(s,7.1);Wild.house(o.x,o.z,.5,1.6,turn(s))}}}
// whole trees for the place around the car: the fir of these roads as crossed pictures, and a round tree with leaves
let fir=null,cross=null
function timber(k){
 if(k===3||!fir)return Verdure.timber(2)
 if(!cross){const P=[],N=[],U=[],I=[];[0,1.047,2.094].forEach((a,i)=>{for(const [x,y] of [[-1,0],[1,0],[1,1],[-1,1]]){P.push(cos(a)*x*.36,y+.03,sin(a)*x*.36);N.push(0,1,0);U.push(.5+x*.5,y)}const j=i*4;I.push(j,j+1,j+2,j,j+2,j+3)});cross=new T.BufferGeometry();cross.setAttribute('position',new T.Float32BufferAttribute(P,3));cross.setAttribute('normal',new T.Float32BufferAttribute(N,3));cross.setAttribute('uv',new T.Float32BufferAttribute(U,2));cross.setIndex(I)}
 return [[cross,...fir]]}
function*build(){yield*Frost.kit.snowfield(shape,skin,()=>[0,0],()=>0,(s,a,b)=>gap(s,(a+b)/2)||max(abs(a),abs(b))<5.25)}
return {posts,HW,CREST:[],want,plan,land,strip,skin,surf,water,lie,shape,shut,lost,barriers,build,wall,street,timber,set level(y){level=sky.level.value=y},get level(){return level},get on(){return on},set pine(m){fir=m}}
})()
