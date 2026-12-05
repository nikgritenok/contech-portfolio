// Submits sitemap URLs to IndexNow (Bing, Yandex, Naver) after production builds.
// Runs as part of `npm run build`; no-ops outside Vercel production builds and
// never fails the build: IndexNow delivery must not break deploys.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KEY = process.env.INDEXNOW_KEY ?? '89f12b129f78971ff6dc2748d9c98d53';
const HOST = 'www.nikgretenok.online';
const ENDPOINT = 'https://www.bing.com/indexnow';

if (process.env.VERCEL_ENV !== 'production') {
  console.log(`[indexnow] skip (VERCEL_ENV=${process.env.VERCEL_ENV ?? 'unset'})`);
  process.exit(0);
}
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sitemap = join(root, 'dist', 'sitemap-0.xml');
if (!existsSync(sitemap)) {
  console.log('[indexnow] no dist/sitemap-0.xml, skip');
  process.exit(0);
}
const urls = [...readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urls.length) {
  console.log('[indexnow] no urls, skip');
  process.exit(0);
}
try {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
  });
  console.log(`[indexnow] ${res.status} for ${urls.length} urls`);
} catch (error) {
  console.log(`[indexnow] submit failed (non-fatal): ${error.message}`);
}
process.exit(0);
