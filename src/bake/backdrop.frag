#version 300 es
// Offline renderer for the Drive X panoramas: eroded mountains, forest, snow, volumetric clouds, atmosphere.
precision highp float;
precision highp int;
out vec4 frag;
uniform sampler2D hmap;
uniform vec2 full, tileOrigin;
uniform vec3 sunDir, sunCol, skyTop, skyMid, skyLow, hazeCol, hazeSun, cloudShade, eye;
uniform float cover, cloudSeed, hazeLen, snowLine, treeLine, exposure, dusk, cirrus, mist, spin;
const float SIZE = 26000., PI = 3.14159265;

uint uh(uvec3 p){p=p*uvec3(1664525u,1013904223u,374761393u)+uvec3(668265263u,2246822519u,3266489917u);p.x+=p.y*p.z;p.y+=p.z*p.x;p.z+=p.x*p.y;p^=p>>16;p.x+=p.y*p.z;return p.x^(p.x>>15);}
float h3(ivec3 p){return float(uh(uvec3(p+32768))&0xffffffu)/16777215.;}
float n3(vec3 x){ivec3 i=ivec3(floor(x));vec3 f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h3(i),h3(i+ivec3(1,0,0)),f.x),mix(h3(i+ivec3(0,1,0)),h3(i+ivec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+ivec3(0,0,1)),h3(i+ivec3(1,0,1)),f.x),mix(h3(i+ivec3(0,1,1)),h3(i+ivec3(1,1,1)),f.x),f.y),f.z);}
float n2(vec2 p){return n3(vec3(p,7.5));}
float fbm3(vec3 p,int o){float s=0.,a=.5;for(int i=0;i<o;i++){s+=a*n3(p);p=p*2.02+vec3(13.1,7.7,3.3);a*=.5;}return s;}
float fbm2(vec2 p,int o){float s=0.,a=.5;for(int i=0;i<o;i++){s+=a*n2(p);p=mat2(1.62,1.2,-1.2,1.62)*p+vec2(3.1,9.2);a*=.5;}return s;}

// smooth (quadratic B-spline) height lookup, so the 25 m grid never shows as facets
float grid(vec2 xz){vec2 uv=(xz/SIZE+.5)*1024.;vec2 i=floor(uv),f=uv-i;vec2 a=.5*(1.-f)*(1.-f),c=.5*f*f,b=1.-a-c;
 vec2 g0=a+b,o0=(i-.5+b/g0),o1=i+1.5;
 float r0=mix(textureLod(hmap,vec2(o1.x,o0.y)/1024.,0.).r,textureLod(hmap,o0/1024.,0.).r,g0.x);
 float r1=mix(textureLod(hmap,o1/1024.,0.).r,textureLod(hmap,vec2(o0.x,o1.y)/1024.,0.).r,g0.x);
 return mix(r1,r0,g0.y);}
float ridge(vec2 p,int o){float s=0.,a=.5,w=1.;for(int i=0;i<o;i++){float n=1.-abs(2.*n2(p)-1.);n*=n;s+=a*n*w;w=clamp(n*1.6,0.,1.);p=mat2(1.6,1.2,-1.2,1.6)*p+4.7;a*=.5;}return s;}
float coarse(vec2 p){return grid(p);}
float terrain(vec2 p,int o){float h=grid(p);float k=smoothstep(4.,260.,h);
 float up=smoothstep(180.,1200.,h);return h-3.+k*(165.*(ridge(p/820.,o)-.36))+k*(18.+88.*up)*(ridge(p/205.+9.,max(1,o-1))-.36);}

vec3 atmosphere(vec3 d){
 float e=max(d.y,0.),m=max(dot(d,sunDir),0.);
 vec3 c=mix(skyLow,skyMid,1.-exp(-e*7.));c=mix(c,skyTop,1.-exp(-e*e*3.2-e*.55));
 vec2 a=normalize(d.xz+1e-5),b=normalize(sunDir.xz);float side=.5+.5*dot(a,b);
 c=mix(c,hazeSun,exp(-e*mix(7.,3.4,dusk))*pow(side,mix(5.,2.4,dusk))*mix(.45,.95,dusk));
 c+=sunCol*(.10*pow(m,9.)+.16*pow(m,60.)+.32*pow(m,700.));
 return c;}
