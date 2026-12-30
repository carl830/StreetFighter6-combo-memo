// Firebaseとのやり取り。Googleログインと、コンボ・設定の同期を受け持つ。
// 保存先は users/(ログインした人のID)/ の下の combos/(コンボのID) と settings/(設定の名前)。
const VERSION = '13.5.1';
const load = (name) => import(`https://www.gstatic.com/firebasejs/${VERSION}/firebase-${name}.js`);
const BATCH_LIMIT = 400;   // まとめて送れる件数の上限(500)より少なめにする

// 項目の並び順の違いを無視して、中身が同じかを調べる
function isSame(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => isSame(a[key], b[key]));
}

// ログインの状態が変わるたびに onSession を呼ぶ。渡すのは、ログイン中なら保存先、していなければ null。
export async function connect(config, onSession) {
  const [{ initializeApp }, authSdk, storeSdk] = await Promise.all([load('app'), load('auth'), load('firestore')]);
  const app = initializeApp(config);
  const auth = authSdk.getAuth(app);
  const db = storeSdk.initializeFirestore(app, {
    // 電波がないときも前回の内容を表示し、変更は次につながったときに送る
    localCache: storeSdk.persistentLocalCache({ tabManager: storeSdk.persistentMultipleTabManager() }),
  });

  let session = null;
  authSdk.onAuthStateChanged(auth, (user) => {
    session?.close();
    session = user ? openSession(storeSdk, db, user.uid) : null;
    onSession(session);
  });

  return {
    signIn: () => authSdk.signInWithPopup(auth, new authSdk.GoogleAuthProvider()),
    signOut: () => authSdk.signOut(auth),
  };
}

function openSession({ collection, doc, onSnapshot, setDoc, writeBatch }, db, uid) {
  const combosRef = collection(db, 'users', uid, 'combos');
  let combos = new Map();
  let handlers = {};
  let metadata = { fromCache: true, hasPendingWrites: false };
  let sending = 0;         // 送り終えていない変更の数(削除は metadata に出ないため、自分でも数える)

  const reportStatus = () => handlers.onStatus?.({
    fromCache: metadata.fromCache,
    hasPendingWrites: metadata.hasPendingWrites || sending > 0,
  });

  function commit(changes) {
    const jobs = [];
    for (let i = 0; i < changes.length; i += BATCH_LIMIT) {
      const batch = writeBatch(db);
      for (const { id, combo } of changes.slice(i, i + BATCH_LIMIT)) {
        if (combo) batch.set(doc(combosRef, id), combo);
        else batch.delete(doc(combosRef, id));
      }
      jobs.push(batch.commit());
    }
    return Promise.all(jobs);
  }

  // 送り終わるのは待たない(電波がないと終わらないため)。失敗したときだけ知らせる
  function track(job) {
    sending += 1;
    reportStatus();
    job.catch((error) => handlers.onError(error)).finally(() => {
      sending -= 1;
      reportStatus();
    });
  }

  const stops = [];
  return {
    // onChange: 中身が変わった / onStatus: 送信待ちの有無 / onReady: 同期先の内容が初めて届いた
    watch(newHandlers) {
      handlers = newHandlers;
      let isReady = false;
      stops.push(onSnapshot(combosRef, { includeMetadataChanges: true }, (snapshot) => {
        const next = new Map(snapshot.docs.map((d) => [d.id, d.data()]));
        metadata = snapshot.metadata;
        const changed = !isSame(Object.fromEntries(combos), Object.fromEntries(next));
        combos = next;
        reportStatus();
        if (changed) handlers.onChange();
        if (!metadata.fromCache && !isReady) {
          isReady = true;
          handlers.onReady();
        }
      }, (error) => handlers.onError(error)));
    },
    close() {
      for (const stop of stops) stop();
      handlers = { onError() {} };   // ログアウト後は何も知らせない
    },

    list: () => [...combos.values()],
    save(list) {
      for (const combo of list) combos.set(combo.id, combo);
      track(commit(list.map((combo) => ({ id: combo.id, combo }))));
    },
    remove(id) {
      combos.delete(id);
      track(commit([{ id }]));
    },

    // 設定(キャラの絵など)。onData には、届いた内容(なければ undefined)と、同期先で確かめた内容かどうかを渡す
    watchSetting(name, onData) {
      stops.push(onSnapshot(doc(db, 'users', uid, 'settings', name), { includeMetadataChanges: true }, (snapshot) => {
        onData(snapshot.data(), !snapshot.metadata.fromCache);
      }, (error) => handlers.onError(error)));
    },
    saveSetting(name, data) {
      track(setDoc(doc(db, 'users', uid, 'settings', name), data));
    },

    // 端末内のコンボを送り、届いたことを確かめてから戻る。同じコンボがあれば、新しい方を残す
    async merge(list) {
      const newer = list.filter((c) => !combos.has(c.id) || (c.updatedAt ?? 0) > (combos.get(c.id).updatedAt ?? 0));
      await commit(newer.map((combo) => ({ id: combo.id, combo })));
      return newer.length;
    },
  };
}
