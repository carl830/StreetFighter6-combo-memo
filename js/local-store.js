// この端末のブラウザ(localStorage)への保存。ログインしていないときに使う。
const KEY = 'sf6-combo-memo:v1';
const BACKUP_KEY = 'sf6-combo-memo:v1:moved';

export function list() {
  try {
    const saved = localStorage.getItem(KEY);
    return saved ? JSON.parse(saved).combos : [];
  } catch {
    throw new Error('保存したコンボを読み込めませんでした。ブラウザの設定で、このサイトのデータ保存が止められていないか確認してください。');
  }
}

function write(combos) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, combos }));
  } catch {
    throw new Error('保存できませんでした。ブラウザの設定で、このサイトのデータ保存が止められていないか、空き容量があるか確認してください。');
  }
}

// 同じidがあれば上書きし、なければ追加する
export function save(combos) {
  const merged = new Map(list().map((c) => [c.id, c]));
  for (const combo of combos) merged.set(combo.id, combo);
  write([...merged.values()]);
}

export function remove(id) {
  write(list().filter((c) => c.id !== id));
}

// 同期先へ移し終えたコンボを、控えとして別の名前に移す(次のログインで二重に送らないため)
export function archive() {
  localStorage.setItem(BACKUP_KEY, localStorage.getItem(KEY));
  localStorage.removeItem(KEY);
}

// 別のタブで変更されたときに知らせる
export function onOutsideChange(callback) {
  addEventListener('storage', (event) => {
    if (event.key === KEY || event.key === null) callback();
  });
}
