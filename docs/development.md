# 開発ガイド

セットアップとプラグインの追加手順は [README](../README.md#プラグインを追加する) を参照する。
開発エージェント向けの共通ルールは [AGENTS.md](../AGENTS.md) で管理し、`CLAUDE.md` からも読み込む。

## ツールと設定

[mise](https://mise.jdx.dev/getting-started.html) で Node.js・pnpm・rumdl を揃える。
バージョンは開発用 Node.js と rumdl を [mise.toml](../mise.toml)、pnpm と最低対応 Node.js を
[package.json](../package.json) で管理する。
pnpm の更新時は `packageManager` と `pnpm-lock.yaml` を更新する。
端末固有の設定は Git 管理対象外の `mise.local.toml` に置く。

| タスク | 実行内容 |
| --- | --- |
| `mise run setup` | `pnpm install --frozen-lockfile` |
| `mise run check` | コード・文書の検査、`pnpm plugin:check`、`pnpm graph:check`、`pnpm test` |
| `pnpm graph:check` | スキルの記載漏れ、引き継ぎ先の誤記、経路の循環を検査 |
| `mise run lint:code` | Biome で TypeScript の lint・整形・import 順序を検査 |
| `mise run fix:code` | コードの整形・import 整理・安全な lint 修正 |
| `mise run lint:md` | rumdl で Markdown を検査 |
| `mise run fix:md` | 自動修正し、残った指摘を報告 |
| `mise run lint:text` | textlint で日本語の冗長表現を検査 |
| `pnpm plugin:release --repository Wataru-Toriumi/agent-skills` | コミット済みの変更から Release 本文をプレビュー |

[mise をシェルに有効化](https://mise.jdx.dev/shells.html)すると `pnpm` を直接使える。
有効化しない場合は `mise exec -- pnpm ...` を使う。`mise run` はどちらでも実行できる。
CI の検証内容は [プラグインの更新と配布](plugin-maintenance.md#ci-での検証) を参照する。

## TypeScript

[Biome](https://biomejs.dev/) で `scripts/`・`tests/` の TypeScript を検査する。
設定は [biome.json](../biome.json)、固定バージョンは [package.json](../package.json) で管理する。
推奨ルールに加え、`useConsistentFunctionStyle` の `expression` と `useArrowFunction` をエラーに設定し、
関数は原則 `const name = () => {}` にする。`useConsistentFunctionStyle` は実験的な nursery ルールのため、更新時に挙動を確認する。

メソッド・オーバーロード・ジェネレーターや、`this`・`arguments` が必要な関数は意味を保つ形式にする。
ルールを抑制する場合は、その行に理由を添える。名前付き関数式・default export など、ルールの対象外もレビューで確認する。
arrow 化では初期化前の呼び出しを避け、`asserts` 関数は変数に関数型を明示して型の絞り込みを保つ。

整形はスペース2つ・シングルクォート・行幅100文字とし、import を自動整理する。
`mise run fix:code` の実行後は差分を確認する。CI は警告も失敗扱いとし、自動修正しない。

## Markdown

[rumdl](https://github.com/rvben/rumdl) で README・docs・スキル・参考資料・テンプレートを検査する。
設定は [.rumdl.toml](../.rumdl.toml) で管理する。行長制限（MD013）は無効にする。
文書テンプレートは `<...>` を記入欄に使うため、HTML 判定（MD033）を除外する。
自動修正後は差分を確認する。CI では検査のみを行う。

[textlint](https://textlint.org/) は同じ範囲の文書を対象に、
[冗長表現のルール](https://github.com/textlint-ja/textlint-rule-ja-no-redundant-expression)だけを使う。
設定は [.textlintrc.json](../.textlintrc.json)、除外対象は [.textlintignore](../.textlintignore) で管理する。
指摘は文脈を確認して修正する。段落間の説明の重複や、内容の要否はレビューで判断する。

## 生成スクリプト

`pnpm plugin:new` はひな形をコピーし、カタログに登録する。同名のディレクトリや登録があれば上書きせず終了する。
外部パッケージや事前ビルドは不要で、`node scripts/new-plugin.ts ...` でも直接実行できる。

[Node.js 標準の TypeScript 実行機能](https://nodejs.org/api/typescript.html)を使うため、スクリプトは型を取り除くだけで実行できる構文にする。
実行時に型チェックは行わない。プラグイン内の実装言語は自由。

## スキルと補助資料

公開用のスキルガイドは `site/` の Fumadocs アプリで生成する。カタログに登録された各プラグインの `README.md`、各スキルの `SKILL.md` と、その配下の `references/`・`examples/` の Markdown が対象になる。
ローカルでは `mise exec -- pnpm --dir site install --frozen-lockfile` の後、`mise exec -- pnpm --dir site dev` でプレビューできる。
`main` で対象ファイルが変わると、[公開ワークフロー](../.github/workflows/docs-pages.yml)が静的サイトをビルドして GitHub Pages に配置する。

補助コードはプラグイン内の `scripts/`、スキルの資料は `skills/<skill-name>/references/` などに置く。
プラグイン単位でコピーされるため、外部への相対参照やシンボリックリンクに依存させない。
全体の配置とマニフェストの仕様は [リポジトリの構成](repository-structure.md) を参照する。

## スキル間の引き継ぎを検査する

`pnpm graph:check` は、各スキルの `SKILL.md`、プラグイン共通の判断表（`references/handoffs.md`）、[スキル間の依存関係](skill-graph.md)の一覧を照合する。
判断表のあるプラグインでスキルを追加・改名したら、次の3か所を確認する。

| 更新箇所 | 確認すること |
| --- | --- |
| `SKILL.md` | 判断表にリンクしているか |
| 判断表 | スキルごとに1行あり、スキル名から対応する `SKILL.md` にリンクしているか |
| 依存関係の一覧 | プラグイン名から判断表にリンクし、各スキルが「入力・送り手」か「受け手」に載っているか |

経路を示すスキル名はバッククォートで囲む。資料から始める場合は「入力・送り手」に資料名をそのまま書く。

- **判断表とプラグイン内の一覧**では、`review-specs` のようにスキル名を書く。判断表で別のプラグインを指定するときは `forge:implement-work-item` のようにプラグイン名を付ける。
- **プラグインをまたぐ引き継ぎと並列作業の合流**では、同じプラグインのスキルにもプラグイン名を付ける。

循環の検査には、一覧の「入力・送り手」から「受け手」への経路と、判断表の「終了条件と引き継ぎ先」に明記した経路を使う。循環が見つかったら、表示された経路に差し戻しが混ざっていないか確認する。

差し戻し、プラグイン単位の依頼、並列作業の合流は、スキル名の参照を検査し、循環の検査から除く。条件に応じて適切な工程を選べるかは[評価シナリオ](handoff-evaluation.md)で確かめる。

## スライドの検査を試す

`mise run check` は同梱のテーマ、CSV、図表の整合性も検査する。[Playwright と Chromium](../plugins/sketch/skills/create-slides/references/automatic-checks.md#実行する)を利用できる環境では、次のコマンドでブラウザーのテストも有効にする。Playwright は実行ディレクトリから読み込むため、資料用プロジェクトからテストファイルを絶対パスで指定してもよい。

```sh
SLIDE_BROWSER_TEST=1 node --test tests/slide-quality.test.ts
```
