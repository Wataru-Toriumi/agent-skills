import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { checkReport } from '../plugins/sketch/skills/create-slides/scripts/check-report.ts';
import { checkSlides } from '../plugins/sketch/skills/create-slides/scripts/check-slides.ts';

const asset = (path: string) =>
  readFileSync(
    new URL(`../plugins/sketch/skills/create-slides/assets/${path}`, import.meta.url),
    'utf8',
  );

const receipt = asset('report-data.csv');
const late = asset('late-counts.csv');
const report = () => {
  const parts = asset('report-template.md').split(/^---$/m).slice(2);
  return parts.map((text, index) => {
    const svg =
      index === 2
        ? asset('images/response-trend.svg')
        : index === 3
          ? asset('images/late-counts.svg')
          : '';
    return {
      text: text.replace(/[|*]/g, ''),
      points: [...svg.matchAll(/<circle [^>]*cy="(\d+)"/g)].map((m) => Number(m[1])),
      bars: [...svg.matchAll(/<rect [^>]*width="(\d+)"/g)].map((m) => Number(m[1])),
      labels: [...svg.matchAll(/<text [^>]*>([^<]+)<\/text>/g)].map((m) => m[1]),
    };
  });
};

test('Marp variants inherit the bundled theme and have unique documented names', () => {
  const guide = asset('../references/themes.md');
  for (const name of [
    'minimal',
    'executive',
    'technical',
    'editorial',
    'dark',
    'data',
    'friendly',
  ]) {
    const css = asset(`themes/${name}.css`);
    assert.ok(css.startsWith(`/* @theme sketch-${name} */`));
    assert.match(css, /@import 'sketch-slides';/);
    assert.ok(guide.includes(`[sketch-${name}](../assets/themes/${name}.css)`));
  }
});

test('bundled report agrees with aggregate counts and charts', () => {
  assert.deepEqual(checkReport(report(), receipt, late), []);
});

test('wrong totals, chart labels, point heights and bar widths identify affected slides', () => {
  const data = report();
  data[0].text = data[0].text.replace('86%', '86.25%');
  data[1].text = data[1].text.replace('344件', '345件').replaceAll('400件', '401件');
  data[2].points[0]++;
  data[2].labels[data[2].labels.length - 1] = '1〜7日';
  data[3].bars[0]++;
  assert.deepEqual(
    checkReport(data, receipt, late).map((f) => f.page),
    [1, 2, 3, 3, 4],
  );
});

test('report validation rejects missing inputs and detects inconsistent source data', () => {
  assert.throws(() => checkReport(report(), receipt.replace('100,80', '0,0'), late), /受付件数/);
  assert.throws(() => checkReport(report(), receipt, ''), /CSV/);
  assert.throws(() => checkReport([], receipt, late), /5ページ/);
  assert.ok(
    checkReport(report(), receipt, late.replace('30', '31')).some((f) => f.detail.includes('合計')),
  );
});

// This opt-in test runs in the deck author's Playwright environment.
test('Chromium checks hidden pages, print-only errors, offline assets and repaired slides', {
  skip: process.env.SLIDE_BROWSER_TEST !== '1',
}, async () => {
  const slide = (
    id: number,
    body: string,
  ) => `<svg data-marpit-svg width="1280" height="720"><foreignObject width="1280" height="720">
  <section id="${id}" style="position:relative;width:1280px;height:720px;background:white;font-size:30px">${body}</section>
  </foreignObject></svg>`;
  const base = `<style>svg+svg{display:none}p,footer{position:absolute;margin:0}footer{top:660px}@media print{.bad{top:730px}}</style>${slide(1, '<p>表紙</p>')}`;
  const footer = '<footer>出典</footer>';
  const bad = await checkSlides(
    base +
      slide(
        2,
        `
    <img src="https://example.invalid/broken.png" alt="broken">
    <p class="bad">印刷</p>
    <p style="top:120px;color:#eee;font-size:12px">薄い文字</p>
    <p style="top:120px">重複</p>
    <p style="top:660px">出典に重なる</p>
    <p style="top:280px;width:4em;word-break:break-all">あいうえお</p>${footer}`,
      ),
  );
  assert.equal(bad.count, 2);
  for (const code of [
    'external',
    'image',
    'small-text',
    'contrast',
    'overlap',
    'footer-overlap',
    'short-line',
  ]) {
    assert.ok(
      bad.results.some((f) => f.code === code && (code === 'external' || f.page === 2)),
      code,
    );
  }
  assert.deepEqual(
    bad.results.filter((f) => f.code === 'overflow').map((f) => f.mode),
    ['print'],
  );
  const fixed = await checkSlides(base + slide(2, `<p>本文</p>${footer}`));
  assert.deepEqual(fixed.results, []);
  await assert.rejects(checkSlides('<p>Not a deck</p>'), /Marp/);
});
