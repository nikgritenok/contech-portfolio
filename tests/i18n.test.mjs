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
    assert.match(html, /href="\/styles\.css"/);
    assert.match(html, /href="\/en\/"/);
    assert.match(html, /href="\/es\/"/);
    const portrait = html.match(/<img[^>]*class="hero-portrait"[^>]*>/)?.[0];
    assert.ok(portrait, `missing hero portrait for ${locale}`);
    assert.match(portrait, /src="\/portrait\.webp"/);
    assert.ok(existsSync(join(root, 'dist', 'portrait.webp')), 'missing portrait asset');
    assert.ok(portrait.includes(locale === 'en' ? 'alt="Portrait of Nikita Gritsenko"' : 'alt="Retrato de Nikita Gritsenko"'));
    if (locale === 'en') {
      assert.match(html, /Better tools for/);
      assert.match(html, /Comparing quantities/);
      assert.match(html, /A workflow using OpenWebUI/);
      assert.match(html, /Work on analytics/);
      assert.doesNotMatch(html, /Comparación de metrados/);
    } else {
      assert.match(html, /Mejores herramientas para/);
      assert.match(html, /Comparación de metrados/);
      assert.match(html, /Se mostró a ingenieros/);
      assert.match(html, /Trabajo en análisis/);
      assert.doesNotMatch(html, /Comparing quantities/);
    }
  }
  const services = [
    { en: 'boq-verification', es: 'verificacion-metrados' },
    { en: 'internal-ai-chat', es: 'chat-ia-empresarial' },
  ];
  const origin = 'https://www.nikgretenok.online';
  const sitemap = readFileSync(join(root, 'dist', 'sitemap-0.xml'), 'utf8');
  const robots = readFileSync(join(root, 'dist', 'robots.txt'), 'utf8');
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap-index.xml`));
  for (const service of services) {
    for (const locale of ['en', 'es']) {
      const path = `/${locale}/services/${service[locale]}/`;
      const html = readFileSync(join(root, 'dist', path, 'index.html'), 'utf8');
      const home = readFileSync(join(root, 'dist', locale, 'index.html'), 'utf8');
      assert.ok(home.includes(`href="${path}"`), `home page does not link to ${path}`);
      assert.ok(sitemap.includes(`${origin}${path}`), `sitemap omits ${path}`);
      assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`), `incorrect canonical for ${path}`);
      assert.ok(html.includes(`hreflang="en" href="${origin}/en/services/${service.en}/"`));
      assert.ok(html.includes(`hreflang="es" href="${origin}/es/services/${service.es}/"`));
      assert.ok(html.includes(`href="/${locale === 'en' ? 'es' : 'en'}/services/${service[locale === 'en' ? 'es' : 'en']}/"`));
      assert.ok(html.includes('https://wa.me/79089494245?s=p'));
      assert.ok(html.includes('"@type":"Service"'));
    }
  }
});
