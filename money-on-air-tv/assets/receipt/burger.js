// The Dollar Burger. One complete minute in the original Two Receipts world.
const steel='#d0d5cc',paperWhite='#fff7e6'
function coin(x,y,z,phase=0,text=(episode.cost.min-episode.cost.sale)+'¢'){
 let s=cos(phase)
 g(x,y,z,()=>{
  let a=max(.03,abs(s))
  g(3*sin(phase),6,1,()=>o(0,0,71*a+abs(sin(phase))*7,70,'#7c7f8c',ink,5))
  g(0,0,a,()=>{
   o(0,0,70,70,grad(-69,69,'#fffceb','#b6c3d1','#fef5e4'),ink,5)
   o(0,0,57,57,'#e4ebee','#687481',3)
   for(let i=0;i<40;i++)g(0,0,1,()=>line(61,0,64,0,'#6f6e7f',1.7),TAU*i/40)
   cap(text,1,14,42,navy,104)
  },0,1)
 },-.16)
}
function roundTray(x,y,z){
 g(x,y,z,()=>{
 o(19,19,256,38,'#4b1c2680')
 box(-241,-32,482,52,'#8a2024',24,ink,5)
 box(-241,-37,482,32,'#f24c26',17,ink,5)
 line(-207,-24,210,-24,'#ffa455',5)
 },0,z)
}
function counterRoom(){
 plate('in',1.015,.5,.36,true);shade(808,434,290,1100,'#2916276e')
}
function till(){
 const loss=PerformanceArt.reaction(at('poor')), latch=Physical.rebound(2.68,.14)
 let open=E(2.32,2.73)+.042*latch,shrink=E(2.71,3.28),shock=speech('poor',.19,-.08),look=E(1.96,2.5),closer=speaker()
 const s=1.28-.28*E(.18,1.1)+.13*shrink+(closer-1)+.46*E(5.1,5.77)
 let atFace=E(5.1,5.77)
 let x= L(782,358,.85*(1-E(.18,1.1))) - 89*shrink+52*atFace;
 let y=450-60*(1-E(.18,1.1))-16*shrink-95*atFace
 camera(max(800/s,min(1600-800/s,x)),min(900-450/s,y),s,()=>{
   counterRoom()
   let hand=E(.3,.77)-E(1.08,1.55)
   let pose={down:.45+.43*shock,awake:t<4.83,surprise:shock*(1-atFace),jaw:E(4.03,4.23)-E(5.12,5.41),lift:hop(6.41,.44)+.47*loss.brow}
   let h=1.36+hop(6.56,.31)*.018
   actor(725,822,h,0,{look: .87-1.81*look+.98*atFace+.27*loss.eyes,emotion:t<3.8?'calm':'hmm',tilt:-.1+.22*look-.23*shock+.27*hop(5.81,.94),pose,headY:7*hop(4.18,.37)-9*shock,
    body:5*hop(1.74,.43)-7*loss.weight,talk:t>=5.5?talkLevel():0,
    right:[141+11*hand,-233-103*hand-12*hop(1.18,.6)],left:[-142,-229-31*open]})
   table(644)
   // The paper rises from behind the till. The motor stops before the drawer moves.
   let feed=E(0,.62)+.009*sin(97*t)*hop(0,.65)-.018*hop(.83,.13)
   g(340,471-173*feed,1,()=>receipt(0,0,.77,.045,0),-.1)
   register(340,494,1.14,money(episode.cost.sale))
   let drawerY=646+53*open
   PerformanceArt.cast(342,drawerY+63,256,21,.49)
   g(340,drawerY,1,()=>{
     box(-196,-90*open,392,86*open+20,'#241f34',10,ink,6)
     for(let i=0;i<5;i++)line(-172+86*i,-74*open,-172+86*i,9,'#8b7682',6)
     box(-209,4,418,61,grad(0,66,'#636775','#262136'),10,ink,5)
     box(-50,18,100,9,steel,5,ink,3)
   })
   for(let j=2;j>=0;j--){
    let f=at('sale')+[0,.37,.8][j],p=E(f-.33,f)
    if(!p)continue
    let X=[983,1198,1414][j]+642*(1-p),Y=646+4*hop(f,.2)
    PerformanceArt.cast(X,Y+6,168,24,.39);roundTray(X,Y,.50)
    meal(X,Y-19,.81,'burger',-.05*hop(f-.035,.31),{press:hop(f,.2)})
    if(t>f-.02 && t<f+.24)rays(X,Y-194,.68*hop(f-.02,.26),gold)
   }
   for(let i=0;i<3;i++){
    let a=at('poor',-.35+i*.27),u=R(a,a+.62)
    if(u>=1||open<.05)continue
    let dx=252+88*i+244*u,dy=drawerY-55-190*sin(u*PI)+330*u*u
    PerformanceArt.cast(dx,748,52+u*32,10,.29*(1-u));coin(dx,dy,open*(.47+u*.35),PI*3*u)
    if(u>.15&&u<.46)flash(dx+18,dy-25,.59*sin(PI*(u-.15)/.31))
   }
   if(shock>0&&atFace<.01)g(901,157,shock,()=>rays(0,0,1.45,ivory),.58)
 },800,450)
}
function foliage(drift=0){
 for(let i=0;i<17;i++){
  let x=((i*349+1980+sin(t*2+i)*57+drift)%1920+1920)%1920-160,y=(i*713+72*t+i%3*25*t)%1220-103
  if(x>180&&x<1390&&y<750)continue
  g(x,y,.55+i%4*.19,()=>{
    path('M0 9L-19 2L-12 -1L-14 -12L-6 -7L0 -22L5 -7L14 -14L11 -2L18 1Z',i%3?'#e3581e':'#ffb836','#723225',1.2)
    line(0,-12,0,14,'#762519',1.7)
  },i+t*2,.63+.34*sin(t*3+i))
 }
}
function driver(x,y,z,wheel,v,look,tilt,smile='calm',surprise=0){
 lunchCar(x,y,z,wheel,1,'#f4a529',smile,1,()=>{
   g(11+7*v,-226+2.5*sin(4*t)-6*v,.68,()=>face(1,smile,look,tilt,0,{surprise,jaw:surprise*.8,down:-v*.6,awake:surprise>0}))
 })
}
function exterior(){
 let p=speech('deal',.43,-.42),arrive=E(9.03,12.55),brake=hop(12.12,.51),zoomIn=E(12.53,13.46)
 hold(987,420,1+.52*zoomIn,()=>{
   plate('out',1,.5,.327)
   shade(740,387,230,1000,'#3b0f251c')
   let lift=1-p
   if(p>0)g(1106,751+lift*494,1,()=>{
    o(0,0,183,18,'#59253b56')
    sign(0,-309,1,1,0,-.045+.10*bounce(t-11.21))
   })
   driver(-389+880*arrive,816,.96,(-9+9*arrive),p,1-.44*p,-.08-.09*p+.075*brake,'calm',.54*E(11.63,11.81))
   foliage(30*t)
 })
}
function newspaper(){
 let dive=E(9.32,10.06),p=speech('year',.23),toss=1-E(7,7.56)
 const w=801,h=w*9/16,X=1009,Y=531
 let scale=L(1,1600/w,dive)
 // The picture is live inside the clipping. World time, including the car's movement, never resets.
 camera(L(800,X,dive),L(450,Y,dive),scale,()=>{
  box(-1500,-1000,4500,3300,grad(0,900,'#ac6648','#672f28'))
  for(let j=0;j<11;j++)line(0,93*j,1910,93*j-35,'#5123226b',4)
  g(800-145*toss,450+546*toss,1,()=>{
   c.translate(-800,-450)
   box(93,50,1451,863,'#391b2c70',4)
   box(73,32,1454,851,grad(26,884,'#f6e9c5','#fdf2d8','#e9d7b5'),4,ink,4)
   txt(episode.story.paper,800,186,144,'#322431','Georgia',1290)
   line(137,217,1460,217,ink,8);line(137,230,1460,230,ink,3)
   cap('FOOD & BUSINESS',356,313,29,red)
   txt(episode.story.headline[0],355,404,75,ink,'Georgia',440)
   txt(episode.story.headline[1],355,485,85,ink,'Georgia',410)
   for(let j=0;j<5;j++)line(147,535+20*j,550-(j*47%153),535+20*j,'#665044a1',7)
   if(p>0)g(355,724,p*1.01+.09*Physical.rebound(at('year',.18)),()=>{
     box(-185,-68,370,136,null,8,red,6);cap(episode.story.date,0,41,108,red,337)
   },-.089)
   box(X-w/2-9,Y-h/2-9,w+18,h+18,null,0,ink,3)
   const live=surface('press',exterior)
   c.save()
   if(dive<.99)c.filter='grayscale('+(1-dive)*.93+') sepia('+(1-dive)*.36+')'
   c.drawImage(live,X-w/2,Y-h/2,w,h);c.restore()
   for(let j=0;j<2;j++)line(613,792+18*j,1415-103*j,792+18*j,'#564b42a6',6)
  },(-.035-.16*toss)*(1-dive))
 },800,450)
}
// One handed slip turns into the evidence on the desk.
const endReceipt={x:329,y:428,z:1.73,angle:-.086}
function heldSlip(sec){
 let up=E(20.93,21.73,sec),d=E(22.15,22.77,sec)
 let angle=-.11+.27*(1-up)+.026*sin(sec*4)+.057*Physical.rebound(21.73,.25)
 let x=1018-279*up-33*d, y=743-411*up+38*d
 let v={x,y,z:.99,angle}
 return objectFlow.route(R(23.36,24.08,sec),v,endReceipt,105)
}
objectFlow.define('sale',heldSlip,p=>{
 if(t<24.08){
   const fly=R(23.36,24.08)
   const flex=18*hop(20.93,.82)-10*Physical.rebound(21.74,.27)+34*sin(fly*PI*2)*sin(fly*PI)
   PerformanceArt.slip(p,E(21.74,22.09),flex,1-fly)
 }else receipt(p.x,p.y,p.z,p.angle,1)
})
function heldPoint(p){
 let u=98*p.z,v=74*p.z
 return [p.x+u*cos(p.angle)-v*sin(p.angle),p.y+u*sin(p.angle)+v*cos(p.angle)]
}
function problem(){
 const pull=E(20.76,21.48),d=E(23.36,24.08),p=objectFlow.view('sale'),[gx,gy]=heldPoint(p)
 const flinch=PerformanceArt.reaction(at('danger'))
 let surprise=speech('danger',.16,-.04),gaze=E(21.43,21.77),b=1.34,hx=1083,hy=811
 let grip=1-E(23.43,23.64),look=-.93*gaze
 hold(1048,331,1.38-.38*pull+.10*E(22.78,23.29),()=>{
    counterRoom()
    actor(hx,hy,b,0,{emotion:surprise>.5?'hmm':'calm',look,tilt:-.1*gaze+.22*surprise,
      pose:{down:.81-.38*gaze,surprise:surprise*(1-E(22.52,22.77)),jaw:hop(22.12,.45),awake:true},headY:10*hop(22.09,.36)-7*flinch.weight,body:0,
      left:[L(-141,(gx-hx)/b,grip),L(-221,(gy-hy)/b,grip)],right:[139,-221]})
    table(665)
    meal(421,644,1.16,'burger')
    if(surprise>0)alpha(1-E(22.55,22.78),()=>rays(1217,135,1.4*surprise))
    if(d===0){
      clip(0,0,W,618,()=>{objectFlow.draw('sale');thumb(gx,gy,-1,p.angle,1.25)})
    }
    register(1127,491,1.12,money(episode.cost.sale))
 })
 if(d>0){
   alpha(E(23.38,23.95),()=>ledgerPaper())
   let z=1.1-.1*E(23.36,23.91)
   hold(1048,331,z,()=>{
     objectFlow.draw('sale')
     if(grip>.01)alpha(grip,()=>thumb(gx,gy,-1,p.angle,1.25))
   })
 }
}
const money=n=>'$'+(n/100).toFixed(2)
function ledgerPaper(){
 box(0,0,W,H,grad(0,900,'#f9eed8','#fffcf4','#f8efd9'))
 for(let x=-10;x<1650;x+=43)line(x,0,x,900,'#8ca4a93b',1.6)
 for(let y=12;y<940;y+=43)line(0,y,1600,y,'#8ca4a93b',1.6)
 line(90,0,90,900,'#bc594260',2)
 for(let j=0;j<12;j++)o(32,14+j*84,12,12,'#5e4c4b','#ccbda7',4)
}
function amountBar(x,y,cents,ratio,col,u,ticks=true){
 let w=cents*ratio
 box(x,y,w,65,'#a19b871d',11)
 if(u<=0)return
 clip(x-5,y-5,(w+10)*u,83,()=>{
    box(x,y+6,w,65,'#4626373b',11)
    box(x,y,w,65,col,11,ink,4)
    line(x+8,y+8,x+w-10,y+8,'#fffefa80',4)
    if(ticks)for(let j=1;j*10<cents;j++)line(x+j*10*ratio,y+3,x+j*10*ratio,y+62,'#ffffff70',3)
 })
}
function ledger(){
 let cfg=episode.cost,r=770/cfg.max,x=626,hi=x+cfg.min*r,lo=x+cfg.sale*r
 let isBack=t>30,lower=speech('low',.2,-.09),upper=speech('high',.18,-.07)
 let land=E(34.37,34.91),focus=E(32.99,33.62)
 ledgerPaper()
 hold(1221,414,1+.14*focus,()=>{
   objectFlow.draw('sale')
   let v=speech('estimate',.43,-.16)
   clip(x-52,40,967*v,170,()=>{
     paper(cfg.label,x+384,149,88,ink,900)
     strokeLine(x-4,177,x+788,166,v,red,7)
   })
   if(t>24.26){
    let u=E(24.26,24.61)
    alpha(u,()=>{cap('PRICE',x+77,272,38,teal);cap(money(cfg.sale),x+587,274,57,teal)})
    amountBar(x,303,cfg.sale,r,'#338883',E(24.41,24.92))
   }
   if(t>24.78){
    alpha(E(24.78,25.1),()=>cap('FULL COST',x+132,468,38,red))
    amountBar(x,501,cfg.min,r,'#dd5a38',E(24.96,26.26))
    if(lower)alpha(lower,()=>cap(money(cfg.min),x+451,467,54,ink,186))
    if(upper){
      alpha(upper,()=>{cap('–',x+560,464,41,ink);cap(money(cfg.max),x+672,467,54,ink,184)})
      let ext=(cfg.max-cfg.min)*r*upper
      box(hi-1,501,ext,65,'#f8b884',4,ink,3)
      for(let j=0;j<3;j++)line(hi+2,522+j*20,hi+ext-1,503+j*20,'#ae422c',3)
    }
   }
   if(isBack){
     if(focus>0){
       for(let j=0;j<2;j++){
          let base=j?hi:lo
          c.setLineDash([8,8]);strokeLine(base,567,base,626,focus,navy,3);c.setLineDash([])
       }
       strokeLine(lo,622,hi,622,focus,ink,5)
       line(lo,615,lo,631,ink,5);line(hi,615,hi,631,ink,5)
       alpha(focus,()=>{box(lo,504,(hi-lo)*focus,59,gold,3);strokeLine(lo,487,lo,576,focus,ink,3)})
     }
     if(t>33.68)alpha(E(33.68,34.05),()=>paper('At least',870,709,73,navy,330))
     if(t>=at('dime',-.05)){
       let q=E(at('dime',-.05),at('dime',.56)),pos=objectFlow.route(q,{x:1263,y:532,z:.21,angle:0},{x:1078,y:686,z:.91,angle:0},63)
       coin(pos.x,pos.y+16*bounce(t-34.95),pos.z,TAU*q)
       if(land>0)alpha(land,()=>{paper('short',1270,708,72,red);strokeLine(1186,729,1353,721,land,red,5)})
       PerformanceArt.traceOval(1078,686,87,81,E(35.03,35.65),'#b83025')
       if(t>34.86)flash(1121,625,hop(34.86,.44)*1.35)
     }
   }
 })
}
function ask(){
 const answer=E(28.28,28.56),u=speaker(),raise=E(29.12,29.53),s=1.63
 hold(539,316,u,()=>{
   counterRoom()
   let look=E(29,29.34),nod=hop(29.56,.34)
   actor(484,951,s,1,{talk:talkLevel(),body:0,look:.11+.8*look,
     pose:{down:.21*look,lift:hop(31.08,.63),surprise:.8*(1-look),awake:t<30.18},
     headY:12*nod,headX:17*look,tilt:-.13*answer+.25*look-.16*hop(31.01,.76),
     left:[-126,-204-87*answer+42*look],right:[139,-195-109*raise]})
   table(700)
   for(let i=0;i<3;i++){
     let k=E(at('every')-.25+.34*i,at('every')+.12+.34*i)
     if(k<=0)continue
     let a=-.12+.16*i-.52*(1-k)
     let X=L(763,871+i*175,k),Y=L(496,478-47*i,k)-104*sin(PI*k)
     receipt(X,Y,k, a,E(30.81,31.13))
   }
   if(t<29.42)alpha(1-E(29.04,29.42),()=>g(1035,346,answer,()=>paper('Wait…',0,0,145,white,548),-.08))
   if(t>30.83)g(1192,163,E(30.83,31.23),()=>{o(0,0,71,70,gold,ink,6);cap('?',0,38,107,ink)},.15)
 })
}
function combo(x,y,z,start,withDrink=true){
 let f=E(start,start+.31),b=E(start+.15,start+.47)
 g(x,y,z,()=>{
   roundTray(0,0,1.33)
   if(f>0)meal(-188,-36-422*(1-f)**2,.96,'fries',-.086+.075*bounce(t-start-.31),{rustle:j=>20*bounce(t-start-.31-.015*(j%3))})
   if(withDrink&&b>0)meal(198,-32-472*(1-b)**2,1,'drink',.022+.12*bounce(t-start-.47),{straw:.27*bounce(t-start-.47)})
   meal(0,-25,.96,'burger',.006,{press:.51*hop(start+.46,.21)})
 })
}
function order(){
 let p=E(35.84,36.65),check=E(37.25,37.74),q=speech('order',.41,.42)
 // Match the last large dime on the ledger. Reveal a whole tray around the same disc.
 let restX=1058,restY=724
 let z=L(.91*1.14/.43,1,p)
 camera(restX,restY,z,()=>{
   counterRoom()
   actor(516,819,1.31,0,{look:1,emotion:'hmm',tilt:-.12+.22*check,pose:{down:.74-.59*check,lift:check},right:[130,-220-79*check]})
   table(651)
   register(267,534,.91,money(episode.cost.sale))
   combo(1066,641,1.13,at('order',-.28))
   coin(restX-74*check,restY-12*check,.43,TAU*check)
   if(q>0)g(1085,226,q,()=>{o(0,0,82,82,gold,ink,5);cap('?',0,42,117,ink)},-.142)
 },L(1221+(1078-1221)*1.14,restX,p),L(414+(686-414)*1.14,restY,p))
}
function chapter(){
 box(0,0,W,H,'#050505')
 const elements=currentTake.line
 const width=size=>{c.font='900 '+size+'px Hand';return elements.map(([s])=>c.measureText(s).width)}
 let size=141,sizes=width(size),sum=()=>sizes.reduce((a,b)=>a+b,0)+33*(sizes.length-1)
 if(sum()>1420){size*=.99*(1420-33*(sizes.length-1))/(sum()-33*(sizes.length-1));sizes=width(size)}
 let x=800-sum()/2
 elements.forEach(([s,from],k)=>{
  let u=E(from-.025,from+.087,performanceSec)
  if(u>0)clip(x-24,272,(sizes[k]+54)*u,344,()=>paper(s,x+sizes[k]/2,450+size*.27+5*(1-u),size,white))
  x+=sizes[k]+33
 })
}
function woodBg(){
 box(0,0,W,H,grad(0,900,'#a55132','#e18a4e','#8b3e2e'))
 for(let j=0;j<10;j++){
    let h=117*j+35
    line(0,h,1600,h-37,'#58243199',6);line(0,h+6,1600,h-32,'#faaf7566',3)
    for(let i=0;i<32;i++)line(i*57,h+11+(i*17)%97,i*57+76,h+11+(i*17)%97-3,'#5a1c1818',2)
 }
}
function choices(i){
 let v=E(45.47+i*.32,45.92+i*.32)
 plate('in',1.25,.5,.34,true)
 table(704)
 if(i===0){roundTray(800,649,1.6);meal(800,594-420*(1-v),1.87)}
 else combo(800,651,1.61,46.04)
}
function choice(){
 let change=E(46.99,47.33),dive=E(47.34,48.02),w=663,h=w*9/16
 woodBg()
 camera(L(800,1181,dive),L(450,388,dive),L(1,1600/w,dive),()=>{
   woodBg()
   for(let i=0;i<2;i++){
    let u=E(44.79+i*.34,45.32+i*.34),xx=i?1181:423
    if(!u)continue
    g(xx,388+(1-u)*900,1,()=>{
      box(-w/2-21,-h/2-17,w+59,h+169,'#21162b63',4)
      box(-w/2-29,-h/2-29,w+58,h+163,paperWhite,5,ink,3)
      let im=surface('photo'+i,()=>choices(i))
      c.drawImage(im,-w/2,-h/2,w,h)
      if(i&&change>0){
        let live=surface('streetPhoto',drive)
        clip(-w/2,-h/2,w*change,h,()=>c.drawImage(live,-w/2,-h/2,w,h))
      }
      paper(episode.story.alternatives[i?(change>.6?2:1):0],0,h/2+86,75,ink,580)
    },(.07*i-.045)*(1-dive)+.16*(1-u))
   }
 },800,450)
}
function drive(){
 let start=E(49.27,49.94),v=R(47,54.1),sandwich=E(50.87,51.25),fr=speech('fridge',.23,-.23)
 // Follow the car. Distant houses, tarmac marks and leaves pass at three depths.
 plate('road',1.58,.327+.346*v,.59)
 box(0,682,1600,218,grad(682,920,'#27233316','#271832ae'))
 for(let i=0;i<6;i++){
    let x=i*544-(t*579%544)-244
    path('M'+x+' 862l168 0 30 12 -201 0Z','#ffebb19c')
 }
 let bx=602-83*start+57*E(52.81,53.76),by=797
 PerformanceArt.cast(bx+14,by+9,439,39,.4)
 driver(bx,by,1.27,(t-46)*7.45,sandwich,.91-.25*sandwich,-.04+.06*sin(t*6)-.093*sandwich,'calm')
 if(t<50.42)g(1098,303,1-E(49.73,50.42),()=>{
    clock(0,0,1.34,-3.71+3.71*speech('lunch',.41,-.21))
    box(-146,167,292,89,ivory,16,ink,5)
    cap(episode.story.noon,0,234,67,red,259)
 },-.045)
 if(sandwich>0)cloud(1096,309,1.86*sandwich*(1-E(52.92,53.38)),()=>{
   if(fr>0)g(56,4,fr,()=>{
     box(-54,-92,116,176,'#aedddd',13,ink,5)
     box(-45,-34,97,106,'#407383',9,ink,3)
     line(-51,-43,58,-43,ink,4)
     box(-40,-78,7,23,ink,5)
     box(47,-33,43,113,'#d9fafa',6,ink,4)
     line(53,-16,82,-16,teal,3)
   })
   g(-71*fr,7+.7*fr,1-.39*fr,()=>{
     box(-90,18,182,35,'#e69843',14,ink,4)
     for(let j=0;j<6;j++)o(-77+31*j,18,22,13,'#79a333',ink,3)
     box(-83,-1,163,15,'#ef8564',5,ink,3)
     path('M-95 -9L79 -9 43 13 -58 3Z',gold,ink,3)
     box(-92,-44,182,37,'#ffce76',18,ink,4)
     line(-61,-34,13,-34,ivory,4)
   },-.15)
 })
 // Closer roadside leaves pass faster than road markings.
 for(let i=0;i<6;i++){
   const x=1900-((t*1051+317*i)%2057),y=868+22*cos(i*8.5+t*7)
   g(x,y,1.3+sin(i)*.35,()=>path('M-21 1Q-5 -7 0 -17L22 -5 6 6 9 13 -6 10Z',i%2?'#ef912fd9':'#b94623c9','#873718',1.5),t*5+i)
 }
 foliage(-t*247)
}
// The rear hatch comes into view on the turn. The near wheels and far tyre follow the same yaw.
function turnCar(x,y,q){
 const a=1.52*E(.015,.87,q),side=cos(a),end=sin(a),z=1-.57*q,
       bx=-225*side,by=25*end
 const r=q*20+6
 g(x,y,z,()=>{
   o(-20,0,side*274+end*180,18+35*end,'#391e3063')
   if(end>.02){
    for(let d of [-1,1])box(bx+(d*139-29)*end,by-90,58*end,94,ink,14)
   }
   g(0,0,1,()=>{
      c.transform(side,-.086*end,0,1,175*end,0)
      const head=E(.015,.25,q)
      driver(0,0,1,r,.95,.46+.45*head,-.19+.228*head,q<.12?'grin':'calm',0)
   })
   if(end>.02)g(bx,by,end,()=>{
    // Fender, rear window and lights pivot independently of the visible side.
    path('M-166 -43L-163 -219Q-158 -321 -101 -330L110 -330Q158 -315 163 -225L167 -60Z',grad(-330,-70,'#ffda82','#f4a529','#d46514'),ink,7)
    box(-140,-298,279,145,grad(-293,-158,'#273647','#71656c'),46,ink,7)
    o(-62,-201,41,35,'#2c2430')
    o(-62,-232,47,48,ink)
    o(-98,-261,19,19,ink)
    box(-51,-321,102,13,'#fa5331',5,ink,3)
    path('M-104 -157L-26 -294H-4L-82 -157Z','#ffffff26')
    box(-177,-139,354,101,grad(-137,-39,'#ffbc3f','#e5761d'),19,ink,6)
    for(let d of [-1,1]){
     box(131*d-25,-129,50,49,red,11,ink,5)
     line(131*d-13,-112,131*d+14,-112,'#ffcf99',6)
    }
    const pulse=max(0,sin((t-57.43)*12))
    PerformanceArt.signal(131,-101,63,pulse)
    PerformanceArt.signal(-131,-101,43,.46*E(.44,.68,q))
    box(-47,-106,94,38,ivory,6,ink,4)
    line(-28,-89,28,-89,navy,6)
    box(-181,-69,362,29,'#cecac3',10,ink,6)
    line(-132,-59,142,-59,ivory,4)
   },0,1)
 })
}
function signpost(){
 let check=E(54.06,54.46),q=speech('double',.32,-.19),p=pop(at('dollar',-.06),.32)
 let turn=E(58.33,59.77),reveal=E(57.71,58.38)
 let eye=E(56.58,56.76)-E(57.64,57.94)
 const z=1+.19*E(54.46,54.95)+.19*E(56.33,56.7)-.38*reveal
 hold(1111,381,z,()=>{
  plate('out',1,.5,.337+.143*turn)
  let carX=-272+756*E(53.48,54.84)+461*sin(turn*1.49)
  let carY=801-172*turn**1.23
  function car(){
   if(turn>.012){turnCar(carX,carY,turn);return}
   let zoom=1-.58*turn
   driver(carX,carY,zoom,6*E(53.48,54.87)+14*turn,check,.98-.52*check+.4*turn,
     -.06-.13*check+.14*hop(56.72,.29)+.11*turn,t>57.13?'grin':'calm',eye)
  }
  if(turn>.012)car()
  let X=1130+150*reveal+272*turn,Y=435+37*reveal-83*turn+654*(1-E(53.99,54.46)),sz=1.18-.28*reveal
  o(X,Y+311*sz,151,22,'#581c2877')
  sign(X,Y,sz,q,p,-.044+.057*bounce(t-56.62))
  if(turn<=.012){
    car()
    if(t>57.43)PerformanceArt.signal(carX+294,carY-112,46,max(0,sin(12*(t-57.43))))
  }
  if(p>0)flash(X+193,Y-56,hop(56.78,.5)*1.36)
  foliage(-t*43)
 })
 alpha(E(59.62,60),()=>box(0,0,W,H,'#0d0b14'))
}
const actions={till,newspaper,exterior,offer,problem,ledger,ask,order,court,chapter,choice,drive,signpost}
