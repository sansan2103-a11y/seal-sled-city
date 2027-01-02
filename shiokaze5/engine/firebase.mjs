// Firebase Authentication（Googleログイン）＋ Cloud Firestore 遅延読込アダプター
// ゲスト未連携ユーザーでは起動時に一切外部CDNを読み込まず、連携時または連携済み端末のみ非同期読込する。

import { CLOUD_FLAG_KEY, CLOUD_REDIRECT_KEY } from './cloud.mjs?v=26';

const FIREBASE_VER = '11.6.0';
const CDN_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_VER}`;

// 公開用 Firebase 設定（セキュリティは Firestore Rules の request.auth.uid == uid で強制）
export const FIREBASE_CONFIG = Object.freeze({
  apiKey: 'AIzaSyBLq8MLwNEuJp89KnZvMcoelB39KY1CCLM',
  authDomain: 'seal-sled-city.firebaseapp.com',
  projectId: 'seal-sled-city',
  storageBucket: 'seal-sled-city.firebasestorage.app',
  messagingSenderId: '238510109053',
  appId: '1:238510109053:web:dfd931ab893563bbf8dc14'
});

let runtimePromise = null;

export function isLinkedHint(storage = globalThis.localStorage) {
  try { return storage.getItem(CLOUD_FLAG_KEY) === '1'; } catch { return false; }
}

export function setLinkedHint(on, storage = globalThis.localStorage) {
  try {
    if (on) storage.setItem(CLOUD_FLAG_KEY, '1');
    else storage.removeItem(CLOUD_FLAG_KEY);
  } catch {}
}

export function hasPendingRedirect(storage = globalThis.localStorage) {
  try { return storage.getItem(CLOUD_REDIRECT_KEY) === '1'; } catch { return false; }
}

export function setPendingRedirect(on, storage = globalThis.localStorage) {
  try {
    if (on) storage.setItem(CLOUD_REDIRECT_KEY, '1');
    else storage.removeItem(CLOUD_REDIRECT_KEY);
  } catch {}
}

export function isStandalonePwa() {
  try {
    return Boolean(globalThis.navigator?.standalone) ||
      Boolean(globalThis.matchMedia?.('(display-mode: standalone)')?.matches);
  } catch { return false; }
}

export async function initFirebase() {
  if (!['https:', 'http:'].includes(globalThis.location?.protocol || '')) {
    throw new Error('ローカルファイル直接起動ではGoogleログインを利用できません。');
  }
  if (!runtimePromise) {
    runtimePromise = (async () => {
      const [appMod, authMod, fsMod] = await Promise.all([
        import(`${CDN_BASE}/firebase-app.js`),
        import(`${CDN_BASE}/firebase-auth.js`),
        import(`${CDN_BASE}/firebase-firestore.js`)
      ]);
      const app = appMod.getApps().length
        ? appMod.getApp()
        : appMod.initializeApp(FIREBASE_CONFIG);
      const auth = authMod.getAuth(app);
      const db = fsMod.getFirestore(app);
      return { app, auth, db, authMod, fsMod };
    })().catch((err) => {
      runtimePromise = null;
      throw err;
    });
  }
  return runtimePromise;
}

export function makeFirebaseClient() {
  return {
    isLinkedHint,
    setLinkedHint,
    hasPendingRedirect,
    setPendingRedirect,
    isStandalonePwa,

    async onAuthChange(cb) {
      const { auth, authMod } = await initFirebase();
      return authMod.onAuthStateChanged(auth, (u) => {
        cb(u ? { uid: u.uid, email: u.email || '', displayName: u.displayName || '' } : null);
      });
    },

    async consumeRedirectResult() {
      if (!hasPendingRedirect()) return null;
      setPendingRedirect(false);
      const { auth, authMod } = await initFirebase();
      const res = await authMod.getRedirectResult(auth);
      if (!res?.user) return null;
      const u = res.user;
      return { uid: u.uid, email: u.email || '', displayName: u.displayName || '' };
    },

    async signInGoogle({ useRedirect = false } = {}) {
      const { auth, authMod } = await initFirebase();
      const provider = new authMod.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      if (useRedirect) {
        setPendingRedirect(true);
        await authMod.signInWithRedirect(auth, provider);
        return { redirected: true };
      }
      try {
        const res = await authMod.signInWithPopup(auth, provider);
        const u = res.user;
        return { user: { uid: u.uid, email: u.email || '', displayName: u.displayName || '' } };
      } catch (err) {
        const code = err?.code || '';
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
          return { cancelled: true };
        }
        if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
          return {
            needsRedirect: true,
            code,
            message: 'ログイン画面のポップアップが開けませんでした。別方式（ページ移動）でログインするか、Safari から開いてお試しください。'
          };
        }
        throw err;
      }
    },

    async signOutGoogle() {
      const { auth, authMod } = await initFirebase();
      await authMod.signOut(auth);
      setLinkedHint(false);
      setPendingRedirect(false);
    },

    async fetchCloudSave(uid) {
      const { db, fsMod } = await initFirebase();
      const ref = fsMod.doc(db, 'users', uid, 'saves', 'shiokaze5');
      const snap = await fsMod.getDoc(ref);
      return snap.exists() ? snap.data() : null;
    },

    async writeCloudSave(uid, payload) {
      const { db, fsMod } = await initFirebase();
      const ref = fsMod.doc(db, 'users', uid, 'saves', 'shiokaze5');
      await fsMod.setDoc(ref, payload);
    }
  };
}
