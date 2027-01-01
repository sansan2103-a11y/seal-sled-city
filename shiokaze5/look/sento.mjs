// Stage 19「あべこべ大銭湯・スライダー」専用3Dワールド＆昭和銭湯ギミックビルダー
// 富士山のペンキ絵・のれんアーチ・洗い場カラン＆鏡・木製ロッカー・対向ケロリン桶＆檜風呂桶・巨大アヒル・石けん・タオル台車
import { combine } from './batch.mjs'

const tileAqua = 0x62cbe0, tileWhite = 0xf4fafc, hinoki = 0xd8a160, darkWood = 0x7c4c23,
  kerorinYel = 0xffd21f, kerorinRed = 0xd92b2b, duckYel = 0xffe033, beakOrg = 0xff7b1c,
  soapPink = 0xff9ec4, norenBlue = 0x1d4e89, norenRed = 0xc82e36, chrome = 0xd5e1ea,
  fujiBlue = 0x2665b8, fujiSnow = 0xffffff, steamWhite = 0xf8feff, gold = 0xffcf40,
  cyan = 0x42f0ff, darkEye = 0x1b2430, lampWarm = 0xfff2c6, towelMint = 0x52c7a5

function builder(T, lite) {
  const cube = new T.BoxGeometry()
  const cyl = new T.CylinderGeometry(.5, .5, 1, lite ? 8 : 14)
  const cone = new T.CylinderGeometry(.08, .5, 1, lite ? 8 : 14)
  const ball = new T.SphereGeometry(.5, lite ? 8 : 14, lite ? 6 : 10)
  const cache = new Map(), source = new Set([cube, cyl, cone, ball])
  const glows = new Set([lampWarm, cyan, gold, steamWhite])

  function assembly() {
    const root = new T.Group()
    function put(g, c, x, y, z, w, h, l, rz = 0, rx = 0, ry = 0) {
      if (!cache.has(c)) {
        const isGlow = glows.has(c)
        cache.set(c, new T.MeshStandardMaterial({
          color: c,
          roughness: [hinoki, darkWood, norenBlue, norenRed].includes(c) ? .62 : .30,
          metalness: c === chrome ? .65 : .06,
          emissive: c,
          emissiveIntensity: c === lampWarm ? 1.45 : c === cyan ? 1.45 : c === steamWhite ? .35 : isGlow ? .65 : 0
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
  Y: '101101010010010', U: '101101101101111', S: '111100111001111',
  P: '111101111100100', A: '010101111101101', G: '111100101101111',
  O: '111101101101111', L: '100100100100111', F: '111100110100100',
  J: '001001001101111', I: '111010010010111'
}
function sign(a, str, y, z, s, c) {
  const width = Array.from(str).reduce((n, ch) => n + glyphs[ch].length / 5 + 1, 0) - 1
  let x = -width / 2 + .5
  a.box(norenBlue, 0, y, z - .45, (width + 2.4) * s, 6.8 * s, .85)
  for (const ch of str) {
    const g = glyphs[ch], w = g.length / 5
    for (let i = 0; i < g.length; i++) {
      if (g[i] === '1') a.box(c, (x + i % w) * s, y + (2 - Math.floor(i / w)) * s, z, .88 * s, .88 * s, .3)
    }
    x += w + 1
  }
  for (const j of [-1, 1]) a.box(hinoki, 0, y + 3.35 * s * j, z, (width + 2.4) * s, .28, .35)
}

export function sentoWorld(T, lite, c) {
  const { assembly, release } = builder(T, lite)
  const group = new T.Group(), pieces = []
  const place = (o, x, d, h = 0, range = 0, near = 8) => {
    o.position.set(x, c.ground(d, x) + h, -d)
    group.add(o)
    pieces.push({ o, d, range, near })
    return o
  }

  // 1. 銭湯の浴槽フチ手すり＆深湯船の湯気ビーコン
  for (const b of (c.bridges ?? [])) {
    const len = b.d1 - b.d0, midD = (b.d0 + b.d1) / 2
    if (!b.spans.length) {
      const a = assembly()
      for (const s of [-1, 1]) {
        a.box(hinoki, s * 12, -2.5, 0, .85, 9, .85)
        a.orb(steamWhite, s * 12, 2.8, 0, 2.6, 2.2, 2.6)
      }
      // 深湯船の青いお湯面＋ぷかぷか湯気！
      a.box(tileAqua, 0, -5.5, -14, 54, .8, 28)
      place(a.bake(), 0, b.d0 + 2, 0, 20)
      continue
    }
    const y0 = c.grade(b.d0), y1 = c.grade(b.d1), midY = c.grade(midD)
    const a = assembly()
    for (const [l0, r0, l1 = l0, r1 = r0] of b.spans) {
      a.beam(tileWhite, l0, y0 - midY + .55, len / 2, l1, y1 - midY + .55, -len / 2, .85)
      a.beam(tileWhite, r0, y0 - midY + .55, len / 2, r1, y1 - midY + .55, -len / 2, .85)
      a.beam(tileAqua, l0, y0 - midY + 1.0, len / 2, l1, y1 - midY + 1.0, -len / 2, .24)
      a.beam(tileAqua, r0, y0 - midY + 1.0, len / 2, r1, y1 - midY + 1.0, -len / 2, .24)
    }
    const o = a.bake()
    o.position.set(0, midY, -midD)
    group.add(o)
    pieces.push({ o, d: midD, range: len / 2 + 14, near: len / 2 + 14 })
  }

  // 2. 洗い場カラン壁・木製ロッカー柱・のれんゲート
  const gateRows = new Map()
  for (const b of c.obstacles) {
    const a = assembly()
    const w = b.w * 2, h = b.h, l = b.l * 2
    if (b.type === 'faucetWall') {
      // 昭和銭湯のタイル洗い場（鏡・赤青カラン蛇口・黄色い風呂イス＆ケロリン桶！）
      a.box(tileWhite, 0, h / 2, 0, w, h, l * .65)
      a.box(tileAqua, 0, .9, l * .36, w, 1.4, .55)
      const stations = Math.max(2, Math.round(w / 3.4))
      for (let i = 0; i < stations; i++) {
        const sx = -w / 2 + (i + .5) * (w / stations)
        a.box(chrome, sx, 2.9, l * .36, 1.5, 2.1, .16) // 洗い場ミラー
        a.box(kerorinRed, sx - .45, 1.65, l * .48, .3, .3, .35) // お湯カラン
        a.box(norenBlue, sx + .45, 1.65, l * .48, .3, .3, .35) // 水カラン
        a.box(kerorinYel, sx, .42, l * .75, 1.2, .85, .95) // 黄色い風呂イス
      }
    } else if (b.type === 'lockerPillar') {
      // 脱衣所の木製ロッカー柱（格子扉＆番号札！）
      a.box(hinoki, 0, h / 2, 0, w, h, l)
      a.box(darkWood, 0, h / 2, l / 2 + .08, w * .92, h * .88, .15)
      for (let r = 0; r < 3; r++) {
        a.box(hinoki, 0, 1.1 + r * 1.35, l / 2 + .18, w * .76, 1.0, .1)
        a.box(gold, w * .28, 1.1 + r * 1.35, l / 2 + .24, .35, .35, .08)
      }
    } else {
      a.box(hinoki, 0, h / 2, 0, w, h, l)
      a.box(b.type === 'finishSento' ? gold : norenBlue, 0, h - .6, 0, w + .35, .9, l + .35)
    }
    place(a.bake(), b.x, b.d, 0, b.w)
    if (!['faucetWall', 'lockerPillar'].includes(b.type)) {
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
      a.box(darkWood, cx, topY + 1.1, 0, gw + 2.0, 1.5, 2.4)
      // 青と赤の「ゆ」のれん垂れ幕！
      const col = (d % 2 === 0) ? norenBlue : norenRed
      for (let x = x0 + 1.8; x < x1 - 1.4; x += 3.0) {
        a.box(col, x, topY - .9, 1.15, 2.3, 2.8, .22)
        a.box(tileWhite, x, topY - .9, 1.32, 1.2, 1.1, .1)
      }
      for (const s of [-1, 1]) a.box(cyan, cx + s * (gw / 2 - .5), 3.4, 1.35, .42, 6.2, .18)
    }
    if (has) place(a.bake(), 0, d, 0, 34)
  }

  // 3. 檜すのこジャンプ台
  for (const f of c.features) {
    if (f.kind !== 'jump') continue
    const a = assembly()
    a.box(hinoki, 0, .58, 0, f.w * 2, .62, 7.8, 0, .24)
    a.box(kerorinYel, 0, .95, -2.9, f.w * 2 + .24, .34, 1.15)
    for (const s of [-1, 1]) {
      a.box(norenRed, s * (f.w + .3), 2.4, -2.8, .38, 4.6, .38)
      a.orb(lampWarm, s * (f.w + .3), 5.0, -2.8, 1.4, 1.4, 1.4)
    }
    a.box(gold, 0, 5.1, -2.8, f.w * 2 + .6, .45, .45)
    place(a.bake(), f.x, f.d, 0, 12)
  }

  // 4. 沿道のタイル銭湯壁・木造屋根梁・丸い湯気ランプ・巨大な富士山のペンキ絵！
  for (let d = 88; d < c.goal - 90; d += 88) {
    for (const s of [-1, 1]) {
      const a = assembly()
      a.box(tileWhite, 0, 10, 0, 4.0, 24, 42)
      a.box(tileAqua, -s * 2.1, 4.5, 0, .35, 9.0, 40)
      a.box(hinoki, -s * 2.1, 15.5, 0, .4, 1.2, 41)
      // 洗い場カラン列
      for (const z of [-12, 0, 12]) {
        a.box(chrome, -s * 2.25, 4.8, z, .22, 2.8, 2.2)
        a.orb(lampWarm, -s * 2.5, 19.2, z, 2.0, 2.0, 2.0)
      }
      place(a.bake(), s * 36.5, d, -2, 26)
    }
    // 頭上の銭湯木造梁＆のれんアーチ
    if (d % 176 === 88) {
      const a = assembly()
      a.box(darkWood, 0, 23.0, 0, 74, 1.5, 2.0)
      for (const x of [-18, 0, 18]) a.orb(lampWarm, x, 20.6, 0, 2.4, 2.4, 2.4)
      for (let x = -28; x <= 28; x += 8) {
        a.box(x < 0 ? norenBlue : norenRed, x, 20.8, 1.1, 4.2, 2.6, .2)
        a.box(tileWhite, x, 20.8, 1.25, 1.8, 1.1, .1)
      }
      place(a.bake(), 0, d, 0, 38)
    }
  }

  // 象徴的な「富士山のペンキ絵」巨大モニュメント（中盤＆ゴール奥！）
  for (const fd of [1620, c.goal + 24]) {
    const a = assembly()
    a.box(tileAqua, 0, 28, 0, 76, 36, 2.5)
    a.peak(fujiBlue, 0, 26, 1.8, 52, 26, 3.0) // 富士山本体
    a.peak(fujiSnow, 0, 34.5, 2.1, 20, 9.5, 3.2) // 雪化粧の山頂
    a.orb(kerorinRed, 22, 39, 2.2, 7.5, 7.5, 1.6) // 朝日！
    a.orb(steamWhite, -20, 34, 2.2, 13, 4.2, 1.6)
    a.orb(steamWhite, 14, 30, 2.2, 11, 3.6, 1.6)
    place(a.bake(), 0, fd, 0, 52)
  }

  for (const [d, txt] of [[28, 'SPA'], [1250, 'FUJI']]) {
    const a = assembly()
    a.box(darkWood, -16, 7.5, 0, 2.0, 15, 2.0)
    a.box(darkWood, 16, 7.5, 0, 2.0, 15, 2.0)
    a.box(hinoki, 0, 14.5, 0, 34, 2.0, 2.4)
    sign(a, txt, 17.5, 1.35, .9, kerorinYel)
    place(a.bake(), 0, d, 0, 26)
  }
  {
    const a = assembly()
    for (const s of [-1, 1]) {
      a.box(norenRed, s * 10, 10, 0, 3.0, 20, 3.0)
      a.orb(gold, s * 10, 21.5, 0, 3.8, 3.8, 3.8)
    }
    a.box(norenBlue, 0, 19.2, 0, 24, 2.6, 3.0)
    sign(a, 'GOAL', 16.0, 1.7, .95, kerorinYel)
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

export function sentoTraffic(T, c, lite, reduced) {
  const { assembly, release } = builder(T, lite)
  const node = new T.Group(), crossRows = [], oncomingRows = []

  const makeOncoming = {
    kerorin() {
      // 昭和銭湯の王道・黄色い巨大ケロリン桶（赤いロゴ帯＆泡付き！）
      const a = assembly()
      a.round(kerorinYel, 0, .95, 0, 3.8, 1.7, 3.8)
      a.round(kerorinRed, 0, 1.0, 0, 3.92, .42, 3.92)
      a.round(tileAqua, 0, 1.72, 0, 3.2, .18, 3.2) // 中のお湯
      a.orb(steamWhite, -.7, 2.0, .5, 1.1, .7, 1.1)
      a.orb(steamWhite, .6, 2.05, -.4, .9, .65, .9)
      return a.bake()
    },
    hinokibath() {
      // 湯気が立つ巨大檜の丸風呂桶（金属タガ付き！）
      const a = assembly()
      a.round(hinoki, 0, 1.35, 0, 4.4, 2.6, 4.4)
      a.round(gold, 0, .7, 0, 4.55, .24, 4.55)
      a.round(gold, 0, 2.05, 0, 4.55, .24, 4.55)
      a.round(tileAqua, 0, 2.58, 0, 3.85, .18, 3.85)
      a.orb(duckYel, .5, 2.95, .6, 1.0, .9, 1.0) // 桶に浮かぶミニアヒル
      a.orb(steamWhite, -.8, 3.1, -.4, 1.4, 1.0, 1.4)
      return a.bake()
    }
  }

  const makeCross = {
    rubberduck() {
      // 巨大ラバーダック（オレンジのくちばし＆つぶらな瞳！）
      const a = assembly()
      a.orb(duckYel, 0, 1.45, 0, 5.2, 2.6, 3.2) // 胴体
      a.orb(duckYel, 1.6, 2.75, 0, 2.4, 2.3, 2.2) // 頭
      a.box(beakOrg, 2.95, 2.6, 0, 1.25, .48, 1.1) // くちばし
      a.orb(darkEye, 2.2, 3.05, .85, .4, .4, .4)
      a.orb(darkEye, 2.2, 3.05, -.85, .4, .4, .4)
      a.orb(duckYel, -2.4, 2.15, 0, 1.4, 1.1, 1.2) // しっぽ
      return a.bake()
    },
    soapbar() {
      // ピンクの巨大つるつる石けん（泡モコモコ付き！）
      const a = assembly()
      a.box(soapPink, 0, 1.0, 0, 5.2, 1.65, 2.6)
      a.box(tileWhite, 0, 1.88, 0, 3.4, .22, 1.4)
      a.orb(steamWhite, -1.9, 1.85, .8, 1.3, 1.1, 1.3)
      a.orb(steamWhite, 1.8, 1.75, -.7, 1.2, 1.0, 1.2)
      return a.bake()
    },
    towelcart() {
      // 銭湯の大型タオル回収ワゴン（カラフルタオル山積み！）
      const a = assembly()
      a.box(chrome, 0, .55, 0, 13.0, .4, 2.5)
      a.box(hinoki, 0, 1.25, 0, 12.6, 1.1, 2.3)
      const cols = [tileWhite, towelMint, soapPink, kerorinYel, tileAqua]
      for (let i = 0; i < 5; i++) {
        a.box(cols[i], -4.8 + i * 2.4, 2.25, 0, 2.0, 1.25, 2.0)
      }
      a.box(norenRed, 6.4, 1.6, 0, .3, 2.2, 2.4)
      return a.bake()
    }
  }

  const oProtos = { kerorin: makeOncoming.kerorin(), hinokibath: makeOncoming.hinokibath() }
  const cProtos = { rubberduck: makeCross.rubberduck(), soapbar: makeCross.soapbar(), towelcart: makeCross.towelcart() }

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
          if (!reduced) m.rotation.y = t * (lane.type === 'kerorin' ? 2.4 : -1.1)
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
          if (!reduced && row.type === 'rubberduck') {
            m.position.y = row.base + Math.abs(Math.sin(t * 4.2 + i)) * .45
            m.rotation.z = Math.sin(t * 4.2 + i) * .08
          }
        }
      }
    },
    dispose() {}
  }
}
