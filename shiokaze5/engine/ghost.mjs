// 自己ベスト・ゴーストアザラシの軽量録画・保存・補間再生（独立ストレージ・容量超過時は静かに無視）
export const GHOST_KEY = 'seal_sled_city_north5_ghosts_v1'
const STEP_TICKS = 10 // 12Hz sampling (120Hz / 10)
const MAX_SAMPLES = 1500 // max 125 seconds

function readStore(storage = globalThis.localStorage) {
  try {
    const raw = storage.getItem(GHOST_KEY)
    const obj = raw ? JSON.parse(raw) : {}
    return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {}
  } catch { return {} }
}

function writeStore(obj, storage = globalThis.localStorage) {
  try {
    storage.setItem(GHOST_KEY, JSON.stringify(obj))
    return true
  } catch {
    // 容量超過時は古い未完走ゴーストを間引いて再試行、ダメなら静かに諦めて本編セーブを守る
    try {
      const trimmed = {}
      const entries = Object.entries(obj).sort((a, b) => (b[1]?.updated || 0) - (a[1]?.updated || 0)).slice(0, 12)
      for (const [k, v] of entries) trimmed[k] = v
      storage.setItem(GHOST_KEY, JSON.stringify(trimmed))
      return true
    } catch { return false }
  }
}

export function ghostKey(slot, stageId, ura = false) {
  if(Number(stageId)>=1&&Number(stageId)<=11)return `${slot}_${stageId}_${ura?"u":"n"}_dawn1`
  if([13,14,15,16,17,18,20].includes(Number(stageId)))return `${slot}_${stageId}_${ura?'u':'n'}_voyage1`
  if(Number(stageId)===19)return `${slot}_19_${ura?'u':'n'}_tsukimi1`
  return `${slot}_${stageId}_${ura ? 'u' : 'n'}`+(Number(stageId)===12?'_sushimaru1':'')
}

export function loadGhost(slot, stageId, ura = false, storage = globalThis.localStorage) {
  const rec = readStore(storage)[ghostKey(slot, stageId, ura)]
  if (!rec || !Array.isArray(rec.pts) || rec.pts.length < 6) return null
  return rec
}

export function createRecorder() {
  const pts = []
  let lastBucket = -1
  return {
    record(r) {
      const bucket = Math.floor(r.tick / STEP_TICKS)
      if (bucket <= lastBucket || pts.length >= MAX_SAMPLES * 3) return
      lastBucket = bucket
      pts.push(Math.round(r.d * 10), Math.round(r.x * 10), Math.round(r.y * 10))
    },
    finish(r) {
      const d10 = Math.round(r.d * 10), x10 = Math.round(r.x * 10), y10 = Math.round(r.y * 10)
      if (pts.length < 3 || pts[pts.length - 3] !== d10) pts.push(d10, x10, y10)
      return {
        goal: r.status === 'goal',
        d: Math.round(r.d),
        ticks: Math.round(r.tick),
        step: STEP_TICKS,
        updated: Date.now(),
        pts
      }
    }
  }
}

export function isBetterGhost(next, prev) {
  if (!next || next.pts.length < 6 || next.d < 30) return false
  if (!prev) return true
  if (next.goal && !prev.goal) return true
  if (next.goal && prev.goal) return next.ticks < prev.ticks
  if (!next.goal && !prev.goal) return next.d > prev.d
  return false
}

export function saveBestGhost(slot, stageId, ura, next, storage = globalThis.localStorage) {
  if (!slot || !stageId) return false
  const all = readStore(storage)
  const k = ghostKey(slot, stageId, ura)
  if (!isBetterGhost(next, all[k])) return false
  all[k] = next
  return writeStore(all, storage)
}

export function sampleGhost(ghost, tick) {
  if (!ghost || !ghost.pts?.length) return null
  const step = ghost.step || STEP_TICKS
  const count = Math.floor(ghost.pts.length / 3)
  if (count < 2) return null
  const idxF = Math.max(0, tick / step)
  const i0 = Math.min(count - 1, Math.floor(idxF))
  const i1 = Math.min(count - 1, i0 + 1)
  const a = idxF - i0
  const p = ghost.pts
  const d0 = p[i0 * 3] / 10, x0 = p[i0 * 3 + 1] / 10, y0 = p[i0 * 3 + 2] / 10
  const d1 = p[i1 * 3] / 10, x1 = p[i1 * 3 + 1] / 10, y1 = p[i1 * 3 + 2] / 10
  return {
    d: d0 + (d1 - d0) * a,
    x: x0 + (x1 - x0) * a,
    y: y0 + (y1 - y0) * a,
    dx: (x1 - x0) / (step / 120),
    done: tick >= ghost.ticks
  }
}
