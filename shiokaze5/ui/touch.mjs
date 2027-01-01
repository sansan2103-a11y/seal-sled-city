// Separate a stroke from a short poke. One pointer produces at most one action.
export function gestures(){
 let finger=null,pokes=[],until=0
 function reset(){finger=null;pokes=[];until=0}
 function down(id,x,y,t){
  if(finger||t<until)return false
  finger={id,x,y,t,total:0}
  return true
 }
 function move(id,x,y,t){
  if(finger?.id!==id)return
  finger.total+=Math.hypot(x-finger.x,y-finger.y)
  finger.x=x;finger.y=y
  if(finger.total>=28){finger=null;pokes=[];return 'pet'}
 }
 function up(id,x,y,t){
  if(finger?.id!==id)return
  const start=finger.t,stroke=move(id,x,y,t)
  finger=null
  if(stroke||t-start>=440){pokes=[];return 'pet'}
  pokes=pokes.filter(m=>m>=t-1600)
  pokes.push(t)
  if(pokes.length<4)return 'poke'
  pokes=[];until=t+2800
  return 'shake'
 }
 return {down,move,up,reset,cancel(id){if(finger?.id===id)finger=null},resting:t=>t<until}
}
