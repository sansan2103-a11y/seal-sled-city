// Stage 16「首都高あべこべ逆走ハイウェイ」専用3Dワールド＆対向車5車線ビルダー
// 正面から向かってくる3Dセダン・トラック・爆走スポーツカー・高速バス（まぶしいヘッドライト＋路面ライトコーン付き）
import { combine } from './batch.mjs'

const concrete = 0x5c6675, darkConcrete = 0x2c3442, signGreen = 0x0b7a4b,
  sodium = 0xffb347, headlight = 0xfffce0, beamCol = 0xffe89e, taillight = 0xff2438,
  white = 0xf4f7fb, silver = 0xb8c4d4, crimson = 0xe63946, skyBlue = 0x2b95e8,
  yellow = 0xffca28, glass = 0x1a283d, darkWheel = 0x12161d, cyan = 0x3ef5ff,
  bldgDark = 0x141e33, bldgWin = 0xffe299

function builder(T, lite) {
  const cube = new T.BoxGeometry()
  const cyl = new T.CylinderGeometry(.5, .5, 1, lite ? 8 : 14)
  const ball = new T.SphereGeometry(.5, lite ? 7 : 12, lite ? 5 : 8)
  const cache = new Map(), source = new Set([cube, cyl, ball])
  const glows = new Set([sodium, headlight, beamCol, taillight, cyan, bldgWin, yellow])

  function assembly() {
    const root = new T.Group()
    function put(g, c, x, y, z, w, h, l, rz = 0, rx = 0, ry = 0) {
      if (!cache.has(c)) {
        const isGlow = glows.has(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: c === glass ? .14 : isGlow ? .2 : .48,
          metalness: [silver, glass, darkConcrete].includes(c) ? .45 : .1,
          emissive: c,
          emissiveIntensity: c === headlight ? 2.4 : c === taillight ? 1.8 : c === sodium ? 1.6 : isGlow ? 1.0 : 0
        }))
      }
      const o = new T.Mesh(g, cache.get(c))
      o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(w, h, l)
      root.add(o)
      return o
    }
    const box = (...a) => put(cube, ...a)
    const round = (...a) => put(cyl, ...a)
    const orb = (...a) => put(ball, ...a)
    function beam(c, x, y, z, u, v, w, r = .32) {
      const vec = new T.Vector3(u - x, v - y, w - z)
      box(c, (x + u) / 2, (y + v) / 2, (z + w) / 2, r, vec.length(), r)
        .quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vec.normalize())
    }
    function bake() {
      for (const a of combine(T, root)) source.add(a)
      const m = root.children[0]
      m.geometry.computeBoundingSphere()
      return m
    }
    return { box, round, orb, beam, bake }
  }
  return { assembly, release() { for (const o of source) o.dispose() } }
}

const glyphs = {
  E: '111100110100111', T: '111010010010010', C: '111100100100111',
  G: '111100101101111', O: '111101101101111', A: '010101111101101',
  L: '100100100100111', J: '001001001101111', S: '111100111001111',
  H: '101101111101101', U: '101101101101111'
}
function sign(a, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(signGreen, 0, y, z - .45, (width + 2.6) * s, 7.0 * s, .8)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .3)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(white, 0, y + 3.4 * s * j, z, (width + 2.6) * s, .24, .32)
}

