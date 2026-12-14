import fs from 'node:fs';
import path from 'node:path';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const HOST = 'www.gta6heistguide.com';
const KEY = 'a4f3d0f33af758dff4c0219cbd28c40e';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const xml = fs.readFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), 'utf8');
const urlList = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1]);

if (urlList.length === 0) {
  console.error('No URLs found in public/sitemap.xml');
  process.exit(1);
}

console.log(`Found ${urlList.length} URLs in public/sitemap.xml`);
const batchSize = 500;
for (let i = 0; i < urlList.length; i += batchSize) {
  const chunk = urlList.slice(i, i + batchSize);
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: chunk }),
  });
  const body = await res.text();
  console.log(`IndexNow batch ${i / batchSize + 1} (${chunk.length} URLs) HTTP Status: ${res.status}`, body || '');
  if (![200, 202].includes(res.status)) process.exitCode = 1;
}
