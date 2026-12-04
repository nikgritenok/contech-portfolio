import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');

test('build produces EN and ES pages with base-aware language links', () => {
  const build = spawnSync('npm', ['run', 'build'], { cwd: root, encoding: 'utf8' });
  assert.equal(build.status, 0, build.stdout + build.stderr);
  for (const locale of ['en', 'es']) {
    const path = join(root, 'dist', locale, 'index.html');
    assert.ok(existsSync(path), `missing localized page ${locale}`);
    const html = readFileSync(path, 'utf8');
    assert.match(html, new RegExp(`<html lang="${locale}"`));
    assert.ok(html.includes('https://wa.me/79089494245?s=p'), 'missing WhatsApp contact');
    assert.match(html, /href="\/contech-portfolio\/styles\.css"/);
    assert.match(html, /href="\/contech-portfolio\/en\/"/);
    assert.match(html, /href="\/contech-portfolio\/es\/"/);
    const portrait = html.match(/<img[^>]*class="hero-portrait"[^>]*>/)?.[0];
    assert.ok(portrait, `missing hero portrait for ${locale}`);
    assert.match(portrait, /src="\/contech-portfolio\/portrait\.webp"/);
    assert.ok(existsSync(join(root, 'dist', 'portrait.webp')), 'missing portrait asset');
    assert.ok(portrait.includes(locale === 'en' ? 'alt="Portrait of Nikita Gritsenko"' : 'alt="Retrato de Nikita Gritsenko"'));
    if (locale === 'en') {
      assert.match(html, /Less repetitive work/);
      assert.match(html, /A first look/);
      assert.match(html, /Explore comparing/);
      assert.doesNotMatch(html, /Una primera mirada/);
    } else {
      assert.match(html, /Menos trabajo/);
      assert.match(html, /Una primera mirada/);
      assert.match(html, /Explorar la comparación/);
      assert.doesNotMatch(html, /A first look/);
    }
  }
});
