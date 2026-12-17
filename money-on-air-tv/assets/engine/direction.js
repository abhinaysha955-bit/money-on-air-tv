// Landscape direction. Timelines are absolute so a cached chapter and a continuous play agree.
const W=1600,H=900,D=canvas.width/W;
const cues=Object.fromEntries(episode.calls.map(([name,id])=>[name,words.find(w=>w.id===id).s]));
const at=(key,offset=0)=>cues[key]+offset;
const speech=(key,d=.23,lead=0)=>E(at(key,lead),at(key,lead+d));
const talkLevel=()=>level[Math.min(level.length-1,Math.floor(t*30))]||0;
const setTransform=()=>{c.setTransform(D,0,0,D,0,0);c.lineCap=c.lineJoin='round';c.imageSmoothingQuality='high'};
function plate(name,z=1,cx=.5,cy=.5,soft=false){
 const im=stage[name+(soft?'blur':'')],r=max(W/im.width,H/im.height)*z;
 const w=im.width*r,h=im.height*r;
 c.drawImage(im,max(W-w,min(0,W/2-w*cx)),max(H-h,min(0,H/2-h*cy)),w,h);
 box(0,0,W,H,'#4b11321a')
}
function camera(x,y,z,draw,dx=800,dy=450,rot=0){
 g(dx,dy,z,()=>{c.translate(-x,-y);draw()},rot)
}
// Quiet push-in is deferred until the entire intended move fits between important cues.
function speaker(start,duration,amount){
 let s=start;
 for (let [a,b] of episode.blocks) if(s<b&&s+duration>a) s=b;
 return 1+amount*E(s,s+duration)
}
function hold(x,y,z,draw){
 camera(x,y,z,draw,x,y)
}
function clip(x,y,w,h,draw,rad=0){
 c.save();c.beginPath();c.roundRect(x,y,w,h,rad);c.clip();draw();c.restore()
}
function shade(x,y,w,h,outer='rgba(27,11,32,.6)'){
 let v=c.createRadialGradient(x,y,w,x,y,h);v.addColorStop(0,'#33102c00');v.addColorStop(1,outer);
 box(0,0,W,H,v)
}
function strokeLine(x,y,X,Y,p,color=gold,width=12){
 if(p>0)line(x,y,L(x,X,p),L(y,Y,p),color,width)
}
const bounce=(age,rate=25,decay=9)=>age<=0||age>.8?0:sin(age*rate)*exp(-decay*age);
const objectFlow={
 // Reuse the same prop, attachment, pose and timing across an inset, a close-up and a return.
 registry:new Map(),
 define(id,track,draw){this.registry.set(id,{track,draw})},
 view(id,sec=t){return this.registry.get(id).track(sec)},
 draw(id,sec=t){let {track,draw}=this.registry.get(id),pose=track(sec);draw(pose);return pose},
 route(p,a,b,arc=0){let u=S(cl(p));return {x:L(a.x,b.x,u),y:L(a.y,b.y,u)-arc*sin(u*PI),z:L(a.z,b.z,u),angle:L(a.angle,b.angle,u)}}
}
function paper(text,x,y,size,col=ink,width=1500){txt(text,x,y,size,col,'Hand',width)}
function cap(text,x,y,size,col=ink,width=1500){txt(text,x,y,size,col,'Arial Black',width)}
function table(y){
 path('M-100 '+(y-34)+'H1700V950H-100Z',grad(y-34,920,'#f2ae64','#bf6537','#833a27'),ink,6);
 for(let i=-1;i<=12;i++){
    let x=i*157
    line(x,y-30,800+(x-800)*1.47,986,'#6b302455',4)
    for(let j=0;j<9;j++){
     let h=y-25+((i*791+j*113+991)%213)
     let m=800+(x-800)*(1+.0014*(h-y))+20+j*11
     line(m,h,m+(m-800)*.04,h+23+14*sin(i*j),'#5f272521',2.8)
    }
 }
 box(-20,y+81,1660,84,grad(y+81,y+159,'#f8ab62','#943f2b','#692639'),8,ink,6)
 line(-5,y+93,1605,y+93,'#ffdb96',5)
}
const layers=new Map()
function surface(key,fn){
 if(!layers.has(key))layers.set(key,buf(canvas.width,canvas.height))
 const source=layers.get(key),prev=c;
 c=source.getContext('2d',{willReadFrequently:true});c.save();setTransform();c.clearRect(0,0,W,H);fn();c.restore();c=prev;return source
}
function pageTurn(a,b,p){
 b()
 const turn=surface('turn',a),edge=W*(1-p),curl=200*sin(PI*p)
 c.save()
 c.beginPath();c.moveTo(0,0);c.lineTo(edge-.45*curl,0);c.quadraticCurveTo(edge+.7*curl,357,edge+.13*curl,900);c.lineTo(0,900);c.closePath()
 c.shadowColor='#2d091a8a';c.shadowOffsetX=22;c.shadowBlur=32;c.fillStyle=ivory;c.fill();c.shadowBlur=0;c.shadowOffsetX=0;c.clip();c.drawImage(turn,0,0,W,H);c.restore()
 let fold=c.createLinearGradient(edge-curl*1.7,0,edge+curl*.46,0)
 for(const [f,h] of [[0,'#9e704f'],[.27,'#f8e4ba'],[.64,'#fffaed'],[1,'#bc9569']])fold.addColorStop(f,h)
 c.beginPath();c.moveTo(edge-.45*curl,0);c.quadraticCurveTo(edge+.7*curl,357,edge+.13*curl,900)
 c.lineTo(edge-1.6*curl,900);c.quadraticCurveTo(edge-.9*curl,700,edge-.45*curl,0);fill(fold,'#75432a6b',1.6)
}
function whip(a,b,p){
 const from=surface('from',a),to=surface('to',b)
 const d=Math.round(W*p),speed=sin(PI*p)
 if(speed<.11){c.drawImage(from,-d,0,W,H);c.drawImage(to,W-d,0,W,H);return}
 // Integrate the moving background through a short, horizontal shutter.
 // Compress only the travel axis, then use a single continuous Gaussian instead of spaced ghosts.
 let narrow=layers.get('shutter')
 if(!narrow){narrow=buf(320,canvas.height);layers.set('shutter',narrow)}
 let ctx=narrow.getContext('2d',{willReadFrequently:true})
 ctx.setTransform(.16,0,0,D,32,0)
 ctx.drawImage(from,-d,0,W+1,H);ctx.drawImage(to,W-d,0,W,H)
 let blur=layers.get('blur')
 if(!blur){blur=buf(320,canvas.height);layers.set('blur',blur)}
 let bc=blur.getContext('2d',{willReadFrequently:true})
 bc.clearRect(0,0,320,canvas.height);bc.filter='blur('+(3.9*speed)+'px)';bc.drawImage(narrow,0,0)
 c.drawImage(blur,32,0,256,canvas.height,0,0,W,H)
}
function direct(){
 let k=episode.shots.findLastIndex(s=>s[0]<=t)
 let [start,name,how,d]=episode.shots[k],next=scenes[name]
 if(!next)throw Error('Missing set '+name)
 if(how&&t<start+d){
    let prev=scenes[episode.shots[k-1][1]],p=E(start,start+d)
    if(how==='whip')whip(prev,next,p)
    if(how==='page')pageTurn(prev,next,p)
    if(how==='flash'){if(p<.45)prev();else next();alpha(sin(p*PI),()=>box(0,0,W,H,'#fff8de'))}
 }else next()
}
const noise=buf(480,270),nc=noise.getContext('2d'),tex=nc.createImageData(480,270)
let seed=12937
for(let i=0;i<tex.data.length;i+=4){
 seed=(Math.imul(1664525,seed)+1013904223)>>>0
 tex.data[i]=tex.data[i+1]=tex.data[i+2]=seed>>>24;tex.data[i+3]=9
}
nc.putImageData(tex,0,0)
function runFrame(sec,encode=true){
 t=sec;c=main;c.save();setTransform();box(0,0,W,H,ink);
 direct();
 if(episode.hosts?.length)moOverlays(episode.hosts)
 if(episode.auto ? episode.auto.findLast(s=>s.start<=t).mode!=='chapter' : (t<42.83||t>=44.84)){
 shade(804,411,270,1034,'rgba(30,6,32,.30)')
 c.drawImage(noise,0,0,W,H)
 }
 c.restore()
 if(!encode)return
return canvas.toDataURL('image/jpeg',.965).split(',')[1]
}
