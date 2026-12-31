import http from 'http';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientRoot = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = {
    dir: path.join(clientRoot, '.seo-test-dist'),
    port: 4173,
  };
  for (const arg of argv) {
    if (arg.startsWith('--dir=')) {
      opts.dir = path.resolve(clientRoot, arg.slice('--dir='.length));
    } else if (arg.startsWith('--port=')) {
      opts.port = Number(arg.slice('--port='.length)) || 4173;
    }
  }
  return opts;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.mjs', '.css', '.svg', '.json', '.xml', '.txt']);

function resolveRequestFile(outDir, reqUrl) {
  const urlPath = decodeURIComponent((reqUrl || '/').split('?')[0]);
  const safePath = path.posix.normalize(urlPath);
  const relPath = safePath.replace(/^\/+/, '');
  const full = path.resolve(outDir, relPath);

  if (!full.startsWith(outDir)) {
    return { status: 403, file: null };
  }

  if (fs.existsSync(full) && fs.statSync(full).isFile()) {
    return { status: 200, file: full };
  }

  const indexCandidate = path.join(outDir, relPath, 'index.html');
  if (fs.existsSync(indexCandidate) && fs.statSync(indexCandidate).isFile()) {
    return { status: 200, file: indexCandidate };
  }

  const notFoundFile = path.join(outDir, '404.html');
  if (fs.existsSync(notFoundFile)) {
    return { status: 404, file: notFoundFile };
  }

  return { status: 404, file: null };
}

function selectCacheControl(urlPath, ext) {
  if (ext === '.html' || ext === '.xml' || ext === '.txt') {
    return 'no-cache';
  }
  if (urlPath.startsWith('/assets/')) {
    return 'public, max-age=31536000, immutable';
  }
  return 'public, max-age=86400, stale-while-revalidate=604800';
}

const opts = parseArgs(process.argv.slice(2));
const resolvedOutDir = path.resolve(opts.dir);

const server = http.createServer((req, res) => {
  const reqUrl = (req.url || '/').split('?')[0];
  const normalizedUrl = reqUrl.replace(/\/+$/, '') || '/';
  if (normalizedUrl === '/terms-of-service') {
    res.writeHead(301, {
      Location: '/terms-and-conditions',
      'Cache-Control': 'public, max-age=3600',
    });
    res.end();
    return;
  }
  const { status, file } = resolveRequestFile(resolvedOutDir, req.url);
  if (!file) {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(status === 403 ? 'Forbidden' : 'Not Found');
    return;
  }

  const ext = path.extname(file).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const acceptEncoding = String(req.headers['accept-encoding'] || '').toLowerCase();

  const headers = {
    'Content-Type': contentType,
    'Cache-Control': selectCacheControl(reqUrl, ext),
    'X-Content-Type-Options': 'nosniff',
  };

  if (COMPRESSIBLE_EXTS.has(ext)) {
    headers['Vary'] = 'Accept-Encoding';
    if (acceptEncoding.includes('br')) {
      const brPath = `${file}.br`;
      const payload = fs.existsSync(brPath)
        ? fs.readFileSync(brPath)
        : zlib.brotliCompressSync(fs.readFileSync(file));
      headers['Content-Encoding'] = 'br';
      headers['Content-Length'] = payload.length;
      res.writeHead(status, headers);
      res.end(payload);
      return;
    }
    if (acceptEncoding.includes('gzip')) {
      const gzPath = `${file}.gz`;
      const payload = fs.existsSync(gzPath)
        ? fs.readFileSync(gzPath)
        : zlib.gzipSync(fs.readFileSync(file));
      headers['Content-Encoding'] = 'gzip';
      headers['Content-Length'] = payload.length;
      res.writeHead(status, headers);
      res.end(payload);
      return;
    }
  }

  res.writeHead(status, headers);
  fs.createReadStream(file).pipe(res);
});

server.listen(opts.port, '127.0.0.1', () => {
  console.log(`[STATIC TEST SERVER] Serving ${resolvedOutDir} on http://127.0.0.1:${opts.port}`);
});
