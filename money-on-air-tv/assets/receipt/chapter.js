// The 30-Second Receipt. One minute in the Two Receipts world.
const boxCard='#c98a4b',boxLight='#e0a45f',boxDark='#8a5527',cheese='#f7c94b',crust='#b96a26'
const beat=(a,d=.4)=>hop(a-.06,d)
const damp=(age,rate=24,decay=8)=>age<=0||age>1.2?0:sin(age*rate)*exp(-decay*age)

function leaf(x,y,s,rot,col){
 g(x,y,s,()=>path('M0 9L-19 2L-12 -1L-14 -12L-6 -7L0 -22L5 -7L14 -14L11 -2L18 1Z',col,'#6a251c',1.6),rot,.62+.35*sin(rot*2))
}
function leavesFall(count=12,speed=1){
 for(let i=0;i<count;i++){
  const y=((i*197+t*(58+(i%5)*20)*speed)%1040)-70
  const x=((i*379+70*sin(t*1.2+i*1.7)+t*30*(i%2?1:-1)*speed)%1760+1760)%1760-80
  leaf(x,y,.5+(i%4)*.15,t*1.6+i*2.1,i%3?'#e3581e':'#ffc63f')
 }
}
function pmap(name,z,cx,cy,sx,sy){
 const im=stage[name],r=max(W/im.width,H/im.height)*z,w=im.width*r,h=im.height*r
 return [W*.5-w*cx+sx*r,H*.5-h*cy+sy*r,r]
}
function chain(x0,y0,x1,y1,col='#2b2434'){
 line(x0,y0,x1,y1,col,7)
 const n=Math.max(2,Math.floor(Math.hypot(x1-x0,y1-y0)/22))
 for(let i=0;i<n;i++){const u=(i+.5)/n;line(L(x0,x1,u)-3,L(y0,y1,u)-4,L(x0,x1,u)+3,L(y0,y1,u)+4,'#6b6288',3)}
}
function timerBoard(left,run=1,pulse=0){
 const total=Math.max(0,Math.round(left*60)),mm=String(Math.floor(total/60)).padStart(2,'0'),ss=String(total%60).padStart(2,'0')
 const blink=Math.floor(total)%2===0
 g(0,0,1+pulse*.08,()=>{
  o(0,16,192,32,'#1a0d1a55')
  o(0,0,184,184,grad(-184,184,'#ef5d40',red,'#8d2620'),ink,9)
  o(0,0,156,156,'#141c27',ink,7)
  for(let i=0;i<30;i++){
   const a=-PI/2+i*TAU/30,on=i<left,r0=128,r1=on?147:139
   line(cos(a)*r0,sin(a)*r0,cos(a)*r1,sin(a)*r1,on?(i<5?'#ff7a5c':gold):'#33465a',on?7:5)
  }
  c.save();c.shadowColor='#ff6a3c';c.shadowBlur=16
  const blinkCol=blink?'#ffd9a8':'#ffe2b0'
  txt(mm+':'+ss,0,22,62,blinkCol,'Arial Black',270)
  c.restore()
  txt('MINUTES',0,62,19,'#ffcf8a','Arial Black',150)
 })
}
function phoneProp(ring=0){
 g(0,0,1,()=>{
  o(0,28,132,22,'#2a142450')
  box(-108,-34,216,118,'#2e2c38',26,ink,7)
  box(-92,-18,184,84,'#393744',18,'#16141c',3)
  o(-22,26,46,46,'#f3e6cf',ink,5)
  for(let i=0;i<10;i++){const a=-PI/2+i*TAU/10;o(-22+31*cos(a),26+31*sin(a),10,10,'#2e2c38',ink,2)}
  o(-22,26,15,15,'#f3e6cf',ink,4)
  g(0,-64+ring*7,1,()=>{
   box(-116,-20,232,40,'#34323d',20,ink,6)
   o(-84,0,30,26,'#44424f',ink,5);o(84,0,30,26,'#44424f',ink,5)
   line(-70,-8,70,-8,'#5b5968',4)
  },ring*.06)
  if(ring>.02){
   for(const s of [-1,1])for(let k=1;k<=2;k++){
    c.save();c.globalAlpha=cl(ring)*(1-(k-1)*.3)
    c.beginPath();c.arc(0,-64,128+k*26,s<0?PI*.72:PI*.12,s<0?PI*1.28:PI*.88);c.strokeStyle=gold;c.lineWidth=8;c.stroke()
    c.restore()
   }
  }
 })
}
function pizzaBox(x,y,z,rot=0,glow=0){
 g(x,y,z,()=>{
  o(0,14,160,26,'#2a142440')
  box(-142,-74,284,152,boxCard,14,ink,6)
  box(-126,-58,252,120,boxLight,10,'#6d431f',3)
  path('M-142 -74L-116 -100L168 -100L142 -74Z',boxLight,8,ink,5)
  box(-104,-40,208,84,'#b5462f',12,ink,4)
  o(-62,2,30,30,'#fff4dd',ink,4);line(-62,2,-62,-14,ink,4);line(-62,2,-48,8,ink,4)
  txt('PIZZA',40,18,40,ivory,'Arial Black',150)
  if(glow>0){c.save();c.globalAlpha=cl(glow);o(0,-6,190,130,'#ffd76a44');c.restore()}
 },rot)
}
function pizzaProp(r=1){
 g(0,0,r,()=>{
  o(0,10,130,130,'#3a18204d')
  o(0,0,126,126,crust,ink,6)
  o(0,0,110,110,'#c43829','#8a2c20',3)
  o(0,0,100,100,cheese,'#d99a2b',3)
  for(const [px,py] of [[-44,-34],[28,-52],[58,18],[-6,46],[-62,22],[6,-6],[44,52],[-30,66]])o(px,py,17,17,'#c43829',ink,3)
  for(let i=0;i<6;i++){const a=i*TAU/6+.3;line(cos(a)*12,sin(a)*12,cos(a)*100,sin(a)*100,'#b9771f88',3)}
  path('M-60 -50Q-20 -92 34 -74',null,'#fff3b488',8)
 })
}
function trafficLight(lit,pulse=0){
 g(0,0,1+pulse*.035,()=>{
  box(-88,-190,176,380,'#23222b',30,ink,8)
  box(-70,-172,140,344,'#15151c',22,'#3a3a48',3)
  const cols=[['#5bea8a','#22c55e'],['#fcd34d','#f59e0b'],['#ff6a52','#d62d20']]
  const ys=[-120,0,120]
  for(let i=0;i<3;i++){
   const v=lit[i]||0
   c.save();if(v>.05){c.shadowColor=cols[i][0];c.shadowBlur=52*v}
   o(0,ys[i],54,54,v>.05?cols[i][0]:'#2a2a35',ink,6)
   c.restore()
   o(-15,ys[i]-15,14,14,v>.05?'#ffffff90':'#3d3d4a')
  }
 })
}
function ticket(w=118,h=148,rot=0,title=null,lines=4,tint='#fff7e4'){
 g(0,0,1,()=>{
  path('M'+(-w/2)+' '+(-h/2)+'H'+(w/2)+'V'+(h/2-10)+'L'+(w/2-10)+' '+(h/2)+'H'+(-w/2)+'Z',tint,ink,4)
  if(title){txt(title,0,-h/2+24,15,red,'Arial Black',w-16);line(-w/2+12,-h/2+32,w/2-12,-h/2+32,red,2)}
  for(let i=0;i<lines;i++)line(-w/2+16,-h/2+48+i*20,w/2-16-(i%2)*18,-h/2+48+i*20,'#7b6a5e88',4)
 },rot)
}
function heartProp(x,y,s){
 g(x,y,s,()=>path('M0 26C-46 -2 -38 -38 -14 -38C-4 -38 0 -30 0 -22C0 -30 4 -38 14 -38C38 -38 46 -2 0 26Z',red,ink,5))
}
function paperBg(){
 box(0,0,W,H,grad(0,900,'#f9eed8','#fffcf4','#f8efd9'))
 for(let x=-10;x<1650;x+=43)line(x,0,x,900,'#8ca4a93b',1.6)
 for(let y=12;y<940;y+=43)line(0,y,1600,y,'#8ca4a93b',1.6)
}
function deliveryCar(x,y,z,wheel,look=0,emotion='calm',v=0,topper=true){
 lunchCar(x,y,z,wheel,0,'#c43829',emotion,1,()=>{
  if(topper){
   g(14,-386,1,()=>{
    line(-24,34,-24,8,ink,7);line(24,34,24,8,ink,7)
    box(-74,-56,148,68,'#fff4dd',14,ink,5)
    box(-74,-56,148,22,red,14,ink,5)
    txt('30 MIN',0,-14,26,red,'Arial Black',126)
    o(-50,30,16,10,cheese,ink,3);o(50,30,16,10,cheese,ink,3)
   })
  }
  g(11+7*v,-226+2.5*sin(4*t)-6*v,.68,()=>face(0,emotion,look,-.03+.04*sin(t*6)-.16*v,0,{surprise:emotion==='shock'?1:0,jaw:emotion==='shock'?.9:0,down:-v*.6,awake:v>.2}))
 })
}