vec3 disc(vec3 d){float m=dot(d,sunDir);return sunCol*(7.*smoothstep(.99990,.99997,m)+1.6*pow(max(m,0.),5200.));}

vec3 airlight(vec3 d){float s=max(dot(normalize(vec3(d.x,0.,d.z)),normalize(vec3(sunDir.x,0.,sunDir.z))),0.);
 return mix(hazeCol,hazeSun,pow(s,mix(6.,2.6,dusk))*mix(.5,.95,dusk));}

const float CB=1750.,CT=4300.;
float density(vec3 p,bool fine){
 float k=(p.y-CB)/(CT-CB);if(k<0.||k>1.)return 0.;
 vec3 q=p/2500.+vec3(cloudSeed,0.,cloudSeed*1.7);
 float base=fbm3(q*vec3(1.,1.35,1.),4),type=n3(vec3(p.xz/7800.,cloudSeed));
 float prof=smoothstep(0.,.08,k)*(1.-smoothstep(.22+.7*type,.40+.75*type,k));
 float d=base-(1.-cover)*.62-.12+.16*(type-.5)-.17*k;d=min(d,.3)*prof;
 if(d<=0.)return 0.;
 if(fine){float b=1.-abs(2.*fbm3(p/430.+cloudSeed,5)-1.);d-=.27*b*b*(1.-smoothstep(.02,.30,d));}
 return max(d,0.)*4.2;}
float hg(float c,float g){return (1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*c,1.5));}
vec4 clouds(vec3 ro,vec3 d,float tmax,float jit){
 if(d.y<.012)return vec4(0,0,0,1);
 float t0=(CB-ro.y)/d.y,t1=min(min((CT-ro.y)/d.y,tmax),62000.);if(t0>=t1)return vec4(0,0,0,1);
 float mu=dot(d,sunDir),ph=mix(hg(mu,.72),hg(mu,-.18),.45)*4.*PI;vec3 L=vec3(0);float T=1.;
 const int N=110;float dt=min((t1-t0)/float(N),420.),t=t0+dt*jit;
 for(int i=0;i<N&&t<t1&&T>.01;i++,t+=dt){
  vec3 p=ro+d*t;float s=density(p,true);if(s<=.002)continue;
  float od=0.,l=70.;vec3 q=p;for(int j=0;j<5;j++){q+=sunDir*l;od+=density(q,j<2)*l;l*=1.85;}
  float k=(p.y-CB)/(CT-CB),beer=max(exp(-od*.0075),.26*exp(-od*.0016)),powder=1.-.55*exp(-s*9.);
  vec3 lit=sunCol*beer*powder*(.34+.60*ph)+mix(cloudShade,skyMid*1.05+.05,smoothstep(0.,.75,k))*(.62+.38*k);
  float a=exp(-s*dt*.0068);float far=exp(-t/(hazeLen*2.3));vec3 c=mix(airlight(d),lit,far);
  L+=T*(1.-a)*c;T*=a;}
 return vec4(L,T);}

vec3 sky(vec3 ro,vec3 d,float jit){
 vec3 c=atmosphere(d);
 if(d.y>.02){vec2 p=(d.xz/(d.y+.09))*1.15+cloudSeed*3.;vec2 w=vec2(fbm2(p*.7,4),fbm2(p*.7+5.,4));
  float f=fbm2(vec2(p.x*.9+p.y*.35,p.y*3.1-p.x*.8)+w*2.1,6);f=smoothstep(.50,.86,f)*smoothstep(.42,.7,fbm2(p*.42+2.,3)+.1);
  float m=max(dot(d,sunDir),0.);c=mix(c,mix(vec3(.93,.95,1.),sunCol*.62,.35+.5*dusk)*(.86+.5*pow(m,6.)),f*cirrus*smoothstep(.02,.16,d.y));}
 c+=disc(d);return c;}

