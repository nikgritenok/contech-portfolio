import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../src/scripts/language.js', import.meta.url), 'utf8');
async function visit({ path = '/contech-portfolio/', saved = null, country = 'ES', fail = false, storageFails = false } = {}) {
  const calls = [];
  const links = ['en', 'es'].map(lang => ({ dataset: { langChoice: lang }, addEventListener(_type, fn) { this.click = fn; } }));
  const storage = { getItem() { if (storageFails) throw Error('blocked'); return saved; }, setItem(_key, value) { if (storageFails) throw Error('blocked'); saved = value; } };
  const location = { pathname: path, replace(url) { calls.push(['redirect', url]); } };
  const fetch = async (url, options) => { calls.push(['fetch', url, options]); if (fail) throw Error('offline'); return { ok: true, json: async () => ({ country_code: country }) }; };
  const context = { document: { querySelectorAll: () => links, documentElement: { dataset: { base: '/contech-portfolio/' } } }, location, localStorage: storage, fetch, setTimeout, clearTimeout, AbortController, URL, console };
  runInNewContext(source.replace(/^export \{\};?\s*$/m, ''), context);
  await new Promise(resolve => setTimeout(resolve, 20));
  return { calls, links, getSaved: () => saved };
}

test('Spanish-speaking country redirects root to Spanish', async () => {
  const { calls } = await visit({ country: 'MX' });
  assert.deepEqual(calls.filter(c => c[0] === 'redirect').map(c => c[1]), ['/contech-portfolio/es/']);
});
test('other countries and failed IP lookup fall back to English', async () => {
  for (const options of [{ country: 'US' }, { country: 'BR' }, { fail: true }, { country: null }]) {
    const { calls } = await visit(options);
    assert.deepEqual(calls.filter(c => c[0] === 'redirect').map(c => c[1]), ['/contech-portfolio/en/']);
  }
});
test('saved choice wins over geolocation without network access', async () => {
  const { calls } = await visit({ saved: 'es', country: 'US' });
  assert.deepEqual(calls, [['redirect', '/contech-portfolio/es/']]);
});
test('direct locale URLs are never redirected and do not send IP to geo service', async () => {
  for (const path of ['/contech-portfolio/en/', '/contech-portfolio/es/']) {
    const { calls } = await visit({ path, saved: 'es' });
    assert.deepEqual(calls, []);
  }
});
test('manual switch persists choice and survives unavailable storage', async () => {
  const visit1 = await visit({ path: '/contech-portfolio/en/' });
  visit1.links[1].click();
  assert.equal(visit1.getSaved(), 'es');
  const visit2 = await visit({ path: '/contech-portfolio/en/', storageFails: true });
  assert.doesNotThrow(() => visit2.links[1].click());
});
