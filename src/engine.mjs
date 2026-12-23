// Turns recordings of a real engine into seamless loops at known revs, which the game pitches and blends as the revs change.
// node src/engine.mjs <porsche.wav> <m5.wav> [outDir]     (24 kHz mono WAV: ffmpeg -i in.m4a -ac 1 -ar 24000 out.wav)
// Each entry: name, file, start s, end s, a clear tone to follow there (Hz) and how many times per crank turn it sounds.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {load,mag} from './dsp.mjs';
const [,,porsche,m5,outDir]=process.argv,dir=path.dirname(fileURLToPath(import.meta.url)),out=outDir||path.join(dir,'blobs'),sr=24000,files={p:load(porsche),b:load(m5)};
const PARTS=[
 ['eng_p0','p',44.9,48.7,150,12],['eng_p7','p',449.4,451.1,153,5],['eng_p1','p',217.0,219.6,192,5],['eng_p2','p',198.2,200.25,149,3],['eng_p3','p',29.35,30.1,203,3],['eng_p4','p',30.2,30.95,258,3],['eng_p5','p',188.25,189.05,333,3],['eng_p6','p',189.3,190.08,392,3],
 ['eng_b0','b',17.0,20.2,78,4],['eng_b1','b',20.95,21.9,139,4],['eng_b2','b',22.0,23.0,185,4],['eng_b3','b',23.0,23.8,230,4],['eng_b4','b',23.98,24.55,144,2],['eng_b5','b',24.55,25.0,358,4]];
let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function ridge(x,t0,t1,f){const hop=.006,N=4096,T=[],F=[];for(let t=t0;t<=t1;t+=hop){const m=mag(x,Math.floor(t*sr),N);let k0=Math.floor(f*.95*N/sr),k1=Math.ceil(f*1.055*N/sr),b=k0;for(let k=k0;k<=k1;k++)if(m[k]>m[b])b=k;const d=(m[b+1]-m[b-1])/(2*(2*m[b]-m[b-1]-m[b+1])||1);let g=(b+Math.max(-.5,Math.min(.5,d)))*sr/N;f=f*.55+g*.45;T.push(t);F.push(g)}
 const S=F.map((_,i)=>{let a=0,w=0;for(let j=-9;j<=9;j++){const q=F[i+j];if(q){const e=10-Math.abs(j);a+=q*e;w+=e}}return a/w});return {T,F:S,hop}}