float march(vec3 ro,vec3 d,float t0,float tmax){float t=t0,pt=t0,ph=0.;
 for(int i=0;i<620;i++){vec3 p=ro+d*t;if(t>tmax||p.y>6000.&&d.y>0.)return -1.;
  float g=p.y-terrain(p.xz,t>7000.?3:5);
  if(g<t*.00016){float a=pt,b=t;for(int k=0;k<7;k++){float m=.5*(a+b);vec3 q=ro+d*m;if(q.y<terrain(q.xz,5))b=m;else a=m;}return b;}
  pt=t;ph=g;t+=clamp(g*.36,t*.0009+1.5,420.);}
 return -1.;}

vec3 shade(vec3 ro,vec3 d,float t){
 vec3 p=ro+d*t;float e=max(3.5,t*.00075);
 float hx=terrain(p.xz+vec2(e,0),7)-terrain(p.xz-vec2(e,0),7),hz=terrain(p.xz+vec2(0,e),7)-terrain(p.xz-vec2(0,e),7);
 vec3 n=normalize(vec3(-hx,2.*e,-hz));{float b=max(5.,t*.0011);float r0=ridge(p.xz/46.+p.y/70.,3),r1=ridge((p.xz+vec2(b,0))/46.+p.y/70.,3),r2=ridge((p.xz+vec2(0,b))/46.+p.y/70.,3);n=normalize(n-vec3(r1-r0,0.,r2-r0)*(6.5/b)*smoothstep(.97,.72,n.y));}
 float E=90.;vec3 N=normalize(vec3(coarse(p.xz-vec2(E,0))-coarse(p.xz+vec2(E,0)),2.*E,coarse(p.xz-vec2(0,E))-coarse(p.xz+vec2(0,E))));
 float big=fbm2(p.xz/900.,4),mid=fbm2(p.xz/130.,4),tiny=fbm2(p.xz/21.,4);
 // exposed rock with tilted strata
 float strata=fbm2(vec2((p.y+.24*p.x+.1*p.z)/34.,big*3.),3);
 float crag=ridge(p.xz/64.+p.y/90.,4);vec3 rock=mix(vec3(.060,.062,.068),vec3(.265,.250,.232),clamp(strata*.62+tiny*.30+(crag-.42)*.75,0.,1.));rock=mix(rock,vec3(.205,.160,.122),smoothstep(.5,.72,big)*.45);
 // grass and scree
 vec3 grass=mix(vec3(.074,.098,.036),vec3(.150,.152,.066),mid);grass=mix(grass,vec3(.27,.235,.13),smoothstep(treeLine-250.,treeLine+350.,p.y)*.7);
 float slope=n.y;vec3 c=mix(rock,grass,smoothstep(.70,.83,slope+.12*(mid-.5))*(1.-smoothstep(treeLine+280.,treeLine+720.,p.y+240.*(big-.5))));
 // conifer forest: clumped cover with individual crowns
 float cover2=smoothstep(.36,.50,big*.55+mid*.5+.06)*smoothstep(.50,.66,N.y+.10*(mid-.5))*(1.-smoothstep(treeLine-160.,treeLine+90.,p.y+260.*(mid-.5)))*smoothstep(3.,22.,p.y);
 vec2 cell=p.xz/11.;vec2 ci=floor(cell);float crown=1.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=ci+vec2(i,j);vec2 o=vec2(n2(g*7.13+.5),n2(g*3.71+9.5));crown=min(crown,length(cell-g-.15-.7*o));}
 vec3 tree=mix(vec3(.017,.032,.021),vec3(.048,.074,.037),n2(p.xz/47.))*(1.38-crown*1.0);tree=mix(tree,vec3(.092,.098,.040),smoothstep(.62,.8,n2(p.xz/210.+4.))*.45);
 c=mix(c,tree,cover2);vec3 nn=normalize(mix(n,mix(N,vec3(0,1,0),.35)+vec3(n2(p.xz/7.)-.5,0.,n2(p.xz/7.+31.)-.5)*.9,cover2*.8));
 // snow settles on ledges and gullies, thins on steep and sunny faces
 float s=smoothstep(snowLine-260.,snowLine+420.,p.y+430.*(mid-.5)+300.*(big-.5)-190.*max(dot(N,sunDir),0.));
 s*=smoothstep(.40,.62,slope+.16*(tiny-.5)+.10*smoothstep(snowLine,snowLine+1100.,p.y));
 c=mix(c,vec3(.80,.835,.89)*(.94+.12*tiny),s);nn=normalize(mix(nn,n,s));
 float dif=max(dot(nn,sunDir),0.);
 float sh=1.;if(dif>0.){float l=30.;for(int i=0;i<44;i++){vec3 q=p+n*9.+sunDir*l;float g=q.y-terrain(q.xz,3);sh=min(sh,.5+.5*g/(l*.021+3.));if(sh<=0.||q.y>5200.)break;l+=clamp(g*.6,22.,520.);}sh=smoothstep(0.,1.,clamp(sh,0.,1.));}
 float cs=1.-.62*smoothstep(.02,.35,density(vec3(p.xz+sunDir.xz/sunDir.y*2500.,2500.).xzy,false)*(1.-dusk*.6));
 float ao=clamp(.62+.0052*(p.y-.25*(coarse(p.xz+vec2(170,0))+coarse(p.xz-vec2(170,0))+coarse(p.xz+vec2(0,170))+coarse(p.xz-vec2(0,170)))),.34,1.);
 vec3 amb=(mix(skyMid,skyTop,.35)*(.62+.38*nn.y)+hazeCol*.16)*ao;
 vec3 bounce=sunCol*.055*max(dot(nn,normalize(vec3(-sunDir.x,.25,-sunDir.z))),0.)*ao;
 vec3 lit=c*(sunCol*2.35*dif*sh*cs+amb*.86+bounce*2.);
 // aerial perspective: denser low down, warm toward the sun
 float hm=max(0.,.5*(ro.y+p.y)),od=t/hazeLen*(.30+.95*exp(-hm/850.));
 float f=1.-exp(-od);lit=mix(lit,airlight(d),f);
 float m1=mist*(1.-exp(-t/5200.))*exp(-max(p.y-20.,0.)/(150.+190.*big))*(.45+.9*fbm2(p.xz/1500.+cloudSeed,4));
 return mix(lit,airlight(d)*1.03+.02,clamp(m1,0.,.93));}

