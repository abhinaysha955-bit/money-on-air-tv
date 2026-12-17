// MO A1. Curves are in the art director's 1672 x 941 lineup space.
// Facial features blend numerically. The aerial, cabinet, screen, eyelids,
// eyebrows, gaze and mouth are drawn separately at the output resolution.
(() => {
'use strict'
const {sin,cos,PI,min,max,abs}=Math,cl=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,v)=>a+(b-a)*v
const plum='#2c1021',cream='#ffecc2',navy='#152131'
const base={lift:0,asym:0,slant:0,arch:1,eye:1,pupil:1,upper:0,lower:0,smile:.5,open:0,width:1,round:0,crook:0,cheek:0,tilt:0,dx:0,dy:0,mask:0}
const styles={
 anchor:{lift:1,asym:.75,slant:.03,smile:1,open:.36,crook:.48,dx:.67,tilt:-.014},
 neutral:{arch:.48,smile:.07,eye:.93,width:.82},
 friendly:{smile:.94,open:.28,cheek:.18,dy:-.04},
 delighted:{lift:1,smile:1,eye:.95,lower:.28,open:.76,width:1.18,cheek:.8},
 laughing:{lift:.86,smile:1,lower:1,open:1,width:1.22,tilt:-.085,cheek:.87},
 excited:{eye:1.17,pupil:.93,lift:1.22,arch:1.06,smile:.82,open:.92,width:1.2,tilt:.066},
 proud:{asym:.28,upper:.44,arch:.46,smile:1,crook:.71,open:.35,tilt:-.095},
 curious:{eye:1.04,asym:1.05,lift:.8,dy:-.25,dx:.48,tilt:.115,smile:.24,open:.18,width:.72,round:.27},
 thinking:{arch:.5,asym:.65,upper:.31,dx:.74,dy:-.75,tilt:-.078,smile:-.19,width:.6,crook:.57},
 skeptical:{asym:1.12,upper:.48,slant:.38,smile:-.38,crook:.6,dx:-.51,tilt:.069,width:.82},
 confused:{asym:1.07,arch:.81,lift:.43,slant:-.4,width:.86,smile:-.28,open:.24,crook:-.61,tilt:-.117},
 unimpressed:{upper:.78,arch:.02,smile:0,crook:-.1,width:.71,dx:.63},
 serious:{slant:.54,arch:.26,upper:.21,smile:-.08,width:.88},
 determined:{slant:1.02,arch:.3,lift:-.27,upper:.31,smile:.4,crook:.4,dx:.3},
 angry:{slant:1.27,lift:-.39,arch:.17,upper:.46,smile:-.74,open:.29,mask:1,tilt:-.03},
 worried:{slant:-.92,lift:.47,eye:1.02,pupil:.93,smile:-.62,width:.88,dy:.1},
 sad:{slant:-.91,upper:.29,arch:.65,dy:.74,tilt:.055,smile:-.94,width:.79},
 shocked:{eye:1.23,pupil:.59,lift:1.49,arch:1.07,round:1,open:.85,smile:0,width:.74},
 scared:{eye:1.16,pupil:.66,lift:1.19,slant:-.91,smile:-.6,open:.86,width:1.19,tilt:.058},
 relieved:{eye:1,lower:1,arch:.66,smile:.74,width:.73,tilt:.061,cheek:.38},
 embarrassed:{slant:-.46,cheek:1,dx:-.65,dy:.57,tilt:.08,smile:.62,open:.31,crook:-.62},
 sly:{upper:.51,slant:.45,asym:.79,dx:.8,smile:.98,crook:.97,open:.35,tilt:-.07},
 wink:{smile:.96,open:.48,asym:-.48,tilt:-.093,cheek:.5,wink:1},
 amazed:{lift:1.17,eye:1.16,smile:.12,open:.67,round:.9,width:.77,dy:-.5},
 puzzled:{asym:-.92,slant:-.27,upper:.16,open:.17,smile:-.47,dx:.26,width:.65,crook:.82,tilt:.095},
 disappointed:{upper:.55,slant:-.51,smile:-.54,dy:.53,tilt:.076},
 confident:{smile:.82,asym:.55,upper:.22,crook:.57,tilt:.044,open:.22},
 listening:{eye:1.04,lift:.55,slant:-.13,smile:.35,tilt:.133,dx:.62,dy:-.14}
}
base.wink=0
function expression(name='anchor',previous,blend=1){
 if(!Object.hasOwn(styles,name))throw RangeError('Unknown MO expression '+name)
 const a={...base,...styles[previous]},b={...base,...styles[name]}
 if(previous&&blend<1) for(const k in b)b[k]=mix(a[k],b[k],cl(blend))
 return b
}
function draw(c,{face:f,time,gazeX,gazeY,yaw,pitch,blink,wink,antenna,voice,brow,jaw,accent}){
 const path=(str,col,edge=null,w=5)=>{let p=new Path2D(str);if(col){c.fillStyle=col;c.fill(p)}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}return p}
 const line=(x,y,u,v,col,w)=>path('M'+x+' '+y+'L'+u+' '+v,null,col,w)
 const oval=(x,y,a,b,col,stroke=null,w=5,r=0)=>{
   let p=new Path2D();p.ellipse(x,y,max(.01,a),max(.01,b),r,0,2*PI)
   if(col){c.fillStyle=col;c.fill(p)}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}return p
 }
 const grad=(x,y,X,Y,...colors)=>{const g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v));return g}
 const gold=grad(366,64,390,109,'#fff791','#ffb600','#e87905')
 const a=.70+antenna,ax=286+142*sin(a),ay=192-142*cos(a)
 line(286,192,ax,ay,plum,18);line(286,192,ax,ay,'#f59c04',10);line(285,190,ax-2,ay-2,'#fff2a4',3.4)
 oval(ax,ay,26,26,gold,plum,5.5);oval(ax-8,ay-10,10,6,'#fff9c2',null,1,-.69)
 oval(293,198,57,44,grad(240,151,324,185,'#ff985b','#fc3024','#a71012'),plum,6)
 oval(271,168,9,4,'#ffebb9',null,0,-.48)
 // Outer shell stays rigid while the front plate rotates into perspective.
 const shell='M83 360C78 282 81 232 132 210Q174 190 245 190C335 187 397 198 431 238C460 269 463 353 439 412C422 451 368 454 271 458C187 463 128 459 107 427Q88 399 83 360Z'
 const outline=path(shell,grad(98,219,401,440,'#ff6d30','#ef291c','#d11914','#9e0e11'),plum,7)
 c.save();c.clip(outline)
 path('M344 193Q443 211 429 354Q424 441 361 452L486 459V182Z','#6912247a')
 path('M122 427C83 378 79 267 130 226Q183 179 338 206C230 198 152 216 116 267Q88 319 122 427Z','#ffa34d99')
 path('M127 236Q152 209 214 210Q168 217 132 241Q119 245 127 236Z','#ffe49b')
 oval(113,254,8,3,'#ffcd7c',null,1,-1.07);oval(177,215,5,2,'#fff8b6')
 for(let j=0;j<3;j++)path('M'+(433-j*2)+' '+(318+j*20)+'l14 8 -2 10 -13 -7Z','#340f22')
 c.translate(yaw*26,pitch*6);c.translate(260,324);c.scale(1-.096*abs(yaw),1-.04*abs(pitch));c.translate(-260,-324)
 path('M112 310C111 242 145 223 245 219C336 216 358 236 364 316C372 418 353 432 268 437C149 445 115 439 112 310Z',grad(132,238,344,420,'#fffad5','#ffe2a1','#ffedbd'),'#a12719',2)
 let screen=path('M126 310C128 251 161 239 241 236C322 233 345 249 350 318C357 405 342 419 265 424C156 431 127 427 126 310Z',grad(160,240,292,422,'#253444','#12202f','#162333'),navy,2)
 c.save();c.clip(screen)
 path('M120 309C131 246 186 236 302 235Q135 226 124 355Z','#a3c2cb2d')
 c.translate(4*yaw+4*(gazeX-.75),4*pitch+gazeY*2)
 for(let d of [-1,1]){
  const x=251+d*48,y=332-d*6
  const h=cl(f.eye*35,25,44),w=f.eye*29.6
  const raised=cl(f.lift*6+brow*10+accent*2,-9,12)
  const asym=d*f.asym,shut=max(blink, d===1?max(wink,f.wink):0)
  const up=cl(f.upper+(f.upper>.01?.095*asym:0),0,.92)
  const happy=f.lower>.56
  let lower=f.lower
  if(f.cheek>0)oval(x+18*d,y+35,16,6,'rgba(255,159,110,'+.69*f.cheek+')',null,1,.13*d)
  let bh=y-47-raised+asym*5+4*Math.max(0,asym)
  let bend=cl(f.arch-2.43*asym,-1.32,1.41)
  c.save();c.translate(x-5,y);c.rotate(-.08)
  // A tilted lid cuts the eye, independently of the eyebrow.
  if(shut>.91||lower>.91){
     path('M-22 4 Q0 '+(happy||d===1&&(wink||f.wink)?-17:19)+' 22 3',null,cream,8)
  }else{
    c.save()
    let top=-h+up*h*1.52,bot=h*(1-lower*1.46),sl=f.slant*d*11
    let span=(1-shut)*(1-min(1,lower)*.39)
    c.translate(0,-4*lower);c.scale(1,max(.08,span))
    let iris=oval(0,0,w,h,null)
    c.clip(iris)
    let cut=new Path2D('M-56 '+(top+sl*1.8)+'L56 '+(top-sl*1.8)+'V'+bot+'H-56Z')
    c.clip(cut);c.fillStyle=cream;c.fillRect(-52,-60,104,120)
    let px=cl(gazeX,-1,1)*(w*.69)+1.3-d*1.15,py=-3+gazeY*h*.48
    oval(px,py,14*f.pupil,17.9*f.pupil,navy)
    c.restore()
  }
  c.restore()
  let slope=cl(-d*f.slant*17-6-asym*3.64,-22,22)
  let L=cl(bh-slope+4,254,310),R=cl(bh+slope+2,254,310),mid=cl(bh-19*bend,245,308)
  // Brow profiles retain the tapered ends of the ink drawing.
  path('M'+(x-50)+' '+L+' Q'+(x-32)+' '+(mid-6)+' '+(x+11)+' '+(R-4)+' Q'+(x+21)+' '+(R+4)+' '+(x+11)+' '+(R+7)+' Q'+(x-20)+' '+(mid+7)+' '+(x-44)+' '+(L+5)+' Q'+(x-53)+' '+(L+10)+' '+(x-50)+' '+L,cream)
 }
 const active=!!(voice&&voice.shape!=='rest'),closed=active&&voice.shape==='MBP'
 const open=cl(jaw??(active?voice.open:f.open)),round=active?voice.round:f.round
 let width=active?mix(27,43,voice.wide):33*f.width
 width*=1-.35*round
 let smile=f.smile*(active?.48:1)*(1-round*.89)
 c.save();c.translate(253+f.crook*4,386-5*open+3*round);c.rotate(-.051-f.crook*.158)
 let high=-7*smile,mid=11*smile
 if(closed||open<.055){
   path('M'+(-width)+' '+high+' Q0 '+mid+' '+width+' '+high,null,cream,5.7)
 }else if(!active&&f.smile<-.46&&f.open>.4){
   path('M-36 9 Q-5 -37 35 6 Q37 16 22 12 Q0 6 -20 15 Q-39 23 -36 9','#451226',cream,4)
   path('M-19 12 Q1 4 20 10 Q-8 0 -19 12','#ff987c')
 }else if(round>.66){
   let h=8+14*open
   oval(0,4,width*.82,h,plum,cream,4)
   if(open>.47)oval(0,h*.64,width*.55,4.2,'#f57c66')
 }else{
   let h=2+42*open
   let mp='M'+(-width)+' '+high+'Q0 '+mid+' '+width+' '+high+'C'+(width*.92)+' '+(h+high*.24)+' '+(-width*.77)+' '+(h+7*smile)+' '+(-width)+' '+high+'Z'
   if(!active&&open<=.36&&smile>.1)path(mp,cream,cream,2.6)
   else{
     let m=path(mp,'#441526',cream,3.2)
     c.save();c.clip(m)
     let th=active?voice.teeth:max(.57,f.mask)
     let tongue=active?voice.tongue:.78*(1-f.mask)
     if(th>.07)path('M-55 -34H55V'+(high+6*th)+'Q0 '+(mid+12*th)+' -55 '+(high+5*th)+'Z',cream)
     if(tongue>.05)oval(6,h*.84+4-7*tongue,width*.69,14*tongue,'#ff896e')
     c.restore()
   }
 }
 c.restore();c.restore()
 for(let j=0;j<2;j++){
   let x=392+j*2,y=281+j*60
   oval(x+2,y+4,23,24,'#881323')
   oval(x,y,22,22,grad(x-19,y-15,x+17,y+16,'#fff8ac','#ffbf05','#ffa900','#e37904'),plum,4)
   line(x-13,y+14,x+13,y-14,'#ad5403',4.6)
   oval(x-11,y-11,7.1,4.2,'#fffbbe',null,1,-.93)
 }
 c.restore()
}
globalThis.MOHead=Object.freeze({names:Object.keys(styles),expression,draw})
})()
