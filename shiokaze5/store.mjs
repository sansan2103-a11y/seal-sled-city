// 潮風坂 v5（北の雪旅）セーブアダプター＆設定ストア
// 冒険の書3枠は engine/books.mjs（seal_sled_city_north5_book_1〜3）をそのまま使用。
// 既存の通常版・v2・v3・v4セーブは一切書き換えず、ユーザーが明示選択した場合のみ厳密検証付きで空き枠へコピーする。

import { cities, check, readBook, changeBook, unlocked, cost, equipment } from './engine/books.mjs?v=23';
import { blank } from './engine/progress.mjs?v=23';

export { cities, check, readBook, changeBook, unlocked, cost, equipment };

export const BOOK_SLOTS = [1, 2, 3];
export const BOOK_KEY_PREFIX = 'seal_sled_city_north5_book_';
export const PREFS_KEY = 'seal_sled_city_north5_prefs_v1';

export const LEGACY_SOURCES = [
  { key: 'seal_sled_city_shiokaze_trial_v4', label: '試作v4（横浜）', format: 'trial' },
  { key: 'seal_sled_city_shiokaze_trial_v3', label: '試作v3（横浜）', format: 'trial' },
  { key: 'seal_sled_city_shiokaze_trial_v2', label: '試作v2（横浜）', format: 'trial' },
  { key: 'seal_sled_city_save_v1', label: '通常版', format: 'live' }
];

const UPGRADE_KEYS = ['slingshot', 'sled', 'income', 'rocket'];
const isPlainObj = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const isNonNegInt = (v) => Number.isSafeInteger(v) && v >= 0;
const isLevelInt = (v) => Number.isSafeInteger(v) && v >= 1 && v <= 100;

// QA・回帰テスト専用の完全隔離メモリストレージ（実 localStorage には一切触れない）
export function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial).map(([k, v]) => [k, String(v)]));
  return {
    get length() { return map.size; },
    key(i) { return Array.from(map.keys())[i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(String(k), String(v)); },
    removeItem(k) { map.delete(String(k)); },
    clear() { map.clear(); }
  };
}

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

export function defaultPrefs() {
  return {
    sound: true,
    leftHanded: false,
    liteMode: false, // 通常描画を初期設定とする
    calmMode: false,
    charMode: 'bare', // 'adventure' | 'bare'
    showGhost: true,
    cosmeticTier: { sled: null, rocket: null, slingshot: null },
    seenIntroTip: false,
    lastSlot: null,
    uraClears: {}
  };
}

export function loadPrefs(storage = globalThis.localStorage) {
  const base = defaultPrefs();
  try {
    const raw = storage.getItem(PREFS_KEY);
    if (!raw) return base;
    const p = JSON.parse(raw);
    if (!isPlainObj(p)) return base;
    return {
      sound: p.sound !== false,
      leftHanded: Boolean(p.leftHanded),
      liteMode: Boolean(p.liteMode),
      calmMode: Boolean(p.calmMode),
      charMode: p.charMode === 'adventure' ? 'adventure' : 'bare',
      showGhost: p.showGhost !== false,
      cosmeticTier: {
        sled: Number.isInteger(p.cosmeticTier?.sled) ? p.cosmeticTier.sled : null,
        rocket: Number.isInteger(p.cosmeticTier?.rocket) ? p.cosmeticTier.rocket : null,
        slingshot: Number.isInteger(p.cosmeticTier?.slingshot) ? p.cosmeticTier.slingshot : null
      },
      seenIntroTip: Boolean(p.seenIntroTip),
      lastSlot: [1, 2, 3].includes(p.lastSlot) ? p.lastSlot : null,
      uraClears: sanitizeUraClears(p.uraClears)
    };
  } catch {
    return base;
  }
}

