// Stage 13 (マグマ渓谷) / Stage 14 (サイバー電脳高速) / Stage 15 (銀河鉄道) 共通の拡張可能3Dワールド＆交通ビルダー
// 将来のステージ16〜100へ拡張しても同じ軽量フレームワークで高品位な固有3D世界を量産可能。
import { combine } from './batch.mjs'

const PALETTES = {
  13: { // マグマ渓谷
    base: 0x22171b, dark: 0x120a0d, rail: 0xff5a1f, accent: 0xffbe2e,
    glow: 0xff3b0a, rim: 0xffb703, pillar: 0x2b1d20, fog: 0x3b1512,
    sign: 'LAVA', landmark: 'volcano'
  },
  14: { // サイバー電脳高速
    base: 0x101830, dark: 0x080c1c, rail: 0x19f5ff, accent: 0xff2ad4,
    glow: 0x19f5ff, rim: 0xff2ad4, pillar: 0x162244, fog: 0x0d1230,
    sign: 'CYBER', landmark: 'portal'
  },
  15: { // 銀河鉄道
    base: 0x17183b, dark: 0x0b0c22, rail: 0xffd24c, accent: 0x69f0ff,
    glow: 0xffe066, rim: 0x9b66f5, pillar: 0x242152, fog: 0x0c0e2b,
    sign: 'STAR', landmark: 'planet'
  }
}

const glyphs = {
  L: '100100100100111', A: '010101111101101', V: '101101101101010',
  C: '111100100100111', Y: '101101010010010', B: '110101110101110',
  E: '111100110100111', R: '110101110101101', S: '111100111001111',
  T: '111010010010010', G: '111100101101111', O: '111101101101111'
}

