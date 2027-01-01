// Stage 12「ぐるぐる回転寿司レーン」専用3Dワールド（檜カウンター・3Dまぐろ/サーモン/たまご/エビ天皿・巨大湯呑み・醤油さし・提灯暖簾）
import { combine } from './batch.mjs'

const wood = 0xd9a76a, darkWood = 0x5a341b, lacquer = 0xc82323, gold = 0xffcb3b,
  rice = 0xfffaf0, tunaRed = 0xd92626, salmonOrg = 0xff7b42, tamagoYel = 0xffd23f,
  nori = 0x1a261f, matcha = 0x5fa84e, ceramic = 0x2c4a3e, white = 0xffffff,
  plateBlue = 0x2a85d0, plateGold = 0xf2b705, steel = 0x5c6878, crimson = 0xe63946, cyan = 0x4df0e8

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
        const glow = [gold, cyan, plateGold].includes(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: [rice, wood, matcha].includes(c) ? .55 : .36,
          metalness: [steel, gold, plateGold].includes(c) ? .35 : .05,
          emissive: c,
          emissiveIntensity: c === cyan ? 1.45 : glow ? .75 : 0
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
    function bake() {
      for (const a of combine(T, root)) source.add(a)
      const m = root.children[0]
      m.geometry.computeBoundingSphere()
      return m
    }
    return { box, round, peak, orb, beam, bake }
  }
  return { assembly, release() { for (const o of source) o.dispose() } }
}

const glyphs = {
  S: '111100111001111', U: '101101101101111', H: '101101111101101', I: '111010010010111',
  G: '111100101101111', O: '111101101101111', A: '010101111101101', L: '100100100100111'
}
function sign(a, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(darkWood, 0, y, z - .45, (width + 2.4) * s, 6.8 * s, .85)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .3)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(gold, 0, y + 3.35 * s * j, z, (width + 2.4) * s, .22, .3)
}

