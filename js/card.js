// コンボ1件分のカードを作る。
import { el, icon } from './dom.js';
import { HITS, POSITIONS } from './labels.js';
import { describeStep } from './notation.js';

function createStep(step, combo, character) {
  const { name, command, isDelay } = describeStep(step, combo.control, character);
  const item = el('li', isDelay ? 'step step-delay' : 'step', el('span', 'step-name', name));
  if (command) item.append(el('span', 'step-command', command));
  return item;
}

function createFoot(combo, actions) {
  const foot = el('div', 'card-foot', el('span', '', `習得度 ${combo.mastery ? `${combo.mastery}/5` : '未記入'}`));
  if (combo.version) foot.append(el('span', '', `Ver. ${combo.version}`));
  if (/^https?:\/\//.test(combo.source)) {
    const link = el('a', '', '出典を開く');
    link.href = combo.source;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    foot.append(link);
  }
  const edit = el('button', 'text-button', '編集');
  const remove = el('button', 'text-button', '削除');
  edit.type = remove.type = 'button';
  edit.addEventListener('click', () => actions.edit(combo));
  remove.addEventListener('click', () => actions.remove(combo));
  foot.append(el('span', 'card-actions', edit, remove));
  if (combo.memo) foot.append(el('span', 'memo', combo.memo));
  return foot;
}

export function createCard(combo, character, actions) {
  const gauge = (label, used) => el('span', '', `${label} ${used === null ? '未記入' : `${used}本`}`);
  const situation = el('div', 'situation',
    el('span', '', POSITIONS[combo.position]), gauge('D', combo.drive), gauge('SA', combo.sa));
  if (combo.advantage !== null) {
    situation.append(el('span', '', `終了後 ${combo.advantage > 0 ? '+' : ''}${combo.advantage}F`));
  }
  if (combo.control === 'modern') situation.append(el('span', '', 'モダン'));

  const favorite = el('button', 'favorite', icon('star'));
  favorite.type = 'button';
  favorite.setAttribute('aria-label', 'お気に入り');
  favorite.setAttribute('aria-pressed', String(combo.favorite));
  favorite.addEventListener('click', () => actions.toggleFavorite(combo));

  const head = el('div', 'card-head',
    el('strong', 'damage', combo.damage === null ? '----' : String(combo.damage)),
    el('div', 'condition', el('span', `hit hit-${combo.hit}`, HITS[combo.hit] ?? 'ヒット状況 未記入'), situation), favorite);
  const steps = el('ol', 'steps', ...combo.steps.map((step) => createStep(step, combo, character)));
  const card = el('article', 'card', el('div', 'card-body', head, steps, createFoot(combo, actions)));
  card.dataset.id = combo.id;
  return card;
}
