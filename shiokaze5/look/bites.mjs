// Tiny solid props. Units follow the existing seal portrait, facing -Z.
import * as T from '../vendor/three.module.min.mjs'
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function shapes(){
 const sphere=new T.SphereGeometry(1,16,10),materials=new Map()
 function part(parent,color,x,y,z,w,h,d,shape=sphere){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.72}))
  const m=new T.Mesh(shape,materials.get(color))
  m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 return part
}
export function cake(parent){
 const root=group(parent),p=shapes()
 p(root,0xe64665,0,-.063,0,1,1,1,new T.CylinderGeometry(.148,.108,.142,16))
 p(root,0xffb52b,0,.007,0,.162,.056,.162)
 p(root,0xfff5dc,0,.045,0,.15,.054,.15)
 p(root,0xfffbf0,-.008,.084,0,.107,.052,.107)
 p(root,0xe82850,0,.144,0,.061,.066,.061)
 p(root,0xffbeab,.026,.165,-.05,.013,.015,.009)
 p(root,0x20ad7e,.034,.2,0,.056,.018,.025).rotation.z=.48
 p(root,0x20ad7e,-.03,.2,0,.053,.018,.025).rotation.z=-.55
 for(const x of [-.082,0,.082])p(root,0xffda8a,x,-.063,x?-.102:-.128,.009,.05,.01).rotation.x=-.25
 root.visible=false
 return root
}
const FLOOR_Y=.252
const models=new WeakMap()
export function table(view){
 if(models.has(view))return models.get(view)
 // Grounded in portrait world space so the dish rests solidly on the snow floor without tilting with Head.
 const all=group(view.scene,0,0,0)
 all.name='Supper';all.visible=false
 const p=shapes(),mouth=group(all)
 p(mouth,0x4e2633,0,0,0,.087,.061,.018)
 p(mouth,0xff8193,0,-.025,-.016,.05,.023,.009)
 mouth.visible=false
 const feed=group(all),bowl=group(feed)
 // Soft contact shadow right on the snow floor under the dish
 const shadowMat=new T.MeshBasicMaterial({color:0x6e90ad,transparent:true,opacity:.28,depthWrite:false})
 const shadow=new T.Mesh(new T.CircleGeometry(.23,24),shadowMat)
 shadow.rotation.x=-Math.PI/2;shadow.position.set(0,-.084,0);bowl.add(shadow)
 p(bowl,0xdf422b,0,-.024,0,1,1,1,new T.CylinderGeometry(.216,.145,.125,28))
 p(bowl,0xfff0c9,0,.04,0,.226,.02,.226)
 p(bowl,0x8d472b,0,.055,0,.197,.017,.191)
 const pellets=[]
 for(let i=0;i<3;i++){
  const o=group(feed)
  p(o,0xf5a93f,0,0,0,.052,.048,.05)
  p(o,0xffdb7f,.009,.019,-.041,.024,.016,.01)
  pellets.push(o)
 }
 const fish=group(all),tail=group(fish,.205,0,0)
 p(fish,0x089db9,-.026,0,0,.253,.126,.097)
 p(fish,0x95edef,-.034,-.041,-.013,.223,.081,.089)
 p(fish,0x057da4,.006,.096,0,.097,.052,.024).rotation.z=.31
 p(fish,0xffa61a,.008,-.013,-.09,.07,.033,.017).rotation.z=-.36
 p(fish,0xffffff,-.171,.023,-.08,.041,.042,.018)
 p(fish,0x153550,-.174,.028,-.097,.022,.025,.009)
 for(const j of [-1,1])p(tail,0x008cb3,.053,.042*j,0,.11,.043,.022).rotation.z=.68*j
 const snack=cake(all),joy=[]
 for(const i of [-1,1]){
  const a=group(all)
  for(const k of [-1,1])p(a,0xff526f,.035*k,0,0,.052,.086,.026).rotation.z=-k*.63
  joy.push(a)
 }
 const obj={all,feed,bowl,pellets,fish,tail,snack,mouth,joy}
 models.set(view,obj);return obj
}
const clip=v=>Math.max(0,Math.min(1,v))
const ease=v=>{const t=clip(v);return t*t*(3-2*t)}
const pulse=(t,a,b)=>Math.sin(Math.PI*clip((t-a)/(b-a)))**2
export const mealSeconds=2.95
export function eat(view,k,t,calm){
 if(t<0||t>=mealSeconds)return
 const o=table(view),{all,feed,bowl,pellets,fish,tail,snack,mouth,joy}=o
 const get=n=>view.scene.getObjectByName(n)
 const smile=view.partner==='smile',fav=smile?k==='snack':k==='fish'
 const headNode=get('Head')
 const mouthY=smile?.67:(headNode?.position.y??.8)+.01
 const mouthZ=smile?-.88:-1.02
 const dishZ=smile?-1.32:-1.20
 const bowlY=FLOOR_Y+.0865
 const enter=ease(t/.32),leave=ease((t-1.84)/.32)
 const dish=enter*(1-leave),after=pulse(t,1.75,2.94)
 const active=calm?.15:1
 all.visible=true
 for(const name of ['feed','fish','snack'])o[name].visible=name===k
 let chew=0,lean=0,roll=0,hug=0
 if(k==='feed'){
  // Bowl stays firmly planted on the snow floor (scales cleanly from bottom edge)
  const sc=Math.max(.001,dish)
  bowl.position.set(0,FLOOR_Y+.0865*sc,dishZ);bowl.scale.setScalar(sc)
  for(const [i,ball] of pellets.entries()){
   const u=ease((t-.45-i*.48)/.32)
   chew+=pulse(t,.58+i*.48,.97+i*.48)
   const bx=(i-1)*.095*(1-u)
   const by=(bowlY+.07)*(1-u)+mouthY*u+.09*Math.sin(Math.PI*u)
   const bz=dishZ*(1-u)+mouthZ*u
   ball.position.set(bx,by,bz)
   ball.scale.setScalar(Math.max(.001,dish*(1-u**4)))
  }
  lean=.11*dish+.08*chew;roll=.045*Math.sin(t*8)*dish;hug=.4*dish
 }else if(k==='fish'){
  const first=ease((t-.55)/.48),last=ease((t-1.23)/.5)
  const size=enter*(1-first*.38)*(1-last)
  const fy=(FLOOR_Y+.16)*(1-first)+mouthY*first
  const fz=dishZ*(1-last)+mouthZ*last
  fish.position.set(.20*size,fy,fz)
  fish.scale.setScalar(Math.max(.001,size));fish.rotation.z=active*(.13*Math.sin(t*10)-.14*dish)
  tail.rotation.z=active*.58*Math.sin(t*22)
  chew=pulse(t,.74,1.17)+pulse(t,1.29,1.84)
  roll=-.11*dish+.11*chew;lean=.09*chew;hug=.64*dish
 }else{
  const bite1=ease((t-.65)/.27),bite2=ease((t-1.38)/.32)
  const bite=pulse(t,.42,1.09)+pulse(t,1.16,1.86)
  const sc=Math.max(.001,enter*(1-.4*bite1)*(1-bite2))
  snack.scale.setScalar(sc)
  const sy=(FLOOR_Y+.14)*(1-bite)+mouthY*bite
  const sz=dishZ*(1-bite)+mouthZ*bite
  snack.position.set(.06*Math.cos(4*t)*(1-bite),sy,sz)
  snack.rotation.z=.09*active*Math.cos(4*t)
  chew=bite;lean=.10*bite;roll=.10*Math.sin(t*5)*dish;hug=.43*dish+.45*bite
 }
 // Keep the seal's original closed smile/face during meals (no open-mouth overlay)
 mouth.visible=false
 // Gentle forward nod (-rotation.x) toward the floor dish — never tilt backward and expose the underside!
 const pitchScale=smile?.35:.85
 for(const name of ['Head','Goggles']){
  const n=get(name)
  n.rotation.x+=active*(-lean*pitchScale)
  n.rotation.z+=active*(roll+(fav?.14:.07)*after*Math.sin(t*8))
  n.position.y+=active*((smile?.012:.022)*chew+after*(fav?(smile?.032:.06):(smile?.018:.035)))
 }
 for(let i=0;i<2;i++){
  const j=i?1:-1
  get(i?'FlipperR':'FlipperL').rotation.z+=j*active*(hug+(.52+(fav?.54:.21)*Math.cos(t*14))*after)
  if(!smile)get(i?'EyeR':'EyeL').scale.y*=1-.93*Math.max(chew,after)
  const heart=joy[i],w=pulse(t,1.8+i*.13,2.8+i*.13)
  heart.visible=fav&&w>.01
  heart.scale.setScalar(Math.max(.001,w*(1+i*.2)))
  heart.position.set(j*(.46+.20*active*w),mouthY+.22+active*.44*clip((t-1.8)/1.1),mouthZ+.16)
 }
 return ()=>{all.visible=false}
}
