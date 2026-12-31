import compression from 'compression';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizePath, REDIRECTS, ROUTES } from './src/data/routes.js';

const app = express();
const publicDirectory = fileURLToPath(new URL('./dist/', import.meta.url));
const siteOrigin = new URL(process.env.SITE_URL || 'https://qypulse.com');
const wwwHost = `www.${siteOrigin.hostname}`;
const publishedPages = new Map(ROUTES.filter((route) => route.published).map((route) => [route.path, route]));
const redirects = new Map(REDIRECTS.map((route) => [route.from, route]));
const revalidate = 'public, max-age=0, must-revalidate';

app.disable('x-powered-by');
app.use(compression());
app.use((_request, response, next) => {
  response.set('X-Content-Type-Options', 'nosniff');
  next();
});

app.get(/.*/, (request, response, next) => {
  const normalizedPath = normalizePath(request.path.replace(/\/index\.html$/i, ''));
  const alias = redirects.get(normalizedPath);
  const page = publishedPages.get(normalizedPath);
  const target = alias?.to || page?.path || request.path;
  const query = request.originalUrl.slice(request.path.length);

  if (request.hostname?.toLowerCase() === wwwHost) {
    return response.redirect(301, `${siteOrigin.origin}${target}${query}`);
  }
  if (alias || (page && request.path !== page.path)) {
    return response.redirect(alias?.status || 301, target + query);
  }
  if (normalizedPath === '/404.html') return notFound(request, response);
  if (!page) return next();

  response.set('Cache-Control', revalidate);
  if (!page.indexable) response.set('X-Robots-Tag', 'noindex, follow');
  return response.sendFile(path.join(publicDirectory, page.path, 'index.html'));
});

app.use('/assets', express.static(path.join(publicDirectory, 'assets'), {
  immutable: true,
  maxAge: '1y',
  index: false,
  redirect: false,
}));

app.use(express.static(publicDirectory, {
  index: false,
  redirect: false,
  setHeaders(response, file) {
    if (/\.(txt|xml)$/.test(file)) response.setHeader('Cache-Control', revalidate);
  },
}));

function notFound(request, response) {
  response.status(404).set({
    'Cache-Control': revalidate,
    'X-Robots-Tag': 'noindex, follow',
  });
  if (request.path.startsWith('/assets/') || /^\/api(?:\/|$)/.test(request.path) || !request.accepts('html')) {
    return response.type('text').send('Not Found');
  }
  return response.sendFile(path.join(publicDirectory, '404.html'));
}

app.use(notFound);
app.listen(process.env.PORT || 3000);
