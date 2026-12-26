# 資料の目的に合わせてテーマを選ぶ

依頼で指定されたテーマ、ブランド、既存資料のデザインを優先する。新規で指定がないときは、読み手が最も時間を使う場面で選ぶ。迷ったら標準の `sketch-slides` を使う。テーマは原則1資料に一つ。ページ内の配置は[レイアウト](layouts.md)で変える。

| 主な場面 | テーマ | 特徴と確認点 |
| --- | --- | --- |
| 短い説明や印刷配布 | [sketch-minimal](../assets/themes/minimal.css) | 白背景、細い横罫、広い余白。明るい背景にロゴが埋もれないか見る |
| 経営会議や選択肢の比較 | [sketch-executive](../assets/themes/executive.css) | 深緑と金、明朝の見出し、行間を詰めた表。列と行の対応を確かめる |
| 設計説明やコードの読み合わせ | [sketch-technical](../assets/themes/technical.css) | 左の縦線、方眼の表紙、コードと注釈の並置。長い行を抜粋する |
| 製品紹介や事例発表 | [sketch-editorial](../assets/themes/editorial.css) | 暖色の紙面、下寄せの表紙、明朝の大きな数字。写真の主題と文字を離す |
| 暗い会場や短い講演 | [sketch-dark](../assets/themes/dark.css) | 濃色の本文、明るい強調と図の下地。透過画像の文字や細線を実寸で見る |
| 数値報告や目標との差の検討 | [sketch-data](../assets/themes/data.css) | 数値を大きく、桁幅をそろえ、表は交互に着色。期間と単位を残す |
| 研修や入門講座 | [sketch-friendly](../assets/themes/friendly.css) | 緑とクリーム色、丸い比較欄、点線の区切り。欄内の折り返しを見る |

## Marp で切り替える

ひな形の相対配置を保ち、共通の [theme.css](../assets/theme.css) を原稿と同じ場所、追加 CSS を `themes/` に置く。

1. 例として活動報告を `slides.md` にコピーし、front matter の `theme: sketch-slides` を `theme: sketch-data` に替える。`_class` はそのまま使う。
2. [描画と出力](rendering.md)と[単一 HTML 化](standalone-html.md)の全コマンドで `--theme-set ./theme.css` を `--theme-set ./theme.css ./themes/` に替える。追加 CSS は `sketch-slides` を継承する。エディターにも両方を登録する。
3. 先に表紙と最も密なページを描画する。意図した配色・文字・表・図になっているかを調べ、決めたテーマで全ページを再出力する。編集用には共通 CSS と選んだ追加 CSS を両方含める。

```sh
pnpm exec marp slides.md --html --theme-set ./theme.css ./themes/ -o slides.raw.html
```

背景、本文、補足、強調、薄い背景、表見出しはそれぞれ `--paper`、`--ink`、`--muted`、`--accent`、`--tint`、`--table-head` で調整する。`section.lead` も確認する。外部 SVG の色や書体は自動で変わらない。Google スライドと PowerPoint は表の特徴を参考に、対象アプリのテーマとレイアウトを使う。
