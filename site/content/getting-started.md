---
description: Claude Code または Codex に sketch を入れて、短い文章を推敲してみましょう。
---

# はじめに

スキルはプラグイン単位でインストールします。ここでは、文章や図を扱うプラグイン `sketch` の [polish-writing](../../plugins/sketch/skills/polish-writing/SKILL.md) を試します。お使いの CLI に合わせて進めてください。

## Claude Code で始める

ターミナルでマーケットプレイスを登録し、`sketch` をインストールします。

```sh
claude plugin marketplace add Wataru-Toriumi/agent-skills
claude plugin install sketch@toripeeeeee-plugins
```

新しい Claude Code セッションを開き、次の依頼を入力します。

```text
/sketch:polish-writing 次のお知らせを短くしてください。「金曜日の15時に、設計についてのレビューを実施する予定です。」
```

## Codex で始める

ターミナルでマーケットプレイスを登録し、`sketch` をインストールします。

```sh
codex plugin marketplace add Wataru-Toriumi/agent-skills
codex plugin add sketch@toripeeeeee-plugins
```

新しい Codex セッションで `$sketch:polish-writing` を選び、次のように依頼します。

```text
$sketch:polish-writing 次のお知らせを短くしてください。「金曜日の15時に、設計についてのレビューを実施する予定です。」
```

## 結果を確認する

「金曜15時に設計レビューを予定しています」のように、日時と予定の意味を保った文が返れば、最初の推敲は完了です。

次は [sketch のスキル一覧](../../plugins/sketch/README.md)から、図やスライドの作成も試せます。
