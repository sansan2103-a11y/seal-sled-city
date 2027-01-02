// Googleクラウド保存の純粋ロジック（スナップショット作成・厳密検証・同期状態判定・安全復元）
// ネットワークやFirebase SDKへ依存しないため、Node単体テストでも完全に検証可能。

import { partnerOf } from '../look/companions.mjs?v=24';
import {
  cities, check,
  BOOK_SLOTS, BOOK_KEY_PREFIX, PREFS_KEY,
  defaultPrefs, loadPrefs, savePrefs, inspectAllSlots
} from '../store.mjs?v=28';

export const CLOUD_SCHEMA = 1;
export const CLOUD_FLAG_KEY = 'seal_sled_city_cloud_linked_v1';
export const CLOUD_REDIRECT_KEY = 'seal_sled_city_cloud_redirect_v1';
export const CLOUD_BACKUP_KEY = 'seal_sled_city_north5_beforeCloudRestore_v1';
const PARTNER_KEY_PREFIX = 'seal_sled_city_north5_partner_v1_';

const isPlainObj = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const slotKey = (slot) => String(slot);

function sanitizeUraClears(raw) {
  const out = {};
  if (!isPlainObj(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    const id = Number(k);
    if (!Number.isInteger(id) || id < 1 || id > 200 || !isPlainObj(v)) continue;
    const clears = Number.isSafeInteger(v.clears) && v.clears > 0 ? v.clears : 0;
    const bestTicks = Number.isSafeInteger(v.bestTicks) && v.bestTicks > 0 ? v.bestTicks : 0;
    if (clears > 0 && bestTicks > 0) out[String(id)] = { clears, bestTicks };
  }
  return out;
}

function sanitizePrefs(raw) {
  const base = defaultPrefs();
  if (!isPlainObj(raw)) return base;
  return {
    sound: raw.sound !== false,
    leftHanded: Boolean(raw.leftHanded),
    liteMode: Boolean(raw.liteMode),
    calmMode: Boolean(raw.calmMode),
    charMode: raw.charMode === 'adventure' ? 'adventure' : 'bare',
    showGhost: raw.showGhost !== false,
    cosmeticTier: {
      sled: Number.isInteger(raw.cosmeticTier?.sled) ? raw.cosmeticTier.sled : null,
      rocket: Number.isInteger(raw.cosmeticTier?.rocket) ? raw.cosmeticTier.rocket : null,
      slingshot: Number.isInteger(raw.cosmeticTier?.slingshot) ? raw.cosmeticTier.slingshot : null
    },
    seenIntroTip: Boolean(raw.seenIntroTip),
    lastSlot: [1, 2, 3].includes(raw.lastSlot) ? raw.lastSlot : null,
    uraClears: sanitizeUraClears(raw.uraClears)
  };
}

export function detectDeviceLabel(ua = globalThis.navigator?.userAgent || '') {
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Android/i.test(ua)) return 'Android';
  if (/Mac/i.test(ua)) return 'Mac';
  if (/Windows/i.test(ua)) return 'Windows';
  return 'Web';
}

// 端末の冒険の書1〜3・相棒・設定を検証済みスナップショット化
export function captureLocalSnapshot(storage = globalThis.localStorage, opts = {}) {
  const inspected = inspectAllSlots(storage);
  const corrupt = inspected.find((s) => s.status === 'corrupt');
  if (corrupt) {
    throw new Error(`冒険の書 ${corrupt.slot} の形式を確認できないため同期を保留しました（データは保護されています）。`);
  }
  const books = {};
  const partners = {};
  let latest = 0;
  for (const s of inspected) {
    const k = slotKey(s.slot);
    if (s.status === 'ok' && s.book) {
      books[k] = s.book;
      partners[k] = partnerOf(s.slot, s.book, storage);
      if (s.book.updated > latest) latest = s.book.updated;
    } else {
      books[k] = null;
      partners[k] = null;
    }
  }
  const prefs = loadPrefs(storage);
  const now = Number.isSafeInteger(opts.now) ? opts.now : Date.now();
  return {
    schema: CLOUD_SCHEMA,
    updatedAt: latest > 0 ? latest : now,
    syncedAt: now,
    device: typeof opts.device === 'string' && opts.device ? opts.device.slice(0, 24) : detectDeviceLabel(),
    books,
    partners,
    prefs
  };
}

