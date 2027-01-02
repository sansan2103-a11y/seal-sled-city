import {partners} from '../look/companions.mjs?v=23'
export function installPicker(home, allowed, apply) {
  const style=document.createElement('link')
  style.href=new URL('./partners.css?v=13',import.meta.url).href
  style.rel='stylesheet';document.head.append(style)
  const card=id=>new URL('../models/'+partners[id].file+'-card.webp',import.meta.url).href
  const open=document.createElement('button')
  open.type='button';open.id='sk5Partner';open.setAttribute('aria-haspopup','dialog')
  open.innerHTML='<img alt="">相棒を選ぶ'
  home.append(open)
  const dialog=document.createElement('dialog')
  dialog.id='sk5Picker';dialog.setAttribute('aria-labelledby','sk5Choose')
  dialog.innerHTML=`
    <div class="sp-heading"><small></small><h2 id="sk5Choose">どの子と滑る？</h2>
    <button type="button" class="sp-close" aria-label="とじる">×</button></div>
    <div class="sp-pair">${Object.entries(partners).map(([id,p])=>`
      <button type="button" data-id="${id}" aria-pressed="false">
        <img alt="" src="${card(id)}"><strong>${p.name}</strong><span></span>
      </button>`).join('')}</div>
    <p role="status"></p>
    <button type="button" class="sp-confirm"></button>`
  home.append(dialog)
  const cards=[...dialog.querySelectorAll('[data-id]')]
  const close=dialog.querySelector('.sp-close'), ok=dialog.querySelector('.sp-confirm')
  const summary=dialog.querySelector('p')
  let id='smile', choice=id, busy=false
  function refresh(){
    cards.forEach(c=>{
      const selected=c.dataset.id===choice
      c.setAttribute('aria-pressed',String(selected))
      c.querySelector('span').textContent=c.dataset.id===id?'今の相棒':selected?'選択中':''
      c.disabled=busy
    })
    close.disabled=ok.disabled=busy
    summary.textContent='どちらを選んでも、強さと持ち物は同じです。'
    ok.textContent=busy?'お着替え中…':choice===id?'このまま戻る':partners[choice].name+'を相棒にする'
  }
  function set(next,slot){
    id=next;open.querySelector('img').src=card(id)
    open.dataset.partner=id
    open.setAttribute('aria-label','相棒を選ぶ（今は'+partners[id].name+'）')
    dialog.querySelector('small').textContent='冒険の書 '+slot
  }
  set('smile',1)
  open.onclick=()=>{
    if(!allowed()||busy||dialog.open)return
    choice=id;refresh();dialog.showModal()
    cards.find(c=>c.dataset.id===id).focus({preventScroll:true})
  }
  cards.forEach(c=>c.onclick=()=>{if(!busy){choice=c.dataset.id;refresh()}})
  close.onclick=()=>{if(!busy)dialog.close()}
  dialog.oncancel=e=>{if(busy)e.preventDefault()}
  ok.onclick=async()=>{
    if(busy)return
    if(choice===id){dialog.close();return}
    busy=true;refresh()
    try {await apply(choice);dialog.close()}
    catch(err){busy=false;refresh();summary.textContent=err.message||'切り替えられませんでした。'}
    finally{busy=false}
  }
  return {set, get open(){return dialog.open}}
}
