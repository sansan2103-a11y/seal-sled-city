// Stage 11「断崖の宙吊りスカイブリッジ」専用3Dワールド（床なし奈落・3D橋桁・発光エッジ・吊り塔・深淵の星雲）
import { combine } from './batch.mjs'

const steel = 0x1e2c48, darkSteel = 0x111a2e, cyan = 0x3ef5ff, amber = 0xffb703,
  coral = 0xff4d6d, violet = 0x7b52ff, gold = 0xffd166, white = 0xffffff,
  crimson = 0xe63946, cloud = 0x26396b
const tau = 2 * Math.PI

function builder(T, lite) {
  const cube = new T.BoxGeometry()
  const cyl = new T.CylinderGeometry(.5, .5, 1, lite ? 8 : 14)
  const cone = new T.CylinderGeometry(.02, .5, 1, 8)
  const ball = new T.SphereGeometry(.5, lite ? 7 : 12, lite ? 5 : 8)
  const cache = new Map(), source = new Set([cube, cyl, cone, ball])

  function assembly() {
    const root = new T.Group()
    function put(g, c, x, y, z, w, h, l, rz = 0, rx = 0, ry = 0) {
      if (!cache.has(c)) {
        const glow = [cyan, amber, coral, violet, gold].includes(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: c === steel ? .38 : .45,
          metalness: [steel, darkSteel, gold].includes(c) ? .45 : .1,
          emissive: c,
          emissiveIntensity: c === cyan ? 1.5 : c === amber ? 1.35 : c === coral ? 1.3 : glow ? .9 : 0
        }))
      }
      const o = new T.Mesh(g, cache.get(c))
      o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(w, h, l)
      root.add(o)
      return o
    }
    const box = (...a) => put(cube, ...a)
    const round = (...a) => put(cyl, ...a)
    const peak = (...a) => put(cone, ...a)
    const orb = (...a) => put(ball, ...a)
    function beam(c, x, y, z, u, v, w, r = .32) {
      const vec = new T.Vector3(u - x, v - y, w - z)
      box(c, (x + u) / 2, (y + v) / 2, (z + w) / 2, r, vec.length(), r)
        .quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vec.normalize())
    }
    function ring(c, x, y, z, r, t) {
      put(new T.TorusGeometry(r, t, 6, lite ? 20 : 36), c, x, y, z, 1, 1, 1)
    }
    function bake() {
      for (const a of combine(T, root)) source.add(a)
      const m = root.children[0]
      m.geometry.computeBoundingSphere()
      return m
    }
    return { box, round, peak, orb, beam, ring, bake }
  }
  return { assembly, release() { for (const o of source) o.dispose() } }
}

const glyphs = {
  J: '001001001101111', U: '101101101101111', M: '1000111011101011000110001',
  P: '111101111100100', G: '111100101101111', O: '111101101101111',
  A: '010101111101101', L: '100100100100111', S: '111100111001111',
  K: '101110100110101', Y: '101101010010010'
}
function sign(a, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(darkSteel, 0, y, z - .45, (width + 2.2) * s, 6.8 * s, .8)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .3)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(cyan, 0, y + 3.35 * s * j, z, (width + 2.2) * s, .2, .3)
}

