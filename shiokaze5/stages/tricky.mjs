// Stage 24: 磁力工場・あべこべ磁石ブリッジ（3,500m / 推奨Lv.84）
//   新ギミック：赤(N吸引)/青(S反発)の電磁コイル＆極性周期反転コイル ＋ 左右に動くスライド開閉橋（shutter）
// Stage 25: 崩れる砂時計・ガラスの天空回廊（3,700m / 推奨Lv.92）
//   新ギミック：踏むと0.26秒で砕けるひび割れガラス ＋ 砂時計点滅フェーズ橋 ＋ 紫の鏡ゲート左右反転ゾーン

function deckBuilder(id, title, name, theme, goal, recLv, badge, brief, slope, squeeze) {
  const bridges = [], jumps = [], forks = [], gaps = [], bells = [], fish = []
  let d = 0, x = 0, w = 30
  const span = (p, u, q, v) => [p - u * squeeze / 2, p + u * squeeze / 2, q - v * squeeze / 2, q + v * squeeze / 2]
  const add = (z, spans) => { bridges.push({ d0: d, d1: z, spans }); d = z }
  function run(...nodes) {
    for (const [z, y, h = w] of nodes) { add(z, [span(x, w, y, h)]); x = y; w = h }
  }
  function fork(...nodes) {
    const start = d
    let r = 0
    for (const [z, a, h, y = x] of nodes) {
      add(z, [-1, 1].map(sign => span(x + r * sign, w, y + a * sign, h)))
      r = a; w = h; x = y
    }
    if (r !== 0) throw Error('Open fork')
    forks.push([start, d])
  }
  function jump(size, shift = 0, landing = 12.5) {
    const at = d - 5, half = Math.min(3.5, w * squeeze * 0.42), lip = d
    jumps.push([at, x, half, 7.8])
    add(d + size, [])
    x += shift; w = landing
    gaps.push([lip, d, x, shift])
  }
  // Open void bay spanned by dynamic platforms (sliding shutters or hourglass phase/fragile glass)
  function dynamicBay(size, nextX, nextW) {
    const d0 = d
    add(d + size, [])
    x = nextX; w = nextW
    return [d0, d]
  }
  const pos = () => ({ d, x, w })
  return { id, title, name, theme, goal, recLv, badge, brief, slope, squeeze, bridges, jumps, forks, gaps, bells, fish, run, fork, jump, dynamicBay, pos }
}

function sampleTrail(bridges, startD, endD, step = 34) {
  const out = []
  for (let d = startD; d <= endD; d += step) {
    const seg = bridges.find(b => d >= b.d0 + 8 && d <= b.d1 - 8 && b.spans.length > 0)
    if (!seg) continue
    const t = (d - seg.d0) / (seg.d1 - seg.d0)
    for (const [l0, r0, l1 = l0, r1 = r0] of seg.spans) {
      const cx = ((l0 + r0) * 0.5) * (1 - t) + ((l1 + r1) * 0.5) * t
      out.push([Math.round(d), Number(cx.toFixed(1))])
    }
  }
  return out
}

