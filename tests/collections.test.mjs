import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');

test('la compilación presenta los tres casos y refleja cambios en Markdown', () => {
  const cases = ['es/discrepancias.md', 'es/documentos.md', 'es/licitaciones.md', 'en/discrepancias.md', 'en/documentos.md', 'en/licitaciones.md'];
  for (const file of cases) assert.ok(existsSync(join(root, 'src/content/cases', file)), `Falta el caso de la colección: ${file}`);
  const temp = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'portfolio-test-'));
  try {
    cpSync(root, temp, { recursive: true, filter: source => !['.git', 'dist', '.astro', 'node_modules'].includes(source.split('/').at(-1)) });
    symlinkSync(join(root, 'node_modules'), join(temp, 'node_modules'), 'dir');
    // Keep symlinked dependencies within this temporary project for Astro's module cache.
    const configPath = join(temp, 'astro.config.mjs');
    writeFileSync(configPath, readFileSync(configPath, 'utf8').replace("base: '/',", "base: '/', vite: { resolve: { preserveSymlinks: true } },"));
    const markers = ['Marcador ES 1', 'Marcador ES 2', 'Marcador ES 3', 'English marker 1', 'English marker 2', 'English marker 3'];
    const beginnings = ['Se mostró a ingenieros', 'En KDFP, una empresa', 'Trabajo en análisis', 'A workflow using OpenWebUI', 'At KDFP, an engineering company', 'Work on analytics'];
    cases.forEach((file, i) => {
      const path = join(temp, 'src/content/cases', file);
      const content = readFileSync(path, 'utf8');
      assert.ok(content.includes(beginnings[i]), `No se encontró el texto esperado en ${file}`);
      writeFileSync(path, content.replace(beginnings[i], `${markers[i]}: ${beginnings[i]}`));
    });
    const build = spawnSync('npm', ['run', 'build'], { cwd: temp, encoding: 'utf8' });
    assert.equal(build.status, 0, build.stdout + build.stderr);
    const es = readFileSync(join(temp, 'dist/es/index.html'), 'utf8');
    const en = readFileSync(join(temp, 'dist/en/index.html'), 'utf8');
    for (const marker of markers.slice(0, 3)) { assert.ok(es.includes(marker)); assert.ok(!en.includes(marker)); }
    for (const marker of markers.slice(3)) { assert.ok(en.includes(marker)); assert.ok(!es.includes(marker)); }
  } finally { rmSync(temp, { recursive: true, force: true }); }
});
