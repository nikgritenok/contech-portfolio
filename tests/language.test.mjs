import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const landing = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
const redirect = landing.match(/<script is:inline>([\s\S]*?)<\/script>/)[1];
const linksSource = readFileSync(new URL('../src/scripts/language.js', import.meta.url), 'utf8');
function visit({ saved = null, language = 'en-US', storageFails = false, base = '/' } = {}) {
  const calls = [];
  runInNewContext(redirect, {
    document: { documentElement: { dataset: { base } } },
    navigator: { language },
    localStorage: { getItem() { if (storageFails) throw Error('blocked'); return saved; } },
    location: { replace(url) { calls.push(url); } },
  });
  return calls;
}
test('root redirects synchronously based on browser language without a network lookup', () => {
  assert.deepEqual(visit({ language: 'es-AR' }), ['/es/']);
  assert.deepEqual(visit({ language: 'en-US' }), ['/en/']);
  assert.deepEqual(visit({ language: 'ru-RU' }), ['/en/']);
});
test('saved choice takes precedence and blocked storage falls back to browser language', () => {
  assert.deepEqual(visit({ saved: 'es', language: 'en-US' }), ['/es/']);
  assert.deepEqual(visit({ storageFails: true, language: 'es-ES', base: '/site/' }), ['/site/es/']);
});
test('manual language choice is saved and tolerates unavailable storage', () => {
  let saved;
  const link = { dataset: { langChoice: 'es' }, addEventListener(_type, fn) { this.click = fn; } };
  runInNewContext(linksSource, { document: { querySelectorAll: () => [link] }, localStorage: { setItem(_key, value) { saved = value; } } });
  link.click();
  assert.equal(saved, 'es');
  runInNewContext(linksSource, { document: { querySelectorAll: () => [link] }, localStorage: { setItem() { throw Error('blocked'); } } });
  assert.doesNotThrow(() => link.click());
});
