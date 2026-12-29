# agent-skills

DevOps のワークフローを補助する、Claude Code・Codex 向けのスキル集。
要求整理・設計、実装・レビュー、テスト設計、監視・障害対応・運用改善を支援する。
用途ごとにプラグインとしてまとめ、必要なスキルを選んで利用できる。

[スキルガイド](https://wataru-toriumi.github.io/agent-skills/)では、全プラグインのスキルを検索し、手順・例・参考資料を読める。

## プラグイン一覧

| プラグイン | 用途 | スキル |
| --- | --- | --- |
| [ink](plugins/ink/README.md) | 要求整理・文書作成と要求・仕様・設計のレビューを支援する | `clarify-requirements`、`review-requirements`、`write-prd`、`write-specs`、`review-specs`、`write-work-item`、`write-design-doc`、`write-adr`、`review-design` |
| [forge](plugins/forge/README.md) | 要求の実装・検証からコミット・PR・レビューまでを支援する | `implement-work-item`、`refactor-code`、`tidy-code`、`commit-changes`、`create-pr`、`review-code`、`address-pr-comments` |
| [sketch](plugins/sketch/README.md) | 文章・図・スライド・試作品・操作デモ・字幕付き動画・HTMLの説明ページを作る | `polish-writing`、`draw-mermaid`、`create-prototype`、`create-demo`、`create-slides`、`caption-video`、`explain-visually` |
| [probe](plugins/probe/README.md) | テスト設計・形式手法による検証を支援する | `plan-tests`、`design-tests`、`review-test-cases`、`verify-formally` |
| [pulse](plugins/pulse/README.md) | 監視・障害対応・振り返りを通じて運用を改善する | `plan-monitoring`、`respond-to-incident`、`write-postmortem`、`improve-operations`、`optimize-log-volume` |
| [learn](plugins/learn/README.md) | スキルの利用記録から改善案を作り、評価ケースと次の実案件で効果を確かめる | `improve-skill` |

各プラグインの役割と未対応の範囲は [DevOps サイクルとの対応](docs/devops-coverage.md) を参照する。

ink は成果物を毎回推敲する。ink・forge・probe・pulse の文章の推敲や図解には [sketch](plugins/sketch/README.md#他のプラグインから利用する) を利用できる。
Marp・Google スライドの発表資料や HTML の説明ページも、依頼に合わせて作成する。sketch の導入は任意。

pulse の運用実績から設計の前提を見直すときは、ink で設計をレビューする。改善策は ink で要求・作業項目にし、forge で実装・検証へ進められる。
依頼された範囲で必要な工程を選び、実装の完了と運用での効果確認を分ける。使い方は [pulse の連携](plugins/pulse/README.md#改善策を実装へつなぐ) を参照する。

要求・設計から検証へ、検証結果から修正へ、設計・実装の変更から監視へも連携できる。
次のスキルや差し戻し先は[スキル間の依存関係](docs/skill-graph.md)で、渡す情報や再開の手順は[工程間の引き継ぎと再開](docs/factory-workflow.md)で確認できる。

## プラグインを追加する

[mise](https://mise.jdx.dev/getting-started.html) を導入し、リポジトリのルートで実行する。

```sh
mise trust
mise install
mise run setup
mise run check
```

次のコマンドで `plugins/my-tools/` を作成し、名前と説明から README を生成してカタログへ登録する。
`getting-started` はスキルガイドの「はじめに」で使うため、プラグイン名には指定できない。
mise をシェルに有効化していない場合は、`pnpm` を `mise exec -- pnpm` に置き換える。

```sh
pnpm plugin:new my-tools --description '日常の開発作業に使うツール'
```

`skills/<skill-name>/SKILL.md` にスキルを追加する。各ファイルの先頭には
`name` と `description` を含む YAML frontmatter を置く。
用途が決まったらサンプルの `plugin-check/` は削除してよい。

設定とスクリプトの仕様は [開発ガイド](docs/development.md)、ファイルの配置は
[リポジトリの構成](docs/repository-structure.md) を参照する。

## Claude Code で使う

プラグインを追加した後、リポジトリのルートで実行する。

```sh
claude plugin validate ./plugins/my-tools
claude plugin validate .
claude plugin marketplace add .
claude plugin install my-tools@toripeeeeee-plugins
```

新しいセッションで `/my-tools:plugin-check` を実行して読み込みを確認する。
開発中は `claude --plugin-dir ./plugins/my-tools` で直接読み込むこともできる。

## Codex で使う

`codex plugin` を提供する CLI で、リポジトリのルートから実行する。

```sh
codex plugin marketplace add .
codex plugin list --marketplace toripeeeeee-plugins --available --json
codex plugin add my-tools@toripeeeeee-plugins
```

新しいセッションでスキル選択から `plugin-check` を選び、読み込み確認を依頼する。
ChatGPT デスクトップアプリ側で利用する場合は、アプリを再起動し、
プラグイン一覧からこのマーケットプレイスを選んでインストールする。

## 更新方法

対象プラグインの変更後、バージョンを更新し、検証する。

```sh
# 更新内容をプレビュー
pnpm plugin:version my-tools patch --dry-run

# 両マニフェストの version を更新
pnpm plugin:version my-tools patch

# 整合性チェックとテスト
mise run check
```

`patch` は変更に応じて `minor`・`major` に置き換える。差分を確認してコミット・pushする。
main へのマージ後、検証に成功するとプラグインごとの [GitHub Release](https://github.com/Wataru-Toriumi/agent-skills/releases) が作成される。
更新種別の選び方、配布時の注意点、CI の詳細は [プラグインの更新と配布](docs/plugin-maintenance.md) を参照する。
