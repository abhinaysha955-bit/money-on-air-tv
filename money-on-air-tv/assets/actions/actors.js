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
let i=stage[n]=new Image();i.src=window.data?window.data[n]:'../vertical/'+n+'.png';await i.decode()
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
let lid=PerformanceArt.lids(who,awake),blink=lid>.84
for(let side of [-1,1])g(side*35+look*15,10,1,()=>{
if(glass)o(0,1,31,29,'#cff8fb38',ink,5)
if((emotion==='grin'&&surprise<.08)||blink)path('M-12 5Q0 -10 13 4',null,ink,6)
else if(surprise>.02){
  let v=surprise
  o(0,3*down,7+13*v,9+12*v,white,ink,2+2*v)
  o(look*6,1+down*(3+6*v),5,7,ink)
}
else if(emotion==='tight'){line(-11,-8,10,1,ink,6);line(10,1,-11,9,ink,6)}
else{
const eyeY=2+8*down,eyeX=look*5,eyeH=(emotion==='hmm'?7:11)*(1-lid)
o(eyeX,eyeY,6,eyeH,ink)
if(eyeH>6)o(eyeX-1.4,eyeY-eyeH*.42,1.45,1.75,'#fff8d9')
if(girl)line(-7,-8+8*down,7,-8+8*down,ink,3)}
let h=L(emotion==='hmm'?-16+side*6:-21,-29,surprise)-7*lift
let sl=side*L(emotion==='hmm'?7:-2,-2,surprise)
line(-13,h-sl,14,h+sl,ink,5)
})
if(glass)line(-5+look*15,8,5+look*15,8,ink,5)
g(look*20,48,1,()=>{
if(speak&&typeof speak==='object'&&(speak.open>.027||speak.shape==='MBP'))PerformanceArt.mouth(speak)
else if((typeof speak==='number'&&speak>.14)||jaw>.02){let h=jaw>0?3+12*jaw:6+15*speak;o(0,0,14+5*(Number(speak)||0),h,ink);o(0,h*.48,9,h*.25,'#f77f6a')}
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
txt(episode.story.restaurant,0,-105,25,ink,'Georgia',208);txt('DRIVE THRU',0,-79,16,ink,'Consolas')
line(-98,-64,98,-64,ink,2)
txt(episode.story.product,0,-37,17,ink,'Consolas',211)
box(-102,-12,204*mark,55,gold,3);txt('TOTAL  '+money(episode.cost.sale),0,23,25,ink,'Consolas',209)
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
cap(episode.story.sign[0],0,-114,47,red,380);cap(episode.story.sign[1],0,-71,39,red,389)
meal(-82+75*(1-price),133,.89*v)
if(price)g(114,38,price,()=>{o(0,0,84,84,red,ink,5);cap(money(episode.cost.sale).replace('.00',''),0,26,75,white,140)},-.1)
},rot)}
function lunchCar(x,y,z,drive=0,k=1,color='#f4a529',feel='calm',squash=1,performance=null){
mirrored(x,y,z,()=>{
g(0,0,1,()=>{
let moving=abs(drive)>.001
let jolt=0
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