/* 0 · What if the best promise in pizza history was a ticking clock? */
function openClock(){
 const hook=at('hook'),drop=E(.05,.72),swing=1-E(.6,2.6),pulse=beat(hook,.5)
 const left=30-Math.max(0,t-.25)*.42,tick=Math.floor(Math.max(0,t-.25))
 const sway=.024*sin(t*2.1)*swing,ty=292-330*(1-drop)
 camera(800,430,1+.05*E(.3,3.8),()=>{
  plate('in',1.14,.5,.30)
  shade(800,360,240,1040,'rgba(36,12,30,.36)')
  g(800,ty,1,()=>{chain(-96,-150,-96,-460);chain(96,-150,96,-460)},sway)
  g(800,ty,1.14+0.04*bounce(t-.72,.2,7),()=>timerBoard(left,1,pulse),sway)
  const cp=E(1.35,1.72)
  if(cp>0)g(318,706,pop(1.35,.42),()=>{
   o(0,10,152,16,'#2a142440')
   box(-150,-58,300,118,'#fff4dd',10,ink,5)
   box(-150,-58,300,26,red,10,ink,5)
   txt('THE PROMISE',0,-37,17,ivory,'Arial Black',260)
   paper('30 minutes',0,4,40,ink,270)
   paper("or it's free",0,42,30,red,270)
  })
  actor(1262,1010,1.18,0,{talk:0,look:-.55,emotion:t>hook?'shock':'calm',surprise:.5*E(hook-.05,hook+.2),body:5*bounce(t-.72,.2,7),tilt:.05*E(hook-.05,hook+.25)})
 })
}

