"""Compile independent action clocks, spoken cues, camera guards and foley from a V5 brief."""
from pathlib import Path
import json, re, math, wave, argparse

ROOT=Path(__file__).resolve().parent
def read(name):
    return json.loads((ROOT/name).read_text(encoding='utf-8-sig'))
def save(name,data):
    (ROOT/name).write_text(json.dumps(data,ensure_ascii=False,indent=1,allow_nan=False),encoding='utf8')
def check(value,why):
    if not value:raise ValueError(why)
def norm(word):
    return re.sub(r'[^\w]','',word.casefold())
def project(x,knots):
    """Forward interpolation, reference time -> time of the performed line."""
    for (a,b),(c,d) in zip(knots,knots[1:]):
        if x<=c:return round(b+(x-a)*(d-b)/(c-a),6)
    return knots[-1][1]
def compile_story(brief,words,levels,length,lib,bank):
    check(len(levels)==round(length*30) and all(0<=v<=1 for v in levels),'Supply one mouth level (0 to 1) per frame.')
    check(words and brief['shots'],'Empty transcript or brief')
    check(all(0<=w['s']<w['e']<=length+.001 and w['who'] and w['w'] for w in words),'Check word boundaries and speakers')
    check(all(a['s']<=b['s'] for a,b in zip(words,words[1:])),'Word timings must be in order')
    check(len({w['id'] for w in words})==len(words),'Duplicate word IDs')
    cost=brief['cost']
    check(all(type(cost[k])==int for k in ('sale','min','max')) and 0<cost['sale']<cost['min']<=cost['max'],'Cost shot requires integer cents with price < lower estimate <= upper estimate')
    story=brief['story']
    for field,n in [('headline',2),('sign',2),('alternatives',3)]:
        check(len(story[field])==n,field+' needs '+str(n)+' labels')
    tokens=[norm(w['w']) for w in words]
    def match(phrase,left,right):
        pieces=[norm(x) for x in phrase.split()]
        if phrase.startswith('@'): indexes=[i for i in range(left,right) if words[i]['id']==phrase[1:]]
        else:indexes=[i for i in range(left,right-len(pieces)+1) if tokens[i:i+len(pieces)]==pieces]
        check(len(indexes)==1,f'Found {len(indexes)} matches for "{phrase}". Use a longer phrase or @wordID.')
        return indexes[0]
    pending=[]; notes=[]; rows=[]; tracks=[]; calls=[]; sounds=[]; guard=[]
    for i,s in enumerate(brief['shots']):
        key=s['action']
        check(key in lib['actions'],'Unknown action '+key)
        check(not set(s)-{'action','on','sync','lead','line','speaker','entry','strength'},'Unrecognized field in '+key)
        spec=lib['actions'][key]
        start=match(s['on'],pending[-1][0]+1 if pending else 0,len(words))
        check(i or start==0,'First shot must cover first word')
        time=round(words[start]['s']-s.get('lead',spec['lead']),6) if i else 0
        pending.append((start,time,s,spec))
    pending.append((len(words),length,None,None))
    for i,((first,a,s,spec),(after,b,_,next_spec)) in enumerate(zip(pending,pending[1:])):
        action=s['action']; left,right=spec['range']
        check(b-a>=.65,action+': check start or lead time')
        entry,d=spec['entry']
        if 'entry' in s:
            entry=s['entry'];d={'cut':0,'flash':.25,'whip':.36,'page':.52}[entry]
        if i==0:entry,d='cut',0
        points=[[left,a]]; marks={}
        for key,phrase in s.get('sync',{}).items():
            check(key in spec['markers'],action+' has no '+key+' marker')
            k=match(phrase,first,after)
            r=spec['markers'][key]
            sec=words[k]['s']
            check(left<r<right and a<sec<b,action+': marker outside shot: '+key)
            calls.append([f'{i}.{key}',words[k]['id']])
            marks[key]=sec;points.append([r,sec])
        points.append([right,b]);points.sort()
        check(all(x>u and y>v for (u,v),(x,y) in zip(points,points[1:])),action+': out-of-order contacts')
        for (u,v),(x,y) in zip(points,points[1:]):
            speed=(x-u)/(y-v)
            check(.28<=speed<=3.0,action+': animation speed outside safe range. Adjust the sync points.')
            if speed<.72 or speed>1.38:notes.append(f'{action} near {v:.2f}s plays at {speed:.2f}x. Check contact and readability.')
        if d and (b-a<2*d or (marks and min(marks.values())<a+d-.03)):
            entry,d='cut',0
            notes.append(f'{action}: cut preserved the first contact')
        rows.append([a,'take'+str(i)]+([entry,d] if d else []))
        if d:guard.append([a,a+d])
        for x,y in lib['protected']:
            if x<right and y>left:
                guard.append([project(max(x,left),points),project(min(y,right),points)])
        track=dict(action=action,draw=spec['draw'],clock=points,speaker=s.get('speaker',words[first]['who']),hits=marks)
        if spec['draw'] in ('ask','till'):
            check(any(w['who']==track['speaker'] for w in words[first:after]),action+': no matching speaker')
            # Only the speaking actor may claim a quiet window. Keep movement off prop and transition beats.
            start,duration,amount=(28.43,.60,.18) if spec['draw']=='ask' else (5.16,.52,.18)
            candidate=project(start,points);duration=project(start+duration,points)-candidate
            stop=project(29.12 if spec['draw']=='ask' else 5.78,points)
            for x,y in sorted(guard):
                if x<candidate+duration and y>candidate:candidate=y
            if candidate+duration<=stop and any(w['who']==track['speaker'] and w['e']>candidate and w['s']<b for w in words[first:after]):
                strength=s.get('strength',amount)
                check(0<=strength<=.22,'Speaker push must be 0..0.22')
                track['push']=[candidate,candidate+duration,strength]
        if spec['draw']=='chapter':
            line=words[first:after]
            check([norm(s) for s in s['line'].split()]==tokens[first:after] and len(s['line'])<=38,'Short chapter card must match the narration')
            track['line']=[]
            for w in line:
                sec=max(w['s'],a)
                frame=next((i for i in range(round(sec*30),min(len(levels),round(w['e']*30))) if levels[i]>.04),None)
                track['line'].append([w['w'],max(a,frame/30-.015) if frame is not None else sec])
        tracks.append(track)
        for ev in bank:
            if not left<=ev['second']<right:continue
            if entry!=spec['entry'][0] and ev['description'] in (
                'Turn page','Cut to tray','Whip to counter','Return to scale','Pan to offer','Change to newsprint'):
                continue
            when=project(ev['second'],points)
            updated=dict(ev,second=when,frame=round(when*30),action=action)
            for k in ['audible_from','audible_to']:
                if k in ev:updated[k]=round(ev[k]+when-ev['second'],6)
            sounds.append(updated)
    ep=dict(length=length,cost=cost,story=story,shots=rows,tracks=tracks,calls=calls,blocks=sorted(guard),
            beats=lib['beats'],recipes=brief.get('recipes',{}),hosts=brief.get('hosts',[]))
    return ep,sounds,notes

def compile_files(brief_name='brief.json'):
    brief=read(brief_name)
    with wave.open(str(ROOT/'mix.wav')) as wav:
        length=wav.getnframes()/wav.getframerate()
        check(abs(round(length*30)-length*30)<1e-7,'Need a whole number of frames')
    ep,sounds,notes=compile_story(brief,read('words.json'),read('levels.json'),length,read('library.json'),read('foley.json'))
    components={key:[0,length] for key in ['physical','performance','offer','court','burger']}
    config=dict(label=brief['title'],components=components,chapter='playback')
    save('sound_plan.json',sounds);save('episode.json',ep);save('production.json',config)
    print(len(ep['shots']),'shots,',len(ep['calls']),'spoken hits,',len(sounds),'effects,',sum('push' in tr for tr in ep['tracks']),'speaker windows')
    for n in notes:print(n)
    return ep,config
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('brief',nargs='?',default='brief.json')
    compile_files(parser.parse_args().brief)
