"""Offline rig checks. Exercises the live controls and V3 bridge in memory."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
errors=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel="chrome",headless=True,args=["--mute-audio","--disable-gpu"])
    pg=b.new_page(viewport={"width":1366,"height":768})
    pg.set_default_timeout(10000)
    pg.on("pageerror",lambda e: errors.append(str(e)))
    def request_failed(r):
        # Chromium cancels superseded local audio range requests during rapid scrubbing.
        if r.url.endswith('/mix.wav') and r.failure=='net::ERR_ABORTED':return
        errors.append((r.url,r.failure))
    pg.on("requestfailed",request_failed)
    pg.goto((root/"studio.html").as_uri())
    pg.wait_for_function('document.querySelectorAll("[data-item]").length>0')
    print(pg.evaluate("""()=>{
      const counts={}
      for(let tab of document.querySelectorAll("[data-kind]")){
        tab.click();const items=document.querySelectorAll('[data-item]')
        for(const button of items){
          button.click()
          if(button.getAttribute('aria-pressed')!=='true')throw Error(button.textContent)
        }
        counts[tab.dataset.kind]=items.length
      }
      return counts
    }"""))
    pg.click('#reset')
    for name in ('arrival','acting','line'):
        pg.locator('[data-mode='+name+']').click()
        pg.wait_for_function("document.querySelector('#position').valueAsNumber>.05")
        if name=='line':
            pg.wait_for_function("document.querySelector('#mix').currentTime>.25")
            assert not pg.locator('#mix').evaluate('a=>a.paused')
        pg.click('#play')
        assert pg.locator('#mix').evaluate('a=>a.paused')
        print(name,pg.evaluate("""()=>{
          const t=document.querySelector('#position'),states=new Set();
          for (let i=0;i<t.max*8;i++){
           t.value=i/8;t.dispatchEvent(new Event("input"));
           states.add(document.querySelector("#emotion").textContent)
          }
          return Array.from(states)
        }"""))
    pg.wait_for_function("document.querySelector('#mix').readyState>=2")
    pg.click('#play')
    pg.wait_for_function("document.querySelector('#mix').currentTime>=7")
    pg.wait_for_function("document.querySelector('#mix').paused")
    assert pg.locator('#mix').evaluate('a=>!a.error')
    pg.click('#reset')
    pg.locator('[data-kind=gestures]').click()
    pg.locator('[data-item=point]').click()
    pg.locator('#preview').click(position={'x':90,'y':220})
    assert int(pg.locator('#lookX').input_value())<0
    for id in ('wink','blink','center','close','full','bg','eyes','reset'):
        pg.locator('#'+id).click()
    for w in (390,720,900,1080,1366,1920):
        pg.set_viewport_size({'width':w,'height':812})
        assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
    pg.goto((root.parent/'stage.html').as_uri())
    pg.wait_for_function("()=>window.ready&&typeof moHost==='function'")
    print(pg.evaluate("""()=>{
      const test=document.createElement('canvas');test.width=540;test.height=340
      const a=test.getContext('2d',{willReadFrequently:true})
      const fav={x:270,y:316,scale:.355,gesture:'present',expression:'anchor'}
      function draw(now,options){
        a.clearRect(0,0,test.width,test.height)
        const m=MO.draw(a,now,{...fav,...options})
        for(let h of [m.anchors.left,m.anchors.right,m.anchors.eyes,...m.anchors.feet]){
         if(!Number.isFinite(h.x+h.y))throw Error('invalid anchor')
        }
        if(a.getTransform().a!==1||a.getTransform().e!==0)throw Error('leaked transform')
      }
      const mark=()=>test.toDataURL()
      draw(.56,{gesture:'point',prop:'receipt'});const reference=mark()
      const draws=new Set()
      for(let name of MO.expressions){draw(1.02,{expression:name});draws.add(mark())}
      if(draws.size!==MO.expressions.length)throw Error('duplicate expression')
      for(let m of MO.motions)for(let time of [.0,.21,.51,.8,1.38,2.1]){
        draw(time,{motion:m,repeat:true})
      }
      for(let gesture of MO.gestures)for(let prop of MO.props)draw(.78,{gesture,prop})
      for(let d of [-1,1])for(let motion of ['walk','run']){
        let values=[]
        for(let i=0;i<=8;i++){
          const now=.024*i
          const p=MO.draw(a,now,{...fav,direction:d,motion,travel:true,gesture:'walk'})
          values.push(p.anchors.feet[1].x)
        }
        if(Math.max(...values)-Math.min(...values)>.001)throw Error('stance slides')
      }
      draw(.56,{gesture:'point',prop:'receipt'})
      if(reference!==mark())throw Error('nondeterministic draw')
      let visemes=new Set(),speakerB=0,speakerC=0
      for(let i=0;i<level.length;i++){
        const t=i/30
        const B=MOVoice.sample(t,{words,level,speaker:'B'})
        const C=MOVoice.sample(t,{words,level,speaker:'C'})
        if(B.open*C.open!==0||(!level[i]&&(B.open||C.open)))throw Error('leak at '+i)
        speakerB+=+(B.open>0);speakerC+=+(C.open>0)
        visemes.add(B.shape);visemes.add(C.shape)
      }
      const bak=c,bt=t
      try{
        c=a;t=1.13
        const f=moHost(265,298,.32)
        if(!f.head.voice)throw Error('no bridge voice')
        a.clearRect(0,0,540,340)
        const empty=mark()
        const overlays=[{start:1,end:3,x:265,y:295,scale:.32,track:[{at:0,gesture:'wave'}]}]
        moOverlays(overlays)
        if(empty===mark())throw Error('missing overlay')
        a.clearRect(0,0,540,340);t=3;moOverlays(overlays)
        if(empty!==mark())throw Error('overlay persisted')
      }finally{c=bak;t=bt}
      return {distinct:draws.size,frames:level.length,speakerB,speakerC,shapes:visemes.size}
    }"""))
    b.close()
assert not errors,errors
print("Studio and V3 checks passed.")
