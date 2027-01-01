// Stage 20「巨大キッチン・テーブル大脱走」専用3Dワールド＆巨大台所ギミックビルダー
// 吊り戸棚＆吊るし銅鍋・まな板＆スパイス瓶バリケード・大鍋柱・対向めん棒＆目玉焼きフライパン・巨大お皿＆バター棒＆トースター列
import { combine } from './batch.mjs'

const cream = 0xfaf3e6, wood = 0xd39453, darkWood = 0x7c4820, copper = 0xd9733b,
  steel = 0xc5d2de, castIron = 0x262b33, chefRed = 0xd92b2b, butterYel = 0xffe066,
  yolkOrg = 0xffa01a, eggWhite = 0xffffff, toastTan = 0xd9944a, toastCrust = 0x8f501e,
  vegGreen = 0x38a84e, tomatoRed = 0xe8382c, plateBlue = 0x3a86d6, cyan = 0x45f0ff,
  lampWarm = 0xfff5d4, gold = 0xffcf40

function builder(T, lite) {
  const cube = new T.BoxGeometry()
  const cyl = new T.CylinderGeometry(.5, .5, 1, lite ? 8 : 14)
  const ball = new T.SphereGeometry(.5, lite ? 8 : 14, lite ? 6 : 10)
  const cache = new Map(), source = new Set([cube, cyl, ball])
  const glows = new Set([lampWarm, cyan, gold])

  function assembly() {
    const root = new T.Group()
    function put(g, c, x, y, z, w, h, l, rz = 0, rx = 0, ry = 0) {
      if (!cache.has(c)) {
        const isGlow = glows.has(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: [wood, darkWood, toastTan, toastCrust, cream].includes(c) ? .60 : .30,
          metalness: [steel, copper, castIron, gold].includes(c) ? .55 : .05,
          emissive: c,
          emissiveIntensity: c === lampWarm ? 1.45 : c === cyan ? 1.45 : isGlow ? .7 : 0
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
  C: '111100100100111', H: '101101111101101', E: '111100110100111', F: '111100110100100',
  K: '101101110101101', I: '111010010010111', T: '111010010010010', N: '101111111101101',
  G: '111100101101111', O: '111101101101111', A: '010101111101101', L: '100100100100111'
}
function sign(a, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(chefRed, 0, y, z - .45, (width + 2.4) * s, 6.8 * s, .85)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .3)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(eggWhite, 0, y + 3.35 * s * j, z, (width + 2.4) * s, .28, .35)
}

export function kitchenWorld(T, lite, c) {
  const { assembly, release } = builder(T, lite)
  const group = new T.Group(), pieces = []
  const place = (o, x, d, h = 0, range = 0, near = 8) => {
    o.position.set(x, c.ground(d, x) + h, -d)
    group.add(o)
    pieces.push({ o, d, range, near })
    return o
  }

  // 1. カウンター縁＆巨大キッチンシンク（ステンレス槽＋巨大蛇口！）
  for (const b of (c.bridges ?? [])) {
    const len = b.d1 - b.d0, midD = (b.d0 + b.d1) / 2
    if (!b.spans.length) {
      const a = assembly()
      for (const s of [-1, 1]) {
        a.box(steel, s * 12, -2.5, 0, .85, 9, .85)
        a.orb(gold, s * 12, 2.8, 0, 2.0, 2.0, 2.0)
      }
      // 巨大ステンレスシンクの水面＆アーチ蛇口
      a.box(steel, 0, -5.8, -14, 54, .8, 28)
      a.box(steel, 24, 4, -14, 2.0, 14, 2.0)
      a.box(steel, 18, 10.5, -14, 13, 1.8, 1.8)
      place(a.bake(), 0, b.d0 + 2, 0, 22)
      continue
    }
    const y0 = c.grade(b.d0), y1 = c.grade(b.d1), midY = c.grade(midD)
    const a = assembly()
    for (const [l0, r0, l1 = l0, r1 = r0] of b.spans) {
      a.beam(wood, l0, y0 - midY + .55, len / 2, l1, y1 - midY + .55, -len / 2, .8)
      a.beam(wood, r0, y0 - midY + .55, len / 2, r1, y1 - midY + .55, -len / 2, .8)
      a.beam(chefRed, l0, y0 - midY + 1.0, len / 2, l1, y1 - midY + 1.0, -len / 2, .24)
      a.beam(chefRed, r0, y0 - midY + 1.0, len / 2, r1, y1 - midY + 1.0, -len / 2, .24)
    }
    const o = a.bake()
    o.position.set(0, midY, -midD)
    group.add(o)
    pieces.push({ o, d: midD, range: len / 2 + 14, near: len / 2 + 14 })
  }

  // 2. 巨大まな板＆スパイス瓶バリケード・煮込み大鍋柱・ギンガムゲート
  const gateRows = new Map()
  for (const b of c.obstacles) {
    const a = assembly()
    const w = b.w * 2, h = b.h, l = b.l * 2
    if (b.type === 'cuttingWall') {
      // 立てかけた巨大まな板＋トマト＆野菜＆スパイス瓶！
      a.box(wood, 0, h * .52, 0, w, h * .88, .95)
      a.box(darkWood, 0, h * .52, 0, w + .2, .45, 1.05)
      a.round(tomatoRed, -w * .28, 1.2, 1.2, 2.2, 2.0, 2.2)
      a.round(vegGreen, 0, 1.35, 1.25, 2.2, 2.4, 2.2)
      a.round(yolkOrg, w * .28, 1.3, 1.2, 1.9, 2.3, 1.9)
      a.round(steel, w * .28, 2.6, 1.2, 1.5, .45, 1.5) // スパイス瓶の蓋
    } else if (b.type === 'souppotPillar') {
      // 巨大煮込み鍋（赤いフタ＆両手ハンドル＆ふわっと湯気！）
      a.round(steel, 0, 2.1, 0, w * .92, 4.0, l * .92)
      a.round(chefRed, 0, 4.25, 0, w * .96, .55, l * .96)
      a.orb(gold, 0, 4.85, 0, 1.1, .7, 1.1)
      for (const s of [-1, 1]) a.box(castIron, s * (w * .52), 3.1, 0, .8, .5, 1.6)
      a.orb(eggWhite, .6, 5.7, 0, 1.8, 1.3, 1.8)
    } else {
      a.box(cream, 0, h / 2, 0, w, h, l)
      a.box(b.type === 'finishKitchen' ? gold : chefRed, 0, h - .6, 0, w + .35, .9, l + .35)
    }
    place(a.bake(), b.x, b.d, 0, b.w)
    if (!['cuttingWall', 'souppotPillar'].includes(b.type)) {
      if (!gateRows.has(b.d)) gateRows.set(b.d, [])
      gateRows.get(b.d).push(b)
    }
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
      a.box(chefRed, cx, topY + 1.1, 0, gw + 2.0, 1.7, 2.4)
      for (let x = x0 + 1.5; x < x1 - 1.0; x += 3.0) a.box(eggWhite, x, topY + 1.1, 1.26, 1.4, 1.5, .14)
      for (const s of [-1, 1]) a.box(cyan, cx + s * (gw / 2 - .5), 3.4, 1.35, .42, 6.2, .18)
    }
    if (has) place(a.bake(), 0, d, 0, 34)
  }

  // 3. 水切りラック型ジャンプ台
  for (const f of c.features) {
    if (f.kind !== 'jump') continue
    const a = assembly()
    a.box(chefRed, 0, .58, 0, f.w * 2, .62, 7.8, 0, .24)
    a.box(butterYel, 0, .95, -2.9, f.w * 2 + .24, .34, 1.15)
    for (const s of [-1, 1]) {
      a.box(steel, s * (f.w + .3), 2.4, -2.8, .38, 4.6, .38)
      a.orb(gold, s * (f.w + .3), 5.0, -2.8, 1.4, 1.4, 1.4)
    }
    a.box(gold, 0, 5.1, -2.8, f.w * 2 + .6, .45, .45)
    place(a.bake(), f.x, f.d, 0, 12)
  }

  // 4. 沿道の巨大キッチン吊り戸棚・タイル壁・頭上の吊るし銅鍋ラック＆暖かいペンダントライト！
  for (let d = 88; d < c.goal - 90; d += 88) {
    for (const s of [-1, 1]) {
      const a = assembly()
      a.box(cream, 0, 10, 0, 6.5, 24, 42)
      // 木製キッチンキャビネット扉＋金属取っ手
      for (const z of [-12, 0, 12]) {
        a.box(wood, -s * 3.4, 15.5, z, .4, 9.5, 10)
        a.box(gold, -s * 3.65, 12.2, z, .25, 1.8, .35)
        a.box(chefRed, -s * 3.4, 4.5, z, .4, 7.5, 10)
      }
      // 巨大ヤカンやキャニスターのシルエット
      if (!lite && (d % 176 === 88)) {
        a.round(copper, -s * 5.2, 2.5, 0, 4.4, 4.6, 4.4)
        a.orb(gold, -s * 5.2, 5.2, 0, 1.4, 1.0, 1.4)
      }
      place(a.bake(), s * 37.5, d, -2, 26)
    }
    // 頭上の吊るし銅鍋ラック＆ペンダントライト！
    if (d % 176 === 88) {
      const a = assembly()
      a.box(castIron, 0, 22.8, 0, 74, 1.0, 1.6)
      for (const x of [-20, 0, 20]) {
        a.round(copper, x, 20.5, 0, 5.0, 2.2, 5.0)
        a.orb(lampWarm, x, 19.2, 0, 2.6, 1.8, 2.6)
      }
      for (const x of [-10, 10]) {
        a.box(castIron, x, 20.6, 0, .35, 3.6, .35)
        a.round(copper, x, 18.0, 0, 3.4, 3.4, .6, 0, Math.PI / 2) // 吊るされた銅フライパン！
      }
      place(a.bake(), 0, d, 0, 38)
    }
  }

  for (const [d, txt] of [[28, 'CHEF'], [1310, 'KITCHEN']]) {
    const a = assembly()
    a.box(darkWood, -16, 7.5, 0, 2.0, 15, 2.0)
    a.box(darkWood, 16, 7.5, 0, 2.0, 15, 2.0)
    a.box(chefRed, 0, 14.5, 0, 34, 2.0, 2.4)
    sign(a, txt, 17.5, 1.35, .82, butterYel)
    place(a.bake(), 0, d, 0, 26)
  }
  {
    const a = assembly()
    for (const s of [-1, 1]) {
      a.box(chefRed, s * 10, 10, 0, 3.0, 20, 3.0)
      a.orb(gold, s * 10, 21.5, 0, 4.2, 4.2, 4.2)
    }
    a.box(gold, 0, 19.2, 0, 24, 2.8, 3.0)
    sign(a, 'GOAL', 16.0, 1.7, .95, eggWhite)
    place(a.bake(), 0, c.goal, 0, 34)
  }

  release()
  return {
    group, instances: 0,
    update(v) {
      const far = lite ? 260 : 360
      for (const p of pieces) p.o.visible = p.d + p.range > v.d - p.near && p.d - p.range < v.d + far
    },
    dispose() {}
  }
}

export function kitchenTraffic(T, c, lite, reduced) {
  const { assembly, release } = builder(T, lite)
  const node = new T.Group(), crossRows = [], oncomingRows = []

  const makeOncoming = {
    rollingpin() {
      // 正面から転がり迫る巨大木製めん棒（赤いグリップ両端付き！）
      const a = assembly()
      a.round(wood, 0, 1.25, 0, 2.3, 4.0, 2.3, Math.PI / 2)
      for (const s of [-1, 1]) {
        a.round(chefRed, s * 2.55, 1.25, 0, 1.0, 1.2, 1.0, Math.PI / 2)
      }
      return a.bake()
    },
    fryingpan() {
      // 目玉焼きが乗った巨大鋳鉄フライパン（手前向きに滑走！）
      const a = assembly()
      a.round(castIron, 0, .55, .4, 4.4, .85, 4.4)
      a.box(castIron, 0, .75, -3.3, .75, .45, 3.8) // 柄
      a.box(chefRed, 0, .78, -4.6, .85, .52, 1.4) // 赤グリップ
      // ぷっくり目玉焼き！
      a.round(eggWhite, 0, 1.05, .4, 3.2, .25, 3.0)
      a.orb(yolkOrg, .15, 1.35, .5, 1.45, .85, 1.45)
      return a.bake()
    }
  }

  const makeCross = {
    giantplate() {
      // 青縁の巨大白いディナー皿
      const a = assembly()
      a.round(eggWhite, 0, .42, 0, 6.2, .65, 6.2)
      a.round(plateBlue, 0, .76, 0, 5.7, .12, 5.7)
      a.round(eggWhite, 0, .82, 0, 4.6, .12, 4.6)
      return a.bake()
    },
    butterstick() {
      // 銀皿の上で滑る黄金バター塊！
      const a = assembly()
      a.box(steel, 0, .32, 0, 5.8, .35, 2.8)
      a.box(butterYel, 0, 1.15, 0, 4.6, 1.4, 2.1)
      a.box(chefRed, 0, 1.88, 0, 2.0, .14, 1.2)
      return a.bake()
    },
    toastcart() {
      // ポップアップトースター＆焼き立てトースト連結列！
      const a = assembly()
      a.box(steel, 0, 1.15, 0, 13.4, 1.85, 2.6)
      a.box(chefRed, 0, .45, 0, 13.8, .5, 2.8)
      for (let x = -4.6; x <= 4.6; x += 2.3) {
        a.box(toastTan, x, 2.55, 0, 1.75, 1.5, 1.6)
        a.box(toastCrust, x, 3.3, 0, 1.85, .28, 1.68)
        a.box(butterYel, x, 2.6, .85, .75, .65, .15) // 溶けバター
      }
      return a.bake()
    }
  }

  const oProtos = { rollingpin: makeOncoming.rollingpin(), fryingpan: makeOncoming.fryingpan() }
  const cProtos = { giantplate: makeCross.giantplate(), butterstick: makeCross.butterstick(), toastcart: makeCross.toastcart() }

  for (const lane of (c.oncoming ?? [])) {
    const count = Math.min(5, Math.ceil(340 / lane.spacing) + 2)
    const items = []
    for (let i = 0; i < count; i++) {
      const m = oProtos[lane.type].clone(); m.visible = false; node.add(m); items.push(m)
    }
    oncomingRows.push({ lane, items })
  }
  for (const row of (c.traffic ?? [])) {
    const count = Math.ceil(96 / row.period) + 2
    const items = []
    for (let i = 0; i < count; i++) {
      const m = cProtos[row.type].clone()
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
      for (const { lane, items } of oncomingRows) {
        const sp = lane.spacing
        const baseShift = (((lane.phase - lane.speed * t) % sp) + sp) % sp
        const firstK = Math.floor((v.d - 20 - baseShift) / sp)
        for (let i = 0; i < items.length; i++) {
          const m = items[i], d = baseShift + (firstK + i) * sp
          const show = d >= lane.d0 && d <= lane.d1 && d > v.d - 16 && d < v.d + far
          m.visible = show
          if (!show) continue
          m.position.set(lane.x, c.ground(d, lane.x), -d)
          if (!reduced && lane.type === 'rollingpin') m.rotation.x = t * 6.0
        }
      }
      for (const { row, items } of crossRows) {
        const show = row.d > v.d - 16 && row.d < v.d + far
        const p = row.period, shift = ((row.phase + row.speed * t) % p + p) % p
        const start = shift + Math.floor((-48 - shift) / p) * p
        for (let i = 0; i < items.length; i++) {
          const m = items[i]; m.visible = show
          if (!show) continue
          m.position.x = start + i * p
          if (!reduced && row.type === 'giantplate') m.rotation.y = t * 3.2
        }
      }
    },
    dispose() {}
  }
}
