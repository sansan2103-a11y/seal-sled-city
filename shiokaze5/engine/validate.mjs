// Reusable structural checks. Drive tests are separate because valid data can still be too hard.
import {course,solids,fleet} from './course.mjs'
export function validate(data){
 const fail=msg=>{throw Error('Stage '+data.id+' — '+msg)}
 if(!Number.isInteger(data.id)||data.id<2||!data.name||!data.title||!['dusk','night'].includes(data.theme))fail('id, name or theme')
 if(!(data.goal>=200&&data.goal<=4000&&Number.isInteger(data.goal)))fail('goal must be 200..4000')
 const row=(r,n)=>Array.isArray(r)&&r.length===n&&r.every(Number.isFinite)
 function within(x,d){if(!(Math.abs(x)<=42&&d>0&&d<data.goal))fail('bad coordinates '+[x,d])}
 if(!data.profile.every((p,i)=>row(p,2)&&(i?p[0]>data.profile[i-1][0]:p[0]===0&&p[1]===0))||data.profile.at(-1)?.[0]!==data.goal)fail('profile order/endpoints')
 for(const [k,arr] of Object.entries(data.props)){
  if(!Object.hasOwn(solids,k))fail('unknown prop '+k)
  for(const r of arr){if(!row(r,2))fail('prop '+k);within(...r)}
 }
 for(const k of ['deep','ice','slush','drifts']){
  for(const r of (k==='drifts'?data.drifts:data.patches[k])){
   if(!row(r,k==='drifts'?5:4)||r[2]<=0||r[3]<=0)fail(k)
   within(r[0],r[1])
  }
 }
 for(const k of ['bells','fish','jumps'])for(const r of data[k]){
  if(!row(r,k==='jumps'?4:2)||(k==='jumps'&&!(r[2]>0&&r[3]>0)))fail(k)
  within(r[1],r[0])
 }
 for(const [type,...r] of data.traffic){
  if(!Object.hasOwn(fleet,type)||!row(r,4)||!r[1]||Math.abs(r[1])>22||r[3]<2*fleet[type][0]+6)fail('traffic '+type+' '+r)
  within(0,r[0])
 }
 for(const r of data.tunnels){
  if(!row(r,5)||!data.traffic.some(a=>a[1]===r[0])||r[2]<16||Math.abs(r[1])+r[2]/2>42||r[4]<4||r[3]<35)fail('tunnel '+r)
 }
 const c=course(data)
 if(c.ground(0,0)!==0)fail('start must be level')
 for(const [i,a] of c.traffic.entries()){
  if(i&&a.d-c.traffic[i-1].d<15)fail('crossings too close')
  for(const offset of [-3,0,3])if(Math.abs(c.grade(a.d+offset)-a.base)>.05)fail('crossing must be flat '+a.d)
  if(c.obstacles.some(o=>o.type!=='pier'&&!(a.type==='boo'&&o.type==='hall'&&Math.abs(o.x)-o.w>=23)&&Math.abs(o.d-a.d)<a.l+o.l))fail('obstacle on road '+a.d)
 }
 for(const f of c.features)if(c.obstacles.some(o=>Math.abs(o.x-f.x)<o.w+.73&&Math.abs(o.d-f.d)<o.l+1.05))fail('pickup or jump obstructed '+f.d)
 return c
}
