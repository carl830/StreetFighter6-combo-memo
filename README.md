# StreetFighter6-combo-memo

ストリートファイター6のコンボをまとめる、個人用のWebアプリです。

## 進み具合

- [x] 一覧・絞り込み・並び替え
- [x] 登録・編集・お気に入り(この端末のブラウザに保存)
- [ ] ログインと自動同期(仕組みは作成済み。Firebaseの接続情報を入れると有効になる)

## どのファイルを変えればよいか

| 変えたいもの | ファイル |
| --- | --- |
| 背景・文字・ボタンの色、書体 | `css/theme.css` |
| ボタンを選んだときの動き、画面を開いたときの動き | `css/effects.css` |
| 大きさ、形、配置 | `css/layout.css` |
| 登録欄の形、配置 | `css/entry.css` |
| 名前の横の最初の絵 | `img/portraits/terry.svg`(使う絵の指定は`js/characters/terry.js`) |
| 自分で選んだ絵の馴染ませ方、置き場所 | `css/portrait.css` |
| 絵を選ぶ画面の動き | `js/portrait.js` |
| 技名とコマンド | テリーは`js/characters/terry.js`、全キャラ共通は`js/characters/common.js` |
| 「中央」「パニカン」などの言葉 | `js/labels.js` |
| コマンドや技名の読み取り方 | `js/notation.js` |
| 登録欄の動き、入力ボタンの並び | `js/entry-form.js` |
| 絞り込みと並び替えの条件 | `js/filter.js` |
| カードに出す内容 | `js/card.js` |
| 見本データ | `js/data/sample-combos.js` |
| 保存と読み込みの窓口 | `js/store.js` |
| 端末内への保存 | `js/local-store.js` |
| ログインと同期 | `js/cloud-store.js` |
| Firebaseの接続情報 | `js/firebase-config.js` |
| 画面の組み立てとボタンの処理 | `index.html`、`js/main.js`、`js/dom.js` |

## 手元で開く

`index.html` を直接ダブルクリックしても、ブラウザの制限でコンボが表示されません。
このフォルダで次のコマンドを実行し、`http://localhost:8000` を開いてください。

```
python -m http.server 8000
```

非公式の個人制作で、カプコンとは関係ありません。公式のロゴや画像は使っていません。
