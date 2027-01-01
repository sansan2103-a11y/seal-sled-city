// Stage 17「放課後のワックス校舎」専用3Dワールド＆学校ギミックビルダー
// 3D机＆椅子バリケード・多段跳び箱・移動黒板・巨大バスケ球・暴走図書ワゴン・夕陽の窓枠＆掛け時計・教室引き戸
import { combine } from './batch.mjs'

const wood = 0xd29755, darkWood = 0x7b4c24, cream = 0xf7ecd7, chalkGreen = 0x1d4d38,
  steel = 0x627080, canvas = 0xfaf5eb, orange = 0xe8641c, crimson = 0xd93030,
  gold = 0xffc83d, bookBlue = 0x2f74d0, bookGreen = 0x2f9e44, sunGlass = 0xffe4a8,
  white = 0xffffff, cyan = 0x45e8f5, darkLine = 0x221b18

function builder(T, lite) {
  const cube = new T.BoxGeometry()
  const cyl = new T.CylinderGeometry(.5, .5, 1, lite ? 8 : 14)
  const ball = new T.SphereGeometry(.5, lite ? 8 : 14, lite ? 6 : 10)
  const cache = new Map(), source = new Set([cube, cyl, ball])
  const glows = new Set([sunGlass, gold, cyan])

  function assembly() {
    const root = new T.Group()
    function put(g, c, x, y, z, w, h, l, rz = 0, rx = 0, ry = 0) {
      if (!cache.has(c)) {
        const isGlow = glows.has(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: [wood, canvas, cream, chalkGreen].includes(c) ? .62 : .38,
          metalness: [steel, gold].includes(c) ? .35 : .05,
          emissive: c,
          emissiveIntensity: c === sunGlass ? .95 : c === cyan ? 1.45 : isGlow ? .7 : 0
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
  S: '111100111001111', C: '111100100100111', H: '101101111101101',
  O: '111101101101111', L: '100100100100111', G: '111100101101111',
  Y: '101101010010010', M: '1000111011101011000110001', A: '010101111101101'
}
function sign(a, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(chalkGreen, 0, y, z - .45, (width + 2.4) * s, 6.8 * s, .85)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .3)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(wood, 0, y + 3.35 * s * j, z, (width + 2.4) * s, .28, .35)
}

export function schoolWorld(T, lite, c) {
  const { assembly, release } = builder(T, lite)
  const group = new T.Group(), pieces = []
  const place = (o, x, d, h = 0, range = 0, near = 8) => {
    o.position.set(x, c.ground(d, x) + h, -d)
    group.add(o)
    pieces.push({ o, d, range, near })
    return o
  }

  // 1. 廊下の木製腰壁＆渡り廊下の手すり＋吹き抜け注意ポール
  for (const b of (c.bridges ?? [])) {
    const len = b.d1 - b.d0, midD = (b.d0 + b.d1) / 2
    if (!b.spans.length) {
      const a = assembly()
      for (const s of [-1, 1]) {
        a.box(darkWood, s * 12, -2.5, 0, .7, 9, .7)
        a.orb(gold, s * 12, 2.8, 0, 2.0, 2.0, 2.0)
      }
      place(a.bake(), 0, b.d0 + 2, 0, 18)
      continue
    }
    const y0 = c.grade(b.d0), y1 = c.grade(b.d1), midY = c.grade(midD)
    const a = assembly()
    for (const [l0, r0, l1 = l0, r1 = r0] of b.spans) {
      a.beam(darkWood, l0, y0 - midY + .55, len / 2, l1, y1 - midY + .55, -len / 2, .7)
      a.beam(darkWood, r0, y0 - midY + .55, len / 2, r1, y1 - midY + .55, -len / 2, .7)
      a.beam(cream, l0, y0 - midY - .9, len / 2, l1, y1 - midY - .9, -len / 2, .85)
      a.beam(cream, r0, y0 - midY - .9, len / 2, r1, y1 - midY - .9, -len / 2, .85)
    }
    const o = a.bake()
    o.position.set(0, midY, -midD)
    group.add(o)
    pieces.push({ o, d: midD, range: len / 2 + 14, near: len / 2 + 14 })
  }

  // 2. 机と椅子のバリケード＆教室アーチゲート
  const gateRows = new Map()
  for (const b of c.obstacles) {
    const a = assembly()
    const w = b.w * 2, h = b.h, l = b.l * 2
    if (b.type === 'deskBarricade') {
      // リアルな学習机＋椅子を積み上げた教室バリケード！
      const cols = Math.max(2, Math.round(w / 3.4))
      for (let i = 0; i < cols; i++) {
        const dx = -w / 2 + (i + .5) * (w / cols)
        // 下段の学習机
        a.box(wood, dx, 2.2, 0, 2.8, .28, 2.2)
        for (const sx of [-1.2, 1.2]) for (const sz of [-.9, .9]) a.box(steel, dx + sx, 1.1, sz, .18, 2.2, .18)
        // 上段に積まれた椅子＆黒板消し
        a.box(wood, dx, 3.6, .1, 2.0, .24, 1.8)
        a.box(wood, dx, 4.45, -.75, 2.0, 1.2, .22)
        a.box(steel, dx - .85, 2.95, 0, .15, 1.3, .15)
        a.box(steel, dx + .85, 2.95, 0, .15, 1.3, .15)
      }
      a.box(crimson, 0, 2.4, l / 2 + .08, w * .85, .55, .14)
    } else {
      a.box(cream, 0, h / 2, 0, w, h, l)
      a.box(darkWood, 0, h * .28, l / 2 + .06, w, h * .45, .16) // 木製腰板
      a.box(b.type === 'finishSchool' ? gold : chalkGreen, 0, h - .6, 0, w + .35, .9, l + .35)
    }
    place(a.bake(), b.x, b.d, 0, b.w)
    if (b.type !== 'deskBarricade') {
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
      a.box(darkWood, cx, topY + 1.1, 0, gw + 2.0, 1.6, 2.4)
      a.box(chalkGreen, cx, topY + 1.1, 1.25, gw * .82, 1.0, .16)
      for (const s of [-1, 1]) a.box(cyan, cx + s * (gw / 2 - .5), 3.4, 1.35, .42, 6.2, .18)
    }
    if (has) place(a.bake(), 0, d, 0, 34)
  }

  // 3. 跳び箱スロープ型ジャンプ台！
  for (const f of c.features) {
    if (f.kind !== 'jump') continue
    const a = assembly()
    a.box(wood, 0, .55, 0, f.w * 2, .65, 7.8, 0, .24)
    a.box(canvas, 0, .96, -2.8, f.w * 2 + .2, .38, 1.4) // 白い跳び箱マット天板
    for (const s of [-1, 1]) {
      a.box(crimson, s * (f.w + .3), 2.4, -2.8, .38, 4.6, .38)
      a.orb(gold, s * (f.w + .3), 5.0, -2.8, 1.3, 1.3, 1.3)
    }
    a.box(gold, 0, 5.1, -2.8, f.w * 2 + .6, .45, .45)
    place(a.bake(), f.x, f.d, 0, 12)
  }

  // 4. 沿道の高密度校舎壁・夕陽が光る大きな教室窓・学校の丸時計・頭上の廊下梁＆蛍光灯！
  for (let d = 88; d < c.goal - 90; d += 88) {
    // 右側：夕陽の差し込む大きな窓列
    {
      const a = assembly()
      a.box(cream, 0, 11, 0, 3.0, 26, 42)
      a.box(darkWood, -1.6, 3.2, 0, .35, 6.4, 41)
      a.box(sunGlass, -1.65, 13, 0, .3, 11.5, 34)
      for (const z of [-11, 0, 11]) a.box(darkWood, -1.8, 13, z, .35, 12, .55)
      a.box(darkWood, -1.8, 13, 0, .35, .55, 34.5)
      place(a.bake(), 36.5, d, -2, 26)
    }
    // 左側：教室の引き戸・壁＆黒板・丸い学校時計！
    {
      const a = assembly()
      a.box(cream, 0, 11, 0, 3.0, 26, 42)
      a.box(darkWood, 1.6, 5.2, 0, .35, 10.4, 41)
      a.box(chalkGreen, 1.68, 12.8, 0, .3, 7.2, 18)
      a.box(wood, 1.68, 12.8, -14, .35, 11, 6.5) // 教室の引き戸
      a.box(sunGlass, 1.85, 14.5, -14, .18, 4.8, 4.8)
      if (!lite && (d % 176 === 88)) {
        a.round(white, 1.8, 19.5, 0, 3.8, .35, 3.8, 0, 0, Math.PI / 2)
        a.box(darkLine, 2.0, 20.1, 0, .15, 1.2, .18)
        a.box(darkLine, 2.0, 19.5, .5, .15, .18, 1.0)
      }
      place(a.bake(), -36.5, d, -2, 26)
    }
    // 頭上の廊下梁＆蛍光灯＆教室プレート！
    if (d % 176 === 88) {
      const a = assembly()
      a.box(cream, 0, 22.5, 0, 74, 1.5, 2.2)
      a.box(darkWood, 0, 21.6, 0, 74, .5, 1.8)
      for (const x of [-16, 0, 16]) a.box(white, x, 21.2, 0, 9.5, .35, 1.1)
      a.box(bookBlue, -24, 19.2, 1.1, 5.2, 2.2, .25) // 突き出し教室プレート
      a.box(white, -24, 19.2, 1.26, 3.8, 1.1, .12)
      place(a.bake(), 0, d, 0, 38)
    }
  }
  for (const [d, txt] of [[28, 'SCHOOL'], [1140, 'GYM']]) {
    const a = assembly()
    a.box(darkWood, -16, 7.5, 0, 2.0, 15, 2.0)
    a.box(darkWood, 16, 7.5, 0, 2.0, 15, 2.0)
    a.box(darkWood, 0, 14.5, 0, 34, 2.0, 2.4)
    sign(a, txt, 17.5, 1.35, .85, white)
    place(a.bake(), 0, d, 0, 26)
  }
  {
    const a = assembly()
    for (const s of [-1, 1]) {
      a.box(crimson, s * 10, 10, 0, 3.0, 20, 3.0)
      a.orb(gold, s * 10, 21.5, 0, 3.8, 3.8, 3.8)
    }
    a.box(chalkGreen, 0, 19.2, 0, 24, 2.6, 3.0)
    sign(a, 'GOAL', 16.0, 1.7, .95, gold)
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

export function schoolTraffic(T, c, lite, reduced) {
  const { assembly, release } = builder(T, lite)
  const node = new T.Group(), crossRows = [], oncomingRows = []

  const makeCross = {
    vaultbox() {
      // 5段重ねの台形跳び箱＋白いキャンバス天板！
      const a = assembly()
      for (let i = 0; i < 4; i++) {
        const s = 1 - i * .12
        a.box(i % 2 === 0 ? wood : darkWood, 0, .42 + i * .72, 0, 5.8 * s, .66, 2.7 * s)
      }
      a.box(canvas, 0, 3.15, 0, 3.4, .52, 1.85)
      return a.bake()
    },
    basketball() {
      const a = assembly()
      a.orb(orange, 0, 1.8, 0, 3.5, 3.5, 3.5)
      a.box(darkLine, 0, 1.8, 0, 3.56, .22, 3.56)
      a.box(darkLine, 0, 1.8, 0, .22, 3.56, 3.56)
      return a.bake()
    },
    chalkboard() {
      const a = assembly()
      a.box(chalkGreen, 0, 2.25, 0, 7.6, 2.9, .42)
      a.box(wood, 0, 3.72, 0, 7.9, .24, .56)
      a.box(wood, 0, .82, 0, 7.9, .28, .66)
      for (const s of [-3.6, 3.6]) a.box(steel, s, 1.9, 0, .32, 3.8, 1.6)
      a.box(white, -1.6, 2.4, .26, 2.4, .22, .08)
      a.box(white, 1.2, 1.9, .26, 2.8, .22, .08)
      return a.bake()
    }
  }
  const makeOncoming = {
    bookcart() {
      // 正面から暴走してくる木製図書ワゴン（カラフルな本満載！）
      const a = assembly()
      a.box(wood, 0, .65, 0, 3.4, .3, 5.4)
      a.box(wood, 0, 1.45, 0, 3.4, .28, 5.2)
      a.box(steel, -1.65, 1.3, 2.5, .22, 2.2, .22)
      a.box(steel, 1.65, 1.3, 2.5, .22, 2.2, .22)
      a.box(steel, 0, 2.3, 2.5, 3.5, .22, .22)
      const cols = [crimson, bookBlue, bookGreen, gold, orange]
      for (let i = 0; i < 5; i++) {
        a.box(cols[i], -1.1 + i * .55, 2.0, .6, .42, .95, 1.6)
        a.box(cols[(i + 2) % 5], -1.1 + i * .55, 2.0, -1.2, .42, .95, 1.6)
      }
      a.box(gold, 0, .85, 2.75, 2.2, .32, .16) // 前方反射板
      return a.bake()
    }
  }

  const cProtos = Object.fromEntries(Object.entries(makeCross).map(([k, fn]) => [k, fn()]))
  const oProto = makeOncoming.bookcart()

  for (const lane of (c.oncoming ?? [])) {
    const count = Math.min(5, Math.ceil(340 / lane.spacing) + 2)
    const items = []
    for (let i = 0; i < count; i++) {
      const m = oProto.clone(); m.visible = false; node.add(m); items.push(m)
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
          if (!show) continue
          m.position.x = start + i * p
          if (!reduced && row.type === 'basketball') {
            m.rotation.z = -t * 5.2 * Math.sign(row.speed)
            m.position.y = row.base + Math.abs(Math.sin(t * 5.5 + i)) * 1.1
          }
        }
      }
    },
    dispose() {}
  }
}