export function sushiWorld(T, lite, c, reduced) {
  const { assembly, release } = builder(T, lite)
  const group = new T.Group(), pieces = [], anim = []
  const place = (o, x, d, h = 0, range = 0, near = 6) => {
    o.position.set(x, c.ground(d, x) + h, -d)
    group.add(o)
    pieces.push({ o, d, range, near })
    return o
  }

  // 1. 回転寿司カウンターの木製側面＆朱漆ガードエッジ
  for (const b of (c.bridges ?? [])) {
    const len = b.d1 - b.d0, midD = (b.d0 + b.d1) / 2
    if (!b.spans.length) {
      const a = assembly()
      for (const s of [-1, 1]) {
        a.box(lacquer, s * 10, -2.5, 0, .7, 9, .7)
        a.orb(gold, s * 10, 2.8, 0, 2.0, 2.4, 2.0) // 提灯ビーコン
      }
      place(a.bake(), 0, b.d0 + 2, 0, 18)
      continue
    }
    const y0 = c.grade(b.d0), y1 = c.grade(b.d1), midY = c.grade(midD)
    const a = assembly()
    for (const [l0, r0, l1 = l0, r1 = r0] of b.spans) {
      a.beam(darkWood, l0, y0 - midY - .9, len / 2, l1, y1 - midY - .9, -len / 2, .8)
      a.beam(darkWood, r0, y0 - midY - .9, len / 2, r1, y1 - midY - .9, -len / 2, .8)
      a.beam(lacquer, l0, y0 - midY + .2, len / 2, l1, y1 - midY + .2, -len / 2, .25)
      a.beam(lacquer, r0, y0 - midY + .2, len / 2, r1, y1 - midY + .2, -len / 2, .25)
      const steps = Math.max(2, Math.round(len / 28))
      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const lx = l0 + (l1 - l0) * t, rx = r0 + (r1 - r0) * t
        const z = len / 2 - t * len, y = c.grade(b.d0 + t * len) - midY
        a.box(steel, (lx + rx) / 2, y - 1.2, z, Math.abs(rx - lx) + .8, .9, 1.1)
      }
    }
    const o = a.bake()
    o.position.set(0, midY, -midD)
    group.add(o)
    pieces.push({ o, d: midD, range: len / 2 + 12, near: len / 2 + 12 })
  }

  // 2. 巨大湯呑み・醤油さし・暖簾ゲート
  const gateRows = new Map()
  for (const b of c.obstacles) {
    const a = assembly()
    const w = b.w * 2, h = b.h, l = b.l * 2
    if (b.type === 'teacupPillar') {
      // 巨大な緑茶入り湯呑み！
      a.round(ceramic, 0, h * .45, 0, w, h * .9, w)
      a.round(matcha, 0, h * .88, 0, w * .84, .5, w * .84)
      a.round(white, 0, h * .55, 0, w * 1.03, 1.6, w * 1.03)
    } else if (b.type === 'soyBottle') {
      // 赤いキャップの巨大醤油さし！
      a.round(nori, 0, h * .38, 0, w * .92, h * .76, w * .92)
      a.round(lacquer, 0, h * .86, 0, w * .68, h * .24, w * .68)
      a.round(white, 0, h * .45, 0, w * .96, 2.2, w * .96)
    } else {
      a.box(darkWood, 0, h / 2, 0, w, h, l)
      a.box(lacquer, 0, h - .6, 0, w + .35, .9, l + .35)
    }
    place(a.bake(), b.x, b.d, 0, b.w)
    if (!['teacupPillar', 'soyBottle'].includes(b.type)) {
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
      a.box(darkWood, cx, topY + 1.2, 0, gw + 2.2, 1.4, 2.4)
      // 暖簾（のれん）の垂れ幕
      for (let x = x0 + 1.6; x < x1 - 1.2; x += 2.8) {
        a.box(lacquer, x, topY - .8, 1.15, 2.2, 2.8, .22)
        a.box(white, x, topY - .8, 1.32, 1.2, 1.0, .1)
      }
      for (const s of [-1, 1]) a.box(cyan, cx + s * (gw / 2 - .55), 3.4, 1.35, .42, 6.2, .18)
    }
    if (has) place(a.bake(), 0, d, 0, 32)
  }

  // 3. ジャンプ台（朱漆×金の寿司下駄ジャンプ台！）
  for (const f of c.features) {
    if (f.kind !== 'jump') continue
    const a = assembly()
    a.box(crimson, 0, .58, 0, f.w * 2, .62, 7.8, 0, .24)
    a.box(gold, 0, .95, -2.9, f.w * 2 + .24, .34, 1.15)
    for (const s of [-1, 1]) {
      a.box(wood, s * (f.w + .3), 2.4, -2.8, .4, 4.6, .4)
      a.orb(gold, s * (f.w + .3), 5.0, -2.8, 1.4, 1.8, 1.4)
    }
    a.box(gold, 0, 5.1, -2.8, f.w * 2 + .6, .45, .45)
    place(a.bake(), f.x, f.d, 0, 12)
  }

  // 4. 沿道の巨大提灯タワー＆頭上を彩る提灯アーチ！
  for (let d = 140; d <= 2700; d += 130) {
    for (const s of [-1, 1]) {
      const a = assembly()
      a.box(darkWood, 0, 12, 0, 2.8, 42, 2.8)
      a.orb(lacquer, 0, 25, 0, 6.2, 8.2, 6.2)
      a.box(gold, 0, 29.5, 0, 3.8, 1.1, 3.8)
      a.box(gold, 0, 20.5, 0, 3.8, 1.1, 3.8)
      if (!lite) {
        a.orb(white, 0, 13, 0, 4.2, 5.4, 4.2)
        a.box(lacquer, 0, 15.8, 0, 2.8, .6, 2.8)
      }
      place(a.bake(), s * 38, d, -6, 18)
    }
    if (d % 260 === 140) {
      const a = assembly()
      a.box(darkWood, 0, 21, 0, 78, 1.2, 1.4)
      for (let x = -28; x <= 28; x += 8) {
        a.orb(x % 16 === 0 ? lacquer : gold, x, 18.4, 0, 2.8, 3.6, 2.8)
      }
      place(a.bake(), 0, d, 0, 42)
    }
  }
  {
    const a = assembly()
    a.box(darkWood, -14, 7.5, 0, 2.2, 15, 2.2)
    a.box(darkWood, 14, 7.5, 0, 2.2, 15, 2.2)
    a.box(lacquer, 0, 14.5, 0, 30, 2.2, 2.6)
    sign(a, 'SUSHI', 17.5, 1.4, .85, gold)
    place(a.bake(), 0, 28, 0, 24)
  }
  {
    const a = assembly()
    for (const s of [-1, 1]) {
      a.box(lacquer, s * 9, 10, 0, 3.0, 20, 3.0)
      a.orb(gold, s * 9, 21.5, 0, 4.2, 5.2, 4.2)
    }
    a.box(gold, 0, 19.2, 0, 22, 2.2, 3.0)
    sign(a, 'GOAL', 16.0, 1.7, .95, gold)
    place(a.bake(), 0, c.goal, 0, 32)
  }

  release()
  return {
    group, instances: 0,
    update(v) {
      const far = lite ? 260 : 360
      for (const p of pieces) p.o.visible = p.d + p.range > v.d - p.near && p.d - p.range < v.d + far
      if (!reduced) { const t = v.tick / 120; for (const fn of anim) fn(t) }
    },
    dispose() {}
  }
}

