// テリーの技の一覧。
// コンボのデータには技のキー(例: powerChargeH)だけを保存し、技名とコマンドはここから表示する。
// そのため、コマンドで登録しても技名で登録しても同じ技として扱える。
import { move, normals, system } from './common.js';

export default {
  id: 'terry',
  title: 'TERRY',
  portrait: 'img/portraits/terry.svg',   // 名前の横の絵。なければ、この行を消すと名前だけになる

  // 派生技。左の技の直後に、そのボタンを入れると右の技になる
  followUps: {
    passingSway: { MP: 'jumpLariat', MK: 'jumpKnee' },
    sa2: { PP: 'twinGeyser' },
    twinGeyser: { PP: 'tripleGeyser' },
  },

  moves: {
    ...normals,

    // 特殊技
    hammerPunch: move('ハンマーパンチ', '→HP'),
    powerDrive: move('パワードライブ', 'MP・HP'),
    powerShoot: move('パワーシュート', 'MP・HK'),
    powerDunk: move('パワーダンク', 'MP・HK・HK'),
    passingSway: move('パッシングスウェー', 'MP・MK'),
    jumpLariat: move('ジャンプラリアットパンチ', '派生MP', ['ジャンプラリアット']),
    jumpKnee: move('ジャンプニーアタック', '派生MK', ['ジャンプニー']),
    fireKick: move('ファイヤーキック', '↓MK・↓HK', ['ファイアーキック', 'ファイアキック', 'しゃがみ中K・↓強K']),

    // 必殺技
    powerWaveL: move('弱パワーウェイブ', '↓↘→LP'),
    powerWaveM: move('中パワーウェイブ', '↓↘→MP'),
    roundWave: move('ラウンドウェイブ', '↓↘→HP', ['強ラウンドウェイブ']),
    quickBurn: move('クイックバーン', '↓↙←LP'),
    burnKnuckleM: move('中バーンナックル', '↓↙←MP'),
    burnKnuckleH: move('強バーンナックル', '↓↙←HP'),
    powerChargeL: move('弱パワーチャージ', '↓↘→LK'),
    powerChargeM: move('中パワーチャージ', '↓↘→MK'),
    powerChargeH: move('強パワーチャージ', '↓↘→HK'),
    crackShootL: move('弱クラックシュート', '↓↙←LK'),
    crackShootM: move('中クラックシュート', '↓↙←MK'),
    crackShootH: move('強クラックシュート', '↓↙←HK'),
    risingTackleL: move('弱ライジングタックル', '→↓↘LP'),
    risingTackleM: move('中ライジングタックル', '→↓↘MP'),
    risingTackleH: move('強ライジングタックル', '→↓↘HP'),

    // OD必殺技
    powerWaveOD: move('ODパワーウェイブ', '↓↘→PP'),
    quickBurnOD: move('ODクイックバーン', '↓↙←LP+MP'),
    burnKnuckleOD: move('ODバーンナックル', '↓↙←MP+HP', ['↓↙←PP', '↓↙←LP+HP']),
    powerChargeOD: move('ODパワーチャージ', '↓↘→KK'),
    crackShootOD: move('ODクラックシュート', '↓↙←KK'),
    risingTackleOD: move('ODライジングタックル', '→↓↘PP'),

    // スーパーアーツ
    sa1: move('SA1 バスターウルフ', '↓↘→↓↘→K', ['SA1', 'バスターウルフ']),
    sa2: move('SA2 パワーゲイザー', '↓↙←↓↙←P', ['SA2', 'パワーゲイザー']),
    twinGeyser: move('ツインゲイザー', 'SA2中にPP'),
    tripleGeyser: move('トリプルゲイザー', 'ツイン中にPP'),
    sa3: move('SA3 ライジングファング', '↓↘→↓↘→P', ['SA3', 'ライジングファング']),

    // 共通システム
    ...system,
  },
};
