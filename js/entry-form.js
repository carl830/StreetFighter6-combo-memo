// 登録欄。手順の入力、各項目の入力、編集時の読み込みを受け持つ。
import { el, icon } from './dom.js';
import { CONTROLS, HITS, POSITIONS } from './labels.js';
import { createNotation, describeStep, eraseLastUnit, starterName, starterOf } from './notation.js';

const $ = (id) => document.getElementById(id);

// 入力ボタン。[表示, 入力される文字]。文字が同じなら1つだけ書く。null は空き。
const PADS = {
  classic: [
    '↖', '↑', '↗', 'LP', 'MP', 'HP', 'ディレイ',
    '←', ['J', 'ジャンプ'], '→', 'LK', 'MK', 'HK', 'DR',
    '↙', '↓', '↘', 'PP', 'KK', 'DI', 'CR',
  ],
  modern: [
    '↖', '↑', '↗', '弱', '中', '強', 'ディレイ',
    '←', ['J', 'ジャンプ'], '→', 'SP', 'AUTO', '+', 'DR',
    '↙', '↓', '↘', 'SA', '投げ', 'DI', 'CR',
  ],
};

export function createEntryForm({ character, onSave, onClose }) {
  const notation = createNotation(character);
  const form = $('entry-form');
  const input = $('step-input');
  const fields = form.elements;
  let steps = [];
  let control = 'classic';
  let editing = null;      // 編集中のコンボ。新規登録なら null

  // --- 手順 ---
  function stepButton(iconName, label, onClick, disabled = false) {
    const button = el('button', 'icon-button', icon(iconName));
    button.type = 'button';
    button.disabled = disabled;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', onClick);
    return button;
  }

  function renderSteps() {
    $('entry-steps').replaceChildren(...steps.map((step, i) => {
      const { name, command, isDelay } = describeStep(step, control, character);
      const swap = (j) => () => {
        [steps[i], steps[j]] = [steps[j], steps[i]];
        renderSteps();
      };
      return el('li', isDelay ? 'entry-step step-delay' : 'entry-step',
        el('span', 'step-name', name), el('span', 'step-command', command),
        stepButton('up', `${name}を前へ`, swap(i - 1), i === 0),
        stepButton('down', `${name}を後ろへ`, swap(i + 1), i === steps.length - 1),
        stepButton('close', `${name}を消す`, () => { steps.splice(i, 1); renderSteps(); }));
    }));
    const starter = starterOf(steps);
    $('entry-starter').textContent = starter
      ? `始動技: ${starterName(starter, character)}(最初の手順から自動で決まります)`
      : '最初に入れた技が始動技になります。';
    renderHint();   // 派生技の読み取りと候補は、直前の手順で変わる
  }

  function addSteps(newSteps) {
    steps.push(...newSteps);
    input.value = '';
    show('');
    renderSteps();
  }

  function renderHint() {
    const found = notation.parse(input.value, control, steps);
    const describe = (step) => {
      const { name, command } = describeStep(step, control, character);
      return command ? `${name} ${command}` : name;
    };
    const unknown = found.filter((step) => 'text' in step);
    $('step-hint').textContent = !found.length ? ''
      : unknown.length ? `「${unknown[0].text}」は一覧にない技です。このまま追加できます。`
      : `${found.map(describe).join(' > ')} と認識しました`;

    const exact = found.length === 1 ? found[0].move : null;
    const keys = input.value.trim() ? notation.suggest(input.value, control) : notation.followUpsOf(steps);
    $('step-suggestions').replaceChildren(...keys
      .filter((key) => key !== exact)
      .map((key) => {
        const button = el('button', 'suggestion', character.moves[key].name);
        button.type = 'button';
        button.addEventListener('click', () => { addSteps([{ move: key }]); });
        return button;
      }));

    $('erase-unit').textContent = input.value || !steps.length ? 'ひとつ消す' : '直前の手順を消す';
    $('erase-unit').disabled = !input.value && !steps.length;
    $('erase-all').disabled = !input.value;
  }

  const addTyped = () => addSteps(notation.parse(input.value, control, steps));

  // 入力欄に文字があれば末尾のひとまとまりを、なければ直前に追加した手順を消す
  function eraseUnit() {
    if (input.value) input.value = eraseLastUnit(input.value);
    else steps.pop();
    renderSteps();
  }

  function renderPad() {
    $('step-pad').replaceChildren(...PADS[control].map((entry) => {
      const [label, text] = Array.isArray(entry) ? entry : [entry, entry];
      const button = el('button', label.length > 2 ? 'key key-long' : 'key', label);
      button.type = 'button';
      if (text !== label) button.setAttribute('aria-label', text);
      button.addEventListener('click', () => {
        input.value += text;
        renderHint();
      });
      return button;
    }));
  }

  // --- 操作タイプ ---
  function setControl(next) {
    control = next;
    for (const button of $('entry-controls').children) {
      button.setAttribute('aria-pressed', String(button.dataset.control === control));
    }
    input.placeholder = control === 'classic' ? '→↓↘HP' : '強ライジングタックル';
    renderPad();
    renderSteps();
  }

  // --- 各項目 ---
  const text = (name) => fields[name].value.trim();
  const number = (name) => (text(name) === '' ? null : Number(text(name)));

  function fill(combo) {
    for (const name of ['damage', 'drive', 'sa', 'advantage', 'mastery']) fields[name].value = combo?.[name] ?? '';
    for (const name of ['version', 'source', 'memo']) fields[name].value = combo?.[name] ?? '';
    fields.position.value = combo?.position ?? '';
    fields.hit.value = combo ? combo.hit : 'normal';
  }

  function show(message, isError = false) {
    $('entry-status').textContent = message;
    $('entry-status').classList.toggle('error', isError);
  }

  function start(combo = null) {
    editing = combo;
    steps = combo ? structuredClone(combo.steps) : [];
    input.value = '';
    fill(combo);
    setControl(combo?.control ?? 'classic');
    $('entry-title').textContent = combo ? 'コンボを編集' : 'コンボを登録';
    $('entry-submit').textContent = combo ? '変更を保存' : 'コンボを登録';
    $('entry-cancel').textContent = combo ? '編集をやめる' : '閉じる';
    form.classList.toggle('editing', Boolean(combo));
    show('');
  }

  async function submit(event) {
    event.preventDefault();
    if (input.value.trim()) addTyped();
    if (!starterOf(steps)) {
      show('手順に技を1つ以上追加してください。', true);
      input.focus();
      return;
    }
    const now = Date.now();
    const combo = {
      id: editing?.id ?? crypto.randomUUID(),
      createdAt: editing?.createdAt ?? now,
      updatedAt: now,
      character: character.id,
      control,
      steps,
      position: fields.position.value,
      hit: fields.hit.value,
      damage: number('damage'),
      drive: number('drive'),
      sa: number('sa'),
      advantage: number('advantage'),
      mastery: number('mastery'),
      version: text('version'),
      source: text('source'),
      memo: text('memo'),
      favorite: editing?.favorite ?? false,
    };
    try {
      await onSave(combo, Boolean(editing));
    } catch (error) {
      show(error.message, true);
      return;
    }
    start();
  }

  // --- 準備 ---
  for (const [key, label] of Object.entries(CONTROLS)) {
    const button = el('button', 'control-button', label);
    button.type = 'button';
    button.dataset.control = key;
    button.addEventListener('click', () => setControl(key));
    $('entry-controls').append(button);
  }
  for (const [key, label] of Object.entries(POSITIONS)) fields.position.add(new Option(label, key));
  for (const [key, label] of Object.entries(HITS)) fields.hit.add(new Option(label, key));
  input.addEventListener('input', renderHint);
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.isComposing) return;   // 日本語の変換を決めるEnterでは追加しない
    event.preventDefault();
    addTyped();
  });
  $('step-add').addEventListener('click', addTyped);
  $('erase-unit').addEventListener('click', eraseUnit);
  $('erase-all').addEventListener('click', () => { input.value = ''; renderHint(); });
  form.addEventListener('submit', submit);
  $('entry-cancel').addEventListener('click', () => { start(); onClose(); });
  start();

  return {
    edit: start,
    // 編集中のコンボが消されたら、登録欄を空に戻す
    forget: (id) => { if (editing?.id === id) start(); },
  };
}
