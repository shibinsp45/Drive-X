// ---- standings: every driver's place, time, gap and best lap ----
const DIFFICULTY=['Beginner','Easy','Medium','Hard'],PLACE=['','1st','2nd','3rd','4th']
let myMarks=[]
// Note the time at every 20 m of progress, so a gap is real seconds rather than a guess from distance.
function noteProgress(list,d,now){let k=Math.floor(Math.max(0,d)/20);while(list.length<=k)list.push(now)}
function racers(done=false){
 if(Rally.on)return Rally.order(done)
 const all=racers.list(done)
 all.sort((a,b)=>a.finished&&b.finished?a.finish-b.finish:a.finished?-1:b.finished?1:b.d-a.d)
 const lead=all[0]
 all.forEach((r,i)=>{
  r.place=i+1;let k=Math.min(r.marks.length,lead.marks.length)-1
  r.gap=!i?0:r.finished&&lead.finished?r.finish-lead.finish:k>=0?Math.max(0,r.marks[k]-lead.marks[k]):0
  r.best=r.laps.length?Math.min(...r.laps):0})
 return all}
racers.list=done=>{
 const all=rivals.map(a=>({name:a.name,color:'#'+a.color.toString(16).padStart(6,'0'),car:cars[a.model].name,d:a.d,finished:a.finished,finish:a.finish,laps:a.laps,marks:a.marks}))
 all.push({me:true,name:playerName||'You',color:'#daff39',car:cars[choice].name,d:s,finished:done,finish:t,laps:lapTimes,marks:myMarks})
 return all}
// When you cross the line, run the remaining cars on to the flag so the table holds their true finishing times.
function finalOrder(){
 const now=t,saved=rivals.map(a=>({...a,laps:[...a.laps],marks:[...a.marks]}))
 human.finished=true
 for(let n=0;n<30000&&rivals.some(a=>!a.finished);n++){opponents(.016);t+=.016}
 t=now;const order=racers(true)
 rivals.forEach((a,i)=>Object.assign(a,saved[i]));human.finished=false
 return order}
const plain=str=>String(str).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
function boardHTML(order,done){
 return '<table><thead><tr><th>POS</th><th>DRIVER</th><th>'+(done?'TIME':'PROGRESS')+'</th><th>GAP</th>'+(circuit?'<th>BEST LAP</th>':'')+'</tr></thead><tbody>'+order.map(r=>
  '<tr class="p'+r.place+(r.me?' me':'')+'"><td>'+PLACE[r.place]+'</td><td><i style="background:'+r.color+'"></i><b>'+plain(r.name)+'</b><small>'+plain(r.car)+'</small></td><td>'+
  (r.finished?fmt(r.finish):done?'DNF':Math.round(100*clamp(r.d/(L*lapCount),0,1))+'%')+'</td><td>'+(r.place===1?'LEADER':'+'+r.gap.toFixed(2))+'</td>'+(circuit?'<td>'+(r.best?fmt(r.best):'–')+'</td>':'')+'</tr>').join('')+'</tbody></table>'}
let standingsAt=0
function liveStandings(){
 const box=$('standings');box.hidden=!raceMode||garage||Rally.on
 if(box.hidden)return
 const now=performance.now();if(now-standingsAt<180)return
 standingsAt=now
 const html=racers().map(r=>'<li'+(r.me?' class=me':'')+'><span>'+PLACE[r.place]+'</span><i style="background:'+r.color+'"></i><b>'+plain(r.name)+'</b><em>'+(r.finished?fmt(r.finish):r.place===1?(Rally.on&&!r.me?'BEST':fmt(t)):'+'+r.gap.toFixed(1)+'s')+'</em></li>').join('')
 if(box.innerHTML!==html)box.innerHTML=html}
