"""Checks for the included action library. No video, browser, or audio export."""
from copy import deepcopy
from direct import compile_story, read, project

words=read('words.json')
source=read('brief.json')
levels=read('levels.json')
lib=read('library.json')
fx=read('foley.json')
def build(plan=source,w=words,amps=levels,duration=60):
    return compile_story(plan,w,amps,duration,lib,fx)
def reject(plan,keyword):
    try:build(plan)
    except ValueError as exc:
        assert keyword in str(exc),exc
    else:raise AssertionError('Accepted invalid direction')
ep,sound,notes=build()
assert len(ep['tracks'])==14 and len(ep['calls'])==39 and not notes
assert len(sound)==len(fx)==91
for x,y in zip(sound,fx):
    assert x['description']==y['description']
    assert abs(x['second']-y['second'])<.00001
for track in ep['tracks']:
    assert all(abs(r-s)<.00001 for r,s in track['clock'])
    if 'push' in track:
        p,q,_=track['push']
        assert all(b<=p or a>=q for a,b in ep['blocks'])
assert [r[2] for r in ep['shots'] if len(r)>2]==['flash','whip','whip','whip','page','whip']
assert ep['tracks'][10]['line'][0][1]==42.985
assert ep['tracks'][6]['speaker']=='C'
# Shift the noun in the audio to move both the second patty and its sound.
delay=deepcopy(words)
token=next(w for w in delay if w['id']=='0.38')
token['s']+=.12
new,s2,_=build(w=delay)
track=new['tracks'][3]
assert abs(track['hits']['second']-14.9372)<1e-5
expected=project(14.84,track['clock'])
assert expected>14.94 and next(s for s in s2 if s['description']=='Second patty lands')['second']==expected
assert new['tracks'][4:]==ep['tracks'][4:]
# A different script can use a single action in isolation and a new price.
other=deepcopy(source)
other['cost']={'sale':225,'min':241,'max':253,'label':'Demo'}
other['shots']=[{'action':'strike_gavel','on':'A ruling','sync':{'photo':'arrives','strike':'now'}}]
alt=[dict(id=str(i),w=w,s=a,e=a+.19,who='D') for i,(w,a) in enumerate(zip('A ruling arrives right now'.split(),[.05,.26,.84,1.58,2.35]))]
test,plan,_=build(other,alt,[.4]*114,3.8)
assert test['tracks'][0]['speaker']=='D' and len(test['shots'][0])==2
assert test['cost']['sale']==225
assert all(0<=ev['second']<3.8 for ev in plan)
assert abs(next(ev for ev in plan if ev['description']=='Gavel knock')['second']-2.35)<.01
bad=deepcopy(source)
bad['shots'][1]['on']='the'
reject(bad,'longer phrase')
bad=deepcopy(source)
bad['shots'][10]['line']='Is this the deal?'
reject(bad,'chapter card')
bad=deepcopy(source)
bad['shots'][3]['sync']['second']='cheese'
bad['shots'][3]['sync']['cheese']='patties'
reject(bad,'out-of-order')
print('Original alignment, protected zooms, independent action, retimed sound and invalid input checks passed.')
