// Local previews use the saved mix as their playback clock.
(() => {
const audio=document.querySelector('audio'), scrub=document.querySelector('input'), stamp=document.querySelector('output'),button=document.querySelector('button')
const vertical=document.body.dataset.format==='vertical'
const draw=vertical?window.run:window.runFrame
let frame=-1,handle,ready=false
function update(){
 const f=Math.floor(Math.min(+scrub.max-1/30,audio.currentTime)*30+.00001)
 if(frame!==f&&ready){draw(f/30,false);frame=f}
 stamp.textContent=audio.currentTime.toFixed(2)+' / '+Number(scrub.max).toFixed(2)+' s'
 scrub.value=audio.currentTime
}
function advance(){update();if(!audio.paused)handle=requestAnimationFrame(advance)}
audio.onplay=()=>{button.textContent='Pause';cancelAnimationFrame(handle);advance()}
audio.onpause=()=>{button.textContent='Play';cancelAnimationFrame(handle);update()}
audio.onended=()=>{button.textContent='Replay'}
function toggle(){if(!audio.paused)audio.pause();else{if(audio.ended)audio.currentTime=0;audio.play().catch(()=>stamp.textContent='Check the audio file')}}
button.onclick=toggle;document.querySelector('canvas').onclick=toggle
scrub.oninput=()=>{audio.currentTime=Number(scrub.value);update()}
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,button'))return
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
  e.preventDefault();audio.pause();audio.currentTime=Math.min(+scrub.max,Math.max(0,(Math.round(audio.currentTime*30)+(e.code==='ArrowLeft'?-1:1))/30));update()
 }
})
Promise.all([document.fonts.ready,document.fonts.load("900 80px Hand").catch(()=>{})]).then(()=>{
 let tries=0
 function setup(){if(!window.ready){if(++tries>500){stamp.textContent='Extract all project files first';return}setTimeout(setup,20);return}
 ready=true;update();button.disabled=false}
 setup()
})
})()
