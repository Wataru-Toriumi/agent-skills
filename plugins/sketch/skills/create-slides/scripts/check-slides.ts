// Run with Node 24+ from a deck project that provides Playwright.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { checkReport } from './check-report.ts';

type Finding = { level: 'error' | 'warning'; page: number | null; code: string; detail: string };

// This function runs inside Chromium. Keep all browser helpers in its scope.
const inspect = async () => {
  await document.fonts.ready;
  const findings: Finding[] = [];
  const slides = [
    ...document.querySelectorAll<HTMLElement>('svg[data-marpit-svg] > foreignObject > section[id]'),
  ];
  const luminance = (color: string) => {
    const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
    if (!rgb) return null;
    return rgb.slice(1).reduce((sum, value, i) => {
      const n = Number(value) / 255;
      return (
        sum +
        [0.2126, 0.7152, 0.0722][i] * (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
  };
  const background = (el: Element) => {
    for (let node: Element | null = el; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      // Advanced backgrounds are separate SVG layers. The ancestor color is not the backdrop.
      if (style.backgroundImage !== 'none' || node.hasAttribute('data-marpit-advanced-background'))
        return null;
      if (style.backgroundColor !== 'rgba(0, 0, 0, 0)') return luminance(style.backgroundColor);
    }
    return null;
  };

  for (const [i, slide] of slides.entries()) {
    const issue = (level: Finding['level'], code: string, detail: string) => {
      findings.push({ level, page: i + 1, code, detail: detail.slice(0, 100) });
    };
    const frame = slide.getBoundingClientRect();
    if (!frame.width || !frame.height) {
      issue('error', 'hidden-slide', 'ページの寸法を取得できません');
      continue;
    }
    const boxes: { el: Element; rect: DOMRect; label: string }[] = [];
    const add = (el: Element, rect: DOMRect, label: string) => {
      if (!rect.width || !rect.height) return;
      if (
        rect.top < frame.top - 1 ||
        rect.bottom > frame.bottom + 1 ||
        rect.left < frame.left - 1 ||
        rect.right > frame.right + 1
      ) {
        issue('error', 'overflow', label);
      }
      for (const box of boxes) {
        if (el === box.el) continue;
        const dx = Math.min(rect.right, box.rect.right) - Math.max(rect.left, box.rect.left);
        const dy = Math.min(rect.bottom, box.rect.bottom) - Math.max(rect.top, box.rect.top);
        if (dx <= 2 || dy <= 2) continue;
        const footer = Boolean(el.closest('footer')) !== Boolean(box.el.closest('footer'));
        issue(
          footer ? 'error' : 'warning',
          footer ? 'footer-overlap' : 'overlap',
          `${box.label.slice(0, 36)} / ${label}`,
        );
      }
      boxes.push({ el, rect, label });
    };

    for (const el of [slide, ...slide.querySelectorAll<HTMLElement>('*')]) {
      const style = getComputedStyle(el);
      if (!el.getClientRects().length || style.visibility !== 'visible' || style.opacity === '0')
        continue;
      if (el instanceof HTMLImageElement) {
        if (!el.naturalWidth) issue('error', 'image', el.alt || '画像を読み込めません');
        add(el, el.getBoundingClientRect(), el.alt || 'img');
      }
      if (
        (['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowX) &&
          el.scrollWidth > el.clientWidth + 1) ||
        (['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowY) &&
          el.scrollHeight > el.clientHeight + 1)
      ) {
        issue('warning', 'clipping', `${el.tagName} ${el.textContent}`);
      }
      for (const node of el.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE) continue;
        const label = node.textContent?.trim();
        if (!label) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const lines = [...range.getClientRects()].filter((r) => r.width && r.height);
        for (const rect of lines) add(el, rect, label);
        if (!lines.length) continue;
        const size = parseFloat(style.fontSize);
        if (size < 18) issue('warning', 'small-text', `${size}px ${label}`);
        const fg = luminance(style.color);
        const bg = background(el);
        if (fg !== null && bg !== null) {
          const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
          const large = size >= 24 || (size >= 18.67 && Number(style.fontWeight) >= 700);
          if (ratio < (large ? 3 : 4.5))
            issue('warning', 'contrast', `${ratio.toFixed(2)} ${label}`);
        }
        const last = lines.at(-1);
        if (
          last &&
          lines.length > 1 &&
          last.top > lines[0].top &&
          last.width <= (size * 2.2 * frame.width) / slide.offsetWidth &&
          el.closest('p, h1, h2, h3, li, th, td, blockquote') &&
          !el.closest('pre, code, marp-pre')
        ) {
          issue('warning', 'short-line', label);
        }
      }
    }
  }
  return { count: slides.length, findings };
};

export const checkSlides = async (html: string, reportDir?: string) => {
  const require = createRequire(resolve('package.json'));
  const { chromium } = require('playwright') as typeof import('playwright');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      offline: true,
      serviceWorkers: 'block',
    });
    const page = await context.newPage();
    const url = 'https://slides.invalid/index.html';
    const results: (Finding & { mode: string })[] = [];
    let mode = 'screen';
    await context.route('**/*', async (route) => {
      const req = route.request();
      if (req.url() === url && req.isNavigationRequest() && req.frame() === page.mainFrame()) {
        return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
      }
      results.push({
        level: 'error',
        mode,
        page: null,
        code: 'external',
        detail: req.resourceType(),
      });
      return route.abort();
    });
    await page.goto(url);
    const externalFiles = await page.evaluate(
      () =>
        [...document.querySelectorAll('img[src],script[src],link[rel=stylesheet]')].filter((node) =>
          /^file:/i.test(node.getAttribute('src') ?? node.getAttribute('href') ?? ''),
        ).length,
    );
    if (externalFiles)
      results.push({ level: 'error', mode, page: null, code: 'external', detail: 'file:' });
    // Reveal inactive Marp pages without changing their content or slide geometry.
    await page.addStyleTag({
      content:
        'svg[data-marpit-svg]{display:block!important;content-visibility:visible!important;opacity:1!important}',
    });
    let count = 0;
    for (const media of ['screen', 'print'] as const) {
      mode = media;
      await page.emulateMedia({ media });
      await page.evaluate(async () => {
        await Promise.all([...document.images].map((img) => img.decode().catch(() => undefined)));
      });
      const data = await page.evaluate(inspect);
      if (!data.count || (count && data.count !== count))
        throw new Error('Marp のページ数を確認できません');
      count = data.count;
      results.push(...data.findings.map((f) => ({ ...f, mode: media })));
    }
    if (reportDir) {
      const report = await page.evaluate(() => {
        const slides = [
          ...document.querySelectorAll('svg[data-marpit-svg] > foreignObject > section[id]'),
        ];
        return slides.map((slide) => {
          const src = slide.querySelector('img')?.src;
          const svg = src?.startsWith('data:image/svg+xml')
            ? new DOMParser().parseFromString(
                src.includes(';base64,')
                  ? new TextDecoder().decode(
                      Uint8Array.from(atob(src.split(',')[1]), (c) => c.charCodeAt(0)),
                    )
                  : decodeURIComponent(src.slice(src.indexOf(',') + 1)),
                'image/svg+xml',
              )
            : null;
          return {
            text: slide.textContent ?? '',
            labels: [...(svg?.querySelectorAll('text') ?? [])].map(
              (node) => node.textContent ?? '',
            ),
            bars: [...(svg?.querySelectorAll('rect') ?? [])].map((node) =>
              Number(node.getAttribute('width')),
            ),
            points: [...(svg?.querySelectorAll('circle') ?? [])].map((node) =>
              Number(node.getAttribute('cy')),
            ),
          };
        });
      });
      const read = (name: string) => readFileSync(resolve(reportDir, name), 'utf8');
      for (const problem of checkReport(report, read('report-data.csv'), read('late-counts.csv'))) {
        results.push({ ...problem, mode: 'data', level: 'error', code: 'chart' });
      }
    }
    return { count, results };
  } finally {
    await browser.close();
  }
};

if (import.meta.main) {
  try {
    const [file, flag, dir, ...rest] = process.argv.slice(2);
    if (!file || (flag && (flag !== '--report-data' || !dir)) || rest.length) {
      throw new Error('node check-slides.ts slides.html [--report-data ディレクトリ]');
    }
    const report = await checkSlides(readFileSync(file, 'utf8'), dir);
    console.log(JSON.stringify(report, null, 2));
    if (report.results.some((f) => f.level === 'error')) process.exitCode = 1;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 2;
  }
}
