const canvas=document.querySelector('canvas'),main=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
let c=main,t=0
const stage={},cache={}, {sin,cos,abs,PI,exp,pow,min,max,sqrt}=Math,TAU=2*PI,
ink='#201925',ivory='#fff4e0',red='#c43829',teal='#266a6e',gold='#fec349',navy='#303245',white='#fffdfa',
A=i=>words[i].s, cl=x=>min(max(x,0),1),R=(a,b,x=t)=>cl((x-a)/(b-a)),S=x=>x*x*(3-2*x),E=(a,b,x=t)=>S(R(a,b,x)),L=(a,b,v)=>a+(b-a)*v,
pop=(a,d=.35)=>{let x=R(a,a+d);return 1+(x-1)**3*3+(x-1)**2*2},
hop=(a,d=.32)=>sin(PI*R(a,a+d)),
g=(x,y,s,f,a=0,j=s)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,j);f();c.restore()},
alpha=(a,f)=>{if(a<=0)return;c.save();c.globalAlpha*=cl(a);f();c.restore()},
fill=(color,stroke,k)=>{if(color){c.fillStyle=color;c.fill()}if(stroke){c.lineWidth=k;c.strokeStyle=stroke;c.stroke()}},
box=(x,y,w,h,f,d=0,l=null,k=4)=>{c.beginPath();c.roundRect(x,y,w,h,d);fill(f,l,k)},
o=(x,y,w,h,f,l=null,k=4,a=0)=>{c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);fill(f,l,k)},
path=(p,f,l=null,k=4)=>{let m=new Path2D(p);if(f){c.fillStyle=f;c.fill(m)}if(l){c.strokeStyle=l;c.lineWidth=k;c.stroke(m)}},
line=(x,y,X,Y,l=ink,k=4)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);fill(null,l,k)},
txt=(s,x,y,size,col=ink,font='Arial Black',width=1800)=>{c.textAlign='center';c.font='900 '+size+'px "'+font+'"';c.fillStyle=col;c.fillText(s,x,y,width)},
grad=(a,b,...st)=>{let z=c.createLinearGradient(0,a,0,b);st.forEach((k,i)=>z.addColorStop(i/(st.length-1),k));return z},
flash=(x,y,z)=>g(x,y,z,()=>path('M0 -23Q2 -2 21 0Q2 2 0 22Q-2 2 -21 0Q-2 -2 0 -23',white)),
rays=(x,y,v,col=gold)=>g(x,y,v,()=>{for(let i=-1;i<2;i++)g(0,0,1,()=>{line(2,-25,2,-51,ink,11);line(2,-25,2,-51,col,7)},.63*i)}),
skin='#fff5e9'
function buf(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
async function load(){
await Promise.all(['in','road','out'].map(async n=>{
let i=stage[n]=new Image();i.src=window.data?window.data[n]:n+'.png';await i.decode()
let b=buf(i.width,i.height),u=b.getContext('2d')
u.filter='blur(5px)';u.drawImage(i,0,0);stage[n+'blur']=b
}))
window.ready=true}
load()
const sheet=buf(1000,840),shadow=(x,y,w)=>{o(x+24,y,w,16,'#361e3740');o(x,y,w*.67,9,'#26112366')}
function mirrored(x,y,z,f,w=139,inv=1){
const old=c;c=sheet.getContext('2d');c.setTransform(1,0,0,1,500,782);c.clearRect(-500,-782,1000,840);c.lineCap=c.lineJoin='round'
f();c=old
g(x,y,z*inv,()=>{
alpha(.21,()=>{c.transform(1,0,.14,-.68,0,3);c.drawImage(sheet,-500,-782)})
g(0,0,1,()=>{c.transform(1,0,-.6,.31,0,4);c.save();c.globalAlpha*=.19;c.drawImage(sheet,-500,-782);c.restore()})
shadow(0,3,w);c.drawImage(sheet,-500,-782)
},0,z)}
// The reaction has three separate controls so a glance can precede the brows and jaw.
function face(who,emotion,look,ang,speak=0,pose={}){
let {down=0,lift=0,surprise=emotion==='shock'?1:0,jaw=surprise,awake=false}=pose
let girl=who===1,crew=who===0,glass=who===2
g(0,0,1,()=>{
if(girl){o(-5,6,116,104,ink);o(-88,34,45,54,ink);o(-75,-73,51,52,ink);o(-99,-64,16,12,red)}
o(0,0,99,96,grad(-98,88,'#fff4da','#fffcf6','#e9dee9'),ink,8)
for(let side of [-1,1]){o(side*68+look*14,32,18,9,'#f5b8a580')
if(girl){let sway=ang*19-2.5*sin(5*t);line(side*91,39,side*91+sway,47,ink,4);o(side*91+sway,48,8,10,gold,ink,4)}}
if(girl)path('M-103 27Q-110 -101 -6 -104Q91 -107 104 -6Q66 -18 36 -54Q-5 -10 -103 1Z',ink)
else if(!crew)path('M-101 -2Q-109 -60 -64 -79L-88 -97L-45 -93Q-3 -132 61 -93L86 -101L81 -74Q110 -50 99 -6L82 -39L57 -32L34 -54Q-41 -29 -74 -44Z',ink)
else{path('M-104 -20L-101 -61Q-63 -139 29 -113Q89 -103 99 -46L85 -34Z',grad(-130,-25,'#ff9d3e',red,'#8b232c'),ink,7)
path('M-102 -39Q-6 -60 98 -46Q156 -36 117 -22L-64 -17Q-112 -17 -102 -39Z','#fa4f2e',ink,6)
line(-79,-34,110,-33,'#ffb661',4);o(-4,-83,27,22,ivory,ink,3);line(-18,-84,11,-84,red,7)}
let blink=!awake&&abs(sin(t*1.86+who*2.345))<.082
for(let side of [-1,1])g(side*35+look*15,10,1,()=>{
if(glass)o(0,1,31,29,'#cff8fb38',ink,5)
if((emotion==='grin'&&surprise<.08)||blink)path('M-12 5Q0 -10 13 4',null,ink,6)
else if(surprise>.02){
  let v=surprise
  o(0,3*down,7+13*v,9+12*v,white,ink,2+2*v)
  o(look*6,1+down*(3+6*v),5,7,ink)
}
else if(emotion==='tight'){line(-11,-8,10,1,ink,6);line(10,1,-11,9,ink,6)}
else{o(look*5,2+8*down,6,emotion==='hmm'?7:11,ink);if(girl)line(-7,-8+8*down,7,-8+8*down,ink,3)}
let h=L(emotion==='hmm'?-16+side*6:-21,-29,surprise)-7*lift
let sl=side*L(emotion==='hmm'?7:-2,-2,surprise)
line(-13,h-sl,14,h+sl,ink,5)
})
if(glass)line(-5+look*15,8,5+look*15,8,ink,5)
g(look*20,48,1,()=>{
if(speak>.14||jaw>.02){let h=jaw>0?3+12*jaw:6+15*speak;o(0,0,14+5*speak,h,ink);o(0,h*.48,9,h*.25,'#f77f6a')}
else if(emotion==='hmm'||emotion==='tight')path('M-14 3Q-1 -8 15 2',null,ink,5)
else if(emotion==='grin')path('M-23 -7Q0 33 23 -7Z',white,ink,5)
else path('M-16 -2Q0 14 16 -2',null,ink,5)})
if(girl){path('M-95 -51L-55 -36L-89 -21Z','#ffb33b',ink,4)}
},ang)}
function actor(x,y,z,k,opt={}){
let {look=1,emotion='calm',tilt=0,walk=0,left=[-115,-159],right=[114,-164],talk=0,props=()=>{},inv=1,pose={},headX=0,headY=0,body=undefined}=opt
let col=[red,'#297583','#69779a','#b18337'][k],bob=body??(3.2*sin(t*3.4+k)+walk*abs(sin(t*11))*12)
mirrored(x,y,z,()=>{
for(let d of [-1,1]){
let foot=d*(39+walk*57*sin(11*t)),lift=walk*38*max(0,d*cos(11*t))
line(28*d,-174,foot,-26-lift,ink,21)
g(foot,-18-lift,1,()=>{box(-14,-17,30,32,ivory,7,ink,5);box(-21,0,64,18,ink,9,ink);box(-22,-9,60,19,k===1?red:navy,10,ink);line(14,-7,21,-6,white,4)},.12*lift/38)}
g(0,-bob,1,()=>{
path('M-54 -317Q0 -341 54 -317L77 -156Q3 -141 -73 -155Z',grad(-310,-153,col,col,navy),ink,7)
path('M-25 -323L25 -323L0 -265Z',ivory,ink,4)
if(k===0){box(-57,-277,113,129,'#372c33',8,ink);box(-35,-258,66,23,ivory,4);line(-21,-246,14,-246,red,4)}
else{path('M-35 -319L0 -265L33 -319L49 -285L0 -245L-53 -283Z',k===1?red:navy,ink,4);line(0,-246,0,-161,ink,4);for(let j=0;j<3;j++)o(13,-225+25*j,4,4,gold)}
g(headX,-403+headY,1,()=>face(k,emotion,look,tilt+(pose.awake?0:.023*sin(4*t+k)),talk,pose))
for(let d of [-1,1]){
let [u,v]=d<0?left:right
let ex=49*d+(u-49*d)*.56+d*17,ey=-294+(v+294)*.5+25
for(let [color,width] of [[ink,52],[col,40]]){line(48*d,-291,ex,ey,color,width);line(ex,ey,u,v,color,width-4)}
o(u,v,22,23,skin,ink,6);o(u-d*12,v-7,10,9,skin)}
props()
})},115,inv)}

function meal(x,y,z,kind='burger',a=0,motion={}){
let {straw=0,rustle=0,press=0}=motion
g(x,y,z,()=>{
if(kind==='drink'){
path('M-55 -185H55L44 -2Q0 9 -45 -2Z',white,ink,5)
path('M-51 -140L52 -164L47 -74L-47 -52Z',red)
g(-4,-188,1,()=>{line(0,2,0,-43,ink,18);line(0,-43,35,-63,ink,18);line(0,2,0,-43,red,10);line(0,-43,35,-63,red,10)},straw)
box(-62,-199,124,21,ivory,7,ink);o(0,-112,27,27,gold,ink);txt('B',0,-100,34,red)
}else if(kind==='fries'){
for(let j=-5;j<=5;j++){let X=j*11,D=rustle?rustle(j):0,H=-155+21*sin(j*5)-D;let tip=X*1.43+D*.29*sin(j+2);line(X,-52,tip,H,ink,19);line(X,-52,tip,H,gold,13)}
path('M-86 -116Q0 -66 86 -116L62 -2Q0 11 -62 -2Z',red,ink,5)
o(0,-48,30,26,ivory,ink,3);txt('B',0,-36,35,red)
}else{
box(-126,-49,252,50,grad(-42,1,'#ffdc7b','#d6601e'),[13,13,32,32],ink,5)
for(let j=0;j<(kind==='big'?3:2);j++){
let Y=-56-j*39
box(-133,Y-25,266,39,grad(Y-32,Y+8,'#a85c30','#451d21'),15,ink,5)
for(let i=0;i<15;i++)o(-116+16.5*i,Y-4+3*sin(12*i),4,3,'#321523')
path('M-134 '+(Y-26)+'l130 -10 136 11 -22 12 -24 14 -35 -16 -60 1 -46 15 -26 -14Z',gold,ink,3)
}
let yy=kind==='big'?-170:-127
g(0,yy,1+.07*press,()=>{yy=0
if(kind==='big'){for(let i=0;i<7;i++)o(-110+i*36,yy,24,12,'#84ac30',ink,3);yy-=13}
box(-128,yy-78,256,84,grad(yy-79,yy+2,'#de681d','#ffb340','#d86d22'),[86,86,13,13],ink,5)
for(let i=1;i<=23;i++)o(96*sin(i*7)*sqrt(i/23),yy-36+29*cos(i*7)*sqrt(i/23),6,2.3,ivory,null,1,i)
},0,1-.21*press)
}
},a)}
function receipt(x,y,z,angle,mark=0,query=0){
g(x,y,z,()=>{
box(-112,-151,240,332,'#37213250',5)
box(-119,-161,238,326,white,4,ink,4)
for(let j=0;j<22;j++)line(-112+j*10.6,-158,-112+j*10.6,-149,'#c3a985',2)
txt('BURGER KING',0,-105,25,ink,'Georgia');txt('DRIVE THRU',0,-79,16,ink,'Consolas')
line(-98,-64,98,-64,ink,2)
txt('DOUBLE CHEESEBURGER',0,-37,17,ink,'Consolas')
box(-102,-12,204*mark,55,gold,3);txt('TOTAL  $1.00',0,23,25,ink,'Consolas')
if(query){alpha(query,()=>{txt('ALMOST BOUGHT',0,73,19,red,'Consolas');txt('?',0,132,54,red)})}
else for(let i=0;i<38;i++)box(-89+i*4.7,78,1+(i*11)%4,46,ink)
},angle)}
function register(x,y,z,str){
g(x,y,z,()=>{
box(-164,-103,328,198,grad(-90,110,'#aaaba4','#797276','#383641'),21,ink,6)
box(-149,-89,298,80,'#172733',10,ink)
txt(str,0,-25,64,'#c0ffb0','Consolas')
for(let j=0;j<3;j++)for(let i=-5;i<=5;i++)box(i*25-10,6+j*22,21,18,i===5?red:ivory,2,ink,2)
box(-187,76,374,85,grad(75,152,'#615562','#1f2029'),10,ink,6);box(-61,103,122,13,ivory,6,ink)
},-.015)}
function bill(x,y,z,a){g(x,y,z,()=>{box(-120,-57,240,114,'#c0df94',5,ink,6);box(-107,-43,214,86,null,6,teal,3);o(0,0,48,41,'#347550');txt('$1',0,15,43,ivory);for(let d of [-1,1])o(d*81,0,13,13,teal)},a)}
function desk(y=814){
for(let d of [79,626]){box(d,y,33,236,'#6d382a',5,ink,5);line(d+6,y+46,d+6,y+229,'#b26936',7)}
box(58,y+21,623,63,'#794338',6,ink,5)
path('M96 '+(y-32)+'h522l68 51H34Z','#d39359',ink,5)
box(34,y+17,652,26,grad(y+17,y+44,'#ecb173','#824527'),6,ink,5)
for(let j=0;j<9;j++)line(98+j*64,y-28,52+j*76,y+13,'#72412a80',2)
}
function sign(x,y,z,v,price,rot=0){
g(x,y,z,()=>{
box(-14,-60,28,369,'#70504a',4,ink)
box(-233,-190,466,374,red,31,ink,8);box(-216,-175,432,343,ivory,18,ink,4)
txt('DOUBLE',0,-114,47,red);txt('CHEESEBURGER',0,-71,39,red)
meal(-82+75*(1-price),133,.89*v)
if(price)g(114,38,price,()=>{o(0,0,84,84,red,ink,5);txt('$1',0,26,75,white)},-.1)
},rot)}
function lunchCar(x,y,z,drive=0,k=1,color='#f4a529',feel='calm',squash=1,performance=null){
mirrored(x,y,z,()=>{
g(0,0,1,()=>{
let moving=t<7.59||t>=11.28&&t<12.34||t>20.62&&t<26.19||t>=34.39&&t<39.3
let jolt=hop(10.44,.26)*5-hop(10.7,.24)*3+hop(24.63,.24)*3
g(0,(moving?3.3*sin(19*t)+sin(12*t)*4:1.2*sin(5*t))+jolt,1,()=>{
box(-252,-338,438,256,grad(-330,-180,'#ffdf8b',color,color),113,ink,8)
box(-225,-306,384,211,grad(-310,-136,'#273444','#5c6171'),84,ink,8)
path('M-155 -297L-106 -296L-191 -137L-214 -173Z','#fff6d636')
if(performance)performance()
else{
 let checking=t>=7.59&&t<11.28||t>=31.34&&t<32.92,up=checking?E(8,8.34):0
 let nod=checking?hop(10.6,.31):0
 g(12+4*nod,-225-4*up-6*nod,.68,()=>face(k,feel,1-up*.68,-.03+.046*sin(t*6)-.18*up,0,{down:-.88*up,awake:checking}))
}
line(59,-122,104,-165,ink,15);o(96,-157,13,14,ivory,ink)
line(83,-180,124,-121,ink,10)
box(-105,-312,19,204,color,6,ink,4)
path('M-293 -122Q-295 -201 -263 -201L-219 -159H159Q313 -165 327 -108L330 -54Q329 -39 290 -39H-255Q-311 -48 -293 -122',grad(-176,-39,color,color,'#c56322'),ink,7)
line(-263,-134,256,-134,'#fff6c0b0',5)
box(-73,-119,46,11,ivory,4,ink);box(279,-130,45,38,'#fff9ca',13,ink);box(-299,-134,24,47,red,5,ink)
box(-316,-76,66,27,'#d3ccc0',7,ink);box(270,-76,76,27,'#d3ccc0',7,ink);box(127,-180,42,28,color,12,ink)
})
for(let d of [-1,1])g(d*187,-58,1,()=>{o(0,0,63,63,ink);o(0,0,42,42,'#ffe3ac',ink);o(0,0,24,24,'#776b6a',ink);for(let i=0;i<4;i++)o(14*cos(i*PI/2),14*sin(i*PI/2),4,4,ivory)},drive)
},0,1)
},308,squash)}
function bg(name,x=0,d=1,soft=0){
let w=(name==='road'?2310:1320)*d,h=1320*d
c.drawImage(stage[name],360-w*.5+x,604-h*.5,w,h)
if(soft)alpha(soft,()=>c.drawImage(stage[name+'blur'],360-w*.5+x,604-h*.5,w,h))
box(0,0,720,1280,'#3315341f')
}
function leaves(sweep=0,scale=1){
for(let i=0;i<20;i++){
let y=(i*197+t*(87+i%6*21))%1510-100,x=((1850+457*i+47*t+sweep+60*sin(t*1.83+i*37))%1000)-130
if(i%4===0&&y>304&&y<836)continue
g(x,y,(.38+(i%4)*.19)*scale,()=>{
path('M0 9L-19 2L-12 -1L-14 -12L-6 -7L0 -22L5 -7L14 -14L11 -2L18 1Z',i%3?'#e35520':'#ffd145','#6a251c',1)
line(0,-12,0,15,'#853529',1.4)
},t*2+i*3,.4+.37*sin(t*3+i))}
}
function crowd(dx=0,react=0){
for(let j=0;j<6;j++){let x=-33+j*157+dx;actor(x,828+25*cos(j*17),.55+.03*(j%2),2+j%2,{look:j<3?1:-1,tilt:sin(3*t+j)*.075,emotion:react>.25?'shock':j%3?'calm':'grin',left:[-98-44*react,-168-190*react],right:[99+50*react,-164-170*react]})}}
function zoom(x,y,z,f,angle=0){g(360,631,z,()=>{c.translate(-x,-y);f()},angle)}
function rewind(t0){let u=E(t0,t0+.38)
if(u>0&&u<1)g(1130-1580*u,0,1,()=>{box(-94,-400,188,2100,'#452925');box(-78,-400,82,2000,'#8b4930');box(-66,-400,22,2000,'#e09250')},.035)}
function cloud(x,y,z,fn){if(z<=0)return;g(x,y,z,()=>{
o(-104,161,14,14,white,ink,4);o(-67,136,22,20,white,ink)
for(let n=0;n<2;n++){let m=n?0:6
for(let j=0;j<9;j++)o(116*cos(j*TAU/9),57*sin(j*TAU/9),77+m,61+m,n?white:ink)
o(0,0,140,91,n?white:ink)}
fn()
})}

function clock(x,y,z,v){g(x,y,z,()=>{
o(0,0,116,116,red,ink,6);o(0,0,102,102,ivory,ink,4)
for(let j=0;j<12;j++)g(0,0,1,()=>line(0,-91,0,-72,ink,6),j*PI/6)
line(0,0,0,-55,ink,12);line(0,0,71*sin(v),-71*cos(v),red,8);o(0,0,10,10,gold,ink)
})}
// A free edge trails the pinched end. The central printed value stays legible.
function exchangeNote(x,y,z,a,freeLeft,freeRight){
 g(x,y,z,()=>{
  let l=freeLeft,r=freeRight
  let paper='M-120 '+(-57+l)+' Q-63 -61 0 -57 Q65 -54 120 '+(-57+r)+' L120 '+(57+r)+' Q55 54 0 57 Q-60 59 -120 '+(57+l)+' Z'
  g(3,7,1,()=>path(paper,'#1c122c47'))
  path(paper,grad(-50,50,'#e2efae','#abda91','#81b978'),ink,6)
  path('M-107 '+(-43+l*.74)+' Q-58 -47 0 -43 Q62 -40 107 '+(-43+r*.74)+' L107 '+(43+r*.74)+' Q53 40 0 43 Q-53 46 -107 '+(43+l*.74)+' Z',null,teal,3)
  o(0,0,48,41,'#347550');txt('$1',0,15,43,ivory)
  for(let d of [-1,1])o(d*78,0,10,11,teal)
 },a)
}
function thumb(x,y,side,angle=0,z=1){
 g(x,y,z,()=>{
  o(0,0,12.5,17,skin,ink,4,side*.41)
  o(-side*2,-6,5,5,'#ffe3d7')
 },angle)
}
function handoff(){
 // Coordinates in counter space. Both hands and the two thumbs use the same transforms.
 const F=t*30,b=E(585,588,F),give=E(588,604,F),take=E(607,616,F)
 const passed=E(604,607,F),off=E(607,616,F),reach=E(593,604,F)
 let cx=299-13*b+76*give+85*take,cy=755+11*b-39*give-26*sin(PI*give)+9*take-14*sin(PI*take)
 let rot=-.19-.045*b+.29*give-.12*take,scale=.60
 let point=(side,inset=0)=>[cx+side*scale*(120-inset)*cos(rot),cy+side*scale*(120-inset)*sin(rot)]
 let [gx,gy]=point(-1),[rx,ry]=point(1)
 gx-=48*off;gy+=50*off+17*sin(PI*off)
 rx=L(477,rx,reach);ry=L(766,ry,reach)-12*sin(reach*PI)
 let giveBob=3-6*hop(19.51,.64),takeBob=5*hop(20.13,.43)
 bg('in',-64,1.08,.60)
 let eyes=E(19.51,19.75)-E(20.29,20.53)
 actor(547,988,1.03,0,{look:-.89+.45*take,body:takeBob,tilt:-.095+.14*hop(20.14,.36),headY:8*hop(20.16,.35),headX:-6*reach+6*take,emotion:t>20.31?'grin':'calm',pose:{down:.81*eyes,awake:true},left:[(rx-547)/1.03,(ry-988)/1.03+takeBob]})
 actor(153,980,.98,1,{look:1-.54*eyes,tilt:.058+.085*b-.14*give,headX:9*give-8*take,headY:4*hop(19.6,.42),body:giveBob,pose:{down:.75*eyes,awake:true},right:[(gx-153)/.98,(gy-980)/.98+giveBob]})
 desk(873);register(549,829,.51,F>=604?'$1.00':'—');meal(136,834,.65)
 let lag=F>607?21*exp(-(F-607)/5.5)*sin((F-607)*.88):0
 exchangeNote(cx,cy,scale,rot,lag,14*sin(PI*give)*(1-reach)+4*hop(19.5,.26))
 // The fingers are underneath the note. Draw only the opposed thumbs above it.
 let left=point(-1,14),right=point(1,14)
 thumb(L(left[0],gx,off),L(left[1],gy-6,off)-13*hop(20.22,.21),-1,rot,.91)
 thumb(L(rx,right[0],reach),L(ry-10,right[1],reach),1,rot,.96)
}
function serve(x,y,z,mode){
 let a=mode==='open',focus=a?E(1.73,2.14):1,mark=a?E(A(7),A(7)+.26):1
 let grips=[-1,1].map(d=>{
  let at=d===-1?.56:1.05,m=a?E(at,at+.53):1
  let tip=a?hop(at+.22,.48)-.32*hop(at+.7,.28):0
  let phi=d*(.19-.052*m+.092*tip)
  let X=d*(111+39*m+9*tip),Y=-64-136*m-13*tip
  return {X,Y,phi,d,m}
 })
 actor(x,y,z,0,{emotion:focus>.5?'hmm':'calm',look:a?-.85+1.7*E(.99,1.38)-1.4*focus:-.55,tilt:-.128+.22*E(1.1,1.52)-.13*focus,body:a?4*hop(.71,.59)+4*hop(1.19,.59):0,
 left:[grips[0].X,grips[0].Y],right:[grips[1].X,grips[1].Y],props:()=>{
 for(let {X,Y,d,phi,m} of grips)if(m>.001&&(a||d<0||t<43.31)){
  let gr=.65*E(.01,.57,m)
  g(X,Y,1,()=>{
   receipt(d*44*gr,-126*gr,gr,0,mark)
   thumb(0,0,d,0,.87*E(.03,.54,m))
  },phi)
 }
 }})
}
const bumpMeal=t=>hop(28.68,.43)+hop(29.73,.32)+hop(30.52,.32)+hop(40.39,.79)
function mealTray(x,y,z,mode){
let full=mode==='combo',cheap=mode==='swap',last=mode==='last'
let switchAt=last?42.02:A(106),u=full?0:E(switchAt,switchAt+(last?.43:.69))
// Each object travels at its finished size. Plant the bases on the tray.
let drop=E(28.525,28.90),fr=E(29.535,29.86),cup=E(30.315,30.64)
let spring=(x,hz,d)=>x<=0||x>.6?0:exp(-x*d)*sin(x*hz)
let tip=full?spring(t-30.64,33,8):0
let rustle=full?i=>26*spring(t-29.86-.012*((i+5)%4),29+2*cos(i),8):null
let squash=full?hop(28.90,.15)-.25*hop(29.05,.14):.69*hop(switchAt+.22,.18)
g(x,y,z,()=>{
o(0,26,325,47,'#36173555');box(-319,-14,638,58,red,23,ink,6);box(-320,-17,640,19,'#fd8852',9,ink)
if(!full&&t>switchAt&&t<switchAt+.61){for(let d of [-1,1])for(let j=0;j<3;j++)line(d*(187+u*195),-99+j*41,d*(204+u*317),-101+j*41,'#fff5ca',7)}
let fX=-215-u*406-(full?370*(1-fr):0),cX=219+u*367+(full?370*(1-cup):0)
let arc=full?0:hop(switchAt,.57)
if(u<.85){
 if(fr>.4||!full)o(-215,-17,70*(1-u),10,'#40162269')
 if(cup>.4||!full)o(219,-17,60*(1-u),10,'#40162269')
}
meal(fX,-23-148*arc-(full?84*sin(PI*fr):0),.97,'fries',-.055-u-.34*(1-fr)+.05*spring(t-29.86,29,9),{rustle})
meal(cX,-21-120*arc-(full?72*sin(PI*cup):0),1.02,'drink',.31*(1-cup)+u-.042*tip,{straw:-.62*tip+.1*arc})
let bx=full?-657*(1-drop):0,by=-23-(full?42*sin(PI*drop):23*hop(switchAt,.64))
o(bx,-18,145-24*u,11,'#42162988')
meal(bx,by,1.15-.29*u,u>.49?'burger':'big',-.079*(1-drop),{press:squash})
if(cheap&&u>.4)g(151,-228,pop(33.47,.33),()=>{o(0,0,78,78,red,ink,7);txt('$1',0,25,72,white)},.11)
},-.009)}
function shot(){
let u
if(t<3.07){
u=E(.15,.94)
zoom(360,768-114*u,1.51-.522*u+.034*E(1.92,2.42),()=>{
bg('in',-75+145*u,1.12,.22)
serve(360,1014,1.075,'open')
desk(878);register(360,808,.69,t<.19?'—':'$1.00')
if(t>2.18)for(let d of [-1,1])flash(353+173*d,606,1.7*hop(2.2,.55))
},-.05*(1-u))
}else if(t<4.53){
let a=E(3.07,4.45)
bg('out',148-a*45,1.05)
crowd(23-42*a)
actor(228+82*a,1004,1.01+.12*a,1,{look:1,tilt:-.2+.27*a,walk:1-a,right:[120+41*a,-176-117*pop(3.12,.56)],left:[-111,-190],emotion:a>.54?'grin':'calm'})
clock(541,595,.84*pop(3.19,.51),-PI*2*(1-E(3.22,3.87)))
rays(544,479,1.07*hop(3.79,.61))
leaves(-127*a)
}else if(t<7.59){
u=R(4.53,7.59)
bg('road',726-1465*u,1.055,.15)
lunchCar(279+116*u,1026+4*sin(27*t),.98+.06*sin(PI*u),t*9)
let h=pop(5.45,.51)
cloud(398,479,1.17*h,()=>{
g(0,0,.75,()=>{
let k=E(6.49,6.94)
box(-154,-132,308,256,'#bce2e2',14,ink,6)
box(-128,-105,253,208,'#557776',7,ink)
box(-130,66,260,17,ivory,0,ink,4)
for(let i=0;i<5;i++)box(-104,37-i*23,208,28,['#e68a32','#82bc55','#ca4335',gold,ivory][i],10,ink,4)
let w=13+265*(1-E(5.58,6.05)) + k*111
box(154-w,-129,w,253,'#cae6dc',9,ink,6)
line(165-w,-75,165-w,-19,ink,10);if(k>.5){box(50,7,69,37,ivory,4,ink);txt('LUNCH',84,31,18,teal)}
})
})
leaves(-1930*u)
}else if(t<11.28||t>=31.34&&t<32.92){
let again=t>30
u=again?E(31.3,32.86):E(7.52,9.55)
zoom(360,627,1+.12*u,()=>{
bg('out',129+102*u,1.11,.18+.36*u)
let X=868-518*E(7.55,8.5)
sign(X,543,1.13+.12*u,again?1:(.61+.39*pop(8.85,.44)),again?1:pop(10.52,.31),-.057+.027*u)
if(!again)lunchCar(55+181*u,1083,.74,6*u,1,gold,t>10.67?"shock":"calm")
if(again)lunchCar(373,1130,.82,0,1,'#ffb32a','shock')
leaves(264*u)
})
}else if(t<12.34||t>=36.56&&t<39.89){
let replay=t>36
u=replay?E(37.14,39.3):E(11.28,12.37)
bg('out',205-44*u,1.04)
sign(584,622,.65,1,1,.03)
actor(62,824,.56,2,{look:1,emotion:'shock'});actor(202,826,.56,3,{look:1,tilt:.22});actor(348,835,.59,2,{look:-1})
lunchCar(L(-141,457,u),1051-171*u,.91-.4*u,14*u,1,gold,'grin',1-.22*sin(PI*u))
if(replay){g(286,473,pop(38.67,.34),()=>{box(-211,-49,422,99,teal,49,ink,6);txt('+1 CUSTOMER',0,19,52,white)},-.07);rays(212,414,hop(38.74,.47))}
leaves(-194*u)
}else if(t<16.17){
u=E(12.54,14.34)
zoom(360,628+74*u,1+.19*u,()=>{
bg('in',65-102*u,1.12,.14)
actor(125,884,.71,2,{look:1,tilt:.13,emotion:'hmm'})
actor(635,887,.69,3,{look:-1,tilt:-.08,emotion:'calm'})
let q=E(13.4,14.4)
let glance=E(14.24,14.42),change=E(14.57,14.73),flinch=hop(14.55,.35)
let focus=E(14.15,14.46)
box(-90,-60,900,1470,'rgba(37,16,32,'+(.235*focus)+')')
actor(366,964,1.12,0,{look:-.77+.77*glance,emotion:'hmm',headY:7*glance-11*flinch,tilt:.17-.20*q+.06*flinch,body:5*flinch,
 pose:{down:.93*glance-.41*change,surprise:change,lift:flinch,jaw:E(14.66,14.79),awake:t>14.15},
 right:[131+15*change,-177-70*q-23*flinch],left:[-117-12*change,-184-53*q-19*flinch]})
clock(191-338*q,381,.8*(1-q),-PI*E(12.45,13.37))
desk(864);register(356,754,.99,t>=A(46)?'$0.00':'—')
for(let d of [-1,1])rays(365+d*182,660,hop(14.47,.27)*.78)
})
}else if(t<18.99||t>=26.19&&t<28.53){
let voice=t<20,beat=voice?.52*E(16.22,17.13)+.48*E(17.85,18.51):E(26.19,26.65)
zoom(344-32*beat,664-32*beat,1.13+.14*beat,()=>{
bg('out',-18+165*beat,1.09,.84)
let pose=voice?E(16.7,17.16):E(26.42,27.33)
let speaking=voice&&words.some(v=>v.s<=t&&v.e>=t)
let nod=voice?hop(18.38,.24)-.24*hop(18.62,.18):0
lunchCar(252,1090,1.35,0,1,gold,'calm',1,()=>g(10,-267+10*nod,.87,()=>face(1,voice&&t>18.34?'hmm':'calm',.68-.55*nod,.04*sin(6*t)-.13*pose+.09*nod,speaking?.48+.32*sin(27*t):0,{down:-.6*pose+.64*nod,awake:t>18.25&&voice})))
let sc=pop(voice?17.15:26.66,.39)
cloud(415,455,.91*sc,()=>{if(voice)meal(0,73,.77);else{meal(-35,72,.64,'big');meal(87,73,.59,'drink');meal(-132,70,.53,'fries')}})
if(!voice){g(128,543,.47*E(27.48,27.84),()=>{box(-93,-63,186,123,'#904328',9,ink);box(-46,-95,87,30,null,6,ink,10);line(-90,-14,89,-14,ink);box(-19,-29,38,31,gold,7,ink)})}
})
}else if(t<20.62){
zoom(360,610,1.015+.045*E(18.99,19.47),handoff)
}else if(t<23.72){
let x=E(20.58,21.8)-E(21.81,23.61)
bg('out',153-342*x,1.06)
sign(121-337*x,579,.71,1,1,-.08)
lunchCar(240+x*604,1004,.94,12*x)
if(t>21.78){g(360,412,pop(21.77,.29),()=>{box(-171,-50,342,100,'#322331d9',17,white,4);txt('◀◀  REPLAY',0,19,47,white,'Arial')},-.09)
for(let i=0;i<7;i++){let X=(t*1670+i*153)%1140;line(X,498+68*i,X-166,498+68*i,'#fffbde90',4)}}
leaves(-800*x)
}else if(t<26.19){
u=E(23.71,26.35)
bg('out',60-97*u,1.08)
labelBoard(361,481,'DRIVE THRU   ➜')
lunchCar(497+89*u,784,.5,u*2,2,teal)
lunchCar(267+41*u,939,.74,u,1,gold)
lunchCar(-47+41*u,1133,.9,u,3,red)
leaves(-168*u)
}else if(t<31.34||t>=32.92&&t<34.39||t>=39.89&&t<43.24){
let end=t>39,swap=t>32
let ax=swap?(end?42.04:33.08):28.64,k=E(ax,ax+.51),step=swap?(end?E(39.91,41.7):.82):.54
zoom(358,623,1+.14*step,()=>{
bg('in',128-235*step,1.1,.45)
let attention=swap?-.2*hop(ax-.23,.34):-.93*hop(29.39,.68)+.94*hop(30.15,.81)
let recoil=swap?hop(ax+.23,.39):0,react=swap?E(ax+.24,ax+.34):0
let reachL=swap?0:hop(29.45,.53),reachR=swap?0:hop(30.24,.51)
actor(393+57*(1-k)+12*attention,832,1.13,0,{emotion:swap||abs(attention)<.27?'grin':'calm',tilt:.067*sin(t*3.9)+attention*.095,look:attention,headX:8*attention,headY:5*bumpMeal(t)-12*recoil,pose:{down:.82,surprise:react,jaw:swap?E(ax+.29,ax+.4):0,awake:true},
 left:[-134-44*k-42*reachL,-195-93*k-23*bumpMeal(t)+77*reachL-24*recoil],right:[117+38*k+18*reachR,-199-74*k-31*bumpMeal(t)+73*reachR-24*recoil]})
desk(796)
mealTray(360,785,.84,end?'last':swap?'swap':'combo')
if(swap&&!end&&k>.4)for(let j of [-1,1])rays(356+j*206,623,hop(ax+.24,.43))
})
}else if(t<36.56){
u=R(34.37,36.6)
bg('road',626-1316*u,1.04,.13);lunchCar(258+256*u,995,.98,19*u,1,gold,'grin')
g(378,436,pop(34.9,.35),()=>{
bill(0,-90+143*E(35.37,35.95),.88,-.19)
path('M-123 -26H123V103L0 156L-123 103Z',teal,ink,6)
line(-109,-8,109,-8,ivory,4);box(-109,-9,218,100,null,9,'#ffdda389',2)
starburst(119,-26,hop(35.82,.55))
})
leaves(-1400*u)
}else{
// Lift the right-hand slip into the final close-up. From 44.1 s its print stays fixed.
let k=E(43.31,44.08),fade=E(45,45.52),transfer=E(43.31,43.66)
bg('in',-77+132*k,1.12,.65)
serve(360,1024,1.083,'end')
desk(878);register(360,808,.69,'$1.00')
alpha(transfer,()=>box(0,0,720,1280,'#27172ba8'))
if(t>=43.31){
 receipt(360+205*(1-k),552+173*(1-k)-44*sin(PI*k),.704+1.196*k,.14*(1-k)-.121*sin(PI*k),1-E(43.33,43.62)+E(44.12,44.51),fade)
 alpha(1-E(43.32,43.43),()=>thumb(522,807,1,.14,.95))
}
if(t>46.12){
 let v=E(46.12,46.87)
 g(360,767,1,()=>{c.beginPath();c.ellipse(0,0,85,62,-.11,-.85,-.85+TAU*1.055*v);c.strokeStyle=red;c.lineWidth=6;c.stroke()})
}
}
for(let a of [4.36,7.42,11.08,16,23.52,31.16,36.38])rewind(a)
}
function labelBoard(x,y,str){g(x,y,1,()=>{box(-195,-39,390,78,teal,14,ink);txt(str,0,16,44,white,'Arial')},-.04)}
function starburst(x,y,z){flash(x,y,z*1.6)}

const groups=[0,3,4,6,8,10,11,13,14,17,19,22,24,25,27,29,30,32,33,34,36,38,39,41,42,44,46,48,50,51,52,54,56,57,59,61,63,65,67,68,69,72,74,75,77,79,81,82,84,86,87,89,91,93,95,96,97,99,100,102,104,105,107,109,110,111,114,116,118,120,121,123,125,127,129,131,132,134,135,137,139,141,142,144,146,148,149,151,153,155,157]
let film=buf(720,1280),grain=film.getContext('2d'),pic=grain.createImageData(720,1280)
for(let i=0,j=1;i<pic.data.length;i+=4){j=Math.imul(j,16807)+87|0;let a=pic.data;a[i]=a[i+1]=a[i+2]=j>0?255:0;a[i+3]=j>>>28}
grain.putImageData(pic,0,0)
const vig=c.createRadialGradient(360,571,290,360,571,774)
vig.addColorStop(0,'#280e2000');vig.addColorStop(1,'#200f2890')
window.run=(sec,encode=true)=>{
t=sec;c=main;c.lineCap=c.lineJoin='round';box(0,0,720,1280,ink);shot()
box(0,0,720,1280,vig);alpha(.56,()=>c.drawImage(film,0,0))
let j=groups.findLastIndex(i=>t>=A(i)-.03)
if(j>=0){
let w=words.slice(groups[j],groups[j+1]),str=w.map(v=>v.w).join(' ')
if(t<w.at(-1).e+.175)g(360,t>=43.24?958:t>=18.99&&t<20.62?1000:(t>=16.17&&t<18.99||t>=26.19&&t<28.53)?981:910,1+.047*hop(A(groups[j]),.13),()=>{
c.font='900 48px "Arial Black"';c.textAlign='center'
c.strokeStyle='#170f18';c.lineWidth=11;c.shadowColor='#130d16';c.shadowBlur=8;c.shadowOffsetY=4;c.strokeText(str,0,0,640);c.shadowColor='transparent';c.fillStyle=white;c.fillText(str,0,0,640)
})}
if(!encode)return
return canvas.toDataURL('image/jpeg',.962).split(',')[1]}
