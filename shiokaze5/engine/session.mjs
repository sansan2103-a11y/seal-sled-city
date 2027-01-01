import {showResult} from '../ui/result.mjs'
import {readBook,changeBook,cities,unlocked} from './books.mjs'
import {tierFor} from '../core/visuals.mjs'
export function session(params,id){
 const slot=Number(params.get('book'))
 if(!params.has('book'))return null
 const $=k=>document.getElementById(k),link=document.createElement('a')
 link.href='./books.html?book='+slot+(params.has('lite')?'&lite=1':'')
 link.style.cssText='pointer-events:auto;background:#123755eb;color:white;border-radius:16px;padding:9px 12px;font:700 12px system-ui;text-decoration:none'
 link.textContent='街を選ぶ'
 document.querySelector('header').append(link)
 document.querySelector('.books')?.remove()
 $('loadout').removeAttribute('style');$('loadout').style.display='none'
 const city=cities.find(c=>c.id===id)
 let b,pending=false
 const settled=new WeakSet()
 try{
  b=readBook(slot)
  if(!b||b.generation!==params.get('g')||!city||!unlocked(id,b.records))throw Error('冒険の書またはステージを選び直してください。')
 }catch(e){$('hint').textContent=e.message;throw e}
 $('sl').value=tierFor(b.upgrades.slingshot)
 $('sd').value=tierFor(b.upgrades.sled)
 $('rk').value=tierFor(b.upgrades.rocket)
 const info=document.createElement('div')
 info.style.cssText='font:700 12px system-ui;color:white;background:#173254db;border-radius:12px;padding:8px 12px'
 $('hint').before(info)
 function idle(){
  info.hidden=false;link.hidden=false
  info.textContent=b.name+'　'+city.title+'　'+b.coins+' おさかな　'+b.diamonds+' ダイヤ'
 }
 function launch(){info.hidden=true;link.hidden=true}
 async function settle(r){
  if(pending||settled.has(r))return
  pending=true
  const hint=$('hint'),text=hint.textContent.replace('（試走）','')
  const previous=b.records[id]
  const first=r.status==='goal'&&!b.records[id].finishes
  const next=cities.find(c=>c.id===id+1)
  $('home').hidden=true;hint.textContent='冒険の書に記録しています…'
  const op={type:'finish',ride:{...r,stageId:id}}
  let writing=false
  async function submit(){
   if(writing||settled.has(r))return
   writing=true
   hint.textContent='記録しています…'
   try{
    b=await changeBook(slot,b,op)
    const message=first&&next?next.title+'が開放されたよ！':first?'全ステージクリア！':'記録しました'
    settled.add(r)
    hint.textContent=text+'　'+message
    pending=false
    showResult({saved:b,ride:r,previous,detail:text,message,href:link.href,
     buy:async item=>{b=await changeBook(slot,b,{type:'buy',item});return b},
     replay:()=>{ 
      const changed=$('sd').value!=tierFor(b.upgrades.sled)||$('rk').value!=tierFor(b.upgrades.rocket)||$('sl').value!=tierFor(b.upgrades.slingshot)
      if(changed)location.reload()
      else $('home').click()
     }})
   }catch(e){
    if(settled.has(r)){hint.textContent='記録しました。街の選択に戻ってください。';link.hidden=false;return}
    writing=false
    hint.textContent='未保存　'+e.message
    const retry=document.createElement('button')
    retry.textContent='保存を再試行';retry.onclick=submit;hint.append(retry)
   }
   link.hidden=false
  }
  await submit()
 }
 return {idle,launch,settle,get upgrades(){return b.upgrades}}
}