export function highwayWorld(T, lite, c) {
  const { assembly, release } = builder(T, lite)
  const group = new T.Group(), pieces = []
  const place = (o, x, d, h = 0, range = 0, near = 8) => {
    o.position.set(x, c.ground(d, x) + h, -d)
    group.add(o)
    pieces.push({ o, d, range, near })
    return o
  }

  // 1. 高架道路のコンクリート側壁・黄色反射ガード・高架下桁
  for (const b of (c.bridges ?? [])) {
    const len = b.d1 - b.d0, midD = (b.d0 + b.d1) / 2
    if (!b.spans.length) {
      const a = assembly()
      for (const s of [-1, 1]) {
        a.box(crimson, s * 14, -2.5, 0, .8, 9, .8)
        a.orb(yellow, s * 14, 2.8, 0, 2.1, 2.1, 2.1)
      }
      place(a.bake(), 0, b.d0 + 2, 0, 20)
      continue
    }
    const y0 = c.grade(b.d0), y1 = c.grade(b.d1), midY = c.grade(midD)
    const a = assembly()
    for (const [l0, r0, l1 = l0, r1 = r0] of b.spans) {
      a.beam(concrete, l0, y0 - midY + .55, len / 2, l1, y1 - midY + .55, -len / 2, .85)
      a.beam(concrete, r0, y0 - midY + .55, len / 2, r1, y1 - midY + .55, -len / 2, .85)
      a.beam(darkConcrete, l0, y0 - midY - 1.0, len / 2, l1, y1 - midY - 1.0, -len / 2, .9)
      a.beam(darkConcrete, r0, y0 - midY - 1.0, len / 2, r1, y1 - midY - 1.0, -len / 2, .9)
      // ナトリウム街灯（65mおき）
      const lamps = Math.max(1, Math.round(len / 65))
      for (let i = 1; i < lamps; i++) {
        const t = i / lamps
        const lx = l0 + (l1 - l0) * t, rx = r0 + (r1 - r0) * t
        const z = len / 2 - t * len, y = c.grade(b.d0 + t * len) - midY
        for (const [px, dir] of [[lx, 1], [rx, -1]]) {
          a.box(silver, px, y + 5.2, z, .36, 10.4, .36)
          a.box(silver, px + dir * 1.4, y + 10.2, z, 3.0, .32, .32)
          a.box(sodium, px + dir * 2.5, y + 9.95, z, 1.4, .35, .55)
        }
      }
    }
    const o = a.bake()
    o.position.set(0, midY, -midD)
    group.add(o)
    pieces.push({ o, d: midD, range: len / 2 + 16, near: len / 2 + 16 })
  }

  // 2. ETC料金所ゲート＆ゴールゲート
  const gateRows = new Map()
  for (const b of c.obstacles) {
    const a = assembly()
    const w = b.w * 2, h = b.h, l = b.l * 2
    a.box(concrete, 0, h / 2, 0, w, h, l)
    a.box(b.type === 'finishHighway' ? yellow : signGreen, 0, h - .6, 0, w + .35, .9, l + .35)
    place(a.bake(), b.x, b.d, 0, b.w)
    if (!gateRows.has(b.d)) gateRows.set(b.d, [])
    gateRows.get(b.d).push(b)
  }
  for (const [d, row] of gateRows) {
    row.sort((p, q) => p.x - q.x)
    const a = assembly()
    let has = false
    for (let i = 0; i < row.length - 1; i++) {
      const x0 = row[i].x + row[i].w, x1 = row[i + 1].x - row[i + 1].w
      if (x1 - x0 < 4) continue
      has = true
      const cx = (x0 + x1) / 2, gw = x1 - x0
      const topY = Math.min(row[i].h, row[i + 1].h)
      a.box(signGreen, cx, topY + 1.2, 0, gw + 2.0, 2.2, 2.4)
      a.box(cyan, cx, topY + .2, 1.28, gw * .7, .45, .18)
      for (const s of [-1, 1]) a.box(cyan, cx + s * (gw / 2 - .5), 3.4, 1.35, .42, 6.2, .18)
    }
    if (has) place(a.bake(), 0, d, 0, 34)
  }

  // 3. ジャンプ台（赤×黄の高速スロープ）
  for (const f of c.features) {
    if (f.kind !== 'jump') continue
    const a = assembly()
    a.box(crimson, 0, .58, 0, f.w * 2, .62, 7.8, 0, .24)
    a.box(yellow, 0, .95, -2.9, f.w * 2 + .24, .34, 1.15)
    for (const s of [-1, 1]) {
      a.box(cyan, s * (f.w + .3), 2.4, -2.8, .35, 4.6, .35)
      a.orb(yellow, s * (f.w + .3), 5.0, -2.8, 1.25, 1.25, 1.25)
    }
    a.box(yellow, 0, 5.1, -2.8, f.w * 2 + .6, .45, .45)
    place(a.bake(), f.x, f.d, 0, 12)
  }

  // 4. 沿道の東京夜景高層ビル群＆首都高オレンジナトリウム街灯＆高速案内標識ガントリ
  for (let d = 95; d < c.goal - 90; d += 95) {
    for (const s of [-1, 1]) {
      const a = assembly()
      a.box(silver, 0, 6.2, 0, .48, 12.4, .48)
      a.box(silver, -s * 2.2, 12.2, 0, 4.6, .4, .4)
      a.box(sodium, -s * 4.0, 11.85, 0, 1.8, .35, .9)
      place(a.bake(), s * 31.2, d, 0, 12)
    }
  }
  for (let d = 160; d < c.goal - 120; d += 190) {
    for (const s of [-1, 1]) {
      const a = assembly()
      const bh = 38 + (d % 3) * 14
      a.box(bldgDark, 0, bh / 2 - 14, 0, 16, bh, 18)
      if (!lite) {
        for (let wy = 2; wy < bh - 18; wy += 6) {
          a.box(bldgWin, -s * 8.15, wy, 0, .2, 1.6, 12)
        }
      }
      a.orb(taillight, 0, bh - 13, 0, 1.8, 1.8, 1.8) // 屋上航空障害灯
      place(a.bake(), s * 52, d, 0, 22)
    }
  }
  for (const [d, txt] of [[30, 'ETC'], [660, 'JCT'], [1920, 'JCT']]) {
    const a = assembly()
    a.box(silver, -28, 7.5, 0, 1.6, 15, 1.6)
    a.box(silver, 28, 7.5, 0, 1.6, 15, 1.6)
    a.box(silver, 0, 14.5, 0, 58, 1.6, 1.8)
    sign(a, txt, 16.8, 1.1, .85, white)
    place(a.bake(), 0, d, 0, 32)
  }
  {
    const a = assembly()
    for (const s of [-1, 1]) {
      a.box(signGreen, s * 10, 10, 0, 3.0, 20, 3.0)
      a.orb(yellow, s * 10, 21.5, 0, 3.8, 3.8, 3.8)
    }
    a.box(signGreen, 0, 19.2, 0, 24, 2.5, 3.0)
    sign(a, 'GOAL', 16.0, 1.7, .95, yellow)
    place(a.bake(), 0, c.goal, 0, 34)
  }

  release()
  return {
    group, instances: 0,
    update(v) {
      const far = lite ? 270 : 370
      for (const p of pieces) p.o.visible = p.d + p.range > v.d - p.near && p.d - p.range < v.d + far
    },
    dispose() {}
  }
}