// クラウドから取得したデータを既存 books.mjs の check() で厳密検証
export function validateCloudSnapshot(raw) {
  if (!isPlainObj(raw)) throw new Error('クラウド保存データの形式を確認できません。');
  if (raw.schema !== CLOUD_SCHEMA) {
    throw new Error(`未対応のクラウド保存形式（schema=${String(raw.schema)}）です。ゲームを最新版へ更新してください。`);
  }
  if (!isPlainObj(raw.books)) throw new Error('クラウドの冒険の書データが見つかりません。');
  const books = {};
  const partners = {};
  let latest = 0;
  for (const slot of BOOK_SLOTS) {
    const k = slotKey(slot);
    const entry = raw.books[k] ?? null;
    if (entry === null) {
      books[k] = null;
      partners[k] = null;
    } else {
      const checked = check(entry);
      books[k] = checked;
      const p = raw.partners?.[k];
      partners[k] = p === 'pup' ? 'pup' : 'smile';
      if (checked.updated > latest) latest = checked.updated;
    }
  }
  const updatedAt = Number.isSafeInteger(raw.updatedAt) && raw.updatedAt >= 0 ? raw.updatedAt : latest;
  const syncedAt = Number.isSafeInteger(raw.syncedAt) && raw.syncedAt >= 0 ? raw.syncedAt : updatedAt;
  const device = typeof raw.device === 'string' ? raw.device.slice(0, 24) : '';
  return {
    schema: CLOUD_SCHEMA,
    updatedAt: Math.max(updatedAt, latest),
    syncedAt,
    device,
    books,
    partners,
    prefs: sanitizePrefs(raw.prefs)
  };
}

export function countBooks(snap) {
  if (!snap?.books) return 0;
  return BOOK_SLOTS.filter((slot) => Boolean(snap.books[slotKey(slot)])).length;
}

export function summarizeSnapshot(snap) {
  const slots = [];
  let totalCoins = 0;
  let totalDiamonds = 0;
  let latestUpdated = snap?.updatedAt || 0;
  for (const slot of BOOK_SLOTS) {
    const k = slotKey(slot);
    const b = snap?.books?.[k] || null;
    if (!b) continue;
    totalCoins += b.coins;
    totalDiamonds += b.diamonds;
    if (b.updated > latestUpdated) latestUpdated = b.updated;
    let cleared = 0;
    let maxTitle = cities[0].title;
    for (const c of cities) {
      const r = b.records[c.id];
      if (r?.finishes > 0) {
        cleared = c.id;
        maxTitle = c.title;
      }
    }
    const lastCity = cities.find((c) => c.id === b.last) || cities[0];
    slots.push({
      slot,
      name: b.name,
      coins: b.coins,
      diamonds: b.diamonds,
      cleared,
      maxTitle: cleared > 0 ? `${maxTitle}完走` : `${lastCity.title} ${b.records[lastCity.id]?.best || 0}m`,
      updated: b.updated,
      partner: snap.partners?.[k] === 'pup' ? 'ふわふわ' : 'にっこり',
      upgrades: b.upgrades
    });
  }
  return {
    count: slots.length,
    slots,
    totalCoins,
    totalDiamonds,
    latestUpdated,
    syncedAt: snap?.syncedAt || latestUpdated,
    device: snap?.device || ''
  };
}

