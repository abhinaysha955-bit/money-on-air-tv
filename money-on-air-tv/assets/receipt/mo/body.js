// Hand-drawn A1 wardrobe and lower-body rig. Feet end at y = 808.
(() => {
'use strict'
const {abs,sin,cos,max,min,PI,hypot}=Math,ink='#2b1022',light='#ffedc9',gold='#ffbf07',TAU=2*PI
function tools(c){
 function paint(p,a,b,d=5){
   if(a){c.fillStyle=a;c.fill(p)}
   if(b){c.strokeStyle=b;c.lineWidth=d;c.stroke(p)}
 }
 const path=(s,a,b,d)=>paint(new Path2D(s),a,b,d)
 const line=(x,y,u,v,c,w)=>path('M'+x+' '+y+'L'+u+' '+v,null,c,w)
 const oval=(x,y,a,b,color,edge,w)=>{let p=new Path2D;p.ellipse(x,y,a,b,0,0,TAU);paint(p,color,edge,w)}
 const grad=(x,y,u,v,...colors)=>{const g=c.createLinearGradient(x,y,u,v);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
 return {path,line,grad,oval}
}
function jacket(c,p){
 const {path,grad,line,oval}=tools(c)
 const coat=grad(165,452,375,635,'#604250','#392f41','#292334','#39283a')
 const outline='M198 495Q199 468 228 454Q269 438 317 452Q347 458 350 502Q347 555 363 628Q315 656 200 635Q210 570 198 495Z'
 path(outline,coat,ink,6.5)
 path('M206 486Q218 468 239 463L217 510L227 564L211 567Z','#ffcb8826')
 // Broad shirt front, collar points, tie and lapels have separate boundaries.
 path('M229 451L302 447L321 465L289 570L243 512Z',light,ink,4)
 path('M240 451L277 470L259 495L232 474Z','#fff2d4',ink,3)
 path('M278 469L304 448L316 486L304 497Z','#fff3cf',ink,3)
 c.save();c.translate(281,488);c.rotate(p.tie);c.translate(-281,-488)
 path('M274 481L269 527L288 557L305 529L290 482Z',grad(265,511,305,507,'#ffa700','#ffce13','#e07c04'),ink,4)
 path('M274 490L283 489L272 521Z','#ffe241')
 c.restore()
 path('M264 474L275 464L291 464L297 476L291 489L273 490Z',grad(270,468,288,489,'#ffde28','#f39a00'),ink,3.7)
 path('M270 474L276 468H286','#ffdf4f','#ffea7b',2)
 path('M223 455L201 472L212 490L230 492L217 502L287 566L300 554Q262 517 235 456Z',grad(207,470,300,551,'#3c3447','#30283c'),ink,3.5)
 path('M304 450L331 464L326 487L318 491L335 500L280 570L266 565Q306 513 304 450Z','#282232',ink,3.5)
 path('M308 533L346 529L345 521L310 524Z','#231c2c',ink,2)
 path('M315 524L332 500L342 505L345 521Z','#dfa509',ink,2.5)
 path('M321 523L333 503L335 521Z','#ffd627')
 path('M197 586L245 592L244 602L196 598Z','#382a3b',ink,2.4)
 path('M335 588L355 582L356 595L336 600Z','#382a3b',ink,2.4)
 path('M279 569Q253 588 253 639',null,'#211a29',2.8)
 path('M206 622Q245 642 360 623L360 627Q321 649 205 633Z','#160d2357')
 for(let [x,y] of [[263,568],[311,567],[265,607],[313,606]]){
  oval(x+1,y+3,11,11,'#25142780')
  oval(x,y,10.2,10.2,grad(x-5,y-8,x+7,y+7,'#ffec80','#ffc400','#d7730a'),ink,2.6)
  oval(x-3.5,y-4,3,2,'#fffae1')
 }
}
function shoe(c,x,y,dir,angle){
 const {path,grad,line}=tools(c)
 c.save();c.translate(x,y);c.rotate(angle);c.scale(dir,1)
 path('M-30 -7Q-34 -38 -22 -48L-6 -48Q14 -68 29 -51L36 -42Q68 -41 68 -9Q39 4 -30 -7Z',grad(-2,-48,1,-4,'#fd492c','#c51015','#9f0a19'),ink,6)
 path('M-29 -23Q20 -13 67 -22L68 -8Q39 4 -30 -6Z',grad(1,-22,0,-2,'#fff6cf','#ffd4ad'),ink,4)
 path('M-23 -46L-7 -45L4 -19L-18 -21Z','#ffb14355')
 path('M22 -22Q31 -47 50 -37L59 -31Q38 -35 26 -22Z',light)
 path('M-6 -44Q11 -61 27 -42M1 -36Q18 -52 35 -36',null,ink,9)
 path('M-6 -44Q11 -61 27 -42M1 -36Q18 -52 35 -36',null,light,4.5)
 line(39,-31,48,-31,'#ffc69d',2.4)
 c.restore()
}
function foot(p,d){
 // Phase zero is the first heel strike. The planted shoe has equal and
 // opposite ground velocity to the advancing root for the full stance.
 const q=(p.phase+(d===1?0:.5))%1,run=p.run
 const stance=.50-.135*run, u=max(0,(q-stance)/(1-stance))
 const stride=p.stride,reach=.5*stride*stance,advance=p.direction
 const x=q<stance?reach-stride*q:-reach+2*reach*u-stride/(2*PI)*sin(TAU*u)
 const lift=(39+40*run)*sin(PI*u)**1.55
 const roll=(.30+.09*run)*sin(TAU*u)*sin(PI*u)
 return {
  d,q,u,angle:p.walk*advance*roll+p.hop*d*.17,
  x:272+55*d+p.walk*(advance*x-32*d)+d*p.crouch*13+p.sit*(21*d+18),
  y:808-lift*p.walk-p.air-p.sit*6,
  hipX:272+38*d+p.hipX,hipY:617+p.hipY,
  dir:p.walk>.48?advance:d
 }
}
function leg(c,f,p){
 const {path,line,grad}=tools(c)
 const x=f.hipX,y=f.hipY,a=f.x,b=f.y-42,dx=a-x,dy=b-y
 const len=max(hypot(dx,dy),.001)
 const depth=max(0,80*80-len*len*.25)**.5
 const dir=p.walk>.08?p.direction:f.d
 const bend=depth*(.12+.73*p.walk+.58*p.crouch)+25*p.sit
 const kx=(x+a)*.5+dir*bend*dy/len,ky=(y+b)*.5-dir*bend*dx/len-21*p.sit
 const legPath='M'+x+' '+y+' L'+kx+' '+ky+' L'+a+' '+b
 path(legPath,null,ink,59)
 path(legPath,null,grad(x-26,y-4,a+34,b,'#241c2b','#3b3040','#272232'),48)
 path('M'+(x-16)+' '+(y+18)+' L'+(kx-16)+' '+ky+' L'+(a-15)+' '+(b-12),null,'#ffdc9a1c',6)
 line(a-18,b-10,a+17,b-13,'#1e17253d',3)
 shoe(c,a,f.y,f.dir,f.angle)
}
function stool(c,p){
 const {line,path,grad,oval}=tools(c)
 c.save()
 c.globalAlpha*=p.sit
 for(const side of [-1,1]){
   line(277+side*92,686,277+side*109,804,ink,16)
   line(277+side*92,686,277+side*109,798,'#a95531',9)
   line(275+side*102,750,275+side*65,710,ink,9)
 }
 line(176,766,376,766,ink,11);line(176,765,376,765,'#b67a46',5)
 path('M151 660Q147 654 155 646Q175 629 275 629Q388 629 398 645Q407 685 386 693Q284 707 167 694Q152 693 151 660',grad(240,640,240,700,'#dc8e3b','#a94a2c','#532535'),ink,6)
 oval(275,654,124,24,'#df883e',ink,5)
 c.restore()
}
function legs(c,p){
 const feet=[foot(p,-1),foot(p,1)]
 if(p.shadow){
  let {oval}=tools(c)
  c.save()
  c.globalAlpha*=p.shadow*(1-.38*p.hop)
  oval(271,805,171+48*p.walk,14,'#35112555')
  for(const f of feet){
    let z=max(0,1-(808-f.y)/64)
    if(z>.01){oval(f.x+f.dir*12,806,67*z,7*z,'#210a2180')}
  }
  c.restore()
 }
 if(p.stool&&p.sit>0)stool(c,p)
 for(let f of feet)leg(c,f,p)
 return feet
}
globalThis.MOBody=Object.freeze({legs,jacket})
})()