/* 1 · In 1979, Domino's offered a simple deal: thirty minutes, or it's free. */
function promise(){
 const yr=at('p_year'),off=at('p_offer'),fr=at('p_free'),cut=episode.beats.p_year-.22
 const flip=E(cut+.02,cut+.52),sx=cos((1-flip)*PI),sign=pmap('out',1.07,.5,.30,777,230),sx0=sign[0],sy0=sign[1],sr=140
 const unf=E(off,off+.5),unfPop=pop(off,.55),sw=.055*sin((t-off)*5.2)*exp(-max(0,t-off)*1.4)*(unf>0?1:0)
 const pulse=beat(fr,.42),carX=-380+860*E(off+.15,fr+.2),moving=t>off+.15&&t<fr+.2
 camera(sx0,sy0,1+.055*E(cut,cut+5.3),()=>{
  plate('out',1.07,.5,.30)
  leavesFall(11,1)
  // sign face on the plate's round sign
  g(sx0,sy0,1,()=>{
   const s=Math.max(.06,abs(sx))*sr/140
   g(0,0,s,()=>{
    if(sx<0){o(0,0,138,138,'#f5e7c8',ink,8);o(0,0,116,116,'#f5e7c8',red,10)}
    else{
     o(0,0,140,140,'#f7ead0',ink,8)
     o(0,0,124,124,null,red,14)
     o(0,0,112,112,'#fff7e6',ink,4)
     txt("DOMINO'S",0,2,34,red,'Arial Black',210)
     txt('PIZZA',0,34,20,navy,'Arial Black',120)
     path('M-34 -58L34 -58L22 -32L-22 -32Z',red,ink,4)
     o(-11,-45,5,5,ivory);o(11,-45,5,5,ivory)
    }
   })
  })
  // 1979 badge drops in
  if(t>=yr)g(350,300-240*(1-pop(yr,.5)),pop(yr,.5),()=>{
   o(0,10,176,16,'#2a142450')
   box(-168,-92,336,184,'#fff4dd',14,ink,6)
   box(-154,-78,308,156,null,9,red,5)
   txt('1979',0,14,96,red,'Arial Black',290)
   txt('THE OFFER',0,60,20,navy,'Arial Black',220)
  },.05*sin(t*1.4)*exp(-max(0,t-yr)*.8))
  // banner unfurls under the sign
  if(unf>0){
   const bx=sx0,by=sy0+sr+92+26*(1-unf)
   g(bx,by,1,()=>{
    line(-128,-(sr+22),-160,-54,'#2b2434',5);line(128,-(sr+22),160,-54,'#2b2434',5)
    g(0,0,1+(pulse*.05),()=>g(0,0,1,()=>{
     const h=132*Math.max(.04,unf)*unfPop
     box(-266,-h/2,532,h,grad(-70,70,'#e0442c',red,'#8f2620'),18,ink,7)
     box(-250,-h/2+14,500,h-28,null,10,gold,4)
     if(unf>.35){
      alpha((unf-.35)/.5,()=>{
       txt('30 MINUTES',0,-8,54,ivory,'Arial Black',470)
       txt("OR IT'S FREE",0,40,34,gold,'Arial Black',420)
      })
     }
    },sw))
   })
   if(pulse>.05){flash(bx-300,by,1.3*pulse);flash(bx+300,by,1.1*pulse);rays(bx+300,by,1.5*pulse)}
  }
  // delivery car rolls in and settles
  if(t>off+.1){
   const settle=bounce(t-(fr+.2),22,7)
   deliveryCar(carX,800,1.18,moving?11*(t-off):0,.15,'grin',moving?.35:0,true)
   if(moving)for(let i=0;i<3;i++)line(carX-360-i*46,720+i*26,carX-300-i*30,720+i*26,'#fff3c8aa',6)
  }
 })
}

/* 2 · Every phone call became a race, and customers loved it. */
function phoneRush(){
 const ring=at('ph_ring'),race=at('ph_race'),love=at('ph_love'),cut=episode.beats.ph_ring-.35
 const px=L(1060,560,E(cut,cut+.38)),ringAmt=t>ring&&t<ring+1.75?abs(sin((t-ring)*PI*5.2))*E(ring,ring+.08)*(1-E(ring+1.5,ring+1.75)):0
 camera(800,450,1+.045*E(cut,cut+3.3),()=>{
  plate('in',1.42,.5,.52)
  shade(800,360,300,1040,'rgba(30,10,26,.30)')
  // clerk behind the counter
  actor(430,790,1.3,0,{talk:0,look:.45,emotion:t>race?'grin':'calm',body:4*hop(race,.35)+3*sin(t*3),right:[132,-200-30*hop(race,.3)]})
  // phone on the counter
  g(px,602,1.25,()=>phoneProp(ringAmt),0)
  // order tickets fly off the rail and stack
  for(let i=0;i<9;i++){
   const t0=race+.02+i*.085,age=t-t0
   if(age<0)continue
   const u=cl(age/.62),p=pop(t0,.45)
   const x0=880,y0=520,x1=1010+(i%3)*44,y1=640-(i%4)*8
   const x=L(x0,x1,u),y=L(y0,y1,S(u))-190*sin(PI*cl(age/.62))*(1-u*.25)
   const rot=(1-u)*(.9*sin(i*2.7))+.06*sin(i*1.3)
   g(x,y,p,()=>ticket(112,138,rot,'ORDER',3,'#fff7e4'))
  }
  // happy customer pops a heart
  const gx=1265,em=E(love-.05,love+.15)
  actor(gx,975,1.42,1,{talk:0,look:-.35,emotion:t>love-.05?'grin':'calm',body:6*hop(love,.4),right:[128,-238-46*em],pose:{surprise:.35*em}})
  if(t>love)heartProp(gx-40+16*sin((t-love)*3),455-70*E(love,love+.8),1.05*pop(love,.42)*(1+.08*sin((t-love)*7)))
  if(t>love)for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.38,d=150+40*i;flash(gx-40+cos(a)*d*(1+E(love,love+.4)),455+sin(a)*d*(1+E(love,love+.4)),.9*E(love,love+.25)*(1-E(love+.3,love+.7)))}
 })
}

