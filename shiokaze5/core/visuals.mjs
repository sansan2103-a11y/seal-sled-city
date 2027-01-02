// Inject the same Three.js instance and matching GLTFLoader as the app.
// Each returned instance owns its assets. Keep it between runs; dispose on replacement.
import {ground,pace,rail} from './ride.mjs?v=23'
import {MASTER_TIERS,masterSpec,buildSled,buildRocket,buildSling} from '../look/mastergear.mjs?v=24'
const url=n=>new URL('../models/'+n+'.glb',import.meta.url).href
const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
export function disposeModel(root) {
  const geo=new Set(),mat=new Set()
  root.traverse(o=>{if(o.geometry)geo.add(o.geometry)
    if(o.material)for(const m of [o.material].flat())mat.add(m)})
  geo.forEach(g=>g.dispose());mat.forEach(m=>m.dispose());root.removeFromParent()
}
export async function loadRider(THREE,loader,{tier=1,rocket=1,bare=false,groundAt=ground}={}) {
  const tierId=limit(Math.floor(tier),1,20)
  const rocketId=limit(Math.floor(rocket),1,20)
  const t=tierId, rk=rocketId
  // Build only the selected equipment. Each promise owns its complete assembly.
  const parts=await Promise.allSettled([
    () => loader.loadAsync(url('seal')),
    () => t>5 ? buildSled(THREE,t) : loader.loadAsync(url('sled'+String(t).padStart(2,'0'))),
    () => rk>10 ? buildRocket(THREE,rk) : loader.loadAsync(url(rk===1?'waterjets':'rocket'+String(rk).padStart(2,'0')))
  ].map(fn=>Promise.resolve().then(fn)))
  if(parts.some(p=>p.status==='rejected')){
    parts.forEach(p=>{if(p.status==='fulfilled')disposeModel(p.value.scene)})
    throw parts.find(p=>p.status==='rejected').reason
  }
  const [seal,sled,jets]=parts.map(p=>p.value.scene)
  const node=new THREE.Group(),get=n=>seal.getObjectByName(n)
  node.add(sled,seal,jets)
  const a=get('FlipperL'),b=get('FlipperR'),head=get('Head'),eyes=get('Goggles')
  const tails=[get('Scarf0'),get('Scarf1')]
  const nozzles=['JetL','JetR','JetC'].map(n=>jets.getObjectByName(n)).filter(Boolean)
  for(const o of [eyes,get('Collar'),...tails])o.visible=!bare
  // Put the water jet housings outside wide bodies or under the wings.
  for(const o of nozzles){
    const sign=Math.sign(o.position.x)
    if(!sign){
      o.position.z=[0,1.88,1.86,1.95,1.96,2.24,1.88,2.028,2.078,2.02,2.031,2.11,2.22,2.33,2.21,2.15,2.16,2.13,2.21,2.09,2.19][t]
      o.position.y=t===5 ? .26 : .39
    }else{
      o.position.x=sign*[0,.97,.999,1.15,.975,1.01,1.035,1.107,1.071,1.398,1.309,1.16,1.08,1.074,1.129,1.114,1.183,1.093,1.097,1.215,1.127][t]
      o.position.y=rk>10?.446:t===9?.39:.395
      // Keep the new fan intakes clear of the wing and its nacelle.
      if(t===11||t===17){
        o.position.z+=t===11?.46:.61
        if(rk>10)o.position.y=.418
      }
      if(t===19)o.position.y=.556
      if(t===20)o.position.x=sign*1.21
    }
    // Coaxial twin barrels have two actual emitters on each side.
  }
  // Couple the side pods or the central booster to the seat; never suspend them in mid-air.
  if(rk>10||t>5){
    const bracket=new THREE.MeshStandardMaterial({color:0x364769,metalness:.23,roughness:.45})
    const geo=new THREE.BoxGeometry()
    const span=nozzles.find(n=>n.position.x>0)
    const single=nozzles.find(n=>n.position.x===0)
    if(span){
      const bar=new THREE.Mesh(geo,bracket)
      bar.position.set(0,t===19?.395:.336,t===17?.64:t===11?.51:.237);bar.scale.set(2*span.position.x,.107,.237)
      jets.add(bar)
    }
    if(single){
      const stem=new THREE.Mesh(geo,bracket)
      stem.position.set(0,.246,(single.position.z-.029)*.5);stem.scale.set(.212,.099,single.position.z-1.099)
      jets.add(stem)
    }
  }
  const emitters=parts[2].value.nozzles??(rk===7?nozzles.flatMap(p=>[-.124,.124].map(h=>{
    const tip=new THREE.Object3D();tip.position.y=h;p.add(tip);return tip
  })):nozzles)
  const animSled=parts[1].value.animate
  const animRocket=parts[2].value.animate
  function update(r,{pull=0,impact=0,time=r.tick/120}={}){
    animSled?.(time);animRocket?.(time)
    const speed=pace(r.v),lean=limit(r.dx/8,-1,1)
    const ground=groundAt
    const grade=(ground(r.d+.4,r.x)-ground(r.d-.4,r.x))/.8
    node.position.set(r.x,r.y,-r.d)
    node.rotation.set(r.air?limit(r.dy*.025,-.28,.28):Math.atan(grade),
      -Math.atan2(r.dx,Math.max(10,speed)),-.09*lean+limit(Math.atan((ground(r.d,r.x+.4)-ground(r.d,r.x-.4))/.8),-.32,.32)*(r.air?0:1),'YXZ')
    // sign: the local nose is -Z, hence positive X rotation lifts the nose.
    seal.rotation.z=-.13*lean
    seal.scale.y=1-.09*pull-.10*impact+.008*Math.sin(time*3)
    head.rotation.set(-.14*pull+.04*Math.sin(time*3),-.24*lean,.04*lean)
    eyes.rotation.copy(head.rotation)
    a.rotation.z=-(r.air ? .91 : .08)+.21*lean
    b.rotation.z= (r.air ? .91 : .08)+.21*lean
    tails.forEach((o,i)=>{o.rotation.x=-.13-.17*speed/44+.09*Math.sin(time*14+i)
      o.rotation.y=.13*Math.sin(time*10+i)-.38*lean})
  }
  const flameColors=masterSpec(rocketId)?.flame??null
  return {node,seal,sled,jets,nozzles:emitters,flameColors,update,dispose:()=>disposeModel(node)}
}
// All platforms see the same long freight consist. Contact geometry in ride.mjs.
// Recycle off-road cars. Couplings have a continuous backing, no passable gaps.
export function makeTrain(THREE){
  const root=new THREE.Group(), cars=[],materials=new Map()
  root.position.set(0,rail.roof,-rail.d)
  const car=new THREE.Group(), unit=new THREE.BoxGeometry(1,1,1)
  function box(group,x,y,z,w,h,d,color){
    if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.64}))
    const mesh=new THREE.Mesh(unit,materials.get(color))
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh)
  }
  box(car,0,-1.64,0,11.89,3.14,2.94,0xe5ece9)
  box(car,0,-.115,0,11.89,.23,2.99,0x31465e)
  box(car,0,-2.04,0,11.9,.39,3,0xf05c33)
  box(car,0,-1.03,0,11.9,1.1,2.96,0x1e344b)
  for(const x of [-4.5,-1.5,1.5,4.5])box(car,x,-1.01,0,2.52,.88,3,0x487890)
  box(root,0,-1.85,0,120,3.2,2.67,0x172f48)
  for(let j=-5;j<=5;j++){const c=car.clone();cars.push(c);root.add(c)}
  box(root,0,-3.64,0,120,.38,3.0,0x405970)
  function update(tick){
    const phase=(tick/120*12)%12
    cars.forEach((c,i)=>c.position.x=(i-5)*12+phase)
  }
  update(0)
  return {node:root,update,dispose:()=>disposeModel(root)}
}