function builder(T, lite, pal) {
  const cube = new T.BoxGeometry()
  const cyl = new T.CylinderGeometry(.5, .5, 1, lite ? 8 : 14)
  const cone = new T.CylinderGeometry(.02, .5, 1, 8)
  const ball = new T.SphereGeometry(.5, lite ? 7 : 12, lite ? 5 : 8)
  const cache = new Map(), source = new Set([cube, cyl, cone, ball])
  const glowCols = new Set([pal.rail, pal.accent, pal.glow, pal.rim, 0xffd166, 0x3ef5ff, 0xff5a1f, 0xff2ad4, 0xffe066])

  function assembly() {
    const root = new T.Group()
    function put(g, c, x, y, z, w, h, l, rz = 0, rx = 0, ry = 0) {
      if (!cache.has(c)) {
        const isGlow = glowCols.has(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: isGlow ? .28 : .42,
          metalness: isGlow ? .25 : .42,
          emissive: c,
          emissiveIntensity: isGlow ? 1.25 : 0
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

function sign(a, pal, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(pal.dark, 0, y, z - .45, (width + 2.2) * s, 6.8 * s, .85)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .3)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(pal.rail, 0, y + 3.35 * s * j, z, (width + 2.2) * s, .2, .3)
}

export function themedFog(id) { return PALETTES[id]?.fog ?? 0x101830 }

export function themedWorld(T, lite, c, reduced) {
  const pal = PALETTES[c.id] || PALETTES[14]
  const { assembly, release } = builder(T, lite, pal)
  const group = new T.Group(), pieces = [], anim = []
  const place = (o, x, d, h = 0, range = 0, near = 6) => {
    o.position.set(x, c.ground(d, x) + h, -d)
    group.add(o)
    pieces.push({ o, d, range, near })
    return o
  }

  // 1. 宙吊り橋の3D桁＆発光サイドレール＋大渓谷ビーコン
  for (const b of (c.bridges ?? [])) {
    const len = b.d1 - b.d0, midD = (b.d0 + b.d1) / 2
    if (!b.spans.length) {
      const a = assembly()
      for (const s of [-1, 1]) {
        a.box(pal.accent, s * 10, -2.5, 0, .65, 9, .65)
        a.orb(pal.glow, s * 10, 2.8, 0, 2.0, 2.0, 2.0)
      }
      place(a.bake(), 0, b.d0 + 2, 0, 18)
      continue
    }
    const y0 = c.grade(b.d0), y1 = c.grade(b.d1), midY = c.grade(midD)
    const a = assembly()
    for (const [l0, r0, l1 = l0, r1 = r0] of b.spans) {
      a.beam(pal.base, l0, y0 - midY - .85, len / 2, l1, y1 - midY - .85, -len / 2, .76)
      a.beam(pal.base, r0, y0 - midY - .85, len / 2, r1, y1 - midY - .85, -len / 2, .76)
      a.beam(pal.rail, l0, y0 - midY + .2, len / 2, l1, y1 - midY + .2, -len / 2, .24)
      a.beam(pal.rail, r0, y0 - midY + .2, len / 2, r1, y1 - midY + .2, -len / 2, .24)
      const steps = Math.max(2, Math.round(len / 30))
      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const lx = l0 + (l1 - l0) * t, rx = r0 + (r1 - r0) * t
        const z = len / 2 - t * len, y = c.grade(b.d0 + t * len) - midY
        a.box(pal.dark, (lx + rx) / 2, y - 1.15, z, Math.abs(rx - lx) + .8, .9, 1.1)
      }
    }
    const o = a.bake()
    o.position.set(0, midY, -midD)
    group.add(o)
    pieces.push({ o, d: midD, range: len / 2 + 12, near: len / 2 + 12 })
  }

  // 2. ゲート＆待ち伏せ柱
  const gateRows = new Map()
  for (const b of c.obstacles) {
    const a = assembly()
    const w = b.w * 2, h = b.h, l = b.l * 2
    if (b.type.endsWith('Pillar')) {
      a.box(pal.pillar, 0, h / 2, 0, w, h, l)
      a.box(pal.accent, 0, 2.8, l / 2 + .08, w * .84, .85, .14)
      a.orb(pal.glow, 0, h + 1.6, 0, 3.4, 3.4, 3.4)
    } else {
      a.box(pal.dark, 0, h / 2, 0, w, h, l)
      a.box(b.type.startsWith('finish') ? 0xffd166 : pal.rail, 0, h - .55, 0, w + .35, .8, l + .35)
    }
    place(a.bake(), b.x, b.d, 0, b.w)
    if (!b.type.endsWith('Pillar')) {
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
      a.box(pal.base, cx, topY + 1.1, 0, gw + 2.0, 1.5, 2.4)
      a.box(pal.rail, cx, topY + .35, 1.25, gw, .42, .18)
      for (const s of [-1, 1]) a.box(0x3ef5ff, cx + s * (gw / 2 - .55), 3.4, 1.35, .42, 6.2, .18)
    }
    if (has) place(a.bake(), 0, d, 0, 32)
  }

  // 3. 大渓谷ジャンプ台
  for (const f of c.features) {
    if (f.kind !== 'jump') continue
    const a = assembly()
    a.box(0xe63946, 0, .58, 0, f.w * 2, .62, 7.8, 0, .24)
    a.box(0xffd166, 0, .95, -2.9, f.w * 2 + .24, .34, 1.15)
    for (const s of [-1, 1]) {
      a.box(pal.rail, s * (f.w + .3), 2.4, -2.8, .35, 4.6, .35)
      a.orb(pal.accent, s * (f.w + .3), 5.0, -2.8, 1.3, 1.3, 1.3)
    }
    a.box(pal.accent, 0, 5.1, -2.8, f.w * 2 + .6, .45, .45)
    place(a.bake(), f.x, f.d, 0, 12)
  }

  // 4. 固有テーマの巨大ランドマーク＆頭上演出（高密度＆軽量バッチ化）
  for (let d = 140; d < c.goal - 100; d += 140) {
    const isMajor = (d % 280 === 140)
    for (const s of [-1, 1]) {
      const a = assembly()
      if (pal.landmark === 'volcano') {
        // 噴火する黒曜石の火山尖塔＋溶岩の滝＋下層マグマの海
        a.peak(pal.base, 0, isMajor ? 20 : 14, 0, isMajor ? 18 : 13, isMajor ? 52 : 38, isMajor ? 18 : 13)
        a.orb(pal.glow, 0, isMajor ? 46 : 33, 0, 4.6, 4.6, 4.6)
        a.box(pal.rail, -s * 4.5, 10, 0, 2.4, 34, 2.8) // 溶岩の滝
        if (!lite && isMajor) a.box(0xff3b0a, -s * 22, -28, 0, 38, 1.5, 55)
      } else if (pal.landmark === 'portal') {
        // サイバーネオン巨大ホロタワー＆ゲートリング
        a.box(pal.base, 0, 12, 0, 4.2, isMajor ? 74 : 52, 4.2)
        a.box(pal.rail, 0, 26, 0, 5.6, 2.4, 5.6)
        a.box(pal.accent, 0, 12, 0, 5.4, 1.8, 5.4)
        a.ring(isMajor ? pal.accent : pal.rail, 0, 18, 0, 9.5, .55)
      } else {
        // 銀河鉄道の環付き惑星＆黄金星柱
        a.orb(isMajor ? pal.rim : pal.accent, 0, isMajor ? 26 : 18, 0, isMajor ? 11.5 : 7.5, isMajor ? 11.5 : 7.5, isMajor ? 11.5 : 7.5)
        a.ring(pal.rail, 0, isMajor ? 26 : 18, 0, isMajor ? 9.8 : 6.4, .65)
        a.box(pal.base, 0, -6, 0, 2.4, 42, 2.4)
        a.orb(pal.accent, 0, -24, 0, 4.5, 4.5, 4.5)
      }
      place(a.bake(), s * 40, d, -6, 28)
    }
    if (isMajor) {
      const a = assembly()
      if (pal.landmark === 'portal') {
        a.ring(pal.rail, 0, 12, 0, 34, .85)
        a.ring(pal.accent, 0, 12, 2.2, 32, .45)
      } else if (pal.landmark === 'planet') {
        a.ring(pal.rail, 0, 16, 0, 35, .65)
        for (const x of [-18, 0, 18]) a.orb(pal.glow, x, 31, 0, 2.6, 2.6, 2.6)
      } else {
        a.box(pal.dark, 0, 24, 0, 82, 2.6, 3.0)
        for (const x of [-24, 0, 24]) a.orb(pal.glow, x, 21.5, 0, 3.2, 3.2, 3.2)
      }
      place(a.bake(), 0, d, 0, 40)
    }
  }

  // スタート＆ゴール巨大ゲート
  {
    const a = assembly()
    a.box(pal.base, -14, 7.5, 0, 2.2, 15, 2.2)
    a.box(pal.base, 14, 7.5, 0, 2.2, 15, 2.2)
    a.box(pal.base, 0, 14.5, 0, 30, 2.2, 2.6)
    sign(a, pal, pal.sign, 17.5, 1.4, .88, pal.rail)
    place(a.bake(), 0, 28, 0, 24)
  }
  {
    const a = assembly()
    for (const s of [-1, 1]) {
      a.box(pal.base, s * 9, 10, 0, 3.0, 20, 3.0)
      a.orb(0xffd166, s * 9, 21.5, 0, 4.0, 4.0, 4.0)
    }
    a.box(0xffd166, 0, 19.2, 0, 22, 2.2, 3.0)
    sign(a, pal, 'GOAL', 16.0, 1.7, .95, 0xffd166)
    place(a.bake(), 0, c.goal, 0, 32)
  }

  // 巨大回転リング（中盤ランドマーク）
  {
    const a = assembly()
    a.ring(pal.rail, 0, 0, 0, 30, .95)
    a.ring(pal.accent, 0, 0, 0, 22, .65)
    const wheel = a.bake()
    place(wheel, 0, Math.round(c.goal * .52), 36, 52)
    anim.push(t => { wheel.rotation.z = t * .32 })
  }

  release()
  return {
    group, instances: 0,
    update(v) {
      const far = lite ? 270 : 370
      for (const p of pieces) p.o.visible = p.d + p.range > v.d - p.near && p.d - p.range < v.d + far
      if (!reduced) { const t = v.tick / 120; for (const fn of anim) fn(t) }
    },
    dispose() {}
  }
}

export function themedTraffic(T, c, lite, reduced) {
  const pal = PALETTES[c.id] || PALETTES[14]
  const { assembly, release } = builder(T, lite, pal)
  const node = new T.Group(), rows = []
  const make = {
    fireball() { const a = assembly(); a.orb(0xff3b0a, 0, 2.1, 0, 4.2, 3.6, 3.6); a.orb(0xffd166, 0, 2.1, 0, 2.6, 2.6, 2.6); return a.bake() },
    magmacar() { const a = assembly(); a.box(0x22171b, 0, 1.5, 0, 7.2, 2.1, 2.6); a.box(0xff5a1f, 0, 2.6, 0, 6.4, .9, 2.2); return a.bake() },
    lavadragon() { const a = assembly(); a.box(0x2b1418, 0, 1.8, 0, 13.6, 2.4, 2.8); a.box(0xff5a1f, 0, 2.9, 0, 12.8, .7, 2.9); a.orb(0xffd166, 6.4, 2.2, 0, 2.4, 2.2, 2.2); return a.bake() },
    cyberbike() { const a = assembly(); a.box(0x101830, 0, 1.5, 0, 5.4, 1.6, 2.1); a.ring(0x19f5ff, -2.0, 1.2, 0, 1.0, .2); a.ring(0xff2ad4, 2.0, 1.2, 0, 1.0, .2); return a.bake() },
    laserdrone() { const a = assembly(); a.orb(0xff2ad4, 0, 2.2, 0, 3.4, 2.2, 2.4); a.ring(0x19f5ff, 0, 2.2, 0, 2.4, .22); return a.bake() },
    holotrain() { const a = assembly(); a.box(0x101830, 0, 1.7, 0, 14.0, 2.4, 2.8); a.box(0x19f5ff, 0, 2.6, 0, 13.6, .5, 2.9); a.box(0xff2ad4, 0, 1.3, 1.45, 12.8, .65, .14); return a.bake() },
    comet() { const a = assembly(); a.orb(0x69f0ff, 0, 2.2, 0, 3.6, 3.0, 3.0); a.orb(0xffe066, -1.8, 2.2, 0, 2.6, 1.8, 1.8); return a.bake() },
    ufodisc() { const a = assembly(); a.round(0x242152, 0, 1.9, 0, 7.2, 1.0, 7.2); a.orb(0x69f0ff, 0, 2.6, 0, 3.6, 2.0, 3.6); a.ring(0xffe066, 0, 1.9, 0, 3.6, .18); return a.bake() },
    startrain() { const a = assembly(); a.box(0x17183b, 0, 1.7, 0, 14.4, 2.5, 2.8); a.box(0xffd24c, 0, 2.75, 0, 14.0, .55, 2.9); for (let x = -5; x <= 5; x += 2.5) a.box(0x69f0ff, x, 1.7, 1.45, 1.6, 1.05, .14); return a.bake() }
  }
  const proto = Object.fromEntries([...new Set(c.traffic.map(r => r.type))].map(k => [k, make[k]()]))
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
      const t = v.tick / 120, far = lite ? 250 : 340
      for (const { row, items } of rows) {
        const show = row.d > v.d - 16 && row.d < v.d + far
        const p = row.period, shift = ((row.phase + row.speed * t) % p + p) % p
        const start = shift + Math.floor((-48 - shift) / p) * p
        for (let i = 0; i < items.length; i++) {
          const m = items[i]; m.visible = show
          if (!show) continue
          m.position.x = start + i * p
          if (!reduced && !['lavadragon', 'holotrain', 'startrain'].includes(row.type)) {
            m.position.y = row.base + .32 * Math.sin(t * 4.5 + i)
          }
        }
      }
    },
    dispose() {}
  }
}