export function bridgeWorld(T, lite, c, reduced) {
  const { assembly, release } = builder(T, lite)
  const group = new T.Group(), pieces = [], anim = []
  const place = (o, x, d, h = 0, range = 0, near = 6) => {
    o.position.set(x, c.ground(d, x) + h, -d)
    group.add(o)
    pieces.push({ o, d, range, near })
    return o
  }

  // 1. 宙吊り橋の3D鋼鉄トラス桁＋発光サイドレール＋吊りケーブル支柱（床の厚さと境界を立体視認）
  for (const b of (c.bridges ?? [])) {
    const len = b.d1 - b.d0
    const midD = (b.d0 + b.d1) / 2
    if (!b.spans.length) {
      // 完全床なし大渓谷の警告ゲート（手前と奥にネオンビーコン）
      const a = assembly()
      for (const s of [-1, 1]) {
        a.box(coral, s * 10, -2.5, 0, .6, 9, .6)
        a.orb(amber, s * 10, 2.6, 0, 1.8, 1.8, 1.8)
      }
      place(a.bake(), 0, b.d0 + 2, 0, 18)
      continue
    }
    const y0 = c.grade(b.d0), y1 = c.grade(b.d1), midY = c.grade(midD)
    const a = assembly()
    for (const [l0, r0, l1 = l0, r1 = r0] of b.spans) {
      // 左右の立体鋼鉄サイド桁＋発光ガイドレール
      a.beam(steel, l0, y0 - midY - .85, len / 2, l1, y1 - midY - .85, -len / 2, .72)
      a.beam(steel, r0, y0 - midY - .85, len / 2, r1, y1 - midY - .85, -len / 2, .72)
      a.beam(cyan, l0, y0 - midY + .18, len / 2, l1, y1 - midY + .18, -len / 2, .22)
      a.beam(cyan, r0, y0 - midY + .18, len / 2, r1, y1 - midY + .18, -len / 2, .22)
      // 橋下のクロス梁と吊り塔（35mおき）
      const steps = Math.max(2, Math.round(len / 26))
      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const lx = l0 + (l1 - l0) * t, rx = r0 + (r1 - r0) * t
        const z = len / 2 - t * len
        const y = c.grade(b.d0 + t * len) - midY
        a.box(darkSteel, (lx + rx) / 2, y - 1.15, z, Math.abs(rx - lx) + .8, .9, 1.1)
        if (!lite && i > 0 && i < steps && i % 2 === 1) {
          a.box(steel, lx - .55, y - 8, z, .65, 16, .65)
          a.box(steel, rx + .55, y - 8, z, .65, 16, .65)
          a.orb(amber, lx - .55, y + .65, z, .75, .75, .75)
          a.orb(amber, rx + .55, y + .65, z, .75, .75, .75)
        }
      }
    }
    const o = a.bake()
    o.position.set(0, midY, -midD)
    group.add(o)
    pieces.push({ o, d: midD, range: len / 2 + 12, near: len / 2 + 12 })
  }

  // 2. 浮島ゲート＆待ち伏せ柱
  const gateRows = new Map()
  for (const b of c.obstacles) {
    const a = assembly()
    const w = b.w * 2, h = b.h, l = b.l * 2
    if (b.type === 'voidPillar') {
      a.box(steel, 0, h / 2, 0, w, h, l)
      a.box(coral, 0, 2.8, l / 2 + .08, w * .84, .85, .14)
      a.orb(amber, 0, h + 1.6, 0, 3.2, 3.2, 3.2)
    } else {
      a.box(darkSteel, 0, h / 2, 0, w, h, l)
      a.box(b.type === 'finishBridge' ? gold : cyan, 0, h - .55, 0, w + .35, .8, l + .35)
    }
    place(a.bake(), b.x, b.d, 0, b.w)
    if (b.type !== 'voidPillar') {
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
      a.box(steel, cx, topY + 1.1, 0, gw + 2.0, 1.5, 2.4)
      a.box(cyan, cx, topY + .35, 1.25, gw, .42, .18)
      for (const s of [-1, 1]) a.box(cyan, cx + s * (gw / 2 - .55), 3.4, 1.35, .42, 6.2, .18)
    }
    if (has) place(a.bake(), 0, d, 0, 32)
  }

  // 3. 大渓谷ジャンプ台（超高視認ネオン赤×金＋浮遊ジャンプゲート）
  for (const f of c.features) {
    if (f.kind !== 'jump') continue
    const a = assembly()
    a.box(crimson, 0, .58, 0, f.w * 2, .62, 7.8, 0, .24)
    a.box(gold, 0, .95, -2.9, f.w * 2 + .24, .34, 1.15)
    for (const s of [-1, 1]) {
      a.box(cyan, s * (f.w + .3), 2.4, -2.8, .34, 4.6, .34)
      a.orb(amber, s * (f.w + .3), 5.0, -2.8, 1.25, 1.25, 1.25)
    }
    a.box(amber, 0, 5.1, -2.8, f.w * 2 + .6, .45, .45)
    place(a.bake(), f.x, f.d, 0, 12)
  }

  // 4. 遠景＆深淵の下層空間（底なしの星雲リング・巨大な浮遊吊り主塔・斜張ケーブル＆天空アーチ）
  for (let d = 160; d <= 2580; d += 220) {
    const isMain = (d % 440 === 160)
    for (const s of [-1, 1]) {
      const a = assembly()
      a.box(steel, 0, 0, 0, 3.6, isMain ? 92 : 68, 3.6)
      a.box(cyan, 0, 24, 0, 4.6, 2.2, 4.6)
      a.orb(isMain ? gold : amber, 0, isMain ? 47 : 35, 0, 4.2, 4.2, 4.2)
      a.ring(violet, 0, -22, 0, 9.5, .55)
      if (!lite && isMain) {
        a.beam(cyan, 0, 44, 0, -s * 14, 14, 48, .28)
        a.beam(cyan, 0, 44, 0, -s * 14, 14, -48, .28)
      }
      place(a.bake(), s * 40, d, -8, 48)
    }
    if (isMain) {
      const a = assembly()
      a.box(steel, 0, 32, 0, 82, 2.2, 2.4)
      a.box(cyan, 0, 30.8, 1.3, 76, .55, .25)
      place(a.bake(), 0, d, 0, 44)
    }
  }

  // 深淵の下を漂う星雲リング＆雲（床の穴から下を覗くと見える立体深淵！）
  if (!lite) {
    for (let d = 140; d <= 2620; d += 180) {
      const a = assembly()
      a.ring(violet, (d % 360 === 140 ? -10 : 10), -28, 0, 14, .45)
      a.orb(cloud, -22, -38, 10, 24, 6, 20)
      a.orb(cloud, 24, -44, -12, 26, 7, 22)
      place(a.bake(), 0, d, 0, 40)
    }
  }

  // スタート看板＆ゴール天空神殿
  {
    const a = assembly()
    a.box(steel, -14, 7.5, 0, 2.2, 15, 2.2)
    a.box(steel, 14, 7.5, 0, 2.2, 15, 2.2)
    a.box(steel, 0, 14.5, 0, 30, 2.2, 2.6)
    sign(a, 'SKY', 17.5, 1.4, .9, cyan)
    place(a.bake(), 0, 28, 0, 22)
  }
  {
    const a = assembly()
    for (const s of [-1, 1]) {
      a.box(steel, s * 9, 10, 0, 3.0, 20, 3.0)
      a.orb(gold, s * 9, 21.5, 0, 3.8, 3.8, 3.8)
    }
    a.box(gold, 0, 19.2, 0, 22, 2.2, 3.0)
    sign(a, 'GOAL', 16.0, 1.7, .95, gold)
    place(a.bake(), 0, c.goal, 0, 32)
  }

  // 回転する天空リングランドマーク
  {
    const a = assembly()
    a.ring(cyan, 0, 0, 0, 28, .9)
    a.ring(amber, 0, 0, 0, 21, .6)
    const wheel = a.bake()
    place(wheel, 0, 1420, 34, 48)
    anim.push(t => { wheel.rotation.z = t * .28 })
  }

  release()
  return {
    group,
    instances: 0,
    update(v) {
      const far = lite ? 280 : 380
      for (const p of pieces) p.o.visible = p.d + p.range > v.d - p.near && p.d - p.range < v.d + far
      if (!reduced) {
        const t = v.tick / 120
        for (const fn of anim) fn(t)
      }
    },
    dispose() {}
  }
}

