// ---- pictures, models, sounds and the film: inside the page (single file), or fetched when they are needed (website) ----
const Files=(()=>{
const web=/*@@WEB@@*/null // filled in by src/build.mjs --site: {name:[address, lighter version for phones]}
const films=/*@@FILMS@@*/null // the same for the intro film: {uhd, hevc, hd, sd}
const songs=/*@@SONGS@@*/null // and for the music of Free drive
const lite=!!web&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600
const kept={},pause=ms=>new Promise(r=>setTimeout(r,ms));let own={},stuck=0
const address=id=>web?web[id][lite&&web[id][1]?1:0]:'data:'+own[id][0]+';base64,'+own[id][1]
const trouble=k=>{stuck+=k;document.documentElement.classList.toggle('nonet',stuck>0)}
// A phone loses its connection now and then: keep trying instead of leaving something out
async function insist(job){for(let n=0;;n++)try{const got=await job();if(n)trouble(-1);return got}catch(e){if(!web)throw e;if(!n)trouble(1);await pause(Math.min(4000,400*2**n))}}
let busy=0 // how many of them are on their way
async function fetched(id){busy++;try{const r=await fetch(address(id));if(!r.ok)throw Error(id+' '+r.status);return new Uint8Array(await r.arrayBuffer())}finally{busy--}}
function decoded(id){const s=own[id][1];if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);const t=atob(s),d=new Uint8Array(t.length);for(let j=0;j<d.length;j++)d[j]=t.charCodeAt(j);return d}
const bytes=id=>kept[id]??=web?insist(()=>fetched(id)):Promise.resolve().then(()=>decoded(id))
const image=id=>kept[id]??=insist(()=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error(id));i.src=address(id)}))
// The intro film: in 4K where the machine plays that without effort and the line is quick, small on phones. It starts while the rest is still arriving.
// If it stands still or drops its pictures all the same, the next smaller one goes on from the same moment.
const has=k=>web?films?.[k]:own['film-'+k]
async function easy(type){try{const q=await navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="'+type+'"',width:3840,height:2160,bitrate:7e6,framerate:30}});return q.supported&&q.smooth&&(q.powerEfficient||!web)}catch{return false}}
// How fast the line really is, in Mbit/s: the first megabytes of the film itself, one second at most. (What the browser says about it is a guess on a first visit, often far too low.) The cars that arrive at the same time take their share, and are soon done.
async function pace(url){
 const stop=new AbortController();try{
  const r=await fetch(url,{headers:{Range:'bytes=0-2499999'},signal:stop.signal}),read=r.body.getReader(),t0=performance.now();if(!r.ok)return 7;let n=0,ms=0;const others=busy
  while(ms<1000){const q=await Promise.race([read.read(),pause(1000-ms).then(()=>null)]);ms=performance.now()-t0;if(!q||q.done)break;n+=q.value.length}
  return n*.008/Math.max(ms,20)*(1+(others+busy)/2)}catch{return 7}finally{stop.abort()}}
async function sizes(){
 if(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600||web&&navigator.connection?.saveData)return['sd']
 const list=[has('uhd')&&await easy('av01.0.12M.10')?'uhd':has('hevc')&&await easy('hvc1.2.4.L153.B0')?'hevc':'','hd','sd'].filter(k=>k&&has(k)),rate=web?await pace(films[list[0]]):99
 return list.filter(k=>k==='sd'||rate>=(k==='hd'?6:12))}
let rolling=null
const roll=v=>rolling??=sizes().then(list=>new Promise(ok=>{
 let at=0,wait=0,drawn=0,lost=0,rough=0
 const put=()=>{const k=list[at];drawn=lost=rough=0;v.dataset.size=k;v.src=web?films[k]:URL.createObjectURL(new Blob([decoded('film-'+k)],{type:'video/mp4'}));if(!web)delete own['film-'+k]}
 const smaller=()=>{clearTimeout(wait);wait=0;if(at>=list.length-1)return false;const t=v.currentTime,on=!v.paused&&!v.hidden;at++;put();v.addEventListener('loadedmetadata',()=>{if(t)v.currentTime=t;if(on)v.play().catch(()=>{})},{once:true});return true}
 v.addEventListener('error',e=>{if(smaller())e.stopImmediatePropagation();else ok()},true)
 v.addEventListener('waiting',()=>{if(!wait&&!v.paused)wait=setTimeout(()=>{wait=0;if(v.readyState<3&&!v.paused)smaller()},v.currentTime>.1?900:2500)})
 v.addEventListener('playing',()=>{clearTimeout(wait);wait=0})
 v.addEventListener('timeupdate',()=>{const q=v.getVideoPlaybackQuality?.(),n=q?.totalVideoFrames-drawn;if(!(n>=45)||!/uhd|hevc/.test(list[at]))return // every second and a half; one rough stretch, while the cars are unpacked, is no reason
  rough=q.droppedVideoFrames-lost>n*.35?rough+1:0;drawn+=n;lost=q.droppedVideoFrames;if(rough>1)smaller()})
 v.addEventListener('canplaythrough',ok);v.addEventListener('progress',()=>{if(v.buffered.length&&v.buffered.end(0)>4)ok()})
 if(matchMedia('(pointer:coarse)').matches)v.addEventListener('loadedmetadata',()=>setTimeout(ok,1200)) // iPhones read no further until the film is played
 v.preload='auto';put()}))
// A song plays while it is still arriving
function song(k){if(web)return songs[k];const id='song-'+k,url=URL.createObjectURL(new Blob([decoded(id)],{type:own[id][0]}));delete own[id];return url}
return{web:!!web,roll,song,lite,address,bytes,image,give(o){own=o},drop(id){delete kept[id];if(own[id])delete own[id]}}
})()
// The website asks for the film and the cars at once, while the rest of the page is still being read. (Phones: only inside the game's frame.)
if(Files.web&&(parent!==window||!matchMedia('(pointer:coarse), (hover:none) and (any-pointer:coarse)').matches||location.hash==='#plain')){let film=true;try{film=!localStorage.driveXPilot||new Date(JSON.parse(localStorage.driveXSave||'{}').film||0).toDateString()!==new Date().toDateString()}catch{}Files.early=film;for(const id of ['car0','car1','shade0','shade1'])Files.bytes(id)}
