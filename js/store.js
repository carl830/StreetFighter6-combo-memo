// コンボの保存と読み込みの窓口。
// ログイン中は同期先(cloud-store.js)、していないときはこの端末(local-store.js)を使う。
import { connect } from './cloud-store.js';
import { sampleCombos } from './data/sample-combos.js';
import { firebaseConfig } from './firebase-config.js';
import * as local from './local-store.js';

const SIGNED_IN_KEY = 'sf6-combo-memo:signed-in';   // 前回ログインしていたかの目印
let cloud = null;
let account = null;

const current = () => cloud ?? local;

export async function loadCombos() {
  return current().list();
}

export async function saveCombo(combo) {
  current().save([combo]);
}

export async function deleteCombo(id) {
  current().remove(id);
}

export async function addSamples() {
  const ids = new Set(current().list().map((c) => c.id));
  current().save(sampleCombos.filter((c) => !ids.has(c.id)));
}

// 設定(キャラの絵など)を同期先へ送る。端末内への保存は、それぞれの設定の側で行う
export function sendSetting({ name, get }) {
  cloud?.saveSetting(name, get());
}

// 端末と同期先を見比べて、新しい方にそろえる
function syncSetting(session, setting) {
  let isChecked = false;   // 端末の内容を送るかどうかは、ログインごとに1回だけ調べる
  session.watchSetting(setting.name, (remote, isConfirmed) => {
    const mine = setting.get();
    const [remoteTime, myTime] = [remote?.updatedAt ?? 0, mine?.updatedAt ?? 0];
    if (remoteTime > myTime) setting.apply(remote);
    if (!isConfirmed || isChecked) return;
    isChecked = true;
    if (myTime > remoteTime) session.saveSetting(setting.name, mine);
  });
}

export const signOut = () => account.signOut();

export async function signIn() {
  try {
    await account.signIn();
  } catch (error) {
    if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(error.code)) return;
    if (error.code === 'auth/popup-blocked') {
      throw new Error('ログイン画面を開けませんでした。Chromeの設定で、このサイトのポップアップを許可してください。');
    }
    throw new Error(`ログインできませんでした。時間をおいて、もう一度試してください。(${error.code ?? error.message})`);
  }
}

function describeError(error) {
  if (error.code === 'permission-denied') {
    return 'このGoogleアカウントでは同期できません。登録したアカウントでログインし直してください。';
  }
  if (error.code === 'resource-exhausted') return '今日の無料枠を使い切ったため、同期できません。明日もう一度試してください。';
  return `同期できませんでした。(${error.code ?? error.message})`;
}

// 同期を始める。
// onChange: 一覧を読み直すとき / onMessage: 利用者に知らせることがあるとき
// settings: コンボのほかに同期するもの。{ name, get, apply } の一覧
// onStatus: 状態が変わったとき。off, connecting, signed-out, loading, synced, pending, offline, unavailable
export async function startSync({ settings, onChange, onStatus, onMessage }) {
  local.onOutsideChange(() => { if (!cloud) onChange(); });
  if (!firebaseConfig) {
    onStatus('off');
    return;
  }

  onStatus(localStorage.getItem(SIGNED_IN_KEY) ? 'loading' : 'connecting');
  try {
    account = await connect(firebaseConfig, (session) => {
      cloud = session;
      if (!session) {
        localStorage.removeItem(SIGNED_IN_KEY);
        onStatus('signed-out');
        onChange();
        return;
      }
      localStorage.setItem(SIGNED_IN_KEY, '1');
      onStatus('loading');
      onChange();
      session.watch({
        onChange,
        onStatus({ hasPendingWrites, fromCache }) {
          if (hasPendingWrites) onStatus('pending');
          else if (!fromCache) onStatus('synced');
          else onStatus(navigator.onLine ? 'loading' : 'offline');
        },
        async onReady() {
          try {
            const combos = local.list();
            if (!combos.length) return;
            const count = await session.merge(combos);
            local.archive();
            if (count) onMessage(`この端末のコンボ${count}件を同期先へ移しました。`);
          } catch (error) {
            onMessage(describeError(error));
          }
        },
        onError(error) {
          onMessage(describeError(error));
          if (error.code === 'permission-denied') account.signOut();
        },
      });
      for (const setting of settings) syncSetting(session, setting);
    });
  } catch {
    onStatus('unavailable');
    onChange();
  }
}