export function sushiTraffic(T, c, lite, reduced) {
  const { assembly, release } = builder(T, lite)
  const node = new T.Group(), rows = []
  const make = {
    tuna() {
      const a = assembly()
      a.round(plateBlue, 0, .32, 0, 6.4, .55, 6.4)
      a.round(white, 0, .62, 0, 5.0, .18, 5.0)
      a.box(rice, 0, 1.35, 0, 4.2, 1.35, 2.2)
      a.box(tunaRed, 0, 2.32, 0, 5.4, .85, 2.55)
      return a.bake()
    },
    salmon() {
      const a = assembly()
      a.round(lacquer, 0, .32, 0, 6.4, .55, 6.4)
      a.round(white, 0, .62, 0, 5.0, .18, 5.0)
      a.box(rice, 0, 1.35, 0, 4.2, 1.35, 2.2)
      a.box(salmonOrg, 0, 2.32, 0, 5.4, .85, 2.55)
      for (const x of [-1.4, 0, 1.4]) a.box(white, x, 2.78, 0, .32, .12, 2.58)
      return a.bake()
    },
    tamago() {
      const a = assembly()
      a.round(plateGold, 0, .32, 0, 6.0, .55, 6.0)
      a.round(white, 0, .62, 0, 4.8, .18, 4.8)
      a.box(rice, 0, 1.35, 0, 3.8, 1.35, 2.1)
      a.box(tamagoYel, 0, 2.35, 0, 4.6, 1.05, 2.4)
      a.box(nori, 0, 1.9, 0, 1.25, 2.1, 2.52) // 海苔の帯！
      return a.bake()
    },
    shrimp() {
      // 特大エビ天盛り合わせ船盛り皿！
      const a = assembly()
      a.box(darkWood, 0, .55, 0, 12.6, .8, 3.0)
      a.box(gold, 0, .98, 0, 12.2, .18, 2.7)
      for (const x of [-3.2, 3.2]) {
        a.box(rice, x, 1.65, 0, 4.0, 1.2, 2.1)
        a.box(tamagoYel, x, 2.55, 0, 4.8, .85, 2.2)
        a.box(tunaRed, x + 2.6, 2.7, 0, 1.0, .7, 1.8) // エビの尻尾！
      }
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
      node.add(m); items.push(m)
    }
    rows.push({ row, items })
  }
  release()
  return {
    node,
    update(v) {
      const t = v.tick / 120, far = lite ? 240 : 330
      for (const { row, items } of rows) {
        const show = row.d > v.d - 16 && row.d < v.d + far
        const p = row.period, shift = ((row.phase + row.speed * t) % p + p) % p
        const start = shift + Math.floor((-48 - shift) / p) * p
        for (let i = 0; i < items.length; i++) {
          const m = items[i]; m.visible = show
          if (!show) continue
          m.position.x = start + i * p
          if (!reduced && row.type !== 'shrimp') m.rotation.y = t * 1.4 + i
        }
      }
    },
    dispose() {}
  }
}
