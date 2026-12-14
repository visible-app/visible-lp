# Visible のページ

https://visible-app.github.io/visible-lp/

1ページだけの静的なサイトです（GitHub Pages）。見た目と動きは `index.html` の中にすべて入っています（12/15 に作り直し）。

## よく変えるところ

- **App Store のリンク**：`index.html` の `https://apps.apple.com/jp/app/id6822317740`（ヘッダーの「ダウンロード」と、2つの「App Storeからダウンロード」の3か所）。
- **サポート・プライバシーポリシー・利用規約**：`index.html` の一番下（`footer`）。
- **メールでのお知らせの欄**：見出しと説明は `index.html` の「新しい版のお知らせ」。登録後に出る文と送る処理は `signup.js`（Kit のフォーム 10083551）。
- **ページのタイトルと説明（リンクのカードの文も）**：`index.html` の `<title>`、`description`、`og:title`・`og:description`。
- **リンクのカードの画像**：`assets/og.jpg`（1200×630）。
- **アイコン**：`assets/icon.png`（アプリのアイコンと同じ物）。

## iPhone の画面の収録

4台の iPhone（最初の画面・分ける・置く・長押し）は、次のファイルがあれば本物の画面収録を流します。ない間は、描いた画面が代わりに動きます。ファイル名とフォルダは変えないでください。

- `assets/lp/hero.mp4`・`split.mp4`・`place.mp4`・`hold.mp4`
- 最初のコマ（読み込み中・「動きを減らす」の設定の時に出す）：`assets/lp/hero.jpg`・`split.jpg`・`place.jpg`・`hold.jpg`

## 今は使っていない物（消さずに残している）

- `assets/visible-30s.mp4`・`assets/visible-30s-poster.jpg`：前の30秒の動画
- `main.js`・`styles.css`・`assets/flow/`・`assets/favicon.png`・`assets/apple-touch-icon.png`：前のページの物