/* 3 · A free pizza beat any coupon, so orders poured in. */
function lateFree(){
 const fr=at('lf_free'),cp=at('lf_coupon'),pour=at('lf_pour'),cut=episode.beats.lf_free-.2
 camera(800,450,1+.035*E(cut,cut+3.2),()=>{
  paperBg()
  // coupon card
  const dim=E(cp-.02,cp+.3),cPop=pop(cut+.05,.45)
  g(470-40*(1-cPop)+14*dim,440,1+.1*hop(fr,.4),()=>{
   g(0,0,1,()=>{
    o(0,14,206,18,'#3a1c2440')
    box(-200,-150,400,300,'#fffaf0',16,ink,6)
    box(-200,-150,400,74,teal,16,ink,6)
    txt('COUPON',0,-102,42,ivory,'Arial Black',330)
    txt('-$1 OFF',0,12,64,navy,'Arial Black',340)
    line(-176,54,176,54,'#8ca4a9aa',4)
    txt('ONE PIZZA',0,96,26,navy,'Arial Black',300)
   },-.05-.12*dim)
   if(dim>0){c.save();c.globalAlpha=cl(dim)*.55;box(-210,-160,420,320,'#f3e7d8');c.restore()
    alpha(dim,()=>{line(-150,-120,150,120,red,14);line(150,-120,-150,120,red,14)})}
  },0)
  // free-pizza card
  const fPop=pop(cut+.12,.45),big=1+.14*hop(fr,.42)
  g(1100,450,fPop*big,()=>{
   g(0,0,1,()=>{
    o(0,16,224,20,'#3a1c2440')
    box(-212,-168,424,336,'#fffaf0',16,ink,6)
    box(-212,-168,424,80,red,16,ink,6)
    txt('SHOWS UP LATE?',0,-116,36,ivory,'Arial Black',360)
    txt('FREE',0,72,120,red,'Arial Black',360)
    txt('PIZZA',0,132,38,navy,'Arial Black',260)
   },.045)
  })
  // pizza drops onto the card on its tray
  if(t>fr-.22){
   const land=fr,age=t-land,py=L(-160,58,E(fr-.22,land))-26*bounce(age,20,7)
   g(1100,py,1.02,()=>{
    o(0,8,146,22,'#3a1c2440')
    o(0,0,150,60,'#8a2024',ink,5);o(0,-6,150,46,'#f24c26',ink,5)
    g(0,-34,1,()=>pizzaProp(1),0)
   },.04*bounce(age,17,6))
   if(age>0&&age<.5){for(let i=0;i<7;i++){const a=i*TAU/7;flash(1100+cos(a)*(120+240*age),420+sin(a)*(120+240*age),.8*(1-age/.5))}}
  }
  // orders pour in from the top right
  for(let i=0;i<12;i++){
   const t0=pour-.06+i*.05,age=t-t0
   if(age<0)continue
   const u=cl(age/.7),seed=sin(i*12.9898)*43758.5453,fr1=seed-Math.floor(seed)
   const x0=1560-fr1*180,y0=-60,x1=1080+(fr1-.5)*300,y1=770-(i%3)*10
   const x=L(x0,x1,S(u))+30*sin(age*9+i),y=L(y0,y1,S(u)),rot=(1-u)*(.8*sin(i*2.1))+ (u>=1?.08*sin(i*1.7):0)
   if(y<860)g(x,y,pop(t0,.4),()=>ticket(96,120,rot,'ORDER',3,i%3?'#fff7e4':'#ffe9b8'))
  }
 })
}

/* 4 · But a guarantee is a bill someone pays. And the driver was carrying it. */
function driverBet(){
 const bill=at('db_bill'),drv=at('db_driver'),carry=at('db_carry'),cut=episode.beats.db_bill-.32
 const land=bill+.28,sag=E(carry,carry+.42),step=E(drv-.05,drv+.3)
 camera(720,460,1+.07*E(cut,cut+4.4),()=>{
  plate('road',1.32,.5,.54)
  shade(760,420,320,1000,'rgba(28,10,30,.34)')
  leavesFall(10,.9)
  // parked delivery car at right
  deliveryCar(1180,830,1.38,0,.2,'calm',0,true)
  // the driver
  const ax=530+70*step
  actor(ax,860+sag*10,1.52,0,{talk:0,look:.12,emotion:carry>0?'shock':'calm',tilt:.04*step+.05*sag,
   left:[-96-6*sag,-282+96*sag],right:[96+6*sag,-278+96*sag],body:14*sag+3*sin(t*3),pose:{surprise:.5*sag,down:.5*sag}})
  // the bill falls into his hands, then sags under its weight
  if(t>bill-.34){
   const dropY=L(-380,596,E(bill-.34,land)),age=t-land
   const by=dropY+22*bounce(age,19,6)+sag*62
   g(ax,by,1,()=>{
    g(0,0,1,()=>{
     o(0,10,124,14,'#2a142440')
     const h=368+sag*34
     box(-124,-h/2,248,h,'#fffaf0',6,ink,5)
     box(-124,-h/2,248,46,red,6,ink,5)
     txt('THE BILL',0,-h/2+32,26,ivory,'Arial Black',220)
     txt('30 MINUTES',0,-h/2+92,26,ink,'Arial Black',220)
     txt('OR FREE',0,-h/2+128,24,red,'Arial Black',210)
     line(-96,-h/2+150,96,-h/2+150,'#7b6a5e88',4)
     for(let i=0;i<3;i++)line(-96,-h/2+176+i*26,96-(i%2)*40,-h/2+176+i*26,'#7b6a5e88',5)
     txt('WHO PAYS?',0,h/2-38,28,navy,'Arial Black',220)
    },.06*sin(t*2.4)+.05*sag)
   })
   if(age>0&&age<.55)for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.34;flash(ax+cos(a)*170*(1+age*2),by-120+sin(a)*130*(1+age*2),.8*(1-age/.55))}
  }
  if(carry>0&&carry<1){for(let i=0;i<3;i++)line(ax-160-i*18,by+80+i*30,ax-120-i*18,by+96+i*30,'#fff4dd88',5)}
 })
}

