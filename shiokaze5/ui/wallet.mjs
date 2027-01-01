// Insert once above the upgrade cards. Render only state committed to the current book.
export const icons={
 coin:'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12.8" r="10.6" fill="#c9710b"/><circle cx="12" cy="11" r="9.9" fill="#ffb626" stroke="#ffda64" stroke-width="1.5"/><path fill="#fff2a0" d="M12 4.4l2.1 4.1 4.7.7-3.4 3.3.8 4.7-4.2-2.3-4.2 2.3.8-4.7-3.4-3.3 4.7-.7z"/></svg>',
 gem:'<svg aria-hidden="true" width="23" height="22" viewBox="0 0 24 24"><path fill="#0067aa" d="M1 9L6 3h12l5 6-11 13z"/><path fill="#39bbf6" d="M1 9l5-6h12l5 6-11 10z"/><path fill="#a8f2ff" d="M1 9l5-6h5L8 9h8l-4 10L8 9z"/><path fill="#078ad2" d="M16 9h7L12 20z"/><path fill="#e4ffff" d="M8 9l4-6 4 6z"/></svg>'
}
export function wallet(host){
 const el=document.createElement('div')
 el.className='north-wallet';el.setAttribute('role','status')
 el.setAttribute('aria-live','polite');el.setAttribute('aria-atomic','true')
 const title=document.createElement('span');title.textContent='現在の所持数';el.append(title)
 const entries=['coins','diamonds'].map((key,i)=>{
  const row=document.createElement('span'),value=document.createElement('strong')
  row.innerHTML=icons[i?'gem':'coin'];row.append(value);el.append(row)
  return {key,row,value,label:i?'ダイヤ':'コイン'}
 })
 host.append(el)
 function render(saved){
  for(const {key,row,value,label} of entries){
   const amount=saved?.[key]
   value.textContent=Number.isSafeInteger(amount)&&amount>=0?amount.toLocaleString('ja-JP'):'—'
   row.setAttribute('aria-label',label+' '+value.textContent)
   row.title=label
  }
 }
 render(null)
 return {render,dispose:()=>el.remove()}
}
