// テリーの技の一覧。
// コンボのデータには技のキー(例: powerChargeH)だけを保存し、技名とコマンドはここから表示する。
// そのため、コマンドで登録しても技名で登録しても同じ技として扱える。
const move = (name, classic) => ({ name, commands: { classic } });

export default {
  id: 'terry',
  title: 'TERRY',
  moves: {
    // 通常技
    standLP: move('立ち弱P', 'LP'),
    standMP: move('立ち中P', 'MP'),
    standHP: move('立ち強P', 'HP'),
    standLK: move('立ち弱K', 'LK'),
    standMK: move('立ち中K', 'MK'),
    standHK: move('立ち強K', 'HK'),
    crouchLP: move('しゃがみ弱P', '↓LP'),
    crouchMP: move('しゃがみ中P', '↓MP'),
    crouchHP: move('しゃがみ強P', '↓HP'),
    crouchLK: move('しゃがみ弱K', '↓LK'),
    crouchMK: move('しゃがみ中K', '↓MK'),
    crouchHK: move('しゃがみ強K', '↓HK'),
    jumpHK: move('ジャンプ強K', '空中でHK'),

    // 必殺技
    powerWaveL: move('弱パワーウェイブ', '↓↘→LP'),
    powerWaveM: move('中パワーウェイブ', '↓↘→MP'),
    roundWave: move('ラウンドウェイブ', '↓↘→HP'),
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
    burnKnuckleOD: move('ODバーンナックル', '↓↙←PP'),
    powerChargeOD: move('ODパワーチャージ', '↓↘→KK'),
    crackShootOD: move('ODクラックシュート', '↓↙←KK'),
    risingTackleOD: move('ODライジングタックル', '→↓↘PP'),

    // スーパーアーツ
    sa1: move('SA1 バスターウルフ', '↓↘→↓↘→K'),
    sa2: move('SA2 パワーゲイザー', '↓↙←↓↙←P'),
    sa3: move('SA3 ライジングファング', '↓↘→↓↘→P'),

    // 共通システム
    cancelRush: move('キャンセルラッシュ', 'MP+MK'),
  },
};
