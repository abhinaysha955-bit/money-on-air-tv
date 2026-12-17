// Collision, attachment and follow-through. Every sample is a pure function of
// the reference clock so the incoming and outgoing cameras can seek independently.
const Physical=(()=>{
  function contacts(name,defaults) {
    const override=episode.recipes?.[name]??{}, result={}
    let previous=-Infinity
    for(const [key,fallback] of Object.entries(defaults)){
      const value=override[key]??fallback
      if(!Number.isFinite(value)||value<=previous)
        throw new RangeError(name+'.'+key+' must be an increasing contact time')
      result[key]=previous=value
    }
    return Object.freeze(result)
  }
  function rebound(hit,period=.16){
    return hop(hit,period)-.32*hop(hit+period,period*.9)+.09*hop(hit+1.9*period,period)
  }
  // Distance and compression are separate so the material can respond after
  // contact without changing its fall speed. Negative Y is above the target.
  function drop(hit,flight,height,recovery=.16) {
    const u=R(hit-flight,hit), y=-height*(1-u*u)
    return {visible:t>=hit-flight,u,y,offset:y+9*rebound(hit),press:rebound(hit,recovery)}
  }
  function suspension(hit,flight,height){
    const {u,y}=drop(hit,flight,height), age=t-hit
    return {visible:u>0,x:103*(1-u)+25*rebound(hit+.03,.32),
      y:y+36*rebound(hit,.22),angle:-.05+.13*(1-u)-.13*sin(13*age)*exp(-3*max(0,age))}
  }
  // Sheets settle into the same camera plane, with independent travel and
  // recoil vectors for translation, depth (scale) and rotation.
  function sheet(hit,flight,period,travel,rest,kick){
    const u=E(hit-flight,hit), q=hop(hit,period)
    const [x,y,scale,angle]=rest.map((v,i)=>v+travel[i]*(1-u)+kick[i]*q)
    return {u,x,y,scale,angle}
  }
  function strike(hit,flight,peak,pivotX,pivotY,radius){
    const f=R(hit-flight,hit), recoil=hop(hit,.168), echo=hop(hit+.168,.103)
    const angle=peak*(1-f*f)+.091*recoil+.028*echo
    return {angle,x:pivotX-radius*cos(angle),y:pivotY-radius*sin(angle),
      impact:hop(hit,.086),echo}
  }
  return Object.freeze({contacts,rebound,drop,suspension,sheet,strike})
})()