export function highwayTraffic(T, c, lite) {
  const { assembly, release } = builder(T, lite)
  const node = new T.Group(), crossRows = [], oncomingRows = []

  // 正面(+Z)を向いて突っ込んでくる対向車モデル（ヘッドライト＆路面光錐付き！）
  const makeOncoming = {
    sedan(bodyCol = white) {
      const a = assembly()
      a.box(bodyCol, 0, .82, 0, 3.8, 1.0, 6.2)
      a.box(bodyCol, 0, 1.65, -.3, 3.2, .95, 3.1)
      a.box(glass, 0, 1.65, 1.28, 3.0, .78, .16) // フロントガラス（手前向き）
      // まぶしいヘッドライト2灯＋前方の路面照射プレート！
      for (const s of [-1, 1]) {
        a.box(headlight, s * 1.28, .88, 3.15, .75, .42, .16)
        a.box(beamCol, s * 1.1, .09, 6.2, 1.15, .04, 5.6)
        a.box(taillight, s * 1.28, .92, -3.15, .75, .36, .14)
        a.box(darkWheel, s * 1.9, .45, 1.85, .38, .9, .9)
        a.box(darkWheel, s * 1.9, .45, -1.85, .38, .9, .9)
      }
      return a.bake()
    },
    sportscar() {
      const a = assembly()
      a.box(crimson, 0, .66, 0, 3.8, .78, 6.0)
      a.box(glass, 0, 1.28, -.15, 2.9, .62, 2.6)
      a.box(yellow, 0, 1.18, -2.6, 3.6, .18, .65) // リアウィング
      for (const s of [-1, 1]) {
        a.box(headlight, s * 1.32, .72, 3.06, .82, .34, .16)
        a.box(beamCol, s * 1.1, .09, 6.6, 1.25, .04, 6.4)
        a.box(darkWheel, s * 1.9, .42, 1.85, .38, .84, .84)
        a.box(darkWheel, s * 1.9, .42, -1.85, .38, .84, .84)
      }
      return a.bake()
    },
    truck() {
      const a = assembly()
      a.box(silver, 0, 2.15, -1.3, 4.4, 2.9, 7.6) // 銀の巨大荷台
      a.box(skyBlue, 0, 1.45, 3.75, 4.1, 2.2, 2.5) // キャビン（手前向き）
      a.box(glass, 0, 1.85, 5.04, 3.6, .95, .16)
      for (const x of [-1.1, 0, 1.1]) a.orb(sodium, x, 2.75, 4.6, .45, .45, .45) // 速度表示灯3連
      for (const s of [-1, 1]) {
        a.box(headlight, s * 1.42, .92, 5.05, .82, .48, .18)
        a.box(beamCol, s * 1.2, .09, 8.8, 1.35, .04, 7.2)
        a.box(darkWheel, s * 2.15, .55, 3.4, .45, 1.1, 1.1)
        a.box(darkWheel, s * 2.15, .55, -2.6, .45, 1.1, 1.1)
      }
      return a.bake()
    },
    highwaybus() {
      const a = assembly()
      a.box(white, 0, 2.0, 0, 4.5, 3.2, 12.0)
      a.box(signGreen, 0, 1.2, 0, 4.56, .85, 12.04)
      a.box(glass, 0, 2.2, 6.04, 4.0, 1.35, .16)
      a.box(sodium, 0, 3.25, 6.06, 2.2, .42, .16) // 行き先LED電光掲示板
      for (const s of [-1, 1]) {
        a.box(headlight, s * 1.5, .85, 6.06, .85, .48, .18)
        a.box(beamCol, s * 1.25, .09, 9.8, 1.4, .04, 7.2)
        a.box(darkWheel, s * 2.2, .55, 3.6, .45, 1.1, 1.1)
        a.box(darkWheel, s * 2.2, .55, -3.6, .45, 1.1, 1.1)
      }
      return a.bake()
    }
  }

  // 横断パトロール車両（JCT交差用）
  const makeCross = {
    cab() {
      const a = assembly()
      a.box(yellow, 0, .85, 0, 4.8, 1.1, 2.1)
      a.box(glass, 0, 1.55, 0, 2.5, .75, 1.9)
      a.box(headlight, 2.45, .85, 0, .14, .4, 1.5)
      return a.bake()
    },
    plow() {
      const a = assembly()
      a.box(sodium, 0, 1.35, 0, 7.4, 2.1, 2.8)
      a.box(glass, 2.0, 1.95, 0, 1.8, .9, 2.5)
      a.box(yellow, 0, 2.6, 0, 1.2, .5, 1.2)
      return a.bake()
    }
  }

  const oncomingProtos = {
    sedan: makeOncoming.sedan(white),
    sportscar: makeOncoming.sportscar(),
    truck: makeOncoming.truck(),
    highwaybus: makeOncoming.highwaybus()
  }
  const crossProtos = { cab: makeCross.cab(), plow: makeCross.plow() }

  // 対向車レーンごとの表示プール（視界内 最大4台/レーン）
  for (const lane of (c.oncoming ?? [])) {
    const count = Math.min(5, Math.ceil(360 / lane.spacing) + 2)
    const items = []
    for (let i = 0; i < count; i++) {
      const m = oncomingProtos[lane.type].clone()
      m.visible = false
      node.add(m)
      items.push(m)
    }
    oncomingRows.push({ lane, items })
  }

  for (const row of (c.traffic ?? [])) {
    const count = Math.ceil(96 / row.period) + 2
    const items = []
    for (let i = 0; i < count; i++) {
      const m = crossProtos[row.type].clone()
      m.position.set(0, row.base, -row.d)
      if (row.speed < 0) m.rotation.y = Math.PI
      node.add(m); items.push(m)
    }
    crossRows.push({ row, items })
  }

  release()
  return {
    node,
    update(v) {
      const t = v.tick / 120, far = lite ? 240 : 320
      // 1. 対向車（手前方向へ猛スピードで接近！）
      for (const { lane, items } of oncomingRows) {
        const sp = lane.spacing
        // phaseAtT = (lane.phase - lane.speed * t) mod sp
        const baseShift = (((lane.phase - lane.speed * t) % sp) + sp) % sp
        const firstK = Math.floor((v.d - 22 - baseShift) / sp)
        for (let i = 0; i < items.length; i++) {
          const m = items[i]
          const d = baseShift + (firstK + i) * sp
          const show = d >= lane.d0 && d <= lane.d1 && d > v.d - 18 && d < v.d + far
          m.visible = show
          if (!show) continue
          const y = c.ground(d, lane.x)
          const slope = (c.ground(d + 1.5, lane.x) - c.ground(d - 1.5, lane.x)) / 3
          m.position.set(lane.x, y, -d)
          m.rotation.x = Math.atan(slope)
        }
      }
      // 2. 横断パトロール車両
      for (const { row, items } of crossRows) {
        const show = row.d > v.d - 16 && row.d < v.d + far
        const p = row.period, shift = ((row.phase + row.speed * t) % p + p) % p
        const start = shift + Math.floor((-48 - shift) / p) * p
        for (let i = 0; i < items.length; i++) {
          const m = items[i]; m.visible = show
          if (show) m.position.x = start + i * p
        }
      }
    },
    dispose() {}
  }
}
