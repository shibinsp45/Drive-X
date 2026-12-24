// ---- pictures, models, sounds and the film: inside the page (single file), or fetched when they are needed (website) ----
const Files=(()=>{
const web=/*@@WEB@@*/null // filled in by src/build.mjs --site: {name:[address, lighter version for phones]}
const films=/*@@FILMS@@*/null // the same for the intro film: {uhd, hevc, hd, sd}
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
// The intro film: in 4K where the machine plays that without effort and the line is quick, small on phones. It starts while the rest is still arriving.
// If it stands still or drops its pictures all the same, the next smaller one goes on from the same moment.
const has=k=>web?films?.[k]:own['film-'+k]
async function easy(type){try{const q=await navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="'+type+'"',width:3840,height:2160,bitrate:7e6,framerate:30}});return q.supported&&q.smooth&&(q.powerEfficient||!web)}catch{return false}}
async function sizes(){
 const line=web&&navigator.connection||{},small=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600,slow=line.saveData||/2g|3g/.test(line.effectiveType||'')||line.downlink<3,list=[]
 if(!small&&!slow){if(!(line.downlink<9)){if(has('uhd')&&await easy('av01.0.12M.10'))list.push('uhd');else if(has('hevc')&&await easy('hvc1.2.4.L153.B0'))list.push('hevc')}list.push('hd')}
 return [...list,'sd'].filter(has)}
let rolling=null
const roll=v=>rolling??=sizes().then(list=>new Promise(ok=>{
 let at=0,wait=0
 const put=()=>{const k=list[at];v.dataset.size=k;v.src=web?films[k]:URL.createObjectURL(new Blob([decoded('film-'+k)],{type:'video/mp4'}));if(!web)delete own['film-'+k]}
 const smaller=()=>{clearTimeout(wait);wait=0;if(at>=list.length-1)return false;const t=v.currentTime,on=!v.paused&&!v.hidden;at++;put();v.addEventListener('loadedmetadata',()=>{if(t)v.currentTime=t;if(on)v.play().catch(()=>{})},{once:true});return true}
 v.addEventListener('error',e=>{if(smaller())e.stopImmediatePropagation();else ok()},true)
 v.addEventListener('waiting',()=>{if(!wait&&!v.paused)wait=setTimeout(()=>{wait=0;if(v.readyState<3&&!v.paused)smaller()},v.currentTime>.1?900:2500)})
 v.addEventListener('playing',()=>{clearTimeout(wait);wait=0})
 v.addEventListener('timeupdate',()=>{const q=v.getVideoPlaybackQuality?.();if(q&&/uhd|hevc/.test(list[at])&&q.totalVideoFrames>50&&q.droppedVideoFrames>q.totalVideoFrames*.35)smaller()})
 v.addEventListener('canplaythrough',ok);v.addEventListener('progress',()=>{if(v.buffered.length&&v.buffered.end(0)>4)ok()})
 if(matchMedia('(pointer:coarse)').matches)v.addEventListener('loadedmetadata',()=>setTimeout(ok,1200)) // iPhones read no further until the film is played
 v.preload='auto';put()}))
return{web:!!web,roll,lite,address,bytes,image,give(o){own=o},drop(id){delete kept[id];if(own[id])delete own[id]}}
})()
// The website asks for the film and the cars at once, while the rest of the page is still being read. (Phones: only inside the game's frame.)
if(Files.web&&(parent!==window||!matchMedia('(pointer:coarse), (hover:none) and (any-pointer:coarse)').matches||location.hash==='#plain')){let film=true;try{film=!localStorage.driveXPilot||Date.now()-(JSON.parse(localStorage.driveXSave||'{}').film||0)>6048e5}catch{}Files.early=film;for(const id of ['car0','car1','shade0','shade1'])Files.bytes(id)}
