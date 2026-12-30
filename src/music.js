// ---- music for Free drive: three songs that go round. One button (or M) goes on to the next song, and after the last one to silence. ----
const Music=(()=>{
const SONGS=[['nightwalk','nightWalk','airtone'],['spacebazooka','Space Bazooka','Kirkoid'],['silenceawait','Silence Await','cdk']]
let at=clamp(Save.get('song',0),0,SONGS.length),el=null,level=null // at = number of the song; one past the last: off
const urls={},now=()=>SONGS[at],want=()=>roam&&!!now()
function make(){
 if(el||!audio)return
 el=new Audio();el.preload='auto';level=audio.createGain();level.gain.value=.62
 audio.createMediaElementSource(el).connect(level).connect(audio.destination)
 el.onended=()=>{at=(at+1)%SONGS.length;Save.set('song',at);load();play();show()}}
function load(){const q=now();if(!el||!q)return;const url=urls[q[0]]??=Files.song(q[0]);if(el.dataset.song!==q[0]){el.dataset.song=q[0];el.src=url}}
// A phone starts a song only from a tap. If it says no, the next touch of the screen starts it.
function play(){if(!el||!want()||state!==1)return;el.play().catch(e=>{if(e.name==='NotAllowedError')addEventListener('pointerup',play,{once:true})})}
// Called from the tap that starts the drive, while the road is still on its way
// (early: the player still walks to the car; the song is only made ready, so that it may start without another tap)
function wake(early){if(+$('mode').value!==3)return;make();load();if(el&&now())el.play().then(()=>{if(early&&garage)el.pause()}).catch(()=>{})}
const hush=()=>el?.pause()
function next(){at=(at+1)%(SONGS.length+1);Save.set('song',at);if(now()){make();load();play()}else hush();show()}
function show(){
 const q=now(),b=$('song');b.hidden=!roam;$('playing').hidden=!roam
 b.innerHTML=(TOUCH?'':'M · ')+'♪ <span>'+(q?q[1]:'Off')+'</span>';b.title=q?q[1]+' by '+q[2]+'. Next song (M)':'Music is off. Turn it on (M)'
 b.setAttribute('aria-label',q?'Music: '+q[1]+' by '+q[2]+'. Next song':'Music is off. Turn it on')
 $('playing').textContent=q?'♪ '+q[1]+' by '+q[2]+' · CC BY 3.0':'♪ Music is off'}
// The engine steps back while a song plays
return {wake,play,hush,next,show,get soft(){return want()&&el&&!el.paused?.45:1},get on(){return !!el&&!el.paused},get song(){return now()?.[1]||''}}
})()
