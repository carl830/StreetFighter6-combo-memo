// 入力された文字を、技・ディレイ・自由記入のどれかに読み替える。画面には触れない。
// 「→↓↘HP」「623HP」「強ライジングタックル」は、どれも同じ技になる。

const ARROWS = { 1: '↙', 2: '↓', 3: '↘', 4: '←', 5: '', 6: '→', 7: '↖', 8: '↑', 9: '↗' };
const STRENGTH = { L: '弱', M: '中', H: '強' };

// 全角・半角、大文字・小文字、空白の違いをなくす
const clean = (text) => text.normalize('NFKC').replace(/\s+/g, '').toUpperCase();

// 略した技名を、一覧の技名にそろえる
const expandName = (text) => clean(text)
  .replace(/([LMH])([PK])$/, (_, strength, button) => STRENGTH[strength] + button)
  .replace(/^(屈|下)(?=[弱中強][PK]$)/, 'しゃがみ')
  .replace(/^立(?=[弱中強][PK]$)/, '立ち')
  .replace(/^(ジャンプ|J\.|[↖↑↗])(?=[弱中強][PK]$)/, 'J')
  .replace(/^(?=[弱中強][PK]$)/, '立ち')
  .replace(/パワチャ/, 'パワーチャージ')
  .replace(/クラック(?!シュート)/, 'クラックシュート')
  .replace(/ライジング(?!タックル|ファング)/, 'ライジングタックル');

const toCommand = (text) => clean(text).replace(/[1-9]/g, (digit) => ARROWS[digit]);

// 同じコマンドとみなす書き方(SAの強弱、ODの「LP+MP」など)
function commandVariants(command) {
  return [
    command,
    command.replace(/(?<=[↖↑↗←→↙↓↘]{4,})[LMH]([PK])$/, '$1'),
    command.replace(/(?<=[↖↑↗←→↙↓↘]{3})[LMH]([PK])\+?[LMH]\1$/, '$1$1'),
  ];
}

// ディレイを除いた、最後の技のキー
const lastMove = (steps) => steps.filter((step) => !('delay' in step)).at(-1)?.move;

// 入力欄の末尾から「ひとまとまり」を消す。
// 方向(→↓↘)、ボタン(HP)、ディレイ(ディレイ3F)、技名は、それぞれ1回で消える。
const LAST_UNITS = [
  /(?:ディレイ\d*F?|\d+F|SA\d?|D[IR]|CR|PP|KK|[LMH][PK]|SP|AUTO)$/i,
  /[↖↑↗←→↙↓↘1-9]+$/,
  /[^↖↑↗←→↙↓↘>＞+・\s]+$/,
];
export function eraseLastUnit(text) {
  const rest = text.replace(/[>＞+・\s]+$/, '');
  const unit = LAST_UNITS.find((pattern) => pattern.test(rest));
  return unit ? rest.replace(unit, '').trimEnd() : '';
}

export function createNotation(character) {
  const byName = new Map();
  const byCommand = new Map();
  for (const [key, { name, commands, aliases }] of Object.entries(character.moves)) {
    byCommand.set(clean(commands.classic), key);
    for (const text of [name, ...aliases]) {
      byName.set(clean(text), key);
      byCommand.set(clean(text), key);
    }
  }

  function findMove(text, control) {
    const named = byName.get(clean(text)) ?? byName.get(expandName(text));
    if (named) return named;
    if (control === 'modern') return undefined;   // モダンの入力は、クラシックのコマンドとして読まない
    return commandVariants(toCommand(text)).map((c) => byCommand.get(c)).find(Boolean);
  }

  const followUp = (previous, text) => character.followUps?.[previous]?.[clean(text)];

  // 手順1つを読む。previous は直前の技のキー(派生技の判定に使う)
  function parseOne(text, control, previous) {
    const plain = clean(text);
    if (control === 'classic') {
      if (followUp(previous, text)) return [{ move: followUp(previous, text) }];
      // 「MP・MK・MP」のように、元の技から派生までを続けて書いた場合
      const [, base, last] = plain.match(/^(.+)・(.+)$/) ?? [];
      const baseMove = base && findMove(base, control);
      if (followUp(baseMove, last ?? '')) return [{ move: baseMove }, { move: followUp(baseMove, last) }];
    }
    const delay = plain.match(/^(?:ディレイ)?(\d{1,3})F$|^ディレイ(\d{0,3})$/);
    if (delay) return [{ delay: Number(delay[1] ?? delay[2]) || null }];

    if (plain.startsWith('遅らせ') && plain.length > 3) {
      return [{ delay: null }, ...parseOne(plain.slice(3), control, previous)];
    }
    if (findMove(text, control)) return [{ move: findMove(text, control) }];

    // 「立ち強P(1段目)」「立ち強P1段目」のような補足
    const noted = text.normalize('NFKC').trim().match(/^(.+?)\s*(?:\((.+)\)|(\d+(?:段目|ヒット)))$/);
    const key = noted && findMove(noted[1], control);
    if (key) return [{ move: key, note: noted[2] ?? noted[3] }];
    return [{ text: text.trim() }];
  }

  return {
    // 「>」でつないだ手順は、まとめて読む。before は、すでに入力済みの手順
    parse(text, control, before = []) {
      const steps = [];
      for (const part of text.split(/[>＞\n]/)) {
        if (part.trim()) steps.push(...parseOne(part, control, lastMove([...before, ...steps])));
      }
      return steps;
    },

    // 直前の技から出せる派生技のキー
    followUpsOf: (steps) => Object.values(character.followUps?.[lastMove(steps)] ?? {}),

    // 入力の途中で出す候補
    suggest(text, control, limit = 5) {
      const name = clean(text);
      if (!name || text.includes('>')) return [];
      const longName = expandName(text);
      const command = toCommand(text);
      return Object.entries(character.moves).filter(([, m]) =>
        [m.name, ...m.aliases].some((n) => clean(n).includes(name) || clean(n).includes(longName)) ||
        (control === 'classic' && clean(m.commands.classic).startsWith(command)),
      ).slice(0, limit).map(([key]) => key);
    },
  };
}

// 手順1つを、表示する技名とコマンドに直す
export function describeStep(step, control, character) {
  if ('delay' in step) return { name: 'ディレイ', command: step.delay ? `${step.delay}F` : '', isDelay: true };
  if ('text' in step) return { name: step.text, command: '' };
  const move = character.moves[step.move];
  const name = move?.name ?? step.move;
  return { name: step.note ? `${name}(${step.note})` : name, command: move?.commands[control] ?? '' };
}

// 始動技は、ディレイを除いた最初の手順。一覧にない動作なら、書かれた文字をそのまま使う
export function starterOf(steps) {
  const first = steps.find((step) => !('delay' in step));
  return first ? first.move ?? first.text : '';
}
export const starterName = (starter, character) => character.moves[starter]?.name ?? starter;
