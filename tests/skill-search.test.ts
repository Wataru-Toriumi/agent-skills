import assert from 'node:assert/strict';
import { test } from 'node:test';
import { prioritizeSkills } from '../site/lib/skill-search.ts';

const design = {
  plugin: 'ink',
  skill: 'review-design',
  title: '設計の頑健性をレビューする',
  url: '/ink/review-design/',
};
const results = [
  { id: '/forge/review-code/' },
  { id: '/ink/review-design/references/framework/' },
  { id: design.url },
];

test('promotes the exact skill once and keeps the other results in order', () => {
  const ranked = prioritizeSkills(' review-design ', [design], results);
  assert.deepEqual(
    ranked.map((item) => item.id),
    [design.url, results[0].id, results[1].id],
  );
});

test('matches catalog entries outside the result limit and respects plugin qualifiers', () => {
  const other = { ...design, plugin: 'other', url: '/other/review-design/' };
  const skills = [other, design];
  assert.deepEqual(
    prioritizeSkills('review-design', skills, []).map((item) => item.id),
    [other.url, design.url],
  );
  assert.deepEqual(
    prioritizeSkills('INK:review-design', skills, []).map((item) => item.id),
    [design.url],
  );
});

test('leaves partial names and Japanese full-text searches unchanged', () => {
  for (const query of ['review', '設計', '']) {
    assert.deepEqual(prioritizeSkills(query, [design], results), results);
  }
});
