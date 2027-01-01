// Independent of THREE. Works with v2 ground(d) and v3 ground(d,x).
// This is a REPLACEMENT for the single existing clock, not an additional RAF.
const clamp=(a,m,M)=>Math.min(M,Math.max(m,a))
export function smoothClock(ride,{step,DT,ground},emit){
 const snapshot=()=>({d:ride.d,x:ride.x,y:ride.y,dx:ride.dx,v:ride.v,dy:ride.dy,air:ride.air,tick:ride.tick})
 let prev=snapshot(),acc=0,pending=false
 function pause(){acc=0;pending=false;prev=snapshot()}
 function frame(seconds,steer=0){
  acc+=clamp(seconds,0,.10)
  while(acc+1e-12>=DT&&ride.status==='run'){
    prev=snapshot()
    step(ride,steer,pending,emit);pending=false;acc=Math.max(0,acc-DT)
  }
  const alpha=ride.status==='run'?clamp(acc/DT,0,1):1
  const view={...ride}
  for(const k of ['x','d','v','dx','dy','tick'])view[k]=prev[k]+(ride[k]-prev[k])*alpha
  const raw0=prev.y-ground(prev.d,prev.x),raw1=ride.y-ground(ride.d,ride.x)
  const falling=raw0<-1e-4||raw1<-1e-4
  const h0=falling?raw0:Math.max(0,raw0),h1=falling?raw1:Math.max(0,raw1)
  view.height=h0+(h1-h0)*alpha
  view.y=ground(view.d,view.x)+view.height
  view.air=falling||view.height>1e-6
  view.seconds=view.tick*DT
  view.alpha=alpha
  return view
 }
 return {frame,pause,rocket(){if(ride.status==='run'&&ride.fuel)pending=true}}
}
// Damp the viewing direction, not ground contact. Never feed visual coordinates back to ride.
export function followCamera(T,camera,ground){
 const eye=new T.Vector3(),target=new T.Vector3()
 let initialized=false,lift=0,lookSlope=0,localSlope=0,pan=0
 const smin=(a,b,s)=>0.5*(a+b-Math.sqrt((a-b)*(a-b)+s*s))
 function update(v,dt){
  const k=t=>initialized?1-Math.exp(-clamp(dt,0,.1)/t):1
  const h=ground(v.d,v.x),air=Math.max(0,v.y-h)
  const rise=(ground(v.d+15,v.x)-ground(v.d-5,v.x))/20
  const near=(ground(v.d+2.5,v.x)-ground(v.d-2.5,v.x))/5
  lookSlope+=(rise-lookSlope)*k(.105)
  localSlope+=(near-localSlope)*k(.105)
  pan+=(clamp(v.dx*.062,-.92,.92)-pan)*k(.13)
  // Smooth C1 uphill framing: pull gently back and ease eye height so steep climbs & stops
  // keep the entire sled, seal, and rear rockets above the bottom safe area without snapping.
  const up=.5*(lookSlope+Math.sqrt(lookSlope*lookSlope+.0025))
  const upT=clamp(up/.34,0,1)
  const back=11.6+2.2*upT
  const baseY=5.65-1.15*upT
  const eyeX=v.x-pan*.18
  // The same height reference drives eye AND target. Envelope samples do not switch camera modes.
  let wanted=0
  for(let i=1;i<=12;i++){
   const f=i/12
   const terrain=ground(v.d-f*back,v.x+(eyeX-v.x)*f)
   const baseline=h+1.1+air+((baseY-1.1)-air*.35)*f
   wanted=Math.max(wanted,(terrain+.34-baseline)/f)
  }
  lift=Math.max(wanted,lift+(wanted-lift)*k(.17))
  const eyeY=h+baseY+air*.65+lift
  eye.set(eyeX,eyeY,-v.d+back)
  const rawPitch=-.23+lookSlope*.56-.064*lift
  // Smooth analytical pitch ceiling for worst-case rear equipment (+2.24m) at base 58deg FOV
  // guaranteeing safe-area + >=24px bottom margin without sudden zoom or step corrections.
  const rearSlope=Math.max(0,localSlope)
  const rearDrop=2.24*(rearSlope/Math.sqrt(1+rearSlope*rearSlope))
  const rearDy=(h+air-rearDrop)-eyeY
  const rearDz=Math.max(4,back-2.24)
  const maxPitch=Math.tan(Math.atan2(rearDy,rearDz)+.402)
  const pitch=clamp(smin(rawPitch,maxPitch,.035),-.57,.04)
  target.set(v.x+pan,eye.y+28*pitch,-v.d+back-28)
  camera.position.copy(eye);camera.lookAt(target);camera.updateMatrixWorld();initialized=true
 }
 return {update,reset(){initialized=false;lift=0;pan=0;lookSlope=0;localSlope=0}}
}
