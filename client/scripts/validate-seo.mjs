import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { validateReleaseOrigin } from './prerender-seo.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientRoot = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = {
    outDir: path.join(clientRoot, 'dist'),
    origin: process.env.SITE_URL || process.env.VITE_SITE_URL || 'https://qypulse.test',
  };
  for (const arg of argv) {
    if (arg.startsWith('--out-dir=')) {
      opts.outDir = path.resolve(clientRoot, arg.slice('--out-dir='.length));
    } else if (arg.startsWith('--origin=')) {
      opts.origin = arg.slice('--origin='.length);
    }
  }
  return opts;
}

function assert(cond, message, failures) {
  if (!cond) failures.push(message);
}

async function run() {
  const opts = parseArgs(process.argv.slice(2));
  const failures = [];
  const cleanOrigin = opts.origin.replace(/\/+$/, '');

  // 1. Negative & positive tests of the release origin guard (Section 02)
  const negativeOrigins = [
    '',
    'http://qypulse.com',
    'http://localhost:3000',
    'https://qypulse.test',
    'https://qypulse.vercel.app',
    'https://qypulse.netlify.app',
    'https://www.reveriesynapticpulse.com',
    'https://example.com',
    'https://qypulse.com/subpath',
  ];
  for (const bad of negativeOrigins) {
    const res = validateReleaseOrigin(bad);
    assert(!res.ok, `Release guard MUST reject origin "${bad}", but accepted it.`, failures);
  }
  const good = validateReleaseOrigin('https://qypulse-verified-prod.in');
  assert(good.ok, 'Release guard rejected a valid HTTPS production origin.', failures);

  // 2. Load authoritative manifests
  const { ROUTES, NOT_FOUND_ROUTE } = await import(
    pathToFileURL(path.join(clientRoot, 'src', 'data', 'routes.js')).href
  );
  const { APPROVED_FAQS, getFaqsOwnedBy } = await import(
    pathToFileURL(path.join(clientRoot, 'src', 'data', 'faqData.js')).href
  );

  // 3. Check robots.txt & sitemap.xml
  const robotsPath = path.join(opts.outDir, 'robots.txt');
  const sitemapPath = path.join(opts.outDir, 'sitemap.xml');
  assert(fs.existsSync(robotsPath), 'Missing robots.txt', failures);
  assert(fs.existsSync(sitemapPath), 'Missing sitemap.xml', failures);

  const robotsTxt = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, 'utf-8') : '';
  const sitemapXml = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf-8') : '';

  assert(robotsTxt.includes(`Sitemap: ${cleanOrigin}/sitemap.xml`), 'robots.txt missing matching Sitemap URL', failures);
  assert(robotsTxt.includes('User-agent: OAI-SearchBot') && robotsTxt.includes('User-agent: GPTBot'), 'robots.txt missing granular AI bot policies', failures);

  const sitemapLocs = Array.from(sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
  const expectedLocs = ROUTES.filter((r) => r.indexable && r.includeInSitemap).map((r) =>
    r.path === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${r.path}`
  );
  assert(
    JSON.stringify(sitemapLocs.sort()) === JSON.stringify(expectedLocs.sort()),
    `sitemap.xml URLs mismatch.\nExpected: ${expectedLocs.join(', ')}\nActual: ${sitemapLocs.join(', ')}`,
    failures
  );
  assert(!sitemapLocs.some((u) => u.includes('terms-of-service')), 'Alias /terms-of-service leaked into sitemap.xml', failures);

  // 4. Inspect every built HTML route + 404.html
  const forbiddenBuildPatterns = [
    { name: 'Placeholder bracket token', regex: /\[Insert\s+[^\]]+\]/i },
    { name: 'Legacy RSPLogo reference', regex: /\bRSPLogo\b/ },
    { name: 'Removed submitChallenge helper', regex: /\bsubmitChallenge\b/ },
    { name: 'Obsolete Binance chart description', regex: /\bBinance\b|\bPAXG\/?USDT\b/i },
    { name: 'Conflicting fund-management claim', regex: /we only manage/i },
    { name: 'Unverified SLA claim', regex: /4 business hours/i },
    { name: 'Unverified audit/backtest claim', regex: /audited historical backtests|2022[–-]2026 market cycles/i },
  ];

  const allRoutesToCheck = [
    ...ROUTES.map((r) => ({
      route: r,
      file: path.join(opts.outDir, r.path === '/' ? 'index.html' : `${r.path.slice(1)}/index.html`),
    })),
    {
      route: NOT_FOUND_ROUTE,
      file: path.join(opts.outDir, '404.html'),
    },
  ];

  for (const { route, file } of allRoutesToCheck) {
    assert(fs.existsSync(file), `Missing prerendered HTML for ${route.path} (${file})`, failures);
    if (!fs.existsSync(file)) continue;

    const html = fs.readFileSync(file, 'utf-8');
    assert(!html.includes('Loading Module...'), `Prerendered HTML contains the route-loading fallback on ${route.path}`, failures);
    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    const decodedTitle = titleMatch
      ? titleMatch[1]
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .trim()
      : '';
    assert(decodedTitle === route.title, `Title mismatch on ${route.path}`, failures);

    const h1Count = (html.match(/<h1\b/gi) || []).length;
    assert(h1Count === 1, `Expected exactly 1 <h1> on ${route.path}, found ${h1Count}`, failures);

    const expectedRobots = route.indexable ? 'index, follow' : 'noindex, follow';
    assert(
      html.includes(`<meta name="robots" content="${expectedRobots}"`),
      `Robots meta mismatch on ${route.path} (expected ${expectedRobots})`,
      failures
    );

    if (route.id !== 'not-found') {
      const expectedCanonical = route.path === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${route.path}`;
      assert(
        html.includes(`<link rel="canonical" href="${expectedCanonical}"`),
        `Canonical mismatch on ${route.path} (expected ${expectedCanonical})`,
        failures
      );

      const ldMatch = html.match(/<script id="qypulse-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/);
      assert(Boolean(ldMatch), `Missing JSON-LD script on ${route.path}`, failures);
      if (ldMatch) {
        try {
          const parsed = JSON.parse(ldMatch[1].replace(/\\u003c/g, '<'));
          const graph = parsed['@graph'] || [];
          assert(graph.some((n) => n['@type'] === 'Organization'), `Missing Organization schema on ${route.path}`, failures);
          if (route.id === 'algo-trading') {
            assert(graph.some((n) => n['@type'] === 'Service'), 'Missing Service schema on /algorithmic-trading-solutions', failures);
          }
          if (route.id === 'faq') {
            const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
            const ownedFaqs = getFaqsOwnedBy('/faq');
            assert(Boolean(faqNode), 'Missing FAQPage schema on /faq', failures);
            assert(
              faqNode && Array.isArray(faqNode.mainEntity) && faqNode.mainEntity.length === ownedFaqs.length,
              'FAQPage JSON-LD question count does not match /faq owned visible items',
              failures
            );
          } else {
            assert(!graph.some((n) => n['@type'] === 'FAQPage'), `Unexpected FAQPage schema on ${route.path}`, failures);
          }
        } catch (err) {
          failures.push(`Invalid JSON-LD on ${route.path}: ${err.message}`);
        }
      }
    }

    for (const pat of forbiddenBuildPatterns) {
      if (pat.regex.test(html)) {
        failures.push(`Forbidden pattern (${pat.name}) matched in HTML for ${route.path}`);
      }
    }
  }

  // 5. Scan built JS assets & verify allowlisted public files (no private docs or server files)
  const assetsDir = path.join(opts.outDir, 'assets');
  if (fs.existsSync(assetsDir)) {
    const assetFiles = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
    for (const jsFile of assetFiles) {
      const jsContent = fs.readFileSync(path.join(assetsDir, jsFile), 'utf-8');
      for (const pat of forbiddenBuildPatterns) {
        if (pat.regex.test(jsContent)) {
          failures.push(`Forbidden pattern (${pat.name}) matched in JS bundle ${jsFile}`);
        }
      }
    }
  }

  // 6. Verify approved FAQ bank integrity (unique anchors, valid owners)
  const anchors = new Set();
  for (const faq of APPROVED_FAQS) {
    assert(!anchors.has(faq.anchor), `Duplicate FAQ anchor: ${faq.anchor}`, failures);
    anchors.add(faq.anchor);
    assert(
      ROUTES.some((r) => r.path === faq.ownerPath),
      `FAQ "${faq.anchor}" references unknown ownerPath "${faq.ownerPath}"`,
      failures
    );
  }

  // 7. Verify public OG image & icons exist in build output
  for (const asset of ['qypulse-favicon.png', 'qypulse-logo.png', 'qypulse-logo-icon.png', 'qypulse-logo-text-mask.png', 'og-qypulse.png']) {
    assert(fs.existsSync(path.join(opts.outDir, asset)), `Missing required public asset in output: ${asset}`, failures);
  }

  if (failures.length > 0) {
    console.error(`[SEO VALIDATION FAILED] ${failures.length} error(s):`);
    failures.forEach((f, idx) => console.error(`  ${idx + 1}. ${f}`));
    process.exit(1);
  }

  console.log(`[SEO VALIDATION PASSED] Checked ${allRoutesToCheck.length} HTML documents, ${APPROVED_FAQS.length} public FAQs, release guard positive/negative cases, JSON-LD, robots.txt, and sitemap.xml in ${opts.outDir}.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
