import {gust} from './brink.mjs?v=22'
import {forces,board,danger} from './voyage.mjs?v=26'
import {magnetForce,magnetSupport,glassSupport,updateFragiles,mirrorInverted} from './trick.mjs?v=28'
import {contact,deltaDOncoming} from './course.mjs?v=28'
import {clip} from '../core/map.mjs'
export const DT=1/120
import {stats} from '../core/equipment.mjs?v=21'
export {stats}
export function createRide(c){
 const {ground,GOAL,EDGE,features,obstacles,surface,terrain,traffic}=c
 const hasFloor=c.hasFloor??(()=>true)
 const oncoming=c.oncoming??[]
const reach=obstacles.reduce((v,o)=>Math.max(v,o.l+1.05),6)
function start(u={},pull=1,aim=0){
  const s=stats(u)
  return {stageId:c.id,s,tick:0,d:0,x:0,dx:0,y:0,dy:0,air:false,v:s.launch*(.40+.60*clip(pull,0,1)),
    aim:clip(aim,-1,1),fuel:true,burn:0,spent:0,stuck:0,status:'run',bells:0,fish:0,mats:0,next:0,surface:'snow',hit:new Set(),crossings:[],nextTraffic:0,cause:null}
}
// v is stored momentum expressed as an equivalent speed. Keep the last
// meters moving, then ease smoothly to rest. Use pace(v) for visuals.
function pace(v){
  if (v>=8) return v
  const u=clip(v/8,0,1)
  return 8*(u+2.6*u*(1-u)**3)
}
function step(r, steer=0, fire=false, emit=()=>{}) {
  if(r.status!=='run')return
  const dt=DT, old=r.d,oldY=r.y,oldX=r.x
  if(fire&&r.fuel){
    r.fuel=false;r.burn=90;r.stuck=0
    // A late rescue should beat burning all the fuel at full speed.
    r.spent=r.s.boost*(.64+.66*clip((20-r.v)/13,0,1))
    emit('ignite',r)
  }
  const mirrored=Boolean(c.glass&&mirrorInverted(c,old))
  r.mirrored=mirrored
  const intent=clip((mirrored?-steer:steer)+r.aim*clip(1-old/64,0,1),-1,1)
  const rolling=pace(r.v)
  const tide=c.kaiten&&!r.air?c.kaiten.current(r.x,r.d,r.tick):null
  const special=c.voyage&&!r.air?forces(c,r):null
  const mag=c.magnet&&!r.air?magnetForce(c,r):0
  const tx=(c.brink?gust(c,r.d):0)+mag+(special?.turn??0)+intent*Math.min(21,rolling*.64)+(tide?.turn??0)
  r.dx+=(tx-r.dx)*(1-Math.exp(-dt/(r.air ? .32 : r.surface==='ice' ? .23 : .125)))
  const water=c.onsen&&!r.air?c.onsen.flow(r):null
  if(water)r.dx+=water.turn*(1-Math.exp(-dt/(r.surface==='ice'?.23:.125)))
  r.x=clip(r.x+r.dx*dt,-EDGE,EDGE)
  if(Math.abs(r.x)===EDGE)r.dx=0
  const ds=Math.min(GOAL-old,Math.sqrt(Math.max(.38*rolling**2,rolling**2-Math.min(r.dx**2,.62*rolling**2)))*dt)
  const length=Math.hypot(ds,r.x-oldX)
  r.d+=ds
  const z=ground(r.d,r.x)
  r.surface=surface(r.x,r.d)
  // Arcade energy per unit mass. Convert potential once; never add downhill
  // acceleration a second time. In flight y is in world coordinates.
  const friction=r.air ? .11 : r.s.drag*terrain[r.surface]+.00039*r.v*r.v+.20*Math.abs(intent)
  let energy=r.v*r.v/2-friction*length
  if(tide)energy+=length*(tide.acc+(r.surface==='ice'?1.8:r.surface==='deep'?-3.7:0))
  if(!r.air)energy+=9.81*(ground(old,oldX)-z)
  if(special)energy+=length*special.acc
  if(water)energy+=water.acc*length
  if(r.burn>0){energy+=r.spent/90;r.burn--}
  r.v=Math.min(44,Math.sqrt(Math.max(0,2*energy)))
  function stop(cause,kind,ob){
    if(c.id>=13&&r.d>=GOAL)r.d=GOAL-.001
    r.cause=cause;r.status='stop';r.burn=0;r.v=0;r.dx=0;r.tick++
    emit(kind,r,ob);emit('stop',r)
  }
  if(c.glass)updateFragiles(c,r,dt,emit)
  const onFloor=hasFloor(r.d,r.x)||Boolean(c.voyage?.trains&&board(c,r))||Boolean(c.onsen?.support(r))||Boolean(c.magnet&&magnetSupport(c,r))||Boolean(c.glass&&glassSupport(c,r))
  // A missed lip has a short steering recovery window. A real ramp
  // jump is exempt. No edge snap, permanent shields or invisible platforms.
  if(c.voyage?.lava&&!onFloor&&(!r.rampFlight||r.y<=z-.64)){stop('molten','fall',null);return}
  if(c.id>=13){
    if(onFloor)r.offEdge=0
    else if(!r.rampFlight)r.offEdge=(r.offEdge||0)+1
    if(r.offEdge>(c.id>=21?10:13)){stop('fall','fall',null);return}
  }
  if(!r.air&&!onFloor){r.air=true;r.dy=Math.min(r.dy,-1.5)}
  if(r.air) {
    r.y+=r.dy*dt-9*dt*dt;r.dy-=18*dt
    if(onFloor&&r.y<=z&&r.y>=z-2.6){r.air=false;if(c.id>=13)r.rampFlight=false;r.dy=0;r.y=z;emit('land',r)}
    else if((!onFloor&&r.y<z-4.2)||(onFloor&&r.y<z-2.8)){stop(c.voyage?.lava?'molten':'fall','fall',null);return}
  } else r.y=z
  // Minimum obstacle depth is 1.5 m, max step 0.37 m. Small props absorb momentum only once.
  for(const ob of obstacles){
    if(ob.d>r.d+reach)break
    if(Math.abs(ob.d-r.d)>ob.l+1.05||Math.abs(ob.x-r.x)>ob.w+.73||r.hit.has(ob))continue
    if(r.y-z>ob.h||r.y<z-1.5)continue
    r.hit.add(ob)
    if(ob.type==='bank'){r.v*=.55;emit('bump',r,ob)}
    else {stop(ob.type,'crash',ob);return}
  }
  if(c.onsen&&!r.air&&c.onsen.vents.some(q=>Math.abs(q[0]-r.d)<12&&Math.abs(q[1]-r.x)<7&&c.onsen.heat(q,r.tick+1).steam>.05)){
    stop('scald','crash',null);return
  }
  if(c.voyage){
    const tag=danger(c,r,r.y-z)
    if(tag){stop(tag,'crash',{type:tag});return}
  }
  const blade=c.kaiten?.cut(r,z)
  if(blade){stop('knife','crash',blade);return}
  // Oncoming highway vehicles approaching straight toward the sled along lanes.
  for(const lane of oncoming){
    if(r.d<lane.d0||r.d>lane.d1)continue
    if(Math.abs(r.x-lane.x)>lane.w+.73)continue
    if(Math.abs(deltaDOncoming(lane,r.d,r.tick+1))>lane.l+1.05)continue
    if(r.y-z>lane.h||r.y<z-1.5)continue
    stop(lane.type,'trainHit',lane);return
  }
  // Test the whole crossing, including the train tail. The fastest relative
  // step is <0.4m. No "success" until the sled clears the rear edge.
  const a=traffic[r.nextTraffic]
  if(a){
   const dl=a.l+1.05
   if(r.d>=a.d-dl&&old<=a.d+dl){
    const result=contact(a,r.x,r.y,r.tick+1)
    if(result===a.type||result==='pier'){stop(result,'trainHit',a);return}
    if(result!=='gap')r.passing=result
   }
   if(r.d>a.d+dl){
    const via=r.passing||'gap'
    r.crossings.push({d:a.d,via})
    emit(via==='under'?'underpass':'trainClear',r,a)
    r.passing=null;r.nextTraffic++
   }
  }
  while(r.next<features.length&&features[r.next].d<=r.d){
    const f=features[r.next++]
    if(Math.abs(r.x-f.x)>f.w||r.y<z-1.2)continue
    if(f.kind==='bell'){r.bells++;r.v=Math.min(44,Math.hypot(r.v,Math.sqrt(f.d<200?79:46)))}
    if(f.kind==='fish')r.fish++
    if(f.kind==='jump'){
      if(r.air||r.v<5)continue
      if(c.id>=13)r.rampFlight=true
      r.air=true;r.dy=f.kick+clip((r.v-16)*.08,-.6,1.6)
    }
    emit(f.kind,r,f)
  }
  r.tick++
  if(r.d>=GOAL){r.status='goal';emit('goal',r);return}
  if(r.v<1.2&&!r.air&&!r.burn){
    if(!r.stuck)emit('coast',r)
    if(++r.stuck>=(r.fuel?132:36)){r.cause='coast';r.status='stop';emit('stop',r)}
  }else r.stuck=0
}
 return {...c,start,step,pace,stats,DT}
}
