// MO's screen mouth. Absolute seconds in, a drawable pose out. No previous frame state.
// Words estimate articulation. An aligned viseme track replaces that estimate.
globalThis.MOVoice = (() => {
  'use strict';
  // Jaw, rounding, spread, exposed teeth and tongue, each in [0,1].
  const poses = {
    rest:[0,0,0,0,0], MBP:[0,0,.32,0,0], FV:[.14,0,.55,.95,0],
    TH:[.25,0,.55,.73,.81], L:[.42,.05,.57,.35,1], S:[.16,.04,.82,1,0],
    SH:[.24,.51,.24,.88,.04], R:[.39,.55,.18,.1,.15], AA:[1,.04,.62,.19,.55],
    EH:[.68,.05,.83,.43,.37], EE:[.40,0,1,.82,.14], OH:[.86,.85,.15,.05,.19],
    OO:[.43,1,0,0,.04]
  };
  const names = Object.freeze(Object.keys(poses));
  const idle = () => ({shape:'rest',open:0,round:0,wide:0,teeth:0,tongue:0});
  const unit = n => Math.max(0,Math.min(n,1));
  const smooth = n => (n=unit(n),n*n*(3-2*n));
  const mix = (a,b,t) => a+(b-a)*t;

  // Compact English fallback, deliberately weighted towards visible mouth changes.
  const exceptions = {
    'a':'EH','the':'TH EH','you':'OO','two':'OO','to':'OO','do':'OO',
    'for':'FV OH R','one':'OO AA','your':'OO R','four':'FV OH R',
    'of':'AA FV','are':'AA R','or':'OH R','why':'OO AA EE','so':'S OH',
    'i':'AA EE','my':'MBP AA EE','by':'MBP AA EE','we':'OO EE','they':'TH EH',
    'have':'AA FV','every':'EH FV EE','more':'MBP OH R','would':'OO EH',
    'could':'OO EH','good':'OO','money':'MBP AA EE','price':'MBP R AA EE S',
    'wait':'OO EH EE','what':'OO AA','well':'OO EH L','from':'FV R AA MBP',
    'sale':'S EH EE L','burger':'MBP R EH R','burgers':'MBP R EH R S',
    'dollar':'AA L R','dollars':'AA L R S','dime':'AA EE MBP',
    'cost':'OH S','poor':'MBP OO R','poorer':'MBP OO R EH R',
    'franchisee':'FV R AA SH EE S EE','receipt':'R EE S EE','business':'MBP EE S EH S',
    'owners':'OH EH R S','cheese':'SH EE S','short':'SH OH R',
    'walk':'OH','talk':'OH','some':'AA MBP','come':'AA MBP','go':'OH',
    'made':'MBP EH EE','make':'MBP EH EE','came':'EH EE MBP','voice':'FV OH EE S'
  };
  const groups = {
    EE:'ee ea ie ei i y', EH:'e ai ay', AA:'a u ou au ow', OH:'o aw oa',
    OO:'oo ue ew w qu', MBP:'m b p', FV:'f v ph', TH:'th', SH:'sh ch j zh tion',
    L:'l', S:'s z x', R:'r'
  };
  const symbols = Object.create(null);
  for (const [kind,seq] of Object.entries(groups)) for (const part of seq.split(' ')) symbols[part]=kind;
  const scan = /tion|th|sh|ch|ph|zh|qu|ee|ea|ie|ei|ai|ay|ou|au|ow|aw|oa|oo|ue|ew|./g;
  function estimate(word) {
    const key=String(word||'').toLowerCase().replace(/[^a-z]/g,'');
    if(Object.hasOwn(exceptions,key)) return exceptions[key].split(' ');
    const root=key.length>3 ? key.replace(/e$/,'') : key;
    const seq=(root.match(scan)||[]).map(p=>symbols[p]).filter(Boolean);
    return seq.length ? seq.filter((p,i)=>p!==seq[i-1]) : ['EH'];
  }
  function nameOf(s) {
    if(s==='rest') return 'rest';
    const key=String(s).toUpperCase();
    return Object.hasOwn(poses,key)?key:'rest';
  }
  // Locate a token in a track sorted by start time. Intervals are half open.
  function locate(track,t) {
    let lo=0,hi=track.length;
    while(lo<hi){
      const m=(lo+hi)>>>1;
      if(track[m].s<=t)lo=m+1;else hi=m;
    }
    return lo-1;
  }
  const belongs=(w,who)=>who==null||!w||w.who==null||w.who===who;
  function sample(t,{words=[],level,fps=30,speaker,visemes}={}){
    if(!Number.isFinite(t)||t<0||!(fps>0))return idle();
    const exact=Array.isArray(visemes), track=exact?visemes:words;
    const frame=t*fps, hasLevel=level!=null&&level.length>0;
    const at=i=>unit(Number(level[i])||0);
    const i=Math.floor(frame), now=hasLevel?at(i):1;
    if(hasLevel && (frame>=level.length || now<=.025))return idle();
    // Centered smoothing and a gate driven by this frame protect both attacks and pauses.
    const amp=hasLevel ? .64*now+.18*(at(i-1)+at(i+1)) : 1;
    let gain=hasLevel?smooth((now-.025)/.13)*(.33+.67*Math.sqrt(amp)):1;
    let shape='EH', neighbor='EH', blend=0;
    const wi=locate(words,t);
    if(words[wi]?.e>t && !belongs(words[wi],speaker))return idle();
    if(track.length){
      let n=exact?locate(track,t):wi;
      const prev=track[n],next=track[n+1];
      if(!prev||prev.e<=t){
        // Allow a short missing alignment gap only where speech is actually audible.
        if(exact||!hasLevel)return idle();
        const d0=prev?t-prev.e:Infinity,d1=next?next.s-t:Infinity;
        if(Math.min(d0,d1)>.25)return idle();
        if(d1<d0)n++;
      }
      const tok=track[n];
      if(!tok||!belongs(tok,speaker)||!(tok.e>tok.s))return idle();
      if(exact){
        shape=nameOf(tok.shape);
        const left=track[n-1],d=t-tok.s;
        if(left && left.e>=tok.s-.008 && belongs(left,speaker)){
          neighbor=nameOf(left.shape);
          blend=.42*(1-smooth(d/Math.min(.038,(tok.e-tok.s)*.4)));
        }
      }else{
        let a=tok.s,b=tok.e;
        if(hasLevel){
          // Several source intervals include a lead-in breath or a long held pause.
          let first=Math.max(0,Math.floor(a*fps)),last=Math.min(level.length-1,Math.ceil(b*fps)-1);
          while(first<last && at(first)<.085)first++;
          while(last>first && at(last)<.085)last--;
          const start=Math.max(a,first/fps),end=Math.min(b,(last+1)/fps);
          if(end>start){a=start;b=end}
        }
        const seq=estimate(tok.w);
        // At most one visible change every ~55 ms. Prefer a vowel on short sounds.
        const limit=Math.max(1,Math.round((b-a)/.055));
        const vowel=v=>['AA','EE','EH','OH','OO'].includes(v);
        while(seq.length>limit){
          let k=seq.findIndex(v=>!vowel(v)&&v!=='MBP'&&v!=='FV');
          if(k<0 && seq.filter(vowel).length>1)k=seq.findLastIndex(vowel);
          if(k<0)k=seq.findIndex(v=>!vowel(v));
          seq.splice(k<0?seq.length-1:k,1);
        }
        const duration=seq.map(s=>vowel(s)?1.65:s==='MBP'?1.06:1);
        const sum=duration.reduce((x,y)=>x+y,0),scale=(b-a)/sum;
        let j=0,start=a;
        while(j<seq.length-1 && t>=start+scale*duration[j]){start+=scale*duration[j];j++}
        const end=start+duration[j]*scale;
        shape=seq[j];
        const incoming=t-start<end-t;
        neighbor=seq[j+(incoming?-1:1)]||shape;
        blend=.5*(1-smooth(Math.min(t-start,end-t)/Math.min(.04,.48*(end-start))));
        if(!hasLevel)gain*=smooth(Math.min(t-a,b-t)/Math.min(.023,(b-a)*.2));
      }
    }else if(exact||!hasLevel||speaker!=null)return idle();
    if(shape==='rest'||gain<.005)return idle();
    if(shape==='MBP')return {shape,open:0,round:0,wide:.32,teeth:0,tongue:0};
    const p=poses[shape],q=poses[neighbor];
    const drive=k=>mix(p[k],q[k],blend);
    return {shape,open:unit(drive(0)*gain),round:drive(1),wide:drive(2),
      teeth:drive(3)*Math.sqrt(gain),tongue:drive(4)*gain};
  }
  return Object.freeze({sample,shapes:names});
})();
