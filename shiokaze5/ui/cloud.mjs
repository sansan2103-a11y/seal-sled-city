// Googleクラウド保存 UI＆同期コントローラ
// ・ゲストプレイ維持（未連携時は外部通信ゼロ）
// ・あとからGoogle連携（初回はローカルを自動アップロード、機種変更や競合時は上書き前に必ず確認）
// ・連携後は冒険の書・相棒・設定の変更を裏側で自動バックアップ

import {
  captureLocalSnapshot, validateCloudSnapshot, summarizeSnapshot,
  classifySync, applyCloudSnapshot
} from '../engine/cloud.mjs?v=24';
import { makeFirebaseClient } from '../engine/firebase.mjs?v=24';

function fmtTime(ms) {
  if (!ms) return '—';
  try {
    const d = new Date(ms);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch { return '—'; }
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function googleIconSvg() {
  return `<svg width="14" height="14" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
}

function renderSummarySide(title, cls, snap) {
  const sum = summarizeSnapshot(snap);
  const lines = sum.slots.length
    ? sum.slots.map((s) => `<div class="sk5-cloud-slot-line">書${s.slot}「${esc(s.name)}」・${esc(s.maxTitle)}・🐟${s.coins.toLocaleString('ja-JP')} / 💎${s.diamonds}（${esc(s.partner)}）</div>`).join('')
    : '<div class="sk5-cloud-slot-line">（冒険の書なし）</div>';
  const dev = sum.device ? ` ・ ${esc(sum.device)}` : '';
  return `<div class="sk5-cloud-side ${cls}">
    <div class="sk5-cloud-side-head">
      <span>${title}</span>
      <span class="sk5-cloud-side-time">${fmtTime(sum.latestUpdated)}${dev}</span>
    </div>
    ${lines}
  </div>`;
}

export function installCloudSync({
  hosts,
  modalRoot,
  onRestored,
  onToast,
  client = makeFirebaseClient(),
  storage = globalThis.localStorage
}) {
  if (!document.getElementById('shiokaze5CloudCss')) {
    const link = document.createElement('link');
    link.id = 'shiokaze5CloudCss';
    link.rel = 'stylesheet';
    link.href = new URL('./cloud.css', import.meta.url).href;
    document.head.appendChild(link);
  }

  // 競合・復元確認モーダル（独立した最前面モーダル）
  const dialog = document.createElement('div');
  dialog.id = 'sk5CloudModal';
  dialog.className = 'sk5-modal';
  dialog.classList.add('sk5-hidden');
  dialog.style.zIndex = '42';
  dialog.innerHTML = `<div class="sk5-card">
    <h2 id="sk5CloudModalTitle" style="margin:0 0 6px;font-size:16px;">☁ クラウドデータの確認</h2>
    <p class="sk5-note" id="sk5CloudModalDesc"></p>
    <div class="sk5-cloud-compare" id="sk5CloudModalCompare"></div>
    <div class="sk5-cloud-err sk5-hidden" id="sk5CloudModalErr"></div>
    <div class="sk5-cloud-stack" id="sk5CloudModalActions"></div>
  </div>`;
  modalRoot.appendChild(dialog);

  const modalTitle = dialog.querySelector('#sk5CloudModalTitle');
  const modalDesc = dialog.querySelector('#sk5CloudModalDesc');
  const modalCompare = dialog.querySelector('#sk5CloudModalCompare');
  const modalErr = dialog.querySelector('#sk5CloudModalErr');
  const modalActions = dialog.querySelector('#sk5CloudModalActions');

  let user = null;
  let status = 'guest'; // 'guest' | 'loading' | 'syncing' | 'synced' | 'conflict' | 'offline' | 'error'
  let lastSyncedAt = 0;
  let errorText = '';
  let offerRedirect = false;
  let pendingDecision = null; // { kind, localSnap, cloudSnap }
  let uploadTimer = null;
  let authBooted = false;
  let busy = false;
  let inLoginFlow = false;
  let reconcileInFlight = null;
  let modalOpen = false;

  function canAutoUpload() {
    return Boolean(user) && status === 'synced' && !pendingDecision && !busy;
  }

  function friendlyError(err) {
    const code = err?.code || '';
    if (code === 'permission-denied') return 'クラウド保存の権限エラーです。ログインし直してお試しください。';
    if (code === 'unavailable' || code === 'auth/network-request-failed') return 'オフラインまたは通信エラーです（端末のセーブは保存されています）。';
    if (code === 'auth/unauthorized-domain') return 'このドメインはGoogleログイン未許可です。承認済みドメインをご確認ください。';
    return err?.message || 'クラウド同期でエラーが発生しました。';
  }

  function renderCards() {
    const badgeMap = {
      guest: ['ゲスト保存', ''],
      loading: ['接続中…', 'busy'],
      syncing: ['同期中…', 'busy'],
      synced: ['同期済', 'ok'],
      conflict: ['選択待ち', 'warn'],
      offline: ['オフライン', 'warn'],
      error: ['要確認', 'err']
    };
    const [badgeText, badgeCls] = badgeMap[status] || badgeMap.guest;
    const boxCls = status === 'synced' ? 'linked' : (status === 'conflict' || status === 'offline' ? 'warn' : '');

    let body = '';
    if (!user) {
      const pwaNote = client.isStandalonePwa?.()
        ? '（ホーム画面アプリで開けない場合は Safari から同じURLを開いてログインしてください）'
        : '';
      body = `
        <p class="sk5-cloud-desc">現在はゲストで遊んでいます（この端末に保存中）。後からGoogleアカウントに紐づけると、機種変更しても冒険の書・おせわ・装備を引き継げます。${pwaNote}</p>
        ${errorText ? `<div class="sk5-cloud-err">${esc(errorText)}</div>` : ''}
        <div class="sk5-cloud-btns">
          <button class="sk5-cloud-btn google" data-cact="login" type="button" ${busy ? 'disabled' : ''}>${googleIconSvg()}<span>${busy ? 'ログイン中…' : 'Googleでログインして紐づける'}</span></button>
          ${offerRedirect ? `<button class="sk5-cloud-btn primary" data-cact="login-redirect" type="button" ${busy ? 'disabled' : ''}>別方式（ページ移動）でログイン</button>` : ''}
        </div>`;
    } else {
      const syncLine = lastSyncedAt ? `最終同期：${fmtTime(lastSyncedAt)}` : '自動バックアップ有効';
      body = `
        <div class="sk5-cloud-account">👤 ${esc(user.email || user.displayName || 'Googleアカウント')}（${syncLine}）</div>
        ${errorText ? `<div class="sk5-cloud-err">${esc(errorText)}</div>` : ''}
        <div class="sk5-cloud-btns">
          ${pendingDecision
            ? `<button class="sk5-cloud-btn primary" data-cact="open-conflict" type="button">同期方法を選ぶ</button>`
            : `<button class="sk5-cloud-btn primary" data-cact="upload" type="button" ${busy ? 'disabled' : ''}>☁ 今すぐ保存</button>
               <button class="sk5-cloud-btn" data-cact="pull" type="button" ${busy ? 'disabled' : ''}>クラウド確認</button>`}
          <button class="sk5-cloud-btn danger" data-cact="logout" type="button" ${busy ? 'disabled' : ''}>連携解除</button>
        </div>`;
    }

    const html = `<div class="sk5-cloud-box ${boxCls}">
      <div class="sk5-cloud-top">
        <span class="sk5-cloud-title">☁ Googleクラウド保存</span>
        <span class="sk5-cloud-badge ${badgeCls}">${badgeText}</span>
      </div>
      ${body}
    </div>`;

    hosts.forEach((h) => { if (h) h.innerHTML = html; });
  }

  function closeConflictModal() {
    modalOpen = false;
    dialog.classList.add('sk5-hidden');
    modalErr.classList.add('sk5-hidden');
    modalErr.textContent = '';
  }

  function openConflictModal() {
    if (!pendingDecision) return;
    const { kind, localSnap, cloudSnap } = pendingDecision;
    modalErr.classList.add('sk5-hidden');
    modalErr.textContent = '';

    if (kind === 'download_initial') {
      modalTitle.textContent = '☁ クラウドの冒険の書が見つかりました';
      modalDesc.textContent = 'このGoogleアカウントに保存されていたデータをこの端末へ復元しますか？（機種変更・別端末からの引き継ぎ）';
    } else if (kind === 'cloud_ahead') {
      modalTitle.textContent = '☁ クラウドに新しいセーブがあります';
      modalDesc.textContent = '別端末などで進められた新しい記録が見つかりました。上書き前にどちらを使うか選んでください。';
    } else {
      modalTitle.textContent = '☁ 端末とクラウドの両方にセーブがあります';
      modalDesc.textContent = '大切な記録を守るため自動上書きしません。どちらのデータを使うか選んでください（復元前の端末データは念のため自動退避します）。';
    }

    modalCompare.innerHTML =
      renderSummarySide('☁ Googleクラウドのセーブ', 'cloud', cloudSnap) +
      renderSummarySide('📱 この端末のセーブ', '', localSnap);

    modalActions.innerHTML = `
      <button class="sk5-btn sk5-btn-sea" data-mact="use-cloud" type="button">☁ クラウドのデータをこの端末へ復元</button>
      ${kind !== 'download_initial' ? `<button class="sk5-btn sk5-btn-pri" data-mact="use-local" type="button">📱 この端末のデータでクラウドを上書き保存</button>` : ''}
      <button class="sk5-btn sk5-btn-sec" data-mact="cancel-logout" type="button">今は同期せずゲストのまま続ける</button>
    `;
    modalOpen = true;
    dialog.classList.remove('sk5-hidden');
  }

  async function pushLocalNow({ silent = false } = {}) {
    if (!user) return false;
    busy = true;
    status = 'syncing';
    errorText = '';
    renderCards();
    try {
      const snap = captureLocalSnapshot(storage);
      await client.writeCloudSave(user.uid, snap);
      lastSyncedAt = snap.syncedAt;
      status = 'synced';
      client.setLinkedHint(true, storage);
      if (!silent) onToast?.('☁ Googleクラウドへ保存しました');
      return true;
    } catch (err) {
      errorText = friendlyError(err);
      status = /オフライン|通信/.test(errorText) ? 'offline' : 'error';
      return false;
    } finally {
      busy = false;
      renderCards();
    }
  }

  async function reconcile({ interactive = false, forcePrompt = false } = {}) {
    if (!user) return;
    if (reconcileInFlight) return reconcileInFlight;
    const task = (async () => {
      busy = true;
      status = 'syncing';
      errorText = '';
      renderCards();
      try {
        const localSnap = captureLocalSnapshot(storage);
        const rawCloud = await client.fetchCloudSave(user.uid);
        const cloudSnap = rawCloud ? validateCloudSnapshot(rawCloud) : null;
        const kind = classifySync(localSnap, cloudSnap);

        if (kind === 'empty_both') {
          status = 'synced';
          client.setLinkedHint(true, storage);
          if (interactive) onToast?.('☁ Googleアカウントを連携しました');
        } else if (kind === 'same') {
          lastSyncedAt = cloudSnap?.syncedAt || Date.now();
          status = 'synced';
          client.setLinkedHint(true, storage);
          if (interactive && !forcePrompt) onToast?.('☁ クラウドと最新の状態です');
          else if (forcePrompt && cloudSnap) {
            pendingDecision = { kind: 'conflict', localSnap, cloudSnap };
            status = 'conflict';
            openConflictModal();
          }
        } else if (kind === 'upload_initial' || kind === 'local_ahead') {
          await client.writeCloudSave(user.uid, localSnap);
          lastSyncedAt = localSnap.syncedAt;
          status = 'synced';
          client.setLinkedHint(true, storage);
          if (interactive) {
            onToast?.(kind === 'upload_initial'
              ? '☁ ゲストの冒険の書をGoogleアカウントへ紐づけました！'
              : '☁ 最新のセーブをGoogleクラウドへ同期しました');
          }
        } else {
          // 'download_initial' | 'cloud_ahead' | 'conflict' → 必ずユーザー確認
          pendingDecision = { kind, localSnap, cloudSnap };
          status = 'conflict';
          openConflictModal();
        }
      } catch (err) {
        errorText = friendlyError(err);
        status = /オフライン|通信/.test(errorText) ? 'offline' : 'error';
      } finally {
        busy = false;
        renderCards();
      }
    })();
    reconcileInFlight = task;
    try { await task; } finally { if (reconcileInFlight === task) reconcileInFlight = null; }
  }

  async function ensureAuthWatcher() {
    if (authBooted) return;
    authBooted = true;
    try {
      const redirUser = await client.consumeRedirectResult();
      await client.onAuthChange(async (u) => {
        user = u;
        if (!u) {
          pendingDecision = null;
          closeConflictModal();
          status = 'guest';
          renderCards();
          return;
        }
        client.setLinkedHint(true, storage);
        if (inLoginFlow) { renderCards(); return; }
        await reconcile({ interactive: Boolean(redirUser) });
      });
    } catch (err) {
      authBooted = false;
      errorText = friendlyError(err);
      status = /オフライン|通信/.test(errorText) ? 'offline' : 'error';
      renderCards();
    }
  }

  async function handleLogin(useRedirect = false) {
    if (busy) return;
    busy = true;
    inLoginFlow = true;
    status = 'loading';
    errorText = '';
    offerRedirect = false;
    renderCards();
    try {
      await ensureAuthWatcher();
      const res = await client.signInGoogle({ useRedirect });
      if (res?.redirected) return;
      if (res?.cancelled) {
        status = user ? 'synced' : 'guest';
        return;
      }
      if (res?.needsRedirect) {
        errorText = res.message;
        offerRedirect = true;
        status = 'error';
        return;
      }
      if (res?.user) {
        user = res.user;
        client.setLinkedHint(true, storage);
        busy = false;
        await reconcile({ interactive: true });
      }
    } catch (err) {
      errorText = friendlyError(err);
      status = 'error';
    } finally {
      inLoginFlow = false;
      busy = false;
      renderCards();
    }
  }

  async function handleLogout({ silent = false } = {}) {
    if (busy) return;
    busy = true;
    errorText = '';
    renderCards();
    try {
      if (uploadTimer) { clearTimeout(uploadTimer); uploadTimer = null; }
      await client.signOutGoogle();
      user = null;
      pendingDecision = null;
      lastSyncedAt = 0;
      status = 'guest';
      closeConflictModal();
      if (!silent) onToast?.('Google連携を解除しました（この端末のセーブは残っています）', 2.2);
    } catch (err) {
      errorText = friendlyError(err);
      status = 'error';
    } finally {
      busy = false;
      renderCards();
    }
  }

  // 各ホストカードのクリックイベントを委譲
  hosts.forEach((h) => {
    if (!h) return;
    h.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cact]');
      if (!btn) return;
      e.stopPropagation();
      const act = btn.dataset.cact;
      if (act === 'login') handleLogin(false);
      else if (act === 'login-redirect') handleLogin(true);
      else if (act === 'upload') pushLocalNow({ silent: false });
      else if (act === 'pull') reconcile({ interactive: true, forcePrompt: true });
      else if (act === 'open-conflict') openConflictModal();
      else if (act === 'logout') handleLogout();
    });
  });

  // 競合・復元モーダル内のボタン
  modalActions.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-mact]');
    if (!btn || !pendingDecision || busy) return;
    e.stopPropagation();
    const act = btn.dataset.mact;
    modalErr.classList.add('sk5-hidden');
    if (act === 'use-cloud') {
      busy = true;
      modalActions.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      try {
        const res = applyCloudSnapshot(pendingDecision.cloudSnap, storage);
        lastSyncedAt = pendingDecision.cloudSnap.syncedAt || Date.now();
        pendingDecision = null;
        status = 'synced';
        client.setLinkedHint(true, storage);
        closeConflictModal();
        renderCards();
        await onRestored?.(res);
        onToast?.('☁ クラウドの冒険の書を復元しました！', 2.2);
      } catch (err) {
        modalErr.textContent = friendlyError(err);
        modalErr.classList.remove('sk5-hidden');
      } finally {
        busy = false;
        modalActions.querySelectorAll('button').forEach((b) => { b.disabled = false; });
        renderCards();
      }
    } else if (act === 'use-local') {
      busy = true;
      modalActions.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      try {
        const snap = captureLocalSnapshot(storage);
        await client.writeCloudSave(user.uid, snap);
        lastSyncedAt = snap.syncedAt;
        pendingDecision = null;
        status = 'synced';
        client.setLinkedHint(true, storage);
        closeConflictModal();
        renderCards();
        onToast?.('☁ この端末のセーブでクラウドを更新しました！', 2.2);
      } catch (err) {
        modalErr.textContent = friendlyError(err);
        modalErr.classList.remove('sk5-hidden');
      } finally {
        busy = false;
        modalActions.querySelectorAll('button').forEach((b) => { b.disabled = false; });
        renderCards();
      }
    } else if (act === 'cancel-logout') {
      await handleLogout({ silent: true });
      onToast?.('上書きせずゲスト状態へ戻しました', 2.0);
    }
  });

  // 初期表示：ゲスト未連携なら外部読込せず即描画。連携済み・リダイレクト戻りなら自動で接続。
  renderCards();
  if (client.isLinkedHint(storage) || client.hasPendingRedirect(storage)) {
    status = 'loading';
    renderCards();
    ensureAuthWatcher();
  }

  return {
    get open() { return modalOpen; },
    get status() { return status; },
    get user() { return user; },
    render: renderCards,
    scheduleUpload() {
      if (!canAutoUpload()) return;
      if (uploadTimer) clearTimeout(uploadTimer);
      uploadTimer = setTimeout(() => {
        uploadTimer = null;
        if (canAutoUpload()) pushLocalNow({ silent: true });
      }, 650);
    }
  };
}
