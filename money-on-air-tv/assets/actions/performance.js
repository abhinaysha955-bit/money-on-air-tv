// Character, prop and camera controls shared by the action library.
const PerformanceArt=(()=>{
 function speak(){
   return MOVoice.sample(performanceSec,{words,level,fps:30,speaker:currentTake.speaker})
 }
 function mouth(v){
   const opening=v.open,h=2.7+15.9*opening,w=10+v.wide*9-4*v.round+2*opening
   if(v.shape==='MBP'){line(-10,0,10,0,ink,4);return}
   if(opening<.028)return
   o(0,0,w,h,ink,ink,1.6)
   c.save()
   c.beginPath();c.ellipse(0,0,w-.65,h-.5,0,0,TAU);c.clip()
   if(v.teeth>.06)box(-w,-h,2*w,1.7+h*v.teeth*.68,'#fff9e8',1.5)
   if(h>5)o(0,h*.92,w*.86,h*(.39+.25*v.tongue),'#f77f6a')
   c.restore()
 }
 // Involuntary blink with a fast downstroke and a slower recovery.
 function lids(who,awake){
   if(awake)return 0
   const phase=((t+who*1.26+.69)%2.77+2.77)%2.77
   return E(0,.048,phase)-E(.061,.156,phase)
 }
 function reaction(mark,strength=1){
   const age=t-mark
   return {eyes:strength*(E(-.13,-.035,age)-E(.11,.35,age)),
           brow:strength*(E(-.035,.09,age)-E(.21,.42,age)),
           weight:strength*(hop(mark+.04,.26)-.32*hop(mark+.30,.19))}
 }
 // Thin paper bends progressively away from the moving grip. The face-on strips
 // share their clipped edges. Mirror the bend in the paper's contact shadow.
 let sheetArt
 function slip(p,mark,bend,shadeStrength){
   if(!sheetArt)sheetArt=buf(640,828)
   const prev=c
   c=sheetArt.getContext('2d')
   c.setTransform(2.4,0,0,2.4,311,392);c.clearRect(-130,-164,268,346)
   c.lineJoin='round';c.lineCap='round'
   receipt(0,0,1,0,mark)
   c=prev
   g(p.x,p.y,p.z,()=>{
     c.save()
     c.shadowColor='rgba(66,23,12,'+(.16*shadeStrength)+')'
     c.shadowOffsetX=10*D*shadeStrength;c.shadowOffsetY=15*D*shadeStrength;c.shadowBlur=16*D
     box(-117,-155,232,310,'#734f3616',5);c.restore()
     // A fixed grip row prevents the sheet slipping through the thumb.
     const strips=36,dh=sheetArt.height/strips
     for(let i=0;i<strips;i++){
       const v=i/strips,y=dh*i/2.4-392/2.4
       const dx=bend*(.704-v)*abs(.704-v)*sin(3.7+v*5)
       c.drawImage(sheetArt,0,i*dh,640,dh,-311/2.4+dx,y,640/2.4,dh/2.4+.28)
     }
     if(abs(bend)>.2)alpha(min(1,abs(bend)/22),()=>box(-117,-149,234,304,grad(-149,155,'#ffda9b00','#dda26d30','#fff8dc00','#ba712a1a'),3))
   },p.angle)
 }
 function cast(x,y,r,w,u){
    g(x,y,1,()=>{
      const fade=c.createRadialGradient(0,0,0,0,0,r)
      fade.addColorStop(0,'rgba(47,15,23,'+u+')');fade.addColorStop(1,'rgba(47,15,23,0)')
      o(0,0,r,r,fade)
    },0,w/r)
 }
 function traceOval(x,y,rx,ry,p,color){
   if(p<=0)return
   c.beginPath()
   for(let j=0;j<=64;j++){
     const a=-1.81+6.63*p*j/64,xx=rx*cos(a),yy=ry*sin(a)-.065*xx+2.5*sin(3*a)
     if(!j)c.moveTo(x+xx,y+yy);else c.lineTo(x+xx,y+yy)
   }
   c.strokeStyle=color;c.lineWidth=5;c.stroke()
 }
 function signal(x,y,r,amount){
   if(amount<=0)return
   alpha(amount,()=>{
     const l=c.createRadialGradient(x,y,1,x,y,r)
     l.addColorStop(0,'#fffad5');l.addColorStop(.18,'#ffba27cc');l.addColorStop(1,'#ff871200')
     o(x,y,r,r,l);o(x,y,r*.16,r*.10,'#fffcd8')
   })
 }
 return {speak,mouth,lids,reaction,slip,cast,traceOval,signal}
})()
