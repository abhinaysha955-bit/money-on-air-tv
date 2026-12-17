// Each scene draws in its authored time. The voice, transitions, and camera constraints
// stay on the real chapter clock. Both sides of a transition can therefore be retimed.
let currentTake=null, performanceSec=0
function sourceTime(track,now){
 const points=track.clock
 let j=1
 while(j<points.length-1&&points[j][1]<now)j++
 const [r,a]=points[j-1],[s,b]=points[j]
 if(r===a&&s===b)return now
 return L(r,s,(now-a)/(b-a))
}
const scenes={}
episode.tracks.forEach((track,index)=>{
 const paint=actions[track.draw]
 if(!paint)throw Error('Missing animation for '+track.action)
 scenes['take'+index]=()=>{
   const prior=currentTake,ts=t
   currentTake=track
   t=sourceTime(track,performanceSec)
   try{paint()}finally{currentTake=prior;t=ts}
 }
})
