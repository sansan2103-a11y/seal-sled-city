// Insert once above the upgrade cards. Render only state committed to the current book.
export const icons={
 coin:'<svg aria-hidden="true" width="24" height="20" viewBox="0 0 28 22"><path fill="#2d6e96" d="M25.5 4.2c-1.8 1.1-3.9 2.9-5.2 4.4-1.8-3.1-5.4-5.1-9.6-5.1-4.8 0-8.4 3-9.7 7.1 1.3 4.1 4.9 7.1 9.7 7.1 4.2 0 7.8-2 9.6-5.1 1.3 1.5 3.4 3.3 5.2 4.4.8.4 1.5-.2 1.3-1.1l-1.1-5.3 1.1-5.3c.2-.9-.5-1.5-1.3-1.1z"/><path fill="#7ecdf0" d="M10.7 5.2c3.8 0 6.8 1.7 8.4 4.3 1.1-1.3 2.8-2.8 4.4-3.7l-.8 4.8.8 4.8c-1.6-.9-3.3-2.4-4.4-3.7-1.6 2.6-4.6 4.3-8.4 4.3-3.9 0-6.8-2.2-8-5.4 1.2-3.2 4.1-5.4 8-5.4z"/><path fill="#e7f7ff" d="M10.9 10.6c3.5 0 6.4-.8 8-1.9.1.6.2 1.2.2 1.9 0 2.9-3.4 5.2-8.2 5.2-3.6 0-6.4-1.8-7.6-4.6 1.6-.4 4.4-.6 7.6-.6z"/><circle cx="7.4" cy="9.7" r="1.9" fill="#132c3d"/><circle cx="6.9" cy="9.2" r=".65" fill="#fff"/></svg>',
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
  return {key,row,value,label:i?'ダイヤ':'おさかな'}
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