// 「見本を読み込む」を押したときに登録されるコンボ。
// 手順とダメージの出典は SOURCE のページ。D・SAの消費本数は手順から数えたもの。
//
// 手順(steps)の書き方
//   { move: 'powerChargeH' }          技(キーは js/characters/ の一覧にあるもの)
//   { move: 'standHP', note: '1段目' }  補足付きの技
//   { delay: 3 }                        ディレイ3F。フレーム数が不明なら { delay: null }
//   { text: '歩き' }                    一覧にない動作
// null は「未記入」を表す。
const SOURCE = 'https://takukakugamer.com/sf6_terry_combo/';

const combo = (id, { steps, ...fields }) => ({
  id: `sample-${id}`,
  createdAt: id,           // 大きいほど新しい
  character: 'terry',
  control: 'classic',
  position: 'mid',
  hit: 'normal',
  damage: null,
  drive: 0,                // 消費するドライブゲージの本数
  sa: 0,                   // 消費するSAゲージの本数
  advantage: null,         // 終了後の有利フレーム
  version: '',
  source: SOURCE,
  mastery: null,           // 習得度 1〜5
  memo: '',
  favorite: false,
  steps: steps.map((step) => (typeof step === 'string' ? { move: step } : step)),
  ...fields,
});

export const sampleCombos = [
  combo(1, {
    damage: 1700,
    steps: ['crouchMP', 'standLK', 'burnKnuckleM'],
  }),
  combo(2, {
    damage: 2240, drive: 2,
    steps: ['crouchMP', 'powerChargeOD', 'burnKnuckleH'],
  }),
  combo(3, {
    damage: 3450, position: 'corner', hit: 'punish',
    steps: ['crouchMP', 'powerChargeH', 'roundWave', 'powerChargeM', 'risingTackleH'],
  }),
  combo(4, {
    damage: 2160,
    steps: [{ move: 'standHP', note: '1段目' }, 'powerChargeH', 'burnKnuckleH'],
  }),
  combo(5, {
    damage: 2460,
    memo: '強クラックシュートを3ヒットさせないと、クイックバーンで拾えない。',
    steps: [{ move: 'standHP', note: '1段目' }, 'powerChargeH', { delay: null }, { move: 'crackShootH', note: '3ヒット' }, 'quickBurn'],
  }),
  combo(6, {
    damage: 3130, position: 'corner',
    steps: [{ move: 'standHP', note: '1段目' }, 'powerChargeH', 'roundWave', 'powerChargeM', 'risingTackleH'],
  }),
  combo(7, {
    damage: 3690, position: 'corner', hit: 'punish',
    steps: ['crouchHP', 'powerChargeH', 'roundWave', 'powerChargeM', 'risingTackleH'],
  }),
  combo(8, {
    // トリプルゲイザーまでの消費量は出典に明記がないため未記入
    damage: 6200, position: 'corner', hit: 'punish', drive: null, sa: null,
    steps: ['crouchHP', 'powerChargeH', 'roundWave', 'burnKnuckleOD', 'sa2', 'twinGeyser', 'tripleGeyser'],
  }),
  combo(9, {
    damage: 1140,
    steps: ['crouchLK', 'crouchLP', 'burnKnuckleM'],
  }),
  combo(10, {
    damage: 4074, position: 'corner', drive: 3, sa: 3,
    steps: ['crouchLK', 'crouchLP', 'cancelRush', 'crouchLP', 'crouchHP', 'powerChargeH', 'roundWave', 'powerChargeM', { move: 'risingTackleL', note: '1段目' }, 'sa3'],
  }),
  combo(11, {
    damage: 3250, position: 'corner',
    steps: ['jumpHK', { move: 'standHP', note: '1段目' }, 'powerChargeH', 'roundWave', 'risingTackleH'],
  }),
  combo(12, {
    damage: 5070, position: 'corner', sa: 3,
    steps: ['jumpHK', { move: 'standHP', note: '1段目' }, 'powerChargeH', 'roundWave', 'risingTackleL', 'sa3'],
  }),
];