export function savePrefs(prefs, storage = globalThis.localStorage) {
  try {
    storage.setItem(PREFS_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}

// 3枠の状態を安全に検査（破損枠は初期化せずエラーとして報告）
export function inspectAllSlots(storage = globalThis.localStorage) {
  return BOOK_SLOTS.map((slot) => {
    try {
      const book = readBook(slot, storage);
      if (book === null) return { slot, status: 'empty', book: null, error: null };
      return { slot, status: 'ok', book, error: null };
    } catch (err) {
      return {
        slot,
        status: 'corrupt',
        book: null,
        error: err?.message || 'このデータの形式を確認できません。上書きは行いません。'
      };
    }
  });
}

// 旧版1件を丸めなしで厳密検証（空・型違い・矛盾・未対応形式は必ず理由付きで拒否）
export function validateLegacyEntry(src, raw) {
  if (raw === null || raw === undefined) return null;
  let obj;
  try {
    obj = JSON.parse(raw);
  } catch {
    return { ok: false, key: src.key, label: src.label, reason: 'JSON形式が破損しています。' };
  }
  if (!isPlainObj(obj) || Object.keys(obj).length === 0) {
    return { ok: false, key: src.key, label: src.label, reason: '空データまたは未対応の形式です。' };
  }

  // 共通の通貨・強化検証（丸め・補完を行わず型と範囲を厳密検査）
  if (!isNonNegInt(obj.coins) || !isNonNegInt(obj.diamonds)) {
    return { ok: false, key: src.key, label: src.label, reason: 'おさかなまたはダイヤの値が不正です。' };
  }
  if (!isPlainObj(obj.upgrades)) {
    return { ok: false, key: src.key, label: src.label, reason: '装備強化データ（upgrades）が欠落または不正です。' };
  }
  const upgrades = {};
  for (const k of UPGRADE_KEYS) {
    if (!Object.hasOwn(obj.upgrades, k) || !isLevelInt(obj.upgrades[k])) {
      return { ok: false, key: src.key, label: src.label, reason: `装備レベル（${k}）が欠落または範囲外（1〜50の整数以外）です。` };
    }
    upgrades[k] = obj.upgrades[k];
  }

  const yokohamaGoal = cities[0].goal; // 800
  const yokohamaMaxBells = cities[0].bells.length; // 6

  if (src.format === 'trial') {
    // v2/v3/v4 試作形式（schema: 1）
    if (obj.schema !== 1) {
      return { ok: false, key: src.key, label: src.label, reason: `未対応の試作バージョン（schema=${String(obj.schema)}）です。` };
    }
    const { best, bestBells, finishes, bestTicks } = obj;
    if (!isNonNegInt(best) || !isNonNegInt(bestBells) || !isNonNegInt(finishes) || !isNonNegInt(bestTicks)) {
      return { ok: false, key: src.key, label: src.label, reason: '走行記録（best / bestBells / finishes / bestTicks）の項目不足または型不正です。' };
    }
    if (best > yokohamaGoal) {
      return { ok: false, key: src.key, label: src.label, reason: `横浜の最高距離（${best}m）がコース上限（${yokohamaGoal}m）を超えています。` };
    }
    if (bestBells > yokohamaMaxBells) {
      return { ok: false, key: src.key, label: src.label, reason: `風鈴数（${bestBells}）が上限（${yokohamaMaxBells}）を超えています。` };
    }
    // 完走整合性：best===800・finishes>0・bestTicks>0 が揃う場合のみ完走。1つでも矛盾があれば拒否。
    const hasClearFlag = finishes > 0;
    const hasClearTime = bestTicks > 0;
    const atGoal = best === yokohamaGoal;
    if (!(hasClearFlag === hasClearTime && hasClearFlag === atGoal)) {
      return {
        ok: false,
        key: src.key,
        label: src.label,
        reason: `記録に矛盾があります（最高距離 ${best}m / 完走 ${finishes}回 / 最速 ${bestTicks}tick が一致しません）。`
      };
    }

    const rec1 = { best, bestBells, finishes, bestTicks };
    return {
      ok: true,
      key: src.key,
      label: src.label,
      summary: { coins: obj.coins, diamonds: obj.diamonds, upgrades, rec1 },
      unlocksHakodate: hasClearFlag,
      transferNote: hasClearFlag
        ? '引き継ぎ：おさかな・ダイヤ・装備4種Lv・横浜完走記録（函館解放済）'
        : '引き継ぎ：おさかな・ダイヤ・装備4種Lv・横浜未完走ベスト距離',
      omittedNote: '引き継げない項目：画質/音量設定・外見カスタム選択・旧版固有の内部リビジョン'
    };
  }

  // 通常版（seal_sled_city_save_v1）：別コース体系のため横浜の完走・函館解放には変換しない
  if (obj.stage !== undefined && (!Number.isSafeInteger(obj.stage) || obj.stage < 1)) {
    return { ok: false, key: src.key, label: src.label, reason: '通常版のステージ番号が不正です。' };
  }
  return {
    ok: true,
    key: src.key,
    label: src.label,
    summary: { coins: obj.coins, diamonds: obj.diamonds, upgrades, rec1: blank() },
    unlocksHakodate: false,
    transferNote: '引き継ぎ：おさかな・ダイヤ・装備4種Lv（横浜は0mから開始）',
    omittedNote: '引き継げない項目：通常版のステージ進行・コース記録・外見カスタム（コース体系が異なるため）'
  };
}

// 既存セーブを読取専用で全検査（正常データ＋異常データの理由を両方返す）
export function inspectLegacySources(storage = globalThis.localStorage) {
  const out = [];
  for (const src of LEGACY_SOURCES) {
    let raw = null;
    try { raw = storage.getItem(src.key); } catch { continue; }
    if (raw === null) continue;
    const result = validateLegacyEntry(src, raw);
    if (result) out.push(result);
  }
  return out;
}

// 後方互換ヘルパー：有効なコピー候補のみ返す
export function detectLegacySources(storage = globalThis.localStorage) {
  return inspectLegacySources(storage).filter((r) => r.ok);
}

// 既存セーブを厳密検証付きで冒険の書データへ変換（不整合・空・型違いは例外送出し元/先を無変更）
export function adaptLegacyToBookData(sourceKey, bookName, storage = globalThis.localStorage) {
  const src = LEGACY_SOURCES.find((s) => s.key === sourceKey);
  if (!src) throw new Error('未対応のコピー元キーです。');
  const raw = storage.getItem(sourceKey);
  if (raw === null) throw new Error('コピー元の既存セーブが見つかりません。');
  const validated = validateLegacyEntry(src, raw);
  if (!validated || !validated.ok) {
    throw new Error(`コピーできません：${validated?.reason || 'データ形式が不正です。'}`);
  }
  const trimmed = String(bookName || '').trim().slice(0, 32);
  if (!trimmed) throw new Error('冒険の書の名前を入力してください。');
  const s = validated.summary;
  const records = Object.fromEntries(cities.map((c) => [c.id, blank()]));
  records[1] = { ...s.rec1 };
  const last = unlocked(2, records) ? 2 : 1;
  return check({
    version: 1,
    name: trimmed,
    generation: 'import-' + Date.now().toString(36),
    revision: 0,
    updated: Date.now(),
    last,
    coins: s.coins,
    diamonds: s.diamonds,
    upgrades: { ...s.upgrades },
    records
  });
}

// バックアップJSON文字列を安全に検証（復元前プレビュー用）
export function parseBookBackup(text) {
  try {
    const raw = JSON.parse(String(text || '').trim());
    const validated = check(raw);
    return { ok: true, data: validated };
  } catch (err) {
    return { ok: false, error: err?.message || 'バックアップJSONの形式が正しくありません。' };
  }
}

export function exportBookJson(book) {
  return JSON.stringify(check(book), null, 2);
}