export const rocketNames=['水ロケット','しましま花火','赤い消火器','エアタンク','単発ロケット','ターボファン','ツインターボ','蒸気ボイラー','トリプルジェット','レトロ宇宙船',...MASTER_TIERS.map(m=>m.rocket)]
export const slingNames=['小枝パチンコ','革巻き木製','青竹和風','赤鉄パイプ','バネ強化木工','ミントスポーツ','消防レッド油圧','からくり歯車','蒸気ボイラー','サーカス星飾り',...MASTER_TIERS.map(m=>m.slingshot)]
export const sledMasterNames=MASTER_TIERS.map(m=>m.sled)
export const tierFor=level=>limit(Math.ceil(Math.max(1,level)/5),1,20)
export async function loadSling(T,loader,tier=1){
 const tierId=limit(Math.floor(tier),1,20)
 const baseT=tierId
 const {scene:node}=tierId>10?buildSling(T,tierId):await loader.loadAsync(url('sling'+String(baseT).padStart(2,'0')))
 const anchors=['AnchorL','AnchorR'].map(n=>node.getObjectByName(n))
 const masterBandColor=masterSpec(tierId)?.glow
 const material=new T.MeshStandardMaterial({color:masterBandColor??(baseT===4?0x33405a:0xb4372e),roughness:.65})
 const geo=new T.CylinderGeometry(1,1,1,10)
 const bands=anchors.map(()=>{const b=new T.Mesh(geo,material);node.add(b);return b})
 const up=new T.Vector3(0,1,0),delta=new T.Vector3(),p=new T.Vector3()
 // Rig transform is independent of the rider. Its origin is the launch line.
 function update(pull,aim,d=0,launched=false){
   node.visible=d<2.4
   if(!node.visible)return
   for(let i=0;i<2;i++){
     const a=anchors[i].position,b=bands[i]
     b.visible=!launched||d<.6
     const radius=1.32
     p.set((i===0?-radius:radius)-aim*pull*.52,.45,.2+pull*2.21-d)
     delta.subVectors(p,a)
     b.position.lerpVectors(a,p,.5)
     b.scale.set(.049-.012*pull,delta.length(),.049-.012*pull)
     b.quaternion.setFromUnitVectors(up,delta.normalize())
   }
 }
 update(0,0)
 return {node,anchors,bands,bandColor:masterBandColor,update,dispose:()=>disposeModel(node)}
}