function magnetFactory() {
  const b = deckBuilder(
    24, '磁力', 'あべこべ磁石ブリッジ', 'night', 3500, 84, '🧲 磁力',
    '赤は吸引・青は反発！極性が切り替わる電磁コイルと左右に動くスライド橋を見切れ', 0.125, 0.84
  )
  const shutters = []
  const coils = []

  // Zone 1: 導入〜最初の赤(吸引)/青(反発)コイルS字カーブ → スライド橋エプロンへ広がる
  b.run([60, 0, 20], [160, -16, 12.5], [270, 14, 11.5], [380, -12, 11.2], [440, 0, 14], [470, 0, 24])
  coils.push(
    { d: 170, x: -30, side: -1, pol: 1, power: 5.4, len: 56, flip: 0 },   // 左から赤吸引
    { d: 280, x: 30, side: 1, pol: -1, power: 5.6, len: 56, flip: 0 },   // 右から青反発
    { d: 390, x: -28, side: -1, pol: -1, power: 5.8, len: 54, flip: 0 }  // 左から青反発
  )

  // Zone 2: 第1スライド開閉橋（470〜528m）→ フォーク分岐＆反転コイル！
  const [s1a, s1b] = b.dynamicBay(58, 0, 24)
  shutters.push({ id: 1, d0: s1a, d1: s1b, x0: 0, amp: 7.5, hw: 6.4, omega: 1.05, phase: 0.4 })
  b.run([570, 0, 15], [620, 0, 12.5])
  b.fork([700, 19, 10.2], [810, 23, 9.8, -5], [910, 16, 10.2, 4], [990, 0, 12, 0])
  coils.push(
    { d: 770, x: -34, side: -1, pol: 1, power: 5.2, len: 52, flip: 4.8, phase: 0.2 },
    { d: 870, x: 34, side: 1, pol: -1, power: 5.4, len: 52, flip: 4.8, phase: 2.1 }
  )

  // Zone 3: 電磁ジャンプ #1 + 連続コイルスラローム + 第2スライド橋（1320〜1384m）
  b.run([1040, 0, 11.5]); b.jump(34, -7, 13.5)
  b.run([1165, -7, 12], [1255, 16, 11.5], [1320, 9, 24])
  coils.push(
    { d: 1200, x: -26, side: -1, pol: 1, power: 6.0, len: 52, flip: 0 },
    { d: 1275, x: 32, side: 1, pol: 1, power: 5.8, len: 48, flip: 4.4, phase: 1.0 }
  )
  const [s2a, s2b] = b.dynamicBay(64, 9, 24)
  shutters.push({ id: 2, d0: s2a, d1: s2b, x0: 9, amp: 8.0, hw: 6.2, omega: 1.15, phase: 1.6 })

  // Zone 4: 電磁ジャンプ #2 + 逆極性ツインコイル + 第3スライド橋（1860〜1926m）
  b.run([1425, 4, 15], [1500, -18, 11.0], [1595, 16, 10.8], [1645, 16, 11.2]); b.jump(35, -8, 13.5)
  b.run([1775, 8, 11.5], [1860, -7, 24])
  coils.push(
    { d: 1525, x: -32, side: -1, pol: -1, power: 6.1, len: 56, flip: 0 },
    { d: 1750, x: 28, side: 1, pol: 1, power: 6.0, len: 54, flip: 4.2, phase: 0.7 }
  )
  const [s3a, s3b] = b.dynamicBay(66, -7, 24)
  shutters.push({ id: 3, d0: s3a, d1: s3b, x0: -7, amp: 8.0, hw: 6.1, omega: 1.22, phase: 2.8 })

  // Zone 5: 二度目の分岐＆極性反転地獄 + 電磁ジャンプ #3 + 第4スライド橋（2560〜2628m）
  b.run([1968, -4, 15], [2015, 0, 12.0])
  b.fork([2095, 20, 9.8], [2205, 24, 9.4, 6], [2315, 16, 9.8, -5], [2395, 0, 11.5, 0])
  b.run([2445, 0, 11.2]); b.jump(35, 8, 13.5)
  b.run([2560, 6, 24])
  coils.push(
    { d: 2180, x: 34, side: 1, pol: -1, power: 5.8, len: 55, flip: 4.0, phase: 1.5 },
    { d: 2300, x: -34, side: -1, pol: 1, power: 5.8, len: 55, flip: 4.0, phase: 0.0 }
  )
  const [s4a, s4b] = b.dynamicBay(68, 6, 24)
  shutters.push({ id: 4, d0: s4a, d1: s4b, x0: 6, amp: 8.0, hw: 6.0, omega: 1.28, phase: 0.9 })

  // Zone 6: 終盤マグネットS字地獄 + 第5スライド橋（3020〜3088m）+ ラスト電磁ジャンプ #4 → 3,500mゴール！
  b.run([2670, 2, 15], [2745, -18, 10.6], [2860, 16, 10.4], [2955, -12, 10.8], [3020, -3, 24])
  coils.push(
    { d: 2770, x: -32, side: -1, pol: 1, power: 6.4, len: 54, flip: 0 },
    { d: 2885, x: 32, side: 1, pol: 1, power: 6.4, len: 54, flip: 0 },
    { d: 2975, x: -30, side: -1, pol: -1, power: 6.2, len: 48, flip: 3.8, phase: 1.9 }
  )
  const [s5a, s5b] = b.dynamicBay(68, -3, 24)
  shutters.push({ id: 5, d0: s5a, d1: s5b, x0: -3, amp: 8.0, hw: 6.0, omega: 1.32, phase: 2.2 })
  b.run([3135, 4, 14.5], [3200, 14, 11.0], [3245, 14, 11.2]); b.jump(35, -14, 14)
  b.run([3390, 0, 12.0], [3445, 0, 14.0], [3500, 0, 22])

  b.bells.push([160, -16], [760, -19], [1255, 18], [1595, 16], [2205, -18], [2860, 18], [3195, 14], [3425, 0])
  const fish = sampleTrail(b.bridges, 85, 3440, 36).slice(0, 92)

  return {
    id: b.id, title: b.title, name: b.name, theme: b.theme, goal: b.goal, brief: b.brief,
    magnet: { squeeze: b.squeeze, slope: b.slope, recLv: b.recLv, badge: b.badge, forks: b.forks, gaps: b.gaps, coils, shutters },
    bridges: b.bridges, jumps: b.jumps, bells: b.bells, fish,
    barriers: [], traffic: [], oncoming: [], props: {}, tunnels: [], drifts: [],
    patches: { slush: [], deep: [], ice: [[0, 610, 8, 28], [-18, 1495, 8, 28], [18, 2855, 8, 28]] },
    profile: [[0, 0], [b.goal, -b.goal * b.slope]]
  }
}