/* 5 · Wait, if the pizza shows up late, who actually pays? */
function skeptic(){
 const late=at('sk_late'),who=at('sk_who'),cut=episode.beats.sk_late-.5
 const lean=E(who-.08,who+.25),ask=beat(who,.42)
 camera(760,430,1.32,()=>{
  plate('in',1.55,.5,.42,true)
  shade(700,380,240,1100,'rgba(22,8,24,.62)')
  // warm spotlight
  o(650,470,380,470,'#ffcf7a16')
  actor(600,880,1.32,2,{talk:talkLevel(),look:.28+.1*lean,emotion:lean>.3?'shock':'hmm',tilt:.03*lean,headY:8*lean,
   left:[-118,-180],right:[110+70*lean,-176-96*lean],pose:{surprise:.55*lean,jaw:.45*lean,down:.3*lean},body:5*lean+3*sin(t*3.1)})
  // the late pizza slides in with a clock badge
  if(t>late-.18)g(1160+180*(1-pop(late,.42)),560,1.15,()=>{
   g(0,0,1,()=>{
    o(0,12,150,18,'#2a142440')
    box(-134,-88,268,168,boxCard,14,ink,6)
    box(-118,-72,236,136,boxLight,10,'#6d431f',3)
    box(-98,-54,196,100,'#b5462f',10,ink,4)
    o(-48,0,30,30,'#fff4dd',ink,4);line(-48,0,-48,-16,ink,4);line(-48,0,-34,6,ink,4)
    txt('LATE?',38,16,34,ivory,'Arial Black',120)
   },-.05)
  })
  // big question mark pops on "who"
  if(t>who-.04)g(1140,330,1,()=>{
   g(0,0,1.25*pop(who,.4)*(1+.06*sin((t-who)*6)),()=>{
    c.save();c.shadowColor='#00000060';c.shadowBlur=16
    txt('?',0,40,170,gold,'Arial Black',240)
    c.restore()
    txt('?',0,40,170,gold,'Arial Black',240)
   },.1*sin((t-who)*3))
   if(ask>.05)for(let i=0;i<6;i++){const a=i*TAU/6+.3;flash(1140+cos(a)*150,300+sin(a)*150,1.0*ask)}
  })
 })
}

/* 6 · The store does. Every driver had thirty minutes to beat the clock. */
function raceStart(){
 const store=at('rs_store'),go=at('rs_go'),bt=at('rs_beat'),clk=at('rs_clock'),cut=episode.beats.rs_store-.3
 const pan=.12*E(cut,cut+3.7),pulse=beat(clk,.45)
 camera(800,450,1.02+.03*E(cut,cut+3.6),()=>{
  plate('road',1.34,.5+pan,.55)
  shade(800,400,320,1040,'rgba(28,10,30,.26)')
  const cars=[{launch:store-.12,x0:-380,x1:980,col:'#c43829'},{launch:go-.02,x0:-620,x1:760,col:'#e5a02c'},{launch:go+.1,x0:-860,x1:540,col:'#2c7c88'}]
  for(const [i,c] of cars.entries()){
   if(t<c.launch)continue
   const u=R(c.launch,c.launch+2.9),x=L(c.x0,c.x1,S(u)**1.08)
   const wheel=14*(t-c.launch),v=hop(c.launch+.02,.5)*(1-u*.4)
   const bounceCar=3.5*sin(t*16+i)+2*sin(t*11)
   g(0,0,1,()=>lunchCar(x,790+bounceCar,1.12,wheel,0,c.col,i===0?'grin':'calm',1,()=>{
     g(14,-386,1,()=>{
      line(-24,34,-24,8,ink,7);line(24,34,24,8,ink,7)
      box(-74,-56,148,68,'#fff4dd',14,ink,5);box(-74,-56,148,22,i===0?red:teal,14,ink,5)
      txt('30 MIN',0,-14,26,i===0?red:teal,'Arial Black',126)
     })
     g(11+7*v,-226+2.5*sin(4*t)-6*v,.68,()=>face(0,'grin',.3,-.05-.1*v,0,{surprise:.4*v,jaw:.3*v,awake:v>.2}))
   }))
   // speed streaks and dust behind the wheels
   for(let k=0;k<4;k++)line(x-350-k*44,720+k*24,x-280-k*30,720+k*24,'#fff3c8'+Math.round(120+90*sin(t*9+i+k)).toString(16).padStart(2,'0'),6)
   if(u<.35)for(let k=0;k<3;k++)o(x-300-k*46,790-k*8,34-k*6,22-k*4,'#d9b98a55')
  }
  // corner countdown dial
  g(206,196,.6,()=>timerBoard(30-Math.max(0,t-cut)*1.05,1,pulse),-.05)
 })
}

/* 7 · One red light could decide everything. */
function redLight(){
 const redB=at('rl_red'),dec=at('rl_decide'),cut=episode.beats.rl_red-.29
 const yellow=E(redB-.12,redB-.06)*(1-E(redB-.05,redB+.01)),redOn=E(redB-.05,redB+.02),pulse=beat(redB,.5)
 const lit=[1-yellow-redOn,yellow,redOn]
 const ux=L(-320,820,E(dec-.04,dec+.85))
 const shake=redOn>.9?2.2*sin((t-redB)*46)*exp(-(t-redB)*7):0
 camera(800+shake,450,1+.05*E(cut,cut+2.1),()=>{
  plate('road',1.6,.5,.5,true)
  shade(820,400,300,1050,'rgba(12,8,22,.58)')
  // pole arm from the right
  box(1320,60,46,900,'#26242e',10,ink,7)
  box(820,96,540,40,'#26242e',12,ink,7)
  line(940,136,940,232,'#26242e',10);line(1150,136,1150,232,'#26242e',10)
  g(1045,424,1.28,()=>trafficLight(lit,pulse),0)
  if(redOn>.05){c.save();c.globalAlpha=cl(redOn)*(.5+.4*pulse);o(1045,424+154*1.28,190,190,'#ff3a2a2e');c.restore()}
  if(pulse>.05){for(let i=0;i<8;i++){const a=i*TAU/8+.2;flash(1045+cos(a)*250,424+sin(a)*250,.9*pulse)}}
  // the delivery car rushes in under the red
  if(t>dec-.06){
   const wheel=16*(t-dec)
   deliveryCar(ux,822,1.12,wheel,.2,'shock',.4,true)
   for(let k=0;k<4;k++)line(ux-350-k*46,760+k*22,ux-280-k*30,760+k*22,'#fff3c8cc',6)
   o(ux+340,806,120,26,'#ffe9a855')
  }
 })
}

