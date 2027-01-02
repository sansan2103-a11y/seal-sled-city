import {fresh,validCare,interact,afterRun} from './raise.mjs?v=28'
import {catalog} from '../stages/index.mjs?v=28'
import {features} from '../core/map.mjs'
import {cost,newRecord} from '../core/rewards.mjs?v=28'
import {finish,unlocked,blank} from './progress.mjs?v=26'
export {unlocked,cost}
export const cities=[{id:1,title:'横浜',name:'潮風坂',goal:800,bells:features.filter(f=>f.kind==='bell'),fish:features.filter(f=>f.kind==='fish')},...catalog]
export const equipment={slingshot:'パチンコ',sled:'ソリ',rocket:'ロケット',income:'おさかな'}
const fail=msg=>{throw Error(msg)}
const natural=x=>Number.isSafeInteger(x)&&x>=0
function key(slot){
 if(![1,2,3].includes(slot))fail('冒険の書を選び直してください。')
 return 'seal_sled_city_north5_book_'+slot
}
const token=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
function only(obj,keys){
 return obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k))
}
function upgradeRecords(b){
 if(!b||typeof b!=='object'||Array.isArray(b)||!b.records||typeof b.records!=='object'||Array.isArray(b.records))return b
 const keys=Object.keys(b.records)
 if(keys.length>=3&&keys.length<cities.length){
  const prefix=cities.slice(0,keys.length).map(c=>String(c.id))
  if(prefix.every(k=>Object.hasOwn(b.records,k))){
   const nextRecords={...b.records}
   for(const c of cities.slice(keys.length))nextRecords[c.id]=blank()
   return {...b,records:nextRecords}
  }
 }
 return b
}
export function check(raw){
 let b=upgradeRecords(raw)
 if(b?.version===1&&!Object.hasOwn(b,'care'))b={...b,version:2,care:fresh()}
 const bad=code=>fail(`このデータの形式を確認できません（${code}）。上書きは行いません。`)
 if(!only(b,['version','name','generation','revision','updated','last','coins','diamonds','upgrades','records','care']))bad('top-keys')
 if(b.version!==2)bad('ver:'+b.version)
 if(!validCare(b.care))bad('care')
 if(typeof b.name!=='string'||!b.name.trim()||b.name.length>32||typeof b.generation!=='string'||!b.generation||
  ![b.revision,b.updated,b.coins,b.diamonds].every(natural)||b.updated>8640000000000000)bad('meta')
 if(!only(b.upgrades,Object.keys(equipment))||Object.values(b.upgrades).some(n=>!natural(n)||n<1||n>100))bad('upg')
 if(!only(b.records,cities.map(c=>c.id))||!cities.some(c=>c.id===b.last))bad('rec-keys:'+Object.keys(b.records||{}).length+'/'+cities.length)
 for(const c of cities){
  const r=b.records[c.id]
  const maxBells=Math.max(c.bells.length,64)
  if(!only(r,Object.keys(blank()))||!Object.values(r).every(natural))bad('rec-shape:'+c.id)
  if(r.best>c.goal)bad('rec-best:'+c.id+':'+r.best+'>'+c.goal)
  if(r.bestBells>maxBells)bad('rec-bells:'+c.id+':'+r.bestBells)
  if(Boolean(r.finishes)!==Boolean(r.bestTicks)||Boolean(r.finishes)!==(r.best===c.goal))bad('rec-fin:'+c.id)
  if(!unlocked(c.id,b.records)&&Object.values(r).some(n=>n))bad('rec-lock:'+c.id)
 }
 if(!unlocked(b.last,b.records))bad('last-lock:'+b.last)
 return b
}
export function makeBook(name){
 return check({version:1,name:name.trim(),generation:token(),revision:0,updated:Date.now(),last:1,coins:0,diamonds:0,upgrades:newRecord().upgrades,records:Object.fromEntries(cities.map(c=>[c.id,blank()]))})
}
export function readBook(slot,storage=globalThis.localStorage){
 const s=storage.getItem(key(slot))
 return s===null?null:check(JSON.parse(s))
}
export function changeBook(slot,expected,op,storage=globalThis.localStorage){
 const k=key(slot)
 function commit(){
  const b=readBook(slot,storage)
  if((b?.generation??null)!==(expected?.generation??null)||(b?.revision??null)!==(expected?.revision??null))fail('ほかの画面でデータが変わりました。冒険の書から開き直してください。')
  let n
  if(!b){
   if(op.type==='create')n=makeBook(op.name)
   else if(op.type==='restore')n={...check(op.data),revision:0,generation:token(),updated:Date.now()}
   else fail('空き枠です。')
  }else{
   n={...b,updated:Date.now(),revision:b.revision+1}
   switch(op.type){
    case 'erase':
     if(op.typed!==b.name)fail('名前が一致しません。')
     storage.removeItem(k+'_beforeS25');storage.removeItem(k+'_beforeS23');storage.removeItem(k+'_beforeS20');storage.removeItem(k+'_beforeS18');storage.removeItem(k+'_beforeS16');storage.removeItem(k+'_beforeS15');storage.removeItem(k+'_beforeBridge');storage.removeItem(k+'_beforeSky');storage.removeItem(k+'_beforeAbyss');storage.removeItem(k+'_beforeNinja');storage.removeItem(k+'_beforeMirror');storage.removeItem(k+'_beforeClock');storage.removeItem(k+'_beforeLuna');storage.removeItem(k+'_beforeCare');storage.removeItem(k)
     return null
    case 'care':Object.assign(n,interact(b,op));break
    case 'buy':{
     const lv=b.upgrades[op.item],wallet=op.item==='rocket'?'diamonds':'coins',price=cost(op.item,lv)
     if(b[wallet]<price)fail('強化できません。')
     n.upgrades={...b.upgrades,[op.item]:lv+1};n[wallet]-=price;break
    }
    case 'finish':{
     const c=cities.find(t=>t.id===op.ride.stageId)
     if(!c||op.demo)fail('保存対象外です。')
     const result=finish(c,op.ride,b.records)
     n.care=afterRun(b,op.ride);n.records=result.records;n.coins+=result.payout.coins;n.diamonds+=result.payout.diamonds
     n.last=result.first&&cities.some(t=>t.id===c.id+1)?c.id+1:c.id
     break
    }
    default:fail('この操作はできません。')
   }
  }
  const serialized=JSON.stringify(check(n))
  // Before first conversion retain the untouched book until explicit deletion.
  const raw=storage.getItem(k)
  if(raw&&JSON.parse(raw).version===1&&storage.getItem(k+'_beforeCare')===null)storage.setItem(k+'_beforeCare',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,5)&&storage.getItem(k+'_beforeLuna')===null)storage.setItem(k+'_beforeLuna',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,6)&&storage.getItem(k+'_beforeClock')===null)storage.setItem(k+'_beforeClock',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,7)&&storage.getItem(k+'_beforeMirror')===null)storage.setItem(k+'_beforeMirror',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,8)&&storage.getItem(k+'_beforeNinja')===null)storage.setItem(k+'_beforeNinja',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,9)&&storage.getItem(k+'_beforeAbyss')===null)storage.setItem(k+'_beforeAbyss',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,10)&&storage.getItem(k+'_beforeSky')===null)storage.setItem(k+'_beforeSky',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,11)&&storage.getItem(k+'_beforeBridge')===null)storage.setItem(k+'_beforeBridge',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,15)&&storage.getItem(k+'_beforeS15')===null)storage.setItem(k+'_beforeS15',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,16)&&storage.getItem(k+'_beforeS16')===null)storage.setItem(k+'_beforeS16',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,18)&&storage.getItem(k+'_beforeS18')===null)storage.setItem(k+'_beforeS18',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,20)&&storage.getItem(k+'_beforeS20')===null)storage.setItem(k+'_beforeS20',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,23)&&storage.getItem(k+'_beforeS23')===null)storage.setItem(k+'_beforeS23',raw)
  if(raw&&!Object.hasOwn(JSON.parse(raw).records,25)&&storage.getItem(k+'_beforeS25')===null)storage.setItem(k+'_beforeS25',raw)
  storage.setItem(k,serialized)
  return n
 }
 // Use Web Locks only on real browser storage; in-memory QA storage stays fully isolated.
 const useLock=storage===globalThis.localStorage&&globalThis.navigator?.locks?.request
 return useLock?globalThis.navigator.locks.request(k,async()=>commit()):Promise.resolve().then(commit)
}
