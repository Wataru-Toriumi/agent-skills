import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const asset = (path: string) =>
  readFileSync(
    new URL(`../plugins/sketch/skills/create-slides/assets/${path}`, import.meta.url),
    'utf8',
  );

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
