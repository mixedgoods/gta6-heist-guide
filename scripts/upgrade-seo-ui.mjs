import fs from 'node:fs';
import path from 'node:path';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

function walkHtml(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkHtml(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function getTagContent(html, tag) {
  const m = html.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? m[1].replace(/\s+/g, ' ').trim() : '';
}

function getMetaDesc(html) {
  const m =
    html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);
  return m ? m[1].trim() : '';
}

function escAttr(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const files = walkHtml(PUBLIC_DIR);
let updated = 0;

for (const fp of files) {
  const rel = path.relative(PUBLIC_DIR, fp).replace(/\\/g, '/');
  if (
    rel.startsWith('embed/') ||
    rel.startsWith('cd-admin/') ||
    rel === 'syndicate-command.html' ||
    rel === '404.html' ||
    rel.startsWith('community-discoveries/')
  ) {
    continue;
  }

  let html = fs.readFileSync(fp, 'utf8');
  const orig = html;

  // 1. Cache-bust /assets/style.css safely
  html = html.replace(/\/assets\/style\.css(\?v=[0-9a-zA-Z_-]+)?/g, '/assets/style.css?v=20261213a');

  // 2. Add missing RSS / llms links & twitter card in <head>
  const headAdd = [];
  if (!/href=["']https:\/\/www\.gta6heistguide\.com\/feed\.xml["']/i.test(html) && !/href=["']\/feed\.xml["']/i.test(html)) {
    headAdd.push('<link rel="alternate" type="application/rss+xml" title="GTA 6 Heist Guide RSS Feed" href="https://www.gta6heistguide.com/feed.xml">');
  }
  if (!/href=["']\/llms\.txt["']/i.test(html)) {
    headAdd.push('<link rel="alternate" type="text/plain" href="/llms.txt" title="AI &amp; LLM Context">');
  }
  if (!/href=["']\/llms-full\.txt["']/i.test(html)) {
    headAdd.push('<link rel="alternate" type="text/plain" href="/llms-full.txt" title="Full AI &amp; LLM Documentation">');
  }
  if (!/name=["']twitter:card["']/i.test(html)) {
    const title = getTagContent(html, 'title');
    const desc = getMetaDesc(html);
    headAdd.push('<meta name="twitter:card" content="summary_large_image">');
    if (title) headAdd.push(`<meta name="twitter:title" content="${escAttr(title)}">`);
    if (desc) headAdd.push(`<meta name="twitter:description" content="${escAttr(desc)}">`);
    headAdd.push('<meta name="twitter:image" content="https://www.gta6heistguide.com/assets/images/intel/intel-vc-launch.jpg">');
  }

  if (headAdd.length > 0 && /<\/head>/i.test(html)) {
    html = html.replace(/<\/head>/i, `    ${headAdd.join('\n    ')}\n</head>`);
  }

  // 3. Enrich homepage @graph with Organization + WebApplication
  if (rel === 'index.html') {
    html = html.replace(
      /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/i,
      (full, openTag, body, closeTag) => {
        try {
          const parsed = JSON.parse(body);
          if (Array.isArray(parsed['@graph'])) {
            const types = new Set(parsed['@graph'].map((n) => n['@type']));
            if (!types.has('Organization')) {
              parsed['@graph'].push({
                '@type': 'Organization',
                '@id': 'https://www.gta6heistguide.com/#organization',
                name: 'GTA 6 Heist Guide',
                url: 'https://www.gta6heistguide.com/',
                logo: 'https://www.gta6heistguide.com/assets/images/logo.webp',
              });
            }
            if (!types.has('WebApplication')) {
              parsed['@graph'].push({
                '@type': 'WebApplication',
                name: 'GTA 6 Heist Guide, Payout Calculator & Interactive Leonida Map',
                url: 'https://www.gta6heistguide.com/',
                applicationCategory: 'GameApplication',
                operatingSystem: 'Any',
                browserRequirements: 'Requires JavaScript',
                offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
                publisher: { '@id': 'https://www.gta6heistguide.com/#organization' },
              });
            }
            return `${openTag}\n    ${JSON.stringify(parsed, null, 2)}\n    ${closeTag}`;
          }
        } catch {
          return full;
        }
        return full;
      }
    );
  }

  // 4. Add skip-link & main landmark id cleanly
  let mainTargetId = 'main-content';
  if (/<main\b([^>]*)>/i.test(html)) {
    html = html.replace(/<main\b([^>]*)>/i, (full, attrs) => {
      const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
      if (idMatch) {
        mainTargetId = idMatch[1];
        if (!/\btabindex=/i.test(attrs)) return `<main${attrs} tabindex="-1">`;
        return full;
      }
      return `<main id="main-content" tabindex="-1"${attrs}>`;
    });
  } else if (/class=["'][^"']*map-app-container/i.test(html)) {
    const idMatch = html.match(/<div\b([^>]*class=["'][^"']*map-app-container[^>]*)>/i);
    if (idMatch) {
      const existing = idMatch[1].match(/\bid=["']([^"']+)["']/i);
      if (existing) {
        mainTargetId = existing[1];
      } else {
        html = html.replace(/<div\b([^>]*class=["'][^"']*map-app-container[^>]*)>/i, '<div id="main-content"$1>');
      }
    }
  } else {
    mainTargetId = '';
  }

  if (mainTargetId && !/class=["'][^"']*skip-link/i.test(html)) {
    html = html.replace(/<body([^>]*)>/i, `<body$1>\n<a class="skip-link" href="#${mainTargetId}">Skip to main content</a>`);
  }

  if (html !== orig) {
    fs.writeFileSync(fp, html, 'utf8');
    updated++;
  }
}

console.log(`Processed ${files.length} HTML files under public/, updated ${updated} files.`);
