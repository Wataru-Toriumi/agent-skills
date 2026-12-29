import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { type TestContext, test } from 'node:test';
import { checkSkillGraph } from '../scripts/lib/skill-graph.ts';

const guide = 'docs/skill-graph.md';
const draft = 'plugins/ink/skills/draft';
const review = 'plugins/ink/skills/review';
const run = 'plugins/forge/skills/run';
const inkTable = `${draft}/references/handoffs.md`;
const forgeTable = `${run}/references/handoffs.md`;
const header = `| スキル | 開始条件 | 終了条件と引き継ぎ先 | 差し戻しと再開 |
| --- | --- | --- | --- |`;
const draftRow = '| [draft](../SKILL.md) | 依頼 | 草案 | 要確認 |';

const fixture = (t: TestContext) => {
  const root = fs.mkdtempSync(join(tmpdir(), 'skill-graph-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (path: string, content: string) => {
    fs.mkdirSync(dirname(join(root, path)), { recursive: true });
    fs.writeFileSync(join(root, path), content);
  };
  write(`${draft}/SKILL.md`, '[handoff](references/handoffs.md#table)');
  write(`${review}/SKILL.md`, '[handoff](../draft/references/handoffs.md)');
  write(`${run}/SKILL.md`, '[handoff](references/handoffs.md)');
  write(
    inkTable,
    `${header}
${draftRow}
| [review](../../review/SKILL.md) | 草案 | \`forge:run\` | \`draft\` |

~~~
${header}
${draftRow}
~~~`,
  );
  write(
    forgeTable,
    `${header}
| [run](../SKILL.md) | 合意済み | 完了 | \`ink:draft\` |`,
  );
  write(
    guide,
    `| 判断表 | 入力・送り手 | 受け手 | 目的 |
| --- | --- | --- | --- |
| [ink](../${inkTable}) | \`draft\` | \`review\` | 内容を確認 |
| [forge](../${forgeTable}) | 作業項目 | \`run\` | 実装 |

| 送り手 | 条件 | 受け手 | 返す内容 |
| --- | --- | --- | --- |
| ink | 合意済み | \`forge:run\` | 差分 |

| 並列に進める作業 | 合流先 | 合流時に確認すること |
| --- | --- | --- |
| 検証と \`forge:run\` | \`ink:review\` | 結果 |`,
  );
  return root;
};

test('combines guide and handoff routes but excludes rework, joins and fenced examples', (t) => {
  assert.deepEqual(checkSkillGraph(fixture(t)), { skills: 3, edges: 2 });
});

test('counts a route described in both tables only once', (t) => {
  const root = fixture(t);
  const path = join(root, inkTable);
  fs.writeFileSync(path, fs.readFileSync(path, 'utf8').replace('草案', '`review`'));
  assert.deepEqual(checkSkillGraph(root), { skills: 3, edges: 2 });
});

for (const [label, file, before, after, expected] of [
  ['missing row', inkTable, `${draftRow}\n`, '', /Missing handoff row for ink:draft/],
  ['duplicate row', inkTable, draftRow, `${draftRow}\n${draftRow}`, /duplicate skill ink:draft/],
  ['missing condition', inkTable, '依頼', ' ', /non-empty cells/],
  [
    'wrong skill link',
    inkTable,
    '../SKILL.md',
    '../../review/SKILL.md',
    /invalid skill link for ink:draft/,
  ],
  [
    'missing backlink',
    `${draft}/SKILL.md`,
    'references/handoffs.md',
    'other.md',
    /missing link to/,
  ],
  ['wrong table', guide, inkTable, forgeTable, /wrong handoff table for ink/],
  ['missing guide entry', guide, '`draft`', '草案', /missing skill ink:draft/],
  ['missing receiver', guide, '`review`', '担当者', /missing receiving skill/],
  ['unknown local skill', inkTable, '`draft`', '`missing`', /unknown skill ink:missing/],
  ['unknown target', inkTable, 'forge:run', 'forge:missing', /unknown skill forge:missing/],
  ['unknown sender', guide, '| ink | 合意済み', '| gone | 合意済み', /unknown sender gone/],
  ['missing recipient', guide, '`forge:run`', '担当者', /expected a receiving skill or a link/],
  ['unknown recipient', guide, 'forge:run', 'gone:run', /unknown skill gone:run/],
  ['unknown join', guide, 'ink:review', 'ink:missing', /unknown skill ink:missing/],
  ['self handoff', forgeTable, '完了', '`run`', /cycle: forge:run -> forge:run/],
  [
    'cross-plugin loop',
    forgeTable,
    '完了',
    '`ink:draft`',
    /cycle: forge:run -> ink:draft -> ink:review -> forge:run/,
  ],
] as const) {
  test(`reports ${label}`, (t) => {
    const root = fixture(t);
    const path = join(root, file);
    const source = fs.readFileSync(path, 'utf8');
    assert.ok(source.includes(before));
    fs.writeFileSync(path, source.replace(before, after));
    assert.throws(() => checkSkillGraph(root), expected);
  });
}
