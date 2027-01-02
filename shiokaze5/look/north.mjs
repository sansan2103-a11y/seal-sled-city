import {cliffs,horizon} from './precipice.mjs?v=22'
import {district,flotilla} from './dawn.mjs?v=20'
import {routeWorld,routeFloor,routeTraffic,voyageFog} from './voyage.mjs?v=19'
import {combine} from './batch.mjs'
import {groundArt as originalFloor,sky} from './northSurface.mjs?v=15'
import {fair,parade} from './luna.mjs'
import {clockwork,clockTraffic} from './clocktower.mjs'
import {palace,palaceTraffic} from './mirrorpalace.mjs'
import {castle,castleTraffic} from './ninjacastle.mjs'
import {abyssWorld,abyssTraffic} from './abyss.mjs?v=20'
import {skyWorld,skyTraffic} from './skycastle.mjs?v=20'
import {bridgeWorld,bridgeTraffic} from './skybridge.mjs?v=20'
import {sushiWorld,sushiTraffic,sushiFloor} from './sushi.mjs?v=20'
import {themedWorld,themedTraffic,themedFog} from './themes.mjs?v=15'
import {highwayWorld,highwayTraffic} from './highway.mjs?v=15'
import {schoolWorld,schoolTraffic} from './school.mjs?v=15'
import {marketWorld,marketTraffic} from './market.mjs?v=15'
const groundArt=(T,lite,c,fog)=>c.id===19?sentoFloor(T,lite,c):originalFloor(T,lite,c,fog)
import {sentoWorld,sentoTraffic,sentoFloor} from './sento.mjs?v=18'
import {kitchenWorld,kitchenTraffic} from './kitchen.mjs?v=15'
import {town} from './town.mjs'
import {crossings} from './crossings.mjs'
import {disposeModel} from '../core/visuals.mjs?v=20'
import {followCamera} from '../core/smooth.mjs?v=10'
import {effects} from './motion.mjs?v=10'
export function north(T,scene,camera,course,{lite=false,reduced=false}={}){
 const {ground,features}=course,night=course.theme==='night'
 const park=course.id===5,clock=course.id===6,mirror=course.id===7,ninja=course.id===8,abyss=course.id===9,skyId=course.id===10,bridgeId=course.id===11,sushiId=course.id===12,highwayId=course.id===16,schoolId=course.id===17,marketId=course.id===18,sentoId=course.id===19,kitchenId=course.id===20,themedId=course.id>=13&&course.id<=15
 const manorFog=new T.Color(0x201738),belfryFog=new T.Color(0x2d1e17),hallFog=new T.Color(0x161b3d),keepFog=new T.Color(0x1b1224),trenchFog=new T.Color(0x091933),stormFog=new T.Color(0x241d40),voidFog=new T.Color(0x080d22)
 const baseFog=course.brink?({21:0xfba180,22:0x327abc,23:0x8c51b3})[course.id]:course.voyage?voyageFog(course.id):park?0x635997:clock?0xe3a87e:mirror?0x3e5596:ninja?0x35254d:abyss?0x164266:skyId?0xe89c86:bridgeId?0x121d42:sushiId?0xf5cfa0:highwayId?0x121a30:schoolId?0xf2b982:marketId?0xe8f5f2:sentoId?0xdff5fa:kitchenId?0xfaf0df:themedId?themedFog(course.id):night?0x7b92d4:0xffc7aa
 const fog=course.isUra?new T.Color(baseFog).lerp(new T.Color(0x1a1038),.38).getHex():baseFog
 const node=new T.Group(),floor=course.brink?cliffs(T,lite,course,reduced):course.voyage?routeFloor(T,lite,course,reduced):sushiId?sushiFloor(T,lite,course,reduced):groundArt(T,lite,course,fog)
 const city=course.brink?{group:new T.Group(),instances:floor.instances,update(){},dispose(){}}:course.voyage?routeWorld(T,lite,course,reduced):park?fair(T,lite,course,reduced):clock?clockwork(T,lite,course,reduced):mirror?palace(T,lite,course,reduced):ninja?castle(T,lite,course,reduced):abyss?abyssWorld(T,lite,course,reduced):skyId?skyWorld(T,lite,course,reduced):bridgeId?bridgeWorld(T,lite,course,reduced):sushiId?sushiWorld(T,lite,course,reduced):highwayId?highwayWorld(T,lite,course,reduced):schoolId?schoolWorld(T,lite,course,reduced):marketId?marketWorld(T,lite,course,reduced):sentoId?sentoWorld(T,lite,course,reduced):kitchenId?kitchenWorld(T,lite,course,reduced):themedId?themedWorld(T,lite,course,reduced):town(T,lite,course)
 const dome=course.brink?horizon(T,course.id):sky(T,night||course.isUra||sentoId,!course.isUra&&(marketId||kitchenId))
 const train=course.dawn&&course.id>=9?flotilla(T,course,lite,reduced):course.voyage?routeTraffic(T,course,lite,reduced):park?parade(T,course,lite,reduced):clock?clockTraffic(T,course,lite,reduced):mirror?palaceTraffic(T,course,lite,reduced):ninja?castleTraffic(T,course,lite,reduced):abyss?abyssTraffic(T,course,lite,reduced):skyId?skyTraffic(T,course,lite,reduced):bridgeId?bridgeTraffic(T,course,lite,reduced):sushiId?sushiTraffic(T,course,lite,reduced):highwayId?highwayTraffic(T,course,lite,reduced):schoolId?schoolTraffic(T,course,lite,reduced):marketId?marketTraffic(T,course,lite,reduced):sentoId?sentoTraffic(T,course,lite,reduced):kitchenId?kitchenTraffic(T,course,lite,reduced):themedId?themedTraffic(T,course,lite,reduced):crossings(T,course)
 const follow=followCamera(T,camera,ground),flow=effects(T,lite,reduced,ground)
 const old={fog:scene.fog,bg:scene.background,far:camera.far,fov:camera.fov}
 scene.fog=new T.Fog(fog,lite?56:48,lite?318:329)
 scene.background=new T.Color(fog)
 camera.far=420;camera.updateProjectionMatrix()
 const hemi=new T.HemisphereLight(night?0xc5d9ff:0xfff3fc,0xa0bcff,night?1.44:1.76),sun=new T.DirectionalLight(night?0xdbeaff:0xffdeb9,night?1.86:2.05)
 sun.position.set(-50,73,34)
 node.add(floor.group,city.group,dome,train.node,hemi,sun,flow.group);scene.add(node)
 const decor=course.dawn?district(T,course,lite,reduced):null;if(decor)node.add(decor.group)
 const ramps=course.id>=6&&course.id<=11?city.group.children.filter(o=>course.jumps.some(([d,x])=>Math.abs(o.position.z+d)<.01&&o.position.x===x)):[]
 const moving=[],ball=new T.SphereGeometry(.5,14,9),rod=new T.CylinderGeometry(.5,.5,1,12)
 const materials=new Map(),tempAssets=new Set()
 for(const f of features)if(f.kind!=='jump'){
  const o=new T.Group()
  function part(g,c,x,y,z,w,h,d,angle=0){
   if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.39,emissive:c,emissiveIntensity:.16}))
   const a=new T.Mesh(g,materials.get(c));a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.z=angle;o.add(a)
  }
  const y=ground(f.d,f.x),w=f.w
  if(f.kind==='bell'){
   part(new T.TorusGeometry(.935,.06,9,36),0xffba1e,0,0,0,w,w,w)
   part(ball,0xe52e20,0,.08,0,1.48,1.34,1.48)
   part(rod,0xffdf7e,0,-.43,0,1.42,.18,1.42)
   part(rod,0xffc23e,0,.83,0,.45,.31,.45)
   part(rod,0x1e4979,0,-.83,0,.074,.83,.074)
   part(new T.BoxGeometry(),0xe94c26,0,-1.4,0,.39,.89,.12,-.18)
  }else{
   part(ball,0x0086ed,0,0,0,2.18,1.23,.83)
   part(ball,0x1047ad,1.04,0,0,1.03,1.03,.39,.6)
   part(ball,0xfff7d9,-.06,-.27,0,1.72,.69,.72)
   part(ball,0xffffff,-.55,.11,.36,.39,.39,.21)
   part(ball,0x1e3550,-.59,.13,.45,.22,.22,.14)
   part(ball,0xffaa29,.19,.02,.37,.65,.35,.22,.34)
   part(ball,0xffaa29,.16,.52,0,.59,.51,.2,.3)
  }
  for(const a of combine(T,o))tempAssets.add(a)
  const base=y+(f.kind==='bell'?w:2.22)
  o.position.set(f.x,base,-f.d);node.add(o);moving.push({o,f,base})
 }
 for(const a of tempAssets)a.dispose()
 tempAssets.clear();materials.clear()
 const upAxis=new T.Vector3(0,1,0)
 let zoom=0,curvePan=0
 function reset(){follow.reset();zoom=0;curvePan=0;flow.reset()}
 function update(v,dt,{rider,idle=false,pull=0,aim=0}={}){
  dt=Math.max(0,Math.min(dt,.08));
  if(park){
   const mood=T.MathUtils.smoothstep(v.d,692,731)*(1-T.MathUtils.smoothstep(v.d,986,1016))
   scene.fog.color.setHex(fog).lerp(manorFog,mood)
   scene.fog.near=(lite?56:48)-mood*24;scene.fog.far=(lite?318:329)-mood*183
   hemi.intensity=1.44-.46*mood;sun.intensity=1.86-1.03*mood
  }else if(clock){
   const mood=T.MathUtils.smoothstep(v.d,846,884)*(1-T.MathUtils.smoothstep(v.d,1224,1256))
   scene.fog.color.setHex(fog).lerp(belfryFog,mood)
   scene.fog.near=(lite?56:48)-mood*22;scene.fog.far=(lite?318:329)-mood*175
   hemi.intensity=1.76-.62*mood;sun.intensity=2.05-1.05*mood
  }else if(mirror){
   const mood=T.MathUtils.smoothstep(v.d,926,964)*(1-T.MathUtils.smoothstep(v.d,1384,1416))
   scene.fog.color.setHex(fog).lerp(hallFog,mood)
   scene.fog.near=(lite?56:48)-mood*24;scene.fog.far=(lite?318:329)-mood*180
   hemi.intensity=1.44-.42*mood;sun.intensity=1.86-.92*mood
  }else if(ninja){
   const mood=T.MathUtils.smoothstep(v.d,1036,1074)*(1-T.MathUtils.smoothstep(v.d,1534,1566))
   scene.fog.color.setHex(fog).lerp(keepFog,mood)
   scene.fog.near=(lite?56:48)-mood*24;scene.fog.far=(lite?318:329)-mood*180
   hemi.intensity=1.44-.45*mood;sun.intensity=1.86-.95*mood
  }else if(abyss){
   const mood=T.MathUtils.smoothstep(v.d,1136,1174)*(1-T.MathUtils.smoothstep(v.d,1684,1716))
   scene.fog.color.setHex(fog).lerp(trenchFog,mood)
   scene.fog.near=(lite?56:48)-mood*24;scene.fog.far=(lite?318:329)-mood*180
   hemi.intensity=1.44-.48*mood;sun.intensity=1.86-.98*mood
  }else if(skyId){
   const mood=T.MathUtils.smoothstep(v.d,1268,1306)*(1-T.MathUtils.smoothstep(v.d,1864,1896))
   scene.fog.color.setHex(fog).lerp(stormFog,mood)
   scene.fog.near=(lite?56:48)-mood*24;scene.fog.far=(lite?318:329)-mood*180
   hemi.intensity=1.76-.62*mood;sun.intensity=2.05-1.08*mood
  }else if(bridgeId){
   const mood=T.MathUtils.smoothstep(v.d,1230,1270)*(1-T.MathUtils.smoothstep(v.d,1700,1740))
   scene.fog.color.setHex(fog).lerp(voidFog,mood)
   scene.fog.near=(lite?56:48)-mood*16;scene.fog.far=(lite?318:329)-mood*110
   hemi.intensity=1.52-.25*mood;sun.intensity=1.95-.45*mood
  }
  if(sentoId)city.atmosphere(v,scene,hemi,sun)
  decor?.update(v);city.update(v);floor.update(v,rider?.node.position)
  for(const o of ramps)if(v.d>-o.position.z+.6)o.visible=false
  train.update(v)
  for(const {o,f,base} of moving){
   o.visible=v.d<f.d&&f.d<v.d+(lite?164:231)
   if(o.visible)o.position.y=base+(reduced?0:.11*Math.sin(.036*v.tick+f.d))
  }
  follow.update(v,dt)
  if(course.brink){
   camera.position.y+=1.25
   camera.rotation.x-=.063
   // Preview only the tangent of an undivided road. No steering assistance.
   const z=v.d+21,run=course.bridges.find(b=>z>=b.d0&&z<b.d1)
   let turn=0
   if(run?.spans.length===1){
    const [l,r,m,n]=run.spans[0]
    turn=T.MathUtils.clamp(((m+n-l-r)/2)/(run.d1-run.d0),-.4,.4)
   }
   curvePan+=(turn-curvePan)*(1-Math.exp(-dt/.24))
   camera.rotateOnWorldAxis(upAxis,-curvePan*(reduced?.055:.143))
  }
  camera.rotation.order="YXZ"
  const target=reduced?0:Math.min(8,Math.max(0,(v.v-13)*.39))+(v.burn>0?5:0)-pull*3
  zoom+=(target-zoom)*(1-Math.exp(-dt*6))
  // Elevated sightline at launch fades with distance. Uses distance, never a frame counter.
  const start=1-T.MathUtils.smoothstep(v.d,0,27)
  if(start>0){
   camera.position.y+=5.15*start;camera.position.z+=4.1*start
   camera.rotation.x-=.138*start
   camera.rotation.y-=aim*.075*start
  }
  camera.fov=58+zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  dome.position.copy(camera.position)
  flow.update(v,dt,camera,rider,idle)
 }
 return {node,update,reset,signal:flow.signal,instances:city.instances,dispose(){
   floor.dispose();city.dispose();train.dispose?.();flow.dispose();disposeModel(node)
   scene.fog=old.fog;scene.background=old.bg;camera.far=old.far;camera.fov=old.fov;camera.updateProjectionMatrix()
 }}
}
