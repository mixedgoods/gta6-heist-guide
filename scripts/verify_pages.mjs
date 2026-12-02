import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const radioHtml = fs.readFileSync(path.join(ROOT, 'public/radio.html'), 'utf-8');
const radioJsonRaw = fs.readFileSync(path.join(ROOT, 'public/data/radio.json'), 'utf-8');
const secretsHtml = fs.readFileSync(path.join(ROOT, 'public/secrets.html'), 'utf-8');

let radioData = null;
try {
  radioData = JSON.parse(radioJsonRaw);
} catch {
  radioData = null;
}

const radioItems = Array.isArray(radioData?.items) ? radioData.items : [];
const hasAmazonRef = (txt) =>
  /(?:amazon\.com|amzn\.to|tag=gta6heistguid-20|As an Amazon Associate)/i.test(txt);

console.log('radio.html size:', radioHtml.length);
console.log('radio.json items:', radioItems.length);
console.log('secrets.html size:', secretsHtml.length);

const checks = [
  ['radio canonical points to /radio', radioHtml.includes('<link rel="canonical" href="https://www.gta6heistguide.com/radio">')],
  ['radio loads world-db-engine and /data/radio.json', radioHtml.includes('/assets/js/world-db-engine.js') && radioHtml.includes('/data/radio.json')],
  ['radio.json contains 23 verified stations with required schema fields', radioItems.length === 23 && radioItems.every((it) => it.id && it.name && it.genreGroup && it.verificationStatus)],
  ['radio references 23 stations and 34-track companion album', radioHtml.includes('23 verified') && radioHtml.includes('34-Track') && radioHtml.includes('Justice') && radioHtml.includes('Travis Scott')],
  ['radio links official Rockstar music source', radioHtml.includes('https://www.rockstargames.com/VI/music')],
  ['radio has zero active Amazon monetization links or disclosures', !hasAmazonRef(radioHtml)],
  ['secrets canonical points to /secrets', secretsHtml.includes('<link rel="canonical" href="https://www.gta6heistguide.com/secrets">')],
  ['secrets has 12 master secrets', (secretsHtml.match(/id:\s*"sec-\d+"/g) || []).length === 12],
  ['secrets has G2A partner link', secretsHtml.includes('https://www.g2a.com/n/reflink-4094b9aab5')],
  ['secrets has ExitLag referral link', secretsHtml.includes('https://www.exitlag.com/refer/10386953')],
  ['secrets has GetApexLocal link', secretsHtml.includes('https://getapexlocal.com/')],
  ['secrets has FTC affiliate disclosure', secretsHtml.includes('qualifying purchases at no extra cost to you')],
  ['secrets has progress bar and unified GTA6Progress store sync', secretsHtml.includes('secretsProgressBar') && secretsHtml.includes('gta6_secrets_progress') && secretsHtml.includes('GTA6Progress')],
  ['secrets has zero active Amazon monetization links or disclosures', !hasAmazonRef(secretsHtml)],
];

let allPassed = true;
for (const [name, pass, note] of checks) {
  if (!pass) allPassed = false;
  console.log((pass ? 'PASS: ' : 'FAIL: ') + name + (note ? ' (' + note + ')' : ''));
}

if (allPassed) {
  console.log(`\n>>> ALL ${checks.length} VERIFICATION CHECKS PASSED! <<<`);
} else {
  console.error('\n>>> SOME CHECKS FAILED! <<<');
  process.exit(1);
}
