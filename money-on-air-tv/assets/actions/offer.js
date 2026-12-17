/* Two patties. Rebuild each layer on its own pivot, measuring from the
   bottom of the stack. All movements below are functions of scene time. */
const offer=(()=>{
 const butter='#fff0af', crust='#76351f', edge='#301925'
 const frac=x=>x-Math.floor(x)
 const cue=Physical.contacts('offer',{tray:14.06,first:14.41,second:14.84,cheese:15.89,crown:17.04,price:18.76})
 const bounce=Physical.rebound
 const price='$'+((episode.cost?.sale??100)/100).toFixed(2)
 // The shadow contracts onto the receiving surface before each impact.
 // The layer's own ink edge takes over once the surfaces touch.
 function contactShadow(drop,y,dx){
   if(drop.u>=1)return
   const proximity=S(cl(1+drop.y/430))
   alpha(.48*proximity,()=>{
     o(18+dx*.36,y+8,211+51*proximity,13+14*proximity,'#3e1125')
     o(15+dx*.36,y+7,182+46*proximity,8+9*proximity,'#3b1421')
   })
 }
 function counter(){
   box(-1000,-66,2360,398,grad(-66,235,'#af6634','#f1b066','#a75528'),0,edge,6)
   line(-1000,-59,1360,-59,'#ffdc95',9)
   for(let i=-12;i<15;i++)line(110*i,-51,110*i+130*(i-1),350,'#86332564',4)
   for(let i=0;i<70;i++){let x=frac(i*.7713)*1900-972,y=frac(i*.3387)*285-38;line(x,y,x+37+i%4*27,y,'#ffe19b50',2)}
 }
 function tray(){
   o(53,110,510,46,'#5115286e')
   path('M-492 68L-463 125Q-454 138 -397 138H405Q458 136 463 124L497 63Z',grad(65,137,red,'#721322'),edge,8)
   const rim='M-370 -47H366Q389 -47 401 -36L497 57Q514 83 466 88H-462Q-512 87 -491 53L-402 -35Q-388 -47 -370 -47Z'
   path(rim,grad(-46,88,'#a11f29','#f94c2c','#ff7340'),edge,7)
   path('M-467 75H314M337 75H451',null,'#ffc381',6)
   path('M-356 -31H353L452 59H-448Z',grad(-31,69,'#d78455','#ffe8a9','#fff3d8'),crust,4)
   for(let j=0;j<4;j++){
     let y=-29+j*21,w=40+3*j,x=-9.5*w+(j%2)*w
     for(let i=0;i<10;i++,x+=w*2)path('M'+x+' '+y+'h'+w+'l'+(x+w)*.066+' 21h'+(-w*1.066)+'Z','#e4412a8a')
   }
   o(23,23,335,33,'#61172359')
   o(12,9,289,37,'#57102a91')
 }
 function bottom(){
   path('M-287 -103Q-303 -55 -268 -15C-234 23 203 34 258 -12Q291 -27 289 -98Z',grad(-88,18,'#f49635','#ffcf6c','#cb5c24'),edge,8)
   path('M-272 -51Q-269 -29 -209 -21M-190 -20L-167 -18',null,'#ffe69c',8)
   for(let i=1;i<55;i++){
     let x=frac(i*.6127)*528-264,y=frac(i*.827)*39-50
     o(x,y,1+i%4,1+i%2,i%2?'#b9431c61':'#fff7be99')
   }
   o(0,-105,290,33,grad(-137,-71,'#ffba4b','#ffe59b'),edge,7)
   o(2,-97,269,23,'#cd803b')
 }
 function patty(n){
   let d='M-295 -17'
   for(let i=0;i<27;i++)d+='q11 '+(-8-4*sin(i*9+n))+' 22 0'
   d+='Q322 -11 306 25Q314 53 294 63'
   for(let i=0;i<28;i++)d+='q-10 '+(8+6*sin(i*2.2+n))+' -21 '+(2*cos(i*.115))
   d+='Q-318 61 -307 32Q-322 -3 -295 -17Z'
   path(d,grad(-15,75,'#e58742','#a34b2c','#622022','#401b26'),edge,8)
   for(let i=0;i<106;i++){
     let x=frac(i*.41721+n*.047)*574-287,y=frac(i*.853)*44+16
     o(x,y,3+i%5,1.4+i%3,['#ffb25e','#ff8646','#55202a','#311220','#522022'][i%5],null,1,2*sin(i))
   }
   for(let i=-4;i<=4;i++)g(i*65,-5,1,()=>{
     path('M-9 12Q-20 39 -10 47Q-6 55 -1 48L15 11Z','#411322aa')
   },.1*sin(i*8))
   o(0,-13,297,34,grad(-48,25,'#6b2221','#ce682c','#a34724'),edge,5)
   for(let i=-4;i<=4;i++)line(i*64+14,-35+abs(i)*3,i*64-8,11-abs(i)*1.5,'#672224',13)
   path('M-278 -3Q-248 -20 -216 -18M-202 -19L-187 -19',null,'#ffa655',5)
 }
 function cheese(m){
   let dr=86*m+6*bounce(cue.cheese+.45,.26),s=32*m
   path('M-328 -9L-14 -67L325 -15Q349 -7 317 9L251 '+(24+s)+'Q221 '+(54+s)+' 184 33Q164 26 162 43L161 '+(44+dr)+'q-1 28 -21 25q-21 -1 -18 -27L120 67Q118 43 99 54L60 '+(80+s)+'Q41 '+(93+s)+' 20 '+(78+s)+'L-100 31Q-142 19 -162 45L-190 '+(55+s)+'Q-205 '+(68+s)+' -220 '+(48+s)+'L-265 29Q-282 14 -291 49Q-313 70 -322 45L-321 24Q-353 -2 -328 -9Z',grad(-60,96,'#fff990','#ffda33','#ff960b'),edge,7)
   path('M-305 3L-210 '+(33+s)+'Q-205 '+(36+s)+' -190 '+(28+s)+'Q-135 -1 -100 9M-66 19L32 '+(57+s)+'Q46 '+(64+s)+' 71 '+(39+s)+'M146 45L146 '+(49+dr),null,'#fff697',9)
   o(138,57+dr,4,5,'#ffec70')
 }
 function crown(){
   const dome='M-293 -20C-292 -154 -171 -206 -8 -206C166 -206 294 -159 294 -17Q295 24 261 27Q-12 56 -266 26Q-293 22 -293 -20Z'
   path(dome,grad(-207,48,'#fff29a','#ffa331','#eb6923','#a43c22','#ffb536'),edge,8)
   c.save();c.clip(new Path2D(dome))
   const sheen=c.createRadialGradient(-129,-137,0,-124,-132,219)
   sheen.addColorStop(0,'#ffe9969c');sheen.addColorStop(1,'#ffa11500')
   box(-300,-220,600,280,sheen)
   path('M89 -213Q271 -151 233 -30Q230 0 96 53L335 50L279 -209Z','#94212232')
   path('M-260 -86Q-241 -132 -169 -153M-152 -158L-121 -167',null,'#fff8bb',9)
   path('M-271 2Q-193 25 171 20',null,'#ffcf69',5)
   for(let i=0;i<74;i++){
     let x=frac(.638*i)*553-273,y=frac(.443*i)*159-155
     o(x,y,2+i%3,1.6,i%2?'#8731254a':'#ffd98254')
   }
   for(let j=0;j<4;j++){
     let w=[150,205,231,207][j]
     for(let k=-3-j%2;k<=3+j%2;k++){
       let x=w*k/(3+j%2)+8*cos(j*9+k),y=-174+43*j+11*cos(k*12+j*4)+.00036*x*x
       g(x,y,1,()=>{
         o(3,4,14,6,'#7a301e83')
         path('M-13 -1Q-14 -8 2 -6L16 0Q-4 11 -13 3Z','#fff3ae','#c87333',1.8)
         line(-10,-2,0,-3,ivory,2)
       },.85*sin(k*14+j*13))
     }
   }
   c.restore()
 }
 function crumbs(at,height,n,spread,col){
   let u=R(at,at+.53)
   if(u<=0||u>=1)return
   for(let i=0;i<n;i++){
     let dir=i%2?1:-1
     let x=dir*(242+frac(i*.78)*42+spread*(1+i%4*.25)*u)
     let y=height+u*u*(260-height)-u*(292+55*sin(i*7))
     o(x,y,7*(1-u)+1,3*(1-u)+.8,col,crust,1,-dir*(u*6+i))
   }
 }
 function steam(x,y,phase){
   let u=frac((t-cue.first+.21)*.89+phase)
   alpha(.38*sin(PI*u)*E(cue.first-.02,cue.first+.24)*(1-E(cue.crown-.44,cue.crown+.56)),()=>{
     g(x+18*sin((t-cue.first)*5+72.05+phase),y-140*u,1,()=>{
       path('M0 0C-38 -46 60 -74 0 -119',null,'#fff9ce',8*(1-u)+2)
     })
   })
 }
 function tag(){
   const swing=Physical.suspension(cue.price,.34,755)
   if(!swing.visible)return
   const y=413+swing.y,a=swing.angle,px=1190+swing.x
   for(let side of [-1,1]){
     let x=px+side*189*cos(a)+109*sin(a),Y=y+side*189*sin(a)-109*cos(a)
     line(x,Y,1190+side*189,-250,edge,14);line(x,Y,1190+side*189,-250,'#fad590',7)
   }
   g(px,y,1,()=>{
     box(-260,-133,548,314,'#37152555',48)
     box(-274,-142,548,305,'#76212b',42,edge,9)
     box(-275,-153,550,300,grad(-153,148,'#ff7232','#d6301d','#9e1820'),42,edge,8)
     box(-258,-137,516,265,null,30,'#ffe996',5)
     for(let side of [-1,1]){o(side*189,-109,12,12,gold,edge,4);o(side*189,-109,6,6,edge)}
     txt(price,0,66,171,'#68172a','Arial Black',445)
     txt(price,0,56,171,'#fff4cb','Arial Black',445)
     line(-153,89,153,89,'#f68945',6)
     flash(240,-115,1.75*hop(cue.price+.19,.57))
     flash(-242,115,1.16*hop(cue.price+.41,.55))
   },a)
 }
 return function offer(){
   let push=E(cue.second+.11,max(cue.second+.21,cue.crown-.31))
   let wide=E(cue.crown+.35,max(cue.crown+.45,cue.price-.28))
   const patties=[Physical.drop(cue.first,.47,701),Physical.drop(cue.second,.37,701)]
   const slice=Physical.drop(cue.cheese,.49,710),bun=Physical.drop(cue.crown,.45,612,.205)
   let p=patties[0].press+.98*patties[1].press+.28*slice.press+1.17*bun.press
   plate('in',1.10+.09*push-.12*wide,.5+.023*wide,.47,true)
   box(0,0,1600,900,'#35133158')
   let light=c.createRadialGradient(683-191*wide,322,80,683-191*wide,322,750)
   light.addColorStop(0,'#ffd45799');light.addColorStop(1,'#fabb3e00')
   box(0,0,1600,900,light)
   let z=1.09+.142*push-.256*wide
   g(798-275*wide,661+80*push-50*wide+4*p,z,()=>{
     counter()
     // Bring the tray to rest before the first ingredient lands.
     let arrive=1-R(cue.tray-.43,cue.tray)
     c.translate(-510*arrive*arrive+6*bounce(cue.tray-.02,.18),0)
     tray()
     steam(-231,-224,0);steam(175,-274,.47);steam(18,-188,.77)
     let dy=10*p
     g(0,0,1+.022*p,bottom,0,1-.094*p)
     for(let i=0;i<2;i++){
       if(!patties[i].visible)continue
       const at=i?cue.second:cue.first,{offset:dist,press:bounceIn}=patties[i]
       contactShadow(patties[i],i?-172+dy:-105,dist*.15*(i?-1:1))
       let y=-159-i*86+dy+dist
       g(dist*.15*(i?-1:1),y,1+.043*bounceIn,()=>patty(i),dist*.00027*(i?1:-1)+.025*bounceIn,1-.1*bounceIn)
       crumbs(at,-114-86*i,14,94,'#9a462a')
     }
     if(slice.visible){
       const y=slice.offset
       contactShadow(slice,-258+dy,-.073*y)
       g(-.073*y,-274+dy+y,1,()=>cheese(E(cue.cheese-.02,cue.cheese+.54)),.00021*y)
     }
     if(bun.visible){
       const {offset:y,press:q}=bun
       contactShadow(bun,-286+dy,.1*y)
       g(.1*y,-321+dy+y+q*6,1+.041*q,crown,.00027*y+.018*q,1-.109*q)
       crumbs(cue.crown,-328,12,92,butter)
     }
     flash(-219,-442,1.35*hop(cue.crown+.09,.55))
     flash(244,-99,.93*hop(cue.crown+.39,.44))
   })
   tag()
 }
})()
