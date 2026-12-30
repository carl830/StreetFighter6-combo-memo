// 画面全体の組み立てと、ボタン・選択欄の操作。
import character from './characters/terry.js';
import { createCard } from './card.js';
import { NO_FILTER, filterCombos, sortCombos } from './filter.js';
import { HITS, POSITIONS, SORTS } from './labels.js';
import { createEntryForm } from './entry-form.js';
import { starterName, starterOf } from './notation.js';
import { createPortrait } from './portrait.js';
import { addSamples, deleteCombo, loadCombos, saveCombo, sendSetting, signIn, signOut, startSync } from './store.js';

const $ = (id) => document.getElementById(id);
const state = { combos: [], filter: { ...NO_FILTER }, sort: 'damage', sync: 'off' };

// 選択欄(プルダウン)のidと、絞り込み条件の対応
const SELECTS = { position: $('filter-position'), hit: $('filter-hit'), drive: $('filter-drive'), sa: $('filter-sa') };

function createTile(starter, label) {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'tile';
  tile.dataset.starter = starter;
  for (const name of ['tile-paint', 'tile-shade', 'tile-label']) {
    const part = document.createElement('span');
    part.className = name;
    if (name === 'tile-label') part.textContent = label;
    tile.append(part);
  }
  tile.addEventListener('click', () => {
    state.filter.starter = starter;
    render();
  });
  return tile;
}

// 始動技のボタンは、登録済みのコンボにあるものだけを、技の一覧の順に並べる。一覧にない動作は最後。
function updateTiles() {
  const used = new Set(state.combos.map((c) => starterOf(c.steps)));
  const known = Object.keys(character.moves).filter((key) => used.delete(key));
  const starters = ['', ...known, ...used];
  if (!starters.includes(state.filter.starter)) state.filter.starter = '';
  const shown = [...$('starters').children].map((tile) => tile.dataset.starter);
  if (JSON.stringify(shown) === JSON.stringify(starters)) return;
  $('starters').replaceChildren(...starters.map((s) => createTile(s, s ? starterName(s, character) : 'すべて')));
}

function createSortButtons() {
  for (const [key, label] of Object.entries(SORTS)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sort-button';
    button.dataset.sort = key;
    button.textContent = label;
    button.addEventListener('click', () => {
      state.sort = key;
      render();
    });
    $('sorts').append(button);
  }
}

function setUpFilters() {
  for (const [key, label] of Object.entries(POSITIONS)) SELECTS.position.add(new Option(label, key));
  for (const [key, label] of Object.entries(HITS)) SELECTS.hit.add(new Option(label, key));
  for (const [key, select] of Object.entries(SELECTS)) {
    select.value = '';
    select.addEventListener('change', () => {
      state.filter[key] = select.value;
      render();
    });
  }
  $('reset').addEventListener('click', () => {
    clearFilter();
    render();
    document.querySelector('.tile').focus();
  });
}

function clearFilter() {
  state.filter = { ...NO_FILTER };
  for (const select of Object.values(SELECTS)) select.value = '';
}

function render() {
  for (const tile of document.querySelectorAll('.tile')) {
    tile.setAttribute('aria-pressed', String(tile.dataset.starter === state.filter.starter));
  }
  for (const button of document.querySelectorAll('.sort-button')) {
    button.setAttribute('aria-pressed', String(button.dataset.sort === state.sort));
  }
  const combos = sortCombos(filterCombos(state.combos, state.filter), state.sort);
  $('count').textContent = `${combos.length}件`;
  const isLoading = state.sync === 'loading';
  if (isLoading && !combos.length) $('count').textContent = '読み込み中';
  $('first-use').hidden = isLoading || state.combos.length > 0;
  $('empty').hidden = combos.length > 0 || state.combos.length === 0;
  $('cards').replaceChildren(...combos.map((combo) => createCard(combo, character, actions)));
}