/* 8 · In 1989, a Domino's driver ran a red light in St. Louis and hit Jean Kinder. */
function crash(){
 const run=at('cr_run'),hit=at('cr_hit'),name=at('cr_name'),cut=episode.beats.cr_run-.5
 const imp=hit+.12,shove=E(hit-.05,imp),fling=E(imp,imp+.5),settle=E(imp+.3,imp+1.1)
 const shake=3.4*sin(max(0,t-imp)*52)*exp(-max(0,t-imp)*6.5)
 camera(800+shake,450+2*shake,1.05+.04*E(cut,cut+5.6),()=>{
  plate('road',1.52,.5,.48)
  shade(800,430,320,1000,'rgba(20,8,26,.5)')
  // intersection: crosswalk stripes and a corner signal on red
  g(800,0,1,()=>{
   for(let i=0;i<5;i++)box(-690+i*90,836,58,26,'#fff4dd',6,ink,4)
   box(-560,556,230,20,'#fff4dd88',8,ink,3)
  })
  box(1352,150,38,760,'#26242e',8,ink,6)
  g(1330,470,1.16,()=>trafficLight([0,0,1],beat(hit,.4)),0)
  c.save();c.globalAlpha=.42;o(1330,470+154*1.16,170,170,'#ff3a2a33');c.restore()
  // driver crossing with the pizza bag, flipped aside at impact
  const px=520+90*E(cut+.2,run+.6),flip=fling,py=842+6*sin(t*2.4)
  g(px+180*fling,py-150*fling+40*settle,1.2,()=>{
   g(0,0,1,()=>{
    o(0,26,60,60,'#2a142440')
    path('M-38 -120Q0 -136 38 -120L52 -22Q0 -14 -52 -22Z',grad(-120,-20,'#b18337','#b18337',navy),ink,6)
    g(0,-146,1,()=>face(1,fling>0?'shock':'calm',.1,0,0,{surprise:fling,jaw:fling*.7}))
    line(-30,-112,-52-fling*44,-58+fling*20,ink,26);line(30,-112,60+fling*40,-52+fling*16,ink,26)
    o(-56-fling*40,-52,18,18,skin,ink,5);o(66+fling*36,-46,18,18,skin,ink,5)
    box(-46,-30,92,54,'#2c6e46',12,ink,5)
    txt('HOT',0,-6,20,ivory,'Arial Black',80)
   },fling*1.5)
  })
  // the car, brakes locked, skids into the crossing
  const carX=L(1520,1030,E(run-.2,imp))-60*fling
  deliveryCar(carX,860,1.06,26*(t-run+.2),.24,'shock',.5,true)
  for(let k=0;k<5;k++)line(carX+330+k*52,880+k*14,carX+430+k*40,880+k*14,'#2c2c3466',10)
  // impact
  if(t>imp&&t<imp+.62){
   const age=t-imp
   for(let i=0;i<8;i++){const a=i*TAU/8+.4;flash(1130+cos(a)*40*age*9,700+sin(a)*36*age*9,.9*(1-age/.62))}
   box(1060,640,150,120,'#ffe9a8'+Math.round(140*(1-age/.62)).toString(16).padStart(2,'0'),60)
  }
  // scattered pizzas and the bag
  if(fling>0){
   g(940-120*settle,560+240*settle,1,()=>pizzaBox(0,0,1,-.5*settle-.3),0)
   for(let i=0;i<3;i++)g(880+i*90+30*sin(i*2+t),520+300*settle+i*40,.8,()=>pizzaProp(1),(i-1)*.8)
  }
  // name plate for Jean Kinder
  if(t>name-.04)g(330,250,pop(name,.5),()=>{
   o(0,12,190,18,'#2a142440')
   box(-182,-58,364,116,'#fff4dd',12,ink,6)
   box(-182,-58,364,34,'#372c33',12,ink,6)
   txt('ST. LOUIS · 1989',0,-38,20,ivory,'Arial Black',320)
   txt('JEAN KINDER',0,26,34,ink,'Arial Black',330)
  })
 })
}

