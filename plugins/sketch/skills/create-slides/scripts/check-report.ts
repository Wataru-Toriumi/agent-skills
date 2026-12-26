// Contract for the two simple CSVs and static SVGs in report-template.md.
type Slide = { text: string; labels: string[]; bars: number[]; points: number[] };

const rows = (csv: string, columns: number) => {
  const data = csv
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(','));
  if (
    !data.length ||
    data.some((row) => row.length !== columns || row.some((cell) => !cell.trim()))
  ) {
    throw new Error('同梱の活動報告と同じ列構成の CSV が必要です');
  }
  return data;
};
const count = (raw: string) => {
  if (!/^\d+$/.test(raw)) throw new Error('件数には非負の整数を指定してください');
  return Number(raw);
};

export const checkReport = (slides: Slide[], receipt: string, late: string) => {
  const periods = rows(receipt, 5);
  const categories = rows(late, 2);
  const issues: { page: number; detail: string }[] = [];
  const expect = (ok: boolean, page: number, detail: string) => {
    if (!ok) issues.push({ page, detail });
  };
  if (slides.length !== 5) throw new Error('活動報告は同梱の5ページ構成が対象です');
  const [cover, table, trend, chart] = slides;
  expect(trend.points.length === periods.length, 3, '区間数と点の数が違います');
  expect(chart.bars.length === categories.length, 4, '分類数と棒の数が違います');
  let total = 0;
  let timely = 0;
  for (const [i, [period, n, k, missed, target]] of periods.entries()) {
    expect(target === '90%', 3, '図の目標線は90%固定です。CSV の目標を確認してください');
    const received = count(n);
    const answered = count(k);
    if (!received || answered > received) throw new Error('受付件数と期限内件数を確認してください');
    const rate = (answered * 100) / received;
    total += received;
    timely += answered;
    expect(received - answered === count(missed), 2, `${period}の集計が一致しません`);
    expect(
      table.text.replace(/\s/g, '').includes(`4月${period}${n}件${k}件${rate}%`),
      2,
      `${period}の表を確認してください`,
    );
    expect(
      trend.labels.slice(-periods.length)[i] === period &&
        trend.labels.slice(-2 * periods.length)[i] === `${rate}%` &&
        Math.abs(trend.points[i] - (30 + 7 * (100 - rate))) < 0.01,
      3,
      `${period}の点とラベルを確認してください`,
    );
  }
  expect(
    cover.text.match(/[0-9.]+%/)?.[0] === `${(timely * 100) / total}%`,
    1,
    '月間の期限内回答率が違います',
  );
  expect(
    table.text
      .replace(/\s/g, '')
      .includes(`4月全体${total}件${timely}件${(timely * 100) / total}%`),
    2,
    '合計行を確認してください',
  );
  let sum = 0;
  for (const [i, [category, n]] of categories.entries()) {
    sum += count(n);
    expect(
      chart.labels[i] === category &&
        chart.labels[categories.length + i] === `${n}件` &&
        chart.bars[i] === 24 * count(n),
      4,
      `${category}の棒とラベルを確認してください`,
    );
  }
  expect(sum === total - timely, 4, '分類別の合計が期限超過件数と違います');
  return issues.sort((a, b) => a.page - b.page);
};
