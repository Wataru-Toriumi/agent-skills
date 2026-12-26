# 単一 HTML の自動検査

対象は Marp CLI の標準テンプレートで作った[配布用の単一 HTML](standalone-html.md)。埋め込み前の中間ファイルは別ファイル参照が残る。
スクリプトを含む HTML を Chromium で実行するので、内容を確認した信頼できる資料だけを使う。検査は入力を変更しない。

## 実行する

Node.js 24.12 以上を使う。資料用プロジェクトで Playwright と Chromium が使える場合は導入を省く。新しく用意する場合は[実行環境](rendering.md#実行環境)に従う。

```sh
pnpm add -D playwright
pnpm exec playwright install chromium
```

[check-slides.ts](../scripts/check-slides.ts) と [check-report.ts](../scripts/check-report.ts) を同じ `scripts/` にコピーし、Playwright を導入したディレクトリから実行する。既存の Chromium は環境変数 `CHROMIUM_PATH` に実行ファイルのパスを指定できる。

```sh
node scripts/check-slides.ts slides.html > checks.json
```

JSON の `count` はページ数。`results` には1始まりのページ番号、`screen`（画面）、`print`（印刷用 CSS）、または `data`（集計）、重大度、検査名、該当箇所を出す。ページを特定できない外部参照は `page: null`。抜粋を含む検査結果は作業用に保つ。

| 終了値 | 読み方 |
| --- | --- |
| 0 | エラーなし。警告は個別に確認する |
| 1 | エラーあり。JSON で対象を確認し、原稿や素材を修正する |
| 2 | 実行失敗。入力、ブラウザー、依存関係を確認し、未検査と扱う |

## 指摘を確認する

- エラーは枠外の文字・画像、本文とフッターの重なり、読めない画像、外部へのリクエスト、寸法のないページ、指定した集計の不一致。出典リンクはクリックしない。
- 警告は文字や画像の重なり、切り抜きの可能性、18px 未満の文字、短い最終行、低コントラスト。色は単色で通常4.5対1、大きな文字で3対1を目安にする。装飾や意図した配置まで機械的に直さない。
- 検査は文字と画像の矩形を使う。背景画像上の文字、透過色、SVG 内部の文字、疑似要素のページ番号、動画や操作後の状態は目視で確認する。印刷用 CSS の確認後も、納品する PDF を別途開く。
- 実行できない場合や他形式では[品質レビュー](quality-review.md)の同じ観点を手作業で確認する。自動検査の成否と納品物の確認結果を区別する。

## 同梱の活動報告と CSV を照合する

[活動報告](../assets/report-template.md)と同じ5ページ、4月・目標90%、整数の回答率、同じ SVG 構造と尺度を使う場合だけ次を実行する。末尾の `.` は [report-data.csv](../assets/report-data.csv) と [late-counts.csv](../assets/late-counts.csv) のあるディレクトリ。CSV は同梱と同じ列順で引用符やセル内のカンマを含まないものを使う。

```sh
node scripts/check-slides.ts slides.html --report-data . > checks.json
```

月間の率、表の各行、期限超過件数の合計、SVG の点の高さ・棒の長さとラベルを照合する。見出しの解釈や線の経路は目視で確かめる。別資料では通常の検査と[元データとの照合](data-visualization.md#作成と照合)を行う。
