// Use precise relative improvement when rounding would show identical values.
export function upgradeText(key,c,n) {
  const percent=(v)=>{
    if(v>0 && v<.01)return Number(v.toFixed(3))+'%'
    return Number(v.toFixed(v<.1?2:1))+'%'
  }
  if(key==='slingshot'){
    const a=Math.round(c.launch*3.6),b=Math.round(n.launch*3.6)
    return a!==b?a+'→'+b+'km/h':'+'+((n.launch-c.launch)*3.6).toFixed(2)+'km/h'
  }
  if(key==='sled')return '抵抗−'+percent((1-n.drag/c.drag)*100)
  if(key==='rocket')return '推進+'+percent((n.boost/c.boost-1)*100)
  const a=c.pay.toFixed(2),b=n.pay.toFixed(2)
  return a!==b?'×'+a+'→'+b:'倍率+'+(n.pay-c.pay).toFixed(4)
}