// 保存先から読み直して、始動技のボタンと一覧の両方を更新する
async function reload() {
  state.combos = (await loadCombos()).filter((c) => c.character === character.id);
  updateTiles();
  render();
}

// 画面の下に出すお知らせ。undo を渡すと「元に戻す」ボタンが付く
let toastTimer;
function toast(message, undo) {
  clearTimeout(toastTimer);
  $('toast-message').textContent = message;
  $('toast-undo').hidden = !undo;
  $('toast-undo').onclick = () => { $('toast').hidden = true; undo(); };
  $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 8000);
}

// 保存に失敗したら、理由をお知らせに出す
async function change(work) {
  try {
    await work();
    await reload();
    return true;
  } catch (error) {
    toast(error.message);
    return false;
  }
}

function openEntry() {
  $('entry').classList.add('open');
  $('open-entry').hidden = true;
  $('entry').scrollIntoView({ block: 'start' });
}
function closeEntry() {
  $('entry').classList.remove('open');
  $('open-entry').hidden = false;
}

// 同期の状態ごとの表示。[状態の文, ボタンの文]
const SYNC_TEXT = {
  off: ['', ''],
  connecting: ['', ''],
  'signed-out': ['この端末だけに保存中', 'Googleでログイン'],
  loading: ['読み込み中', ''],
  synced: ['同期済み', 'ログアウト'],
  pending: ['送信待ち', 'ログアウト'],
  offline: ['オフライン', 'ログアウト'],
  unavailable: ['同期に接続できません', ''],
};

function showSync(status) {
  const loadingChanged = (state.sync === 'loading') !== (status === 'loading');
  state.sync = status;
  const [text, button] = SYNC_TEXT[status];
  $('account').hidden = status === 'off';
  $('sync-status').textContent = text;
  $('sync-button').textContent = button;
  $('sync-button').hidden = !button;
  $('local-notice').hidden = !['off', 'signed-out', 'unavailable'].includes(status);
  if (loadingChanged) render();   // 一覧は、読み込み中かどうかが変わったときだけ描き直す
}

const actions = {
  edit(combo) {
    form.edit(combo);
    openEntry();
    $('entry-title').focus({ preventScroll: true });
  },
  async remove(combo) {
    if (!await change(() => deleteCombo(combo.id))) return;
    form.forget(combo.id);
    toast('コンボを削除しました。', () => change(() => saveCombo(combo)));
  },
  async toggleFavorite(combo) {
    await change(() => saveCombo({ ...combo, favorite: !combo.favorite, updatedAt: Date.now() }));
    // 並びが変わっても、押したボタンを選んだままにする
    document.querySelector(`.card[data-id="${CSS.escape(combo.id)}"] .favorite`)?.focus({ preventScroll: true });
  },
};

const form = createEntryForm({
  character,
  onClose: closeEntry,
  async onSave(combo, isEdit) {
    await saveCombo(combo);
    await reload();
    // 絞り込みで隠れるときは解除して、保存した結果が見えるようにする
    if (!filterCombos([combo], state.filter).length) { clearFilter(); render(); }
    closeEntry();
    toast(isEdit ? '変更を保存しました。' : 'コンボを登録しました。');
    document.querySelector(`.card[data-id="${CSS.escape(combo.id)}"]`)?.scrollIntoView({ block: 'nearest' });
  },
});

$('character-name').textContent = character.title;
const portrait = createPortrait({ character, onMessage: toast, onSave: sendSetting });
createSortButtons();
setUpFilters();
$('open-entry').addEventListener('click', () => { openEntry(); $('step-input').focus({ preventScroll: true }); });
$('add-samples').addEventListener('click', () => change(addSamples));
$('sync-button').addEventListener('click', async () => {
  try {
    await (state.sync === 'signed-out' ? signIn() : signOut());
  } catch (error) {
    toast(error.message);
  }
});
await change(async () => {});   // 最初の読み込み
startSync({ settings: [portrait], onChange: () => change(async () => {}), onStatus: showSync, onMessage: toast });
