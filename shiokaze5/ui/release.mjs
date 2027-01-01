// This module and release.json are advanced together, once for each published build.
export const build=10
export function releaseHint(hint,allowed,env=globalThis){
 const {location,document}=env
 if(!['https:','http:'].includes(location?.protocol)||!env.fetch)return ()=>{}
 let next=0,busy=false,offered=false,button
 const safe=()=>!document.hidden&&allowed()
 return function poll(now){
  if(offered){
   const ready=safe()
   if(!button&&ready){
    button=document.createElement('button')
    button.hidden=true;button.type='button'
    button.className='sk5-pill'
    button.textContent='新版あり ・ タップして更新'
    button.style.pointerEvents='auto'
    button.onpointerdown=e=>e.stopPropagation()
    button.onclick=e=>{
     e.stopPropagation()
     if(safe()&&env.confirm('保存済みの冒険の書を残して、ゲームを読み込み直しますか？')&&safe())location.reload()
    }
    hint.after(button)
   }
   if(button&&button.hidden===ready){button.hidden=!ready;hint.hidden=ready}
   return
  }
  if(now<next||busy||!safe())return
  next=now+240000
  busy=true
  env.fetch(new URL('../release.json',import.meta.url),{cache:'no-store'})
   .then(r=>r.ok?r.json():null)
   .then(v=>{offered=Number.isSafeInteger(v?.build)&&v.build>build})
   .catch(()=>{}).finally(()=>{busy=false})
 }
}
