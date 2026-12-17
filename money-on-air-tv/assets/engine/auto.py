"""Direct a chapter from a phrase-based brief. No video export or network calls."""
import argparse, json, math, re, shutil, subprocess, sys, wave
from pathlib import Path
from array import array

HERE=Path(__file__).resolve().parent
SCENES={'host','product','evidence','chart','drive','chapter'}
MOVES={'cut':0,'whip':.36,'page':.50,'flash':.24}
MOODS={'curious','skeptical','friendly','anchor','worried','determined','serious','shocked','delighted'}
def need(ok,message):
    if not ok: raise ValueError(message)
def read(f):
    return json.loads(f.read_text(encoding='utf-8-sig'),parse_constant=lambda x:need(False,'Invalid number '+x))
def save(f,obj):
    f.write_text(json.dumps(obj,indent=1,ensure_ascii=False),encoding='utf8')
def norm(s):
    return re.sub(r'[^\w]+','',s.casefold())
def short(s,n):
    need(isinstance(s,str) and s.strip() and len(s)<=n,'Expected 1 to %d characters: %r'%(n,s))
    return s
def audio(folder):
    with wave.open(str(folder/'mix.wav')) as mix:
        length=mix.getnframes()/mix.getframerate()
    count=round(length*30)
    need(length>0 and abs(count-length*30)<1e-6,'Mix duration must equal a whole number of frames at 30 fps')
    if (folder/'levels.json').exists():
        levels=read(folder/'levels.json')
    else:
        with wave.open(str(folder/'voice.wav')) as voice:
            rate=voice.getframerate()
            need(voice.getnchannels()==1 and voice.getsampwidth()==2 and rate%30==0 and voice.getnframes()==count*(rate//30),'Use a matching mono 16-bit dry voice WAV at 48 or 44.1 kHz')
            levels=[]
            for _ in range(count):
                samples=array('h',voice.readframes(rate//30))
                levels.append(round(min(1,9*math.sqrt(sum(x*x for x in samples)/len(samples))/32768),3))
    need(len(levels)==count and all(isinstance(v,(int,float)) and 0<=v<=1 for v in levels),'Invalid mouth levels')
    return length,levels

def plan(brief,words,length):
    title=short(brief['title'],72)
    beats=brief['beats']
    need(beats and words,'Missing beats or words')
    ids=set()
    for i,w in enumerate(words):
        w.setdefault('id',str(i))
        w.setdefault('who','B')
        need(isinstance(w['id'],str) and w['id'] not in ids and w['who'] and w['w'] and 0<=w['s']<w['e']<=length+.001 and (not i or words[i-1]['s']<=w['s']),f'Check transcript at word {i}')
        ids.add(w['id'])
    tokens=[norm(w['w']) for w in words]
    def find(phrase,start,end):
        if phrase.startswith('@'):
            matches=[i for i in range(start,end) if words[i]['id']==phrase[1:]]
        else:
            parts=list(map(norm,phrase.split()))
            matches=[i for i in range(start,end-len(parts)+1) if tokens[i:i+len(parts)]==parts]
        need(len(matches)==1,f"Expected one match for '{phrase}', got {len(matches)}. Use a longer phrase or @wordID.")
        return matches[0]
    indexes=[]
    for b in beats:
        indexes.append(find(b['on'],indexes[-1]+1 if indexes else 0,len(words)))
    need(indexes[0]==0,'Start the first beat on the first word')
    indexes.append(len(words))
    starts=[0]+[words[i]['s'] for i in indexes[1:-1]]+[length]
    shots=[]; blocks=[]; cues=[]; fx=[]; notes=[]; styles=[]; calls=[]
    for k,b in enumerate(beats):
        a,end=starts[k:k+2]; i,j=indexes[k:k+2]
        mode=b['scene']; key=f'shot{k+1}'
        need(mode in SCENES and end-a>=.8,f'{key}: unknown scene or shot shorter than 0.8 s')
        allowed={'on','scene','transition'}|dict(host={'mood','set','hits','speaker'},product={'set','hits'},evidence={'title','hits'},chart={'bars','title','unit'},chapter=set(),drive={'hits'})[mode]
        need(not set(b)-allowed,f'{key}: unsupported fields {set(b)-allowed}')
        bg=b.get('set','road' if mode=='drive' else 'in')
        mood=b.get('mood','curious' if '?' in words[j-1]['w'] else 'anchor')
        need(bg in ('road','in','out') and mood in MOODS,f'{key}: invalid set or mood')
        who=b.get('speaker',words[i]['who'])
        if mode=='host':need(who in {w['who'] for w in words[i:j]},f'{key}: speaker not in shot')
        style=dict(start=a,end=end,mode=mode,bg=bg,mood=mood,speaker=who,hits=[])
        styles.append(style)
        if end-a>7: notes.append(f'{key}: long hold. Check pacing.')
        if mode=='chapter':
            style['line']=[[w['s'],w['w']] for w in words[i:j]]
            need(len(' '.join(w['w'] for w in words[i:j]))<=48,f'{key}: split the chapter line')
        if mode in ('chart','evidence'):style['heading']=short(b['title'],38)
        if mode=='chart':
            style['unit']=short(b.get('unit','$'),5)
            need(2<=len(b['bars'])<=4,f'{key}: compare 2 to 4 bars')
        rows=b.get('bars',b.get('hits',[]))
        if mode in ('product','evidence'):need(rows,f'{key}: add a visual cue')
        if mode=='evidence':need(len(rows)<=3,'Use up to three lines of evidence')
        prev=a-.5
        for row in rows:
            need(len(row)==(3 if mode=='chart' else 2),f'{key}: invalid cue')
            phrase,label=row[:2]; idx=find(phrase,i,j); sec=words[idx]['s']
            need(sec-prev>=.39 and end-sec>=.35,f'{key}: give {phrase} more room')
            hit=dict(at=sec,label=short(label,22 if mode!='evidence' else 34))
            if mode=='chart':
                need(isinstance(row[2],(int,float)) and 0<=row[2]<1e10,'Use a nonnegative chart value')
                hit['value']=row[2]
            style['hits'].append(hit);prev=sec
            calls.append([f'{key}_{len(style["hits"])}',words[idx]['id']])
            blocks.append([max(a,sec-.14),min(end,sec+.53)])
            fx.append([sec,dict(evidence='pencil',chart='tick').get(mode,{'bill':'paper','clock':'tick','down':'drop'}.get(label,'tap'))])
        if mode=='chart':need(max(h['value'] for h in style['hits'])>0,'Chart needs a positive maximum')
        move=b.get('transition','page' if mode=='evidence' and k else 'cut')
        need(move in MOVES and (k or move=='cut'),f'{key}: invalid transition')
        if MOVES[move] and (mode=='chapter' or (rows and style['hits'][0]['at']<a+MOVES[move]+.12)):
            notes.append(f'{key}: used a cut to protect speech or a reveal.');move='cut'
        d=MOVES[move]
        shots.append([a,key]+([move,d] if d else []))
        if d:
            blocks.append([a,a+d]);fx.append([a,move])
        if mode=='host':
            # Only move during this speaker's own continuous speech. Reserve gestures and eye leads.
            busy=[[a,a+d+.36],[end-.12,end]]+[r for r in blocks if r[1]>a]
            spans=[]
            for w in words[i:j]:
                if w['who']!=who:
                    busy.append([w['s'],w['e']]);continue
                if spans and w['s']-spans[-1][1]<.27:spans[-1][1]=max(spans[-1][1],w['e'])
                else:spans.append([w['s'],w['e']])
            for lo,hi in spans:
                x=max(lo,a)
                for u,v in sorted(busy):
                    if u<x+.76 and v>x:x=v
                if x+.76<=min(end,hi):
                    style['push']=[x,x+.76]
                    break
        cues.append([a,mode,move,' '.join(w['w'] for w in words[i:j]),style.get('push'),style['hits']])
    return dict(length=length,shots=shots,blocks=sorted(blocks),calls=calls,auto=styles),dict(label=title,chapter='director',components={}),dict(review=cues,suggested_sounds=sorted(fx),notes=notes)

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('brief',nargs='?',type=Path,default=HERE/'brief.json')
    ap.add_argument('--media',type=Path,default=HERE)
    ap.add_argument('--build',metavar='NAME',help='Create an editable project alongside engine. No MP4.')
    args=ap.parse_args()
    length,levels=audio(args.media)
    words=read(args.media/'words.json')
    ep,prod,report=plan(read(args.brief),words,length)
    art={}
    for shot in ep['auto']:
        for hit in shot['hits']:
            tag=hit['label']
            if not tag.startswith('art:'):continue
            need(shot['mode'] in ('host','drive','product') and re.fullmatch(r'art:[A-Za-z][A-Za-z0-9_-]*',tag),'Invalid art cue')
            from PIL import Image
            path=args.media/(tag[4:]+'.png')
            with Image.open(path) as im:
                need(im.format=='PNG' and max(im.size)<=4096,'Use PNG art up to 4096 px')
                im.verify()
            art[tag]=path
    ep['art']={tag:f'prop_{file.name}' for tag,file in art.items()}
    print(len(ep['shots']),'shots,',len(ep['calls']),'visual cues,',sum('push' in s for s in ep['auto']),'speaker pushes')
    for note in report['notes']:print(note)
    if not args.build:return
    need(re.fullmatch(r'[a-zA-Z][a-zA-Z0-9_-]{0,39}',args.build),'Choose a short project name')
    dest=HERE.parent/args.build
    dest.mkdir()
    for tag,path in art.items():
        shutil.copyfile(path,dest/ep['art'][tag])
    for name in ['actors.js','direction.js','director.js','make.py','preview_page.py']:
        shutil.copyfile(HERE/name,dest/name)
    (dest/'mo').mkdir()
    for name in ['head','body','arms','voice','rig','v3']:
        shutil.copyfile(HERE/'mo'/(name+'.js'),dest/'mo'/(name+'.js'))
    shutil.copyfile(args.media/'mix.wav',dest/'mix.wav')
    shutil.copyfile(args.brief,dest/'brief.json')
    for name,obj in [('episode',ep),('production',prod),('words',words),('levels',levels),('review',report)]:
        save(dest/(name+'.json'),obj)
    subprocess.run([sys.executable,'-B','make.py','--check'],cwd=dest,check=True)
    print(dest/'stage.html')

if __name__=='__main__':
    try:main()
    except (ValueError,KeyError,TypeError,OSError,wave.Error) as exc:
        sys.exit('Check brief or media: '+str(exc))
