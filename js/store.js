// コンボの保存と読み込み。今はこの端末のブラウザ(localStorage)に保存する。
// ログインと同期を加えるときは、このファイルの中身を差し替える。
import { sampleCombos } from './data/sample-combos.js';

const KEY = 'sf6-combo-memo:v1';

function read() {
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

export async function loadCombos() {
  return read();
}

// 同じidがあれば上書きし、なければ追加する
export async function saveCombo(combo) {
  const combos = read();
  const index = combos.findIndex((c) => c.id === combo.id);
  if (index < 0) combos.push(combo);
  else combos[index] = combo;
  write(combos);
}

export async function deleteCombo(id) {
  write(read().filter((c) => c.id !== id));
}

export async function addSamples() {
  const combos = read();
  const ids = new Set(combos.map((c) => c.id));
  write([...combos, ...sampleCombos.filter((c) => !ids.has(c.id))]);
}

// 別のタブで変更されたときに知らせる
export function onOutsideChange(callback) {
  addEventListener('storage', (event) => {
    if (event.key === KEY || event.key === null) callback();
  });
}
