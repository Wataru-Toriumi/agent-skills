# Marp の記法

## 用途別のひな形

指定のテーマや既存デッキを優先する。新規作成では次の見本から依頼に近いものを選ぶ。見本の枚数や順序は持ち時間と目的に合わせて変える。

| 用途 | ひな形 | 使う素材 |
| --- | --- | --- |
| 提案 | [レビューを小さく始める](../assets/deck-template.md) | 表紙の branches.svg、進捗アイコン、review-flow の図と編集用ソース |
| 技術説明 | [検索結果が一つ前に戻るのはなぜ？](../assets/technical-template.md) | [応答順の模式図](../assets/images/search-order.svg)。図、表、コードで同じ例を追う |
| 活動報告 | [4月の問い合わせ対応](../assets/report-template.md) | [受付集計](../assets/report-data.csv)、[分類別集計](../assets/late-counts.csv)、[推移図](../assets/images/response-trend.svg)、[内訳図](../assets/images/late-counts.svg) |

利用する Marp とブラウザーを確認する。選んだ Markdown を `slides.md` としてコピーし、同じ場所に[テーマ CSS](../assets/theme.css)と必要な CSV、`images/` に該当する図とソースを置く。
活動報告の数値は架空の例。実データに差し替え、[計算例と照合手順](data-visualization.md#活動報告の計算例)に沿って画像と文章も更新する。納品前に実データの共有範囲を確認する。

## 同梱テーマの使い方

[レイアウト](layouts.md)と[文字・余白の目安](design.md#視線と余白を設計する)を使う。
[テーマ](themes.md)を選ぶ。標準のひな形の表紙は濃紺の背景で左揃えにし、本文は明るい背景で見出し位置をそろえる。ヘッダー、フッター、ノート、サンプル画像も依頼内容に合わせて差し替える。
最後は目的に合う見出しで締める。短い資料に表紙や「まとめ」を足して指定枚数を超えない。

発表用 HTML ではフェード、動的 SVG と停止操作を確認し、PDF と動きを減らす設定には静止版を使う。

編集用の Markdown・CSS・画像をまとめ、指定がなければ発表用 HTML と配布用 PDF を生成する。HTML は画像・CSS・JavaScript を埋め込み、ダウンロードした1ファイルでオフライン再生を確認する。コマンド、形式ごとの確認事項と PPTX の編集可否は [描画と出力](rendering.md)、埋め込みは [HTML の単一ファイル化](standalone-html.md) を参照する。
描画できない場合は編集用ソースと必要な環境を渡す。納品時に使用した Marp の版と確認した形式を添える。

## デッキとページの設定

先頭に front matter を置き、スライド間を `---` で区切る。

```markdown
---
marp: true
theme: sketch-slides
size: 16:9
paginate: true
lang: ja
title: "発表タイトル"
---

<!-- _class: lead cover -->
<!-- _paginate: false -->

# 発表タイトル

---

## このページで伝える結論

結論を支える根拠。
```

`theme` は全体に適用する。`class` や `paginate` は指定ページ以降に続き、`_class` や `_paginate` はそのページだけに適用する。
同梱テーマの `lead` は濃色背景の指定。テーマ名だけでは CSS は読み込まれないため、CLI の `--theme-set` またはエディターのテーマ設定で登録する。
表紙を置く場合は `_class: lead cover` とし、タイトルと補足を上下中央・左揃えにする。`message` クラスと下部メッセージは付けない。
`cover` は表紙だけに適用する。既存の `summary` でも出典を含むフッターを表示する。

## 下部に固定するスライドメッセージ

本文とは別に判断条件を強調するときだけ、`message` と末尾の `takeaway` を使う。要点欄がなければ余白を本文や図に戻す。

```markdown
<!-- _class: message -->

## 変更の目的ごとに差分を分ける

構造の整理と機能追加では、確認する動作が異なります。

<p class="takeaway">分けると動かない変更は一緒に扱います。</p>
```

既存の `message` ページでは末尾の引用ブロックも要点欄として扱う。通常の引用で終える場合は `message` を外す。引用と要点を併記する場合は要点を最後に置く。
濃色ページでは `_class: lead message` を使う。
メッセージは下端から64pxの位置に固定し、本文には専用の余白を確保する。短い1〜2行に収め、長い理由は本文へ移す。
出典などの `footer` とページ番号は、その下の領域を使う。進捗アイコンとの間にも余白を確保する。

## 最下端の進捗バー

同梱テーマは最下端に高さ6pxの進捗バーを表示し、ページごとに8pxの隙間で区切る。表紙を除いたページ位置を表し、現在までの区切りを強調色、残りを薄い色で示す。
表紙を含む5枚なら4区切りになり、最後のページですべて埋まる。時間の経過や発表時間の割合ではない。

バーを使う場合は先頭を表紙にし、`paginate: true` と表紙の `_paginate: false` を使う。表紙もページ数には含め、`skip`・`hold` による番号の変更は使わない。
Marp が生成するページ番号と総数から幅を計算するため、追加・削除・並べ替え後はHTML・PDFを再生成する。

CSS の型付き `attr()` に対応するブラウザーが必要。HTMLの閲覧先とPDFの変換用ブラウザーで確認し、未対応ならバーを表示せずページ番号を残す。
表紙がない資料やバーが不要な場合は front matter に `class: no-progress` を指定する。ページの `_class` で上書きする場合も `no-progress` を含める。ページ番号は独立して使える。
HTML専用の `--bespoke.progress` は併用しない。ページ送り・戻り、PDFの先頭・途中・末尾で長さを確認する。

### 配色・区切り・アイコン

テーマの `--progress-height`・`--progress-gap` で太さと隙間、`--progress-color`・`--progress-track` で通過部分と残りの色を変える。濃色ページの指定は `section.lead` にある。

ひな形の `footer` にある `progress-marker` は任意。現在の区切りの中央に20pxのSVGを一つ置く。
`img` の `src` と `alt` を替えれば画像と説明を変更できる。アイコンだけで内容を説明せず、ページ番号とスライドの見出しを残す。
不要なら `progress-marker` の `span` を削除する。位置はページ番号と総数から自動計算するため、ページ数・順序の変更に追従する。
表紙は `_footer: ""` で非表示にする。出典が必要なページでは `_footer` でそのページの出典を指定する。

HTMLでは同じ `view-transition-name` を持つ画像がページ間を滑らかに移動する。各ページのマーカーは一つにし、ページ送り・戻りの両方向を確認する。
動きを減らす設定や未対応のブラウザーでは移動の演出を省き、PDFでは各ページの現在位置に静止表示する。

フッターのHTMLを使うため、変換時に `--html` を付ける。利用者が管理するテンプレートと画像を使い、外部のHTMLをそのまま組み込まない。

## 画像と図

```markdown
![w:900 構成要素と接続先](images/architecture.svg)
```

図の比率を保ち、表示幅と高さを確認する。背景に写真を置く場合の例は `![bg right:40%](images/photo.jpg)`。
背景画像は切り抜かれることがあるため、図表のラベルを隠さない。必要なら `bg contain` を使う。
画像の説明は代替テキストに、判断に必要な結論や出典は見える本文にも残す。
図のラベルにも [改行と折り返し](design.md#改行と折り返し)の基準を適用し、ノード・矢印・グループ名を確認する。図単体と埋め込み後の HTML・PDF の両方で調べ、不自然な改行は図のソース側で文言・幅・配置を調整して再描画する。

Mermaid は先に画像化する。独自の HTML や JavaScript を埋め込む前に、その機能が利用先で対応しているかを確かめる。

提案用のひな形には [Mermaid ソース](../assets/images/review-flow.mmd)、[静止 SVG](../assets/images/review-flow.svg)、[動的 SVG](../assets/images/review-flow-animated.svg) を同梱している。
編集用ソースでは `images/` の配置を保つ。図を変えたら両方の SVG と HTML・PDF を再生成し、[配布用 HTML に埋め込む](standalone-html.md)。
Mermaid 12.3以降に対応した CLI で、デッキのディレクトリから次のように描画する。

```sh
pnpm exec mmdc -i images/review-flow.mmd -o images/review-flow-animated.svg -b transparent
pnpm exec mmdc -i images/review-flow.mmd -o images/review-flow.svg -b transparent -C images/review-flow-static.css
```

`step` で矢印の再生順、`stepDuration` で各経路の秒数を指定する。同じソースから静止版も作り、[静止版の CSS](../assets/images/review-flow-static.css)で動きの重ね描きだけを隠す。
ひな形のように全体の流れを一枚で概観する場合、`animated-flow` は「動きを表示」で動的SVGと静止SVGを切り替える。HTMLでは繰り返し再生し、印刷・PDFと動きを減らす設定では静止版を使う。
工程ごとに止めて話す場合は、繰り返し再生を使わず[工程別の手順](flow-animation.md)に従う。
動きは説明用で、実処理の実行状態や所要時間を示さない。スライドの再表示や再開時は途中から再生されることがあるため、先頭からの説明が必要なら再生時刻を制御できる埋め込み方を選ぶ。
HTMLでマーカーの移動・順番・停止操作・再表示を確認する。PDFでは静止版が選ばれ、経路とラベルが一致することを確認する。

## 発表者ノート

ディレクティブ以外の HTML コメントをノートとして使える。
ノートは配布ファイルに含まれることがあるため、読者へ渡してはいけない情報は書かない。
重要な条件や出典をノートだけへ隠さない。

## 公式資料

- [ディレクティブ](https://marpit.marp.app/directives)
- [画像](https://marpit.marp.app/image-syntax)
- [テーマ CSS](https://marpit.marp.app/theme-css)
- [発表者ノート](https://marpit.marp.app/usage?id=presenter-notes)
