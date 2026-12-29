// コンボ1件分のカードを作る。
import { HITS, POSITIONS } from './labels.js';

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

// 手順1つを、表示する技名とコマンドに直す
function describeStep(step, combo, character) {
  if (typeof step === 'string') step = { move: step };
  if ('delay' in step) return { name: 'ディレイ', command: step.delay ? `${step.delay}F` : '', isDelay: true };
  if ('text' in step) return { name: step.text, command: '' };
  const move = character.moves[step.move];
  const name = move?.name ?? step.move;
  return {
    name: step.note ? `${name}(${step.note})` : name,
    command: move?.commands[combo.control] ?? '',
  };
}

function createStep(step, combo, character) {
  const { name, command, isDelay } = describeStep(step, combo, character);
  const item = el('li', isDelay ? 'step step-delay' : 'step', el('span', 'step-name', name));
  if (command) item.append(el('span', 'step-command', command));
  return item;
}

function createFoot(combo) {
  const foot = el('div', 'card-foot', el('span', '', `習得度 ${combo.mastery ? `${combo.mastery}/5` : '未記入'}`));
  if (combo.version) foot.append(el('span', '', `Ver. ${combo.version}`));
  if (/^https?:\/\//.test(combo.source)) {
    const link = el('a', '', '出典を開く');
    link.href = combo.source;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    foot.append(link);
  }
  if (combo.memo) foot.append(el('span', 'memo', combo.memo));
  return foot;
}

export function createCard(combo, character) {
  const gauge = (label, used) => el('span', '', `${label} ${used === null ? '未記入' : `${used}本`}`);
  const situation = el('div', 'situation',
    el('span', '', POSITIONS[combo.position]), gauge('D', combo.drive), gauge('SA', combo.sa));
  if (combo.advantage !== null) {
    situation.append(el('span', '', `終了後 ${combo.advantage > 0 ? '+' : ''}${combo.advantage}F`));
  }
  if (combo.control === 'modern') situation.append(el('span', '', 'モダン'));

  const head = el('div', 'card-head',
    el('strong', 'damage', combo.damage === null ? '----' : String(combo.damage)),
    el('div', 'condition', el('span', `hit hit-${combo.hit}`, HITS[combo.hit] ?? 'ヒット状況 未記入'), situation));
  const steps = el('ol', 'steps', ...combo.steps.map((step) => createStep(step, combo, character)));
  return el('article', 'card', el('div', 'card-body', head, steps, createFoot(combo)));
}
