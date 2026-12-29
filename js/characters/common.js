// 全キャラに共通する技。キャラごとのファイルから読み込んで使う。

// 技1つの情報。aliases には、入力欄で同じ技とみなす別の書き方を並べる。
export const move = (name, classic, aliases = []) => ({ name, commands: { classic }, aliases });

export const normals = {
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
  jumpLP: move('ジャンプ弱P', '空中でLP'),
  jumpMP: move('ジャンプ中P', '空中でMP'),
  jumpHP: move('ジャンプ強P', '空中でHP'),
  jumpLK: move('ジャンプ弱K', '空中でLK'),
  jumpMK: move('ジャンプ中K', '空中でMK'),
  jumpHK: move('ジャンプ強K', '空中でHK'),
};

export const system = {
  driveImpact: move('DI', 'HP+HK', ['ドライブインパクト', 'インパクト']),
  parryRush: move('DR', 'MP+MK・→→', ['ドライブラッシュ', 'ラッシュ', 'パリィラッシュ', 'パリィドライブラッシュ', '生ラッシュ']),
  cancelRush: move('CR', 'MP+MK', ['キャンセルラッシュ', 'キャンセルドライブラッシュ']),
  throwForward: move('前投げ', 'LP+LK'),
  throwBack: move('後ろ投げ', '←LP+LK'),
  dashForward: move('前ステップ', '→→', ['前ステ', 'ダッシュ']),
};
