// MO A1 • Arm and hand controls, in the same space as the approved drawing.
// Positive x points to screen right. Every position is a function of time.
(function(){
  'use strict';
  const ink='#251121', cream='#fff2da', red='#d62c24', amber='#ffbd09';
  const {sin,cos,min,max,hypot,atan2,PI}=Math, mix=(a,b,q)=>a+(b-a)*q;
  const sat=x=>max(0,min(1,x)), wrap=x=>atan2(sin(x),cos(x));
  const presets=['present','rest','point','wave','think','shrug','explain','celebrate','crossed','count','walk','offer','hold','thumbsUp','stop','compare','listen','welcome'];
  const hands=['open','fist','grip','point','thumbsUp','count','palm'];
  const props=['none','mic','receipt','bill','coin','pointer'];
  // Each key poses the grip, elbow and hand separately so the hand stays
  // readable even when the line of the sleeve changes.
  function pose(name,age,phase,walk,prop){
    const a=age, w=sin(a*4.1), b=sin(a*2.8), beat=sin(a*5.2);
    const L=[191,601,149,527,'fist',0], R=[444,501,365,533,'open',-.015];
    const idleL=[169,631,159,563,'fist',-.2], idleR=[383,631,394,563,'fist',-.2];
    const rightHold=[437,529,381,558,'grip',-.08];
    let pair;
    switch(name){
      case 'rest':pair=[idleL,idleR];break;
      case 'point':pair=[L,[484,468+4*b,399,508,'point',-.21+.04*b]];break;
      case 'wave':{
        const swing=sin(9.2*a)*(.76+.24*cos(2.5*a));
        pair=[L,[481+25*swing,404+6*swing*swing,418+5*swing,492,'palm',.21+.47*swing]];
        break;
      }
      case 'think':pair=[[305,560,183,562,'fist',-.08],[310,455+2*b,370,541,'fist',.4]];break;
      case 'shrug':pair=[[82,490+8*w,153,531+3*w,'open',.03*w],[464,490+8*w,398,531+3*w,'open',-.1+.03*w]];break;
      case 'explain':pair=[[131,524+12*w,153,567,'open',-.5+.15*w],[453,483-13*w,385,535,'open',-.13-.09*w]];break;
      case 'celebrate':pair=[[67+5*b,404+12*beat,142,473+7*beat,'fist',.2],[483-5*b,404+12*beat,407,473+7*beat,'fist',.2]];break;
      case 'crossed':pair=[[323,535,179,562,'fist',-.3],[232,544,373,560,'fist',-.3]];break;
      case 'count':pair=[L,[475,478+5*w,405,547,'count',.2+.035*w]];break;
      case 'walk':{
        const q=cos(2*PI*phase)*walk;
        pair=[[169+64*q,630-33*q*q,159+25*q,565-8*q*q,'fist',-.12-.48*q],
              [383-64*q,630-33*q*q,395-25*q,565-8*q*q,'fist',-.12-.48*q]];
        break;
      }
      case 'offer':pair=[[201,534,155,563,'open',-.22],[488,515+3*w,405,551,'open',-.05]];break;
      case 'hold':pair=[L,rightHold];break;
      case 'thumbsUp':pair=[L,[463,490+5*w,392,553,'thumbsUp',.06*w]];break;
      case 'stop':pair=[L,[470,474,390,551,'palm',.04]];break;
      case 'compare':pair=[[90,505+29*b,146,539+14*b,'open',-.1],[453,505-29*b,407,539-14*b,'open',-.1]];break;
      case 'listen':pair=[L,[446,404+4*b,423,496,'palm',-.31]];break;
      case 'welcome':pair=[[68,505+5*w,143,533,'open',-.13],[480,505+5*w,408,533,'open',-.13]];break;
      default:pair=[L,R];
    }
    if(prop!=='none'&&prop){
      // Preserve the left hand performance. Move a held object clear of the
      // antenna and screen unless the animator supplies an explicit grip.
      if(pair[1][0]<410||pair[1][1]<435||name==='present'||name==='hold')
        pair[1]=rightHold;
      pair[1]=pair[1].slice();
      pair[1][4]='grip';
      pair[1][5]=-.06+.025*w;
    }
    return pair;
  }
  function solve(input={}){
    const {gesture='present',prevGesture=gesture,time=0,age=time,phase=time%1,walk=gesture==='walk'?1:0,
           target,prop='none',prevProp=prop}=input;
    const blend=sat(input.blend??1), activeProp=blend<.5?prevProp:prop;
    const from=pose(prevGesture,input.prevAge??age,phase,walk,prevProp),to=pose(gesture,age,phase,walk,prop);
    // Direct an elbow toward an arbitrary target while keeping the wrist
    // inside the reach circle. Bend to the outside on either side of the body.
    function reach(x,y,d,hand,rot,px,py){
      const sx=d<0?219:332, sy=493;
      const len=hypot(x-sx,y-sy), scale=min(1,187/max(1,len));
      const dx=(x-sx)*scale,dy=(y-sy)*scale,r=max(hypot(dx,dy),.001);
      const upper=81, lower=106;
      const u=max(-upper,min(upper,(r*r+upper*upper-lower*lower)/(2*r)));
      const h=Math.sqrt(max(0,upper*upper-u*u));
      const bend=d;
      const elbow=(k)=>[sx+(dx*u-dy*h*k)/r,sy+(dy*u+dx*h*k)/r];
      let e1=elbow(bend),e2=elbow(-bend);
      let [ex,ey]=hypot(px-e1[0],py-e1[1])<hypot(px-e2[0],py-e2[1])?e1:e2;
      return [sx+dx,sy+dy,ex,ey,hand,rot];
    }
    function arm(side,d,i){
      let base=from[i],dest=to[i],custom=input[side];
      if(target&&gesture==='point'&&!custom&&d===(target.x<275?-1:1)){
        let a=atan2(target.y-493,d*(target.x-(d<0?219:332)));
        let radius=min(175,max(94,hypot(target.x-(d<0?219:332),target.y-493)-82));
        const x=(d<0?219:332)+d*cos(a)*radius,y=493+sin(a)*radius;
        dest=reach(x,y,d,activeProp!=='none'&&d>0?'grip':'point',a,d<0?158:400,546);
      }else if(target&&gesture==='point'&&target.x<275&&d>0&&activeProp==='none')dest=[361,599,397,534,'fist',.11];
      if(custom){
        const x=custom.x??dest[0],y=custom.y??dest[1];
        dest=reach(x,y,d,custom.hand??dest[4],custom.angle??dest[5],dest[2],dest[3]);
        dest[2]=custom.ex??dest[2];dest[3]=custom.ey??dest[3];
      }
      const [x,y,ex,ey]=dest.slice(0,4).map((v,j)=>mix(base[j],v,blend));
      const angle=base[5]+wrap(dest[5]-base[5])*blend;
      const hand=blend<.5?base[4]:dest[4];
      const prop=d>0?activeProp:'none';
      const propAngle=input.propAngle??(prop==='pointer'&&target?atan2(target.y-y,target.x-x)+PI/2:
        ({mic:-.24,receipt:.08,bill:-.09,coin:.1,pointer:.92}[prop]??0));
      return {x,y,ex,ey,d,hand,angle,prop,propAngle,sx:d<0?219:332,sy:493};
    }
    return {left:arm('left',-1,0),right:arm('right',1,1),gesture};
  }

  // All drawing helpers use a caller-provided context, including offscreen
  // surfaces used by the newspaper and whip pan transitions.
  function draw(ctx,arms,layer){
    const c=ctx;
    c.save();
    c.lineJoin='round';c.lineCap='round';
    function paint(path,fill,stroke=ink,width=6){
      const p=typeof path==='string'?new Path2D(path):path;
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
    }
    function ellipse(x,y,w,h,f,l,k){
      const p=new Path2D();p.ellipse(x,y,w,h,0,0,2*PI);paint(p,f,l,k);
    }
    function rect(x,y,w,h,r,f,l,k){
      const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,f,l,k);
    }
    function line(x,y,u,v,col=ink,width=4){
      const p=new Path2D();p.moveTo(x,y);p.lineTo(u,v);paint(p,null,col,width);
    }
    function grad(x,y,u,v,...stops){
      let g=c.createLinearGradient(x,y,u,v);
      stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
    }
    function group(x,y,r,fn,sx=1,sy=1){
      c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore();
    }
    function label(s,x,y,size,col=ink,font='Arial'){
      c.fillStyle=col;c.textAlign='center';c.font='bold '+size+'px '+font;
      c.fillText(s,x,y);
    }
    function sleeve(A){
      const {x,y,ex,ey,sx,sy}=A;
      const p=new Path2D();p.moveTo(sx,sy);
      const v=.72;
      p.lineTo(mix(sx,ex,v),mix(sy,ey,v));p.quadraticCurveTo(ex,ey,mix(ex,x,.19),mix(ey,y,.19));
      p.lineTo(mix(ex,x,.72),mix(ey,y,.72));
      paint(p,null,ink,64);paint(p,null,grad(sx,sy-28,ex,ey+30,'#584253','#403345','#2e2336'),51);
      // Amber rim light from the studio windows catches the upper arm.
      const dx=ex-sx,dy=ey-sy,r=max(1,hypot(dx,dy));
      const u=-dy/r*21,vv=dx/r*21;
      const s=(u+vv>0?-1:1);
      line(sx+u*s,sy+vv*s,mix(sx,ex,.81)+u*s,mix(sy,ey,.81)+vv*s,'#faaf7b9e',3.8);
    }
    function forearm(A){
      let {ex,ey,x,y}=A;
      const r=atan2(y-ey,x-ex),len=max(25,hypot(x-ex,y-ey));
      group(ex,ey,r,()=>{
        const h=max(8,len-(A.hand==='open'?42:32)),p=new Path2D();
        p.moveTo(0,-26);p.quadraticCurveTo(h*.5,-29,h+5,-23);p.lineTo(h+5,23);p.quadraticCurveTo(h*.5,29,0,26);
        // Leave the elbow open where the upper sleeve meets the forearm.
        paint(p,grad(0,-29,0,28,'#47394c','#3c3042','#2b2033'),null);
        const s=wrap(atan2(ey-A.sy,ex-A.sx)-r)>0?1:-1;
        paint('M0 '+(-26*s)+' Q'+h*.5+' '+(-29*s)+' '+(h+5)+' '+(-23*s),null,'#291626',4);
        paint('M-5 '+(20*s)+' Q1 '+(25*s)+' '+h+' '+(23*s),null,ink,6);
        if(h>25)line(6,-21,h*.7,-22,'#96737977',3);
        group(h,0,0,()=>{
          paint('M-10 -24Q-3 -28 9 -23L13 22Q2 28 -10 24Q-18 3 -10 -24Z',grad(0,-23,0,24,'#fffbef','#fff0cc','#eda566'),ink,4.6);
        });
      });
    }
    function handShape(A){
      const {x,y,d,angle,hand}=A;
      group(x,y,d*angle,()=>{
        const f=grad(-9,-32,15,29,'#fff6e3','#ffe6c5','#ffc58e');
        let path;
        switch(hand){
          case 'open':
            path='M-39 15 C-47 -1 -38 -23 -19 -40 C-1 -56 12 -38 -5 -22 C23 -30 51 -16 45 4 C39 28 -9 36 -34 22Z';break;
          case 'point':
            path='M-30 -6 Q-25 -26 -5 -27 L73 -25 Q91 -22 88 -11 Q85 -2 73 -2 L33 1 Q40 11 30 17 Q32 25 21 28 Q11 38 -17 28 Q-36 19 -30 -6Z';break;
          case 'thumbsUp':
            path='M-29 16Q-41 1 -27 -20 Q-14 -32 -13 -54 Q-10 -69 3 -66 Q20 -63 10 -26 Q46 -31 39 -8 L35 12 Q30 37 1 32 Q-20 31 -29 16Z';break;
          case 'count':
            path='M-24 16 Q-38 6 -26 -17 L-37 -56 Q-39 -73 -26 -73 Q-18 -74 -13 -65 L0 -29 L12 -64 Q17 -78 27 -74 Q40 -70 33 -52 L22 -19 Q43 -12 30 12 Q16 45 -24 16Z';break;
          case 'palm':
            path='M-28 17 Q-37 8 -46 -13 Q-51 -26 -42 -29 Q-35 -32 -27 -20 L-27 -48 Q-26 -69 -10 -69 Q12 -76 23 -57 Q35 -34 30 3 Q26 34 1 35 Q-20 33 -28 17Z';break;
          default:
            path='M-29 -5C-25 -30 9 -42 26 -17 C40 6 24 34 -2 33 C-22 33 -36 16 -29 -5Z';
        }
        paint(path,f);
        if(hand==='point')paint('M-3 -4Q16 -16 29 0M16 8Q25 6 30 13',null,'#7b3b32',3);
        if(hand==='count'||hand==='thumbsUp')paint('M-24 -9Q-16 -19 -4 -5Q6 6 -12 10',null,'#9c5842',3.5);
        if(hand==='palm')paint('M-8 -63L-7 -41M10 -62L10 -40M-28 -21Q-11 -12 -13 2',null,'#b97354',3.6);
        if(hand==='open')paint('M-31 10Q-32 -11 -12 -32',null,'#fffcef',4);
        if(hand==='fist'||hand==='grip')paint('M-23 -4Q-18 -22 -1 -24',null,'#fff9ed',3.6);
      },d,1);
    }
    function propAndThumb(A){
      const {x,y,prop,propAngle}=A;
      if(!prop||prop==='none')return;
      if(typeof prop==='function'){
        c.save();prop(c,x,y,propAngle);c.restore();
      }else group(x,y,propAngle,()=>{
        switch(prop){
          case 'mic':
            rect(-11,-107,22,148,9,grad(-12,0,11,0,'#47374b','#93817e','#352639'),ink,5);
            rect(-29,-136,58,76,28,grad(-29,0,29,0,'#fff5cb','#ffc447','#bb590e'),ink,6);
            for(let j=0;j<5;j++)line(-18,-114+j*9,18,-114+j*9,ink,5);
            rect(-36,-73,72,43,5,red,ink,5);label('ON AIR',0,-45,16,cream);
            break;
          case 'receipt':
            rect(-21,-156,117,179,2,'#fff9df',ink,5);
            label('RECEIPT',37,-129,19);
            line(-8,-117,82,-117,ink,2);
            for(let i=0;i<3;i++){line(-6,-102+i*19,29-i*5,-102+i*19,'#7b6d65',4);line(61,-102+i*19,78,-102+i*19,'#7b6d65',4)}
            rect(-9,-50,94,26,1,'#ffcf59',null);label('TOTAL',38,-30,18);
            for(let i=0;i<16;i++)line(26+i*3.5,-13,26+i*3.5,7,ink,i%3+1);
            break;
          case 'bill':
            rect(-27,-58,164,79,4,'#b4d589',ink,5);rect(-19,-50,148,63,2,null,'#225a39',3);
            ellipse(55,-18,25,30,'#277057',null);label('$1',55,-8,28,cream);
            [0,111].forEach(a=>ellipse(a,-21,8,9,'#427459',null));
            break;
          case 'coin':
            ellipse(16,-20,46,46,'#a46212',ink,5);
            ellipse(13,-24,44,44,grad(-28,-56,25,14,'#fff7c9','#ffd434','#ea8719'),ink,5);
            ellipse(13,-24,34,34,null,'#a86608',3);label('$',13,-9,43,'#a85615');
            break;
          case 'pointer':
            line(0,26,0,-230,ink,12);line(0,26,0,-230,'#f1c88c',5);
            rect(-9,-50,18,87,7,'#754631',ink,4);ellipse(0,-232,12,12,red,ink,4);
            break;
        }
      });
      group(x,y,0,()=>{
        paint('M-25 14Q-29 -13 -12 -18 Q18 -30 18 -8 Q18 4 -2 6 Q1 22 -16 22Z',grad(-12,-15,-12,18,'#fff8df','#ffddb3','#fbb181'),ink,4.6);
        line(-14,-12,2,-15,'#fff9e8',3);
      });
    }
    if(!layer||layer==='back'){sleeve(arms.left);sleeve(arms.right)}
    if(!layer||layer==='front'){
      for(let A of [arms.left,arms.right]){forearm(A);handShape(A);propAndThumb(A)}
    }
    c.restore();
  }
  window.MOArms=Object.freeze({presets,hands,props,solve,draw});
})();
