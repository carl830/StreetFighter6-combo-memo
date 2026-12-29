// 動作確認用の見本データ。登録機能ができたら使わなくなる。
// 手順とダメージの出典は SOURCE のページ。習得度は並び替えを確かめるための仮の値。
//
// 手順(steps)の書き方
//   'powerChargeH'                      技(キーは js/characters/ の一覧にあるもの)
//   { move: 'standHP', note: '1段目' }  補足付きの技
//   { delay: 3 }                        ディレイ3F。フレーム数が不明なら { delay: null }
//   { text: '前ステップ' }              一覧にない動作
// null は「未記入」を表す。
const SOURCE = 'https://takukakugamer.com/sf6_terry_combo/';

const combo = (id, fields) => ({
  id,
  createdAt: id,           // 大きいほど新しい
  character: 'terry',
  control: 'classic',
  starter: null,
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
  ...fields,
});

export const sampleCombos = [
  combo(1, {
    starter: 'crouchMP', damage: 1700, mastery: 5,
    steps: ['crouchMP', 'standLK', 'burnKnuckleM'],
  }),
  combo(2, {
    starter: 'crouchMP', damage: 2240, drive: 2,
    steps: ['crouchMP', 'powerChargeOD', 'burnKnuckleH'],
  }),
  combo(3, {
    starter: 'crouchMP', damage: 3450, position: 'corner', hit: 'punish',
    steps: ['crouchMP', 'powerChargeH', 'roundWave', 'powerChargeM', 'risingTackleH'],
  }),
  combo(4, {
    starter: 'standHP', damage: 2160, mastery: 4,
    steps: [{ move: 'standHP', note: '1段目' }, 'powerChargeH', 'burnKnuckleH'],
  }),
  combo(5, {
    starter: 'standHP', damage: 2460, mastery: 2,
    memo: '強クラックシュートを3ヒットさせないと、クイックバーンで拾えない。',
    steps: [{ move: 'standHP', note: '1段目' }, 'powerChargeH', { delay: null }, { move: 'crackShootH', note: '3ヒット' }, 'quickBurn'],
  }),
  combo(6, {
    starter: 'standHP', damage: 3130, position: 'corner', mastery: 3,
    steps: [{ move: 'standHP', note: '1段目' }, 'powerChargeH', 'roundWave', 'powerChargeM', 'risingTackleH'],
  }),
  combo(7, {
    starter: 'crouchHP', damage: 3690, position: 'corner', hit: 'punish', mastery: 3,
    steps: ['crouchHP', 'powerChargeH', 'roundWave', 'powerChargeM', 'risingTackleH'],
  }),
  combo(8, {
    // トリプルゲイザーまでの消費量は出典に明記がないため未記入
    starter: 'crouchHP', damage: 6200, position: 'corner', hit: 'punish', drive: null, sa: null,
    steps: ['crouchHP', 'powerChargeH', 'roundWave', 'burnKnuckleOD', { move: 'sa2', note: 'トリプルゲイザーまで' }],
  }),
  combo(9, {
    starter: 'crouchLK', damage: 1140, mastery: 5,
    steps: ['crouchLK', 'crouchLP', 'burnKnuckleM'],
  }),
  combo(10, {
    starter: 'crouchLK', damage: 4074, position: 'corner', drive: 3, sa: 3, mastery: 1,
    steps: ['crouchLK', 'crouchLP', 'cancelRush', 'crouchLP', 'crouchHP', 'powerChargeH', 'roundWave', 'powerChargeM', { move: 'risingTackleL', note: '1段目' }, 'sa3'],
  }),
  combo(11, {
    starter: 'jumpHK', damage: 3250, position: 'corner',
    steps: ['jumpHK', { move: 'standHP', note: '1段目' }, 'powerChargeH', 'roundWave', 'risingTackleH'],
  }),
  combo(12, {
    starter: 'jumpHK', damage: 5070, position: 'corner', sa: 3,
    steps: ['jumpHK', { move: 'standHP', note: '1段目' }, 'powerChargeH', 'roundWave', 'risingTackleL', 'sa3'],
  }),
];
