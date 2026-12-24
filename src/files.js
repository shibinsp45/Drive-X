// ---- pictures, models, sounds and the film: inside the page (single file), or fetched when they are needed (website) ----
const Files=(()=>{
const web=/*@@WEB@@*/null // filled in by src/build.mjs --site: {name:[address, lighter version for phones]}
const lite=!!web&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600
const kept={},pause=ms=>new Promise(r=>setTimeout(r,ms));let own={},stuck=0
const address=id=>web?web[id][lite&&web[id][1]?1:0]:'data:'+own[id][0]+';base64,'+own[id][1]
const trouble=k=>{stuck+=k;document.documentElement.classList.toggle('nonet',stuck>0)}
// A phone loses its connection now and then: keep trying instead of leaving something out
async function insist(job){for(let n=0;;n++)try{const got=await job();if(n)trouble(-1);return got}catch(e){if(!web)throw e;if(!n)trouble(1);await pause(Math.min(4000,400*2**n))}}
async function fetched(id){const r=await fetch(address(id));if(!r.ok)throw Error(id+' '+r.status);return new Uint8Array(await r.arrayBuffer())}
function decoded(id){const s=own[id][1];if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const t=atob(s),d=new Uint8Array(t.length);for(let j=0;j<d.length;j++)d[j]=t.charCodeAt(j);return d}
const bytes=id=>kept[id]??=web?insist(()=>fetched(id)):Promise.resolve().then(()=>decoded(id))
const image=id=>kept[id]??=insist(()=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error(id));i.src=address(id)}))
return{web:!!web,lite,address,bytes,image,give(o){own=o},drop(id){delete kept[id];if(own[id])delete own[id]}}
})()
// The website asks for the film and the cars at once, while the rest of the page is still being read. (Phones: only inside the game's frame.)
if(Files.web&&(parent!==window||!matchMedia('(pointer:coarse), (hover:none) and (any-pointer:coarse)').matches||location.hash==='#plain')){let film=true;try{film=!localStorage.driveXPilot||Date.now()-(JSON.parse(localStorage.driveXSave||'{}').film||0)>6048e5}catch{}for(const id of [...film?['003']:[],'car0','car1','shade0','shade1'])Files.bytes(id)}
