// 画面全体の組み立てと、ボタン・選択欄の操作。
import character from './characters/terry.js';
import { createCard } from './card.js';
import { NO_FILTER, filterCombos, sortCombos } from './filter.js';
import { HITS, POSITIONS, SORTS } from './labels.js';
import { loadCombos } from './store.js';

const $ = (id) => document.getElementById(id);
const state = { combos: [], filter: { ...NO_FILTER }, sort: 'damage' };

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

// 始動技のボタンは、登録済みのコンボにあるものだけを、技の一覧の順に並べる
function createTiles() {
  const used = new Set(state.combos.map((c) => c.starter));
  const known = Object.keys(character.moves).filter((key) => used.has(key));
  $('starters').replaceChildren(
    createTile('', 'すべて'),
    ...known.map((key) => createTile(key, character.moves[key].name)));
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
    state.filter = { ...NO_FILTER };
    for (const select of Object.values(SELECTS)) select.value = '';
    render();
    document.querySelector('.tile').focus();
  });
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
  $('empty').hidden = combos.length > 0;
  $('cards').replaceChildren(...combos.map((combo) => createCard(combo, character)));
}

$('character-name').textContent = character.title;
state.combos = (await loadCombos()).filter((c) => c.character === character.id);
createTiles();
createSortButtons();
setUpFilters();
render();
