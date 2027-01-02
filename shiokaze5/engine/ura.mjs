// 裏ステージ変換（全ステージ共通：風鈴0・風鈴位置をおさかな3連へ変換・横断速度+12%・報酬×1.35）
// 通常コースデータから動的に裏コースを生成するため、将来の100ステージ化でも全ステージ自動対応。
import {course} from './course.mjs?v=28'
import { createRide } from './play.mjs?v=28'

export const URA_REWARD_MULT = 1.25

export function makeUraCourse(baseCourse) {
  // Stage 1 (横浜) と Stage 2〜N (north系) の両方に対応
  if (baseCourse.id === 1) {
    // 横浜は core/ride.mjs を使うため、風鈴を拾う代わりに魚+3へ置換する軽量ラッパーを返す
    return {
      ...baseCourse,
      isUra: true,
      bells: [],
      start(u = {}, pull = 1, aim = 0) {
        const r = baseCourse.start(u, pull, aim)
        r.ura = true
        return r
      },
      step(r, steer = 0, fire = false, emit = () => {}) {
        const prevBells = r.bells
        const prevV = r.v
        baseCourse.step(r, steer, fire, (kind, ride, obj) => {
          if (kind === 'bell') {
            // 風鈴ブーストを打ち消し、おさかな+3へ変換
            ride.bells = prevBells
            ride.v = Math.min(ride.v, prevV)
            ride.fish += 3
            emit('fish', ride, obj)
            return
          }
          emit(kind, ride, obj)
        })
      }
    }
  }

  // Stage 2〜N: features から bell を除去し、各風鈴の座標へおさかな3匹（左・中央・右）を配置＋横断速度+12%
  const extraFish = []
  for (const f of baseCourse.features) {
    if (f.kind === 'bell') {
      for (const dx of [-2.4, 0, 2.4]) {
        const fx = Math.max(-41, Math.min(41, f.x + dx))
        if (!baseCourse.hasFloor || baseCourse.hasFloor(f.d, fx, 0)) {
          extraFish.push({ d: f.d, x: fx, w: 3.1, kind: 'fish', kick: 0 })
        }
      }
    }
  }
  const features = [
    ...baseCourse.features.filter(f => f.kind !== 'bell'),
    ...extraFish
  ].sort((a, b) => a.d - b.d)

  const traffic = baseCourse.traffic.map(t => ({
    ...t,
    speed: +(t.speed * 1.12).toFixed(3)
  }))
  const oncoming = (baseCourse.oncoming ?? []).map(o => ({
    ...o,
    speed: +(o.speed * 1.12).toFixed(3)
  }))

  // Build a separate surface and floor predicate for the narrower night
  // route; do not mutate the front course, its features or its collision data.
  if(baseCourse.brink||baseCourse.magnet||baseCourse.glass){
    const narrow=baseCourse.brink?.07:.055
    const bridges=baseCourse.bridges.map(b=>({...b,spans:b.spans.map(([l,r,m=l,n=r])=>{
      const u=(r-l)*narrow,v=(n-m)*narrow
      return [l+u,r-u,m+v,n-v]
    })}))
    const jumps=baseCourse.jumps.map(([d,x,w,k])=>[d,x,w*.88,k])
    const fresh=course({...baseCourse,bridges,jumps})
    baseCourse={...baseCourse,bridges,jumps,hasFloor:fresh.hasFloor}
    for(let i=0;i<features.length;i++)if(features[i].kind==='jump')features[i]={...features[i],w:features[i].w*.88}
  }
  const raw = {
    ...baseCourse,
    isUra: true,
    bells: [],
    fish: [...baseCourse.fish, ...extraFish.map(f => [f.d, f.x])],
    features,
    traffic,
    oncoming
  }
  const rideApi = createRide(raw)
  return {
    ...rideApi,
    isUra: true,
    start(u = {}, pull = 1, aim = 0) {
      const r = rideApi.start(u, pull, aim)
      r.ura = true
      return r
    }
  }
}
