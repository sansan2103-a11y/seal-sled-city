// Visual layer only. No overrides to controls, collisions, stats or timekeeping.
import {disposeModel,loadRider} from '../core/visuals.mjs?v=23'
import {portrait} from './portrait.mjs?v=23'
export const partners = Object.freeze({
  smile: {name:'にっこり', file:'Nikkori_Seal'},
  pup: {name:'ふわふわ', file:'seal'}
})
const partnerKey = slot => {
  if (![1,2,3].includes(slot)) throw Error('冒険の書を選び直してください。')
  return 'seal_sled_city_north5_partner_v1_' + slot
}
export function partnerOf(slot, book, storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage.getItem(partnerKey(slot)))
    return book?.generation && saved?.generation === book.generation && saved.id === 'pup' ? 'pup' : 'smile'
  } catch { return 'smile' }
}
export function savePartner(slot, book, id, current, storage = globalThis.localStorage) {
  if (!book?.generation || book.generation !== current?.generation || book.revision !== current?.revision ||
      !Object.hasOwn(partners,id)) throw Error('冒険の書を開き直してください。')
  try {
    storage.setItem(partnerKey(slot), JSON.stringify({generation:book.generation, id}))
  } catch { throw Error('相棒を保存できません。空き容量をご確認ください。') }
}
const url = id => new URL('../models/' + partners[id].file + '.glb', import.meta.url).href
// A knitted cap, parented to the existing outfit pivot. Visible from behind.
function cap(T,seal) {
  const root=seal.getObjectByName('Goggles')
  const hat=new T.Group()
  root.add(hat)
  hat.position.set(.055,.585,.012)
  hat.scale.set(1.14,1,1.14)
  hat.rotation.z=-.15
  const red=new T.MeshStandardMaterial({color:0xe53b2b, roughness:.89})
  const snow=new T.MeshStandardMaterial({color:0xfff5db, roughness:.95})
  const teal=new T.MeshStandardMaterial({color:0x087486, roughness:.73})
  function add(geometry,material,x,y,z) {
    const mesh = new T.Mesh(geometry,material)
    mesh.position.set(x,y,z);hat.add(mesh);return mesh
  }
  function turn(path,material) {
    const geo=new T.LatheGeometry(path.map(([x,y])=>new T.Vector2(x,y)),36)
    add(geo,material,0,0,0).scale.z=1.12
  }
  turn([[0,-.077],[.378,-.075],[.36,.052],[.313,.148],[.23,.214],[.125,.257],[0,.27]],red)
  turn([[.338,-.088],[.376,-.092],[.399,-.07],[.40,-.007],[.386,.017],[.353,.024],[.338,-.088]],snow)
  turn([[.354,.066],[.349,.087],[.338,.103]],snow)
  add(new T.SphereGeometry(.097,16,10),snow,0,.324,0)
  const pin=add(new T.SphereGeometry(.069,16,10),teal,-.097,-.012,-.433)
  pin.scale.z=.38
  const star=new T.Shape()
  for(let i=0;i<10;i++){
    const a=Math.PI*.5+i*Math.PI/5, r=i%2?.020:.046
    star[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a))
  }
  star.closePath()
  add(new T.ShapeGeometry(star),snow,-.097,-.012,-.462).rotation.y=Math.PI
}
async function model(T,loader,id) {
  const gltf=await loader.loadAsync(url(id))
  try {
    if (id==='smile') {
      for(const name of ['Head','Body','Cheeks','Goggles','Collar','Scarf0','Scarf1','EyeL','EyeR','FlipperL','FlipperR','TailL','TailR','Whiskers'])
        if(!gltf.scene.getObjectByName(name)) throw Error('モデルの部品が不足しています。')
      cap(T,gltf.scene)
    }
    return gltf
  } catch(err) { disposeModel(gltf.scene);throw err }
}
export async function partnerPortrait(T,loader,id,options) {
  const {scene}=await model(T,loader,id)
  try {
    const view=portrait(T,scene,options)
    view.partner=id
    if(id==='pup') return view
    const update=view.update, get=name=>scene.getObjectByName(name)
    const body=get('Body'),head=get('Head'),hat=get('Goggles')
    const arms=[get('FlipperL'),get('FlipperR')],tails=[get('TailL'),get('TailR')]
    const eyes=[get('EyeL'),get('EyeR')]
    view.update=(t,opts={})=>{
      update(t,opts)
      const angle=opts.angle??-.42
      // The drawing is one low dome. Never apply the tall pup's neck offsets.
      body.scale.setScalar(1);body.position.y=0
      for(const o of [head,hat]) {
        o.position.set(0,.745+.006*Math.sin(2.5*t),0)
        o.rotation.set(.009*Math.sin(2*t),.035*Math.sin(1.6*t),-.012+.018*Math.sin(2*t))
      }
      for(const [i,arm] of arms.entries()){
        arm.position.y=.46
        arm.rotation.z=(i?1:-1)*(.03+.38*Math.pow(Math.max(0,Math.sin(t*1.6+i*2)),8))
        tails[i].position.y=0
        eyes[i].scale.y=1
      }
      const cam=view.camera, target=opts.outfit?.921:.782
      const r=2.49/(Math.min(1,cam.aspect)*2*Math.tan(cam.fov*Math.PI/360))
      cam.position.set(Math.sin(angle)*r,target+.149*r,-Math.cos(angle)*r)
      cam.lookAt(0,target,0)
    }
    return view
  } catch(err) {disposeModel(scene);throw err}
}
export async function partnerRider(T,loader,id,options) {
  const routed={loadAsync:(file)=>file===url('pup')?model(T,loader,id):loader.loadAsync(file)}
  const rider=await loadRider(T,routed,options)
  rider.partner=id
  if(id==='pup')return rider
  const update=rider.update, get=name=>rider.seal.getObjectByName(name)
  const left=get('FlipperL'),right=get('FlipperR'),head=get('Head'),hat=get('Goggles')
  left.position.y=right.position.y=.552
  rider.update=(r,opts={})=>{
    update(r,opts)
    const tilt=Math.max(-1,Math.min(1,r.dx/8))*.14
    const lift=r.air?1.15:.72
    left.rotation.z=-lift+tilt;right.rotation.z=lift+tilt
    head.rotation.x*=.45;head.rotation.y*=.6;hat.rotation.copy(head.rotation)
  }
  return rider
}