function glassHourglass() {
  const b = deckBuilder(
    25, '硝子', '崩れる砂時計の回廊', 'dusk', 3700, 92, '⏳ 硝子',
    '琥珀ガラスは踏むと即崩落！点滅する砂時計橋と紫の鏡ゲート（左右反転）を攻略せよ', 0.127, 0.82
  )
  const fragiles = []
  const phases = []
  const mirrors = []
  let fid = 1, pid = 1

  // Helper: creates a wide bay with safe glass on one side + amber fragile shortcut/trap on the other, or split phase bridges
  function addFragileBridge(d0, d1, safeL, safeR, fragL, fragR, hold = 0.28) {
    fragiles.push({ id: fid++, d0, d1, l: fragL, r: fragR, hold })
    if (safeL !== null && safeR !== null) {
      b.bridges.push({ d0, d1, spans: [[safeL, safeR]] })
    }
  }
  function addPhaseBay(size, nextX, nextW, period = 4.6, phase = 0) {
    const [d0, d1] = b.dynamicBay(size, nextX, nextW)
    // Group 0 (Cyan left) & Group 1 (Rose right) meet seamlessly at x=0 during overlap (even in Ura mode)
    phases.push(
      { id: pid++, d0, d1, l: -15.8, r: 0.55, group: 0, period, phase },
      { id: pid++, d0, d1, l: -0.55, r: 15.8, group: 1, period, phase }
    )
  }

  // Zone 1: 導入〜最初のひび割れ琥珀ガラス罠（中央の甘い直線がひび割れ、左が安全エメラルド！）
  b.run([65, 0, 20], [160, -2, 32])
  const [f1a, f1b] = b.dynamicBay(80, -2, 30)
  b.bridges.pop()
  b.bridges.push({ d0: f1a, d1: f1b, spans: [[-15.5, -5.0, -15.5, -5.0]] })
  fragiles.push({ id: fid++, d0: f1a, d1: f1b, l: -6.4, r: 10.5, hold: 0.26 })
  b.run([290, -10, 14], [360, -14, 11.8], [460, 14, 11.2], [540, 0, 32])

  // Zone 2: 第1砂時計点滅フェーズ橋（540〜630m）→ ジャンプ #1
  addPhaseBay(90, 0, 32, 4.6, 0.0)
  b.run([680, -6, 15], [735, -16, 11.5], [790, -16, 11.5]); b.jump(35, 8, 13.5)
  b.run([920, -8, 12.2], [1030, 4, 32])

  // Zone 3: ひび割れ飛び石コンボ（1030〜1120m）→ 紫の鏡ゲート（左右反転ゾーン①：1200〜1440m）！
  const [f2a, f2b] = b.dynamicBay(90, 4, 30)
  b.bridges.pop()
  b.bridges.push({ d0: f2a, d1: f2b, spans: [[5.5, 16.0, 5.5, 16.0]] })
  fragiles.push({ id: fid++, d0: f2a, d1: f2b, l: -11.5, r: 6.9, hold: 0.25 })
  b.run([1165, 6, 15], [1200, 0, 13.5], [1290, 15, 12.2], [1375, -14, 12.2], [1440, 0, 32])
  mirrors.push([1200, 1440])

  // Zone 4: 第2砂時計点滅フェーズ橋（1440〜1535m）→ 分岐＆ひび割れガラス → ジャンプ #2
  addPhaseBay(95, 0, 32, 4.4, 1.3)
  b.run([1580, 0, 15], [1615, 0, 12.5])
  b.fork([1695, 19, 10.4], [1805, 22, 10.0, -4], [1905, 15, 10.4, 4], [1985, 0, 12.0, 0])
  b.run([2035, 0, 11.5]); b.jump(36, -9, 13.5)

  // Zone 5: 連続ひび割れガラススラローム（2170〜2350m）+ 第3砂時計フェーズ橋（2430〜2525m）
  b.run([2170, -6, 32])
  const [f3a, f3b] = b.dynamicBay(90, 4, 30)
  b.bridges.pop()
  b.bridges.push({ d0: f3a, d1: f3b, spans: [[-15.5, -5.0, 4.5, 14.5]] })
  fragiles.push({ id: fid++, d0: f3a, d1: f3b, l: -6.5, r: 6.5, hold: 0.24 })
  const [f4a, f4b] = b.dynamicBay(90, -2, 30)
  b.bridges.pop()
  b.bridges.push({ d0: f4a, d1: f4b, spans: [[4.5, 15.0, -14.5, -4.5]] })
  fragiles.push({ id: fid++, d0: f4a, d1: f4b, l: -6.5, r: 6.5, hold: 0.24 })
  b.run([2395, -4, 18], [2430, 0, 32])
  addPhaseBay(95, 0, 32, 4.2, 2.5)

  // Zone 6: 紫の鏡ゲート（左右反転ゾーン②：2600〜2850m）＋ ジャンプ #3
  b.run([2565, 0, 16], [2600, 0, 13.5], [2685, -16, 12.0], [2775, 16, 12.0], [2850, 0, 12.5])
  mirrors.push([2600, 2850])
  b.run([2905, 0, 11.5]); b.jump(36, 9, 13.5)

  // Zone 7: 最終試練！第4砂時計フェーズ橋（3040〜3140m）→ 琥珀ガラスの断崖 → ジャンプ #4 → 3,700m ゴール！
  b.run([3000, 4, 18], [3040, 0, 32])
  addPhaseBay(100, 0, 32, 4.0, 0.8)
  b.run([3185, -6, 16], [3230, -6, 32])
  const [f5a, f5b] = b.dynamicBay(88, 6, 30)
  b.bridges.pop()
  b.bridges.push({ d0: f5a, d1: f5b, spans: [[-16.0, -5.5, 4.5, 15.0]] })
  fragiles.push({ id: fid++, d0: f5a, d1: f5b, l: -6.8, r: 6.5, hold: 0.23 })
  b.run([3355, 10, 13.5], [3385, 10, 11.5]); b.jump(36, -10, 14)
  b.run([3540, 0, 12.2], [3620, 0, 14.5], [3700, 0, 22])

  b.bells.push([160, 0], [460, 14], [1030, 16], [1375, -14], [1805, -20], [2170, -9], [2775, 16], [3230, -12], [3580, 0])
  const fish = sampleTrail(b.bridges, 85, 3640, 38).slice(0, 96)

  return {
    id: b.id, title: b.title, name: b.name, theme: b.theme, goal: b.goal, brief: b.brief,
    glass: { squeeze: b.squeeze, slope: b.slope, recLv: b.recLv, badge: b.badge, forks: b.forks, gaps: b.gaps, fragiles, phases, mirrors },
    bridges: b.bridges, jumps: b.jumps, bells: b.bells, fish,
    barriers: [], traffic: [], oncoming: [], props: {}, tunnels: [], drifts: [],
    patches: { slush: [], deep: [], ice: [[14, 460, 7, 26], [0, 1615, 7, 26], [0, 3550, 7, 26]] },
    profile: [[0, 0], [b.goal, -b.goal * b.slope]]
  }
}

export const trickyStages = [magnetFactory(), glassHourglass()]
