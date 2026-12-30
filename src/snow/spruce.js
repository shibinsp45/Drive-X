// The spruces of the snow stage: [height, how wide]. src/snow/trees.mjs takes their pictures for the distance, the game builds the near ones from the same recipe.
const SPRUCE=[[11,.25],[15.5,.185],[7.5,.29],[13,.225],[17,.165],[9,.215]]
// The picture they share: four branches in the lower 3/5, six whole trees in the upper 2/5
function spruce(kind){
 let q=(kind+1)*7919+13;const r=()=>(q=q*16807%2147483647)/2147483647,[H,slim]=SPRUCE[kind],pos=[],nor=[],uv=[],ix=[],n=Math.round(58+H*5.4),{sin,cos}=Math;for(let i=0;i<5;i++)r()
 for(let i=0;i<n;i++){
  const f=.07+.93*(i/n)**.92,y=f*H*.985,L=(slim*H*(1-f)**.92+.10+.22*(1-f))*(.62+.62*r()),az=i*2.39996+.5*r(),up=-.10+.85*f**2.2+.12*(r()-.5),droop=(.62-.40*f)*(.8+.4*r()),W=(L*.80+.05)*1.28,k=Math.floor(r()*4),ca=cos(az),sa=sin(az)
  for(let t=0;t<2;t++){
   const base=pos.length/3,roll=t?1.15*(r()<.5?1:-1):.15*(r()-.5),l=t?L*.86:L
   for(let a=0;a<=3;a++){const u=a/3,d=u*l,h=y+d*up*(1-.35*u)-droop*l*u*u*.62;for(let b=-1;b<=1;b++){const w=b*W*.5,wx=w*cos(roll),wy=w*sin(roll)-Math.abs(b)*W*.16;pos.push(ca*d-sa*wx,h+wy,sa*d+ca*wx);const nx=ca*.45-sa*b*.35,nz=sa*.45+ca*b*.35,m=Math.hypot(nx,.8,nz);nor.push(nx/m,.8/m,nz/m);uv.push((k+.5+b*.49)/4,(u*.985+.008)*.6)}}
   for(let a=0;a<3;a++)for(let b=0;b<2;b++){const c=base+a*3+b;ix.push(c,c+1,c+3,c+1,c+4,c+3)}}}
 return {pos,nor,uv,ix,H,wide:.66*H}}
