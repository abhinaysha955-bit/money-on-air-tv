// Phrase-directed scenes. All state is computed from absolute time so seeking is deterministic.
const scenes={}
for(const [index,s] of episode.auto.entries()){
 const {start,end,mode,hits}=s
 const shapes=['burger','double','bill','clock','down']
 const isProp=h=>shapes.includes(h.label)||h.label.startsWith('art:')
 const track=[{at:0,expression:s.mood,gesture:s.mood==='skeptical'?'think':'present',lookX:0}]
 hits.forEach((h,i)=>{
   const at=h.at-start
   track.push({at:Math.max(0,at-.13),lookX:.68,blend:.13})
   track.push({at,gesture:i%2?'explain':'point',expression:h.label==='down'?'worried':s.mood,blend:.25})
   if((hits[i+1]?.at??end)-h.at>.88)track.push({at:at+.33,lookX:0,blend:.16})
 })
 function show(h,x,y,z){
   if(!h||t<h.at)return
   const a=h.at,k=E(a,a+.24),q=bounce(t-a)
   alpha(k,()=>g(x,y+76*(1-k),z*(.83+.17*k+.07*q),()=>{
     if(h.label.startsWith('art:')){
       const image=stage[h.label],r=min(590/image.width,435/image.height)
       c.drawImage(image,-image.width*r/2,-image.height*r/2,image.width*r,image.height*r)
     }else if(h.label==='burger'||h.label==='double'){
       const big=h.label==='double'
       o(6,195,209,28,'#33112255')
       meal(0,178,1.51,big?'big':'burger',-.015,{press:hop(a+.14,.24)})
     }else if(h.label==='bill')bill(0,0,2.04,-.12)
     else if(h.label==='clock')clock(0,0,1.63,PI*2*k)
     else if(h.label==='down'){
       for(const [col,w] of [[ink,38],[gold,22]]){
         line(-202,-110,-62,22,col,w);line(-62,22,24,-33,col,w)
         line(24,-33,183,124,col,w);line(183,124,180,30,col,w);line(183,124,88,124,col,w)
       }
     }else{
       box(-292,-91,584,182,ink,18);box(-296,-102,584,180,gold,18,ink,6)
       cap(h.label,-4,26,108,ink,514)
     }
   },-.045*(1-k)+.035*q))
 }
 function chapterCard(){
   box(0,0,W,H,'#080809')
   const groups=[[]]
   for(const pair of s.line){
     const last=groups.at(-1)
     if(last.length&&last.map(w=>w[1]).join(' ').length+pair[1].length>23)groups.push([pair])
     else last.push(pair)
   }
   groups.forEach((row,i)=>{
     const size=min(142,1930/Math.max(1,...row.map(w=>w[1].length)))
     c.font='900 '+size+'px "Hand"'
     const widths=row.map(w=>c.measureText(w[1]).width+31),total=widths.reduce((a,b)=>a+b,0)
     g(800,492+146*(i-(groups.length-1)/2),min(1,1390/total),()=>{
       let x=-total/2
       row.forEach(([a,str],j)=>{
         alpha(E(a-.035,a+.09),()=>paper(str,x+widths[j]/2,10*(1-E(a,a+.14)),size,white))
         x+=widths[j]
       })
     })
   })
 }
 function chart(){
   box(0,0,W,H,'#fffaf0')
   for(let i=0;i<1600;i+=50)line(i,0,i,900,'#dddbd3',1)
   for(let i=0;i<900;i+=50)line(0,i,1600,i,'#dddbd3',1)
   cap(s.heading,800,149,76,ink,1390)
   const top=max(...hits.map(h=>h.value))
   line(431,222,431,793,ink,5)
   hits.forEach((h,i)=>{
     const y=245+(i+.5)*520/hits.length,p=E(h.at,h.at+.34),width=790*h.value/top*p
     alpha(p,()=>{
       cap(h.label,228,y+17,47,ink,337)
       box(435,y-42,width,84,i===0?teal:gold,7,ink,4)
       cap(s.unit+Number(h.value).toFixed(2),width+586,y+20,56,ink,245)
     })
   })
 }
 function evidence(){
   box(0,0,W,H,grad(0,900,'#643024','#331d23'))
   for(let i=0;i<12;i++)line(0,i*87,1600,i*87-9,'#220d1a55',4)
   g(800,450,1,()=>{
     box(-537,-310,1110,682,'#16091677',13)
     box(-559,-348,1110,690,ivory,12,ink,5)
     for(let i=0;i<9;i++)line(-510,-114+48*i,502,-114+48*i,'#bfd2cf',2)
     cap(s.heading,0,-210,78,ink,953)
     line(-500,-168,500,-168,red,6)
     hits.forEach((h,i)=>{
       const y=-67+i*142,p=E(h.at,h.at+.26)
       if(i===hits.length-1)strokeLine(-417,y-20,417,y-20,p,gold,68)
       alpha(p,()=>paper(h.label,0,y+12*(1-p),82,ink,930))
     })
     cap('ILLUSTRATION',367,308,23,red)
   },-.023+.034*(1-E(start,start+.46)))
 }
 scenes['shot'+(index+1)]=()=>{
   const u=R(start,end),live=hits.filter(h=>h.at<=t),last=live.at(-1)
   if(mode==='chapter')return chapterCard()
   if(mode==='chart')return chart()
   if(mode==='evidence')return evidence()
   if(mode==='drive'){
     plate('road',1.48,.33+.32*u,.56)
     box(0,694,1600,206,grad(694,900,'#544452','#302634'))
     for(let n=0;n<9;n++)box(n*353-(t*620)%353,813,180,14,ivory)
     lunchCar(436+215*u,770,1.27,(t-start)*7+1,1,'#f5a92d','calm',1,
       ()=>g(12,-225,.68,()=>face(1,'calm',.7,-.03,0)))
     return show(last,1200,304,.87)
   }
   plate(s.bg,1.14,.5,.48,true)
   if(mode==='host'){
     const x=hits.length?456:800
     const z=s.push?1+.135*E(...s.push):1
     hold(x,340,z,()=>{
       o(x,816,213,29,'#300d2260')
       MO.draw(c,max(0,t-start),{x,y:815,scale:.88,track,speech:{words,level,fps:30,speaker:s.speaker,offset:-start}})
     })
     return show(last,1165,437,1.04)
   }
   table(715)
   const item=live.filter(isProp).at(-1)
   if(item)show(item,800,452,1.43)
   if(last&&!isProp(last))show(last,800,item?175:435,item?.84:1.42)
 }
}
