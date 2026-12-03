import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');

test('la compilación presenta ambos conceptos y refleja cambios en Markdown', () => {
  const cases = ['discrepancias.md', 'documentos.md'];
  for (const file of cases) assert.ok(existsSync(join(root, 'src/content/cases', file)), `Falta el caso de la colección: ${file}`);
  const temp = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'portfolio-test-'));
  try {
    cpSync(root, temp, { recursive: true, filter: source => !['.git', 'dist', '.astro', 'node_modules'].includes(source.split('/').at(-1)) });
    symlinkSync(join(root, 'node_modules'), join(temp, 'node_modules'), 'dir');
    const markers = ['Marcador de discrepancias actualizado', 'Marcador de documentos actualizado'];
    const beginnings = ['Explorar la comparación', 'Explorar la recopilación'];
    cases.forEach((file, i) => {
      const path = join(temp, 'src/content/cases', file);
      const content = readFileSync(path, 'utf8');
      assert.ok(content.includes(beginnings[i]), `No se encontró el texto esperado en ${file}`);
      writeFileSync(path, content.replace(beginnings[i], `${markers[i]}: ${beginnings[i]}`));
    });
    const build = spawnSync('npm', ['run', 'build'], { cwd: temp, encoding: 'utf8' });
    assert.equal(build.status, 0, build.stdout + build.stderr);
    const html = readFileSync(join(temp, 'dist/index.html'), 'utf8');
    assert.match(html, /Una primera mirada/);
    assert.match(html, /Documentos listos/);
    for (const marker of markers) assert.ok(html.includes(marker), 'La salida no refleja el cambio en Markdown');
  } finally { rmSync(temp, { recursive: true, force: true }); }
});