export function bridgeTraffic(T, c, lite, reduced) {
  const { assembly, release } = builder(T, lite)
  const node = new T.Group(), rows = []
  const make = {
    drone() {
      const a = assembly()
      a.box(steel, 0, 1.9, 0, 4.8, 1.4, 2.2)
      a.orb(cyan, 0, 1.9, 0, 2.4, 2.0, 2.4)
      for (const s of [-1, 1]) {
        a.ring(amber, s * 2.4, 2.5, 0, .95, .16)
      }
      return a.bake()
    },
    starbird() {
      const a = assembly()
      a.orb(violet, 0, 2.2, 0, 3.0, 2.2, 2.4)
      for (const s of [-1, 1]) a.box(cyan, s * 2.2, 2.4, 0, 2.2, .35, 1.6, s * .3)
      a.orb(gold, 0, 2.4, 1.2, 1.0, 1.0, 1.0)
      return a.bake()
    },
    railbeam() {
      const a = assembly()
      a.box(steel, 0, 1.85, 0, 13.4, 2.6, 2.8)
      a.box(coral, 0, 2.95, 0, 13.2, .55, 2.95)
      for (const s of [-6.72, 6.72]) a.box(cyan, s, 1.85, 0, .24, 2.2, 2.6)
      for (let x = -4.5; x <= 4.5; x += 3) a.box(cyan, x, 1.85, 1.45, 2.0, 1.1, .14)
      return a.bake()
    }
  }
  const proto = Object.fromEntries(Object.entries(make).map(([k, fn]) => [k, fn()]))
  for (const row of c.traffic) {
    const items = []
    const count = Math.ceil(96 / row.period) + 2
    for (let i = 0; i < count; i++) {
      const m = proto[row.type].clone()
      m.position.set(0, row.base, -row.d)
      if (row.speed < 0) m.rotation.y = Math.PI
      node.add(m)
      items.push(m)
    }
    rows.push({ row, items })
  }
  release()
  return {
    node,
    update(v) {
      const t = v.tick / 120
      const far = lite ? 240 : 330
      for (const { row, items } of rows) {
        const show = row.d > v.d - 16 && row.d < v.d + far
        const p = row.period
        const shift = ((row.phase + row.speed * t) % p + p) % p
        const start = shift + Math.floor((-48 - shift) / p) * p
        for (let i = 0; i < items.length; i++) {
          const m = items[i]
          m.visible = show
          if (!show) continue
          m.position.x = start + i * p
          if (!reduced && row.type !== 'railbeam') m.position.y = row.base + .32 * Math.sin(t * 4.5 + i)
        }
      }
    },
    dispose() {}
  }
}