// 端末とクラウドの差分を安全に分類（異なる書世代や分岐があれば必ず 'conflict' として手動選択させる）
export function classifySync(localSnap, cloudSnap) {
  const localCount = countBooks(localSnap);
  const cloudCount = countBooks(cloudSnap);
  if (localCount === 0 && cloudCount === 0) return 'empty_both';
  if (localCount > 0 && cloudCount === 0) return 'upload_initial';
  if (localCount === 0 && cloudCount > 0) return 'download_initial';

  let localNewer = false;
  let cloudNewer = false;
  for (const slot of BOOK_SLOTS) {
    const k = slotKey(slot);
    const lb = localSnap.books[k];
    const cb = cloudSnap.books[k];
    const lp = localSnap.partners?.[k] ?? null;
    const cp = cloudSnap.partners?.[k] ?? null;

    if (!lb && !cb) continue;
    if (lb && !cb) { localNewer = true; continue; }
    if (!lb && cb) { cloudNewer = true; continue; }

    // 同じ枠に別世代（別々に作られた冒険の書）がある場合は必ず競合確認
    if (lb.generation !== cb.generation) return 'conflict';

    if (lb.revision > cb.revision) {
      localNewer = true;
    } else if (cb.revision > lb.revision) {
      cloudNewer = true;
    } else if (lp !== cp) {
      // 同じ revision で相棒だけ違う場合は更新時刻の新しい側を優先（同値ならローカル）
      if ((cloudSnap.syncedAt || 0) > (localSnap.syncedAt || 0) && (cloudSnap.updatedAt || 0) >= (localSnap.updatedAt || 0)) {
        cloudNewer = true;
      } else {
        localNewer = true;
      }
    }
  }

  if (localNewer && cloudNewer) return 'conflict';
  if (localNewer) return 'local_ahead';
  if (cloudNewer) return 'cloud_ahead';
  return 'same';
}

// クラウドのスナップショットを安全にローカルへ適用（直前の端末データはバックアップ退避）
export function applyCloudSnapshot(rawCloudSnap, storage = globalThis.localStorage, opts = {}) {
  const cloudSnap = validateCloudSnapshot(rawCloudSnap);
  // 復元前に現在の端末の生データを退避（破損データも含め絶対に消さない）
  const backup = { savedAt: Number.isSafeInteger(opts.now) ? opts.now : Date.now(), rawBooks: {}, rawPartners: {}, rawPrefs: storage.getItem(PREFS_KEY) };
  let hasLocalData = false;
  for (const slot of BOOK_SLOTS) {
    const bk = BOOK_KEY_PREFIX + slot;
    const pk = PARTNER_KEY_PREFIX + slot;
    const bv = storage.getItem(bk);
    const pv = storage.getItem(pk);
    if (bv !== null) { backup.rawBooks[slotKey(slot)] = bv; hasLocalData = true; }
    if (pv !== null) backup.rawPartners[slotKey(slot)] = pv;
  }
  if (hasLocalData) {
    try { storage.setItem(CLOUD_BACKUP_KEY, JSON.stringify(backup)); } catch {}
  }

  const restoredSlots = [];
  for (const slot of BOOK_SLOTS) {
    const k = slotKey(slot);
    const bk = BOOK_KEY_PREFIX + slot;
    const pk = PARTNER_KEY_PREFIX + slot;
    const book = cloudSnap.books[k];
    if (book) {
      storage.setItem(bk, JSON.stringify(book));
      const partnerId = cloudSnap.partners[k] === 'pup' ? 'pup' : 'smile';
      storage.setItem(pk, JSON.stringify({ generation: book.generation, id: partnerId }));
      restoredSlots.push(slot);
    } else {
      storage.removeItem(bk);
      storage.removeItem(pk);
    }
  }

  const currentPrefs = loadPrefs(storage);
  const nextLast = restoredSlots.includes(cloudSnap.prefs.lastSlot)
    ? cloudSnap.prefs.lastSlot
    : (restoredSlots[0] ?? null);
  const mergedPrefs = {
    ...currentPrefs,
    ...cloudSnap.prefs,
    lastSlot: nextLast
  };
  savePrefs(mergedPrefs, storage);
  return { restoredSlots, activeSlot: nextLast, prefs: mergedPrefs };
}
