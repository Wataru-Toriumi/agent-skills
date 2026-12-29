# スキル間の依存関係

手元の情報と依頼の範囲に応じて、必要な工程を選ぶ。たとえば受け入れ条件が揃っていれば、PRD を作らず実装から始められる。
引き継ぎには[共通の5項目](factory-workflow.md#工程間で渡す情報)を使う。連携先が未導入でも、会話や既存の記録で情報を渡せる。
引き継ぎによって修正・投稿・承認・本番操作の権限は広がらない。
手順を見直すときは、[引き継ぎの評価シナリオ](handoff-evaluation.md)で変更前後の判断を比べられる。

## プラグイン内で次のスキルを選ぶ

「入力・送り手」で手元の資料や直前に使ったスキルを探し、目的に合う受け手を選ぶ。開始・終了条件と差し戻し先は、各プラグインの判断表で確認できる。

| 判断表 | 入力・送り手 | 受け手 | 目的 |
| --- | --- | --- | --- |
| [ink](../plugins/ink/skills/write-prd/references/handoffs.md) | `clarify-requirements` | `write-prd`、`write-work-item` | 要求を PRD や作業項目にまとめる |
| ink | 要求のメモ、`write-prd` | `review-requirements` | 要求をレビューする |
| ink | `clarify-requirements` | `write-specs` | 外部から見た挙動を仕様にまとめる |
| ink | `write-specs` | `review-specs` | 仕様を具体例で確かめる |
| ink | `write-design-doc` | `review-design` | 設計を評価する |
| ink | `write-design-doc` | `write-adr` | 個別の設計判断を記録する |
| [forge](../plugins/forge/skills/implement-work-item/references/handoffs.md) | 実装は `implement-work-item`、局所的な整理は `tidy-code`、構造の改善は `refactor-code` | `review-code` | 差分をレビューする |
| forge | 差分 | `commit-changes`、`create-pr` | 変更を提出する。PR 作成にはセルフレビューと必要なコミット・push を含む |
| forge | `address-pr-comments` | `commit-changes` | PR への反映を依頼されたら、修正差分をセルフレビューしてコミットする |
| [probe](../plugins/probe/skills/plan-tests/references/handoffs.md) | `plan-tests` | `design-tests` | テスト方針からケースを設計する |
| probe | `plan-tests`、`design-tests` | `review-test-cases` | 方針やケースをレビューする |
| probe | `verify-formally` | `design-tests` | 再現できる反例を回帰テストにする |
| [pulse](../plugins/pulse/skills/improve-operations/references/handoffs.md) | `respond-to-incident` | `write-postmortem` | 障害を振り返る |
| pulse | `write-postmortem` | `improve-operations` | 複数の課題を比べて優先度を決める |
| pulse | `improve-operations` | `optimize-log-volume` | ログ削減策を具体化する |
| pulse | 障害記録や改善策 | `plan-monitoring` | 検知や初動を見直し、監視案と検証方法を依頼元に返す |
| [sketch](../plugins/sketch/skills/polish-writing/references/handoffs.md) | 仕様案 | `create-prototype` | 想定した挙動を試す |
| sketch | 実装済みの変更 | `create-demo` | 変更後の動作を見せる |
| sketch | `create-demo` | `caption-video` | デモの録画に字幕を付ける |
| sketch | `create-demo` | `create-slides` | デモを発表資料にまとめる |
| sketch | `explain-visually` | `polish-writing` | 描画前に説明を整える |
| sketch | `explain-visually`、`create-slides` | `draw-mermaid` | Mermaid 図を描き、元の HTML やスライドに戻す |
| [learn](../plugins/learn/skills/improve-skill/references/handoffs.md) | 利用記録や引き継ぎ履歴 | `improve-skill` | 工程全体への影響から改善対象を選ぶ。現行版と改善案を比べ、次の利用で効果を確かめる |

## プラグインをまたぐときの引き継ぎ先

| 送り手 | 条件 | 受け手 | 返す内容 |
| --- | --- | --- | --- |
| ink・forge | 検証方法や保証範囲を具体化したい | [probe の各スキル](../plugins/ink/skills/write-design-doc/references/verification-handoff.md) | 元の要求や差分に対応する方針・ケース・評価結果 |
| probe | 期待動作が未決 | `ink:clarify-requirements` | 元のケースやモデルに反映する期待動作 |
| probe | 設計に要求を満たせない経路がある | `ink:review-design` | 元のケースやモデルに対する設計上の判断 |
| probe | 現行コードと要求の不一致を確認し、修正も依頼された | `forge:implement-work-item` | 元の指摘に対する修正版の再検証結果 |
| ink・pulse | 一件の範囲と受け入れ条件が揃い、実装も依頼された | `forge:implement-work-item` | 元の作業項目や改善策に対応する差分と検証結果 |
| ink・forge | 変更により既存の監視や初動では対応できなくなる | `pulse:plan-monitoring` | 設計や実装に必要な計測・通知条件・初動の変更点 |
| pulse | 運用実績から設計の前提や改善範囲を見直したい | 設計は `ink:review-design`、要求は `ink:clarify-requirements`、作業項目は `ink:write-work-item` | 見直しの結果。採否は元の改善策に残す |
| forge | 適用後の効果を評価したい | `pulse:improve-operations` | 適用前後の比較結果。未適用や観測不足なら評価を保留する |
| ink | 仕様案を操作して比べたい | `sketch:create-prototype` | 仕様の判断に使う観測結果と仮置きした条件 |
| ink・forge・probe・pulse | 文章・図・発表資料・HTML を整えたい | [sketch](../plugins/sketch/skills/polish-writing/references/plugin-collaboration.md) | 指定形式の成果物。依頼元で原文と照合する。ink の成果物と PR 本文は毎回推敲する |

## 並列に進められる作業と合流先

依頼の範囲で、互いの結果に依存せず、操作が干渉しない作業だけを並列に進める。

| 並列に進める作業 | 合流先 | 合流時に確認すること |
| --- | --- | --- |
| `probe:design-tests` のテストケース作成と `pulse:plan-monitoring` の監視設計 | `ink:review-design` | 同じ失敗をテストで再現し、運用で検知できる設計か |
| 確定した差分の検証と `forge:review-code` によるレビュー | `forge:implement-work-item` | 同じ差分で必須の検証とレビューを終え、受け入れ条件を満たしたか |
| `sketch:caption-video` の字幕作成と `sketch:draw-mermaid` の作図 | `sketch:create-slides` | 動画と図を組み込み、納品する形式で再生と表示を確認できたか |

必須の結果が揃わない場合や、途中で前提が変わった場合は[並列作業と合流の手順](factory-workflow.md#並列に進める工程と合流条件を決める)を参照する。

## 申請取消の再送で差し戻し先を選ぶ例

[通信断後に取消を再送する3ケース](handoff-evaluation.md#検証結果の差し戻し先)では、合意した通知件数と実機の記録から次の工程を選ぶ。
この例では、要求と実装の不一致を確認できれば、修正と再検証まで依頼に含まれる。

```mermaid
flowchart TD
    check{"probe の判断"}
    check -->|許容件数が未決| clarify("ink で要求確認")
    check -->|合意は1件、実測は2件| fix("forge で修正")
    check -->|実測値が不明| hold("probe で保留")
    clarify -->|合意した件数| resume("元の例で再判定")
    fix -->|修正版の検証結果| resume
    hold -->|同じ申請の記録| resume
    classDef decision fill:#EEE9FA,stroke:#80709D,color:#44345E
    classDef handoff fill:#E3EFF9,stroke:#6786A5,color:#294965
    classDef pending fill:#FEF3C7,stroke:#B45309,color:#78350F
    class check decision
    class clarify,fix handoff
    class hold pending
```
