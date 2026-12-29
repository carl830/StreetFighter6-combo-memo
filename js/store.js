// コンボの保存場所とのやり取りをまとめる。
// 今は見本データを返すだけ。端末内保存や同期を加えるときは、このファイルを差し替える。
import { sampleCombos } from './data/sample-combos.js';

export async function loadCombos() {
  return sampleCombos;
}
