// MO • A1 Anchor. One continuous timeline, independent of the order frames are sampled.
(() => {
'use strict'
const {min,max,sin,cos,exp,abs,PI}=Math,TAU=2*PI,cl=(x,a=0,b=1)=>min(b,max(a,x))
const ease=x=>(x=cl(x),x*x*(3-2*x)),mix=(a,b,k)=>a+(b-a)*k
const motionNames=['idle','nod','shake','tilt','doubleTake','lean','bow','recoil','laugh','shrug','hop','crouch','sit','walk','run','turn','peek','emphasis']
const expr=MOHead.names,gestures=MOArms.presets
function validate(value,available,label){
 if(!available.includes(value))throw new RangeError('Unknown MO '+label+' '+value)
}
const channels=['expression','gesture','motion','prop','lookX','lookY','yaw','pitch','tilt','lean','brow','x','y','scale','direction','intensity']
function sampleTrack(track,time,defaults={}){
 let out={...defaults}
 for(const channel of channels){
   let prev,now
   for(const cue of track){
    if(cue.at>time)break
    if(cue[channel]!==undefined){prev=now;now=cue}
   }
   if(!now)continue
   const dur=now.blend??.26, age=time-now.at,blend=dur>0?ease(age/dur):1
   const v=now[channel],old=prev?.[channel]??defaults[channel]??v
   out[channel]=typeof v==='number'&&channel!=='direction'?mix(old,v,blend):v
   if(typeof v==='string'){
     const key=channel.charAt(0).toUpperCase()+channel.slice(1)
     out['prev'+key]=old
     out[channel+'Blend']=blend
     out[channel+'Age']=age
     out['prev'+key+'Age']=time-(prev?.at??0)
   }
 }
 return out
}
function blinkAt(time,offset=0){
 const p=((time+offset)%8.83+8.83)%8.83
 let v=0
 for(let b of [1.63,4.84,5.075,7.79]){
    const d=p-b
    if(d>-.070&&d<.112)v=max(v,d<=0?ease((d+.070)/.070):1-ease(d/.112))
 }
 return v
}
function movement(name,age,o){
 const q={roll:0,nod:0,yaw:0,dx:0,dy:0,sway:0,antenna:0,crouch:0,hop:0,sit:0,walk:0,run:0,accent:0,gaze:0}
 const period=o.period??(name==='run'?.63:name==='walk'?1.04:2.3)
 const b=o.repeat?age%period:age,fade=(a,l)=>ease((b-a)/l),pulse=(a,h)=>sin(cl((b-a)/h)*PI)**2
 const spring=(at,hz=20,k=8)=>b<at?0:sin((b-at)*hz)*exp(-(b-at)*k)
 switch(name){
   case 'nod':q.nod=.95*pulse(.06,.41)+.58*pulse(.48,.34)-.25*pulse(0,.2);q.antenna=.22*spring(.26);break
   case 'shake':q.yaw=.91*sin(b*15)*pulse(0,1.13);q.roll=.043*q.yaw;q.gaze=-.45*q.yaw;break
   case 'tilt':q.roll=.144*(fade(0,.46)-fade(1.38,.58));q.antenna=.13*spring(.42);break
   case 'doubleTake':
     q.gaze=fade(.04,.09)-1.9*fade(.29,.11)+1.46*fade(1.39,.32)
     q.yaw=.8*fade(.12,.16)-1.6*fade(.41,.2)+.8*fade(1.34,.35);q.roll=.11*q.yaw
     q.nod=-.72*pulse(.41,.56);q.dx=-21*pulse(.4,.63);q.antenna=.62*spring(.55,23,5);q.accent=pulse(.37,.66);break
   case 'lean':q.sway=.112*(fade(0,.42)-fade(1.3,.56));q.nod=4*q.sway;break
   case 'bow':q.nod=1.27*(fade(0,.49)-fade(1.1,.56));q.crouch=.57*q.nod;q.sway=.047*q.nod;q.antenna=.19*spring(1.57);break
   case 'recoil':q.sway=-.122*pulse(.09,.74);q.nod=-.83*pulse(.07,.59);q.antenna=.43*spring(.34);q.crouch=.44*pulse(.39,.58);break
   case 'laugh':q.dy=7*sin(b*19)*pulse(0,1.95);q.nod=-.37*pulse(.1,1.44)+.056*q.dy;q.antenna=.16*spring(.27);break
   case 'shrug':q.dy=-16*pulse(0,1.05);q.roll=.085*pulse(.14,1.04);break
   case 'hop':{
     const u=cl((b-.24)/.47)
     q.crouch=.77*pulse(.015,.23)+.91*pulse(.705,.28);q.hop=4*u*(1-u)
     q.nod=.5*q.crouch-.46*q.hop;q.antenna=.34*spring(.25)+.4*spring(.74,19,6);break
   }
   case 'crouch':q.crouch=fade(0,.44)-fade(1.45,.53);q.nod=q.crouch*.83;break
   case 'sit':q.sit=fade(0,.57);q.nod=.44*pulse(.18,.74);break
   case 'run':case 'walk':q.walk=1;q.run=+(name==='run');break
   case 'turn':q.yaw=.98*(fade(.17,.44)-fade(1.43,.39));q.gaze=fade(0,.16)-fade(1.32,.27);q.sway=.069*q.yaw;break
   case 'peek':q.dx=42*pulse(.14,1.92);q.sway=.165*pulse(.08,1.98);q.roll=.072*pulse(.08,1.83);q.gaze=.97*pulse(.01,1.91);break
   case 'emphasis':q.nod=.68*pulse(.13,.37);q.accent=pulse(.03,.55);q.dy=-8*pulse(.01,.29);q.antenna=.28*spring(.3);break
 }
 return q
}
function pose(time,opts={}){
 const o=opts.track?sampleTrack(opts.track,time,opts):opts
 const age=o.age??time,m=o.motion??'idle',e=o.expression??'anchor',d=o.direction===-1?-1:1
 const gesture=o.gesture??(['run','walk'].includes(m)?'walk':'present'),prop=o.prop??'none'
 validate(m,motionNames,'motion');validate(gesture,gestures,'gesture')
 if(typeof prop!=='function')validate(prop,MOArms.props,'prop')
 const f=MOHead.expression(e,o.prevExpression,o.expressionBlend??o.blend??1)
 let ma=o.motionAge??age
 const q=movement(m,ma,o),u=o.motionBlend??o.blend??1
 if(u<1&&o.prevMotion){
    const h=movement(o.prevMotion,o.prevMotionAge??age,o)
    for(let id in q)q[id]=mix(h[id],q[id],u)
 }
 const I=cl(o.intensity??1,0,1.4)
 for(let id in q)if(!['run','walk','sit','hop'].includes(id))q[id]*=I
 let period=o.period??(q.run>.5?.63:1.04)
 const phase=((o.phase??(ma/period))%1+1)%1,step=TAU*phase
 const stride=o.stride??(240+q.run*132),slide=(o.travel&&q.walk?d*stride*(ma/period)*(o.scale??1):0)
 const breath=o.still?0:sin(time*3.15-.23),shift=o.still?0:sin(time*1.63)*.009
 const accent=cl((o.accent||0)+q.accent)
 const swing=sin(step)*q.walk,impact=cos(2*step)*q.walk
 const air=68*q.hop
 const hipX=q.dx*.34+5*swing,hipY=q.dy*.34+q.crouch*42+q.sit*60-air+q.walk*1.8+impact*(5+4*q.run)
 const roll=q.sway*d+shift+(o.lean||0)+.031*swing+.046*d*q.run
 const yaw=cl((o.yaw??0)+q.yaw*d+.46*d*q.walk+.06*swing,-1,1)
 const pitch=cl((o.pitch??0)+q.nod,-1.25,1.55)
 const blink=cl(o.blink??(o.still?0:blinkAt(time,o.blinkOffset)))
 const tie=cl(-roll*1.5+.04*breath+.13*swing+.105*q.hop,-.26,.26)
 const leftRight=o.gestureAge??age
 const arms=MOArms.solve({...o,gesture,prop,prevGesture:o.gestureBlend===1?gesture:o.prevGesture,prevProp:o.propBlend===1?prop:o.prevProp,blend:min(o.gestureBlend??o.blend??1,o.propBlend??1),age:leftRight,prevAge:o.prevGestureAge,time,walk:q.walk,phase:d<0?(phase+.5)%1:phase})
 const voice=o.voice??(o.speech?MOVoice.sample(time-(o.speech.offset??0),o.speech):null)
 const body={...q,stool:o.stool!==false,tie,hipX,hipY,air,phase,stride,direction:d,shadow:cl(o.shadow??1)}
 const head={face:f,time,blink,voice,yaw,pitch,brow:o.brow??0,jaw:o.jaw,accent,wink:o.wink||0,
    gazeX:cl(o.lookX??mix(f.dx,d*q.gaze,cl(abs(q.gaze)*1.45)),-1,1),gazeY:cl(o.lookY??(f.dy+.28*pitch),-1,1),
    antenna:cl((o.antenna||0)+q.antenna+.04*breath-.05*impact+.096*swing-.43*roll,-.83,.71),
    x:q.dx*.66+10*yaw,y:2.7*breath+21*pitch+q.dy*.66+.43*impact-6*accent,
    angle:f.tilt+q.roll*d+.02*swing+(o.tilt??0)-.33*roll}
 const root={x:(o.x??275)+slide,y:o.y??808,scale:o.scale??1}
 return {time,body,head,arms,roll,root,breath,gesture,expression:e,motion:m}
}
function draw(c,time,options={}){
 const p=pose(time,options),b=p.body,h=p.head,r=p.root
 c.save()
 try{
  c.lineCap='round';c.lineJoin='round'
  c.translate(r.x,r.y);c.scale(r.scale,r.scale);c.translate(-275,-808)
  const model=c.getTransform(),feet=MOBody.legs(c,b)
  c.translate(275+b.hipX,635+b.hipY+2*p.breath);c.rotate(p.roll);c.translate(-275,-635)
  const torso=c.getTransform()
  MOArms.draw(c,p.arms,'back');MOBody.jacket(c,b)
  c.save()
  c.translate(273+h.x,427+h.y);c.rotate(h.angle);c.scale(1,1-.046*Math.abs(h.pitch));c.translate(-273,-427)
  const head=c.getTransform()
  MOHead.draw(c,h)
  c.restore()
  MOArms.draw(c,p.arms,'front')
  const pos=(m,x,y)=>({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f})
  p.anchors={left:pos(torso,p.arms.left.x,p.arms.left.y),right:pos(torso,p.arms.right.x,p.arms.right.y),eyes:pos(head,245+26*h.yaw,330),feet:feet.map(f=>pos(model,f.x,f.y))}
  return p
 }finally{c.restore()}
}
globalThis.MO=Object.freeze({pose,draw,sampleTrack,expressions:expr,gestures,motions:motionNames,props:MOArms.props,visemes:MOVoice.shapes})
})()