vec3 trace(vec3 d0,float jit){
 // two bounces at most: the direct view, or the lake and then whatever it mirrors
 vec3 ro=eye,d=d0,wet=vec3(0);float keep=1.,tw=0.;bool lake=false;vec3 c=vec3(0);
 for(int b=0;b<2;b++){
  float t=march(ro,d,b==0?250.:60.,19000.);bool land=t>0.&&(ro+d*t).y>.6;
  if(!land&&b==0&&d.y<0.){tw=-ro.y/d.y;lake=true;d=normalize(vec3(d.x,abs(d.y)+.0035+.006*jit,d.z));ro=ro+d0*tw;ro.y=.5;
   if(tw>17000.){c=atmosphere(d);break;}continue;}
  if(land)c=shade(ro,d,t);else if(lake)c=atmosphere(d);else c=sky(ro,d,jit);
  if(!lake){vec4 v=clouds(ro,d,t>0.?t:1e9,jit);c=c*v.a+v.rgb;}
  break;}
 if(lake){float f=.12+.88*pow(1.-max(d.y,0.),5.);c=mix(mix(vec3(.030,.085,.10),vec3(.05,.07,.10),dusk),c,f);c=mix(c,airlight(d0),1.-exp(-tw/(hazeLen*.8)));}
 return c;}

vec3 film(vec3 x){x*=exposure;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec2 px=gl_FragCoord.xy+tileOrigin;vec3 sum=vec3(0);
 for(int k=0;k<SAMPLES;k++){
  vec2 o=vec2(fract(.5+float(k)*.754877),fract(.5+float(k)*.569840));vec2 uv=(px-.5+o)/full;
  float az=(uv.x-.5)*2.*PI+spin,e=((exp(uv.y*log(3.))-1.)*.5*96.-6.)*PI/180.;
  vec3 d=vec3(sin(az)*cos(e),sin(e),-cos(az)*cos(e));
  float jit=fract(52.9829189*fract(dot(px+float(k)*5.588,vec2(.06711056,.00583715))));
  sum+=film(trace(d,jit));}
 vec3 c=sum/float(SAMPLES);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.08);c=mix(c,c*c*(3.-2.*c),.28);c=max(c,0.);
 frag=vec4(pow(c,vec3(1./2.2)),1.);}
