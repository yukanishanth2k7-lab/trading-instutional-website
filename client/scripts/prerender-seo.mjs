import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientRoot = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = {
    outDir: path.join(clientRoot, 'dist'),
    origin: process.env.SITE_URL || process.env.VITE_SITE_URL || '',
    releaseCheck: process.env.RELEASE_CHECK === '1',
  };
  for (const arg of argv) {
    if (arg.startsWith('--out-dir=')) {
      opts.outDir = path.resolve(clientRoot, arg.slice('--out-dir='.length));
    } else if (arg.startsWith('--origin=')) {
      opts.origin = arg.slice('--origin='.length);
    } else if (arg === '--release-check') {
      opts.releaseCheck = true;
    }
  }
  return opts;
}

/**
 * Release origin validation guard (Section 02):
 * Fails immediately on missing, non-HTTPS, localhost, loopback, `.test`/`.local`/`.example`,
 * or common unverified preview domains when --release-check is enabled.
 */
export function validateReleaseOrigin(rawOrigin) {
  const clean = String(rawOrigin || '').trim().replace(/\/+$/, '');
  if (!clean) {
    return { ok: false, reason: 'Origin is empty. Set SITE_URL / VITE_SITE_URL before releasing.' };
  }
  let parsed;
  try {
    parsed = new URL(clean);
  } catch {
    return { ok: false, reason: `Invalid URL format: "${clean}"` };
  }

  if (parsed.protocol !== 'https:') {
    return { ok: false, reason: `Release origin must use HTTPS (received "${parsed.protocol}").` };
  }
  if (parsed.pathname !== '/' && parsed.pathname !== '') {
    return { ok: false, reason: `Origin must not contain a base path (received "${parsed.pathname}").` };
  }

  const host = parsed.hostname.toLowerCase();
  const forbiddenExact = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]']);
  const forbiddenSuffixes = [
    '.test',
    '.local',
    '.localhost',
    '.example',
    '.invalid',
    '.vercel.app',
    '.netlify.app',
    '.pages.dev',
    '.onrender.com',
    '.herokuapp.com',
  ];

  if (forbiddenExact.has(host) || forbiddenSuffixes.some((s) => host === s.slice(1) || host.endsWith(s))) {
    return {
      ok: false,
      reason: `Hostname "${host}" is a local, test, placeholder, or unverified preview host.`,
    };
  }
  if (host.includes('placeholder') || host.includes('example') || host.includes('reveriesynapticpulse')) {
    return {
      ok: false,
      reason: `Hostname "${host}" looks like a placeholder or parent-company domain rather than a verified Qypulse domain.`,
    };
  }

  return { ok: true, origin: clean };
}

function buildRobotsTxt(origin) {
  return [
    '# Qypulse robots.txt',
    '# Search indexing crawlers allowed; AI foundation-model training tokens disallowed until owner specifies otherwise.',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: Claude-SearchBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    '# Foundation-model training opt-outs (independent from search indexing)',
    'User-agent: Google-Extended',
    'Disallow: /',
    '',
    'User-agent: GPTBot',
    'Disallow: /',
    '',
    'User-agent: ClaudeBot',
    'Disallow: /',
    '',
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSitemapXml(routes, origin) {
  const indexableRoutes = routes.filter((r) => r.indexable && r.includeInSitemap);
  const urlEntries = indexableRoutes
    .map((r) => {
      const loc = r.path === '/' ? `${origin}/` : `${origin}${r.path}`;
      const lastmodLine = r.lastmod ? `\n    <lastmod>${escapeXml(r.lastmod)}</lastmod>` : '';
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmodLine}\n  </url>`;
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlEntries,
    '</urlset>',
    '',
  ].join('\n');
}

async function run() {
  const opts = parseArgs(process.argv.slice(2));
  const cleanOrigin = String(opts.origin || '').trim().replace(/\/+$/, '');

  if (opts.releaseCheck) {
    const check = validateReleaseOrigin(cleanOrigin);
    if (!check.ok) {
      console.error(`[RELEASE GUARD FAILED] ${check.reason}`);
      process.exit(1);
    }
  } else if (!cleanOrigin) {
    console.error('[PRERENDER ERROR] Provide --origin=https://qypulse.test (local test) or verified SITE_URL.');
    process.exit(1);
  }

  const templatePath = path.join(opts.outDir, 'index.html');
  const ssrEntryPath = path.join(clientRoot, '.ssr-tmp', 'entry-prerender.js');
  const routesModulePath = path.join(clientRoot, 'src', 'data', 'routes.js');

  if (!fs.existsSync(templatePath)) {
    console.error(`[PRERENDER ERROR] Missing client template HTML at ${templatePath}. Run vite build first.`);
    process.exit(1);
  }
  if (!fs.existsSync(ssrEntryPath)) {
    console.error(`[PRERENDER ERROR] Missing SSR bundle at ${ssrEntryPath}. Run vite build --ssr first.`);
    process.exit(1);
  }

  const template = fs.readFileSync(templatePath, 'utf-8');
  const { renderRoute } = await import(pathToFileURL(ssrEntryPath).href);
  const { ROUTES, NOT_FOUND_ROUTE } = await import(pathToFileURL(routesModulePath).href);

  const renderTargets = [
    ...ROUTES.map((r) => ({ routePath: r.path, fileRel: r.path === '/' ? 'index.html' : `${r.path.slice(1)}/index.html` })),
    { routePath: NOT_FOUND_ROUTE.path, fileRel: '404.html' },
  ];

  for (const target of renderTargets) {
    const { html, headHtml } = renderRoute(target.routePath, cleanOrigin);
    let pageHtml = template.replace(
      /<!--app-head-->[\s\S]*?<!--\/app-head-->/,
      headHtml
    );
    pageHtml = pageHtml.replace('<!--app-html-->', html);

    const outFile = path.join(opts.outDir, target.fileRel);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, pageHtml, 'utf-8');
  }

  fs.writeFileSync(path.join(opts.outDir, 'robots.txt'), buildRobotsTxt(cleanOrigin), 'utf-8');
  fs.writeFileSync(path.join(opts.outDir, 'sitemap.xml'), buildSitemapXml(ROUTES, cleanOrigin), 'utf-8');

  // Remove temporary SSR directory so it never enters deployment artifacts
  fs.rmSync(path.join(clientRoot, '.ssr-tmp'), { recursive: true, force: true });

  console.log(`[PRERENDER OK] Rendered ${renderTargets.length} HTML documents, robots.txt, and sitemap.xml in ${opts.outDir} for origin ${cleanOrigin}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  run().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
