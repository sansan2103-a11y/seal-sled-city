// Stage 18「どきどき巨大スーパーマーケット」専用3Dワールド＆暴走カート・商品棚ビルダー
// カラフル商品が並ぶゴンドラ陳列棚・特売POP看板・正面から迫る3D買い物カート＆段ボールパレット・連結カート列・レジアーチ
import { combine } from './batch.mjs'

const shelfWhite = 0xf0f4f8, shelfSteel = 0x5c6b7a, saleRed = 0xe62e2e, saleYellow = 0xffd426,
  freshGreen = 0x2ea84e, milkBlue = 0x2b8be6, snackOrg = 0xff8524, cardboard = 0xc9965b,
  silver = 0xc4d0dc, darkWheel = 0x1e252e, white = 0xffffff, cyan = 0x3ef5ff,
  mint = 0x52d6b4, purple = 0x8b4ce6, lampGlow = 0xfffef0

function builder(T, lite) {
  const cube = new T.BoxGeometry()
  const cyl = new T.CylinderGeometry(.5, .5, 1, lite ? 8 : 14)
  const ball = new T.SphereGeometry(.5, lite ? 7 : 12, lite ? 5 : 8)
  const cache = new Map(), source = new Set([cube, cyl, ball])
  const glows = new Set([saleYellow, cyan, lampGlow])

  function assembly() {
    const root = new T.Group()
    function put(g, c, x, y, z, w, h, l, rz = 0, rx = 0, ry = 0) {
      if (!cache.has(c)) {
        const isGlow = glows.has(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: [cardboard, shelfWhite].includes(c) ? .62 : .36,
          metalness: [silver, shelfSteel].includes(c) ? .48 : .06,
          emissive: c,
          emissiveIntensity: c === lampGlow ? 1.5 : c === cyan ? 1.45 : isGlow ? .7 : 0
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
  S: '111100111001111', A: '010101111101101', L: '100100100100111', E: '111100110100111',
  F: '111100110100100', I: '111010010010111', H: '101101111101101',
  G: '111100101101111', O: '111101101101111'
}
function sign(a, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(saleRed, 0, y, z - .45, (width + 2.4) * s, 6.8 * s, .85)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .3)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(saleYellow, 0, y + 3.35 * s * j, z, (width + 2.4) * s, .28, .35)
}

export function marketWorld(T, lite, c) {
  const { assembly, release } = builder(T, lite)
  const group = new T.Group(), pieces = []
  const place = (o, x, d, h = 0, range = 0, near = 8) => {
    o.position.set(x, c.ground(d, x) + h, -d)
    group.add(o)
    pieces.push({ o, d, range, near })
    return o
  }

  // 1. スーパー売り場の側壁＆吹き抜けガード＋エスカレーター注意ビーコン
  for (const b of (c.bridges ?? [])) {
    const len = b.d1 - b.d0, midD = (b.d0 + b.d1) / 2
    if (!b.spans.length) {
      const a = assembly()
      for (const s of [-1, 1]) {
        a.box(saleRed, s * 12, -2.5, 0, .75, 9, .75)
        a.orb(saleYellow, s * 12, 2.8, 0, 2.0, 2.0, 2.0)
      }
      place(a.bake(), 0, b.d0 + 2, 0, 18)
      continue
    }
    const y0 = c.grade(b.d0), y1 = c.grade(b.d1), midY = c.grade(midD)
    const a = assembly()
    for (const [l0, r0, l1 = l0, r1 = r0] of b.spans) {
      a.beam(shelfWhite, l0, y0 - midY + .55, len / 2, l1, y1 - midY + .55, -len / 2, .75)
      a.beam(shelfWhite, r0, y0 - midY + .55, len / 2, r1, y1 - midY + .55, -len / 2, .75)
      a.beam(saleRed, l0, y0 - midY + .95, len / 2, l1, y1 - midY + .95, -len / 2, .22)
      a.beam(saleRed, r0, y0 - midY + .95, len / 2, r1, y1 - midY + .95, -len / 2, .22)
    }
    const o = a.bake()
    o.position.set(0, midY, -midD)
    group.add(o)
    pieces.push({ o, d: midD, range: len / 2 + 14, near: len / 2 + 14 })
  }

  // 2. カラフル商品がぎっしり並ぶ3D陳列棚・青果ワゴン・レジゲート！
  const prodCols = [saleRed, milkBlue, snackOrg, freshGreen, saleYellow, purple]
  const gateRows = new Map()
  for (const b of c.obstacles) {
    const a = assembly()
    const w = b.w * 2, h = b.h, l = b.l * 2
    if (b.type === 'shelfWall') {
      // 多段スーパー陳列棚（両面にカラフル商品箱＋特売POP！）
      a.box(shelfWhite, 0, h / 2, 0, w * .36, h, l)
      for (let tier = 0; tier < 3; tier++) {
        const py = 1.2 + tier * 1.85
        a.box(shelfSteel, 0, py - .45, 0, w, .24, l)
        const rows = Math.max(2, Math.round(l / 3.0))
        for (let r = 0; r < rows; r++) {
          const pz = -l / 2 + (r + .5) * (l / rows)
          for (const sx of [-w * .32, w * .32]) {
            const col = prodCols[(tier * 3 + r + (sx > 0 ? 1 : 0)) % prodCols.length]
            a.box(col, sx, py + .25, pz, w * .26, 1.15, 2.2)
          }
        }
      }
      // 天板の特売POPパネル
      a.box(saleRed, 0, h + .8, l / 2 - .5, w * .86, 1.25, .28)
      a.box(saleYellow, 0, h + .8, l / 2 - .32, w * .68, .75, .14)
    } else if (b.type === 'producePillar') {
      // 青果＆特売ワゴン（新鮮な野菜＆果物山積み！）
      a.box(cardboard, 0, 1.4, 0, w, 2.8, l)
      a.box(saleRed, 0, 2.75, 0, w + .2, .45, l + .2)
      for (let i = 0; i < 4; i++) {
        const ox = -w * .32 + i * (w * .21)
        a.orb(i % 2 === 0 ? freshGreen : snackOrg, ox, 3.6, 0, 1.9, 1.6, 1.9)
      }
      a.box(saleYellow, 0, 5.2, 0, w * .72, 1.1, .28)
    } else {
      a.box(shelfWhite, 0, h / 2, 0, w, h, l)
      a.box(b.type === 'finishMarket' ? saleYellow : saleRed, 0, h - .6, 0, w + .35, .9, l + .35)
    }
    place(a.bake(), b.x, b.d, 0, b.w)
    if (!['shelfWall', 'producePillar'].includes(b.type)) {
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
      a.box(saleRed, cx, topY + 1.1, 0, gw + 2.0, 1.8, 2.4)
      a.box(saleYellow, cx, topY + 1.1, 1.25, gw * .75, .85, .18)
      for (const s of [-1, 1]) a.box(cyan, cx + s * (gw / 2 - .5), 3.4, 1.35, .42, 6.2, .18)
    }
    if (has) place(a.bake(), 0, d, 0, 34)
  }

  // 3. エスカレーター型ジャンプ台
  for (const f of c.features) {
    if (f.kind !== 'jump') continue
    const a = assembly()
    a.box(saleRed, 0, .58, 0, f.w * 2, .62, 7.8, 0, .24)
    a.box(saleYellow, 0, .95, -2.9, f.w * 2 + .24, .34, 1.15)
    for (const s of [-1, 1]) {
      a.box(silver, s * (f.w + .3), 2.4, -2.8, .38, 4.6, .38)
      a.orb(saleYellow, s * (f.w + .3), 5.0, -2.8, 1.3, 1.3, 1.3)
    }
    a.box(saleRed, 0, 5.1, -2.8, f.w * 2 + .6, .45, .45)
    place(a.bake(), f.x, f.d, 0, 12)
  }

  // 4. 沿道の高密度スーパー棚・冷蔵ショーケース・頭上の店内蛍光灯＆特売垂れ幕アーチ！
  for (let d = 88; d < c.goal - 90; d += 88) {
    for (const s of [-1, 1]) {
      const a = assembly()
      a.box(shelfWhite, 0, 10, 0, 7, 22, 42)
      for (let ty = 3; ty <= 15; ty += 4) {
        a.box(prodCols[(ty + d) % prodCols.length], -s * 3.65, ty, -9, .45, 2.5, 16)
        a.box(prodCols[(ty + d + 2) % prodCols.length], -s * 3.65, ty, 9, .45, 2.5, 16)
      }
      a.box(saleRed, -s * 3.75, 19.5, 0, .5, 2.4, 36)
      a.box(saleYellow, -s * 3.85, 19.5, 0, .3, 1.1, 22)
      place(a.bake(), s * 37.5, d, -2, 26)
    }
    if (d % 176 === 88) {
      const a = assembly()
      a.box(shelfSteel, 0, 22.8, 0, 74, 1.1, 1.8)
      for (const x of [-20, 0, 20]) a.box(lampGlow, x, 21.9, 0, 13, .45, 1.6)
      // カラフルな特売ガーランド旗！
      for (let x = -28; x <= 28; x += 7) {
        a.box(prodCols[Math.abs(x) % prodCols.length], x, 19.8, 1.0, 3.6, 2.6, .2)
      }
      place(a.bake(), 0, d, 0, 38)
    }
  }
  for (const [d, txt] of [[28, 'SALE'], [1240, 'FISH']]) {
    const a = assembly()
    a.box(shelfSteel, -16, 7.5, 0, 2.0, 15, 2.0)
    a.box(shelfSteel, 16, 7.5, 0, 2.0, 15, 2.0)
    a.box(saleRed, 0, 14.5, 0, 34, 2.0, 2.4)
    sign(a, txt, 17.5, 1.35, .9, saleYellow)
    place(a.bake(), 0, d, 0, 26)
  }
  {
    const a = assembly()
    for (const s of [-1, 1]) {
      a.box(saleRed, s * 10, 10, 0, 3.0, 20, 3.0)
      a.orb(saleYellow, s * 10, 21.5, 0, 3.8, 3.8, 3.8)
    }
    a.box(saleRed, 0, 19.2, 0, 24, 2.6, 3.0)
    sign(a, 'GOAL', 16.0, 1.7, .95, saleYellow)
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

export function marketTraffic(T, c, lite) {
  const { assembly, release } = builder(T, lite)
  const node = new T.Group(), crossRows = [], oncomingRows = []

  const makeOncoming = {
    shopcart() {
      // 正面(+Z)から突っ込んでくる3D買い物カート（カラフル食材満載＋赤いハンドル！）
      const a = assembly()
      a.box(silver, 0, .55, 0, 3.4, .22, 5.0)
      // ワイヤーバスケット側面
      for (const s of [-1.62, 1.62]) a.box(silver, s, 1.35, .1, .16, 1.35, 4.6)
      a.box(silver, 0, 1.35, 2.4, 3.4, 1.35, .18)
      a.box(silver, 0, 1.35, -2.2, 3.4, 1.35, .18)
      a.box(saleRed, 0, 2.15, -2.3, 3.5, .28, .28) // 赤い手押しハンドル
      // 中身の食材（野菜・牛乳・お菓子・特売札！）
      a.box(milkBlue, -.8, 1.65, .6, 1.1, 1.45, 1.1)
      a.orb(freshGreen, .8, 1.75, .7, 1.5, 1.4, 1.5)
      a.box(snackOrg, 0, 1.65, -.9, 1.8, 1.3, 1.3)
      a.box(saleYellow, 0, 1.25, 2.52, 2.1, .65, .12) // 前面特売シール
      for (const sx of [-1.45, 1.45]) for (const sz of [-1.7, 1.7]) a.box(darkWheel, sx, .28, sz, .34, .56, .56)
      return a.bake()
    },
    palletjack() {
      // 段ボール山積みの黄色い特売ストックパレット！
      const a = assembly()
      a.box(saleYellow, 0, .42, 0, 4.2, .45, 7.6)
      a.box(cardboard, -1.0, 1.45, 1.6, 1.9, 1.6, 2.4)
      a.box(cardboard, 1.0, 1.55, 1.4, 1.9, 1.8, 2.6)
      a.box(cardboard, 0, 1.55, -1.6, 3.8, 1.8, 3.0)
      a.box(saleRed, 0, 2.85, .2, 3.0, .95, 2.6) // 特売箱
      a.orb(saleYellow, 0, 3.45, 3.2, .85, .85, .85) // 警告回転灯
      return a.bake()
    }
  }

  const makeCross = {
    basketcar() {
      const a = assembly()
      a.box(freshGreen, 0, 1.3, 0, 5.4, 1.6, 2.4)
      a.box(saleYellow, 0, 2.2, 0, 4.6, .65, 2.0)
      a.box(silver, 0, .45, 0, 5.2, .35, 2.2)
      return a.bake()
    },
    carttrain() {
      // 連結回収カート列（長い銀色カート5台連結！）
      const a = assembly()
      a.box(silver, 0, 1.15, 0, 13.6, 1.55, 2.5)
      for (let x = -5.2; x <= 5.2; x += 2.6) {
        a.box(saleRed, x, 2.05, 0, .42, .42, 2.6)
        a.box(darkWheel, x, .32, 1.1, .5, .5, .3)
        a.box(darkWheel, x, .32, -1.1, .5, .5, .3)
      }
      a.box(saleYellow, 6.85, 1.4, 0, .22, 1.1, 2.0)
      return a.bake()
    }
  }

  const oProtos = { shopcart: makeOncoming.shopcart(), palletjack: makeOncoming.palletjack() }
  const cProtos = { basketcar: makeCross.basketcar(), carttrain: makeCross.carttrain() }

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
        }
      }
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