/* 9 · In December 1993, a jury ordered Domino's to pay nearly seventy-nine million dollars. */
function verdict(){
 const yr=at('vd_year'),jury=at('vd_jury'),pay=at('vd_pay'),sum=at('vd_sum'),cut=episode.beats.vd_year-.28
 const rise=E(jury-.05,jury+.35),bang=pay+.1,gavelHop=hop(bang,.22),crack=E(bang+.05,bang+.5)
 const stampPop=pop(sum,.55),shake=2.6*sin(max(0,t-bang)*44)*exp(-max(0,t-bang)*7)
 camera(760+shake,440+1.6*shake,1.02+.045*E(cut,cut+6.6),()=>{
  paperBg()
  shade(780,400,320,1020,'rgba(46,26,20,.35)')
  // the bench
  table(700)
  box(60,300,1480,290,grad(300,590,'#8a4a30','#6b3423'),20,ink,7)
  line(80,330,1520,330,'#a05c3a',6)
  // gavel
  g(1190,470,1,()=>{
   o(0,84,120,22,'#3a1c2440')
   g(0,0,1,()=>{
    line(0,-40,0,110,'#6b3f23',26)
    g(0,-58,1,()=>{box(-96,-26,192,52,'#a5713d',24,ink,7);box(-80,-18,160,36,'#8a5527',18,'#5d3317',4)},-gavelHop*.5)
   },gavelHop*-.22)
   box(-118,96,236,44,'#5d3a24',14,ink,6)
  })
  // jury bench
  if(t>jury-.25)g(560,220,pop(jury,.5),()=>{
   box(-190,-52,380,104,'#fff4dd',10,ink,5)
   txt('THE JURY',0,-18,28,navy,'Arial Black',330)
   for(let i=0;i<5;i++)o(-140+i*70,36,26,26,'#b18337',ink,4)
  })
  // the verdict sheet
  if(t>yr-.3)g(620,330+40*(1-rise),1,()=>{
   path('M-170 -110H170V96L128 138H-170Z','#fffaf0',ink,6)
   line(-170,96,128,96,'#7b6a5e88',3);line(128,96,128,138,'#7b6a5e88',3)
   txt('ORDER TO PAY',0,-72,26,red,'Arial Black',300)
   for(let i=0;i<4;i++)line(-140,-40+i*26,140-(i%2)*40,-40+i*26,'#7b6a5e88',5)
  })
  // the award figure lands huge
  if(t>sum-.02)g(760,560,1,()=>{
   g(0,0,stampPop*(1+.045*sin((t-sum)*5)),()=>{
    c.save();c.shadowColor='#3a1c2466';c.shadowBlur=20
    txt('$78,000,000',0,44,108,red,'Arial Black',1300)
    c.restore()
    if(crack>0){c.save();c.globalAlpha=cl(crack);line(-560,88,-320,64,ink,5);line(-260,74,-60,92,ink,5);line(0,80,220,60,ink,5);line(280,66,540,84,ink,5);c.restore()}
   })
  })
  if(t>sum&&t<sum+.5)for(let i=0;i<6;i++){const a=i*TAU/6+.2;flash(760+cos(a)*(200+520*(t-sum)),560+sin(a)*(160+380*(t-sum)),.8*(1-(t-sum)/.5))}
 })
}

/* 10 · That was the real receipt for the thirty-minute promise. */
function receiptStamp(){
 const rc=at('st_receipt'),st=at('st_stamp'),cut=episode.beats.st_receipt-.4
 const drop=E(rc-.05,rc+.4),land=st+.06,press=E(st-.06,land),lift=E(land+.12,land+.7)
 const ink2=E(land-.02,land+.16),thud=bounce(t-land,20,7)
 const shake=2.2*sin(max(0,t-land)*42)*exp(-max(0,t-land)*8)
 camera(800+shake,440+1.4*shake,1.05+.04*E(cut,cut+2.8),()=>{
  paperBg()
  shade(780,420,340,1020,'rgba(40,20,18,.32)')
  // the receipt slides in
  g(800,560+120*(1-drop),1.35,()=>{
   path('M-252 -330H252V300L196 356H-252Z','#fffaf0',ink,8)
   line(-252,300,196,300,'#7b6a5e88',4);line(196,300,196,356,'#7b6a5e88',4)
   txt("DOMINO'S PIZZA",0,-286,42,navy,'Arial Black',430)
   txt('DEC 21 1993 · ST. LOUIS',0,-244,26,ink,'Arial Black',420)
   line(-210,-216,210,-216,'#7b6a5e88',4)
   const rows=[['30-MIN GUARANTEE','PROMISED'],['DRIVER SAFETY','UNPAID'],['JEAN KINDER','INJURED'],['COURT ORDER','78,000,000']]
   rows.forEach(([a,b],i)=>{
    const y=-172+i*62
    paper(a,-30,y,34,ink,320);cap(b,180,y+12,26,b==='INJURED'||b==='UNPAID'?red:teal,'Arial Black',220)
    line(-210,y+26,210,y+26,'#7b6a5eaa',3)
   })
   txt('TOTAL DUE',-80,250,36,red,'Arial Black',260)
   txt('$78M',120,258,52,red,'Arial Black',180)
   if(ink2>0){
    c.save();c.translate(0,60);c.rotate(-.28)
    c.globalAlpha=cl(ink2)*.9
    const s=1+.25*(1-ink2)
    g(0,0,s,()=>{
     box(-190,-84,380,168,null,10,red,10)
     txt('PAID',0,6,86,red,'Arial Black',330)
     txt('IN FULL',0,52,26,red,'Arial Black',300)
    })
    c.restore()
   }
  },-.035)
  // the stamp arm
  const sy=L(-560,356,press)-210*lift+thud*14
  g(1010,sy,1,()=>{
   line(0,60,0,250,'#5d3a24',30)
   g(0,40,1,()=>box(-120,-40,240,80,'#a5713d',22,ink,8),press*-.14)
   box(-96,150,192,110,'#8a5527',16,ink,7)
   box(-80,244,160,34,'#3a2a1e',10,ink,5)
   c.save();c.globalAlpha=.95;g(0,268,1,()=>{alpha(1,()=>txt('PAID',0,6,44,'#3a2a1e','Arial Black',140))});c.restore()
  },.05*sin(t*2))
  if(t>land&&t<land+.4)for(let i=0;i<6;i++){const a=i*TAU/6+.5;flash(1010+cos(a)*130,830+sin(a)*60,.85*(1-(t-land)/.4))}
 })
}

