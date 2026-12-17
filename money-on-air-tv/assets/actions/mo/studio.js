(() => {
'use strict'
const $=id=>document.getElementById(id),screen=$('preview'),ctx=screen.getContext('2d',{alpha:false}),mix=$('mix'),clock=$('position')
const {sin,cos,PI,max,min,floor}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=x=>(x=cl(x),x*x*(3-2*x))
const word=name=>({thumbsUp:'Thumbs up',doubleTake:'Double take',crossed:'Fold arms',mic:'Microphone',bill:'Dollar',none:'Empty hands',anchor:'A1 anchor',walk:'Walk',idle:'Breathe',rest:'Rest'})[name]??name[0].toUpperCase()+name.slice(1)
function setText(id,val){if($(id).textContent!==String(val))$(id).textContent=val}
const backdrop=document.createElement('canvas');backdrop.width=1480;backdrop.height=1000
function newsroom(){
 const p=backdrop.getContext('2d')
 const grad=(y,h,...st)=>{let g=p.createLinearGradient(0,y,0,h);st.forEach((v,i)=>g.addColorStop(i/(st.length-1),v));return g}
 const rect=(x,y,w,h,col)=>{p.fillStyle=col;p.fillRect(x,y,w,h)}
 const ball=(x,y,r,a)=>{p.beginPath();p.arc(x,y,r,0,PI*2);p.fillStyle=a;p.fill()}
 const line=(x,y,u,v,col,w)=>{p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.strokeStyle=col;p.lineWidth=w;p.stroke()}
 rect(0,0,1480,1000,grad(0,750,'#d78244','#ffd894','#fee8b6','#ad6b44'))
 rect(190,0,1100,627,grad(0,627,'#ffdc99','#ffe5ae','#ffe4bc','#f6bf7d'))
 ball(501,239,82,'#fff5c7')
 for(let j=0;j<3;j++)for(let i=0;i<16;i++){
  let x=173+i*79+j*37,top=305+70*j+51*sin(i*31+j*6)+44*cos(i*71+j*5)
  rect(x,top,70,625-top,['#e9b87e','#ce9066','#a46f58'][j]);rect(x,top,8,625-top,'#63352e30')
  if(i%3==0){rect(x+15,top-14,38,15,'#bd8763');line(x+21,top,x+21,top-50,'#8c5c47',3)}
  for(let l=0;l<4;l++)for(let k=0;k<7;k++)if((l+k+i)%3)rect(x+13+l*13,top+14+22*k,7,12,'#ffdc9f88')
 }
 for(let i=0;i<=6;i++){
   const x=205+i*178
   rect(x-6,0,14,639,'#7e472c');rect(x-6,0,4,621,'#eab362')
 }
 for(let y of [116,548]){rect(148,y,1200,13,'#8d5434');rect(150,y,1200,4,'#ca8b50')}
 rect(-20,608,1540,193,grad(598,797,'#b87540','#6c3a2c','#995232'))
 for(let x=0;x<1501;x+=149){rect(x,642,133,138,'#643127');rect(x+9,652,115,119,'#86422b')}
 for(let d of [0,1]){
  p.save();if(d){p.translate(1480,0);p.scale(-1,1)}
  rect(0,0,235,791,'#71352a')
  rect(0,0,208,588,grad(0,600,'#2e2431','#60362c','#2a2230'))
  for(let y of [181,373,597]){
    for(let i=0;i<8;i++){
       let x=i*24+6,h=55+61*(.5+.5*sin(i*133+y))
       rect(x,y-h,20,h,['#b95f3b','#6c8176','#252839','#d09b52','#75362c'][i%5]);rect(x+1,y-h+9,18,4,'#e4b979');rect(x+1,y-22,18,2,'#d1a66e')
    }
    rect(0,y,212,20,grad(y,y+20,'#c0763d','#763820','#421f1d'))
  }
  rect(221,0,5,600,'#e3954e')
  p.restore()
 }
 rect(0,600,1480,25,grad(600,625,'#ecab64','#7b3923','#441a1b'))
 rect(0,768,1480,38,'#44262a')
 rect(0,784,1480,216,grad(784,1000,'#c47841','#ffbc6a','#cf7d47','#a85132'))
 for(let j=-9;j<=10;j++)line(745+j*109,784,745+j*284,1000,'#5b2c2455',3)
 for(let y of [813,873,959]){line(0,y,1480,y,'#71372588',3);line(0,y+3,1480,y+3,'#ffc97980',3)}
 rect(246,787,985,204,grad(789,1000,'#ffda8d45','#fff2ae55','#f3a05600'))
 const light=p.createRadialGradient(504,239,50,504,239,608)
 light.addColorStop(0,'#ffecb477');light.addColorStop(1,'#fec35e00');rect(0,0,1480,1000,light)
 const vignette=p.createRadialGradient(754,410,287,754,410,920)
 vignette.addColorStop(0,'#280f2000');vignette.addColorStop(1,'#22091d88');rect(0,0,1480,1000,vignette)
 const tmp=document.createElement('canvas');tmp.width=1480;tmp.height=1000;const tc=tmp.getContext('2d')
 tc.filter='blur(5px)';tc.drawImage(backdrop,-6,-6,1492,1012);p.drawImage(tmp,0,0)
}
newsroom()
const lineTrack=[
 {at:0,expression:'anchor',gesture:'present',motion:'idle',lookX:0},
 {at:.44,expression:'curious',gesture:'explain',motion:'emphasis',blend:.24},
 {at:1.11,gesture:'count',expression:'confident',lookX:.67},
 {at:2.28,gesture:'compare',expression:'thinking',motion:'tilt',lookX:-.68},
 {at:3.06,lookX:0,expression:'serious',gesture:'present'},
 {at:3.74,expression:'shocked',motion:'recoil',gesture:'shrug',blend:.19},
 {at:4.86,expression:'confused',gesture:'think',motion:'tilt',blend:.39},
 {at:5.69,expression:'skeptical',gesture:'crossed',motion:'shake',blend:.28},
 {at:6.45,expression:'sly',gesture:'present',motion:'nod',blend:.32}
]
const acting=[
 {at:0,gesture:'wave',expression:'friendly',motion:'nod'},
 {at:1.45,gesture:'welcome',expression:'delighted',motion:'bow'},
 {at:2.89,gesture:'compare',expression:'curious',motion:'tilt'},
 {at:4.38,gesture:'think',expression:'thinking',motion:'lean'},
 {at:5.85,gesture:'shrug',expression:'shocked',motion:'doubleTake',blend:.18},
 {at:7.45,gesture:'crossed',expression:'unimpressed',motion:'shake'},
 {at:8.83,gesture:'point',expression:'determined',motion:'emphasis'},
 {at:10.18,gesture:'celebrate',expression:'excited',motion:'hop',blend:.23},
 {at:11.66,gesture:'explain',expression:'laughing',motion:'laugh'},
 {at:13.13,gesture:'thumbsUp',expression:'wink',motion:'nod'},
 {at:14.32,gesture:'wave',expression:'friendly',motion:'idle'}
]
const arrival=[
 {at:0,gesture:'walk',motion:'walk',expression:'anchor',lookX:.65},
 {at:3.02,gesture:'wave',motion:'nod',expression:'friendly',lookX:0,blend:.42},
 {at:4.55,gesture:'present',motion:'turn',expression:'confident',blend:.44},
 {at:5.9,gesture:'rest',motion:'idle',expression:'serious',blend:.39},
 {at:6.49,gesture:'walk',motion:'run',expression:'determined',lookX:.72,blend:.26}
]
const fields={expressions:'expression',gestures:'gesture',motions:'motion',props:'prop',visemes:'viseme'}
const titles={expressions:'Expressions',gestures:'Hand gestures',motions:'Body movement',props:'Held objects',visemes:'Mouth shapes'}
const lengths={pose:12,line:7,acting:15,arrival:8.76}
const initial=()=>({expression:'anchor',gesture:'present',motion:'idle',prop:'none',viseme:'rest',repeat:true})
let motion='pose',tab='expressions',options=initial(),now=0,paused=false,scale=1,zoom=false,plain=false,tracking=false,last=performance.now(),actionStart=-9,action='blink',lastPose,previous,transition=-1,prevTime=0
function current(){
 if(motion==='line')return {track:lineTrack,speech:MOOpening}
 if(motion==='acting')return {track:acting}
 if(motion==='arrival')return {track:arrival,x:now<3.12?740+(now-3.12)*240/1.04*scale:740+max(0,now-6.49)*372/.63*scale}
 let q={...options}
 if(q.viseme!=='rest')q.voice=MOVoice.sample(.1,{visemes:[{s:0,e:2,shape:q.viseme}]})
 let delta=now-actionStart
 if(delta>=0&&delta<.44)q[action]=ease(delta/.065)*(1-ease((delta-(action==='wink'?.29:.074))/.11))
 const age=performance.now()/1000-transition
 if(previous&&age<.24&&age>=0&&!paused){
  q.prevGesture=previous.gesture;q.prevProp=previous.prop;q.prevMotion=previous.motion;q.prevExpression=previous.expression
  q.prevMotionAge=prevTime+age;q.prevGestureAge=prevTime+age;q.blend=ease(age/.24)
 }
 return q
}
function show(){
 ctx.fillStyle=plain?'#f3dbb8':'#a65d35';ctx.fillRect(0,0,1480,1000)
 if(!plain)ctx.drawImage(backdrop,0,0)
 scale=zoom?2.26:1.04
 let o={scale,x:740,y:zoom?1510:903,...current()}
 if(!zoom&&!plain){
   // Reflect the actual ink silhouette, with a short fade on the polished floor.
   ctx.save();ctx.translate(0,1806);ctx.scale(1,-1);ctx.globalAlpha=.105;MO.draw(ctx,now,{...o,shadow:0});ctx.restore()
 }
 lastPose=MO.draw(ctx,now,o)
 const name=lastPose.head.voice?.shape
 setText('emotion',word(lastPose.expression));setText('hands',word(lastPose.gesture));setText('motion',word(lastPose.motion))
 setText('show',name&&name!=='rest'?'Mouth · '+name:(o.prop&&o.prop!=='none'?word(o.prop):''))
 $('voiceBadge').hidden=motion!=='line'
 if(motion==='line'){
   const fragment=now<2.43?'What if I told you that selling more burgers':now<5.1?'could actually make you poorer?':now<5.72?'':'Sounds ridiculous, right?'
   setText('voiceBadge',fragment)
   $('voiceBadge').hidden=!fragment
 }
 clock.value=now;setText('time',now.toFixed(2)+'s')
}
function activeButtons(){
 document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode===motion))
 document.querySelectorAll('[data-kind]').forEach(b=>b.classList.toggle('on',b.dataset.kind===tab))
 document.querySelectorAll('[data-item]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.item===options[fields[tab]])))
 $('play').textContent=paused?'▶':'Ⅱ';$('play').setAttribute('aria-label',paused?'Play':'Pause')
 $('eyes').classList.toggle('on',tracking)
 $('full').classList.toggle('on',!zoom);$('close').classList.toggle('on',zoom)
 $('bg').textContent=plain?'Newsroom':'Plain backdrop'
}
function syncSliders(){
 const f=MOHead.expression(options.expression)
 for(let id of ['lookX','lookY','brow','tilt']){
   let value=options[id]??(id==='lookX'?f.dx:id==='lookY'?f.dy:0)
   $(id).value=Math.round(value*(id==='tilt'?180/PI:100))
   $(id).nextElementSibling.textContent=$(id).value+(id==='tilt'?'°':'')
 }
}
function panel(){
 setText('panel',titles[tab]);setText('count',MO[tab].length+' options')
 const keys=$('picks');keys.replaceChildren()
 for(let id of MO[tab]){
  let b=document.createElement('button');b.dataset.item=id;b.textContent=word(id);b.onclick=()=>pick(id);keys.append(b)
 }
 activeButtons()
}
function playVoice(){
 if(motion!=='line')return
 mix.currentTime=now;mix.playbackRate=+$('tempo').value
 mix.play().catch(e=>{if(e.name!=='AbortError'){setText('toast','The local mix could not play. Keep the studio folder next to mix.wav.');pause(true)}})
}
function pause(value){
 paused=value;last=performance.now()
 if(paused)mix.pause();else if(motion==='line')playVoice()
 activeButtons();show()
}
function mode(m,play=true){
 mix.pause();tracking=false;motion=m;previous=null;actionStart=-9;now=0;zoom=false
 clock.max=lengths[m];setText('length',lengths[m]+'s')
 pause(!play)
}
function free(){
 if(motion==='pose')return
 const p=lastPose
 options={...initial(),expression:p.expression,gesture:p.gesture,motion:p.motion}
 mode('pose',!paused);syncSliders()
}
function pick(id){
 free()
 previous={...options};prevTime=now;transition=performance.now()/1000
 options[fields[tab]]=id;now=0;actionStart=-9
 if(tab==='expressions'){
   options.viseme='rest'
   for(const k of ['brow','lookX','lookY','tilt'])delete options[k]
   tracking=false
 }
 if(tab==='motions'){
   if(id==='walk'||id==='run'){options.gesture='walk';zoom=false}
   else if(previous.gesture==='walk')options.gesture='rest'
 }
 if(tab==='gestures'){
   delete options.target
   if(id==='walk'){options.motion='walk';zoom=false}
   else if(['walk','run'].includes(options.motion))options.motion='idle'
   if(!['present','offer','hold'].includes(id))options.prop='none'
 }
 if(tab==='props'){delete options.target;options.gesture=id==='none'?'present':'hold';zoom=false}
 if(tab==='visemes')zoom=true
 syncSliders();pause(false);show()
}
function aim(event){
 free()
 const r=screen.getBoundingClientRect(),h=min(r.height,r.width/1.48),w=h*1.48
 const x=(event.clientX-r.left-(r.width-w)/2)*1480/w,y=(event.clientY-r.top-(r.height-h)/2)*1000/h
 const a=lastPose.anchors.eyes
 options.lookX=cl((x-a.x)/(270*scale),-1,1)
 options.lookY=cl((y-a.y)/(220*scale),-1,1)
 if(options.gesture==='point'||options.prop==='pointer')options.target={x:(x-740)/scale+275,y:(y-(zoom?1510:903))/scale+808}
 syncSliders();show()
}
screen.onclick=aim;screen.onpointermove=e=>{if(tracking||e.buttons===1)aim(e)}
for(const id of ['lookX','lookY','tilt','brow'])$(id).oninput=()=>{
 const v=+$(id).value
 free();options[id]=v*(id==='tilt'?PI/180:.01);syncSliders();activeButtons();show()
}
$('center').onclick=()=>{free();tracking=false;options.lookX=options.lookY=0;syncSliders();activeButtons();show()}
$('eyes').onclick=()=>{free();tracking=!tracking;activeButtons()}
$('full').onclick=()=>{zoom=false;activeButtons();show()}
$('close').onclick=()=>{zoom=true;activeButtons();show()}
$('bg').onclick=()=>{plain=!plain;activeButtons();show()}
for(const id of ['blink','wink'])$(id).onclick=()=>{free();actionStart=now;action=id;pause(false)}
$('play').onclick=()=>{if(paused&&now>=lengths[motion]-.012)now=0;pause(!paused)}
$('reset').onclick=()=>{tab='expressions';options=initial();plain=false;mode('pose');syncSliders();panel()}
$('copy').onclick=async()=>{
 let o={...current()};delete o.speech;delete o.track
 for(const k of Object.keys(o))if(k.startsWith('prev')||k==='blend')delete o[k]
 Object.assign(o,{expression:lastPose.expression,motion:lastPose.motion,gesture:lastPose.gesture,age:+now.toFixed(3)})
 const value=JSON.stringify(o,null,2);$('code').value=value;$('code').hidden=false
 try{await navigator.clipboard.writeText(value);setText('toast','Pose settings copied.')}catch{$('code').select();setText('toast','Pose settings are selected below. Press Ctrl+C to copy.')}
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>mode(b.dataset.mode))
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{tab=b.dataset.kind;panel()})
function seek(sec){
 pause(true);now=cl(sec,0,lengths[motion]);previous=null
 if(motion==='line')mix.currentTime=now
 show()
}
clock.oninput=()=>seek(+clock.value)
$('tempo').onchange=()=>{mix.playbackRate=+$('tempo').value}
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,select,textarea')||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code==='Space'){e.preventDefault();$('play').click()}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();seek((Math.round(now*30)+(e.code==='ArrowRight'?1:-1))/30)}
})
mix.ontimeupdate=()=>{if(motion==='line'&&mix.currentTime>=7){mix.pause();now=7;pause(true)}}
function frame(ms){
 if(!paused){
   const dt=cl((ms-last)/1000,0,.16);last=ms
   now=motion==='line'?mix.currentTime:now+dt*+$('tempo').value
   if(now>=lengths[motion]){
     if(motion==='line'){now=7;pause(true)}
     else {now%=lengths[motion];actionStart=-9}
   }
   show()
 }
 requestAnimationFrame(frame)
}
panel();syncSliders();show();requestAnimationFrame(frame)
})()
