import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { onRequest as middlewareOnRequest } from '../functions/_middleware.js';

const ROOT = path.resolve(import.meta.dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('Leonida Reserve redirects directly (single-hop 301) to /heists/the-cartel-heist in _redirects and _middleware.js', async () => {
  const redirects = readText('public/_redirects');
  assert.match(redirects, /^\/leonida-reserve\s+\/heists\/the-cartel-heist\s+301$/m);
  assert.match(redirects, /^\/leonida-reserve\.html\s+\/heists\/the-cartel-heist\s+301$/m);

  for (const reqPath of ['/leonida-reserve', '/leonida-reserve.html']) {
    const res = await middlewareOnRequest({
      request: new Request(`https://www.gta6heistguide.com${reqPath}`),
      next: async () => new Response('ok', { status: 200 }),
    });
    assert.equal(res.status, 301, `${reqPath} should return 301`);
    assert.equal(
      res.headers.get('location'),
      'https://www.gta6heistguide.com/heists/the-cartel-heist',
      `${reqPath} should redirect directly to /heists/the-cartel-heist without chaining`
    );
  }
});

test('Leonida Reserve destination exists and sitemap excludes redirected slug', () => {
  assert.ok(
    fs.existsSync(path.join(ROOT, 'public/heists/the-cartel-heist.html')),
    'Destination /heists/the-cartel-heist.html must exist'
  );
  const sitemap = readText('public/sitemap.xml');
  assert.ok(
    sitemap.includes('<loc>https://www.gta6heistguide.com/heists/the-cartel-heist</loc>'),
    'Destination must be in sitemap.xml'
  );
  assert.ok(
    !sitemap.includes('leonida-reserve'),
    'Redirected /leonida-reserve slug must not appear in sitemap.xml'
  );
});
