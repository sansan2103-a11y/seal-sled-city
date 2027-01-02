export function gust(c,d){
 const w=c.brink.winds.find(([a,b])=>d>=a&&d<=b)
 return w?w[2]*Math.min(1,(d-w[0])/9,(w[1]-d)/9)*(c.isUra?1.14:1):0
}
export function guideEdge(c,r){
 const {gaps,winds,forks}=c.brink
 for(const [a,b,,shift] of gaps)if(r.d>a-90&&r.d<b+8){
  const target=shift>0?'右寄り ↗':shift<0?'左寄り ↖':'正面 ↑'
  return (r.d<a-5?'赤い台まで '+Math.ceil(a-5-r.d)+'m　':'')+'着地は'+target
 }
 for(const [a,b,f]of winds)if(r.d>a-52&&r.d<b)return (f>0?'右風 →　左へ少し舵を':'← 左風　右へ少し舵を')+(r.d<a?'　あと'+Math.ceil(a-r.d)+'m':'')
 for(const [a]of forks)if(r.d>a-55&&r.d<a+32)return '↖ 分岐 ↗　左右どちらかへ'
 return ''
}
export function fallTip(c,r){
 const {gaps,winds,forks}=c.brink
 for(const [a,b,,shift] of gaps)if(r.d>a-6&&r.d<b+42)return r.d<a+12?'赤い台の中央を通ろう。手前で左右のブレを止めてね':shift?'跳んだ直後に'+(shift>0?'右':'左')+'へ少し。青い帯で指を戻そう':'正面に着地。足場に乗るまで大きく曲げないで'
 for(const [a,b,f]of winds)if(r.d>a&&r.d<b+30)return (f>0?'右風には左':'左風には右')+'へ軽く当て舵。旗が途切れたら指を戻そう'
 if(forks.some(([a,b])=>r.d>a&&r.d<b))return '橋が分かれる前に左右を決めよう。真ん中は谷だよ'
 return 'ひとつ先の曲がりを見て、橋の中央に戻る前に指をゆるめよう'
}