/* 11 · A week later, Domino's ended the guarantee, saying the public believed its drivers were reckless. */
function dropped(){
 const wk=at('dp_week'),end=at('dp_end'),reck=at('dp_reckless'),cut=episode.beats.dp_week-.3
 const rip1=E(end-.05,end+.28),rip2=E(end+.22,end+.5),fall=E(end+.45,end+1.15)
 camera(800,440,1.03+.04*E(cut,cut+6.2),()=>{
  plate('out',1.36,.5,.36)
  leavesFall(9,.8)
  // storefront sign, aligned to the painted plate
  const sp=pmap('out',1.36,.5,.36,777,230),bx=sp[0],by=sp[1]+150
  g(bx,sp[1],1.28,()=>{
   o(0,150,190,26,'#2a142440')
   o(0,0,148,148,'#f7ead0',ink,9)
   o(0,0,130,130,'#fff7e6',ink,4)
   txt("DOMINO'S",0,-18,40,red,'Arial Black',250)
   txt('PIZZA',0,22,26,navy,'Arial Black',150)
  })
  g(bx,by+6,1,()=>{
   const torn=rip2>0,sway=.05*sin((t-end)*3.2)*(t>end?1:0)
   g(0,0,1,()=>{
    if(!torn){
     g(0,0,1.02+0.05*hop(wk,.4),()=>{
      box(-168,-70,336,140,'#fff4dd',14,ink,6)
      box(-154,-56,308,112,null,9,red,5)
      txt('30 MINUTES',0,-8,44,red,'Arial Black',300)
      txt("OR IT'S FREE",0,34,24,navy,'Arial Black',260)
     })
    }else{
     // left half stays nailed, right half tears and falls
     g(0,0,1,()=>{
      c.save();c.beginPath();c.rect(-168,-70,168+8,140);c.clip()
      box(-168,-70,336,140,'#fff4dd',0,ink,6)
      c.restore()
      line(-14,-70,10,0,-6,70,'#fff4dd',10)
      txt('30 MIN',-80,-8,34,red,'Arial Black',160)
      c.save();c.beginPath();c.rect(8,-70,160,140);c.clip()
      c.restore()
      // falling half
      c.save();c.translate(96+40*fall,20+220*fall);c.rotate(.9*fall)
      c.globalAlpha=1-fall*.85
      box(-76,-70,160,140,'#fff4dd',10,ink,6)
      txt("OR IT'S",0,-10,26,navy,'Arial Black',130)
      txt('FREE',0,30,32,red,'Arial Black',130)
      c.restore()
     })
    }
   },sway)
   line(-14,-70,10,-70,'#6b4a2e',6)
  })
  // the end line
  if(t>end+.7)g(800,700,pop(end+.7,.5),()=>{
   o(0,20,240,20,'#2a142440')
   box(-226,-56,452,112,'#fff4dd',14,ink,6)
   box(-212,-42,424,84,null,8,red,5)
   txt('GUARANTEE',0,-12,34,red,'Arial Black',380)
   txt('RETIRED',0,32,34,ink,'Arial Black',380)
  })
  // headline whisper at "reckless"
  if(t>reck-.02)g(430,250,pop(reck,.45),()=>{
   path('M-150 -46L170 -60L160 44L-140 58Z','#fffaf0',ink,5)
   paper('drivers called reckless',0,0,30,ink,290)
  },.12)
 })
}

/* 12 · It kept the pizza. It lost the clock. */
function whatsLeft(){
 const pz=at('wl_pizza'),lost=at('wl_lost'),cut=episode.beats.wl_pizza-.25
 const slide=E(cut,cut+.4),dim=E(lost-.04,lost+.3)
 camera(800,450,1.02+.03*E(cut,cut+2.2),()=>{
  plate('in',1.6,.5,.5,true)
  shade(800,440,300,1050,'rgba(26,12,26,.42)')
  // the pizza stays, glorious
  g(560+120*(1-slide),430,1.25*(1+.06*hop(pz,.4)),()=>{
   o(0,14,160,24,'#2a142440')
   pizzaProp(1.25)
  },.04*sin(t*2))
  if(t>pz&&t<pz+.5)for(let i=0;i<6;i++){const a=i*TAU/6+.1;flash(560+cos(a)*190,410+sin(a)*170,1*(1-(t-pz)/.5))}
  // the clock fades away
  if(dim<1){
   c.save();c.globalAlpha=1-cl(dim)
   g(1120,430,1.2,()=>{chain(-86,-170,-86,-450);chain(86,-170,86,-450)},.03*sin(t*1.6))
   g(1120,430+22*(1-cl(dim)),1.2,()=>timerBoard(12,1,0),.03*sin(t*1.6))
   c.restore()
   if(dim>0&&dim<1)for(let i=0;i<8;i++){const a=i*TAU/8,d=110+130*dim;g(1120+cos(a)*d,400+sin(a)*d,.6*(1-dim),()=>flash(0,0,1))}
  }else{
   g(1120,420,1,()=>{
    c.save();c.globalAlpha=.85
    txt('GONE',0,20,56,'#fff4dd','Arial Black',260)
    c.restore()
   })
  }
 })
}

/* 13 · A promise that sells time still has to be paid. */
function closing(){
 const pr=at('cl_promise'),paid=at('cl_paid'),cut=episode.beats.cl_promise-.2
 const inkA=E(paid-.06,paid+.3)
 camera(800,450,1+.03*E(cut,cut+2.2),()=>{
  box(0,0,W,H,'#050505')
  // handwritten title, two lines
  paper('A promise that sells time',800,300,92,'#fff7e6',1500)
  paper('still has to be paid.',800,420,92,inkA>.05?red:'#fff7e6',1500)
  if(inkA>.05){
   // underline strokes in as if hand-drawn
   const p=E(paid,paid+.5)
   strokeLine(560,486,1040,470,p,gold,10)
   if(p>=1){c.save();c.globalAlpha=.9;g(1090,470,1,()=>{
     box(-92,-40,184,80,null,8,gold,8)
     cap('PAID',0,14,30,gold,'Arial Black',150)
   });c.restore()}
  }
  // MO signs off, small and warm
  actor(1400,1010,1.05,0,{talk:talkLevel(),look:-.4,emotion:'grin',body:4*sin(t*3),tilt:.05})
  if(t>paid+.3){const v=beat(paid+.3,.5);for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.3;flash(1400-60+cos(a)*90,610+sin(a)*90,.7*v)}}
 })
}

Object.assign(actions,{
 openClock,open_clock:openClock,promise,phoneRush,phone_rush:phoneRush,lateFree,late_free:lateFree,
 driverBet,driver_bet:driverBet,skeptic,raceStart,race_start:raceStart,redLight,red_light:redLight,
 crash,verdict,receiptStamp,receipt_stamp:receiptStamp,
 dropped,whatsLeft,whats_left:whatsLeft,closing
})

