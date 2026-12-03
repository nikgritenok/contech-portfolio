import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

test('calculator computes monthly illustrative results', async () => {
  const path = new URL('../src/scripts/calculator.js', import.meta.url);
  assert.ok(existsSync(path), 'calculator module should exist');
  const { calculate } = await import(path);
  const result = calculate({ employees: 5, hours: 6, rate: 20, automation: 30, setup: 1000, support: 200 });
  assert.equal(result.hours, 39);
  assert.equal(result.value, 780);
  assert.equal(result.net, 580);
  assert.equal(result.payback, 1000 / 580);
});

test('rejects invalid assumptions and only calculates payback for positive net value', async () => {
  const { calculate } = await import('../src/scripts/calculator.js');
  const input = { employees: 5, hours: 6, rate: 20, automation: 30, setup: 1000, support: 780 };
  assert.equal(calculate(input).payback, null);
  assert.equal(calculate({ ...input, support: 900 }).payback, null);
  assert.throws(() => calculate({ ...input, automation: 101 }), RangeError);
  assert.throws(() => calculate({ ...input, hours: -1 }), RangeError);
  assert.throws(() => calculate({ ...input, employees: 1.5 }), RangeError);
  assert.throws(() => calculate({ ...input, rate: NaN }), RangeError);
});

test('localized pages expose calculator inputs and assumption disclosures', async () => {
  const { spawnSync } = await import('node:child_process');
  const { readFileSync } = await import('node:fs');
  const build = spawnSync('npm', ['run', 'build'], { encoding: 'utf8' });
  assert.equal(build.status, 0, build.stdout + build.stderr);
  for (const locale of ['en', 'es']) {
    const html = readFileSync(`dist/${locale}/index.html`, 'utf8');
    assert.match(html, /id="calculator"/);
    for (const field of ['employees', 'hours', 'rate', 'automation', 'setup', 'support']) assert.match(html, new RegExp(`name="${field}"`));
    const sliders = [...html.matchAll(/<input\b[^>]*type="range"[^>]*>/g)].map(match => match[0]);
    assert.equal(sliders.length, 4, `${locale} has four range controls`);
    for (const field of ['employees', 'hours', 'rate', 'automation']) {
      assert.ok(sliders.some(slider => slider.includes(`data-slider="${field}"`) && slider.includes('aria-label=') && slider.includes('min="0"') && slider.includes('max=')), `${field} slider is labelled and bounded`);
    }
    assert.match(html, locale === 'en' ? /Slider range/ : /Rango del control/);
    assert.match(html, locale === 'en' ? /illustrative/ : /ilustrativ/i);
    assert.match(html, locale === 'en' ? /not the same as monetary savings/ : /no equivale a un ahorro monetario/);
  }
});
