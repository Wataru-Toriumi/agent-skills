# ink

要求整理・文書作成と、要求・仕様・設計のレビューを支援する Claude Code / Codex 用プラグイン。

変更履歴は [GitHub Releases](https://github.com/Wataru-Toriumi/agent-skills/releases?q=ink) を参照する。

## スキル

| スキル | 答える問い | 既定の出力先 |
| --- | --- | --- |
| [clarify-requirements](skills/clarify-requirements/SKILL.md) | 要望の背景は何か、何が分かれば要求を決められるか | 会話 |
| [review-requirements](skills/review-requirements/SKILL.md) | 整理した要求に抜け・矛盾・曖昧さがないか、次に何を確認すべきか | 会話 |
| [write-prd](skills/write-prd/SKILL.md) | 誰の、どの課題を、どこまで解決するか | `docs/prd/<topic>.md` |
| [write-specs](skills/write-specs/SKILL.md) | 誰がどの状態で何をすると、どんな結果になるか | `docs/specs/<feature>.md` |
| [review-specs](skills/review-specs/SKILL.md) | 操作や状態ごとの期待結果に抜けや矛盾はないか | 会話 |
| [write-work-item](skills/write-work-item/SKILL.md) | イニシアチブ・エピック・ストーリーで何を目指し、どこまで届けるか | `docs/work-items/<type>/<topic>.md` |
| [write-design-doc](skills/write-design-doc/SKILL.md) | 要求をどう実現し、どう検証するか | `docs/design/<topic>.md` |
| [write-adr](skills/write-adr/SKILL.md) | なぜその設計判断を選び、何を受け入れたか | `docs/adr/<番号>-<topic>.md` |
| [review-design](skills/review-design/SKILL.md) | どの条件で設計が要求を満たし、どこで破綻するか | 会話 |

書式と保存先はユーザーの指定・リポジトリの慣例を優先する。チャット上の草案はファイルに保存しない。
文書作成スキルの `assets/` に Markdown のひな形を同梱している。

## 想定実行順序

要求整理から設計検証までの一例。点線の工程は必要に応じて選ぶ。各スキルは単独でも使える。

```mermaid
---
config:
  theme: base
  look: classic
  fontFamily: sans-serif
  themeVariables:
    primaryColor: "#F1F5F9"
    primaryTextColor: "#0F172A"
    primaryBorderColor: "#64748B"
    lineColor: "#64748B"
    tertiaryColor: "#F8FAFC"
    clusterBkg: "#F8FAFC"
    clusterBorder: "#CBD5E1"
    edgeLabelBackground: "#FFFFFF"
  flowchart:
    wrappingWidth: 300
    curve: linear
    nodeSpacing: 32
    rankSpacing: 40
---
flowchart TD
    clarify("要求を深掘り<br/>clarify-requirements") <--> requirements("要求をレビュー<br/>review-requirements")
    requirements --> prd("要求を文書化<br/>write-prd")
    prd --> design("実現方法を設計<br/>write-design-doc")
    prd -.-> specs("条件別の振る舞いを記録<br/>write-specs")
    specs -.-> specReview("仕様をレビュー<br/>review-specs")
    specReview -.-> design
    design --> review("設計を検証<br/>review-design")
    prd -.-> items("作業項目へ分割<br/>write-work-item")
    design -.-> adr("選択理由を残す<br/>write-adr")
    classDef optional fill:#FFFFFF,stroke:#64748B,color:#0F172A,stroke-dasharray:4 3
    class specs,specReview,items,adr optional
```

要求レビューの指摘をもとに深掘りへ戻る。途中の会話メモにも、PRD化した後にも使える。

`write-specs` は利用者の操作に沿って機能仕様書を作成する。[申請取消の例](skills/write-specs/examples/cancellation.md)のように、複雑なやり取りは図で、条件ごとの違いは表で示す。既存コードやテストから現行仕様を復元し、仕様変更が設計・実装・テスト・試作に及ぼす影響も整理できる。
`review-specs` は、仕様書や変更差分から、実装者とテスト担当者で解釈が分かれそうな箇所を具体例で示す。

設計レビュー後も必要に応じて設計・作業項目を見直す。ADR は検討中にも作成でき、レビューの完了を採用の合意とは扱わない。

pulse の改善策から要求や作業項目を作る場合は、問題の根拠・対策の採否・効果の測定条件を引き継ぐ。
実装も依頼に含まれ、対象と受け入れ条件が揃えば、利用可能な forge の `implement-work-item` へつなぐ。
条件が揃った既存の作業項目は、そのまま渡せる。PRD や外部チケットの新設は必須ではない。

検証方法やケースの具体化には、利用可能な probe の `plan-tests`・`design-tests`・`review-test-cases`・`verify-formally` を使える。
要求・設計の版、受け入れ条件、失敗経路を渡し、戻った方針・ケース・結果を元の要求と照合する。実装がない段階でも計画でき、未決の合否基準は未決のまま残す。

設計変更で既存の監視や初動が変わる場合は、利用可能な pulse の `plan-monitoring` へ変更前後の挙動と運用条件を渡す。
戻った監視案・不足する計測・未決事項を設計へ反映し、設計済みと運用への適用済みを分ける。

## 出力の基本構成

| 文書 | 基本構成 |
| --- | --- |
| 要求整理 | 目的と範囲・根拠を伴う要求・未決事項と次の確認 |
| 要求レビュー | 先に解消する点・未決でも進められる点・確認範囲 |
| ADR | 決定・背景と理由・受け入れる不利益 |
| Design Doc | 目的・提案する設計・検証計画 |
| PRD | 課題と目的・スコープ・要求と受け入れ条件 |
| 機能仕様書 | 条件ごとの操作・応答・状態遷移・副作用・未決事項 |
| 仕様レビュー | 問題が起きる具体例・根拠・影響・判断が必要な点 |
| イニシアチブ・エピック・ストーリー | 目的・範囲・成果や完了の確認方法・親子のつながり |
| 設計レビュー | 指摘・未確認事項・確認範囲と残るリスク |

要求整理・文書作成・レビューの成果物は、毎回 `sketch:polish-writing` で推敲する。`sketch` が未導入なら各スキルで文章を整える。
レビューの依頼だけで設計やコードを書き換えない。

## 導入

利用するツールでマーケットプレイスを登録し、インストールする。

```sh
claude plugin marketplace add Wataru-Toriumi/agent-skills
claude plugin install ink@toripeeeeee-plugins
```

```sh
codex plugin marketplace add Wataru-Toriumi/agent-skills
codex plugin add ink@toripeeeeee-plugins
```

## 任意の作図連携

図が必要な場合は、別途導入した `sketch` プラグインの `draw-mermaid` スキルと連携する。
未導入でも文書作成はできる。
`sketch` は同じマーケットプレイスから `claude plugin install sketch@toripeeeeee-plugins` または
`codex plugin add sketch@toripeeeeee-plugins` で個別に導入する。

## 利用例

Claude Code では `/ink:<スキル名>`（例: `/ink:write-work-item`）で呼び出す。
Codex ではインストール後のスキル一覧から該当スキルを選ぶか、スキル名を指定して依頼する。

- 「clarify-requirements で、申請の見落としを減らしたいという要望を、質問しながら深掘りして」
- 「clarify-requirements で、このヒアリングメモから要求と未決事項を整理して」
- 「review-requirements で、整理した要求をレビューして。追加で深掘りすべき点を示して」
- 「write-prd で、この分析メモから社内申請の PRD を作成して。対象は申請者と承認者」
- 「write-specs で、申請取消の仕様書を作って。通信断の後に取消を再送した場合の申請状態と通知件数も整理して」
- 「write-specs で、コードとテストから現行のクーポン利用条件を復元して。期限当日も使えるようにした場合の影響を教えて」
- 「review-specs で、申請取消の仕様をレビューして。通信断の後に再送したとき、申請状態と通知件数の合否を判断できるか確かめて」
- 「write-work-item で、この PRD をイニシアチブ・エピック・ストーリーに整理して」
- 「write-work-item で、このストーリーの説明と受け入れ条件を更新して。親エピックとの整合も確認して」
- 「write-design-doc で、この PRD と既存コードから通知機能を設計して。再送と重複通知も考慮して」
- 「review-design で、この注文 API の設計をレビューして。同時実行・再送・依存先の停止を確認して」
- 「write-adr で、このメモをもとに同期処理からキュー方式への変更判断を記録して」
- 「write-adr で、既存 ADR を置き換える提案を作成して。まだ採用は決まっていない」
