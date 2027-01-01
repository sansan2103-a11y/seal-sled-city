import {wallet,icons} from './wallet.mjs'
import {cost,equipment} from '../engine/books.mjs'
import {prize} from '../core/rewards.mjs'
function add(parent,tag,text='',cls=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el
}
export function showResult({saved,ride,previous,detail,message,buy,replay,href}){
 const modal=add(document.body,'div','','north-modal')
 const card=add(modal,'div','','north-card')
 card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label','滑走結果')
 add(card,'h2',Math.floor(ride.d)+' m')
 const lines=detail.split('\n')
 add(card,'p',lines[0].split('　')[0])
 const earned=prize(ride,previous)
 add(card,'p','今回　おさかな +'+earned.coins+'　ダイヤ +'+earned.diamonds+'　風鈴 '+ride.bells+'　魚 '+ride.fish,'earned')
 if(lines[1])add(card,'p',lines[1])
 const balance=wallet(card)
 const shop=add(card,'div','','north-shop')
 const note=add(card,'p',message,'notice')
 note.setAttribute('role','status')
 const actions=add(card,'div','','north-actions')
 let busy=false,stale=false
 const again=add(actions,'button','もう一度')
 again.onclick=()=>{if(!busy&&!stale){modal.remove();replay()}}
 const back=add(actions,'a','ホームに戻る');back.href=href
 back.onclick=e=>{if(busy)e.preventDefault()}
 function update(){
  balance.render(saved)
  shop.replaceChildren()
  const items=['slingshot','sled','income','rocket']
  for(const item of items){
   const title=equipment[item],level=saved.upgrades[item],price=cost(item,level),gem=item==='rocket'
   const button=add(shop,'button',title)
   add(button,'small','Lv.'+level)
   const amount=add(button,'b')
   if(level===100)amount.textContent='最大'
   else amount.innerHTML=icons[gem?'gem':'coin']+price
   button.setAttribute('aria-label',title+' レベル'+level+(level===100?' 最大':' 強化 '+price+(gem?'ダイヤ':'おさかな')))
   button.disabled=stale||level===100||saved[gem?'diamonds':'coins']<price
   button.onclick=async()=>{
    if(busy||button.disabled)return
    busy=true;again.disabled=true
    try{
     saved=await buy(item)
     note.className='notice';note.textContent=title+' が Lv.'+saved.upgrades[item]+' になりました'
    }catch(e){
     note.className='notice err';note.textContent='強化を保存できません。街選択で確認してください。'+e.message
     stale=true
    }finally{busy=false;again.disabled=stale;update();if(stale)balance.render(null)}
   }
  }
 }
 update();again.focus()
 return modal
}
