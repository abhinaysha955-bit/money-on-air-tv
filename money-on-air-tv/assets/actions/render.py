"""Offline landscape player, still review, parallel scene cache, and final assembly."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import os, subprocess as sp, base64, io, json, hashlib, argparse, time, wave
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
P=Path(__file__).resolve().parent
os.chdir(P)
V=P.parent/'vertical'
from direct import compile_files
conf,plan=compile_files()
MO_SCRIPTS=['mo/'+s for s in ('head','body','arms','voice','rig','v3')]
total=round(conf['length']*30)
voice_start=plan.get('voice_start',0)
voice_end=plan.get('voice_end',voice_start+conf['length'])
def validate():
 times=[row[0] for row in conf['shots']]
 if times[0]!=0 or any(x>=y for x,y in zip(times,times[1:]+[conf['length']])):
    raise ValueError('Shots must start at zero and increase within the chapter')
 for row,end in zip(conf['shots'],times[1:]+[conf['length']]):
    if len(row)>2 and (row[2] not in ('flash','whip','page') or row[3]<=0 or row[0]+row[3]>end):
        raise ValueError('Invalid transition: '+str(row))
 if a.workers<1:raise ValueError('Need at least one worker')
 if a.width<=0 or a.width%32:raise ValueError('Choose a 16:9 width divisible by 32')
 if a.render:
    if Path(a.name).exists():raise FileExistsError('Preserving prior export, use a fresh --name')
    with wave.open('mix.wav') as mix:
        if mix.getnframes()*30!=total*mix.getframerate():raise ValueError('Mix and episode durations differ')
def run(*args):
 return sp.run([str(a) for a in args],check=True)
def prepare():
 validate()
 words=json.loads(Path('words.json').read_text(encoding='utf8'))
 env=json.loads(Path('levels.json').read_text(encoding='utf8'))
 if len(env)!=total:raise ValueError('Expected one mouth level per frame')
 if a.check:
    with wave.open('mix.wav') as mix:
        if mix.getnframes()*30!=total*mix.getframerate():raise ValueError('Mix and episode durations differ')
    for item in ['in.png','out.png','road.png']:
        with Image.open(V/item) as plate:plate.verify()
 missing={id for key,id in conf['calls']}-{r['id'] for r in words}
 if missing:raise ValueError('Unresolved voice cues: '+str(sorted(missing)))
 scripts=['actors','direction',*MO_SCRIPTS,*plan['components'],plan['chapter']]
 for name in scripts:
    js=Path(name+'.js')
    if not js.exists():
        raise FileNotFoundError(js)
    run('node','--check',js)
 from preview_page import preview
 preview(P,scripts,words,conf['length'],plan['label'],a.width,conf,env)
 # The offline studio reads an embedded local cue sheet, so file URLs work in browsers.
 if len(env)>=210 and len(words)>0:
    clip={'fps':30,'speaker':'B','words':[w for w in words if w['s']<7],'level':env[:210]}
    Path('mo/opening.js').write_text('globalThis.MOOpening='+json.dumps(clip,separators=(',',':'))+';\n',encoding='utf8')
def setup(p):
 b=p.chromium.launch(channel='chrome',headless=True,args=['--disable-gpu','--mute-audio','--allow-file-access-from-files'])
 pg=b.new_page()
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto((P/'stage.html').as_uri())
 if errors: raise RuntimeError(errors)
 pg.wait_for_function('()=>window.ready===true',timeout=12000)
 pg.evaluate("async()=>{await Promise.all(['Hand','Brush'].map(f=>document.fonts.load('900 80px '+f)));await document.fonts.ready;}")
 if errors: raise RuntimeError(errors)
 return b,pg
def frames(pg,f,n):
 return pg.evaluate('([s,n])=>Array.from({length:n},(_,i)=>runFrame((s+i)/30))',[f,n])
def review():
 with sync_playwright() as p:
    b,pg=setup(p)
    times=a.times or [0.6,2.23,4.2,6.28,8.98,9.68,10.69,11.71,13.31,15.45,16.36,17.9,19.42,20.63,21.56,22.39,23.92,26.46,27.83,28.78,30.83,32.7,34.94,35.79,36.85,38.82,39.63,40.94,41.72,43.88,45.37,46.69,48.99,50.47,52.43,54.51,55.74,57.01,58.85,59.7]
    cw=a.thumb;ch=cw*9//16;cols=min(len(times),a.cols)
    out=Image.new('RGB',(cols*cw,(ch+19)*((len(times)+cols-1)//cols)),'#171920')
    for j,sec in enumerate(times):
        data=pg.evaluate('t=>runFrame(t)',sec)
        im=Image.open(io.BytesIO(base64.b64decode(data)))
        x,y=j%cols*cw,j//cols*(ch+19)
        out.paste(im.resize((cw,ch),Image.Resampling.LANCZOS),(x,y))
        ImageDraw.Draw(out).text((x+4,y+ch+1),str(sec),fill='#ffcf81')
    out.save(a.proof,quality=94)
    print('Reviewed',len(times),'frames.',flush=True)
    b.close()
def worker(chunks):
 with sync_playwright() as p:
    b,pg=setup(p)
    try:
        for i,j,name in chunks:
            temp=name.with_suffix('.part.mp4')
            ff=sp.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-threads','1','-c:v','mjpeg','-i','-','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','14','-vf','scale=in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-pix_fmt','yuv420p',str(temp)],stdin=sp.PIPE)
            try:
                for f in range(i,j,4):
                    for data in frames(pg,f,min(j-f,4)): ff.stdin.write(base64.b64decode(data))
            finally:
                ff.stdin.close()
                if ff.wait():raise RuntimeError(name)
            temp.replace(name)
            print('frames',i,j,'finished',round(time.perf_counter()-start,1),'s',flush=True)
    finally:b.close()
def render():
 Path('cache').mkdir(exist_ok=True)
 chunks=[]
 shared=hashlib.sha256(Path(__file__).read_bytes())
 for art in conf.get('art',{}).values():shared.update(Path(art).read_bytes())
 for f in ['actors.js','direction.js','stage.html','production.json','episode.json',plan['chapter']+'.js',*[s+'.js' for s in MO_SCRIPTS],*[V/(nm+'.png') for nm in ['in','out','road']]]:
    shared.update(Path(f).read_bytes())
 for i in range(0,total,120):
    j=min(i+120,total);key=shared.copy()
    for module,(lo,hi) in plan['components'].items():
        if i<=hi*30 and j>=lo*30:key.update(Path(module+'.js').read_bytes())
    chunks.append((i,j,Path('cache')/f'{i:05}_{key.hexdigest()[:10]}.mp4'))
 needed=[x for x in chunks if not x[-1].exists()]
 print(len(needed),'chunks to draw,',a.workers,'workers',flush=True)
 with ThreadPoolExecutor(max_workers=a.workers) as pool:
    list(pool.map(worker,[needed[k::a.workers] for k in range(min(a.workers,len(needed)))]))
 Path('join.txt').write_text(''.join("file '"+str(f.as_posix())+"'\n" for i,j,f in chunks))
 if not Path('mix.wav').exists():raise RuntimeError('Mix missing')
 if Path(a.name).exists():raise FileExistsError('Preserving prior export, use a fresh --name')
 run('ffmpeg','-loglevel','error','-n','-f','concat','-safe','0','-i','join.txt','-i','mix.wav','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','-metadata','title='+plan['label'],a.name)
 print(Path(a.name).resolve(),flush=True)
if __name__=='__main__':
 parser=argparse.ArgumentParser()
 parser.add_argument('times',type=float,nargs='*')
 parser.add_argument('--width',type=int,default=1920)
 parser.add_argument('--cols',type=int,default=4)
 parser.add_argument('--thumb',type=int,default=352)
 parser.add_argument('--workers',type=int,default=3)
 parser.add_argument('--name',default='../Burger_King_Long_Form_V5_60s.mp4')
 parser.add_argument('--proof',default='review.jpg')
 parser.add_argument('--render',action='store_true')
 parser.add_argument('--check',action='store_true',help='Validate sources without exporting')
 a=parser.parse_args();start=time.perf_counter()
 prepare()
 if a.check:print('Validated',len(conf['shots']),'shots,',len(conf['calls']),'word cues,',total,'frames')
 elif a.render:render()
 else:review()
