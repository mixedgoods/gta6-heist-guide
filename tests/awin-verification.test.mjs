import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('Homepage includes Awin verification meta tag exactly once in <head> alongside existing verification tags', () => {
  const html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');
  const headMatch = html.match(/<head>([\s\S]*?)<\/head>/i);
  assert.ok(headMatch, 'Homepage must have a <head> section');
  const head = headMatch[1];

  const awinTag = '<meta name="verification" content="cade977de3144a4525b467a6892de96d" />';
  const matches = head.split(awinTag).length - 1;
  assert.equal(matches, 1, 'Awin verification meta tag must appear exactly once in <head>');

  const allMatches = html.split('cade977de3144a4525b467a6892de96d').length - 1;
  assert.equal(allMatches, 1, 'Awin verification token must appear exactly once in the entire document');

  // Existing verification tags and canonical must remain intact
  assert.ok(
    head.includes('<meta name="google-site-verification" content="Vdwak2YSmrHOnu7ODTyJ8XPE8PhsOk-wmd68eGZUziE" />'),
    'First Google site verification tag must remain intact'
  );
  assert.ok(
    head.includes('<meta name="google-site-verification" content="d0B15a_pDXoa1ESqN7MEBt1AN-c8_DPBC1mvYY4Ur0M" />'),
    'Second Google site verification tag must remain intact'
  );
  assert.ok(
    head.includes("<meta name='impact-site-verification' value='f69da5d8-ba34-4487-a5d9-2985b3e4c47d'>"),
    'Impact verification tag must remain intact'
  );
  assert.ok(
    head.includes('<link rel="canonical" href="https://www.gta6heistguide.com/">'),
    'Homepage canonical URL must remain intact'
  );
});
