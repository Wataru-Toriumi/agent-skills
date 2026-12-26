---
marp: true
theme: sketch-slides
size: 16:9
paginate: true
transition: fade 0.3s
lang: ja
title: "レビューを小さく始める"
header: "開発チームへの提案　／　架空の事例"
footer: >-
  <span class="progress-marker"><img src="images/progress-marker.svg" alt="現在のページ位置"></span>
---

<!-- _class: lead cover -->
<!-- _paginate: false -->
<!-- _header: "" -->
<!-- _footer: "" -->

![bg right:35% contain](images/branches.svg)

# レビューを小さく始める

**次の変更で、目的ごとに差分を分けてみませんか。**

<!-- 今日は一つの変更で試す方法を提案します。最後に、試したい変更と担当を相談しましょう。 -->

---

## 構造の整理と機能追加では、確認点が違う

二つの目的が混ざると、一度に確認する範囲が広がります。

<div class="columns">
<div>

### 構造の整理

既存の動作を保てているか。

例：検索処理を整理した後も、<br>同じ語で同じ結果が出るか。

</div>
<div>

### 機能追加

新しい動作が仕様を満たすか。

例：日付の絞り込みを追加し、<br>指定期間の結果だけが出るか。

</div>
</div>

<!-- 直近のレビューで、二つの目的を同時に確認した例はありますか。 -->

---

<!-- _class: comparison message -->

## 別々に検証できるところで差分を分ける

| 判断の軸 | まとめる場合 | 分ける場合 |
| --- | --- | --- |
| 変更の目的 | 同じ目的を持つ | 目的が異なる |
| 依存関係 | 分けると動かない | それぞれ検証できる |
| 取り消し | 一緒に戻す | 個別に戻せる |

<p class="takeaway">行数をそろえるためだけに、差分を分ける必要はありません。</p>

<!-- 目的が違っても、一方だけでは動かないときは、まとめて検証しましょう。 -->

---

<!-- _class: exhibit -->

## 一つの変更で試し、レビュー後に振り返る

差分ごとに、変更した理由を短く書いてレビューを依頼します。

<div class="animated-flow">
  <label class="flow-control"><input type="checkbox" checked> 動きを表示</label>
  <img class="flow-still" src="images/review-flow.svg" alt="目的を決め、差分を分け、検証とレビューを経て振り返り、次の変更につなげる">
  <img class="flow-motion" src="images/review-flow-animated.svg" alt="目的を決め、差分を分け、検証とレビューを経て振り返る流れを繰り返し表示">
</div>

**振り返りの問い**　何を確認すればよいか、判断しやすくなりましたか。

<!-- レビューした人の答えを基に、次も同じ分け方を使うか相談します。 -->

---

<!-- _class: lead decision -->

## 今日、試す変更と担当を決める

1. **試す変更**　どの変更なら目的ごとに検証できますか。
2. **担当**　誰が差分を分けてレビューを依頼しますか。

始める前に、何をもって「確認しやすい」とするか共有しましょう。

<!-- 候補を一つ挙げてもらい、依存関係と取り消しの単位を確認してから担当を募ります。 -->
