// Optional V3 host layer. V3 gives us camera-space c, time t, words and level.
// A scene may also call moHost directly within its own camera transform.
function moHost(x=800,y=845,scale=.93,options={}){
 const automatic=options.speaking!==false&&options.speech===undefined
 const speech=automatic?{words,level,fps:30,speaker:options.speaker??'B'}:options.speech
 return MO.draw(c,t,{...options,x,y,scale,speech})
}
function moOverlays(list){
 for(const event of list){
   if(t<event.start||t>=event.end)continue
   const {start,end,x,y,scale,fade=0,track=[],...o}=event
   const k=fade?Math.min(1,(t-start)/fade,(end-t)/fade):1
   c.save()
   try{
     c.globalAlpha*=k
     const local=t-start
     const speech=o.speaking===false?null:{words,level,fps:30,speaker:o.speaker??'B',offset:-start}
     MO.draw(c,local,{x:x??800,y:y??845,scale:scale??.93,...o,speech,track})
   }finally{c.restore()}
 }
}