const lerp=(x,q)=>{const i=Math.floor(q),f=q-i,a=x[i-1]||0,b=x[i]||0,c=x[i+1]||0,d=x[i+2]||0;return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))};
const report=[];
for(const [name,file,t0,t1,f0,order] of PARTS){
 const x=files[file],{T,F,hop}=ridge(x,t0,t1,f0),mid=[...F].sort((a,b)=>a-b)[F.length>>1],root=mid*60/order;
 // 1. play the clip at a varying speed so its revs become constant
 const y=[];let t=t0;const turns=root/60/sr;while(t<t1-.01){y.push(lerp(x,t*sr));const i=(t-t0)/hop,k=Math.min(F.length-2,Math.floor(i)),f=F[k]+(F[k+1]-F[k])*(i-k);t+=turns*order/f}
 // 2. level it: a slow gain so the loop does not swell
 const win=Math.round(sr*.12),g=new Float32Array(y.length);let e=0;for(let i=0;i<y.length+win/2;i++){e+=(y[i]||0)**2-(y[i-win]||0)**2;const j=i-(win>>1);if(j>=0&&j<y.length)g[j]=Math.sqrt(Math.max(1e-9,e/win))}const avg=g.reduce((a,b)=>a+b,0)/g.length;const z=y.map((v,i)=>v*Math.min(2.2,avg/g[i]));
 // 3. stitch blocks of whole engine cycles in a shuffled order, each joined where the waveforms agree best
 const cyc=sr*120/root,fade=Math.round(Math.min(cyc,sr*.045)),blocks=Math.max(2,Math.round(sr*.16/cyc)),blk=Math.round(cyc*blocks),total=Math.round(1.7*sr/blk),L=[];let last=-1;const room=z.length-blk-fade*2-Math.ceil(cyc);
 const match=(tail,c)=>{let best=-1e9,bi=c;for(let d=0;d<cyc;d+=2){let s=0,q=0;for(let i=0;i<fade;i+=2){const v=z[Math.round(c)+d+i]||0;s+=v*tail[i];q+=v*v}s/=Math.sqrt(q+1e-9);if(s>best){best=s;bi=Math.round(c)+d}}return bi};
 let tail=null,first=0;
 for(let b=0;b<total;b++){let c;do c=rnd()*Math.max(1,room);while(room>blk&&Math.abs(c-last)<blk*.6);last=c;let i0=tail?match(tail,c):Math.round(c);if(!tail)first=i0;
  for(let i=0;i<blk;i++){let v=z[i0+i]||0;if(tail&&i<fade){const k=i/fade;v=v*Math.sin(k*Math.PI/2)**2+tail[i]*Math.cos(k*Math.PI/2)**2}L.push(v)}
  tail=Array.from({length:fade},(_,i)=>z[i0+blk+i]||0)}
 // close the loop: shift the end so it runs into the beginning in phase
 let best=-1e9,cut=0;for(let d=0;d<cyc;d++){let s=0,q=0;for(let i=0;i<fade;i++){const v=L[L.length-fade-d+i];s+=v*L[i];q+=v*v}s/=Math.sqrt(q);if(s>best){best=s;cut=d}}
 const n=L.length-fade-cut,R=new Float32Array(n);for(let i=0;i<n;i++)R[i]=L[i];for(let i=0;i<fade;i++){const k=i/fade;R[i]=L[i]*Math.sin(k*Math.PI/2)**2+L[n+i]*Math.cos(k*Math.PI/2)**2}
 // 4. same loudness for every loop (low bass counts for less, as it does to the ear), then a gentle limiter
 let lp=0,en=0,mean=0;for(const v of R)mean+=v/n;const hp=1-Math.exp(-2*Math.PI*130/sr);for(let i=0;i<n*2;i++){const v=R[i%n]-mean;lp+=hp*(v-lp);if(i>=n)en+=(v-lp)**2+.12*lp*lp}const gain=.155/Math.sqrt(en/n);let peak=0;for(let i=0;i<n;i++){const v=(R[i]-mean)*gain;R[i]=Math.tanh(v*1.05)*.95;peak=Math.max(peak,Math.abs(R[i]))}
 const pcm=Buffer.alloc(n*2);for(let i=0;i<n;i++)pcm.writeInt16LE(Math.round(Math.max(-1,Math.min(1,R[i]))*32767),i*2);fs.writeFileSync(path.join(out,name+'.b64'),pcm.toString('base64'));
 // the join must be no rougher than the rest of the wave
 let step=0;for(let i=1;i<n;i++)step+=Math.abs(R[i]-R[i-1])/n;const seam=Math.abs(R[0]-R[n-1])/step;
 const band=[0,0,0,0,0],edge=[150,400,1000,3000,12000];for(let c=4096;c<n-4096;c+=4096){const m=mag(R,c,8192);for(let k=1;k<4096;k++){const f=k*sr/8192;band[edge.findIndex(e=>f<e)]+=m[k]*m[k]}}const all=band.reduce((a,b)=>a+b);
 report.push(`${name} root ${Math.round(root)} rpm  tone ${F[0].toFixed(0)}->${F.at(-1).toFixed(0)} Hz  loop ${(n/sr).toFixed(2)} s  fit ${(best/Math.sqrt(L.slice(0,fade).reduce((a,v)=>a+v*v,0))).toFixed(2)}  seam ${seam.toFixed(1)}  peak ${peak.toFixed(2)}  dB by band ${band.map(b=>(10*Math.log10(b/all)).toFixed(0)).join(' ')}`)}
console.log(report.join('\n'));
